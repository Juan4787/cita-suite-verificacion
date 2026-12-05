import { logServerFailure } from '$lib/server/platform/logging';
import type { CitaSupabaseClient } from '$lib/types/database';
import { env } from '$env/dynamic/private';
import { demoBusinessContext, resolveActiveBusiness } from '$lib/server/access/public/business';
import {
	cancelPreapproval,
	confirmMpSubscriptionForBusiness,
	createPreapproval,
	getMercadoPagoEnvironment,
	getMercadoPagoApiConfigIssue,
	getPreapproval,
	getSubscriptionAmountArs,
	mercadoPagoCheckoutUrl,
	mpRejectionCodes,
	mpRejectionKind,
	payerEmailIssue,
	pickRelevantMpSubscription,
	readLockedSubscriptionPrice,
	settleApprovedChargesForPreapproval,
	subscriptionAmountFor,
	upsertMpSubscription,
	type MpApiResult,
	type MpPreapproval,
	type MpReturnSummary
} from '$lib/server/integrations/public/mercadopago';
import { getExternalCallbackSiteUrl } from '$lib/server/integrations/public/messaging';
import { qrCodeSvg, type QrCodeSvg } from '$lib/server/platform/qr-code';
import {
	enforceRateLimits,
	mpSubscriptionRateLimitRules,
	rateLimitFail
} from '$lib/server/platform/rate-limits';
import { createSupabaseAdminClient, createSupabaseServerClient } from '$lib/server/platform/supabase';
import { error as kitError, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export type MpSubscriptionView = {
	preapproval_id: string;
	status: string;
	payer_email: string | null;
	transaction_amount: number | null;
	next_charge_at: string | null;
	updated_at: string | null;
	last_charge_status: string | null;
	last_charge_detail: string | null;
	last_charge_at: string | null;
};

// El pago de una solicitud pendiente: el enlace de Mercado Pago, su código QR y el correo con que hay que entrar.
export type MpCheckoutView = {
	preapprovalId: string;
	initPoint: string;
	payerEmail: string | null;
	qr: QrCodeSvg;
};

const PENDING_PREAPPROVAL_REUSE_MS = 15 * 60 * 1000;
// Después de preparar el pago, la página de suscripción lo muestra en su panel (decisión de Juan del 3-dic-2026):
// se paga en este dispositivo o desde un celular, en lugar de mandar directo a Mercado Pago.
const MP_CHECKOUT_PANEL_PATH = '/odonto/configuracion/suscripcion?paso=pagar#pagar';
const MOBILE_OR_TABLET_UA =
	/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet|Silk|Kindle|PlayBook/i;

const isMobileOrTabletHeader = (request: Request): boolean => {
	if (request.headers.get('sec-ch-ua-mobile') === '?1') return true;
	return MOBILE_OR_TABLET_UA.test(request.headers.get('user-agent') ?? '');
};

const isDirectCheckoutRequest = (request: Request, form: FormData | null): boolean => {
	const explicit = form?.get('directo');
	if (explicit === '1') return true;
	if (explicit === '0') return false;
	return isMobileOrTabletHeader(request);
};
// Adonde vuelve Mercado Pago al terminar. Es pública: quien paga desde su celular no tiene sesión de Cita Suite
// ahí, y antes caía en la pantalla de ingreso.
const MP_RETURN_PATH = '/pago/mercadopago';
const SUBSCRIPTION_PREPARATION_UNAVAILABLE =
	'No pudimos preparar el ingreso a Mercado Pago. No se generó ningún cobro. Probá de nuevo en unos minutos; si continúa, contactá a soporte.';

type MpSubscriptionRead = { subscription: MpSubscriptionView | null; initPoint: string | null };

const loadMpSubscription = async (
	admin: Awaited<ReturnType<typeof createSupabaseAdminClient>>,
	businessId: string
): Promise<MpSubscriptionRead> => {
	const { data, error } = await admin
		.from('mp_subscriptions')
		.select(
			'preapproval_id, status, payer_email, transaction_amount, next_charge_at, updated_at, last_charge_status, last_charge_detail, last_charge_at, init_point:raw->>init_point'
		)
		.eq('business_id', businessId)
		.order('created_at', { ascending: false })
		.limit(5);
	if (error) throw error;
	const relevant = pickRelevantMpSubscription(data ?? []);
	if (!relevant) return { subscription: null, initPoint: null };
	// El enlace no viaja con la suscripción: sólo llega a la página dentro del panel de pago, ya comprobado.
	const { init_point: initPoint, ...subscription } = relevant;
	return { subscription, initPoint: typeof initPoint === 'string' ? initPoint : null };
};

// El panel de pago se muestra mientras la solicitud sirve: pendiente, con un enlace de Mercado Pago y con el precio
// actual del consultorio. Una de otro precio no se ofrece, porque la acción de suscribir la cancela en lugar de
// reutilizarla. La conciliación cancela las pendientes de más de siete días.
const mpCheckoutFor = (read: MpSubscriptionRead, amount: number): MpCheckoutView | null => {
	const { subscription } = read;
	if (subscription?.status !== 'pending') return null;
	if (Number(subscription.transaction_amount) !== amount) return null;
	const initPoint = mercadoPagoCheckoutUrl(read.initPoint);
	if (!initPoint) return null;
	return {
		preapprovalId: subscription.preapproval_id,
		initPoint,
		payerEmail: subscription.payer_email,
		qr: qrCodeSvg(initPoint)
	};
};

export const load: PageServerLoad = async ({ locals, fetch, cookies, url, request }) => {
	if (!locals.auth) throw redirect(303, '/login');
	const isMobileOrTablet = isMobileOrTabletHeader(request);

	if (env.DEMO_MODE === 'true') {
		return {
			context: demoBusinessContext(),
			grants: [],
			demo: true,
			mpSubscription: null,
			mpCheckout: null as MpCheckoutView | null,
			paymentStep: false,
			isMobileOrTablet,
			mpSubscriptionUnavailable: false,
			mpAmount: getSubscriptionAmountArs(),
			mpPriceLocked: false,
			mpEnvironment: getMercadoPagoEnvironment(),
			mpReturn: null as MpReturnSummary | null,
			mpReturnFailed: false
		};
	}

	const supabase = await createSupabaseServerClient('odonto', locals.auth, fetch);
	let context = await resolveActiveBusiness({
		supabase,
		accessToken: locals.auth.access_token,
		cookies
	});
	if (!context) throw kitError(500, 'No se pudo resolver el negocio activo');

	if (context.role === 'professional') throw redirect(303, '/odonto/mis-turnos');
	if (context.role !== 'owner' && context.role !== 'admin') throw redirect(303, '/odonto/agenda');
	if (context.assistance) throw redirect(303, '/odonto/configuracion/ayuda');

	// Sin cliente admin la página no se cae: el estado comercial sale del cliente
	// del usuario, y la suscripción se muestra como no comprobada, nunca como ausente.
	let admin: Awaited<ReturnType<typeof createSupabaseAdminClient>> | null = null;
	try {
		admin = await createSupabaseAdminClient('odonto', fetch);
	} catch (error) {
		logServerFailure('No se pudo crear el cliente admin para la página de suscripción', error);
	}

	// Retorno del checkout: confirmación activa contra la API de MP ANTES de
	// leer el estado, así el cliente ve su acceso al día en esta misma carga.
	// Si MP está lento/caído, la página no se cae: el webhook y la conciliación
	// acreditan solos después.
	let mpReturn: MpReturnSummary | null = null;
	let mpReturnFailed = false;
	if (admin && url.searchParams.get('mp') === 'retorno') {
		try {
			mpReturn = await confirmMpSubscriptionForBusiness(admin, fetch, context.business.id);
			// El contexto se refresca siempre tras confirmar: si el webhook ganó
			// la carrera y acreditó primero (outcome duplicado), el acceso al día
			// igual tiene que verse en esta carga.
			// Una lectura nueva: el pedido ya tiene la de antes de confirmar el pago.
			const refreshed = await resolveActiveBusiness({
				supabase,
				accessToken: locals.auth.access_token,
				cookies,
				membershipCache: 'fresh'
			});
			if (refreshed) context = refreshed;
		} catch (error) {
			mpReturnFailed = true;
			logServerFailure('No se pudo confirmar el retorno de Mercado Pago', error);
		}
	}

	// An unread subscription is not an absent one: offering to subscribe, and hiding the
	// cancellation, would act on a state nobody checked.
	const readMpSubscription = async (): Promise<MpSubscriptionRead & { unavailable: boolean }> => {
		if (!admin) return { subscription: null, initPoint: null, unavailable: true };
		try {
			return { ...(await loadMpSubscription(admin, context.business.id)), unavailable: false };
		} catch (cause) {
			logServerFailure('Error cargando suscripción de Mercado Pago', cause);
			return { subscription: null, initPoint: null, unavailable: true };
		}
	};
	// El precio que se le muestra al consultorio es el que va a pagar: el suyo si ya contrató.
	const readPrice = async () => {
		try {
			return await readLockedSubscriptionPrice(admin ?? supabase, context.business.id);
		} catch (cause) {
			logServerFailure('No se pudo leer el precio del consultorio', cause);
			return null;
		}
	};
	const [{ data: grants, error }, mp, lockedPrice] = await Promise.all([
		supabase
			.from('access_grants')
			.select(
				'id, operation, duration_unit, duration_seconds, is_permanent_grant, amount, source, note, admin_email, paid_until_before, paid_until_after, status_before, status_after, created_at'
			)
			.eq('business_id', context.business.id)
			.order('created_at', { ascending: false })
			.limit(30),
		readMpSubscription(),
		readPrice()
	]);

	if (error) {
		logServerFailure('Error cargando historial de suscripción', error);
	}

	const mpAmount = subscriptionAmountFor(lockedPrice);
	const mpCheckout = mpCheckoutFor(mp, mpAmount);
	const paymentStep = url.searchParams.get('paso') === 'pagar';
	if (paymentStep && isMobileOrTablet && mpCheckout?.initPoint) {
		throw redirect(303, mpCheckout.initPoint);
	}
	return {
		context,
		grants: error ? null : (grants ?? []),
		demo: false,
		mpSubscription: mp.subscription,
		mpCheckout,
		paymentStep,
		isMobileOrTablet,
		mpSubscriptionUnavailable: mp.unavailable,
		mpAmount,
		mpPriceLocked: lockedPrice !== null,
		mpEnvironment: getMercadoPagoEnvironment(),
		mpReturn,
		mpReturnFailed: mpReturnFailed || (!admin && url.searchParams.get('mp') === 'retorno'),
	};
};

export const actions: Actions = {
	subscribe: async ({ request, locals, fetch, cookies }) => {
		if (!locals.auth) throw redirect(303, '/login');
		if (env.DEMO_MODE === 'true') {
			return fail(400, { message: 'No disponible en modo demo.' });
		}

		let supabase: CitaSupabaseClient;
		let context: Awaited<ReturnType<typeof resolveActiveBusiness>>;
		try {
			supabase = await createSupabaseServerClient('odonto', locals.auth, fetch);
			context = await resolveActiveBusiness({
				supabase,
				accessToken: locals.auth.access_token,
				cookies
			});
		} catch (error) {
			logServerFailure('No se pudo preparar el contexto para suscribir', error);
			return fail(503, { message: SUBSCRIPTION_PREPARATION_UNAVAILABLE });
		}
		if (!context) {
			return fail(503, { message: SUBSCRIPTION_PREPARATION_UNAVAILABLE });
		}
		if (context.role !== 'owner' && context.role !== 'admin') {
			return fail(403, { message: 'No tenés permisos para gestionar la suscripción.' });
		}
		if (context.assistance) {
			return fail(403, { message: 'La suscripción la gestiona el consultorio.' });
		}
		if (context.access.isPermanent) {
			return fail(400, { message: 'Tu cuenta es permanente: no necesita suscripción.' });
		}
		// Kill-switch manual o archivado administrativo: un pago automático NO
		// reactiva el acceso (lo manual gana), así que suscribirse solo
		// generaría cobros sin servicio. Un "archived" calculado por vencimiento
		// total tiene archivedAt null y sí es pagable.
		if (!context.access.commercialAccessEnabled || context.access.archivedAt) {
			return fail(409, {
				message:
					'Tu acceso está suspendido por el administrador del sistema. Un pago no lo reactivaría automáticamente: escribí a soporte antes de suscribirte.'
			});
		}

		// Plan pagado aparte y vigente, por ejemplo por transferencia (decisión de Juan del 18-nov-2026): la
		// página no ofrece Mercado Pago, y una página vieja o un pedido armado a mano tampoco cobran dos veces.
		if (context.access.commercialStatus === 'active' && context.access.subscription?.access_source === 'manual') {
			return fail(409, {
				message: 'Tu plan ya está pago. No hace falta suscribirte ahora: cuando venza, vas a poder renovarlo desde acá.'
			});
		}

		// El correo de la cuenta de Mercado Pago con la que se va a pagar, escrito por el consultorio. Ya no se
		// completa con el de ingreso: el 18-nov-2026 se avanzó dos veces con ése sin querer, y Mercado Pago sólo deja
		// pagar con el correo de la suscripción. Cada error de acá en adelante devuelve lo escrito.
		const form = await request.formData().catch(() => null);
		const payerEmail = String(form?.get('payer_email') ?? '').trim().toLowerCase();
		const emailIssue = payerEmailIssue(payerEmail);
		if (emailIssue) {
			return fail(400, { message: emailIssue, payerEmail });
		}
		// «Generar un enlace nuevo» del panel de pago: no reutiliza la solicitud pendiente aunque sea reciente.
		const forceNewLink = form?.get('nuevo') === '1';
		// En teléfono o tablet se salta el paso intermedio con QR y se va directo a la pasarela de Mercado Pago.
		const directToCheckout = isDirectCheckoutRequest(request, form);

		const backUrl = `${getExternalCallbackSiteUrl()}${MP_RETURN_PATH}`;
		const mpConfigIssue = getMercadoPagoApiConfigIssue();
		if (mpConfigIssue) {
			logServerFailure('Mercado Pago no está configurado para crear suscripciones', {
				missing: mpConfigIssue
			});
			return fail(503, { payerEmail, message: SUBSCRIPTION_PREPARATION_UNAVAILABLE });
		}

		// El cliente admin se crea ANTES de tocar Mercado Pago: si falta el
		// service role acá, mejor fallar sin haber creado un preapproval
		// huérfano del otro lado.
		let admin;
		try {
			admin = await createSupabaseAdminClient('odonto', fetch);
		} catch (error) {
			logServerFailure('No se pudo crear el cliente admin para suscribir', error);
			return fail(503, { payerEmail, message: SUBSCRIPTION_PREPARATION_UNAVAILABLE });
		}

		// El precio de este consultorio: el que fijó su primer cobro si ya contrató, o el que cargó el
		// operador; si no, el general (decisión de Juan del 18-nov-2026). Sin leerlo no se crea nada.
		let amount: number;
		try {
			amount = subscriptionAmountFor(await readLockedSubscriptionPrice(admin, context.business.id));
		} catch (error) {
			logServerFailure('No se pudo leer el precio del consultorio para suscribir', error);
			return fail(503, { payerEmail, message: SUBSCRIPTION_PREPARATION_UNAVAILABLE });
		}

		// Nunca dos débitos para el mismo negocio. Además de bloquear una activa,
		// reutilizamos la solicitud pendiente más nueva: repetir el botón ya no
		// crea varios links que podrían autorizarse y debitarse por separado.
		const { data: existingRows, error: existingError } = await admin
			.from('mp_subscriptions')
			.select('preapproval_id, status, created_at')
			.eq('business_id', context.business.id)
			.in('status', ['authorized', 'paused', 'pending'])
			.order('created_at', { ascending: false });
		if (existingError) {
			logServerFailure('No se pudo verificar suscripciones existentes', existingError);
			return fail(503, { payerEmail, message: SUBSCRIPTION_PREPARATION_UNAVAILABLE });
		}
		const blockingSubscription = (existingRows ?? []).find((row) =>
			['authorized', 'paused'].includes(String(row.status))
		);
		const pendingRows = (existingRows ?? []).filter(
			(row) => String(row.status) === 'pending' && row.preapproval_id
		);
		if (pendingRows.length > 0) {
			let synchronized: Array<{
				row: { preapproval_id: string; created_at: string | null };
				result: MpApiResult<MpPreapproval>;
			}>;
			try {
				synchronized = await Promise.all(
					pendingRows.map(async (row) => ({
						row: {
							preapproval_id: String(row.preapproval_id),
							created_at: row.created_at ? String(row.created_at) : null
						},
						result: await getPreapproval(String(row.preapproval_id), fetch)
					}))
				);
			} catch (error) {
				logServerFailure('No se pudieron consultar las solicitudes pendientes de Mercado Pago', error);
				return fail(502, { payerEmail,
					message:
						'Ya hay una solicitud de suscripción pendiente, pero no pudimos abrirla en este momento. Probá de nuevo en unos minutos.'
				});
			}

			// Una solicitud que Mercado Pago ya no encuentra (de otro entorno, de prueba o de producción, o
			// borrada) no puede autorizarse: se marca y deja de bloquear (hallazgo M3). Antes, cada intento
			// respondía «Mercado Pago no respondió» para siempre.
			for (const { row, result } of synchronized) {
				if (result.status !== 404) continue;
				const { error: missingError } = await admin
					.from('mp_subscriptions')
					.update({ status: 'not_found', last_synced_at: new Date().toISOString() })
					.eq('preapproval_id', row.preapproval_id);
				if (missingError) logServerFailure('No se pudo marcar una solicitud que Mercado Pago no encuentra', missingError);
			}
			if (synchronized.some(({ result }) => result.status !== 404 && (!result.ok || !result.data))) {
				return fail(502, { payerEmail,
					message:
						'Ya hay una solicitud de suscripción pendiente, pero Mercado Pago no respondió. Probá de nuevo en unos minutos.'
				});
			}

			const livePending: Array<{
				preapproval: MpPreapproval;
				createdAt: number;
			}> = [];
			let hasBlockingRemoteSubscription = false;
			for (const entry of synchronized) {
				if (entry.result.status === 404) continue;
				const preapproval = entry.result.data!;
				if (preapproval.external_reference !== context.business.id) {
					console.error('Una solicitud pendiente de Mercado Pago no pertenece al negocio activo');
					return fail(409, { payerEmail,
						message: 'La solicitud pendiente no corresponde a este consultorio. Avisá al administrador.'
					});
				}
				await upsertMpSubscription(admin, preapproval);
				if (preapproval.status === 'authorized' || preapproval.status === 'paused') {
					hasBlockingRemoteSubscription = true;
				}
				if (preapproval.status === 'pending') {
					livePending.push({
						preapproval,
						createdAt: Date.parse(String(entry.row.created_at ?? ''))
					});
				}
			}

			const cancelLivePending = async () => {
				if (livePending.length === 0) return true;
				let cancelledResults: Array<MpApiResult<MpPreapproval>>;
				try {
					cancelledResults = await Promise.all(
						livePending.map(({ preapproval }) => cancelPreapproval(fetch, preapproval.id))
					);
				} catch (error) {
					logServerFailure('No se pudieron cancelar solicitudes pendientes viejas', error);
					return false;
				}
				if (cancelledResults.some((result) => !result.ok || !result.data)) return false;
				for (let index = 0; index < cancelledResults.length; index += 1) {
					const cancelled = cancelledResults[index].data!;
					await upsertMpSubscription(admin, {
						...livePending[index].preapproval,
						...cancelled,
						external_reference: cancelled.external_reference ?? context.business.id
					});
				}
				return true;
			};

			if (blockingSubscription || hasBlockingRemoteSubscription) {
				if (!(await cancelLivePending())) {
					return fail(502, { payerEmail,
						message:
							'La suscripción ya está activa, pero no pudimos cerrar otra solicitud pendiente. Avisá al administrador antes de autorizar otro link.'
					});
				}
				return fail(400, { payerEmail,
					message: 'La suscripción ya está activa o pausada. Actualizá la página para ver su estado.'
				});
			}

			const reusable = livePending.length === 1 ? livePending[0] : null;
			const reusableIsRecent = Boolean(
				reusable &&
					Number.isFinite(reusable.createdAt) &&
					Date.now() - reusable.createdAt <= PENDING_PREAPPROVAL_REUSE_MS
			);
			// Una solicitud con otro monto (el precio del consultorio cambió) o con otro pagador no se reutiliza: se
			// cancela abajo. Mercado Pago sólo deja pagar con el correo de la solicitud («Tu e-mail no coincide con
			// el de la suscripción»): reutilizarla con otro correo dejaba al consultorio sin poder pagar (18-nov-2026).
			const reusableHasAmount =
				Number(reusable?.preapproval.auto_recurring?.transaction_amount ?? Number.NaN) === amount;
			const reusableHasPayer = (reusable?.preapproval.payer_email ?? '').trim().toLowerCase() === payerEmail;
			const reusableInitPoint = mercadoPagoCheckoutUrl(reusable?.preapproval.init_point);
			if (
				!forceNewLink &&
				reusable &&
				reusableInitPoint &&
				reusableIsRecent &&
				reusableHasAmount &&
				reusableHasPayer
			) {
				throw redirect(303, directToCheckout ? reusableInitPoint : MP_CHECKOUT_PANEL_PATH);
			}

			if (livePending.length > 0) {
				// Una solicitud vieja puede devolver un checkout vencido. Si hay más
				// de una, ninguna se reutiliza: primero se cancelan todas para que no
				// queden enlaces autorizables capaces de producir débitos duplicados.
				if (!(await cancelLivePending())) {
					return fail(502, { payerEmail,
						message:
							'No pudimos renovar la solicitud pendiente en Mercado Pago. Probá de nuevo en unos minutos.'
					});
				}
			}
		}

		if (blockingSubscription) {
			return fail(400, { payerEmail,
				message:
					'Ya hay una suscripción activa o pausada para este negocio. Actualizá la página para ver su estado.'
			});
		}

		try {
			await enforceRateLimits(mpSubscriptionRateLimitRules(context.business.id), fetch);
		} catch (error) {
			const result = rateLimitFail(error, {
				logContext: 'Error validando rate limit de suscripción MP',
				unavailableMessage: SUBSCRIPTION_PREPARATION_UNAVAILABLE
			});
			return fail(result.status, { payerEmail, message: result.message });
		}

		let created;
		try {
			created = await createPreapproval(fetch, {
				businessId: context.business.id,
				payerEmail,
				amount,
				backUrl
			});
		} catch (error) {
			logServerFailure('Error creando preapproval de Mercado Pago', error);
			return fail(502, { payerEmail,
				message: 'No pudimos iniciar la suscripción con Mercado Pago. Probá de nuevo en unos minutos.'
			});
		}

		const createdInitPoint = mercadoPagoCheckoutUrl(created.data?.init_point);
		if (!created.ok || !created.data?.id || !createdInitPoint) {
			// El registro guarda la categoría del rechazo y los códigos de Mercado Pago, nunca su texto, que puede
			// traer el correo del pagador; la etiqueta se arma sólo con partes fijas y códigos saneados.
			const kind = mpRejectionKind(created);
			const codes = mpRejectionCodes(created);
			logServerFailure(`Mercado Pago rechazó el preapproval: ${kind}${codes.length ? ` (códigos ${codes.join(', ')})` : ''}`, {
				status: created.status
			});
			if (kind === 'payer') {
				return fail(400, {
					message: `Mercado Pago no aceptó «${payerEmail}» como correo del pagador. Escribí el correo exacto de tu cuenta de Mercado Pago.`,
					payerEmail
				});
			}
			if (kind === 'payer_is_seller') {
				return fail(400, {
					message: `«${payerEmail}» es el correo de la cuenta de Mercado Pago que cobra Cita Suite, y Mercado Pago no deja que una cuenta se pague a sí misma. Escribí el correo de otra cuenta.`,
					payerEmail
				});
			}
			return fail(502, {
				message:
					kind === 'amount'
						? 'Mercado Pago no aceptó el monto de la suscripción. No se generó ningún cobro; avisá a soporte.'
						: 'Mercado Pago no aceptó la solicitud. No se generó ningún cobro. Probá de nuevo en unos minutos; si continúa, avisá a soporte.',
				payerEmail
			});
		}

		// El mapeo local se guarda ANTES de mostrar el pago: el retorno, la conciliación, el webhook y el panel
		// de pago dependen de él. Si no se puede guardar, la solicitud recién creada se cancela y no se manda a
		// pagar (hallazgo B1): un cobro de una suscripción sin vínculo sólo lo encontraría un aviso.
		const { error: upsertError } = await admin.from('mp_subscriptions').upsert(
			{
				business_id: context.business.id,
				preapproval_id: created.data.id,
				status: created.data.status ?? 'pending',
				payer_email: payerEmail,
				transaction_amount: amount,
				currency_id: 'ARS',
				last_synced_at: new Date().toISOString(),
				raw: created.data
			},
			{ onConflict: 'preapproval_id' }
		);
		if (upsertError) {
			logServerFailure('No se pudo guardar el mapeo de la suscripción MP', upsertError);
			const cancelled = await cancelPreapproval(fetch, created.data.id).catch((error: unknown) => {
				logServerFailure('No se pudo cancelar la solicitud sin vínculo', error);
				return null;
			});
			if (!cancelled?.ok) {
				logServerFailure('Quedó en Mercado Pago una solicitud pendiente sin vínculo local', { preapprovalId: created.data.id });
			}
			return fail(503, { payerEmail, message: SUBSCRIPTION_PREPARATION_UNAVAILABLE });
		}

		throw redirect(303, directToCheckout ? createdInitPoint : MP_CHECKOUT_PANEL_PATH);
	},

	cancel: async ({ request, locals, fetch, cookies }) => {
		if (!locals.auth) throw redirect(303, '/login');
		if (env.DEMO_MODE === 'true') {
			return fail(400, { message: 'No disponible en modo demo.' });
		}

		const supabase = await createSupabaseServerClient('odonto', locals.auth, fetch);
		const context = await resolveActiveBusiness({
			supabase,
			accessToken: locals.auth.access_token,
			cookies
		});
		if (!context) {
			return fail(500, { message: 'No se pudo resolver el negocio activo.' });
		}
		if (context.role !== 'owner' && context.role !== 'admin') {
			return fail(403, { message: 'No tenés permisos para gestionar la suscripción.' });
		}
		if (context.assistance) {
			return fail(403, { message: 'La suscripción la gestiona el consultorio.' });
		}

		const form = await request.formData();
		const preapprovalId = String(form.get('preapproval_id') ?? '').trim();
		if (!preapprovalId) {
			return fail(400, { message: 'Falta el identificador de la suscripción.' });
		}

		// La suscripción tiene que pertenecer al negocio activo: nadie cancela
		// preapprovals ajenos manipulando el form.
		let admin;
		try {
			admin = await createSupabaseAdminClient('odonto', fetch);
		} catch (error) {
			logServerFailure('No se pudo crear el cliente admin para cancelar', error);
			return fail(500, {
				message: 'El sistema no está listo para procesar la cancelación. Avisá al administrador.'
			});
		}
		const { data: owned, error: ownedError } = await admin
			.from('mp_subscriptions')
			.select('preapproval_id')
			.eq('preapproval_id', preapprovalId)
			.eq('business_id', context.business.id)
			.maybeSingle();
		if (ownedError) {
			logServerFailure('Error verificando la suscripción a cancelar', ownedError);
			return fail(500, { message: 'No se pudo verificar la suscripción.' });
		}
		if (!owned) {
			return fail(404, { message: 'La suscripción no corresponde a este negocio.' });
		}
		const mpConfigIssue = getMercadoPagoApiConfigIssue();
		if (mpConfigIssue) {
			logServerFailure('Mercado Pago no está configurado para cancelar suscripciones', {
				missing: mpConfigIssue
			});
			return fail(500, {
				message: 'Mercado Pago no está configurado para cancelar suscripciones. Contactá soporte.'
			});
		}

		// Antes de cancelar se asienta cualquier cobro ya aprobado sin registrar:
		// una vez cancelada, la fila sale del filtro de conciliación y el último
		// mes pagado se perdería. Si el barrido falla, la cancelación sigue y queda
		// un evento que requiere atención para revisar ese cobro a mano.
		await settleApprovedChargesForPreapproval(admin, fetch, context.business.id, preapprovalId);

		let cancelled;
		try {
			cancelled = await cancelPreapproval(fetch, preapprovalId);
		} catch (error) {
			logServerFailure('Error cancelando preapproval de Mercado Pago', error);
			return fail(502, {
				message: 'No pudimos cancelar la suscripción en Mercado Pago. Probá de nuevo en unos minutos.'
			});
		}
		if (!cancelled.ok) {
			logServerFailure('Mercado Pago rechazó la cancelación', { status: cancelled.status });
			return fail(502, {
				message: 'Mercado Pago no aceptó la cancelación. Probá de nuevo en unos minutos.'
			});
		}

		const { error: updateError } = await admin
			.from('mp_subscriptions')
			.update({
				status: cancelled.data?.status ?? 'cancelled',
				last_synced_at: new Date().toISOString(),
				raw: cancelled.data ?? { status: 'cancelled' }
			})
			.eq('preapproval_id', preapprovalId);
		if (updateError) {
			logServerFailure('No se pudo actualizar el estado local de la suscripción', updateError);
		}

		return {
			success: true,
			message:
				'Suscripción cancelada: no se generarán más cobros. El tiempo ya pagado sigue vigente hasta su vencimiento.'
		};
	}
};
