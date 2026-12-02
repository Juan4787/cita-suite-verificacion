-- Committed synthetic pre-upgrade state: a reminder activated on 15 November, before the starting point of the
-- reminders existed (lote 6, 2-dic-2026). Runs only in the owned disposable DB; the after file removes it.
begin;
insert into auth.users(id,email) values('6c000000-0000-4000-8000-000000000001','reminders-since-upgrade@example.test');
insert into public.businesses(id,name,slug,industry,timezone)
  values('6c000000-0000-4000-8000-000000000002','Synthetic reminders since upgrade','synthetic-reminders-since-upgrade','odontology','America/Argentina/Buenos_Aires');
insert into public.services(id,business_id,name,duration_minutes)
  values('6c000000-0000-4000-8000-000000000003','6c000000-0000-4000-8000-000000000002','Consulta',30);
insert into public.professionals(id,business_id,name)
  values('6c000000-0000-4000-8000-000000000004','6c000000-0000-4000-8000-000000000002','Synthetic since professional');
insert into public.professional_services(business_id,professional_id,service_id)
  values('6c000000-0000-4000-8000-000000000002','6c000000-0000-4000-8000-000000000004','6c000000-0000-4000-8000-000000000003');
insert into public.patients(id,owner_id,business_id,full_name)
  values('6c000000-0000-4000-8000-000000000005','6c000000-0000-4000-8000-000000000001','6c000000-0000-4000-8000-000000000002','Synthetic since patient');
insert into public.appointments(id,business_id,patient_id,service_id,professional_id,starts_at,ends_at,blocking_starts_at,blocking_ends_at,
  status,source,service_name_snapshot,professional_name_snapshot,duration_minutes_snapshot)
  values('6c000000-0000-4000-8000-000000000006','6c000000-0000-4000-8000-000000000002','6c000000-0000-4000-8000-000000000005',
    '6c000000-0000-4000-8000-000000000003','6c000000-0000-4000-8000-000000000004',
    date_trunc('minute',now())+interval '3 days',date_trunc('minute',now())+interval '3 days 30 minutes',
    date_trunc('minute',now())+interval '3 days',date_trunc('minute',now())+interval '3 days 30 minutes',
    'reserved','manual','Consulta','Synthetic since professional',30);
select subscription_id from public.save_appointment_push_subscription('6c000000-0000-4000-8000-000000000002','6c000000-0000-4000-8000-000000000006',
  'https://push.example/reminders-since-upgrade','key-since','auth-since','Android test',now());
update public.push_subscriptions set created_at='2026-11-15 12:00:00+00'
  where appointment_id='6c000000-0000-4000-8000-000000000006';
commit;
