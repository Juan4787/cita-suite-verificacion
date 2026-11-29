-- Suite pgTAP del paso 4 de la entrega a Natalia: origen «importación» (source = 'import')
-- y lotes reversibles de importación de planilla (migración #176).
-- Todo es 100 % sintético y se revierte con rollback.
begin;

select extensions.plan(22);

create temp table imp_ids (label text primary key, id uuid not null);
create temp table imp_json (label text primary key, val jsonb);

create function pg_temp.imp(p_label text) returns uuid language sql as $$
  select id from imp_ids where label = p_label
$$;

do $$
declare
  b uuid := gen_random_uuid();
  u_owner uuid := gen_random_uuid();
  s1 uuid := gen_random_uuid();
  f1 uuid := gen_random_uuid();
  p_with_email uuid := gen_random_uuid();
  p_no_email uuid := gen_random_uuid();
  p_manual uuid := gen_random_uuid();
  p_kept uuid := gen_random_uuid();
  a_imp_email uuid := gen_random_uuid();
  a_imp_no_email uuid := gen_random_uuid();
  a_imp_paid uuid := gen_random_uuid();
  a_manual_ctrl uuid := gen_random_uuid();
  a_manual_kept uuid := gen_random_uuid();
  exc_block uuid := gen_random_uuid();
  batch_id uuid := gen_random_uuid();
  base_ts timestamptz := date_trunc('hour', clock_timestamp()) + interval '10 days';
  v_cov_email boolean;
  v_cov_no_email boolean;
  v_undo1 jsonb;
  v_undo2 jsonb;
begin
  insert into auth.users(id, email) values (u_owner, 'imp-owner-' || u_owner || '@example.test');

  insert into public.businesses(
    id, name, slug, industry, timezone, is_active, public_booking_enabled,
    allow_same_day_booking, min_booking_notice_minutes, max_booking_days_ahead
  ) values (
    b, 'Consultorio Importación', 'imp-' || left(b::text, 8), 'medicine',
    'America/Argentina/Buenos_Aires', true, true, true, 60, 365
  );

  update public.business_subscriptions
  set commercial_access_enabled = true, is_permanent = true, subscription_status = 'active',
      paid_until = null, grace_until = null, restricted_until = null, archived_at = null
  where business_id = b;

  insert into public.business_users(business_id, user_id, role, status, accepted_at)
  values (b, u_owner, 'owner', 'active', now());

  insert into public.services(id, business_id, name, duration_minutes, is_active, is_public)
  values (s1, b, 'Primera consulta', 60, true, true);

  insert into public.professionals(id, business_id, name, is_active, is_public)
  values (f1, b, 'Dra. Importación', true, true);

  insert into public.professional_services(business_id, professional_id, service_id)
  values (b, f1, s1);

  -- Activar motor de correos, remitente verificado, automatización y política de señas
  -- con applies_to_manual = true y auto_cancel_enabled = true para demostrar que
  -- source = 'import' NO dispara booking_receipt ni exige seña.
  update private.appointment_management_runtime
  set reschedule_enabled = true, email_producer_enabled = true,
      email_daily_limit = 500, email_daily_reserve = 10, email_paused_until = null
  where singleton;
  update private.appointment_management_runtime
  set email_producer_enabled_at = now() - interval '1 hour'
  where singleton;

  perform public.operator_set_business_email_sender(b, 'imp-test.cita-suite.com.ar', 'verified');
  update public.appointment_email_policies
  set email_enabled = true, require_email = true, self_management_cutoff_hours = 48
  where business_id = b;

  update private.deposit_automation set enabled = true where singleton;
  insert into public.deposit_policies(
    business_id, enabled, amount_mode, fixed_amount,
    request_days, deadline_hours, min_payment_hours,
    late_booking_payment_hours, expiring_reminder_hours,
    deposit_credit_cutoff_hours, auto_cancel_enabled,
    applies_to_manual, transfer_details
  ) values (
    b, true, 'fixed', 40000,
    7, 168, 24,
    48, 24,
    48, true,
    true, 'Alias de prueba sintética'
  ) on conflict (business_id) do update set
    enabled = excluded.enabled,
    amount_mode = excluded.amount_mode,
    fixed_amount = excluded.fixed_amount,
    request_days = excluded.request_days,
    deadline_hours = excluded.deadline_hours,
    min_payment_hours = excluded.min_payment_hours,
    late_booking_payment_hours = excluded.late_booking_payment_hours,
    expiring_reminder_hours = excluded.expiring_reminder_hours,
    deposit_credit_cutoff_hours = excluded.deposit_credit_cutoff_hours,
    auto_cancel_enabled = excluded.auto_cancel_enabled,
    applies_to_manual = excluded.applies_to_manual,
    transfer_details = excluded.transfer_details;

  -- Alta de pacientes importados (con correo cargado en el INSERT, sin UPDATE posterior)
  -- más un paciente manual ajeno al lote y otro paciente del lote que luego gana turno manual.
  insert into public.patients(id, business_id, owner_id, full_name, phone_e164, email) values
    (p_with_email, b, u_owner, 'Paciente Importado Correo', '+5493512000001', 'imp.correo@example.test'),
    (p_no_email, b, u_owner, 'Paciente Importado Sin Correo', '+5493512000002', null),
    (p_manual, b, u_owner, 'Paciente Manual Ajeno', '+5493512000003', 'manual.ajeno@example.test'),
    (p_kept, b, u_owner, 'Paciente Con Turno Posterior', '+5493512000004', 'kept.post@example.test');

  -- Turno control manual (debe generar booking_receipt + seña pendiente).
  insert into public.appointments(
    id, business_id, patient_id, service_id, professional_id,
    starts_at, ends_at, blocking_starts_at, blocking_ends_at,
    status, source, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
  ) values (
    a_manual_ctrl, b, p_manual, s1, f1,
    base_ts, base_ts + interval '60 minutes', base_ts, base_ts + interval '60 minutes',
    'reserved', 'manual', 'Primera consulta', 'Dra. Importación', 60
  );

  -- Turno importado con correo + ignore_break = true (sin updated_by_user_id).
  insert into public.appointments(
    id, business_id, patient_id, service_id, professional_id,
    starts_at, ends_at, blocking_starts_at, blocking_ends_at,
    status, source, ignore_break, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
  ) values (
    a_imp_email, b, p_with_email, s1, f1,
    base_ts + interval '2 hours', base_ts + interval '3 hours',
    base_ts + interval '2 hours', base_ts + interval '3 hours',
    'reserved', 'import', true, 'Primera consulta', 'Dra. Importación', 60
  );

  -- Turno importado sin correo (cubierto por Recordatorios D3, no por correo).
  insert into public.appointments(
    id, business_id, patient_id, service_id, professional_id,
    starts_at, ends_at, blocking_starts_at, blocking_ends_at,
    status, source, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
  ) values (
    a_imp_no_email, b, p_no_email, s1, f1,
    base_ts + interval '4 hours', base_ts + interval '5 hours',
    base_ts + interval '4 hours', base_ts + interval '5 hours',
    'reserved', 'import', 'Primera consulta', 'Dra. Importación', 60
  );

  -- Turno importado ya pagado en la planilla (status = confirmed + depósito paid).
  insert into public.appointments(
    id, business_id, patient_id, service_id, professional_id,
    starts_at, ends_at, blocking_starts_at, blocking_ends_at,
    status, source, confirmed_at, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
  ) values (
    a_imp_paid, b, p_kept, s1, f1,
    base_ts + interval '6 hours', base_ts + interval '7 hours',
    base_ts + interval '6 hours', base_ts + interval '7 hours',
    'confirmed', 'import', now(), 'Primera consulta', 'Dra. Importación', 60
  );

  insert into public.appointment_deposits(
    business_id, appointment_id, status, amount, currency,
    request_days, deadline_hours, min_payment_hours, late_booking_payment_hours,
    policy_revision, request_from, due_at, auto_cancel, recorded_at
  ) values (
    b, a_imp_paid, 'paid', 40000, 'ARS',
    7, 168, 24, 48, 1, now(), base_ts + interval '6 hours' - interval '7 days', false, now()
  );

  -- Bloqueo rojo importado (no superpuesto con turnos).
  insert into public.availability_exceptions(
    id, business_id, professional_id, type, starts_at, ends_at, reason
  ) values (
    exc_block, b, f1, 'blocked',
    base_ts + interval '24 hours', base_ts + interval '26 hours', 'Bloqueo importado (planilla)'
  );

  -- Registrar el lote y sus entidades.
  insert into private.spreadsheet_import_batches(id, business_id, label, source_checksum, cutoff_date, summary)
  values (batch_id, b, 'Lote sintético de prueba', repeat('a', 64), (base_ts at time zone 'America/Argentina/Buenos_Aires')::date, '{"synthetic":true}'::jsonb);

  insert into private.spreadsheet_import_records(batch_id, business_id, entity_type, entity_id) values
    (batch_id, b, 'patient', p_with_email),
    (batch_id, b, 'patient', p_no_email),
    (batch_id, b, 'patient', p_kept),
    (batch_id, b, 'appointment', a_imp_email),
    (batch_id, b, 'appointment', a_imp_no_email),
    (batch_id, b, 'appointment', a_imp_paid),
    (batch_id, b, 'appointment_deposit', a_imp_paid),
    (batch_id, b, 'availability_exception', exc_block);

  -- Ejecutar planificador inmediatamente tras la importación.
  perform private.plan_appointment_email_work(now(), 100);

  insert into imp_ids values
    ('biz', b), ('owner', u_owner), ('s1', s1), ('f1', f1),
    ('p_with_email', p_with_email), ('p_no_email', p_no_email),
    ('p_manual', p_manual), ('p_kept', p_kept),
    ('a_imp_email', a_imp_email), ('a_imp_no_email', a_imp_no_email),
    ('a_imp_paid', a_imp_paid), ('a_manual_ctrl', a_manual_ctrl),
    ('a_manual_kept', a_manual_kept),
    ('exc_block', exc_block), ('batch_id', batch_id);

  insert into imp_json values
    ('base_ts', to_jsonb(base_ts)),
    ('terms_import', private.deposit_terms(b, s1, 'import', base_ts + interval '2 hours', now(), null)),
    ('terms_manual', private.deposit_terms(b, s1, 'manual', base_ts + interval '2 hours', now(), null));

  -- Planificar recordatorios de 72h y 24h para el turno importado con correo.
  perform private.plan_appointment_email_work((base_ts + interval '2 hours') - interval '72 hours' + interval '5 minutes', 100);
  perform private.plan_appointment_email_work((base_ts + interval '2 hours') - interval '24 hours' + interval '5 minutes', 100);

  -- Registrar cantidades después de planificar 72h/24h antes de mutar estados.
  insert into imp_json values
    ('rem_72_imp_email', to_jsonb((select count(*) from private.appointment_email_deliveries where appointment_id = a_imp_email and purpose = 'reminder_72h'))),
    ('rem_24_imp_email', to_jsonb((select count(*) from private.appointment_email_deliveries where appointment_id = a_imp_email and purpose = 'reminder_24h'))),
    ('rem_24_imp_no_email', to_jsonb((select count(*) from private.appointment_email_deliveries where appointment_id = a_imp_no_email and purpose = 'reminder_24h'))),
    ('book_imp_all', to_jsonb((select count(*) from private.appointment_email_deliveries where appointment_id in (a_imp_email, a_imp_no_email, a_imp_paid) and purpose in ('booking_receipt', 'deposit_request', 'deposit_expiring_reminder')))),
    ('events_imp_initial', to_jsonb((select count(*) from private.appointment_email_events where appointment_id in (a_imp_email, a_imp_no_email, a_imp_paid)))),
    ('book_manual_ctrl', to_jsonb((select count(*) from private.appointment_email_deliveries where appointment_id = a_manual_ctrl and purpose = 'booking_receipt'))),
    ('dep_imp_unpaid', to_jsonb((select count(*) from public.appointment_deposits where appointment_id in (a_imp_email, a_imp_no_email)))),
    ('req_imp_unpaid', to_jsonb((select count(*) from public.appointment_deposit_requirements where appointment_id in (a_imp_email, a_imp_no_email)))),
    ('dep_manual_ctrl', to_jsonb((select count(*) from public.appointment_deposits where appointment_id = a_manual_ctrl and status = 'pending'))),
    ('req_imp_paid_alloc', to_jsonb((select allocation from public.appointment_deposit_requirements where appointment_id = a_imp_paid and is_current))),
    ('contact_events_initial', to_jsonb((select count(*) from private.patient_email_contact_events where business_id = b)));

  -- Verificar cobertura D3 (list_appointment_email_reminder_coverage) como owner autenticado.
  perform set_config('request.jwt.claim.sub', u_owner::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  set local role authenticated;
  v_cov_email := coalesce((select covered from public.list_appointment_email_reminder_coverage(b, array[a_imp_email], (base_ts + interval '2 hours') - interval '25 hours') limit 1), false);
  v_cov_no_email := coalesce((select covered from public.list_appointment_email_reminder_coverage(b, array[a_imp_no_email], (base_ts + interval '4 hours') - interval '25 hours') limit 1), false);
  reset role;
  insert into imp_json values
    ('cov_imp_email', to_jsonb(v_cov_email)),
    ('cov_imp_no_email', to_jsonb(v_cov_no_email));

  -- Probar acciones posteriores sobre turnos importados:
  -- a) reprogramar a_imp_email genera reschedule_receipt;
  update public.appointments
  set starts_at = base_ts + interval '3 hours', ends_at = base_ts + interval '4 hours', updated_by_user_id = u_owner
  where id = a_imp_email;
  -- b) cancelar a_imp_email genera cancellation_receipt;
  update public.appointments
  set status = 'cancelled', cancelled_at = now(), cancelled_by_user_id = u_owner
  where id = a_imp_email;
  -- c) agregar correo a p_no_email genera contact event -> booking_receipt para su turno futuro.
  update public.patients set email = 'agregado.despues@example.test' where id = p_no_email;
  perform private.plan_appointment_email_work(now() + interval '1 second', 100);

  insert into imp_json values
    ('resched_imp', to_jsonb((select count(*) from private.appointment_email_events where appointment_id = a_imp_email and purpose = 'reschedule_receipt'))),
    ('cancel_imp', to_jsonb((select count(*) from private.appointment_email_events where appointment_id = a_imp_email and purpose = 'cancellation_receipt'))),
    ('late_email_booking_receipt', to_jsonb((select count(*) from private.appointment_email_deliveries where appointment_id = a_imp_no_email and purpose = 'booking_receipt')));

  -- Agregar un turno manual posterior sobre p_kept (ajeno al lote) para comprobar que
  -- undo_spreadsheet_import_batch conserva la ficha de p_kept y sus datos ajenos al lote.
  insert into public.appointments(
    id, business_id, patient_id, service_id, professional_id,
    starts_at, ends_at, blocking_starts_at, blocking_ends_at,
    status, source, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
  ) values (
    a_manual_kept, b, p_kept, s1, f1,
    base_ts + interval '10 hours', base_ts + interval '11 hours',
    base_ts + interval '10 hours', base_ts + interval '11 hours',
    'reserved', 'manual', 'Primera consulta', 'Dra. Importación', 60
  );

  -- Ejecutar deshacer (primera vez y repetición idempotente).
  v_undo1 := private.undo_spreadsheet_import_batch(batch_id);
  v_undo2 := private.undo_spreadsheet_import_batch(batch_id);
  insert into imp_json values ('undo1', v_undo1), ('undo2', v_undo2);
end $$;

-- 1-2: deposit_terms rechaza seña para 'import' pero exige para 'manual' en el mismo consultorio
select extensions.is(((select val from imp_json where label = 'terms_import')->>'required')::boolean, false,
  'private.deposit_terms devuelve required=false para source=import aunque applies_to_manual sea true');
select extensions.is(((select val from imp_json where label = 'terms_manual')->>'required')::boolean, true,
  'control: private.deposit_terms sigue devolviendo required=true para source=manual');

-- 3-7: cero comprobantes de alta, cero eventos de contacto y cero señas impagas en turnos importados
select extensions.is((select (val #>> '{}')::bigint from imp_json where label = 'events_imp_initial'), 0::bigint,
  'insertar turnos source=import crea 0 eventos en private.appointment_email_events');
select extensions.is((select (val #>> '{}')::bigint from imp_json where label = 'book_imp_all'), 0::bigint,
  'turnos source=import (impagos o ya pagados) crean 0 booking_receipt, deposit_request ni deposit_expiring_reminder');
select extensions.is((select (val #>> '{}')::bigint from imp_json where label = 'contact_events_initial'), 0::bigint,
  'crear pacientes importados con correo en el INSERT genera 0 patient_email_contact_events');
select extensions.is((select (val #>> '{}')::bigint from imp_json where label = 'dep_imp_unpaid'), 0::bigint,
  'turnos source=import no crean filas automáticas en appointment_deposits');
select extensions.is((select (val #>> '{}')::bigint from imp_json where label = 'req_imp_unpaid'), 0::bigint,
  'turnos source=import no crean requisitos automáticos en appointment_deposit_requirements');

-- 8-10: control manual sí genera comprobante y seña; turno importado pagado sincroniza requirement applied
select extensions.is((select (val #>> '{}')::bigint from imp_json where label = 'book_manual_ctrl'), 1::bigint,
  'control: turno manual en el mismo consultorio sí genera booking_receipt');
select extensions.is((select (val #>> '{}')::bigint from imp_json where label = 'dep_manual_ctrl'), 1::bigint,
  'control: turno manual en el mismo consultorio sí genera seña pendiente');
select extensions.is((select val #>> '{}' from imp_json where label = 'req_imp_paid_alloc'), 'applied',
  'turno importado marcado como pagado sincroniza requirement con allocation=applied');

-- 11-15: recordatorios 72h y 24h y paridad D3 (Recordatorios)
select extensions.is((select (val #>> '{}')::bigint from imp_json where label = 'rem_72_imp_email'), 1::bigint,
  'turno importado con correo planifica reminder_72h normalmente');
select extensions.is((select (val #>> '{}')::bigint from imp_json where label = 'rem_24_imp_email'), 1::bigint,
  'turno importado con correo planifica reminder_24h normalmente');
select extensions.is((select (val #>> '{}')::bigint from imp_json where label = 'rem_24_imp_no_email'), 0::bigint,
  'turno importado sin correo no crea entrega muerta de reminder_24h');
select extensions.is((select (val #>> '{}')::boolean from imp_json where label = 'cov_imp_email'), true,
  'D3: turno importado con correo figura cubierto por recordatorio automático');
select extensions.is((select (val #>> '{}')::boolean from imp_json where label = 'cov_imp_no_email'), false,
  'D3: turno importado sin correo figura descubierto y queda en la lista Recordatorios');

-- 16-18: acciones posteriores sobre turnos/pacientes importados
select extensions.is((select (val #>> '{}')::bigint from imp_json where label = 'resched_imp'), 1::bigint,
  'reprogramar después un turno importado genera reschedule_receipt');
select extensions.is((select (val #>> '{}')::bigint from imp_json where label = 'cancel_imp'), 1::bigint,
  'cancelar después un turno importado genera cancellation_receipt');
select extensions.is((select (val #>> '{}')::bigint from imp_json where label = 'late_email_booking_receipt'), 1::bigint,
  'agregar correo después a un paciente importado dispara booking_receipt para su turno futuro');

-- 19-21: deshacer lote borra sólo el lote, preserva registros manuales ajenos y es idempotente
select extensions.is(
  (select val->'undo_summary' from imp_json where label = 'undo1'),
  jsonb_build_object(
    'deposits_deleted', 1,
    'appointments_deleted', 3,
    'appointments_skipped', 0,
    'availability_exceptions_deleted', 1,
    'patients_deleted', 2,
    'patients_skipped', 1
  ),
  'private.undo_spreadsheet_import_batch elimina exactamente el lote y conserva la ficha que ganó un turno manual posterior'
);
select extensions.is(
  (select count(*) from public.appointments where business_id = pg_temp.imp('biz')),
  2::bigint,
  'tras deshacer sobreviven intactos los 2 turnos manuales ajenos al lote'
);
select extensions.is(
  ((select val from imp_json where label = 'undo2')->>'already_undone')::boolean,
  true,
  'repetir private.undo_spreadsheet_import_batch sobre el mismo lote es idempotente'
);

-- 22: permisos estrictos — ningún rol de API puede acceder a las tablas ni a la función de deshacer
select extensions.is(
  (
    select bool_or(
      has_function_privilege(r, 'private.undo_spreadsheet_import_batch(uuid)', 'EXECUTE')
      or has_table_privilege(r, 'private.spreadsheet_import_batches', 'SELECT')
      or has_table_privilege(r, 'private.spreadsheet_import_records', 'SELECT')
    )
    from unnest(array['anon', 'authenticated', 'service_role']) r
  ),
  false,
  'anon, authenticated y service_role tienen cero privilegios sobre lotes y deshacer de importación'
);

select * from extensions.finish();

rollback;
