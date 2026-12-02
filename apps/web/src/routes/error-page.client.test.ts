/** @vitest-environment jsdom */

import { cleanup, render, screen } from '@testing-library/svelte';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { writable } from 'svelte/store';

// UX-024 (decisión de Juan del 1 de diciembre de 2026): el paciente no sabe qué es Cita Suite; un
// enlace roto no lo manda al ingreso del personal ni le pide «contactá a soporte».
const state = vi.hoisted(() => ({
	page: null as unknown as import('svelte/store').Writable<{
		status: number;
		error: App.Error | null;
		url: URL;
		data: Record<string, unknown>;
	}>
}));
vi.mock('$app/stores', async () => {
	const { writable: create } = await import('svelte/store');
	state.page = create({ status: 404, error: { message: 'Not Found' }, url: new URL('https://app.test/turno/x'), data: {} });
	return { page: state.page };
});

import ErrorPage from './+error.svelte';

const show = (path: string, status: number, error: App.Error | null) => {
	state.page.set({ status, error, url: new URL(`https://app.test${path}`), data: {} });
	return render(ErrorPage);
};

afterEach(() => cleanup());

describe('página de error del paciente', () => {
	it('un enlace de turno roto dice qué hacer, sin logo de Cita Suite ni ir al ingreso del personal', () => {
		show('/turno/abc', 404, { message: 'No encontramos ese turno. Revisá el enlace que recibiste.' });
		expect(screen.getByRole('heading', { level: 1, name: 'No encontramos este turno' })).toBeInTheDocument();
		expect(
			screen.getByText('Puede que el enlace esté incompleto: abrilo de nuevo desde el último correo o mensaje del consultorio.')
		).toBeInTheDocument();
		expect(screen.queryByRole('img', { name: 'Cita Suite' })).toBeNull();
		expect(screen.queryByRole('link', { name: 'Ir al inicio' })).toBeNull();
		expect(document.querySelector('a[href="/"]')).toBeNull();
		expect(screen.queryByText(/soporte/i)).toBeNull();
		expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { level: 1 }));
	});

	it.each(['/gestion/abc', '/confirmar/abc', '/cancelar/abc', '/reprogramar/abc', '/embed/v1/0123456789abcdef0123456789abcdef/turno/abc'])(
		'vale igual para %s',
		(path) => {
			show(path, 404, { message: 'Not Found' });
			expect(screen.getByRole('heading', { level: 1, name: 'No encontramos este turno' })).toBeInTheDocument();
			expect(document.querySelector('a[href="/"]')).toBeNull();
		}
	);

	it('una dirección de reservas que no existe pide revisar el enlace con el consultorio', () => {
		show('/reservar/no-existe', 404, { message: 'Not Found' });
		expect(screen.getByRole('heading', { level: 1, name: 'No encontramos esta página de reservas' })).toBeInTheDocument();
		expect(screen.getByText('Revisá el enlace que te pasaron o pedíselo de nuevo al consultorio.')).toBeInTheDocument();
		expect(document.querySelector('a[href="/"]')).toBeNull();
	});

	it('si falla el servidor ofrece volver a intentar y escribirle al consultorio, nunca a soporte', () => {
		show('/turno/abc', 503, { message: 'Internal Error' });
		expect(screen.getByRole('heading', { level: 1, name: 'No se pudo cargar la página' })).toBeInTheDocument();
		expect(screen.getByText('Volvé a intentar en unos segundos. Si sigue pasando, escribile al consultorio.')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Volver a intentar' })).toBeInTheDocument();
		expect(screen.queryByText(/soporte/i)).toBeNull();
		expect(document.querySelector('a[href="/"]')).toBeNull();
	});

	it('si se sabe de qué consultorio es, lo nombra y ofrece reservar y escribirle', () => {
		show('/embed/v1/0123456789abcdef0123456789abcdef/turno/abc', 404, {
			message: 'No encontramos ese turno. Revisá el enlace que recibiste.',
			practice: {
				name: 'Dra. Natalia Frutos',
				bookingUrl: '/embed/v1/0123456789abcdef0123456789abcdef',
				whatsappUrl: 'https://wa.me/5493421234567'
			}
		});
		expect(screen.getByText('Dra. Natalia Frutos')).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Reservar un turno' })).toHaveAttribute('href', '/embed/v1/0123456789abcdef0123456789abcdef');
		expect(screen.getByRole('link', { name: 'Escribir al consultorio por WhatsApp' })).toHaveAttribute('href', 'https://wa.me/5493421234567');
	});

	it('en las pantallas del personal conserva la marca y el regreso al inicio', () => {
		show('/odonto/no-existe', 404, { message: 'Not Found' });
		expect(screen.getByRole('heading', { level: 1, name: 'Página no encontrada' })).toBeInTheDocument();
		expect(screen.getByRole('img', { name: 'Cita Suite' })).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Ir al inicio' })).toHaveAttribute('href', '/');
	});
});

void writable;
