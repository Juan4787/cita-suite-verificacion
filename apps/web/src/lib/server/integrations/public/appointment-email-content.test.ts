import { describe, expect, it } from 'vitest';
import { buildAppointmentEmail, headerText, parseAppointmentEmailWork, type AppointmentEmailWork } from './appointment-email-content';

const now = new Date('2026-11-10T12:00:00.000Z');
const siteUrl = 'https://app.cita-suite.com.ar';
const token = 'a'.repeat(64);
const snapshot = (over: Record<string, unknown> = {}) => ({
	id: 'appointment-1', status: 'reserved', starts_at: '2026-11-20T15:00:00.000Z', modality: 'in_person', patient_name: 'Ana María Pérez',
	service_name_snapshot: 'Tratamiento de conducto', professional_name_snapshot: 'Dra. Reservada', deposit: null, deposit_transfer_details: null,
	can_cancel: true, can_reschedule: true, new_booking_allowed: false, integration: null,
	business: { name: 'Consultorio Rojas', slug: 'rojas', timezone: 'America/Argentina/Buenos_Aires', address: 'Calle 123', address_instructions: null, maps_url: null, logo_url: null, phone: '+5493510000000', whatsapp_contact_phone: null },
	...over
});
const work = (purpose: AppointmentEmailWork['purpose'], over: Partial<AppointmentEmailWork> = {}, snap: Record<string, unknown> = {}): AppointmentEmailWork => ({
	deliveryId: 'd1', leaseToken: 'l1', purpose, recipient: 'paciente@example.test', token: purpose === 'cancellation_receipt' ? null : token, unsubscribeToken: 'b'.repeat(64),
	sender: { fromAddress: 'turnos@rojas.cita-suite.com.ar' }, preferences: { showCancel: true, showReschedule: true }, snapshot: snapshot(snap), ...over
});
const build = (input: AppointmentEmailWork) => {
	const built = buildAppointmentEmail(input, { siteUrl, now });
	if (!built.send) throw new Error(built.reason);
	return built;
};
const labels = (input: AppointmentEmailWork) => build(input).links.map((link) => link.label);

describe('buttons follow context and preferences (AC01, AC05, AC06)', () => {
	it('offers the four combinations on a current appointment', () => {
		for (const [showCancel, showReschedule, expected] of [
			[true, true, ['Ver mi turno', 'Reprogramar', 'Cancelar']], [true, false, ['Ver mi turno', 'Cancelar']],
			[false, true, ['Ver mi turno', 'Reprogramar']], [false, false, ['Ver mi turno']]
		] as const) expect(labels(work('booking_receipt', { preferences: { showCancel, showReschedule } }))).toEqual(expected);
	});
	it('never offers cancel or reschedule in a cancellation receipt, whatever the preferences say', () => {
		const built = build(work('cancellation_receipt', {}, { status: 'cancelled', can_cancel: false, can_reschedule: false }));
		expect(built.links).toEqual([]);
		expect(built.html).not.toMatch(/accion=|Reprogramar|Agregar a mi calendario/);
		expect(built.text).not.toMatch(/accion=|Reprogramar/);
	});
	it('offers a new booking only if public booking exists', () => {
		expect(labels(work('cancellation_receipt', {}, { status: 'cancelled', can_cancel: false, can_reschedule: false, new_booking_allowed: true }))).toEqual(['Reservar otro turno']);
	});
	it('does not offer what the appointment no longer allows, even with preferences on', () => {
		expect(labels(work('reminder_24h', {}, { can_cancel: false, can_reschedule: false }))).toEqual(['Ver mi turno']);
	});
	it('links to the actions of the management page', () => {
		const links = build(work('booking_receipt')).links;
		expect(links.find((link) => link.label === 'Cancelar')?.href).toBe(`${siteUrl}/gestion/${token}?accion=cancelar`);
		expect(links.find((link) => link.label === 'Reprogramar')?.href).toBe(`${siteUrl}/gestion/${token}?accion=reprogramar`);
	});
	it('says which time the message described, so an old link can warn that it changed (AC04)', () => {
		const links = build(work('booking_receipt', {}, { schedule_revision: 3 })).links;
		expect(links.find((link) => link.label === 'Ver mi turno')?.href).toBe(`${siteUrl}/gestion/${token}?desde=3`);
		expect(links.find((link) => link.label === 'Cancelar')?.href).toBe(`${siteUrl}/gestion/${token}?accion=cancelar&desde=3`);
	});
});

describe('stale work is refused by the same context the page uses', () => {
	it('does not build a reminder for a started or cancelled appointment', () => {
		expect(buildAppointmentEmail(work('reminder_24h', {}, { starts_at: '2026-11-10T11:00:00.000Z' }), { siteUrl, now })).toEqual({ send: false, reason: 'appointment_started' });
		expect(buildAppointmentEmail(work('reminder_24h', {}, { status: 'cancelled' }), { siteUrl, now })).toEqual({ send: false, reason: 'stale_event' });
	});
	it('does not build a deposit request once nothing is pending', () => {
		const deposit = { appointment_id: 'appointment-1', status: 'paid', amount: 40000, currency: 'ARS', request_from: '2026-11-10T12:00:00.000Z', due_at: '2026-11-18T15:00:00.000Z', auto_cancel: false, waived_reason: null, recorded_at: '2026-11-10T12:00:00.000Z', reminder_opened_at: null, expired_at: null, revision: 2 };
		expect(buildAppointmentEmail(work('deposit_request', {}, { deposit }), { siteUrl, now })).toEqual({ send: false, reason: 'deposit_not_pending' });
	});
});

describe('identity and privacy (UI01, UI03, UI04)', () => {
	it('carries the practice identity and never the name of the software', () => {
		const built = build(work('booking_receipt'));
		expect(built.fromName).toBe('Consultorio Rojas');
		for (const text of [built.subject, built.preheader, built.text, built.html.replaceAll(siteUrl, '').replaceAll('cita-suite', '')]) expect(text).not.toMatch(/cita suite/i);
	});
	it('shows the name in text when there is no logo, and the logo when there is one', () => {
		expect(build(work('booking_receipt')).html).not.toContain('<img');
		const business = { ...snapshot().business, logo_url: 'https://cdn.example.test/logo.png' };
		expect(build(work('booking_receipt', {}, { business })).html).toContain('alt="Consultorio Rojas"');
	});
	it('does not include the service or the professional anywhere', () => {
		const built = build(work('reminder_72h'));
		for (const text of [built.subject, built.preheader, built.text, built.html]) expect(text).not.toMatch(/conducto|Dra\. Reservada/);
	});
	it('escapes markup and removes line breaks from headers', () => {
		const business = { ...snapshot().business, name: 'Rojas <b>\r\nBcc: x@example.test' };
		const built = build(work('booking_receipt', {}, { business }));
		expect(built.html).not.toContain('<b>');
		expect(built.subject).not.toMatch(/[\r\n]/);
		expect(built.fromName).not.toMatch(/[\r\n]/);
		expect(headerText('a\n\nb')).toBe('a b');
	});
	it('does not use an insecure or relative logo', () => {
		const business = { ...snapshot().business, logo_url: 'javascript:alert(1)' };
		expect(build(work('booking_receipt', {}, { business })).html).not.toContain('javascript:');
	});
});

describe('truthful content (RM06, UI08)', () => {
	const deposit = { appointment_id: 'appointment-1', status: 'pending', amount: 40000, currency: 'ARS', request_from: '2026-11-10T12:00:00.000Z', due_at: '2026-11-18T15:00:00.000Z', auto_cancel: true, waived_reason: null, recorded_at: null, reminder_opened_at: null, expired_at: null, revision: 1 };
	it('says reserved and explains the deposit, without calling it a payment receipt', () => {
		const built = build(work('booking_receipt', {}, { deposit, deposit_transfer_details: 'Alias: prueba' }));
		expect(built.text).toContain('Se confirma cuando el consultorio registre la seña');
		expect(built.text).toContain('Alias: prueba');
		expect(built.text).toContain('no es un comprobante de pago');
		expect(built.text).toContain('se cancela automáticamente');
		expect(built.text).not.toContain('Tu turno está confirmado');
	});
	it('says confirmed only when it is', () => {
		expect(build(work('reminder_24h', {}, { status: 'confirmed' })).text).toContain('Tu turno está confirmado');
	});
	it('asks to replace a saved calendar event after a change, because a file cannot update it', () => {
		expect(build(work('reschedule_receipt')).text).toContain('borrá el evento anterior y guardá el nuevo');
		expect(build(work('reschedule_receipt')).text).toContain('Si conectaste tu cuenta Google, ese evento se actualiza solo.');
	});
	it('uses the time zone of the practice', () => {
		expect(build(work('booking_receipt')).text).toContain('12:00');
	});
	it('offers one-click removal in the headers and the body', () => {
		const built = build(work('booking_receipt'));
		expect(built.headers['List-Unsubscribe']).toBe(`<${siteUrl}/correo/baja/${'b'.repeat(64)}>`);
		expect(built.headers['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click');
		expect(built.text).toContain(`/correo/baja/${'b'.repeat(64)}`);
	});
	it('says it is not answered and never asks for a reply (plan 12.35)', () => {
		for (const purpose of ['booking_receipt', 'cancellation_receipt'] as const) {
			const built = build(work(purpose, {}, purpose === 'cancellation_receipt' ? { status: 'cancelled' } : {}));
			for (const body of [built.text, built.html]) {
				expect(body).toContain('Este correo es automático y no recibe respuestas.');
				expect(body).not.toMatch(/respond[eé] este correo/i);
			}
		}
	});
	it('has a plain-text version with the same actions', () => {
		const built = build(work('booking_receipt'));
		for (const link of built.links) expect(built.text).toContain(link.href);
	});
});

describe('modality-specific instructions (D1)', () => {
	const detailPurposes = [
		'booking_receipt',
		'reschedule_receipt',
		'deposit_request',
		'reminder_72h',
		'reminder_24h'
	] as const;

	const depositPending = {
		appointment_id: 'appointment-1',
		status: 'pending',
		amount: 40000,
		currency: 'ARS',
		request_from: '2026-11-10T12:00:00.000Z',
		due_at: '2026-11-18T15:00:00.000Z',
		auto_cancel: true,
		waived_reason: null,
		recorded_at: null,
		reminder_opened_at: null,
		expired_at: null,
		revision: 1
	};

	const bothInstructionsSnapshot = (modality: 'in_person' | 'video', videoInstructions: string | null = 'Conectate al enlace de la consulta online 5 minutos antes.') => ({
		modality,
		integration: {
			is_active: true,
			public_key: 'a'.repeat(32),
			modality,
			video_instructions_snapshot: videoInstructions
		},
		business: {
			...snapshot().business,
			address: 'Presidente Roca 2906',
			address_instructions: 'Portón rojo, timbre 4B',
			maps_url: 'https://maps.app.goo.gl/ejemplo'
		}
	});

	it.each(detailPurposes)(
		'virtual %s muestra indicaciones online y nunca dirección ni indicaciones para llegar',
		(purpose) => {
			const snap = {
				...bothInstructionsSnapshot('video'),
				...(purpose === 'deposit_request' ? { deposit: depositPending } : {})
			};
			const built = build(work(purpose, {}, snap));
			for (const body of [built.text, built.html]) {
				expect(body).toContain('Modalidad: virtual');
				expect(body).toContain('Conectate al enlace de la consulta online 5 minutos antes.');
				expect(body).not.toContain('Presidente Roca 2906');
				expect(body).not.toContain('Portón rojo');
				expect(body).not.toContain('timbre 4B');
				expect(body).not.toContain('Cómo llegar');
				expect(body).not.toContain('maps.app.goo.gl');
			}
		}
	);

	it.each(detailPurposes)(
		'presencial %s muestra dirección e indicaciones para llegar y nunca indicaciones online',
		(purpose) => {
			const snap = {
				...bothInstructionsSnapshot('in_person'),
				...(purpose === 'deposit_request' ? { deposit: depositPending } : {})
			};
			const built = build(work(purpose, {}, snap));
			for (const body of [built.text, built.html]) {
				expect(body).toContain('Presidente Roca 2906');
				expect(body).toContain('Portón rojo, timbre 4B');
				expect(body).toContain('https://maps.app.goo.gl/ejemplo');
				expect(body).not.toContain('Modalidad: virtual');
				expect(body).not.toContain('Conectate al enlace de la consulta online');
			}
		}
	);

	it('turno virtual sin indicaciones online omite la línea de indicaciones aunque el consultorio tenga indicaciones físicas', () => {
		const built = build(work('booking_receipt', {}, bothInstructionsSnapshot('video', null)));
		for (const body of [built.text, built.html]) {
			expect(body).toContain('Modalidad: virtual');
			expect(body).not.toContain('Indicaciones:');
			expect(body).not.toContain('Portón rojo');
		}
	});

	it('comprobante de cancelación virtual nunca filtra dirección, mapa ni indicaciones para llegar', () => {
		const built = build(
			work('cancellation_receipt', {}, { ...bothInstructionsSnapshot('video'), status: 'cancelled', can_cancel: false, can_reschedule: false })
		);
		for (const body of [built.text, built.html]) {
			expect(body).not.toContain('Presidente Roca 2906');
			expect(body).not.toContain('Portón rojo');
			expect(body).not.toContain('Conectate al enlace');
			expect(body).not.toContain('maps.app.goo.gl');
		}
	});

	it.each(detailPurposes)(
		'P7: virtual %s vuelve clicable sólo enlaces https://, escapa HTML y aclara que el enlace vigente está en la página del turno',
		(purpose) => {
			const snap = {
				...bothInstructionsSnapshot(
					'video',
					'Ingresá por https://meet.google.com/abc-defg-hij. <script>alert(1)</script> http://inseguro.test javascript:alert(2)'
				),
				...(purpose === 'deposit_request' ? { deposit: depositPending } : {})
			};
			const built = build(work(purpose, {}, snap));
			expect(built.html).toContain('href="https://meet.google.com/abc-defg-hij"');
			expect(built.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
			expect(built.html).not.toContain('<script>');
			expect(built.html).not.toContain('href="http://inseguro.test"');
			expect(built.html).not.toContain('href="javascript:alert(2)"');
			expect(built.html).toMatch(/enlace vigente está siempre en la página de tu turno/i);
			expect(built.text).toContain('https://meet.google.com/abc-defg-hij');
			expect(built.text).toMatch(/enlace vigente está siempre en la página de tu turno/i);
		}
	);

	it('P7: virtual sin indicaciones no muestra aviso de enlace y presencial nunca muestra enlace ni aviso online', () => {
		const virtualEmpty = build(work('booking_receipt', {}, bothInstructionsSnapshot('video', '   ')));
		expect(virtualEmpty.html).not.toMatch(/enlace vigente/i);
		expect(virtualEmpty.text).not.toMatch(/enlace vigente/i);

		const inPerson = build(
			work('booking_receipt', {}, bothInstructionsSnapshot('in_person', 'https://meet.google.com/abc-defg-hij'))
		);
		expect(inPerson.html).not.toContain('meet.google.com');
		expect(inPerson.html).not.toMatch(/enlace vigente/i);
		expect(inPerson.text).not.toContain('meet.google.com');
		expect(inPerson.text).not.toMatch(/enlace vigente/i);
	});
});

describe('P5 y P2: ventana de autogestión, vencimiento consistente y motivo en cancelación automática', () => {
	const dueAt = '2026-11-18T15:00:00.000Z';
	const pendingDeposit = (autoCancel: boolean) => ({
		appointment_id: 'appointment-1',
		status: 'pending',
		amount: 40000,
		currency: 'ARS',
		request_from: '2026-11-10T12:00:00.000Z',
		due_at: dueAt,
		auto_cancel: autoCancel,
		waived_reason: null,
		recorded_at: null,
		reminder_opened_at: null,
		expired_at: null,
		revision: 1
	});

	it('P5: en correos enviados dentro de la ventana de autogestión omite Cancelar/Reprogramar y guía hacia WhatsApp', () => {
		const built = build(
			work('reminder_24h', {}, {
				can_cancel: false,
				can_reschedule: false,
				self_management_cutoff_hours: 48,
				self_management_cutoff_at: '2026-11-18T15:00:00.000Z',
				self_management_window_closed: true,
				business: { ...snapshot().business, whatsapp_contact_phone: '+5493415550123' }
			})
		);
		expect(built.links.map((l) => l.label)).toEqual(['Ver mi turno']);
		expect(built.html).not.toContain('accion=cancelar');
		expect(built.html).not.toContain('accion=reprogramar');
		expect(built.text).toMatch(/48\s*horas/i);
		expect(built.text).toContain('wa.me/5493415550123');
		expect(built.html).toContain('wa.me/5493415550123');
	});

	it('P2/P3: cuando auto_cancel es false muestra la fecha/hora límite exacta y nunca promete cancelación automática', () => {
		const built = build(
			work('booking_receipt', {}, {
				deposit: pendingDeposit(false),
				deposit_transfer_details: 'Alias prueba.sena'
			})
		);
		expect(built.text).toContain('18 de noviembre a las 12:00');
		expect(built.text).not.toMatch(/se cancela automáticamente/i);
		expect(built.html).not.toMatch(/se cancela automáticamente/i);
	});

	it('P2: el correo de cancelación automática por seña impaga explica el motivo con fecha/hora exacta e incluye WhatsApp del consultorio y enlace para volver a reservar', () => {
		const expiredDeposit = {
			...pendingDeposit(false),
			status: 'expired',
			expired_at: '2026-11-18T15:05:00.000Z'
		};
		const built = build(
			work('cancellation_receipt', {}, {
				status: 'cancelled',
				can_cancel: false,
				can_reschedule: false,
				new_booking_allowed: true,
				cancelled_by_deposit_expiry: true,
				deposit: expiredDeposit,
				business: { ...snapshot().business, whatsapp_contact_phone: '+5493415550123' }
			})
		);
		expect(built.text).toContain('se canceló automáticamente porque no se registró la seña antes del');
		expect(built.text).toContain('18 de noviembre a las 12:00');
		expect(built.html).toContain('se canceló automáticamente porque no se registró la seña antes del');
		expect(built.links.map((l) => l.label)).toEqual(['Reservar otro turno', 'Escribir al consultorio por WhatsApp']);
		expect(built.html).toContain('wa.me/5493415550123');
		expect(built.html).not.toContain('accion=cancelar');
		expect(built.html).not.toContain('accion=reprogramar');
	});
});

describe('parseAppointmentEmailWork', () => {
	it('refuses an unknown purpose', () => {
		expect(() => parseAppointmentEmailWork({ delivery_id: 'd', lease_token: 'l', purpose: 'promotion', recipient: 'x', token: null, unsubscribe_token: 'u', sender: { from_address: 'a', reply_to: 'b' }, preferences: { show_cancel: true, show_reschedule: true }, snapshot: {} })).toThrow();
	});
});

describe('Fase B UX-004 y UX-015: legibilidad, asuntos con consultorio y estilos de modo oscuro', () => {
	it('los 7 correos nombran al consultorio en el asunto, usan >= 16px en cuerpo y >= 14px en pie, e incluyen CSS para modo oscuro', () => {
		const depositPending = {
			appointment_id: 'appointment-1',
			status: 'pending',
			amount: 40000,
			currency: 'ARS',
			request_from: '2026-11-10T12:00:00.000Z',
			due_at: '2026-11-18T15:00:00.000Z',
			auto_cancel: true,
			waived_reason: null,
			recorded_at: null,
			reminder_opened_at: null,
			expired_at: null,
			revision: 1
		};
		const cases: Array<[AppointmentEmailWork['purpose'], Record<string, unknown>]> = [
			['booking_receipt', {}],
			['reschedule_receipt', {}],
			['cancellation_receipt', { status: 'cancelled', can_cancel: false, can_reschedule: false }],
			['deposit_request', { deposit: depositPending, deposit_transfer_details: 'Alias consultorio.sena' }],
			['deposit_expiring_reminder', { deposit: depositPending, deposit_transfer_details: 'Alias consultorio.sena' }],
			['reminder_72h', {}],
			['reminder_24h', {}]
		];
		for (const [purpose, snap] of cases) {
			const built = build(work(purpose, {}, snap));
			expect(built.subject).toContain('Consultorio Rojas');
			expect(built.html).toContain('prefers-color-scheme:dark');
			expect(built.html).toContain('font-size:16px');
			expect(built.html).toContain('font-size:14px');
			expect(built.html).not.toMatch(/font-size:\s*(1[0-3]|15)px/);
		}
	});
});

describe('Lote 7 (6.16): bloque «Qué traer» en correos activos con privacidad clínica', () => {
	const activePurposes = [
		'booking_receipt',
		'reschedule_receipt',
		'deposit_request',
		'deposit_expiring_reminder',
		'reminder_72h',
		'reminder_24h'
	] as const;

	const pendingDeposit = {
		appointment_id: 'appointment-1',
		status: 'pending',
		amount: 40000,
		currency: 'ARS',
		request_from: '2026-11-10T12:00:00.000Z',
		due_at: '2026-11-18T15:00:00.000Z',
		auto_cancel: true,
		waived_reason: null,
		recorded_at: null,
		reminder_opened_at: null,
		expired_at: null,
		revision: 1
	};

	const withDepositIfNeeded = (purpose: (typeof activePurposes)[number], snap: Record<string, unknown>) =>
		purpose === 'deposit_request' || purpose === 'deposit_expiring_reminder'
			? { ...snap, deposit: pendingDeposit, deposit_transfer_details: 'Alias consultorio.sena' }
			: snap;

	it.each(activePurposes)(
		'en %s incluye «Qué traer» con texto general y notas de obra social, sin nombrar obra social, prestación ni profesional',
		(purpose) => {
			const snap = withDepositIfNeeded(purpose, {
				patient_instructions_snapshot: 'Traer estudios previos de los últimos 6 meses.',
				insurance_instruction_notes: [
					'Credencial y número de afiliado.',
					'Requiere además token: enviarlo al momento de la consulta.'
				],
				insurance: 'Sancor Salud Privada'
			});
			const built = build(work(purpose, {}, snap));
			for (const body of [built.text, built.html]) {
				expect(body).toContain('Qué traer');
				expect(body).toContain('Traer estudios previos de los últimos 6 meses.');
				expect(body).toContain('Credencial y número de afiliado.');
				expect(body).toContain('Requiere además token: enviarlo al momento de la consulta.');
				expect(body).not.toMatch(/Sancor|Tratamiento de conducto|Dra\. Reservada/i);
			}
			expect(built.html).not.toMatch(/font-size:\s*(1[0-3]|15)px/);
			expect(built.html.indexOf('Traer estudios previos')).toBeLessThan(built.html.indexOf('Credencial y número'));
		}
	);

	it('funciona también en turnos virtuales sin romper la regla D1 (no agrega «Indicaciones:» ni dirección)', () => {
		const built = build(
			work('booking_receipt', {}, {
				modality: 'video',
				integration: { is_active: true, public_key: 'a'.repeat(32), modality: 'video', video_instructions_snapshot: null },
				patient_instructions_snapshot: null,
				insurance_instruction_notes: ['Orden digital desde https://mi.obra.test/app']
			})
		);
		expect(built.html).toContain('Qué traer');
		expect(built.html).toContain('href="https://mi.obra.test/app"');
		expect(built.html).not.toContain('Indicaciones:');
		expect(built.text).toContain('Qué traer');
		expect(built.text).toContain('Orden digital desde https://mi.obra.test/app');
		expect(built.text).not.toContain('Indicaciones:');
	});

	it('cubre las 4 combinaciones: sólo general, sólo obra social, ninguno y deduplicado', () => {
		const onlyGeneral = build(
			work('reminder_24h', {}, { patient_instructions_snapshot: 'Venir con 10 minutos de anticipación.', insurance_instruction_notes: [] })
		);
		expect(onlyGeneral.html).toContain('Qué traer');
		expect(onlyGeneral.html).toContain('Venir con 10 minutos de anticipación.');
		expect(onlyGeneral.html).not.toContain('<ul');

		const onlyInsurance = build(
			work('reminder_72h', {}, {
				patient_instructions_snapshot: '   ',
				insurance_instruction_notes: ['Credencial vigente.', '  Credencial vigente.  ', '', 123, 'Token al llegar.']
			})
		);
		expect(onlyInsurance.html).toContain('Qué traer');
		expect(onlyInsurance.html).toContain('<ul');
		expect(onlyInsurance.text.match(/Credencial vigente\./g)).toHaveLength(1);
		expect(onlyInsurance.text).toContain('- Token al llegar.');

		const neither = build(
			work('booking_receipt', {}, { patient_instructions_snapshot: null, insurance_instruction_notes: [] })
		);
		expect(neither.html).not.toContain('Qué traer');
		expect(neither.text).not.toContain('Qué traer');
	});

	it('nunca muestra «Qué traer» en el comprobante de cancelación', () => {
		const built = build(
			work('cancellation_receipt', {}, {
				status: 'cancelled',
				can_cancel: false,
				can_reschedule: false,
				patient_instructions_snapshot: 'Traer estudios.',
				insurance_instruction_notes: ['Credencial y orden.']
			})
		);
		for (const body of [built.text, built.html]) {
			expect(body).not.toContain('Qué traer');
			expect(body).not.toContain('Traer estudios.');
			expect(body).not.toContain('Credencial y orden.');
		}
	});

	it('escapa HTML, bloquea esquemas inseguros, preserva saltos de línea y mantiene la seña pendiente antes de «Qué traer»', () => {
		const built = build(
			work('booking_receipt', {}, {
				deposit: pendingDeposit,
				deposit_transfer_details: 'Alias consultorio.sena',
				patient_instructions_snapshot: 'Línea 1\nLínea 2 <script>alert(1)</script>',
				insurance_instruction_notes: ['Ver https://portal.ejemplo.com/orden y evitar http://malo.test javascript:alert(2)']
			})
		);
		expect(built.html).toContain('Línea 1<br>Línea 2 &lt;script&gt;alert(1)&lt;/script&gt;');
		expect(built.html).not.toContain('<script>');
		expect(built.html).toContain('href="https://portal.ejemplo.com/orden"');
		expect(built.html).not.toContain('href="http://malo.test"');
		expect(built.html).not.toContain('href="javascript:alert(2)"');
		expect(built.html.indexOf('Alias consultorio.sena')).toBeLessThan(built.html.indexOf('Qué traer'));
	});
});

describe('Lote 8 (UX-031): ergonomía táctil de botones/enlaces y destino de calendario', () => {
	it('apila cada botón en su propia fila de tabla con separación vertical real y bloques táctiles >= 44px para calendario y mapa', () => {
		const built = build(
			work('booking_receipt', {}, {
				schedule_revision: 4,
				business: { ...snapshot().business, maps_url: 'https://maps.app.goo.gl/ejemplo' }
			})
		);
		expect(built.html).toContain(`<tr><td style="padding:0 0 12px 0;"><a href="${siteUrl}/gestion/${token}?desde=4" class="em-btn-pri" style="display:block;width:100%;box-sizing:border-box;padding:14px 20px;`);
		expect(built.html).toContain(`<tr><td style="padding:0 0 12px 0;"><a href="${siteUrl}/gestion/${token}?accion=reprogramar&amp;desde=4" class="em-btn-sec" style="display:block;width:100%;`);
		expect(built.html).toContain(`<tr><td style="padding:0 0 0 0;"><a href="${siteUrl}/gestion/${token}?accion=cancelar&amp;desde=4" class="em-btn-sec" style="display:block;width:100%;`);
		expect(built.html).toContain(`href="${siteUrl}/gestion/${token}?accion=calendario&amp;desde=4" style="display:block;padding:12px 0;font-size:16px;`);
		expect(built.html).toContain(`href="https://maps.app.goo.gl/ejemplo" style="display:block;padding:12px 0;font-size:16px;`);
		expect(built.text).toContain(`Agregar a mi calendario: ${siteUrl}/gestion/${token}?accion=calendario&desde=4`);
		expect(built.html).not.toContain('/calendario.ics');
	});

	it('también mantiene >= 16px y clases de modo oscuro en el aviso de ventana cerrada con WhatsApp', () => {
		const built = build(
			work('reminder_24h', {}, {
				can_cancel: false,
				can_reschedule: false,
				self_management_cutoff_hours: 48,
				self_management_window_closed: true,
				business: { ...snapshot().business, whatsapp_contact_phone: '+5493415550123' }
			})
		);
		expect(built.html).not.toMatch(/font-size:\s*(1[0-3]|15)px/);
		expect(built.html).toContain('<p class="em-text" style="margin:0 0 12px;font-size:16px;');
		expect(built.html).toContain('<a class="em-link" href="https://wa.me/5493415550123');
	});
});
