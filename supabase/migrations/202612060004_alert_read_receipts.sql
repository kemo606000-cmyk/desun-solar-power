begin;
create table public.alert_read_receipts (
  user_id uuid not null references auth.users(id) on delete cascade,
  alert_id uuid not null references public.system_alerts(id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (user_id, alert_id)
);
alter table public.alert_read_receipts enable row level security;
revoke all on public.alert_read_receipts from anon, authenticated;
grant select, insert on public.alert_read_receipts to authenticated;
create policy desun_own_alert_receipt_select on public.alert_read_receipts
  for select to authenticated using (user_id = (select auth.uid()));
create policy desun_own_alert_receipt_insert on public.alert_read_receipts
  for insert to authenticated with check (
    user_id = (select auth.uid()) and exists (
      select 1 from public.system_alerts alert where alert.id = alert_id
    )
  );
commit;
