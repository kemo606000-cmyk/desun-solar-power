begin;
create table public.consultation_leads (
  reference uuid primary key default gen_random_uuid(),
  dedup_key text not null unique check (length(dedup_key) = 64),
  details jsonb not null check (jsonb_typeof(details) = 'object'),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
alter table public.consultation_leads enable row level security;
revoke all on public.consultation_leads from public, anon, authenticated;
grant select, insert, update on public.consultation_leads to service_role;
create index consultation_unreviewed_idx on public.consultation_leads (created_at) where reviewed_at is null;

create function public.submit_consultation(lead jsonb, dedup text)
returns text language sql security invoker set search_path = ''
as $$
  insert into public.consultation_leads as stored (details, dedup_key)
  values (lead, dedup)
  on conflict (dedup_key) do update set dedup_key = excluded.dedup_key
  returning stored.reference::text;
$$;
revoke all on function public.submit_consultation(jsonb, text) from public, anon, authenticated;
grant execute on function public.submit_consultation(jsonb, text) to service_role;
commit;
