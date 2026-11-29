import { describe, expect, it } from 'vitest';
import {
	comparePriceQuotes,
	formatQuotedPriceSummary,
	hasInsuranceQuote,
	previewMonthlyPrices,
	quotedPriceEstimateNotice,
	type PriceQuote
} from '$lib/booking/pricing';
import { parsePriceQuote, parseServicePriceLabels } from '$lib/scheduling/price-contracts';
import { buildAppointmentEmail, type AppointmentEmailWork } from '$lib/server/integrations/public/appointment-email-content';
import { buildPatientExportWorkbook, PATIENT_EXPORT_SHEET_DEFINITIONS } from '$lib/patient-export/workbook';
import { makePatientExportWorkbookInput } from '$lib/patient-export/test-fixtures';

const dualQuote = (overrides: Partial<PriceQuote> = {}): PriceQuote => ({
	amount: 40000,
	base_amount: 40000,
	current_amount: 40000,
	insurance_amount: 15000,
	insurance_base_amount: 15000,
	insurance_current_amount: 15000,
	currency: 'ARS',
	date: '2026-12-10',
	month: '2026-12-01',
	adjusted: false,
	hash: 'a'.repeat(64),
	revision: 1,
	policy_id: '11111111-1111-4111-8111-111111111111',
	...overrides
});

const singleQuote = (overrides: Partial<PriceQuote> = {}): PriceQuote => ({
	amount: 40000,
	base_amount: 40000,
	current_amount: 40000,
	currency: 'ARS',
	date: '2026-12-10',
	month: '2026-12-01',
	adjusted: false,
	hash: 'b'.repeat(64),
	revision: 1,
	policy_id: '11111111-1111-4111-8111-111111111111',
	...overrides
});

const emailWork = (
	purpose: AppointmentEmailWork['purpose'],
	snapshotOverrides: Record<string, unknown> = {}
): AppointmentEmailWork => ({
	deliveryId: 'd-p8',
	leaseToken: 'l-p8',
	purpose,
	recipient: 'paciente@example.test',
	token: purpose === 'cancellation_receipt' ? null : 'c'.repeat(64),
	unsubscribeToken: 'd'.repeat(64),
	sender: { fromAddress: 'turnos@consultorio.cita-suite.com.ar' },
	preferences: { showCancel: true, showReschedule: true },
	snapshot: {
		id: 'apt-p8',
		status: purpose === 'cancellation_receipt' ? 'cancelled' : 'reserved',
		starts_at: '2026-12-10T15:00:00.000Z',
		modality: 'in_person',
		patient_name: 'Lucia Prueba',
		service_name_snapshot: 'Consulta de prueba privada',
		professional_name_snapshot: 'Dra. Privada',
		deposit: null,
		deposit_transfer_details: null,
		price_quote_snapshot: dualQuote(),
		can_cancel: purpose !== 'cancellation_receipt',
		can_reschedule: purpose !== 'cancellation_receipt',
		new_booking_allowed: purpose === 'cancellation_receipt',
		integration: null,
		business: {
			name: 'Consultorio Prueba',
			slug: 'consultorio-prueba',
			timezone: 'America/Argentina/Buenos_Aires',
			address: 'Calle 123',
			address_instructions: null,
			maps_url: null,
			logo_url: null,
			phone: '+5493410000000',
			whatsapp_contact_phone: null
		},
		...snapshotOverrides
	}
});

describe('P8: cotización dual con obra social y particular, redondeo y textos coherentes con P6', () => {
	it('comparte mes base, porcentaje mensual, cambios específicos y redondeo entre particular y obra social', () => {
		const particular = previewMonthlyPrices('40000', '5', '1000', '2026-11', '2026-12', [], 4, '2026-11');
		const insurance = previewMonthlyPrices('15000', '5', '1000', '2026-11', '2026-12', [], 4, '2026-11');
		expect(particular.map((r) => r.amount)).toEqual([40000, 42000, 44000, 46000]);
		expect(insurance.map((r) => r.amount)).toEqual([15000, 16000, 17000, 17000]);
	});

	it('formatea ambos importes como «Con obra social: orden + $X · Particular: $Y» y conserva uno solo cuando falta el segundo', () => {
		expect(hasInsuranceQuote(dualQuote())).toBe(true);
		expect(hasInsuranceQuote(dualQuote({ insurance_amount: 0 }))).toBe(true);
		expect(hasInsuranceQuote(singleQuote())).toBe(false);

		const dual = formatQuotedPriceSummary(dualQuote());
		expect(dual.hasInsurance).toBe(true);
		expect(dual.insuranceLine).toMatch(/^Con obra social: orden \+ \$\s15\.000$/);
		expect(dual.particularLine).toMatch(/^Particular: \$\s40\.000$/);
		expect(dual.inline).toMatch(/^Con obra social: orden \+ \$\s15\.000 · Particular: \$\s40\.000$/);

		const zeroInsurance = formatQuotedPriceSummary(dualQuote({ insurance_amount: 0 }));
		expect(zeroInsurance.hasInsurance).toBe(true);
		expect(zeroInsurance.insuranceLine).toMatch(/^Con obra social: orden \+ \$\s0$/);

		const single = formatQuotedPriceSummary(singleQuote());
		expect(single.hasInsurance).toBe(false);
		expect(single.inline).toMatch(/^\$\s40\.000$/);
	});

	it('adapta la leyenda estimada de P6 a plural cuando hay dos importes ajustados y la omite si no hay ajuste', () => {
		expect(quotedPriceEstimateNotice(dualQuote({ adjusted: false }), 'booking')).toBeNull();
		expect(quotedPriceEstimateNotice(dualQuote({ adjusted: true }), 'booking')).toMatch(
			/Estos aranceles incluyen los ajustes.*valores estimados/i
		);
		expect(quotedPriceEstimateNotice(dualQuote({ adjusted: true }), 'registered')).toMatch(
			/Son valores estimados.*pueden actualizarse/i
		);
		expect(quotedPriceEstimateNotice(singleQuote({ adjusted: true }), 'booking')).toMatch(
			/Este arancel incluye los ajustes/i
		);
		expect(quotedPriceEstimateNotice(singleQuote({ adjusted: true }), 'registered')).toMatch(
			/Es un valor estimado/i
		);
	});

	it('valida los campos de obra social en parsePriceQuote y parseServicePriceLabels sin romper formatos previos', () => {
		const parsedDual = parsePriceQuote(dualQuote());
		expect(parsedDual?.insurance_amount).toBe(15000);
		expect(parsedDual?.insurance_base_amount).toBe(15000);
		expect(parsedDual?.insurance_current_amount).toBe(15000);
		expect(parsePriceQuote(singleQuote())?.insurance_amount).toBeUndefined();
		expect(() => parsePriceQuote({ ...dualQuote(), insurance_amount: -1 })).toThrow();
		expect(() => parsePriceQuote({ ...dualQuote(), insurance_amount: 12.5 })).toThrow();

		const labels = parseServicePriceLabels([
			{
				id: 'svc-dual',
				minimum: 40000,
				maximum: 40000,
				insurance_minimum: 15000,
				insurance_maximum: 15000,
				insurance_mixed: false,
				currency: 'ARS',
				mixed: false
			},
			{
				id: 'svc-single',
				minimum: 32000,
				maximum: 32000,
				currency: 'ARS',
				mixed: false
			}
		]);
		expect(labels.get('svc-dual')).toMatch(/Con obra social: orden \+ \$\s15\.000 · Particular: \$\s40\.000/);
		expect(labels.get('svc-single')).toMatch(/^\$\s32\.000$/);
	});

	it('compara ambos importes en reprogramación y detecta cambios en cualquiera de los dos', () => {
		const same = comparePriceQuotes(dualQuote(), dualQuote({ date: '2026-12-18' }));
		expect(same?.changed).toBe(false);
		expect(same?.particularChanged).toBe(false);
		expect(same?.insuranceChanged).toBe(false);

		const bothChanged = comparePriceQuotes(
			dualQuote({ amount: 40000, insurance_amount: 15000 }),
			dualQuote({ amount: 44000, insurance_amount: 16500, date: '2027-01-15', adjusted: true })
		);
		expect(bothChanged?.changed).toBe(true);
		expect(bothChanged?.particularChanged).toBe(true);
		expect(bothChanged?.insuranceChanged).toBe(true);
		expect(bothChanged?.particularDelta).toBe(4000);
		expect(bothChanged?.insuranceDelta).toBe(1500);

		const onlyInsuranceChanged = comparePriceQuotes(
			dualQuote({ amount: 40000, insurance_amount: 15000 }),
			dualQuote({ amount: 40000, insurance_amount: 16000 })
		);
		expect(onlyInsuranceChanged?.changed).toBe(true);
		expect(onlyInsuranceChanged?.particularChanged).toBe(false);
		expect(onlyInsuranceChanged?.insuranceChanged).toBe(true);
	});

	it('incluye ambos importes (o uno solo) en los correos activos con leyenda P6, sin revelar la prestación ni aparecer en cancelaciones', () => {
		const now = new Date('2026-12-01T12:00:00.000Z');
		for (const purpose of ['booking_receipt', 'reschedule_receipt', 'reminder_72h', 'reminder_24h'] as const) {
			const built = buildAppointmentEmail(
				emailWork(purpose, { price_quote_snapshot: dualQuote({ adjusted: true }) }),
				{ siteUrl: 'https://app.cita-suite.com.ar', now }
			);
			expect(built.send).toBe(true);
			if (!built.send) continue;
			expect(built.text).toMatch(/Con obra social: orden \+ \$\s15\.000/);
			expect(built.text).toMatch(/Particular: \$\s40\.000/);
			expect(built.text).toMatch(/Son valores estimados/);
			expect(built.html).toMatch(/Con obra social: orden \+ \$\s15\.000/);
			expect(built.html).toMatch(/Particular: \$\s40\.000/);
			expect(built.text).not.toMatch(/Consulta de prueba privada|Dra\. Privada/);
			expect(built.html).not.toMatch(/Consulta de prueba privada|Dra\. Privada/);
		}

		const singleEmail = buildAppointmentEmail(
			emailWork('booking_receipt', { price_quote_snapshot: singleQuote({ adjusted: false }) }),
			{ siteUrl: 'https://app.cita-suite.com.ar', now }
		);
		expect(singleEmail.send).toBe(true);
		if (singleEmail.send) {
			expect(singleEmail.text).toMatch(/Arancel para la fecha del turno: \$\s40\.000/);
			expect(singleEmail.text).not.toContain('obra social');
			expect(singleEmail.text).not.toContain('estimado');
		}

		const withoutPrice = buildAppointmentEmail(
			emailWork('booking_receipt', { price_quote_snapshot: null }),
			{ siteUrl: 'https://app.cita-suite.com.ar', now }
		);
		expect(withoutPrice.send).toBe(true);
		if (withoutPrice.send) {
			expect(withoutPrice.text).not.toMatch(/Arancel/);
		}

		const cancelled = buildAppointmentEmail(
			emailWork('cancellation_receipt', { price_quote_snapshot: dualQuote() }),
			{ siteUrl: 'https://app.cita-suite.com.ar', now }
		);
		expect(cancelled.send).toBe(true);
		if (cancelled.send) {
			expect(cancelled.text).not.toMatch(/Arancel|obra social/);
		}
	});

	it('agrega las dos columnas de arancel (particular y con obra social) a la hoja Turnos de la exportación Excel', () => {
		const turnosDef = PATIENT_EXPORT_SHEET_DEFINITIONS.find((s) => s.name === 'Turnos');
		expect(turnosDef?.headers).toContain('Arancel particular');
		expect(turnosDef?.headers).toContain('Arancel con obra social');

		const input = makePatientExportWorkbookInput();
		input.datasets.appointments[0] = {
			...input.datasets.appointments[0]!,
			quoted_particular_amount: '44000',
			quoted_insurance_amount: '16500'
		};
		const workbook = buildPatientExportWorkbook(input);
		const turnos = workbook.sheets.find((s) => s.name === 'Turnos')!;
		const particularIdx = turnos.headers.indexOf('Arancel particular');
		const insuranceIdx = turnos.headers.indexOf('Arancel con obra social');
		expect(particularIdx).toBeGreaterThan(-1);
		expect(insuranceIdx).toBeGreaterThan(-1);
		expect(turnos.rows[0]?.[particularIdx]).toEqual({ kind: 'number', value: 44000 });
		expect(turnos.rows[0]?.[insuranceIdx]).toEqual({ kind: 'number', value: 16500 });
	});
});
