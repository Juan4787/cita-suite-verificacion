-- Pruebas pgTAP de las indicaciones por obra social (migración 20261202010000, decisión de Juan del
-- 1 de diciembre de 2026; docs/plans/implementacion-decisiones-20261201.md, lote 4 y sección 6.11).
begin;
select extensions.plan(22);

create function pg_temp.io_id(p_key text) returns uuid language sql immutable as $$
  select ('10000000-0000-4000-8000-' || lpad(abs(hashtext('io:' || p_key))::bigint::text, 12, '0'))::uuid
$$;

-- Una pregunta de obra social como la de Natalia, reducida: cuatro opciones y tres grupos.
create function pg_temp.insurance_field(p_notes jsonb) returns jsonb language sql immutable as $$
  select jsonb_build_object(
    'id', 'q_insurance', 'label', 'Obra social', 'kind', 'choice', 'required', true, 'patientField', 'insurance',
    'options', '["Particular","IAPOS","Sancor","OSPAC"]'::jsonb
  ) || case when p_notes is null then '{}'::jsonb else jsonb_build_object('optionNotes', p_notes) end
$$;

-- ============================================================================
-- 1–9. Validación del esquema
-- ============================================================================
select extensions.ok(
  private.booking_intake_schema_valid(jsonb_build_array(pg_temp.insurance_field('[
    {"text":"Orden digital, obtenida desde la app Mi IAPOS.","options":["IAPOS"]},
    {"text":"Credencial y número de afiliado.","options":["Sancor","OSPAC"]},
    {"text":"Requiere además token: enviarlo al momento de la consulta.","options":["Sancor"]}
  ]'::jsonb) - 'patientField')),
  '1. Acepta grupos de indicaciones en una pregunta de opciones, con una opción en varios grupos');
select extensions.ok(
  private.booking_intake_schema_valid(jsonb_build_array(pg_temp.insurance_field(null) - 'patientField')),
  '2. Lo que ya era válido sigue siéndolo: una pregunta de opciones sin indicaciones');
select extensions.ok(
  not private.booking_intake_schema_valid('[{"id":"q_text","label":"Texto","kind":"text","required":false,"maxLength":100,"optionNotes":[{"text":"x","options":["x"]}]}]'::jsonb),
  '3. Rechaza indicaciones en una pregunta que no es de opciones');
select extensions.ok(
  not private.booking_intake_schema_valid(jsonb_build_array(pg_temp.insurance_field('[{"text":"x","options":["Galeno"]}]'::jsonb) - 'patientField')),
  '4. Rechaza un grupo que nombra una opción que la pregunta no tiene');
select extensions.ok(
  not private.booking_intake_schema_valid(jsonb_build_array(pg_temp.insurance_field('[{"text":"   ","options":["IAPOS"]}]'::jsonb) - 'patientField')),
  '5. Rechaza un texto vacío');
select extensions.ok(
  not private.booking_intake_schema_valid(jsonb_build_array(pg_temp.insurance_field(jsonb_build_array(jsonb_build_object('text', repeat('a', 1001), 'options', '["IAPOS"]'::jsonb))) - 'patientField')),
  '6. Rechaza un texto de más de 1000 caracteres');
select extensions.ok(
  not private.booking_intake_schema_valid(jsonb_build_array(pg_temp.insurance_field('[{"text":"x","options":["IAPOS","IAPOS"]}]'::jsonb) - 'patientField')),
  '7. Rechaza una opción repetida dentro de un grupo');
select extensions.ok(
  not private.booking_intake_schema_valid(jsonb_build_array(pg_temp.insurance_field('[{"text":"x","options":["IAPOS"],"extra":1}]'::jsonb) - 'patientField'))
  and not private.booking_intake_schema_valid(jsonb_build_array(pg_temp.insurance_field('[]'::jsonb) - 'patientField')),
  '8. Rechaza datos desconocidos en un grupo y una lista de grupos vacía');
select extensions.ok(
  not private.booking_intake_schema_valid(jsonb_build_array(pg_temp.insurance_field(
    (select jsonb_agg(jsonb_build_object('text', 'g' || i, 'options', '["IAPOS"]'::jsonb)) from generate_series(1, 13) i)) - 'patientField')),
  '9. Rechaza más de 12 grupos');

-- ============================================================================
-- Datos: un consultorio con dos profesionales cuyas preguntas difieren en sus opciones.
-- ============================================================================
do $$
declare
  v_biz uuid := pg_temp.io_id('biz');
  v_owner uuid := pg_temp.io_id('owner');
  v_svc uuid := pg_temp.io_id('svc');
  v_prof_a uuid := pg_temp.io_id('prof_a');
  v_prof_b uuid := pg_temp.io_id('prof_b');
  v_wd integer;
begin
  insert into auth.users(id, email) values (v_owner, 'owner-indicaciones@cita-suite.test');
  insert into public.businesses(
    id, name, slug, industry, timezone, is_active, public_booking_enabled,
    allow_same_day_booking, min_booking_notice_minutes, max_booking_days_ahead
  ) values (
    v_biz, 'Consultorio Indicaciones', 'consultorio-indicaciones', 'medicine',
    'America/Argentina/Buenos_Aires', true, true, true, 0, 365
  );
  update public.business_subscriptions
  set commercial_access_enabled = true, is_permanent = true, subscription_status = 'active',
      paid_until = null, grace_until = null, restricted_until = null, archived_at = null
  where business_id = v_biz;
  insert into public.business_users(business_id, user_id, role, status, accepted_at)
  values (v_biz, v_owner, 'owner', 'active', now());
  insert into public.services(id, business_id, name, duration_minutes, is_active, is_public)
  values (v_svc, v_biz, 'Consulta', 30, true, true);
  insert into public.professionals(id, business_id, name, is_active, is_public) values
    (v_prof_a, v_biz, 'Profesional A', true, true),
    (v_prof_b, v_biz, 'Profesional B', true, true);
  insert into public.professional_services(business_id, professional_id, service_id) values
    (v_biz, v_prof_a, v_svc), (v_biz, v_prof_b, v_svc);
  for v_wd in 0..6 loop
    insert into public.availability_rules(
      business_id, professional_id, weekday, start_time, end_time,
      slot_interval_minutes, break_minutes, is_active, service_scope
    ) values
      (v_biz, v_prof_a, v_wd, '08:00', '20:00', 30, 0, true, 'all'),
      (v_biz, v_prof_b, v_wd, '08:00', '20:00', 30, 0, true, 'all');
  end loop;
  -- A: las cuatro opciones y tres grupos. B: sin «OSPAC», con su propio grupo para Sancor.
  insert into public.professional_booking_forms(business_id, professional_id, fields) values
    (v_biz, v_prof_a, jsonb_build_array(pg_temp.insurance_field('[
      {"text":"Orden digital, obtenida desde la app Mi IAPOS.","options":["IAPOS"]},
      {"text":"Credencial y número de afiliado.","options":["Sancor","OSPAC"]},
      {"text":"Requiere además token: enviarlo al momento de la consulta.","options":["Sancor"]}
    ]'::jsonb))),
    (v_biz, v_prof_b, jsonb_build_array(
      jsonb_build_object('id', 'q_insurance', 'label', 'Obra social', 'kind', 'choice', 'required', true, 'patientField', 'insurance',
        'options', '["Particular","IAPOS","Sancor"]'::jsonb,
        'optionNotes', '[{"text":"Credencial y número de afiliado.","options":["Sancor"]},{"text":"Llevar el último recibo.","options":["Sancor"]}]'::jsonb)));
end $$;

-- ============================================================================
-- 10–13. El formulario combinado que ve el paciente al reservar nunca lleva las indicaciones
-- ============================================================================
select extensions.ok(
  private.booking_patient_schema_valid((select fields from public.professional_booking_forms where professional_id = pg_temp.io_id('prof_a'))),
  '10. El formulario guardado de un profesional, con indicaciones, es válido');
select extensions.ok(
  not exists (select 1 from jsonb_array_elements(private.patient_booking_schema(pg_temp.io_id('biz'), array[pg_temp.io_id('prof_a')])) f where f ? 'optionNotes'),
  '11. Para un profesional, el formulario combinado no lleva indicaciones');
select extensions.lives_ok(
  format('select private.patient_booking_schema(%L::uuid, array[%L::uuid, %L::uuid])', pg_temp.io_id('biz'), pg_temp.io_id('prof_a'), pg_temp.io_id('prof_b')),
  '12. Una reserva conjunta que recorta opciones no falla por las indicaciones');
select extensions.is(
  (select f->'options' from jsonb_array_elements(private.patient_booking_schema(pg_temp.io_id('biz'), array[pg_temp.io_id('prof_a'), pg_temp.io_id('prof_b')])) f where f->>'id' = 'profile_insurance'),
  '["Particular","IAPOS","Sancor"]'::jsonb,
  '13. La reserva conjunta conserva sólo las opciones comunes, sin indicaciones');

-- ============================================================================
-- 14–20. Las indicaciones de la obra social actual del paciente
-- ============================================================================
do $$
declare
  v_biz uuid := pg_temp.io_id('biz');
  v_owner uuid := pg_temp.io_id('owner');
  v_starts timestamptz := ((now() at time zone 'America/Argentina/Buenos_Aires')::date + 10 + time '10:00') at time zone 'America/Argentina/Buenos_Aires';
  v_key text;
begin
  insert into public.patients(id, business_id, owner_id, full_name, phone, phone_e164, insurance) values
    (pg_temp.io_id('pat_sancor'), v_biz, v_owner, 'Paciente Sancor', '+5493415553001', '+5493415553001', '  sancor '),
    (pg_temp.io_id('pat_particular'), v_biz, v_owner, 'Paciente Particular', '+5493415553002', '+5493415553002', 'Particular'),
    (pg_temp.io_id('pat_none'), v_biz, v_owner, 'Paciente Sin Dato', '+5493415553003', '+5493415553003', null);
  foreach v_key in array array['sancor', 'particular', 'none'] loop
    insert into public.appointments(
      id, business_id, patient_id, service_id, professional_id,
      starts_at, ends_at, blocking_starts_at, blocking_ends_at,
      status, source, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
    ) values (
      pg_temp.io_id('apt_' || v_key), v_biz, pg_temp.io_id('pat_' || v_key), pg_temp.io_id('svc'), pg_temp.io_id('prof_a'),
      v_starts, v_starts + interval '30 minutes', v_starts, v_starts + interval '30 minutes',
      'reserved', 'manual', 'Consulta', 'Profesional A', 30
    );
    v_starts := v_starts + interval '1 hour';
  end loop;
end $$;

select extensions.is(
  public.appointment_insurance_instructions(pg_temp.io_id('apt_sancor')),
  '{"insurance":"Sancor","notes":["Credencial y número de afiliado.","Requiere además token: enviarlo al momento de la consulta."]}'::jsonb,
  '14. Muestra sólo los grupos de la obra social del paciente, en su orden, sin importar mayúsculas ni espacios');
select extensions.is(
  public.appointment_insurance_instructions(pg_temp.io_id('apt_particular')),
  '{"insurance":"Particular","notes":[]}'::jsonb,
  '15. Para «Particular», ninguna indicación de obra social');
select extensions.is(
  public.appointment_insurance_instructions(pg_temp.io_id('apt_none')),
  '{"insurance":null,"notes":[]}'::jsonb,
  '16. Sin obra social cargada, nada');

update public.patients set insurance = 'IAPOS' where id = pg_temp.io_id('pat_sancor');
select extensions.is(
  public.appointment_insurance_instructions(pg_temp.io_id('apt_sancor'))->'notes',
  '["Orden digital, obtenida desde la app Mi IAPOS."]'::jsonb,
  '17. Si el personal corrige la obra social en la ficha, el turno muestra las indicaciones de la nueva');

-- Un turno conjunto: las indicaciones de los dos profesionales, sin repetir las iguales.
update public.patients set insurance = 'Sancor' where id = pg_temp.io_id('pat_sancor');
insert into public.appointment_professionals(business_id, appointment_id, professional_id, position, is_primary, professional_name_snapshot,
  starts_at, ends_at, base_blocking_starts_at, base_blocking_ends_at, blocking_starts_at, blocking_ends_at, break_minutes_snapshot, ignore_break, status)
select ap.business_id, ap.appointment_id, pg_temp.io_id('prof_b'), ap.position + 1, false, 'Profesional B',
  ap.starts_at, ap.ends_at, ap.base_blocking_starts_at, ap.base_blocking_ends_at, ap.blocking_starts_at, ap.blocking_ends_at, ap.break_minutes_snapshot, ap.ignore_break, ap.status
from public.appointment_professionals ap where ap.appointment_id = pg_temp.io_id('apt_sancor') and ap.professional_id = pg_temp.io_id('prof_a');
select extensions.is(
  public.appointment_insurance_instructions(pg_temp.io_id('apt_sancor'))->'notes',
  '["Credencial y número de afiliado.","Requiere además token: enviarlo al momento de la consulta.","Llevar el último recibo."]'::jsonb,
  '18. En un turno conjunto suma las indicaciones de cada profesional y no repite las iguales');
select extensions.is(
  public.appointment_insurance_instructions(gen_random_uuid()),
  '{"insurance":null,"notes":[]}'::jsonb,
  '19. Un turno que no existe no devuelve nada');

-- ============================================================================
-- 20–22. Sólo la ejecuta el servidor de la app
-- ============================================================================
select extensions.ok(
  not has_function_privilege('anon', 'public.appointment_insurance_instructions(uuid)', 'execute'),
  '20. La clave anónima no la puede ejecutar');
select extensions.ok(
  not has_function_privilege('authenticated', 'public.appointment_insurance_instructions(uuid)', 'execute'),
  '21. Una sesión del personal no la puede ejecutar');
select extensions.ok(
  has_function_privilege('service_role', 'public.appointment_insurance_instructions(uuid)', 'execute'),
  '22. El servidor de la app sí');

select * from extensions.finish();
rollback;
