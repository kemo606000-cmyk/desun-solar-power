import { readConfiguredInverter } from "./adapters/index.ts";
import type { InverterBrand } from "./adapters/types.ts";

export type MonitoringResponse = {
  status: "online" | "offline";
  mode: "demo" | "real" | "unconfigured";
  source: "simulation" | "inverter" | "none";
  brand: InverterBrand | null;
  model: string | null;
  pvPower: number | null;        // kW
  gridPower: number | null;      // kW, + import, - export (if supported)
  loadPower: number | null;      // kW
  battery: number | null;        // % SoC
  batteryPower: number | null;   // kW, positive charging, negative discharging after profile conversion
  todayEnergy: number | null;    // kWh
  totalEnergy: number | null;    // kWh
  temperature: number | null;    // °C
  lastUpdate: string | null;     // time a real poll succeeded, or demo generated
  error?: string;
};

function emptyResponse(mode: MonitoringResponse["mode"]): MonitoringResponse {
  return {
    status: "offline", mode, source: "none", brand: null, model: null,
    pvPower: null, gridPower: null, loadPower: null, battery: null,
    batteryPower: null, todayEnergy: null, totalEnergy: null,
    temperature: null, lastUpdate: null,
  };
}

const cairoClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

function hourInCairo(now: Date): number {
  const parts = cairoClock.formatToParts(now);
  return Number(parts.find((p) => p.type === "hour")?.value ?? "0") +
    Number(parts.find((p) => p.type === "minute")?.value ?? "0") / 60;
}

export function demoData(now = new Date()): MonitoringResponse {
  const hour = hourInCairo(now);
  const daylight = Math.max(0, Math.sin(Math.PI * (hour - 6) / 12));
  const pvPower = Number((4.2 * daylight).toFixed(2));
  const loadPower = 1.8;
  const elapsed = Math.max(0, Math.min(12, hour - 6));
  const todayEnergy = Number(((4.2 * 12 / Math.PI) *
    (1 - Math.cos(Math.PI * elapsed / 12))).toFixed(2));
  return {
    status: "online", mode: "demo", source: "simulation", brand: null, model: "DEMO ONLY",
    pvPower,
    gridPower: Number((loadPower - pvPower).toFixed(2)), // negative = simulated grid export
    loadPower,
    battery: 75,
    batteryPower: 0,
    todayEnergy,
    totalEnergy: Number((1250 + todayEnergy).toFixed(2)),
    temperature: 32,
    lastUpdate: now.toISOString(),
  };
}

let pendingReal: Promise<MonitoringResponse> | null = null;
let pendingTime = 0;

async function realData(): Promise<MonitoringResponse> {
  try {
    const telemetry = await readConfiguredInverter();
    return {
      status: "online", mode: "real", source: "inverter",
      brand: telemetry.brand, model: telemetry.model,
      ...telemetry.readings,
      lastUpdate: telemetry.receivedAt,
    };
  } catch (error) {
    console.error("[DESUN Monitoring] Real inverter poll failed:", error);
    return {
      ...emptyResponse("real"),
      // Keep diagnostic details in server logs, not public API responses.
      error: "Inverter unavailable or register profile not configured correctly",
    };
  }
}

export async function getMonitorData(): Promise<MonitoringResponse> {
  const mode = (process.env.MONITOR_MODE || "offline").toLowerCase();
  if (mode === "demo") return demoData();
  if (mode !== "real") return emptyResponse("unconfigured");
  // Prevent multiple browser polls from making overlapping device requests.
  if (pendingReal && Date.now() - pendingTime < 4000) return pendingReal;
  pendingTime = Date.now();
  pendingReal = realData();
  return pendingReal;
}
