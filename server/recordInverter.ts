import type { SupabaseClient } from "@supabase/supabase-js";
import { loadInverterProfile } from "./adapters/index.ts";
import { readModbusTcp } from "./adapters/modbusTcp.ts";
import { sendPushNotification } from "./notifications.ts";

const CONNECTION_ALERT = "Inverter connection lost";
const INTERVAL_MS = 60_000;

export function startInverterRecording(db: SupabaseClient | null) {
  // This service never polls physical equipment without explicit operator opt-in.
  if (process.env.MODBUS_RECORD_ENABLED !== "true") return;
  const id = process.env.MODBUS_INVERTER_ID;
  if (!db || !id || !/^[a-f0-9-]{36}$/i.test(id)) {
    console.error("Inverter recorder: database or device binding missing");
    return;
  }
  const client = db;
  const deviceId = id;
  let consecutiveFailures = 0;
  let delay = INTERVAL_MS;

  async function notifyOwner(ownerId: string) {
    if (process.env.FCM_SEND_ENABLED !== "true") return;
    const { data, error } = await client.from("device_tokens").select("token").eq("user_id", ownerId).eq("enabled", true).limit(20);
    if (error) return;
    const results = await Promise.allSettled((data ?? []).map(({ token }) => sendPushNotification(
      token, "DESUN Solar Power", "A system needs your attention.", { inverterId: deviceId },
    )));
    if (results.some(result => result.status === "rejected")) console.warn("Inverter alert push delivery failed");
  }

  async function openConnectionAlert(ownerId: string) {
    const { error } = await client.from("system_alerts").insert({
      inverter_id: deviceId,
      severity: "warning",
      title: CONNECTION_ALERT,
      message: "The inverter did not respond to consecutive read-only monitoring polls.",
    });
    if (error?.code === "23505") return;
    if (error) throw new Error("Alert insert failed");
    await notifyOwner(ownerId);
  }

  async function tick() {
    try {
      const profile = await loadInverterProfile();
      if (!profile.reference?.trim() || profile.reference === "MANUFACTURER_DOCUMENT_AND_REVISION"
        || profile.model.includes("DESUN VIRTUAL")) throw new Error("Manufacturer map reference required");
      const { data: device, error } = await client.from("inverters").select("id,plant_id,brand,model,connection_type")
        .eq("id", deviceId).maybeSingle();
      if (error || !device || String(device.brand).toLowerCase() !== profile.brand || device.model !== profile.model
        || !["modbus-tcp", "modbus_tcp"].includes(device.connection_type)) throw new Error("Device binding mismatch");
      const plant = await client.from("solar_plants").select("owner_id").eq("id", device.plant_id).maybeSingle();
      if (plant.error || !plant.data?.owner_id) throw new Error("Device owner unavailable");
      let telemetry: Awaited<ReturnType<typeof readModbusTcp>>;
      try {
        telemetry = await readModbusTcp(profile);
      } catch (failure) {
        const code = (failure as NodeJS.ErrnoException)?.code;
        const transportFailure = ["ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "EHOSTUNREACH", "ENETUNREACH", "EPIPE", "ENOTCONN"].includes(code ?? "")
          || /timed? out|port not open|socket closed/i.test((failure as Error)?.message ?? "");
        consecutiveFailures = transportFailure ? Math.min(consecutiveFailures + 1, 2) : 0;
        if (consecutiveFailures >= 2) await openConnectionAlert(plant.data.owner_id);
        throw new Error("Read failed");
      }
      consecutiveFailures = 0;
      const { readings: r, receivedAt } = telemetry;
      if (r.pvPower === null || r.pvPower < 0 || (r.loadPower !== null && r.loadPower < 0)
        || (r.todayEnergy !== null && r.todayEnergy < 0) || (r.totalEnergy !== null && r.totalEnergy < 0)) {
        throw new Error("Invalid readings");
      }
      const written = await client.from("energy_readings").insert({
        inverter_id: deviceId, recorded_at: receivedAt, source: "inverter", normalization_profile: profile.reference,
        pv_power_kw: r.pvPower, grid_power_kw: r.gridPower, load_power_kw: r.loadPower,
        battery_soc_percent: r.battery, battery_power_kw: r.batteryPower,
        today_energy_kwh: r.todayEnergy, total_energy_kwh: r.totalEnergy, temperature_c: r.temperature,
      });
      if (written.error) throw new Error("Storage failed");
      const [seen, resolved] = await Promise.all([
        client.from("inverters").update({ last_seen: receivedAt }).eq("id", deviceId),
        client.from("system_alerts").update({ resolved_at: receivedAt }).eq("inverter_id", deviceId)
          .eq("title", CONNECTION_ALERT).is("resolved_at", null),
      ]);
      if (seen.error || resolved.error) console.warn("Inverter sample saved but status update failed");
      delay = INTERVAL_MS;
    } catch {
      console.warn("Inverter recorder skipped a sample. Check the approved profile, device binding, and database.");
      delay = Math.min(delay * 2, 300_000);
    } finally {
      setTimeout(() => void tick(), delay).unref();
    }
  }
  void tick();
}
