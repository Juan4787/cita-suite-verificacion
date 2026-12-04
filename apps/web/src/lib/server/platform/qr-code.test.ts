import { describe, expect, it } from 'vitest';
import { encode } from 'uqr';
import { QR_QUIET_ZONE_MODULES, qrCodeSvg } from './qr-code';

// Un enlace de pago como los que devuelve Mercado Pago para una suscripción.
const CHECKOUT_URL = 'https://www.mercadopago.com.ar/subscriptions/checkout?preapproval_id=2c938084936d7a4f01937e0c5b5a0d2e';

// Vuelve a pintar el trazado en una grilla: cada rectángulo «M x y h n v1 h-n z» marca n módulos de una fila.
const paint = (path: string, size: number) => {
	const grid = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
	const rest = path.replace(/M(\d+) (\d+)h(\d+)v1h-(\d+)z/g, (_match, x, y, run, back) => {
		expect(back).toBe(run);
		for (let offset = 0; offset < Number(run); offset += 1) {
			expect(grid[Number(y)][Number(x) + offset]).toBe(false);
			grid[Number(y)][Number(x) + offset] = true;
		}
		return '';
	});
	// Nada fuera de los rectángulos: el trazado no esconde otros comandos.
	expect(rest).toBe('');
	return grid;
};

describe('qrCodeSvg', () => {
	it('dibuja exactamente los módulos del código, rodeados por la zona de silencio', () => {
		const expected = encode(CHECKOUT_URL, { ecc: 'M', border: 0 });
		const { size, path } = qrCodeSvg(CHECKOUT_URL);

		expect(size).toBe(expected.size + 2 * QR_QUIET_ZONE_MODULES);
		const grid = paint(path, size);
		for (let y = 0; y < size; y += 1) {
			for (let x = 0; x < size; x += 1) {
				const inside =
					x >= QR_QUIET_ZONE_MODULES &&
					y >= QR_QUIET_ZONE_MODULES &&
					x < size - QR_QUIET_ZONE_MODULES &&
					y < size - QR_QUIET_ZONE_MODULES;
				const want = inside ? expected.data[y - QR_QUIET_ZONE_MODULES][x - QR_QUIET_ZONE_MODULES] : false;
				expect(grid[y][x], `módulo ${x},${y}`).toBe(want);
			}
		}
	});

	it('une los módulos contiguos de una fila en un solo rectángulo', () => {
		const { path } = qrCodeSvg(CHECKOUT_URL);
		// El patrón de posición de arriba a la izquierda empieza con una fila de siete módulos oscuros.
		expect(path.startsWith(`M${QR_QUIET_ZONE_MODULES} ${QR_QUIET_ZONE_MODULES}h7v1h-7z`)).toBe(true);
	});

	it('usa corrección de errores media, que un enlace de pago entra en un código de tamaño cómodo', () => {
		const { size } = qrCodeSvg(CHECKOUT_URL);
		// Versión 5 o 6 para esta longitud: entre 37 y 41 módulos más la zona de silencio.
		expect(size).toBeGreaterThanOrEqual(37 + 2 * QR_QUIET_ZONE_MODULES);
		expect(size).toBeLessThanOrEqual(41 + 2 * QR_QUIET_ZONE_MODULES);
	});
});
