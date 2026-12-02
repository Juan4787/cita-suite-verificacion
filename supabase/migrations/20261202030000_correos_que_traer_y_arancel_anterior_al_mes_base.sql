-- Lote 7 (decisiones de Juan del 2 de diciembre de 2026; plan de ejecución
-- docs/plans/implementacion-decisiones-20261201.md, secciones 2, 6.16 y 6.21).
--
-- 1. Bloque «Qué traer» en correos activos (6.16):
--    - Extrae el cálculo de indicaciones por obra social a `private.appointment_insurance_instructions(uuid)`,
--      conservando intactos la firma, el contrato `{insurance, notes}` y los permisos (`service_role`)
--      de `public.appointment_insurance_instructions(uuid)`.
--    - `private.appointment_management_snapshot` agrega `insurance_instruction_notes`: únicamente el
--      arreglo de textos aplicables para turnos activos futuros (`[]` en cancelados o pasados), nunca
--      el nombre de la obra social ni datos clínicos. Como `claim_appointment_email_batch` llama al
--      snapshot al reclamar cada correo, cualquier corrección de obra social en la ficha se refleja
--      automáticamente en los correos siguientes.
-- 2. Turnos con fecha anterior al mes base de un arancel (6.21):
--    - `private.resolve_service_price` devuelve `null` cuando `date_trunc('month', p_date)::date < policy.base_month`,
--      permitiendo crear o importar turnos anteriores al mes base sin arancel registrado (`price_quote_snapshot = null`)
--      en vez de rechazarlos con `PRICE_DATE_INVALID`. Usa `greatest(today, policy.base_month)` para el importe vigente.
--    - `private.calculate_policy_amount_for_base` y `private.calculate_policy_monthly_amount` conservan intacto su
--      contrato (`PRICE_DATE_INVALID` ante meses anteriores al base, nulos o > 600 meses).
--
-- Retrocompatibilidad con Worker `64dd84f6` (`ad9504c0`):
--   100 % compatible y aditiva: no modifica tablas, columnas ni firmas públicas (`database.types.ts` idéntico).
begin;
set local lock_timeout = '5s';
set local statement_timeout = '120s';

-- ============================================================================
-- 1. Indicaciones por obra social: ayudante privado compartido + snapshot
-- ============================================================================

create or replace function private.appointment_insurance_instructions(p_appointment_id uuid)
returns jsonb
language plpgsql stable security definer set search_path = pg_catalog, pg_temp as $$
declare
  v_insurance text;
  v_label text;
  v_notes jsonb := '[]'::jsonb;
  v_form record;
  v_field jsonb;
  v_note jsonb;
begin
  select nullif(trim(p.insurance), '') into v_insurance
  from public.appointments a
  join public.patients p on p.id = a.patient_id and p.business_id = a.business_id
  where a.id = p_appointment_id;
  if v_insurance is null then
    return jsonb_build_object('insurance', null, 'notes', '[]'::jsonb);
  end if;
  -- Cada profesional del turno, en su orden; las indicaciones repetidas entre profesionales van una vez.
  for v_form in
    select forms.fields
    from public.appointment_professionals ap
    join public.appointments a on a.id = ap.appointment_id and a.business_id = ap.business_id
    join public.professional_booking_forms forms on forms.professional_id = ap.professional_id and forms.business_id = ap.business_id
    where ap.appointment_id = p_appointment_id
    order by ap.position, ap.professional_id
  loop
    for v_field in select value from jsonb_array_elements(v_form.fields) loop
      if v_field->>'patientField' is distinct from 'insurance' or v_field->>'kind' is distinct from 'choice' or not v_field ? 'optionNotes' then
        continue;
      end if;
      for v_note in select value from jsonb_array_elements(v_field->'optionNotes') loop
        if exists (select 1 from jsonb_array_elements_text(v_note->'options') o where lower(trim(o)) = lower(v_insurance)) then
          if v_label is null then
            select o into v_label from jsonb_array_elements_text(v_note->'options') o where lower(trim(o)) = lower(v_insurance) limit 1;
          end if;
          if not v_notes @> jsonb_build_array(trim(v_note->>'text')) then
            v_notes := v_notes || jsonb_build_array(trim(v_note->>'text'));
          end if;
        end if;
      end loop;
    end loop;
  end loop;
  return jsonb_build_object('insurance', coalesce(v_label, v_insurance), 'notes', v_notes);
end $$;

revoke all on function private.appointment_insurance_instructions(uuid) from public, anon, authenticated, service_role;

create or replace function public.appointment_insurance_instructions(p_appointment_id uuid)
returns jsonb
language sql stable security definer set search_path = pg_catalog, pg_temp as $$
  select private.appointment_insurance_instructions(p_appointment_id)
$$;

revoke all on function public.appointment_insurance_instructions(uuid) from public, anon, authenticated, service_role;
grant execute on function public.appointment_insurance_instructions(uuid) to service_role;

-- Expone `insurance_instruction_notes` (sólo los textos aplicables en turnos activos futuros, nunca el
-- nombre de la obra social) para el bloque «Qué traer» de los correos activos.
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
  v_insurance_instruction_notes jsonb := '[]'::jsonb;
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
    v_insurance_instruction_notes := coalesce(private.appointment_insurance_instructions(a.id)->'notes', '[]'::jsonb);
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
    'insurance_instruction_notes', v_insurance_instruction_notes,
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
-- 2. Aranceles: fechas anteriores al mes base quedan sin arancel registrado
-- ============================================================================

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

  if date_trunc('month', p_date)::date < policy.base_month then
    return null;
  end if;

  select (statement_timestamp() at time zone timezone)::date into today
  from public.businesses where id = p_business_id;

  fee := private.calculate_policy_amount_for_base(policy, policy.base_amount, p_date);
  current_fee := private.calculate_policy_amount_for_base(policy, policy.base_amount, greatest(today, policy.base_month));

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
    insurance_current_fee := private.calculate_policy_amount_for_base(policy, policy.insurance_base_amount, greatest(today, policy.base_month));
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

commit;
