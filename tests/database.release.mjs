import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";

const { PGlite } = await import(process.env.PGLITE_MODULE || "@electric-sql/pglite");
const db = new PGlite();
const ownerA = "10000000-0000-0000-0000-000000000001";
const ownerB = "10000000-0000-0000-0000-000000000002";
const plantA = "20000000-0000-0000-0000-000000000001";
const plantB = "20000000-0000-0000-0000-000000000002";
const deviceA = "30000000-0000-0000-0000-000000000001";
const deviceB = "30000000-0000-0000-0000-000000000002";
const alertA = "40000000-0000-0000-0000-000000000001";
const alertB = "40000000-0000-0000-0000-000000000002";

try {
  // Mirrors columns used in current source. This fixture does not attest to the deployed schema.
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable
      as 'select current_setting(''request.jwt.claim.sub'', true)::uuid';
    grant usage on schema auth to authenticated;
    create table public.solar_plants (
      id uuid primary key default gen_random_uuid(), owner_id uuid references auth.users(id),
      name text, location text, capacity_kw numeric, system_type text
    );
    create table public.inverters (id uuid primary key, plant_id uuid references public.solar_plants(id));
    create table public.energy_readings (
      inverter_id uuid references public.inverters(id), source text, recorded_at timestamptz,
      pv_power_kw numeric, load_power_kw numeric
    );
    create table public.system_alerts (
      id uuid primary key default gen_random_uuid(), inverter_id uuid references public.inverters(id),
      title text, created_at timestamptz default now(), resolved_at timestamptz
    );
    create table public.inverter_registration_requests (
      id uuid primary key default gen_random_uuid(), owner_id uuid references auth.users(id),
      plant_id uuid references public.solar_plants(id), brand text, model text, serial_number text,
      logger_serial_number text, status text default 'pending'
    );
    create table public.device_tokens (user_id uuid references auth.users(id));
    grant all on all tables in schema public to anon, authenticated, service_role;
    alter table public.energy_readings enable row level security;
    create policy historical_broad_policy on public.energy_readings for select to authenticated using (true);
    insert into auth.users values ('${ownerA}'), ('${ownerB}');
    insert into public.solar_plants (id,owner_id,name) values ('${plantA}','${ownerA}','A'), ('${plantB}','${ownerB}','B');
    insert into public.inverters values ('${deviceA}','${plantA}'), ('${deviceB}','${plantB}');
    insert into public.energy_readings values
      ('${deviceA}','inverter',now(),4,2), ('${deviceB}','inverter',now(),9,4), ('${deviceA}','demo',now(),25,7);
    insert into public.system_alerts (id,inverter_id,title) values
      ('${alertA}','${deviceA}','Inverter connection lost'), ('${alertB}','${deviceB}','System warning');
  `);

  const migrationDir = new URL("../supabase/migrations/", import.meta.url);
  const names = (await readdir(migrationDir)).filter(name => name.endsWith(".sql")).sort();
  for (const filename of names) await db.exec(await readFile(new URL(filename, migrationDir), "utf8"));
  assert.equal(names.length, 6);

  async function asCustomer(userId, deviceId, otherDeviceId, expectedPower) {
    await db.exec("reset role; set role authenticated;");
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [userId]);
    assert.equal((await db.query("select id from public.solar_plants")).rows.length, 1);
    assert.equal((await db.query("select id from public.inverters")).rows[0]?.id, deviceId);
    assert.equal((await db.query("select id from public.system_alerts")).rows.length, 1);
    assert.equal((await db.query("select * from public.energy_readings where inverter_id=$1", [otherDeviceId])).rows.length, 0);
    await assert.rejects(db.query("select * from public.device_tokens"), /permission denied/);
    await assert.rejects(db.query("select * from public.consultation_leads"), /permission denied/);
    for (const range of ["today","7d","30d","1y"]) {
      const own = await db.query("select * from public.desun_monitor_history($1,$2,false)", [deviceId,range]);
      assert.equal(own.rows[0]?.pv_power_kw, expectedPower);
      assert.equal((await db.query("select * from public.desun_monitor_history($1,$2,false)", [otherDeviceId,range])).rows.length, 0);
    }
  }

  await asCustomer(ownerA, deviceA, deviceB, 4);
  const ownedDemo = await db.query("select * from public.desun_monitor_history($1,'today',true)", [deviceA]);
  assert.equal(ownedDemo.rows[0]?.pv_power_kw, 25);
  await assert.rejects(db.query("insert into public.inverter_registration_requests(owner_id,plant_id) values ($1,$2)", [ownerA,plantB]), /row-level security/);
  await db.query("insert into public.inverter_registration_requests(owner_id,plant_id) values ($1,$2)", [ownerA,plantA]);
  await assert.rejects(db.query("update public.inverter_registration_requests set status='approved'"), /permission denied/);
  await assert.rejects(db.query("insert into public.alert_read_receipts(user_id,alert_id) values ($1,$2)", [ownerA,alertB]), /row-level security/);
  await db.query("insert into public.alert_read_receipts(user_id,alert_id) values ($1,$2)", [ownerA,alertA]);

  await asCustomer(ownerB, deviceB, deviceA, 9);
  assert.equal((await db.query("select * from public.alert_read_receipts")).rows.length, 0);

  await db.exec("reset role; set role anon;");
  await assert.rejects(db.query("select * from public.energy_readings"), /permission denied/);
  await assert.rejects(db.query("select public.submit_consultation('{}','" + "a".repeat(64) + "')"), /permission denied/);
  await db.exec("reset role; set role service_role;");
  const guest = await db.query("select count(*) filter (where public.reserve_desun_ai_request(true))::int as n from generate_series(1,76)");
  assert.equal(guest.rows[0].n, 75);
  const signed = await db.query("select count(*) filter (where public.reserve_desun_ai_request(false))::int as n from generate_series(1,226)");
  assert.equal(signed.rows[0].n, 225);
  const submit = async () => (await db.query("select public.submit_consultation($1,$2) as reference", [{ test: true }, "a".repeat(64)])).rows[0]?.reference;
  const first = await submit();
  assert.match(first, /^[a-f0-9-]{36}$/i);
  assert.equal(await submit(), first);
  assert.equal((await db.query("select count(*)::int as n from public.consultation_leads")).rows[0].n, 1);
  await assert.rejects(db.query("insert into public.system_alerts (inverter_id,title) values ($1,'Inverter connection lost')", [deviceA]), /duplicate key/);
  console.log("PASS six PostgreSQL migrations; shared AI budget; two synthetic account roles; consultation persistence and idempotency; receipt isolation; alert deduplication; all history ranges");
} finally {
  await db.close();
}
