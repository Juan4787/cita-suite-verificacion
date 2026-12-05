/** @vitest-environment jsdom */

import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';

const navigation = vi.hoisted(() => ({
	invalidateAll: vi.fn(async () => {})
}));
vi.mock('$app/navigation', () => navigation);

import Page from './+page.svelte';

const baseData = (overrides: Record<string, unknown> = {}) =>
	({
		context: {
			business: { id: 'business-1', name: 'Consultorio Test', timezone: 'America/Argentina/Buenos_Aires' },
			role: 'owner',
			access: { canUseBusiness: false }
		},
		mpAmount: 15,
		mpReturn: null,
		mpReturnFailed: false,
		mpReturnRequested: false,
		activated: false,
		provisionalUntil: null,
		provisionalUnknown: false,
		manualBlock: false,
		...overrides
	}) as never;

afterEach(() => {
	cleanup();
	vi.clearAllMocks();
});

describe('/odonto/pago/procesando (UI)', () => {
	it('cuando vuelve con acceso vigente pero pago pendiente responde directo, sin jerga inglesa, y comprueba en vivo', async () => {
		let resolveRefresh!: () => void;
		navigation.invalidateAll.mockImplementationOnce(
			() =>
				new Promise<void>((resolve) => {
					resolveRefresh = resolve;
				})
		);

		render(Page, {
			params: {},
			form: null,
			data: baseData({
				activated: true,
				mpReturnRequested: true,
				mpReturn: { subscriptionStatus: 'pending', creditedNow: false, accessBlocked: false, provisionalUntil: null }
			})
		});

		expect(screen.getByRole('heading', { name: 'El pago todavía no se confirmó' })).toBeInTheDocument();
		expect(screen.getByText(/Tu acceso sigue vigente/)).toBeInTheDocument();
		expect(screen.queryByText(/pending/i)).not.toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Ir a mi suscripción' })).toHaveClass('ux-btn-primary');

		const refresh = screen.getByRole('link', { name: 'Comprobar de nuevo' });
		expect(refresh).toHaveAttribute('href', '/odonto/pago/procesando?mp=retorno');
		await fireEvent.click(refresh);

		expect(navigation.invalidateAll).toHaveBeenCalledTimes(1);
		expect(screen.getByRole('link', { name: 'Comprobando…' })).toHaveAttribute('aria-disabled', 'true');

		resolveRefresh();
		expect(await screen.findByRole('link', { name: 'Comprobar de nuevo' })).toBeInTheDocument();
	});

	it('cuando vuelve con solicitud cancelada lo explica en español claro sin códigos crudos', () => {
		render(Page, {
			params: {},
			form: null,
			data: baseData({
				activated: true,
				mpReturnRequested: true,
				mpReturn: { subscriptionStatus: 'cancelled', creditedNow: false, accessBlocked: false, provisionalUntil: null }
			})
		});

		expect(screen.getByRole('heading', { name: 'El pago no se completó' })).toBeInTheDocument();
		expect(screen.queryByText(/cancelled/i)).not.toBeInTheDocument();
	});

	it('con acceso provisorio muestra confirmación clara con enlace a la agenda y suscripción', () => {
		render(Page, {
			params: {},
			form: null,
			data: baseData({
				activated: true,
				mpReturnRequested: true,
				provisionalUntil: '2026-12-06T15:00:00.000Z',
				mpReturn: { subscriptionStatus: 'authorized', creditedNow: false, accessBlocked: false, provisionalUntil: '2026-12-06T15:00:00.000Z' }
			})
		});

		expect(screen.getByRole('heading', { name: 'Suscripción autorizada' })).toBeInTheDocument();
		expect(screen.getByText(/acceso provisorio hasta el/i)).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Ir a mi agenda' })).toHaveAttribute('href', '/odonto/agenda');
		expect(screen.getByRole('link', { name: 'Ver mi suscripción' })).toHaveAttribute('href', '/odonto/configuracion/suscripcion');
	});

	it('con pago acreditado anuncia suscripción activada', () => {
		render(Page, {
			params: {},
			form: null,
			data: baseData({
				activated: true,
				mpReturnRequested: true,
				mpReturn: { subscriptionStatus: 'authorized', creditedNow: true, accessBlocked: false, provisionalUntil: null }
			})
		});

		expect(screen.getByRole('heading', { name: 'Suscripción activada' })).toBeInTheDocument();
		expect(screen.getByText(/Confirmamos tu pago con Mercado Pago/)).toBeInTheDocument();
	});

	it('con bloqueo manual informa que requiere soporte', () => {
		render(Page, {
			params: {},
			form: null,
			data: baseData({ manualBlock: true })
		});

		expect(screen.getByRole('heading', { name: 'Tu cuenta requiere soporte' })).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Ver mi suscripción' })).toHaveAttribute('href', '/odonto/configuracion/suscripcion');
	});

	it('sin acceso y esperando confirmación prioriza comprobar de nuevo sin mencionar webhook ni inglés', () => {
		render(Page, {
			params: {},
			form: null,
			data: baseData({
				activated: false,
				mpReturnRequested: true,
				mpReturnFailed: true
			})
		});

		expect(screen.getByRole('heading', { name: 'Confirmando tu pago' })).toBeInTheDocument();
		expect(screen.queryByText(/webhook/i)).not.toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Comprobar de nuevo' })).toHaveClass('ux-btn-primary');
	});

	it('sin acceso y con solicitud cancelada prioriza volver a pagar sin exponer cancelled', () => {
		render(Page, {
			params: {},
			form: null,
			data: baseData({
				activated: false,
				mpReturnRequested: true,
				mpReturn: { subscriptionStatus: 'cancelled', creditedNow: false, accessBlocked: false, provisionalUntil: null }
			})
		});

		expect(screen.getByRole('heading', { name: 'El pago no se completó' })).toBeInTheDocument();
		expect(screen.queryByText(/cancelled/i)).not.toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Volver a pagar' })).toHaveClass('ux-btn-primary');
	});
});
