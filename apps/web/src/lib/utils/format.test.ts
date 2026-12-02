import { describe, expect, it } from 'vitest';
import {
	formatAccessRemaining,
	formatDate,
	formatDateTime,
	formatDuration,
	formatInTimeZone,
	formatStepCounter
} from './format';

// Caso que rompía sin timezone: 21:30 ART = 00:30 UTC del día SIGUIENTE.
// En SSR, cuando el runtime usa UTC, la fecha aparecía corrida un día.
const lateEvening = '2026-06-16T00:30:00.000Z';

describe('formatDateTime con timezone', () => {
	it('muestra la hora local del negocio aunque cruce medianoche UTC', () => {
		const label = formatDateTime(lateEvening, 'America/Argentina/Cordoba');
		expect(label).toContain('15 de junio');
		expect(label).toContain('21:30');
	});

	it('sin timezone mantiene el comportamiento previo (zona del runtime)', () => {
		expect(formatDateTime(lateEvening)).toBeTruthy();
		expect(formatDateTime(null)).toBe('');
	});
});

describe('formatDate con timezone', () => {
	it('respeta la fecha local del negocio', () => {
		expect(formatDate(lateEvening, 'America/Argentina/Cordoba')).toContain('15 de junio');
	});

	it('conserva el día de las fechas sin hora', () => {
		expect(formatDate('2004-02-03')).toContain('3 de febrero');
		expect(formatDate('2004-02-03', 'America/Argentina/Cordoba')).toContain('3 de febrero');
	});
});

describe('formatInTimeZone', () => {
	it('devuelve etiquetas de día y hora en la zona del negocio', () => {
		const labels = formatInTimeZone(lateEvening, 'America/Argentina/Cordoba');
		expect(labels.dateLabel).toContain('15 de junio');
		expect(labels.timeLabel).toBe('21:30');
		expect(labels.full).toBe(`${labels.dateLabel} a las ${labels.timeLabel}`);
	});

	it('representa la medianoche como 00:00 y nunca como 24:00', () => {
		const midnight = '2026-08-15T03:00:00.000Z';
		const labels = formatInTimeZone(midnight, 'America/Argentina/Cordoba');
		expect(labels.timeLabel).toBe('00:00');
		expect(labels.full).not.toContain('24:00');
		expect(formatDateTime(midnight, 'America/Argentina/Cordoba')).toContain('00:00');
	});

	// UX-013 y UX-014 (decisión de Juan del 1 de diciembre de 2026): una sola forma para el
	// paciente, «jueves 3 de diciembre a las 14:00», sin cero inicial ni coma, y el año sólo
	// cuando no es el actual en la zona del consultorio.
	it('escribe el día sin cero inicial ni coma después del día de la semana', () => {
		const labels = formatInTimeZone('2026-12-03T17:00:00.000Z', 'America/Argentina/Cordoba', new Date('2026-12-01T12:00:00.000Z'));
		expect(labels.dateLabel).toBe('jueves 3 de diciembre');
		expect(labels.full).toBe('jueves 3 de diciembre a las 14:00');
	});

	it('agrega el año sólo cuando el turno es de otro año que el actual', () => {
		const now = new Date('2026-12-28T12:00:00.000Z');
		expect(formatInTimeZone('2027-01-07T13:00:00.000Z', 'America/Argentina/Cordoba', now).full).toBe(
			'jueves 7 de enero de 2027 a las 10:00'
		);
		expect(formatInTimeZone('2026-12-31T13:00:00.000Z', 'America/Argentina/Cordoba', now).dateLabel).toBe(
			'jueves 31 de diciembre'
		);
	});

	it('decide el año en la zona del consultorio, no en la del servidor', () => {
		// 31-dic 23:30 en Argentina ya es 1-ene en UTC: sigue siendo el año actual allá.
		const now = new Date('2026-12-30T12:00:00.000Z');
		expect(formatInTimeZone('2027-01-01T02:30:00.000Z', 'America/Argentina/Cordoba', now).full).toBe(
			'jueves 31 de diciembre a las 23:30'
		);
		// El 1-ene a la mañana en Argentina, un turno del 31-dic anterior lleva su año.
		expect(formatInTimeZone('2026-12-31T13:00:00.000Z', 'America/Argentina/Cordoba', new Date('2027-01-01T12:00:00.000Z')).dateLabel).toBe(
			'jueves 31 de diciembre de 2026'
		);
	});
});

describe('formatAccessRemaining', () => {
	const now = new Date('2026-07-10T12:00:00.000Z');

	it('mantiene una habilitación de una hora expresada en horas, no en días', () => {
		expect(formatAccessRemaining('2026-07-10T13:00:00.000Z', now)).toBe('1 hora restante');
		expect(formatAccessRemaining('2026-07-10T12:59:59.000Z', now)).toBe('1 hora restante');
	});

	it('usa minutos para accesos cortos y días recién desde las 24 horas', () => {
		expect(formatAccessRemaining('2026-07-10T12:35:00.000Z', now)).toBe('35 min restantes');
		expect(formatAccessRemaining('2026-07-11T12:00:00.000Z', now)).toBe('1 día restante');
	});

	it('informa vencimiento y tolera valores vacíos o inválidos', () => {
		expect(formatAccessRemaining('2026-07-10T11:59:59.000Z', now)).toBe('Vencido');
		expect(formatAccessRemaining(null, now)).toBeNull();
		expect(formatAccessRemaining('fecha-inválida', now)).toBeNull();
	});
});

describe('etiquetas inseparables', () => {
	it('mantiene cada duración y cada contador de pasos en una sola línea', () => {
		expect(formatDuration(1)).toBe('1\u00a0minuto');
		expect(formatDuration(30)).toBe('30\u00a0minutos');
		expect(formatStepCounter(3, 5)).toBe('Paso\u00a03\u00a0de\u00a05');
		expect(formatStepCounter(3, 5)).not.toMatch(/ /);
	});
});
