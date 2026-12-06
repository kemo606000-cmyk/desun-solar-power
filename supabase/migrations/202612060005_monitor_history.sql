begin;
alter table public.energy_readings add column if not exists normalization_profile text;

create function public.desun_monitor_history(device uuid, history_range text, is_demo boolean)
returns table (recorded_at timestamptz, pv_power_kw double precision, load_power_kw double precision)
language sql stable security invoker set search_path = ''
as $$
  with config as (
    select case history_range when 'today' then 0 when '7d' then 6 when '30d' then 29 when '1y' then 364 end days,
      case history_range when 'today' then interval '15 minutes' when '7d' then interval '6 hours'
        when '30d' then interval '1 day' when '1y' then interval '7 days' end width,
      (statement_timestamp() at time zone 'Africa/Cairo')::date local_today
    where history_range in ('today', '7d', '30d', '1y')
  ), bounds as (
    select ((local_today - days)::timestamp at time zone 'Africa/Cairo') first_at, width from config
  )
  select date_bin(bounds.width, r.recorded_at, bounds.first_at) bucket,
    avg(r.pv_power_kw)::double precision, avg(r.load_power_kw)::double precision
  from public.energy_readings r cross join bounds
  where r.inverter_id = device
    and r.recorded_at >= bounds.first_at and r.recorded_at <= statement_timestamp()
    and ((is_demo and r.source = 'demo') or (not is_demo and r.source in ('real', 'inverter')))
  group by bucket
  order by bucket;
$$;
revoke all on function public.desun_monitor_history(uuid, text, boolean) from public, anon;
grant execute on function public.desun_monitor_history(uuid, text, boolean) to authenticated;
commit;
