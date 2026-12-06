-- Review any old rows with this event title before applying.
create unique index if not exists desun_physical_connection_alert_open
  on public.system_alerts (inverter_id)
  where resolved_at is null and title = 'Inverter connection lost';
