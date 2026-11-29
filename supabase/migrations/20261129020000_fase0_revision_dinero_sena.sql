-- ============================================================================
-- Fase 0 — Revisión del dinero de la seña (migración #177)
--
-- Plan: docs/plans/auditoria-experiencia-de-uso.md (sección 6, Fase 0)
-- Registro: docs/plans/registro-auditoria-experiencia-de-uso.md (SEÑA-001 a SEÑA-006)
--
-- 1. SEÑA-001 (Crítica): private.create_appointment_deposit() admite el avance
--    natural del reloj (hasta 30 min hacia adelante, nunca hacia atrás) al validar
--    x-cita-deposit-terms.dueAt cuando late_booking_payment_hours está configurado.
--    Sin esto, toda reserva pública entre 2 y 9 días antes del turno fallaba en
--    bucle con DEPOSIT_TERMS_CHANGED.
-- 2. SEÑA-002 (Crítica): private.reschedule_appointment_deposit() y
--    private.appointment_reschedule_financial_terms() preservan el aviso «Ya
--    transferí» (patient_payment_notice_at) y mantienen auto_cancel = false al
--    reprogramar un turno con seña pendiente, evitando cancelar automáticamente
--    el turno de un paciente que ya transfirió y avisó.
-- 3. SEÑA-003 (Alta): reemplaza el índice único parcial
--    patient_deposit_credits_one_applied_per_appointment por
--    patient_deposit_credits_one_applied_per_requirement sobre
--    (business_id, applied_requirement_id), conservando la unicidad global de
--    appointment_deposits(applied_credit_id). Permite aplicar un segundo crédito
--    al nuevo requisito si el anterior se perdió en una reprogramación tardía.
-- 4. SEÑA-004 (Alta): en reprogramaciones sobre turnos importados (source = 'import')
--    que ya tenían seña pagada, evalúa el monto vigente y la nueva obligación tras
--    pérdida usando origen 'manual', preservando required = false en el alta masiva.
-- 5. SEÑA-006 (Media): clear_appointment_deposit_payment_notice() traslada la
--    supresión de auto_cancel a auto_cancel_suppressed_by_patient_exemption cuando
--    el paciente tiene P3 activa al momento de marcar «No llegó el pago».
--
-- Retrocompatibilidad con Worker 8a827f45 (2eb6fbea):
--   100 % compatible. No cambia tablas, columnas ni firmas públicas;
--   database.types.ts permanece idéntico.
-- ============================================================================
begin;
set local lock_timeout = '5s';
set local statement_timeout = '120s';

-- ============================================================================
-- 1. SEÑA-003: unicidad de crédito aplicado por requisito (no por turno histórico)
-- ============================================================================

drop index if exists public.patient_deposit_credits_one_applied_per_appointment;

create unique index if not exists patient_deposit_credits_one_applied_per_requirement
  on public.patient_deposit_credits(business_id, applied_requirement_id)
  where status = 'applied' and applied_requirement_id is not null;

-- ============================================================================
-- 2. SEÑA-001: validación de x-cita-deposit-terms con late_booking_payment_hours
-- ============================================================================

create or replace function private.create_appointment_deposit() returns trigger
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare
  v jsonb;
  v_expected jsonb;
  v_raw_expected text;
  v_patient_exempt boolean := false;
  v_policy_auto_cancel boolean;
  v_effective_auto_cancel boolean;
  v_suppressed_by_exemption boolean;
  v_expected_due timestamptz;
  v_actual_due timestamptz;
  v_due_mismatch boolean := false;
begin
  if new.status <> 'reserved' then return null; end if;
  perform 1 from public.deposit_policies dp where dp.business_id = new.business_id for share;
  v := private.deposit_terms(new.business_id, new.service_id, new.source, new.starts_at, new.created_at, new.price_quote_snapshot);

  select coalesce(pt.exempt_from_deposit_auto_cancel, false)
  into v_patient_exempt
  from public.patients pt
  where pt.business_id = new.business_id and pt.id = new.patient_id;

  v_policy_auto_cancel := coalesce((v->>'auto_cancel')::boolean, false);
  v_effective_auto_cancel := v_policy_auto_cancel and not coalesce(v_patient_exempt, false);
  v_suppressed_by_exemption := v_policy_auto_cancel and coalesce(v_patient_exempt, false);

  if new.source = 'public_booking' then
    begin
      v_raw_expected := nullif(current_setting('request.headers', true), '')::jsonb->>'x-cita-deposit-terms';
      if v_raw_expected is not null then
        v_expected := v_raw_expected::jsonb;
        if v_expected = '"unknown"'::jsonb then null;
        elsif v_expected = '"none"'::jsonb then
          if (v->>'required')::boolean is true then raise exception 'DEPOSIT_TERMS_CHANGED'; end if;
        elsif jsonb_typeof(v_expected) = 'object' then
          if jsonb_typeof(v_expected->'amount') is distinct from 'number'
            or jsonb_typeof(v_expected->'dueAt') is distinct from 'string'
            or jsonb_typeof(v_expected->'autoCancel') is distinct from 'boolean'
            or (v_expected->>'amount')::numeric not between 1 and 1000000000000
            or (v_expected->>'amount')::numeric <> trunc((v_expected->>'amount')::numeric) then
            raise exception 'DEPOSIT_TERMS_CHANGED';
          end if;
          if (v->>'required')::boolean is true then
            v_expected_due := (v_expected->>'dueAt')::timestamptz;
            v_actual_due := (v->>'due_at')::timestamptz;
            if v_expected_due is distinct from v_actual_due then
              if (v->>'late_booking_payment_hours') is null
                or v_actual_due < v_expected_due
                or v_actual_due > v_expected_due + interval '30 minutes' then
                v_due_mismatch := true;
              end if;
            end if;
            if (v_expected->>'amount')::numeric is distinct from (v->>'amount')::numeric
              or v_due_mismatch
              or ((v_expected->>'autoCancel')::boolean is false and v_effective_auto_cancel is true) then
              raise exception 'DEPOSIT_TERMS_CHANGED';
            end if;
          end if;
        else
          raise exception 'DEPOSIT_TERMS_CHANGED';
        end if;
      end if;
    exception when others then
      raise exception 'DEPOSIT_TERMS_CHANGED';
    end;
  end if;

  if (v->>'required')::boolean is not true then return null; end if;

  insert into public.appointment_deposits(
    appointment_id, business_id, amount, percentage, reference_amount,
    request_days, deadline_hours, min_payment_hours, late_booking_payment_hours,
    policy_revision, request_from, due_at, auto_cancel, auto_cancel_suppressed_by_patient_exemption
  )
  values(
    new.id, new.business_id, (v->>'amount')::bigint, (v->>'percentage')::numeric, (v->>'reference_amount')::bigint,
    (v->>'request_days')::integer, (v->>'deadline_hours')::integer, (v->>'min_payment_hours')::integer,
    (v->>'late_booking_payment_hours')::integer,
    (v->>'policy_revision')::bigint, (v->>'request_from')::timestamptz, (v->>'due_at')::timestamptz,
    v_effective_auto_cancel, v_suppressed_by_exemption
  );
  return null;
end $$;

-- ============================================================================
-- 3. SEÑA-002: preservar «Ya transferí» y auto_cancel = false al reprogramar
-- ============================================================================

create or replace function private.reschedule_appointment_deposit() returns trigger
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare
  d public.appointment_deposits;
  v_timezone text;
  s record;
  v_now timestamptz;
  v_patient_exempt boolean := false;
  v_base_auto_cancel boolean;
begin
  if new.starts_at is not distinct from old.starts_at then return null; end if;
  select * into d from public.appointment_deposits ad
  where ad.appointment_id = new.id and ad.business_id = new.business_id and ad.status = 'pending' for update;
  if not found then return null; end if;
  v_now := clock_timestamp();
  select b.timezone into v_timezone from public.businesses b where b.id = new.business_id;
  select coalesce(pt.exempt_from_deposit_auto_cancel, false) into v_patient_exempt
  from public.patients pt where pt.business_id = new.business_id and pt.id = new.patient_id;
  select * into s from private.deposit_schedule(
    new.starts_at, v_now, v_timezone,
    d.request_days, d.deadline_hours, d.min_payment_hours, d.late_booking_payment_hours
  );
  v_base_auto_cancel := (d.auto_cancel or d.auto_cancel_suppressed_by_patient_exemption or d.auto_cancel_suppressed_by_payment_notice) and s.auto_cancel;
  if d.patient_payment_notice_at is not null then
    update public.appointment_deposits
    set request_from = s.request_from,
        due_at = s.due_at,
        auto_cancel = false,
        auto_cancel_suppressed_by_payment_notice = v_base_auto_cancel,
        auto_cancel_suppressed_by_patient_exemption = false,
        revision = d.revision + 1,
        updated_at = v_now
    where appointment_id = d.appointment_id;
  else
    update public.appointment_deposits
    set request_from = s.request_from,
        due_at = s.due_at,
        auto_cancel = v_base_auto_cancel and not coalesce(v_patient_exempt, false),
        auto_cancel_suppressed_by_patient_exemption = v_base_auto_cancel and coalesce(v_patient_exempt, false),
        revision = d.revision + 1,
        updated_at = v_now
    where appointment_id = d.appointment_id;
  end if;
  return null;
end $$;

-- ============================================================================
-- 4. SEÑA-006: trasladar supresión a P3 si el paciente estaba exento al limpiar aviso
-- ============================================================================

create or replace function public.clear_appointment_deposit_payment_notice(
  p_business_id uuid,
  p_appointment_id uuid,
  p_expected_revision bigint
) returns jsonb
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare
  a public.appointments;
  d public.appointment_deposits;
  dp public.deposit_policies;
  r public.appointment_deposit_requirements;
  v_patient_exempt boolean := false;
  v_now timestamptz;
  v_base_eligible boolean := false;
  v_restore_auto_cancel boolean := false;
  v_preserve_exemption_suppression boolean := false;
begin
  if p_business_id is null or p_appointment_id is null or p_expected_revision is null or p_expected_revision < 1 then
    raise exception 'DEPOSIT_ACTION_INVALID';
  end if;
  if private.deposit_actor(p_business_id, array['owner', 'admin', 'reception']) is null then
    raise exception 'DEPOSIT_FORBIDDEN';
  end if;

  select * into a from public.appointments where business_id = p_business_id and id = p_appointment_id for no key update;
  if not found then raise exception 'DEPOSIT_NOT_FOUND'; end if;
  select * into d from public.appointment_deposits where business_id = p_business_id and appointment_id = p_appointment_id for update;
  if not found then raise exception 'DEPOSIT_NOT_FOUND'; end if;
  select * into dp from public.deposit_policies where business_id = p_business_id for share;

  if private.deposit_actor(p_business_id, array['owner', 'admin', 'reception']) is null then
    raise exception 'DEPOSIT_FORBIDDEN';
  end if;

  v_now := clock_timestamp();
  if a.status not in ('reserved', 'confirmed', 'reschedule_requested') or d.status = 'expired' then
    raise exception 'DEPOSIT_APPOINTMENT_CLOSED';
  end if;
  if d.status <> 'pending' then
    raise exception 'DEPOSIT_NOT_PENDING';
  end if;
  if d.revision is distinct from p_expected_revision then
    raise exception 'DEPOSIT_CHANGED';
  end if;
  if d.patient_payment_notice_at is null then
    raise exception 'DEPOSIT_ACTION_INVALID';
  end if;

  select coalesce(pt.exempt_from_deposit_auto_cancel, false) into v_patient_exempt
  from public.patients pt where pt.business_id = p_business_id and pt.id = a.patient_id;

  v_base_eligible := d.auto_cancel_suppressed_by_payment_notice
    and coalesce(dp.enabled, false)
    and coalesce(dp.auto_cancel_enabled, false)
    and d.due_at > v_now
    and (d.late_booking_payment_hours is null or (a.starts_at - d.due_at >= interval '24 hours'));
  v_restore_auto_cancel := v_base_eligible and not coalesce(v_patient_exempt, false);
  v_preserve_exemption_suppression := (v_base_eligible and coalesce(v_patient_exempt, false))
    or d.auto_cancel_suppressed_by_patient_exemption;

  update public.appointment_deposits
  set patient_payment_notice_at = null,
      auto_cancel_suppressed_by_payment_notice = false,
      auto_cancel = v_restore_auto_cancel,
      auto_cancel_suppressed_by_patient_exemption = v_preserve_exemption_suppression,
      revision = d.revision + 1,
      updated_at = v_now
  where appointment_id = d.appointment_id
  returning * into d;

  select * into r from public.appointment_deposit_requirements
  where business_id = p_business_id and appointment_id = p_appointment_id and is_current;
  if found then
    insert into public.appointment_deposit_events(business_id, appointment_id, requirement_id, event_type, amount, actor_id, metadata)
    values(
      p_business_id, p_appointment_id, r.id, 'payment_notice_cleared', 0, auth.uid(),
      jsonb_build_object('restored_auto_cancel', v_restore_auto_cancel)
    );
  end if;

  insert into public.audit_logs(business_id, user_id, action, entity_type, entity_id, metadata)
  values(
    p_business_id, auth.uid(), 'appointment.deposit_payment_notice_cleared', 'appointment', p_appointment_id,
    jsonb_build_object('amount', d.amount, 'restored_auto_cancel', v_restore_auto_cancel)
  );

  if private.deposit_actor(p_business_id, array['owner', 'admin', 'reception']) is null then
    raise exception 'DEPOSIT_FORBIDDEN';
  end if;

  return jsonb_build_object(
    'revision', d.revision,
    'auto_cancel', v_restore_auto_cancel,
    'due_at', d.due_at
  );
end $$;

-- ============================================================================
-- 5. SEÑA-002 + SEÑA-004: términos y comandos de reprogramación (paciente y personal)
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
  v_eval_source text;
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
  v_eval_source := case when a.source = 'import' then 'manual' else a.source end;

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
          v_new_terms := private.deposit_terms(p_business_id, a.service_id, v_eval_source, p_starts_at, p_from, v_effective_quote);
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
    v_auto_cancel := not coalesce(v_patient_exempt, false)
      and not (v_kind = 'reuse_pending' and d.patient_payment_notice_at is not null)
      and schedule.auto_cancel and dp.auto_cancel_enabled
      and (v_kind = 'new_requirement' or d.auto_cancel or d.auto_cancel_suppressed_by_payment_notice);
  end if;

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
  v_eval_source text;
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
        v_eval_source := case when a.source = 'import' then 'manual' else a.source end;
        v_new_amount := private.resolve_current_deposit_amount(v_business, a.service_id, v_eval_source, a.starts_at, v_now, a.price_quote_snapshot);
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
  v_eval_source text;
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
        v_eval_source := case when a.source = 'import' then 'manual' else a.source end;
        if v_forfeited_on_reschedule then
          v_new_terms := private.deposit_terms(p_business_id, a.service_id, v_eval_source, a.starts_at, v_now, a.price_quote_snapshot);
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
          v_new_amount := private.resolve_current_deposit_amount(p_business_id, a.service_id, v_eval_source, a.starts_at, v_now, a.price_quote_snapshot);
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

-- ============================================================================
-- 6. Privilegios explícitos (ninguna función privada expuesta)
-- ============================================================================

revoke all on function
  private.create_appointment_deposit(),
  private.reschedule_appointment_deposit(),
  private.appointment_reschedule_financial_terms(uuid, uuid, timestamptz, timestamptz),
  private.apply_patient_appointment_management_core(text, boolean, uuid, text, text, timestamptz, bigint, jsonb, bigint, text),
  private.apply_staff_appointment_management_core(uuid, uuid, uuid, uuid, text, text, timestamptz, boolean, bigint, text, boolean, boolean, text)
from public, anon, authenticated, service_role;

revoke all on function public.clear_appointment_deposit_payment_notice(uuid, uuid, bigint)
from public, anon, authenticated, service_role;

grant execute on function public.clear_appointment_deposit_payment_notice(uuid, uuid, bigint)
to authenticated;

notify pgrst, 'reload schema';
commit;
