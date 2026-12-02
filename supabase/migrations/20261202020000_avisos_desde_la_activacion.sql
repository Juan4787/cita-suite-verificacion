-- Lote 6 (decisión de Juan del 2 de diciembre de 2026, literal: «es verdad que si saco turno en menos de 24 que
-- mande solo el de 2hs»; plan de ejecución, 6.18). Un aviso programado (24 o 2 horas antes del turno) sale sólo si
-- su momento llega después de que el recordatorio empezó a correr para esa suscripción: al asociarse al turno, al
-- reactivarse después de desactivarse o al reprogramarse el turno. Antes, activar con menos de 24 horas mandaba
-- enseguida el aviso de 24 horas, que la tarjeta no promete.
--
-- Aditiva: la app anterior funciona igual con esta base. Las suscripciones que ya existen parten de su creación.
-- La regla vive en una sola función, private.push_reminder_kind, que usan el reclamo y la revalidación previa al
-- envío. El reclamo antiguo (claim_due_push_reminders) está apagado y no se usa: no cambia.

alter table public.push_subscriptions add column reminders_since timestamptz;
update public.push_subscriptions set reminders_since=created_at;
alter table public.push_subscriptions alter column reminders_since set default now(), alter column reminders_since set not null;
comment on column public.push_subscriptions.reminders_since is
 'Desde cuándo corren los avisos programados: sólo sale el que llega después (lote 6, 2-dic-2026).';

-- Aviso que corresponde en p_now: la ventana de 2 horas manda sobre la de 24, y un aviso cuyo momento quedó antes
-- de p_since no corresponde (con menos de 2 horas desde el punto de partida, ninguno).
create function private.push_reminder_kind(p_starts_at timestamptz,p_now timestamptz,p_since timestamptz) returns text
language sql immutable set search_path=pg_catalog,pg_temp as $$
 select case
  when p_starts_at>p_now and p_starts_at<=p_now+interval '2 hours'
   then case when p_starts_at-interval '2 hours'>=p_since then '2h' end
  when p_starts_at>p_now+interval '2 hours' and p_starts_at<=p_now+interval '24 hours'
   then case when p_starts_at-interval '24 hours'>=p_since then '24h' end
 end
$$;
revoke all on function private.push_reminder_kind(timestamptz,timestamptz,timestamptz) from public,anon,authenticated,service_role;

-- El reclamo y la revalidación, iguales a los vigentes (20261019010000) salvo la regla con su punto de partida.
create or replace function public.claim_push_reminder_batch(p_now timestamptz,p_limit integer,p_claim_token uuid)
returns table(subscription_id uuid,reminder_kind text,business_id uuid,business_turn integer)
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare v record; v_claimed integer:=0; v_served uuid[]:='{}';
begin
 if p_now is null or p_claim_token is null or p_limit is null or p_limit not between 1 and 100 then
  raise exception 'PUSH_BATCH_CLAIM_INVALID';
 end if;
 for v in
  with due as (
   select s.id,s.business_id,a.starts_at,private.push_reminder_kind(a.starts_at,p_now,s.reminders_since) as kind,
    s.push_24h_sent_at,s.push_24h_claimed_at,s.push_24h_retry_at,
    s.push_2h_sent_at,s.push_2h_claimed_at,s.push_2h_retry_at
   from public.push_subscriptions s
   join public.push_devices d on d.id=s.device_id
   join public.appointments a on a.business_id=s.business_id and a.id=s.appointment_id
   where s.detached_at is null and d.provider_gone_at is null
    and a.status in ('reserved','confirmed','reschedule_requested')
    and a.starts_at>p_now and a.starts_at<=p_now+interval '24 hours'
  ), claimable as (
   select due.* from due
   where (due.kind='24h' and due.push_24h_sent_at is null
     and (due.push_24h_claimed_at is null or due.push_24h_claimed_at<p_now-interval '10 minutes')
     and (due.push_24h_retry_at is null or due.push_24h_retry_at<=p_now))
    or (due.kind='2h' and due.push_2h_sent_at is null
     and (due.push_2h_claimed_at is null or due.push_2h_claimed_at<p_now-interval '10 minutes')
     and (due.push_2h_retry_at is null or due.push_2h_retry_at<=p_now))
  )
  select c.id,c.business_id,c.kind,c.starts_at,
   row_number() over(partition by c.business_id order by c.starts_at,c.id)::integer as turn
  from claimable c
  left join private.job_queue_rotation r on r.queue='push' and r.business_id=c.business_id
  order by turn,r.last_claimed_at nulls first,c.starts_at,c.id
  limit p_limit*2
 loop
  exit when v_claimed>=p_limit;
  perform 1 from public.push_subscriptions s where s.id=v.id for update skip locked;
  if not found then continue; end if;
  -- Re-check under the lock: another claimer or a reschedule may have won.
  update public.push_subscriptions s set
   push_24h_claimed_at=case when v.kind='24h' then p_now else s.push_24h_claimed_at end,
   push_24h_claim_token=case when v.kind='24h' then p_claim_token else s.push_24h_claim_token end,
   push_2h_claimed_at=case when v.kind='2h' then p_now else s.push_2h_claimed_at end,
   push_2h_claim_token=case when v.kind='2h' then p_claim_token else s.push_2h_claim_token end,
   updated_at=p_now
  where s.id=v.id and s.detached_at is null and (
   (v.kind='24h' and s.push_24h_sent_at is null
    and (s.push_24h_claimed_at is null or s.push_24h_claimed_at<p_now-interval '10 minutes'))
   or (v.kind='2h' and s.push_2h_sent_at is null
    and (s.push_2h_claimed_at is null or s.push_2h_claimed_at<p_now-interval '10 minutes')));
  if not found then continue; end if;
  v_served:=v_served||v.business_id;
  v_claimed:=v_claimed+1;
  subscription_id:=v.id; reminder_kind:=v.kind; business_id:=v.business_id; business_turn:=v.turn;
  return next;
 end loop;
 perform private.record_job_queue_turns('push',v_served,p_now);
end $$;

create or replace function public.advance_push_reminder_batch(p_claim_token uuid,p_now timestamptz,p_results jsonb,p_next jsonb,p_finish boolean default false)
returns jsonb
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare
 v_item jsonb; v_kind text; v_subscription uuid; v_row record; v_outcome text; v_status integer;
 v_delivery uuid; v_ttl integer; v_failures integer; v_hash text; v_count integer;
 v_completed integer:=0; v_released integer:=0; v_prepared jsonb:='[]'::jsonb; v_invalidated jsonb:='[]'::jsonb;
begin
 if p_claim_token is null or p_now is null
  or jsonb_typeof(coalesce(p_results,'[]'::jsonb))<>'array' or jsonb_typeof(coalesce(p_next,'[]'::jsonb))<>'array'
  or jsonb_array_length(coalesce(p_results,'[]'::jsonb))>100 or jsonb_array_length(coalesce(p_next,'[]'::jsonb))>100
 then raise exception 'PUSH_BATCH_ADVANCE_INVALID'; end if;

 for v_item in select value from jsonb_array_elements(coalesce(p_results,'[]'::jsonb)) loop
  v_kind:=v_item->>'kind'; v_outcome:=v_item->>'outcome';
  v_subscription:=(v_item->>'subscription_id')::uuid; v_delivery:=nullif(v_item->>'delivery_id','')::uuid;
  v_status:=nullif(v_item->>'status_code','')::integer;
  if v_kind not in ('24h','2h') or v_outcome not in ('accepted','gone','rejected','transient') then
   raise exception 'PUSH_BATCH_RESULT_INVALID';
  end if;
  select s.id,s.business_id,s.appointment_id,s.failed_count,d.endpoint,
   case when v_kind='24h' then s.push_24h_failures else s.push_2h_failures end as failures
  into v_row
  from public.push_subscriptions s join public.push_devices d on d.id=s.device_id
  where s.id=v_subscription
   and (case when v_kind='24h' then s.push_24h_claim_token else s.push_2h_claim_token end)=p_claim_token
   and (case when v_kind='24h' then s.push_24h_sent_at else s.push_2h_sent_at end) is null
  for update of s;
  -- A result for a claim this token no longer owns is stale: recording it would
  -- overwrite the owner's state.
  if not found then continue; end if;
  if v_outcome='accepted' then
   update public.push_subscriptions s set
    push_24h_sent_at=case when v_kind='24h' then p_now else s.push_24h_sent_at end,
    push_2h_sent_at=case when v_kind='2h' then p_now else s.push_2h_sent_at end,
    push_24h_claim_token=case when v_kind='24h' then null else s.push_24h_claim_token end,
    push_2h_claim_token=case when v_kind='2h' then null else s.push_2h_claim_token end,
    push_24h_retry_at=case when v_kind='24h' then null else s.push_24h_retry_at end,
    push_2h_retry_at=case when v_kind='2h' then null else s.push_2h_retry_at end,
    push_24h_failures=case when v_kind='24h' then 0 else s.push_24h_failures end,
    push_2h_failures=case when v_kind='2h' then 0 else s.push_2h_failures end,
    failed_count=0,updated_at=p_now
   where s.id=v_row.id;
   update public.push_delivery_attempts set accepted_at=p_now,push_service_status=v_status,updated_at=p_now
   where id=v_delivery and subscription_id=v_row.id and accepted_at is null and failed_at is null;
   insert into public.audit_logs(business_id,user_id,action,entity_type,entity_id,metadata)
   values(v_row.business_id,null,'appointment.push_sent','appointment',v_row.appointment_id,jsonb_build_object('reminder_kind',v_kind));
  else
   if v_outcome='gone' then
    perform public.mark_push_device_gone(v_row.endpoint,p_now);
    v_failures:=v_row.failures;
   else
    v_failures:=v_row.failures+1;
   end if;
   -- Persistent exponential wait (1, 2, 4 ... 60 minutes); the reminder window
   -- itself ends the retries.
   update public.push_subscriptions s set
    push_24h_claimed_at=case when v_kind='24h' then null else s.push_24h_claimed_at end,
    push_2h_claimed_at=case when v_kind='2h' then null else s.push_2h_claimed_at end,
    push_24h_claim_token=case when v_kind='24h' then null else s.push_24h_claim_token end,
    push_2h_claim_token=case when v_kind='2h' then null else s.push_2h_claim_token end,
    push_24h_failures=case when v_kind='24h' then v_failures else s.push_24h_failures end,
    push_2h_failures=case when v_kind='2h' then v_failures else s.push_2h_failures end,
    push_24h_retry_at=case when v_kind='24h' and v_outcome<>'gone' then p_now+make_interval(mins=>least(60,(2^least(v_failures-1,6))::integer)) else s.push_24h_retry_at end,
    push_2h_retry_at=case when v_kind='2h' and v_outcome<>'gone' then p_now+make_interval(mins=>least(60,(2^least(v_failures-1,6))::integer)) else s.push_2h_retry_at end,
    failed_count=case when v_outcome='gone' then s.failed_count else s.failed_count+1 end,
    updated_at=p_now
   where s.id=v_row.id;
   update public.push_delivery_attempts set failed_at=p_now,failure_kind=v_outcome,push_service_status=v_status,updated_at=p_now
   where id=v_delivery and subscription_id=v_row.id and accepted_at is null and failed_at is null;
  end if;
  v_completed:=v_completed+1;
 end loop;

 for v_item in select value from jsonb_array_elements(coalesce(p_next,'[]'::jsonb)) loop
  v_kind:=v_item->>'kind'; v_subscription:=(v_item->>'subscription_id')::uuid; v_hash:=v_item->>'receipt_token_hash';
  if v_kind not in ('24h','2h') or coalesce(v_hash,'') !~ '^[0-9a-f]{64}$' then
   raise exception 'PUSH_BATCH_PREPARE_INVALID';
  end if;
  select s.id,s.business_id,s.appointment_id,s.detached_at,s.reminders_since,d.endpoint,d.p256dh,d.auth,
   a.status,a.starts_at,a.confirmation_token,a.public_reminder_description_snapshot,b.name as business_name,b.timezone
  into v_row
  from public.push_subscriptions s
  join public.push_devices d on d.id=s.device_id
  join public.appointments a on a.business_id=s.business_id and a.id=s.appointment_id
  join public.businesses b on b.id=s.business_id
  where s.id=v_subscription
   and (case when v_kind='24h' then s.push_24h_claim_token else s.push_2h_claim_token end)=p_claim_token
   and (case when v_kind='24h' then s.push_24h_sent_at else s.push_2h_sent_at end) is null
  for update of s;
  if not found then
   v_invalidated:=v_invalidated||jsonb_build_array(jsonb_build_object('subscription_id',v_subscription,'kind',v_kind,'reason','claim_lost'));
   continue;
  end if;
  v_ttl:=least(case v_kind when '24h' then 86400 else 7200 end,floor(extract(epoch from v_row.starts_at-p_now))::integer);
  if v_row.detached_at is not null
   or v_row.status not in ('reserved','confirmed','reschedule_requested')
   or private.push_reminder_kind(v_row.starts_at,p_now,v_row.reminders_since) is distinct from v_kind or v_ttl<=0
  then
   -- Cancelled, rescheduled out of the window or detached: release without
   -- counting a failure; a later claim finds the reminder that still applies.
   update public.push_subscriptions s set
    push_24h_claimed_at=case when v_kind='24h' then null else s.push_24h_claimed_at end,
    push_2h_claimed_at=case when v_kind='2h' then null else s.push_2h_claimed_at end,
    push_24h_claim_token=case when v_kind='24h' then null else s.push_24h_claim_token end,
    push_2h_claim_token=case when v_kind='2h' then null else s.push_2h_claim_token end,
    updated_at=p_now
   where s.id=v_row.id;
   v_invalidated:=v_invalidated||jsonb_build_array(jsonb_build_object('subscription_id',v_subscription,'kind',v_kind,'reason','revalidation_failed'));
   continue;
  end if;
  begin
   -- A previous attempt without an outcome lost its response: record it as such.
   update public.push_delivery_attempts set failed_at=p_now,failure_kind='transient',updated_at=p_now
   where subscription_id=v_row.id and kind=v_kind and accepted_at is null and failed_at is null and superseded_at is null;
   -- The identity trigger checks the device under its own lock, so an endpoint the
   -- provider reported gone, before or during this call, is refused here.
   insert into public.push_delivery_attempts(business_id,appointment_id,subscription_id,kind,receipt_token_hash,expires_at,created_at,updated_at)
   values(v_row.business_id,v_row.appointment_id,v_row.id,v_kind,v_hash,p_now+make_interval(secs=>v_ttl),p_now,p_now)
   returning id into v_delivery;
  exception when raise_exception then
   if sqlerrm<>'PUSH_DEVICE_GONE' then raise; end if;
   update public.push_subscriptions s set
    push_24h_claimed_at=case when v_kind='24h' then null else s.push_24h_claimed_at end,
    push_2h_claimed_at=case when v_kind='2h' then null else s.push_2h_claimed_at end,
    push_24h_claim_token=case when v_kind='24h' then null else s.push_24h_claim_token end,
    push_2h_claim_token=case when v_kind='2h' then null else s.push_2h_claim_token end,
    updated_at=p_now
   where s.id=v_row.id;
   v_invalidated:=v_invalidated||jsonb_build_array(jsonb_build_object('subscription_id',v_subscription,'kind',v_kind,'reason','device_gone'));
   continue;
  end;
  v_prepared:=v_prepared||jsonb_build_array(jsonb_build_object(
   'subscription_id',v_row.id,'kind',v_kind,'business_id',v_row.business_id,'appointment_id',v_row.appointment_id,
   'delivery_id',v_delivery,'endpoint',v_row.endpoint,'p256dh',v_row.p256dh,'auth',v_row.auth,'ttl_seconds',v_ttl,
   'starts_at',v_row.starts_at,'confirmation_token',v_row.confirmation_token,
   'reminder_description',v_row.public_reminder_description_snapshot,
   'business_name',v_row.business_name,'business_timezone',v_row.timezone));
 end loop;

 if p_finish then
  update public.push_subscriptions s set push_24h_claimed_at=null,push_24h_claim_token=null,updated_at=p_now
  where s.push_24h_claim_token=p_claim_token and s.push_24h_sent_at is null;
  get diagnostics v_count=row_count;
  v_released:=v_count;
  update public.push_subscriptions s set push_2h_claimed_at=null,push_2h_claim_token=null,updated_at=p_now
  where s.push_2h_claim_token=p_claim_token and s.push_2h_sent_at is null;
  get diagnostics v_count=row_count;
  v_released:=v_released+v_count;
 end if;

 return jsonb_build_object('completed',v_completed,'released',v_released,'prepared',v_prepared,'invalidated',v_invalidated);
end $$;

-- Reprogramar reinicia los dos avisos y su punto de partida (vigente: 20261019010000).
create or replace function public.reset_push_reminders_on_reschedule()
returns trigger
language plpgsql security definer set search_path=public,pg_catalog,pg_temp as $$
begin
 update public.push_subscriptions subscription
 set
  push_24h_claimed_at = null,
  push_24h_sent_at = null,
  push_24h_claim_token = null,
  push_24h_retry_at = null,
  push_24h_failures = 0,
  push_2h_claimed_at = null,
  push_2h_sent_at = null,
  push_2h_claim_token = null,
  push_2h_retry_at = null,
  push_2h_failures = 0,
  reminders_since = now(),
  updated_at = now()
 where subscription.appointment_id = new.id
  and subscription.detached_at is null;

 update public.push_delivery_attempts delivery
 set superseded_at = now(), updated_at = now()
 where delivery.appointment_id = new.id
  and delivery.kind <> 'test'
  and delivery.superseded_at is null;

 return new;
end;
$$;

-- Guardar la suscripción (vigente: 20261104030000): el punto de partida al asociar y al reactivar.
CREATE OR REPLACE FUNCTION public.save_appointment_push_subscription(target_business_id uuid, target_appointment_id uuid, target_endpoint text, target_p256dh text, target_auth text, target_user_agent text, save_time timestamp with time zone DEFAULT now())
 RETURNS TABLE(subscription_id uuid, device_id uuid, endpoint text, verification_confirmed_at timestamp with time zone, test_suppressed boolean, provider_gone boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_catalog', 'pg_temp'
AS $function$
declare
	v_device public.push_devices%rowtype;
	v_subscription_id uuid;
	v_keys_changed boolean := false;
	v_positive_at timestamptz;
	v_test_suppressed boolean := false;
begin
	if target_business_id is null
		or target_appointment_id is null
		or save_time is null
		or nullif(trim(target_endpoint), '') is null
		or nullif(trim(target_p256dh), '') is null
		or nullif(trim(target_auth), '') is null
	then
		raise exception 'PUSH_SUBSCRIPTION_INVALID';
	end if;

	if not exists (
		select 1
		from public.appointments appointment
		where appointment.business_id = target_business_id
			and appointment.id = target_appointment_id
	) then
		raise exception 'APPOINTMENT_NOT_FOUND';
	end if;

	select device.*
	into v_device
	from public.push_devices device
	where device.endpoint = target_endpoint
	for no key update;

	if not found then
		insert into public.push_devices (
			endpoint,
			p256dh,
			auth,
			user_agent,
			last_seen_at,
			verification_required_at,
			created_at,
			updated_at
		)
		values (
			target_endpoint,
			target_p256dh,
			target_auth,
			target_user_agent,
			save_time,
			save_time,
			save_time,
			save_time
		)
		returning * into v_device;
	else
		v_keys_changed := v_device.p256dh is distinct from target_p256dh
			or v_device.auth is distinct from target_auth;

		update public.push_devices device
		set
			p256dh = target_p256dh,
			auth = target_auth,
			user_agent = coalesce(target_user_agent, device.user_agent),
			last_seen_at = save_time,
			verification_required_at = case
				when v_keys_changed then save_time
				else device.verification_required_at
			end,
			provider_gone_at = case
				when v_keys_changed then null
				else device.provider_gone_at
			end,
			updated_at = save_time
		where device.id = v_device.id
		returning * into v_device;
	end if;

	v_positive_at := greatest(
		v_device.last_test_confirmed_at,
		v_device.last_notification_clicked_at
	);
	v_test_suppressed :=
		v_device.provider_gone_at is null
		and v_positive_at is not null
		and (
			v_device.verification_required_at is null
			or v_positive_at >= v_device.verification_required_at
			or v_device.last_test_confirmed_at >= save_time - interval '48 hours'
		);

	insert into public.push_subscriptions as subscription (
		business_id,
		appointment_id,
		device_id,
		failed_count,
		detached_at,
		detached_reason,
		reminders_since,
		updated_at
	)
	values (
		target_business_id,
		target_appointment_id,
		v_device.id,
		0,
		null,
		null,
		save_time,
		save_time
	)
	on conflict on constraint push_subscriptions_appointment_device_key do update
	set
		business_id = excluded.business_id,
		failed_count = 0,
		detached_at = null,
		detached_reason = null,
		-- Vuelve a abrir la página con el permiso dado: el punto de partida no se mueve. Reactivar después de
		-- desactivar, sí: los avisos corren desde ahí (todas las expresiones leen la fila anterior).
		reminders_since = case when subscription.detached_at is not null then excluded.reminders_since else subscription.reminders_since end,
		updated_at = excluded.updated_at
	returning id into v_subscription_id;

	return query
	select
		v_subscription_id,
		v_device.id,
		v_device.endpoint,
		case when v_test_suppressed then v_positive_at else null end,
		v_test_suppressed,
		v_device.provider_gone_at is not null;
end;
$function$
;

-- Ya nadie usa la regla sin punto de partida.
drop function private.push_reminder_kind(timestamptz,timestamptz);
