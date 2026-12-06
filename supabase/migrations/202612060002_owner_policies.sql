-- Apply to a reviewed clone of the deployed schema first. The six tables and
-- key columns must exist. Any mismatch aborts the entire migration.
begin;
alter table public.solar_plants enable row level security;
alter table public.inverters enable row level security;
alter table public.energy_readings enable row level security;
alter table public.system_alerts enable row level security;
alter table public.inverter_registration_requests enable row level security;
alter table public.device_tokens enable row level security;

revoke all on public.solar_plants, public.inverters, public.energy_readings, public.system_alerts,
  public.inverter_registration_requests, public.device_tokens from public, anon, authenticated;
grant select on public.solar_plants, public.inverters, public.energy_readings, public.system_alerts,
  public.inverter_registration_requests to authenticated;
grant insert (owner_id, name, location, capacity_kw, system_type) on public.solar_plants to authenticated;
grant insert (owner_id, plant_id, brand, model, serial_number, logger_serial_number)
  on public.inverter_registration_requests to authenticated;

create policy desun_plant_owner on public.solar_plants as restrictive to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy desun_plant_select on public.solar_plants for select to authenticated using (true);
create policy desun_plant_insert on public.solar_plants for insert to authenticated with check (true);

create policy desun_inverter_owner on public.inverters as restrictive for select to authenticated using (
  exists (select 1 from public.solar_plants p where p.id = plant_id and p.owner_id = (select auth.uid()))
);
create policy desun_inverter_select on public.inverters for select to authenticated using (true);

create policy desun_reading_owner on public.energy_readings as restrictive for select to authenticated using (
  exists (select 1 from public.inverters i join public.solar_plants p on p.id = i.plant_id
    where i.id = inverter_id and p.owner_id = (select auth.uid()))
);
create policy desun_reading_select on public.energy_readings for select to authenticated using (true);

create policy desun_alert_owner on public.system_alerts as restrictive for select to authenticated using (
  exists (select 1 from public.inverters i join public.solar_plants p on p.id = i.plant_id
    where i.id = inverter_id and p.owner_id = (select auth.uid()))
);
create policy desun_alert_select on public.system_alerts for select to authenticated using (true);

create policy desun_registration_owner on public.inverter_registration_requests as restrictive to authenticated using (
  owner_id = (select auth.uid()) and exists (select 1 from public.solar_plants p where p.id = plant_id and p.owner_id = (select auth.uid()))
) with check (
  owner_id = (select auth.uid()) and status = 'pending'
  and exists (select 1 from public.solar_plants p where p.id = plant_id and p.owner_id = (select auth.uid()))
);
create policy desun_registration_select on public.inverter_registration_requests for select to authenticated using (true);
create policy desun_registration_insert on public.inverter_registration_requests for insert to authenticated with check (true);

create index if not exists desun_plants_owner_idx on public.solar_plants (owner_id);
create index if not exists desun_inverters_plant_idx on public.inverters (plant_id);
create index if not exists desun_reading_range_idx on public.energy_readings (inverter_id, source, recorded_at desc);
create index if not exists desun_alert_recent_idx on public.system_alerts (inverter_id, created_at desc);
create index if not exists desun_registration_owner_idx on public.inverter_registration_requests (owner_id, plant_id);
commit;
