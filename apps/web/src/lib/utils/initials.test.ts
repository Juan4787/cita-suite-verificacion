import { describe, expect, it } from 'vitest';
import { initialsFor } from '$lib/utils/initials';

// UX-016 (decisión de Juan del 1 de diciembre de 2026): las iniciales salen del nombre,
// no del título («Dra. Natalia Frutos» es «NF», nunca «DR»).
describe('initialsFor', () => {
	it('saltea los títulos profesionales', () => {
		expect(initialsFor('Dra. Natalia Frutos')).toBe('NF');
		expect(initialsFor('Dr Jorge Tamara')).toBe('JT');
		expect(initialsFor('Lic. Ana Paz')).toBe('AP');
		expect(initialsFor('Od. Laura Díaz')).toBe('LD');
	});

	it('ignora signos y aclaraciones y conserva las tildes', () => {
		expect(initialsFor('Dra. Natalia Frutos — PRUEBA')).toBe('NF');
		expect(initialsFor('Dra. Natalia Frutos (Prueba)')).toBe('NF');
		expect(initialsFor('Ángel Ñandú')).toBe('ÁÑ');
	});

	it('usa la única palabra que haya y no queda vacío', () => {
		expect(initialsFor('Consultorio X')).toBe('CX');
		expect(initialsFor('Sonrisas')).toBe('S');
		expect(initialsFor('Dra.')).toBe('D');
		expect(initialsFor('   ')).toBe('');
		expect(initialsFor(null)).toBe('');
	});
});
