import { useId, useState, useLayoutEffect, useRef } from "react";
import { Icon, Segments } from "./Glass";
import {
  scenarios,
  number,
  type System,
  type Device,
  type Reading,
  type Scenario,
} from "./model";
const tint = {
  pv: "#ead196",
  load: "#bfcfdf",
  battery: "#8ee1b8",
  grid: "#9eb9e3",
  inverter: "#bdcfc8",
};
export const deviceNames: Record<Device, string> = {
  pv: "Solar array",
  inverter: "Inverter",
  battery: "Battery",
  load: "Home load",
  grid: "Utility grid",
};
function Machine({ kind }: { kind: Device }) {
  // Axonometric equipment illustrations, all drawn in the same local coordinate system.
  const dark = "#476271",
    edge = "#a8bec6",
    face = "#c4d4d3",
    light = "#e0e7e2";
  if (kind === "pv")
    return (
      <g strokeLinejoin="round">
        <path d="m-29 8 7 3v11l-7-4zm40-18 6 2v11l-6-3z" fill="#809797" />
        <path
          d="m-38 4 51-23 29 14-51 25Z"
          fill="#375368"
          stroke={edge}
          strokeWidth="1.1"
        />
        <g transform="matrix(1,-.46,1,.48,-36,4)">
          <rect width="48" height="27" fill="#314e63" />
          {[0, 8, 16, 24, 32, 40, 48].map((x) => (
            <path
              key={x}
              d={`M${x} 0v27`}
              stroke="#a6bac5"
              strokeWidth={x % 16 === 0 ? 1.05 : 0.55}
            />
          ))}
          {[0, 6.75, 13.5, 20.25, 27].map((y) => (
            <path
              key={y}
              d={`M0 ${y}h48`}
              stroke="#b0c0c8"
              strokeWidth={y === 13.5 ? 1 : 0.55}
            />
          ))}
        </g>
        <path d="m-38 4 29 16 51-25v3l-51 25-29-16z" fill="#82949b" />
      </g>
    );
  if (kind === "load")
    return (
      <g strokeLinejoin="round">
        <path d="m-28-2 28-14 28 14v20L0 32l-28-14z" fill="#91a8ad" />
        <path d="M0 12 28-2v20L0 32z" fill="#6f8893" />
        <path d="m-35-2 17-22 26-12L35-6 0 12z" fill="#c0cecb" />
        <path d="m-35-2 17-22L0 12z" fill="#e1e7de" />
        <path d="m-18-24 26-12L35-6 0 12z" fill="#8399a1" />
        {[1, 2, 3, 4, 5].map((i) => (
          <path
            key={i}
            d={`m${-18 + i * 4.5} ${-24 - i * 2.05} 18 33`}
            stroke="#a7b8bb"
            strokeWidth=".7"
          />
        ))}
        <path
          d="m-23 4 8 4v10l-8-4z M-10 11l6 3v15l-6-3z M5 13l17-8v8l-17 8Z"
          fill="#344d60"
        />
        <path d="m13 9 0 8" stroke="#abbcc2" />
      </g>
    );
  if (kind === "grid")
    return (
      <g fill="none" stroke="#aec0cb" strokeWidth="2" strokeLinejoin="round">
        <path d="m-18 24 11-26 7-30 7 30 11 26 M-13 13 12 8-9-1 8-9-5-14 4-19 M-18 24l30-16 M18 24-13 13 M-25-10l25-10 25 10H-25z M-19-21 0-31l19 10z" />
        <path
          d="M-23-10v5m46-5v5m-40-16v5m34-5v5"
          stroke="#d6ddd5"
          strokeWidth="2.5"
        />
      </g>
    );
  const inverter = kind === "inverter",
    w = inverter ? 23 : 22,
    h = inverter ? 38 : 30;
  return (
    <g strokeLinejoin="round">
      <path
        d={`M${-w} ${-h + 3} -8 ${-h - 5} ${w} ${-h + 8} 7 ${-h + 16}Z`}
        fill={light}
      />
      <path
        d={`M${-w} ${-h + 3} 7 ${-h + 16}v45L${-w} ${-h + 48}Z`}
        fill={face}
      />
      <path
        d={`M7 ${-h + 16} ${w} ${-h + 8}v45L7 ${-h + 61}Z`}
        fill="#8ba2a6"
      />
      {inverter ? (
        <>
          <path d="m-17-24 17 7v8l-17-7z" fill="#324d52" />
          <path d="m-14-20 8 3" stroke="#91d7aa" strokeWidth="2" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={`m11 ${i * 4 - 13} 8-4`}
              stroke={dark}
              strokeWidth="1.2"
            />
          ))}
          <path d="m-14 0 9 4" stroke="#849995" />
        </>
      ) : (
        <>
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`m-21 ${i * 10 - 15} 28 12 14-7`}
              fill="none"
              stroke="#829997"
            />
          ))}
          <path d="m-16-19 9 4" stroke="#397458" strokeWidth="2.5" />
        </>
      )}
    </g>
  );
}
const plan = (
  <g fill="none" stroke="#63808b" strokeWidth="1.2">
    <path d="M29 17h298v240H29z" strokeDasharray="5 5" />
    <path d="M52 35h233v179h-71v29H52z" fill="#21373e" strokeWidth="3" />
    <path d="M52 107h89m16 0h128 M162 35v72 M109 107v107m0-49h62m17 0h97 M214 165v48 M52 222h162" />
    <path d="M175 110a18 18 0 0 1 18 18h-18z M111 132a18 18 0 0 1 18 18h-18z" />
    <path
      d="M65 45h63v38H65z M67 47h58v9H67z M235 178h36v23h-36z M250 115h28v38h-28z"
      opacity=".55"
    />
  </g>
);
export function Flow({
  system,
  reading,
  scenario,
  onScenario,
  inspect,
}: {
  system: System;
  reading: Reading;
  scenario: Scenario;
  onScenario: () => void;
  inspect: (k: Device) => void;
}) {
  const [site, setSite] = useState(false),
    [small, setSmall] = useState(false);
  const drawing = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = drawing.current!;
    const measure = () => setSmall(el.clientWidth < 500);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const id = useId().replace(/:/g, ""),
    p = reading.power;
  const pos: Record<Device, [number, number]> = small
    ? {
        pv: [58, 52],
        load: [296, 52],
        inverter: [177, 122],
        grid: [58, 199],
        battery: [296, 199],
      }
    : {
        pv: [100, 66],
        load: [515, 66],
        inverter: [307, 120],
        grid: [100, 190],
        battery: [515, 190],
      };
  if (site) {
    const factor = small ? 1 : 1.62;
    for (const [key, coords] of Object.entries({
      pv: [72, 45],
      load: [286, 60],
      inverter: [170, 124],
      grid: [57, 198],
      battery: [282, 198],
    }))
      pos[key as Device] = [coords[0] * factor, coords[1]];
  }
  const width = small ? 354 : 614,
    height = 268;
  const modes = (Object.keys(pos) as Device[]).filter(
    (k) =>
      !(
        (k === "grid" && system.type === "Off-Grid") ||
        (k === "battery" && system.type === "On-Grid")
      ),
  );
  const value = (k: Device) =>
    !p
      ? "—"
      : k === "inverter"
        ? p.pv + p.load > 0
          ? "Active"
          : "Standby"
        : number(
            Math.abs(
              k === "battery" ? p.battery : k === "grid" ? p.grid : p[k],
            ),
            2,
          );
  const nodeLabel = (k: Device) => {
    if (!p) return deviceNames[k];
    if (k === "grid" && Math.abs(p.grid) > 0.001)
      return p.grid > 0 ? "Grid import" : "Grid export";
    if (k === "battery" && Math.abs(p.battery) > 0.001)
      return p.battery > 0 ? "Battery charge" : "Battery discharge";
    return deviceNames[k];
  };
  const moving = p && reading.state !== "Stale data";
  return (
    <section className="flow-panel" ref={drawing}>
      <div className="flow-head">
        <div>
          <div className="kicker light">
            <i className={"status-dot " + (!moving ? "dim" : "")} />
            {reading.state === "Stale data"
              ? "Stale reading"
              : p
                ? "System telemetry"
                : reading.state}
          </div>
          <h2>Energy flow</h2>
        </div>
        <Segments
          className="flow-switch"
          label="Visualization"
          value={site ? "site" : "flow"}
          options={[
            { id: "flow", label: "Flow", icon: "flow" },
            { id: "site", label: "Site", icon: "site" },
          ]}
          onChange={(v) => setSite(v === "site")}
        />
      </div>
      <svg
        className="flow-drawing"
        viewBox={`0 0 ${width} ${height}`}
        role="group"
        aria-label={
          site ? "Illustrative site plan" : "Simulated system energy flow"
        }
      >
        <defs>
          <pattern
            id={id + "dots"}
            width="15"
            height="15"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r=".65" fill="#a1b9bb" opacity=".26" />
          </pattern>
          <pattern
            id={id + "plane"}
            width="61"
            height="30"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 0 61 30M61 0 0 30"
              stroke="#90adaa"
              opacity=".09"
              fill="none"
              strokeWidth=".7"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id}dots)`} />
        {site ? (
          <g transform={small ? "" : "scale(1.62 1)"}>{plan}</g>
        ) : (
          <path
            d={`M0 120 ${width * 0.51} 0 ${width} 100v50L${width * 0.48} 265 0 157Z`}
            fill={`url(#${id}plane)`}
          />
        )}
        {modes
          .filter((k) => k !== "inverter")
          .map((k) => {
            const [x, y] = pos[k],
              [cx, cy] = pos.inverter;
            const power = p
              ? k === "pv"
                ? p.pv
                : k === "grid"
                  ? p.grid
                  : k === "battery"
                    ? -p.battery
                    : -p.load
              : 0;
            const d = `M${x} ${y + 9} L${(x + cx) / 2} ${(y + cy) / 2 + 9} L${cx} ${cy + 8}`;
            return (
              <g key={k}>
                <path
                  d={d}
                  fill="none"
                  stroke={tint[k]}
                  opacity=".36"
                  strokeWidth="1.4"
                />
                {moving && Math.abs(power) > 0.0001 && (
                  <>
                    <path
                      d="m-3 -2.5 4 2.5-4 2.5"
                      transform={`translate(${x + (cx - x) * 0.52} ${y + 9 + (cy - y - 1) * 0.52}) rotate(${(Math.atan2(cy - y - 1, cx - x) * 180) / Math.PI + (power < 0 ? 180 : 0)})`}
                      stroke={tint[k]}
                      fill="none"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      className={"flow-current " + (power < 0 ? "reverse" : "")}
                      d={d}
                      stroke={tint[k]}
                      pathLength="100"
                      strokeDasharray="3 24"
                      strokeLinecap="round"
                      fill="none"
                      strokeWidth="2.6"
                    />
                  </>
                )}
              </g>
            );
          })}
        {modes.map((k) => {
          const [x, y] = pos[k],
            scale = small ? 0.79 : 1,
            foot = site ? 12 : 18;
          return (
            <g
              key={k}
              className="flow-node"
              role="button"
              tabIndex={0}
              aria-label={"Inspect " + deviceNames[k]}
              onClick={() => inspect(k)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  inspect(k);
                }
              }}
              transform={`translate(${x} ${y})`}
            >
              <title>{deviceNames[k]}</title>
              <rect
                className="node-hit"
                x={-48}
                y={-40}
                width={96}
                height={99}
                rx="9"
              />
              {site ? (
                <g transform="translate(0,-5)">
                  <rect
                    x="-16"
                    y="-16"
                    width="32"
                    height="32"
                    rx="8"
                    fill="#243f48"
                    stroke={tint[k]}
                  />
                  <g transform="translate(-9,-9)" color={tint[k]}>
                    <Icon name={k} size={18} />
                  </g>
                </g>
              ) : (
                <g transform={`scale(${scale})`}>
                  <path
                    d="m-41 7 40-18 43 18-40 20Z"
                    transform="translate(0 8)"
                    fill="#263c42"
                    stroke="#51676c"
                    strokeWidth=".65"
                  />
                  <Machine kind={k} />
                </g>
              )}
              <text textAnchor="middle" y={foot + 22} className="node-label">
                {nodeLabel(k)}
              </text>
              <text
                textAnchor="middle"
                y={foot + 40}
                className="node-value"
                fill={tint[k]}
              >
                {value(k)}
                {k !== "inverter" && p && (
                  <tspan className="node-unit"> kW</tspan>
                )}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flow-footer">
        <button onClick={onScenario}>
          <Icon
            name={
              scenario === "night"
                ? "moon"
                : scenario === "cloudy"
                  ? "cloud"
                  : "sun"
            }
            size={17}
          />
          {scenarios[scenario]}
          <Icon name="down" size={14} />
        </button>
        <span>{site ? "Illustrative site plan" : "Simulated flow"}</span>
      </div>
    </section>
  );
}
