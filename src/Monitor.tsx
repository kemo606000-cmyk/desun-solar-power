import { apiBase as MONITOR_API_URL } from "./apiConfig";
import { useEffect, useMemo, useState } from "react";

import { useI18n } from "./i18n";

import { BatteryGauge, EnergyChart, type SeriesKey } from "./charts";

import { computeFlow, RANGE_LABEL, SERIES_BY_RANGE, TODAY_SERIES, type RangeKey } from "./data";

import { IconBell, IconChevronRight, IconConsult, IconPin, IconRefresh } from "./icons";

import { ErrorState, SubScreen, useToast } from "./ui";

import { useNav } from "./nav";

import { DesunLogo } from "./logo";

import "./monitor.css";

export { MonitorScreen } from "./components/desun-monitor/MonitorScreen";

const RANGES: { key: RangeKey; label: string }[] = [

  { key: "today", label: "Today" },

  { key: "7d", label: "Week" },

  { key: "30d", label: "Month" },

  { key: "1y", label: "Year" },

];

type MonitorStatus = "loading" | "ok" | "error";

let monitorSeen = false;

type MonitorLiveData = {
  status: "online" | "offline";
  pvPower: number;
  gridPower: number;
  loadPower: number;
  battery: number;
  batteryPower: number;
  todayEnergy: number;
  totalEnergy: number;
  temperature: number;
  lastUpdate: string;
};

type HistoryReading = {
  recorded_at: string;
  pv_power_kw: number;
  grid_power_kw: number;
  load_power_kw: number;
  battery_power_kw: number;
};

const EMPTY_LIVE: MonitorLiveData = {
  status: "offline",
  pvPower: 0,
  gridPower: 0,
  loadPower: 0,
  battery: 0,
  batteryPower: 0,
  todayEnergy: 0,
  totalEnergy: 0,
  temperature: 0,
  lastUpdate: new Date().toISOString(),
};

export function LegacyMonitorScreen() {

  const nav = useNav();

  const toast = useToast();

  const [status, setStatus] = useState<MonitorStatus>(monitorSeen ? "ok" : "loading");

  const [range, setRange] = useState<RangeKey>("today");

  const [lastSync, setLastSync] = useState(() => new Date());
  const [live, setLive] = useState<MonitorLiveData>(EMPTY_LIVE);
  const [historyRows, setHistoryRows] = useState<HistoryReading[]>([]);
const [historyLoading, setHistoryLoading] = useState(true);
const [historyError, setHistoryError] = useState(false);



  const fetchMonitorData = async (showToast = false) => {
    try {
      if (!MONITOR_API_URL) throw new Error("Monitor connection unavailable");
      const response = await fetch(`${MONITOR_API_URL}/api/monitor`, {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`Monitor API returned ${response.status}`);
      }

      const data = await response.json();

      const next: MonitorLiveData = {
        status: data.status === "online" ? "online" : "offline",
        pvPower: Number(data.pvPower ?? 0),
        gridPower: Number(data.gridPower ?? 0),
        loadPower: Number(data.loadPower ?? 0),
        battery: Number(data.battery ?? 0),
        batteryPower: Number(data.batteryPower ?? 0),
        todayEnergy: Number(data.todayEnergy ?? 0),
        totalEnergy: Number(data.totalEnergy ?? 0),
        temperature: Number(data.temperature ?? 0),
        lastUpdate:
          typeof data.lastUpdate === "string"
            ? data.lastUpdate
            : new Date().toISOString(),
      };

      type HistoryReading = {
  recorded_at: string;
  pv_power_kw: number;
  grid_power_kw: number;
  load_power_kw: number;
  battery_power_kw: number;
};

      setLive(next);
      setLastSync(new Date(next.lastUpdate));
      setStatus("ok");

      if (showToast) toast("Monitor data refreshed");
    } catch (error) {
      console.error("Monitor API error:", error);
      setLive(EMPTY_LIVE);
      setStatus("error");
    }
  };

  useEffect(() => {
    monitorSeen = true;
    void fetchMonitorData();

    const timer = window.setInterval(() => {
      void fetchMonitorData();
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

  const refresh = async () => {
    await fetchMonitorData(true);
  };
  useEffect(() => {
  let active = true;

  if (range !== "today") {
    setHistoryRows([]);
    setHistoryLoading(false);
    return;
  }

  async function loadHistory() {
    try {
      if (!MONITOR_API_URL) throw new Error("Monitor connection unavailable");
      const response = await fetch(
        `${MONITOR_API_URL}/api/monitor/history?range=today`,
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error("History API failed");
      }

      const result = await response.json();

      if (result.mode !== "demo" || !Array.isArray(result.readings)) {
        throw new Error("Unexpected history response");
      }

      if (active) {
        setHistoryRows(result.readings);
        setHistoryError(false);
      }
    } catch (error) {
      console.error("History error:", error);

      if (active) {
        setHistoryRows([]);
        setHistoryError(true);
      }
    } finally {
      if (active) setHistoryLoading(false);
    }
  }

  setHistoryLoading(true);
  void loadHistory();

  const timer = window.setInterval(() => {
    void loadHistory();
  }, 60000);

  return () => {
    active = false;
    window.clearInterval(timer);
  };
}, [range]);

const historyPoints = useMemo(
  () =>
    historyRows
      .filter((r) => Number.isFinite(Date.parse(r.recorded_at)))
      .map((r) => ({
        label: new Date(r.recorded_at).toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Africa/Cairo",
        }),
        solar: Number(r.pv_power_kw),
        consumption: Number(r.load_power_kw),
        grid: Number(r.grid_power_kw),
        battery: Number(r.battery_power_kw),
      })),
  [historyRows]
);

  const totals = useMemo(() => {

    if (range === "today") return {

      solar: +TODAY_SERIES.reduce((a, d) => a + d.solar, 0).toFixed(1),

      consumption: +TODAY_SERIES.reduce((a, d) => a + d.consumption, 0).toFixed(1),

      grid: +TODAY_SERIES.reduce((a, d) => a + Math.max(0, d.grid), 0).toFixed(1),

      battery: +TODAY_SERIES.reduce((a, d) => a + d.battery, 0).toFixed(1),

    };

    const sum = (key: SeriesKey) => +SERIES_BY_RANGE[range].reduce((a, d) => a + d[key], 0).toFixed(0);

    return { solar: sum("solar"), consumption: sum("consumption"), grid: sum("grid"), battery: sum("battery") };

  }, [range]);



  if (status === "loading") return <div className="screen mon-screen"><MonitorTopBar onRefresh={refresh} onNotifications={() => nav.navigate({ name: "notifications" })} disabled /><div className="mon-skeleton"><div className="mon-sk-title"/><div className="mon-sk-hero"/><div className="mon-sk-line"/></div></div>;

  if (status === "error") return <div className="screen mon-screen"><MonitorTopBar onRefresh={refresh} onNotifications={() => nav.navigate({ name: "notifications" })}/><div className="mon-error"><ErrorState title="Connection lost" sub="Monitor cannot reach your data logger right now. Check your connection and try again." onRetry={() => { setStatus("loading"); setTimeout(() => setStatus("ok"), 500); }}/></div></div>;



  return (

    <div className="screen mon-screen">

      <MonitorTopBar onRefresh={refresh} onNotifications={() => nav.navigate({ name: "notifications" })}/>

      <section className="mon-hero" aria-label="Live solar system">

        <img className="mon-hero-image" src="/desun-monitor-house-scene.live.png" alt="DESUN solar home showing solar production, grid, home load, inverter, and battery status" />

        <div className="mon-hero-atmosphere" aria-hidden="true"/>

        <div className="mon-intro">

          <h1>Your Solar<br/>System is <em>{live.status === "online" ? "Online" : "Offline"}</em></h1>

          <p>Generating clean energy for<br/>a brighter tomorrow.</p>

          <div className="mon-live-label"><i/>Live Monitoring</div>

        </div>

        <div className="mon-hero-metric mon-hero-pv" aria-label={`PV Production ${live.pvPower.toFixed(2)} kilowatts, up 12 percent`}>

          <small>PV Production</small><strong>{live.pvPower.toFixed(2)} <i>kW</i></strong><span>↑ 12%</span>

        </div>

        <div className="mon-hero-metric mon-hero-grid" aria-label={`Grid ${live.gridPower.toFixed(2)} kilowatts, down 8 percent`}>

          <small>Grid</small><strong>{live.gridPower.toFixed(2)} <i>kW</i></strong><span>↓ 8%</span>

        </div>

        <div className="mon-hero-metric mon-hero-home" aria-label={`Home Load ${live.loadPower.toFixed(2)} kilowatts, up 5 percent`}>

          <small>Home Load</small><strong>{live.loadPower.toFixed(2)} <i>kW</i></strong><span>↑ 5%</span>

        </div>

        <div className="mon-hero-metric mon-hero-battery" aria-label={`Battery ${live.battery} percent, charging at ${live.batteryPower.toFixed(2)} kilowatts`}>

          <small>Battery</small><strong>{live.battery}%</strong><span>Charging · {live.batteryPower.toFixed(2)} kW</span>

        </div>

        <svg className="mon-flow" viewBox="0 0 390 275" preserveAspectRatio="none" aria-hidden="true">

          <defs><filter id="mon-glow"><feGaussianBlur stdDeviation="1.6" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>

          <path className="mon-flow-path mon-flow-solar" d="M270 72 C294 72 311 80 316 94 C320 105 322 113 318 118"/>

          <path className="mon-flow-path mon-flow-solar-home" d="M270 72 C253 89 232 105 214 116 C210 118 206 120 201 121"/>

          <path className="mon-flow-path mon-flow-grid" d="M52 69 C70 102 99 119 137 122 C161 124 181 122 201 121"/>

          <path className="mon-flow-path mon-flow-load" d="M201 121 C237 121 264 117 284 108 C298 102 308 100 318 99"/>

          <path className="mon-flow-path mon-flow-system" d="M318 99 C331 116 335 137 323 151"/>

          <path className="mon-flow-path mon-flow-battery" d="M323 151 C302 145 275 132 247 126 C231 123 216 121 201 121"/>

          <circle className="mon-flow-node" cx="270" cy="72" r="2.2"/><circle className="mon-flow-node" cx="52" cy="69" r="2.2"/><circle className="mon-flow-node" cx="318" cy="99" r="2.2"/><circle className="mon-flow-node" cx="323" cy="151" r="2.2"/><circle className="mon-flow-node" cx="201" cy="121" r="2.2"/>

        </svg>

        <div className="mon-sr-only">PV Production {live.pvPower.toFixed(2)} kilowatts, up 12 percent. Grid {live.gridPower.toFixed(2)} kilowatts, down 8 percent. Home Load {live.loadPower.toFixed(2)} kilowatts, up 5 percent. Inverter online, normal operation. Battery {live.battery} percent, charging at {live.batteryPower.toFixed(2)} kilowatts.</div>

      </section>

      <section className="mon-system-status"><span className="mon-status-dot"/><div><strong>{live.status === "online" ? "System Online" : "Waiting for Inverter"}</strong><small>Last update: Today {lastSync.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small></div><button type="button" onClick={() => toast("Live energy data refreshed.")}>Live Data <IconChevronRight size={14}/></button></section>



      <section className="mon-performance" aria-label="Today's performance">

        <div><span>Today Yield</span><strong>{live.todayEnergy.toFixed(2)} <small>kWh</small></strong><em>Live</em></div><i/><div><span>Today Revenue</span><strong>— <small>EGP</small></strong><em>Awaiting tariff</em></div>

      </section>



      <section className="mon-analytics" id="monitor-energy-flow">

        <div className="mon-chart-heading"><h2>Energy Overview</h2><div className="mon-range" role="tablist" aria-label="Chart range">{RANGES.map((item) => <button key={item.key} role="tab" aria-selected={range === item.key} className={range === item.key ? "is-active" : ""} onClick={() => setRange(item.key)}>{item.label}</button>)}</div></div>

<div className="mon-chart">
  {range !== "today" ? (
    <p>Historical energy aggregation is not connected yet.</p>
  ) : historyLoading ? (
    <p>Loading energy history...</p>
  ) : historyError ? (
    <p>Unable to load energy history.</p>
  ) : historyPoints.length === 0 ? (
    <p>No recorded energy data yet.</p>
  ) : (
    <>
      <p className="mon-note">DEMO DATA — Recorded samples</p>
      <EnergyChart
        data={historyPoints}
        unit="kW"
        range="today"
      />
    </>
  )}
</div>


        {range !== "today" && <p className="mon-totals">Solar {totals.solar.toLocaleString()} · Consumption {totals.consumption.toLocaleString()} · Grid {totals.grid.toLocaleString()} · Battery {totals.battery.toLocaleString()} {RANGE_LABEL[range]}</p>}

      </section>



      <section className="mon-impact" aria-label="Environmental impact">

        <div className="mon-impact-row"><div><strong>335.68 <small>kg</small></strong><span>Coal Saved</span></div><i/><div><strong>836.69 <small>kg</small></strong><span>CO₂ Reduced</span></div><i/><div><strong>45 <small>trees</small></strong><span>Trees Equivalent</span></div></div>

      </section>



      <section className="mon-brand" aria-label="DESUN for a cleaner Egypt">

        <div className="mon-brand-quote"><span>“</span><p>Clean Energy<br/>Stronger Communities</p></div>

        <div className="mon-brand-sign"><strong>DESUN</strong><span>For a Cleaner Egypt</span></div>

        <div className="mon-footer-actions"><button onClick={() => toast("WhatsApp contact is ready to connect.")}>WhatsApp <span>↗</span></button></div>

        <button className="mon-fab-consult" onClick={() => nav.navigate({ name: "consultation" })} aria-label="Request consultation"><span className="mon-fab-icon"><IconConsult size={19}/></span><span>Consult<br/>Our Experts</span><b>→</b></button>

      </section>

      <p className="mon-note">Live telemetry is read from the DESUN backend. Historical chart data will be connected after the inverter logger is added.</p>

    </div>

  );

}



function MonitorTopBar({ onRefresh, onNotifications, disabled }: { onRefresh: () => void; onNotifications: () => void; disabled?: boolean }) {

  return <header className="mon-topbar"><div className="mon-brand-lockup"><DesunLogo size={28}/><span>Clean Energy <i>·</i> Brighter Tomorrow</span></div><div className="mon-weather"><span className="mon-weather-pin"><IconPin size={16}/></span><div><small>Cairo, Egypt</small><strong>32°C</strong><em>Sunny</em></div></div><div className="mon-topbar-actions"><button className="mon-refresh" aria-label="Refresh monitor" onClick={onRefresh} disabled={disabled}><IconRefresh size={18}/></button><button className="mon-notifications" aria-label="Notifications" onClick={onNotifications}><IconBell size={21}/><i/></button></div></header>;

}

/* ------------------------------------------------------------------ */

/* Energy flow (Home Energy Storage) — unchanged                       */

/* ------------------------------------------------------------------ */



function formatPower(value: number, lang: string, digits: number) {
  return value.toLocaleString(lang, {minimumFractionDigits: digits, maximumFractionDigits: digits});
}

export function EnergyFlowScreen() {
  const { t, lang } = useI18n();

  const [tick, setTick] = useState(() => new Date().getHours());

  const toast = useToast();

  useEffect(() => {

    const t = setInterval(() => setTick((h) => (h + 1) % 24), 4000);

    return () => clearInterval(t);

  }, []);

  const flow = computeFlow(tick);

  const charging = flow.battery > 0;

  const discharging = flow.battery < 0;

  const importing = flow.grid > 0;

  const exporting = flow.grid < 0;

  const genActive = flow.generator > 0;

  const hourLabel = new Intl.DateTimeFormat(lang, {hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:"UTC"}).format(Date.UTC(2026,0,1,tick));

  return (

    <SubScreen

      title={t("Home Energy Storage")}

      sub={t("Simulated energy flow · {time}", { time:hourLabel })}

      right={

        <button

          className="iconbtn"

          aria-label={t("Advance three hours")}

          onClick={() => { setTick((h) => (h + 3) % 24); toast(t("Advanced to next period")); }}

        >

          <IconRefresh size={17} />

        </button>

      }

    >

      <div className="hpad mt-3">

        <span className="demo-flag">{t("Illustrative system · demo data")}</span>

      </div>

      <div className="hpad mt-3">

        <div className="card" style={{ padding: "18px 10px 12px" }}>

          <FlowDiagram flow={flow} />

        </div>

      </div>

      <div className="hpad mt-4">

        <div className="card card-pad flex items-center gap-4">

          <BatteryGauge soc={flow.soc} />

          <div style={{ flex: 1 }}>

            <div className="t-h3">{t("Battery state")}</div>

            <div className="t-caption mt-2">

              {charging

                ? t("Charging from surplus solar production.")

                : discharging

                ? t("Discharging to cover home loads.")

                : t("Holding state of charge.")}

            </div>

            <div className="t-caption mt-2" style={{ color: "var(--accent)", fontWeight: 600 }}>

              {t("Lithium iron phosphate · long cycle life")}

            </div>

          </div>

        </div>

      </div>

      <div className="hpad mt-4">

        <div className="card">

          {[

            { k: "Solar Generation", v: `${formatPower(flow.pv, lang, 2)} kW`, on: flow.pv > 0.2 },

            { k: "Battery Charging", v: charging ? `${formatPower(flow.battery, lang, 2)} kW` : "—", on: charging },

            { k: "Battery Discharging", v: discharging ? `${formatPower(Math.abs(flow.battery), lang, 2)} kW` : "—", on: discharging },

            { k: "Home Consumption", v: `${formatPower(flow.home, lang, 2)} kW`, on: true },

            { k: "Grid Import", v: importing ? `${formatPower(flow.grid, lang, 2)} kW` : "—", on: importing },

            { k: "Grid Export", v: exporting ? `${formatPower(Math.abs(flow.grid), lang, 2)} kW` : "—", on: exporting },

            { k: "Generator", v: genActive ? `${formatPower(flow.generator, lang, 2)} kW` : "—", on: genActive },

          ].map((r) => (

            <div key={t(r.k)} className="spec-row">

              <span className="k flex items-center gap-2">

                <span

                  className="status-dot"

                  style={{ background: r.on ? "var(--accent)" : "var(--line-2)", color: "transparent" }}

                />

                {t(r.k)}

              </span>

              <span className="v" style={{ color: r.on ? "var(--ink)" : "var(--ink-4)" }}>{r.v}</span>

            </div>

          ))}

        </div>

      </div>

      <div className="section">

        <div className="t-overline mb-3">{t("System architecture")}</div>

        <div className="card card-pad">

          {[

            "PV Panels",

            "Hybrid Inverter",

            "LiFePO4 Battery",

            "Home Loads",

          ].map((step, i, arr) => (

            <div key={t(step)}>

              <div className="flex items-center gap-3">

                <span

                  style={{

                    width: 24, height: 24, borderRadius: 7, flex: "0 0 auto",

                    background: "var(--accent-tint)", color: "var(--accent)",

                    display: "flex", alignItems: "center", justifyContent: "center",

                    fontSize: 11.5, fontWeight: 750,

                  }}

                >

                  {i + 1}

                </span>

                <span className="t-h3" style={{ fontSize: 14 }}>{t(step)}</span>

              </div>

              {i < arr.length - 1 && (

                <div style={{ borderInlineStart: "2px dashed var(--line-2)", height: 16, marginInlineStart: 11 }} />

              )}

            </div>

          ))}

          <p className="t-caption mt-3">

            {t("The utility grid and diesel generator can provide additional power through the hybrid inverter.")}

          </p>

        </div>

      </div>

    </SubScreen>

  );

}

function FlowDiagram({ flow }: { flow: ReturnType<typeof computeFlow> }) {
  const { t, lang } = useI18n();

  const charging = flow.battery > 0;

  const discharging = flow.battery < 0;

  const importing = flow.grid > 0;

  const exporting = flow.grid < 0;

  const genActive = flow.generator > 0;

  const box = (cx: number, cy: number, hot: boolean) => (

    <rect x={cx - 23} y={cy - 23} width={46} height={46} rx={12}

      fill={hot ? "var(--accent-tint)" : "var(--surface)"} stroke={hot ? "var(--accent)" : "var(--line-2)"} strokeWidth={1.6} />

  );

  const icon = (cx: number, cy: number, kind: "pv" | "home" | "inv" | "bat" | "grid" | "gen") => {

    const s = { stroke: "var(--ink)", strokeWidth: 1.7, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

    switch (kind) {

      case "pv": return <g {...s}><rect x={cx - 9} y={cy - 6} width={18} height={12} rx={1.5} /><path d={`M${cx - 3} ${cy - 6}v12M${cx + 3} ${cy - 6}v12M${cx - 9} ${cy}h18M${cx} ${cy + 6}v4`} /></g>;

      case "home": return <g {...s}><path d={`M${cx - 9} ${cy}l9-8 9 8`} /><path d={`M${cx - 6.5} ${cy - 1.5}v10h13v-10`} /><path d={`M${cx - 1.5} ${cy + 8.5}v-5h3v5`} /></g>;

      case "inv": return <g {...s}><path d={`M${cx - 9} ${cy - 10}h18v20h-18z`} /><path d={`M${cx - 4} ${cy + 2}l4-6 1 4 3-5`} /></g>;

      case "bat": return <g {...s}><rect x={cx - 9} y={cy - 6} width={16} height={12} rx={2} /><path d={`M${cx + 9} ${cy - 2.5}v5`} /><path d={`M${cx - 1} ${cy - 4}l-3.5 4.5h4l-3 4.5`} /></g>;

      case "grid": return <g {...s}><path d={`M${cx} ${cy - 9}v4M${cx} ${cy + 5}v4M${cx - 8} ${cy - 5}l16 9M${cx + 8} ${cy - 5}l-16 9`} /><circle cx={cx} cy={cy - 3.5} r={1.6} /><circle cx={cx} cy={cy + 3.5} r={1.6} /></g>;

      case "gen": return <g {...s}><path d={`M${cx - 9} ${cy + 8}V${cy - 7}h11l7 7v8`} /><path d={`M${cx - 9} ${cy + 1}h11v-8`} /></g>;

    }

  };

  const lbl = (cx: number, y: number, text: string, val?: string, bg?: boolean) => (

    <g>

      {bg && (

        <rect x={cx - 44} y={y - 11} width={88} height={(val ? 30 : 16)} rx={4} fill="var(--surface)" opacity={0.92} />

      )}

      <text x={cx} y={y} textAnchor="middle" fontSize="10.5" fontWeight="650" fill="var(--ink-2)" fontFamily="var(--font)">{t(text)}</text>

      {val && <text x={cx} y={y + 13} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent)" fontFamily="var(--font)" direction={lang === "ar" ? "rtl" : "ltr"}>{t(val)}</text>}

    </g>

  );

  const line = (x1: number, y1: number, x2: number, y2: number, active: boolean, color = "var(--accent)", dash?: string) => (

    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={2}

      markerEnd={active ? "url(#ah)" : undefined}

      strokeDasharray={dash ?? undefined}

      className={`flow-line${active ? "" : " paused"}`} />

  );

  return (

    <svg direction="ltr" role="img" aria-label={t("Simulated system energy flow")} viewBox="0 -3 360 280" style={{ width: "100%", display: "block" }}>

      <defs>

        <marker id="ah" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto">

          <path d="M0,0 L6,3 L0,6" fill="none" stroke="var(--accent)" strokeWidth="1.4" />

        </marker>

      </defs>

      {line(78, 74, 152, 96, flow.pv > 0.2)}

      {line(208, 96, 282, 74, flow.home > 0.15)}

      {charging

        ? line(180, 136, 180, 158, true)

        : discharging

        ? line(180, 158, 180, 136, true)

        : <line x1={180} y1={136} x2={180} y2={158} stroke="var(--line-2)" strokeWidth={2} className="flow-line paused" />}

      {importing

        ? line(78, 196, 152, 130, true)

        : exporting

        ? line(152, 130, 78, 196, true)

        : <line x1={78} y1={196} x2={152} y2={130} stroke="var(--line-2)" strokeWidth={2} className="flow-line paused" />}

      {line(282, 196, 208, 130, genActive, "var(--warn)", "3 5")}

      {box(62, 50, flow.pv > 0.2)}{icon(62, 50, "pv")}

      {box(298, 50, flow.home > 0.15)}{icon(298, 50, "home")}

      {box(180, 112, true)}{icon(180, 112, "inv")}

      {box(180, 182, charging || discharging)}{icon(180, 182, "bat")}

      {box(62, 212, importing || exporting)}{icon(62, 212, "grid")}

      {box(298, 212, genActive)}{icon(298, 212, "gen")}

      {lbl(62, 12, "PV Panels", `${formatPower(flow.pv, lang, 1)} kW`)}

      {lbl(298, 12, "Home Loads", `${formatPower(flow.home, lang, 1)} kW`)}

      {lbl(180, 78, "Hybrid Inverter", undefined, true)}

      {lbl(180, 224, "LiFePO4 Battery",

        charging ? t("Charging · {power}", { power: `${formatPower(flow.battery, lang, 1)} kW` })

        : discharging ? t("Discharging · {power}", { power: `${formatPower(Math.abs(flow.battery), lang, 1)} kW` })

        : "Idle")}

      {lbl(62, 250, "Grid",

        importing ? t("Import · {power}", { power: `${formatPower(flow.grid, lang, 1)} kW` })

        : exporting ? t("Export · {power}", { power: `${formatPower(Math.abs(flow.grid), lang, 1)} kW` })

        : "Standby")}

      {lbl(298, 250, "Generator", genActive ? `${formatPower(flow.generator, lang, 1)} kW` : "Standby")}

    </svg>

  );

}

