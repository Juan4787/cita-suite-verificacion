import { calendarDaysUntil, DEFAULT_CALENDAR_TIME_ZONE } from './calendar-days';

// Sin timeZone, Intl usa la zona del runtime: en SSR eso puede ser UTC y diferir
// del navegador del paciente. Toda superficie pública debe pasar la timezone del negocio.
const dateFormatters = new Map<string, Intl.DateTimeFormat>();
const dateTimeFormatters = new Map<string, Intl.DateTimeFormat>();
const dayFormatters = new Map<string, Intl.DateTimeFormat>();
const timeFormatters = new Map<string, Intl.DateTimeFormat>();

const formatterFor = (
	cache: Map<string, Intl.DateTimeFormat>,
	options: Intl.DateTimeFormatOptions,
	timeZone?: string
) => {
	const key = timeZone ?? '';
	let formatter = cache.get(key);
	if (!formatter) {
		formatter = new Intl.DateTimeFormat('es-AR', timeZone ? { ...options, timeZone } : options);
		cache.set(key, formatter);
	}
	return formatter;
};

export const formatDate = (value?: string | null, timeZone?: string) => {
	if (!value) return '';
	// A date-only value represents a calendar day, not an instant. Parsing
	// `YYYY-MM-DD` with the browser's local zone can move it to the previous day
	// in Argentina (for example, 2004-02-03 becomes February 2 at 21:00).
	// Format those values in UTC so the stored calendar day is preserved.
	const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
	return formatterFor(
		dateFormatters,
		{ day: 'numeric', month: 'long', year: 'numeric' },
		dateOnly ? 'UTC' : timeZone
	).format(new Date(dateOnly ? `${value}T00:00:00.000Z` : value));
};

export const formatDateTime = (value?: string | null, timeZone?: string) => {
	if (!value) return '';
	return formatterFor(
		dateTimeFormatters,
		{
			day: 'numeric',
			month: 'long',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
			hourCycle: 'h23'
		},
		timeZone
	).format(new Date(value));
};

export type ZonedDateTimeLabels = {
	dateLabel: string;
	timeLabel: string;
	full: string;
};

const zonedDayParts = (date: Date, timeZone: string) => {
	const parts = formatterFor(
		dayFormatters,
		{ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
		timeZone
	).formatToParts(date);
	const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? '';
	return { weekday: part('weekday'), day: part('day'), month: part('month'), year: part('year') };
};

/**
 * La única forma de fecha y hora que ve el paciente (app, correos, PDF, calendario, avisos y
 * mensajes): «jueves 3 de diciembre a las 14:00», sin cero inicial ni coma, con el año sólo si
 * no es el actual en la zona del consultorio (decisión de Juan del 1 de diciembre de 2026,
 * `UX-013` y `UX-014`). Se arma por partes para no depender de la puntuación de cada versión
 * de ICU. `now` existe para las pruebas; en uso real es el momento de formatear.
 */
export const formatInTimeZone = (
	value: string | Date,
	timeZone: string,
	now: Date = new Date()
): ZonedDateTimeLabels => {
	const date = typeof value === 'string' ? new Date(value) : value;
	const day = zonedDayParts(date, timeZone);
	const currentYear = zonedDayParts(now, timeZone).year;
	const dateLabel = `${day.weekday} ${day.day} de ${day.month}${day.year === currentYear ? '' : ` de ${day.year}`}`;
	const timeLabel = formatterFor(
		timeFormatters,
		// h23 representa medianoche como 00:00. `hour12: false` elige h24 en
		// es-AR dentro de Node y producía el ambiguo “24:00”.
		{ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' },
		timeZone
	).format(date);
	return { dateLabel, timeLabel, full: `${dateLabel} a las ${timeLabel}` };
};

const MINUTE_MS = 60 * 1000;
const HOUR_MINUTES = 60;
const DAY_MINUTES = 24 * HOUR_MINUTES;

/**
 * Human-readable remaining commercial access time.
 *
 * Short grants deliberately stay in minutes/hours. In particular, a one-hour
 * grant must never be rounded up to "1 día" just because the legacy status
 * model also exposes daysUntilExpiration.
 */
export const formatAccessRemaining = (
	value?: string | null,
	now: Date = new Date(),
	timeZone: string = DEFAULT_CALENDAR_TIME_ZONE
): string | null => {
	if (!value) return null;
	const expiresAtMs = Date.parse(value);
	if (!Number.isFinite(expiresAtMs)) return null;

	const diffMs = expiresAtMs - now.getTime();
	if (diffMs <= 0) return 'Vencido';

	const minutes = Math.max(1, Math.ceil(diffMs / MINUTE_MS));
	if (minutes < HOUR_MINUTES) {
		return `${minutes} min ${minutes === 1 ? 'restante' : 'restantes'}`;
	}
	if (minutes === HOUR_MINUTES) return '1 hora restante';
	if (minutes < DAY_MINUTES) {
		const hours = Math.ceil(minutes / HOUR_MINUTES);
		return `${hours} horas restantes`;
	}

	const calendarDays = calendarDaysUntil(value, now, timeZone);
	const days = calendarDays !== null && calendarDays >= 1 ? calendarDays : Math.ceil(minutes / DAY_MINUTES);
	return `${days} ${days === 1 ? 'día restante' : 'días restantes'}`;
};

/** Service duration. The non-breaking space keeps the number on the same line as its unit. */
export const formatDuration = (minutes: number) =>
	`${minutes}\u00a0${minutes === 1 ? 'minuto' : 'minutos'}`;

/** Wizard progress such as "Paso 3 de 5". Non-breaking spaces keep the counter on one line. */
export const formatStepCounter = (step: number, total: number) => `Paso\u00a0${step}\u00a0de\u00a0${total}`;

export const normalizePhone = (phone: string) => phone.replace(/\D/g, '');
