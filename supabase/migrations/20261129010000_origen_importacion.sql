-- ============================================================================
-- Entrega Natalia — Paso 4: Origen «importación» (source = 'import') y lotes
-- reversibles de importación de planilla (migración #176)
--
-- Plan: docs/plans/entrega-natalia-implementacion.md (secciones 3 y 10)
--
-- 1. Agrega 'import' a appointments.source y a ignore_break_source_check.
-- 2. private.record_appointment_email_event(): omite booking_receipt en INSERT
--    cuando new.source = 'import'. Conserva cancellation_receipt y
--    reschedule_receipt en UPDATE posteriores, y plan_appointment_email_work
--    sigue emitiendo reminder_72h y reminder_24h normalmente.
-- 3. private.deposit_terms(): devuelve required = false cuando p_source = 'import'
--    (fuente única de verdad para no exigir seña ni crear requisitos impagos
--    al importar, incluso con deposit_policies.enabled y applies_to_manual).
-- 4. Tablas privadas private.spreadsheet_import_batches y
--    private.spreadsheet_import_records + private.undo_spreadsheet_import_batch()
--    exclusivas de operación backend (revocadas de public, anon, authenticated
--    y service_role) para revertir atómicamente una importación sin tocar
--    datos ajenos al lote.
--
-- Compatibilidad de vuelta atrás:
--   100% aditiva respecto de Worker Lote 3 (1382eda3 / migración 175). No cambia
--   firmas ni tablas públicas existentes; database.types.ts permanece intacto.
-- ============================================================================

-- 1. Restricciones de appointments.source
alter table public.appointments
  drop constraint if exists appointments_source_check;

alter table public.appointments
  add constraint appointments_source_check
  check (source in ('public_booking', 'manual', 'whatsapp_bot', 'admin', 'import'));

alter table public.appointments
  drop constraint if exists appointments_ignore_break_source_check;

alter table public.appointments
  add constraint appointments_ignore_break_source_check
  check (
    (not ignore_break)
    or (source in ('manual', 'admin', 'import'))
    or (updated_by_user_id is not null)
  );

-- 2. Disparador de correos de turnos: omitir booking_receipt en alta importada
create or replace function private.record_appointment_email_event() returns trigger
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare v_revision bigint; v_generation bigint; v_purpose text; v_enabled boolean;
begin
  if tg_op = 'UPDATE' and (new.starts_at, new.ends_at, new.service_id, new.professional_id)
    is distinct from (old.starts_at, old.ends_at, old.service_id, old.professional_id) then
    update public.appointment_management_states set schedule_revision = schedule_revision + 1, schedule_changed_at = clock_timestamp()
    where business_id = new.business_id and appointment_id = new.id returning schedule_revision into v_revision;
  end if;
  if v_revision is null then
    select schedule_revision into v_revision from public.appointment_management_states where business_id = new.business_id and appointment_id = new.id;
  end if;
  select email_producer_enabled into v_enabled from private.appointment_management_runtime where singleton for share;
  if v_enabled is not true then return null; end if;
  if not private.email_sender_ready(new.business_id) then return null; end if;
  if tg_op = 'INSERT' and new.source is distinct from 'import' and new.status in ('reserved', 'confirmed', 'reschedule_requested') then
    v_purpose := 'booking_receipt';
  elsif tg_op = 'UPDATE' and new.status = 'cancelled' and old.status in ('reserved', 'confirmed', 'reschedule_requested') then
    v_purpose := 'cancellation_receipt';
  elsif tg_op = 'UPDATE' and new.status in ('reserved', 'confirmed', 'reschedule_requested') and old.status in ('reserved', 'confirmed', 'reschedule_requested')
    and (new.starts_at, new.ends_at) is distinct from (old.starts_at, old.ends_at) then
    v_purpose := 'reschedule_receipt';
  end if;
  if v_purpose is not null then
    select generation into v_generation from public.appointment_management_states where business_id = new.business_id and appointment_id = new.id;
    insert into private.appointment_email_events(business_id, appointment_id, schedule_revision, management_generation, purpose)
    values(new.business_id, new.id, v_revision, v_generation, v_purpose)
    on conflict(business_id, appointment_id, schedule_revision, management_generation, purpose) do nothing;
  end if;
  return null;
end $$;

revoke all on function private.record_appointment_email_event() from public, anon, authenticated, service_role;

-- 3. Términos de seña: turnos con origen 'import' no exigen seña
create or replace function private.deposit_terms(
  p_business_id uuid,
  p_service_id uuid,
  p_source text,
  p_starts_at timestamptz,
  p_from timestamptz,
  p_quote jsonb
) returns jsonb
language plpgsql stable security definer set search_path = pg_catalog, pg_temp as $$
declare
  v_policy public.deposit_policies;
  v_timezone text;
  v_amount record;
  v_schedule record;
begin
  if not coalesce((select da.enabled from private.deposit_automation da where da.singleton), false) then
    return jsonb_build_object('required', false);
  end if;
  if p_source = 'import' then
    return jsonb_build_object('required', false);
  end if;
  select * into v_policy from public.deposit_policies dp where dp.business_id = p_business_id;
  if not found or not v_policy.enabled
    or (p_source is distinct from 'public_booking' and not v_policy.applies_to_manual)
    or exists(select 1 from public.deposit_service_exclusions e where e.business_id = p_business_id and e.service_id = p_service_id) then
    return jsonb_build_object('required', false);
  end if;
  select * into v_amount from private.deposit_amount(v_policy, p_business_id, p_quote);
  if v_amount.amount is null then return jsonb_build_object('required', false); end if;
  select b.timezone into v_timezone from public.businesses b where b.id = p_business_id;
  select * into v_schedule from private.deposit_schedule(
    p_starts_at, p_from, v_timezone,
    v_policy.request_days, v_policy.deadline_hours, v_policy.min_payment_hours, v_policy.late_booking_payment_hours
  );
  return jsonb_build_object(
    'required', true,
    'amount', v_amount.amount,
    'currency', 'ARS',
    'percentage', v_amount.percentage,
    'reference_amount', v_amount.reference_amount,
    'request_from', v_schedule.request_from,
    'due_at', v_schedule.due_at,
    'auto_cancel', v_schedule.auto_cancel and v_policy.auto_cancel_enabled,
    'transfer_details', v_policy.transfer_details,
    'policy_revision', v_policy.revision,
    'request_days', v_policy.request_days,
    'deadline_hours', v_policy.deadline_hours,
    'min_payment_hours', v_policy.min_payment_hours,
    'late_booking_payment_hours', v_policy.late_booking_payment_hours
  );
end $$;

revoke all on function private.deposit_terms(uuid, uuid, text, timestamptz, timestamptz, jsonb) from public, anon, authenticated, service_role;

-- 4. Registro de lotes de importación y reversión atómica en esquema private
create table if not exists private.spreadsheet_import_batches (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  label text not null check (char_length(btrim(label)) between 1 and 200),
  source_checksum text not null check (char_length(btrim(source_checksum)) between 1 and 128),
  cutoff_date date not null,
  summary jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  undone_at timestamptz,
  undo_summary jsonb
);

create index if not exists spreadsheet_import_batches_business_created_idx
  on private.spreadsheet_import_batches (business_id, created_at desc);

create table if not exists private.spreadsheet_import_records (
  id bigint generated always as identity primary key,
  batch_id uuid not null references private.spreadsheet_import_batches(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  entity_type text not null check (entity_type in ('patient', 'appointment', 'appointment_deposit', 'availability_exception')),
  entity_id uuid not null,
  created_at timestamptz not null default now(),
  unique (batch_id, entity_type, entity_id)
);

create index if not exists spreadsheet_import_records_batch_entity_idx
  on private.spreadsheet_import_records (batch_id, entity_type);

create or replace function private.undo_spreadsheet_import_batch(p_batch_id uuid)
returns jsonb
language plpgsql
set search_path = pg_catalog, pg_temp
as $$
declare
  v_batch private.spreadsheet_import_batches;
  v_deposits_deleted integer := 0;
  v_appointments_deleted integer := 0;
  v_appointments_skipped integer := 0;
  v_exceptions_deleted integer := 0;
  v_patients_deleted integer := 0;
  v_patients_skipped integer := 0;
  v_undone_at timestamptz := clock_timestamp();
  v_summary jsonb;
begin
  select * into v_batch
  from private.spreadsheet_import_batches
  where id = p_batch_id
  for update;

  if not found then
    raise exception 'SPREADSHEET_IMPORT_BATCH_NOT_FOUND';
  end if;

  if v_batch.undone_at is not null then
    return jsonb_build_object(
      'batch_id', p_batch_id,
      'business_id', v_batch.business_id,
      'already_undone', true,
      'undone_at', v_batch.undone_at,
      'undo_summary', coalesce(v_batch.undo_summary, '{}'::jsonb)
    );
  end if;

  -- 1. Señas explícitas registradas por el lote (entity_id = appointment_id;
  --    si el turno se borra en el paso 2, también se limpian en cascada sus requisitos y eventos).
  delete from public.appointment_deposits d
  where d.business_id = v_batch.business_id
    and d.appointment_id in (
      select r.entity_id
      from private.spreadsheet_import_records r
      where r.batch_id = p_batch_id
        and r.business_id = v_batch.business_id
        and r.entity_type = 'appointment_deposit'
    );
  get diagnostics v_deposits_deleted = row_count;

  -- 2. Turnos creados por el lote (se omiten si recibieron documentos clínicos
  --    vinculados después de la carga para no violar RESTRICT ni perder historia).
  delete from public.appointments a
  where a.business_id = v_batch.business_id
    and a.id in (
      select r.entity_id
      from private.spreadsheet_import_records r
      where r.batch_id = p_batch_id
        and r.business_id = v_batch.business_id
        and r.entity_type = 'appointment'
    )
    and not exists (
      select 1
      from public.patient_radiographs pr
      where pr.business_id = a.business_id
        and pr.appointment_id = a.id
    );
  get diagnostics v_appointments_deleted = row_count;

  select count(*)::integer into v_appointments_skipped
  from public.appointments a
  where a.business_id = v_batch.business_id
    and a.id in (
      select r.entity_id
      from private.spreadsheet_import_records r
      where r.batch_id = p_batch_id
        and r.business_id = v_batch.business_id
        and r.entity_type = 'appointment'
    );

  -- 3. Bloqueos de agenda (rojos) creados por el lote.
  delete from public.availability_exceptions e
  where e.business_id = v_batch.business_id
    and e.id in (
      select r.entity_id
      from private.spreadsheet_import_records r
      where r.batch_id = p_batch_id
        and r.business_id = v_batch.business_id
        and r.entity_type = 'availability_exception'
    );
  get diagnostics v_exceptions_deleted = row_count;

  -- 4. Fichas de pacientes creadas por el lote que no tengan datos ajenos al lote.
  delete from public.patients p
  where p.business_id = v_batch.business_id
    and p.id in (
      select r.entity_id
      from private.spreadsheet_import_records r
      where r.batch_id = p_batch_id
        and r.business_id = v_batch.business_id
        and r.entity_type = 'patient'
    )
    and not exists (
      select 1 from public.appointments a
      where a.business_id = p.business_id and a.patient_id = p.id
    )
    and not exists (
      select 1 from public.appointment_deposit_requirements dr
      where dr.business_id = p.business_id and dr.patient_id = p.id
    )
    and not exists (
      select 1 from public.appointment_intake_responses ir
      where ir.business_id = p.business_id and ir.patient_id = p.id
    )
    and not exists (
      select 1 from public.appointment_intake_submissions isub
      where isub.business_id = p.business_id and isub.patient_id = p.id
    )
    and not exists (
      select 1 from public.appointment_patient_information_contexts pic
      where pic.business_id = p.business_id and pic.patient_id_snapshot = p.id
    )
    and not exists (
      select 1 from public.patient_radiographs pr
      where pr.business_id = p.business_id and pr.patient_id = p.id
    )
    and not exists (
      select 1 from public.clinical_entries ce
      where ce.business_id = p.business_id and ce.patient_id = p.id
    )
    and not exists (
      select 1 from public.follow_ups fu
      where fu.business_id = p.business_id and fu.patient_id = p.id
    );
  get diagnostics v_patients_deleted = row_count;

  select count(*)::integer into v_patients_skipped
  from public.patients p
  where p.business_id = v_batch.business_id
    and p.id in (
      select r.entity_id
      from private.spreadsheet_import_records r
      where r.batch_id = p_batch_id
        and r.business_id = v_batch.business_id
        and r.entity_type = 'patient'
    );

  v_summary := jsonb_build_object(
    'deposits_deleted', v_deposits_deleted,
    'appointments_deleted', v_appointments_deleted,
    'appointments_skipped', v_appointments_skipped,
    'availability_exceptions_deleted', v_exceptions_deleted,
    'patients_deleted', v_patients_deleted,
    'patients_skipped', v_patients_skipped
  );

  update private.spreadsheet_import_batches
  set undone_at = v_undone_at,
      undo_summary = v_summary
  where id = p_batch_id;

  return jsonb_build_object(
    'batch_id', p_batch_id,
    'business_id', v_batch.business_id,
    'already_undone', false,
    'undone_at', v_undone_at,
    'undo_summary', v_summary
  );
end $$;

revoke all on table private.spreadsheet_import_batches, private.spreadsheet_import_records from public, anon, authenticated, service_role;
revoke all on sequence private.spreadsheet_import_records_id_seq from public, anon, authenticated, service_role;
revoke all on function private.undo_spreadsheet_import_batch(uuid) from public, anon, authenticated, service_role;

notify pgrst, 'reload schema';
