// The content of an appointment email, built from the current snapshot that claiming read. Pure, so
// a preview and the real message cannot differ. The identity is the practice's: nothing here names
// the software. No clinical detail either: not even the service, which can reveal a health matter.
// Nobody reads replies (plan 12.35): the message has no Reply-To and its footer says it is not answered.
import {
	isRecord,
	readBoolean,
	readChoice,
	readNullableText,
	readRecord,
	readText
} from '$lib/contracts/json';
import {
	formatQuotedPriceSummary,
	quotedPriceEstimateNotice
} from '$lib/booking/pricing';
import {
	describeDepositDeadline,
	formatDepositAmount,
	parseAppointmentDeposit,
	parseCancellationDepositOutcome
} from '$lib/scheduling/deposits';
import { parsePriceQuote } from '$lib/scheduling/price-contracts';
import {
	APPOINTMENT_EMAIL_PURPOSES,
	resolveAppointmentEmailContext,
	type AppointmentEmailPurpose
} from '$lib/scheduling/patient-action-context';
import { tokens } from '$lib/theme/palette.js';
import { formatInTimeZone } from '$lib/utils/format';
import { formatPhoneForDisplay, normalizeArgentineWhatsAppPhone } from '$lib/utils/phone';
import { splitTextWithHttpsLinks } from '$lib/utils/safe-links';
import { buildWaMeUrl } from '$lib/utils/whatsapp';

export type AppointmentEmailWork = {
	deliveryId: string;
	leaseToken: string;
	purpose: AppointmentEmailPurpose;
	recipient: string;
	token: string | null;
	unsubscribeToken: string;
	sender: { fromAddress: string };
	preferences: { showCancel: boolean; showReschedule: boolean };
	snapshot: Record<string, unknown>;
};

export const parseAppointmentEmailWork = (value: unknown): AppointmentEmailWork => {
	const row = readRecord(value, 'email.work');
	const sender = readRecord(row.sender, 'email.work.sender');
	const preferences = readRecord(row.preferences, 'email.work.preferences');
	return {
		deliveryId: readText(row.delivery_id, 'email.work.delivery'),
		leaseToken: readText(row.lease_token, 'email.work.lease'),
		purpose: readChoice(row.purpose, APPOINTMENT_EMAIL_PURPOSES, 'email.work.purpose'),
		recipient: readText(row.recipient, 'email.work.recipient'),
		token: readNullableText(row.token, 'email.work.token'),
		unsubscribeToken: readText(row.unsubscribe_token, 'email.work.unsubscribe'),
		sender: { fromAddress: readText(sender.from_address, 'email.work.from') },
		preferences: {
			showCancel: readBoolean(preferences.show_cancel, 'email.work.showCancel'),
			showReschedule: readBoolean(preferences.show_reschedule, 'email.work.showReschedule')
		},
		snapshot: readRecord(row.snapshot, 'email.work.snapshot')
	};
};

const color = (name: string) => {
	const value = tokens.find((token) => token[0] === name)?.[1];
	if (!value) throw new Error(`Unknown theme color ${name}`);
	return value;
};

const darkColor = (name: string) => {
	const value = tokens.find((token) => token[0] === name)?.[2];
	if (!value) throw new Error(`Unknown dark theme color ${name}`);
	return value;
};

const escapeHtml = (value: string) =>
	value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** A header value: one line, bounded. A practice name must never add a header or break the subject. */
export const headerText = (value: string, limit = 150) =>
	value.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, limit);

const buttonRow = (href: string, label: string, primary: boolean, isLast: boolean) =>
	`<tr><td style="padding:0 0 ${isLast ? '0' : '12px'} 0;">` +
	`<a href="${escapeHtml(href)}" class="${primary ? 'em-btn-pri' : 'em-btn-sec'}" style="display:block;width:100%;box-sizing:border-box;padding:14px 20px;border-radius:10px;font-size:16px;line-height:1.35;font-weight:600;text-align:center;text-decoration:none;` +
	(primary
		? `background:${color('--accent-strong')};color:${color('--on-accent')};`
		: `background:${color('--surface')};color:${color('--accent-text')};border:1px solid ${color('--border-strong')};`) +
	`">${escapeHtml(label)}</a></td></tr>`;

const secondaryLinkRow = (href: string, label: string, isLast: boolean) =>
	`<tr><td style="padding:0 0 ${isLast ? '0' : '6px'} 0;">` +
	`<a class="em-link" href="${escapeHtml(href)}" style="display:block;padding:12px 0;font-size:16px;line-height:1.4;font-weight:600;color:${color('--accent-text')};text-decoration:underline;">${escapeHtml(label)}</a>` +
	`</td></tr>`;

const paragraph = (value: string) =>
	`<p class="em-text" style="margin:0 0 12px;font-size:16px;line-height:1.5;color:${color('--text')};">${escapeHtml(value).replace(/\n/g, '<br>')}</p>`;

const renderTextWithHttpsLinks = (value: string) =>
	splitTextWithHttpsLinks(value)
		.map((part) =>
			part.type === 'link'
				? `<a class="em-link" href="${escapeHtml(part.href)}" style="color:${color('--accent-text')};text-decoration:underline;word-break:break-word;">${escapeHtml(part.label)}</a>`
				: escapeHtml(part.value).replace(/\n/g, '<br>')
		)
		.join('');

const paragraphWithHttpsLinks = (prefix: string, value: string) =>
	`<p class="em-text" style="margin:0 0 12px;font-size:16px;line-height:1.5;color:${color('--text')};">${escapeHtml(prefix)}${renderTextWithHttpsLinks(value)}</p>`;

const MAX_EMAIL_GENERAL_INSTRUCTIONS_LENGTH = 2000;
const MAX_EMAIL_INSURANCE_NOTES = 48;
const MAX_EMAIL_INSURANCE_NOTE_LENGTH = 1000;

const readEmailBringItems = (snapshot: Record<string, unknown>) => {
	const generalRaw =
		typeof snapshot.patient_instructions_snapshot === 'string'
			? snapshot.patient_instructions_snapshot.trim()
			: '';
	const general =
		generalRaw.length > 0 && generalRaw.length <= MAX_EMAIL_GENERAL_INSTRUCTIONS_LENGTH
			? generalRaw
			: null;
	const notes: string[] = [];
	const seen = new Set<string>(general ? [general] : []);
	if (Array.isArray(snapshot.insurance_instruction_notes)) {
		for (const item of snapshot.insurance_instruction_notes) {
			if (typeof item !== 'string') continue;
			const trimmed = item.trim();
			if (!trimmed || trimmed.length > MAX_EMAIL_INSURANCE_NOTE_LENGTH || seen.has(trimmed)) continue;
			seen.add(trimmed);
			notes.push(trimmed);
			if (notes.length >= MAX_EMAIL_INSURANCE_NOTES) break;
		}
	}
	return { general, notes };
};

const VIRTUAL_LINK_UPDATED_NOTICE =
	'Si cambia el enlace de conexión, el enlace vigente está siempre en la página de tu turno.';

const small = (value: string) =>
	`<p class="em-muted" style="margin:0 0 8px;font-size:14px;line-height:1.5;color:${color('--text-muted')};">${escapeHtml(value)}</p>`;

type EmailLink = { label: string; href: string; primary: boolean };

export type BuiltAppointmentEmail =
	| { send: false; reason: string }
	| { send: true; subject: string; preheader: string; html: string; text: string; headers: Record<string, string>; fromName: string; links: EmailLink[] };

const headings: Record<AppointmentEmailPurpose, string> = {
	booking_receipt: 'Tu turno quedó reservado',
	reschedule_receipt: 'Tu turno cambió de horario',
	cancellation_receipt: 'Tu turno fue cancelado',
	deposit_request: 'Falta registrar la seña de tu turno',
	deposit_expiring_reminder: 'Tu seña está por vencer',
	reminder_72h: 'Te recordamos tu turno',
	reminder_24h: 'Tu turno se acerca'
};

export const buildAppointmentEmail = (
	work: AppointmentEmailWork,
	options: { siteUrl: string; now: Date }
): BuiltAppointmentEmail => {
	const snapshot = work.snapshot;
	const business = readRecord(snapshot.business, 'email.snapshot.business');
	const businessName = headerText(readText(business.name, 'email.snapshot.business.name'), 80);
	const timezone = readText(business.timezone, 'email.snapshot.business.timezone');
	const status = readText(snapshot.status, 'email.snapshot.status');
	const startsAt = readText(snapshot.starts_at, 'email.snapshot.startsAt');
	const deposit = snapshot.deposit === null || snapshot.deposit === undefined ? null : parseAppointmentDeposit(snapshot.deposit);
	const context = resolveAppointmentEmailContext({
		status,
		startsAt,
		now: options.now,
		managementAccessValid: work.purpose === 'cancellation_receipt' || work.token !== null,
		cancelAllowed: snapshot.can_cancel === true,
		rescheduleAllowed: snapshot.can_reschedule === true,
		newBookingAllowed: snapshot.new_booking_allowed === true,
		purpose: work.purpose,
		depositStatus: deposit?.status ?? null,
		showCancel: work.preferences.showCancel,
		showReschedule: work.preferences.showReschedule
	});
	if (!context.send) return { send: false, reason: context.skipReason ?? 'invalid_context' };

	// El año se decide con el momento del envío, no con el reloj suelto (UX-013).
	const when = formatInTimeZone(startsAt, timezone, options.now);
	const modality = typeof snapshot.modality === 'string' ? snapshot.modality : 'in_person';
	const virtual = modality === 'video';
	const integration = isRecord(snapshot.integration) ? snapshot.integration : null;
	const address = typeof business.address === 'string' && business.address.trim() ? business.address.trim() : null;
	const addressInstructions =
		typeof business.address_instructions === 'string' && business.address_instructions.trim()
			? business.address_instructions.trim()
			: null;
	const videoInstructions =
		typeof integration?.video_instructions_snapshot === 'string' && integration.video_instructions_snapshot.trim()
			? integration.video_instructions_snapshot.trim()
			: null;
	const mapsUrl = typeof business.maps_url === 'string' && /^https:\/\//.test(business.maps_url) ? business.maps_url : null;
	const logoUrl = typeof business.logo_url === 'string' && /^https:\/\//.test(business.logo_url) ? business.logo_url : null;
	const whatsappPhone = normalizeArgentineWhatsAppPhone(
		typeof business.whatsapp_contact_phone === 'string' ? business.whatsapp_contact_phone : null
	);
	const phone = typeof business.whatsapp_contact_phone === 'string' ? business.whatsapp_contact_phone
		: typeof business.phone === 'string' ? business.phone : null;
	const patientName = typeof snapshot.patient_name === 'string' ? snapshot.patient_name.trim().split(/\s+/)[0] ?? '' : '';
	const cancelled = work.purpose === 'cancellation_receipt';
	const cancelledByDepositExpiry =
		cancelled && (snapshot.cancelled_by_deposit_expiry === true || deposit?.status === 'expired');
	const cancellationDepositOutcome = cancelled
		? (() => {
				try {
					return parseCancellationDepositOutcome(snapshot.cancellation_deposit_outcome);
				} catch {
					return null;
				}
			})()
		: null;
	const depositPending = !cancelled && deposit?.status === 'pending';
	const depositPaymentNoticeAt = depositPending ? (deposit?.patient_payment_notice_at ?? null) : null;
	const transferDetails = typeof snapshot.deposit_transfer_details === 'string' ? snapshot.deposit_transfer_details : null;
	const selfManagementWindowClosed = !cancelled && snapshot.self_management_window_closed === true;
	const selfManagementCutoffHours =
		typeof snapshot.self_management_cutoff_hours === 'number' && Number.isSafeInteger(snapshot.self_management_cutoff_hours)
			? snapshot.self_management_cutoff_hours
			: null;

	const cancelledDepositDueLabel =
		cancelledByDepositExpiry && deposit ? formatInTimeZone(deposit.due_at, timezone, options.now).full : null;

	const stateLine = cancelled
		? cancelledDepositDueLabel
			? `El turno del ${when.full} se canceló automáticamente porque no se registró la seña antes del ${cancelledDepositDueLabel}.`
			: cancelledByDepositExpiry
				? `El turno del ${when.full} se canceló automáticamente porque no se registró la seña dentro del plazo.`
				: `El turno del ${when.full} quedó cancelado.`
		: work.purpose === 'deposit_expiring_reminder'
			? 'La seña de tu turno está por vencer. Transferila y avisá al consultorio para confirmarlo.'
			: depositPending
				? depositPaymentNoticeAt
					? 'Tu turno está reservado. Ya avisaste que transferiste la seña y el consultorio va a verificar el pago.'
					: 'Tu turno está reservado. Se confirma cuando el consultorio registre la seña.'
				: status === 'confirmed'
					? 'Tu turno está confirmado.'
					: 'Tu turno está reservado.';
	const subject = headerText(
		work.purpose === 'booking_receipt' ? `Tu turno en ${businessName}: ${when.full}`
		: work.purpose === 'reschedule_receipt' ? `Tu turno en ${businessName} cambió: ${when.full}`
		: work.purpose === 'cancellation_receipt' ? `Turno cancelado en ${businessName}: ${when.full}`
		: work.purpose === 'deposit_request' ? `Seña de tu turno en ${businessName}: ${when.full}`
		: work.purpose === 'deposit_expiring_reminder' ? `Tu seña en ${businessName} está por vencer: ${when.full}`
		: `Recordatorio de tu turno en ${businessName}: ${when.full}`
	);
	const preheader = headerText(cancelled ? stateLine : `${when.full}. ${stateLine}`, 120);

	const base = work.token ? `${options.siteUrl}/gestion/${work.token}` : null;
	// The link states which time this message described, so an old message can say that it changed.
	const sentFor = typeof snapshot.schedule_revision === 'number' ? `desde=${snapshot.schedule_revision}` : '';
	const links: EmailLink[] = [];
	if (base && !cancelled) {
		if (work.purpose === 'deposit_expiring_reminder') {
			links.push({
				label: 'Pagar la seña y avisar',
				href: `${sentFor ? `${base}?${sentFor}` : base}#sena-del-turno`,
				primary: true
			});
		} else {
			links.push({ label: 'Ver mi turno', href: sentFor ? `${base}?${sentFor}` : base, primary: true });
		}
	}
	if (base && context.actions.reschedule) links.push({ label: 'Reprogramar', href: `${base}?accion=reprogramar${sentFor ? `&${sentFor}` : ''}`, primary: false });
	if (base && context.actions.cancel) links.push({ label: 'Cancelar', href: `${base}?accion=cancelar${sentFor ? `&${sentFor}` : ''}`, primary: false });
	if (context.actions.bookNew) {
		const slug = typeof business.slug === 'string' ? business.slug : null;
		const path = integration?.is_active === true && typeof integration.public_key === 'string'
			? `/embed/v1/${integration.public_key}` : slug ? `/reservar/${slug}` : null;
		if (path) links.push({ label: 'Reservar otro turno', href: `${options.siteUrl}${path}`, primary: true });
	}
	if (cancelledByDepositExpiry && whatsappPhone) {
		const whatsappMessage = `Hola, te escribo por mi turno del ${when.full} que se canceló por falta de seña.`;
		links.push({
			label: 'Escribir al consultorio por WhatsApp',
			href: buildWaMeUrl(whatsappPhone, whatsappMessage),
			primary: !links.some((link) => link.primary)
		});
	}
	// UX-031: abre la tarjeta de recordatorio/calendario del turno (elige la mejor opción según aparato;
	// a menos de 2 h del inicio la página entrega igual la opción directa del .ics). Las rutas /calendario.ics
	// siguen activas para correos ya enviados.
	const calendarUrl = base && !cancelled ? `${base}?accion=calendario${sentFor ? `&${sentFor}` : ''}` : null;
	const unsubscribeUrl = `${options.siteUrl}/correo/baja/${work.unsubscribeToken}`;

	const details: string[] = [];
	const detailsHtml: string[] = [];
	if (!cancelled) {
		details.push(`Fecha y hora: ${when.full}`);
		detailsHtml.push(paragraph(`Fecha y hora: ${when.full}`));
	}
	if (!cancelled && virtual) {
		details.push('Modalidad: virtual');
		detailsHtml.push(paragraph('Modalidad: virtual'));
	}
	if (!cancelled && virtual && videoInstructions) {
		details.push(`Indicaciones: ${videoInstructions}`);
		details.push(VIRTUAL_LINK_UPDATED_NOTICE);
		detailsHtml.push(paragraphWithHttpsLinks('Indicaciones: ', videoInstructions));
		detailsHtml.push(paragraph(VIRTUAL_LINK_UPDATED_NOTICE));
	}
	if (!cancelled && !virtual && address) {
		details.push(`Dirección: ${address}`);
		detailsHtml.push(paragraph(`Dirección: ${address}`));
	}
	if (!cancelled && !virtual && addressInstructions) {
		details.push(`Indicaciones: ${addressInstructions}`);
		detailsHtml.push(paragraph(`Indicaciones: ${addressInstructions}`));
	}
	const priceQuote = !cancelled
		? (() => {
				try {
					return parsePriceQuote(snapshot.price_quote_snapshot);
				} catch {
					return null;
				}
			})()
		: null;
	if (!cancelled && priceQuote) {
		const priceSummary = formatQuotedPriceSummary(priceQuote);
		const priceLabel = `Arancel para la fecha del turno: ${priceSummary.inline}`;
		details.push(priceLabel);
		detailsHtml.push(paragraph(priceLabel));
		const estimateNotice = quotedPriceEstimateNotice(priceQuote, 'registered');
		if (estimateNotice) {
			details.push(estimateNotice);
			detailsHtml.push(paragraph(estimateNotice));
		}
	}

	const depositLines: string[] = [];
	if (depositPending && deposit) {
		const deadline = describeDepositDeadline(
			{
				amount: deposit.amount,
				dueAt: deposit.due_at,
				autoCancel: deposit.auto_cancel,
				paymentNoticeAt: depositPaymentNoticeAt
			},
			timezone,
			options.now
		);
		depositLines.push(deadline.emailLine);
		if (depositPaymentNoticeAt) {
			depositLines.push('Ya avisaste que transferiste la seña; el consultorio va a verificar el pago.');
		} else {
			if (transferDetails) depositLines.push(`Datos para transferir:\n${transferDetails}`);
			if (deadline.autoCancelSentence) depositLines.push(deadline.autoCancelSentence);
			depositLines.push('Esto no es un comprobante de pago: el consultorio registra la seña cuando recibe la transferencia.');
		}
	}
	const bring = !cancelled ? readEmailBringItems(snapshot) : { general: null, notes: [] };
	const bringTextLines: string[] = [];
	const bringHtmlParts: string[] = [];
	if (bring.general || bring.notes.length) {
		bringTextLines.push('Qué traer:');
		bringHtmlParts.push(
			`<p class="em-text" style="margin:0 0 10px;font-size:16px;font-weight:700;line-height:1.4;color:${color('--text')};">Qué traer</p>`
		);
		if (bring.general) {
			bringTextLines.push(bring.general);
			bringHtmlParts.push(
				`<p class="em-text" style="margin:0 0 ${bring.notes.length ? '10px' : '0'};font-size:16px;line-height:1.5;color:${color('--text')};">${renderTextWithHttpsLinks(bring.general)}</p>`
			);
		}
		if (bring.notes.length) {
			for (const note of bring.notes) bringTextLines.push(`- ${note}`);
			bringHtmlParts.push(
				`<ul style="margin:0;padding-left:20px;">${bring.notes
					.map(
						(note, index) =>
							`<li class="em-text" style="margin:0 0 ${index === bring.notes.length - 1 ? '0' : '8px'};font-size:16px;line-height:1.5;color:${color('--text')};">${renderTextWithHttpsLinks(note)}</li>`
					)
					.join('')}</ul>`
			);
		}
	}

	const closing: string[] = [];
	const closingHtml: string[] = [];
	if (cancelled && !cancelledByDepositExpiry && cancellationDepositOutcome) {
		const amountLabel = formatDepositAmount(Number(cancellationDepositOutcome.amount));
		const line =
			cancellationDepositOutcome.outcome === 'credit'
				? cancellationDepositOutcome.reason === 'force_majeure'
					? `Tu seña de ${amountLabel} quedó a cuenta para un próximo turno por excepción del consultorio.`
					: `Tu seña de ${amountLabel} quedó a cuenta para un próximo turno.`
				: cancellationDepositOutcome.cutoffHours
					? `Como la cancelación fue con menos de ${cancellationDepositOutcome.cutoffHours === 1 ? '1\u00a0hora' : `${cancellationDepositOutcome.cutoffHours}\u00a0horas`} de anticipación, la seña de ${amountLabel} se perdió.`
					: `La seña de ${amountLabel} se perdió por cancelación fuera de plazo.`;
		closing.push(line);
		closingHtml.push(paragraph(line));
	}
	if (selfManagementWindowClosed) {
		const hoursText = selfManagementCutoffHours
			? selfManagementCutoffHours === 1
				? 'la última hora'
				: `las últimas ${selfManagementCutoffHours}\u00a0horas`
			: 'el límite previo';
		if (whatsappPhone) {
			const waUrl = buildWaMeUrl(whatsappPhone, `Hola, te escribo por mi turno del ${when.full}.`);
			closing.push(
				`Este turno está dentro de ${hoursText} antes de la consulta y no admite cambios ni cancelaciones online. Si necesitás coordinar un cambio, escribile al consultorio por WhatsApp: ${waUrl}`
			);
			closingHtml.push(
				`<p class="em-text" style="margin:0 0 12px;font-size:16px;line-height:1.5;color:${color('--text')};">${escapeHtml(`Este turno está dentro de ${hoursText} antes de la consulta y no admite cambios ni cancelaciones online. Si necesitás coordinar un cambio, `)}<a class="em-link" href="${escapeHtml(waUrl)}" style="color:${color('--accent-text')};text-decoration:underline;">escribile al consultorio por WhatsApp</a>.</p>`
			);
		} else {
			const line = `Este turno está dentro de ${hoursText} antes de la consulta y no admite cambios ni cancelaciones online. Si necesitás coordinar un cambio, contactá al consultorio.`;
			closing.push(line);
			closingHtml.push(paragraph(line));
		}
	}
	if (cancelledByDepositExpiry) {
		const line = 'Si ya hiciste la transferencia o querés coordinar otro horario, escribile al consultorio.';
		closing.push(line);
		closingHtml.push(paragraph(line));
	}
	// Sólo el archivo queda viejo: quien conectó su cuenta Google no debe borrar un evento ya actualizado.
	if (work.purpose === 'reschedule_receipt') {
		const line = 'Si guardaste el archivo en tu calendario, borrá el evento anterior y guardá el nuevo. Si conectaste tu cuenta Google, ese evento se actualiza solo.';
		closing.push(line);
		closingHtml.push(paragraph(line));
	}
	if (cancelled) {
		const line = 'Si guardaste el archivo en tu calendario, borralo desde ahí. Si conectaste tu cuenta Google, ese evento se quita solo.';
		closing.push(line);
		closingHtml.push(paragraph(line));
	}

	const footer = [
		`Recibís este correo porque tenés un turno en ${businessName}.`,
		address && !virtual ? address : null,
		phone ? `Teléfono: ${formatPhoneForDisplay(phone)}` : null,
		'Este correo es automático y no recibe respuestas.'
	].filter((line): line is string => line !== null);

	const text = [
		headings[work.purpose],
		'',
		patientName ? `Hola, ${patientName}.` : null,
		stateLine,
		'',
		...details,
		...(depositLines.length ? ['', ...depositLines] : []),
		...(bringTextLines.length ? ['', ...bringTextLines] : []),
		...(closing.length ? ['', ...closing] : []),
		...(links.length ? ['', ...links.map((link) => `${link.label}: ${link.href}`)] : []),
		...(calendarUrl ? [`Agregar a mi calendario: ${calendarUrl}`] : []),
		...(mapsUrl && !virtual && !cancelled ? [`Cómo llegar: ${mapsUrl}`] : []),
		'',
		'--',
		...footer,
		`Dejar de recibir estos correos: ${unsubscribeUrl}`
	].filter((line): line is string => line !== null).join('\n');

	const header = logoUrl
		? `<img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(businessName)}" height="56" style="display:block;max-height:56px;border:0;">`
		: `<p class="em-text" style="margin:0;font-size:18px;font-weight:700;color:${color('--text')};">${escapeHtml(businessName)}</p>`;

	const darkModeStyle = `<style>@media (prefers-color-scheme:dark){body,.em-bg{background:${darkColor('--bg')}!important;}.em-card{background:${darkColor('--surface')}!important;border-color:${darkColor('--border-strong')}!important;}.em-box{background:${darkColor('--surface-2')}!important;}.em-warn{background:${darkColor('--warning-soft')}!important;}.em-text{color:${darkColor('--text')}!important;}.em-muted{color:${darkColor('--text-muted')}!important;}.em-link{color:${darkColor('--accent-text')}!important;}.em-btn-sec{background:${darkColor('--surface')}!important;color:${darkColor('--accent-text')}!important;border-color:${darkColor('--border-strong')}!important;}}</style>`;

	const secondaryLinks: Array<{ label: string; href: string }> = [];
	if (calendarUrl) secondaryLinks.push({ label: 'Agregar a mi calendario', href: calendarUrl });
	if (mapsUrl && !virtual && !cancelled) secondaryLinks.push({ label: 'Cómo llegar', href: mapsUrl });

	const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${escapeHtml(subject)}</title>${darkModeStyle}</head>` +
		`<body class="em-bg" style="margin:0;padding:0;background:${color('--bg')};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">` +
		`<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>` +
		`<table role="presentation" class="em-bg" width="100%" cellpadding="0" cellspacing="0" style="background:${color('--bg')};"><tr><td align="center" style="padding:16px;">` +
		`<table role="presentation" class="em-card" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${color('--surface')};border:1px solid ${color('--border')};border-radius:14px;"><tr><td style="padding:24px;">` +
		`<div style="margin-bottom:20px;">${header}</div>` +
		`<h1 class="em-text" style="margin:0 0 12px;font-size:22px;line-height:1.3;color:${color('--text')};">${escapeHtml(headings[work.purpose])}</h1>` +
		(patientName ? paragraph(`Hola, ${patientName}.`) : '') +
		paragraph(stateLine) +
		(detailsHtml.length ? `<div class="em-box" style="margin:16px 0;padding:14px 16px;background:${color('--surface-2')};border-radius:10px;">${detailsHtml.join('')}</div>` : '') +
		(depositLines.length ? `<div class="em-warn" style="margin:16px 0;padding:14px 16px;background:${color('--warning-soft')};border-radius:10px;">${depositLines.map(paragraph).join('')}</div>` : '') +
		(bringHtmlParts.length ? `<div class="em-box" style="margin:16px 0;padding:14px 16px;background:${color('--surface-2')};border-radius:10px;">${bringHtmlParts.join('')}</div>` : '') +
		closingHtml.join('') +
		(links.length
			? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0 0;">${links.map((link, index) => buttonRow(link.href, link.label, link.primary, index === links.length - 1)).join('')}</table>`
			: '') +
		(secondaryLinks.length
			? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0 0;">${secondaryLinks.map((link, index) => secondaryLinkRow(link.href, link.label, index === secondaryLinks.length - 1)).join('')}</table>`
			: '') +
		`<hr style="margin:24px 0 16px;border:0;border-top:1px solid ${color('--border')};">` +
		footer.map(small).join('') +
		`<p style="margin:8px 0 0;font-size:14px;"><a class="em-muted" href="${escapeHtml(unsubscribeUrl)}" style="color:${color('--text-muted')};">Dejar de recibir estos correos</a></p>` +
		`</td></tr></table></td></tr></table></body></html>`;

	return {
		send: true,
		subject,
		preheader,
		html,
		text,
		fromName: businessName,
		links,
		headers: {
			'List-Unsubscribe': `<${unsubscribeUrl}>`,
			'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'
		}
	};
};
