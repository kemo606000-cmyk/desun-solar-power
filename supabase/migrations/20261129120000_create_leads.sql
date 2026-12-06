-- Consultation requests from the website form (POST /api/leads).
--
-- Apply this to the same Supabase project the server points at
-- (SUPABASE_URL / SUPABASE_SECRET_KEY). The server inserts with the secret
-- key, which bypasses row level security, so no policies are needed.

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  received_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  solution text,
  purpose text,
  bill text,
  governorate text,
  city text,
  name text not null,
  phone text,
  email text not null,
  company text,
  details text,
  source text default 'website',
  request_id text,
  constraint leads_name_present check (length(btrim(name)) > 1),
  constraint leads_email_shape check (position('@' in email) > 1)
);

create index if not exists leads_created_at_idx
  on public.leads (created_at desc);

create index if not exists leads_email_idx
  on public.leads (lower(email));

-- One id per website submission attempt. A double click or a retry sends the
-- same id, so the second insert is rejected instead of creating a second row.
-- (Safe to run if an earlier version of this migration already created the table.)
alter table public.leads add column if not exists request_id text;

create unique index if not exists leads_request_id_key
  on public.leads (request_id)
  where request_id is not null;

alter table public.leads enable row level security;

-- Deliberately no policies: only the server (secret key) reads or writes.
-- If you later add a dashboard user, give them a policy or a dedicated role.
