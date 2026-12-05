<script lang="ts">
	import type { PageProps } from './$types';
	import type { SubmitFunction } from '@sveltejs/kit';

	import { tick } from 'svelte';
	import { enhance } from '$app/forms';
	import { goto, invalidateAll, pushState } from '$app/navigation';
	import { createClientReadiness } from '$lib/client/readiness.svelte';
	import BackLink from '$lib/components/BackLink.svelte';
	import type { BusinessSubscriptionRow } from '$lib/access/commercial-access';
	import { visibleCommercialAccessNote } from '$lib/utils/commercial-access-copy';
	import { formatAccessRemaining, formatDate as formatZonedDate, formatDateTime as formatZonedDateTime } from '$lib/utils/format';

	let { data, form }: PageProps = $props();
	const client = createClientReadiness();

	const access = $derived(data.context.access);
	const subscription = $derived((access.subscription ?? {}) as Partial<BusinessSubscriptionRow>);
	const accessNote = $derived(
		visibleCommercialAccessNote(subscription.access_note, access.canUseBusiness)
	);
	const mpSub = $derived(data.mpSubscription);
	const mpReturn = $derived(data.mpReturn);
	let mpSubmitting = $state(false);
	// Cancelar no tiene vuelta atrás en Mercado Pago: se pide una confirmación explícita.
	let confirmingCancel = $state(false);
	let payerEmailValue = $derived(
		String((form && 'payerEmail' in form ? form.payerEmail : undefined) ?? '')
	);
	let payerEmailInput = $state<HTMLInputElement | null>(null);
	let localEmailError = $state('');
	let serverErrorDismissed = $state(false);
	const PAYER_EMAIL_PATTERN = /^[^\s@+]+@[^\s@]+\.[^\s@]+$/;
	const validatePayerEmail = (raw: string): string => {
		const email = raw.trim().toLowerCase();
		if (!email) return 'Escribí el correo de tu cuenta de Mercado Pago.';
		if (email.includes('+')) return 'Mercado Pago no acepta correos con «+». Escribí el correo sin el «+».';
		if (email.length > 254 || !PAYER_EMAIL_PATTERN.test(email)) return 'Revisá el correo: no parece una dirección válida.';
		return '';
	};
	const serverEmailError = $derived(
		!serverErrorDismissed && form && !form.success && 'payerEmail' in form && form.message
			? String(form.message)
			: ''
	);
	const emailError = $derived(localEmailError || serverEmailError);
	const generalError = $derived(
		form && !form.success && !('payerEmail' in form) && form.message ? String(form.message) : ''
	);
	const detectMobileOrTablet = (): boolean => {
		if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
		const uaData = (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData;
		if (uaData?.mobile === true) return true;
		const ua = navigator.userAgent ?? '';
		if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet|Silk|Kindle|PlayBook/i.test(ua)) {
			return true;
		}
		if (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) return true;
		if (typeof window.matchMedia === 'function' && window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
			return true;
		}
		return false;
	};
	let clientMobileOrTablet = $state(false);
	$effect(() => {
		clientMobileOrTablet = detectMobileOrTablet();
	});
	const isMobileOrTablet = $derived(clientMobileOrTablet || Boolean(data.isMobileOrTablet));

	const enhanceSubscribe: SubmitFunction = ({ cancel, formData }) => {
		const issue = validatePayerEmail(payerEmailValue);
		if (issue) {
			cancel();
			localEmailError = issue;
			payerEmailInput?.focus();
			void tick().then(() => payerEmailInput?.focus());
			return;
		}
		formData.set('directo', detectMobileOrTablet() || Boolean(data.isMobileOrTablet) ? '1' : '0');
		localEmailError = '';
		serverErrorDismissed = false;
		mpSubmitting = true;
		return async ({ result, update }) => {
			if (result.type === 'redirect' && /^https?:\/\//i.test(result.location)) {
				window.location.assign(result.location);
				return;
			}
			if (result.type === 'redirect') {
				await invalidateAll();
				mpSubmitting = false;
				choosingOtherPayer = false;
				paymentStepActive = true;
				pushState(result.location, {});
				await tick();
				window.scrollTo({ top: 0, behavior: 'instant' });
				return;
			}
			mpSubmitting = false;
			if (result.type === 'error') {
				localEmailError = 'No pudimos preparar el pago. Probá de nuevo en unos segundos.';
				await tick();
				payerEmailInput?.focus();
				return;
			}
			await update({ reset: false });
			if (result.type === 'failure') {
				await tick();
				payerEmailInput?.focus();
			}
		};
	};
	const enhanceRegenerate: SubmitFunction = ({ formData }) => {
		formData.set('directo', detectMobileOrTablet() || Boolean(data.isMobileOrTablet) ? '1' : '0');
		mpSubmitting = true;
		return async ({ result, update }) => {
			if (result.type === 'redirect' && /^https?:\/\//i.test(result.location)) {
				window.location.assign(result.location);
				return;
			}
			if (result.type === 'redirect') {
				await invalidateAll();
				mpSubmitting = false;
				paymentStepActive = true;
				return;
			}
			mpSubmitting = false;
			await update({ reset: false });
		};
	};
	const lastChargeRejected = $derived(
		mpSub?.status === 'authorized' && mpSub.last_charge_status === 'rejected'
	);
	// Acceso provisorio en curso: el último movimiento es el provisorio y el acceso sigue activo. Hasta
	// el primer cobro no hay pago: la página no lo anuncia como acreditado (20261118020000).
	const provisionalInForce = $derived(
		data.grants?.[0]?.operation === 'provisional_access' && access.commercialStatus === 'active'
	);
	const mpPaid = $derived(
		Boolean(
			mpReturn &&
				!provisionalInForce &&
				(mpReturn.creditedNow ||
					(mpReturn.subscriptionStatus === 'authorized' && access.commercialStatus === 'active'))
		)
	);
	const isManualBlock = $derived(!access.commercialAccessEnabled || Boolean(access.archivedAt));

	// El panel de pago (decisión de Juan del 3-dic-2026): se paga en este dispositivo o desde un celular, con el
	// código QR o con el enlace compartido. Mientras está abierto, la página pregunta por la solicitud y sigue sola
	// cuando el aviso de Mercado Pago la marca autorizada.
	const checkout = $derived(data.mpCheckout);
	let paymentStepActive = $state<boolean | null>(null);
	const readUrlPaymentStep = () =>
		typeof window !== 'undefined' &&
		(new URLSearchParams(window.location.search).get('paso') === 'pagar' || window.location.hash === '#pagar');
	$effect(() => {
		if (readUrlPaymentStep()) paymentStepActive = true;
		const syncFromHistory = () => {
			paymentStepActive = readUrlPaymentStep();
		};
		window.addEventListener('hashchange', syncFromHistory);
		window.addEventListener('popstate', syncFromHistory);
		return () => {
			window.removeEventListener('hashchange', syncFromHistory);
			window.removeEventListener('popstate', syncFromHistory);
		};
	});
	const openPaymentStep = (event: MouseEvent) => {
		event.preventDefault();
		paymentStepActive = true;
		pushState('/odonto/configuracion/suscripcion?paso=pagar#pagar', {});
		window.scrollTo({ top: 0, behavior: 'instant' });
	};
	const closePaymentStep = (event: MouseEvent) => {
		event.preventDefault();
		paymentStepActive = false;
		choosingOtherPayer = false;
		pushState('/odonto/configuracion/suscripcion', {});
		window.scrollTo({ top: 0, behavior: 'instant' });
	};
	// «Pagar con otra cuenta» abre el formulario del correo. Tras un error con otro correo, la página vuelve con el
	// formulario abierto y lo escrito, y el mismo botón lo cierra.
	let choosingOtherPayer = $state(false);
	const otherPayerFailed = $derived(
		Boolean(checkout && form && 'payerEmail' in form && form.payerEmail && form.payerEmail !== checkout.payerEmail)
	);
	const showPayerForm = $derived(!checkout || (otherPayerFailed ? !choosingOtherPayer : choosingOtherPayer));
	let copyMessage = $state('');
	let copyFailed = $state(false);
	let copyFallback = $state<HTMLInputElement | null>(null);
	let pollingExpired = $state(false);
	const PAYMENT_POLL_MS = 8000;
	const PAYMENT_POLL_LIMIT_MS = 30 * 60 * 1000;

	const whatsappHref = (link: string, payerEmail: string | null) =>
		`https://wa.me/?text=${encodeURIComponent(
			payerEmail
				? `Para pagar la suscripción de Cita Suite, abrí este enlace y entrá a Mercado Pago con la cuenta de ${payerEmail}: ${link}`
				: `Para pagar la suscripción de Cita Suite, abrí este enlace de Mercado Pago: ${link}`
		)}`;

	const copyCheckoutLink = async (link: string) => {
		try {
			await navigator.clipboard.writeText(link);
			copyFailed = false;
			copyMessage = 'Enlace copiado.';
		} catch {
			// Sin permiso del navegador para copiar, el enlace queda a la vista y seleccionado, para copiarlo a mano.
			copyFailed = true;
			copyMessage = 'No pudimos copiarlo: copiá el enlace de abajo.';
			await tick();
			copyFallback?.focus();
			copyFallback?.select();
		}
	};

	$effect(() => {
		const preapprovalId = checkout?.preapprovalId;
		if (!preapprovalId) return;
		pollingExpired = false;
		const startedAt = Date.now();
		let stopped = false;
		let inFlight = false;
		const stop = () => {
			stopped = true;
			clearInterval(timer);
			document.removeEventListener('visibilitychange', checkWhenVisible);
			window.removeEventListener('focus', checkWhenVisible);
		};
		const check = async () => {
			if (stopped || inFlight || document.visibilityState === 'hidden') return;
			if (Date.now() - startedAt > PAYMENT_POLL_LIMIT_MS) {
				stop();
				pollingExpired = true;
				return;
			}
			inFlight = true;
			try {
				const response = await fetch(
					`/odonto/configuracion/suscripcion/estado?preapproval_id=${encodeURIComponent(preapprovalId)}`,
					{ cache: 'no-store', redirect: 'manual', headers: { accept: 'application/json' } }
				);
				// Sin sesión o sin permiso no tiene sentido seguir preguntando; una falla pasajera se reintenta.
				if (response.type === 'opaqueredirect' || [400, 401, 403].includes(response.status)) {
					stop();
					pollingExpired = true;
					return;
				}
				if (!response.ok) return;
				const body = (await response.json()) as { status?: string | null };
				if (stopped) return;
				if (body.status === 'authorized') {
					stop();
					await goto('/odonto/pago/procesando?mp=retorno');
				} else if (body.status && body.status !== 'pending') {
					stop();
					await invalidateAll();
				}
			} catch {
				// Sin conexión: se vuelve a preguntar en la próxima vuelta.
			} finally {
				inFlight = false;
			}
		};
		// Al volver a esta pestaña, por ejemplo después de pagar en el celular, se pregunta en el acto.
		const checkWhenVisible = () => {
			if (document.visibilityState === 'visible') void check();
		};
		const timer = setInterval(check, PAYMENT_POLL_MS);
		document.addEventListener('visibilitychange', checkWhenVisible);
		window.addEventListener('focus', checkWhenVisible);
		return stop;
	});
	// Plan pagado aparte, por ejemplo por transferencia (decisión de Juan del 18-nov-2026): mientras esté vigente
	// no se ofrece Mercado Pago, para que nadie pague dos veces. Una suscripción de Mercado Pago que ya existe se
	// sigue mostrando, para poder gestionarla o cancelarla.
	const manualPlanInForce = $derived(
		!access.isPermanent &&
			access.commercialStatus === 'active' &&
			subscription.access_source === 'manual' &&
			mpSub?.status !== 'authorized' &&
			mpSub?.status !== 'paused'
	);
	const canActivateWithMp = $derived(
		!access.isPermanent && access.commercialAccessEnabled && !access.archivedAt
	);
	const inPaymentStep = $derived(
		Boolean(
			checkout &&
				!manualPlanInForce &&
				!access.isPermanent &&
				canActivateWithMp &&
				!isManualBlock &&
				!data.mpSubscriptionUnavailable &&
				mpSub?.status !== 'authorized' &&
				mpSub?.status !== 'paused' &&
				(paymentStepActive ?? Boolean(data.paymentStep))
		)
	);
	$effect(() => {
		if (inPaymentStep && checkout?.initPoint && detectMobileOrTablet()) {
			window.location.replace(checkout.initPoint);
		}
	});
	const isInitialActivation = $derived(
		!access.isPermanent &&
			!access.paidUntil &&
			!subscription.last_payment_at &&
			(access.commercialStatus === 'restricted' || access.commercialStatus === 'archived')
	);
	const mainTitle = $derived.by(() => {
		if (isInitialActivation) return 'Activá tu suscripción';
		if (access.commercialStatus === 'active' || access.commercialStatus === 'grace') {
			return 'Suscripción';
		}
		if (isManualBlock) return 'Tu cuenta requiere soporte';
		return 'Tu acceso a Cita Suite venció';
	});
	const mainDescription = $derived.by(() => {
		if (isInitialActivation) {
			return 'Tu cuenta ya está creada. Activá tu suscripción para empezar a usar Cita Suite.';
		}
		if (isManualBlock) {
			return 'El acceso fue pausado por el administrador. Contactá soporte; un pago no lo reactiva automáticamente.';
		}
		if (access.commercialStatus === 'restricted' || access.commercialStatus === 'archived') {
			return 'Tu agenda, pacientes y configuración siguen guardados. Activá tu suscripción para volver a entrar.';
		}
		return '';
	});

	const businessTimeZone = $derived(data.context.business.timezone);
	const formatDateTime = (value?: string | null, empty = 'No vence') =>
		value ? formatZonedDateTime(value, businessTimeZone) : empty;
	const formatSummaryDate = (value?: string | null, includeTime = false, empty = 'Sin fecha') =>
		value ? (includeTime ? formatZonedDateTime(value, businessTimeZone) : formatZonedDate(value, businessTimeZone)) : empty;
	const showTimeOnPaidUntil = $derived(
		provisionalInForce ||
			(typeof access.hoursUntilExpiration === 'number' &&
				access.hoursUntilExpiration > 0 &&
				access.hoursUntilExpiration <= 48)
	);

	const money = (value?: number | string | null) => {
		if (value === null || value === undefined || value === '') return 'Sin registrar';
		const parsed = Number(value);
		if (!Number.isFinite(parsed)) return String(value);
		return parsed.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
	};

	const MP_AUTO_CREDITED_NOTE = /^Pago de Mercado Pago\s+(\d+)\s+acreditado automáticamente\.?$/i;

	const grantTitle = (grant: { operation: string; source?: string | null }) => {
		if (grant.operation === 'set_permanent') return 'Acceso permanente';
		if (grant.operation === 'grant_access' || grant.operation === 'extend_access') return 'Acceso actualizado';
		if (grant.operation === 'payment_registered') return grant.source === 'mercado_pago' ? 'Pago con Mercado Pago' : 'Pago registrado';
		if (grant.operation === 'payment_cancelled') return 'Reembolso o contracargo';
		if (grant.operation === 'provisional_access') return 'Acceso provisorio';
		return 'Cambio registrado';
	};

	const grantSummaryLine = (grant: {
		operation: string;
		is_permanent_grant?: boolean | null;
		paid_until_after?: string | null;
		note?: string | null;
	}) => {
		const parts: string[] = [];
		if (grant.is_permanent_grant) {
			parts.push('Sin vencimiento');
		} else if (grant.paid_until_after) {
			parts.push(`Vigente hasta el ${formatSummaryDate(grant.paid_until_after, grant.operation === 'provisional_access')}`);
		}
		const autoMatch = grant.note ? MP_AUTO_CREDITED_NOTE.exec(grant.note.trim()) : null;
		if (autoMatch) {
			parts.push(`Comprobante ${autoMatch[1]}`);
		}
		return parts.join(' ·\u00a0');
	};

	const grantExtraNote = (grant: { note?: string | null }) => {
		const trimmed = grant.note?.trim() ?? '';
		if (!trimmed || MP_AUTO_CREDITED_NOTE.test(trimmed)) return '';
		return trimmed;
	};

	const statusLabel = $derived.by(() => {
		if (!access.commercialAccessEnabled) return 'Acceso pausado';
		if (access.visualStatus === 'permanent') return 'Permanente';
		if (access.visualStatus === 'expiring') {
			return formatAccessRemaining(access.paidUntil, new Date(), businessTimeZone) ?? 'Vence pronto';
		}
		if (access.commercialStatus === 'active') return 'Activo';
		if (access.commercialStatus === 'grace') return 'Vencido';
		if (access.commercialStatus === 'restricted') return 'Pendiente';
		return 'Archivado';
	});

	const statusClass = $derived.by(() => {
		if (access.commercialStatus === 'archived') {
			return 'ux-badge ux-badge-danger';
		}
		if (!access.commercialAccessEnabled || access.commercialStatus === 'restricted') {
			return 'ux-badge ux-badge-warning';
		}
		if (access.commercialStatus === 'grace' || access.visualStatus === 'expiring') {
			return 'ux-badge ux-badge-warning';
		}
		return 'ux-badge ux-badge-success';
	});
</script>

{#snippet payerEmailForm()}
	<form
		id={checkout ? 'pagar-otra-cuenta' : undefined}
		method="POST"
		action="?/subscribe"
		novalidate
		class="mt-5"
		use:enhance={enhanceSubscribe}
		aria-busy={mpSubmitting}
	>
		<input type="hidden" name="directo" value={isMobileOrTablet ? '1' : '0'} />
		<label class="block max-w-md">
			<span class="ux-label">Correo de tu cuenta de Mercado Pago</span>
			<input
				bind:this={payerEmailInput}
				name="payer_email"
				type="email"
				required
				autocomplete="email"
				placeholder="correo@ejemplo.com"
				bind:value={payerEmailValue}
				aria-invalid={emailError ? 'true' : undefined}
				aria-describedby={emailError ? 'payer-email-error' : 'payer-email-hint'}
				oninput={() => {
					localEmailError = '';
					serverErrorDismissed = true;
				}}
				class={`ux-input${emailError ? ' ux-state-required' : ''}`}
			/>
		</label>
		{#if emailError}
			<p id="payer-email-error" role="alert" class="ux-inline-status-danger mt-2 text-sm font-semibold">
				{emailError}
			</p>
		{:else}
			<p id="payer-email-hint" class="mt-2 max-w-xl text-sm text-copy-subtle">
				El mismo correo con el que vas a entrar a Mercado Pago (sin «+»).
			</p>
		{/if}
		<button type="submit" disabled={mpSubmitting} class="ux-btn-primary mt-4">
			{mpSubmitting
				? 'Preparando pago…'
				: checkout
					? 'Preparar el pago con esta cuenta'
					: 'Activar suscripción con Mercado Pago'}
		</button>
	</form>
{/snippet}

<section class={`ux-page mx-auto w-full ${inPaymentStep && checkout ? 'max-w-xl' : 'max-w-3xl'}`} data-ready={client.ready ? 'true' : undefined}>
{#if inPaymentStep && checkout}
	<section
		id="pagar"
		tabindex="-1"
		aria-labelledby="pagar-titulo"
		class="scroll-mt-28 space-y-4 focus:outline-none md:scroll-mt-44 xl:scroll-mt-28"
	>
		<div>
			<a
				href="/odonto/configuracion/suscripcion"
				onclick={closePaymentStep}
				class="group inline-flex w-fit items-center gap-2 rounded-full border border-line-strong bg-fill-13243d-70 px-3 py-2 text-sm font-semibold text-fg-n100 shadow-sm transition hover:-translate-y-0.5 hover:border-accent-600-50 hover:bg-fill-182842 hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-accent-600"
			>
				<svg
					aria-hidden="true"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5"
				>
					<path d="M19 12H5" />
					<path d="m12 19-7-7 7-7" />
				</svg>
				<span>Volver</span>
			</a>
		</div>

		<div class="ux-card p-4 text-center sm:p-7">
			<h1 id="pagar-titulo" class="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
				Pagá con Mercado Pago
			</h1>
			<p class="mt-1.5 text-sm text-copy-subtle">
				Escaneá con tu celular para abrir la app directo.
			</p>

			{#if data.mpEnvironment === 'test'}
				<div class="ux-alert ux-alert-warning mt-5 text-left">
					<p class="font-bold">Mercado Pago está en modo de prueba.</p>
					<p class="mt-1">
						Abrí el checkout en una ventana privada e ingresá con un comprador de prueba de
						Argentina. No uses tu cuenta personal de Mercado Pago: las tarjetas de prueba se
						rechazan cuando el comprador o el vendedor pertenece al entorno productivo.
					</p>
				</div>
			{/if}
			{#if generalError}
				<p class="ux-alert mt-5 text-left" role="alert">{generalError}</p>
			{/if}

			<div class="mt-5 flex flex-col items-center">
				<div class="inline-block rounded-2xl border border-line bg-chip-white p-1.5 text-ink-n950 shadow-sm sm:p-2.5">
					<svg
						viewBox={`0 0 ${checkout.qr.size} ${checkout.qr.size}`}
						class="block h-48 w-48 sm:h-64 sm:w-64"
						role="img"
						aria-label="Código QR del enlace de pago"
						shape-rendering="crispEdges"
					>
						<path d={checkout.qr.path} fill="currentColor" />
					</svg>
				</div>

				<div class="mt-5 flex w-full flex-col justify-center gap-2.5 sm:w-auto sm:flex-row">
					<a
						href={whatsappHref(checkout.initPoint, checkout.payerEmail)}
						target="_blank"
						rel="noopener noreferrer"
						class="ux-btn-secondary inline-flex justify-center text-center whitespace-nowrap"
					>
						Enviar por WhatsApp
					</a>
					<button
						type="button"
						class="ux-btn-secondary whitespace-nowrap"
						onclick={() => copyCheckoutLink(checkout.initPoint)}
					>
						Copiar enlace
					</button>
				</div>
				{#if copyMessage}
					<p class="mt-2.5 text-sm font-semibold text-fg-60" role="status">{copyMessage}</p>
				{/if}
				{#if copyFailed}
					<input
						bind:this={copyFallback}
						readonly
						value={checkout.initPoint}
						aria-label="Enlace de pago"
						class="ux-input mt-2.5 max-w-sm text-left"
						onfocus={(event) => event.currentTarget.select()}
					/>
				{/if}
			</div>

			<div class="mt-5 flex items-center gap-3" aria-hidden="true">
				<div class="flex-1 border-t border-line"></div>
				<span class="text-sm font-semibold text-copy-subtle">o</span>
				<div class="flex-1 border-t border-line"></div>
			</div>

			<div class="mt-2 flex flex-col items-center">
				<a
					href={checkout.initPoint}
					rel="noopener noreferrer"
					class="ux-link inline-flex min-h-11 items-center justify-center gap-1.5 text-sm font-semibold"
				>
					<span>Pagar desde esta computadora</span>
					<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4 shrink-0">
						<path d="M6 14 14 6M8 6h6v6" />
					</svg>
				</a>
				<p class="text-sm text-copy-subtle">Pide iniciar sesión en Mercado Pago.</p>
			</div>

			<div class="mt-5 flex flex-col items-center justify-between gap-3 border-t border-line pt-4 text-center sm:flex-row sm:text-left">
				<p class="inline-flex items-center gap-2 text-sm text-fg-55">
					{#if !pollingExpired}
						<span class="h-2 w-2 shrink-0 rounded-full bg-success" aria-hidden="true"></span>
					{/if}
					<span>
						{pollingExpired
							? 'Cuando termines de pagar, tocá «Ya pagué».'
							: 'Se actualiza sola al pagar.'}
					</span>
				</p>
				<a href="/odonto/pago/procesando?mp=retorno" class="ux-btn-secondary inline-flex shrink-0">Ya pagué</a>
			</div>

			<div class="mt-3 flex flex-col items-center justify-center gap-1 border-t border-line pt-2 text-sm sm:flex-row sm:flex-wrap sm:gap-x-6">
				<button
					type="button"
					class="ux-link inline-flex min-h-11 items-center text-center"
					aria-expanded={showPayerForm}
					aria-controls="pagar-otra-cuenta"
					onclick={() => (choosingOtherPayer = !choosingOtherPayer)}
				>
					Usar otra cuenta
				</button>
				{#if checkout.payerEmail}
					<form method="POST" action="?/subscribe" use:enhance={enhanceRegenerate}>
						<input type="hidden" name="payer_email" value={checkout.payerEmail} />
						<input type="hidden" name="nuevo" value="1" />
						<button type="submit" disabled={mpSubmitting} class="ux-link inline-flex min-h-11 items-center text-center">
							Generar nuevo enlace
						</button>
					</form>
				{/if}
			</div>

			{#if showPayerForm}
				<div class="mx-auto mt-4 max-w-md border-t border-line pt-2 text-left">
					{@render payerEmailForm()}
				</div>
			{/if}
		</div>
	</section>
{:else}
	<header>
		{#if access.canUseBusiness}
			<BackLink href="/odonto/configuracion" label="Configuración" class="mb-4" />
		{/if}
		<h1 class="ux-title">{mainTitle}</h1>
		{#if mainDescription}
			<p class="ux-subtitle">{mainDescription}</p>
		{/if}
	</header>

	<div class="ux-card p-5 sm:p-7">
		<div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
			<div class="min-w-0">
				<div class="flex flex-wrap items-center gap-2.5">
					<h2 class="text-xl font-bold tracking-tight text-fg">{data.context.business.name}</h2>
					<span class={statusClass}>{statusLabel}</span>
				</div>
				{#if access.commercialStatus === 'grace' && access.graceUntil}
					<p class="mt-1.5 text-sm font-semibold text-warning">
						Límite antes de suspensión: {formatSummaryDate(access.graceUntil, true)}
					</p>
				{:else if access.commercialStatus === 'restricted' && !isInitialActivation && access.restrictedUntil}
					<p class="mt-1.5 text-sm text-copy-subtle">
						Tus datos se conservan hasta el {formatSummaryDate(access.restrictedUntil)}.
					</p>
				{/if}
			</div>

			{#if access.isPermanent}
				<div class="shrink-0 sm:text-right">
					<p class="text-sm text-copy-subtle">Acceso</p>
					<p class="mt-0.5 text-base font-bold text-fg">Sin vencimiento</p>
				</div>
			{:else if access.paidUntil}
				<div class="shrink-0 sm:text-right">
					<p class="text-sm text-copy-subtle">
						{access.commercialStatus === 'grace' || access.commercialStatus === 'restricted' || access.commercialStatus === 'archived'
							? 'Venció el'
							: 'Vigente hasta'}
					</p>
					<p class="mt-0.5 text-base font-bold text-fg">
						{formatSummaryDate(access.paidUntil, showTimeOnPaidUntil)}
					</p>
				</div>
			{/if}
		</div>

		{#if accessNote}
			<p class={`ux-alert mt-4 ${access.canUseBusiness ? 'ux-alert-success' : 'ux-alert-warning'}`}>
				{accessNote}
			</p>
		{/if}
		{#if provisionalInForce}
			<p class="ux-alert ux-alert-success mt-4">
				Tenés acceso provisorio hasta el {formatDateTime(access.paidUntil, 'momento del primer cobro')}, mientras
				Mercado Pago procesa el primer cobro (puede tardar hasta una hora). Al acreditarse, el acceso se extiende solo.
			</p>
		{/if}
		{#if data.mpEnvironment === 'test' && !manualPlanInForce && !access.isPermanent}
			<div class="ux-alert ux-alert-warning mt-4">
				<p class="font-bold">Mercado Pago está en modo de prueba.</p>
				<p class="mt-1">
					Abrí el checkout en una ventana privada e ingresá con un comprador de prueba de
					Argentina. No uses tu cuenta personal de Mercado Pago: las tarjetas de prueba se
					rechazan cuando el comprador o el vendedor pertenece al entorno productivo.
				</p>
			</div>
		{/if}
		{#if generalError}
			<p class="ux-alert mt-4" role="alert">{generalError}</p>
		{/if}
		{#if form?.success}
			<p class="ux-alert ux-alert-success mt-4">{form.message}</p>
		{/if}
		{#if mpReturn}
			{#if mpReturn.accessBlocked}
				<p class="ux-alert ux-alert-warning mt-4">
					Tu pago se registró correctamente, pero la habilitación del acceso requiere una
					revisión del administrador. Ya quedó avisado.
				</p>
			{:else if mpPaid}
				<p class="ux-alert ux-alert-success mt-4">
					¡Pago acreditado! Tu acceso ya está activo y se renueva automáticamente cada mes.
				</p>
			{:else if mpReturn.subscriptionStatus === 'authorized' && !provisionalInForce}
				<p class="ux-alert ux-alert-success mt-4">
					Suscripción autorizada. Mercado Pago puede tardar hasta una hora en procesar el
					primer cobro; tu acceso se acredita solo.
				</p>
			{:else if mpReturn.subscriptionStatus === 'authorized'}
				<p class="ux-alert ux-alert-success mt-4">
					Suscripción autorizada. Ya podés usar Cita Suite con el acceso provisorio de arriba.
				</p>
			{:else if mpReturn.subscriptionStatus === 'pending'}
				<p class="ux-alert ux-alert-warning mt-4">
					La autorización quedó pendiente en Mercado Pago. Si la completaste recién, dale
					unos minutos; si no, podés retomarla desde acá.
				</p>
			{:else}
				<p class="ux-alert ux-alert-warning mt-4">
					Todavía no vimos una suscripción activa. Si autorizaste el débito recién, se
					acredita sola en unos minutos.
				</p>
			{/if}
		{:else if data.mpReturnFailed}
			<p class="ux-alert ux-alert-warning mt-4">
				No pudimos confirmar con Mercado Pago en este momento. Si autorizaste la
				suscripción, el pago se acredita automáticamente; no hace falta pagar de nuevo.
			</p>
		{/if}

		<div class="mt-5 border-t border-line pt-5">
			{#if access.isPermanent}
				<p class="text-sm text-copy-subtle">Tu cuenta tiene acceso permanente y no necesita renovación.</p>
			{:else if manualPlanInForce}
				{#if access.visualStatus === 'expiring'}
					<p class="ux-alert ux-alert-warning" role="status">
						Tu plan manual vence el {formatSummaryDate(access.paidUntil, showTimeOnPaidUntil, 'próximo vencimiento')}. Coordiná la
						renovación con soporte antes de esa fecha para evitar interrupciones.
					</p>
				{:else}
					<p class="text-sm text-copy-subtle">
						Tu plan está pago hasta el <span class="font-bold text-fg">{formatSummaryDate(access.paidUntil, showTimeOnPaidUntil, 'vencimiento de tu plan')}</span>. No necesitás suscribirte ahora; te avisamos antes del vencimiento.
					</p>
				{/if}
			{:else if isManualBlock}
				<p class="ux-alert ux-alert-warning">
					El acceso fue suspendido por el administrador del sistema. No inicies un pago desde
					acá: contactá soporte para regularizar la cuenta.
				</p>
				<p class="mt-3 text-sm font-semibold text-copy-subtle">¿Necesitás ayuda? Contactar soporte</p>
			{:else if data.mpSubscriptionUnavailable}
				<p class="ux-alert ux-alert-warning">
					No pudimos comprobar el estado de tu suscripción en Mercado Pago. Volvé a intentar en
					unos minutos antes de suscribirte o cancelar.
				</p>
			{:else if mpSub?.status === 'authorized' || mpSub?.status === 'paused'}
				<div class="flex flex-wrap items-center justify-between gap-2">
					<div class="flex flex-wrap items-center gap-2.5">
						<h3 class="text-base font-bold text-fg">Suscripción con Mercado Pago</h3>
						<span class={mpSub.status === 'authorized' ? 'ux-badge ux-badge-success' : 'ux-badge ux-badge-warning'}>
							{mpSub.status === 'authorized' ? 'Activa' : 'Pausada'}
						</span>
					</div>
					{#if data.mpPriceLocked}
						<span class="text-sm text-copy-subtle">Precio fijo para tu consultorio</span>
					{/if}
				</div>

				<dl class="ux-soft-card mt-4 grid gap-4 p-4 sm:grid-cols-3">
					<div class="min-w-0">
						<dt class="text-sm text-copy-subtle">Monto mensual</dt>
						<dd class="mt-1 font-bold text-fg tabular-nums">{money(mpSub.transaction_amount)}</dd>
					</div>
					<div class="min-w-0">
						<dt class="text-sm text-copy-subtle">Próximo cobro</dt>
						<dd class="mt-1 font-bold text-fg">
							{mpSub.next_charge_at ? formatSummaryDate(mpSub.next_charge_at) : 'Programado por MP'}
						</dd>
					</div>
					<div class="min-w-0">
						<dt class="text-sm text-copy-subtle">Cuenta de Mercado Pago</dt>
						<dd class="mt-1 break-all font-bold text-fg">{mpSub.payer_email ?? 'Sin registrar'}</dd>
					</div>
				</dl>

				{#if mpSub.status === 'paused'}
					<p class="ux-alert ux-alert-warning mt-4">
						Esta suscripción está pausada en Mercado Pago y no genera cobros. Podés revisarla
						desde Mercado Pago, o cancelarla acá y crear una nueva.
					</p>
				{/if}
				{#if lastChargeRejected}
					<p class="ux-alert ux-alert-warning mt-4">
						Mercado Pago no pudo cobrar la última cuota{mpSub.last_charge_at ? ` (${formatSummaryDate(mpSub.last_charge_at)})` : ''}.
						Va a reintentar durante unos días: revisá o cambiá tu medio de pago en Mercado Pago
						para no perder el acceso.
					</p>
				{/if}

				{#if confirmingCancel}
					<form method="POST" action="?/cancel" class="mt-4" onsubmit={() => (mpSubmitting = true)}>
						<input type="hidden" name="preapproval_id" value={mpSub.preapproval_id} />
						<p class="ux-alert ux-alert-warning">
							¿Cancelar la suscripción? Mercado Pago no permite reactivarla: para volver a
							pagar hay que crear una nueva. El tiempo ya pagado sigue vigente hasta su
							vencimiento.
						</p>
						<div class="mt-4 flex flex-col gap-3 sm:flex-row">
							<button type="submit" disabled={mpSubmitting} class="ux-btn-secondary">
								{mpSubmitting ? 'Cancelando…' : 'Sí, cancelar la suscripción'}
							</button>
							<button type="button" disabled={mpSubmitting} class="ux-btn-primary" onclick={() => (confirmingCancel = false)}>
								No, mantenerla
							</button>
						</div>
					</form>
				{:else}
					<div class="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
						<p class="text-sm text-copy-subtle">
							Al cancelar no se generan más cobros; el tiempo ya pagado sigue vigente.
						</p>
						<button type="button" class="ux-btn-secondary w-full shrink-0 sm:w-auto" onclick={() => (confirmingCancel = true)}>
							Cancelar suscripción
						</button>
					</div>
				{/if}
			{:else if canActivateWithMp}
				<div class="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
					<div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
						<h3 class="text-base font-bold text-fg">Plan Cita Suite</h3>
						{#if data.mpPriceLocked}
							<span class="text-sm text-copy-subtle">·&nbsp;Precio fijo para tu consultorio</span>
						{/if}
					</div>
					<p class="text-xl font-bold text-fg tabular-nums">
						{money(data.mpAmount)}<span class="ml-1 text-sm font-semibold text-copy-subtle">/&nbsp;mes</span>
					</p>
				</div>
				{#if access.commercialStatus === 'active' && access.paidUntil}
					<p class="mt-1 text-sm text-copy-subtle">
						Cada cobro suma un mes a tu vencimiento actual.
					</p>
				{/if}

				{#if checkout}
					<div class="ux-soft-card mt-4 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
						<div class="min-w-0 flex-1">
							<p class="font-bold text-fg">Pago pendiente con Mercado Pago</p>
							{#if checkout.payerEmail}
								<p class="mt-0.5 break-all text-sm text-copy-subtle">{checkout.payerEmail}</p>
							{/if}
						</div>
						{#if isMobileOrTablet}
							<a
								href={checkout.initPoint}
								rel="noopener noreferrer"
								class="ux-btn-primary w-full shrink-0 justify-center text-center sm:w-auto"
							>
								Continuar pago
							</a>
						{:else}
							<a
								href="/odonto/configuracion/suscripcion?paso=pagar#pagar"
								onclick={openPaymentStep}
								class="ux-btn-primary w-full shrink-0 justify-center text-center sm:w-auto"
							>
								Continuar pago
							</a>
						{/if}
					</div>
					<div class="mt-2">
						<button
							type="button"
							class="ux-link inline-flex min-h-11 items-center text-left text-sm"
							aria-expanded={showPayerForm}
							aria-controls="pagar-otra-cuenta"
							onclick={() => (choosingOtherPayer = !choosingOtherPayer)}
						>
							Usar otra cuenta de Mercado Pago
						</button>
					</div>
				{:else if mpSub?.status === 'pending'}
					<p class="mt-3 text-sm text-copy-subtle">
						Hay una autorización pendiente sin completar{mpSub.payer_email ? ` para «${mpSub.payer_email}»` : ''}.
						En Mercado Pago sólo se puede confirmar entrando con esa cuenta; si vas a pagar con otra, escribila abajo.
					</p>
				{/if}
				{#if showPayerForm}
					{@render payerEmailForm()}
				{/if}
			{/if}
		</div>
	</div>

	<div class="ux-card p-5 sm:p-7">
		<h2 class="ux-section-title">Historial</h2>

		{#if data.grants === null}
			<p class="ux-alert ux-alert-warning mt-4">No pudimos cargar el historial. Volvé a intentar en unos minutos.</p>
		{:else if data.grants.length === 0}
			<p class="ux-empty mt-4">Sin movimientos registrados.</p>
		{:else}
			<ul class="mt-4 divide-y divide-line">
				{#each data.grants as grant (grant.id)}
					{@const summary = grantSummaryLine(grant)}
					{@const extraNote = grantExtraNote(grant)}
					<li class="flex flex-col gap-1.5 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
						<div class="min-w-0 flex-1">
							<p class="font-bold text-fg">{grantTitle(grant)}</p>
							{#if summary}
								<p class="mt-0.5 text-sm text-copy-subtle">{summary}</p>
							{/if}
							{#if extraNote}
								<p class="mt-1 text-sm text-fg-65">{extraNote}</p>
							{/if}
						</div>
						<div class="shrink-0 sm:text-right">
							{#if grant.amount !== null && grant.amount !== undefined}
								<p class="font-bold text-fg tabular-nums">{money(grant.amount)}</p>
							{/if}
							<time class="block text-sm text-copy-subtle">{formatSummaryDate(grant.created_at)}</time>
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
{/if}
</section>
