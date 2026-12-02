import { describe, expect, it } from 'vitest';
import { practiceForErrorPage } from './practice-error';

// UX-024: si la reserva incrustada se conoce, la página de error del paciente nombra al consultorio y
// ofrece reservar y escribirle; nunca inventa un WhatsApp que el consultorio no habilitó.
describe('practiceForErrorPage', () => {
	it('nombra al consultorio, vuelve a su reserva y abre su WhatsApp habilitado', () => {
		expect(
			practiceForErrorPage({ name: 'Dra. Natalia Frutos', whatsapp_contact_enabled: true, whatsapp_phone: '+5493421234567' }, '0123456789abcdef0123456789abcdef')
		).toEqual({
			name: 'Dra. Natalia Frutos',
			bookingUrl: '/embed/v1/0123456789abcdef0123456789abcdef',
			whatsappUrl: 'https://wa.me/5493421234567'
		});
	});

	it('sin WhatsApp habilitado, o con un número que no se puede abrir, no ofrece WhatsApp', () => {
		expect(practiceForErrorPage({ name: 'X', whatsapp_contact_enabled: false, whatsapp_phone: '+5493421234567' }, 'k'.repeat(32))?.whatsappUrl).toBeNull();
		expect(practiceForErrorPage({ name: 'X', whatsapp_contact_enabled: true, whatsapp_phone: 'no es un número' }, 'k'.repeat(32))?.whatsappUrl).toBeNull();
	});

	it('sin consultorio o sin nombre no devuelve nada', () => {
		expect(practiceForErrorPage(null, 'k'.repeat(32))).toBeUndefined();
		expect(practiceForErrorPage({ name: '  ', whatsapp_contact_enabled: true, whatsapp_phone: null }, 'k'.repeat(32))).toBeUndefined();
	});
});
