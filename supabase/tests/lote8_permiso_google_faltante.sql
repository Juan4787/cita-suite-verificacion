-- Lote 8 (UX-028): verifica el tipo google_permission_missing en record_patient_calendar_metric.
-- Acepta forced / not_forced, rechaza variantes inválidas, conserva tipos existentes, no altera
-- calendar_action_status ni actividad del paciente, ni expone datos personales o IDs de Google.
begin;
select extensions.plan(14);

create temporary table lote8_metric_fixture(label text primary key, value text not null);
create function pg_temp.lv(p_label text) returns text language sql as $$ select value from lote8_metric_fixture where label = p_label $$;
create function pg_temp.lid(p_label text) returns uuid language sql as $$ select pg_temp.lv(p_label)::uuid $$;

do $$
declare
  b uuid := gen_random_uuid();
  u uuid := gen_random_uuid();
  professional uuid := gen_random_uuid();
  service uuid := gen_random_uuid();
  patient uuid;
  a uuid;
  legacy_token text;
  capability_token text;
begin
  insert into auth.users(id, email) values(u, 'lote8-metric-' || u || '@example.test');
  insert into public.businesses(id, name, slug, industry, timezone)
    values(b, 'Consultorio Lote 8', 'lote8-' || replace(b::text, '-', ''), 'other', 'America/Argentina/Cordoba');
  update public.business_subscriptions
    set commercial_access_enabled = true, is_permanent = true, subscription_status = 'active',
        paid_until = null, grace_until = null, restricted_until = null, archived_at = null
    where business_id = b;
  insert into public.business_users(business_id, user_id, role, status, accepted_at)
    values(b, u, 'owner', 'active', now());
  insert into public.professionals(id, business_id, name) values(professional, b, 'Profesional Lote 8');
  insert into public.services(id, business_id, name, duration_minutes) values(service, b, 'Consulta Lote 8', 60);
  insert into public.professional_services(business_id, professional_id, service_id) values(b, professional, service);
  insert into public.patients(business_id, owner_id, full_name, email)
    values(b, u, 'Nombre Secreto Lote 8', 'secreto-lote8@example.test')
    returning id into patient;
  insert into public.appointments(
    business_id, patient_id, professional_id, service_id,
    starts_at, ends_at, status, source,
    service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
  )
  values(
    b, patient, professional, service,
    clock_timestamp() + interval '15 days', clock_timestamp() + interval '15 days 1 hour',
    'reserved', 'manual', 'Consulta Lote 8', 'Profesional Lote 8', 60
  )
  returning id, confirmation_token into a, legacy_token;

  capability_token := public.issue_appointment_management_capability(b, a, 1);

  insert into lote8_metric_fixture values
    ('business', b::text),
    ('patient', patient::text),
    ('appointment', a::text),
    ('legacy', legacy_token),
    ('capability', capability_token);
end $$;

-- 1 y 2: acepta not_forced y forced sin alterar el turno ni la ficha del paciente ni filtrar PII.
do $$
declare
  before_a jsonb;
  before_p jsonb;
  meta_not_forced jsonb;
  meta_forced jsonb;
begin
  select to_jsonb(a) into before_a from public.appointments a where id = pg_temp.lid('appointment');
  select to_jsonb(p) into before_p from public.patients p where id = pg_temp.lid('patient');

  if public.record_patient_calendar_metric(pg_temp.lv('legacy'), true, 'google_permission_missing', 'not_forced') is not true then
    raise exception 'NOT_FORCED_FAILED';
  end if;
  if public.record_patient_calendar_metric(pg_temp.lv('capability'), false, 'google_permission_missing', 'forced') is not true then
    raise exception 'FORCED_FAILED';
  end if;

  if (select to_jsonb(a) from public.appointments a where id = pg_temp.lid('appointment')) is distinct from before_a then
    raise exception 'APPOINTMENT_MUTATED';
  end if;
  if (select to_jsonb(p) from public.patients p where id = pg_temp.lid('patient')) is distinct from before_p then
    raise exception 'PATIENT_MUTATED';
  end if;

  select metadata into meta_not_forced
    from public.audit_logs
    where entity_id = pg_temp.lid('appointment')
      and action = 'appointment.google_calendar_permission_missing'
      and metadata->>'consent_mode' = 'not_forced';
  select metadata into meta_forced
    from public.audit_logs
    where entity_id = pg_temp.lid('appointment')
      and action = 'appointment.google_calendar_permission_missing'
      and metadata->>'consent_mode' = 'forced';

  if meta_not_forced is null or meta_forced is null then
    raise exception 'AUDIT_LOG_MISSING';
  end if;
  if meta_not_forced::text ilike '%secreto%' or meta_forced::text ilike '%secreto%'
    or meta_not_forced ? 'google_subject' or meta_forced ? 'google_subject'
    or meta_not_forced ? 'email' or meta_forced ? 'email'
  then
    raise exception 'PII_OR_GOOGLE_ID_LEAKED';
  end if;
end $$;
select extensions.pass('Acepta google_permission_missing (not_forced y forced) sólo en audit_logs sin PII ni cambios de cobertura/actividad');

-- 3 a 7: rechaza variantes inválidas y tipos desconocidos.
select extensions.throws_ok(
  $q$select public.record_patient_calendar_metric(pg_temp.lv('capability'), false, 'google_permission_missing', null)$q$,
  'P0001', 'CALENDAR_OBSERVATION_INVALID',
  'Rechaza variante null en google_permission_missing'
);
select extensions.throws_ok(
  $q$select public.record_patient_calendar_metric(pg_temp.lv('capability'), false, 'google_permission_missing', '')$q$,
  'P0001', 'CALENDAR_OBSERVATION_INVALID',
  'Rechaza variante vacía en google_permission_missing'
);
select extensions.throws_ok(
  $q$select public.record_patient_calendar_metric(pg_temp.lv('capability'), false, 'google_permission_missing', 'data')$q$,
  'P0001', 'CALENDAR_OBSERVATION_INVALID',
  'Rechaza variante de otro tipo en google_permission_missing'
);
select extensions.throws_ok(
  $q$select public.record_patient_calendar_metric(pg_temp.lv('capability'), false, 'otro_tipo', 'forced')$q$,
  'P0001', 'CALENDAR_OBSERVATION_INVALID',
  'Rechaza tipo de métrica desconocido'
);
select extensions.throws_ok(
  $q$select public.record_patient_calendar_metric(pg_temp.lv('capability'), false, null, null)$q$,
  'P0001', 'CALENDAR_OBSERVATION_INVALID',
  'Rechaza tipo de métrica nulo'
);

-- 8 a 10: conserva intactos los tipos previos (android_intent y maps) y sus validaciones.
select extensions.is(
  public.record_patient_calendar_metric(pg_temp.lv('capability'), false, 'android_intent', 'type'),
  true,
  'Conserva android_intent con variante válida'
);
select extensions.is(
  public.record_patient_calendar_metric(pg_temp.lv('capability'), false, 'maps', null),
  true,
  'Conserva maps sin variante'
);
select extensions.throws_ok(
  $q$select public.record_patient_calendar_metric(pg_temp.lv('capability'), false, 'maps', 'forced')$q$,
  'P0001', 'CALENDAR_OBSERVATION_INVALID',
  'Sigue rechazando variante no nula en maps'
);
select extensions.throws_ok(
  $q$select public.record_patient_calendar_metric(pg_temp.lv('capability'), false, 'android_intent', 'forced')$q$,
  'P0001', 'CALENDAR_OBSERVATION_INVALID',
  'Sigue rechazando variante inválida en android_intent'
);

-- 11 y 12: mismas comprobaciones de acceso que android_intent (rechaza turno cancelado y enlace revocado).
update public.appointments set status = 'cancelled' where id = pg_temp.lid('appointment');
select extensions.throws_ok(
  $q$select public.record_patient_calendar_metric(pg_temp.lv('capability'), false, 'google_permission_missing', 'not_forced')$q$,
  'P0001', 'APPOINTMENT_LINK_UNAVAILABLE',
  'Rechaza registrar permiso faltante en un turno cancelado'
);
update public.appointments set status = 'reserved' where id = pg_temp.lid('appointment');
update public.patients set email = 'corregido-lote8@example.test' where id = pg_temp.lid('patient');
select extensions.throws_ok(
  $q$select public.record_patient_calendar_metric(pg_temp.lv('legacy'), true, 'google_permission_missing', 'forced')$q$,
  'P0001', 'APPOINTMENT_LINK_UNAVAILABLE',
  'Rechaza un enlace revocado tras corrección de contacto'
);

-- 13 y 14: mantiene permisos estrictos (solo service_role), security definer y search_path con pg_temp al final.
select extensions.ok(
  not has_function_privilege('anon', 'public.record_patient_calendar_metric(text,boolean,text,text)', 'EXECUTE')
  and not has_function_privilege('authenticated', 'public.record_patient_calendar_metric(text,boolean,text,text)', 'EXECUTE')
  and has_function_privilege('service_role', 'public.record_patient_calendar_metric(text,boolean,text,text)', 'EXECUTE'),
  'Mantiene permisos de ejecución exclusivos para service_role'
);
select extensions.ok(
  exists(
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname = 'record_patient_calendar_metric'
      and p.prosecdef = true
      and exists(
        select 1
        from unnest(p.proconfig) setting
        where setting like 'search_path=%'
          and split_part(setting, '=', 2) ~ '^pg_catalog,[[:space:]]*pg_temp$'
      )
  ),
  'Mantiene security definer y search_path=pg_catalog, pg_temp'
);

select * from extensions.finish();
rollback;
