import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { readModbusTcp } from "./adapters/modbusTcp.ts";
import type { ModbusProfile } from "./adapters/types.ts";

const SERIAL = "DESUN-MODBUS-SIM-001";
const MODEL = "DESUN Modbus Simulator (test only)";
const INTERVAL_MS = 60_000;
const FAILURE_LIMIT = 2;
const CONNECTION_ALERT = "DEMO: Inverter connection lost";

// Only classify known transport failures as a connection incident.
function isConnectionError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const code = (error as Error & { code?: string }).code;
  return ["ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "EHOSTUNREACH", "ENETUNREACH", "EPIPE", "ENOTCONN"].includes(code ?? "") ||
    /\b(?:ECONNREFUSED|ECONNRESET|ETIMEDOUT|EHOSTUNREACH|ENETUNREACH|EPIPE|ENOTCONN|timed? out|timeout|port not open|socket closed)\b/i.test(error.message);
}

async function main() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Missing server Supabase configuration");
  const projectHost = new URL(url).hostname;
  let keyType = "unknown";
  if (key.startsWith("sb_secret_")) keyType = "server secret";
  else if (key.startsWith("sb_publishable_")) keyType = "public publishable";
  else {
    try {
      const role = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString("utf8")).role;
      if (role === "service_role") keyType = "legacy service_role";
      else if (role === "anon") keyType = "public anon";
    } catch { /* Do not log the key. */ }
  }
  console.log(`Supabase project host: ${projectHost}`);
  console.log(`Supabase key type: ${keyType}`);
  if (keyType !== "server secret" && keyType !== "legacy service_role") {
    throw new Error("SUPABASE_SECRET_KEY must contain a server secret or legacy service_role key, not a public key");
  }
  function dbError(label: string, error: { code?: string; message: string }) {
    return new Error(`${label} (${error.code || "unknown"}): ${error.message.split(key!).join("[REDACTED]")}`);
  }
  const db = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const profile = JSON.parse(await readFile(resolve("config/simulator-profile.json"), "utf8")) as ModbusProfile;
  if (profile.host !== "127.0.0.1" || profile.port !== 15020 || profile.unitId !== 1 ||
      profile.transport !== "modbus-tcp" || profile.model !== "DESUN VIRTUAL TEST DEVICE - NOT GROWATT HARDWARE") {
    throw new Error("Unexpected simulator profile; refusing to poll");
  }
  console.log("DESUN MODBUS SIMULATOR RECORDER — DEMO DATA ONLY");
  let boundDeviceId: string | undefined;
  let consecutiveFailures = 0;

  async function openConnectionAlert(inverterId: string) {
    const existing = await db.from("system_alerts").select("id")
      .eq("inverter_id", inverterId).eq("title", CONNECTION_ALERT)
      .is("resolved_at", null).maybeSingle();
    if (existing.error) throw dbError("Alert lookup failed", existing.error);
    if (existing.data) return;
    const { error } = await db.from("system_alerts").insert({
      inverter_id: inverterId,
      severity: "warning",
      title: CONNECTION_ALERT,
      message: "TEST ONLY: The local Modbus simulator could not be reached on two consecutive polls. No physical inverter fault is implied.",
    });
    // A partial unique index in setup-alerts.sql protects against concurrent inserts.
    if (error) {
      if (error.code === "23505") {
        const duplicate = await db.from("system_alerts").select("id")
          .eq("inverter_id", inverterId).eq("title", CONNECTION_ALERT)
          .is("resolved_at", null).maybeSingle();
        if (!duplicate.error && duplicate.data) return;
      }
      throw dbError("Alert insert failed", error);
    }
    console.log("DEMO ALERT OPENED: Inverter connection lost");
  }

  async function resolveConnectionAlert(inverterId: string, receivedAt: string) {
    const { data, error } = await db.from("system_alerts")
      .update({ resolved_at: receivedAt })
      .eq("inverter_id", inverterId).eq("title", CONNECTION_ALERT)
      .is("resolved_at", null).select("id");
    if (error) throw dbError("Alert resolution failed", error);
    if (data?.length) console.log("DEMO ALERT RESOLVED: Connection restored");
  }

  async function save() {
    // Recheck the trusted database binding each time. Never select a real device.
    const anchor = await db.from("inverters").select("plant_id")
      .eq("serial_number", "DESUN-DEMO-001").eq("brand", "DEMO").eq("connection_type", "demo").maybeSingle();
    if (anchor.error) throw dbError("Original demo lookup failed", anchor.error);
    if (!anchor.data) throw new Error("Original demo lookup returned zero visible rows; verify project and server permissions");
    const device = await db.from("inverters").select("id")
      .eq("serial_number", SERIAL).eq("brand", "DEMO").eq("model", MODEL)
      .eq("connection_type", "demo").eq("plant_id", anchor.data.plant_id).maybeSingle();
    if (device.error) throw dbError("Dedicated simulator lookup failed", device.error);
    if (!device.data) throw new Error("Dedicated simulator lookup returned zero visible rows; verify device binding");
    const inverterId = device.data.id;
    if (boundDeviceId !== inverterId) {
      boundDeviceId = inverterId;
      consecutiveFailures = 0;
    }
    let telemetry: Awaited<ReturnType<typeof readModbusTcp>>;
    try {
      telemetry = await readModbusTcp(profile);
    } catch (error) {
      if (isConnectionError(error)) {
        consecutiveFailures = Math.min(FAILURE_LIMIT, consecutiveFailures + 1);
        console.warn(`DEMO CONNECTION FAILURE ${consecutiveFailures}/${FAILURE_LIMIT}`);
        if (consecutiveFailures >= FAILURE_LIMIT) {
          try { await openConnectionAlert(inverterId); }
          catch (alertError) {
            console.error("DEMO ALERT NOT SAVED:", alertError instanceof Error ? alertError.message : "Unknown error");
          }
        }
      } else {
        consecutiveFailures = 0;
      }
      throw error;
    }
    // A successful primary poll breaks the transport failure streak. A valid,
    // stored full sample is still required before resolving an existing alert.
    consecutiveFailures = 0;
    const { readings: r, receivedAt } = telemetry;
    if (Object.values(r).some(v => typeof v !== "number" || !Number.isFinite(v))) {
      throw new Error("Incomplete simulator measurements; sample skipped");
    }
    if (r.battery! < 0 || r.battery! > 100 || r.pvPower! < 0 || r.loadPower! < 0 ||
        Math.abs(r.pvPower! + r.gridPower! - r.loadPower! - r.batteryPower!) > 0.011) {
      throw new Error("Invalid simulator measurements; sample skipped");
    }
    const { error } = await db.from("energy_readings").insert({
      inverter_id: device.data.id,
      recorded_at: receivedAt,
      source: "demo",
      pv_power_kw: r.pvPower,
      grid_power_kw: r.gridPower,
      load_power_kw: r.loadPower,
      battery_soc_percent: r.battery,
      battery_power_kw: r.batteryPower,
      today_energy_kwh: r.todayEnergy,
      total_energy_kwh: r.totalEnergy,
      temperature_c: r.temperature,
    });
    if (error) throw dbError("Database insert failed", error);
    console.log(`SIMULATOR READING SAVED | ${receivedAt} | PV ${r.pvPower} kW | source=demo`);
    try { await resolveConnectionAlert(inverterId, receivedAt); }
    catch (error) {
      // Reading was already saved; do not misreport it as a failed sample.
      console.error("DEMO ALERT RESOLUTION FAILED:", error instanceof Error ? error.message : "Unknown error");
    }
  }
  async function tick() {
    try { await save(); }
    catch (error) { console.error("SIMULATOR SAMPLE NOT SAVED:", error instanceof Error ? error.message : "Unknown error"); }
    finally { setTimeout(() => void tick(), INTERVAL_MS); }
  }
  // Separate process; one sample at a time, even when network calls take longer.
  await tick();
}
main().catch(error => {
  console.error("SIMULATOR RECORDER START FAILED:", error instanceof Error ? error.message : "Unknown error");
  process.exitCode = 1;
});
