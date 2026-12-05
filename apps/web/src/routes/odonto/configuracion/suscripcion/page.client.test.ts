/** @vitest-environment jsdom */

// Página de suscripción (docs/plans/cobros-mercadopago-20261118.md, sección 8): el plan pagado aparte no ofrece
// Mercado Pago, el acceso provisorio no se anuncia como pago y el precio propio se muestra con su aviso.
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';

const navigation = vi.hoisted(() => ({
	goto: vi.fn(async () => {}),
	invalidateAll: vi.fn(async () => {}),
	pushState: vi.fn()
}));
vi.mock('$app/navigation', () => navigation);

import Page from './+page.svelte';

const BUTTON = 'Activar suscripción con Mercado Pago';

const access = (overrides: Record<string, unknown> = {}, subscription: Record<string, unknown> = {}) => ({
	canEnterApp: true,
	canUseBusiness: true,
	commercialStatus: 'active',
	visualStatus: 'active',
	isPermanent: false,
	commercialAccessEnabled: true,
	paidUntil: '2027-11-02T00:33:49.000Z',
	graceUntil: '2027-11-04T00:33:49.000Z',
	restrictedUntil: '2027-12-04T00:33:49.000Z',
	archivedAt: null,
	daysUntilExpiration: 349,
	hoursUntilExpiration: 8376,
	shouldShowExpiringWarning: false,
	allowedCapabilities: [],
	subscription: {
		business_id: 'business-1',
		access_source: 'manual',
		last_payment_amount: null,
		last_payment_at: null,
		updated_at: null,
		access_note: null,
		...subscription
	},
	...overrides
});

const data = (overrides: Record<string, unknown> = {}, accessState = access()) =>
	({
		context: { business: { id: 'business-1', name: 'Consultorio de prueba' }, role: 'owner', access: accessState },
		grants: [],
		demo: false,
		mpSubscription: null,
		mpCheckout: null,
		paymentStep: false,
		isMobileOrTablet: false,
		mpSubscriptionUnavailable: false,
		mpAmount: 90000,
		mpPriceLocked: false,
		mpEnvironment: 'production',
		mpReturn: null,
		mpReturnFailed: false,
		...overrides
	}) as never;

const authorizedSubscription = {
	preapproval_id: 'pre-1',
	status: 'authorized',
	payer_email: 'duena@example.test',
	transaction_amount: 90000,
	next_charge_at: '2026-12-18T12:00:00.000Z',
	updated_at: '2026-11-18T12:00:00.000Z',
	last_charge_status: null,
	last_charge_detail: null,
	last_charge_at: null
};

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.unstubAllGlobals();
	vi.clearAllMocks();
});

describe('plan pagado aparte (decisión de Juan del 18-nov-2026)', () => {
	it('mientras está vigente no ofrece Mercado Pago y dice hasta cuándo está pago', () => {
		render(Page, { params: {}, form: null, data: data() });
		expect(screen.queryByRole('button', { name: BUTTON })).not.toBeInTheDocument();
		expect(screen.queryByText('Suscripción con Mercado Pago')).not.toBeInTheDocument();
		expect(screen.getByText(/Tu plan está pago hasta el/)).toBeInTheDocument();
		expect(screen.getByText(/No necesitás suscribirte ahora/)).toBeInTheDocument();
		expect(screen.queryByText('Límite antes de suspensión')).not.toBeInTheDocument();
		expect(screen.queryByText('Límite antes de archivo')).not.toBeInTheDocument();
	});

	it('una suscripción de Mercado Pago que ya existe se sigue mostrando, para gestionarla', () => {
		render(Page, { params: {}, form: null, data: data({ mpSubscription: authorizedSubscription }) });
		expect(screen.getByText('Suscripción con Mercado Pago')).toBeInTheDocument();
		expect(screen.queryByText(/Tu plan está pago hasta el/)).not.toBeInTheDocument();
	});

	it('vencido el plan, vuelve a ofrecer Mercado Pago y muestra límite antes de suspensión', () => {
		render(Page, { params: {}, form: null, data: data({}, access({ commercialStatus: 'grace', visualStatus: 'grace' })) });
		expect(screen.getByRole('button', { name: BUTTON })).toBeInTheDocument();
		expect(screen.getByText(/Límite antes de suspensión/)).toBeInTheDocument();
	});

	it('con acceso de Mercado Pago, sin suscripción activa, sigue ofreciendo suscribirse', () => {
		render(Page, { params: {}, form: null, data: data({}, access({}, { access_source: 'mercado_pago' })) });
		expect(screen.getByRole('button', { name: BUTTON })).toBeInTheDocument();
	});
});

describe('acceso provisorio y precio propio (20261118020000)', () => {
	it('con el acceso provisorio en curso lo dice y no anuncia un pago', () => {
		render(Page, {
			params: {},
			form: null,
			data: data(
				{
					mpSubscription: authorizedSubscription,
					mpReturn: { subscriptionStatus: 'authorized', creditedNow: false, accessBlocked: false, provisionalUntil: '2026-11-19T19:00:00.000Z' },
					grants: [
						{
							id: 'grant-1',
							operation: 'provisional_access',
							source: 'mercado_pago',
							note: 'Acceso provisorio mientras Mercado Pago procesa el primer cobro.',
							amount: null,
							created_at: '2026-11-18T19:00:00.000Z',
							paid_until_before: null,
							paid_until_after: '2026-11-19T19:00:00.000Z'
						}
					]
				},
				access({ paidUntil: '2026-11-19T19:00:00.000Z', graceUntil: '2026-11-19T19:00:00.000Z' }, { access_source: 'mercado_pago' })
			)
		});
		expect(screen.getByText(/Tenés acceso provisorio hasta el/)).toBeInTheDocument();
		expect(screen.getAllByText('Acceso provisorio').length).toBeGreaterThan(0);
		expect(screen.queryByText('Sin registrar')).not.toBeInTheDocument();
		expect(screen.queryByText(/Pago acreditado/)).not.toBeInTheDocument();
	});

	it('el historial resume pagos de Mercado Pago con comprobante y vigencia, sin jerga Antes/Después', () => {
		render(Page, {
			params: {},
			form: null,
			data: data(
				{
					mpAmount: 15,
					mpPriceLocked: true,
					grants: [
						{
							id: 'grant-mp-1',
							operation: 'payment_registered',
							source: 'mercado_pago',
							note: 'Pago de Mercado Pago 193191643540 acreditado automáticamente.',
							amount: 15,
							created_at: '2026-12-03T23:00:00.000Z',
							paid_until_before: null,
							paid_until_after: '2027-01-06T23:00:00.000Z',
							is_permanent_grant: false
						}
					]
				},
				access({ paidUntil: '2027-01-06T23:00:00.000Z' }, { access_source: 'mercado_pago', last_payment_amount: 15 })
			)
		});

		expect(screen.getByText('Pago con Mercado Pago')).toBeInTheDocument();
		expect(screen.getByText(/Comprobante 193191643540/)).toBeInTheDocument();
		expect(screen.getByText(/Vigente hasta el/)).toBeInTheDocument();
		expect(screen.queryByText(/Antes:/)).not.toBeInTheDocument();
		expect(screen.queryByText(/acreditado automáticamente/)).not.toBeInTheDocument();
	});

	it('el precio propio se muestra con el aviso de que se conserva', () => {
		render(Page, {
			params: {},
			form: null,
			data: data(
				{ mpAmount: 10, mpPriceLocked: true },
				access({ canUseBusiness: false, commercialStatus: 'restricted', visualStatus: 'restricted', paidUntil: null, graceUntil: null }, { access_source: 'internal' })
			)
		});
		expect(screen.getByText(/\$\s10/)).toBeInTheDocument();
		expect(screen.getByText(/Precio fijo para tu consultorio/)).toBeInTheDocument();
		expect(screen.getByRole('button', { name: BUTTON })).toBeInTheDocument();
	});
});

describe('correo del pagador (18-nov-2026)', () => {
	it('el campo empieza vacío: no propone el correo de ingreso', () => {
		render(Page, { params: {}, form: null, data: data({}, access({}, { access_source: 'mercado_pago' })) });
		expect(screen.getByLabelText('Correo de tu cuenta de Mercado Pago')).toHaveValue('');
		expect(screen.getByText(/El mismo correo con el que vas a entrar a Mercado Pago/)).toBeInTheDocument();
	});

	it('con una solicitud pendiente dice para qué correo quedó y que se confirma entrando con esa cuenta', () => {
		render(Page, {
			params: {},
			form: null,
			data: data({ mpSubscription: { ...authorizedSubscription, status: 'pending', payer_email: 'otra@example.test' } }, access({}, { access_source: 'mercado_pago' }))
		});
		expect(screen.getByText(/para «otra@example.test»/)).toBeInTheDocument();
		expect(screen.getByText(/sólo se puede confirmar entrando con esa cuenta/)).toBeInTheDocument();
	});

	it('después de un error conserva lo que se escribió y remarca el cuadro', () => {
		render(Page, { params: {}, form: { message: 'Mercado Pago no aceptó la solicitud.', payerEmail: 'escrita@example.test' } as never, data: data({}, access({}, { access_source: 'mercado_pago' })) });
		const input = screen.getByLabelText('Correo de tu cuenta de Mercado Pago');
		expect(input).toHaveValue('escrita@example.test');
		expect(input).toHaveAttribute('aria-invalid', 'true');
		expect(input).toHaveClass('ux-state-required');
		expect(screen.getByRole('alert')).toHaveTextContent('Mercado Pago no aceptó la solicitud.');
	});

	it('al enviar vacío o con «+» muestra el error en vivo, remarca el cuadro y lo limpia al escribir (4-dic-2026)', async () => {
		render(Page, { params: {}, form: null, data: data({}, access({}, { access_source: 'mercado_pago' })) });
		const input = screen.getByLabelText('Correo de tu cuenta de Mercado Pago') as HTMLInputElement;
		const form = input.closest('form')!;

		await fireEvent.submit(form);
		expect(input).toHaveAttribute('aria-invalid', 'true');
		expect(input).toHaveClass('ux-state-required');
		expect(document.activeElement).toBe(input);
		expect(screen.getByRole('alert')).toHaveTextContent('Escribí el correo de tu cuenta de Mercado Pago.');

		await fireEvent.input(input, { target: { value: 'amigo+lemon@example.test' } });
		expect(screen.queryByRole('alert')).not.toBeInTheDocument();
		expect(input).not.toHaveAttribute('aria-invalid');

		await fireEvent.submit(form);
		expect(input).toHaveAttribute('aria-invalid', 'true');
		expect(screen.getByRole('alert')).toHaveTextContent(/no acepta correos con «\+»/);
		expect(input.value).toBe('amigo+lemon@example.test');
	});
});

describe('panel de pago: en este dispositivo o desde un celular (decisión de Juan del 3-dic-2026)', () => {
	const LINK = 'https://www.mercadopago.com.ar/subscriptions/checkout?preapproval_id=pre-panel';
	const checkout = {
		preapprovalId: 'pre-panel',
		initPoint: LINK,
		payerEmail: 'pagador@example.test',
		qr: { size: 29, path: 'M4 4h7v1h-7z' }
	};
	const pending = { ...authorizedSubscription, preapproval_id: 'pre-panel', status: 'pending', payer_email: 'pagador@example.test' };
	const restricted = access(
		{ canUseBusiness: false, commercialStatus: 'restricted', visualStatus: 'restricted', paidUntil: null, graceUntil: null },
		{ access_source: 'internal' }
	);
	const renderPanel = (form: unknown = null, paymentStep = true, isMobileOrTablet = false) =>
		render(Page, {
			params: {},
			form: form as never,
			data: data({ mpSubscription: pending, mpCheckout: checkout, paymentStep, isMobileOrTablet }, restricted)
		});
	const answer = (status: string | null) => new Response(JSON.stringify({ status }), { status: 200 });

	it('en PC muestra el QR como protagonista minimalista y deja pagar desde PC en jerarquía mínima', () => {
		vi.stubGlobal('fetch', vi.fn(async () => answer('pending')));
		renderPanel();

		expect(screen.getByRole('heading', { name: 'Pagá con Mercado Pago' })).toBeInTheDocument();
		expect(screen.queryByText(/Plan Cita Suite:/)).not.toBeInTheDocument();
		expect(screen.queryByText(/Mercado Pago te va a pedir entrar/)).not.toBeInTheDocument();
		const pcLink = screen.getByRole('link', { name: 'Pagar desde esta computadora' });
		expect(pcLink).toHaveAttribute('href', LINK);
		expect(pcLink).not.toHaveClass('ux-btn-primary');
		const qr = screen.getByRole('img', { name: 'Código QR del enlace de pago' });
		expect(qr).toHaveAttribute('viewBox', '0 0 29 29');
		expect(qr.querySelector('path')).toHaveAttribute('d', 'M4 4h7v1h-7z');
		const whatsapp = screen.getByRole('link', { name: 'Enviar por WhatsApp' });
		const text = new URL(whatsapp.getAttribute('href')!).searchParams.get('text');
		expect(text).toContain('pagador@example.test');
		expect(text).toContain(LINK);
		expect(screen.getByRole('link', { name: 'Ya pagué' })).toHaveAttribute('href', '/odonto/pago/procesando?mp=retorno');
		// El formulario para preparar otro pago queda guardado detrás de «Usar otra cuenta».
		expect(screen.queryByRole('button', { name: BUTTON })).not.toBeInTheDocument();
		expect(screen.queryByLabelText('Correo de tu cuenta de Mercado Pago')).not.toBeInTheDocument();
		// Vista enfocada solo en pagar: sin tarjeta de estado/vencimientos ni Historial.
		expect(screen.queryByText('Consultorio de prueba')).not.toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: 'Historial' })).not.toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Volver' })).toHaveAttribute('href', '/odonto/configuracion/suscripcion');
	});

	it('en teléfono o tablet «Continuar pago» manda directo a Mercado Pago sin paso intermedio (4-dic-2026)', () => {
		vi.stubGlobal('fetch', vi.fn(async () => answer('pending')));
		renderPanel(null, false, true);

		expect(screen.getByRole('link', { name: 'Continuar pago' })).toHaveAttribute('href', LINK);
	});

	it('al entrar al resumen con pago pendiente muestra Continuar pago y alterna con Volver sin mezclar vistas (4-dic-2026)', async () => {
		vi.stubGlobal('fetch', vi.fn(async () => answer('pending')));
		renderPanel(null, false);

		expect(screen.getByRole('heading', { name: 'Historial' })).toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: 'Pagá con Mercado Pago' })).not.toBeInTheDocument();
		const resume = screen.getByRole('link', { name: 'Continuar pago' });
		await fireEvent.click(resume);

		expect(screen.getByRole('heading', { name: 'Pagá con Mercado Pago' })).toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: 'Historial' })).not.toBeInTheDocument();
		expect(navigation.pushState).toHaveBeenCalledWith('/odonto/configuracion/suscripcion?paso=pagar#pagar', {});
		expect(navigation.goto).not.toHaveBeenCalled();

		await fireEvent.click(screen.getByRole('link', { name: 'Volver' }));
		expect(screen.getByRole('heading', { name: 'Historial' })).toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: 'Pagá con Mercado Pago' })).not.toBeInTheDocument();
		expect(navigation.pushState).toHaveBeenCalledWith('/odonto/configuracion/suscripcion', {});
		expect(navigation.goto).not.toHaveBeenCalled();
	});

	it('«Usar otra cuenta» abre el formulario del correo vacío', async () => {
		vi.stubGlobal('fetch', vi.fn(async () => answer('pending')));
		renderPanel();

		const toggle = screen.getByRole('button', { name: 'Usar otra cuenta' });
		expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await fireEvent.click(toggle);

		expect(toggle).toHaveAttribute('aria-expanded', 'true');
		expect(screen.getByLabelText('Correo de tu cuenta de Mercado Pago')).toHaveValue('');
		expect(screen.getByRole('button', { name: 'Preparar el pago con esta cuenta' })).toBeInTheDocument();
	});

	it('después de un error con otro correo, el formulario sigue abierto con lo escrito', () => {
		vi.stubGlobal('fetch', vi.fn(async () => answer('pending')));
		renderPanel({ message: 'Revisá el correo: no parece una dirección válida.', payerEmail: 'otra@example' });

		expect(screen.getByLabelText('Correo de tu cuenta de Mercado Pago')).toHaveValue('otra@example');
		expect(screen.getByRole('button', { name: 'Usar otra cuenta' })).toHaveAttribute('aria-expanded', 'true');
	});

	it('«Generar nuevo enlace» manda el mismo correo y la marca de enlace nuevo', () => {
		vi.stubGlobal('fetch', vi.fn(async () => answer('pending')));
		renderPanel();

		const form = screen.getByRole('button', { name: 'Generar nuevo enlace' }).closest('form')!;
		expect(form).toHaveAttribute('action', '?/subscribe');
		expect(Object.fromEntries(new FormData(form))).toEqual({ payer_email: 'pagador@example.test', nuevo: '1' });
	});

	it('copia el enlace, y si el navegador no deja, lo muestra para copiarlo a mano', async () => {
		vi.stubGlobal('fetch', vi.fn(async () => answer('pending')));
		const writeText = vi.fn(async () => {});
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
		renderPanel();

		await fireEvent.click(screen.getByRole('button', { name: 'Copiar enlace' }));
		expect(writeText).toHaveBeenCalledWith(LINK);
		expect(await screen.findByText('Enlace copiado.')).toBeInTheDocument();

		writeText.mockRejectedValueOnce(new Error('sin permiso'));
		await fireEvent.click(screen.getByRole('button', { name: 'Copiar enlace' }));
		expect(await screen.findByText('No pudimos copiarlo: copiá el enlace de abajo.')).toBeInTheDocument();
		expect(screen.getByLabelText('Enlace de pago')).toHaveValue(LINK);
	});

	it('se entera sola de que se pagó desde el celular y sigue a la confirmación', async () => {
		vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
		const fetchMock = vi.fn().mockResolvedValueOnce(answer('pending')).mockResolvedValueOnce(answer('authorized'));
		vi.stubGlobal('fetch', fetchMock);
		renderPanel();

		await vi.advanceTimersByTimeAsync(8000);
		expect(fetchMock).toHaveBeenCalledTimes(1);
		expect(String(fetchMock.mock.calls[0][0])).toBe('/odonto/configuracion/suscripcion/estado?preapproval_id=pre-panel');
		expect(navigation.goto).not.toHaveBeenCalled();

		await vi.advanceTimersByTimeAsync(8000);
		expect(navigation.goto).toHaveBeenCalledWith('/odonto/pago/procesando?mp=retorno');

		// Ya resuelto, no vuelve a preguntar.
		await vi.advanceTimersByTimeAsync(24000);
		expect(fetchMock).toHaveBeenCalledTimes(2);
	});

	it('si la solicitud dejó de estar pendiente por otro motivo, vuelve a leer la página', async () => {
		vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
		vi.stubGlobal('fetch', vi.fn(async () => answer('cancelled')));
		renderPanel();

		await vi.advanceTimersByTimeAsync(8000);
		expect(navigation.invalidateAll).toHaveBeenCalledTimes(1);
		expect(navigation.goto).not.toHaveBeenCalled();
	});

	it('sin sesión deja de preguntar y pide tocar «Ya pagué»', async () => {
		vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
		const fetchMock = vi.fn(async () => new Response('{}', { status: 401 }));
		vi.stubGlobal('fetch', fetchMock);
		renderPanel();

		await vi.advanceTimersByTimeAsync(8000);
		await vi.advanceTimersByTimeAsync(16000);
		expect(fetchMock).toHaveBeenCalledTimes(1);
		expect(screen.getByText('Cuando termines de pagar, tocá «Ya pagué».')).toBeInTheDocument();
	});

	it('pasada media hora deja de preguntar', async () => {
		vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
		const fetchMock = vi.fn(async () => answer('pending'));
		vi.stubGlobal('fetch', fetchMock);
		renderPanel();

		await vi.advanceTimersByTimeAsync(31 * 60 * 1000);
		const calls = fetchMock.mock.calls.length;
		expect(calls).toBeGreaterThan(200);
		await vi.advanceTimersByTimeAsync(5 * 60 * 1000);
		expect(fetchMock.mock.calls.length).toBe(calls);
		expect(screen.getByText('Cuando termines de pagar, tocá «Ya pagué».')).toBeInTheDocument();
	});

	it('una solicitud pendiente sin panel, por ejemplo de otro precio, sigue con el formulario', () => {
		render(Page, { params: {}, form: null, data: data({ mpSubscription: pending, mpCheckout: null }, restricted) });

		expect(screen.queryByRole('heading', { name: 'Pagá con Mercado Pago' })).not.toBeInTheDocument();
		expect(screen.getByText(/para «pagador@example.test»/)).toBeInTheDocument();
		expect(screen.getByRole('button', { name: BUTTON })).toBeInTheDocument();
	});
});
