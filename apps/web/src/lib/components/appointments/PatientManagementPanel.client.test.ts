/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Panel from './PatientManagementPanel.svelte';
import type { PatientManagementPanelData } from '$lib/scheduling/patient-management-page';
import type { ComponentProps } from 'svelte';
import { tick } from 'svelte';
import type { SubmitFunction } from '@sveltejs/kit';
const renderPanel = (props: ComponentProps<typeof Panel>) => render(Panel, { props });
const enhancement = vi.hoisted(() => ({ submitters: new Map<HTMLFormElement, SubmitFunction>(), goto: vi.fn(async () => {}) }));
vi.mock('$app/forms', () => ({ enhance: (node: HTMLFormElement, submit: SubmitFunction) => {
 enhancement.submitters.set(node, submit); return { destroy() { enhancement.submitters.delete(node); } };
} }));
vi.mock('$app/navigation', () => ({ goto: enhancement.goto }));
afterEach(cleanup);
const context = (overrides: Partial<PatientManagementPanelData> = {}): PatientManagementPanelData => ({
 url: '/gestion/personal-token', revision: 'observed-revision', operationId: 'original-operation', mode: 'overview',
 startsAt: '2026-12-01T12:00:00Z', timezone: 'America/Argentina/Cordoba', now: '2026-11-03T14:00:00Z',
 canCancel: true, canReschedule: true, date: '2026-12-02', slots: [], selectedStart: null,
 availabilityRevision: 9, integrationRevision: null, durationMinutes: 45, financialTerms: null, unavailableMessage: null,
 financialSummary: { appliedAmount: '0', forfeitedAmount: '0', unresolvedAmount: '0' }, ...overrides
});
describe('contextual patient management panel', () => {
 it('offers both independent available paths from a current appointment', () => {
  renderPanel({ context: context() });
  expect(screen.getByRole('link', { name: 'Cancelar turno' })).toHaveAttribute('href', '/gestion/personal-token?accion=cancelar');
  expect(screen.getByRole('link', { name: 'Reprogramar turno' })).toHaveAttribute('href', '/gestion/personal-token?accion=reprogramar');
 });
 it('asks cancellation explicitly, preserves the observed operation and offers the other allowed path', () => {
  const { container } = renderPanel({ context: context({ mode: 'cancel' }) });
  expect(screen.getByRole('heading', { name: '¿Querés cancelar este turno?' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Sí, cancelar turno' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Prefiero reprogramar' })).toBeVisible();
  expect(container.querySelector('input[name="expected_revision"]')).toHaveValue('observed-revision');
  expect(container.querySelector('input[name="operation_id"]')).toHaveValue('original-operation');
 });
 it('shows no cancel/reschedule action for a cancelled/past appointment even with a stale query mode', () => {
  renderPanel({ context: context({ mode: 'cancel', canCancel: false, canReschedule: false,
   financialSummary: { appliedAmount: '0', forfeitedAmount: '0', unresolvedAmount: '40000' } }) });
  expect(screen.queryByRole('button', { name: /cancelar|reprogramar/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /cancelar|reprogramar/i })).not.toBeInTheDocument();
  expect(screen.getByText(/dinero.*resolver/i)).toBeVisible();
 });
 it('offers the cancellation alternative on the selection screen, with no mutation button before a choice', () => {
  renderPanel({ context: context({ mode: 'reschedule' }) });
  expect(screen.getByRole('heading', { name: '¿Querés reprogramar este turno?' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Prefiero cancelar sin reprogramar' })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Confirmar reprogramación' })).not.toBeInTheDocument();
 });
 it('UX-032: muestra sólo días disponibles con PublicBookingDates (sin input date) y permite pasar al día, cambiarlo y confirmar', async () => {
  renderPanel({
   context: context({
    mode: 'reschedule',
    date: '',
    days: [{ date: '2026-12-02', label: 'Miércoles 2\u00a0de\u00a0diciembre', count: 3 }],
    dateWindow: { fromDate: '2026-12-01', toDate: '2026-12-14', previousFromDate: null, nextFromDate: '2026-12-15', horizonEnd: '2027-01-31' }
   })
  });
  expect(document.querySelector('input[type="date"]')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Ver horarios' })).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Elegí un día' })).toBeVisible();
  expect(screen.getByRole('link', { name: /Miércoles 2\s+de\s+diciembre/i })).toHaveAttribute(
   'href',
   '/gestion/personal-token?accion=reprogramar&fecha=2026-12-02'
  );
  expect(screen.getByRole('link', { name: 'Fechas siguientes' })).toHaveAttribute(
   'href',
   '/gestion/personal-token?accion=reprogramar&dates_from=2026-12-15'
  );
  expect(screen.queryByText(/Cambiar el profesional|Cambiar el servicio/)).not.toBeInTheDocument();
  cleanup();

  // Paso 2 y 3 con día y horario elegidos: ofrece «Cambiar» el día y recarga los días si el horario venció al confirmar.
  enhancement.goto.mockClear();
  renderPanel({ context: context({ mode: 'reschedule', date: '2026-12-02', selectedStart: '2026-12-02T12:00:00Z',
   slots: [{ starts_at: '2026-12-02T12:00:00Z', ends_at: '2026-12-02T12:45:00Z' }],
   financialTerms: { kind: 'none', unavailable_reason: null, required: false, amount: null, base_amount: null, currency: 'ARS',
    previous_applicable_payment_amount: '0', previous_payment_disposition: 'none', forfeit_amount: '0', credit_amount: '0',
    quote_amount: null, quote_remainder: null, request_from: null, due_at: null, auto_cancel: false, last_minute: false,
    terms_informed: false, current_deposit_status: null, current_deposit_amount: null, current_payment_allocation: null,
    request_days: null, deadline_hours: null, min_payment_hours: null }
  }) });
  expect(screen.getByRole('link', { name: 'Cambiar' })).toHaveAttribute('href', '/gestion/personal-token?accion=reprogramar');
  expect(screen.getByLabelText('Horarios disponibles')).toBeVisible();
  const confirmButton = screen.getByRole('button', { name: 'Confirmar reprogramación' });
  const form = confirmButton.closest('form')!;
  const submit = enhancement.submitters.get(form)!;
  const complete = await submit({
   action: new URL(form.action),
   formData: new FormData(form),
   formElement: form,
   controller: new AbortController(),
   cancel: vi.fn(),
   submitter: confirmButton
  });
  await complete!({
   action: new URL(form.action),
   formData: new FormData(form),
   formElement: form,
   update: vi.fn(),
   result: {
    type: 'failure',
    status: 409,
    data: {
     success: false,
     action: 'reschedule',
     reloadRescheduleDays: true,
     message: 'Ese horario ya no está disponible. Elegí otro de la lista; tu turno actual se conserva.'
    }
   }
  });
  await tick();
  expect(enhancement.goto).toHaveBeenCalledWith('/gestion/personal-token?accion=reprogramar', { invalidateAll: true });
  expect(screen.getByRole('alert')).toHaveTextContent('Ese horario ya no está disponible');
 });
 it('does not offer a hidden/denied alternative and keeps the no-change exit', () => {
  renderPanel({ context: context({ mode: 'cancel', canReschedule: false }) });
  expect(screen.queryByRole('link', { name: 'Prefiero reprogramar' })).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Conservar mi turno' })).toHaveAttribute('href', '/gestion/personal-token');
 });
 it('does not claim an unverified transport failure rolled back; retries only the original submitted operation', () => {
  const { container } = renderPanel({ context: context(), feedback: { message: 'No pudimos comprobar el resultado.', action: 'reschedule', retrySameOperation: true,
   submitted: { operation_id: 'lost-operation', expected_revision: 'old-revision', starts_at: '2026-12-02T12:00:00Z' } } });
  expect(screen.getByRole('button', { name: 'Reintentar la misma acción' })).toBeVisible();
  expect(container.querySelector('input[name="operation_id"]')).toHaveValue('lost-operation');
  expect(container.querySelector('input[name="expected_revision"]')).toHaveValue('old-revision');
  expect(screen.queryByRole('link', { name: 'Cancelar turno' })).not.toBeInTheDocument();
 });
 it('keeps the original request on a browser-side network error before a server response can arrive', async () => {
  const { container } = renderPanel({ context: context({ mode: 'cancel' }) });
  const button = screen.getByRole('button', { name: 'Sí, cancelar turno' });
  const form = button.closest('form')!; const action = new URL(form.action); const formData = new FormData(form);
  const submit = enhancement.submitters.get(form)!;
  const complete = await submit({ action, formData, formElement: form, controller: new AbortController(), cancel: vi.fn(), submitter: button });
  if (!complete) throw new Error('Expected progressive form continuation');
  const update = vi.fn();
  await complete({ action, formData, formElement: form, update, result: { type: 'error', status: 500, error: new Error('network unavailable') } });
  await tick();
  expect(update).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Reintentar la misma acción' })).toBeVisible();
  expect(container.querySelector('input[name="operation_id"]')).toHaveValue('original-operation');
  expect(container.querySelector('input[name="expected_revision"]')).toHaveValue('observed-revision');
  expect(screen.getByRole('alert')).not.toHaveTextContent(/network unavailable|no se guardó/i);
  expect(screen.getByRole('alert')).toHaveFocus();
 });
 it('P5: dentro de la ventana de autogestión oculta Cancelar y Reprogramar, nunca ofrece confirmar asistencia y muestra el aviso con WhatsApp', () => {
  renderPanel({
   context: context({
    canCancel: false,
    canReschedule: false,
    selfManagementCutoffHours: 48,
    selfManagementCutoffAt: '2026-11-29T12:00:00Z',
    selfManagementWindowClosed: true,
    practiceWhatsApp: {
     whatsappUrl: 'https://wa.me/5493415550123?text=Hola',
     whatsappWebUrl: 'https://web.whatsapp.com/send?phone=5493415550123&text=Hola'
    }
   })
  });
  expect(screen.queryByRole('button', { name: 'Confirmo que voy' })).not.toBeInTheDocument();
  expect(document.querySelector('form[action="?/confirm"]')).toBeNull();
  expect(screen.queryByRole('link', { name: 'Cancelar turno' })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Reprogramar turno' })).not.toBeInTheDocument();
  expect(screen.getByText(/48\s*horas antes/i)).toBeVisible();
  expect(screen.getByRole('link', { name: /WhatsApp/i })).toHaveAttribute('href', expect.stringMatching(/wa\.me|web\.whatsapp\.com/));
 });
 it('P5: al elegir un nuevo horario dentro de la ventana de autogestión avisa antes de confirmar que ya no podrá cambiarse online', () => {
  renderPanel({
   context: context({
    mode: 'reschedule',
    now: '2026-12-01T14:00:00Z',
    selectedStart: '2026-12-02T12:00:00Z',
    selfManagementCutoffHours: 48,
    slots: [{ starts_at: '2026-12-02T12:00:00Z', ends_at: '2026-12-02T12:45:00Z' }],
    financialTerms: {
     kind: 'none', unavailable_reason: null, required: false, amount: null, base_amount: null, currency: 'ARS',
     previous_applicable_payment_amount: '0', previous_payment_disposition: 'none', forfeit_amount: '0', credit_amount: '0',
     quote_amount: null, quote_remainder: null, request_from: null, due_at: null, auto_cancel: false, last_minute: false,
     terms_informed: false, current_deposit_status: null, current_deposit_amount: null, current_payment_allocation: null,
     request_days: null, deadline_hours: null, min_payment_hours: null
    }
   })
  });
  expect(screen.getByText(/ya no se podrá cancelar ni reprogramar online/i)).toBeVisible();
 });
 it('UX-036: oculta el cuadro vacío «Gestionar mi turno» en turnos cancelados sin avisos pendientes', () => {
  const { container } = renderPanel({
   context: context({ mode: 'cancel', canCancel: false, canReschedule: false }),
   isCancelled: true
  });
  expect(container.querySelector('section')).toBeNull();
  expect(screen.queryByRole('heading', { name: 'Gestionar mi turno' })).not.toBeInTheDocument();
  expect(screen.queryByText(/Este turno no admite cambios online/)).not.toBeInTheDocument();
 });
 it('UX-036: en un turno cancelado conserva mensajes de confirmación y dinero registrado sin el texto redundante', () => {
  renderPanel({
   context: context({
    mode: 'overview',
    canCancel: false,
    canReschedule: false,
    financialSummary: { appliedAmount: '0', forfeitedAmount: '10000', unresolvedAmount: '25000' }
   }),
   feedback: { success: true, action: 'cancel', message: 'Tu turno quedó cancelado.' },
   isCancelled: true
  });
  expect(screen.getByRole('status')).toHaveTextContent('Tu turno quedó cancelado.');
  expect(screen.getByText(/dinero registrado por resolver/i)).toBeVisible();
  expect(screen.getByText(/Señas anteriores que dejaron de aplicarse/i)).toBeVisible();
  expect(screen.queryByRole('heading', { name: 'Gestionar mi turno' })).not.toBeInTheDocument();
  expect(screen.queryByText(/Este turno no admite cambios online/)).not.toBeInTheDocument();
 });
 it('UX-036: en un turno pasado no cancelado mantiene intacto «Gestionar mi turno»', () => {
  renderPanel({
   context: context({ mode: 'overview', canCancel: false, canReschedule: false }),
   isCancelled: false
  });
  expect(screen.getByRole('heading', { name: 'Gestionar mi turno' })).toBeVisible();
  expect(screen.getByText(/Este turno no admite cambios online/)).toBeVisible();
 });
});
