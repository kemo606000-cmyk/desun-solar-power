import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { getMonitorData } from "./monitoring.ts";

export function startDemoRecording() {
  // Never write simulated data in real monitoring mode
  if (process.env.MONITOR_MODE?.toLowerCase() !== "demo" || process.env.DEMO_HISTORY_SOURCE !== "recorded") {
    return;
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    console.error("Supabase configuration missing");
    return;
  }

  const db = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  let saving = false;

  async function saveReading() {
    if (saving) return;
    saving = true;

    try {
      const { data: inverter, error: findError } =
        await db
          .from("inverters")
          .select("id")
          .eq("serial_number", "DESUN-DEMO-001")
          .eq("connection_type", "demo")
          .eq("brand", "DEMO")
          .single();

      if (findError) throw findError;

      const reading = await getMonitorData();

      if (reading.mode !== "demo") return;

      const { error } = await db
        .from("energy_readings")
        .insert({
          inverter_id: inverter.id,
          recorded_at: new Date().toISOString(),
          source: "demo",
          pv_power_kw: reading.pvPower,
          grid_power_kw: reading.gridPower,
          load_power_kw: reading.loadPower,
          battery_soc_percent: reading.battery,
          battery_power_kw: reading.batteryPower,
          today_energy_kwh: reading.todayEnergy,
          total_energy_kwh: reading.totalEnergy,
          temperature_c: reading.temperature,
        });

      if (error) throw error;


    } catch (error) {
      console.error("Monitoring save failed:", error);
    } finally {
      saving = false;
    }
  }

  void saveReading();

  setInterval(() => {
    void saveReading();
  }, 60 * 1000);
}