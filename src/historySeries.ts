import type { RangeKey, SeriesPoint } from "./data";

export type DemoHistoryReading = {
  recorded_at: string;
  source: "demo";
  pv_power_kw: number | string | null;
  load_power_kw: number | string | null;
  grid_power_kw: number | string | null;
  battery_power_kw: number | string | null;
};

export type DemoHistoryResponse = {
  mode: "demo";
  range: RangeKey;
  unit: "kW";
  aggregation: string;
  truncated: boolean;
  readings: DemoHistoryReading[];
};

type NumericPoint = Omit<SeriesPoint, "label">;
type Sample = { date: Date; data: NumericPoint };

const digits = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

function samplesFromRows(rows: DemoHistoryReading[]): Sample[] {
  return rows.flatMap((row) => {
    if (row.source !== "demo") return [];
    const date = new Date(row.recorded_at);
    const solar = digits(row.pv_power_kw);
    const consumption = digits(row.load_power_kw);
    const grid = digits(row.grid_power_kw);
    const battery = digits(row.battery_power_kw);
    if (
      Number.isNaN(date.getTime()) || solar === null ||
      consumption === null || grid === null || battery === null
    ) return [];
    return [{ date, data: { solar, consumption, grid, battery } }];
  }).sort((a, b) => a.date.getTime() - b.date.getTime());
}

function bucketId(date: Date, range: RangeKey): string {
  if (range === "1y") {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  }
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join("-");
}

function bucketLabel(date: Date, range: RangeKey): string {
  if (range === "1y") {
    return date.toLocaleDateString("en-GB", { month: "short", year: "2-digit" });
  }
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

export function buildHistorySeries(
  readings: DemoHistoryReading[], range: RangeKey,
): SeriesPoint[] {
  const samples = samplesFromRows(readings);

  // Today's plot uses actual timestamped samples; no invented missing hours.
  if (range === "today") {
    return samples.map(({ date, data }) => ({
      label: date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
      ...data,
    }));
  }

  const byPeriod = new Map<string, { date: Date; sum: NumericPoint; count: number }>();
  for (const sample of samples) {
    const id = bucketId(sample.date, range);
    const existing = byPeriod.get(id) ?? {
      date: sample.date,
      sum: { solar: 0, consumption: 0, grid: 0, battery: 0 },
      count: 0,
    };
    existing.sum.solar += sample.data.solar;
    existing.sum.consumption += sample.data.consumption;
    existing.sum.grid += sample.data.grid;
    existing.sum.battery += sample.data.battery;
    existing.count += 1;
    byPeriod.set(id, existing);
  }

  return [...byPeriod.values()].map(({ date, sum, count }) => ({
    label: bucketLabel(date, range),
    solar: +(sum.solar / count).toFixed(3),
    consumption: +(sum.consumption / count).toFixed(3),
    grid: +(sum.grid / count).toFixed(3),
    battery: +(sum.battery / count).toFixed(3),
  }));
}
