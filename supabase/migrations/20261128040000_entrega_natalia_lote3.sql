-- Lote 3 de la entrega a Natalia: P8 (precio con obra social y particular).
-- Retrocompatible con el Worker publicado del Lote 2B (e6057161-9ab5-4363-80f0-d499c760ee11):
-- - columna aditiva nullable `service_price_policies.insurance_base_amount`;
-- - firmas existentes (`save_service_price_policy`, `calculate_policy_monthly_amount`,
--   `get_public_service_price_quote`, `get_public_service_price_labels`,
--   `appointment_reschedule_financial_terms` con 23 claves exactas,
--   `apply_patient_appointment_management` de 9 args,
--   `apply_staff_appointment_management` de 11 args, `read_patient_export_page`) preservadas intactas;
-- - sin segundo importe, el JSON de cotización, las etiquetas, los correos y los consultorios existentes no cambian.

begin;

-- ============================================================================
-- 1. P8: Segundo importe «con obra social» en service_price_policies
-- ============================================================================

alter table public.service_price_policies
  add column if not exists insurance_base_amount bigint;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'service_price_policies_insurance_base_amount_check'
      and conrelid = 'public.service_price_policies'::regclass
  ) then
    alter table public.service_price_policies
      add constraint service_price_policies_insurance_base_amount_check
      check (insurance_base_amount is null or insurance_base_amount between 0 and 1000000000000);
  end if;
end $$;

-- ============================================================================
-- 2. P8: Guardado de política e historial con ambos importes
-- ============================================================================

create or replace function public.save_service_price_policy(
  p_business_id uuid,
  p_service_id uuid,
  p_professional_id uuid,
  p_expected_revision bigint,
  p_configuration jsonb
) returns jsonb
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare
  existing public.service_price_policies%rowtype;
  saved public.service_price_policies%rowtype;
  item jsonb;
  month_value date;
  v_raw_insurance text;
  v_insurance_num numeric;
  v_insurance_base_amount bigint := null;
  v_version_config jsonb;
begin
  if not coalesce(public.user_can_configure_price(p_business_id, p_professional_id), false)
    or not coalesce(public.business_allows_operation(p_business_id), false) then
    raise exception 'PRICE_ACCESS_DENIED';
  end if;
  perform 1 from public.businesses where id = p_business_id for update;
  if not exists(select 1 from public.services where business_id = p_business_id and id = p_service_id)
    or (p_professional_id is not null and not exists(
      select 1 from public.professional_services
      where business_id = p_business_id and service_id = p_service_id and professional_id = p_professional_id
    )) then
    raise exception 'PRICE_SCOPE_INVALID';
  end if;
  if jsonb_typeof(p_configuration) is distinct from 'object'
    or octet_length(p_configuration::text) > 32000
    or jsonb_typeof(p_configuration->'adjustments') is distinct from 'array'
    or jsonb_array_length(p_configuration->'adjustments') > 120 then
    raise exception 'PRICE_CONFIGURATION_INVALID';
  end if;
  if (p_configuration->>'base_month')::date > date_trunc('month', statement_timestamp() at time zone (select timezone from public.businesses where id = p_business_id))::date then
    raise exception 'PRICE_CONFIGURATION_INVALID';
  end if;
  if trunc((p_configuration->>'base_amount')::numeric) is distinct from (p_configuration->>'base_amount')::numeric
    or trunc((p_configuration->>'rounding_unit')::numeric) is distinct from (p_configuration->>'rounding_unit')::numeric
    or round((p_configuration->>'monthly_percentage')::numeric, 4) is distinct from (p_configuration->>'monthly_percentage')::numeric then
    raise exception 'PRICE_CONFIGURATION_INVALID';
  end if;

  if p_configuration ? 'insurance_base_amount' and p_configuration->'insurance_base_amount' <> 'null'::jsonb then
    if jsonb_typeof(p_configuration->'insurance_base_amount') not in ('number', 'string') then
      raise exception 'PRICE_CONFIGURATION_INVALID';
    end if;
    v_raw_insurance := trim(coalesce(p_configuration->>'insurance_base_amount', ''));
    if v_raw_insurance <> '' then
      begin
        v_insurance_num := v_raw_insurance::numeric;
      exception when invalid_text_representation or numeric_value_out_of_range then
        raise exception 'PRICE_CONFIGURATION_INVALID';
      end;
      if trunc(v_insurance_num) is distinct from v_insurance_num
        or v_insurance_num < 0 or v_insurance_num > 1000000000000 then
        raise exception 'PRICE_CONFIGURATION_INVALID';
      end if;
      v_insurance_base_amount := v_insurance_num::bigint;
    end if;
  end if;

  select * into existing from public.service_price_policies
  where business_id = p_business_id and service_id = p_service_id and professional_id is not distinct from p_professional_id
  for update;
  if coalesce(existing.revision, 0) is distinct from p_expected_revision then
    raise exception 'PRICE_POLICY_CHANGED';
  end if;

  insert into public.service_price_policies(
    business_id, service_id, professional_id, revision,
    base_amount, insurance_base_amount, currency,
    base_month, first_adjustment_month, monthly_percentage, rounding_unit
  )
  values(
    p_business_id, p_service_id, p_professional_id, coalesce(existing.revision, 0) + 1,
    (p_configuration->>'base_amount')::bigint, v_insurance_base_amount, p_configuration->>'currency',
    (p_configuration->>'base_month')::date, (p_configuration->>'first_adjustment_month')::date,
    (p_configuration->>'monthly_percentage')::numeric, (p_configuration->>'rounding_unit')::integer
  )
  on conflict(business_id, service_id, professional_id) do update set
    revision = excluded.revision,
    base_amount = excluded.base_amount,
    insurance_base_amount = excluded.insurance_base_amount,
    currency = excluded.currency,
    base_month = excluded.base_month,
    first_adjustment_month = excluded.first_adjustment_month,
    monthly_percentage = excluded.monthly_percentage,
    rounding_unit = excluded.rounding_unit,
    updated_at = clock_timestamp()
  returning * into saved;

  delete from public.service_price_monthly_adjustments where policy_id = saved.id;
  for item in select value from jsonb_array_elements(p_configuration->'adjustments') loop
    month_value := (item->>'month')::date;
    if round((item->>'percentage')::numeric, 4) is distinct from (item->>'percentage')::numeric
      or month_value <= saved.base_month then
      raise exception 'PRICE_CONFIGURATION_INVALID';
    end if;
    insert into public.service_price_monthly_adjustments(business_id, policy_id, month, kind, percentage)
    values(p_business_id, saved.id, month_value, item->>'kind', (item->>'percentage')::numeric);
  end loop;

  v_version_config := p_configuration || jsonb_build_object('insurance_base_amount', v_insurance_base_amount);
  insert into public.service_price_policy_versions(business_id, policy_id, revision, configuration, created_by)
  values(p_business_id, saved.id, saved.revision, v_version_config, auth.uid());

  insert into public.audit_logs(business_id, user_id, action, entity_type, entity_id, metadata)
  values(
    p_business_id, auth.uid(), 'service.price_policy_saved', 'service', p_service_id,
    jsonb_build_object(
      'policy_id', saved.id,
      'revision', saved.revision,
      'has_insurance_base_amount', v_insurance_base_amount is not null
    )
  );
  return jsonb_build_object('id', saved.id, 'revision', saved.revision);
end $$;

revoke all on function public.save_service_price_policy(uuid, uuid, uuid, bigint, jsonb) from public, anon, authenticated, service_role;
grant execute on function public.save_service_price_policy(uuid, uuid, uuid, bigint, jsonb) to authenticated;

-- ============================================================================
-- 3. P8: Cálculo mensual compartido para particular y obra social
-- ============================================================================

create or replace function private.calculate_policy_amount_for_base(
  policy public.service_price_policies,
  p_base_amount bigint,
  p_date date
) returns bigint
language plpgsql stable security definer set search_path = pg_catalog, pg_temp as $$
declare
  selected_month date;
  months integer;
  fee numeric;
  cursor_month date;
  monthly numeric;
  quoted bigint;
begin
  if p_base_amount is null or p_base_amount < 0 or p_base_amount > 1000000000000 then
    raise exception 'PRICE_AMOUNT_INVALID';
  end if;
  selected_month := date_trunc('month', p_date)::date;
  if p_date is null or selected_month < policy.base_month then
    raise exception 'PRICE_DATE_INVALID';
  end if;
  months := (extract(year from selected_month) - extract(year from policy.base_month))::integer * 12
    + (extract(month from selected_month) - extract(month from policy.base_month))::integer;
  if months > 600 then
    raise exception 'PRICE_DATE_INVALID';
  end if;
  fee := p_base_amount;
  cursor_month := policy.base_month;
  while cursor_month < selected_month loop
    cursor_month := (cursor_month + interval '1 month')::date;
    monthly := case when cursor_month < policy.first_adjustment_month then 0 else policy.monthly_percentage end;
    if cursor_month >= policy.first_adjustment_month then
      select coalesce((
        select a.percentage from public.service_price_monthly_adjustments a
        where a.policy_id = policy.id and a.kind = 'default' and a.month <= cursor_month
        order by a.month desc limit 1
      ), monthly) into monthly;
    end if;
    select coalesce((
      select a.percentage from public.service_price_monthly_adjustments a
      where a.policy_id = policy.id and a.kind = 'override' and a.month = cursor_month
    ), monthly) into monthly;
    fee := trim_scale(fee * (1 + monthly * 0.01));
    if fee > 1000000000000 then raise exception 'PRICE_AMOUNT_INVALID'; end if;
  end loop;
  quoted := ((div(fee, policy.rounding_unit) + case when mod(fee, policy.rounding_unit) * 2 >= policy.rounding_unit
    then 1 else 0 end) * policy.rounding_unit)::bigint;
  if quoted > 1000000000000 then raise exception 'PRICE_AMOUNT_INVALID'; end if;
  return quoted;
end $$;

revoke all on function private.calculate_policy_amount_for_base(public.service_price_policies, bigint, date)
  from public, anon, authenticated, service_role;

create or replace function private.calculate_policy_monthly_amount(
  policy public.service_price_policies,
  p_date date
) returns bigint
language sql stable security definer set search_path = pg_catalog, pg_temp as $$
  select private.calculate_policy_amount_for_base(policy, policy.base_amount, p_date)
$$;

revoke all on function private.calculate_policy_monthly_amount(public.service_price_policies, date)
  from public, anon, authenticated, service_role;

create or replace function private.resolve_service_price(
  p_business_id uuid,
  p_service_id uuid,
  p_professional_ids uuid[],
  p_date date
) returns jsonb
language plpgsql stable security definer set search_path = pg_catalog, pg_temp as $$
declare
  policy public.service_price_policies%rowtype;
  fee bigint;
  current_fee bigint;
  insurance_fee bigint;
  insurance_current_fee bigint;
  today date;
  quote jsonb;
  binding jsonb;
begin
  if p_date is null then raise exception 'PRICE_DATE_INVALID'; end if;
  select array_agg(distinct id order by id) into p_professional_ids from unnest(p_professional_ids) id;
  select * into policy from public.service_price_policies p
  where p.business_id = p_business_id and p.service_id = p_service_id
    and (p.professional_id is null or (cardinality(p_professional_ids) = 1 and p.professional_id = p_professional_ids[1]))
  order by (p.professional_id is not null) desc
  limit 1;
  if not found then return null; end if;

  select (statement_timestamp() at time zone timezone)::date into today
  from public.businesses where id = p_business_id;

  fee := private.calculate_policy_amount_for_base(policy, policy.base_amount, p_date);
  current_fee := private.calculate_policy_amount_for_base(policy, policy.base_amount, today);

  if policy.insurance_base_amount is null then
    -- Sin segundo importe: exactamente el mismo JSON y hash que antes de P8.
    binding := jsonb_build_object(
      'policy_id', policy.id,
      'revision', policy.revision,
      'service_id', p_service_id,
      'professional_ids', to_jsonb(p_professional_ids),
      'date', p_date,
      'amount', fee,
      'currency', policy.currency
    );
    quote := binding || jsonb_build_object(
      'base_amount', policy.base_amount,
      'current_amount', current_fee,
      'month', date_trunc('month', p_date)::date,
      'adjusted', fee <> current_fee
    );
  else
    insurance_fee := private.calculate_policy_amount_for_base(policy, policy.insurance_base_amount, p_date);
    insurance_current_fee := private.calculate_policy_amount_for_base(policy, policy.insurance_base_amount, today);
    binding := jsonb_build_object(
      'policy_id', policy.id,
      'revision', policy.revision,
      'service_id', p_service_id,
      'professional_ids', to_jsonb(p_professional_ids),
      'date', p_date,
      'amount', fee,
      'insurance_amount', insurance_fee,
      'currency', policy.currency
    );
    quote := binding || jsonb_build_object(
      'base_amount', policy.base_amount,
      'current_amount', current_fee,
      'insurance_base_amount', policy.insurance_base_amount,
      'insurance_current_amount', insurance_current_fee,
      'month', date_trunc('month', p_date)::date,
      'adjusted', (fee <> current_fee) or (insurance_fee <> insurance_current_fee)
    );
  end if;

  return quote || jsonb_build_object('hash', encode(extensions.digest(binding::text, 'sha256'), 'hex'));
end $$;

revoke all on function private.resolve_service_price(uuid, uuid, uuid[], date)
  from public, anon, authenticated, service_role;

-- ============================================================================
-- 4. P8: Etiquetas públicas del turnero + cotización autenticada para personal
-- ============================================================================

create or replace function public.get_public_service_price_labels(
  p_business_id uuid,
  p_service_ids uuid[],
  p_professional_ids uuid[]
) returns jsonb
language plpgsql stable security definer set search_path = pg_catalog, pg_temp as $$
declare
  today date;
  service record;
  professional record;
  quote jsonb;
  minimum numeric;
  maximum numeric;
  ins_minimum numeric;
  ins_maximum numeric;
  ins_missing boolean;
  currency text;
  result jsonb := '[]';
  mixed boolean;
  missing boolean;
  entry jsonb;
begin
  select (statement_timestamp() at time zone b.timezone)::date into today
  from public.businesses b where b.id = p_business_id and b.is_active and b.public_booking_enabled;
  if today is null or not public.business_allows_operation(p_business_id) then
    raise exception 'PRICE_SCOPE_INVALID';
  end if;

  for service in
    select s.id from public.services s
    where s.business_id = p_business_id and s.is_public and s.is_active
      and (coalesce(cardinality(p_service_ids), 0) = 0 or s.id = any(p_service_ids))
  loop
    minimum := null; maximum := null;
    ins_minimum := null; ins_maximum := null; ins_missing := false;
    currency := null; mixed := false; missing := false;

    for professional in
      select p.id from public.professionals p
      join public.professional_services ps on ps.professional_id = p.id and ps.business_id = p.business_id
      where p.business_id = p_business_id and ps.service_id = service.id and p.is_active and p.is_public
        and (coalesce(cardinality(p_professional_ids), 0) = 0 or p.id = any(p_professional_ids))
    loop
      quote := private.resolve_service_price(p_business_id, service.id, array[professional.id], today);
      if quote is null then
        missing := true;
      else
        if currency is not null and currency <> quote->>'currency' then mixed := true; end if;
        currency := quote->>'currency';
        minimum := least(minimum, (quote->>'amount')::numeric);
        maximum := greatest(maximum, (quote->>'amount')::numeric);
        if quote ? 'insurance_amount' and jsonb_typeof(quote->'insurance_amount') = 'number' then
          ins_minimum := least(ins_minimum, (quote->>'insurance_amount')::numeric);
          ins_maximum := greatest(ins_maximum, (quote->>'insurance_amount')::numeric);
        else
          ins_missing := true;
        end if;
      end if;
    end loop;

    if minimum is not null then
      entry := jsonb_build_object(
        'id', service.id,
        'minimum', minimum,
        'maximum', maximum,
        'currency', currency,
        'mixed', mixed or missing
      );
      if ins_minimum is not null then
        entry := entry || jsonb_build_object(
          'insurance_minimum', ins_minimum,
          'insurance_maximum', ins_maximum,
          'insurance_mixed', mixed or missing or ins_missing
        );
      end if;
      result := result || jsonb_build_array(entry);
    end if;
  end loop;
  return result;
end $$;

revoke all on function public.get_public_service_price_labels(uuid, uuid[], uuid[]) from public, anon, authenticated;
grant execute on function public.get_public_service_price_labels(uuid, uuid[], uuid[]) to service_role;

create or replace function public.get_staff_service_price_quote(
  p_business_id uuid,
  p_service_id uuid,
  p_professional_ids uuid[],
  p_date date
) returns jsonb
language plpgsql stable security definer set search_path = pg_catalog, pg_temp as $$
begin
  if auth.uid() is null
    or private.business_operation_actor(p_business_id, array['owner', 'admin', 'reception', 'professional'], auth.uid()) is null then
    raise exception 'PRICE_ACCESS_DENIED';
  end if;
  if not exists(select 1 from public.services s where s.business_id = p_business_id and s.id = p_service_id)
    or coalesce(cardinality(p_professional_ids), 0) not between 1 and 16
    or exists(
      select 1 from unnest(p_professional_ids) pid
      where not exists(
        select 1 from public.professionals p where p.business_id = p_business_id and p.id = pid
      )
    ) then
    raise exception 'PRICE_SCOPE_INVALID';
  end if;
  return private.resolve_service_price(p_business_id, p_service_id, p_professional_ids, p_date);
end $$;

revoke all on function public.get_staff_service_price_quote(uuid, uuid, uuid[], date) from public, anon, authenticated, service_role;
grant execute on function public.get_staff_service_price_quote(uuid, uuid, uuid[], date) to authenticated, service_role;

-- ============================================================================
-- 5. P8: Validación de cotización + actualización controlada al reprogramar
-- ============================================================================

create or replace function private.appointment_quote_amount(p_quote jsonb) returns bigint
language plpgsql immutable set search_path = pg_catalog, pg_temp as $$
declare
  v_amount numeric;
  v_base numeric;
  v_revision numeric;
  v_current numeric;
  v_ins numeric;
  v_ins_base numeric;
  v_ins_current numeric;
begin
  if jsonb_typeof(p_quote) is distinct from 'object'
    or jsonb_typeof(p_quote->'amount') is distinct from 'number'
    or jsonb_typeof(p_quote->'base_amount') is distinct from 'number'
    or jsonb_typeof(p_quote->'revision') is distinct from 'number'
    or jsonb_typeof(p_quote->'adjusted') is distinct from 'boolean'
    or coalesce(p_quote->>'currency', '') <> 'ARS'
    or not coalesce(p_quote->>'hash' ~* '^[0-9a-f]{64}$', false)
    or not coalesce(p_quote->>'policy_id' ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$', false)
    or not coalesce(p_quote->>'date' ~ '^\d{4}-\d{2}-\d{2}$', false)
    or not coalesce(p_quote->>'month' ~ '^\d{4}-\d{2}-\d{2}$', false) then
    return null;
  end if;
  v_amount := (p_quote->>'amount')::numeric;
  v_base := (p_quote->>'base_amount')::numeric;
  v_revision := (p_quote->>'revision')::numeric;
  if v_amount not between 0 and 1000000000000 or v_amount <> trunc(v_amount)
    or v_base not between 0 and 1000000000000 or v_base <> trunc(v_base)
    or v_revision not between 1 and 9007199254740991 or v_revision <> trunc(v_revision) then
    return null;
  end if;
  if p_quote ? 'current_amount' then
    if jsonb_typeof(p_quote->'current_amount') is distinct from 'number' then return null; end if;
    v_current := (p_quote->>'current_amount')::numeric;
    if v_current not between 0 and 1000000000000 or v_current <> trunc(v_current) then return null; end if;
  end if;
  if p_quote ? 'insurance_amount' then
    if jsonb_typeof(p_quote->'insurance_amount') is distinct from 'number' then return null; end if;
    v_ins := (p_quote->>'insurance_amount')::numeric;
    if v_ins not between 0 and 1000000000000 or v_ins <> trunc(v_ins) then return null; end if;
  end if;
  if p_quote ? 'insurance_base_amount' then
    if jsonb_typeof(p_quote->'insurance_base_amount') is distinct from 'number' then return null; end if;
    v_ins_base := (p_quote->>'insurance_base_amount')::numeric;
    if v_ins_base not between 0 and 1000000000000 or v_ins_base <> trunc(v_ins_base) then return null; end if;
  end if;
  if p_quote ? 'insurance_current_amount' then
    if jsonb_typeof(p_quote->'insurance_current_amount') is distinct from 'number' then return null; end if;
    v_ins_current := (p_quote->>'insurance_current_amount')::numeric;
    if v_ins_current not between 0 and 1000000000000 or v_ins_current <> trunc(v_ins_current) then return null; end if;
  end if;
  return v_amount::bigint;
end $$;

revoke all on function private.appointment_quote_amount(jsonb) from public, anon, authenticated, service_role;

create or replace function private.snapshot_appointment_price() returns trigger
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare
  quote jsonb;
  ids uuid[];
begin
  if tg_op = 'UPDATE' then
    if old.price_quote_snapshot is not null
      and (new.service_id <> old.service_id or new.professional_id <> old.professional_id) then
      raise exception 'APPOINTMENT_PRICE_REVIEW_REQUIRED';
    end if;
    if current_setting('cita.allow_reschedule_price_update', true) = new.id::text
      and new.starts_at is distinct from old.starts_at then
      return new;
    end if;
    new.price_quote_snapshot := old.price_quote_snapshot;
    return new;
  end if;
  perform 1 from public.businesses where id = new.business_id for share;
  ids := coalesce(nullif(current_setting('cita.booking_professional_ids', true), '')::uuid[], array[new.professional_id]);
  quote := private.resolve_service_price(
    new.business_id, new.service_id, ids,
    (new.starts_at at time zone (select timezone from public.businesses where id = new.business_id))::date
  );
  if quote is not null and new.source = 'public_booking'
    and quote->>'hash' is distinct from current_setting('cita.booking_price_quote_hash', true) then
    raise exception 'PRICE_QUOTE_CHANGED';
  end if;
  new.price_quote_snapshot := quote;
  return new;
end $$;

revoke all on function private.snapshot_appointment_price() from public, anon, authenticated, service_role;

-- ============================================================================
-- 6. P8: Reprogramación (términos financieros, actualización de arancel, snapshot)
-- ============================================================================

create or replace function private.appointment_reschedule_financial_terms(
  p_business_id uuid,
  p_appointment_id uuid,
  p_starts_at timestamptz,
  p_from timestamptz
) returns jsonb
language plpgsql stable security definer set search_path = pg_catalog, pg_temp as $$
declare
  a public.appointments;
  m public.appointment_management_states;
  d public.appointment_deposits;
  r public.appointment_deposit_requirements;
  basis public.appointment_deposit_requirements;
  dp public.deposit_policies;
  preferences public.appointment_email_policies;
  v_kind text := 'none';
  v_reason text;
  v_amount bigint;
  v_base bigint;
  v_quote bigint;
  v_effective_quote jsonb;
  v_target_quote jsonb := null;
  v_prof_ids uuid[];
  v_credit numeric := 0;
  v_forfeit bigint := 0;
  v_previous bigint := 0;
  v_disposition text := 'none';
  v_enabled boolean;
  v_has_current boolean;
  v_has_projection boolean;
  v_has_basis boolean;
  v_patient_exempt boolean := false;
  v_request_days integer;
  v_deadline_hours integer;
  v_min_payment_hours integer;
  v_late_booking_payment_hours integer;
  v_timezone text;
  v_request_from timestamptz;
  v_due_at timestamptz;
  v_auto_cancel boolean := false;
  v_last_minute boolean := false;
  v_p4_active boolean := false;
  v_new_terms jsonb;
  schedule record;
begin
  if p_starts_at is null or p_from is null or not isfinite(p_starts_at) or not isfinite(p_from) or p_starts_at <= p_from then
    raise exception 'APPOINTMENT_RESCHEDULE_TIME_INVALID';
  end if;
  select * into a from public.appointments where business_id = p_business_id and id = p_appointment_id;
  if not found then raise exception 'APPOINTMENT_LINK_UNAVAILABLE'; end if;
  if a.status not in ('reserved', 'confirmed', 'reschedule_requested') or a.starts_at <= p_from then
    raise exception 'APPOINTMENT_CANNOT_RESCHEDULE';
  end if;
  select * into m from public.appointment_management_states where business_id = p_business_id and appointment_id = p_appointment_id;
  if not found then raise exception 'APPOINTMENT_LINK_UNAVAILABLE'; end if;
  select * into preferences from public.appointment_email_policies where business_id = p_business_id;
  if not found then raise exception 'APPOINTMENT_FINANCIAL_STATE_INVALID'; end if;
  select * into d from public.appointment_deposits where business_id = p_business_id and appointment_id = p_appointment_id;
  v_has_projection := found;
  select * into r from public.appointment_deposit_requirements
  where business_id = p_business_id and appointment_id = p_appointment_id and is_current;
  v_has_current := found;
  if v_has_projection is distinct from v_has_current then raise exception 'APPOINTMENT_FINANCIAL_STATE_INVALID'; end if;
  if v_has_current and (r.status, r.amount, r.patient_id) is distinct from (d.status, d.amount, a.patient_id) then
    raise exception 'APPOINTMENT_FINANCIAL_STATE_INVALID';
  end if;
  select * into basis from public.appointment_deposit_requirements
  where business_id = p_business_id and appointment_id = p_appointment_id and patient_id = a.patient_id order by ordinal desc limit 1;
  v_has_basis := found;
  if v_has_current then basis := r; end if;
  if v_has_basis then v_base := basis.base_amount; end if;
  select coalesce(sum(coalesce(actual_paid_amount, amount)), 0) into v_credit
  from public.appointment_deposit_requirements
  where business_id = p_business_id and appointment_id = p_appointment_id and patient_id = a.patient_id and status = 'paid' and allocation = 'applied';
  select * into dp from public.deposit_policies where business_id = p_business_id;
  select enabled into v_enabled from private.deposit_automation where singleton;
  select timezone into v_timezone from public.businesses where id = p_business_id;
  select coalesce(pt.exempt_from_deposit_auto_cancel, false) into v_patient_exempt
  from public.patients pt where pt.business_id = p_business_id and pt.id = a.patient_id;

  -- Al reprogramar un turno con arancel registrado, evalúa el arancel para la nueva fecha
  -- (con respaldo en el snapshot original si la política ya no existe).
  v_effective_quote := a.price_quote_snapshot;
  if p_starts_at <> a.starts_at and a.price_quote_snapshot is not null then
    select coalesce(array_agg(ap.professional_id order by ap.professional_id), array[a.professional_id])
    into v_prof_ids
    from public.appointment_professionals ap
    where ap.business_id = p_business_id and ap.appointment_id = p_appointment_id;
    begin
      v_target_quote := private.resolve_service_price(
        p_business_id, a.service_id, v_prof_ids, (p_starts_at at time zone v_timezone)::date
      );
    exception when others then
      v_target_quote := null;
    end;
    if v_target_quote is not null then
      v_effective_quote := v_target_quote;
    end if;
  end if;
  v_quote := private.appointment_quote_amount(v_effective_quote);
  v_p4_active := dp.deposit_credit_cutoff_hours is not null;

  if v_has_basis then
    if v_enabled is not true then v_reason := 'deposit_automation_paused';
    elsif exists(
      select 1 from public.appointment_deposit_requirements
      where business_id = p_business_id and appointment_id = p_appointment_id and patient_id = a.patient_id
        and status = 'paid' and allocation = 'unresolved'
    ) then v_reason := 'payment_unresolved';
    elsif v_has_current and d.status = 'pending' and dp.enabled is not true then v_reason := 'policy_change_pending';
    end if;
  end if;

  <<decision>>
  begin
    if p_starts_at = a.starts_at then
      v_kind := 'unchanged';
      if v_has_current and d.status = 'pending' then
        v_amount := d.amount; v_request_from := d.request_from; v_due_at := d.due_at;
        v_auto_cancel := not coalesce(v_patient_exempt, false) and d.patient_payment_notice_at is null
          and d.auto_cancel and coalesce(dp.auto_cancel_enabled, false) and coalesce(v_enabled, false);
      end if;
      exit decision;
    end if;
    if not v_has_basis then exit decision; end if;
    if v_reason is not null then v_kind := 'unavailable'; exit decision; end if;
    if v_has_current and d.status = 'pending' then
      v_kind := 'reuse_pending'; v_amount := d.amount; exit decision;
    end if;

    if v_p4_active then
      if v_has_current and r.status = 'paid' and r.allocation = 'applied' then
        v_previous := coalesce(r.actual_paid_amount, r.amount);
        if (a.starts_at - p_from) >= make_interval(hours => dp.deposit_credit_cutoff_hours) then
          v_disposition := 'credit';
          v_kind := 'none';
          v_amount := null;
        elsif m.terms_acknowledged and dp.enabled is true then
          v_disposition := 'forfeit';
          v_forfeit := v_previous;
          v_credit := greatest(v_credit - v_forfeit, 0);
          v_new_terms := private.deposit_terms(p_business_id, a.service_id, a.source, p_starts_at, p_from, v_effective_quote);
          if (v_new_terms->>'required')::boolean is true then
            v_base := (v_new_terms->>'amount')::bigint;
            v_amount := v_base;
            if v_quote is not null then v_amount := least(v_base, greatest(v_quote - v_credit, 0))::bigint; end if;
            if v_amount > 0 then v_kind := 'new_requirement'; else v_amount := null; end if;
          end if;
        else
          v_disposition := 'credit';
        end if;
      end if;
    else
      if v_has_current and r.status = 'paid' and r.allocation = 'applied' then
        v_previous := coalesce(r.actual_paid_amount, r.amount);
        v_disposition := case
          when m.terms_acknowledged and dp.enabled is true
            and m.previous_deposit_disposition = 'forfeit' and preferences.previous_deposit_disposition = 'forfeit' then 'forfeit'
          else 'credit'
        end;
        if v_disposition = 'forfeit' then v_forfeit := v_previous; v_credit := greatest(v_credit - v_forfeit, 0); end if;
      end if;
      if m.terms_acknowledged and dp.enabled is true then
        if m.require_deposit_on_reschedule and preferences.require_deposit_on_reschedule then
          v_amount := v_base;
          if v_quote is not null then v_amount := least(v_base, greatest(v_quote - v_credit, 0))::bigint; end if;
          if v_amount > 0 then v_kind := 'new_requirement'; else v_amount := null; end if;
        end if;
      end if;
    end if;
  end decision;

  if v_kind in ('reuse_pending', 'new_requirement') then
    if v_p4_active and v_kind = 'new_requirement' and v_new_terms is not null then
      v_request_days := (v_new_terms->>'request_days')::integer;
      v_deadline_hours := (v_new_terms->>'deadline_hours')::integer;
      v_min_payment_hours := (v_new_terms->>'min_payment_hours')::integer;
      v_late_booking_payment_hours := (v_new_terms->>'late_booking_payment_hours')::integer;
    else
      begin
        v_request_days := (basis.terms_snapshot->>'request_days')::integer;
        v_deadline_hours := (basis.terms_snapshot->>'deadline_hours')::integer;
        v_min_payment_hours := (basis.terms_snapshot->>'min_payment_hours')::integer;
        v_late_booking_payment_hours := (basis.terms_snapshot->>'late_booking_payment_hours')::integer;
      exception when invalid_text_representation or numeric_value_out_of_range then
        raise exception 'APPOINTMENT_FINANCIAL_STATE_INVALID';
      end;
    end if;
    if v_request_days is null or v_request_days not between 1 and 60
      or v_deadline_hours is null or v_deadline_hours not between 1 and 720
      or v_min_payment_hours is null or v_min_payment_hours not between 0 and 168
      or (v_late_booking_payment_hours is not null and v_late_booking_payment_hours not between 1 and 168) then
      raise exception 'APPOINTMENT_FINANCIAL_STATE_INVALID';
    end if;
    select * into schedule from private.deposit_schedule(
      p_starts_at, p_from, v_timezone, v_request_days, v_deadline_hours, v_min_payment_hours, v_late_booking_payment_hours
    );
    v_request_from := schedule.request_from; v_due_at := schedule.due_at;
    v_last_minute := not schedule.auto_cancel;
    v_auto_cancel := not coalesce(v_patient_exempt, false) and schedule.auto_cancel and dp.auto_cancel_enabled
      and (v_kind = 'new_requirement' or d.auto_cancel or d.auto_cancel_suppressed_by_payment_notice);
  end if;

  -- Exactamente las mismas 23 claves JSON para compatibilidad estricta de parser y reversión.
  return jsonb_build_object(
    'kind', v_kind,
    'unavailable_reason', v_reason,
    'required', v_amount is not null,
    'amount', v_amount::text,
    'base_amount', v_base::text,
    'currency', 'ARS',
    'previous_applicable_payment_amount', v_previous::text,
    'previous_payment_disposition', v_disposition,
    'forfeit_amount', v_forfeit::text,
    'credit_amount', v_credit::text,
    'quote_amount', v_quote::text,
    'quote_remainder', case when v_quote is not null then greatest(v_quote - v_credit, 0)::text end,
    'request_from', to_char(v_request_from at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
    'due_at', to_char(v_due_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
    'auto_cancel', v_auto_cancel,
    'last_minute', v_last_minute,
    'terms_informed', m.terms_acknowledged,
    'current_deposit_status', d.status,
    'current_deposit_amount', d.amount::text,
    'current_payment_allocation', r.allocation,
    'request_days', v_request_days,
    'deadline_hours', v_deadline_hours,
    'min_payment_hours', v_min_payment_hours
  );
end $$;

revoke all on function private.appointment_reschedule_financial_terms(uuid, uuid, timestamptz, timestamptz)
  from public, anon, authenticated, service_role;

create or replace function private.apply_patient_appointment_management_core(
  p_token text,
  p_legacy boolean,
  p_operation_id uuid,
  p_expected_revision text,
  p_action text,
  p_starts_at timestamptz,
  p_availability_revision bigint,
  p_financial_terms jsonb,
  p_integration_revision bigint,
  p_expected_reschedule_price_hash text
) returns jsonb
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare
  access jsonb; locked_access jsonb; a public.appointments; before_a public.appointments;
  b public.businesses; s public.services; context public.appointment_booking_contexts; integration public.booking_integrations;
  d public.appointment_deposits; r public.appointment_deposit_requirements; basis public.appointment_deposit_requirements;
  v_email_policy public.appointment_email_policies; dp public.deposit_policies;
  prior private.appointment_management_operations; v_business uuid; v_appointment uuid; v_now timestamptz;
  v_fingerprint text; v_result jsonb; v_terms jsonb; v_scope jsonb; v_requirement uuid; v_revision bigint; v_teams uuid[]; v_locked_teams uuid[];
  v_professional uuid; v_ends_at timestamptz; v_status text; v_changed boolean := true; v_kind text;
  v_projection_revision bigint; v_snapshot jsonb; v_has_projection boolean; v_has_current boolean; v_previous_disposition text;
  v_patient_exempt boolean := false; v_late_hours integer; v_suppressed_by_exemption boolean := false;
  v_keep_paid_under_p4 boolean := false; v_paid_real bigint; v_new_amount bigint; v_diff_note text;
  v_target_quote jsonb := null;
  v_reschedule_price_hash text := nullif(trim(coalesce(p_expected_reschedule_price_hash, '')), '');
begin
  if p_legacy is null or p_operation_id is null or not coalesce(p_expected_revision ~ '^[0-9a-f]{64}$', false)
    or not coalesce(p_action in ('cancel', 'reschedule', 'confirm'), false) then raise exception 'APPOINTMENT_MANAGEMENT_CHANGED'; end if;
  if p_action <> 'reschedule' and (p_starts_at is not null or p_availability_revision is not null or p_financial_terms is not null or p_integration_revision is not null or v_reschedule_price_hash is not null) then
    raise exception 'APPOINTMENT_MANAGEMENT_CHANGED'; end if;
  if p_action = 'reschedule' and (p_starts_at is null or not isfinite(p_starts_at)) then raise exception 'APPOINTMENT_RESCHEDULE_TIME_INVALID'; end if;
  if p_financial_terms is not null and (jsonb_typeof(p_financial_terms) <> 'object' or octet_length(p_financial_terms::text) > 8192) then
    raise exception 'APPOINTMENT_FINANCIAL_TERMS_CHANGED'; end if;
  if v_reschedule_price_hash is not null and not coalesce(v_reschedule_price_hash ~* '^[0-9a-f]{64}$', false) then
    raise exception 'PRICE_QUOTE_CHANGED'; end if;

  access := public.resolve_appointment_management_access(p_token, p_legacy);
  v_business := (access->>'business_id')::uuid; v_appointment := (access->>'appointment_id')::uuid;
  perform pg_advisory_xact_lock(hashtextextended('appointment-management-operation:' || v_business::text || ':' || p_operation_id::text, 0));
  if p_action = 'reschedule' then
    select * into b from public.businesses where id = v_business for share;
    perform 1 from public.business_subscriptions where business_id = v_business for share;
    perform pg_advisory_xact_lock_shared(hashtextextended('cita-suite:deposit-automation-configuration', 0));
    select * into dp from public.deposit_policies where business_id = v_business for share;
    select * into v_email_policy from public.appointment_email_policies where business_id = v_business for share;
    perform 1 from private.appointment_management_runtime where singleton for share;
    select array_agg(professional_id order by professional_id) into v_teams from public.appointment_professionals
      where business_id = v_business and appointment_id = v_appointment;
    for v_professional in select unnest(v_teams) loop
      perform pg_advisory_xact_lock(hashtextextended(v_business::text || ':' || v_professional::text, 0));
    end loop;
  elsif p_action = 'cancel' then
    select * into v_email_policy from public.appointment_email_policies where business_id = v_business for share;
    select * into dp from public.deposit_policies where business_id = v_business for share;
  end if;
  select * into a from public.appointments where business_id = v_business and id = v_appointment for no key update;
  if not found then raise exception 'APPOINTMENT_LINK_UNAVAILABLE'; end if;
  locked_access := public.resolve_appointment_management_access(p_token, p_legacy);
  if (locked_access->>'business_id', locked_access->>'appointment_id') is distinct from (v_business::text, v_appointment::text) then
    raise exception 'APPOINTMENT_LINK_UNAVAILABLE'; end if;

  v_fingerprint := private.patient_management_request_fingerprint(p_action, a.id, a.patient_id, (locked_access->>'generation')::bigint,
    p_expected_revision, p_starts_at, p_availability_revision, p_financial_terms, p_integration_revision);

  select * into prior from private.appointment_management_operations where business_id = v_business and operation_id = p_operation_id;
  if found then
    if prior.appointment_id is distinct from a.id or prior.request_fingerprint is distinct from v_fingerprint
      or prior.origin <> 'patient' or prior.action <> p_action then raise exception 'APPOINTMENT_OPERATION_CONFLICT'; end if;
    return prior.result || jsonb_build_object('idempotent_replay', true);
  end if;
  if private.appointment_semantic_revision(v_business, a.id) is distinct from p_expected_revision then
    raise exception 'APPOINTMENT_MANAGEMENT_CHANGED'; end if;
  v_now := clock_timestamp(); before_a := a;

  if p_action = 'cancel' then
    if a.status not in ('reserved', 'confirmed', 'reschedule_requested') or a.starts_at <= v_now then raise exception 'APPOINTMENT_CANNOT_CANCEL'; end if;
    if not private.appointment_self_management_open(a.starts_at, v_email_policy.self_management_cutoff_hours, v_now) then
      raise exception 'APPOINTMENT_SELF_MANAGEMENT_WINDOW_CLOSED';
    end if;
    update public.appointments set status = 'cancelled', cancelled_at = v_now, cancelled_by_user_id = null,
      cancelled_reason = 'Cancelado por el paciente', calendar_sequence = a.calendar_sequence + 1,
      calendar_update_required_at = case when a.calendar_action_count > 0 then v_now end,
      updated_by_user_id = null, updated_at = v_now where business_id = v_business and id = a.id returning * into a;
  elsif p_action = 'confirm' then
    if a.starts_at <= v_now or a.status <> 'reserved' then raise exception 'APPOINTMENT_CANNOT_CONFIRM'; end if;
    if exists(select 1 from public.appointment_deposits where business_id = v_business and appointment_id = a.id and status = 'pending') then
      raise exception 'APPOINTMENT_DEPOSIT_PENDING'; end if;
    if not exists(select 1 from public.businesses where id = v_business and is_active) or not private.appointment_business_allows_operation_at(v_business, v_now) then
      raise exception 'APPOINTMENT_CANNOT_CONFIRM'; end if;
    update public.appointments set status = 'confirmed', confirmed_at = v_now, updated_by_user_id = null, updated_at = v_now
      where business_id = v_business and id = a.id returning * into a;
  else
    if a.status not in ('reserved', 'confirmed', 'reschedule_requested') or a.starts_at <= v_now then raise exception 'APPOINTMENT_CANNOT_RESCHEDULE'; end if;
    if not private.appointment_self_management_open(a.starts_at, v_email_policy.self_management_cutoff_hours, v_now) then
      raise exception 'APPOINTMENT_SELF_MANAGEMENT_WINDOW_CLOSED';
    end if;
    if p_starts_at = a.starts_at then v_changed := false;
    else
      if p_availability_revision is null or p_availability_revision is distinct from
        (select booking_availability_revision from public.businesses where id = v_business) then raise exception 'APPOINTMENT_AVAILABILITY_CHANGED'; end if;
      v_now := clock_timestamp();
      if not private.appointment_self_management_open(a.starts_at, v_email_policy.self_management_cutoff_hours, v_now) then
        raise exception 'APPOINTMENT_SELF_MANAGEMENT_WINDOW_CLOSED';
      end if;
      if p_starts_at < v_now + make_interval(mins => b.min_booking_notice_minutes) or p_starts_at <= v_now
        or (not b.allow_same_day_booking and (p_starts_at at time zone b.timezone)::date <= (v_now at time zone b.timezone)::date)
        or (p_starts_at at time zone b.timezone)::date > ((v_now at time zone b.timezone)::date + least(greatest(b.max_booking_days_ahead, 1), 365)) then
        raise exception 'APPOINTMENT_RESCHEDULE_TIME_INVALID'; end if;
      select * into s from public.services where business_id = v_business and id = a.service_id and is_active and is_public;
      if not found then raise exception 'APPOINTMENT_RESCHEDULE_UNAVAILABLE'; end if;
      select array_agg(professional_id order by professional_id) into v_locked_teams from public.appointment_professionals where business_id = v_business and appointment_id = a.id;
      if v_teams is distinct from v_locked_teams then raise exception 'APPOINTMENT_RESCHEDULE_UNAVAILABLE'; end if;
      select * into context from public.appointment_booking_contexts where business_id = v_business and appointment_id = a.id;
      if found then
        begin
          select * into integration from public.booking_integrations where business_id = v_business and id = context.integration_id for share nowait;
        exception when lock_not_available then raise exception 'APPOINTMENT_AVAILABILITY_CHANGED'; end;
        if integration.id is null then raise exception 'APPOINTMENT_RESCHEDULE_UNAVAILABLE'; end if;
        if p_integration_revision is distinct from integration.revision then raise exception 'APPOINTMENT_AVAILABILITY_CHANGED'; end if;
      elsif p_integration_revision is not null then raise exception 'APPOINTMENT_AVAILABILITY_CHANGED';
      end if;
      v_scope := private.appointment_reschedule_scope(v_business, a.id, v_now);
      if (v_scope->>'can_select')::boolean is not true then raise exception 'APPOINTMENT_RESCHEDULE_UNAVAILABLE'; end if;

      -- P8: compara ambos importes (particular y con obra social) antes de confirmar reprogramación.
      begin
        v_target_quote := private.resolve_service_price(
          v_business, a.service_id, v_teams, (p_starts_at at time zone b.timezone)::date
        );
      exception when others then
        v_target_quote := null;
      end;
      if v_reschedule_price_hash is not null then
        if v_target_quote is null or (v_target_quote->>'hash') is distinct from v_reschedule_price_hash then
          raise exception 'PRICE_QUOTE_CHANGED';
        end if;
      elsif p_expected_reschedule_price_hash is not null and v_target_quote is not null then
        -- El cliente vio sin arancel (cadena vacía) pero mientras tanto se agregó una política de precios.
        raise exception 'PRICE_QUOTE_CHANGED';
      end if;

      v_ends_at := p_starts_at + make_interval(mins => s.duration_minutes);
      v_terms := private.appointment_reschedule_financial_terms(v_business, a.id, p_starts_at, v_now);
      if v_terms->>'unavailable_reason' is not null or v_terms->>'kind' = 'unavailable' then raise exception 'APPOINTMENT_RESCHEDULE_UNAVAILABLE'; end if;
      if p_financial_terms is null
        or (select count(*) from jsonb_object_keys(p_financial_terms)) <> 23
        or not (p_financial_terms ? 'due_at')
        or not (p_financial_terms ? 'request_from')
        or (v_terms - 'due_at' - 'request_from') is distinct from (p_financial_terms - 'due_at' - 'request_from') then
        raise exception 'APPOINTMENT_FINANCIAL_TERMS_CHANGED';
      end if;
      if v_terms->'due_at' is distinct from p_financial_terms->'due_at'
        or v_terms->'request_from' is distinct from p_financial_terms->'request_from' then
        begin
          if dp.late_booking_payment_hours is null
            or v_terms->>'due_at' is null or p_financial_terms->>'due_at' is null
            or v_terms->>'request_from' is null or p_financial_terms->>'request_from' is null
            or (v_terms->>'due_at')::timestamptz < (p_financial_terms->>'due_at')::timestamptz
            or (v_terms->>'due_at')::timestamptz > (p_financial_terms->>'due_at')::timestamptz + interval '15 minutes'
            or (v_terms->>'request_from')::timestamptz < (p_financial_terms->>'request_from')::timestamptz
            or (v_terms->>'request_from')::timestamptz > (p_financial_terms->>'request_from')::timestamptz + interval '15 minutes' then
            raise exception 'APPOINTMENT_FINANCIAL_TERMS_CHANGED';
          end if;
        exception when invalid_text_representation or datetime_field_overflow then
          raise exception 'APPOINTMENT_FINANCIAL_TERMS_CHANGED';
        end;
      end if;
      select * into d from public.appointment_deposits where business_id = v_business and appointment_id = a.id for update;
      v_has_projection := found;
      select * into r from public.appointment_deposit_requirements where business_id = v_business and appointment_id = a.id and is_current for update;
      v_has_current := found;
      select * into basis from public.appointment_deposit_requirements where business_id = v_business and appointment_id = a.id and patient_id = a.patient_id order by ordinal desc limit 1;
      if v_has_current then basis := r; end if;
      v_kind := v_terms->>'kind';
      v_previous_disposition := v_terms->>'previous_payment_disposition';
      v_keep_paid_under_p4 := dp.deposit_credit_cutoff_hours is not null
        and v_has_current and r.status = 'paid' and r.allocation = 'applied'
        and v_kind = 'none' and v_previous_disposition = 'credit';

      if v_kind <> 'reuse_pending' and v_has_current and not v_keep_paid_under_p4 then
        update public.appointment_deposit_requirements set is_current = false,
          allocation = case when v_previous_disposition = 'forfeit' then 'forfeited' else allocation end, updated_at = v_now where id = r.id;
        insert into public.appointment_deposit_events(business_id, appointment_id, requirement_id, event_type, amount, metadata)
        values(v_business, a.id, r.id, case when v_previous_disposition = 'forfeit' then 'payment_forfeited'
          when v_previous_disposition = 'credit' then 'payment_applied' else 'requirement_updated' end,
          case when v_previous_disposition in ('forfeit', 'credit') then coalesce(r.actual_paid_amount, r.amount) else 0 end,
          jsonb_build_object('origin', 'patient', 'operation_id', p_operation_id, 'reason', 'rescheduled', 'closed', true));
        if v_kind <> 'new_requirement' then delete from public.appointment_deposits where business_id = v_business and appointment_id = a.id; end if;
      end if;

      v_status := case when v_kind in ('reuse_pending', 'new_requirement') then 'reserved'
        when v_keep_paid_under_p4 then 'confirmed'
        when a.status = 'confirmed' then 'confirmed' else 'reserved' end;

      if v_target_quote is not null then
        perform set_config('cita.allow_reschedule_price_update', a.id::text, true);
      end if;
      update public.appointments set starts_at = p_starts_at, ends_at = v_ends_at, status = v_status,
        confirmed_at = case when v_status = 'confirmed' then coalesce(a.confirmed_at, v_now) end, reschedule_requested_at = null, reminder_due_at = null,
        price_quote_snapshot = coalesce(v_target_quote, a.price_quote_snapshot),
        calendar_sequence = a.calendar_sequence + 1, calendar_update_required_at = case when a.calendar_action_count > 0 then v_now end,
        ignore_break = false, updated_by_user_id = null, updated_at = v_now where business_id = v_business and id = a.id returning * into a;
      if v_target_quote is not null then
        perform set_config('cita.allow_reschedule_price_update', '', true);
      end if;

      if context.appointment_id is not null then
        for v_professional in select unnest(v_teams) loop
          if exists(select 1 from jsonb_array_elements(integration.modality_windows) w where w->>'modality' = context.modality
            and (not (w ? 'professionalId') or (w->>'professionalId')::uuid = v_professional)) and not exists(
            select 1 from jsonb_array_elements(integration.modality_windows) w
            join public.appointment_professionals ap on ap.business_id = v_business and ap.appointment_id = a.id and ap.professional_id = v_professional
            where w->>'modality' = context.modality and (not (w ? 'professionalId') or (w->>'professionalId')::uuid = v_professional)
              and (w->>'weekday')::integer = extract(dow from (p_starts_at at time zone b.timezone))::integer
              and ap.blocking_starts_at >= (((p_starts_at at time zone b.timezone)::date + (w->>'startTime')::time) at time zone b.timezone)
              and ap.blocking_ends_at <= (((p_starts_at at time zone b.timezone)::date + (w->>'endTime')::time) at time zone b.timezone)
          ) then raise exception 'APPOINTMENT_RESCHEDULE_UNAVAILABLE'; end if;
        end loop;
      end if;

      if v_keep_paid_under_p4 then
        v_paid_real := coalesce(r.actual_paid_amount, r.amount);
        v_new_amount := private.resolve_current_deposit_amount(v_business, a.service_id, a.source, a.starts_at, v_now, a.price_quote_snapshot);
        v_diff_note := private.deposit_difference_note(v_paid_real, v_new_amount, 'rescheduled');
        update public.appointment_deposits
        set amount_difference_note = v_diff_note,
            revision = d.revision + 1,
            updated_at = v_now
        where appointment_id = d.appointment_id;
        insert into public.appointment_deposit_events(business_id, appointment_id, requirement_id, event_type, amount, metadata)
        values(
          v_business, a.id, r.id, 'payment_applied', v_paid_real,
          jsonb_build_object(
            'origin', 'patient', 'operation_id', p_operation_id, 'reason', 'rescheduled_in_time',
            'cutoff_hours', dp.deposit_credit_cutoff_hours, 'new_deposit_amount', v_new_amount, 'difference_note', v_diff_note
          )
        );
      elsif v_kind = 'new_requirement' then
        select coalesce(pt.exempt_from_deposit_auto_cancel, false) into v_patient_exempt
        from public.patients pt where pt.business_id = v_business and pt.id = a.patient_id;
        v_late_hours := case when dp.deposit_credit_cutoff_hours is not null then dp.late_booking_payment_hours else (basis.terms_snapshot->>'late_booking_payment_hours')::integer end;
        v_suppressed_by_exemption := coalesce(v_patient_exempt, false)
          and coalesce(dp.auto_cancel_enabled, false)
          and not coalesce((v_terms->>'last_minute')::boolean, false);
        select coalesce(max(projection_revision), 0) + 1 into v_projection_revision from public.appointment_deposit_requirements where business_id = v_business and appointment_id = a.id;
        v_snapshot := basis.terms_snapshot || jsonb_build_object(
          'request_from', v_terms->'request_from',
          'due_at', v_terms->'due_at',
          'auto_cancel', v_terms->'auto_cancel',
          'late_booking_payment_hours', v_late_hours,
          'waived_reason', null
        );
        insert into public.appointment_deposit_requirements(business_id, appointment_id, patient_id, status, amount, base_amount, allocation, terms_snapshot, projection_revision, created_at)
        values(v_business, a.id, a.patient_id, 'pending', (v_terms->>'amount')::bigint, (v_terms->>'base_amount')::bigint, 'none', v_snapshot, v_projection_revision, v_now) returning id into v_requirement;
        insert into public.appointment_deposit_events(business_id, appointment_id, requirement_id, event_type, metadata)
        values(v_business, a.id, v_requirement, 'requirement_created', jsonb_build_object('origin', 'patient', 'operation_id', p_operation_id));
        insert into public.appointment_deposits(
          business_id, appointment_id, status, amount, currency, percentage, reference_amount,
          request_days, deadline_hours, min_payment_hours, late_booking_payment_hours,
          policy_revision, request_from, due_at, auto_cancel, auto_cancel_suppressed_by_patient_exemption,
          patient_payment_notice_at, auto_cancel_suppressed_by_payment_notice,
          applied_credit_id, applied_credit_amount, amount_difference_note, revision
        )
        values(
          v_business, a.id, 'pending', (v_terms->>'amount')::bigint, 'ARS', (basis.terms_snapshot->>'percentage')::numeric,
          (basis.terms_snapshot->>'reference_amount')::bigint, (v_terms->>'request_days')::integer, (v_terms->>'deadline_hours')::integer,
          (v_terms->>'min_payment_hours')::integer, v_late_hours, (basis.terms_snapshot->>'policy_revision')::bigint,
          (v_terms->>'request_from')::timestamptz, (v_terms->>'due_at')::timestamptz, (v_terms->>'auto_cancel')::boolean,
          v_suppressed_by_exemption, null, false, null, null, null, v_projection_revision
        )
        on conflict(appointment_id) do update set
          status = 'pending', amount = excluded.amount, percentage = excluded.percentage, reference_amount = excluded.reference_amount,
          request_days = excluded.request_days, deadline_hours = excluded.deadline_hours, min_payment_hours = excluded.min_payment_hours,
          late_booking_payment_hours = excluded.late_booking_payment_hours, policy_revision = excluded.policy_revision,
          request_from = excluded.request_from, due_at = excluded.due_at, auto_cancel = excluded.auto_cancel,
          auto_cancel_suppressed_by_patient_exemption = excluded.auto_cancel_suppressed_by_patient_exemption,
          patient_payment_notice_at = null, auto_cancel_suppressed_by_payment_notice = false,
          applied_credit_id = null, applied_credit_amount = null, amount_difference_note = null,
          revision = excluded.revision, waived_reason = null, note = null, recorded_by = null, recorded_at = null,
          reminder_opened_at = null, reminder_opened_by = null, expired_at = null, updated_at = v_now;
      elsif v_kind = 'reuse_pending' then
        update public.appointment_deposits set auto_cancel = false, revision = revision + 1, updated_at = v_now
        where business_id = v_business and appointment_id = a.id and auto_cancel and (v_terms->>'auto_cancel')::boolean is not true;
      end if;
    end if;
  end if;
  if v_changed then
    insert into public.audit_logs(business_id, user_id, action, entity_type, entity_id, metadata)
    values(v_business, null, case p_action when 'cancel' then 'appointment.cancelled' when 'confirm' then 'appointment.confirmed' else 'appointment.rescheduled' end,
      'appointment', a.id, jsonb_build_object('origin', 'patient', 'operation_id', p_operation_id, 'from_status', before_a.status, 'to_status', a.status,
        'from_starts_at', before_a.starts_at, 'to_starts_at', a.starts_at, 'financial_terms', v_terms));
  end if;
  locked_access := public.resolve_appointment_management_access(p_token, p_legacy);
  if (locked_access->>'business_id', locked_access->>'appointment_id') is distinct from (v_business::text, v_appointment::text) then
    raise exception 'APPOINTMENT_LINK_UNAVAILABLE'; end if;
  select schedule_revision into v_revision from public.appointment_management_states where business_id = v_business and appointment_id = a.id;
  v_result := jsonb_build_object('appointment_id', a.id, 'status', a.status, 'starts_at', a.starts_at, 'ends_at', a.ends_at,
    'changed', v_changed, 'schedule_revision', v_revision, 'revision', private.appointment_semantic_revision(v_business, a.id), 'idempotent_replay', false);
  insert into private.appointment_management_operations(business_id, operation_id, appointment_id, origin, action, request_fingerprint, result)
  values(v_business, p_operation_id, a.id, 'patient', p_action, v_fingerprint, v_result);
  return v_result;
end $$;

revoke all on function private.apply_patient_appointment_management_core(text, boolean, uuid, text, text, timestamptz, bigint, jsonb, bigint, text)
  from public, anon, authenticated, service_role;

-- Preserva intacta la firma de 9 parámetros para pruebas existentes y vuelta atrás del Worker Lote 2B.
create or replace function public.apply_patient_appointment_management(
  p_token text, p_legacy boolean, p_operation_id uuid, p_expected_revision text, p_action text,
  p_starts_at timestamptz default null, p_availability_revision bigint default null,
  p_financial_terms jsonb default null, p_integration_revision bigint default null
) returns jsonb
language sql security definer set search_path = pg_catalog, pg_temp as $$
  select private.apply_patient_appointment_management_core(
    p_token, p_legacy, p_operation_id, p_expected_revision, p_action,
    p_starts_at, p_availability_revision, p_financial_terms, p_integration_revision, null
  )
$$;

revoke all on function public.apply_patient_appointment_management(text, boolean, uuid, text, text, timestamptz, bigint, jsonb, bigint)
  from public, anon, authenticated, service_role;
grant execute on function public.apply_patient_appointment_management(text, boolean, uuid, text, text, timestamptz, bigint, jsonb, bigint)
  to service_role;

-- Comando de 10 parámetros con verificación del hash de cotización dual al reprogramar.
create or replace function public.apply_patient_appointment_management_with_price(
  p_token text, p_legacy boolean, p_operation_id uuid, p_expected_revision text, p_action text,
  p_starts_at timestamptz default null, p_availability_revision bigint default null,
  p_financial_terms jsonb default null, p_integration_revision bigint default null,
  p_expected_reschedule_price_hash text default null
) returns jsonb
language sql security definer set search_path = pg_catalog, pg_temp as $$
  select private.apply_patient_appointment_management_core(
    p_token, p_legacy, p_operation_id, p_expected_revision, p_action,
    p_starts_at, p_availability_revision, p_financial_terms, p_integration_revision, p_expected_reschedule_price_hash
  )
$$;

revoke all on function public.apply_patient_appointment_management_with_price(text, boolean, uuid, text, text, timestamptz, bigint, jsonb, bigint, text)
  from public, anon, authenticated, service_role;
grant execute on function public.apply_patient_appointment_management_with_price(text, boolean, uuid, text, text, timestamptz, bigint, jsonb, bigint, text)
  to service_role;

-- Actualiza también `price_quote_snapshot` al reprogramar desde el panel del personal.
create or replace function private.apply_staff_appointment_management_core(
  p_business_id uuid,
  p_actor_id uuid,
  p_appointment_id uuid,
  p_operation_id uuid,
  p_expected_revision text,
  p_action text,
  p_starts_at timestamptz,
  p_ignore_break boolean,
  p_availability_revision bigint,
  p_reason text,
  p_replay_only boolean,
  p_keep_deposit_as_credit boolean,
  p_reschedule_requester text
) returns jsonb
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare
  a public.appointments;
  before_a public.appointments;
  b public.businesses;
  s public.services;
  dp public.deposit_policies;
  d public.appointment_deposits;
  r public.appointment_deposit_requirements;
  prior private.appointment_management_operations;
  m public.appointment_management_states;
  v_fingerprint text;
  v_result jsonb;
  v_now timestamptz;
  v_teams uuid[];
  v_locked_teams uuid[];
  v_professional uuid;
  v_deposit_status text;
  v_status text;
  v_changed boolean := true;
  v_action text;
  v_revision bigint;
  v_keep_credit boolean := coalesce(p_keep_deposit_as_credit, false);
  v_p4_paid boolean := false;
  v_in_time boolean := true;
  v_paid_real bigint;
  v_new_amount bigint;
  v_diff_note text;
  v_new_terms jsonb;
  v_new_req_id uuid;
  v_proj_rev bigint;
  v_patient_exempt boolean := false;
  v_policy_auto_cancel boolean;
  v_eff_auto_cancel boolean;
  v_suppressed_by_exemption boolean;
  v_forfeited_on_reschedule boolean := false;
  v_new_deposit_required boolean := false;
  v_target_quote jsonb := null;
begin
  if p_business_id is null or p_actor_id is null or p_appointment_id is null or p_operation_id is null
    or not coalesce(p_expected_revision ~ '^[0-9a-f]{64}$', false)
    or not coalesce(p_action in ('cancel', 'confirm', 'request_reschedule', 'reschedule'), false)
    or p_ignore_break is null or p_replay_only is null then
    raise exception 'APPOINTMENT_MANAGEMENT_CHANGED';
  end if;
  if p_reason is not null and char_length(p_reason) > 500 then raise exception 'APPOINTMENT_REASON_INVALID'; end if;
  if p_action <> 'reschedule' and (p_starts_at is not null or p_availability_revision is not null or p_ignore_break or p_reschedule_requester is not null) then
    raise exception 'APPOINTMENT_MANAGEMENT_CHANGED';
  end if;
  if p_action <> 'cancel' and v_keep_credit then
    raise exception 'APPOINTMENT_MANAGEMENT_CHANGED';
  end if;
  if p_reschedule_requester is not null and p_reschedule_requester not in ('patient', 'practice_or_force_majeure') then
    raise exception 'APPOINTMENT_MANAGEMENT_CHANGED';
  end if;
  if p_action = 'reschedule' and (p_starts_at is null or not isfinite(p_starts_at) or p_reason is not null) then
    raise exception 'APPOINTMENT_RESCHEDULE_TIME_INVALID';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('appointment-management-operation:' || p_business_id::text || ':' || p_operation_id::text, 0));
  if p_action = 'reschedule' and not p_replay_only then
    select * into b from public.businesses where id = p_business_id for share;
    select * into dp from public.deposit_policies where business_id = p_business_id for share;
  elsif p_action = 'cancel' and not p_replay_only then
    select * into dp from public.deposit_policies where business_id = p_business_id for share;
  end if;
  if private.business_operation_actor(p_business_id, array['owner', 'admin', 'reception'], p_actor_id) is null then
    raise exception 'APPOINTMENT_MANAGEMENT_FORBIDDEN';
  end if;
  if p_action = 'reschedule' and not p_replay_only then
    select array_agg(professional_id order by professional_id) into v_teams from public.appointment_professionals
      where business_id = p_business_id and appointment_id = p_appointment_id;
    for v_professional in select unnest(v_teams) loop
      perform pg_advisory_xact_lock(hashtextextended(p_business_id::text || ':' || v_professional::text, 0));
    end loop;
  end if;

  select * into a from public.appointments where business_id = p_business_id and id = p_appointment_id for no key update;
  if not found then raise exception 'APPOINTMENT_NOT_FOUND'; end if;
  if private.business_operation_actor(p_business_id, array['owner', 'admin', 'reception'], p_actor_id) is null then
    raise exception 'APPOINTMENT_MANAGEMENT_FORBIDDEN';
  end if;
  select * into m from public.appointment_management_states where business_id = p_business_id and appointment_id = a.id;
  if not found then raise exception 'APPOINTMENT_MANAGEMENT_CHANGED'; end if;

  if not v_keep_credit and p_reschedule_requester is null then
    v_fingerprint := encode(extensions.digest(jsonb_build_object(
      'contract', 'staff-agenda-1', 'actor_id', p_actor_id,
      'appointment_id', a.id, 'patient_id', a.patient_id, 'generation', m.generation, 'action', p_action,
      'expected_revision', p_expected_revision, 'starts_at', extract(epoch from p_starts_at), 'ignore_break', p_ignore_break,
      'availability_revision', p_availability_revision, 'reason', p_reason
    )::text, 'sha256'), 'hex');
  else
    v_fingerprint := encode(extensions.digest(jsonb_build_object(
      'contract', 'staff-agenda-2b', 'actor_id', p_actor_id,
      'appointment_id', a.id, 'patient_id', a.patient_id, 'generation', m.generation, 'action', p_action,
      'expected_revision', p_expected_revision, 'starts_at', extract(epoch from p_starts_at), 'ignore_break', p_ignore_break,
      'availability_revision', p_availability_revision, 'reason', p_reason,
      'keep_deposit_as_credit', v_keep_credit, 'reschedule_requester', p_reschedule_requester
    )::text, 'sha256'), 'hex');
  end if;

  select * into prior from private.appointment_management_operations where business_id = p_business_id and operation_id = p_operation_id;
  if found then
    if prior.appointment_id is distinct from a.id or prior.actor_id is distinct from p_actor_id or prior.origin <> 'staff'
      or prior.action is distinct from p_action or prior.request_fingerprint is distinct from v_fingerprint then
      raise exception 'APPOINTMENT_OPERATION_CONFLICT';
    end if;
    return prior.result || jsonb_build_object('idempotent_replay', true);
  end if;
  if p_replay_only then return null; end if;
  if private.appointment_semantic_revision(p_business_id, a.id) is distinct from p_expected_revision then
    raise exception 'APPOINTMENT_MANAGEMENT_CHANGED';
  end if;

  v_now := clock_timestamp();
  before_a := a;
  if a.status not in ('reserved', 'confirmed', 'reschedule_requested') then raise exception 'APPOINTMENT_TERMINAL_STATUS'; end if;
  if p_action = 'cancel' and a.starts_at <= v_now then raise exception 'APPOINTMENT_ALREADY_STARTED'; end if;

  if p_action = 'reschedule' then
    if p_starts_at = a.starts_at then
      v_changed := false;
    else
      if p_starts_at <= v_now then raise exception 'APPOINTMENT_RESCHEDULE_TIME_INVALID'; end if;
      if p_availability_revision is null or p_availability_revision is distinct from b.booking_availability_revision then
        raise exception 'APPOINTMENT_AVAILABILITY_CHANGED';
      end if;
      select array_agg(professional_id order by professional_id) into v_locked_teams from public.appointment_professionals
        where business_id = p_business_id and appointment_id = a.id;
      if v_teams is distinct from v_locked_teams then raise exception 'APPOINTMENT_MANAGEMENT_CHANGED'; end if;
      select * into s from public.services where business_id = p_business_id and id = a.service_id and is_active;
      if not found then raise exception 'SERVICE_NOT_FOUND'; end if;

      select * into d from public.appointment_deposits where business_id = p_business_id and appointment_id = a.id for update;
      v_deposit_status := d.status;
      select * into r from public.appointment_deposit_requirements
      where business_id = p_business_id and appointment_id = a.id and is_current for update;

      v_p4_paid := dp.deposit_credit_cutoff_hours is not null and d.appointment_id is not null
        and d.status = 'paid' and r.id is not null and r.status = 'paid' and r.allocation = 'applied';

      if v_p4_paid then
        v_paid_real := coalesce(r.actual_paid_amount, r.amount);
        v_in_time := (a.starts_at > v_now) and ((a.starts_at - v_now) >= make_interval(hours => dp.deposit_credit_cutoff_hours));
        if not v_in_time and p_reschedule_requester is null then
          raise exception 'APPOINTMENT_RESCHEDULE_REQUESTER_REQUIRED';
        end if;
        if not v_in_time and p_reschedule_requester = 'patient' then
          v_forfeited_on_reschedule := true;
          v_status := 'reserved';
        else
          v_status := 'confirmed';
        end if;
      else
        v_status := case when v_deposit_status in ('paid', 'waived') then 'confirmed' else 'reserved' end;
      end if;

      if v_forfeited_on_reschedule then
        update public.appointment_deposit_requirements
        set is_current = false, allocation = 'forfeited', updated_at = v_now
        where id = r.id;
        insert into public.appointment_deposit_events(business_id, appointment_id, requirement_id, event_type, amount, actor_id, metadata)
        values(
          p_business_id, a.id, r.id, 'payment_forfeited', v_paid_real, p_actor_id,
          jsonb_build_object(
            'origin', 'staff', 'operation_id', p_operation_id, 'reason', 'rescheduled_late_by_patient',
            'reschedule_requester', 'patient', 'cutoff_hours', dp.deposit_credit_cutoff_hours, 'closed', true
          )
        );
      end if;

      begin
        v_target_quote := private.resolve_service_price(
          p_business_id, a.service_id, v_teams, (p_starts_at at time zone b.timezone)::date
        );
      exception when others then
        v_target_quote := null;
      end;

      if v_target_quote is not null then
        perform set_config('cita.allow_reschedule_price_update', a.id::text, true);
      end if;
      update public.appointments
      set starts_at = p_starts_at,
          ends_at = p_starts_at + make_interval(mins => s.duration_minutes),
          status = v_status,
          confirmed_at = case when v_status = 'confirmed' then coalesce(a.confirmed_at, v_now) else null end,
          reschedule_requested_at = null,
          reminder_due_at = null,
          price_quote_snapshot = coalesce(v_target_quote, a.price_quote_snapshot),
          calendar_sequence = a.calendar_sequence + 1,
          calendar_update_required_at = case when a.calendar_action_count > 0 then v_now end,
          ignore_break = p_ignore_break,
          updated_by_user_id = p_actor_id,
          updated_at = v_now
      where business_id = p_business_id and id = a.id
      returning * into a;
      if v_target_quote is not null then
        perform set_config('cita.allow_reschedule_price_update', '', true);
      end if;

      if v_p4_paid then
        if v_forfeited_on_reschedule then
          v_new_terms := private.deposit_terms(p_business_id, a.service_id, a.source, a.starts_at, v_now, a.price_quote_snapshot);
          v_new_deposit_required := (v_new_terms->>'required')::boolean is true;
          if v_new_deposit_required then
            select coalesce(pt.exempt_from_deposit_auto_cancel, false) into v_patient_exempt
            from public.patients pt where pt.business_id = p_business_id and pt.id = a.patient_id;
            v_policy_auto_cancel := coalesce((v_new_terms->>'auto_cancel')::boolean, false);
            v_eff_auto_cancel := v_policy_auto_cancel and not coalesce(v_patient_exempt, false);
            v_suppressed_by_exemption := v_policy_auto_cancel and coalesce(v_patient_exempt, false);
            select coalesce(max(projection_revision), 0) + 1 into v_proj_rev
            from public.appointment_deposit_requirements where business_id = p_business_id and appointment_id = a.id;

            insert into public.appointment_deposit_requirements(
              business_id, appointment_id, patient_id, status, amount, base_amount, allocation, terms_snapshot, projection_revision, created_at
            )
            values(
              p_business_id, a.id, a.patient_id, 'pending', (v_new_terms->>'amount')::bigint, (v_new_terms->>'amount')::bigint, 'none',
              jsonb_build_object(
                'percentage', (v_new_terms->>'percentage')::numeric,
                'reference_amount', (v_new_terms->>'reference_amount')::bigint,
                'request_days', (v_new_terms->>'request_days')::integer,
                'deadline_hours', (v_new_terms->>'deadline_hours')::integer,
                'min_payment_hours', (v_new_terms->>'min_payment_hours')::integer,
                'late_booking_payment_hours', (v_new_terms->>'late_booking_payment_hours')::integer,
                'policy_revision', (v_new_terms->>'policy_revision')::bigint,
                'request_from', (v_new_terms->>'request_from')::timestamptz,
                'due_at', (v_new_terms->>'due_at')::timestamptz,
                'auto_cancel', v_eff_auto_cancel,
                'waived_reason', null
              ),
              v_proj_rev, v_now
            ) returning id into v_new_req_id;

            insert into public.appointment_deposit_events(business_id, appointment_id, requirement_id, event_type, actor_id, metadata)
            values(p_business_id, a.id, v_new_req_id, 'requirement_created', p_actor_id,
              jsonb_build_object('origin', 'staff', 'operation_id', p_operation_id, 'reschedule_requester', 'patient'));

            insert into public.appointment_deposits(
              business_id, appointment_id, status, amount, currency, percentage, reference_amount,
              request_days, deadline_hours, min_payment_hours, late_booking_payment_hours,
              policy_revision, request_from, due_at, auto_cancel, auto_cancel_suppressed_by_patient_exemption,
              patient_payment_notice_at, auto_cancel_suppressed_by_payment_notice,
              applied_credit_id, applied_credit_amount, amount_difference_note, revision
            )
            values(
              p_business_id, a.id, 'pending', (v_new_terms->>'amount')::bigint, 'ARS',
              (v_new_terms->>'percentage')::numeric, (v_new_terms->>'reference_amount')::bigint,
              (v_new_terms->>'request_days')::integer, (v_new_terms->>'deadline_hours')::integer,
              (v_new_terms->>'min_payment_hours')::integer, (v_new_terms->>'late_booking_payment_hours')::integer,
              (v_new_terms->>'policy_revision')::bigint, (v_new_terms->>'request_from')::timestamptz,
              (v_new_terms->>'due_at')::timestamptz, v_eff_auto_cancel, v_suppressed_by_exemption,
              null, false, null, null, null, v_proj_rev
            )
            on conflict(appointment_id) do update set
              status = 'pending', amount = excluded.amount, percentage = excluded.percentage, reference_amount = excluded.reference_amount,
              request_days = excluded.request_days, deadline_hours = excluded.deadline_hours, min_payment_hours = excluded.min_payment_hours,
              late_booking_payment_hours = excluded.late_booking_payment_hours, policy_revision = excluded.policy_revision,
              request_from = excluded.request_from, due_at = excluded.due_at, auto_cancel = excluded.auto_cancel,
              auto_cancel_suppressed_by_patient_exemption = excluded.auto_cancel_suppressed_by_patient_exemption,
              patient_payment_notice_at = null, auto_cancel_suppressed_by_payment_notice = false,
              applied_credit_id = null, applied_credit_amount = null, amount_difference_note = null,
              revision = excluded.revision, waived_reason = null, note = null, recorded_by = null, recorded_at = null,
              reminder_opened_at = null, reminder_opened_by = null, expired_at = null, updated_at = v_now;
          else
            delete from public.appointment_deposits where business_id = p_business_id and appointment_id = a.id;
          end if;
        else
          v_new_amount := private.resolve_current_deposit_amount(p_business_id, a.service_id, a.source, a.starts_at, v_now, a.price_quote_snapshot);
          v_diff_note := private.deposit_difference_note(v_paid_real, v_new_amount, 'rescheduled');
          update public.appointment_deposits
          set amount_difference_note = v_diff_note,
              revision = d.revision + 1,
              updated_at = v_now
          where appointment_id = d.appointment_id;
          insert into public.appointment_deposit_events(business_id, appointment_id, requirement_id, event_type, amount, actor_id, metadata)
          values(
            p_business_id, a.id, r.id, 'payment_applied', v_paid_real, p_actor_id,
            jsonb_build_object(
              'origin', 'staff',
              'operation_id', p_operation_id,
              'reason', case when v_in_time then 'rescheduled_in_time' else 'rescheduled_practice_or_force_majeure' end,
              'reschedule_requester', p_reschedule_requester,
              'cutoff_hours', dp.deposit_credit_cutoff_hours,
              'new_deposit_amount', v_new_amount,
              'difference_note', v_diff_note
            )
          );
        end if;
      end if;
      v_action := 'appointment.rescheduled';
    end if;
  else
    v_status := case p_action when 'cancel' then 'cancelled' when 'confirm' then 'confirmed' else 'reschedule_requested' end;
    if a.status = v_status then raise exception 'APPOINTMENT_STATUS_UNCHANGED'; end if;
    if (p_action = 'confirm' and a.status <> 'reserved') or (p_action = 'request_reschedule' and a.status = 'reschedule_requested') then
      raise exception 'APPOINTMENT_INVALID_TRANSITION';
    end if;
    if p_action = 'cancel' and v_keep_credit then
      perform set_config('cita.cancel_keep_deposit_credit', a.id::text, true);
    end if;
    update public.appointments
    set status = v_status,
        confirmed_at = case when p_action = 'confirm' then v_now else a.confirmed_at end,
        cancelled_at = case when p_action = 'cancel' then v_now else a.cancelled_at end,
        cancelled_by_user_id = case when p_action = 'cancel' then p_actor_id else a.cancelled_by_user_id end,
        cancelled_reason = case when p_action = 'cancel' then p_reason else a.cancelled_reason end,
        reschedule_requested_at = case when p_action = 'request_reschedule' then v_now else a.reschedule_requested_at end,
        calendar_sequence = a.calendar_sequence + case when p_action = 'cancel' then 1 else 0 end,
        calendar_update_required_at = case when p_action = 'cancel' and a.calendar_action_count > 0 then v_now else a.calendar_update_required_at end,
        updated_by_user_id = p_actor_id,
        updated_at = v_now
    where business_id = p_business_id and id = a.id
    returning * into a;
    if p_action = 'cancel' and v_keep_credit then
      perform set_config('cita.cancel_keep_deposit_credit', '', true);
    end if;
    v_action := 'appointment.' || v_status;
  end if;

  if v_changed then
    insert into public.audit_logs(business_id, user_id, action, entity_type, entity_id, metadata)
    values(
      p_business_id, p_actor_id, v_action, 'appointment', a.id,
      jsonb_build_object(
        'origin', 'staff', 'operation_id', p_operation_id,
        'from_status', before_a.status, 'to_status', a.status,
        'from_starts_at', before_a.starts_at, 'from_ends_at', before_a.ends_at,
        'to_starts_at', a.starts_at, 'to_ends_at', a.ends_at,
        'reason', p_reason, 'ignore_break', a.ignore_break,
        'calendar_update_required', a.calendar_update_required_at is not null
      )
      || case when p_action = 'cancel' and v_keep_credit then jsonb_build_object('keep_deposit_as_credit', true) else '{}'::jsonb end
      || case when p_reschedule_requester is not null then jsonb_build_object(
          'reschedule_requester', p_reschedule_requester,
          'previous_deposit_forfeited', v_forfeited_on_reschedule,
          'new_deposit_required', v_new_deposit_required
        ) else '{}'::jsonb end
    );
  end if;

  if private.business_operation_actor(p_business_id, array['owner', 'admin', 'reception'], p_actor_id) is null then
    raise exception 'APPOINTMENT_MANAGEMENT_FORBIDDEN';
  end if;
  select schedule_revision into v_revision from public.appointment_management_states where business_id = p_business_id and appointment_id = a.id;
  v_result := jsonb_build_object(
    'appointment_id', a.id, 'status', a.status, 'starts_at', a.starts_at, 'ends_at', a.ends_at,
    'changed', v_changed, 'schedule_revision', v_revision,
    'revision', private.appointment_semantic_revision(p_business_id, a.id), 'idempotent_replay', false
  );
  insert into private.appointment_management_operations(business_id, operation_id, appointment_id, actor_id, origin, action, request_fingerprint, result)
  values(p_business_id, p_operation_id, a.id, p_actor_id, 'staff', p_action, v_fingerprint, v_result);
  return v_result;
end $$;

revoke all on function private.apply_staff_appointment_management_core(uuid, uuid, uuid, uuid, text, text, timestamptz, boolean, bigint, text, boolean, boolean, text)
  from public, anon, authenticated, service_role;

-- Expone `reschedule_price_quote` en el snapshot de gestión cuando el paciente elige una nueva fecha.
create or replace function private.appointment_management_snapshot(
  p_business_id uuid,
  p_appointment_id uuid,
  p_starts_at timestamptz,
  p_now timestamptz
) returns jsonb
language plpgsql stable security definer set search_path = pg_catalog, pg_temp as $function$
declare
  a public.appointments;
  b public.businesses;
  m public.appointment_management_states;
  d public.appointment_deposits;
  dp public.deposit_policies;
  ep public.appointment_email_policies;
  c public.appointment_booking_contexts;
  i public.booking_integrations;
  v_scope jsonb;
  v_terms jsonb;
  v_reschedule_price_quote jsonb := null;
  v_prof_ids uuid[];
  v_deposit jsonb;
  v_financial_summary jsonb;
  v_cancel_outcome jsonb := null;
  v_patient_name text;
  v_patient_exempt boolean := false;
  v_integration jsonb;
  v_patient_active boolean;
  v_auxiliary boolean;
  v_active_future boolean;
  v_operable boolean;
  v_booking boolean;
  v_cutoff_hours integer;
  v_cutoff_at timestamptz;
  v_self_mgmt_open boolean;
  v_self_mgmt_window_closed boolean;
  v_cancel boolean;
  v_reschedule boolean;
  v_confirm boolean;
  v_auto_cancel boolean;
begin
  select * into a from public.appointments where business_id = p_business_id and id = p_appointment_id;
  if not found then return null; end if;
  select * into b from public.businesses where id = p_business_id;
  select * into m from public.appointment_management_states where business_id = p_business_id and appointment_id = p_appointment_id;
  select * into d from public.appointment_deposits where business_id = p_business_id and appointment_id = p_appointment_id;
  select * into dp from public.deposit_policies where business_id = p_business_id;
  select * into ep from public.appointment_email_policies where business_id = p_business_id;
  select * into c from public.appointment_booking_contexts where business_id = p_business_id and appointment_id = p_appointment_id;
  select full_name, archived_at is null, coalesce(exempt_from_deposit_auto_cancel, false)
  into v_patient_name, v_patient_active, v_patient_exempt
  from public.patients where business_id = p_business_id and id = a.patient_id;

  v_active_future := a.status in ('reserved', 'confirmed', 'reschedule_requested') and a.starts_at > p_now;
  v_operable := b.is_active and coalesce(private.appointment_business_allows_operation_at(b.id, p_now), false);
  v_booking := v_operable and b.public_booking_enabled;
  v_auxiliary := v_active_future and v_operable and coalesce(v_patient_active, false);
  v_cutoff_hours := ep.self_management_cutoff_hours;
  v_cutoff_at := private.appointment_self_management_cutoff_at(a.starts_at, v_cutoff_hours);
  v_self_mgmt_open := private.appointment_self_management_open(a.starts_at, v_cutoff_hours, p_now);
  v_self_mgmt_window_closed := v_active_future and not v_self_mgmt_open;

  v_scope := private.appointment_reschedule_scope(p_business_id, p_appointment_id, p_now);
  if v_active_future then
    v_terms := private.appointment_reschedule_financial_terms(p_business_id, p_appointment_id, coalesce(p_starts_at, a.starts_at), p_now);
    if p_starts_at is not null and p_starts_at <> a.starts_at then
      select coalesce(array_agg(ap.professional_id order by ap.professional_id), array[a.professional_id])
      into v_prof_ids
      from public.appointment_professionals ap
      where ap.business_id = p_business_id and ap.appointment_id = p_appointment_id;
      begin
        v_reschedule_price_quote := private.resolve_service_price(
          p_business_id, a.service_id, v_prof_ids, (p_starts_at at time zone b.timezone)::date
        );
      exception when others then
        v_reschedule_price_quote := null;
      end;
    end if;
  end if;
  v_cancel := v_active_future and v_self_mgmt_open;
  v_reschedule := v_active_future and v_self_mgmt_open and coalesce((v_scope->>'can_select')::boolean, false) and v_terms->>'unavailable_reason' is null;
  v_confirm := v_active_future and a.status = 'reserved' and v_operable and coalesce(d.status not in ('pending', 'expired'), true);
  v_auto_cancel := d.status = 'pending' and a.status = 'reserved' and a.starts_at > p_now
    and d.auto_cancel and d.patient_payment_notice_at is null and not coalesce(v_patient_exempt, false)
    and dp.enabled and dp.auto_cancel_enabled
    and v_operable and p_now < d.due_at + interval '24 hours'
    and coalesce((select enabled from private.deposit_automation where singleton), false);

  if d.appointment_id is not null then
    v_deposit := jsonb_build_object(
      'appointment_id', d.appointment_id, 'status', d.status, 'amount', d.amount, 'currency', d.currency,
      'request_from', d.request_from, 'due_at', d.due_at, 'auto_cancel', coalesce(v_auto_cancel, false),
      'waived_reason', d.waived_reason, 'recorded_at', d.recorded_at, 'reminder_opened_at', d.reminder_opened_at,
      'expired_at', d.expired_at, 'revision', d.revision,
      'patient_payment_notice_at', d.patient_payment_notice_at,
      'applied_credit_id', d.applied_credit_id,
      'applied_credit_amount', d.applied_credit_amount,
      'amount_difference_note', d.amount_difference_note
    );
  end if;

  if a.status = 'cancelled' then
    select jsonb_build_object(
      'outcome', case when e.event_type = 'payment_credited' then 'credit' else 'forfeit' end,
      'amount', e.amount::text,
      'reason', e.metadata->>'reason',
      'cutoff_hours', (e.metadata->>'cutoff_hours')::integer
    )
    into v_cancel_outcome
    from public.appointment_deposit_events e
    where e.business_id = p_business_id
      and e.appointment_id = p_appointment_id
      and e.event_type in ('payment_credited', 'payment_forfeited')
      and e.metadata->>'reason' in ('cancelled_in_time', 'force_majeure', 'cancelled_late')
    order by e.ordinal desc
    limit 1;
  end if;

  v_financial_summary := private.appointment_deposit_summary(p_business_id, p_appointment_id, a.patient_id);
  if c.appointment_id is not null then
    select * into i from public.booking_integrations where business_id = p_business_id and id = c.integration_id;
    v_integration := jsonb_build_object(
      'id', c.integration_id, 'revision', i.revision, 'is_active', i.is_active, 'public_key', i.public_key,
      'theme_snapshot', c.theme_snapshot, 'entry_point', c.entry_point, 'modality', c.modality,
      'video_instructions_snapshot', case
        when c.modality = 'video' then coalesce(nullif(trim(i.video_instructions), ''), nullif(trim(c.video_instructions_snapshot), ''))
        else null
      end,
      'modality_windows', i.modality_windows
    );
  end if;
  return jsonb_build_object(
    'schema_version', 1, 'id', a.id, 'status', a.status, 'starts_at', a.starts_at, 'ends_at', a.ends_at, 'now', p_now,
    'schedule_revision', m.schedule_revision, 'calendar_token', a.confirmation_token, 'patient_name', v_patient_name,
    'service_name_snapshot', a.service_name_snapshot, 'professional_name_snapshot', a.professional_name_snapshot,
    'service_id', a.service_id, 'professional_ids', v_scope->'professional_ids', 'reschedule_duration_minutes', v_scope->'duration_minutes',
    'modality', coalesce(c.modality, 'in_person'), 'integration', v_integration,
    'patient_instructions_snapshot', a.patient_instructions_snapshot, 'public_reminder_description_snapshot', a.public_reminder_description_snapshot,
    'price_quote_snapshot', a.price_quote_snapshot,
    'reschedule_price_quote', v_reschedule_price_quote,
    'calendar_action_status', a.calendar_action_status, 'calendar_action_at', a.calendar_action_at,
    'calendar_action_count', a.calendar_action_count, 'calendar_sequence', a.calendar_sequence, 'calendar_update_required_at', a.calendar_update_required_at,
    'deposit', v_deposit, 'deposit_transfer_details', case when v_active_future and d.status = 'pending' then dp.transfer_details end,
    'deposit_credit_cutoff_hours', dp.deposit_credit_cutoff_hours,
    'cancellation_deposit_outcome', v_cancel_outcome,
    'financial_terms', v_terms, 'financial_summary', v_financial_summary,
    'reschedule_unavailable_reason', coalesce(v_scope->>'reason', v_terms->>'unavailable_reason'),
    'self_management_cutoff_hours', v_cutoff_hours,
    'self_management_cutoff_at', v_cutoff_at,
    'self_management_window_closed', v_self_mgmt_window_closed,
    'cancelled_by_deposit_expiry', (a.status = 'cancelled' and d.status = 'expired'),
    'can_add_information', v_auxiliary and exists(
      select 1 from public.appointment_patient_information_contexts ic
      where (ic.business_id, ic.appointment_id, ic.patient_id_snapshot) = (a.business_id, a.id, a.patient_id)
    ),
    'can_manage_reminders', v_auxiliary,
    'can_cancel', v_cancel, 'can_reschedule', v_reschedule, 'can_confirm', v_confirm, 'is_past', a.starts_at <= p_now,
    'new_booking_allowed', a.status = 'cancelled' and a.starts_at > p_now and v_booking,
    'business', jsonb_build_object(
      'id', b.id, 'name', b.name, 'slug', b.slug, 'timezone', b.timezone, 'phone', b.phone,
      'address', case when c.modality is distinct from 'video' then b.address end,
      'address_instructions', case when c.modality is distinct from 'video' then b.address_instructions end,
      'maps_url', case when c.modality is distinct from 'video' then b.maps_url end,
      'logo_url', b.logo_url, 'is_active', b.is_active,
      'public_booking_enabled', b.public_booking_enabled, 'cancellation_policy', b.cancellation_policy,
      'whatsapp_contact_phone', case when b.whatsapp_contact_enabled then b.whatsapp_phone end
    )
  );
end $function$;

revoke all on function private.appointment_management_snapshot(uuid, uuid, timestamptz, timestamptz)
  from public, anon, authenticated, service_role;

-- ============================================================================
-- 7. P8: Exportación de datos — dos columnas de arancel en dataset `appointments`
-- ============================================================================

create or replace function public.read_patient_export_page(
	p_actor_user_id uuid,
	p_export_id uuid,
	p_dataset text,
	p_cursor jsonb default null,
	p_limit integer default 100
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, pg_temp
as $$
declare
	v_user_id uuid := p_actor_user_id;
	v_session public.patient_export_sessions%rowtype;
	v_limit integer := least(greatest(coalesce(p_limit, 100), 1), 200);
	v_after_id text;
	v_after_key text;
	v_rows jsonb := '[]'::jsonb;
	v_last_row jsonb;
	v_next_cursor jsonb := null;
	v_has_more boolean := false;
	v_candidate_count integer := 0;
	v_keep_count integer := 0;
	v_page_max_bytes constant integer := 1500000;
begin
	if v_user_id is null then
		return jsonb_build_object('ok', false, 'error_code', 'EXPORT_NOT_AUTHENTICATED');
	end if;

	if p_export_id is null or p_dataset is null or p_dataset not in (
		'patients',
		'custom_fields',
		'clinical_entries',
		'appointments',
		'appointment_professionals',
		'follow_ups'
	) then
		return jsonb_build_object('ok', false, 'error_code', 'EXPORT_INVALID_REQUEST');
	end if;

	if p_cursor is not null and jsonb_typeof(p_cursor) <> 'object' then
		return jsonb_build_object('ok', false, 'error_code', 'EXPORT_INVALID_REQUEST');
	end if;

	if p_dataset = 'custom_fields' then
		if p_cursor is not null and (
			(select count(*) from jsonb_object_keys(p_cursor)) <> 2
			or coalesce(p_cursor ->> 'patient_id', '') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
			or not (p_cursor ? 'field_key')
			or jsonb_typeof(p_cursor -> 'field_key') <> 'string'
		) then
			return jsonb_build_object('ok', false, 'error_code', 'EXPORT_INVALID_REQUEST');
		end if;
		v_after_id := p_cursor ->> 'patient_id';
		v_after_key := p_cursor ->> 'field_key';
	else
		if p_cursor is not null and (
			(select count(*) from jsonb_object_keys(p_cursor)) <> 1
			or coalesce(p_cursor ->> 'id', '') !~*
				'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
		)
		then
			return jsonb_build_object('ok', false, 'error_code', 'EXPORT_INVALID_REQUEST');
		end if;
		v_after_id := p_cursor ->> 'id';
	end if;

	select session.*
	into v_session
	from public.patient_export_sessions session
	where session.id = p_export_id
		and session.requested_by_user_id = v_user_id;

	if not found then
		return jsonb_build_object('ok', false, 'error_code', 'EXPORT_NOT_AUTHORIZED');
	end if;

	perform private.expire_patient_export_sessions(v_session.business_id);

	select session.*
	into v_session
	from public.patient_export_sessions session
	where session.id = p_export_id
		and session.requested_by_user_id = v_user_id
	for update;

	if v_session.status = 'expired' then
		return jsonb_build_object('ok', false, 'error_code', 'EXPORT_SESSION_EXPIRED');
	end if;
	if v_session.status = 'cancelled' then
		return jsonb_build_object('ok', false, 'error_code', 'EXPORT_CANCELLED');
	end if;
	if v_session.status = 'failed' then
		return jsonb_build_object(
			'ok', false,
			'error_code', case v_session.failure_code
				when 'data_changed' then 'EXPORT_DATA_CHANGED'
				when 'count_mismatch' then 'EXPORT_COUNT_MISMATCH'
				when 'authorization_revoked' then 'EXPORT_NOT_AUTHORIZED'
				else 'EXPORT_DEPENDENCY_UNAVAILABLE'
			end
		);
	end if;
	if v_session.status = 'dataset_validated' then
		return jsonb_build_object('ok', false, 'error_code', 'EXPORT_INVALID_REQUEST');
	end if;

	if not private.user_can_export_patient_data(v_session.business_id, v_user_id) then
		perform private.fail_patient_export_session(v_session.id, 'authorization_revoked');
		return jsonb_build_object('ok', false, 'error_code', 'EXPORT_NOT_AUTHORIZED');
	end if;

	if p_dataset = 'patients' then
		select coalesce(
			jsonb_agg(to_jsonb(page_row) order by page_row.patient_id),
			'[]'::jsonb
		)
		into v_rows
		from (
			select
				patient.id::text as patient_id,
				patient.full_name,
				patient.dni,
				patient.phone,
				patient.email,
				patient.birth_date,
				patient.address,
				patient.insurance,
				patient.insurance_plan,
				profile.allergies,
				profile.medication,
				profile.background,
				profile.clinical_alert_note,
				profile.notes as clinical_notes,
				case when patient.archived_at is null then 'active' else 'archived' end as status,
				patient.archived_at,
				patient.created_at,
				patient.updated_at
			from public.patients patient
			left join public.patient_clinical_profiles profile
				on profile.business_id = patient.business_id
				and profile.patient_id = patient.id
			where patient.business_id = v_session.business_id
				and (v_session.scope = 'all_patients' or patient.id = v_session.patient_id)
				and (v_after_id is null or patient.id::text > v_after_id)
			order by patient.id::text
			limit v_limit + 1
		) page_row;
	elsif p_dataset = 'custom_fields' then
		select coalesce(
			jsonb_agg(
				to_jsonb(page_row)
				order by page_row.patient_id, page_row.field_key collate "C"
			),
			'[]'::jsonb
		)
		into v_rows
		from (
			select
				patient.id::text as patient_id,
				field.key as field_key,
				case
					when field.key = '__valor_sin_clave__'
						and jsonb_typeof(profile.custom_fields) <> 'object'
						then 'Valor sin clave'
					else field.key
				end as field_label,
				jsonb_typeof(field.value) as value_type,
				case jsonb_typeof(field.value)
					when 'string' then field.value #>> '{}'
					when 'number' then field.value::text
					when 'boolean' then field.value::text
					else null
				end as value_text,
				case
					when jsonb_typeof(field.value) in ('object', 'array') then field.value::text
					else null
				end as value_json
			from public.patients patient
			join public.patient_clinical_profiles profile
				on profile.business_id = patient.business_id
				and profile.patient_id = patient.id
			cross join lateral jsonb_each(
				case
					when profile.custom_fields is null then '{}'::jsonb
					when jsonb_typeof(profile.custom_fields) = 'object' then profile.custom_fields
					else jsonb_build_object('__valor_sin_clave__', profile.custom_fields)
				end
			) as field(key, value)
			where patient.business_id = v_session.business_id
				and (v_session.scope = 'all_patients' or patient.id = v_session.patient_id)
				and (
					v_after_id is null
					or patient.id::text > v_after_id
					or (
						patient.id::text = v_after_id
						and field.key collate "C" > v_after_key collate "C"
					)
				)
			order by patient.id::text, field.key collate "C"
			limit v_limit + 1
		) page_row;
	elsif p_dataset = 'clinical_entries' then
		select coalesce(
			jsonb_agg(to_jsonb(page_row) order by page_row.clinical_entry_id),
			'[]'::jsonb
		)
		into v_rows
		from (
			select
				entry.id::text as clinical_entry_id,
				entry.patient_id::text as patient_id,
				entry.created_at as occurred_at,
				entry.entry_type,
				entry.description,
				entry.teeth,
				entry.internal_note,
				cost.amount::text as amount,
				entry.created_by_professional_id::text as professional_id,
				professional.name as professional_name,
				case when entry.archived_at is null then 'active' else 'archived' end as status,
				entry.archived_at,
				entry.created_at,
				entry.updated_at
			from public.clinical_entries entry
			join public.patients patient
				on patient.business_id = entry.business_id
				and patient.id = entry.patient_id
			left join public.clinical_entry_costs cost
				on cost.business_id = entry.business_id
				and cost.clinical_entry_id = entry.id
			left join public.professionals professional
				on professional.business_id = entry.business_id
				and professional.id = entry.created_by_professional_id
			where entry.business_id = v_session.business_id
				and (v_session.scope = 'all_patients' or entry.patient_id = v_session.patient_id)
				and (v_after_id is null or entry.id::text > v_after_id)
			order by entry.id::text
			limit v_limit + 1
		) page_row;
	elsif p_dataset = 'appointments' then
		select coalesce(
			jsonb_agg(to_jsonb(page_row) order by page_row.appointment_id),
			'[]'::jsonb
		)
		into v_rows
		from (
			select
				appointment.id::text as appointment_id,
				appointment.patient_id::text as patient_id,
				appointment.starts_at,
				appointment.ends_at,
				appointment.status,
				appointment.source,
				appointment.service_name_snapshot,
				appointment.internal_note,
				appointment.professional_name_snapshot,
				case
					when jsonb_typeof(appointment.price_quote_snapshot -> 'amount') = 'number'
						then appointment.price_quote_snapshot ->> 'amount'
					else null
				end as quoted_particular_amount,
				case
					when jsonb_typeof(appointment.price_quote_snapshot -> 'insurance_amount') = 'number'
						then appointment.price_quote_snapshot ->> 'insurance_amount'
					else null
				end as quoted_insurance_amount,
				appointment.confirmed_at,
				appointment.cancelled_at,
				appointment.reschedule_requested_at,
				appointment.cancelled_reason,
				appointment.created_at,
				appointment.updated_at
			from public.appointments appointment
			join public.patients patient
				on patient.business_id = appointment.business_id
				and patient.id = appointment.patient_id
			where appointment.business_id = v_session.business_id
				and (v_session.scope = 'all_patients' or appointment.patient_id = v_session.patient_id)
				and (v_after_id is null or appointment.id::text > v_after_id)
			order by appointment.id::text
			limit v_limit + 1
		) page_row;
	elsif p_dataset = 'appointment_professionals' then
		select coalesce(
			jsonb_agg(to_jsonb(page_row) order by page_row.allocation_id),
			'[]'::jsonb
		)
		into v_rows
		from (
			select
				allocation.id::text as allocation_id,
				allocation.appointment_id::text as appointment_id,
				appointment.patient_id::text as patient_id,
				allocation.professional_id::text as professional_id,
				allocation.professional_name_snapshot as professional_name,
				allocation.is_primary,
				allocation.position
			from public.appointment_professionals allocation
			join public.appointments appointment
				on appointment.business_id = allocation.business_id
				and appointment.id = allocation.appointment_id
			where allocation.business_id = v_session.business_id
				and (v_session.scope = 'all_patients' or appointment.patient_id = v_session.patient_id)
				and (v_after_id is null or allocation.id::text > v_after_id)
			order by allocation.id::text
			limit v_limit + 1
		) page_row;
	else
		select coalesce(
			jsonb_agg(to_jsonb(page_row) order by page_row.follow_up_id),
			'[]'::jsonb
		)
		into v_rows
		from (
			select
				follow_up.id::text as follow_up_id,
				follow_up.patient_id::text as patient_id,
				follow_up.remind_on,
				follow_up.message,
				follow_up.status,
				follow_up.assigned_professional_id::text as assigned_professional_id,
				professional.name as assigned_professional_name,
				follow_up.done_at,
				follow_up.created_at,
				follow_up.updated_at
			from public.follow_ups follow_up
			join public.patients patient
				on patient.business_id = follow_up.business_id
				and patient.id = follow_up.patient_id
			left join public.professionals professional
				on professional.business_id = follow_up.business_id
				and professional.id = follow_up.assigned_professional_id
			where follow_up.business_id = v_session.business_id
				and (v_session.scope = 'all_patients' or follow_up.patient_id = v_session.patient_id)
				and (v_after_id is null or follow_up.id::text > v_after_id)
			order by follow_up.id::text
			limit v_limit + 1
		) page_row;
	end if;

	v_candidate_count := jsonb_array_length(v_rows);
	if v_candidate_count > 0 then
		with row_sizes as (
			select
				item.ordinality::integer as row_number,
				sum(octet_length(item.value::text)) over (order by item.ordinality) as bytes_so_far
			from jsonb_array_elements(v_rows) with ordinality as item(value, ordinality)
		)
		select coalesce(max(row_number), 1)
		into v_keep_count
		from row_sizes
		where row_number <= v_limit
			and (row_number = 1 or bytes_so_far <= v_page_max_bytes);
	end if;

	v_has_more := v_candidate_count > v_keep_count;
	if v_has_more then
		v_last_row := v_rows -> (v_keep_count - 1);
		if p_dataset = 'custom_fields' then
			v_next_cursor := jsonb_build_object(
				'patient_id', v_last_row ->> 'patient_id',
				'field_key', v_last_row ->> 'field_key'
			);
		elsif p_dataset = 'patients' then
			v_next_cursor := jsonb_build_object('id', v_last_row ->> 'patient_id');
		elsif p_dataset = 'clinical_entries' then
			v_next_cursor := jsonb_build_object('id', v_last_row ->> 'clinical_entry_id');
		elsif p_dataset = 'appointments' then
			v_next_cursor := jsonb_build_object('id', v_last_row ->> 'appointment_id');
		elsif p_dataset = 'appointment_professionals' then
			v_next_cursor := jsonb_build_object('id', v_last_row ->> 'allocation_id');
		else
			v_next_cursor := jsonb_build_object('id', v_last_row ->> 'follow_up_id');
		end if;
	end if;

	select coalesce(jsonb_agg(item.value order by item.ordinality), '[]'::jsonb)
	into v_rows
	from jsonb_array_elements(v_rows) with ordinality as item(value, ordinality)
	where item.ordinality <= v_keep_count;

	update public.patient_export_sessions
	set
		status = 'streaming',
		last_accessed_at = statement_timestamp()
	where id = v_session.id;

	return jsonb_build_object(
		'ok', true,
		'export_id', v_session.id,
		'dataset', p_dataset,
		'rows', v_rows,
		'row_count', jsonb_array_length(v_rows),
		'next_cursor', v_next_cursor,
		'done', not v_has_more,
		'expires_at', v_session.expires_at
	);
exception
	when others then
		if v_session.id is not null then
			perform private.fail_patient_export_session(v_session.id, 'dependency_unavailable');
		end if;
		return jsonb_build_object('ok', false, 'error_code', 'EXPORT_DEPENDENCY_UNAVAILABLE');
end;
$$;

revoke all on function public.read_patient_export_page(uuid, uuid, text, jsonb, integer)
	from public, anon, authenticated;
grant execute on function public.read_patient_export_page(uuid, uuid, text, jsonb, integer)
	to service_role;

commit;
