import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const migration = readFileSync(
	new URL(
		'../../../../../supabase/migrations/20261203010000_registro_permiso_google_faltante.sql',
		import.meta.url
	),
	'utf8'
);

describe('contrato de la migración 181 (registro de permiso de Google Calendar faltante)', () => {
	it('reemplaza public.record_patient_calendar_metric conservando firma, security definer, search_path y permisos', () => {
		expect(migration).toMatch(
			/create or replace function public\.record_patient_calendar_metric\(\s*p_token text,\s*p_legacy boolean,\s*p_kind text,\s*p_variant text default null\s*\)\s*returns boolean/i
		);
		expect(migration).toContain('security definer');
		expect(migration).toContain('set search_path = pg_catalog, pg_temp');
		expect(migration).toMatch(
			/revoke all on function public\.record_patient_calendar_metric\(text, boolean, text, text\)\s+from public, anon, authenticated, service_role/i
		);
		expect(migration).toMatch(
			/grant execute on function public\.record_patient_calendar_metric\(text, boolean, text, text\)\s+to service_role/i
		);
	});

	it('agrega google_permission_missing con variantes estrictas forced y not_forced', () => {
		expect(migration).toContain("'google_permission_missing'");
		expect(migration).toContain("p_variant not in ('forced', 'not_forced')");
		expect(migration).toContain("'appointment.google_calendar_permission_missing'");
		expect(migration).toContain("v_require_future := p_kind in ('android_intent', 'google_permission_missing')");
		expect(migration).toContain('private.lock_patient_push_management(p_token, p_legacy, v_require_future)');
	});

	it('escribe sólo en audit_logs sin tocar calendar_action_status, actividad del paciente ni datos personales', () => {
		expect(migration).toContain('insert into public.audit_logs');
		expect(migration).not.toMatch(/\bupdate\s+public\.appointments\b/i);
		expect(migration).not.toMatch(/\bupdate\s+public\.patients\b/i);
		expect(migration).not.toContain('record_calendar_action');
		expect(migration).not.toContain('google_subject');
		expect(migration).not.toContain('patient_name');
	});
});
