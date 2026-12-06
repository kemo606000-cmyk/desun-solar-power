begin;
create table public.desun_ai_daily_budget (
  utc_day date primary key,
  requests integer not null check (requests between 0 and 300),
  guest_requests integer not null check (guest_requests between 0 and requests and guest_requests <= 75)
);
alter table public.desun_ai_daily_budget enable row level security;
revoke all on public.desun_ai_daily_budget from public, anon, authenticated;
grant select, insert, update, delete on public.desun_ai_daily_budget to service_role;

create function public.reserve_desun_ai_request(is_guest boolean)
returns boolean language sql security invoker set search_path = ''
as $$
  with day_limit as (
    insert into public.desun_ai_daily_budget as daily (utc_day, requests, guest_requests)
      values ((statement_timestamp() at time zone 'UTC')::date, 1, case when is_guest then 1 else 0 end)
    on conflict (utc_day) do update set
      requests = daily.requests + 1,
      guest_requests = daily.guest_requests + excluded.guest_requests
    where daily.requests < 300 and (not is_guest or daily.guest_requests < 75)
    returning true
  )
  select exists (select 1 from day_limit);
$$;
revoke all on function public.reserve_desun_ai_request(boolean) from public, anon, authenticated;
grant execute on function public.reserve_desun_ai_request(boolean) to service_role;
commit;
