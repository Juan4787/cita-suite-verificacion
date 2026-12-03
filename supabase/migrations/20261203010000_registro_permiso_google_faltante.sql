-- Lote 8 (UX-028): registra en audit_logs cada regreso de Google OAuth sin la casilla
-- de Google Calendar marcada, distinguiendo si el consentimiento venía forzado o no.
-- Conserva exactamente la firma, security definer, search_path y permisos existentes
-- (sin cambios en database.types.ts ni en calendar_action_status / actividad del paciente).
begin;

create or replace function public.record_patient_calendar_metric(
  p_token text,
  p_legacy boolean,
  p_kind text,
  p_variant text default null
)
returns boolean
language plpgsql
volatile
security definer
set search_path = pg_catalog, pg_temp
as $$
declare
  a public.appointments;
  v_require_future boolean;
  v_action text;
  v_metadata jsonb;
begin
  if p_kind is null
    or p_kind not in ('android_intent', 'maps', 'google_permission_missing')
    or (p_kind = 'android_intent' and p_variant is not null and p_variant not in ('data', 'type'))
    or (p_kind = 'maps' and p_variant is not null)
    or (p_kind = 'google_permission_missing' and (p_variant is null or p_variant not in ('forced', 'not_forced')))
  then
    raise exception 'CALENDAR_OBSERVATION_INVALID';
  end if;

  -- Audit-only commands never update patient activity or appointment coverage.
  v_require_future := p_kind in ('android_intent', 'google_permission_missing');
  a := private.lock_patient_push_management(p_token, p_legacy, v_require_future);

  v_action := case p_kind
    when 'maps' then 'appointment.maps_opened'
    when 'android_intent' then 'appointment.calendar_intent_attempt'
    else 'appointment.google_calendar_permission_missing'
  end;

  v_metadata := case p_kind
    when 'maps' then jsonb_build_object('source', 'public_token')
    when 'android_intent' then jsonb_build_object(
      'method', 'android_intent',
      'variant', p_variant,
      'calendar_status_at_attempt', a.calendar_action_status
    )
    else jsonb_build_object(
      'consent_mode', p_variant,
      'calendar_status_at_attempt', a.calendar_action_status
    )
  end;

  insert into public.audit_logs(business_id, user_id, action, entity_type, entity_id, metadata)
  values(a.business_id, null, v_action, 'appointment', a.id, v_metadata);

  perform private.lock_patient_push_management(p_token, p_legacy, v_require_future);
  return true;
end $$;

revoke all on function public.record_patient_calendar_metric(text, boolean, text, text)
  from public, anon, authenticated, service_role;
grant execute on function public.record_patient_calendar_metric(text, boolean, text, text)
  to service_role;

notify pgrst, 'reload schema';

commit;
