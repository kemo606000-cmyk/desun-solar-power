import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { demoData } from "./monitoring.ts";

export const DEMO_HISTORY_RANGES = ["today", "7d", "30d", "1y"] as const;
export type DemoHistoryRange = (typeof DEMO_HISTORY_RANGES)[number];

export function isDemoHistoryRange(value: string): value is DemoHistoryRange {
  return DEMO_HISTORY_RANGES.some((range) => range === value);
}

const cairo = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo",
  year: "numeric", month: "2-digit", day: "2-digit" });

export function startOfRange(range: DemoHistoryRange, now = new Date()) {
  const date = cairo.format(now);
  const day = new Date(date + "T00:00:00Z");
  day.setUTCDate(day.getUTCDate() - ({ today: 0, "7d": 6, "30d": 29, "1y": 364 }[range]));
  const target = day.toISOString().slice(0, 10);
  let before = day.getTime() - 43200000;
  let after = day.getTime() + 3600000;
  while (after - before > 1000) {
    const middle = Math.floor((before + after) / 2000) * 1000;
    if (cairo.format(middle) < target) before = middle;
    else after = middle;
  }
  return new Date(after);
}

export function syntheticDemoHistory(range: DemoHistoryRange, now = new Date()) {
  const start = startOfRange(range, now).getTime();
  const interval = range === "today" ? 900000 : 3600000;
  const bucketSize = { today: interval, "7d": 6 * interval, "30d": 24 * interval, "1y": 168 * interval }[range];
  const readings = [];
  for (let bucket = start; bucket <= now.getTime(); bucket += bucketSize) {
    const samples: ReturnType<typeof demoData>[] = [];
    for (let t = bucket; t < bucket + bucketSize && t <= now.getTime(); t += interval) samples.push(demoData(new Date(t)));
    const mean = (metric: "pvPower" | "gridPower" | "loadPower" | "batteryPower") =>
      Number((samples.reduce((total, sample) => total + (sample[metric] ?? 0), 0) / samples.length).toFixed(2));
    readings.push({
      recorded_at: new Date(bucket).toISOString(), source: "demo",
      pv_power_kw: mean("pvPower"), grid_power_kw: mean("gridPower"),
      load_power_kw: mean("loadPower"), battery_power_kw: mean("batteryPower"),
    });
  }
  return { mode: "demo" as const, range, unit: "kW" as const, dataset: "synthetic" as const,
    aggregation: range === "today" ? "simulated samples" : "average of simulated samples", truncated: false, readings };
}

export async function getDemoHistory(range: DemoHistoryRange) {
  if (process.env.MONITOR_MODE?.toLowerCase() !== "demo") {
    throw new Error("Demo history is disabled");
  }

  if (process.env.DEMO_HISTORY_SOURCE !== "recorded") return syntheticDemoHistory(range);

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("Supabase server configuration is missing");
  }

  const db = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  const { data: inverter, error: deviceError } = await db
    .from("inverters")
    .select("id")
    .eq("serial_number", "DESUN-DEMO-001")
    .eq("connection_type", "demo")
    .eq("brand", "DEMO")
    .single();

  if (deviceError || !inverter) {
    throw new Error(`Demo inverter unavailable: ${deviceError?.message ?? "not found"}`);
  }

  // Limit explicitly: long histories eventually need pagination/server aggregation.
  const limit = 1000;
  const { data, error } = await db
    .from("energy_readings")
    .select("recorded_at,source,pv_power_kw,grid_power_kw,load_power_kw,battery_power_kw")
    .eq("inverter_id", inverter.id)
    .eq("source", "demo")
    .gte("recorded_at", startOfRange(range).toISOString())
    .order("recorded_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return {
    mode: "demo" as const,
    range,
    unit: "kW" as const,
    dataset: "recorded-demo" as const,
    aggregation: "recorded samples",
    truncated: (data?.length ?? 0) === limit,
    readings: [...(data ?? [])].reverse(),
  };
}
