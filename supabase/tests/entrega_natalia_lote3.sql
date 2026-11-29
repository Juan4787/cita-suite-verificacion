-- Suite pgTAP del Lote 3 de la entrega a Natalia: P8 (precio con obra social y particular).
-- Cubre: guardado + historial + validación de `insurance_base_amount`, cotización dual en meses
-- futuros con redondeo y overrides, `insurance_base_amount = 0`, hash vinculante de ambos importes,
-- etiquetas públicas, seña por porcentaje sobre particular, reprogramación paciente/personal
-- comparando ambos importes y actualizando snapshot, exportación de datos con dos columnas,
-- permisos/aislamiento y retrocompatibilidad de vuelta atrás.
begin;

select extensions.plan(33);

create temp table lote3_ids (label text primary key, id uuid not null);
create temp table lote3_json (label text primary key, val jsonb);

create function pg_temp.l3(p_label text) returns uuid language sql as $$
  select id from lote3_ids where label = p_label
$$;

do $$
declare
  b uuid := gen_random_uuid();
  b_other uuid := gen_random_uuid();
  u_owner uuid := gen_random_uuid();
  u_admin uuid := gen_random_uuid();
  u_rec uuid := gen_random_uuid();
  u_prof uuid := gen_random_uuid();
  u_other uuid := gen_random_uuid();
  p1 uuid := gen_random_uuid();
  p2 uuid := gen_random_uuid();
  s_dual uuid := gen_random_uuid();
  s_single uuid := gen_random_uuid();
  s_unpriced uuid := gen_random_uuid();
  base_m date;
  first_m date;
begin
  insert into auth.users(id, email) values
    (u_owner, 'l3-owner-' || u_owner || '@example.test'),
    (u_admin, 'l3-admin-' || u_admin || '@example.test'),
    (u_rec, 'l3-rec-' || u_rec || '@example.test'),
    (u_prof, 'l3-prof-' || u_prof || '@example.test'),
    (u_other, 'l3-other-' || u_other || '@example.test');

  insert into public.businesses(id, name, slug, industry, timezone, is_active, public_booking_enabled, min_booking_notice_minutes, max_booking_days_ahead, allow_same_day_booking)
  values
    (b, 'Consultorio Lote 3', 'lote3-' || b::text, 'medicine', 'America/Argentina/Buenos_Aires', true, true, 0, 365, true),
    (b_other, 'Consultorio Ajeno L3', 'lote3-other-' || b_other::text, 'medicine', 'America/Argentina/Buenos_Aires', true, true, 0, 365, true);

  update public.business_subscriptions
  set commercial_access_enabled = true, is_permanent = true, subscription_status = 'active',
      paid_until = null, grace_until = null, restricted_until = null, archived_at = null
  where business_id in (b, b_other);

  update public.appointment_email_policies set require_email = false, show_reschedule = true where business_id = b;

  insert into public.business_users(business_id, user_id, role, status, accepted_at) values
    (b, u_owner, 'owner', 'active', now()),
    (b, u_admin, 'admin', 'active', now()),
    (b, u_rec, 'reception', 'active', now()),
    (b, u_prof, 'professional', 'active', now()),
    (b_other, u_other, 'owner', 'active', now());

  insert into public.professionals(id, business_id, name, is_active, is_public) values
    (p1, b, 'Dra. Principal L3', true, true),
    (p2, b, 'Dr. Segundo L3', true, true);
  insert into public.professional_users(business_id, user_id, professional_id) values (b, u_prof, p1);

  insert into public.services(id, business_id, name, duration_minutes, is_active, is_public) values
    (s_dual, b, 'Consulta dual P8', 60, true, true),
    (s_single, b, 'Consulta simple', 30, true, true),
    (s_unpriced, b, 'Consulta sin arancel', 30, true, true);

  insert into public.professional_services(business_id, professional_id, service_id) values
    (b, p1, s_dual), (b, p2, s_dual), (b, p1, s_single), (b, p1, s_unpriced);

  insert into public.availability_rules(business_id, professional_id, weekday, start_time, end_time, slot_interval_minutes, break_minutes)
  select b, prof_id, wd, '08:00', '20:00', 60, 0
  from unnest(array[p1, p2]) prof_id cross join generate_series(0, 6) wd;

  insert into lote3_ids values
    ('biz', b), ('biz_other', b_other),
    ('owner', u_owner), ('admin', u_admin), ('rec', u_rec), ('prof', u_prof), ('other', u_other),
    ('p1', p1), ('p2', p2), ('s_dual', s_dual), ('s_single', s_single), ('s_unpriced', s_unpriced);

  base_m := date_trunc('month', statement_timestamp() at time zone 'America/Argentina/Buenos_Aires')::date;
  first_m := (base_m + interval '1 month')::date;

  insert into lote3_json values
    ('base_month', to_jsonb(base_m)),
    ('first_month', to_jsonb(first_m));
end $$;

-- 1-3: Retrocompatibilidad sin insurance_base_amount (Worker Lote 2B)
do $$
declare
  bm date := (select (val #>> '{}')::date from lote3_json where label = 'base_month');
  fm date := (select (val #>> '{}')::date from lote3_json where label = 'first_month');
  q jsonb;
  lbls jsonb;
begin
  perform set_config('request.jwt.claim.sub', pg_temp.l3('owner')::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform public.save_service_price_policy(
    pg_temp.l3('biz'), pg_temp.l3('s_single'), pg_temp.l3('p1'), 0,
    jsonb_build_object(
      'base_amount', 32000, 'currency', 'ARS', 'base_month', bm, 'first_adjustment_month', fm,
      'monthly_percentage', 0, 'rounding_unit', 100, 'adjustments', '[]'::jsonb
    )
  );
  q := public.get_public_service_price_quote(pg_temp.l3('biz'), pg_temp.l3('s_single'), array[pg_temp.l3('p1')], bm + 5);
  lbls := public.get_public_service_price_labels(pg_temp.l3('biz'), array[pg_temp.l3('s_single')], array[pg_temp.l3('p1')]);
  insert into lote3_json values ('single_quote', q), ('single_labels', lbls);
end $$;

select extensions.ok(
  (select insurance_base_amount is null from public.service_price_policies where business_id = pg_temp.l3('biz') and service_id = pg_temp.l3('s_single')),
  '1. Guardar política sin insurance_base_amount conserva NULL (retrocompatible)'
);
select extensions.ok(
  (select not (val ? 'insurance_amount') and (val->>'amount') = '32000' from lote3_json where label = 'single_quote'),
  '2. Sin segundo importe, el JSON de cotización mantiene exactamente el formato previo'
);
select extensions.ok(
  (select not ((val->0) ? 'insurance_minimum') and (val->0->>'minimum') = '32000' from lote3_json where label = 'single_labels'),
  '3. Sin segundo importe, get_public_service_price_labels no agrega claves de obra social'
);

-- 4-6: Validaciones de insurance_base_amount inválido
do $$
declare
  bm date := (select (val #>> '{}')::date from lote3_json where label = 'base_month');
  fm date := (select (val #>> '{}')::date from lote3_json where label = 'first_month');
  bad jsonb;
  base_cfg jsonb := jsonb_build_object(
    'base_amount', 40000, 'currency', 'ARS', 'base_month', bm, 'first_adjustment_month', fm,
    'monthly_percentage', 5, 'rounding_unit', 1000, 'adjustments', '[]'::jsonb
  );
begin
  perform set_config('request.jwt.claim.sub', pg_temp.l3('owner')::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  foreach bad in array array[
    '{"insurance_base_amount":-1}'::jsonb,
    '{"insurance_base_amount":1500.5}'::jsonb,
    '{"insurance_base_amount":1000000000001}'::jsonb,
    '{"insurance_base_amount":"abc"}'::jsonb,
    '{"insurance_base_amount":true}'::jsonb
  ] loop
    begin
      perform public.save_service_price_policy(pg_temp.l3('biz'), pg_temp.l3('s_dual'), pg_temp.l3('p1'), 0, base_cfg || bad);
      raise exception 'EXPECTED_PRICE_CONFIGURATION_INVALID for %', bad;
    exception when others then
      if sqlerrm <> 'PRICE_CONFIGURATION_INVALID' then raise; end if;
    end;
  end loop;
end $$;
select extensions.pass('4. save_service_price_policy rechaza insurance_base_amount negativo, decimal, fuera de rango o no numérico');

-- 5-10: Política dual (40.000 particular, 15.000 obra social, 5% mensual, redondeo $1.000, override 10% mes+2)
do $$
declare
  bm date := (select (val #>> '{}')::date from lote3_json where label = 'base_month');
  fm date := (select (val #>> '{}')::date from lote3_json where label = 'first_month');
  m2 date := (bm + interval '2 months')::date;
  m3 date := (bm + interval '3 months')::date;
  cfg jsonb;
begin
  perform set_config('request.jwt.claim.sub', pg_temp.l3('owner')::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  cfg := jsonb_build_object(
    'base_amount', 40000,
    'insurance_base_amount', 15000,
    'currency', 'ARS',
    'base_month', bm,
    'first_adjustment_month', fm,
    'monthly_percentage', 5,
    'rounding_unit', 1000,
    'adjustments', jsonb_build_array(jsonb_build_object('month', m2, 'kind', 'override', 'percentage', 10))
  );
  perform public.save_service_price_policy(pg_temp.l3('biz'), pg_temp.l3('s_dual'), pg_temp.l3('p1'), 0, cfg);

  insert into lote3_json values
    ('q_m0', public.get_public_service_price_quote(pg_temp.l3('biz'), pg_temp.l3('s_dual'), array[pg_temp.l3('p1')], bm + 2)),
    ('q_m1', public.get_public_service_price_quote(pg_temp.l3('biz'), pg_temp.l3('s_dual'), array[pg_temp.l3('p1')], fm + 2)),
    ('q_m2', public.get_public_service_price_quote(pg_temp.l3('biz'), pg_temp.l3('s_dual'), array[pg_temp.l3('p1')], m2 + 2)),
    ('q_m3', public.get_public_service_price_quote(pg_temp.l3('biz'), pg_temp.l3('s_dual'), array[pg_temp.l3('p1')], m3 + 2));
end $$;

select extensions.is(
  (select jsonb_build_array(
    p.base_amount, p.insurance_base_amount,
    (v.configuration->>'base_amount')::bigint, (v.configuration->>'insurance_base_amount')::bigint
  )
  from public.service_price_policies p
  join public.service_price_policy_versions v on v.policy_id = p.id and v.revision = p.revision
  where p.business_id = pg_temp.l3('biz') and p.service_id = pg_temp.l3('s_dual') and p.professional_id = pg_temp.l3('p1')),
  '[40000, 15000, 40000, 15000]'::jsonb,
  '5. Política e historial de versiones guardan ambos importes (particular y con obra social)'
);

-- M0: 40000 / 15000 (adjusted=false)
-- M1 (+5%): 42000 / 15750 -> redondeo 1000 => 42000 / 16000
-- M2 (override +10% sobre serie exacta): 42000*1.10=46200 -> 46000; 15750*1.10=17325 -> 17000
-- M3 (+5% sobre serie exacta): 46200*1.05=48510 -> 49000; 17325*1.05=18191.25 -> 18000
select extensions.is(
  (select jsonb_build_array((val->>'amount')::bigint, (val->>'insurance_amount')::bigint, (val->>'adjusted')::boolean) from lote3_json where label = 'q_m0'),
  '[40000, 15000, false]'::jsonb,
  '6. Mes base devuelve particular 40.000, con obra social 15.000 y adjusted=false'
);
select extensions.is(
  (select jsonb_build_array((val->>'amount')::bigint, (val->>'insurance_amount')::bigint, (val->>'adjusted')::boolean) from lote3_json where label = 'q_m1'),
  '[42000, 16000, true]'::jsonb,
  '7. Mes +1 (+5%, redondeo $1.000) calcula 42.000 y 16.000 con adjusted=true'
);
select extensions.is(
  (select jsonb_build_array((val->>'amount')::bigint, (val->>'insurance_amount')::bigint) from lote3_json where label = 'q_m2'),
  '[46000, 17000]'::jsonb,
  '8. Mes +2 (override +10% sin acumular redondeo previo) calcula 46.000 y 17.000'
);
select extensions.is(
  (select jsonb_build_array((val->>'amount')::bigint, (val->>'insurance_amount')::bigint) from lote3_json where label = 'q_m3'),
  '[49000, 18000]'::jsonb,
  '9. Mes +3 (+5% sobre serie racional exacta) calcula 49.000 y 18.000'
);

-- 10: Caso borde insurance_base_amount = 0 (distinto de NULL) + etiquetas mixtas entre p1 y p2
do $$
declare
  bm date := (select (val #>> '{}')::date from lote3_json where label = 'base_month');
  fm date := (select (val #>> '{}')::date from lote3_json where label = 'first_month');
  q_zero jsonb;
  lbls_mixed jsonb;
  lbls_both jsonb;
begin
  perform set_config('request.jwt.claim.sub', pg_temp.l3('owner')::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  -- p2 sin obra social primero => insurance_mixed = true
  perform public.save_service_price_policy(
    pg_temp.l3('biz'), pg_temp.l3('s_dual'), pg_temp.l3('p2'), 0,
    jsonb_build_object(
      'base_amount', 45000, 'currency', 'ARS', 'base_month', bm, 'first_adjustment_month', fm,
      'monthly_percentage', 5, 'rounding_unit', 1000, 'adjustments', '[]'::jsonb
    )
  );
  lbls_mixed := public.get_public_service_price_labels(pg_temp.l3('biz'), array[pg_temp.l3('s_dual')], array[pg_temp.l3('p1'), pg_temp.l3('p2')]);

  -- p2 con insurance_base_amount = 0 => ambos tienen obra social, rango 0..15000
  perform public.save_service_price_policy(
    pg_temp.l3('biz'), pg_temp.l3('s_dual'), pg_temp.l3('p2'), 1,
    jsonb_build_object(
      'base_amount', 45000, 'insurance_base_amount', 0, 'currency', 'ARS', 'base_month', bm, 'first_adjustment_month', fm,
      'monthly_percentage', 5, 'rounding_unit', 1000, 'adjustments', '[]'::jsonb
    )
  );
  q_zero := public.get_public_service_price_quote(pg_temp.l3('biz'), pg_temp.l3('s_dual'), array[pg_temp.l3('p2')], fm + 2);
  lbls_both := public.get_public_service_price_labels(pg_temp.l3('biz'), array[pg_temp.l3('s_dual')], array[pg_temp.l3('p1'), pg_temp.l3('p2')]);
  insert into lote3_json values ('q_zero', q_zero), ('lbls_mixed', lbls_mixed), ('lbls_both', lbls_both);
end $$;

select extensions.is(
  (select jsonb_build_array((val->>'amount')::bigint, (val->>'insurance_amount')::bigint) from lote3_json where label = 'q_zero'),
  '[47000, 0]'::jsonb,
  '10. insurance_base_amount = 0 es válido y permanece en 0 en meses futuros'
);
select extensions.is(
  (select (val->0->>'insurance_mixed')::boolean from lote3_json where label = 'lbls_mixed'),
  true,
  '11. Si sólo un profesional tiene importe con obra social, insurance_mixed es true'
);
select extensions.is(
  (select jsonb_build_array((val->0->>'minimum')::bigint, (val->0->>'maximum')::bigint, (val->0->>'insurance_minimum')::bigint, (val->0->>'insurance_maximum')::bigint, (val->0->>'insurance_mixed')::boolean) from lote3_json where label = 'lbls_both'),
  '[40000, 45000, 0, 15000, false]'::jsonb,
  '12. get_public_service_price_labels calcula mínimos y máximos de particular y obra social'
);

-- 13-16: Hash vinculante de ambos importes en reserva pública + seña por porcentaje sobre particular
do $$
declare
  bm date := (select (val #>> '{}')::date from lote3_json where label = 'base_month');
  fm date := (select (val #>> '{}')::date from lote3_json where label = 'first_month');
  slot_m1 timestamptz;
  q_before jsonb;
  q_after jsonb;
  schema_info jsonb;
  payload jsonb;
  created record;
  dep public.appointment_deposits%rowtype;
begin
  -- Habilita seña al 50% (debe calcularse sobre particular 42.000 = 21.000, nunca sobre obra social 16.000/17.000)
  update private.deposit_automation set enabled = true;
  insert into public.deposit_policies(business_id, enabled, auto_cancel_enabled, amount_mode, fixed_amount, percentage, request_days, deadline_hours, min_payment_hours, transfer_details, applies_to_manual)
  values(pg_temp.l3('biz'), true, true, 'percentage', null, 50, 60, 48, 24, 'Alias prueba.lote3', true);

  slot_m1 := ((fm + 10)::timestamp + interval '12 hours') at time zone 'America/Argentina/Buenos_Aires';
  q_before := public.get_public_service_price_quote(pg_temp.l3('biz'), pg_temp.l3('s_dual'), array[pg_temp.l3('p1')], (slot_m1 at time zone 'America/Argentina/Buenos_Aires')::date);

  -- Edita SOLO insurance_base_amount (15.000 -> 18.000) manteniendo particular en 40.000
  perform set_config('request.jwt.claim.sub', pg_temp.l3('owner')::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform public.save_service_price_policy(
    pg_temp.l3('biz'), pg_temp.l3('s_dual'), pg_temp.l3('p1'), 1,
    jsonb_build_object(
      'base_amount', 40000, 'insurance_base_amount', 18000, 'currency', 'ARS',
      'base_month', bm, 'first_adjustment_month', fm, 'monthly_percentage', 5, 'rounding_unit', 1000, 'adjustments', '[]'::jsonb
    )
  );
  q_after := public.get_public_service_price_quote(pg_temp.l3('biz'), pg_temp.l3('s_dual'), array[pg_temp.l3('p1')], (slot_m1 at time zone 'America/Argentina/Buenos_Aires')::date);

  perform set_config('request.jwt.claim.role', 'service_role', true);
  schema_info := public.get_public_patient_booking_schema(pg_temp.l3('biz'), array[pg_temp.l3('p1')]);
  payload := jsonb_build_object(
    'business_id', pg_temp.l3('biz'), 'professional_ids', array[pg_temp.l3('p1')], 'service_id', pg_temp.l3('s_dual'),
    'starts_at', slot_m1, 'request_key', gen_random_uuid(),
    'patient_name', 'Paciente Dual Sintético', 'patient_phone_raw', '3425048299', 'patient_phone_e164', '+5493425048299',
    'phone_status', 'valid', 'schema_hash', schema_info->>'hash', 'answers', '{}'::jsonb,
    'price_quote_hash', q_before->>'hash'
  );

  begin
    perform * from public.create_public_booking_with_information(payload);
    raise exception 'EXPECTED_STALE_INSURANCE_QUOTE_REJECTION';
  exception when others then
    if sqlerrm <> 'PRICE_QUOTE_CHANGED' then raise; end if;
  end;

  -- Acepta el hash vigente y reserva
  select * into created from public.create_public_booking_with_information(payload || jsonb_build_object('price_quote_hash', q_after->>'hash'));
  select * into dep from public.appointment_deposits where appointment_id = created.id;

  insert into lote3_ids values ('apt_dual', created.id), ('pat_dual', created.patient_id);
  insert into lote3_json values
    ('q_before_ins_edit', q_before),
    ('q_after_ins_edit', q_after),
    ('slot_m1', to_jsonb(slot_m1)),
    ('dep_percentage', jsonb_build_object('amount', dep.amount, 'percentage', dep.percentage, 'reference_amount', dep.reference_amount));
end $$;

select extensions.ok(
  (select a.val->>'hash' <> b.val->>'hash' and a.val->>'amount' = b.val->>'amount' and a.val->>'insurance_amount' <> b.val->>'insurance_amount'
   from lote3_json a, lote3_json b where a.label = 'q_before_ins_edit' and b.label = 'q_after_ins_edit'),
  '13. Cambiar sólo el importe con obra social cambia el hash vinculante aunque el particular sea igual'
);
select extensions.pass('14. create_public_booking_with_information rechaza hash viejo tras editar sólo el importe con obra social');
select extensions.is(
  (select jsonb_build_array((price_quote_snapshot->>'amount')::bigint, (price_quote_snapshot->>'insurance_amount')::bigint)
   from public.appointments where id = pg_temp.l3('apt_dual')),
  '[42000, 19000]'::jsonb,
  '15. El turno guardado conserva ambos importes en price_quote_snapshot (42.000 particular y 19.000 obra social)'
);
select extensions.is(
  (select jsonb_build_array((val->>'amount')::bigint, (val->>'reference_amount')::bigint) from lote3_json where label = 'dep_percentage'),
  '[21000, 42000]'::jsonb,
  '16. Seña por porcentaje (50%) se calcula sobre el particular (42.000 -> 21.000), nunca sobre obra social'
);

-- 17-23: Reprogramación del paciente comparando ambos importes + rechazo PRICE_QUOTE_CHANGED + actualización atómica de snapshot
do $$
declare
  bm date := (select (val #>> '{}')::date from lote3_json where label = 'base_month');
  fm date := (select (val #>> '{}')::date from lote3_json where label = 'first_month');
  m2_slot timestamptz := (((bm + interval '2 months')::date + 10)::timestamp + interval '14 hours') at time zone 'America/Argentina/Buenos_Aires';
  m3_slot timestamptz := (((bm + interval '3 months')::date + 10)::timestamp + interval '14 hours') at time zone 'America/Argentina/Buenos_Aires';
  cap_token text;
  snap jsonb;
  snap_after_edit jsonb;
  avail_rev bigint;
  sem_rev text;
  res jsonb;
begin
  perform set_config('request.jwt.claim.role', 'service_role', true);
  update private.appointment_management_runtime set reschedule_enabled = true where singleton;
  cap_token := public.issue_appointment_management_capability(pg_temp.l3('biz'), pg_temp.l3('apt_dual'), 1);
  snap := private.appointment_management_snapshot(pg_temp.l3('biz'), pg_temp.l3('apt_dual'), m2_slot, clock_timestamp());
  insert into lote3_json values ('resched_snap_m2', snap), ('cap_token', to_jsonb(cap_token)), ('m2_slot', to_jsonb(m2_slot)), ('m3_slot', to_jsonb(m3_slot));

  -- Edita SOLO el importe con obra social antes de que el paciente confirme reprogramación
  perform set_config('request.jwt.claim.sub', pg_temp.l3('owner')::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform public.save_service_price_policy(
    pg_temp.l3('biz'), pg_temp.l3('s_dual'), pg_temp.l3('p1'), 2,
    jsonb_build_object(
      'base_amount', 40000, 'insurance_base_amount', 20000, 'currency', 'ARS',
      'base_month', bm, 'first_adjustment_month', fm, 'monthly_percentage', 5, 'rounding_unit', 1000, 'adjustments', '[]'::jsonb
    )
  );

  perform set_config('request.jwt.claim.role', 'service_role', true);
  select booking_availability_revision into avail_rev from public.businesses where id = pg_temp.l3('biz');
  sem_rev := private.appointment_semantic_revision(pg_temp.l3('biz'), pg_temp.l3('apt_dual'));

  -- Con el hash viejo de reprogramación debe fallar PRICE_QUOTE_CHANGED
  begin
    perform public.apply_patient_appointment_management_with_price(
      cap_token, false, gen_random_uuid(), sem_rev, 'reschedule', m2_slot, avail_rev,
      snap->'financial_terms', null, snap->'reschedule_price_quote'->>'hash'
    );
    raise exception 'EXPECTED_RESCHEDULE_PRICE_QUOTE_CHANGED';
  exception when others then
    if sqlerrm <> 'PRICE_QUOTE_CHANGED' then raise; end if;
  end;

  -- Recarga vista previa y confirma con el nuevo hash de ambos importes
  snap_after_edit := private.appointment_management_snapshot(pg_temp.l3('biz'), pg_temp.l3('apt_dual'), m2_slot, clock_timestamp());
  select booking_availability_revision into avail_rev from public.businesses where id = pg_temp.l3('biz');
  sem_rev := private.appointment_semantic_revision(pg_temp.l3('biz'), pg_temp.l3('apt_dual'));

  declare
    v_op uuid := gen_random_uuid();
    v_recovered jsonb;
  begin
    res := public.apply_patient_appointment_management_with_price(
      cap_token, false, v_op, sem_rev, 'reschedule', m2_slot, avail_rev,
      snap_after_edit->'financial_terms', null, snap_after_edit->'reschedule_price_quote'->>'hash'
    );
    v_recovered := public.recover_patient_appointment_management(
      cap_token, false, v_op, sem_rev, 'reschedule', m2_slot, avail_rev,
      snap_after_edit->'financial_terms', null
    );
    insert into lote3_json values
      ('resched_snap_m2_fresh', snap_after_edit),
      ('resched_result', res),
      ('resched_recovered', v_recovered);
  end;
end $$;

select extensions.is(
  (select jsonb_build_array(
    (val->'price_quote_snapshot'->>'amount')::bigint,
    (val->'price_quote_snapshot'->>'insurance_amount')::bigint,
    (val->'reschedule_price_quote'->>'amount')::bigint,
    (val->'reschedule_price_quote'->>'insurance_amount')::bigint
  ) from lote3_json where label = 'resched_snap_m2'),
  '[42000, 19000, 44000, 20000]'::jsonb,
  '17. Snapshot de reprogramación expone ambos importes actuales (42k/19k) y de la nueva fecha (44k/20k)'
);
select extensions.is(
  (select (val->'financial_terms'->>'quote_amount')::bigint from lote3_json where label = 'resched_snap_m2'),
  44000::bigint,
  '18. financial_terms mantiene 23 claves y usa el particular de la nueva fecha (44.000)'
);
select extensions.is(
  (select (select count(*) from jsonb_object_keys(val->'financial_terms')) from lote3_json where label = 'resched_snap_m2'),
  23::bigint,
  '19. appointment_reschedule_financial_terms preserva exactamente 23 claves JSON'
);
select extensions.pass('20. apply_patient_appointment_management_with_price rechaza PRICE_QUOTE_CHANGED si cambió sólo obra social');
select extensions.is(
  (select jsonb_build_array((price_quote_snapshot->>'amount')::bigint, (price_quote_snapshot->>'insurance_amount')::bigint)
   from public.appointments where id = pg_temp.l3('apt_dual')),
  '[44000, 22000]'::jsonb,
  '21. Al confirmar reprogramación, price_quote_snapshot se actualiza a los dos importes de la nueva fecha (44.000 y 22.000)'
);

-- 22: UPDATE casual sobre appointments NO puede alterar price_quote_snapshot
do $$
begin
  update public.appointments
  set price_quote_snapshot = '{"amount":1}'::jsonb
  where id = pg_temp.l3('apt_dual');
end $$;
select extensions.is(
  (select (price_quote_snapshot->>'amount')::bigint from public.appointments where id = pg_temp.l3('apt_dual')),
  44000::bigint,
  '22. Un UPDATE directo fuera de reprogramación sigue sin poder alterar price_quote_snapshot'
);

-- 23-24: Reprogramación desde personal + firma preservada de 9 parámetros (rollback)
do $$
declare
  m3_slot timestamptz := (select (val #>> '{}')::timestamptz from lote3_json where label = 'm3_slot');
  avail_rev bigint;
  sem_rev text;
begin
  select booking_availability_revision into avail_rev from public.businesses where id = pg_temp.l3('biz');
  sem_rev := private.appointment_semantic_revision(pg_temp.l3('biz'), pg_temp.l3('apt_dual'));
  perform public.apply_staff_appointment_management(
    pg_temp.l3('biz'), pg_temp.l3('owner'), pg_temp.l3('apt_dual'), gen_random_uuid(),
    sem_rev, 'reschedule', m3_slot, false, avail_rev, null, false
  );
end $$;
select extensions.is(
  (select jsonb_build_array((price_quote_snapshot->>'amount')::bigint, (price_quote_snapshot->>'insurance_amount')::bigint)
   from public.appointments where id = pg_temp.l3('apt_dual')),
  '[46000, 23000]'::jsonb,
  '23. Reprogramar desde personal a mes +3 actualiza price_quote_snapshot a 46.000 y 23.000'
);

-- 24-27: Permisos y aislamiento de get_staff_service_price_quote + firmas preservadas
do $$
declare
  fm date := (select (val #>> '{}')::date from lote3_json where label = 'first_month');
  q_rec jsonb;
  q_prof jsonb;
begin
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', pg_temp.l3('rec')::text, true);
  q_rec := public.get_staff_service_price_quote(pg_temp.l3('biz'), pg_temp.l3('s_dual'), array[pg_temp.l3('p1')], fm + 5);
  perform set_config('request.jwt.claim.sub', pg_temp.l3('prof')::text, true);
  q_prof := public.get_staff_service_price_quote(pg_temp.l3('biz'), pg_temp.l3('s_dual'), array[pg_temp.l3('p1')], fm + 5);
  insert into lote3_json values ('q_staff_rec', q_rec), ('q_staff_prof', q_prof);

  perform set_config('request.jwt.claim.sub', pg_temp.l3('other')::text, true);
  begin
    perform public.get_staff_service_price_quote(pg_temp.l3('biz'), pg_temp.l3('s_dual'), array[pg_temp.l3('p1')], fm + 5);
    raise exception 'EXPECTED_CROSS_TENANT_DENY';
  exception when others then
    if sqlerrm <> 'PRICE_ACCESS_DENIED' then raise; end if;
  end;
end $$;

select extensions.is(
  (select (val->>'insurance_amount')::bigint from lote3_json where label = 'q_staff_rec'),
  21000::bigint,
  '24. Recepción puede consultar get_staff_service_price_quote de su consultorio'
);
select extensions.is(
  (select (val->>'amount')::bigint from lote3_json where label = 'q_staff_prof'),
  42000::bigint,
  '25. Profesional activo puede consultar get_staff_service_price_quote de su consultorio'
);
select extensions.pass('26. Usuario de otro consultorio es rechazado por get_staff_service_price_quote (aislamiento)');
select extensions.ok(
  has_function_privilege('service_role', 'public.apply_patient_appointment_management(text,boolean,uuid,text,text,timestamptz,bigint,jsonb,bigint)', 'EXECUTE')
  and has_function_privilege('service_role', 'public.apply_patient_appointment_management_with_price(text,boolean,uuid,text,text,timestamptz,bigint,jsonb,bigint,text)', 'EXECUTE')
  and not has_function_privilege('anon', 'public.apply_patient_appointment_management_with_price(text,boolean,uuid,text,text,timestamptz,bigint,jsonb,bigint,text)', 'EXECUTE')
  and not has_function_privilege('authenticated', 'public.apply_patient_appointment_management_with_price(text,boolean,uuid,text,text,timestamptz,bigint,jsonb,bigint,text)', 'EXECUTE')
  and not has_function_privilege('anon', 'public.get_staff_service_price_quote(uuid,uuid,uuid[],date)', 'EXECUTE'),
  '27. ACL estricta: firmas preservadas y sin acceso anónimo/no autorizado'
);

-- 28-32: Exportación de datos incluye quoted_particular_amount y quoted_insurance_amount para dual, simple y sin arancel
do $$
declare
  fm date := (select (val #>> '{}')::date from lote3_json where label = 'first_month');
  apt_single uuid;
  apt_unpriced uuid;
  begin_res jsonb;
  page_res jsonb;
  r_dual jsonb;
  r_single jsonb;
  r_unpriced jsonb;
begin
  perform set_config('request.jwt.claim.role', 'service_role', true);
  insert into public.appointments(
    business_id, patient_id, professional_id, service_id, starts_at, ends_at, blocking_starts_at, blocking_ends_at,
    status, source, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
  ) values (
    pg_temp.l3('biz'), pg_temp.l3('pat_dual'), pg_temp.l3('p1'), pg_temp.l3('s_single'),
    ((fm + 11)::timestamp + interval '10 hours') at time zone 'America/Argentina/Buenos_Aires',
    ((fm + 11)::timestamp + interval '10 hours 30 minutes') at time zone 'America/Argentina/Buenos_Aires',
    ((fm + 11)::timestamp + interval '10 hours') at time zone 'America/Argentina/Buenos_Aires',
    ((fm + 11)::timestamp + interval '10 hours 30 minutes') at time zone 'America/Argentina/Buenos_Aires',
    'reserved', 'manual', 'Consulta simple', 'Dra. Principal L3', 30
  ) returning id into apt_single;

  insert into public.appointments(
    business_id, patient_id, professional_id, service_id, starts_at, ends_at, blocking_starts_at, blocking_ends_at,
    status, source, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot
  ) values (
    pg_temp.l3('biz'), pg_temp.l3('pat_dual'), pg_temp.l3('p1'), pg_temp.l3('s_unpriced'),
    ((fm + 12)::timestamp + interval '10 hours') at time zone 'America/Argentina/Buenos_Aires',
    ((fm + 12)::timestamp + interval '10 hours 30 minutes') at time zone 'America/Argentina/Buenos_Aires',
    ((fm + 12)::timestamp + interval '10 hours') at time zone 'America/Argentina/Buenos_Aires',
    ((fm + 12)::timestamp + interval '10 hours 30 minutes') at time zone 'America/Argentina/Buenos_Aires',
    'reserved', 'manual', 'Consulta sin arancel', 'Dra. Principal L3', 30
  ) returning id into apt_unpriced;

  insert into lote3_ids values ('apt_single', apt_single), ('apt_unpriced', apt_unpriced);

  begin_res := public.begin_patient_export(pg_temp.l3('owner'), pg_temp.l3('biz'), 'patient', pg_temp.l3('pat_dual'), gen_random_uuid());
  page_res := public.read_patient_export_page(pg_temp.l3('owner'), (begin_res->>'export_id')::uuid, 'appointments', null, 50);

  select item into r_dual from jsonb_array_elements(page_res->'rows') item where item->>'appointment_id' = pg_temp.l3('apt_dual')::text;
  select item into r_single from jsonb_array_elements(page_res->'rows') item where item->>'appointment_id' = apt_single::text;
  select item into r_unpriced from jsonb_array_elements(page_res->'rows') item where item->>'appointment_id' = apt_unpriced::text;

  insert into lote3_json values
    ('export_ok', to_jsonb((page_res->>'ok')::boolean)),
    ('export_dual', r_dual),
    ('export_single', r_single),
    ('export_unpriced', r_unpriced);
end $$;

select extensions.is(
  (select (val)::boolean from lote3_json where label = 'export_ok'),
  true,
  '28. read_patient_export_page devuelve ok=true para dataset appointments'
);
select extensions.is(
  (select jsonb_build_array(val->>'quoted_particular_amount', val->>'quoted_insurance_amount') from lote3_json where label = 'export_dual'),
  '["46000", "23000"]'::jsonb,
  '29. Exportación de turno dual incluye ambos aranceles (46000 y 23000)'
);
select extensions.is(
  (select jsonb_build_array(val->>'quoted_particular_amount', val->'quoted_insurance_amount') from lote3_json where label = 'export_single'),
  '["32000", null]'::jsonb,
  '30. Exportación de turno simple incluye particular (32000) y obra social null'
);
select extensions.is(
  (select jsonb_build_array(val->'quoted_particular_amount', val->'quoted_insurance_amount') from lote3_json where label = 'export_unpriced'),
  '[null, null]'::jsonb,
  '31. Exportación de turno sin política de precios devuelve ambos aranceles null'
);

-- 32: Caso borde: adjusted=true aunque sólo cambie el importe con obra social tras el redondeo
do $$
declare
  bm date := (select (val #>> '{}')::date from lote3_json where label = 'base_month');
  fm date := (select (val #>> '{}')::date from lote3_json where label = 'first_month');
  q_edge jsonb;
begin
  perform set_config('request.jwt.claim.sub', pg_temp.l3('owner')::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  -- Particular 1000 * 1.01 = 1010 -> redondeo 1000 = 1000 (no cambia)
  -- Obra social 60000 * 1.01 = 60600 -> redondeo 1000 = 61000 (sí cambia) => adjusted debe ser true
  perform public.save_service_price_policy(
    pg_temp.l3('biz'), pg_temp.l3('s_single'), pg_temp.l3('p1'), 1,
    jsonb_build_object(
      'base_amount', 1000, 'insurance_base_amount', 60000, 'currency', 'ARS',
      'base_month', bm, 'first_adjustment_month', fm, 'monthly_percentage', 1, 'rounding_unit', 1000, 'adjustments', '[]'::jsonb
    )
  );
  q_edge := public.get_public_service_price_quote(pg_temp.l3('biz'), pg_temp.l3('s_single'), array[pg_temp.l3('p1')], fm + 2);
  insert into lote3_json values ('q_edge', q_edge);
end $$;

select extensions.is(
  (select jsonb_build_array((val->>'amount')::bigint, (val->>'insurance_amount')::bigint, (val->>'adjusted')::boolean) from lote3_json where label = 'q_edge'),
  '[1000, 61000, true]'::jsonb,
  '32. adjusted es true si cualquiera de los dos importes cambia respecto del mes actual'
);
select extensions.is(
  (select (val->>'idempotent_replay')::boolean from lote3_json where label = 'resched_recovered'),
  true,
  '33. recover_patient_appointment_management recupera una reprogramación hecha con apply_patient_appointment_management_with_price'
);

select * from extensions.finish();
rollback;
