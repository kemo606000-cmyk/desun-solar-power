import { useEffect, useMemo, useRef, useState } from "react";
import { Icon, IconButton, Segments, Sheet } from "./Glass";
import { Flow, deviceNames } from "./Flow";
import { Chart, Yield, Performance } from "./Analytics";
import { Details, DeviceList } from "./Devices";
import { Systems, Setup } from "./Systems";
import {
  allowed,
  demoTime,
  mockSource,
  number,
  scenarios,
  seeds,
  type Device,
  type HistoryState,
  type LinkState,
  type MonitorSource,
  type Range,
  type Scenario,
  type System,
} from "./model";
import "./monitor.css";
type Page = "Overview" | "Analytics" | "Devices" | "Systems" | "Setup";
type Panel =
  | "more"
  | "notifications"
  | "scenarios"
  | "switch"
  | "appearance"
  | "tariff"
  | "refresh"
  | "settings"
  | "connection"
  | "maintenance"
  | "history"
  | Device
  | null;
type Destination = "Home" | "Solutions" | "Projects";
type Saved = {
  systems: System[];
  id: string;
  theme: "light" | "dark";
  tariff: number;
  maintenance: boolean;
  auto: boolean;
};
const fallback: Saved = {
  systems: seeds,
  id: seeds[0].id,
  theme: "light",
  tariff: 2,
  maintenance: true,
  auto: false,
};
const key = "desun.monitor.demo.v1";
function restore(): Saved {
  try {
    const p = JSON.parse(localStorage.getItem(key) ?? "null");
    if (!p) return fallback;
    const systems = Array.isArray(p.systems)
      ? p.systems.filter(
          (s: System) =>
            s &&
            ["Hybrid", "Off-Grid", "On-Grid"].includes(s.type) &&
            ["GROWATT", "HOPEWIND", "SHINEGIANT"].includes(s.brand) &&
            Number.isFinite(s.capacity) &&
            s.capacity >= 0.1 &&
            s.capacity <= 1000 &&
            ["id", "name", "location", "model", "serial", "logger"].every(
              (k) => typeof s[k as keyof System] === "string",
            ),
        )
      : [];
    return {
      systems: systems.length ? systems : seeds,
      id: typeof p.id === "string" ? p.id : fallback.id,
      theme: p.theme === "dark" ? "dark" : "light",
      tariff:
        Number.isFinite(p.tariff) && p.tariff >= 0 && p.tariff <= 1000
          ? p.tariff
          : 2,
      auto: p.auto === true,
      maintenance: p.maintenance !== false,
    };
  } catch {
    return fallback;
  }
}
const names: Record<Exclude<Panel, null>, string> = {
  more: "More",
  notifications: "System notifications",
  scenarios: "Simulation scenario",
  switch: "Select a system",
  appearance: "Appearance",
  tariff: "Electricity tariff",
  refresh: "Refresh controls",
  settings: "Device settings",
  connection: "Connection status",
  maintenance: "Maintenance reminders",
  history: "History simulation",
  ...deviceNames,
};
const scenarioNotes: Record<Scenario, string> = {
  sunny: "Strong PV output with surplus energy.",
  cloudy: "Reduced production under cloud cover.",
  night: "No solar production after sunset.",
  peak: "Household demand exceeds solar output.",
  outage: "Utility supply is interrupted.",
  charge: "Surplus solar replenishes storage.",
  discharge: "Storage supplies the household deficit.",
  disconnected: "Telemetry from the inverter is unavailable.",
};
function MenuRow({
  icon,
  title,
  sub,
  action,
}: {
  icon: string;
  title: string;
  sub?: string;
  action: () => void;
}) {
  return (
    <button className="menu-row" onClick={action}>
      <span className="equipment-icon">
        <Icon name={icon} />
      </span>
      <span>
        <b>{title}</b>
        {sub && <small>{sub}</small>}
      </span>
      <Icon name="chev" size={15} />
    </button>
  );
}
export default function Monitor({
  onNavigate,
  source = mockSource,
  initialPage = "Overview",
  showDock = true,
}: {
  initialPage?: "Overview" | "Systems";
  showDock?: boolean;
  onNavigate?: (destination: Destination) => void;
  source?: MonitorSource;
}) {
  const [saved, setSaved] = useState(restore),
    [page, setPage] = useState<Page>(initialPage),
    [panel, setPanel] = useState<Panel>(null),
    [scenario, setScenario] = useState<Scenario>("sunny"),
    [link, setLink] = useState<LinkState>("normal"),
    [range, setRange] = useState<Range>("Today"),
    [hs, setHs] = useState<HistoryState>("ready"),
    [seconds, setSeconds] = useState(0),
    [edit, setEdit] = useState(false),
    [draft, setDraft] = useState(""),
    [toast, setToast] = useState(""),
    [read, setRead] = useState("");
  const system =
      saved.systems.find((s) => s.id === saved.id) ?? saved.systems[0],
    r = useMemo(
      () => source.getMonitor(system, scenario, link, seconds),
      [system, scenario, link, seconds, source],
    );
  const today = useMemo(
      () => source.getHistory(system, "Today"),
      [system, source],
    ),
    h = useMemo(
      () => (range === "Today" ? today : source.getHistory(system, range)),
      [range, system, today, source],
    );
  const loadingTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(saved));
    } catch {
      /* Storage is optional in file mode. */
    }
  }, [saved]);
  useEffect(() => {
    if (
      saved.auto &&
      r.state !== "Offline" &&
      r.state !== "Error" &&
      r.state !== "Stale data"
    ) {
      const t = setInterval(() => setSeconds((v) => v + 15), 15000);
      return () => clearInterval(t);
    }
  }, [saved.auto, r.state]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 2500);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => () => clearTimeout(loadingTimer.current), []);
  const alertText =
    r.state === "Offline"
      ? "Inverter is offline"
      : r.state === "Error"
        ? "Telemetry request failed"
        : r.state === "Stale data"
          ? "Reading is 20 minutes old"
          : scenario === "outage"
            ? "Utility power outage"
            : r.power && r.power.unserved > 0.01
              ? "Some demand is unserved"
              : "";
  const noteKey = [system.id, r.state, scenario, saved.maintenance].join("|"),
    alertCount = (alertText ? 1 : 0) + (saved.maintenance ? 1 : 0);
  const update = (p: Partial<Saved>) => setSaved((v) => ({ ...v, ...p }));
  const go = (p: Page) => {
    setPanel(null);
    setPage(p);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const choose = (s: System) => {
    clearTimeout(loadingTimer.current);
    update({ id: s.id });
    setSeconds(0);
    setScenario("sunny");
    setLink("normal");
    setRange("Today");
    setHs("ready");
    go("Overview");
  };
  const add = () => {
    setEdit(false);
    go("Setup");
  };
  const historyLoad = (next?: Range) => {
    clearTimeout(loadingTimer.current);
    if (next) setRange(next);
    setHs("loading");
    loadingTimer.current = setTimeout(() => setHs("ready"), 250);
  };
  const openPanel = (p: Panel) => {
    if (p === "tariff") setDraft(String(saved.tariff));
    setPanel(p);
  };
  const refresh = () => {
    if (r.state === "Offline" || r.state === "Error") {
      setToast("Simulated telemetry unavailable");
      return;
    }
    setLink("normal");
    setSeconds((v) => v + 15);
    setToast("Demo reading refreshed");
  };
  const complete = (s: System) => {
    const systems = saved.systems.some((a) => a.id === s.id)
      ? saved.systems.map((a) => (a.id === s.id ? s : a))
      : [...saved.systems, s];
    update({ systems });
    choose(s);
    setToast("Simulated connection established");
  };
  const nav = ["Home", "Solutions", "Projects", "Monitor", "More"];
  const activeMonitor =
    page === "Overview" || page === "Analytics" || page === "Devices";
  const localAlert = alertText && (
    <button className="alert-banner" onClick={() => setPanel("notifications")}>
      <Icon name="info" />
      <b>{alertText}</b>
      <span>View alert</span>
      <Icon name="chev" size={14} />
    </button>
  );
  return (
    <div className="dm" data-theme={saved.theme}>
      <header className="dm-header">
        <div className="mast">
          <div className="wordmark" aria-label="DESUN Solar Power">
            DESUN<span>SOLAR POWER</span>
          </div>
          <span className="mast-line" />
          <span className="module-name">Monitor</span>
          <div className="mast-actions">
            <span className="demo-badge">
              <i />
              Demo mode
            </span>
            <IconButton
              icon="bell"
              label="System notifications"
              onClick={() => setPanel("notifications")}
            >
              {alertCount > 0 && read !== noteKey && (
                <i className="notify-dot" />
              )}
            </IconButton>
            <IconButton
              icon="sliders"
              label="Monitor settings"
              onClick={() => setPanel("more")}
            />
          </div>
        </div>
      </header>
      <main className="dm-main">
        {activeMonitor ? (
          <>
            <div className="site-header">
              <div>
                <button className="breadcrumb" onClick={() => go("Systems")}>
                  <Icon name="solutions" size={14} />
                  My solar systems
                  <Icon name="chev" size={12} />
                </button>
                <h1>{system.name}</h1>
                <p className="site-meta">
                  <span>
                    <Icon name="pin" size={14} />
                    {system.location}
                  </span>
                  <i />
                  {system.type}
                  <i />
                  {number(system.capacity, 1)} kWp
                </p>
              </div>
              <button
                className="secondary switch-btn"
                aria-label="Switch system"
                onClick={() => setPanel("switch")}
              >
                <Icon name="solutions" size={16} />
                <span>Switch system</span>
                <Icon name="down" size={14} />
              </button>
            </div>
            <div className="workbar">
              <Segments
                label="Monitor sections"
                className="work-tabs"
                options={["Overview", "Analytics", "Devices"].map((n) => ({
                  id: n,
                  label: n,
                  icon: n.toLowerCase(),
                }))}
                value={page}
                onChange={(v) => go(v as Page)}
              />
              <span className="readout">
                <Icon name="clock" size={14} />
                {r.power
                  ? "Demo reading " + demoTime(r.clock)
                  : "No current reading"}
              </span>
            </div>
            {localAlert}
            {page === "Overview" ? (
              <>
                <div className="hero-grid">
                  <Flow
                    system={system}
                    reading={r}
                    scenario={scenario}
                    onScenario={() => setPanel("scenarios")}
                    inspect={setPanel}
                  />
                  <Yield data={today} tariff={saved.tariff} />
                </div>
                <div className="lower-grid">
                  <Chart
                    system={system}
                    data={h}
                    setRange={historyLoad}
                    status={hs}
                    retry={() => historyLoad()}
                  />
                  <DeviceList
                    system={system}
                    r={r}
                    scenario={scenario}
                    inspect={setPanel}
                    compact
                  />
                </div>
              </>
            ) : page === "Analytics" ? (
              <div className="analytics-full">
                <Chart
                  data={h}
                  system={system}
                  setRange={historyLoad}
                  status={hs}
                  retry={() => historyLoad()}
                  expanded
                />
                {hs === "ready" && (
                  <Performance data={h} tariff={saved.tariff} />
                )}
              </div>
            ) : (
              <div className="devices-full">
                <DeviceList
                  system={system}
                  r={r}
                  inspect={setPanel}
                  scenario={scenario}
                />
                <section className="panel settings-list">
                  <p className="kicker">Management</p>
                  <h2>Device controls</h2>
                  <MenuRow
                    icon="link"
                    title="Connection status"
                    action={() => setPanel("connection")}
                  />
                  <MenuRow
                    icon="sliders"
                    title="Device settings"
                    action={() => setPanel("settings")}
                  />
                  <MenuRow
                    icon="tools"
                    title="Maintenance reminders"
                    action={() => setPanel("maintenance")}
                  />
                </section>
              </div>
            )}
          </>
        ) : page === "Systems" ? (
          <Systems
            status={r.state}
            systems={saved.systems}
            active={system.id}
            select={choose}
            add={add}
          />
        ) : (
          <Setup
            existing={edit ? system : undefined}
            onCancel={() => go("Systems")}
            onDone={complete}
          />
        )}
      </main>
      {showDock && (
        <nav className="dock-wrap" aria-label="Application destinations">
          <Segments
            label="DESUN application navigation"
            className="dock"
            options={nav.map((n) => ({
              id: n,
              label: n,
              icon: n.toLowerCase(),
              disabled: !onNavigate && !["More", "Monitor"].includes(n),
              title:
                !onNavigate && !["More", "Monitor"].includes(n)
                  ? "Available in the full DESUN app"
                  : n,
            }))}
            value={panel === "more" ? "More" : "Monitor"}
            onChange={(v) =>
              v === "More"
                ? setPanel("more")
                : v === "Monitor"
                  ? go("Overview")
                  : onNavigate?.(v as Destination)
            }
          />
        </nav>
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      {panel && (
        <Sheet title={names[panel]} onClose={() => setPanel(null)}>
          {panel === "more" && (
            <>
              <p className="sheet-context">{system.name} · Demo mode</p>
              {(
                [
                  ["switch", "solutions", "My solar systems"],
                  ["connection", "link", "Inverter connection"],
                  ["settings", "devices", "Device settings"],
                  ["appearance", "sun", "Appearance"],
                  ["tariff", "wallet", "Electricity tariff"],
                  ["refresh", "refresh", "Refresh controls"],
                  ["history", "analytics", "History simulation"],
                  ["maintenance", "tools", "Maintenance reminders"],
                ] as const
              ).map(([p, i, t]) => (
                <MenuRow
                  key={p}
                  icon={i}
                  title={t}
                  action={() => openPanel(p)}
                />
              ))}
              {!onNavigate && (
                <p className="fine">
                  Home, Solutions and Projects open in the full DESUN app.
                </p>
              )}
            </>
          )}
          {panel === "switch" && (
            <>
              {saved.systems.map((s) => (
                <button
                  key={s.id}
                  className="menu-row"
                  onClick={() => choose(s)}
                >
                  <span className="equipment-icon">
                    <Icon name="pv" />
                  </span>
                  <span>
                    <b>{s.name}</b>
                    <small>
                      {s.type} · {s.capacity} kWp · {s.brand}
                    </small>
                  </span>
                  <Icon
                    name={s.id === system.id ? "check" : "chev"}
                    size={17}
                  />
                </button>
              ))}
              <div className="actions">
                <button className="secondary" onClick={() => go("Systems")}>
                  My solar systems
                </button>
                <button className="primary" onClick={add}>
                  <Icon name="plus" size={16} />
                  Add system
                </button>
              </div>
            </>
          )}
          {panel === "scenarios" && (
            <>
              {(Object.keys(scenarios) as Scenario[]).map((k) => (
                <button
                  className="option-row"
                  disabled={!allowed(system, k)}
                  aria-pressed={scenario === k}
                  key={k}
                  onClick={() => {
                    setScenario(k);
                    setLink("normal");
                    setSeconds(0);
                    setPanel(null);
                  }}
                >
                  <span>
                    <b>{scenarios[k]}</b>
                    <small>
                      {allowed(system, k)
                        ? scenarioNotes[k]
                        : "Unavailable for this system type."}
                    </small>
                  </span>
                  {scenario === k && <Icon name="check" size={17} />}
                </button>
              ))}
            </>
          )}
          {panel === "appearance" && (
            <>
              <p className="sheet-context">
                Choose the monitor appearance on this device.
              </p>
              <Segments
                label="Color theme"
                value={saved.theme}
                options={[
                  { id: "light", label: "Light", icon: "sun" },
                  { id: "dark", label: "Dark", icon: "moon" },
                ]}
                onChange={(v) => update({ theme: v as Saved["theme"] })}
              />
            </>
          )}
          {panel === "tariff" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                update({ tariff: +draft });
                setToast("Demo tariff saved");
                setPanel(null);
              }}
            >
              <label>
                Import tariff (EGP / kWh)
                <input
                  type="number"
                  min="0"
                  max="1000"
                  step=".01"
                  required
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
              </label>
              <p className="fine">
                Estimated savings use energy supplied to the home from solar and
                storage multiplied by this sample tariff. Export credits and
                fixed charges are excluded.
              </p>
              <button className="primary">Save tariff</button>
            </form>
          )}
          {panel === "notifications" && (
            <>
              <p className="sheet-context">
                Simulated events for {system.name}.
              </p>
              {alertText && (
                <MenuRow
                  icon="info"
                  title={alertText}
                  sub="System alert · simulated scenario"
                  action={() => setPanel("connection")}
                />
              )}{" "}
              {saved.maintenance && (
                <MenuRow
                  icon="tools"
                  title="Scheduled equipment review"
                  sub="Demo reminder · 25 June 2026"
                  action={() => setPanel("maintenance")}
                />
              )}{" "}
              {!alertCount && <p>No system notifications.</p>}
              {alertCount > 0 && (
                <button
                  className="secondary"
                  disabled={read === noteKey}
                  onClick={() => setRead(noteKey)}
                >
                  {read === noteKey ? "Marked as read" : "Mark all as read"}
                </button>
              )}
            </>
          )}
          {panel === "maintenance" && (
            <>
              <p className="sheet-context">
                Scheduled equipment review · 25 June 2026
                <br />
                Example reminder for the demo installation.
              </p>
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={saved.maintenance}
                  onChange={(e) => update({ maintenance: e.target.checked })}
                />
                Show maintenance reminder
              </label>
            </>
          )}
          {panel === "refresh" && (
            <>
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={saved.auto}
                  onChange={(e) => update({ auto: e.target.checked })}
                />
                Refresh demo reading every 15 seconds
              </label>
              <p className="fine">
                Each refresh advances the scenario clock. Power remains at the
                selected operating point.
              </p>
              <button className="primary" onClick={refresh}>
                <Icon name="refresh" size={16} />
                Refresh now
              </button>
              <p className="fine" role="status">
                {r.power
                  ? "Latest sample " + demoTime(r.clock)
                  : "No current sample"}
              </p>
            </>
          )}
          {panel === "connection" && (
            <>
              <div className="device-lead">
                <span className="equipment-icon">
                  <Icon name="link" />
                </span>
                <div>
                  <b>{r.state} · simulated</b>
                  <p>
                    {system.brand} / {system.serial}
                  </p>
                </div>
              </div>
              <p className="fine">
                This installation uses local demo telemetry.
              </p>
              <label>
                Simulate telemetry state
                <select
                  value={link}
                  onChange={(e) => {
                    if (scenario === "disconnected") setScenario("sunny");
                    setLink(e.target.value as LinkState);
                  }}
                >
                  <option value="normal">Normal</option>
                  <option value="offline">Offline</option>
                  <option value="stale">Stale data</option>
                  <option value="error">Error</option>
                </select>
              </label>
              <div className="actions">
                <button
                  className="primary"
                  onClick={() => {
                    setEdit(true);
                    go("Setup");
                  }}
                >
                  Pair demo inverter
                </button>
              </div>
            </>
          )}
          {panel === "settings" && (
            <>
              <Details
                device="inverter"
                reading={r}
                system={system}
                data={today}
                scenario={scenario}
              />
              <MenuRow
                icon="link"
                title="Configure demo connection"
                action={() => setPanel("connection")}
              />
            </>
          )}
          {panel === "history" && (
            <>
              <p className="sheet-context">
                Preview the history response for the selected installation.
              </p>
              {(["ready", "loading", "empty", "offline", "error"] as const).map(
                (st) => (
                  <button
                    className="option-row"
                    key={st}
                    aria-pressed={hs === st}
                    onClick={() => {
                      clearTimeout(loadingTimer.current);
                      if (st === "loading") historyLoad();
                      else setHs(st);
                      go("Analytics");
                    }}
                  >
                    <span>{st[0].toUpperCase() + st.slice(1)}</span>
                    {st === hs && <Icon name="check" size={16} />}
                  </button>
                ),
              )}
            </>
          )}
          {(["pv", "grid", "load", "battery", "inverter"] as string[]).includes(
            panel,
          ) && (
            <Details
              device={panel as Device}
              reading={r}
              system={system}
              data={today}
              scenario={scenario}
            />
          )}
        </Sheet>
      )}
    </div>
  );
}
