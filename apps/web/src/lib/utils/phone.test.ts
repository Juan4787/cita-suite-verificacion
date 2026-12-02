import { describe, expect, it } from 'vitest';
import {
	formatPhoneForDisplay,
	isLikelyPhoneE164,
	normalizeArgentineWhatsAppPhone,
	normalizePhoneE164
} from '$lib/utils/phone';

describe('normalizePhoneE164', () => {
	it('normaliza variantes argentinas del mismo móvil', () => {
		expect(normalizePhoneE164('3511234567')).toBe('+5493511234567');
		expect(normalizePhoneE164('+543511234567')).toBe('+5493511234567');
		expect(normalizePhoneE164('+5493511234567')).toBe('+5493511234567');
	});

	it('devuelve null para entradas vacías', () => {
		expect(normalizePhoneE164('')).toBeNull();
		expect(normalizePhoneE164(null)).toBeNull();
	});
});

describe('isLikelyPhoneE164', () => {
	it('acepta teléfonos normalizados con longitud internacional razonable', () => {
		expect(isLikelyPhoneE164('+5493511234567')).toBe(true);
		expect(isLikelyPhoneE164('3511234567')).toBe(true);
	});

	it('rechaza valores demasiado cortos o vacíos', () => {
		expect(isLikelyPhoneE164('123')).toBe(false);
		expect(isLikelyPhoneE164('')).toBe(false);
		expect(isLikelyPhoneE164(null)).toBe(false);
	});
});

describe('normalizeArgentineWhatsAppPhone', () => {
	it('conserva el formato internacional móvil argentino', () => {
		expect(normalizeArgentineWhatsAppPhone('+54 9 351 123-4567')).toBe('+5493511234567');
		expect(normalizeArgentineWhatsAppPhone('5493511234567')).toBe('+5493511234567');
		expect(normalizeArgentineWhatsAppPhone('0054 9 351 1234567')).toBe('+5493511234567');
	});

	it('agrega 9 a números argentinos de diez dígitos o guardados como +54', () => {
		expect(normalizeArgentineWhatsAppPhone('3511234567')).toBe('+5493511234567');
		expect(normalizeArgentineWhatsAppPhone('0351 1234567')).toBe('+5493511234567');
		expect(normalizeArgentineWhatsAppPhone('+54 351 1234567')).toBe('+5493511234567');
	});

	it('elimina el 15 local con códigos de área de dos, tres o cuatro dígitos', () => {
		expect(normalizeArgentineWhatsAppPhone('011 15 1234-5678')).toBe('+5491112345678');
		expect(normalizeArgentineWhatsAppPhone('0351 15 123-4567')).toBe('+5493511234567');
		expect(normalizeArgentineWhatsAppPhone('03489 15 123456')).toBe('+5493489123456');
	});

	it('recupera formatos locales que el normalizador legado guardó con un + inválido', () => {
		expect(normalizeArgentineWhatsAppPhone('+0351151234567')).toBe('+5493511234567');
		expect(normalizeArgentineWhatsAppPhone('+351151234567')).toBe('+5493511234567');
	});

	it('rechaza números incompletos, extranjeros o estructuralmente ambiguos', () => {
		expect(normalizeArgentineWhatsAppPhone('15 1234567')).toBeNull();
		expect(normalizeArgentineWhatsAppPhone('+598 99 123 456')).toBeNull();
		expect(normalizeArgentineWhatsAppPhone('123')).toBeNull();
		expect(normalizeArgentineWhatsAppPhone('')).toBeNull();
		expect(normalizeArgentineWhatsAppPhone(null)).toBeNull();
	});
});

// UX-016 (decisión de Juan del 1 de diciembre de 2026): el paciente lee el teléfono del
// consultorio con su formato, no «+5493425048209».
describe('formatPhoneForDisplay', () => {
	it('separa país, móvil, característica y número', () => {
		expect(formatPhoneForDisplay('+5493425048209')).toBe('+54 9 342 504-8209');
		expect(formatPhoneForDisplay('+5491123456789')).toBe('+54 9 11 2345-6789');
		expect(formatPhoneForDisplay('+5493492456789')).toBe('+54 9 3492 45-6789');
	});

	it('formatea los fijos sin el 9 y acepta espacios o guiones de entrada', () => {
		expect(formatPhoneForDisplay('+54 342 456-7890')).toBe('+54 342 456-7890');
		expect(formatPhoneForDisplay('54 351 123 4567')).toBe('+54 351 123-4567');
	});

	it('formatea un número nacional de 10 dígitos sin inventar el país', () => {
		expect(formatPhoneForDisplay('3425048209')).toBe('342 504-8209');
	});

	it('deja igual lo que no reconoce, sin perder dígitos', () => {
		expect(formatPhoneForDisplay('+59899123456')).toBe('+59899123456');
		expect(formatPhoneForDisplay('interno 23')).toBe('interno 23');
		expect(formatPhoneForDisplay('  +54934250  ')).toBe('+54934250');
		expect(formatPhoneForDisplay(null)).toBe('');
	});
});
