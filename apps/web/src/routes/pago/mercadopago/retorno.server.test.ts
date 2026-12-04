import { describe, expect, it } from 'vitest';
import { load } from './+page.server';

// Adonde vuelve Mercado Pago al terminar de pagar (3-dic-2026).
describe('/pago/mercadopago', () => {
	it('con la sesión de Cita Suite abierta sigue a la confirmación de siempre', () => {
		expect(() => load({ locals: { auth: { access_token: 't', refresh_token: 'r', module: 'odonto' } } } as never)).toThrow(
			expect.objectContaining({ status: 303, location: '/odonto/pago/procesando?mp=retorno' })
		);
	});

	it('sin sesión, el celular de quien pagó muestra la página propia en lugar del ingreso', () => {
		expect(load({ locals: { auth: null } } as never)).toEqual({});
	});
});
