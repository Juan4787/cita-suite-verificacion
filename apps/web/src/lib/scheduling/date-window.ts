import {
	AVAILABILITY_WINDOW_DAYS,
	isAvailabilityDate,
	MAX_BOOKING_DAYS_AHEAD,
	shiftAvailabilityDate
} from '$lib/availability/windows';
import { zonedDate } from '$lib/availability/calculate';
import type { BookingDateWindow } from '$lib/scheduling/booking-view';

export type BusinessBookingWindowRules = {
	timezone: string;
	allow_same_day_booking?: boolean | null;
	min_booking_notice_minutes?: number | null;
	max_booking_days_ahead?: number | null;
};

export type BusinessHorizonBounds = {
	today: string;
	earliestDate: string;
	maxDate: string;
	horizonDays: number;
	minNoticeMinutes: number;
	allowSameDayBooking: boolean;
};

// Espejo exacto de los límites de SQL (20261129020000_fase0_revision_dinero_sena.sql, líneas 630-632):
// horizonte acotado entre 1 y 365 días, respeto estricto de allow_same_day_booking y anticipación mínima.
export const resolveBusinessHorizonBounds = (
	business: BusinessBookingWindowRules,
	now: Date
): BusinessHorizonBounds => {
	const today = zonedDate(now, business.timezone);
	const allowSameDayBooking = business.allow_same_day_booking !== false;
	const earliestDate = allowSameDayBooking ? today : shiftAvailabilityDate(today, 1);
	const rawHorizon = Number(business.max_booking_days_ahead);
	const horizonDays = Math.min(
		Math.max(Number.isFinite(rawHorizon) ? Math.trunc(rawHorizon) : 1, 1),
		MAX_BOOKING_DAYS_AHEAD
	);
	const maxDate = shiftAvailabilityDate(today, horizonDays);
	const rawNotice = Number(business.min_booking_notice_minutes ?? 0);
	const minNoticeMinutes = Number.isFinite(rawNotice) ? Math.max(0, Math.trunc(rawNotice)) : 0;
	return { today, earliestDate, maxDate, horizonDays, minNoticeMinutes, allowSameDayBooking };
};

export const isSlotAllowedByBusinessRules = (
	startsAtIso: string,
	business: BusinessBookingWindowRules,
	now: Date
): boolean => {
	const startsAtMs = Date.parse(startsAtIso);
	const nowMs = now.getTime();
	if (!Number.isFinite(startsAtMs) || !Number.isFinite(nowMs)) return false;
	const bounds = resolveBusinessHorizonBounds(business, now);
	if (startsAtMs <= nowMs) return false;
	if (startsAtMs < nowMs + bounds.minNoticeMinutes * 60_000) return false;
	const slotDate = zonedDate(new Date(startsAtMs), business.timezone);
	if (!bounds.allowSameDayBooking && slotDate <= bounds.today) return false;
	if (slotDate > bounds.maxDate) return false;
	return true;
};

export type BuiltDateWindowResult =
	| { ok: true; bounds: BusinessHorizonBounds; dateWindow: BookingDateWindow; scanFromDate: string; scanToDate: string }
	| { ok: false; reason: 'invalid_window' | 'out_of_horizon'; bounds: BusinessHorizonBounds };

export const buildPublicDateWindow = (
	business: BusinessBookingWindowRules,
	now: Date,
	input: { selectedDate?: string | null; datesFrom?: string | null } = {}
): BuiltDateWindowResult => {
	const bounds = resolveBusinessHorizonBounds(business, now);
	const selectedDate = String(input.selectedDate ?? '').trim();
	const requestedFrom = String(input.datesFrom ?? '').trim();
	if (
		requestedFrom &&
		(!isAvailabilityDate(requestedFrom) ||
			requestedFrom < bounds.today ||
			requestedFrom > bounds.maxDate)
	) {
		return { ok: false, reason: 'invalid_window', bounds };
	}
	const effectiveRequestedFrom =
		requestedFrom && requestedFrom < bounds.earliestDate ? bounds.earliestDate : requestedFrom;
	const scanFromDate = selectedDate || effectiveRequestedFrom || bounds.earliestDate;
	if (scanFromDate > bounds.maxDate) {
		return { ok: false, reason: 'out_of_horizon', bounds };
	}
	const scanToDate =
		selectedDate ||
		[shiftAvailabilityDate(scanFromDate, AVAILABILITY_WINDOW_DAYS - 1), bounds.maxDate].sort()[0];
	const previousCandidate = shiftAvailabilityDate(scanFromDate, -AVAILABILITY_WINDOW_DAYS);
	const dateWindow: BookingDateWindow = {
		fromDate: scanFromDate,
		toDate: scanToDate,
		horizonEnd: bounds.maxDate,
		previousFromDate:
			scanFromDate > bounds.earliestDate
				? previousCandidate < bounds.earliestDate
					? bounds.earliestDate
					: previousCandidate
				: null,
		nextFromDate:
			scanToDate < bounds.maxDate ? shiftAvailabilityDate(scanToDate, 1) : null
	};
	return { ok: true, bounds, dateWindow, scanFromDate, scanToDate };
};
