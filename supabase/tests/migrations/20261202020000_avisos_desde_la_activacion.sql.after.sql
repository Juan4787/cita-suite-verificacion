-- The upgrade gives every existing subscription its creation as starting point, so nothing changes for the
-- reminders already activated. The claim below is rolled back; the seeded namespace is then removed exactly.
begin;
select extensions.plan(4);
select extensions.is((select reminders_since from public.push_subscriptions where appointment_id='6c000000-0000-4000-8000-000000000006'),
  '2026-11-15 12:00:00+00'::timestamptz,'an existing subscription starts from its creation');
select extensions.is((select count(*) from public.push_subscriptions where reminders_since is distinct from created_at),0::bigint,
  'every existing subscription was filled from its creation');
select extensions.ok((select is_nullable='NO' and column_default='now()' from information_schema.columns
  where table_schema='public' and table_name='push_subscriptions' and column_name='reminders_since'),
  'the starting point is required and new rows take the moment they are created');
select extensions.is((select c.reminder_kind from public.claim_push_reminder_batch(
    (select starts_at from public.appointments where id='6c000000-0000-4000-8000-000000000006')-interval '23 hours',100,
    '6c000000-0000-4000-8000-0000000000a1') c
  join public.push_subscriptions s on s.id=c.subscription_id where s.appointment_id='6c000000-0000-4000-8000-000000000006'),'24h',
  'a reminder activated days before keeps its 24 h reminder');
select * from extensions.finish();
rollback;
begin;
delete from public.push_subscriptions where appointment_id='6c000000-0000-4000-8000-000000000006';
delete from public.push_devices where endpoint='https://push.example/reminders-since-upgrade';
delete from public.appointments where id='6c000000-0000-4000-8000-000000000006';
delete from public.patients where id='6c000000-0000-4000-8000-000000000005';
delete from public.professional_services where business_id='6c000000-0000-4000-8000-000000000002';
delete from public.professionals where id='6c000000-0000-4000-8000-000000000004';
delete from public.services where id='6c000000-0000-4000-8000-000000000003';
delete from public.businesses where id='6c000000-0000-4000-8000-000000000002';
delete from auth.users where id='6c000000-0000-4000-8000-000000000001';
commit;
