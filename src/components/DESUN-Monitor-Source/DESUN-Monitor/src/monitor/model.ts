export type Topology = "On-Grid" | "Off-Grid" | "Hybrid";
export type Brand = "GROWATT" | "HOPEWIND" | "SHINEGIANT";
export type System = {
  id: string;
  name: string;
  location: string;
  type: Topology;
  capacity: number;
  brand: Brand;
  model: string;
  serial: string;
  logger: string;
  paired: boolean;
};
export type Range = "Today" | "Week" | "Month" | "Year";
export type LinkState = "normal" | "offline" | "stale" | "error";
export type HistoryState = "ready" | "loading" | "empty" | "offline" | "error";
export type Device = "pv" | "battery" | "grid" | "load" | "inverter";
export const scenarios = {
  sunny: "Sunny daytime",
  cloudy: "Cloudy weather",
  night: "Nighttime",
  peak: "High electricity consumption",
  outage: "Power outage",
  charge: "Battery charging",
  discharge: "Battery discharging",
  disconnected: "Inverter disconnected",
} as const;
export type Scenario = keyof typeof scenarios;
export const seeds: System[] = [
  {
    id: "garden",
    name: "Garden Residence",
    location: "New Cairo",
    type: "Hybrid",
    capacity: 6.4,
    brand: "GROWATT",
    model: "Generic hybrid",
    serial: "DEMO-GR-064",
    logger: "DEMO-LG-001",
    paired: false,
  },
  {
    id: "studio",
    name: "Westside Studio",
    location: "Sheikh Zayed",
    type: "On-Grid",
    capacity: 4.8,
    brand: "HOPEWIND",
    model: "Generic on-grid",
    serial: "DEMO-WS-048",
    logger: "DEMO-LG-002",
    paired: false,
  },
  {
    id: "retreat",
    name: "Oasis Retreat",
    location: "Fayoum",
    type: "Off-Grid",
    capacity: 3.6,
    brand: "SHINEGIANT",
    model: "Generic off-grid",
    serial: "DEMO-OR-036",
    logger: "DEMO-LG-003",
    paired: false,
  },
];
export type Power = {
  pv: number;
  load: number;
  battery: number;
  grid: number;
  loss: number;
  curtailed: number;
  unserved: number;
};
export type Reading = {
  power: Power | null;
  equipment: {
    acVolts?: number;
    acAmps?: number;
    frequencyHz?: number;
    inverterC?: number;
    batteryKWh?: number;
    availableKWh?: number;
    batteryC?: number;
    healthPercent?: number;
    stringReadings?: string;
  };
  soc: number | null;
  clock: number;
  state: "Demo" | "Connected" | "Offline" | "Error" | "Stale data";
};
// Positive grid = import; positive battery = charge. Battery power is measured at the AC bus.
export function dispatch(
  type: Topology,
  available: number,
  demand: number,
  chargeLimit: number,
  dischargeLimit: number,
  blackout = false,
): Power {
  const hasGrid = type !== "Off-Grid" && !blackout,
    hasBattery = type !== "On-Grid";
  if (type === "On-Grid" && blackout)
    return {
      pv: 0,
      load: 0,
      battery: 0,
      grid: 0,
      loss: 0,
      curtailed: available,
      unserved: demand,
    };
  const net = available * 0.97 - demand;
  const battery = hasBattery
    ? Math.max(-dischargeLimit, Math.min(chargeLimit, net))
    : 0;
  const grid = hasGrid ? battery - net : 0;
  const curtailed = hasGrid ? 0 : Math.max(0, (net - battery) / 0.97);
  const pv = Math.max(0, available - curtailed),
    loss = pv * 0.03;
  const load = Math.max(0, pv - loss + grid - battery);
  return {
    pv,
    load,
    battery,
    grid,
    loss,
    curtailed,
    unserved: Math.max(0, demand - load),
  };
}
export const storageCapacity = (s: System) => s.capacity * 2;
export const fixtureDay = Date.UTC(2026, 5, 18);
export const fixtureHour = 14.5;
const conditions: Record<
  Scenario,
  [number, number, number, number, number, number]
> = {
  sunny: [0.82, 0.4, 0.22, 0.3, 74, 14.5],
  cloudy: [0.27, 0.4, 0.2, 0.08, 68, 14.5],
  night: [0, 0.28, 0, 0.21, 52, 22],
  peak: [0.55, 1.12, 0.1, 0.23, 62, 17],
  outage: [0.55, 0.68, 0.25, 0.25, 71, 14.5],
  charge: [0.91, 0.25, 0.65, 0, 43, 11],
  discharge: [0.1, 0.49, 0, 0.5, 81, 18],
  disconnected: [0, 0, 0, 0, 0, 14.5],
};
export function snapshot(
  s: System,
  mode: Scenario,
  link: LinkState = "normal",
  seconds = 0,
): Reading {
  const [solar, load, charge, discharge, soc, hour] = conditions[mode];
  const state =
    mode === "disconnected" || link === "offline"
      ? "Offline"
      : link === "error"
        ? "Error"
        : link === "stale"
          ? "Stale data"
          : s.paired
            ? "Connected"
            : "Demo";
  const available = state !== "Offline" && state !== "Error";
  const clock =
    fixtureDay +
    hour * 3600000 +
    (state === "Stale data" ? -1200 : seconds) * 1000;
  const power = available
    ? dispatch(
        s.type,
        solar * s.capacity,
        load * s.capacity,
        charge * s.capacity,
        discharge * s.capacity,
        mode === "outage",
      )
    : null;
  const batteryKWh = s.type === "On-Grid" ? undefined : storageCapacity(s);
  const equipment: Reading["equipment"] = { batteryKWh };
  if (power) {
    equipment.acVolts = power.load > 0.001 ? 230 : 0;
    equipment.acAmps = ((power.pv - power.loss) * 1000) / 230;
    equipment.frequencyHz = power.load > 0.001 ? 50 : undefined;
    equipment.inverterC = 28 + (power.pv / s.capacity) * 15;
    if (batteryKWh !== undefined) {
      equipment.availableKWh = (batteryKWh * soc) / 100;
      equipment.batteryC = 25 + (Math.abs(power.battery) / s.capacity) * 6;
    }
  }
  return {
    state,
    clock,
    power,
    equipment,
    soc: available && batteryKWh !== undefined ? soc : null,
  };
}
export function allowed(s: System, mode: Scenario) {
  return !(
    (s.type === "On-Grid" && (mode === "charge" || mode === "discharge")) ||
    (s.type === "Off-Grid" && mode === "outage")
  );
}
export const keys = [
  "solar",
  "home",
  "import",
  "export",
  "charge",
  "discharge",
] as const;
export type Series = (typeof keys)[number];
export type Amounts = Record<Series, number>;
export type Point = {
  label: string;
  axis: string;
  values: Amounts;
  peak: number;
  adjustedPV: number;
};
export type History = {
  range: Range;
  points: Point[];
  unit: "kW" | "kWh";
  total: Amounts;
  peak: number;
  self: number;
  independence: number;
  avoided: number;
  lifetime: number;
  daily: number;
  dateLabel: string;
};
const zero = (): Amounts => ({
  solar: 0,
  home: 0,
  import: 0,
  export: 0,
  charge: 0,
  discharge: 0,
});
const fmtDate = (date: number, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "UTC" }).format(date);
const DAY = 86400000;
type DayLog = {
  date: number;
  total: Amounts;
  peak: number;
  ac: number;
  halfHours: Point[];
};
const cache = new Map<string, DayLog[]>();
// The archive spans installation commissioning through the fixed demo date.
// Hourly profiles are piecewise-constant within half-hour intervals. No tariff or model specifications are implied.
function archive(s: System): DayLog[] {
  const key = s.id + "|" + s.capacity + "|" + s.type;
  const existing = cache.get(key);
  if (existing) return existing;
  const days: DayLog[] = [];
  let stored = storageCapacity(s) * 0.55;
  const start = Date.UTC(2025, 0, 1);
  for (let date = start; date <= fixtureDay; date += DAY) {
    const i = (date - start) / DAY,
      today = date === fixtureDay,
      n = today ? fixtureHour * 2 : 48;
    const total = zero();
    let peak = 0,
      ac = 0;
    const halfHours: Point[] = [];
    const cloud = 0.77 + 0.12 * Math.sin(i * 0.61) + 0.08 * Math.cos(i * 0.19);
    const sunLength = 12 + 1.8 * Math.sin(((i - 80) * Math.PI * 2) / 365);
    for (let j = 0; j < n; j++) {
      const hour = (j + 0.5) / 2,
        sun = Math.max(
          0,
          Math.sin((Math.PI * (hour - 12 + sunLength / 2)) / sunLength),
        );
      const solar =
        s.capacity * sun * cloud * (0.98 - 0.09 * Math.sin(j * 0.78 + i) ** 8);
      const demand =
        s.capacity *
        (0.15 +
          0.17 * Math.exp(-((hour - 7.5) ** 2) / 3) +
          0.23 * Math.exp(-((hour - 19) ** 2) / 7) +
          0.045 * Math.sin(j * 0.41 + i * 0.2) ** 2);
      const p = dispatch(
        s.type,
        solar,
        demand,
        Math.min(0.32 * s.capacity, (storageCapacity(s) - stored) * 2),
        Math.min(0.34 * s.capacity, stored * 2),
      );
      stored = Math.min(
        storageCapacity(s),
        Math.max(0, stored + p.battery * 0.5),
      );
      const values = {
        solar: p.pv,
        home: p.load,
        import: Math.max(0, p.grid),
        export: Math.max(0, -p.grid),
        charge: Math.max(0, p.battery),
        discharge: Math.max(0, -p.battery),
      };
      keys.forEach((k) => (total[k] += values[k] * 0.5));
      ac += 0.5 * (p.pv - p.loss);
      peak = Math.max(peak, p.pv);
      if (today) {
        const time =
          String(Math.floor(j / 2)).padStart(2, "0") +
          ":" +
          (j % 2 ? "30" : "00");
        halfHours.push({
          label:
            time +
            "–" +
            String(Math.floor((j + 1) / 2)).padStart(2, "0") +
            ":" +
            (j % 2 ? "00" : "30"),
          axis: time,
          values,
          peak: p.pv,
          adjustedPV: p.pv - p.loss,
        });
      }
    }
    days.push({ date, total, peak, ac, halfHours });
  }
  cache.set(key, days);
  return days;
}
export function history(s: System, range: Range): History {
  const all = archive(s),
    today = all[all.length - 1],
    count =
      range === "Today" ? 1 : range === "Week" ? 7 : range === "Month" ? 30 : 0;
  const days = count
    ? all.slice(-count)
    : all.filter((d) => d.date >= Date.UTC(2025, 6, 1));
  const total = zero();
  let peak = 0,
    ac = 0;
  const bins = new Map<string, Point>();
  for (const d of days) {
    keys.forEach((k) => (total[k] += d.total[k]));
    peak = Math.max(peak, d.peak);
    ac += d.ac;
    if (range === "Today") continue;
    const monthly = range === "Year",
      label = fmtDate(
        d.date,
        monthly
          ? { month: "long", year: "numeric" }
          : { day: "numeric", month: "short" },
      );
    const bin = bins.get(label) ?? {
      label,
      axis: fmtDate(
        d.date,
        monthly
          ? { month: "short" }
          : range === "Week"
            ? { weekday: "short" }
            : { day: "numeric" },
      ),
      values: zero(),
      peak: 0,
      adjustedPV: 0,
    };
    keys.forEach((k) => (bin.values[k] += d.total[k]));
    bin.peak = Math.max(bin.peak, d.peak);
    bin.adjustedPV += d.ac;
    bins.set(label, bin);
  }
  const avoided = Math.max(0, total.home - total.import);
  return {
    range,
    points: range === "Today" ? today.halfHours : Array.from(bins.values()),
    unit: range === "Today" ? "kW" : "kWh",
    total,
    peak,
    self: ac ? 100 * (1 - total.export / ac) : 0,
    independence: total.home ? (100 * avoided) / total.home : 0,
    avoided,
    lifetime: all.reduce((a, d) => a + d.total.solar, 0),
    daily: today.total.solar,
    dateLabel:
      range === "Today"
        ? "18 June 2026 · through 14:30"
        : fmtDate(days[0].date, {
            day: "numeric",
            month: "short",
            year: "numeric",
          }) + " – 18 Jun 2026",
  };
}
export interface MonitorSource {
  getMonitor(
    system: System,
    scenario: Scenario,
    state: LinkState,
    seconds: number,
  ): Reading;
  getHistory(system: System, range: Range): History;
}
export const mockSource: MonitorSource = {
  getMonitor: snapshot,
  getHistory: history,
};
export const number = (n: number, d = 2) =>
  n.toLocaleString("en-GB", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
export const demoTime = (ts: number) =>
  new Date(ts).toISOString().slice(11, 19);
