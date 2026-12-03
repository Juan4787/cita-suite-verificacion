import { describe, expect, it } from 'vitest';
import {
	CALENDAR_OPTION_ORDER,
	GOOGLE_CALENDAR_OPTION_LABEL,
	resolveCalendarOptionOrder,
	resolveCalendarSurface
} from './calendar-options';

describe('calendar-options (UX-033)', () => {
	it('mantiene el texto unificado para Google Calendar', () => {
		expect(GOOGLE_CALENDAR_OPTION_LABEL).toBe('Guardar en Google Calendar');
	});

	it('en computadora prioriza el enlace directo y deja la conexión gestionada a un clic', () => {
		expect(CALENDAR_OPTION_ORDER.desktop).toEqual([
			'google_direct',
			'google_managed',
			'outlook',
			'ics_download'
		]);
		expect(
			resolveCalendarOptionOrder({
				device: 'desktop',
				browserId: 'chrome',
				managedGoogleAvailable: true
			})
		).toEqual(['google_direct', 'google_managed', 'outlook', 'ics_download']);
	});

	it('en Android Chrome prioriza Google Calendar gestionado y deja el archivo como respaldo', () => {
		expect(
			resolveCalendarOptionOrder({
				device: 'android',
				browserId: 'chrome',
				managedGoogleAvailable: true
			})
		).toEqual(['google_managed', 'ics_phone']);
	});

	it('en Android Chrome sin Google gestionado cae al archivo sin romper la tarjeta', () => {
		expect(
			resolveCalendarOptionOrder({
				device: 'android',
				browserId: 'chrome',
				managedGoogleAvailable: false
			})
		).toEqual(['ics_phone']);
	});

	it('en Samsung Browser y en iOS mantiene el archivo primero y Google gestionado segundo', () => {
		expect(
			resolveCalendarOptionOrder({
				device: 'android',
				browserId: 'samsung_browser',
				managedGoogleAvailable: true
			})
		).toEqual(['ics_phone', 'google_managed']);
		expect(
			resolveCalendarOptionOrder({
				device: 'ios',
				browserId: 'unknown',
				managedGoogleAvailable: true
			})
		).toEqual(['ics_phone', 'google_managed']);
	});

	it('nunca ofrece Google gestionado dentro de un navegador embebido', () => {
		expect(resolveCalendarSurface('android', 'embedded')).toBe('embedded_mobile');
		expect(resolveCalendarSurface('desktop', 'embedded')).toBe('embedded_desktop');
		expect(
			resolveCalendarOptionOrder({
				device: 'android',
				browserId: 'embedded',
				managedGoogleAvailable: true,
				needsGoogleReconnect: true
			})
		).toEqual(['ics_phone']);
		expect(
			resolveCalendarOptionOrder({
				device: 'desktop',
				browserId: 'embedded',
				managedGoogleAvailable: true
			})
		).toEqual(['google_direct', 'outlook', 'ics_download']);
	});

	it('promueve Google gestionado al frente cuando el turno necesita reconexión explícita', () => {
		expect(
			resolveCalendarOptionOrder({
				device: 'desktop',
				browserId: 'chrome',
				managedGoogleAvailable: true,
				needsGoogleReconnect: true
			})
		).toEqual(['google_managed', 'google_direct', 'outlook', 'ics_download']);
	});
});
