import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadPatientManagementScreen, submitPatientManagementAction } from './patient-management-flow';
import {
 applyPatientManagementCommand,
 listPatientManagementSlots,
 loadPatientManagementBusinessLimits,
 loadPatientManagementView
} from './patient-management';
vi.mock('./patient-management', async importOriginal => ({ ...await importOriginal<typeof import('./patient-management')>(),
 applyPatientManagementCommand: vi.fn(),
 listPatientManagementSlots: vi.fn(),
 loadPatientManagementBusinessLimits: vi.fn(),
 loadPatientManagementView: vi.fn()
}));
vi.mock('$env/dynamic/private', () => ({ env: {} }));
vi.mock('$env/dynamic/public', () => ({ env: {} }));
vi.mock('$lib/server/platform/logging', () => ({ logServerFailure: vi.fn() }));
const access = { token: 'a'.repeat(64), legacy: false };
const view = () => ({ appointment: { starts_at: '2026-12-01T12:00:00Z', can_cancel: true, can_request_reschedule: true, can_confirm: true,
 business: { id: 'b1', slug: 'consultorio', timezone: 'America/Argentina/Cordoba' } }, now: '2026-11-03T14:00:00Z', revision: 'b'.repeat(64),
 financialTerms: null, financialSummary: { appliedAmount: '0', forfeitedAmount: '0', unresolvedAmount: '0' }, integration: null });
const businessLimits = () => ({
 id: 'b1', is_active: true, public_booking_enabled: true, timezone: 'America/Argentina/Cordoba',
 allow_same_day_booking: true, min_booking_notice_minutes: 60, max_booking_days_ahead: 90
});
const request = (fields: Record<string, string>) => new Request('https://app.test/gestion/token?/cancel', { method: 'POST', body: new URLSearchParams(fields) });
const fields = () => ({ operation_id: 'a1000000-0000-4000-8000-000000000001', expected_revision: 'b'.repeat(64), confirm_cancel: 'true' });

beforeEach(() => {
 vi.mocked(loadPatientManagementBusinessLimits).mockResolvedValue(businessLimits());
});

describe('patient management screen/controller', () => {
 it('loads the selected financial preview and current presentation together once, never on a separate identity read', async () => {
  vi.mocked(loadPatientManagementView).mockResolvedValue(view() as never);
  vi.mocked(listPatientManagementSlots).mockResolvedValue({ slots: [{ date: '2026-12-02', starts_at: '2026-12-02T12:00:00Z', ends_at: '2026-12-02T12:45:00Z' }], availabilityRevision: 9 } as never);
  vi.mocked(loadPatientManagementView).mockClear();
  const screen = await loadPatientManagementScreen({} as never, access, new URL('https://app.test/gestion/token?accion=reprogramar&fecha=2026-12-02&horario=2026-12-02T12%3A00%3A00Z'));
  expect(loadPatientManagementView).toHaveBeenCalledExactlyOnceWith(expect.anything(), access, '2026-12-02T12:00:00Z');
  expect(screen?.panel.selectedStart).toBe('2026-12-02T12:00:00Z'); expect(screen?.panel.url).toBe(`/gestion/${access.token}`);
 });
 it('UX-032: sin fecha elegida lista ventana de 14 días excluyendo días vacíos y días cuyo único horario es el turno actual', async () => {
  vi.mocked(loadPatientManagementView).mockResolvedValue(view() as never);
  vi.mocked(listPatientManagementSlots).mockResolvedValue({
   slots: [
    // Único horario del 2026-12-01 es el turno actual -> ese día NO debe aparecer.
    { date: '2026-12-01', starts_at: '2026-12-01T12:00:00Z', ends_at: '2026-12-01T12:45:00Z' },
    { date: '2026-12-02', starts_at: '2026-12-02T12:00:00Z', ends_at: '2026-12-02T12:45:00Z' },
    { date: '2026-12-04', starts_at: '2026-12-04T15:00:00Z', ends_at: '2026-12-04T15:45:00Z' }
   ],
   availabilityRevision: 9
  } as never);
  const screen = await loadPatientManagementScreen({} as never, access, new URL('https://app.test/gestion/token?accion=reprogramar'));
  expect(screen?.panel.date).toBe('');
  expect(screen?.panel.days?.map(day => day.date)).toEqual(['2026-12-02', '2026-12-04']);
  expect(screen?.panel.dateWindow).toMatchObject({ fromDate: '2026-11-03', toDate: '2026-11-17', nextFromDate: '2026-11-18' });
 });
 it('UX-032: si el consultorio apagó la reserva online muestra mensaje claro y no ofrece horarios ni días', async () => {
  vi.mocked(loadPatientManagementView).mockResolvedValue(view() as never);
  vi.mocked(loadPatientManagementBusinessLimits).mockRejectedValueOnce(new Error('APPOINTMENT_RESCHEDULE_UNAVAILABLE'));
  vi.mocked(listPatientManagementSlots).mockClear();
  const screen = await loadPatientManagementScreen({} as never, access, new URL('https://app.test/gestion/token?accion=reprogramar'));
  expect(listPatientManagementSlots).not.toHaveBeenCalled();
  expect(screen?.panel.days).toEqual([]);
  expect(screen?.panel.slots).toEqual([]);
  expect(screen?.panel.dateWindow).toBeNull();
  expect(screen?.panel.unavailableMessage).toMatch(/No se puede reprogramar este turno online/);
 });
 it('does not calculate slots in cancellation mode and never executes a command on GET', async () => {
  vi.mocked(loadPatientManagementView).mockResolvedValue(view() as never); vi.mocked(listPatientManagementSlots).mockClear(); vi.mocked(applyPatientManagementCommand).mockClear();
  const screen = await loadPatientManagementScreen({} as never, access, new URL('https://app.test/gestion/token?accion=cancelar'));
  expect(screen?.panel.mode).toBe('cancel'); expect(listPatientManagementSlots).not.toHaveBeenCalled(); expect(applyPatientManagementCommand).not.toHaveBeenCalled();
 });
 it('cannot select an injected unavailable time from a URL', async () => {
  vi.mocked(loadPatientManagementView).mockResolvedValue(view() as never);
  vi.mocked(listPatientManagementSlots).mockResolvedValue({ slots: [], availabilityRevision: 9 } as never);
  const screen = await loadPatientManagementScreen({} as never, access, new URL('https://app.test/gestion/token?accion=reprogramar&horario=2026-12-02T12%3A00%3A00Z'));
  expect(screen?.panel.selectedStart).toBeNull();
 });
 it('does not call the time the patient just moved to unavailable: after saving, the page reloads with that same address', async () => {
  vi.mocked(loadPatientManagementView).mockResolvedValue(view() as never);
  vi.mocked(listPatientManagementSlots).mockResolvedValue({ slots: [{ date: '2026-12-01', starts_at: '2026-12-01T12:00:00Z', ends_at: '2026-12-01T12:45:00Z' }], availabilityRevision: 9 } as never);
  const moved = await loadPatientManagementScreen({} as never, access, new URL('https://app.test/gestion/token?accion=reprogramar&fecha=2026-12-01&horario=2026-12-01T12%3A00%3A00Z'));
  expect(moved?.panel.selectedStart).toBeNull();
  expect(moved?.panel.unavailableMessage).toBeNull();
  vi.mocked(listPatientManagementSlots).mockResolvedValue({ slots: [], availabilityRevision: 9 } as never);
  const taken = await loadPatientManagementScreen({} as never, access, new URL('https://app.test/gestion/token?accion=reprogramar&fecha=2026-12-02&horario=2026-12-02T12%3A00%3A00Z'));
  expect(taken?.panel.unavailableMessage).toMatch(/ya no está disponible/);
 });
 it('UX-032: ante APPOINTMENT_RESCHEDULE_TIME_INVALID al confirmar avisa y marca reloadRescheduleDays', async () => {
  vi.mocked(applyPatientManagementCommand).mockRejectedValueOnce(new Error('APPOINTMENT_RESCHEDULE_TIME_INVALID'));
  const rescheduleRequest = new Request('https://app.test/gestion/token?/reschedule', {
   method: 'POST',
   body: new URLSearchParams({
    operation_id: 'a1000000-0000-4000-8000-000000000001',
    expected_revision: 'b'.repeat(64),
    starts_at: '2026-12-02T12:00:00Z',
    availability_revision: '9',
    integration_revision: '',
    financial_terms: '{}'
   })
  });
  const result = await submitPatientManagementAction({} as never, access, 'reschedule', rescheduleRequest);
  expect(result.success).toBe(false);
  expect(result.reloadRescheduleDays).toBe(true);
  expect(result.message).toContain('Ese horario ya no está disponible');
 });
 it('requires the explicit cancellation confirmation and does not call the command on an incomplete form', async () => {
  vi.mocked(applyPatientManagementCommand).mockClear();
  const result = await submitPatientManagementAction({} as never, access, 'cancel', request({ ...fields(), confirm_cancel: 'false' }));
  expect(result.success).not.toBe(true); expect(applyPatientManagementCommand).not.toHaveBeenCalled();
 });
 it('preserves the submitted revision/operation and returns the committed result without inventing a fresh expectation', async () => {
  vi.mocked(applyPatientManagementCommand).mockResolvedValue({ changed: true, status: 'cancelled' } as never);
  const result = await submitPatientManagementAction({} as never, access, 'cancel', request(fields()));
  expect(result.success).toBe(true);
  expect(applyPatientManagementCommand).toHaveBeenLastCalledWith(expect.anything(), access, expect.objectContaining({ operationId: fields().operation_id, expectedRevision: fields().expected_revision, action: 'cancel' }));
 });
 it('keeps the exact original fields for a transport-uncertain retry, with no false rollback statement', async () => {
  vi.mocked(applyPatientManagementCommand).mockRejectedValue(new Error('fetch failed'));
  const result = await submitPatientManagementAction({} as never, access, 'cancel', request(fields()));
  expect(result.retrySameOperation).toBe(true); expect(result.submitted).toEqual(fields()); expect(result.message).not.toMatch(/no se guardó|fetch/);
 });
 it.each([null, { status: 'cancelled' }])('does not treat an invalid command reply %j as an invalid patient form', async reply => {
  const actual = await vi.importActual<typeof import('./patient-management')>('./patient-management');
  vi.mocked(applyPatientManagementCommand).mockImplementationOnce(actual.applyPatientManagementCommand);
  const rpc = vi.fn().mockResolvedValue({ data: reply, error: null });
  const result = await submitPatientManagementAction({ rpc } as never, access, 'cancel', request(fields()));
  expect(rpc).toHaveBeenCalledExactlyOnceWith('apply_patient_appointment_management', expect.objectContaining({ p_operation_id: fields().operation_id }));
  expect(result.success).toBe(false);
  expect(result.retrySameOperation).toBe(true);
  expect(result.submitted).toEqual(fields());
  expect(result.message).toMatch(/No pudimos comprobar el resultado/);
  expect(result.message).not.toMatch(/Revisá el turno y sus condiciones|no se guardó|appointment\.management/);
 });
 it('still rejects invalid input before dispatch, without suggesting an uncertain-operation retry', async () => {
  const actual = await vi.importActual<typeof import('./patient-management')>('./patient-management');
  vi.mocked(applyPatientManagementCommand).mockImplementationOnce(actual.applyPatientManagementCommand);
  const rpc = vi.fn();
  const result = await submitPatientManagementAction({ rpc } as never, access, 'cancel', request({ ...fields(), operation_id: 'invalid' }));
  expect(rpc).not.toHaveBeenCalled();
  expect(result.retrySameOperation).toBe(false);
  expect(result.message).toBe('Revisá el turno y sus condiciones antes de confirmar la acción.');
 });
 it('requires review instead of retrying a known stale revision without consent', async () => {
  vi.mocked(applyPatientManagementCommand).mockRejectedValue(new Error('APPOINTMENT_MANAGEMENT_CHANGED'));
  const result = await submitPatientManagementAction({} as never, access, 'cancel', request(fields()));
  expect(result.retrySameOperation).toBe(false); expect(result.submitted?.expected_revision).toBe(fields().expected_revision);
 });
 it('rejects duplicate fields and an oversized body before executing the command', async () => {
  vi.mocked(applyPatientManagementCommand).mockClear();
  const duplicates = new URLSearchParams(fields()); duplicates.append('operation_id', fields().operation_id);
  await submitPatientManagementAction({} as never, access, 'cancel', new Request('https://app.test', { method: 'POST', body: duplicates }));
  await submitPatientManagementAction({} as never, access, 'cancel', request({ ...fields(), note: 'x'.repeat(70000) }));
  expect(applyPatientManagementCommand).not.toHaveBeenCalled();
 });
});
