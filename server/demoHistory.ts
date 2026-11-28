import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

export const DEMO_HISTORY_RANGES = ["today", "7d", "30d", "1y"] as const;
export type DemoHistoryRange = (typeof DEMO_HISTORY_RANGES)[number];

export function isDemoHistoryRange(value: string): value is DemoHistoryRange {
  return DEMO_HISTORY_RANGES.some((range) => range === value);
}

function startOfRange(range: DemoHistoryRange): Date {
  const since = new Date();
  // Demonstration uses the Node server's local timezone for day boundaries.
  since.setHours(0, 0, 0, 0);
  if (range === "7d") since.setDate(since.getDate() - 6);
  if (range === "30d") since.setDate(since.getDate() - 29);
  if (range === "1y") since.setFullYear(since.getFullYear() - 1);
  return since;
}

export async function getDemoHistory(range: DemoHistoryRange) {
  if (process.env.MONITOR_MODE !== "demo") {
    throw new Error("Demo history is disabled");
  }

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
    aggregation: range === "today" ? "recorded samples" : "average of recorded samples",
    truncated: (data?.length ?? 0) === limit,
    readings: [...(data ?? [])].reverse(),
  };
}
