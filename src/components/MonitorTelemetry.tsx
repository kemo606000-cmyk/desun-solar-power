import type { ReactNode } from "react";

/**
 * Real DOM telemetry cards that sit above the WebGL hero.
 * Nothing here is drawn inside SVG or baked into an image.
 */

export type TelemetryTone = "light" | "dark" | "warm";
export type TelemetryTrend = "up" | "down" | "flat";

export function TelemetryCard({
  icon,
  label,
  value,
  unit,
  note,
  trend,
  tone = "light",
  position,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  unit?: string;
  note?: string;
  trend?: TelemetryTrend;
  tone?: TelemetryTone;
  /** Which anchor slot on the hero this card occupies. */
  position: "pv" | "grid" | "load" | "inverter" | "battery";
}) {
  return (
    <div className={`mon-tel mon-tel--${tone} mon-tel--${position}`}>
      <span className="mon-tel-icon">{icon}</span>
      <div className="mon-tel-body">
        <span className="mon-tel-label">{label}</span>
        <strong className="mon-tel-value">
          {value}
          {unit && <small>{unit}</small>}
        </strong>
        {(note || trend) && (
          <span className={`mon-tel-note mon-tel-note--${trend ?? "flat"}`}>
            {trend === "up" ? "↑ " : trend === "down" ? "↓ " : ""}
            {note}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Energy flow overlay. Four paths, CSS dash animation, pointer-events none.
 * Deliberately tiny: no filters, no per-frame JS, no state.
 */
export function EnergyFlowOverlay({ active }: { active: boolean }) {
  return (
    <svg
      className={`mon-flow${active ? " is-live" : ""}`}
      viewBox="0 0 360 400"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {/* PV array down into the inverter */}
      <path className="mon-flow-line mon-flow-line--solar" d="M181 92 C 181 150, 186 186, 196 224" />
      {/* Grid tie into the house */}
      <path className="mon-flow-line mon-flow-line--grid" d="M64 168 C 84 226, 118 244, 160 252" />
      {/* House load */}
      <path className="mon-flow-line mon-flow-line--load" d="M196 224 C 232 244, 258 252, 288 258" />
      {/* Inverter to battery */}
      <path className="mon-flow-line mon-flow-line--battery" d="M300 190 C 312 220, 314 250, 308 282" />
    </svg>
  );
}

export function SummaryTile({
  icon,
  tone,
  value,
  unit,
  label,
  delta,
}: {
  icon: ReactNode;
  tone: "yield" | "revenue";
  value: string;
  unit: string;
  label: string;
  delta: string;
}) {
  return (
    <div className="mon-summary-tile">
      <span className={`mon-summary-icon mon-summary-icon--${tone}`}>{icon}</span>
      <div>
        <strong>
          {value} <small>{unit}</small>
        </strong>
        <span>{label}</span>
        <em>
          ↑ {delta} <b>vs yesterday</b>
        </em>
      </div>
    </div>
  );
}
