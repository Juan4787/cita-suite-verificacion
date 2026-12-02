-- Lote 6 (decisión de Juan del 2 de diciembre de 2026: «es verdad que si saco turno en menos de 24 que mande solo
-- el de 2hs»; plan de ejecución, 6.18). Un aviso programado sale sólo si su momento (24 o 2 horas antes del turno)
-- llega después del punto de partida de la suscripción: al asociarse al turno, al reactivarse o al reprogramarse.
-- Cada caso tiene su consultorio y su propio día, así los reclamos de uno no tocan a otro. Datos sintéticos; todo
-- se deshace.
begin;
select extensions.plan(9);

create temporary table since_case(label text primary key,business uuid not null,appointment uuid not null,subscription uuid not null,endpoint text not null);

-- Guarda (o vuelve a guardar) la suscripción como lo hace la página del turno, a la hora dada.
create function pg_temp.since_save(p_business uuid,p_appointment uuid,p_endpoint text,p_at timestamptz) returns uuid language sql as $$
 select saved.subscription_id
 from public.save_appointment_push_subscription(p_business,p_appointment,p_endpoint,'key-since','auth-since','Android test',p_at) saved
$$;

create function pg_temp.since_subscription(p_label text,p_starts timestamptz,p_saved_at timestamptz) returns uuid language plpgsql as $$
declare v_owner uuid:=gen_random_uuid(); v_business uuid; v_service uuid; v_professional uuid; v_patient uuid; v_appointment uuid; v_subscription uuid;
 v_endpoint text:='https://push.example/since-'||p_label||'-'||gen_random_uuid();
begin
 insert into auth.users(id,email) values(v_owner,'since-'||v_owner||'@example.test');
 insert into public.businesses(name,slug,industry,timezone)
 values('Avisos '||p_label,'since-'||gen_random_uuid(),'odontology','America/Argentina/Buenos_Aires') returning id into v_business;
 insert into public.services(business_id,name,duration_minutes) values(v_business,'Consulta',30) returning id into v_service;
 insert into public.professionals(business_id,name) values(v_business,'Profesional '||p_label) returning id into v_professional;
 insert into public.professional_services(business_id,professional_id,service_id) values(v_business,v_professional,v_service);
 insert into public.patients(owner_id,business_id,full_name) values(v_owner,v_business,'Paciente '||p_label) returning id into v_patient;
 insert into public.appointments(business_id,patient_id,service_id,professional_id,starts_at,ends_at,blocking_starts_at,blocking_ends_at,
  status,source,service_name_snapshot,professional_name_snapshot,duration_minutes_snapshot)
 values(v_business,v_patient,v_service,v_professional,p_starts,p_starts+interval '30 minutes',p_starts,p_starts+interval '30 minutes',
  'reserved','manual','Consulta','Profesional '||p_label,30)
 returning id into v_appointment;
 v_subscription:=pg_temp.since_save(v_business,v_appointment,v_endpoint,p_saved_at);
 insert into since_case values(p_label,v_business,v_appointment,v_subscription,v_endpoint);
 return v_subscription;
end $$;

-- El aviso que el reclamo toma para esa suscripción en p_now (null si ninguno).
create function pg_temp.claimed(p_subscription uuid,p_now timestamptz) returns text language sql as $$
 select claim.reminder_kind from public.claim_push_reminder_batch(p_now,100,gen_random_uuid()) claim where claim.subscription_id=p_subscription
$$;
create function pg_temp.since_of(p_subscription uuid) returns timestamptz language sql as $$
 select reminders_since from public.push_subscriptions where id=p_subscription
$$;

-- 1. La regla, en sus bordes: el momento justo del punto de partida todavía cuenta.
do $$
declare t timestamptz:=date_trunc('minute',statement_timestamp())+interval '50 days';
begin
 if coalesce(private.push_reminder_kind(t,t-interval '23 hours',t-interval '30 hours') is distinct from '24h'
  or private.push_reminder_kind(t,t-interval '23 hours',t-interval '24 hours') is distinct from '24h'
  or private.push_reminder_kind(t,t-interval '23 hours',t-interval '23 hours 59 minutes') is not null
  or private.push_reminder_kind(t,t-interval '1 hour',t-interval '30 hours') is distinct from '2h'
  or private.push_reminder_kind(t,t-interval '1 hour',t-interval '2 hours') is distinct from '2h'
  or private.push_reminder_kind(t,t-interval '1 hour',t-interval '1 hour 59 minutes') is not null
  or private.push_reminder_kind(t,t-interval '25 hours',t-interval '30 hours') is not null
  or private.push_reminder_kind(t,t,t-interval '30 hours') is not null,true) then
  raise exception 'TEST_SINCE_RULE';
 end if;
end $$;
select extensions.pass('a reminder applies only when its moment comes after the starting point, at the exact edges');

-- 2. Activado 30 horas antes: los dos avisos, como siempre.
do $$
declare t timestamptz:=date_trunc('minute',statement_timestamp())+interval '51 days'; s uuid;
begin
 s:=pg_temp.since_subscription('early',t,t-interval '30 hours');
 if coalesce(pg_temp.since_of(s) is distinct from t-interval '30 hours',true) then raise exception 'TEST_SINCE_EARLY_START %',pg_temp.since_of(s); end if;
 if coalesce(pg_temp.claimed(s,t-interval '23 hours') is distinct from '24h',true) then raise exception 'TEST_SINCE_EARLY_24H'; end if;
 if coalesce(pg_temp.claimed(s,t-interval '1 hour 59 minutes') is distinct from '2h',true) then raise exception 'TEST_SINCE_EARLY_2H'; end if;
end $$;
select extensions.pass('a reminder activated more than 24 hours before gets both reminders');

-- 3. Activado 10 horas antes, el caso de Juan: sólo el de 2 horas.
do $$
declare t timestamptz:=date_trunc('minute',statement_timestamp())+interval '52 days'; s uuid;
begin
 s:=pg_temp.since_subscription('late',t,t-interval '10 hours');
 if coalesce(pg_temp.claimed(s,t-interval '9 hours 59 minutes') is not null or pg_temp.claimed(s,t-interval '2 hours 1 minute') is not null,true) then
  raise exception 'TEST_SINCE_LATE_24H_SENT';
 end if;
 if coalesce(pg_temp.claimed(s,t-interval '1 hour 59 minutes') is distinct from '2h',true) then raise exception 'TEST_SINCE_LATE_2H'; end if;
end $$;
select extensions.pass('a reminder activated with less than 24 hours left gets only the 2 hour reminder');

-- 4. Asociado con menos de 2 horas (la página lo asocia sola si el permiso ya estaba dado): ninguno.
do $$
declare t timestamptz:=date_trunc('minute',statement_timestamp())+interval '53 days'; s uuid;
begin
 s:=pg_temp.since_subscription('last',t,t-interval '1 hour 30 minutes');
 if coalesce(pg_temp.claimed(s,t-interval '1 hour 29 minutes') is not null or pg_temp.claimed(s,t-interval '1 minute') is not null,true) then
  raise exception 'TEST_SINCE_LAST_REMINDER_SENT';
 end if;
end $$;
select extensions.pass('a reminder activated with less than 2 hours left gets no scheduled reminder');

-- 5. Volver a abrir la página guarda otra vez la suscripción: el punto de partida no se mueve, y un aviso de 24
-- horas que todavía no salió sigue en pie.
do $$
declare t timestamptz:=date_trunc('minute',statement_timestamp())+interval '54 days'; s uuid; v_case record;
begin
 s:=pg_temp.since_subscription('reopen',t,t-interval '30 hours');
 select * into strict v_case from since_case where label='reopen';
 if coalesce(pg_temp.since_save(v_case.business,v_case.appointment,v_case.endpoint,t-interval '10 hours') is distinct from s,true) then
  raise exception 'TEST_SINCE_REOPEN_NEW_ROW';
 end if;
 if coalesce(pg_temp.since_of(s) is distinct from t-interval '30 hours',true) then raise exception 'TEST_SINCE_REOPEN_MOVED %',pg_temp.since_of(s); end if;
 if coalesce(pg_temp.claimed(s,t-interval '9 hours 59 minutes') is distinct from '24h',true) then raise exception 'TEST_SINCE_REOPEN_24H_LOST'; end if;
end $$;
select extensions.pass('opening the page again keeps the starting point, so a pending 24 hour reminder is not lost');

-- 6. Reactivar una suscripción desactivada (hoy sólo pasa al reasignar el turno a otro paciente) mueve el punto de
-- partida al momento en que se reactiva.
do $$
declare t timestamptz:=date_trunc('minute',statement_timestamp())+interval '55 days'; s uuid; v_case record;
begin
 s:=pg_temp.since_subscription('again',t,t-interval '30 hours');
 select * into strict v_case from since_case where label='again';
 update public.push_subscriptions set detached_at=t-interval '12 hours',detached_reason='patient_reassigned' where id=s;
 perform pg_temp.since_save(v_case.business,v_case.appointment,v_case.endpoint,t-interval '10 hours');
 if coalesce(pg_temp.since_of(s) is distinct from t-interval '10 hours'
  or (select detached_at is not null from public.push_subscriptions where id=s),true) then
  raise exception 'TEST_SINCE_REACTIVATED_START %',pg_temp.since_of(s);
 end if;
 if coalesce(pg_temp.claimed(s,t-interval '9 hours 59 minutes') is not null,true) then raise exception 'TEST_SINCE_REACTIVATED_24H'; end if;
 if coalesce(pg_temp.claimed(s,t-interval '1 hour 59 minutes') is distinct from '2h',true) then raise exception 'TEST_SINCE_REACTIVATED_2H'; end if;
end $$;
select extensions.pass('reactivating a detached subscription starts its reminders again from that moment');

-- 7. Reprogramar también: un turno que pasa a estar a 10 horas sólo tiene el aviso de 2 horas.
do $$
declare t timestamptz:=date_trunc('minute',statement_timestamp())+interval '56 days'; s uuid; v_case record;
 r timestamptz:=date_trunc('minute',now())+interval '10 hours';
begin
 s:=pg_temp.since_subscription('moved',t,t-interval '30 hours');
 select * into strict v_case from since_case where label='moved';
 update public.appointments set starts_at=r,ends_at=r+interval '30 minutes',blocking_starts_at=r,blocking_ends_at=r+interval '30 minutes'
 where id=v_case.appointment;
 if coalesce(pg_temp.since_of(s) is distinct from now(),true) then raise exception 'TEST_SINCE_RESCHEDULED_START %',pg_temp.since_of(s); end if;
 if coalesce(pg_temp.claimed(s,now()+interval '1 minute') is not null,true) then raise exception 'TEST_SINCE_RESCHEDULED_24H'; end if;
 if coalesce(pg_temp.claimed(s,r-interval '1 hour 59 minutes') is distinct from '2h',true) then raise exception 'TEST_SINCE_RESCHEDULED_2H'; end if;
end $$;
select extensions.pass('rescheduling starts the reminders again from the reschedule');

-- 8. La revalidación previa al envío usa la misma regla: un aviso ya reclamado que deja de corresponder no sale.
do $$
declare t timestamptz:=date_trunc('minute',statement_timestamp())+interval '57 days'; s uuid; v_case record;
 v_token uuid:=gen_random_uuid(); v_result jsonb;
begin
 s:=pg_temp.since_subscription('recheck',t,t-interval '30 hours');
 select * into strict v_case from since_case where label='recheck';
 if coalesce((select claim.reminder_kind from public.claim_push_reminder_batch(t-interval '23 hours',100,v_token) claim
   where claim.subscription_id=s) is distinct from '24h',true) then
  raise exception 'TEST_SINCE_RECHECK_CLAIM';
 end if;
 update public.push_subscriptions set detached_at=t-interval '22 hours 30 minutes',detached_reason='patient_reassigned' where id=s;
 perform pg_temp.since_save(v_case.business,v_case.appointment,v_case.endpoint,t-interval '22 hours');
 v_result:=public.advance_push_reminder_batch(v_token,t-interval '21 hours 59 minutes','[]',
  jsonb_build_array(jsonb_build_object('subscription_id',s,'kind','24h','receipt_token_hash',repeat('c',64))));
 if coalesce(jsonb_array_length(v_result->'prepared')<>0 or v_result->'invalidated'->0->>'reason'<>'revalidation_failed',true) then
  raise exception 'TEST_SINCE_RECHECK_SENT %',v_result;
 end if;
end $$;
select extensions.pass('a claimed reminder that no longer applies is released before sending');

-- 9. Una suscripción nueva parte del momento en que se guarda, y la columna no admite vacíos.
select extensions.ok((select is_nullable='NO' and column_default='now()' from information_schema.columns
  where table_schema='public' and table_name='push_subscriptions' and column_name='reminders_since'),
  'the starting point is required and new rows take the moment they are created');

select * from extensions.finish();
rollback;
