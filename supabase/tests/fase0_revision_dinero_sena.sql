-- Pruebas pgTAP de la Fase 0 (revisión del dinero de la seña, migración #177):
--   SEÑA-001: validación de x-cita-deposit-terms.dueAt con late_booking_payment_hours
--   SEÑA-002: preservación de «Ya transferí» y auto_cancel = false al reprogramar
--   SEÑA-003: aplicación de un segundo crédito al mismo turno tras pérdida en reprogramación tardía
--   SEÑA-004: reprogramación de turnos importados (source = 'import') con seña pagada
--   SEÑA-006: simetría de supresión entre «Ya transferí» (P1) y excepción por paciente (P3)
--   Caso límite #7: idempotencia ante doble ejecución del programador expire_unpaid_deposits
begin;
select extensions.plan(19);

create function pg_temp.f0_id(p_key text) returns uuid language sql immutable as $$
  select ('f0000000-0000-4000-8000-' || lpad(abs(hashtext(p_key))::bigint::text, 12, '0'))::uuid
$$;

create function pg_temp.as_role(p_user uuid, p_sql text) returns text language plpgsql as $$
declare v_res text;
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  execute p_sql into v_res;
  execute 'reset role';
  return v_res;
exception when others then
  execute 'reset role';
  raise;
end $$;

create function pg_temp.try_public_booking(
  p_biz uuid,
  p_pat uuid,
  p_svc uuid,
  p_prof uuid,
  p_starts timestamptz,
  p_expected jsonb
) returns text language plpgsql as $$
declare v_id uuid := gen_random_uuid();
begin
  perform set_config('request.headers', jsonb_build_object('x-cita-deposit-terms', p_expected::text)::text, true);
  begin
    insert into public.appointments(
      id, business_id, patient_id, service_id, professional_id,
      starts_at, ends_at, blocking_starts_at, blocking_ends_at,
      status, source, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
    ) values (
      v_id, p_biz, p_pat, p_svc, p_prof,
      p_starts, p_starts + interval '30 minutes', p_starts, p_starts + interval '30 minutes',
      'reserved', 'public_booking', 'Primera consulta', 'Prof Fase 0', 30
    );
    perform set_config('request.headers', '', true);
    return v_id::text;
  exception when others then
    perform set_config('request.headers', '', true);
    return sqlerrm;
  end;
end $$;

create function pg_temp.book_manual(
  p_biz uuid,
  p_pat uuid,
  p_svc uuid,
  p_prof uuid,
  p_starts timestamptz
) returns uuid language plpgsql as $$
declare v_id uuid := gen_random_uuid();
begin
  insert into public.appointments(
    id, business_id, patient_id, service_id, professional_id,
    starts_at, ends_at, blocking_starts_at, blocking_ends_at,
    status, source, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
  ) values (
    v_id, p_biz, p_pat, p_svc, p_prof,
    p_starts, p_starts + interval '30 minutes', p_starts, p_starts + interval '30 minutes',
    'reserved', 'manual', 'Primera consulta', 'Prof Fase 0', 30
  );
  update public.appointment_management_states
  set terms_acknowledged = true,
      require_deposit_on_reschedule = true,
      previous_deposit_disposition = 'forfeit',
      accepted_at = clock_timestamp(),
      accepted_policy_revision = 1
  where business_id = p_biz and appointment_id = v_id;
  return v_id;
end $$;

-- ============================================================================
-- Fixture aislado con configuración exacta de Natalia (168 h / 48 h / 24 h / P4 48 h)
-- ============================================================================
do $$
declare
  v_biz uuid := pg_temp.f0_id('biz');
  v_owner uuid := pg_temp.f0_id('owner');
  v_svc uuid := pg_temp.f0_id('svc');
  v_prof uuid := pg_temp.f0_id('prof');
  v_pat1 uuid := pg_temp.f0_id('pat1');
  v_pat2 uuid := pg_temp.f0_id('pat2');
  v_pat3 uuid := pg_temp.f0_id('pat3');
  v_pat4 uuid := pg_temp.f0_id('pat4');
  v_wd integer;
begin
  insert into auth.users(id, email) values (v_owner, 'owner-fase0@cita-suite.test');

  insert into public.businesses(
    id, name, slug, industry, timezone, is_active, public_booking_enabled,
    allow_same_day_booking, min_booking_notice_minutes, max_booking_days_ahead
  ) values (
    v_biz, 'Consultorio Fase 0', 'consultorio-fase0', 'medicine',
    'America/Argentina/Buenos_Aires', true, true, true, 0, 365
  );

  update public.business_subscriptions
  set commercial_access_enabled = true, is_permanent = true, subscription_status = 'active',
      paid_until = null, grace_until = null, restricted_until = null, archived_at = null
  where business_id = v_biz;

  update private.appointment_management_runtime
  set reschedule_enabled = true, email_producer_enabled = true,
      email_daily_limit = 500, email_daily_reserve = 10, email_paused_until = null
  where singleton;
  update private.appointment_management_runtime
  set email_producer_enabled_at = now() - interval '1 hour'
  where singleton;

  update private.deposit_automation set enabled = true where singleton;

  insert into public.business_users(business_id, user_id, role, status, accepted_at)
  values (v_biz, v_owner, 'owner', 'active', now());

  insert into public.services(id, business_id, name, duration_minutes, is_active, is_public)
  values (v_svc, v_biz, 'Primera consulta', 30, true, true);

  insert into public.professionals(id, business_id, name, is_active, is_public)
  values (v_prof, v_biz, 'Prof Fase 0', true, true);

  insert into public.professional_services(business_id, professional_id, service_id)
  values (v_biz, v_prof, v_svc);

  for v_wd in 0..6 loop
    insert into public.availability_rules(
      business_id, professional_id, weekday, start_time, end_time,
      slot_interval_minutes, break_minutes, is_active, service_scope
    ) values (
      v_biz, v_prof, v_wd, '08:00', '20:00', 30, 0, true, 'all'
    );
  end loop;

  insert into public.patients(id, business_id, owner_id, full_name, email, phone, phone_e164) values
    (v_pat1, v_biz, v_owner, 'Paciente Fase 0 Uno', 'p1@fase0.test', '+5493415552001', '+5493415552001'),
    (v_pat2, v_biz, v_owner, 'Paciente Fase 0 Dos', 'p2@fase0.test', '+5493415552002', '+5493415552002'),
    (v_pat3, v_biz, v_owner, 'Paciente Fase 0 Tres', 'p3@fase0.test', '+5493415552003', '+5493415552003'),
    (v_pat4, v_biz, v_owner, 'Paciente Fase 0 Cuatro', 'p4@fase0.test', '+5493415552004', '+5493415552004');

  perform public.operator_set_business_email_sender(v_biz, 'fase0.cita-suite.com.ar', 'verified');
  update public.appointment_email_policies
  set email_enabled = true, require_email = false, show_cancel = true, show_reschedule = true,
      self_management_cutoff_hours = 48
  where business_id = v_biz;

  perform pg_temp.as_role(
    v_owner,
    format(
      $q$select public.save_deposit_policy(%L, '{"enabled":true,"auto_cancel_enabled":true,"amount_mode":"fixed","fixed_amount":40000,"percentage":null,"request_days":7,"deadline_hours":168,"min_payment_hours":24,"late_booking_payment_hours":48,"expiring_reminder_hours":24,"deposit_credit_cutoff_hours":48,"transfer_details":"Alias fase0.prueba","applies_to_manual":true,"excluded_service_ids":[]}'::jsonb, 0)::text$q$,
      v_biz
    )
  );
end $$;

-- ============================================================================
-- 1–5. SEÑA-001: reserva pública en ventana tardía (2–9 días) con avance natural del reloj
-- ============================================================================
do $$
declare
  v_biz uuid := pg_temp.f0_id('biz');
  v_pat uuid := pg_temp.f0_id('pat1');
  v_svc uuid := pg_temp.f0_id('svc');
  v_prof uuid := pg_temp.f0_id('prof');
  v_slot_base timestamptz := date_trunc('day', now() at time zone 'America/Argentina/Buenos_Aires') at time zone 'America/Argentina/Buenos_Aires' + interval '4 days 10 hours';
  v_quoted_due timestamptz := clock_timestamp() + interval '48 hours' - interval '45 seconds';
  v_r1 text;
  v_r2 text;
  v_r3 text;
  v_r4 text;
  v_r5 text;
  v_dep_ok boolean := false;
begin
  -- 1. Desplazamiento de 45 segundos hacia adelante (paso 4 -> paso 5): debe reservar y crear seña pendiente
  v_r1 := pg_temp.try_public_booking(
    v_biz, v_pat, v_svc, v_prof, v_slot_base,
    jsonb_build_object('amount', 40000, 'dueAt', to_char(v_quoted_due at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'), 'autoCancel', true)
  );
  if v_r1 ~ '^[0-9a-f-]{36}$' then
    select (status = 'pending' and amount = 40000 and auto_cancel = true) into v_dep_ok
    from public.appointment_deposits where appointment_id = v_r1::uuid;
  end if;

  -- 2. Desplazamiento de 20 minutos hacia adelante (dentro del margen de 30 min): debe reservar
  v_r2 := pg_temp.try_public_booking(
    v_biz, v_pat, v_svc, v_prof, v_slot_base + interval '1 hour',
    jsonb_build_object('amount', 40000, 'dueAt', to_char((clock_timestamp() + interval '48 hours' - interval '20 minutes') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'), 'autoCancel', true)
  );

  -- 3. Acortamiento del plazo (due_at real ANTERIOR al cotizado, p. ej. política más estricta): debe rechazar
  v_r3 := pg_temp.try_public_booking(
    v_biz, v_pat, v_svc, v_prof, v_slot_base + interval '2 hours',
    jsonb_build_object('amount', 40000, 'dueAt', to_char((clock_timestamp() + interval '49 hours') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'), 'autoCancel', true)
  );

  -- 4. Desplazamiento > 30 minutos (p. ej. cambio real de política o sesión vieja): debe rechazar
  v_r4 := pg_temp.try_public_booking(
    v_biz, v_pat, v_svc, v_prof, v_slot_base + interval '3 hours',
    jsonb_build_object('amount', 40000, 'dueAt', to_char((clock_timestamp() + interval '48 hours' - interval '45 minutes') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'), 'autoCancel', true)
  );

  -- 5. Sin late_booking_payment_hours (política clásica): conserva igualdad exacta al microsegundo
  update public.deposit_policies set late_booking_payment_hours = null where business_id = v_biz;
  v_r5 := pg_temp.try_public_booking(
    v_biz, v_pat, v_svc, v_prof, v_slot_base + interval '10 days',
    jsonb_build_object('amount', 40000, 'dueAt', to_char(((v_slot_base + interval '10 days') - interval '168 hours' - interval '5 seconds') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'), 'autoCancel', true)
  );
  update public.deposit_policies set late_booking_payment_hours = 48 where business_id = v_biz;

  create temp table f0_sena001(k text primary key, val text);
  insert into f0_sena001 values
    ('t1', case when v_dep_ok then 'OK' else v_r1 end),
    ('t2', case when v_r2 ~ '^[0-9a-f-]{36}$' then 'OK' else v_r2 end),
    ('t3', v_r3),
    ('t4', v_r4),
    ('t5', v_r5);
end $$;

select extensions.is((select val from f0_sena001 where k = 't1'), 'OK', '1. SEÑA-001: reserva pública a 4 días acepta 45s de avance en dueAt y crea seña pendiente');
select extensions.is((select val from f0_sena001 where k = 't2'), 'OK', '2. SEÑA-001: reserva pública a 4 días acepta 20 min de avance en dueAt');
select extensions.is((select val from f0_sena001 where k = 't3'), 'DEPOSIT_TERMS_CHANGED', '3. SEÑA-001: rechaza si el vencimiento real quedó antes del cotizado');
select extensions.is((select val from f0_sena001 where k = 't4'), 'DEPOSIT_TERMS_CHANGED', '4. SEÑA-001: rechaza si el vencimiento se desplazó más de 30 minutos');
select extensions.is((select val from f0_sena001 where k = 't5'), 'DEPOSIT_TERMS_CHANGED', '5. SEÑA-001: sin late_booking_payment_hours conserva comparación estricta');

-- ============================================================================
-- 6–10. SEÑA-002: reprogramar un turno pendiente con «Ya transferí» preserva el aviso y pausa auto_cancel
-- ============================================================================
do $$
declare
  v_biz uuid := pg_temp.f0_id('biz');
  v_owner uuid := pg_temp.f0_id('owner');
  v_pat uuid := pg_temp.f0_id('pat2');
  v_svc uuid := pg_temp.f0_id('svc');
  v_prof uuid := pg_temp.f0_id('prof');
  v_day_base timestamptz := date_trunc('day', now() at time zone 'America/Argentina/Buenos_Aires') at time zone 'America/Argentina/Buenos_Aires';
  v_a_pat uuid;
  v_a_staff uuid;
  v_tok text;
  v_notice_before timestamptz;
  v_terms jsonb;
  v_rev text;
  v_avail_rev bigint;
  v_d_pat public.appointment_deposits;
  v_d_staff public.appointment_deposits;
  v_expired_count integer;
  v_cleared jsonb;
begin
  -- Turno A (reprogramado por paciente) y Turno B (reprogramado por personal)
  v_a_pat := pg_temp.book_manual(v_biz, v_pat, v_svc, v_prof, v_day_base + interval '10 days 10 hours');
  v_a_staff := pg_temp.book_manual(v_biz, v_pat, v_svc, v_prof, v_day_base + interval '10 days 12 hours');

  select confirmation_token into v_tok from public.appointments where id = v_a_pat;
  perform public.report_appointment_deposit_payment(v_tok, true);
  select patient_payment_notice_at into v_notice_before from public.appointment_deposits where appointment_id = v_a_pat;

  -- 6. Vista previa financiera para reprogramar turno A
  v_terms := private.appointment_reschedule_financial_terms(v_biz, v_a_pat, v_day_base + interval '12 days 10 hours', clock_timestamp());

  -- 7. Reprogramación por paciente preserva patient_payment_notice_at y mantiene auto_cancel = false
  v_rev := private.appointment_semantic_revision(v_biz, v_a_pat);
  select booking_availability_revision into v_avail_rev from public.businesses where id = v_biz;
  perform public.apply_patient_appointment_management(
    v_tok, true, gen_random_uuid(), v_rev, 'reschedule',
    v_day_base + interval '12 days 10 hours', v_avail_rev, v_terms, null
  );
  select * into v_d_pat from public.appointment_deposits where appointment_id = v_a_pat;

  -- 8. Reprogramación por personal también preserva «Ya transferí» y auto_cancel = false
  select confirmation_token into v_tok from public.appointments where id = v_a_staff;
  perform public.report_appointment_deposit_payment(v_tok, true);
  v_rev := private.appointment_semantic_revision(v_biz, v_a_staff);
  select booking_availability_revision into v_avail_rev from public.businesses where id = v_biz;
  perform public.apply_staff_appointment_management(
    v_biz, v_owner, v_a_staff, gen_random_uuid(), v_rev, 'reschedule',
    v_day_base + interval '12 days 12 hours', false, v_avail_rev, null, false
  );
  select * into v_d_staff from public.appointment_deposits where appointment_id = v_a_staff;

  -- 9. Aunque venza due_at, expire_unpaid_deposits NO cancela mientras siga «Ya transferí»
  update public.appointment_deposits set due_at = now() - interval '10 minutes' where appointment_id = v_a_pat;
  v_expired_count := private.expire_unpaid_deposits(now(), 100);

  -- 10. «No llegó el pago» sobre el turno reprogramado (con due_at futuro) restaura auto_cancel = true
  v_cleared := pg_temp.as_role(
    v_owner,
    format('select public.clear_appointment_deposit_payment_notice(%L, %L, %s)::text', v_biz, v_a_staff, v_d_staff.revision)
  )::jsonb;

  create temp table f0_sena002(k text primary key, val boolean);
  insert into f0_sena002 values
    ('t6', (v_terms->>'kind') = 'reuse_pending' and (v_terms->>'auto_cancel')::boolean is false),
    ('t7', v_d_pat.patient_payment_notice_at is not distinct from v_notice_before and v_d_pat.auto_cancel is false and v_d_pat.auto_cancel_suppressed_by_payment_notice is true),
    ('t8', v_d_staff.patient_payment_notice_at is not null and v_d_staff.auto_cancel is false and v_d_staff.auto_cancel_suppressed_by_payment_notice is true),
    ('t9', v_expired_count = 0 and exists(select 1 from public.appointments where id = v_a_pat and status = 'reserved')),
    ('t10', (v_cleared->>'auto_cancel')::boolean is true);
end $$;

select extensions.ok((select val from f0_sena002 where k = 't6'), '6. SEÑA-002: vista previa de reprogramación con «Ya transferí» mantiene auto_cancel = false');
select extensions.ok((select val from f0_sena002 where k = 't7'), '7. SEÑA-002: reprogramar por paciente preserva «Ya transferí» y pausa auto_cancel');
select extensions.ok((select val from f0_sena002 where k = 't8'), '8. SEÑA-002: reprogramar por personal preserva «Ya transferí» y pausa auto_cancel');
select extensions.ok((select val from f0_sena002 where k = 't9'), '9. SEÑA-002: expire_unpaid_deposits no cancela turno reprogramado que conserva «Ya transferí»');
select extensions.ok((select val from f0_sena002 where k = 't10'), '10. SEÑA-002: «No llegó el pago» tras reprogramar restaura auto_cancel si corresponde');

-- ============================================================================
-- 11–13. SEÑA-003: aplicar 2.º crédito al mismo turno tras perder el 1.º en reprogramación tardía
-- ============================================================================
do $$
declare
  v_biz uuid := pg_temp.f0_id('biz');
  v_owner uuid := pg_temp.f0_id('owner');
  v_pat uuid := pg_temp.f0_id('pat3');
  v_svc uuid := pg_temp.f0_id('svc');
  v_prof uuid := pg_temp.f0_id('prof');
  v_day_base timestamptz := date_trunc('day', now() at time zone 'America/Argentina/Buenos_Aires') at time zone 'America/Argentina/Buenos_Aires';
  v_src1 uuid;
  v_src2 uuid;
  v_target uuid;
  v_other uuid;
  v_c1 uuid;
  v_c2 uuid;
  v_rev text;
  v_avail_rev bigint;
  v_dep_rev bigint;
  v_apply2_err text := 'OK';
  v_dup_err text := 'NO_ERROR';
  v_c1_status text;
  v_c2_status text;
begin
  -- Generar 2 créditos disponibles (C1 y C2) cancelando 2 turnos pagos con >= 48 h
  v_src1 := pg_temp.book_manual(v_biz, v_pat, v_svc, v_prof, v_day_base + interval '14 days 09 hours');
  perform pg_temp.as_role(v_owner, format('select (public.set_appointment_deposit(%L,%L,''paid'',1,null)).status', v_biz, v_src1));
  v_rev := private.appointment_semantic_revision(v_biz, v_src1);
  perform public.apply_staff_appointment_management(v_biz, v_owner, v_src1, gen_random_uuid(), v_rev, 'cancel', null, false, null, 'Crédito 1', false);

  v_src2 := pg_temp.book_manual(v_biz, v_pat, v_svc, v_prof, v_day_base + interval '14 days 11 hours');
  perform pg_temp.as_role(v_owner, format('select (public.set_appointment_deposit(%L,%L,''paid'',1,null)).status', v_biz, v_src2));
  v_rev := private.appointment_semantic_revision(v_biz, v_src2);
  perform public.apply_staff_appointment_management(v_biz, v_owner, v_src2, gen_random_uuid(), v_rev, 'cancel', null, false, null, 'Crédito 2', false);

  select id into v_c1 from public.patient_deposit_credits where business_id = v_biz and patient_id = v_pat and source_appointment_id = v_src1;
  select id into v_c2 from public.patient_deposit_credits where business_id = v_biz and patient_id = v_pat and source_appointment_id = v_src2;

  -- Crear Turno T a 24 h (< 48 h), aplicar C1 y reprogramar tarde por pedido del paciente (pierde R1 y crea R2 pendiente)
  v_target := pg_temp.book_manual(v_biz, v_pat, v_svc, v_prof, v_day_base + interval '1 day 14 hours');
  perform pg_temp.as_role(v_owner, format('select public.apply_patient_deposit_credit(%L,%L,1,%L)::text', v_biz, v_target, v_c1));

  v_rev := private.appointment_semantic_revision(v_biz, v_target);
  select booking_availability_revision into v_avail_rev from public.businesses where id = v_biz;
  perform public.apply_staff_appointment_management_with_deposit_decision(
    v_biz, v_owner, v_target, gen_random_uuid(), v_rev, 'reschedule',
    v_day_base + interval '15 days 10 hours', false, v_avail_rev, null, false, false, 'patient'
  );

  -- 11. Aplicar C2 al nuevo requisito pendiente R2 del mismo turno T: debe funcionar sin 23505
  select revision into v_dep_rev from public.appointment_deposits where appointment_id = v_target;
  begin
    perform pg_temp.as_role(v_owner, format('select public.apply_patient_deposit_credit(%L,%L,%s,%L)::text', v_biz, v_target, v_dep_rev, v_c2));
  exception when others then
    v_apply2_err := sqlerrm;
  end;

  -- 12. Intentar aplicar C2 (ya aplicado) a otro turno: debe seguir bloqueado
  v_other := pg_temp.book_manual(v_biz, v_pat, v_svc, v_prof, v_day_base + interval '16 days 10 hours');
  begin
    perform pg_temp.as_role(v_owner, format('select public.apply_patient_deposit_credit(%L,%L,1,%L)::text', v_biz, v_other, v_c2));
  exception when others then
    v_dup_err := sqlerrm;
  end;

  -- 13. Deshacer C2 en T devuelve sólo C2 a available y mantiene C1 en applied (sobre R1 perdido)
  select revision into v_dep_rev from public.appointment_deposits where appointment_id = v_target;
  perform pg_temp.as_role(v_owner, format('select (public.set_appointment_deposit(%L,%L,''pending'',%s,null)).status', v_biz, v_target, v_dep_rev));
  select status into v_c1_status from public.patient_deposit_credits where id = v_c1;
  select status into v_c2_status from public.patient_deposit_credits where id = v_c2;

  create temp table f0_sena003(k text primary key, val text);
  insert into f0_sena003 values
    ('t11', v_apply2_err),
    ('t12', v_dup_err),
    ('t13', v_c1_status || ':' || v_c2_status);
end $$;

select extensions.is((select val from f0_sena003 where k = 't11'), 'OK', '11. SEÑA-003: aplicar un 2.º crédito al mismo turno tras perder el 1.º en reprogramación tardía funciona');
select extensions.is((select val from f0_sena003 where k = 't12'), 'DEPOSIT_CREDIT_NOT_AVAILABLE', '12. SEÑA-003: sigue impidiendo aplicar el mismo crédito dos veces');
select extensions.is((select val from f0_sena003 where k = 't13'), 'applied:available', '13. SEÑA-003: deshacer el 2.º crédito devuelve sólo C2 y conserva historial de C1');

-- ============================================================================
-- 14–16. SEÑA-004: turnos importados (source = 'import') con seña pagada al reprogramar
-- ============================================================================
do $$
declare
  v_biz uuid := pg_temp.f0_id('biz');
  v_owner uuid := pg_temp.f0_id('owner');
  v_pat uuid := pg_temp.f0_id('pat4');
  v_svc uuid := pg_temp.f0_id('svc');
  v_prof uuid := pg_temp.f0_id('prof');
  v_day_base timestamptz := date_trunc('day', now() at time zone 'America/Argentina/Buenos_Aires') at time zone 'America/Argentina/Buenos_Aires';
  v_imp_intime uuid := gen_random_uuid();
  v_imp_late uuid := gen_random_uuid();
  v_imp_fresh uuid := gen_random_uuid();
  v_rev text;
  v_avail_rev bigint;
  v_diff_note text;
  v_late_dep_status text;
  v_late_dep_amount bigint;
  v_fresh_dep_count integer;
begin
  -- Subir monto vigente de seña a $ 50.000 (los importados se pagaron a $ 40.000)
  update public.deposit_policies set fixed_amount = 50000 where business_id = v_biz;

  -- Turno importado 1 (>= 48 h) con seña pagada $ 40.000
  insert into public.appointments(
    id, business_id, patient_id, service_id, professional_id,
    starts_at, ends_at, blocking_starts_at, blocking_ends_at,
    status, source, confirmed_at, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
  ) values (
    v_imp_intime, v_biz, v_pat, v_svc, v_prof,
    v_day_base + interval '17 days 10 hours', v_day_base + interval '17 days 10 hours 30 minutes',
    v_day_base + interval '17 days 10 hours', v_day_base + interval '17 days 10 hours 30 minutes',
    'confirmed', 'import', now(), 'Primera consulta', 'Prof Fase 0', 30
  );
  insert into public.appointment_deposits(
    business_id, appointment_id, status, amount, currency,
    request_days, deadline_hours, min_payment_hours, late_booking_payment_hours,
    policy_revision, request_from, due_at, auto_cancel, recorded_at
  ) values (
    v_biz, v_imp_intime, 'paid', 40000, 'ARS',
    7, 168, 24, 48, 1, now(), v_day_base + interval '10 days 10 hours', false, now()
  );

  -- 14. Reprogramar turno importado >= 48 h calcula nota de diferencia ($ 10.000)
  v_rev := private.appointment_semantic_revision(v_biz, v_imp_intime);
  select booking_availability_revision into v_avail_rev from public.businesses where id = v_biz;
  perform public.apply_staff_appointment_management(
    v_biz, v_owner, v_imp_intime, gen_random_uuid(), v_rev, 'reschedule',
    v_day_base + interval '18 days 10 hours', false, v_avail_rev, null, false
  );
  select amount_difference_note into v_diff_note from public.appointment_deposits where appointment_id = v_imp_intime;

  -- Turno importado 2 (< 48 h) con seña pagada $ 40.000
  insert into public.appointments(
    id, business_id, patient_id, service_id, professional_id,
    starts_at, ends_at, blocking_starts_at, blocking_ends_at,
    status, source, confirmed_at, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
  ) values (
    v_imp_late, v_biz, v_pat, v_svc, v_prof,
    v_day_base + interval '1 day 16 hours', v_day_base + interval '1 day 16 hours 30 minutes',
    v_day_base + interval '1 day 16 hours', v_day_base + interval '1 day 16 hours 30 minutes',
    'confirmed', 'import', now(), 'Primera consulta', 'Prof Fase 0', 30
  );
  insert into public.appointment_deposits(
    business_id, appointment_id, status, amount, currency,
    request_days, deadline_hours, min_payment_hours, late_booking_payment_hours,
    policy_revision, request_from, due_at, auto_cancel, recorded_at
  ) values (
    v_biz, v_imp_late, 'paid', 40000, 'ARS',
    7, 168, 24, 48, 1, now() - interval '5 days', now() - interval '1 day', false, now() - interval '2 days'
  );

  -- 15. Reprogramar turno importado < 48 h por pedido del paciente pierde $ 40.000 y crea nueva seña pendiente de $ 50.000
  v_rev := private.appointment_semantic_revision(v_biz, v_imp_late);
  select booking_availability_revision into v_avail_rev from public.businesses where id = v_biz;
  perform public.apply_staff_appointment_management_with_deposit_decision(
    v_biz, v_owner, v_imp_late, gen_random_uuid(), v_rev, 'reschedule',
    v_day_base + interval '19 days 10 hours', false, v_avail_rev, null, false, false, 'patient'
  );
  select status, amount into v_late_dep_status, v_late_dep_amount
  from public.appointment_deposits where appointment_id = v_imp_late;

  -- 16. Alta nueva de turno importado (sin seña previa) sigue sin crear seña pendiente
  insert into public.appointments(
    id, business_id, patient_id, service_id, professional_id,
    starts_at, ends_at, blocking_starts_at, blocking_ends_at,
    status, source, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
  ) values (
    v_imp_fresh, v_biz, v_pat, v_svc, v_prof,
    v_day_base + interval '20 days 10 hours', v_day_base + interval '20 days 10 hours 30 minutes',
    v_day_base + interval '20 days 10 hours', v_day_base + interval '20 days 10 hours 30 minutes',
    'reserved', 'import', 'Primera consulta', 'Prof Fase 0', 30
  );
  select count(*) into v_fresh_dep_count from public.appointment_deposits where appointment_id = v_imp_fresh;

  update public.deposit_policies set fixed_amount = 40000 where business_id = v_biz;

  create temp table f0_sena004(k text primary key, val boolean);
  insert into f0_sena004 values
    ('t14', v_diff_note is not null and v_diff_note like '%10.000%'),
    ('t15', v_late_dep_status = 'pending' and v_late_dep_amount = 50000),
    ('t16', v_fresh_dep_count = 0);
end $$;

select extensions.ok((select val from f0_sena004 where k = 't14'), '14. SEÑA-004: reprogramar turno importado con seña pagada >= 48 h calcula nota de diferencia');
select extensions.ok((select val from f0_sena004 where k = 't15'), '15. SEÑA-004: reprogramar turno importado < 48 h por pedido del paciente genera nueva seña pendiente');
select extensions.ok((select val from f0_sena004 where k = 't16'), '16. SEÑA-004: el alta masiva importada sigue sin exigir seña pendiente');

-- ============================================================================
-- 17–18. SEÑA-006: simetría de supresión entre «Ya transferí» (P1) y P3
-- ============================================================================
do $$
declare
  v_biz uuid := pg_temp.f0_id('biz');
  v_owner uuid := pg_temp.f0_id('owner');
  v_pat uuid := pg_temp.f0_id('pat4');
  v_svc uuid := pg_temp.f0_id('svc');
  v_prof uuid := pg_temp.f0_id('prof');
  v_day_base timestamptz := date_trunc('day', now() at time zone 'America/Argentina/Buenos_Aires') at time zone 'America/Argentina/Buenos_Aires';
  v_a uuid;
  v_tok text;
  v_d_after_clear public.appointment_deposits;
  v_d_after_unexempt public.appointment_deposits;
begin
  v_a := pg_temp.book_manual(v_biz, v_pat, v_svc, v_prof, v_day_base + interval '21 days 10 hours');
  select confirmation_token into v_tok from public.appointments where id = v_a;
  -- 1. Paciente toca «Ya transferí»
  perform public.report_appointment_deposit_payment(v_tok, true);
  -- 2. Personal activa P3 mientras sigue el aviso
  perform pg_temp.as_role(v_owner, format('select public.set_patient_deposit_auto_cancel_exemption(%L,%L,true)::text', v_biz, v_pat));
  -- 3. Personal marca «No llegó el pago»
  perform pg_temp.as_role(
    v_owner,
    format(
      'select public.clear_appointment_deposit_payment_notice(%L,%L,%s)::text',
      v_biz, v_a, (select revision from public.appointment_deposits where appointment_id = v_a)
    )
  );
  select * into v_d_after_clear from public.appointment_deposits where appointment_id = v_a;

  -- 4. Personal desactiva P3: debe restaurar auto_cancel = true
  perform pg_temp.as_role(v_owner, format('select public.set_patient_deposit_auto_cancel_exemption(%L,%L,false)::text', v_biz, v_pat));
  select * into v_d_after_unexempt from public.appointment_deposits where appointment_id = v_a;

  create temp table f0_sena006(k text primary key, val boolean);
  insert into f0_sena006 values
    ('t17', v_d_after_clear.auto_cancel is false and v_d_after_clear.auto_cancel_suppressed_by_patient_exemption is true),
    ('t18', v_d_after_unexempt.auto_cancel is true and v_d_after_unexempt.auto_cancel_suppressed_by_patient_exemption is false);
end $$;

select extensions.ok((select val from f0_sena006 where k = 't17'), '17. SEÑA-006: «No llegó el pago» con P3 activa traslada supresión a auto_cancel_suppressed_by_patient_exemption');
select extensions.ok((select val from f0_sena006 where k = 't18'), '18. SEÑA-006: al desactivar P3 después, se restaura auto_cancel = true');

-- ============================================================================
-- 19. Caso límite #7: doble ejecución consecutiva de expire_unpaid_deposits es idempotente
-- ============================================================================
do $$
declare
  v_biz uuid := pg_temp.f0_id('biz');
  v_pat uuid := pg_temp.f0_id('pat1');
  v_svc uuid := pg_temp.f0_id('svc');
  v_prof uuid := pg_temp.f0_id('prof');
  v_day_base timestamptz := date_trunc('day', now() at time zone 'America/Argentina/Buenos_Aires') at time zone 'America/Argentina/Buenos_Aires';
  v_a uuid;
  v_c1 integer;
  v_c2 integer;
  v_audits integer;
  v_events integer;
begin
  v_a := pg_temp.book_manual(v_biz, v_pat, v_svc, v_prof, v_day_base + interval '22 days 10 hours');
  update public.appointment_deposits set due_at = now() - interval '15 minutes', auto_cancel = true where appointment_id = v_a;

  v_c1 := private.expire_unpaid_deposits(now(), 100);
  v_c2 := private.expire_unpaid_deposits(now(), 100);

  select count(*) into v_audits from public.audit_logs where entity_id = v_a and action = 'appointment.deposit_expired';
  select count(*) into v_events from private.appointment_email_events where appointment_id = v_a and purpose = 'cancellation_receipt';

  create temp table f0_idemp(val boolean);
  insert into f0_idemp values (v_c1 = 1 and v_c2 = 0 and v_audits = 1 and v_events = 1);
end $$;

select extensions.ok((select val from f0_idemp), '19. Caso límite #7: doble ejecución de expire_unpaid_deposits es idempotente (1 luego 0, 1 auditoría y 1 evento de correo)');

select * from extensions.finish();
rollback;
