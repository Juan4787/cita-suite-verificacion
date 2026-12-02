/** @vitest-environment jsdom */

import { cleanup, render, screen, within } from '@testing-library/svelte';
import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ search: '' }));
vi.mock('$app/state', () => ({
	page: {
		get url() {
			return new URL(`http://localhost/odonto/senas${state.search}`);
		}
	}
}));

import Page from './+page.svelte';

const row = (overrides: Record<string, unknown> = {}) => ({
	appointmentId: '00000000-0000-4000-8000-0000000000a1',
	patientId: 'patient-1',
	patientName: 'Ana Pérez',
	turnLabel: 'viernes 20 de noviembre a las 10:00',
	amountLabel: '$ 40.000',
	dueLabel: 'miércoles 18 de noviembre a las 10:00',
	section: 'to_request',
	revision: 3,
 managementRevision: 'a'.repeat(64),
	appointmentStatus: 'reserved',
	hasPhone: true,
 canPrepareDelivery: true,
	reminder: null,
	cancellation: null,
	...overrides
});

const SECTIONS = [
	{ id: 'to_request', title: 'Para pedir', folded: false },
	{ id: 'due_soon', title: 'Vencen en menos de 24 horas', folded: false },
	{ id: 'manual', title: 'Último momento: resolver a mano', folded: false },
	{ id: 'overdue', title: 'Vencidas sin cancelar: decidir', folded: false },
	{ id: 'later', title: 'Más adelante', folded: true },
	{ id: 'cancelled', title: 'Canceladas por falta de seña, últimos 7 días', folded: false }
] as const;

const data = (rows: ReturnType<typeof row>[], overrides: Record<string, unknown> = {}) =>
	({
		demo: false,
		restricted: false,
		canConfigure: false,
		policyEnabled: true,
		truncated: false,
		page: 1,
		automation: { tone: 'ok', text: 'Última revisión automática: hace 3 min.' },
		sections: SECTIONS.map((section) => ({ ...section, rows: rows.filter((item) => item.section === section.id) })),
		...overrides
	}) as never;

// An Android phone: the page refines the device on mount, as Recordatorios does, and sends it.
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
beforeEach(() => {
	// userAgent is a getter of Navigator.prototype: it is defined, not assigned.
	vi.stubGlobal('navigator', Object.defineProperty(Object.create(navigator), 'userAgent', { value: ANDROID }));
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	state.search = '';
});

describe('página de señas', () => {
	it('en demo no ofrece enlaces que contacten personas ni rutas de apertura reales', () => {
		render(Page, { data: data([row(), row({ appointmentId: 'expired-demo', section: 'cancelled', cancellation: {
			rebookHref: '/odonto/agenda', notice: { whatsappUrl: 'https://wa.me/5493421112222?text=Demo', whatsappWebUrl: 'https://web.whatsapp.com/send?phone=5493421112222&text=Demo' }
		} })], { demo: true }) });
		expect(document.querySelector('a[href*="/senas/abrir/"]')).toBeNull();
		expect(document.querySelector('a[href*="wa.me"], a[href*="web.whatsapp.com"]')).toBeNull();
	});
	it('muestra cada sección con su cantidad y deja «Más adelante» plegada', () => {
		render(Page, {
			data: data([row(), row({ appointmentId: '00000000-0000-4000-8000-0000000000a2', section: 'later', patientName: 'Lejana' })])
		});
		expect(screen.getByRole('heading', { name: 'Para pedir (1)' })).toBeInTheDocument();
		const later = screen.getByText('Más adelante (1)').closest('details')!;
		expect(later).not.toHaveAttribute('open');
		expect(screen.queryByRole('heading', { name: /Vencen en menos/ })).toBeNull();
	});

	// UX-018 (decisión de Juan del 1 de diciembre de 2026): las secciones y los botones explican
	// la pantalla; el encabezado ya no lleva el párrafo que la describía.
	it('el encabezado es sólo el título, sin el párrafo explicativo', () => {
		render(Page, { data: data([row()]) });
		const title = screen.getByRole('heading', { level: 1, name: 'Señas' });
		expect(title.parentElement?.querySelector('p')).toBeNull();
		expect(screen.queryByText(/con el mensaje de WhatsApp ya escrito/)).toBeNull();
	});

	it('cada seña pendiente ofrece pedirla, confirmarla, exceptuarla y ver el turno, con la revisión que se vio', () => {
		render(Page, { data: data([row()]) });
		const card = document.querySelector('[data-deposit-row]') as HTMLElement;
		expect(within(card).getByRole('button', { name: 'Pedir seña por WhatsApp' }).closest('form')).toHaveAttribute(
			'action',
			'/odonto/senas/abrir/00000000-0000-4000-8000-0000000000a1?dispositivo=android'
		);
		const open = within(card).getByRole('button', { name: 'Pedir seña por WhatsApp' }).closest('form')!;
  expect(open).toHaveAttribute('method', 'POST');
  expect(new FormData(open).get('expected_revision')).toBe('a'.repeat(64));
  const confirm = within(card).getByRole('button', { name: 'Confirmar seña' }).closest('form')!;
		expect(Object.fromEntries(new FormData(confirm))).toEqual({
			appointment_id: '00000000-0000-4000-8000-0000000000a1',
			deposit_action: 'paid',
			expected_revision: '3'
		});
		const waive = within(card).getByRole('button', { name: 'Sí, exceptuar la seña' }).closest('form')!;
		expect(new FormData(waive).get('deposit_action')).toBe('waived');
		expect(within(card).getByRole('link', { name: 'Ver turno' })).toHaveAttribute('href', '/odonto/turnos/00000000-0000-4000-8000-0000000000a1');
		expect(card).toHaveTextContent('Seña de $ 40.000, vence el miércoles 18 de noviembre a las 10:00');
	});

	it('si ya se pidió por WhatsApp dice quién y cuándo, y abrirlo otra vez requiere confirmarlo', () => {
		render(Page, { data: data([row({ reminder: { openedAt: new Date(Date.now() - 2 * 3_600_000).toISOString(), openedBy: 'aye@consultorio.test' } })]) });
		expect(screen.getByText('WhatsApp abierto hace 2 h por aye@consultorio.test')).toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Pedir seña por WhatsApp' })).toBeNull();
		expect(screen.getByRole('button', { name: 'Abrir de todos modos' }).closest('form')!.getAttribute('action')).toContain('confirmar=1');
	});

 it('una ficha que no permite entregar lleva a revisarla sin bloquear un registro de dinero independiente', () => {
  render(Page, { data: data([row({ canPrepareDelivery: false })]) });
  expect(screen.queryByRole('button', { name: 'Pedir seña por WhatsApp' })).toBeNull();
  expect(screen.getByRole('link', { name: 'Ver ficha del paciente' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Confirmar seña' })).toBeInTheDocument();
 });
	it('sin teléfono válido no ofrece WhatsApp y lleva a corregir el número', () => {
		render(Page, { data: data([row({ hasPhone: false })]) });
		expect(screen.queryByRole('link', { name: /WhatsApp/ })).toBeNull();
		expect(screen.getByRole('link', { name: 'Corregir número' })).toHaveAttribute('href', '/odonto/pacientes/patient-1');
	});

	it('una cancelada por la seña ofrece avisarle a la persona y volver a dar el horario, nunca confirmarla', () => {
		render(Page, {
			data: data([
				row({
					section: 'cancelled',
					appointmentStatus: 'cancelled',
					cancellation: { rebookHref: '/odonto/agenda?hora=10%3A00', canNotify: true }
				})
			])
		});
  const notice = screen.getByRole('button', { name: 'Avisar a la persona' }).closest('form')!;
  expect(notice).toHaveAttribute('method', 'POST');
  expect(notice).toHaveAttribute('action', '/odonto/senas/avisar/00000000-0000-4000-8000-0000000000a1');
  expect(new FormData(notice).get('expected_revision')).toBe('a'.repeat(64));
		expect(screen.getByRole('link', { name: 'Volver a dar este horario' })).toHaveAttribute('href', '/odonto/agenda?hora=10%3A00');
		expect(screen.queryByRole('button', { name: 'Confirmar seña' })).toBeNull();
		expect(screen.getByText(/Se canceló porque no se registró la seña de \$ 40\.000/)).toBeInTheDocument();
	});

	it('explica por qué volvió a la lista en vez de abrir WhatsApp', () => {
		state.search = '?aviso=ya_abierto';
		render(Page, { data: data([row()]) });
		expect(screen.getByRole('status')).toHaveTextContent('Ya se abrió el WhatsApp para pedir esa seña.');
	});

	it('una alerta del registro de ejecución se muestra como alerta', () => {
		render(Page, {
			data: data([], { automation: { tone: 'warning', text: 'La revisión automática no corre desde hace 25 min. Revisá a mano las señas vencidas.' } })
		});
		expect(screen.getByRole('alert')).toHaveTextContent('La revisión automática no corre desde hace 25 min.');
	});

	it('con la seña apagada lo dice, y sólo quien configura ve el enlace', () => {
		render(Page, { data: data([], { policyEnabled: false, canConfigure: true }) });
		expect(screen.getByRole('link', { name: 'Configurar las señas' })).toHaveAttribute('href', '/odonto/configuracion/senas');
		cleanup();
		render(Page, { data: data([], { policyEnabled: false, canConfigure: false }) });
		expect(screen.getByText(/no pide señas en este momento/)).toBeInTheDocument();
		expect(screen.queryByRole('link', { name: 'Configurar las señas' })).toBeNull();
	});

	it('si la lista no entra completa lo dice, y sin señas dice que no hay nada pendiente', () => {
		render(Page, { data: data([row()], { truncated: true }) });
		expect(screen.getByRole('alert')).toHaveTextContent('Hay más señas de las que entran en esta página');
		expect(screen.getByRole('link', { name: 'Página siguiente' })).toHaveAttribute('href', '?pagina=2');
		cleanup();
		render(Page, { data: data([]) });
		expect(screen.getByText('No hay señas para pedir ni turnos cancelados por la seña en los últimos 7 días.')).toBeInTheDocument();
	});

	it('deja volver desde una página posterior sin inventar otra página cuando ya no hay más', () => {
		render(Page, { data: data([row()], { page: 2 }) });
		expect(screen.getByRole('navigation', { name: 'Páginas de señas' })).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Página anterior' })).toHaveAttribute('href', '?pagina=1');
		expect(screen.queryByRole('link', { name: 'Página siguiente' })).toBeNull();
	});

	it('un consultorio restringido no muestra acciones', () => {
		render(Page, { data: data([], { restricted: true, automation: null }) });
		expect(screen.getByText(/acceso comercial del consultorio está restringido/)).toBeInTheDocument();
		expect(screen.queryByRole('button')).toBeNull();
	});

	it('P2: en canceladas por falta de seña sin correo marca explícitamente avisar por WhatsApp', () => {
		render(
			Page,
			{
				data: data([
					row({
						appointmentId: '00000000-0000-4000-8000-0000000000a9',
						section: 'cancelled',
						appointmentStatus: 'cancelled',
						hasEmail: false,
						cancellation: { rebookHref: '/odonto/agenda', canNotify: true }
					})
				])
			}
		);
		expect(screen.getByText(/Sin correo: avisar por WhatsApp/i)).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Avisar a la persona' })).toBeInTheDocument();
	});
});
