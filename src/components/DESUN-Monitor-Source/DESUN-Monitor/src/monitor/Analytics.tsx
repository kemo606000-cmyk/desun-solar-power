import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Icon, Segments, styleVars } from "./Glass";
import {
  keys,
  number,
  type History,
  type Range,
  type System,
  type Series,
  type HistoryState,
} from "./model";
const labels: Record<Series, string> = {
  solar: "Solar",
  home: "Consumption",
  import: "Import",
  export: "Export",
  charge: "Charge",
  discharge: "Discharge",
};
const colors: Record<Series, string> = {
  solar: "var(--solar)",
  home: "var(--load)",
  import: "var(--import)",
  export: "var(--export)",
  charge: "var(--charge)",
  discharge: "var(--discharge)",
};
const sign = (k: Series) => (k === "export" || k === "charge" ? -1 : 1);
export function Chart({
  data,
  system,
  setRange,
  status,
  retry,
  expanded = false,
}: {
  data: History;
  system: System;
  setRange: (r: Range) => void;
  status: HistoryState;
  retry: () => void;
  expanded?: boolean;
}) {
  const [visible, setVisible] = useState<Series[]>(["solar", "home"]),
    [index, setIndex] = useState<number | null>(null),
    [width, setWidth] = useState(600);
  const ref = useRef<HTMLDivElement>(null),
    svgRef = useRef<SVGSVGElement>(null),
    uid = useId().replace(/:/g, "");
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(Math.max(200, el.clientWidth));
    update();
    const ob = new ResizeObserver(update);
    ob.observe(el);
    return () => ob.disconnect();
  }, [status]);
  useEffect(() => setIndex(null), [data.range, system.id, status]);
  const valid = keys.filter(
    (k) =>
      !(
        (system.type === "Off-Grid" && (k === "import" || k === "export")) ||
        (system.type === "On-Grid" && (k === "charge" || k === "discharge"))
      ),
  );
  const lines = visible.filter((k) => valid.includes(k)),
    points = data.points;
  const values = points.flatMap((p) => lines.map((k) => sign(k) * p.values[k]));
  const highest = Math.max(1, ...values),
    lowest = Math.min(0, ...values);
  const order = 10 ** Math.floor(Math.log10((highest - lowest) / 4)),
    step =
      ([1, 2, 2.5, 5, 10].find((x) => x * order >= (highest - lowest) / 4) ??
        10) * order;
  const top = Math.ceil(highest / step) * step,
    bottom = Math.floor(lowest / step) * step;
  const left = 40,
    right = 20,
    pad = 12,
    height = expanded ? 230 : 162,
    base = height - 27,
    w = Math.max(1, width - left - right);
  const x = (i: number) => left + (i * w) / Math.max(1, points.length - 1),
    y = (v: number) => pad + ((top - v) / (top - bottom)) * (base - pad);
  const path = (k: Series) =>
    points
      .map(
        (p, i) =>
          (i ? "L" : "M") +
          x(i).toFixed(2) +
          " " +
          y(p.values[k] * sign(k)).toFixed(2),
      )
      .join(" ");
  const chosen =
    index === null ? null : points[Math.min(index, points.length - 1)];
  const track = (cx: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    setIndex(
      Math.max(
        0,
        Math.min(
          points.length - 1,
          Math.round(
            ((((cx - rect.left) * width) / rect.width - left) / w) *
              (points.length - 1),
          ),
        ),
      ),
    );
  };
  const tickCount = width < 420 ? 4 : 6,
    indices = new Set(
      Array.from({ length: tickCount }, (_, i) =>
        Math.round((i * (points.length - 1)) / (tickCount - 1)),
      ),
    );
  return (
    <section className={"panel chart-panel " + (expanded ? "expanded" : "")}>
      <div className="chart-head">
        <div>
          <p className="kicker">Energy analytics</p>
          <h2>{expanded ? "Energy history" : "Energy profile"}</h2>
        </div>
        <Segments
          label="History range"
          className="range"
          value={data.range}
          options={["Today", "Week", "Month", "Year"].map((v) => ({
            id: v,
            label: v,
          }))}
          onChange={(v) => setRange(v as Range)}
        />
      </div>
      <div className="chart-caption">
        <span>Simulated history · {data.dateLabel}</span>
        <span>{data.unit}</span>
      </div>
      {status === "ready" ? (
        <>
          <div className="chart-stage" ref={ref}>
            <svg
              key={data.range}
              ref={svgRef}
              role="slider"
              aria-label="Explore historical readings"
              aria-valuemin={1}
              aria-valuemax={points.length}
              aria-valuenow={(index ?? 0) + 1}
              aria-valuetext={
                chosen
                  ? chosen.label +
                    " " +
                    lines
                      .map(
                        (k) =>
                          labels[k] +
                          " " +
                          number(chosen.values[k] * sign(k)) +
                          " " +
                          data.unit,
                      )
                      .join(", ")
                  : "Select a time interval"
              }
              tabIndex={0}
              viewBox={`0 0 ${width} ${height}`}
              onPointerMove={(e) => {
                if (e.pointerType === "mouse" || e.buttons) track(e.clientX);
              }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                track(e.clientX);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse" && !e.buttons) setIndex(null);
              }}
              onKeyDown={(e) => {
                if (
                  ["ArrowLeft", "ArrowRight", "Home", "End", "Escape"].includes(
                    e.key,
                  )
                ) {
                  e.preventDefault();
                  setIndex(
                    e.key === "Escape"
                      ? null
                      : e.key === "Home"
                        ? 0
                        : e.key === "End"
                          ? points.length - 1
                          : Math.max(
                              0,
                              Math.min(
                                points.length - 1,
                                (index ?? 0) + (e.key === "ArrowLeft" ? -1 : 1),
                              ),
                            ),
                  );
                }
              }}
            >
              <defs>
                <linearGradient id={uid + "fill"} x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="var(--solar)" stopOpacity=".19" />
                  <stop
                    offset="1"
                    stopColor="var(--solar)"
                    stopOpacity=".015"
                  />
                </linearGradient>
              </defs>
              {Array.from(
                { length: Math.round((top - bottom) / step) + 1 },
                (_, i) => bottom + i * step,
              ).map((t) => (
                <g key={t}>
                  <path
                    d={`M${left} ${y(t)}H${width - right}`}
                    stroke={t === 0 ? "var(--axis)" : "var(--line)"}
                    strokeDasharray={t === 0 ? "" : "3 4"}
                  />
                  <text x={left - 8} y={y(t) + 4} textAnchor="end">
                    {Math.abs(t) >= 1000
                      ? Number((t / 1000).toFixed(1)) + "k"
                      : Number(t.toFixed(2))}
                  </text>
                </g>
              ))}
              {Array.from(indices).map((i) => (
                <text key={i} x={x(i)} y={height - 6} textAnchor="middle">
                  {points[i].axis}
                </text>
              ))}
              {lines.includes("solar") && (
                <path
                  d={
                    path("solar") +
                    ` L${x(points.length - 1)} ${y(0)} H${x(0)}Z`
                  }
                  fill={`url(#${uid}fill)`}
                />
              )}
              {lines.map((k) => (
                <path
                  key={k}
                  className="history-trace"
                  d={path(k)}
                  fill="none"
                  stroke={colors[k]}
                  strokeWidth={k === "solar" ? 2.6 : 2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ))}
              {chosen && index !== null && (
                <g>
                  <path
                    d={`M${x(index)} ${pad}V${base}`}
                    stroke="var(--muted)"
                    strokeDasharray="3 3"
                  />
                  {lines.map((k) => (
                    <circle
                      key={k}
                      cx={x(index)}
                      cy={y(chosen.values[k] * sign(k))}
                      r="3.4"
                      fill={colors[k]}
                      stroke="var(--paper)"
                      strokeWidth="1.5"
                    />
                  ))}
                </g>
              )}
            </svg>
            {chosen && index !== null && (
              <div
                className="chart-tip"
                style={{ [x(index) > width / 2 ? "left" : "right"]: 8 }}
              >
                <b>{chosen.label}</b>
                {lines.map((k) => (
                  <div key={k}>
                    <span>{labels[k]}</span>
                    <strong>
                      {number(sign(k) * chosen.values[k])} {data.unit}
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="legends" aria-label="Chart series">
            {valid.map((k) => (
              <button
                key={k}
                aria-pressed={visible.includes(k)}
                disabled={lines.length === 1 && lines[0] === k}
                title={
                  lines.length === 1 && lines[0] === k
                    ? "At least one series is displayed"
                    : undefined
                }
                style={styleVars({ "--series": colors[k] })}
                onClick={() =>
                  setVisible((v) =>
                    v.includes(k)
                      ? lines.length === 1
                        ? v
                        : v.filter((a) => a !== k)
                      : [...v, k],
                  )
                }
              >
                <i />
                {labels[k]}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="history-state" role="status">
          <Icon name={status === "loading" ? "refresh" : "analytics"} />
          <b>
            {
              {
                loading: "Loading history…",
                empty: "No readings in this period",
                offline: "History is offline",
                error: "History could not be loaded",
              }[status]
            }
          </b>
          {status !== "loading" && (
            <button className="text-btn" onClick={retry}>
              {status === "empty" ? "Load demo history" : "Retry demo history"}{" "}
              <Icon name="arrow" size={14} />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
export function Yield({ data, tariff }: { data: History; tariff: number }) {
  const max = Math.max(...data.points.map((p) => p.values.solar), 0.01);
  return (
    <section className="panel yield">
      <div className="yield-top">
        <p className="kicker">
          <Icon name="pv" size={16} /> Production
        </p>
        <span className="subtle-chip">Today</span>
      </div>
      <h2>Energy yield</h2>
      <div className="big-number">
        {number(data.daily, 1)} <small>kWh</small>
      </div>
      <div
        className="yield-bars"
        role="img"
        aria-label="Simulated half-hourly solar output from midnight to 14:30"
      >
        {data.points.map((p, i) => (
          <i
            key={i}
            style={{
              height: 4 + (p.values.solar / max) * 96 + "%",
              opacity: 0.45 + (0.55 * i) / data.points.length,
            }}
          />
        ))}
        {Array.from({ length: 48 - data.points.length }, (_, i) => (
          <i className="future" key={"f" + i} />
        ))}
      </div>
      <div className="bar-axis">
        <span>00:00</span>
        <span>12:00</span>
        <span>24:00</span>
      </div>
      <dl className="yield-list">
        <div>
          <dt>Lifetime generation</dt>
          <dd>
            {number(data.lifetime / 1000, 2)} <small>MWh</small>
          </dd>
        </div>
        <div>
          <dt>Est. savings today</dt>
          <dd>
            {number(data.avoided * tariff, 2)} <small>EGP</small>
          </dd>
        </div>
      </dl>
    </section>
  );
}
export function Performance({
  data,
  tariff,
}: {
  data: History;
  tariff: number;
}) {
  const v = [
    ["Solar generation", number(data.total.solar, 1), "kWh"],
    ["Consumption", number(data.total.home, 1), "kWh"],
    ["Peak production", number(data.peak), "kW"],
    ["Self-consumption", number(data.self, 1), "%"],
    ["Energy independence", number(data.independence, 1), "%"],
    ["Estimated savings", number(data.avoided * tariff, 2), "EGP"],
  ];
  return (
    <section className="panel performance">
      <div className="chart-head">
        <h2>Period summary</h2>
        <span className="subtle-chip">{data.range}</span>
      </div>
      <dl>
        {v.map(([k, n, u]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>
              {n} <small>{u}</small>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
