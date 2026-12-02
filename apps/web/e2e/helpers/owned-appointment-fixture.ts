import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createFixtureClient } from './fixture-db';

export function ownedAppointmentFixture() {
	const path = process.env.E2E_LOCAL_BOOKING_FIXTURE_PATH;
	const api = process.env.ODONTO_SUPABASE_URL;
	const key = process.env.ODONTO_SUPABASE_SERVICE_ROLE_KEY;
	const businessId = process.env.CITA_SUITE_TEST_BUSINESS_ID;
	const email = process.env.E2E_EMAIL;
	const password = process.env.E2E_PASSWORD;
	if (process.env.CITA_E2E_ENVIRONMENT !== 'disposable' || !path || !api || !key || !businessId || !email || !password || new URL(api).hostname !== '127.0.0.1') {
		throw new Error('The deposit audit requires the explicit owned disposable environment.');
	}
	const runtime: unknown = JSON.parse(readFileSync(path, 'utf8'));
	if (typeof runtime !== 'object' || runtime === null || !('container' in runtime) || typeof runtime.container !== 'string' ||
		!/^cita-booking-test-[a-f0-9]{12}$/.test(runtime.container) || !('businessId' in runtime) || runtime.businessId !== businessId ||
		!('key' in runtime) || typeof runtime.key !== 'string' || !/^[a-f0-9]{32}$/.test(runtime.key)) {
		throw new Error('The prepared fixture identity does not match the deposit audit.');
	}
	const container = runtime.container;
	const sql = (source: string, variables: Record<string, string> = {}) => {
		const result = spawnSync('docker', ['exec', '-i', container, 'psql', '-X', '-U', 'supabase_admin', '-d', 'postgres',
			'-v', 'ON_ERROR_STOP=1', '-v', 'VERBOSITY=verbose', '-qAt', '-v', `business=${businessId}`,
			...Object.entries(variables).flatMap(([name, value]) => ['-v', `${name}=${value}`])], {
			input: "set statement_timeout='10s';\n" + source,
			encoding: 'utf8', timeout: 20_000
		});
		if (result.error || result.status !== 0) {
			// Retain only bounded diagnostic metadata, never SQL text, row values,
			// connection arguments or a raw provider/error message in public CI.
			const diagnostic = typeof result.stderr === 'string' ? result.stderr : '';
			const state = /(?:^|\n)ERROR:\s+([A-Z0-9]{5}):/.exec(diagnostic)?.[1] ?? 'unknown';
			const constraint = /CONSTRAINT NAME:\s+([a-z0-9_]{1,128})(?:\s|$)/.exec(diagnostic)?.[1] ?? 'none';
			const reason = /(?:^|\n)ERROR:\s+[A-Z0-9]{5}:\s+([A-Z][A-Z0-9_]{1,100})(?:\s|$)/.exec(diagnostic)?.[1] ?? 'none';
			const line = /(?:^|\n)LINE (\d{1,5}):/.exec(diagnostic)?.[1] ?? 'unknown';
			const routine = /(?:^|\n)CONTEXT:\s+PL\/pgSQL function ([a-z0-9_.]{1,128})(?:\(|\s)/.exec(diagnostic)?.[1] ?? 'unknown';
			const phase = [...result.stdout.matchAll(/(?:^|\n)CITA_FIXTURE_PHASE ([a-z_]{1,80})(?:\r?\n|$)/g)].at(-1)?.[1] ?? 'unknown';
			throw new Error(`Owned deposit SQL failed (state=${state}, constraint=${constraint}, reason=${reason}, line=${line}, routine=${routine}, phase=${phase}); no credentials or row values are logged.`);
		}
		return result.stdout.trim();
	};
	return { admin: createFixtureClient(api, key), businessId, integrationKey: runtime.key, email, password, sql };
}

/**
 * SQL that creates, for the psql session of a seed, pg_temp.free_appointment_start(target, step, steps, not_before):
 * the first start, from the target and in steps, where a one-hour appointment of that professional fits both
 * constraints the base applies, computed as its triggers compute them:
 * - appointments_no_overlapping_active: the appointment's blocking range (the hour plus the service margins) overlaps
 *   no active appointment of that professional;
 * - appointment_professionals_no_break_overlap: the participant range (that range plus the professional's break
 *   minutes at that time, public.professional_break_minutes_at) overlaps no active participation of that professional
 *   that does not ignore breaks, including joint appointments where another professional is the main one.
 * The seeded professional is shared with the other tests of the run, which may have left an appointment there: on
 * 2-dic-2026 a seed at a fixed hour hit one (Chromium 46911180457), and a first version of this search that ignored
 * the breaks failed in the full level (46921118649). It returns null when nothing fits, and the insert then fails
 * loudly instead of moving further.
 */
export const freeAppointmentStartSql = (businessId: string, serviceId: string, professionalId: string) => {
	if (![businessId, serviceId, professionalId].every((id) => /^[0-9a-f-]{36}$/.test(id)))
		throw new Error('A seed start needs the identifiers of its business, service and professional.');
	return `
create function pg_temp.free_appointment_start(p_target timestamptz, p_step interval, p_steps integer, p_not_before timestamptz)
returns timestamptz language sql stable as $free$
 select candidate.starts
 from generate_series(0, p_steps) n
 cross join lateral (select p_target + n * p_step as starts) candidate
 cross join (select coalesce(buffer_before_minutes, 0) as before_minutes, coalesce(buffer_after_minutes, 0) as after_minutes
  from public.services where id = '${serviceId}') margins
 cross join lateral (select
  tstzrange(candidate.starts - make_interval(mins => margins.before_minutes),
   candidate.starts + interval '1 hour' + make_interval(mins => margins.after_minutes), '[)') as own,
  tstzrange(candidate.starts - make_interval(mins => margins.before_minutes),
   candidate.starts + interval '1 hour' + make_interval(mins => margins.after_minutes
    + public.professional_break_minutes_at('${businessId}', '${professionalId}', candidate.starts)), '[)') as with_break) ranges
 where candidate.starts >= p_not_before
  and not exists (
   select 1 from public.appointments other
   where other.business_id = '${businessId}' and other.professional_id = '${professionalId}'
    and other.status in ('reserved', 'confirmed', 'reschedule_requested')
    and tstzrange(other.blocking_starts_at, other.blocking_ends_at, '[)') && ranges.own)
  and not exists (
   select 1 from public.appointment_professionals other
   where other.business_id = '${businessId}' and other.professional_id = '${professionalId}'
    and other.status in ('reserved', 'confirmed', 'reschedule_requested') and other.ignore_break = false
    and tstzrange(other.blocking_starts_at, other.blocking_ends_at, '[)') && ranges.with_break)
 order by n
 limit 1
$free$;
`;
};

/** The four time columns of a one-hour seeded appointment that starts at the given column of a starts table. */
export const seededHour = (table: string, column: string) => {
	const at = `(select ${column} from ${table})`;
	return `${at}, ${at} + interval '1 hour', ${at}, ${at} + interval '1 hour'`;
};

