import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { must } from './helpers/fixture-db';
import { freeAppointmentStartSql, ownedAppointmentFixture } from './helpers/owned-appointment-fixture';

// Las siembras de turnos usan el profesional que comparten todas las pruebas de la corrida. El 2-dic-2026 una siembra a
// hora fija chocó con un turno que había dejado otra prueba (Chromium 46911180457: appointments_no_overlapping_active).
// Esta prueba pone un turno a propósito en una hora libre y comprueba el defecto (sembrar a esa hora choca) y la
// corrección (la búsqueda de franja libre lo esquiva hacia atrás y hacia adelante, y sin lugar en su límite no devuelve
// nada). Todo ocurre en transacciones que se deshacen: no deja datos.
test('la búsqueda de franja libre esquiva un turno que ocupa la hora de la siembra', async () => {
	const f = ownedAppointmentFixture();
	const link = await must(f.admin.from('professional_services').select('professional_id, service_id').eq('business_id', f.businessId).limit(1).single());
	const owner = await must(f.admin.from('business_users').select('user_id').eq('business_id', f.businessId).eq('role', 'owner').single());
	const patient = randomUUID();
	const seed = (at: string) => `insert into public.appointments(business_id, patient_id, service_id, professional_id,
		starts_at, ends_at, blocking_starts_at, blocking_ends_at, status, source,
		service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot)
		values ('${f.businessId}', '${patient}', '${link.service_id}', '${link.professional_id}',
		${at}, ${at} + interval '1 hour', ${at}, ${at} + interval '1 hour', 'reserved', 'manual', 'Consulta', 'Profesional', 60);`;
	// Una hora libre desde mañana a esta hora, ocupada a propósito.
	const occupied = `begin;
		${freeAppointmentStartSql(f.businessId, link.service_id, link.professional_id)}
		insert into public.patients(id, business_id, owner_id, full_name) values ('${patient}', '${f.businessId}', '${owner.user_id}', 'Paciente de la siembra');
		create temporary table taken as
			select pg_temp.free_appointment_start(date_trunc('minute', now()) + interval '20 hours', interval '30 minutes', 48, now()) as starts;
		${seed('(select starts from taken)')}`;

	// El defecto: sembrar a la hora ocupada choca con la restricción.
	expect(() => f.sql(occupied + seed('(select starts from taken)') + 'rollback;')).toThrow(/state=23P01, constraint=appointments_no_overlapping_active/);

	// La corrección: la búsqueda la esquiva en los dos sentidos y la siembra entra; sin lugar en su límite, no devuelve nada.
	const found = f.sql(occupied + `
		create temporary table chosen as select
			pg_temp.free_appointment_start((select starts from taken), interval '-30 minutes', 12, now()) as earlier,
			pg_temp.free_appointment_start((select starts from taken), interval '30 minutes', 24, now()) as later,
			pg_temp.free_appointment_start((select starts from taken), interval '-30 minutes', 1, (select starts from taken) - interval '30 minutes') as nothing;
		${seed('(select earlier from chosen)')}
		${seed('(select later from chosen)')}
		select concat_ws(' ', extract(epoch from (select starts from taken) - (select earlier from chosen))::integer,
			extract(epoch from (select later from chosen) - (select starts from taken))::integer,
			(select case when nothing is null then 'ninguna' else 'alguna' end from chosen));
		rollback;`);
	const [earlier, later, nothing] = found.split(' ');
	// Una hora de turno más los márgenes del servicio, como mínimo, en cada sentido.
	expect(Number(earlier)).toBeGreaterThanOrEqual(3600);
	expect(Number(later)).toBeGreaterThanOrEqual(3600);
	expect(nothing).toBe('ninguna');
});
