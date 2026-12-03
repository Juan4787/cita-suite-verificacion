/** @vitest-environment jsdom */
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';

vi.mock('$app/forms', () => ({ enhance: () => ({ destroy() {} }) }));
vi.mock('$app/navigation', () => ({
	afterNavigate: () => undefined,
	goto: vi.fn(async () => {}),
	invalidateAll: vi.fn(async () => {}),
	replaceState: () => undefined
}));
vi.mock('$app/state', () => ({
	page: {
		url: new URL(
			'https://booking.example.test/reservar/consultorio?service_id=service&professional_id=professional&date=2027-01-15&slot=2027-01-15T12%3A00%3A00.000Z'
		)
	},
	navigating: { to: null }
}));
vi.mock('$lib/ui/confirm-action', () => ({
	guardUnsavedChanges: () => undefined,
	confirmAction: async () => true
}));
vi.mock('$lib/ui/styled-controls', () => ({
	styledDate: () => undefined,
	styledSelect: () => undefined
}));

import PricePolicyEditor from './PricePolicyEditor.svelte';
import PublicBookingFlow from './PublicBookingFlow.svelte';
import PublicAppointmentPage from '$lib/components/appointments/PublicAppointmentPage.svelte';
import PatientManagementPanel from '$lib/components/appointments/PatientManagementPanel.svelte';
import SenasConfigPage from '../../routes/odonto/configuracion/senas/+page.svelte';

afterEach(cleanup);

const dualQuote = {
	amount: 44000,
	base_amount: 40000,
	current_amount: 40000,
	insurance_amount: 16500,
	insurance_base_amount: 15000,
	insurance_current_amount: 15000,
	currency: 'ARS',
	date: '2027-01-15',
	month: '2027-01-01',
	adjusted: true,
	hash: 'a'.repeat(64),
	revision: 1,
	policy_id: '11111111-1111-4111-8111-111111111111'
};

describe('P8: pantallas de precios con obra social y particular', () => {
	it('PricePolicyEditor permite cargar arancel con obra social opcional, muestra vista previa de 3 columnas y serializa ambos importes', async () => {
		const { container } = render(PricePolicyEditor, {
			services: [{ id: 'svc-1', name: 'Primera consulta' }],
			professionalId: 'prof-1',
			currentMonth: '2026-11',
			policies: [
				{
					service_id: 'svc-1',
					professional_id: 'prof-1',
					base_amount: 40000,
					insurance_base_amount: 15000,
					base_month: '2026-11-01',
					first_adjustment_month: '2026-12-01',
					monthly_percentage: 10,
					rounding_unit: 1000,
					currency: 'ARS',
					revision: 1,
					service_price_monthly_adjustments: []
				}
			]
		});

		const insuranceInput = screen.getByLabelText(/Arancel con obra social/i) as HTMLInputElement;
		expect(insuranceInput.value).toBe('15000');
		expect(screen.getByRole('columnheader', { name: 'Particular' })).toBeVisible();
		expect(screen.getByRole('columnheader', { name: 'Con obra social' })).toBeVisible();
		const configInput = container.querySelector<HTMLInputElement>('input[name="price_configuration"]')!;
		expect(JSON.parse(configInput.value)).toMatchObject({
			base_amount: '40000',
			insurance_base_amount: '15000',
			rounding_unit: '1000'
		});

		await fireEvent.input(insuranceInput, { target: { value: '' } });
		expect(screen.queryByRole('columnheader', { name: 'Con obra social' })).not.toBeInTheDocument();
		expect(JSON.parse(configInput.value).insurance_base_amount).toBeNull();
	});

	it('PublicBookingFlow muestra ambos importes y leyenda estimada coherente con P6 en confirmación', () => {
		render(PublicBookingFlow, {
			data: {
				priceQuote: dualQuote,
				depositTerms: { '2027-01-15T12:00:00.000Z': undefined as never },
				state: {
					business: { name: 'Consultorio Prueba', timezone: 'America/Argentina/Buenos_Aires' },
					services: [
						{
							id: 'service',
							name: 'Primera consulta',
							description: null,
							duration_minutes: 60,
							price_label: 'Con obra social: orden + $ 15.000 · Particular: $ 40.000'
						}
					],
					professionals: [{ id: 'professional', name: 'Dra. Prueba', specialty: null }],
					days: [{ date: '2027-01-15', label: 'Viernes 15 de enero', count: 1 }],
					slots: [
						{
							date: '2027-01-15',
							time: '09:00',
							starts_at: '2027-01-15T12:00:00.000Z',
							ends_at: '2027-01-15T13:00:00.000Z',
							professional_id: 'professional',
							professional_name: 'Dra. Prueba'
						}
					],
					issue: null
				},
				selected: {
					serviceId: 'service',
					professionalId: 'professional',
					professionalIds: [],
					bookingMode: 'individual',
					date: '2027-01-15'
				},
				mapsLink: null,
				turnstileSiteKey: null,
				bookingRequestId: '10000000-0000-4000-8000-000000000001',
				integration: null,
				presentation: null,
				demo: false
			} as never
		});

		expect(screen.getByText(/Con obra social: orden \+ \$\s16\.500/)).toBeVisible();
		expect(screen.getByText(/Particular: \$\s44\.000/)).toBeVisible();
		expect(screen.getByText(/Estos aranceles incluyen los ajustes/i)).toBeVisible();
	});

	it('PublicAppointmentPage muestra ambos importes en «Arancel registrado al reservar» con leyenda P6', () => {
		render(PublicAppointmentPage, {
			data: {
				appointment: {
					id: 'apt-1',
					token: 't'.repeat(64),
					status: 'reserved',
					starts_at: '2027-01-15T12:00:00.000Z',
					ends_at: '2027-01-15T13:00:00.000Z',
					service_name_snapshot: 'Primera consulta',
					professional_name_snapshot: 'Dra. Prueba',
					professional_count: 1,
					is_joint: false,
					calendar_action_status: 'offered',
					calendar_action_at: null,
					calendar_action_count: 0,
					calendar_sequence: 0,
					calendar_update_required_at: null,
					patient_name: 'Lucia',
					booking_context: null,
					patient_instructions_snapshot: null,
					public_reminder_description_snapshot: null,
					price_quote_snapshot: dualQuote,
					deposit: null,
					deposit_transfer_details: null,
					public_status_label: 'Reservado',
					public_actions_available: true,
					can_cancel: true,
					can_confirm: true,
					can_request_reschedule: true,
					is_past: false,
					business: {
						id: 'biz-1',
						name: 'Consultorio Prueba',
						slug: 'consultorio-prueba',
						timezone: 'America/Argentina/Buenos_Aires',
						phone: null,
						logo_url: null,
						address: 'Calle 123',
						address_instructions: null,
						maps_url: null,
						is_active: true,
						public_booking_enabled: true,
						cancellation_policy: null
					}
				},
				management: null,
				message: '',
				created: false,
				suggestedAction: '',
				demo: false,
				device: 'desktop',
				isSoon: false,
				vapidPublicKey: null,
				publicSiteUrl: 'https://app.cita-suite.com.ar',
				notificationBrowser: { supported: false, mobile: false, label: 'Desktop' },
				googleCalendar: { available: false, state: 'none', current: false, reminderLabel: '' },
				calendarMessage: null,
				remindersEnabled: false,
				practiceWhatsApp: null,
				depositWhatsApp: null,
				rebookUrl: null
			} as never
		});

		expect(screen.getByText(/Con obra social: orden \+ \$\s16\.500/)).toBeVisible();
		expect(screen.getByText(/Particular: \$\s44\.000/)).toBeVisible();
		expect(screen.getByText(/Son valores estimados según los ajustes/i)).toBeVisible();
	});

	it('PatientManagementPanel compara ambos importes al reprogramar y envía el hash de la nueva cotización', () => {
		const { container } = render(PatientManagementPanel, {
			props: {
				context: {
					url: '/gestion/token-p8',
					revision: 'r'.repeat(64),
					operationId: 'op-p8',
					mode: 'reschedule',
					startsAt: '2026-12-10T12:00:00Z',
					timezone: 'America/Argentina/Buenos_Aires',
					now: '2026-12-01T12:00:00Z',
					canCancel: true,
					canReschedule: true,
					date: '2027-01-15',
					slots: [{ starts_at: '2027-01-15T12:00:00Z', ends_at: '2027-01-15T13:00:00Z' }],
					selectedStart: '2027-01-15T12:00:00Z',
					availabilityRevision: 3,
					integrationRevision: null,
					durationMinutes: 60,
					currentPriceQuote: { ...dualQuote, amount: 40000, insurance_amount: 15000, date: '2026-12-10', adjusted: false },
					reschedulePriceQuote: dualQuote,
					financialTerms: {
						kind: 'none',
						unavailable_reason: null,
						required: false,
						amount: null,
						base_amount: null,
						currency: 'ARS',
						previous_applicable_payment_amount: '0',
						previous_payment_disposition: 'none',
						forfeit_amount: '0',
						credit_amount: '0',
						quote_amount: '44000',
						quote_remainder: '44000',
						request_from: null,
						due_at: null,
						auto_cancel: false,
						last_minute: false,
						terms_informed: false,
						current_deposit_status: null,
						current_deposit_amount: null,
						current_payment_allocation: null,
						request_days: null,
						deadline_hours: null,
						min_payment_hours: null
					},
					unavailableMessage: null,
					financialSummary: { appliedAmount: '0', forfeitedAmount: '0', unresolvedAmount: '0' }
				}
			}
		});

		const comparison = container.querySelector('[data-reschedule-price-comparison]') as HTMLElement;
		expect(comparison).toBeVisible();
		expect(comparison).toHaveTextContent(/Con obra social: orden \+ \$\s15\.000/);
		expect(comparison).toHaveTextContent(/Particular: \$\s40\.000/);
		expect(comparison).toHaveTextContent(/Con obra social: orden \+ \$\s16\.500/);
		expect(comparison).toHaveTextContent(/Particular: \$\s44\.000/);
		expect(container.querySelector('input[name="reschedule_price_quote_hash"]')).toHaveValue(dualQuote.hash);
	});

	it('Configuración de señas aclara que la seña por porcentaje se calcula sobre el arancel particular', () => {
		render(SenasConfigPage, {
			data: {
				demo: false,
				context: {},
				policy: {
					revision: 1,
					enabled: true,
					autoCancelEnabled: true,
					amountMode: 'percentage',
					fixedAmount: null,
					percentage: 35,
					requestDays: 7,
					deadlineHours: 48,
					minPaymentHours: 24,
					transferDetails: 'Alias prueba',
					appliesToManual: true,
					excludedServiceIds: []
				},
				services: [{ id: 's1', name: 'Consulta', fee: 'all' }],
				whatsappConfigured: true,
				automationStopped: false
			} as never
		});

		expect(screen.getByText(/se calcula sobre el arancel particular/i)).toBeVisible();
	});
});
