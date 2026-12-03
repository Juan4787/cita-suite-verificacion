import { describe, expect, it } from 'vitest';
import {
	buildPublicDateWindow,
	isSlotAllowedByBusinessRules,
	resolveBusinessHorizonBounds
} from './date-window';

const baseBusiness = {
	timezone: 'America/Argentina/Cordoba',
	allow_same_day_booking: true,
	min_booking_notice_minutes: 60,
	max_booking_days_ahead: 30
};

describe('date-window (UX-032)', () => {
	it('acota el horizonte exactamente entre 1 y 365 días igual que SQL', () => {
		const now = new Date('2026-12-03T15:00:00.000Z'); // 12:00 en Córdoba
		expect(resolveBusinessHorizonBounds({ ...baseBusiness, max_booking_days_ahead: 0 }, now)).toMatchObject({
			today: '2026-12-03',
			earliestDate: '2026-12-03',
			horizonDays: 1,
			maxDate: '2026-12-04'
		});
		expect(resolveBusinessHorizonBounds({ ...baseBusiness, max_booking_days_ahead: 999 }, now)).toMatchObject({
			horizonDays: 365,
			maxDate: '2027-12-03'
		});
	});

	it('excluye el día actual cuando allow_same_day_booking es false y arma ventanas de AVAILABILITY_WINDOW_DAYS (15 días)', () => {
		const now = new Date('2026-12-03T15:00:00.000Z');
		const first = buildPublicDateWindow({ ...baseBusiness, allow_same_day_booking: false }, now);
		expect(first.ok).toBe(true);
		if (!first.ok) return;
		expect(first.dateWindow).toEqual({
			fromDate: '2026-12-04',
			toDate: '2026-12-18',
			previousFromDate: null,
			nextFromDate: '2026-12-19',
			horizonEnd: '2027-01-02'
		});

		const second = buildPublicDateWindow({ ...baseBusiness, allow_same_day_booking: false }, now, {
			datesFrom: '2026-12-19'
		});
		expect(second.ok).toBe(true);
		if (!second.ok) return;
		expect(second.dateWindow).toEqual({
			fromDate: '2026-12-19',
			toDate: '2027-01-02',
			previousFromDate: '2026-12-04',
			nextFromDate: null,
			horizonEnd: '2027-01-02'
		});
	});

	it('aplica exactamente anticipación mínima, mismo día y horizonte igual que SQL', () => {
		const now = new Date('2026-12-03T15:00:00.000Z'); // 12:00 Córdoba
		// 60 min notice -> 15:59 rejected, 16:00 allowed
		expect(isSlotAllowedByBusinessRules('2026-12-03T15:59:00.000Z', baseBusiness, now)).toBe(false);
		expect(isSlotAllowedByBusinessRules('2026-12-03T16:00:00.000Z', baseBusiness, now)).toBe(true);
		// 0 min notice -> exact `now` rejected (SQL: p_starts_at <= v_now)
		expect(
			isSlotAllowedByBusinessRules('2026-12-03T15:00:00.000Z', { ...baseBusiness, min_booking_notice_minutes: 0 }, now)
		).toBe(false);
		// allow_same_day_booking = false -> same day rejected even beyond notice
		expect(
			isSlotAllowedByBusinessRules('2026-12-03T20:00:00.000Z', { ...baseBusiness, allow_same_day_booking: false }, now)
		).toBe(false);
		// Beyond max_booking_days_ahead (30 days -> 2027-01-02) -> 2027-01-03 rejected
		expect(isSlotAllowedByBusinessRules('2027-01-03T12:00:00.000Z', baseBusiness, now)).toBe(false);
		expect(isSlotAllowedByBusinessRules('2027-01-02T12:00:00.000Z', baseBusiness, now)).toBe(true);
	});
});
