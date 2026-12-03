import type { DeviceClass, NotificationBrowserId } from '$lib/device';

export type CalendarOptionId =
	| 'google_direct'
	| 'google_managed'
	| 'outlook'
	| 'ics_phone'
	| 'ics_download';

export type CalendarSurface =
	| 'desktop'
	| 'android_chrome'
	| 'android_other'
	| 'ios'
	| 'embedded_mobile'
	| 'embedded_desktop';

// Único lugar donde se define el orden de opciones de calendario por aparato y navegador (UX-033).
// Decisión autónoma (3 de diciembre de 2026) revisable por Juan: en computadora va primero el enlace
// directo de Google Calendar (2 clics, sin permisos ni casilla desmarcada); para cambiar a conexión
// gestionada como principal alcanza con invertir los dos primeros elementos de `desktop`.
export const CALENDAR_OPTION_ORDER: Record<CalendarSurface, readonly CalendarOptionId[]> = {
	desktop: ['google_direct', 'google_managed', 'outlook', 'ics_download'],
	android_chrome: ['google_managed', 'ics_phone'],
	android_other: ['ics_phone', 'google_managed'],
	ios: ['ics_phone', 'google_managed'],
	embedded_mobile: ['ics_phone'],
	embedded_desktop: ['google_direct', 'outlook', 'ics_download']
};

export const GOOGLE_CALENDAR_OPTION_LABEL = 'Guardar en Google Calendar';

export const EMBEDDED_BROWSER_GOOGLE_CALENDAR_MESSAGE =
	'Para guardar en Google Calendar, abrí este turno en Chrome.';

export const resolveCalendarSurface = (
	device: DeviceClass,
	browserId: NotificationBrowserId
): CalendarSurface => {
	if (browserId === 'embedded') {
		return device === 'android' || device === 'ios' ? 'embedded_mobile' : 'embedded_desktop';
	}
	if (device === 'ios') return 'ios';
	if (device === 'android') {
		return browserId === 'chrome' ? 'android_chrome' : 'android_other';
	}
	return 'desktop';
};

export const resolveCalendarOptionOrder = (input: {
	device: DeviceClass;
	browserId: NotificationBrowserId;
	managedGoogleAvailable: boolean;
	needsGoogleReconnect?: boolean;
}): CalendarOptionId[] => {
	const surface = resolveCalendarSurface(input.device, input.browserId);
	const canUseManaged = input.managedGoogleAvailable && input.browserId !== 'embedded';
	const order = CALENDAR_OPTION_ORDER[surface].filter(
		(option) => option !== 'google_managed' || canUseManaged
	);
	if (input.needsGoogleReconnect && canUseManaged && order.includes('google_managed')) {
		return ['google_managed', ...order.filter((option) => option !== 'google_managed')];
	}
	return order;
};
