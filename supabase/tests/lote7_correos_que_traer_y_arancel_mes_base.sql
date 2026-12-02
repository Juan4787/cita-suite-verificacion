-- Pruebas pgTAP del lote 7 (migración 20261202030000, decisiones de Juan del 2 de diciembre de 2026;
-- docs/plans/implementacion-decisiones-20261201.md, secciones 6.16 y 6.21).
begin;
select extensions.plan(23);

create function pg_temp.l7_id(p_key text) returns uuid language sql immutable as $$
  select ('70000000-0000-4000-8000-' || lpad(abs(hashtext('l7:' || p_key))::bigint::text, 12, '0'))::uuid
$$;

-- ============================================================================
-- Fixture sintético aislado (todo se deshace en ROLLBACK)
-- ============================================================================
do $$
declare
  v_biz uuid := pg_temp.l7_id('biz');
  v_owner uuid := pg_temp.l7_id('owner');
  v_svc uuid := pg_temp.l7_id('svc');
  v_svc_plain uuid := pg_temp.l7_id('svc_plain');
  v_prof_a uuid := pg_temp.l7_id('prof_a');
  v_prof_b uuid := pg_temp.l7_id('prof_b');
  v_wd integer;
  v_base_month date := date_trunc('month', (now() at time zone 'America/Argentina/Buenos_Aires'))::date;
  v_future timestamptz := ((now() at time zone 'America/Argentina/Buenos_Aires')::date + 10 + time '10:00') at time zone 'America/Argentina/Buenos_Aires';
  v_past_in_base timestamptz := (v_base_month + time '09:00') at time zone 'America/Argentina/Buenos_Aires';
begin
  insert into auth.users(id, email) values (v_owner, 'owner-lote7@cita-suite.test');
  insert into public.businesses(
    id, name, slug, industry, timezone, is_active, public_booking_enabled,
    allow_same_day_booking, min_booking_notice_minutes, max_booking_days_ahead
  ) values (
    v_biz, 'Consultorio Lote 7', 'consultorio-lote7', 'medicine',
    'America/Argentina/Buenos_Aires', true, true, true, 0, 365
  );
  update public.business_subscriptions
  set commercial_access_enabled = true, is_permanent = true, subscription_status = 'active',
      paid_until = null, grace_until = null, restricted_until = null, archived_at = null
  where business_id = v_biz;
  insert into public.business_users(business_id, user_id, role, status, accepted_at)
  values (v_biz, v_owner, 'owner', 'active', now());

  insert into public.services(id, business_id, name, duration_minutes, is_active, is_public, patient_instructions) values
    (v_svc, v_biz, 'Consulta con arancel', 30, true, true, 'Traer estudios previos.'),
    (v_svc_plain, v_biz, 'Consulta sin texto general', 30, true, true, null);

  insert into public.professionals(id, business_id, name, is_active, is_public) values
    (v_prof_a, v_biz, 'Profesional A', true, true),
    (v_prof_b, v_biz, 'Profesional B', true, true);
  insert into public.professional_services(business_id, professional_id, service_id) values
    (v_biz, v_prof_a, v_svc), (v_biz, v_prof_b, v_svc), (v_biz, v_prof_a, v_svc_plain);

  for v_wd in 0..6 loop
    insert into public.availability_rules(
      business_id, professional_id, weekday, start_time, end_time,
      slot_interval_minutes, break_minutes, is_active, service_scope
    ) values
      (v_biz, v_prof_a, v_wd, '08:00', '20:00', 30, 0, true, 'all'),
      (v_biz, v_prof_b, v_wd, '08:00', '20:00', 30, 0, true, 'all');
  end loop;

  insert into public.professional_booking_forms(business_id, professional_id, fields) values
    (v_biz, v_prof_a, '[{
      "id":"q_ins","label":"Obra social","kind":"choice","required":true,"patientField":"insurance",
      "options":["Particular","IAPOS","Sancor"],
      "optionNotes":[
        {"text":"Orden digital de Mi IAPOS.","options":["IAPOS"]},
        {"text":"Credencial y número de afiliado.","options":["Sancor"]},
        {"text":"Requiere además token al momento de la consulta.","options":["Sancor"]}
      ]
    }]'::jsonb),
    (v_biz, v_prof_b, '[{
      "id":"q_ins","label":"Obra social","kind":"choice","required":true,"patientField":"insurance",
      "options":["Particular","IAPOS","Sancor"],
      "optionNotes":[
        {"text":"Credencial y número de afiliado.","options":["Sancor"]},
        {"text":"Traer DNI físico.","options":["Sancor"]}
      ]
    }]'::jsonb);

  -- Arancel dual con mes base en el mes actual.
  insert into public.service_price_policies(
    business_id, service_id, professional_id, base_amount, insurance_base_amount, currency,
    base_month, first_adjustment_month, monthly_percentage, rounding_unit
  ) values (
    v_biz, v_svc, v_prof_a, 40000, 15000, 'ARS',
    v_base_month, (v_base_month + interval '1 month')::date, 10, 1000
  );

  -- Remitente y productor de correo encendidos para probar claim_appointment_email_batch.
  update private.appointment_management_runtime
  set email_producer_enabled = true, email_producer_enabled_at = now() - interval '1 hour',
      email_paused_until = null, email_daily_limit = 100, email_daily_reserve = 10
  where singleton;
  insert into private.business_email_senders(business_id, sending_domain, from_local, domain_state, provider_domain_key, verified_at)
  values (v_biz, 'lote7.cita-suite.com.ar', 'turnos', 'verified', 'key-lote7', now())
  on conflict (business_id) do update set domain_state = 'verified', verified_at = now();
  update public.appointment_email_policies set email_enabled = true where business_id = v_biz;

  insert into public.patients(id, business_id, owner_id, full_name, phone, phone_e164, email, insurance) values
    (pg_temp.l7_id('pat_sancor'), v_biz, v_owner, 'Paciente Sancor', '+5493415557001', '+5493415557001', 'sancor@cita-suite.test', 'Sancor'),
    (pg_temp.l7_id('pat_part'), v_biz, v_owner, 'Paciente Particular', '+5493415557002', '+5493415557002', 'part@cita-suite.test', 'Particular'),
    (pg_temp.l7_id('pat_none'), v_biz, v_owner, 'Paciente Sin Obra', '+5493415557003', '+5493415557003', 'none@cita-suite.test', null);

  insert into public.appointments(
    id, business_id, patient_id, service_id, professional_id,
    starts_at, ends_at, blocking_starts_at, blocking_ends_at,
    status, source, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
  ) values
    (pg_temp.l7_id('apt_sancor'), v_biz, pg_temp.l7_id('pat_sancor'), v_svc, v_prof_a,
     v_future, v_future + interval '30 minutes', v_future, v_future + interval '30 minutes',
     'reserved', 'manual', 'Consulta con arancel', 'Profesional A', 30),
    (pg_temp.l7_id('apt_part'), v_biz, pg_temp.l7_id('pat_part'), v_svc_plain, v_prof_a,
     v_future + interval '1 hour', v_future + interval '90 minutes', v_future + interval '1 hour', v_future + interval '90 minutes',
     'reserved', 'manual', 'Consulta sin texto general', 'Profesional A', 30),
    (pg_temp.l7_id('apt_cancelled'), v_biz, pg_temp.l7_id('pat_sancor'), v_svc, v_prof_a,
     v_future + interval '2 hours', v_future + interval '150 minutes', v_future + interval '2 hours', v_future + interval '150 minutes',
     'cancelled', 'manual', 'Consulta con arancel', 'Profesional A', 30);

  -- Turno pasado en el mes base (para verificar que el snapshot omite notas de obra social en turnos ya iniciados).
  insert into public.appointments(
    id, business_id, patient_id, service_id, professional_id,
    starts_at, ends_at, blocking_starts_at, blocking_ends_at,
    status, source, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
  ) values (
    pg_temp.l7_id('apt_past'), v_biz, pg_temp.l7_id('pat_sancor'), v_svc, v_prof_a,
    v_past_in_base - interval '3 days', v_past_in_base - interval '3 days' + interval '30 minutes',
    v_past_in_base - interval '3 days', v_past_in_base - interval '3 days' + interval '30 minutes',
    'reserved', 'manual', 'Consulta con arancel', 'Profesional A', 30
  );
end $$;

-- ============================================================================
-- 1–10. Bloque «Qué traer» en snapshot, privacidad clínica, cambios y correo
-- ============================================================================
select extensions.is(
  private.appointment_management_snapshot(pg_temp.l7_id('biz'), pg_temp.l7_id('apt_sancor'), null, now())->'insurance_instruction_notes',
  '["Credencial y número de afiliado.","Requiere además token al momento de la consulta."]'::jsonb,
  '1. El snapshot de un turno activo futuro trae sólo las notas de su obra social en orden');

select extensions.ok(
  not (private.appointment_management_snapshot(pg_temp.l7_id('biz'), pg_temp.l7_id('apt_sancor'), null, now()) ? 'insurance')
  and private.appointment_management_snapshot(pg_temp.l7_id('biz'), pg_temp.l7_id('apt_sancor'), null, now())::text not ilike '%Sancor%',
  '2. El snapshot nunca expone el nombre de la obra social (privacidad clínica)');

select extensions.is(
  private.appointment_management_snapshot(pg_temp.l7_id('biz'), pg_temp.l7_id('apt_sancor'), null, now())->>'patient_instructions_snapshot',
  'Traer estudios previos.',
  '3. El snapshot conserva también el texto general del servicio');

select extensions.is(
  private.appointment_management_snapshot(pg_temp.l7_id('biz'), pg_temp.l7_id('apt_part'), null, now())->'insurance_instruction_notes',
  '[]'::jsonb,
  '4. Para «Particular» sin notas, insurance_instruction_notes es arreglo vacío');

select extensions.is(
  private.appointment_management_snapshot(pg_temp.l7_id('biz'), pg_temp.l7_id('apt_cancelled'), null, now())->'insurance_instruction_notes',
  '[]'::jsonb,
  '5. En un turno cancelado, insurance_instruction_notes es siempre vacío');

select extensions.is(
  private.appointment_management_snapshot(pg_temp.l7_id('biz'), pg_temp.l7_id('apt_past'), null, now())->'insurance_instruction_notes',
  '[]'::jsonb,
  '6. En un turno pasado, insurance_instruction_notes es vacío');

-- Si el personal corrige la obra social en la ficha, el snapshot y los correos siguientes la siguen.
update public.patients set insurance = 'IAPOS' where id = pg_temp.l7_id('pat_sancor');
select extensions.is(
  private.appointment_management_snapshot(pg_temp.l7_id('biz'), pg_temp.l7_id('apt_sancor'), null, now())->'insurance_instruction_notes',
  '["Orden digital de Mi IAPOS."]'::jsonb,
  '7. Si el personal corrige la obra social en la ficha, el snapshot refleja de inmediato las notas nuevas');

-- Turno conjunto: suma las notas de ambos profesionales sin repetir las iguales.
update public.patients set insurance = 'Sancor' where id = pg_temp.l7_id('pat_sancor');
insert into public.appointment_professionals(
  business_id, appointment_id, professional_id, position, is_primary, professional_name_snapshot,
  starts_at, ends_at, base_blocking_starts_at, base_blocking_ends_at, blocking_starts_at, blocking_ends_at,
  break_minutes_snapshot, ignore_break, status
)
select ap.business_id, ap.appointment_id, pg_temp.l7_id('prof_b'), ap.position + 1, false, 'Profesional B',
  ap.starts_at, ap.ends_at, ap.base_blocking_starts_at, ap.base_blocking_ends_at, ap.blocking_starts_at, ap.blocking_ends_at,
  ap.break_minutes_snapshot, ap.ignore_break, ap.status
from public.appointment_professionals ap
where ap.appointment_id = pg_temp.l7_id('apt_sancor') and ap.professional_id = pg_temp.l7_id('prof_a');

select extensions.is(
  private.appointment_management_snapshot(pg_temp.l7_id('biz'), pg_temp.l7_id('apt_sancor'), null, now())->'insurance_instruction_notes',
  '["Credencial y número de afiliado.","Requiere además token al momento de la consulta.","Traer DNI físico."]'::jsonb,
  '8. En un turno conjunto el snapshot combina notas de ambos profesionales sin duplicar');

-- claim_appointment_email_batch entrega las notas en el snapshot del correo reclamado.
select extensions.is(
  (select item->'snapshot'->'insurance_instruction_notes'
   from jsonb_array_elements(public.claim_appointment_email_batch(20, clock_timestamp())->'items') item
   where (item->'snapshot'->>'id')::uuid = pg_temp.l7_id('apt_sancor')
     and item->>'purpose' = 'booking_receipt'
   limit 1),
  '["Credencial y número de afiliado.","Requiere además token al momento de la consulta.","Traer DNI físico."]'::jsonb,
  '9. claim_appointment_email_batch entrega insurance_instruction_notes en el snapshot del comprobante');

select extensions.ok(
  not has_function_privilege('anon', 'private.appointment_insurance_instructions(uuid)', 'execute')
  and not has_function_privilege('authenticated', 'private.appointment_insurance_instructions(uuid)', 'execute')
  and not has_function_privilege('service_role', 'private.appointment_insurance_instructions(uuid)', 'execute')
  and has_function_privilege('service_role', 'public.appointment_insurance_instructions(uuid)', 'execute')
  and not has_function_privilege('anon', 'public.appointment_insurance_instructions(uuid)', 'execute')
  and not has_function_privilege('authenticated', 'public.appointment_insurance_instructions(uuid)', 'execute'),
  '10. Privilegios estrictos en private y public.appointment_insurance_instructions');

-- ============================================================================
-- 11–22. Arancel anterior al mes base (6.21)
-- ============================================================================
select extensions.is(
  (select price_quote_snapshot from public.appointments where id = pg_temp.l7_id('apt_past')),
  null::jsonb,
  '11. Un turno manual con fecha anterior al mes base se guarda sin arancel registrado (null) en lugar de fallar');

select extensions.is(
  private.resolve_service_price(
    pg_temp.l7_id('biz'), pg_temp.l7_id('svc'), array[pg_temp.l7_id('prof_a')],
    (date_trunc('month', (now() at time zone 'America/Argentina/Buenos_Aires'))::date - interval '1 day')::date
  ),
  null::jsonb,
  '12. resolve_service_price devuelve null para el mes anterior al mes base');

select extensions.is(
  public.get_public_service_price_quote(
    pg_temp.l7_id('biz'), pg_temp.l7_id('svc'), array[pg_temp.l7_id('prof_a')],
    (date_trunc('month', (now() at time zone 'America/Argentina/Buenos_Aires'))::date - interval '2 months')::date
  ),
  null::jsonb,
  '13. get_public_service_price_quote devuelve null para meses anteriores al mes base');

do $$
begin
  perform set_config('request.jwt.claim.sub', pg_temp.l7_id('owner')::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
end $$;
select extensions.is(
  public.get_staff_service_price_quote(
    pg_temp.l7_id('biz'), pg_temp.l7_id('svc'), array[pg_temp.l7_id('prof_a')],
    (date_trunc('month', (now() at time zone 'America/Argentina/Buenos_Aires'))::date - interval '15 days')::date
  ),
  null::jsonb,
  '14. get_staff_service_price_quote devuelve null para fechas anteriores al mes base');

-- Turno importado (source = 'import') anterior al mes base: entra con quote null, 0 correos y 0 señas.
do $$
declare
  v_biz uuid := pg_temp.l7_id('biz');
  v_prev timestamptz := ((date_trunc('month', (now() at time zone 'America/Argentina/Buenos_Aires'))::date - 10) + time '11:00') at time zone 'America/Argentina/Buenos_Aires';
begin
  insert into public.appointments(
    id, business_id, patient_id, service_id, professional_id,
    starts_at, ends_at, blocking_starts_at, blocking_ends_at,
    status, source, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
  ) values (
    pg_temp.l7_id('apt_import_old'), v_biz, pg_temp.l7_id('pat_none'), pg_temp.l7_id('svc'), pg_temp.l7_id('prof_a'),
    v_prev, v_prev + interval '30 minutes', v_prev, v_prev + interval '30 minutes',
    'reserved', 'import', 'Consulta con arancel', 'Profesional A', 30
  );
end $$;
select extensions.ok(
  (select price_quote_snapshot is null from public.appointments where id = pg_temp.l7_id('apt_import_old'))
  and not exists (select 1 from private.appointment_email_deliveries where appointment_id = pg_temp.l7_id('apt_import_old'))
  and not exists (select 1 from public.appointment_deposits where appointment_id = pg_temp.l7_id('apt_import_old')),
  '15. Un turno importado anterior al mes base entra sin arancel, sin correos y sin seña');

-- Seña porcentual sin monto fijo ante quote null devuelve required = false; con fijo de respaldo usa el fijo.
do $$
declare
  v_biz uuid := pg_temp.l7_id('biz');
begin
  update private.deposit_automation set enabled = true where singleton;
  insert into public.deposit_policies(
    business_id, enabled, applies_to_manual, amount_mode, percentage, fixed_amount,
    request_days, deadline_hours, min_payment_hours, auto_cancel_enabled
  ) values (
    v_biz, true, true, 'percentage', 30, null, 7, 48, 24, false
  )
  on conflict (business_id) do update
  set enabled = true, applies_to_manual = true, amount_mode = 'percentage', percentage = 30, fixed_amount = null;
end $$;
select extensions.is(
  (private.deposit_terms(pg_temp.l7_id('biz'), pg_temp.l7_id('svc'), 'manual', now() - interval '10 days', now(), null)->>'required')::boolean,
  false,
  '16. Con seña porcentual sin respaldo fijo y quote null, deposit_terms devuelve required = false');

update public.deposit_policies set fixed_amount = 12000 where business_id = pg_temp.l7_id('biz');
select extensions.is(
  (private.deposit_terms(pg_temp.l7_id('biz'), pg_temp.l7_id('svc'), 'manual', now() + interval '10 days', now(), null)->>'amount')::bigint,
  12000::bigint,
  '17. Con seña porcentual con respaldo fijo y quote null, deposit_terms cae al monto fijo de respaldo');

-- Desde el mes base en adelante el cálculo obligatorio y su huella siguen intactos.
select extensions.ok(
  (select (price_quote_snapshot->>'amount')::bigint = 40000
      and (price_quote_snapshot->>'insurance_amount')::bigint = 15000
      and length(price_quote_snapshot->>'hash') = 64
   from public.appointments where id = pg_temp.l7_id('apt_sancor'))
  or (select (price_quote_snapshot->>'amount')::bigint = 44000
      and (price_quote_snapshot->>'insurance_amount')::bigint = 17000
      and length(price_quote_snapshot->>'hash') = 64
   from public.appointments where id = pg_temp.l7_id('apt_sancor')),
  '18. Un turno desde el mes base en adelante conserva el cálculo dual de arancel y su hash vinculante');

-- Si una política tuviera base_month futuro respecto de today, ni get_public_service_price_labels ni resolve_service_price explotan.
do $$
declare
  v_next_month date := (date_trunc('month', (now() at time zone 'America/Argentina/Buenos_Aires'))::date + interval '1 month')::date;
begin
  update public.service_price_policies
  set base_month = v_next_month, first_adjustment_month = (v_next_month + interval '1 month')::date
  where business_id = pg_temp.l7_id('biz') and service_id = pg_temp.l7_id('svc');
end $$;
select extensions.lives_ok(
  format('select public.get_public_service_price_labels(%L::uuid, array[%L::uuid], array[%L::uuid])',
    pg_temp.l7_id('biz'), pg_temp.l7_id('svc'), pg_temp.l7_id('prof_a')),
  '19. get_public_service_price_labels no falla si una política tiene base_month posterior a hoy');

select extensions.is(
  (private.resolve_service_price(
    pg_temp.l7_id('biz'), pg_temp.l7_id('svc'), array[pg_temp.l7_id('prof_a')],
    (date_trunc('month', (now() at time zone 'America/Argentina/Buenos_Aires'))::date + interval '1 month')::date
  )->>'current_amount')::bigint,
  40000::bigint,
  '20. Con base_month posterior a hoy y fecha en base_month, resolve_service_price usa base_amount como current_amount sin fallar');

-- p_date nulo, > 600 meses y el calculador directo conservan PRICE_DATE_INVALID.
select extensions.throws_ok(
  format('select private.resolve_service_price(%L::uuid, %L::uuid, array[%L::uuid], null::date)',
    pg_temp.l7_id('biz'), pg_temp.l7_id('svc'), pg_temp.l7_id('prof_a')),
  'P0001', 'PRICE_DATE_INVALID',
  '21. resolve_service_price sigue rechazando p_date nulo con PRICE_DATE_INVALID');

select extensions.throws_ok(
  format($q$
    select private.calculate_policy_monthly_amount(p, (p.base_month - interval '1 month')::date)
    from public.service_price_policies p
    where p.business_id = %L::uuid and p.service_id = %L::uuid
  $q$, pg_temp.l7_id('biz'), pg_temp.l7_id('svc')),
  'P0001', 'PRICE_DATE_INVALID',
  '22. El calculador directo calculate_policy_monthly_amount conserva PRICE_DATE_INVALID para fechas anteriores al mes base');

select extensions.throws_ok(
  format('select private.resolve_service_price(%L::uuid, %L::uuid, array[%L::uuid], (date_trunc(''month'', (now() at time zone ''America/Argentina/Buenos_Aires''))::date + interval ''602 months'')::date)',
    pg_temp.l7_id('biz'), pg_temp.l7_id('svc'), pg_temp.l7_id('prof_a')),
  'P0001', 'PRICE_DATE_INVALID',
  '23. resolve_service_price sigue rechazando fechas a más de 600 meses del mes base con PRICE_DATE_INVALID');

select * from extensions.finish();
rollback;
