/** @vitest-environment jsdom */

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { notificationBrowserProfile } from '$lib/device';
import { formatDepositAmount, type AppointmentDepositView } from '$lib/scheduling/deposits';
import { formatInTimeZone } from '$lib/utils/format';
import Page from './+page.svelte';
import type { PatientManagementPanelData } from '$lib/scheduling/patient-management-page';

const USER_AGENT = {
	samsung:
		'Mozilla/5.0 (Linux; Android 14; SAMSUNG SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36',
	chrome:
		'Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',
	firefox: 'Mozilla/5.0 (Android 14; Mobile; rv:153.0) Gecko/153.0 Firefox/153.0'
};

// The whole public view the load returns, so the page is checked against its real type.
const appointment = {
	id: 'appointment-1',
	token: 'public-token',
	starts_at: '2026-08-10T15:00:00.000Z',
	ends_at: '2026-08-10T15:30:00.000Z',
	status: 'reserved' as const,
	is_past: false,
	is_joint: false,
	professional_count: 1,
	calendar_action_status: 'not_offered',
	calendar_action_at: null,
	calendar_action_count: 0,
	calendar_sequence: 0,
	calendar_update_required_at: null,
	professional_name_snapshot: 'Profesional',
	service_name_snapshot: 'Consulta',
	patient_name: 'Paciente',
	deposit: null,
	deposit_transfer_details: null,
	public_status_label: 'Reservado',
	public_actions_available: true,
	can_confirm: true,
	can_cancel: true,
	can_request_reschedule: true,
	business: {
		id: 'business-1',
		name: 'Consultorio',
		slug: 'consultorio',
		phone: null,
		timezone: 'America/Argentina/Buenos_Aires',
		address: null,
		address_instructions: null,
		maps_link: null,
		logo_url: null,
		is_active: true,
		cancellation_policy: null,
		whatsapp_contact_phone: null
	}
};

const pageData = {
 appointment,
 management: {
  url: '/turno/public-token', revision: 'a'.repeat(64), operationId: 'a1000000-0000-4000-8000-000000000001', mode: 'overview',
  startsAt: appointment.starts_at, timezone: appointment.business.timezone, now: '2026-08-01T12:00:00Z', canCancel: true, canReschedule: true,
  date: '2026-08-02', slots: [], selectedStart: null, availabilityRevision: null, integrationRevision: null, durationMinutes: 30,
  financialTerms: null, financialSummary: {appliedAmount:'0',forfeitedAmount:'0',unresolvedAmount:'0'}, unavailableMessage: null
 } satisfies PatientManagementPanelData,
 remindersEnabled: true,
	message: '',
	created: false,
	suggestedAction: '',
	demo: false,
	device: 'android' as const,
	isSoon: false,
	vapidPublicKey: 'AQIDBA',
	publicSiteUrl: 'https://turnos.test',
	notificationBrowser: notificationBrowserProfile(USER_AGENT.samsung),
	googleCalendar: {
		available: false,
		state: 'none' as const,
		current: false,
		reminderLabel: '24 horas y 2 horas antes'
	},
	calendarMessage: null,
	practiceWhatsApp: null as null | { message: string; whatsappUrl: string; whatsappWebUrl: string },
	depositWhatsApp: null as null | {
		paidNow: { message: string; whatsappUrl: string; whatsappWebUrl: string };
		payLater: { message: string; whatsappUrl: string; whatsappWebUrl: string };
	},
	rebookUrl: null as string | null
};


type DeliveryState = 'accepted' | 'displayed' | 'clicked' | 'missing' | 'confirmed' | 'failed';
const delivery = (state: DeliveryState, id: string) => ({
	deliveryId: id,
	state,
	kind: 'test' as const,
	createdAt: new Date().toISOString(),
	expiresAt: new Date(Date.now() + 60_000).toISOString()
});

const jsonResponse = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { 'content-type': 'application/json' }
	});

const clickWhenEnabled = async (button: HTMLElement) => {
	await waitFor(() => expect(button).toBeEnabled());
	await fireEvent.click(button);
};

const preventLinkNavigation = (link: HTMLElement) => {
	link.addEventListener('click', (event) => event.preventDefault());
};

const installNotificationEnvironment = (options: {
	states?: DeliveryState[];
	initialPermission?: NotificationPermission;
	requestedPermission?: NotificationPermission;
	persistRequestedPermission?: boolean;
	verified?: boolean;
	postResponses?: Array<{ status: number; body: Record<string, unknown> }>;
} = {}) => {
	let visibilityState: DocumentVisibilityState = 'visible';
	let postCount = 0;
	let permission = options.initialPermission ?? 'default';
	const states = options.states ?? ['displayed'];
	const requestedPermission = options.requestedPermission ?? 'granted';
	const persistRequestedPermission = options.persistRequestedPermission ?? true;
	const actionOrder: string[] = [];
	const postBodies: Array<Record<string, unknown>> = [];
	let lastDelivery = delivery('displayed', 'delivery-0');
	const subscription = {
		options: { applicationServerKey: null },
		toJSON: () => ({
			endpoint: 'https://push.test/subscription',
			expirationTime: null,
			keys: { p256dh: 'key', auth: 'auth' }
		}),
		unsubscribe: vi.fn().mockResolvedValue(true)
	};
	const registration = {
		installing: null,
		waiting: null,
		update: vi.fn().mockResolvedValue(undefined),
		pushManager: {
			getSubscription: vi.fn().mockResolvedValue(null),
			subscribe: vi.fn().mockResolvedValue(subscription)
		}
	};
	const serviceWorker = {
		register: vi.fn().mockResolvedValue(registration),
		getRegistration: vi.fn().mockResolvedValue(undefined),
		ready: Promise.resolve(registration),
		addEventListener: vi.fn(),
		removeEventListener: vi.fn()
	};
	const notification = {
		get permission() {
			return permission;
		},
		requestPermission: vi.fn(async () => {
			actionOrder.push('permission-requested');
			if (persistRequestedPermission) permission = requestedPermission;
			actionOrder.push(`permission-result:${requestedPermission}`);
			return requestedPermission;
		})
	};

	Object.defineProperty(window, 'Notification', { configurable: true, value: notification });
	Object.defineProperty(window, 'PushManager', { configurable: true, value: class PushManager {} });
	Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: serviceWorker });
	Object.defineProperty(navigator, 'permissions', {
		configurable: true,
		value: { query: vi.fn().mockRejectedValue(new Error('not implemented')) }
	});
	Object.defineProperty(navigator, 'userAgent', { configurable: true, value: USER_AGENT.samsung });
	Object.defineProperty(navigator, 'userAgentData', {
		configurable: true,
		value: {
			getHighEntropyValues: vi.fn().mockResolvedValue({ platformVersion: '14.0.0' })
		}
	});
	Object.defineProperty(navigator, 'platform', { configurable: true, value: 'Linux armv8l' });
	Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, value: 5 });
	Object.defineProperty(document, 'visibilityState', {
		configurable: true,
		get: () => visibilityState
	});
	vi.stubGlobal(
		'fetch',
		vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
			if (init?.method === 'POST') {
				actionOrder.push(`test-post:${permission}`);
				postBodies.push(JSON.parse(String(init.body ?? '{}')));
				postCount += 1;
				const explicit = options.postResponses?.[postCount - 1];
				if (explicit) return jsonResponse(explicit.body, explicit.status);
				if (options.verified) return jsonResponse({ ok: true, verified: true, delivery: null });
				const state = states[Math.min(postCount - 1, states.length - 1)] ?? 'missing';
				lastDelivery = delivery(state, `delivery-${postCount}`);
				return jsonResponse({ ok: true, verified: false, delivery: lastDelivery });
			}
			if (init?.method === 'PATCH') {
				const visible = JSON.parse(String(init.body ?? '{}')).visible === true;
				lastDelivery = delivery(visible ? 'confirmed' : 'missing', lastDelivery.deliveryId);
				return jsonResponse({ ok: true, delivery: lastDelivery });
			}
			return jsonResponse({ ok: true, delivery: lastDelivery });
		})
	);

	return {
		setVisibility(next: DocumentVisibilityState) {
			visibilityState = next;
			document.dispatchEvent(new Event('visibilitychange'));
		},
		setPermission(next: NotificationPermission) {
			permission = next;
		},
		postRequests: () => postCount,
		postBodies: () => [...postBodies],
		actionOrder: () => [...actionOrder],
		requestPermission: notification.requestPermission
	};
};

describe('activación de notificaciones en el teléfono', () => {
describe('contextual auxiliary availability', () => {
 it('says the information was saved when the patient comes back to the summary, and only then', async () => {
  const environment=installNotificationEnvironment({initialPermission:'default'});
  const { container,unmount }=render(Page,{data:{...pageData,informationSaved:true}});
  const notice=container.querySelector('[data-information-saved]');
  expect(notice).toHaveTextContent('La información quedó guardada para la profesional.');
  expect(notice).toHaveAttribute('role','status');
  await waitFor(()=>expect(notice).toHaveFocus());
  unmount();
  const plain=render(Page,{data:pageData});
  expect(plain.container.querySelector('[data-information-saved]')).not.toBeInTheDocument();
  expect(environment.requestPermission).not.toHaveBeenCalled();
 });
 it('does not configure notifications or show a dead clinical link in minimum cancellation scope', async () => {
  const environment=installNotificationEnvironment({initialPermission:'granted'});
  render(Page,{data:{...pageData,remindersEnabled:false,bookingInformationEnabled:false}});
  expect(screen.queryByRole('button',{name:/Activar.*notificacion/i})).not.toBeInTheDocument();
  expect(screen.queryByRole('link',{name:/Completar.*informaci/i})).not.toBeInTheDocument();
  await Promise.resolve(); expect(environment.postRequests()).toBe(0); expect(environment.requestPermission).not.toHaveBeenCalled();
 });
});

	beforeEach(() => {
		window.history.replaceState({}, '', '/turno/public-token');
		sessionStorage.clear();
		localStorage.clear();
	});

	afterEach(() => {
		cleanup();
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

 it.each(['cancel', 'reschedule'] as const)('prioritizes the requested %s decision before auxiliary tasks', mode => {
  installNotificationEnvironment({ initialPermission: 'default' });
  render(Page, { data: { ...pageData, bookingInformationEnabled: true, management: { ...pageData.management, mode } } });
  const question = screen.getByRole('heading', { name: mode === 'cancel' ? '¿Querés cancelar este turno?' : '¿Querés reprogramar este turno?' });
  expect(question).toBeVisible();
  expect(question.compareDocumentPosition(screen.getByRole('heading', { name: /^Consultorio$/ })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(screen.queryByRole('heading', { name: 'Información para tu consulta' })).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: /Último paso/ })).not.toBeInTheDocument();
  expect(screen.queryByText(/^Te esperamos el /)).not.toBeInTheDocument();
 });

	it.each([
		{ label: 'vencido reservado', status: 'reserved' as const, past: true },
		{ label: 'vencido confirmado', status: 'confirmed' as const, past: true },
		{ label: 'cancelado futuro', status: 'cancelled' as const, past: false }
	])('no activa avisos de un turno $label aunque el permiso ya exista', async ({ status, past }) => {
		const environment = installNotificationEnvironment({ initialPermission: 'granted', verified: true });
		render(Page, { data: { ...pageData, appointment: { ...appointment, status, is_past: past } } });
		await new Promise((resolve) => setTimeout(resolve, 50));
		window.dispatchEvent(new Event('focus'));
		environment.setVisibility('visible');
		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(navigator.serviceWorker.register).not.toHaveBeenCalled();
		expect(environment.postRequests()).toBe(0);
		expect(environment.requestPermission).not.toHaveBeenCalled();
	});

	it('no vuelve a sincronizar avisos después de recibir una cancelación', async () => {
		const environment = installNotificationEnvironment({ initialPermission: 'granted', verified: true });
		const view = render(Page, { data: pageData });
		await waitFor(() => expect(environment.postRequests()).toBe(1));
		await view.rerender({ data: { ...pageData, appointment: { ...appointment, status: 'cancelled' } } });
		const registrations = vi.mocked(navigator.serviceWorker.register).mock.calls.length;
		window.dispatchEvent(new Event('focus'));
		environment.setVisibility('visible');
		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(environment.postRequests()).toBe(1);
		expect(navigator.serviceWorker.register).toHaveBeenCalledTimes(registrations);
	});

	it('pide permiso antes de suscribir y enviar la única prueba inicial', async () => {
		const environment = installNotificationEnvironment();
		render(Page, { data: { ...pageData, created: true } });

		expect(screen.getByRole('heading', { name: 'Tu turno quedó reservado' })).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { name: 'Último paso: Activá el recordatorio' })
		).toBeInTheDocument();
		expect(screen.queryByText('¿Tu teléfono es Samsung?')).not.toBeInTheDocument();

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));

		expect(await screen.findByText('¿Recibiste la notificación de prueba?')).toBeInTheDocument();
		expect(environment.actionOrder()).toEqual([
			'permission-requested',
			'permission-result:granted',
			'test-post:granted'
		]);
		expect(environment.postRequests()).toBe(1);
		expect(environment.postBodies()[0]?.test).toBe(true);
		expect(environment.postBodies()[0]?.testRequestKey).toMatch(
			/^push:[A-Za-z0-9_-]{16,120}:initial$/
		);
	});

	it('mantiene la pregunta si la prueba fue aceptada pero falta su primera lectura', async () => {
		const environment = installNotificationEnvironment({
			postResponses: [
				{
					status: 200,
					body: {
						ok: true,
						verified: false,
						deliveryId: 'delivery-accepted',
						delivery: null,
						verificationAvailable: true
					}
				}
			]
		});
		render(Page, { data: { ...pageData, created: true } });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));

		expect(await screen.findByText('Notificación de prueba enviada')).toBeInTheDocument();
		expect(await screen.findByText('¿Recibiste la notificación de prueba?')).toBeInTheDocument();
		expect(environment.postRequests()).toBe(1);
	});

	it('si el permiso ya estaba concedido se activa solo, sin pedirlo otra vez', async () => {
		const environment = installNotificationEnvironment({ initialPermission: 'granted' });
		render(Page, { data: pageData });

		expect(await screen.findByText('¿Recibiste la notificación de prueba?')).toBeInTheDocument();
		expect(environment.requestPermission).not.toHaveBeenCalled();
		expect(environment.postRequests()).toBe(1);
	});

	it('comparte la misma clave lógica entre recargas y pestañas del mismo turno', async () => {
		const firstEnvironment = installNotificationEnvironment({ initialPermission: 'granted' });
		const first = render(Page, { data: pageData });
		await screen.findByText('¿Recibiste la notificación de prueba?');
		const firstKey = firstEnvironment.postBodies()[0]?.testRequestKey;
		first.unmount();

		const secondEnvironment = installNotificationEnvironment({ initialPermission: 'granted' });
		render(Page, { data: pageData });
		await screen.findByText('¿Recibiste la notificación de prueba?');

		expect(secondEnvironment.postBodies()[0]?.testRequestKey).toBe(firstKey);
	});

	it('reutiliza una suscripción ya verificada sin mostrar ni repetir la prueba', async () => {
		const environment = installNotificationEnvironment({
			initialPermission: 'granted',
			verified: true
		});
		render(Page, { data: pageData });

		expect(
			await screen.findByRole('heading', { name: 'Recordatorio activado' })
		).toBeInTheDocument();
		expect(screen.queryByText('¿Recibiste la notificación de prueba?')).not.toBeInTheDocument();
		expect(environment.requestPermission).not.toHaveBeenCalled();
		expect(environment.postRequests()).toBe(1);
	});

	it('trata el clic comprobado en la notificación como activación completa', async () => {
		const environment = installNotificationEnvironment({
			initialPermission: 'granted',
			states: ['clicked']
		});
		render(Page, { data: pageData });

		expect(
			await screen.findByRole('heading', { name: 'Recordatorio activado' })
		).toBeInTheDocument();
		expect(screen.queryByText('¿Recibiste la notificación de prueba?')).not.toBeInTheDocument();
		expect(environment.requestPermission).not.toHaveBeenCalled();
		expect(environment.postRequests()).toBe(1);
	});

	it('un reintento manual tras rechazo técnico usa otra clave lógica', async () => {
		const environment = installNotificationEnvironment({
			postResponses: [
				{
					status: 502,
					body: {
						ok: false,
						code: 'test_not_accepted',
						message: 'No pudimos completar la notificación de prueba en este momento.'
					}
				},
				{
					status: 200,
					body: {
						ok: true,
						verified: false,
						delivery: delivery('displayed', 'delivery-retry')
					}
				}
			]
		});
		render(Page, { data: pageData });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));
		await clickWhenEnabled(await screen.findByRole('button', { name: 'Volver a intentar' }));

		expect(await screen.findByText('¿Recibiste la notificación de prueba?')).toBeInTheDocument();
		expect(environment.postBodies()[0]?.testRequestKey).toMatch(/:initial$/);
		expect(environment.postBodies()[1]?.testRequestKey).toMatch(/:initial:retry1$/);
		expect(environment.postRequests()).toBe(2);
	});

	// El defecto original: Chrome resuelve `default` sin decisión (venció, la contrajo o Android lo tiene
	// apagado) y la página volvía al mismo botón, sin explicación ni alternativa.
	it('si el permiso queda sin decidir no prueba, explica y ofrece salidas, sin dejar sólo el mismo botón', async () => {
		const environment = installNotificationEnvironment({ persistRequestedPermission: false });
		render(Page, { data: { ...pageData, notificationBrowser: notificationBrowserProfile(USER_AGENT.chrome) } });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));

		expect(environment.requestPermission).toHaveBeenCalledOnce();
		expect(environment.postRequests()).toBe(0);
		expect(await screen.findByRole('link', { name: 'Guardar en mi calendario' })).toHaveAttribute('href', '/turno/public-token/calendario.ics?p=phone');
		expect(screen.getByText(/a veces el navegador no muestra la pregunta/)).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: 'Falta un paso: Guardalo en tu calendario' })).toBeInTheDocument();
		expect(screen.getByText(/Con el calendario, el aviso te llega igual/)).toBeInTheDocument();
		expect(screen.getByText('Prefiero recibir el aviso en este teléfono')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Preguntar de nuevo' })).toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Activar recordatorio' })).not.toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Enviar otra notificación de prueba' })).not.toBeInTheDocument();
	});

	it('mientras el navegador decide dice qué hacer sin mencionar una posición fija, y no anuncia una prueba que todavía no existe', async () => {
		const environment = installNotificationEnvironment({ persistRequestedPermission: false });
		let answer = (_value: NotificationPermission) => {};
		environment.requestPermission.mockImplementation(() => new Promise<NotificationPermission>((resolve) => { answer = resolve; }));
		render(Page, { data: { ...pageData, notificationBrowser: notificationBrowserProfile(USER_AGENT.chrome) } });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));

		expect(await screen.findByText('Respondé el aviso del navegador')).toBeInTheDocument();
		expect(screen.queryByText(/arriba de todo/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/vas a recibir la notificación de prueba/)).not.toBeInTheDocument();
		answer('default');
		expect(await screen.findByRole('button', { name: 'Preguntar de nuevo' })).toBeInTheDocument();
	});

	it('mantiene visible la guía del navegador si quedó bloqueado, con salida de calendario', async () => {
		const environment = installNotificationEnvironment({
			requestedPermission: 'denied'
		});
		render(Page, { data: pageData });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));

		expect(
			await screen.findByText('Permití los avisos de este turno en Samsung Browser')
		).toBeInTheDocument();
		expect(screen.getByText('Tocá “Sitios web y descargas”.')).toBeInTheDocument();
		expect(screen.getByText('Tocá “Notificaciones del sitio”.')).toBeInTheDocument();
		expect(screen.getByText('Tocá “Permitir o bloquear sitios web”.')).toBeInTheDocument();
		expect(screen.getByText(`Activá “${window.location.origin}”.`)).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Guardar en mi calendario' })).toBeInTheDocument();
		expect(screen.queryByText('¿Tu teléfono es Samsung?')).not.toBeInTheDocument();
		expect(environment.postRequests()).toBe(0);
	});

	it('UX-027: en Chrome bloqueado muestra sólo la guía del sitio primero y pasa a Ajustes del teléfono si sigue bloqueado al tocar «Ya lo cambié»', async () => {
		const environment = installNotificationEnvironment({ requestedPermission: 'denied' });
		render(Page, {
			data: {
				...pageData,
				notificationBrowser: notificationBrowserProfile(USER_AGENT.chrome)
			}
		});

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));

		expect(await screen.findByText('Permití los avisos de este sitio en Chrome')).toBeInTheDocument();
		expect(screen.getByText('Tocá “Controles de sitios”.')).toBeInTheDocument();
		expect(screen.getByText(/Restablecer permisos/)).toBeInTheDocument();
		// Nunca apila las dos guías completas a la vez.
		expect(screen.queryByText('Permití que Chrome muestre avisos en el teléfono')).not.toBeInTheDocument();
		expect(screen.queryByText(/a la izquierda de la dirección/)).not.toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Ya estaba activado' })).not.toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Ya lo permití' })).not.toBeInTheDocument();
		expect(environment.postRequests()).toBe(0);

		await clickWhenEnabled(screen.getByRole('button', { name: 'Ya lo cambié' }));

		expect(await screen.findByText('Permití que Chrome muestre avisos en el teléfono')).toBeInTheDocument();
		expect(screen.getByText('Activá el interruptor principal, arriba de todo.')).toBeInTheDocument();
		expect(screen.queryByText('Permití los avisos de este sitio en Chrome')).not.toBeInTheDocument();
	});

	it('UX-027: en estado undecided muestra «Preguntar de nuevo» primero y la guía del sitio como respaldo colapsado', async () => {
		installNotificationEnvironment({ persistRequestedPermission: false });
		render(Page, { data: { ...pageData, notificationBrowser: notificationBrowserProfile(USER_AGENT.chrome) } });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));

		const retry = await screen.findByRole('button', { name: 'Preguntar de nuevo' });
		const backup = document.querySelector('[data-site-guide-backup]') as HTMLDetailsElement;
		expect(backup).not.toBeNull();
		expect(backup.open).toBe(false);
		expect(retry.compareDocumentPosition(backup) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(screen.queryByText('Permití que Chrome muestre avisos en el teléfono')).not.toBeInTheDocument();
	});

	it('si restablecen un permiso concedido deja de decir que está dado y ofrece activarlo', async () => {
		const environment = installNotificationEnvironment();
		render(Page, { data: pageData });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));
		await clickWhenEnabled(await screen.findByRole('button', { name: 'No la recibí' }));
		await screen.findByRole('button', { name: 'Enviar otra notificación de prueba' });
		expect(screen.getByText(/El permiso está dado/)).toBeInTheDocument();

		environment.setPermission('default');
		window.dispatchEvent(new Event('focus'));

		expect(await screen.findByRole('button', { name: 'Activar recordatorio' })).toBeInTheDocument();
		expect(screen.queryByText(/El permiso está dado/)).not.toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Enviar otra notificación de prueba' })).not.toBeInTheDocument();
	});

	it('ningún botón queda mudo: si sigue bloqueado lo dice', async () => {
		installNotificationEnvironment({ requestedPermission: 'denied' });
		render(Page, { data: { ...pageData, notificationBrowser: notificationBrowserProfile(USER_AGENT.chrome) } });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));
		await clickWhenEnabled(await screen.findByRole('button', { name: 'Ya lo cambié' }));

		expect(await screen.findByText(/sigue bloqueando los avisos/)).toBeInTheDocument();
	});

	it('al restablecer el permiso desde Chrome la página lo nota y pide el paso siguiente', async () => {
		const environment = installNotificationEnvironment({ requestedPermission: 'denied' });
		render(Page, { data: { ...pageData, notificationBrowser: notificationBrowserProfile(USER_AGENT.chrome) } });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));
		await screen.findByRole('button', { name: 'Ya lo cambié' });

		environment.setPermission('default');
		window.dispatchEvent(new Event('focus'));

		expect(await screen.findByRole('button', { name: 'Preguntar de nuevo' })).toBeInTheDocument();
		expect(screen.getByText(/ya no está bloqueado/)).toBeInTheDocument();
		expect(environment.postRequests()).toBe(0);
	});

	it('usa en Firefox los nombres y la opción observados en el teléfono', () => {
		installNotificationEnvironment({ persistRequestedPermission: false });
		render(Page, {
			data: {
				...pageData,
				notificationBrowser: notificationBrowserProfile(USER_AGENT.firefox)
			}
		});

		expect(screen.getByText(/tocá “Siempre” enseguida/)).toBeInTheDocument();
	});

	it('muestra la recuperación directa y exacta de Firefox tras bloquear', async () => {
		const environment = installNotificationEnvironment({ requestedPermission: 'denied' });
		render(Page, {
			data: {
				...pageData,
				notificationBrowser: notificationBrowserProfile(USER_AGENT.firefox)
			}
		});

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));

		expect(
			await screen.findByText('Permití los avisos de este turno en Firefox')
		).toBeInTheDocument();
		expect(
			screen.getByText('En “Permisos”, tocá “Bloqueado” junto a “Notificación”.')
		).toBeInTheDocument();
		expect(screen.getByText('Comprobá que ahora diga “Permitido”.')).toBeInTheDocument();
		expect(screen.getByText('Cerrá el panel para volver al turno.')).toBeInTheDocument();
		expect(screen.queryByText(/Permisos del sitio|Excepciones|Eliminar permiso/)).not.toBeInTheDocument();
		expect(environment.postRequests()).toBe(0);
	});

	it('si la prueba no llegó no pregunta la marca: ofrece otra prueba, el ajuste y el calendario', async () => {
		installNotificationEnvironment();
		render(Page, { data: pageData });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));
		await clickWhenEnabled(await screen.findByRole('button', { name: 'No la recibí' }));

		const retryButton = await screen.findByRole('button', { name: 'Enviar otra notificación de prueba' });
		expect(retryButton.className).toContain('ux-btn-primary');
		expect(screen.getByText('Permití que Samsung Browser muestre avisos en el teléfono')).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Guardar en mi calendario' })).toBeInTheDocument();
		expect(screen.queryByText('¿Tu teléfono es Samsung?')).not.toBeInTheDocument();
		expect(screen.queryByText('¿Tu teléfono es de otra marca?')).not.toBeInTheDocument();
	});

	it('ofrece Google gestionado sólo si está disponible, con el texto unificado, prioridad en Chrome Android y línea preventiva (UX-028/UX-033)', async () => {
		installNotificationEnvironment({ persistRequestedPermission: false });
		render(Page, {
			data: {
				...pageData,
				notificationBrowser: notificationBrowserProfile(USER_AGENT.chrome),
				googleCalendar: { ...pageData.googleCalendar, available: true }
			}
		});

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));

		const googleLink = await screen.findByRole('link', { name: 'Guardar en Google Calendar' });
		expect(googleLink).toHaveAttribute('href', '/turno/public-token/google-calendar/connect');
		expect(googleLink.className).toContain('ux-btn-primary');
		const icsLink = screen.getByRole('link', { name: 'Guardar en mi calendario' });
		expect(icsLink.className).toContain('ux-btn-secondary');
		expect(googleLink.compareDocumentPosition(icsLink) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(screen.getByText(/Google te va a pedir permiso: marcá la casilla del calendario/)).toBeInTheDocument();
	});

	it('sin Google gestionado no ofrece conectar la cuenta', async () => {
		installNotificationEnvironment({ persistRequestedPermission: false });
		render(Page, { data: { ...pageData, notificationBrowser: notificationBrowserProfile(USER_AGENT.chrome) } });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));

		await screen.findByRole('link', { name: 'Guardar en mi calendario' });
		expect(screen.queryByRole('link', { name: 'Guardar en Google Calendar' })).not.toBeInTheDocument();
		expect(screen.queryByRole('link', { name: 'Conectar mi cuenta Google' })).not.toBeInTheDocument();
	});

	it('UX-030: quita el párrafo gris largo debajo del botón .ics y muestra «Si apareció “Abrir”, tocalo» recién en la tarjeta de confirmación', async () => {
		const environment = installNotificationEnvironment({ persistRequestedPermission: false });
		render(Page, { data: { ...pageData, notificationBrowser: notificationBrowserProfile(USER_AGENT.chrome) } });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));

		const icsLink = await screen.findByRole('link', { name: 'Guardar en mi calendario' });
		expect(screen.queryByText(/El navegador descarga un archivo/)).not.toBeInTheDocument();
		expect(screen.queryByText(/Si apareció “Abrir”/)).not.toBeInTheDocument();

		preventLinkNavigation(icsLink);
		await fireEvent.click(icsLink);
		environment.setVisibility('hidden');
		environment.setVisibility('visible');

		expect(await screen.findByText('¿Pudiste guardar el turno en tu calendario?')).toBeInTheDocument();
		expect(screen.getByText('Si apareció “Abrir”, tocalo para elegir tu calendario.')).toBeInTheDocument();
		expect(screen.queryByText(/arriba/i)).not.toBeInTheDocument();
	});

	// Decisión de Juan del 1 de diciembre de 2026: «te vamos a recordar el turno por correo» incentivaba a
	// no activar el aviso; aunque el correo esté activo, la tarjeta pide activarlo y no nombra el correo.
	it('aunque reciba recordatorios por correo, pide activar el aviso y nunca nombra el correo', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, created: true, emailRemindersActive: true } });

		expect(screen.getByRole('heading', { name: 'Último paso: Activá el recordatorio' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Activar recordatorio' })).toBeInTheDocument();
		const card = document.querySelector('[data-reminder-card]') as HTMLElement;
		expect(card.textContent).not.toMatch(/correo/i);
		expect(screen.queryByText(/Te vamos a recordar el turno por correo/)).toBeNull();
	});

	it('muestra la pregunta al volver del calendario sin recargar la página', async () => {
		const environment = installNotificationEnvironment();
		render(Page, {
			data: {
				...pageData,
				notificationBrowser: notificationBrowserProfile(USER_AGENT.chrome)
			}
		});

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));
		await clickWhenEnabled(await screen.findByRole('button', { name: 'No la recibí' }));
		const calendarLink = await screen.findByRole('link', { name: 'Guardar en mi calendario' });
		preventLinkNavigation(calendarLink);
		await fireEvent.click(calendarLink);
		expect(
			screen.queryByText('¿Pudiste guardar el turno en tu calendario?')
		).not.toBeInTheDocument();

		environment.setVisibility('hidden');
		environment.setVisibility('visible');

		expect(
			await screen.findByText('¿Pudiste guardar el turno en tu calendario?')
		).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { name: 'Confirmá el calendario' })
		).toBeInTheDocument();
		expect(screen.queryByText('Falta un paso')).not.toBeInTheDocument();
		expect(screen.queryByRole('link', { name: 'Guardar en mi calendario' })).not.toBeInTheDocument();
		const requestsBeforeAnswer = vi.mocked(fetch).mock.calls.length;
		await fireEvent.click(screen.getByRole('button', { name: 'Sí, quedó guardado' }));

		expect(
			await screen.findByRole('heading', { name: 'Guardado en tu calendario' })
		).toBeInTheDocument();
		expect(screen.getByText(/Tu calendario va a usar sus propios avisos/)).toBeInTheDocument();
		expect(document.querySelector('[data-reminder-card]')).toHaveAttribute('data-reminder-state', 'done');
		expect(vi.mocked(fetch).mock.calls).toHaveLength(requestsBeforeAnswer);
		expect(environment.postRequests()).toBe(1);
	});

	it('UX-029: «No, volver a intentarlo» abre las opciones y no repite la pregunta en esa pestaña', async () => {
		const environment = installNotificationEnvironment();
		render(Page, {
			data: {
				...pageData,
				notificationBrowser: notificationBrowserProfile(USER_AGENT.chrome)
			}
		});

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));
		await clickWhenEnabled(await screen.findByRole('button', { name: 'No la recibí' }));
		const calendarLink = await screen.findByRole('link', { name: 'Guardar en mi calendario' });
		preventLinkNavigation(calendarLink);
		await fireEvent.click(calendarLink);
		environment.setVisibility('hidden');
		environment.setVisibility('visible');
		await screen.findByText('¿Pudiste guardar el turno en tu calendario?');

		const retryButton = screen.getByRole('button', { name: 'No, volver a intentarlo' });
		const requestsBeforeRetry = vi.mocked(fetch).mock.calls.length;
		await fireEvent.click(retryButton);
		expect(
			screen.queryByText('¿Pudiste guardar el turno en tu calendario?')
		).not.toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Guardar en mi calendario' })).toBeInTheDocument();
		expect(vi.mocked(fetch).mock.calls).toHaveLength(requestsBeforeRetry);

		environment.setVisibility('hidden');
		environment.setVisibility('visible');
		expect(
			screen.queryByText('¿Pudiste guardar el turno en tu calendario?')
		).not.toBeInTheDocument();
		expect(environment.postRequests()).toBe(1);
	});

	it('volver sólo para consultar los pasos no envía nada hasta tocar la acción principal', async () => {
		const environment = installNotificationEnvironment({ states: ['displayed', 'displayed'] });
		render(Page, { data: pageData });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));
		await clickWhenEnabled(await screen.findByRole('button', { name: 'No la recibí' }));
		await screen.findByText('Permití que Samsung Browser muestre avisos en el teléfono');
		environment.setVisibility('hidden');
		environment.setVisibility('visible');
		window.dispatchEvent(new Event('focus'));
		window.dispatchEvent(new Event('focus'));

		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(environment.postRequests()).toBe(1);
		const retryButton = screen.getByRole('button', {
			name: 'Enviar otra notificación de prueba'
		});
		await clickWhenEnabled(retryButton);

		await waitFor(() => expect(environment.postRequests()).toBe(2));
		expect(environment.postBodies()[0]?.testRequestKey).toMatch(/:initial$/);
		expect(environment.postBodies()[1]?.testRequestKey).toMatch(/:recovery$/);
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(environment.postRequests()).toBe(2);
		expect(await screen.findByText('¿Recibiste la notificación de prueba?')).toBeInTheDocument();
	});

	it('cada nueva prueba posterior exige otro toque explícito y usa otra clave lógica', async () => {
		const environment = installNotificationEnvironment({
			states: ['displayed', 'displayed', 'displayed']
		});
		render(Page, { data: pageData });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));
		await clickWhenEnabled(await screen.findByRole('button', { name: 'No la recibí' }));
		await screen.findByText('Permití que Samsung Browser muestre avisos en el teléfono');

		environment.setVisibility('hidden');
		environment.setVisibility('visible');
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(environment.postRequests()).toBe(1);
		await clickWhenEnabled(
			screen.getByRole('button', { name: 'Enviar otra notificación de prueba' })
		);
		await waitFor(() => expect(environment.postRequests()).toBe(2));
		expect(environment.postBodies()[1]?.testRequestKey).toMatch(/:recovery$/);
		await clickWhenEnabled(await screen.findByRole('button', { name: 'No la recibí' }));
		await screen.findByText('Permití que Samsung Browser muestre avisos en el teléfono');

		environment.setVisibility('hidden');
		environment.setVisibility('visible');
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(environment.postRequests()).toBe(2);
		await clickWhenEnabled(
			screen.getByRole('button', { name: 'Enviar otra notificación de prueba' })
		);
		await waitFor(() => expect(environment.postRequests()).toBe(3));
		expect(environment.postBodies()[2]?.testRequestKey).toMatch(/:recovery:retry1$/);
		expect(await screen.findByText('¿Recibiste la notificación de prueba?')).toBeInTheDocument();
	});

	it('una recuperación rechazada no se repite por foco y requiere otro toque explícito', async () => {
		const environment = installNotificationEnvironment({
			postResponses: [
				{
					status: 200,
					body: { ok: true, verified: false, delivery: delivery('displayed', 'delivery-initial') }
				},
				{
					status: 502,
					body: {
						ok: false,
						code: 'test_not_accepted',
						message: 'No pudimos completar la notificación de prueba en este momento.'
					}
				},
				{
					status: 200,
					body: { ok: true, verified: false, delivery: delivery('displayed', 'delivery-retry') }
				}
			]
		});
		render(Page, { data: pageData });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));
		await clickWhenEnabled(await screen.findByRole('button', { name: 'No la recibí' }));
		await screen.findByText('Permití que Samsung Browser muestre avisos en el teléfono');

		await clickWhenEnabled(
			screen.getByRole('button', { name: 'Enviar otra notificación de prueba' })
		);
		await waitFor(() => expect(environment.postRequests()).toBe(2));
		expect(environment.postBodies()[1]?.testRequestKey).toMatch(/:recovery$/);

		// Los eventos tardíos del mismo regreso no vuelven a enviar.
		window.dispatchEvent(new Event('focus'));
		window.dispatchEvent(new Event('focus'));
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(environment.postRequests()).toBe(2);

		// Volver a consultar la guía tampoco debe convertir el foco en un envío.
		environment.setVisibility('hidden');
		environment.setVisibility('visible');
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(environment.postRequests()).toBe(2);

		// Sólo un nuevo toque consciente permite otro intento, con otra clave lógica.
		await clickWhenEnabled(
			screen.getByRole('button', { name: 'Enviar otra notificación de prueba' })
		);
		await waitFor(() => expect(environment.postRequests()).toBe(3));
		expect(environment.postBodies()[2]?.testRequestKey).toMatch(/:recovery:retry1$/);
		expect(await screen.findByText('¿Recibiste la notificación de prueba?')).toBeInTheDocument();
	});

	it('si el permiso efectivo cambia a concedido conserva la activación automática', async () => {
		const environment = installNotificationEnvironment({
			persistRequestedPermission: false,
			states: ['displayed']
		});
		render(Page, { data: pageData });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));
		await screen.findByRole('button', { name: 'Preguntar de nuevo' });
		expect(environment.postRequests()).toBe(0);

		environment.setPermission('granted');
		environment.setVisibility('hidden');
		environment.setVisibility('visible');

		await waitFor(() => expect(environment.postRequests()).toBe(1));
		expect(environment.postBodies()[0]?.testRequestKey).toMatch(/:initial$/);
		expect(await screen.findByText('¿Recibiste la notificación de prueba?')).toBeInTheDocument();
	});

	it('si el permiso cambia después de una prueba perdida, la recuperación automática usa una clave nueva', async () => {
		const environment = installNotificationEnvironment({ states: ['displayed', 'displayed'] });
		render(Page, { data: pageData });

		await fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorio' }));
		await clickWhenEnabled(await screen.findByRole('button', { name: 'No la recibí' }));
		expect(environment.postRequests()).toBe(1);

		environment.setPermission('denied');
		window.dispatchEvent(new Event('focus'));
		await screen.findByText('Permití los avisos de este turno en Samsung Browser');

		environment.setPermission('granted');
		environment.setVisibility('hidden');
		environment.setVisibility('visible');

		await waitFor(() => expect(environment.postRequests()).toBe(2));
		expect(environment.postBodies()[1]?.testRequestKey).toMatch(/:recovery$/);
		expect(await screen.findByText('¿Recibiste la notificación de prueba?')).toBeInTheDocument();
	});

	it('si no hay soporte ofrece el calendario y no inventa una recuperación', async () => {
		Object.defineProperty(window, 'Notification', { configurable: true, value: undefined });
		Object.defineProperty(window, 'PushManager', { configurable: true, value: undefined });
		Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: undefined });

		render(Page, { data: pageData });

		expect(await screen.findByText(/no puede avisarte en el teléfono/)).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Guardar en mi calendario' })).toBeInTheDocument();
		expect(screen.queryByText('Prefiero recibir el aviso en este teléfono')).not.toBeInTheDocument();
		expect(screen.queryByText('¿Tu teléfono es Samsung?')).not.toBeInTheDocument();
	});
});

// Diseño de la sección de recordatorios aprobado por Juan el 1 de diciembre de 2026
// (docs/plans/diseno-seccion-recordatorios.md y docs/plans/implementacion-decisiones-20261201.md, 6.9 y 6.10).
describe('tarjeta de recordatorios y orden de la página', () => {
	const reminderCard = () => document.querySelector('[data-reminder-card]') as HTMLElement | null;
	const before = (first: Element, second: Element) =>
		Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);
	const pendingDeposit = {
		amount: 40000,
		due_at: '2026-08-08T15:00:00.000Z',
		status: 'pending' as const,
		auto_cancel: true,
		patient_payment_notice_at: null,
		waived_reason: null
	};
	const withDeposit = (deposit: Record<string, unknown>) =>
		({ ...appointment, deposit, deposit_transfer_details: 'Alias natalia.frutos', can_confirm: false }) as never;
	const at = (now: string) => ({ ...pageData.management, now });

	beforeEach(() => {
		window.history.replaceState({}, '', '/turno/public-token');
		sessionStorage.clear();
		localStorage.clear();
	});
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('sin seña, los recordatorios son lo primero después del encabezado', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, created: true, bookingInformationEnabled: true } });
		const card = reminderCard()!;
		expect(card).toBeInTheDocument();
		expect(before(card, screen.getByRole('heading', { name: 'Información para tu consulta' }))).toBe(true);
		expect(before(card, screen.getByRole('heading', { name: 'Resumen de la reserva' }))).toBe(true);
		expect(card.querySelector('[data-attention]')).toHaveAttribute('data-attention', 'on');
	});

	it('con la seña pendiente, la seña va primero, los recordatorios segundos y sin rótulo ni pulso', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, created: true, appointment: withDeposit(pendingDeposit) } });
		const deposit = document.querySelector('#sena-del-turno')!;
		const card = reminderCard()!;
		expect(before(deposit, card)).toBe(true);
		expect(screen.getByRole('heading', { name: 'Activá el recordatorio' })).toBeInTheDocument();
		expect(screen.queryByText('Último paso')).toBeNull();
		expect(card.querySelector('[data-attention]')).toHaveAttribute('data-attention', 'off');
	});

	it('después de avisar la transferencia, la tarjeta recupera su rótulo y su pulso', () => {
		installNotificationEnvironment();
		render(Page, {
			data: { ...pageData, created: true, appointment: withDeposit({ ...pendingDeposit, patient_payment_notice_at: '2026-08-02T12:00:00.000Z' }) }
		});
		expect(screen.getByRole('heading', { name: 'Último paso: Activá el recordatorio' })).toBeInTheDocument();
		expect(reminderCard()!.querySelector('[data-attention]')).toHaveAttribute('data-attention', 'on');
	});

	it('al volver sin aviso dice «Falta un paso»', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, created: false } });
		expect(screen.getByRole('heading', { name: 'Falta un paso: Activá el recordatorio' })).toBeInTheDocument();
	});

	it('dice los momentos reales de los dos avisos, con la hora del consultorio', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, created: true } });
		// Turno: lunes 10 de agosto a las 12:00 en Buenos Aires.
		expect(reminderCard()).toHaveTextContent(
			'Te avisamos en este teléfono el domingo 9 de agosto a las 12:00 y el lunes 10 de agosto a las 10:00.'
		);
	});

	it('a menos de 24 horas nombra sólo el aviso de 2 horas antes', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, management: at('2026-08-10T00:00:00.000Z') } });
		expect(reminderCard()).toHaveTextContent(
			'Te avisamos en este teléfono el lunes 10 de agosto a las 10:00, 2 horas antes del turno.'
		);
	});

	it('a menos de 2 horas no muestra la tarjeta: ya no queda aviso que programar', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, management: at('2026-08-10T13:30:00.000Z') } });
		expect(reminderCard()).toBeNull();
		expect(screen.queryByRole('button', { name: 'Activar recordatorio' })).toBeNull();
	});

	it('la alternativa es un enlace debajo, y «Copiar detalles» queda fuera de la tarjeta, al final', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, created: true } });
		const card = reminderCard()!;
		expect(card.querySelector('summary')?.textContent?.trim()).toBe('Prefiero guardarlo en mi calendario');
		expect(card.textContent).not.toContain('Copiar detalles del turno');
		const copy = document.querySelector('[data-copy-details]')!;
		expect(copy).toHaveTextContent('Copiar detalles del turno');
		expect(before(screen.getByRole('link', { name: 'Cancelar turno' }), copy)).toBe(true);
	});

	it('con el aviso comprobado, la tarjeta se achica a la confirmación y no ofrece activar otra vez', async () => {
		installNotificationEnvironment({ initialPermission: 'granted', verified: true });
		render(Page, { data: { ...pageData, created: true } });
		expect(await screen.findByRole('heading', { name: 'Recordatorio activado' })).toBeInTheDocument();
		const card = reminderCard()!;
		expect(card).toHaveAttribute('data-reminder-state', 'done');
		expect(card).toHaveTextContent('Te avisamos en este teléfono el domingo 9 de agosto a las 12:00');
		expect(screen.queryByRole('button', { name: 'Activar recordatorio' })).toBeNull();
		expect(screen.queryByText('Último paso')).toBeNull();
		expect(card.querySelector('summary')?.textContent?.trim()).toBe('Agregar también al calendario');
	});

	it('si el turno cambió y el aviso ya estaba, avisa que el calendario del teléfono puede tener la fecha vieja', async () => {
		installNotificationEnvironment({ initialPermission: 'granted', verified: true });
		render(Page, {
			data: { ...pageData, appointment: { ...appointment, calendar_update_required_at: '2026-08-02T12:00:00.000Z' } }
		});
		await screen.findByRole('heading', { name: 'Recordatorio activado' });
		expect(reminderCard()).toHaveTextContent('El turno cambió. Si lo habías guardado en el calendario del teléfono');
		expect(reminderCard()!.querySelector('summary')?.textContent?.trim()).toBe('Guardar el nuevo horario en mi calendario');
	});

	it('con Google Calendar al día dice dónde quedó, una sola vez, y deja administrarlo', () => {
		installNotificationEnvironment();
		render(Page, {
			data: { ...pageData, googleCalendar: { available: true, state: 'active' as const, current: true, reminderLabel: '24 horas y 2 horas antes' } }
		});
		expect(screen.getByRole('heading', { name: 'Guardado en tu Google Calendar' })).toBeInTheDocument();
		expect(reminderCard()).toHaveAttribute('data-reminder-state', 'done');
		expect(screen.getByText('Administrar calendario')).toBeInTheDocument();
		expect(screen.queryByText('Recordatorio guardado en tu calendario')).toBeNull();
	});

	it('en una computadora el calendario es la acción principal directa (UX-033) y el aviso del navegador es secundario', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, device: 'desktop' as never, created: true } });
		expect(screen.getByRole('heading', { name: 'Último paso: Guardá el turno en tu calendario' })).toBeInTheDocument();
		const primary = reminderCard()!.querySelector('[data-reminder-primary-action]')!;
		expect(primary).toHaveTextContent('Guardar en Google Calendar');
		expect(primary).toHaveAttribute('href', '/turno/public-token/ir/google');
		expect(primary).toHaveAttribute('target', '_blank');
		expect(primary.className).toContain('ux-btn-primary');
		expect(primary).toHaveAttribute('data-attention', 'on');
		expect(reminderCard()!.querySelector('[data-reminder-calendar-options] summary')).toHaveTextContent('Otras opciones de calendario');
		expect(screen.getByText(/Tu navegador te va a pedir permiso/)).toBeInTheDocument();
	});
});

// Decisión de Juan del 1 de diciembre de 2026: «me parece una aberración» listar requisitos de obras
// sociales que el paciente no eligió. La página muestra sólo los de la suya.
describe('indicaciones por obra social', () => {
	afterEach(() => cleanup());

	it('muestra sólo lo que tiene que traer por su obra social, junto a las indicaciones generales', () => {
		installNotificationEnvironment();
		render(Page, {
			data: {
				...pageData,
				appointment: { ...appointment, patient_instructions_snapshot: 'Llegar 10 minutos antes.' },
				insuranceInstructions: { insurance: 'Sancor', notes: ['Credencial y número de afiliado.', 'Requiere además token.'] }
			}
		});
		const card = document.querySelector('[data-turn-instructions]') as HTMLElement;
		expect(card).toHaveTextContent('Llegar 10 minutos antes.');
		expect(screen.getByRole('heading', { name: 'Qué traer por tu obra social (Sancor)' })).toBeInTheDocument();
		const items = Array.from(card.querySelectorAll('[data-insurance-instructions] li')).map((item) => item.textContent?.trim());
		expect(items).toEqual(['Credencial y número de afiliado.', 'Requiere además token.']);
		expect(card.textContent).not.toMatch(/IAPOS|OSPAC|Galeno/);
	});

	it('sin indicaciones generales igual muestra las de la obra social', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, insuranceInstructions: { insurance: 'IAPOS', notes: ['Orden digital, obtenida desde la app Mi IAPOS.'] } } });
		expect(screen.getByRole('heading', { name: 'Indicaciones para tu turno' })).toBeInTheDocument();
		expect(screen.getByText('Orden digital, obtenida desde la app Mi IAPOS.')).toBeInTheDocument();
	});

	it('sin indicaciones de ningún tipo no muestra la tarjeta', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, insuranceInstructions: null } });
		expect(screen.queryByRole('heading', { name: 'Indicaciones para tu turno' })).toBeNull();
	});
});

describe('calendario en iPhone', () => {
	beforeEach(() => {
		window.history.replaceState({}, '', '/turno/public-token');
		sessionStorage.clear();
		localStorage.clear();
		vi.stubGlobal('fetch', vi.fn());
	});

	afterEach(() => {
		cleanup();
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it('mantiene la acción directa y no muestra el flujo del teléfono Samsung', () => {
		render(Page, {
			data: { ...pageData, created: true, device: 'ios' as const }
		});

		expect(screen.getByRole('heading', { name: 'Tu turno quedó reservado' })).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { name: 'Último paso: Guardá el turno en tu calendario' })
		).toBeInTheDocument();
		expect(screen.getByText('Queda en el calendario de tu iPhone con la dirección y el horario.')).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Agregar al calendario' })).toHaveAttribute(
			'href',
			'/turno/public-token/calendario.ics?p=phone'
		);
		expect(screen.queryByRole('button', { name: /activar recordatorio/i })).not.toBeInTheDocument();
		expect(screen.queryByText(/Samsung/i)).not.toBeInTheDocument();
	});

	it('pregunta al recuperar el foco desde el calendario y confirma sin escribir al servidor', async () => {
		render(Page, {
			data: { ...pageData, created: true, device: 'ios' as const }
		});

		const calendarLink = screen.getByRole('link', { name: 'Agregar al calendario' });
		preventLinkNavigation(calendarLink);
		await fireEvent.click(calendarLink);
		expect(
			screen.queryByText('¿Pudiste guardar el turno en tu calendario?')
		).not.toBeInTheDocument();

		window.dispatchEvent(new Event('blur'));
		window.dispatchEvent(new Event('focus'));

		expect(
			await screen.findByText('¿Pudiste guardar el turno en tu calendario?')
		).toBeInTheDocument();
		await fireEvent.click(screen.getByRole('button', { name: 'Sí, quedó guardado' }));
		expect(
			await screen.findByRole('heading', { name: 'Guardado en tu calendario' })
		).toBeInTheDocument();
		expect(document.querySelector('[data-reminder-card]')).toHaveAttribute('data-reminder-state', 'done');
		expect(screen.queryByRole('link', { name: 'Agregar al calendario' })).not.toBeInTheDocument();
		expect(fetch).not.toHaveBeenCalled();
	});

	it('usa pageshow al volver del calendario y reentrega el evento sólo por decisión del usuario', async () => {
		render(Page, {
			data: { ...pageData, created: true, device: 'ios' as const }
		});

		const calendarLink = screen.getByRole('link', { name: 'Agregar al calendario' });
		preventLinkNavigation(calendarLink);
		await fireEvent.click(calendarLink);
		window.dispatchEvent(new PageTransitionEvent('pagehide'));
		window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));

		expect(
			await screen.findByText('¿Pudiste guardar el turno en tu calendario?')
		).toBeInTheDocument();
		const retryButton = screen.getByRole('button', { name: 'No, volver a intentarlo' });
		await fireEvent.click(retryButton);
		expect(
			screen.queryByText('¿Pudiste guardar el turno en tu calendario?')
		).not.toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Agregar al calendario' })).toBeInTheDocument();
		expect(fetch).not.toHaveBeenCalled();
	});

	it('recupera la pregunta al volver aunque el navegador reconstruya la página', async () => {
		const firstVisit = render(Page, {
			data: { ...pageData, created: true, device: 'ios' as const }
		});
		const calendarLink = screen.getByRole('link', { name: 'Agregar al calendario' });
		preventLinkNavigation(calendarLink);
		await fireEvent.click(calendarLink);
		window.dispatchEvent(new PageTransitionEvent('pagehide'));
		firstVisit.unmount();

		render(Page, {
			data: { ...pageData, created: true, device: 'ios' as const }
		});

		expect(
			await screen.findByText('¿Pudiste guardar el turno en tu calendario?')
		).toBeInTheDocument();
		expect(fetch).not.toHaveBeenCalled();
	});

	it('no conserva una confirmación local después de una reprogramación', async () => {
		const firstVisit = render(Page, {
			data: { ...pageData, created: true, device: 'ios' as const }
		});
		const calendarLink = screen.getByRole('link', { name: 'Agregar al calendario' });
		preventLinkNavigation(calendarLink);
		await fireEvent.click(calendarLink);
		window.dispatchEvent(new Event('blur'));
		window.dispatchEvent(new Event('focus'));
		await fireEvent.click(await screen.findByRole('button', { name: 'Sí, quedó guardado' }));
		await screen.findByRole('heading', { name: 'Guardado en tu calendario' });
		firstVisit.unmount();

		render(Page, {
			data: {
				...pageData,
				created: false,
				device: 'ios' as const,
				appointment: {
					...appointment,
					starts_at: '2026-08-12T18:00:00.000Z',
					ends_at: '2026-08-12T18:30:00.000Z'
				}
			}
		});

		expect(
			screen.queryByRole('heading', { name: 'Guardado en tu calendario' })
		).not.toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Agregar al calendario' })).toBeInTheDocument();
		expect(fetch).not.toHaveBeenCalled();
	});
});

describe('turno cancelado', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('informa la cancelación sin volver a ofrecer acciones', () => {
		render(Page, {
			data: {
				...pageData,
				appointment: {
					...appointment,
					status: 'cancelled',
					public_status_label: 'Cancelado',
					can_confirm: false,
					can_cancel: false,
					can_request_reschedule: false
				}
			}
		});

		expect(screen.getByRole('heading', { name: 'Turno cancelado' })).toBeInTheDocument();
		// Quien conectó su cuenta Google ya no tiene el evento: el texto habla sólo del archivo.
		expect(screen.getByText(/Si guardaste el archivo en tu calendario/)).toBeInTheDocument();
		expect(screen.queryByText(/este cambio no lo quita solo/)).not.toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: 'Acciones' })).not.toBeInTheDocument();
		expect(screen.queryByText('Cancelar turno')).not.toBeInTheDocument();
	});

	it('ofrece una reserva nueva disponible también después de una cancelación voluntaria sin seña', () => {
		render(Page, { data: { ...pageData, rebookUrl: '/reservar/consultorio', appointment: {
			...appointment, status: 'cancelled', can_confirm: false, can_cancel: false, can_request_reschedule: false
		} } });
		expect(screen.getByRole('link', { name: 'Reservar otro turno' })).toHaveAttribute('href', '/reservar/consultorio');
		expect(screen.queryByRole('link', { name: 'Cancelar turno' })).not.toBeInTheDocument();
	});
});

describe('visibilidad de cancelación por estado y fecha', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it.each(['reserved', 'confirmed', 'reschedule_requested'] as const)(
		'muestra cancelar para un turno %s activo y futuro',
		(status) => {
			render(Page, {
				data: {
					...pageData,
					appointment: {
						...appointment,
						status,
						is_past: false,
						can_cancel: true
					}
				}
			});

			expect(screen.getByRole('link', { name: 'Cancelar turno' })).toBeInTheDocument();
		}
	);

	it('oculta cancelar cuando el turno ya expiró aunque el estado recibido sea activo', () => {
		render(Page, {
			data: {
				...pageData,
				appointment: {
					...appointment,
					is_past: true,
					can_cancel: true
				}
			}
		});

		expect(screen.queryByRole('link', { name: 'Cancelar turno' })).not.toBeInTheDocument();
	});
});

describe('enlace sin turno', () => {
	afterEach(() => cleanup());

	// UX-024 (decisión de Juan del 1 de diciembre de 2026): el enlace roto dice qué hacer.
	it('explica que no encuentra el turno y qué hacer, en vez de fallar al mostrar la página', () => {
		render(Page, { data: { ...pageData, appointment: null, message: 'El enlace no es válido o no está disponible.' } });
		expect(screen.getByRole('heading', { level: 1, name: 'No encontramos este turno' })).toBeInTheDocument();
		expect(
			screen.getByText('Puede que el enlace esté incompleto: abrilo de nuevo desde el último correo o mensaje del consultorio.')
		).toBeInTheDocument();
		expect(document.querySelector('a[href="/"]')).toBeNull();
	});
});

describe('aviso al consultorio por WhatsApp', () => {
	const practiceWhatsApp = {
		message: 'Hola, soy Paciente. Reservé un turno para el lunes 10 de agosto a las 12:00.',
		whatsappUrl: 'https://wa.me/5493421234567?text=Hola',
		whatsappWebUrl: 'https://web.whatsapp.com/send?phone=5493421234567&text=Hola'
	};
	const follows = (first: Element, second: Element) =>
		Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);
	afterEach(() => cleanup());

	// Decisión de Juan del 1 de diciembre de 2026: «Avisale al consultorio» se quita (la reserva ya le
	// avisa y el teléfono queda en la ficha); el WhatsApp para dudas queda, al final de la página.
	it('al reservar no pide avisar al consultorio: el WhatsApp para dudas va al final de la página', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, created: true, practiceWhatsApp } });
		expect(screen.queryByRole('link', { name: 'Avisar al consultorio por WhatsApp' })).toBeNull();
		expect(screen.queryByRole('heading', { name: 'Avisale al consultorio' })).toBeNull();
		const link = screen.getByRole('link', { name: 'Escribir al consultorio por WhatsApp' });
		expect(link).toHaveAttribute('href', practiceWhatsApp.whatsappUrl);
		expect(link).toHaveAttribute('target', '_blank');
		expect(follows(screen.getByRole('heading', { name: 'Resumen de la reserva' }), link)).toBe(true);
		expect(follows(screen.getByRole('link', { name: 'Cancelar turno' }), link)).toBe(true);
	});

	it('en una computadora abre WhatsApp Web', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, device: 'desktop' as never, created: true, practiceWhatsApp } });
		expect(screen.getByRole('link', { name: 'Escribir al consultorio por WhatsApp' })).toHaveAttribute(
			'href',
			practiceWhatsApp.whatsappWebUrl
		);
	});

	it('al volver más tarde queda como contacto, después de los datos del turno', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, created: false, practiceWhatsApp } });
		expect(screen.queryByRole('link', { name: 'Avisar al consultorio por WhatsApp' })).toBeNull();
		const link = screen.getByRole('link', { name: 'Escribir al consultorio por WhatsApp' });
		expect(link).toHaveAttribute('href', practiceWhatsApp.whatsappUrl);
		expect(follows(screen.getByRole('heading', { name: appointment.business.name, level: 2 }), link)).toBe(true);
	});

	it('si el consultorio no habilitó su WhatsApp no muestra ningún botón', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, created: true, practiceWhatsApp: null } });
		expect(screen.queryByRole('link', { name: /al consultorio por WhatsApp/ })).toBeNull();
	});
});

describe('seña del turno', () => {
	// Vence 48 horas antes del turno: el sábado 8 de agosto a las 12:00 en la zona del consultorio.
	const pendingDeposit = {
		appointment_id: appointment.id,
		status: 'pending' as const,
		amount: 40000,
		currency: 'ARS' as const,
		request_from: '2026-08-03T03:00:00.000Z',
		due_at: '2026-08-08T15:00:00.000Z',
		auto_cancel: true,
		waived_reason: null,
		recorded_at: null,
		reminder_opened_at: null,
		expired_at: null,
		revision: 1
	};
	const link = (text: string) => ({
		message: text,
		whatsappUrl: `https://wa.me/5493421234567?text=${text}`,
		whatsappWebUrl: `https://web.whatsapp.com/send?phone=5493421234567&text=${text}`
	});
	const depositWhatsApp = { paidNow: link('comprobante'), payLater: link('despues') };
	const withDeposit = (deposit: AppointmentDepositView, overrides: Record<string, unknown> = {}) => ({
		...appointment,
		can_confirm: false,
		deposit,
		deposit_transfer_details: 'Alias natalia.frutos\nTitular: Natalia Frutos',
		...overrides
	});
	// The page and the expected text may separate words with different spaces (the amount uses a
	// non-breaking one): both are compared with single spaces.
	const plain = (text: string | null | undefined) => String(text ?? '').replace(/\s+/g, ' ').trim();
	// UX-017 (decisión de Juan del 1 de diciembre de 2026): el monto va en el título.
	const DEPOSIT_TITLE = `Seña: ${formatDepositAmount(40000)}`;
	const cardOf = (title: string) => screen.getByRole('heading', { name: title }).closest('section') as HTMLElement;
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

 it('keeps the saved result first and shows the new pending deposit after rescheduling', () => {
  installNotificationEnvironment();
  render(Page, { data: { ...pageData, appointment: withDeposit(pendingDeposit), depositWhatsApp },
   form: { success: true, message: 'La reprogramación quedó registrada.' } });
  const result = screen.getByText('La reprogramación quedó registrada.', { exact: true });
  const deposit = screen.getByRole('heading', { name: DEPOSIT_TITLE });
  expect(result.compareDocumentPosition(deposit) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  // UX-017: una sola frase, sin repetir que el turno se confirma con la seña.
  expect(screen.queryByText('Tu turno se confirma cuando el consultorio registra la seña.')).toBeNull();
  expect(screen.getByRole('button', { name: 'Ya transferí: enviar el comprobante' })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Confirmo que voy' })).not.toBeInTheDocument();
 });

	it('con la seña pendiente muestra monto, vencimiento, datos y los dos caminos por WhatsApp, sin «Confirmo que voy»', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, created: true, appointment: withDeposit(pendingDeposit), depositWhatsApp } });
		const card = plain(cardOf(DEPOSIT_TITLE).textContent);
		const due = formatInTimeZone(pendingDeposit.due_at, appointment.business.timezone, new Date('2026-08-01T12:00:00Z')).full;
		expect(card).toContain(plain(`Transferila antes del ${due} para confirmar tu turno.`));
		expect(card).not.toContain('Para confirmar tu turno, transferí');
		expect(due).toContain('12:00');
		expect(card).toContain('el turno se cancela automáticamente y el horario se libera');
		expect(card).toContain('Alias natalia.frutos');
		expect(screen.getByRole('button', { name: 'Ya transferí: enviar el comprobante' })).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Voy a pagar la seña más adelante' })).toHaveAttribute(
			'href',
			depositWhatsApp.payLater.whatsappUrl
		);
		expect(screen.queryByRole('link', { name: /al consultorio por WhatsApp/ })).toBeNull();
		expect(screen.queryByRole('button', { name: 'Confirmo que voy' })).toBeNull();
		expect(screen.queryByText('Tu turno se confirma cuando el consultorio registra la seña.')).toBeNull();
	});

	it('en una computadora los dos caminos abren WhatsApp Web', () => {
		installNotificationEnvironment();
		render(Page, {
			data: {
				...pageData,
				device: 'desktop' as never,
				appointment: withDeposit({ ...pendingDeposit, patient_payment_notice_at: '2026-08-05T15:00:00.000Z' }),
				depositWhatsApp
			}
		});
		expect(screen.getByRole('link', { name: 'Enviar comprobante por WhatsApp' })).toHaveAttribute(
			'href',
			depositWhatsApp.paidNow.whatsappWebUrl
		);
		cleanup();
		render(Page, {
			data: { ...pageData, device: 'desktop' as never, appointment: withDeposit(pendingDeposit), depositWhatsApp }
		});
		expect(screen.getByRole('link', { name: 'Voy a pagar la seña más adelante' })).toHaveAttribute(
			'href',
			depositWhatsApp.payLater.whatsappWebUrl
		);
	});

	it('sin cancelación automática para este turno no la promete', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, appointment: withDeposit({ ...pendingDeposit, auto_cancel: false }), depositWhatsApp } });
		expect(plain(cardOf(DEPOSIT_TITLE).textContent)).not.toContain('se cancela automáticamente');
	});

	it('sin datos para transferir ni WhatsApp del consultorio igual dice cuánto y hasta cuándo', () => {
		installNotificationEnvironment();
		render(Page, {
			data: { ...pageData, appointment: withDeposit(pendingDeposit, { deposit_transfer_details: null }), depositWhatsApp: null }
		});
		const card = plain(cardOf(DEPOSIT_TITLE).textContent);
		expect(card).toContain(plain(formatDepositAmount(40000)));
		expect(card).not.toContain('Datos para transferir');
		expect(screen.queryByRole('link', { name: 'Ya transferí: enviar el comprobante' })).toBeNull();
		expect(screen.queryByRole('link', { name: 'Voy a pagar la seña más adelante' })).toBeNull();
		expect(screen.queryByRole('link', { name: /WhatsApp/ })).toBeNull();
	});

	it('copia los datos para transferir y lo confirma en el botón', async () => {
		installNotificationEnvironment();
		const writeText = vi.fn().mockResolvedValue(undefined);
		vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { clipboard: { writeText } }));
		render(Page, { data: { ...pageData, appointment: withDeposit(pendingDeposit), depositWhatsApp } });
		await fireEvent.click(screen.getByRole('button', { name: 'Copiar datos' }));
		expect(writeText).toHaveBeenCalledWith('Alias natalia.frutos\nTitular: Natalia Frutos');
		await waitFor(() => expect(screen.getByRole('button', { name: 'Copiado' })).toBeInTheDocument());
	});

	it('con la seña recibida dice que el turno está confirmado y ya no muestra cómo pagar', () => {
		installNotificationEnvironment();
		render(Page, {
			data: {
				...pageData,
				appointment: withDeposit(
					{ ...pendingDeposit, status: 'paid', recorded_at: '2026-08-05T15:00:00.000Z' },
					{ status: 'confirmed', public_status_label: 'Confirmado' }
				)
			}
		});
		expect(screen.getByText('Recibimos tu seña. Tu turno está confirmado.')).toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: /^Seña/ })).toBeNull();
		expect(screen.queryByRole('button', { name: 'Confirmo que voy' })).toBeNull();
	});

	it('una seña exceptuada por el equipo tampoco pide confirmar; apagar la política conserva la confirmación habitual', () => {
		installNotificationEnvironment();
		render(Page, { data: { ...pageData, appointment: withDeposit({ ...pendingDeposit, status: 'waived', waived_reason: 'staff' }, { status: 'confirmed' }) } });
		expect(screen.queryByRole('button', { name: 'Confirmo que voy' })).toBeNull();
		cleanup();
		render(Page, { data: { ...pageData, appointment: withDeposit({ ...pendingDeposit, status: 'waived', waived_reason: 'policy_disabled' }, { can_confirm: true }) } });
		// Decisión de Juan del 1 de diciembre de 2026: la confirmación de asistencia se quitó.
		expect(screen.queryByRole('button', { name: 'Confirmo que voy' })).toBeNull();
	});

	it('cancelado por la seña vencida explica por qué, ofrece escribir al consultorio y reservar otro turno', () => {
		installNotificationEnvironment();
		const practiceWhatsApp = link('ya-transferi');
		render(Page, {
			data: {
				...pageData,
				appointment: withDeposit(
					{ ...pendingDeposit, status: 'expired', expired_at: '2026-08-08T15:05:00.000Z' },
					{ status: 'cancelled', public_status_label: 'Cancelado', can_cancel: false, can_request_reschedule: false }
				),
				practiceWhatsApp,
				rebookUrl: '/embed/v1/0123456789abcdef0123456789abcdef'
			}
		});
		const due = formatInTimeZone(pendingDeposit.due_at, appointment.business.timezone, new Date('2026-08-01T12:00:00Z')).full;
		expect(plain(cardOf('Turno cancelado').textContent)).toContain(
			plain(`Este turno se canceló porque no se registró la seña antes del ${due}. Si ya transferiste, escribile al consultorio.`)
		);
		expect(screen.getByRole('link', { name: 'Escribir al consultorio por WhatsApp' })).toHaveAttribute(
			'href',
			practiceWhatsApp.whatsappUrl
		);
		expect(screen.getAllByRole('link', { name: /al consultorio por WhatsApp/ })).toHaveLength(1);
		expect(screen.getByRole('link', { name: 'Reservar otro turno' })).toHaveAttribute(
			'href',
			'/embed/v1/0123456789abcdef0123456789abcdef'
		);
		expect(screen.queryByRole('heading', { name: /^Seña/ })).toBeNull();
	});

	it('sin un lugar donde volver a reservar no muestra un enlace que no lleva a ningún lado', () => {
		installNotificationEnvironment();
		render(Page, {
			data: {
				...pageData,
				appointment: withDeposit(
					{ ...pendingDeposit, status: 'expired', expired_at: '2026-08-08T15:05:00.000Z' },
					{ status: 'cancelled', public_status_label: 'Cancelado', can_cancel: false, can_request_reschedule: false }
				),
				practiceWhatsApp: null,
				rebookUrl: null
			}
		});
		expect(screen.queryByRole('link', { name: 'Reservar otro turno' })).toBeNull();
		expect(screen.queryByRole('link', { name: /WhatsApp/ })).toBeNull();
	});
});

describe('Lote 8: UX-028, UX-029, UX-031 (< 2 h) y UX-033', () => {
	beforeEach(() => {
		window.history.replaceState({}, '', '/turno/public-token');
		sessionStorage.clear();
		localStorage.clear();
		vi.stubGlobal('fetch', vi.fn());
	});

	afterEach(() => {
		cleanup();
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it('UX-028: al volver sin tildar la casilla muestra mensaje claro y botón «Volver a intentar» con consentimiento forzado', () => {
		render(Page, {
			data: {
				...pageData,
				device: 'desktop' as never,
				notificationBrowser: notificationBrowserProfile(USER_AGENT.chrome),
				googleCalendar: { ...pageData.googleCalendar, available: true },
				calendarStatus: 'permission_missing',
				calendarMessage: 'Faltó marcar la casilla del calendario en Google. Volvé a intentar y tildala antes de tocar “Continuar”.'
			}
		});
		expect(screen.getByText(/Faltó marcar la casilla del calendario en Google/)).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Volver a intentar' })).toHaveAttribute(
			'href',
			'/turno/public-token/google-calendar/connect?reauthorize=1'
		);
	});

	it('UX-029: en computadora pregunta al volver del enlace directo, persiste «Sí» en localStorage entre pestañas y limpia claves vencidas', async () => {
		localStorage.setItem(
			'cita-suite:calendar-handoff:turno-viejo:2026-07-01T12:00:00.000Z',
			JSON.stringify({ version: 1, provider: 'google', stage: 'saved', updatedAt: 1, away: false, startsAt: '2026-07-01T12:00:00.000Z' })
		);
		const firstTab = render(Page, {
			data: { ...pageData, device: 'desktop' as never, created: true }
		});
		expect(localStorage.getItem('cita-suite:calendar-handoff:turno-viejo:2026-07-01T12:00:00.000Z')).toBeNull();

		const primary = screen.getByRole('link', { name: 'Guardar en Google Calendar' });
		preventLinkNavigation(primary);
		await fireEvent.click(primary);
		window.dispatchEvent(new Event('blur'));
		window.dispatchEvent(new Event('focus'));

		expect(await screen.findByText('¿Pudiste guardar el turno en tu calendario?')).toBeInTheDocument();
		expect(screen.queryByText('Último paso')).not.toBeInTheDocument();
		expect(document.querySelector('[data-attention="on"]')).toBeNull();
		await fireEvent.click(screen.getByRole('button', { name: 'Sí, quedó guardado' }));
		expect(await screen.findByRole('heading', { name: 'Guardado en tu calendario' })).toBeInTheDocument();
		firstTab.unmount();

		// Simula reabrir desde el correo en OTRA pestaña (sessionStorage vacío, servidor con clicked_google).
		sessionStorage.clear();
		render(Page, {
			data: {
				...pageData,
				device: 'desktop' as never,
				created: false,
				appointment: { ...appointment, calendar_action_status: 'clicked_google' }
			}
		});
		expect(await screen.findByRole('heading', { name: 'Guardado en tu calendario' })).toBeInTheDocument();
		expect(screen.queryByText('¿Pudiste guardar el turno en tu calendario?')).not.toBeInTheDocument();
		expect(document.querySelector('[data-attention="on"]')).toBeNull();
		expect(fetch).not.toHaveBeenCalled();
	});

	it('UX-029: al reabrir con clic vigente en servidor y sin «Sí» guardado, muestra la pregunta sin pulso y las 4 condiciones la controlan', async () => {
		const { unmount } = render(Page, {
			data: {
				...pageData,
				device: 'desktop' as never,
				appointment: { ...appointment, calendar_action_status: 'clicked_google' }
			}
		});
		expect(screen.getByText('¿Pudiste guardar el turno en tu calendario?')).toBeInTheDocument();
		expect(screen.queryByText('Falta un paso')).not.toBeInTheDocument();
		expect(document.querySelector('[data-attention="on"]')).toBeNull();

		// Al tocar «No, volver a intentarlo» abre las opciones y no repite la pregunta en esa pestaña.
		await fireEvent.click(screen.getByRole('button', { name: 'No, volver a intentarlo' }));
		expect(screen.queryByText('¿Pudiste guardar el turno en tu calendario?')).not.toBeInTheDocument();
		const details = document.querySelector('[data-reminder-calendar-options]') as HTMLDetailsElement;
		expect(details.open).toBe(true);
		unmount();

		// Con Google conectado vigente, no muestra la pregunta aunque el clic previo exista.
		render(Page, {
			data: {
				...pageData,
				device: 'desktop' as never,
				appointment: { ...appointment, calendar_action_status: 'clicked_google' },
				googleCalendar: { available: true, state: 'active' as const, current: true, reminderLabel: '24 horas y 2 horas antes' }
			}
		});
		expect(screen.queryByText('¿Pudiste guardar el turno en tu calendario?')).not.toBeInTheDocument();
	});

	it('UX-033: en navegador embebido nunca ofrece OAuth y pide abrir el turno en Chrome con botón para copiar', () => {
		const embedded = notificationBrowserProfile(
			'Mozilla/5.0 (Linux; Android 14; SM-S918B Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/125.0.0.0 Mobile Safari/537.36 Instagram 334.0.0.42.95 Android'
		);
		render(Page, {
			data: {
				...pageData,
				device: 'android' as const,
				vapidPublicKey: null,
				notificationBrowser: embedded,
				googleCalendar: { ...pageData.googleCalendar, available: true }
			}
		});
		expect(screen.queryByRole('link', { name: 'Guardar en Google Calendar' })).not.toBeInTheDocument();
		expect(screen.getByText('Para guardar en Google Calendar, abrí este turno en Chrome.')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Copiar enlace del turno' })).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Guardar en mi calendario' })).toHaveAttribute(
			'href',
			'/turno/public-token/calendario.ics?p=phone'
		);
	});

	it('UX-031: con ?accion=calendario a menos de 2 horas del inicio igual entrega la opción directa del calendario', () => {
		render(Page, {
			data: {
				...pageData,
				device: 'android' as const,
				suggestedAction: 'calendario',
				management: { ...pageData.management, now: '2026-08-10T13:30:00.000Z' }
			}
		});
		expect(document.querySelector('[data-calendar-soon-fallback]')).not.toBeNull();
		expect(screen.getByRole('link', { name: 'Guardar en mi calendario' })).toHaveAttribute(
			'href',
			'/turno/public-token/calendario.ics?p=phone'
		);
	});
});

describe('Lote 9: UX-036 — pantalla de turno cancelado y resguardo de turnos vigentes', () => {
	const appointmentWithAddress = {
		...appointment,
		business: {
			...appointment.business,
			address: 'Bv. Gálvez 1234, Santa Fe',
			maps_link: 'https://maps.google.com/?q=-31.63,-60.70'
		}
	};

	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it.each(['reserved', 'confirmed', 'reschedule_requested'] as const)(
		'resguarda intactos «Dónde es», «Cómo llegar» y «Gestionar mi turno» en turnos vigentes (%s)',
		(status) => {
			render(Page, {
				data: {
					...pageData,
					isSoon: false,
					appointment: { ...appointmentWithAddress, status, is_past: false }
				}
			});
			expect(screen.getByRole('heading', { level: 1, name: 'Tu turno' })).toBeInTheDocument();
			expect(screen.getByRole('heading', { name: 'Dónde es' })).toBeInTheDocument();
			expect(screen.getByRole('link', { name: 'Cómo llegar' })).toBeInTheDocument();
			expect(screen.getByRole('heading', { name: 'Gestionar mi turno' })).toBeInTheDocument();
			expect(document.querySelector('[data-cancelled-card]')).toBeNull();
			cleanup();

			render(Page, {
				data: {
					...pageData,
					isSoon: true,
					appointment: { ...appointmentWithAddress, status, is_past: false }
				}
			});
			expect(screen.getByRole('heading', { name: 'Tu turno es pronto: revisá la dirección' })).toBeInTheDocument();
			expect(screen.getByRole('link', { name: 'Cómo llegar' })).toBeInTheDocument();
		}
	);

	it('resguarda «Tu consulta virtual» en turnos virtuales vigentes', () => {
		render(Page, {
			data: {
				...pageData,
				isSoon: false,
				appointment: {
					...appointmentWithAddress,
					status: 'confirmed',
					is_past: false,
					booking_context: { modality: 'video', theme: 'cita-suite' } as never
				}
			}
		});
		expect(screen.getByRole('heading', { name: 'Tu consulta virtual' })).toBeInTheDocument();
		expect(document.querySelector('[data-cancelled-card]')).toBeNull();
	});

	it.each(['confirmed', 'reserved'] as const)(
		'conserva «Dónde es» y «Gestionar mi turno» en turnos pasados no cancelados (%s)',
		(status) => {
			render(Page, {
				data: {
					...pageData,
					appointment: {
						...appointmentWithAddress,
						status,
						is_past: true,
						can_cancel: false,
						can_request_reschedule: false
					},
					management: { ...pageData.management, canCancel: false, canReschedule: false }
				}
			});
			expect(screen.getByRole('heading', { name: 'Dónde es' })).toBeInTheDocument();
			expect(screen.getByRole('heading', { name: 'Gestionar mi turno' })).toBeInTheDocument();
			expect(document.querySelector('[data-cancelled-card]')).toBeNull();
		}
	);

	it('coloca «Turno cancelado» primero con botón principal, oculta ubicación/«Cómo llegar» y quita el cuadro vacío de gestión', () => {
		render(Page, {
			data: {
				...pageData,
				isSoon: true,
				rebookUrl: '/reservar/consultorio',
				appointment: {
					...appointmentWithAddress,
					status: 'cancelled',
					public_status_label: 'Cancelado',
					can_confirm: false,
					can_cancel: false,
					can_request_reschedule: false
				},
				management: { ...pageData.management, canCancel: false, canReschedule: false }
			}
		});

		expect(screen.getByRole('heading', { level: 1, name: 'Tu turno fue cancelado' })).toBeInTheDocument();
		expect(screen.getByText(/^Turno del /)).toBeInTheDocument();
		expect(screen.getAllByRole('heading', { name: /^Turno cancelado$/ })).toHaveLength(1);

		const cancelledSection = document.querySelector('[data-cancelled-card]')!;
		const summaryHeading = screen.getByRole('heading', { level: 2, name: appointment.business.name });
		expect(cancelledSection.compareDocumentPosition(summaryHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

		const rebookLink = screen.getByRole('link', { name: 'Reservar otro turno' });
		expect(rebookLink).toHaveClass('ux-btn-primary');
		expect(rebookLink).not.toHaveClass('ux-btn-secondary');

		expect(screen.queryByRole('heading', { name: 'Dónde es' })).not.toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: /Tu turno es pronto/ })).not.toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: 'Tu consulta virtual' })).not.toBeInTheDocument();
		expect(screen.queryByRole('link', { name: 'Cómo llegar' })).not.toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: 'Gestionar mi turno' })).not.toBeInTheDocument();
		expect(screen.queryByText(/Este turno no admite cambios online/)).not.toBeInTheDocument();
	});

	it('con seña vencida y WhatsApp mantiene una sola acción principal y deja «Reservar otro turno» secundaria', () => {
		render(Page, {
			data: {
				...pageData,
				rebookUrl: '/reservar/consultorio',
				practiceWhatsApp: {
					message: 'Hola',
					whatsappUrl: 'https://wa.me/5493515550123?text=Hola',
					whatsappWebUrl: 'https://web.whatsapp.com/send?phone=5493515550123&text=Hola'
				},
				appointment: {
					...appointment,
					status: 'cancelled',
					public_status_label: 'Cancelado',
					can_cancel: false,
					can_request_reschedule: false,
					deposit: {
						appointment_id: appointment.id,
						status: 'expired',
						amount: 15000,
						currency: 'ARS',
						request_from: '2026-08-03T03:00:00.000Z',
						due_at: '2026-08-08T15:00:00.000Z',
						auto_cancel: true,
						waived_reason: null,
						recorded_at: null,
						reminder_opened_at: null,
						expired_at: '2026-08-08T15:05:00.000Z',
						revision: 1,
						patient_payment_notice_at: null
					}
				}
			}
		});
		expect(screen.getByRole('link', { name: 'Escribir al consultorio por WhatsApp' })).toHaveClass('ux-btn-primary');
		expect(screen.getByRole('link', { name: 'Reservar otro turno' })).toHaveClass('ux-btn-secondary');
	});

	it('conserva el aviso de cancelación recién hecha y los avisos de dinero sin mostrar «Gestionar mi turno»', () => {
		render(Page, {
			data: {
				...pageData,
				rebookUrl: '/reservar/consultorio',
				appointment: {
					...appointment,
					status: 'cancelled',
					public_status_label: 'Cancelado',
					can_cancel: false,
					can_request_reschedule: false
				},
				management: {
					...pageData.management,
					mode: 'cancel',
					canCancel: false,
					canReschedule: false,
					financialSummary: { appliedAmount: '0', forfeitedAmount: '15000', unresolvedAmount: '40000' }
				}
			},
			form: { success: true, action: 'cancel', message: 'Tu turno quedó cancelado.' }
		});
		expect(screen.getByRole('status')).toHaveTextContent('Tu turno quedó cancelado.');
		expect(screen.getByText(/dinero registrado por resolver/i)).toBeInTheDocument();
		expect(screen.getByText(/Señas anteriores que dejaron de aplicarse/i)).toBeInTheDocument();
		expect(document.querySelector('[data-cancelled-card]')).not.toBeNull();
		expect(screen.queryByRole('heading', { name: 'Gestionar mi turno' })).not.toBeInTheDocument();
		expect(screen.queryByText(/Este turno no admite cambios online/)).not.toBeInTheDocument();
	});
});
