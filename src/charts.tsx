import { useI18n } from "./i18n";
import { useMemo, useState } from "react";
import type { RangeKey, SeriesPoint } from "./data";

const SERIES_META = {
  solar: { color: "#1E7A54", label: "Solar Production" },
  consumption: { color: "#8A6D3B", label: "Consumption" },
  grid: { color: "#5B6B78", label: "Grid" },
  battery: { color: "#7A9E8F", label: "Battery" },
} as const;

export type SeriesKey = keyof typeof SERIES_META;

/* ---------------- Multi-series chart ---------------- */

export function EnergyChart({
  data, unit, range,
}: { data: SeriesPoint[]; unit: string; range: RangeKey }) {
  const [visible, setVisible] = useState<Record<SeriesKey, boolean>>({
    solar: true, consumption: true, grid: true, battery: true,
  });

  const W = 340, H = 170, PL = 34, PR = 6, PT = 10, PB = 22;
  const iw = W - PL - PR, ih = H - PT - PB;

  // Use a signed Y axis: negative grid export / battery discharge should
  // not fall outside the chart, and missing periods are never fabricated.
  const { max, min, paths, areas, ticks, xTicks, points } = useMemo(() => {
    const keys = (Object.keys(visible) as SeriesKey[]).filter((k) => visible[k]);
    const values = data.flatMap((d) => keys.map((k) => d[k]));
    const positive = Math.max(0.1, ...values);
    const negative = Math.min(0, ...values);
    const upper = niceMax(positive);
    const lower = negative < 0 ? -niceMax(Math.abs(negative)) : 0;
    const n = data.length;
    const x = (i: number) => PL + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
    const y = (value: number) => PT + (upper - value) / (upper - lower) * ih;

    const p: Record<string, string> = {};
    const a: Record<string, string> = {};
    const pointGroups: Record<string, { x: number; y: number }[]> = {};
    for (const k of keys) {
      const pts = data.map((d, i) => ({ x: x(i), y: y(d[k]) }));
      pointGroups[k] = pts;
      p[k] = linePath(pts.map(({ x, y }) => [x, y] as const));
      a[k] = n > 0
        ? `${p[k]} L ${x(n - 1).toFixed(1)},${y(0).toFixed(1)} L ${x(0).toFixed(1)},${y(0).toFixed(1)} Z`
        : "";
    }
    const tks = [...new Set([lower, 0, upper])];
    return { max: upper, min: lower, paths: p, areas: a, ticks: tks, xTicks: xTickIndices(n, range), points: pointGroups };
  }, [data, visible, range]);

  const toggle = (k: SeriesKey) => {
    const next = { ...visible, [k]: !visible[k] };
    if (!next.solar && !next.consumption && !next.grid && !next.battery) return;
    setVisible(next);
  };

  if (data.length === 0) return <p>No recorded readings for this period.</p>;

  const y = (value: number) => PT + (max - value) / (max - min) * ih;
  const x = (i: number) => PL + (data.length === 1 ? iw / 2 : (i / (data.length - 1)) * iw);

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", display: "block" }}>
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={PL} y1={y(t)} x2={W - PR} y2={y(t)}
              stroke={t === 0 ? "#C8CFC7" : "#E3E1D6"} strokeWidth="1" />
            <text x={PL - 6} y={y(t) + 3.5} textAnchor="end" fontSize="8.5" fill="#7E8880">
              {fmtTick(t)}
            </text>
          </g>
        ))}
        {(Object.keys(areas) as SeriesKey[]).map((k) =>
          k === "solar" ? (
            <path key={k} d={areas[k]} fill={SERIES_META[k].color} opacity="0.08" />
          ) : null
        )}
        {(Object.keys(paths) as SeriesKey[]).map((k) => (
          <path key={k} d={paths[k]} fill="none" stroke={SERIES_META[k].color}
            strokeWidth={k === "solar" ? 2.2 : 1.5}
            strokeLinecap="round" strokeLinejoin="round"
            style={{ animation: "fadein .5s ease" }} />
        ))}
        {/* A single sample is a dot, not an invented curve. */}
        {data.length === 1 && (Object.keys(points) as SeriesKey[]).map((k) => (
          <circle key={k} cx={points[k][0].x} cy={points[k][0].y}
            r={k === "solar" ? 3.5 : 2.7} fill={SERIES_META[k].color} />
        ))}
        {xTicks.map((i) => (
          <text key={i} x={x(i)} y={H - 6} textAnchor="middle"
            fontSize="8.5" fill="#7E8880">
            {data[i]?.label}
          </text>
        ))}
        <text x={PL - 26} y={PT + 4} fontSize="8" fill="#A6AEA7">{unit}</text>
      </svg>

      <div className="chart-legend">
        {(Object.keys(SERIES_META) as SeriesKey[]).map((k) => (
          <button key={k} className={`legend-item${visible[k] ? "" : " off"}`}
            style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "var(--font)", padding: 0 }}
            onClick={() => toggle(k)}>
            <span className="legend-swatch" style={{ background: SERIES_META[k].color }} />
            {SERIES_META[k].label}
          </button>
        ))}
      </div>
    </div>
  );
}

function niceMax(v: number) {
  const mag = Math.pow(10, Math.floor(Math.log10(v)));
  const n = Math.ceil(v / mag * 2) / 2;
  return Math.max(n * mag, 0.1);
}

function fmtTick(t: number) {
  if (Math.abs(t) >= 1000) return `${(t / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return `${+t.toFixed(1)}`;
}

function linePath(pts: readonly (readonly [number, number])[]) {
  if (pts.length === 0) return "";
  return pts.map(([px, py], i) => `${i === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
}

function xTickIndices(n: number, range: RangeKey) {
  if (n <= 0) return [];
  const maxLabels = range === "today" ? 5 : range === "7d" ? 7 : range === "30d" ? 4 : 6;
  const count = Math.min(n, maxLabels);
  if (count === 1) return [0];
  return [...new Set(Array.from({ length: count }, (_, i) => Math.round(i * (n - 1) / (count - 1))))];
}

/* ---------------- Battery gauge ---------------- */

export function BatteryGauge({ soc }: { soc: number }) {
  const { t, lang } = useI18n();
  const r = 40;
  const circ = Math.PI * r;
  const filled = (soc / 100) * circ;
  return (
    <svg viewBox="0 0 110 64" style={{ width: "100%", maxWidth: 150, display: "block" }}>
      <path d={`M 15 55 A ${r} ${r} 0 0 1 95 55`} fill="none" stroke="var(--line-2)" strokeWidth="9" strokeLinecap="round" />
      <path d={`M 15 55 A ${r} ${r} 0 0 1 95 55`} fill="none" stroke="var(--accent)" strokeWidth="9"
        strokeLinecap="round" strokeDasharray={`${filled} ${circ}`}
        style={{ transition: "stroke-dasharray .6s ease" }} />
      <text x="55" y="48" textAnchor="middle" fontSize="19" fontWeight="700" fill="var(--ink)">
        {(soc/100).toLocaleString(lang, {style:"percent",maximumFractionDigits:0})}
      </text>
      <text x="55" y="61" textAnchor="middle" fontSize="7.5" fill="var(--muted)" fontFamily="var(--font)">
        {t("State of charge")}
      </text>
    </svg>
  );
}

/* ---------------- PR radial ---------------- */

export function PRRadial({ value }: { value: number }) {
  const r = 38;
  const c = 2 * Math.PI * r;
  const filled = (value / 100) * c;
  return (
    <svg viewBox="0 0 96 96" style={{ width: "100%", maxWidth: 110, display: "block" }}>
      <circle cx="48" cy="48" r={r} fill="none" stroke="#E4E2D9" strokeWidth="8" />
      <circle cx="48" cy="48" r={r} fill="none" stroke="#1A5240" strokeWidth="8" strokeLinecap="round"
        strokeDasharray={`${filled} ${c}`} transform="rotate(-90 48 48)"
        style={{ transition: "stroke-dasharray .6s ease" }} />
      <text x="48" y="46" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1A2620">
        {Math.round(value)}
      </text>
      <text x="48" y="60" textAnchor="middle" fontSize="7.5" fill="#7E8880" letterSpacing="1">
        PR %
      </text>
    </svg>
  );
}
