import { apiUrl, apiBase } from "../../apiConfig";
import { pollWhileVisible } from "../../polling";
// Extracted from the supplied DESUN-Monitor HTML build.
// React components reconstructed from the compiled JSX; local names may be abbreviated.
import * as React from "react";
import "./monitor-experience.mobile.css";
import { useI18n } from "../../i18n";
import { DesunLogo } from "../../logo";
import { CustomerEquipmentDetails } from "./CustomerEquipmentDetails";
import { ArchitectureScene, EquipmentArtwork, getArchitectureSite } from "./ArchitectureScene";

const ICON_PATHS = { home: "M3 11 12 4l9 7v9h-6v-6H9v6H3z", solutions: "m12 3 9 5-9 5-9-5z M3 12l9 5 9-5 M3 16l9 5 9-5", projects: "M3 7h7l2 2h9v10H3z M3 7V5h7l2 2h8v2", monitor: "M2 13h5l3-8 4 14 3-8 2 2h3", more: "M4 7h16 M4 12h16 M4 17h16", overview: "M3 4h7v7H3z M14 4h7v4h-7z M14 12h7v8h-7z M3 15h7v5H3z", analytics: "M3 20h18 M6 16v-5 M12 16V4 M18 16V8", devices: "M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M9 7h6 M10 17h4", bell: "M5 10a7 7 0 1 1 14 0c0 5 2 6 2 7H3c0-1 2-2 2-7z M10 20a2 2 0 0 0 4 0", sliders: "M4 7h8m5 0h3 M4 17h3m5 0h8 M12 4v6h5V4z M7 14v6h5v-6z", sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2 M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0z", moon: "M20 15a8.6 8.6 0 0 1-11-11A9 9 0 1 0 20 15z", pv: "M5 5h14l3 11H2z M9 5 8 16 M15 5l1 11M4 10h16M12 16v4m-5 0h10", battery: "M3 7h16v10H3z M22 10v4 M6 10v4m3-4v4m3-4v4", grid: "m6 21 6-18 6 18 M8 14h8 M5 8h14 M4 12h16 M6 21l10-7", inverter: "M6 3h12v18H6z M9 7h6 M9 12h6 M9 15h6 M10 18h1", load: "m2 11 10-8 10 8 M5 10v11h14V10 M10 21v-7h4v7", pin: "M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0z M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0z", down: "m6 9 6 6 6-6", chev: "m9 5 7 7-7 7", back: "m14 5-7 7 7 7", close: "m6 6 12 12M18 6 6 18", plus: "M12 5v14M5 12h14", check: "m4 12 5 5L20 6", flow: "M3 4h5v5H3z M16 15h5v5h-5z M5.5 9v8.5H16 M14 6h6m-3-3 3 3-3 3", site: "m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15m6-12v15", bolt: "m13 2-9 12h7l-1 8 10-13h-7z", clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 7v5l3 2", refresh: "M20 9a8 8 0 1 0 0 7 M20 3v6h-6", arrow: "M5 12h14m-6-6 6 6-6 6", info: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 11v6m0-10v1", cloud: "M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13-1 5.5 5.5 0 0 1 0 11z", link: "m9 15 6-6 M7 11l-2 2a4 4 0 0 0 6 6l2-2 M17 13l2-2a4 4 0 0 0-6-6l-2 2", wallet: "M3 6h16v3H3z M3 9h18v11H3z M16 13h5v3h-5z", qr: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h3v3h4v4h-4m-3-4v4", tools: "m4 20 8-8a6 6 0 0 1 7-8l-4 4 2 2 4-4a6 6 0 0 1-7 8l-8 8z" };
function Icon({ name: r, size: T = 19 }) { return <svg aria-hidden="true" width={T} height={T} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round"><path d={ICON_PATHS[r]}/></svg>; }
function GlassIconButton({ icon: r, label: T, onClick: N, children: h }) {
  const { t } = useI18n();
 return <button className="dm-icon glass" aria-label={t(T)} title={t(T)} onClick={N}><Icon name={r}/>{h}</button>; }
function GlassSegments({ options: r, value: T, onChange: N, label: h, className: _ = "" }) {
  const { t, lang } = useI18n();
 const M = React.useRef(null); return React.useLayoutEffect(() => { const D = M.current, Y = () => { const v = D.querySelector('[aria-pressed="true"]'); v && (D.style.setProperty("--x", v.offsetLeft + "px"), D.style.setProperty("--w", v.offsetWidth + "px")); }; Y(); const j = new ResizeObserver(Y); return j.observe(D), () => j.disconnect(); }, [T, r.length, lang]), <div ref={M} role="group" aria-label={t(h)} className={"dm-segments glass " + _}><i className="dm-lens" aria-hidden="true"/>{r.map(D => <button type="button" disabled={D.disabled} title={D.title ? t(D.title) : undefined} aria-pressed={D.id === T} onClick={() => N(D.id)} key={D.id}>{D.icon && <Icon name={D.icon}/>}<span>{t(D.label)}</span></button>)}</div>; }
function GlassSheet({ title: r, children: T, onClose: N }) {
  const { t } = useI18n();
 const h = React.useRef(null), _ = React.useId(); return React.useEffect(() => { const M = h.current, D = document.activeElement; M.showModal(); const Y = document.body.style.overflow; return document.body.style.overflow = "hidden", () => { M.close(), document.body.style.overflow = Y, D == null || D.focus({ preventScroll: !0 }); }; }, []), <dialog ref={h} className="dm-sheet glass" aria-labelledby={_} onCancel={M => { M.preventDefault(), N(); }} onClick={M => { if (M.target === h.current) {
    const D = h.current.getBoundingClientRect();
    (M.clientX < D.left || M.clientX > D.right || M.clientY < D.top || M.clientY > D.bottom) && N();
} }}><div className="sheet-top"><h2 id={_}>{t(r)}</h2><GlassIconButton icon="close" label="Close panel" onClick={N}/></div><div className="sheet-body">{T}</div></dialog>; }
const ADDITIONAL_DEMO_SYSTEMS = [
  { id: "industrial-demo", name: "DESUN Factory", location: "Industrial", type: "On-Grid", capacity: 228, brand: "HOPEWIND", model: "Generic on-grid", serial: "DEMO-IND-228", logger: "DEMO-LG-IND", paired: false },
  { id: "commercial-demo", name: "City Offices", location: "Commercial", type: "Hybrid", capacity: 30, brand: "GROWATT", model: "Generic hybrid", serial: "DEMO-COM-030", logger: "DEMO-LG-COM", paired: false },
];
const identity = r => r, SCENARIO_LABELS = { sunny: "Sunny daytime", cloudy: "Cloudy weather", night: "Nighttime", peak: "High electricity consumption", outage: "Power outage", charge: "Battery charging", discharge: "Battery discharging", disconnected: "Inverter disconnected" }, DEMO_SYSTEMS = [{ id: "garden", name: "Garden Residence", location: "New Cairo", type: "Hybrid", capacity: 6.4, brand: "GROWATT", model: "Generic hybrid", serial: "DEMO-GR-064", logger: "DEMO-LG-001", paired: !1 }, { id: "studio", name: "Westside Studio", location: "Sheikh Zayed", type: "On-Grid", capacity: 4.8, brand: "HOPEWIND", model: "Generic on-grid", serial: "DEMO-WS-048", logger: "DEMO-LG-002", paired: !1 }, { id: "retreat", name: "Oasis Retreat", location: "Fayoum", type: "Off-Grid", capacity: 3.6, brand: "SHINEGIANT", model: "Generic off-grid", serial: "DEMO-OR-036", logger: "DEMO-LG-003", paired: !1 }];
function balancePower(r, T, N, h, _, M = !1) { const D = r !== "Off-Grid" && !M, Y = r !== "On-Grid"; if (r === "On-Grid" && M)
    return { pv: 0, load: 0, battery: 0, grid: 0, loss: 0, curtailed: T, unserved: N }; const j = T * .97 - N, v = Y ? Math.max(-_, Math.min(h, j)) : 0, U = D ? v - j : 0, C = D ? 0 : Math.max(0, (j - v) / .97), V = Math.max(0, T - C), K = V * .03, tl = Math.max(0, V - K + U - v); return { pv: V, load: tl, battery: v, grid: U, loss: K, curtailed: C, unserved: Math.max(0, N - tl) }; }
const batteryCapacity = r => r.capacity * 2, DEMO_END_DATE = Date.UTC(2026, 5, 18), DEMO_HOUR = 14.5, SCENARIO_VALUES = { sunny: [.82, .4, .22, .3, 74, 14.5], cloudy: [.27, .4, .2, .08, 68, 14.5], night: [0, .28, 0, .21, 52, 22], peak: [.55, 1.12, .1, .23, 62, 17], outage: [.55, .68, .25, .25, 71, 14.5], charge: [.91, .25, .65, 0, 43, 11], discharge: [.1, .49, 0, .5, 81, 18], disconnected: [0, 0, 0, 0, 0, 14.5] };
function getDemoMonitor(r, T, N = "normal", h = 0) { const [_, M, D, Y, j, v] = SCENARIO_VALUES[T], U = T === "disconnected" || N === "offline" ? "Offline" : N === "error" ? "Error" : N === "stale" ? "Stale data" : "Demo", C = U !== "Offline" && U !== "Error", V = DEMO_END_DATE + v * 36e5 + (U === "Stale data" ? -1200 : h) * 1e3, K = C ? balancePower(r.type, _ * r.capacity, M * r.capacity, D * r.capacity, Y * r.capacity, T === "outage") : null, tl = r.type === "On-Grid" ? void 0 : batteryCapacity(r), ll = { batteryKWh: tl }; return K && (ll.acVolts = K.load > .001 ? 230 : 0, ll.acAmps = (K.pv - K.loss) * 1e3 / 230, ll.frequencyHz = K.load > .001 ? 50 : void 0, ll.inverterC = 28 + K.pv / r.capacity * 15, tl !== void 0 && (ll.availableKWh = tl * j / 100, ll.batteryC = 25 + Math.abs(K.battery) / r.capacity * 6)), { state: U, clock: V, power: K, equipment: ll, soc: C && tl !== void 0 ? j : null }; }
function supportsScenario(r, T) { return !(r.type === "On-Grid" && (T === "charge" || T === "discharge") || r.type === "Off-Grid" && T === "outage"); }
const ENERGY_KEYS = ["solar", "home", "import", "export", "charge", "discharge"], emptyEnergyTotals = () => ({ solar: 0, home: 0, import: 0, export: 0, charge: 0, discharge: 0 }), formatDate = (r, T, lang) => new Intl.DateTimeFormat(lang, { ...T, timeZone: "UTC" }).format(r), DAY_MS = 864e5, historyCache = new Map;
function makeDailyHistory(r) { const T = r.id + "|" + r.capacity + "|" + r.type, N = historyCache.get(T); if (N)
    return N; const h = []; let _ = batteryCapacity(r) * .55; const M = Date.UTC(2025, 0, 1); for (let D = M; D <= DEMO_END_DATE; D += DAY_MS) {
    const Y = (D - M) / DAY_MS, j = D === DEMO_END_DATE, v = j ? DEMO_HOUR * 2 : 48, U = emptyEnergyTotals();
    let C = 0, V = 0;
    const K = [], tl = .77 + .12 * Math.sin(Y * .61) + .08 * Math.cos(Y * .19), ll = 12 + 1.8 * Math.sin((Y - 80) * Math.PI * 2 / 365);
    for (let I = 0; I < v; I++) {
        const sl = (I + .5) / 2, Nl = Math.max(0, Math.sin(Math.PI * (sl - 12 + ll / 2) / ll)), G = r.capacity * Nl * tl * (.98 - .09 * Math.sin(I * .78 + Y) ** 8), dl = r.capacity * (.15 + .17 * Math.exp(-((sl - 7.5) ** 2) / 3) + .23 * Math.exp(-((sl - 19) ** 2) / 7) + .045 * Math.sin(I * .41 + Y * .2) ** 2), B = balancePower(r.type, G, dl, Math.min(.32 * r.capacity, (batteryCapacity(r) - _) * 2), Math.min(.34 * r.capacity, _ * 2));
        _ = Math.min(batteryCapacity(r), Math.max(0, _ + B.battery * .5));
        const hl = { solar: B.pv, home: B.load, import: Math.max(0, B.grid), export: Math.max(0, -B.grid), charge: Math.max(0, B.battery), discharge: Math.max(0, -B.battery) };
        if (ENERGY_KEYS.forEach(al => U[al] += hl[al] * .5), V += .5 * (B.pv - B.loss), C = Math.max(C, B.pv), j) {
            const al = String(Math.floor(I / 2)).padStart(2, "0") + ":" + (I % 2 ? "30" : "00");
            K.push({ label: al + "–" + String(Math.floor((I + 1) / 2)).padStart(2, "0") + ":" + (I % 2 ? "00" : "30"), axis: al, values: hl, peak: B.pv, adjustedPV: B.pv - B.loss });
        }
    }
    h.push({ date: D, total: U, peak: C, ac: V, halfHours: K });
} return historyCache.set(T, h), h; }
function getDemoHistory(r, T, lang = "en-GB") { const N = makeDailyHistory(r), h = N[N.length - 1], _ = T === "Today" ? 1 : T === "Week" ? 7 : T === "Month" ? 30 : 0, M = _ ? N.slice(-_) : N.filter(C => C.date >= Date.UTC(2025, 6, 1)), D = emptyEnergyTotals(); let Y = 0, j = 0; const v = new Map; for (const C of M) {
    if (ENERGY_KEYS.forEach(ll => D[ll] += C.total[ll]), Y = Math.max(Y, C.peak), j += C.ac, T === "Today")
        continue;
    const V = T === "Year", K = formatDate(C.date, V ? { month: "long", year: "numeric" } : { day: "numeric", month: "short" }, lang), tl = v.get(K) ?? { label: K, axis: formatDate(C.date, V ? { month: "short" } : T === "Week" ? { weekday: "short" } : { day: "numeric" }, lang), values: emptyEnergyTotals(), peak: 0, adjustedPV: 0 };
    ENERGY_KEYS.forEach(ll => tl.values[ll] += C.total[ll]), tl.peak = Math.max(tl.peak, C.peak), tl.adjustedPV += C.ac, v.set(K, tl);
} const U = Math.max(0, D.home - D.import); return { range: T, points: T === "Today" ? h.halfHours : Array.from(v.values()), unit: T === "Today" ? "kW" : "kWh", total: D, peak: Y, self: j ? 100 * (1 - D.export / j) : 0, independence: D.home ? 100 * U / D.home : 0, avoided: U, lifetime: N.reduce((C, V) => C + V.total.solar, 0), daily: h.total.solar, dateLabel: T === "Today" ? formatDate(DEMO_END_DATE, {day:"numeric",month:"long",year:"numeric"},lang) + " · 14:30" : formatDate(M[0].date, {day:"numeric",month:"short",year:"numeric"},lang) + " – " + formatDate(DEMO_END_DATE, {day:"numeric", month:"short",year:"numeric"},lang) }; }
const demoSource = { getMonitor: getDemoMonitor, getHistory: getDemoHistory }, formatNumber = (r, T = 2) => r == null || !Number.isFinite(r) ? "—" : r.toLocaleString(document.documentElement.lang || "en-GB", { minimumFractionDigits: T, maximumFractionDigits: T }), formatClock = r => new Date(r).toLocaleTimeString(document.documentElement.lang || "en-GB", {timeZone:"UTC",hourCycle:"h23",hour:"2-digit",minute:"2-digit",second:"2-digit"}), FLOW_COLORS = { pv: "#66bcff", load: "#82d7ff", battery: "#75d8bc", grid: "#ffd095", inverter: "#d0dfef" }, DEVICE_LABELS = { pv: "Solar array", inverter: "Inverter", battery: "Battery", load: "Home load", grid: "Utility grid" };
function EquipmentDrawing({ kind: r }) { const T = "#476271", N = "#a8bec6", h = "#c4d4d3", _ = "#e0e7e2"; if (r === "pv")
    return <g strokeLinejoin="round"><path d="m-29 8 7 3v11l-7-4zm40-18 6 2v11l-6-3z" fill="#809797"/><path d="m-38 4 51-23 29 14-51 25Z" fill="#375368" stroke={N} strokeWidth="1.1"/><g transform="matrix(1,-.46,1,.48,-36,4)"><rect width="48" height="27" fill="#314e63"/>{[0, 8, 16, 24, 32, 40, 48].map(j => <path d={`M${j} 0v27`} stroke="#a6bac5" strokeWidth={j % 16 === 0 ? 1.05 : .55} key={j}/>)}{[0, 6.75, 13.5, 20.25, 27].map(j => <path d={`M0 ${j}h48`} stroke="#b0c0c8" strokeWidth={j === 13.5 ? 1 : .55} key={j}/>)}</g><path d="m-38 4 29 16 51-25v3l-51 25-29-16z" fill="#82949b"/></g>; if (r === "load")
    return <g strokeLinejoin="round"><path d="m-28-2 28-14 28 14v20L0 32l-28-14z" fill="#91a8ad"/><path d="M0 12 28-2v20L0 32z" fill="#6f8893"/><path d="m-35-2 17-22 26-12L35-6 0 12z" fill="#c0cecb"/><path d="m-35-2 17-22L0 12z" fill="#e1e7de"/><path d="m-18-24 26-12L35-6 0 12z" fill="#8399a1"/>{[1, 2, 3, 4, 5].map(j => <path d={`m${-18 + j * 4.5} ${-24 - j * 2.05} 18 33`} stroke="#a7b8bb" strokeWidth=".7" key={j}/>)}<path d="m-23 4 8 4v10l-8-4z M-10 11l6 3v15l-6-3z M5 13l17-8v8l-17 8Z" fill="#344d60"/><path d="m13 9 0 8" stroke="#abbcc2"/></g>; if (r === "grid")
    return <g fill="none" stroke="#aec0cb" strokeWidth="2" strokeLinejoin="round"><path d="m-18 24 11-26 7-30 7 30 11 26 M-13 13 12 8-9-1 8-9-5-14 4-19 M-18 24l30-16 M18 24-13 13 M-25-10l25-10 25 10H-25z M-19-21 0-31l19 10z"/><path d="M-23-10v5m46-5v5m-40-16v5m34-5v5" stroke="#d6ddd5" strokeWidth="2.5"/></g>; const M = r === "inverter", D = M ? 23 : 22, Y = M ? 38 : 30; return <g strokeLinejoin="round"><path d={`M${-D} ${-Y + 3} -8 ${-Y - 5} ${D} ${-Y + 8} 7 ${-Y + 16}Z`} fill={_}/><path d={`M${-D} ${-Y + 3} 7 ${-Y + 16}v45L${-D} ${-Y + 48}Z`} fill={h}/><path d={`M7 ${-Y + 16} ${D} ${-Y + 8}v45L7 ${-Y + 61}Z`} fill="#8ba2a6"/>{M ? <React.Fragment><path d="m-17-24 17 7v8l-17-7z" fill="#324d52"/><path d="m-14-20 8 3" stroke="#91d7aa" strokeWidth="2"/>{[0, 1, 2, 3, 4].map(j => <path d={`m11 ${j * 4 - 13} 8-4`} stroke={T} strokeWidth="1.2" key={j}/>)}<path d="m-14 0 9 4" stroke="#849995"/></React.Fragment> : <React.Fragment>{[0, 1, 2].map(j => <path d={`m-21 ${j * 10 - 15} 28 12 14-7`} fill="none" stroke="#829997" key={j}/>)}<path d="m-16-19 9 4" stroke="#397458" strokeWidth="2.5"/></React.Fragment>}</g>; }
const siteDrawing = <g fill="none" stroke="#63808b" strokeWidth="1.2"><path d="M29 17h298v240H29z" strokeDasharray="5 5"/><path d="M52 35h233v179h-71v29H52z" fill="#21373e" strokeWidth="3"/><path d="M52 107h89m16 0h128 M162 35v72 M109 107v107m0-49h62m17 0h97 M214 165v48 M52 222h162"/><path d="M175 110a18 18 0 0 1 18 18h-18z M111 132a18 18 0 0 1 18 18h-18z"/><path d="M65 45h63v38H65z M67 47h58v9H67z M235 178h36v23h-36z M250 115h28v38h-28z" opacity=".55"/></g>;
function SystemOverview({ system, reading, onAnalytics, onDevices }) {
  const { t } = useI18n();
  const power = reading.power;
  const rows = [
    ["Building load", power?.load],
    ...(system.type !== "On-Grid" ? [[power?.battery < 0 ? "Battery discharge" : "Battery charge", power?.battery]] : []),
    ...(system.type !== "Off-Grid" ? [[power?.grid > 0 ? "Grid import" : "Grid export", power?.grid]] : []),
    ...(power?.loss != null ? [["Conversion loss", power.loss]] : []),
  ];
  return <section className="panel system-overview">
    <p className="kicker">{t("System overview")}</p>
    <strong className="big-number"><bdi>{formatNumber(power?.pv)} {power && <small>kW</small>}</bdi></strong>
    <p className="fine">{t("Solar production")}</p>
    <dl>{rows.map(([label, value]) => <div key={label}>
      <dt>{t(label)}</dt><dd><bdi>{formatNumber(value == null ? null : Math.abs(value))}{value != null && " kW"}</bdi></dd>
    </div>)}</dl>
    <div className="system-overview-actions">
      <button className="secondary" onClick={onAnalytics}>{t("Energy analytics")} <Icon name="arrow" size={16}/></button>
      {getArchitectureSite(system.id) && <button className="secondary" onClick={onDevices}>{t("Devices")} <Icon name="arrow" size={16}/></button>}
    </div>
  </section>;
}

function LiveSummary({ system, reading, data, scenario, onScenario }) {
  const { t } = useI18n();
  const site = getArchitectureSite(system.id);
  const daytime = site === "industrial-demo" ? "Factory production" : site === "commercial-demo" ? "Office demand" : "Daytime production";
  return <section className="live-summary">
    <div className="live-summary-heading">
      <div>{(!site || site === "garden") && <p className="kicker">{t(site ? "Live energy" : "Energy flow")}</p>}
        <h2>{t(onScenario ? site && scenario === "sunny" ? daytime : SCENARIO_LABELS[scenario] : "Solar production")}</h2></div>
      {onScenario && <button className="text-btn" onClick={onScenario}>{t("Scenarios")}</button>}
    </div>
    <div className="live-summary-grid">
      <div className="panel"><p className="fine"><Icon name="pv" size={16}/> {t("Energy today")}</p>
        <div className="big-number"><bdi>{formatNumber(data.daily)}{data.daily != null && <small> kWh</small>}</bdi></div></div>
      {system.type !== "On-Grid" && <div className="panel"><p className="fine"><Icon name="battery" size={16}/> {t("State of charge")}</p>
        <div className="big-number"><bdi>{formatNumber(reading.soc, 0)}{reading.soc != null && "%"}</bdi></div>
        {reading.soc != null && <progress value={reading.soc} max={100} aria-label={t("State of charge")}/>}</div>}
    </div>
  </section>;
}

function EnergyFlowPanel({ system: r, reading: T, scenario: N, onScenario: h, inspect: _, backend = false, customerKind = null }) {
  const { t, lang } = useI18n();
  const architecture = getArchitectureSite(r.id) ?? (customerKind ? "garden" : undefined);
  const illustrative = !!customerKind && !getArchitectureSite(r.id);
 const [M, D] = React.useState(!1), [Y, j] = React.useState(!1), v = React.useRef(null); React.useLayoutEffect(() => { const G = v.current, dl = () => j(G.clientWidth < 500); dl(); const B = new ResizeObserver(dl); return B.observe(G), () => B.disconnect(); }, []); const U = React.useId().replace(/:/g, ""), C = T.power, V = Y ? { pv: [58, 52], load: [296, 52], inverter: [177, 122], grid: [58, 199], battery: [296, 199] } : { pv: [100, 66], load: [515, 66], inverter: [307, 120], grid: [100, 190], battery: [515, 190] }; if (M) {
    const G = Y ? 1 : 1.62;
    for (const [dl, B] of Object.entries({ pv: [72, 45], load: [286, 60], inverter: [170, 124], grid: [57, 198], battery: [282, 198] }))
        V[dl] = [B[0] * G, B[1]];
} const K = Y ? 354 : 614, tl = 282, ll = Object.keys(V).filter(G => !(G === "grid" && r.type === "Off-Grid" || G === "battery" && r.type === "On-Grid")), I = G => C ? G === "inverter" ? C.pv + C.load > 0 ? "Active" : "Standby" : formatNumber(Math.abs(G === "battery" ? C.battery : G === "grid" ? C.grid : C[G]), 2) : "—", sl = G => C ? G === "grid" && Math.abs(C.grid) > .001 ? C.grid > 0 ? "Grid import" : "Grid export" : G === "battery" && Math.abs(C.battery) > .001 ? C.battery > 0 ? "Battery charge" : "Battery discharge" : DEVICE_LABELS[G] : DEVICE_LABELS[G], Nl = C && (T.state === "Demo" || T.state === "Online"); const visualization = <GlassSegments className="flow-switch" label="Visualization" value={M ? "site" : "flow"} options={[{ id: "flow", label: "Flow", icon: "flow" }, { id: "site", label: "Site", icon: "site" }]} onChange={G => D(G === "site")}/>;
return <section className="flow-panel" data-architecture={architecture && !M ? architecture : undefined} ref={v}>
    <div className="flow-head">
      <div><div className="kicker light">{(C || T.componentPower?.pv != null) ? t(T.state === "Stale data" || T.state === "Last recorded sample · stale" ? "Stale reading" : "Solar output") : t(T.state)}</div>
        <p className="flow-primary"><bdi>{formatNumber(C?.pv ?? T.componentPower?.pv, architecture === "industrial-demo" ? 0 : 2)}{(C?.pv ?? T.componentPower?.pv) != null && <small> kW</small>}</bdi></p>
      </div>
      {architecture && !M ? <span className="architecture-source"><i className={"status-dot " + (Nl ? "" : "dim")}/>{t(T.state)}</span> : visualization}
    </div>
    {architecture && !M ? <ArchitectureScene site={architecture} systemType={r.type} reading={T} inspect={_} format={formatNumber} /> : <svg className="flow-drawing" direction="ltr" viewBox={`0 0 ${K} ${tl}`} role="group" aria-label={M ? t("Illustrative site plan") : customerKind && customerKind !== "demo" ? t("System diagram") : t("Simulated system energy flow")}><defs><pattern id={U + "dots"} width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".65" fill="#a1b9bb" opacity=".26"/></pattern><pattern id={U + "plane"} width="61" height="30" patternUnits="userSpaceOnUse"><path d="M0 0 61 30M61 0 0 30" stroke="#90adaa" opacity=".09" fill="none" strokeWidth=".7"/></pattern></defs><rect width="100%" height="100%" fill={`url(#${U}dots)`}/>{M ? <g transform={Y ? "" : "scale(1.62 1)"}>{siteDrawing}</g> : <path d={`M0 120 ${K * .51} 0 ${K} 100v50L${K * .48} 265 0 157Z`} fill={`url(#${U}plane)`}/>}{ll.filter(G => G !== "inverter").map(G => { const [dl, B] = V[G], [hl, al] = V.inverter, rl = C ? G === "pv" ? C.pv : G === "grid" ? C.grid : G === "battery" ? -C.battery : -C.load : 0, pl = `M${dl} ${B + 9} L${(dl + hl) / 2} ${(B + al) / 2 + 9} L${hl} ${al + 8}`; return <g key={G}><path d={pl} fill="none" stroke={FLOW_COLORS[G]} opacity=".35" strokeWidth="1.4"/>{Nl && Math.abs(rl) > 1e-4 && <React.Fragment><path className="flow-active-path" d={pl} fill="none" stroke={FLOW_COLORS[G]} strokeWidth="2.2" /><path d="m-3 -2.5 4 2.5-4 2.5" transform={`translate(${dl + (hl - dl) * .52} ${B + 9 + (al - B - 1) * .52}) rotate(${Math.atan2(al - B - 1, hl - dl) * 180 / Math.PI + (rl < 0 ? 180 : 0)})`} stroke={FLOW_COLORS[G]} fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/><path className={"flow-current " + (rl < 0 ? "reverse" : "")} d={pl} stroke={FLOW_COLORS[G]} pathLength="100" strokeDasharray="3 24" strokeLinecap="round" fill="none" strokeWidth="2.6"/></React.Fragment>}</g>; })}{ll.map(G => { const [dl, B] = V[G], hl = Y ? .79 : 1, al = M ? 12 : 18; return <g className="flow-node" role="button" tabIndex={0} aria-label={t("Inspect {device}",{device:t(DEVICE_LABELS[G])})} onClick={() => _(G)} onKeyDown={rl => { (rl.key === "Enter" || rl.key === " ") && (rl.preventDefault(), _(G)); }} transform={`translate(${dl} ${B})`} key={G}><title>{t(DEVICE_LABELS[G])}</title><rect className="node-hit" x={-48} y={-40} width={96} height={99} rx="9"/>{M ? <g transform="translate(0,-5)"><rect x="-16" y="-16" width="32" height="32" rx="8" fill="#243f48" stroke={FLOW_COLORS[G]}/><g transform="translate(-9,-9)" color={FLOW_COLORS[G]}><Icon name={G} size={18}/></g></g> : <g transform={`scale(${hl})`}><path d="m-41 7 40-18 43 18-40 20Z" transform="translate(0 8)" fill="#263c42" stroke="#51676c" strokeWidth=".65"/><EquipmentDrawing kind={G}/></g>}<foreignObject x={Y ? -55 : -74} y={al + 11} width={Y ? 110 : 148} height={60}>
              <div className="node-caption" dir={lang === "ar" ? "rtl" : "ltr"}>
                {t(sl(G))}
                <strong>{G === "inverter" ? t(I(G)) : G === "battery" && T.soc != null ? <bdi>{formatNumber(T.soc,0)}%</bdi> : <bdi dir="ltr">{I(G)}{C && <small> kW</small>}</bdi>}</strong>
                {G === "battery" && T.soc != null && C && <small><bdi>{I(G)} kW</bdi></small>}
              </div>
            </foreignObject></g>; })}</svg>}
    {illustrative && !M && <p className="architecture-illustrative-note">{t("Illustrative system layout — actual equipment may differ.")}</p>}
    <div className="flow-footer" data-scene-footer={architecture && !M ? "" : undefined}>
      {architecture && !M ? visualization : null}{backend ? <span>{customerKind ? customerKind === "demo" ? t("Account demo · refresh 5s") : t("Recorded device readings") : t("Backend simulation · auto refresh 5s")}</span> : architecture && !M ? null : <button onClick={h}><Icon name={N === "night" ? "moon" : N === "cloudy" ? "cloud" : "sun"} size={17}/>{t(SCENARIO_LABELS[N])}<Icon name="down" size={14}/></button>}<span>{M ? t("Illustrative site plan") : customerKind && customerKind !== "demo" ? t(Nl ? "Recorded device readings" : "Flow unavailable") : t("Simulated flow")}</span></div></section>; }
const SERIES_LABELS = { solar: "Solar", home: "Consumption", import: "Import", export: "Export", charge: "Charge", discharge: "Discharge" }, SERIES_COLORS = { solar: "var(--solar)", home: "var(--load)", import: "var(--import)", export: "var(--export)", charge: "var(--charge)", discharge: "var(--discharge)" }, seriesDirection = r => r === "export" || r === "charge" ? -1 : 1;
function EnergyHistoryPanel({ data: r, system: T, setRange: N, status: h, retry: _, expanded: M = !1 }) {
  const { t } = useI18n();
 const [D, Y] = React.useState(["solar", "home"]), [j, v] = React.useState(null), [U, C] = React.useState(600), V = React.useRef(null), K = React.useRef(null), tl = React.useId().replace(/:/g, ""); React.useLayoutEffect(() => { const g = V.current; if (!g)
    return; const R = () => C(Math.max(200, g.clientWidth)); R(); const X = new ResizeObserver(R); return X.observe(g), () => X.disconnect(); }, [h]), React.useEffect(() => v(null), [r.range, T.id, h]); const ll = (r.series || ENERGY_KEYS).filter(g => !(T.type === "Off-Grid" && (g === "import" || g === "export") || T.type === "On-Grid" && (g === "charge" || g === "discharge"))), I = D.some(g=>ll.includes(g)) ? D.filter(g => ll.includes(g)) : ll.slice(0,1), sl = r.points, Nl = sl.flatMap(g => I.map(R => seriesDirection(R) * g.values[R])), G = Math.max(1, ...Nl), dl = Math.min(0, ...Nl), B = 10 ** Math.floor(Math.log10((G - dl) / 4)), hl = ([1, 2, 2.5, 5, 10].find(g => g * B >= (G - dl) / 4) ?? 10) * B, al = Math.ceil(G / hl) * hl, rl = Math.floor(dl / hl) * hl, pl = 40, Il = 20, Xl = 12, W = M ? 230 : 162, ol = W - 27, J = Math.max(1, U - pl - Il), Ml = g => pl + (sl.length === 1 ? .5 : r.backend && sl.at(-1)?.time > sl[0]?.time ? (sl[g].time-sl[0].time)/(sl.at(-1).time-sl[0].time) : g/Math.max(1,sl.length-1)) * J, x = g => Xl + (al - g) / (al - rl) * (ol - Xl), q = g => sl.map((R, X) => (X ? "L" : "M") + Ml(X).toFixed(2) + " " + x(R.values[g] * seriesDirection(g)).toFixed(2)).join(" "), Z = j === null || j >= sl.length ? null : sl[j], ml = g => { if (!K.current)
    return; const R = K.current.getBoundingClientRect(); v(sl.reduce((best,p,i)=>Math.abs(Ml(i)-(g-R.left)*U/R.width)<Math.abs(Ml(best)-(g-R.left)*U/R.width)?i:best,0)); }, o = U < 420 ? 4 : 6, A = new Set(Array.from({ length: o }, (g, R) => Math.round(R * (sl.length - 1) / (o - 1)))); return <section className={"panel chart-panel " + (M ? "expanded" : "")}><div className="chart-head"><div><p className="kicker">{t("Energy analytics")}</p><h2>{M ? t("Energy history") : t("Energy profile")}</h2></div><GlassSegments label="History range" className="range" value={r.range} options={["Today", "Week", "Month", "Year"].map(g => ({ id: g, label: g }))} onChange={g => N(g)}/></div><div className="chart-caption"><span>{r.customer ? (r.kind === "demo" ? t("Account demo") : t("Account history")) : r.backend ? t("Server demo") : t("Simulated history")} · {t(r.dateLabel)}</span><span>{r.unit}</span></div>{h === "ready" ? <React.Fragment><div className="chart-stage" dir="ltr" ref={V}><svg ref={K} role="slider" aria-label={t("Explore historical readings")} aria-valuemin={1} aria-valuemax={sl.length} aria-valuenow={(j ?? 0) + 1} aria-valuetext={Z ? Z.label + " " + I.map(g => t(SERIES_LABELS[g]) + " " + formatNumber(Z.values[g] * seriesDirection(g)) + " " + r.unit).join(", ") : t("Select a time interval")} tabIndex={0} viewBox={`0 0 ${U} ${W}`} onPointerMove={g => { (g.pointerType === "mouse" || g.buttons) && ml(g.clientX); }} onPointerDown={g => { g.currentTarget.setPointerCapture(g.pointerId), ml(g.clientX); }} onPointerLeave={g => { g.pointerType === "mouse" && !g.buttons && v(null); }} onKeyDown={g => { ["ArrowLeft", "ArrowRight", "Home", "End", "Escape"].includes(g.key) && (g.preventDefault(), v(g.key === "Escape" ? null : g.key === "Home" ? 0 : g.key === "End" ? sl.length - 1 : Math.max(0, Math.min(sl.length - 1, (j ?? 0) + (g.key === "ArrowLeft" ? -1 : 1))))); }} key={r.range}><defs><linearGradient id={tl + "fill"} x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--solar)" stopOpacity=".19"/><stop offset="1" stopColor="var(--solar)" stopOpacity=".015"/></linearGradient></defs>{Array.from({ length: Math.round((al - rl) / hl) + 1 }, (g, R) => rl + R * hl).map(g => <g key={g}><path d={`M${pl} ${x(g)}H${U - Il}`} stroke={g === 0 ? "var(--axis)" : "var(--line)"} strokeDasharray={g === 0 ? "" : "3 4"}/><text x={pl - 8} y={x(g) + 4} textAnchor="end">{Math.abs(g) >= 1e3 ? Number((g / 1e3).toFixed(1)) + "k" : Number(g.toFixed(2))}</text></g>)}{Array.from(A).map(g => <text x={Ml(g)} y={W - 6} textAnchor="middle" key={g}>{sl[g].axis}</text>)}{I.includes("solar") && <path d={q("solar") + ` L${Ml(sl.length - 1)} ${x(0)} H${Ml(0)}Z`} fill={`url(#${tl}fill)`}/>}{sl.length===1 && I.map(g=><circle key={g+"-sample"} cx={Ml(0)} cy={x(sl[0].values[g]*seriesDirection(g))} r="3" fill={SERIES_COLORS[g]}/>)}{I.map(g => <path className="history-trace" d={q(g)} fill="none" stroke={SERIES_COLORS[g]} strokeWidth={g === "solar" ? 2.6 : 2} strokeLinejoin="round" strokeLinecap="round" key={g}/>)}{Z && j !== null && <g><path d={`M${Ml(j)} ${Xl}V${ol}`} stroke="var(--muted)" strokeDasharray="3 3"/>{I.map(g => <circle cx={Ml(j)} cy={x(Z.values[g] * seriesDirection(g))} r="3.4" fill={SERIES_COLORS[g]} stroke="var(--paper)" strokeWidth="1.5" key={g}/>)}</g>}</svg>{Z && j !== null && <div className="chart-tip" dir={document.documentElement.dir} style={{ [Ml(j) > U / 2 ? "left" : "right"]: 8 }}><b>{Z.label}</b>{I.map(g => <div key={g}><span>{t(SERIES_LABELS[g])}</span><strong>{formatNumber(seriesDirection(g) * Z.values[g])}{" "}{r.unit}</strong></div>)}</div>}</div><div className="legends" aria-label={t("Chart series")}>{ll.map(g => <button aria-pressed={D.includes(g)} disabled={I.length === 1 && I[0] === g} title={I.length === 1 && I[0] === g ? t("At least one series is displayed") : void 0} style={identity({ "--series": SERIES_COLORS[g] })} onClick={() => Y(R => R.includes(g) ? I.length === 1 ? R : R.filter(X => X !== g) : [...R, g])} key={g}><i />{t(SERIES_LABELS[g])}</button>)}</div></React.Fragment> : <div className="history-state" role="status"><Icon name={h === "loading" ? "refresh" : "analytics"}/><b>{t({ loading: "Loading history…", empty: "No readings in this period", offline: "History is offline", error: "History could not be loaded", unavailable: "History access unavailable" }[h])}</b>{h !== "loading" && h !== "unavailable" && <button className="text-btn" onClick={_}>{h === "empty" ? t("Refresh history") : t("Retry history")}{" "}<Icon name="arrow" size={14}/></button>}</div>}</section>; }
function TodayYieldPanel({ data: r, tariff: T }) {
  const { t } = useI18n();
 if(r.backend) return <section className="panel yield"><div className="yield-top"><p className="kicker"><Icon name="pv" size={16}/>{" " + t("Production")}</p><span className="subtle-chip">{t("Server demo")}</span></div><h2>{t("Energy yield")}</h2><div className="big-number">{formatNumber(r.daily,2)} <small>kWh</small></div><dl className="yield-list"><div><dt>{t("Lifetime generation")}</dt><dd>{formatNumber(r.lifetime == null ? null : r.lifetime/1000,2)} <small>MWh</small></dd></div><div><dt>{t("Estimated savings")}</dt><dd>{t("Unavailable")}</dd></div></dl><p className="fine">{t("Simulated energy counters from the backend. Savings require measured energy and tariff data.")}</p></section>; const N = Math.max(...r.points.map(h => h.values.solar), .01); return <section className="panel yield"><div className="yield-top"><p className="kicker"><Icon name="pv" size={16}/>{" " + t("Production")}</p><span className="subtle-chip">{t("Today")}</span></div><h2>{t("Energy yield")}</h2><div className="big-number">{formatNumber(r.daily, 1)}{" "}<small>{"kWh"}</small></div><div className="yield-bars" dir="ltr" role="img" aria-label={t("Simulated half-hourly solar output from midnight to 14:30")}>{r.points.map((h, _) => <i style={{ height: 4 + h.values.solar / N * 96 + "%", opacity: .45 + .55 * _ / r.points.length }} key={_}/>)}{Array.from({ length: 48 - r.points.length }, (h, _) => <i className="future" key={"f" + _}/>)}</div><div className="bar-axis" dir="ltr"><span>{"00:00"}</span><span>{"12:00"}</span><span>{"24:00"}</span></div><dl className="yield-list"><div><dt>{t("Lifetime generation")}</dt><dd>{formatNumber(r.lifetime / 1e3, 2)}{" "}<small>{"MWh"}</small></dd></div><div><dt>{t("Est. savings today")}</dt><dd>{formatNumber(r.avoided * T, 2)}{" "}<small>{"EGP"}</small></dd></div></dl></section>; }
function PerformancePanel({ data: r, tariff: T }) {
  const { t } = useI18n();
 if(r.backend) return <section className="panel performance"><div className="chart-head"><h2>{t("Recorded sample summary")}</h2><span className="subtle-chip">{t(r.range)}</span></div><dl><div><dt>{t("Peak recorded solar power")}</dt><dd>{formatNumber(r.peak,2)} <small>kW</small></dd></div><div><dt>{t("Recorded samples")}</dt><dd>{r.points.length}</dd></div>{r.range === "Today" && <div><dt>{t("Today yield (server counter)")}</dt><dd>{formatNumber(r.daily,2)} <small>kWh</small></dd></div>}</dl><p className="fine">{t("Period energy, self-consumption and savings are unavailable until the backend provides reliable energy aggregates.")}</p></section>; const N = [["Solar generation", formatNumber(r.total.solar, 1), "kWh"], ["Consumption", formatNumber(r.total.home, 1), "kWh"], ["Peak production", formatNumber(r.peak), "kW"], ["Self-consumption", formatNumber(r.self, 1), "%"], ["Energy independence", formatNumber(r.independence, 1), "%"], ["Estimated savings", formatNumber(r.avoided * T, 2), "EGP"]]; return <section className="panel performance"><div className="chart-head"><h2>{t("Period summary")}</h2><span className="subtle-chip">{t(r.range)}</span></div><dl>{N.map(([h, _, M]) => <div key={h}><dt>{t(h)}</dt><dd>{_}{" "}<small>{M}</small></dd></div>)}</dl></section>; }
function batteryState(r) { return r.power ? r.power.battery > .001 ? "Charging" : r.power.battery < -.001 ? "Discharging" : "Idle" : "Unavailable"; }
function gridState(r, T) { return r.power ? T === "outage" ? "Unavailable" : r.power.grid > .001 ? "Importing" : r.power.grid < -.001 ? "Exporting" : "Standby" : "Unavailable"; }
function DeviceDetails({ device: r, system: T, reading: N, data: h, scenario: _, backend = false }) {
  const { t, lang } = useI18n();
 const M = N.power, D = (j, v, U = 2) => j == null || !Number.isFinite(j) ? "Unavailable" : formatNumber(j, U) + " " + v; let Y; return r === "inverter" ? Y = [["Manufacturer", T.brand], ["Model", T.model], ["Serial number", T.serial], ["Data logger", T.logger], ["Connection", t("{status} · simulated", {status:t(N.state)})], ["Operating status", M ? M.pv + M.load > .001 ? "Active" : "Standby" : "Unavailable"], ["PV DC input", D(M == null ? void 0 : M.pv, "kW")], ["PV-derived AC output", D(M && Number.isFinite(M.loss) ? M.pv - M.loss : void 0, "kW")], ["AC bus voltage", D(N.equipment.acVolts, "V", 0)], ["PV-derived AC current¹", D(N.equipment.acAmps, "A")], ["Frequency", D(N.equipment.frequencyHz, "Hz", 1)], ["Temperature", D(N.equipment.inverterC, "°C", 1)], ["Last communication", M ? (backend ? new Date(N.clock).toLocaleString(lang,{timeZone:"Africa/Cairo"}) : t("{time} · demo clock",{time:formatClock(N.clock)})) : "Unavailable"]] : r === "battery" ? Y = [["State of charge", D(N.soc ?? void 0, "%", 0)], ["Operating state", batteryState(N)], ["Storage capacity", D(N.equipment.batteryKWh, "kWh", 1)], ["Available energy", D(N.equipment.availableKWh, "kWh")], ["Charging power", D(M ? Math.max(0, M.battery) : void 0, "kW")], ["Discharging power", D(M ? Math.max(0, -M.battery) : void 0, "kW")], ["Temperature", D(N.equipment.batteryC, "°C", 1)], ["Battery health", D(N.equipment.healthPercent, "%")]] : r === "pv" ? Y = [["Installed PV capacity", D(T.capacity, "kWp", 1)], ["Current generation", D(M == null ? void 0 : M.pv, "kW")], ["Daily generation · archive", D(h.daily, "kWh")], ["String-level telemetry", N.equipment.stringReadings ?? "Unavailable"], ["Curtailed potential", D(M == null ? void 0 : M.curtailed, "kW")]] : r === "grid" ? Y = [["Exchange", gridState(N, _)], ["Grid import", D(M ? Math.max(0, M.grid) : void 0, "kW")], ["Grid export", D(M ? Math.max(0, -M.grid) : void 0, "kW")]] : Y = [["Supplied home load", D(M == null ? void 0 : M.load, "kW")], ["Unserved demand", D(M == null ? void 0 : M.unserved, "kW")], ["Daily consumption · archive", D(h.total.home, "kWh")]], <React.Fragment><div className="device-lead"><span className="equipment-icon"><Icon name={r} size={26}/></span><div><b>{t(T.name)}</b><p>{backend ? t("Backend simulated readings") : t("Generic simulated readings")}</p></div></div><dl className="detail-list">{Y.map(([j, v]) => <div key={j}><dt>{t(j)}</dt><dd>{t(v)}</dd></div>)}</dl>{r === "inverter" && !backend && <p className="fine">{t("¹ Equivalent single-phase current at 230 V and unity power factor. Demo electrical values are illustrative.")}</p>}</React.Fragment>; }
function EquipmentPanel({ system, r: reading, inspect, scenario, compact = false }) {
  const { t } = useI18n();
  const architecture = !compact && getArchitectureSite(system.id);
  const elements = compact ? ["inverter", "battery", "grid"] : ["pv", "inverter", "battery", "grid", "load"];
  const supported = elements.filter(device =>
    !(device === "battery" && system.type === "On-Grid") && !(device === "grid" && system.type === "Off-Grid"));
  const capacity = system.capacity == null ? t("Installed capacity unavailable") : t("{capacity} kWp installed", { capacity: system.capacity });
  const charge = reading.soc == null ? t("No reading") : t("{charge}% state of charge", { charge: formatNumber(reading.soc, 0) });
  const names = architecture ? {
    pv: "Photovoltaic array",
    inverter: system.type === "Hybrid" ? "Hybrid inverter" : "Inverter",
    battery: "Battery storage",
    grid: "Utility meter",
    load: "Building load",
  } : DEVICE_LABELS;
  const captions = {
    pv: architecture ? capacity + " · " + t("DC generation") : capacity,
    inverter: architecture ? t("DC conversion and AC output") : system.brand + " · " + t(system.model),
    battery: charge,
    grid: t(architecture ? "Bidirectional metering" : "Utility connection"),
    load: architecture && reading.power
      ? t("{value} kW site demand", { value: formatNumber(reading.power.load) })
      : t("Household consumption"),
  };
  const status = {
    inverter: reading.state === "Demo" ? "Demo online" : reading.state,
    pv: reading.power ? formatNumber(reading.power.pv) + " kW" : "Unavailable",
    battery: batteryState(reading),
    grid: gridState(reading, scenario),
    load: reading.power ? formatNumber(reading.power.load) + " kW" : "Unavailable",
  };
  return <section className="panel device-panel" data-architecture-devices={architecture || undefined} aria-label={t("Equipment")}>
    {architecture ? <EquipmentArtwork site={architecture}/> : <><p className="kicker">{t("Equipment")}</p>
      <h2>{t(compact ? "System status" : "System devices")}</h2></>}
    {supported.map(device => <button className="device-row" onClick={() => inspect(device)} key={device}>
      {!architecture && <span className="equipment-icon"><Icon name={device}/></span>}
      <span className="device-row-copy"><b>{t(names[device])}</b><small>{captions[device]}</small></span>
      {!architecture && <strong>{t(status[device])}</strong>}
      <Icon name="chev" size={14}/>
    </button>)}
  </section>;
}
function SystemsPage({ systems: r, active: T, status: N, select: h, add: _ }) {
  const { t } = useI18n();
 return <section className="systems"><div className="section-intro"><div><p className="kicker">{t("Installations")}</p><h1>{t("My solar systems")}</h1></div><button className="primary" onClick={_}><Icon name="plus" size={16}/>{t("Add demo system")}</button></div><div className="system-list">{r.map(M => <button className="system-tile panel" onClick={() => h(M)} key={M.id}><div className="sys-top"><span className="equipment-icon"><Icon name="pv" size={25}/></span><span className="subtle-chip">{M.id === T ? t("Selected") : t("Demo")}</span></div><h2>{t(M.name)}</h2><p>{t(M.location)}{" · "}{t(M.type)}</p><dl><div><dt>{t("Installed capacity")}</dt><dd>{M.capacity}{" kWp"}</dd></div><div><dt>{t("Inverter")}</dt><dd>{M.brand}</dd></div><div><dt>{t("Connection")}</dt><dd>{M.id === T ? t("{status} · simulated",{status:t(N)}) : M.paired ? t("Connected · demo") : t("Demo profile")}</dd></div></dl><div className="tile-foot">{t("Open monitor")}<Icon name="arrow" size={16}/></div></button>)}</div></section>; }
const SYSTEM_DESCRIPTIONS = { "On-Grid": "Solar supplies your home and exchanges surplus energy with the utility grid.", "Off-Grid": "Solar and battery storage supply an independent site.", Hybrid: "Solar, battery storage and the grid share the household load." };
function TopologyDiagram({ type: r }) { const T = ["pv", ...r !== "On-Grid" ? ["battery"] : [], ...r !== "Off-Grid" ? ["grid"] : [], "home"]; return <div className="topology-diagram" aria-hidden="true">{T.map((N, h) => <span key={N}>{h > 0 && <i />}<Icon name={N} size={18}/></span>)}</div>; }
function SetupPage({ existing: r, onCancel: T, onDone: N }) {
  const { t } = useI18n();
 const [h, _] = React.useState(r ? 2 : 1), [M, D] = React.useState((r == null ? void 0 : r.type) ?? "Hybrid"), [Y, j] = React.useState((r == null ? void 0 : r.name) ?? ""), [v, U] = React.useState((r == null ? void 0 : r.location) ?? ""), [C, V] = React.useState(String((r == null ? void 0 : r.capacity) ?? 6.4)), [K, tl] = React.useState((r == null ? void 0 : r.brand) ?? "GROWATT"), [ll, I] = React.useState((r == null ? void 0 : r.model) ?? "Generic hybrid"), [sl, Nl] = React.useState((r == null ? void 0 : r.serial) ?? ""), [G, dl] = React.useState((r == null ? void 0 : r.logger) ?? ""), [B, hl] = React.useState(!1), [al, rl] = React.useState(""), [pl, Il] = React.useState(""), Xl = React.useRef(void 0); React.useEffect(() => () => clearTimeout(Xl.current), []); const W = Array.from(new Set(["Generic " + M.toLowerCase(), "Model unavailable", "Enter model manually", ...r ? [r.model] : []])); function ol() { if (ll === "Enter model manually" && !pl.trim()) {
    rl("Enter the inverter model name.");
    return;
} if (!sl.trim() || !G.trim()) {
    rl("Enter a serial number and data logger ID.");
    return;
} hl(!0), rl(""), Xl.current = setTimeout(() => N({ id: (r == null ? void 0 : r.id) ?? "site-" + Date.now().toString(36), name: Y.trim(), location: v.trim() || "Location unspecified", capacity: +C, type: M, brand: K, model: ll === "Enter model manually" ? pl.trim() : ll, serial: sl.trim(), logger: G.trim(), paired: !0 }), 750); } return <div className="setup"><button className="text-btn" onClick={T}><Icon name="back" size={16}/>{t("My solar systems")}</button><section className="panel setup-card"><p className="kicker">{t("Demo installation · Step {step} of 2",{step:h})}</p><h1>{h === 1 ? t("Select system type") : t("Connect your inverter")}</h1>{h === 1 ? <form onSubmit={J => { if (J.preventDefault(), !Y.trim()) {
    rl("Give your installation a name.");
    return;
} I("Generic " + M.toLowerCase()), rl(""), _(2); }}><div className="type-list">{Object.keys(SYSTEM_DESCRIPTIONS).map(J => <button type="button" className={"type-choice " + (J === M ? "on" : "")} aria-pressed={J === M} onClick={() => D(J)} key={J}><TopologyDiagram type={J}/><strong>{t(J)}{M === J && <Icon name="check" size={16}/>}</strong><small>{t(SYSTEM_DESCRIPTIONS[J])}</small></button>)}</div><div className="form-grid"><label>{t("Installation name")}<input autoComplete="off" value={Y} maxLength={60} required={!0} onChange={J => j(J.target.value)} placeholder={t("e.g. Garden Residence")}/></label><label>{t("PV capacity (kWp)")}<input type="number" min=".1" max="1000" step=".1" required={!0} value={C} onChange={J => V(J.target.value)}/></label><label>{t("Location (optional)")}<input value={v} maxLength={60} onChange={J => U(J.target.value)} placeholder={t("City or district")}/></label></div>{al && <p role="alert">{t(al)}</p>}<button className="primary">{t("Continue") + " "}<Icon name="arrow" size={16}/></button></form> : <form onSubmit={J => { J.preventDefault(), ol(); }}><p className="desc">{t(M)}{" · "}{Y}{t(". Enter demo identifiers or use the sample below to simulate pairing.")}</p><fieldset disabled={B}><legend>{t("Inverter manufacturer")}</legend><div className="brands">{["GROWATT", "HOPEWIND", "SHINEGIANT"].map(J => <button type="button" aria-pressed={J === K} onClick={() => tl(J)} key={J}>{t(J)}</button>)}</div><div className="form-grid"><label>{t("Inverter model")}<select value={ll} onChange={J => I(J.target.value)}>{W.map(J => <option key={J} value={J}>{t(J)}</option>)}</select></label>{ll === "Enter model manually" && <label>{t("Model name")}<input required={!0} maxLength={64} value={pl} onChange={J => Il(J.target.value)} placeholder={t("Enter model from label")}/></label>}<label>{t("Serial number")}<input required={!0} value={sl} maxLength={64} onChange={J => Nl(J.target.value)} placeholder={t("Manual entry")}/></label><label>{t("Data logger ID")}<input required={!0} value={G} maxLength={64} onChange={J => dl(J.target.value)} placeholder={t("Manual entry")}/></label></div><button type="button" className="text-btn" onClick={() => { Nl("DEMO-" + K.slice(0, 3) + "-001"), dl("DEMO-LOGGER-01"); }}>{t("Use demo identifiers") + " "}<Icon name="arrow" size={15}/></button><div className="note"><Icon name="qr"/><span><b>{t("QR scanning unavailable")}</b><br />{t("Use manual entry for this prototype.")}</span></div><details><summary>{t("Connection instructions")}</summary><p>{t("Choose the manufacturer and model. Copy the serial and logger identifiers from your demo record, then select Simulate connection. This runs a local pairing sequence.")}</p></details></fieldset>{al && <p role="alert">{t(al)}</p>}<div className="actions"><button className="secondary" type="button" disabled={B} onClick={() => r ? T() : _(1)}>{t("Back")}</button><button className="primary" disabled={B}>{B ? t("Connecting…") : t("Simulate connection")}<Icon name="link" size={16}/></button></div><span className="sr-only" role="status">{B ? t("Connecting to simulated device") : ""}</span></form>}</section></div>; }
const DEFAULT_PREFS = { systems: [...DEMO_SYSTEMS, ...ADDITIONAL_DEMO_SYSTEMS], id: DEMO_SYSTEMS[0].id, tariff: 2, maintenance: !0, auto: !1, backendMode: false }, STORAGE_KEY = "desun.monitor.demo.v1";
function readPreferences() { try {
    const r = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!r)
        return DEFAULT_PREFS;
    const T = Array.isArray(r.systems) ? r.systems.filter(N => N && ["Hybrid", "Off-Grid", "On-Grid"].includes(N.type) && ["GROWATT", "HOPEWIND", "SHINEGIANT"].includes(N.brand) && Number.isFinite(N.capacity) && N.capacity >= .1 && N.capacity <= 1e3 && ["id", "name", "location", "model", "serial", "logger"].every(h => typeof N[h] == "string")) : [];
    return { systems: T.length ? [...T, ...ADDITIONAL_DEMO_SYSTEMS.filter(site => !T.some(saved => saved.id === site.id))] : DEFAULT_PREFS.systems, id: typeof r.id == "string" ? r.id : DEFAULT_PREFS.id, tariff: Number.isFinite(r.tariff) && r.tariff >= 0 && r.tariff <= 1e3 ? r.tariff : 2, auto: r.auto === !0, maintenance: r.maintenance !== !1, backendMode: r.backendMode === true };
}
catch {
    return DEFAULT_PREFS;
} }
const SHEET_TITLES = { more: "More", notifications: "System notifications", scenarios: "Simulation scenario", switch: "Select a system", appearance: "Appearance", tariff: "Electricity tariff", refresh: "Refresh controls", settings: "Device settings", connection: "Connection status", maintenance: "Maintenance reminders", history: "History simulation", ...DEVICE_LABELS }, SCENARIO_DESCRIPTIONS = { sunny: "Strong PV output with surplus energy.", cloudy: "Reduced production under cloud cover.", night: "No solar production after sunset.", peak: "Household demand exceeds solar output.", outage: "Utility supply is interrupted.", charge: "Surplus solar replenishes storage.", discharge: "Storage supplies the household deficit.", disconnected: "Telemetry from the inverter is unavailable." };
function MenuRow({ icon: r, title: T, sub: N, action: h }) {
  const { t } = useI18n();
 return <button className="menu-row" onClick={h}><span className="equipment-icon"><Icon name={r}/></span><span><b>{t(T)}</b>{N && <small>{t(N)}</small>}</span><Icon name="chev" size={15}/></button>; }

const BACKEND_SYSTEM = { id: "backend-demo", name: "DESUN Demo Plant", location: "Cairo, Egypt", type: "Hybrid", capacity: null, brand: "DEMO", model: "DESUN Simulator 5kW", serial: "DESUN-DEMO-001", logger: "Unavailable" };
const BACKEND_RANGES = { Today: "today", Week: "7d", Month: "30d", Year: "1y" };

const validNumber = v => typeof v === "number" && Number.isFinite(v) ? v : null;
const noReading = (state = "Loading") => ({ state, clock: null, power: null, equipment: {}, soc: null, daily: null, lifetime: null });
function mapBackendReading(data) {
  if (data.mode !== "demo") return noReading("Offline");
  if (data.status !== "online") return noReading("Offline");
  const clock = Date.parse(data.lastUpdate);
  const [pv, load, grid, battery] = [data.pvPower, data.loadPower, data.gridPower, data.batteryPower].map(validNumber);
  if (![pv, load, grid, battery].every(v => v !== null) || !Number.isFinite(clock)) throw Error("Invalid telemetry");
  const soc = validNumber(data.battery);
  return { state: Date.now() - clock > 90000 ? "Stale data" : "Demo", clock,
    power: { pv, load, grid, battery }, equipment: { inverterC: validNumber(data.temperature) ?? undefined },
    soc: soc !== null && soc >= 0 && soc <= 100 ? soc : null,
    daily: validNumber(data.todayEnergy), lifetime: validNumber(data.totalEnergy) };
}
function backendHistory(data, range, lang) {
  if (data.mode !== "demo" || data.range !== BACKEND_RANGES[range] || data.unit !== "kW" || !Array.isArray(data.readings)) throw Error("Invalid demo history");
  const points = data.readings.filter(x => x.source === "demo").map(x => {
    const time = Date.parse(x.recorded_at);
    const [solar, home, grid, battery] = [x.pv_power_kw,x.load_power_kw,x.grid_power_kw,x.battery_power_kw].map(validNumber);
    if (!Number.isFinite(time) || [solar,home,grid,battery].some(v => v === null)) return null;
    const date = new Date(time);
    const label = date.toLocaleString(lang, { timeZone: "Africa/Cairo" });
    const axis = date.toLocaleString(lang, { timeZone: "Africa/Cairo", ...(range === "Today" ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short" }) });
    return { time, label, axis, values: { solar, home, import: Math.max(0, grid), export: Math.max(0, -grid), charge: Math.max(0, battery), discharge: Math.max(0, -battery) } };
  }).filter(Boolean).sort((a,b) => a.time-b.time);
  return { backend: true, range, unit: "kW", points, total: {}, daily: null, lifetime: null, avoided: null,
    peak: points.length ? Math.max(...points.map(p=>p.values.solar)) : null,
    dateLabel: data.dataset === "synthetic" ? "Synthetic demo history · Cairo time" : data.truncated ? "Recorded samples · Cairo time · latest samples only" : "Recorded samples · Cairo time" };
}
const blankHistory = range => ({ backend:true, range, unit:"kW", points:[], total:{}, daily:null, lifetime:null, avoided:null, peak:null, dateLabel:"Recorded samples" });
function useBackendDemo(enabled, range, refresh, lang) {
  const [reading, setReading] = React.useState(() => noReading());
  const [history, setHistory] = React.useState(() => ({status:"loading",data:blankHistory(range)}));
  const fetchSample = async (path, signal) => {
    const response = await fetch(apiUrl(path), {cache:"no-store", signal});
    if (!response.ok) throw Object.assign(new Error("Monitor request failed"), { status: response.status });
    return response.json();
  };
  const permanent = error => [401, 403, 404].includes(error?.status);
  React.useEffect(() => {
    if (!enabled) return;
    setReading(noReading());
    if (!apiBase) { setReading(noReading("Error")); return; }
    return pollWhileVisible(async signal => {
      const next = mapBackendReading(await fetchSample("/api/monitor", signal));
      if (!signal.aborted) setReading(next);
    }, 5000, 8000, error => {
      setReading(current => permanent(error) || !current.power ? noReading("Error") : {...current, state:"Stale data"});
      if (permanent(error)) return "stop";
    });
  }, [enabled, refresh]);
  React.useEffect(() => {
    if (!enabled) return;
    setHistory({status:apiBase?"loading":"error",data:blankHistory(range)});
    if (!apiBase) return;
    return pollWhileVisible(async signal => {
      const next = backendHistory(await fetchSample("/api/monitor/history?range="+BACKEND_RANGES[range], signal),range,lang);
      if (!signal.aborted) setHistory({status:next.points.length?"ready":"empty",data:next});
    }, 60000, 10000, error => {
      setHistory({status:permanent(error)?"unavailable":"error",data:blankHistory(range)});
      if (permanent(error)) return "stop";
    });
  }, [enabled, range, refresh, lang]);
  return {reading, history:history.data.range===range?history:{status:"loading",data:blankHistory(range)}};
}

function MonitorExperience({ onNavigate: r, source: T = demoSource, accountAction, onPageChange, initialPage: N = "Overview", showDock: h = !0 }) {
  const MainContent = h ? "main" : "div";
  const { t, lang, theme, setTheme, resolvedTheme } = useI18n();
 const [_, M] = React.useState(readPreferences), [D, Y] = React.useState(N), [j, v] = React.useState(null), [U, C] = React.useState("sunny"), [V, K] = React.useState("normal"), [tl, ll] = React.useState("Today"), [I, sl] = React.useState("ready"), [Nl, G] = React.useState(0), [dl, B] = React.useState(!1), [hl, al] = React.useState(""), [rl, pl] = React.useState(""), [Il, Xl] = React.useState(""), [backendMode, setBackendMode] = React.useState(() => Boolean(_.backendMode && apiBase)), [requestID, setRequestID] = React.useState(0), backend = useBackendDemo(backendMode, tl, requestID, lang), localSystem = _.systems.find(H => H.id === _.id) ?? _.systems[0], W = backendMode ? BACKEND_SYSTEM : localSystem, ol = React.useMemo(() => backendMode ? backend.reading : T.getMonitor(W, U, V, Nl), [backendMode,backend.reading,W,U,V,Nl,T]), localToday = React.useMemo(() => T.getHistory(localSystem,"Today",lang), [localSystem,T,lang]), J = backendMode ? {...(tl === "Today" ? backend.history.data : blankHistory("Today")), daily:ol.daily,lifetime:ol.lifetime} : ol.state === "Offline" || ol.state === "Error" ? {...localToday, daily:null,lifetime:null,avoided:null,total:{},points:[]} : localToday, Ml = React.useMemo(() => backendMode ? {...backend.history.data,daily:ol.daily,lifetime:ol.lifetime} : ol.state === "Offline" || ol.state === "Error" ? {...blankHistory(tl),backend:false} : tl === "Today" ? localToday : T.getHistory(localSystem,tl,lang), [ol.state,lang,backendMode,backend.history.data,ol.daily,ol.lifetime,tl,localSystem,localToday,T]), historyStatus = backendMode ? backend.history.status : ol.state === "Offline" || ol.state === "Error" ? "offline" : I, x = React.useRef(void 0); React.useEffect(() => Y(N), [N]);
 React.useEffect(() => { try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({..._,backendMode}));
}
catch { } }, [_,backendMode]), React.useEffect(() => { if (!backendMode && _.auto && ol.state !== "Offline" && ol.state !== "Error" && ol.state !== "Stale data") {
    const H = setInterval(() => G(Et => Et + 15), 15e3);
    return () => clearInterval(H);
} }, [_.auto, ol.state, backendMode]), React.useEffect(() => { if (rl) {
    const H = setTimeout(() => pl(""), 2500);
    return () => clearTimeout(H);
} }, [rl]), React.useEffect(() => () => clearTimeout(x.current), []); const q = ol.state === "Offline" ? (backendMode ? "Backend demo is offline" : "Inverter is offline") : ol.state === "Error" ? "Telemetry request failed" : ol.state === "Stale data" ? "Reading is stale" : !backendMode && U === "outage" ? "Utility power outage" : ol.power && ol.power.unserved > .01 ? "Some demand is unserved" : "", Z = [W.id, ol.state, U, _.maintenance].join("|"), ml = (q ? 1 : 0) + (!backendMode && _.maintenance ? 1 : 0), o = H => M(Et => ({ ...Et, ...H })), A = H => { onPageChange?.(H); v(null), Y(H), window.scrollTo({ top: 0, behavior: "instant" }); }, g = H => { setBackendMode(false); clearTimeout(x.current), o({ id: H.id }), G(0), C("sunny"), K("normal"), ll("Today"), sl("ready"), A("Overview"); }, R = () => { setBackendMode(false); B(!1), A("Setup"); }, X = H => { if (backendMode) { if(H && H !== tl) ll(H); else setRequestID(v=>v+1); return; } clearTimeout(x.current), H && ll(H), sl("loading"), x.current = setTimeout(() => sl("ready"), 250); }, vl = H => { H === "tariff" && al(String(_.tariff)), v(H); }, P = () => { if(backendMode){setRequestID(v=>v+1);pl("Requesting backend readings");return;} if (ol.state === "Offline" || ol.state === "Error") {
    C("sunny"); K("normal"); G(0); pl("Demo reading refreshed");
    return;
} K("normal"), G(H => H + 15), pl("Demo reading refreshed"); }, Pl = H => { const Et = _.systems.some(Dt => Dt.id === H.id) ? _.systems.map(Dt => Dt.id === H.id ? H : Dt) : [..._.systems, H]; o({ systems: Et }), g(H), pl("Simulated connection established"); }, Al = ["Home", "Solutions", "Projects", "Monitor", "More"], Ot = D === "Overview" || D === "Analytics" || D === "Devices", Aa = q && <button className="alert-banner" onClick={() => v("notifications")}><Icon name="info"/><b>{t(q)}</b><span>{t("View alert")}</span><Icon name="chev" size={14}/></button>; return <div className="dm" data-theme={resolvedTheme} data-monitor-page={D} data-demo-site={W.id} data-architecture-site={getArchitectureSite(W.id)}><MainContent className="dm-main">{Ot ? <React.Fragment><div className="site-header"><div><button className="breadcrumb" onClick={() => backendMode ? v("switch") : A("Systems")}><Icon name="solutions" size={14}/>{backendMode ? t("Demo data source") : t("My solar systems")}<Icon name="chev" size={12}/></button><h1>{t(D === "Analytics" ? "Energy analytics" : D === "Devices" ? (getArchitectureSite(W.id) ? "Your equipment" : "Devices") : W.name)}</h1><p className="site-meta"><span>{t(D === "Overview" ? W.location : W.name)}</span><i />{D === "Devices" && getArchitectureSite(W.id)
      ? t("Demonstration")
      : <>{t(W.type)}{W.capacity != null && <React.Fragment><i />{formatNumber(W.capacity, 1)}{" kWp"}</React.Fragment>}</>}</p></div><button className="secondary switch-btn" aria-label={t("Switch site")} onClick={() => v("switch")}><span>{t("Switch site")}</span><Icon name="down" size={14}/></button></div><div className="workbar"><GlassSegments label="Monitor sections" className="work-tabs" options={["Overview", "Analytics", "Devices"].map(H => ({ id: H, label: H, icon: H.toLowerCase() }))} value={D} onChange={H => A(H)}/><span className="readout"><Icon name="clock" size={14}/>{ol.power ? t(backendMode ? "Server sample {time}" : "Demo reading {time}", {time:backendMode ? new Date(ol.clock).toLocaleTimeString(lang,{timeZone:"Africa/Cairo"}) : formatClock(ol.clock)}) : t("No current reading")}</span></div>{D === "Overview" && <p className="monitor-freshness">{ol.clock == null ? t("No current reading") : <><span>{t(backendMode ? "Latest server sample" : "Simulated clock")}</span> <time dateTime={new Date(ol.clock).toISOString()}>{backendMode ? new Date(ol.clock).toLocaleString(lang,{timeZone:"Africa/Cairo"}) : formatClock(ol.clock)}</time></>}</p>}{Aa}{backendMode && (ol.state === "Error" || ol.state === "Offline" || historyStatus === "error" || historyStatus === "unavailable") && <div className="panel cm-demo-recovery" role="status"><p>{t("Server demo unavailable. You can retry or switch to the local simulator.")}</p><button className="secondary" onClick={()=>setRequestID(n=>n+1)}>{t("Retry")}</button><button className="secondary" onClick={()=>g(localSystem)}>{t("Local demo")}</button></div>}{D === "Overview" ? <React.Fragment><div className="hero-grid"><EnergyFlowPanel system={W} reading={ol} scenario={backendMode ? "sunny" : U} backend={backendMode} onScenario={() => v("scenarios")} inspect={v}/><SystemOverview system={W} reading={ol} onAnalytics={() => A("Analytics")} onDevices={() => A("Devices")}/></div><LiveSummary system={W} reading={ol} data={J} scenario={U} onScenario={backendMode ? null : () => v("scenarios")}/><div className="lower-grid"><EnergyHistoryPanel system={W} data={Ml} setRange={X} status={historyStatus} retry={() => !backendMode && !ol.power ? P() : X()}/><EquipmentPanel system={W} r={ol} scenario={backendMode ? "sunny" : U} inspect={v} compact={!0}/>{!backendMode && !ol.power ? <section className="panel yield"><h2>{t("Energy yield")}</h2><p>{t("Unavailable")}</p><button className="secondary" onClick={P}>{t("Retry")}</button></section> : <TodayYieldPanel data={J} tariff={_.tariff}/>}</div></React.Fragment> : D === "Analytics" ? <div className="analytics-full"><EnergyHistoryPanel data={Ml} system={W} setRange={X} status={historyStatus} retry={() => !backendMode && !ol.power ? P() : X()} expanded={!0}/>{historyStatus === "ready" && <PerformancePanel data={Ml} tariff={_.tariff}/>}</div> : <div className="devices-full"><EquipmentPanel system={W} r={ol} inspect={v} scenario={backendMode ? "sunny" : U}/><section className="panel settings-list"><p className="kicker">{t("Management")}</p><h2>{t("Device controls")}</h2><MenuRow icon="link" title={t("Connection status")} action={() => v("connection")}/><MenuRow icon="sliders" title={t("Device settings")} action={() => v("settings")}/>{!backendMode && <MenuRow icon="tools" title={t("Maintenance reminders")} action={() => v("maintenance")}/>}</section></div>}</React.Fragment> : D === "Systems" ? <SystemsPage status={ol.state} systems={_.systems} active={W.id} select={g} add={R}/> : <SetupPage existing={dl ? W : void 0} onCancel={() => A("Systems")} onDone={Pl}/>}<div className="dm-secondary-tools"><header className="dm-header"><div className="mast"><span className="monitor-logo"><DesunLogo size={22}/></span><span className="mast-line"/><span className="module-name">{t("Monitor")}</span><div className="mast-actions"><span className="demo-badge"><i />{backendMode ? t("Server demo") : t("Local demo")}</span><GlassIconButton icon="bell" label="System notifications" onClick={() => v("notifications")}>{ml > 0 && Il !== Z && <i className="notify-dot"/>}</GlassIconButton><GlassIconButton icon="sliders" label="Monitor settings" onClick={() => v("more")}/></div></div></header>{accountAction}</div></MainContent>{h && <nav className="dock-wrap" aria-label={t("Application destinations")}><GlassSegments label="DESUN application navigation" className="dock" options={Al.map(H => ({ id: H, label: H, icon: H.toLowerCase(), disabled: !r && !["More", "Monitor"].includes(H), title: !r && !["More", "Monitor"].includes(H) ? "Available in the full DESUN app" : H }))} value={j === "more" ? "More" : "Monitor"} onChange={H => H === "More" ? v("more") : H === "Monitor" ? A("Overview") : r == null ? void 0 : r(H)}/></nav>}{rl && <div className="toast" role="status">{t(rl)}</div>}{j && <GlassSheet title={SHEET_TITLES[j]} onClose={() => v(null)}>{j === "more" && <React.Fragment><p className="sheet-context">{t(W.name)}{backendMode ? " " + t("· Server demo") : " " + t("· Local demo")}</p>{backendMode && <MenuRow icon="link" title={t("Data source")} sub="Backend / local simulator" action={()=>v("switch")}/>} {[["switch", "solutions", "My solar systems"], ["connection", "link", "Inverter connection"], ["settings", "devices", "Device settings"], ["appearance", "sun", "Appearance"], ["tariff", "wallet", "Electricity tariff"], ["refresh", "refresh", "Refresh controls"], ["history", "analytics", "History simulation"], ["maintenance", "tools", "Maintenance reminders"]].filter(([H])=>!backendMode || ["connection","appearance","refresh","switch"].includes(H)).map(([H, Et, Dt]) => <MenuRow icon={Et} title={Dt} action={() => vl(H)} key={H}/>)}{h && !r && <p className="fine">{t("Home, Solutions and Projects open in the full DESUN app.")}</p>}</React.Fragment>}{j === "switch" && <React.Fragment><button className="menu-row" disabled={!apiBase} onClick={()=>{setBackendMode(true);ll("Today");setRequestID(v=>v+1);A("Overview");}}><span className="equipment-icon"><Icon name="link"/></span><span><b>{t("DESUN Demo Plant")}</b><small>{t("Server demo · simulated data")}</small></span><Icon name={backendMode?"check":"chev"} size={17}/></button><p className="fine">{t("Local simulator — independent fictional installations")}</p>{_.systems.map(H => <button className="menu-row" onClick={() => g(H)} key={H.id}><span className="equipment-icon"><Icon name="pv"/></span><span><b>{t(H.name)}</b><small>{t(H.type)}{" · "}{H.capacity}{" kWp · "}{H.brand}</small></span><Icon name={H.id === W.id ? "check" : "chev"} size={17}/></button>)}<div className="actions"><button className="secondary" onClick={() => {setBackendMode(false);A("Systems");}}>{t("Local systems")}</button><button className="primary" onClick={R}><Icon name="plus" size={16}/>{t("Add demo system")}</button></div></React.Fragment>}{j === "scenarios" && <React.Fragment>{Object.keys(SCENARIO_LABELS).map(H => <button className="option-row" disabled={!supportsScenario(W, H)} aria-pressed={U === H} onClick={() => { C(H), K("normal"), G(0), v(null); }} key={H}><span><b>{t(SCENARIO_LABELS[H])}</b><small>{supportsScenario(W, H) ? t(SCENARIO_DESCRIPTIONS[H]) : t("Unavailable for this system type.")}</small></span>{U === H && <Icon name="check" size={17}/>}</button>)}</React.Fragment>}{j === "appearance" && <React.Fragment><p className="sheet-context">{t("Choose the monitor appearance on this device.")}</p><GlassSegments label="Color theme" value={theme} options={[{ id: "light", label: "Light", icon: "sun" }, { id: "dark", label: "Dark", icon: "moon" }, { id: "system", label: "System Default", icon: "devices" }]} onChange={setTheme}/></React.Fragment>}{j === "tariff" && <form onSubmit={H => { H.preventDefault(), o({ tariff: +hl }), pl("Demo tariff saved"), v(null); }}><label>{t("Import tariff (EGP / kWh)")}<input type="number" min="0" max="1000" step=".01" required={!0} value={hl} onChange={H => al(H.target.value)}/></label><p className="fine">{t("Estimated savings use energy supplied to the home from solar and storage multiplied by this sample tariff. Export credits and fixed charges are excluded.")}</p><button className="primary">{t("Save tariff")}</button></form>}{j === "notifications" && <React.Fragment><p className="sheet-context">{backendMode ? t("Local connection status for") + " " : t("Simulated events for") + " "}{t(W.name)}{"."}</p>{q && <MenuRow icon="info" title={q} sub={backendMode ? "Backend connectivity" : "System alert · simulated scenario"} action={() => v("connection")}/>}{" "}{!backendMode && _.maintenance && <MenuRow icon="tools" title={t("Scheduled equipment review")} sub="Demo reminder · 25 June 2026" action={() => v("maintenance")}/>}{" "}{!ml && <p>{backendMode ? t("No connection alerts. Device alerts are not linked yet.") : t("No system notifications.")}</p>}{ml > 0 && <button className="secondary" disabled={Il === Z} onClick={() => Xl(Z)}>{Il === Z ? t("Marked as read") : t("Mark all as read")}</button>}</React.Fragment>}{j === "maintenance" && <React.Fragment><p className="sheet-context">{t("Scheduled equipment review · 25 June 2026")}<br />{t("Example reminder for the demo installation.")}</p><label className="check-row"><input type="checkbox" checked={_.maintenance} onChange={H => o({ maintenance: H.target.checked })}/>{t("Show maintenance reminder")}</label></React.Fragment>}{j === "refresh" && <React.Fragment>{backendMode ? <p className="fine">{t("Readings refresh every 5 seconds and history every 60 seconds.")}</p> : <React.Fragment><label className="check-row"><input type="checkbox" checked={_.auto} onChange={H => o({ auto: H.target.checked })}/>{t("Refresh demo reading every 15 seconds")}</label><p className="fine">{t("Each refresh advances the scenario clock. Power remains at the selected operating point.")}</p></React.Fragment>}<button className="primary" onClick={P}><Icon name="refresh" size={16}/>{t("Refresh now")}</button><p className="fine" role="status">{ol.power ? t("Latest sample {time}",{time:formatClock(ol.clock)}) : t("No current sample")}</p></React.Fragment>}{j === "connection" && backendMode && <React.Fragment><p className="sheet-context">{t("Backend demo ·") + " "}{t(ol.state)}</p><p className="fine">{t("Server simulation only. No physical inverter is connected.")}</p><button className="primary" onClick={P}>{t("Refresh now")}</button></React.Fragment>}{j === "connection" && !backendMode && <React.Fragment><div className="device-lead"><span className="equipment-icon"><Icon name="link"/></span><div><b>{t(ol.state)}{" " + t("· simulated")}</b><p>{W.brand}{" / "}{W.serial}</p></div></div><p className="fine">{t("This installation uses local demo telemetry.")}</p><label>{t("Simulate telemetry state")}<select value={V} onChange={H => { U === "disconnected" && C("sunny"), K(H.target.value); }}><option value="normal">{t("Normal")}</option><option value="offline">{t("Offline")}</option><option value="stale">{t("Stale data")}</option><option value="error">{t("Error")}</option></select></label><div className="actions"><button className="primary" onClick={() => { B(!0), A("Setup"); }}>{t("Simulate inverter pairing")}</button></div></React.Fragment>}{j === "settings" && <React.Fragment><DeviceDetails device="inverter" reading={ol} system={W} data={J} scenario={backendMode ? "sunny" : U} backend={backendMode}/><MenuRow icon="link" title={backendMode ? "Backend connection" : "Configure demo connection"} action={() => v("connection")}/></React.Fragment>}{j === "history" && <React.Fragment><p className="sheet-context">{t("Preview the history response for the selected installation.")}</p>{["ready", "loading", "empty", "offline", "error"].map(H => <button className="option-row" aria-pressed={I === H} onClick={() => { clearTimeout(x.current), H === "loading" ? X() : sl(H), A("Analytics"); }} key={H}><span>{t(H[0].toUpperCase() + H.slice(1))}</span>{H === I && <Icon name="check" size={16}/>}</button>)}</React.Fragment>}{["pv", "grid", "load", "battery", "inverter"].includes(j) && <DeviceDetails device={j} reading={ol} system={W} data={J} scenario={backendMode ? "sunny" : U} backend={backendMode}/>}</GlassSheet>}</div>; }

export { MonitorExperience };

// Customer telemetry is read with the authenticated user's Supabase client.
// The public demo API is never used by this component.
const CUSTOMER_PLANT_FIELDS = "id,name,location,capacity_kw,system_type";
const CUSTOMER_DEVICE_FIELDS = "id,plant_id,brand,model,serial_number,connection_type,status,last_seen";
const CUSTOMER_SAMPLE_FIELDS = "recorded_at,source,pv_power_kw,grid_power_kw,load_power_kw,battery_power_kw,today_energy_kwh,battery_soc_percent,total_energy_kwh,temperature_c,normalization_profile";
const customerType = v => ({"on-grid":"On-Grid","off-grid":"Off-Grid",hybrid:"Hybrid"}[v] || "System type not set");
const customerTime = (v, lang) => v && Number.isFinite(Date.parse(v)) ? new Date(v).toLocaleString(lang, {timeZone:"Africa/Cairo"}) : "Unavailable";
// Cairo calendar midnight, including DST, without depending on the browser timezone.
function customerRangeStart(range, now = new Date()) {
  const formatter = new Intl.DateTimeFormat("en-GB", {timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
  const parts = date => Object.fromEntries(formatter.formatToParts(date).filter(p=>p.type!=="literal").map(p=>[p.type,Number(p.value)]));
  const p=parts(now), days={Today:0,Week:6,Month:29,Year:364}[range];
  const target=Date.UTC(p.year,p.month-1,p.day-days);
  let guess=target;
  for(let i=0;i<4;i++){const q=parts(new Date(guess));const delta=Date.UTC(q.year,q.month-1,q.day,q.hour,q.minute,q.second)-target;if(!delta)break;guess-=delta;}
  // Some DST transitions skip midnight; take the first valid instant of that day.
  const desired = new Date(target).toISOString().slice(0,10);
  const localDay = ms => {const q=parts(new Date(ms));return `${q.year}-${String(q.month).padStart(2,"0")}-${String(q.day).padStart(2,"0")}`;};
  if(localDay(guess)!==desired || localDay(guess-1000)===desired){let lo=target-12*3600000,hi=target+12*3600000;while(hi-lo>1000){const mid=Math.floor((lo+hi)/2000)*1000;if(mid<=lo)break;if(localDay(mid)<desired)lo=mid;else hi=mid;}guess=hi;}
  return new Date(guess).toISOString();
}
function customerDeviceKind(device){
  if(!device)return "none";
  if(device.connection_type==="demo" && device.brand==="DEMO")return "demo";
  // Real ingestion contract: an administrator configures the device, and only
  // trusted ingestion writes rows tagged real/inverter. Unknown types fail closed.
  if(device.brand!=="DEMO" && ["modbus_tcp","modbus_rtu","cloud","modbus-tcp","modbus-rtu"].includes(device.connection_type))return "real";
  return "unconfigured";
}
function useCustomerData(client,owner){
  const [state,setState]=React.useState({owner:null,status:"loading",plants:[],devices:[]});
  const [refresh,setRefresh]=React.useState(0);
  React.useEffect(()=>{
    let active=true;const controller=new AbortController();
    setState({owner,status:"loading",plants:[],devices:[]});
    (async()=>{try{
      const p=await client.from("solar_plants").select(CUSTOMER_PLANT_FIELDS).eq("owner_id",owner).order("name").abortSignal(controller.signal);
      if(p.error)throw p.error;
      const plants=p.data||[];
      const d=plants.length?await client.from("inverters").select(CUSTOMER_DEVICE_FIELDS).in("plant_id",plants.map(x=>x.id)).order("brand").abortSignal(controller.signal):{data:[]};
      if(d.error)throw d.error;
      if(active)setState({owner,status:"ready",plants,devices:d.data||[]});
    }catch{if(active)setState({owner,status:"error",plants:[],devices:[]});}})();
    return()=>{active=false;controller.abort();};
  },[client,owner,refresh]);
  return {...(state.owner===owner?state:{status:"loading",plants:[],devices:[]}),reload:()=>setRefresh(n=>n+1)};
}
function useCustomerSamples(client,owner,device,range,refresh){
  const kind=customerDeviceKind(device), scope=owner+"/"+(device?.id||"")+"/"+kind;
  const historyScope=scope+"/"+range;
  const [latest,setLatest]=React.useState({scope:null,status:"loading",row:null});
  const [history,setHistory]=React.useState({scope:null,status:"loading",rows:[],truncated:false});
  const query=()=>client.from("energy_readings").select(CUSTOMER_SAMPLE_FIELDS).eq("inverter_id",device.id).in("source",kind==="demo"?["demo"]:["real","inverter"]).lte("recorded_at",new Date().toISOString()).order("recorded_at",{ascending:false});
  const permanent = error => ["42501", "PGRST301", "PGRST303"].includes(error?.code);
  React.useEffect(()=>{
    if (!["demo","real"].includes(kind)) return;
    setLatest(current => current.scope === scope ? current : {scope,status:"loading",row:null});
    return pollWhileVisible(async signal => {
      const result = await query().limit(1).abortSignal(signal);
      if (result.error) throw result.error;
      const row = result.data?.[0] || null;
      if (!signal.aborted) setLatest({scope,status:row?"ready":"empty",row});
    }, 5000, 10000, error => {
      setLatest(current => ({scope,status:"error",row:!permanent(error) && current.scope === scope ? current.row : null}));
      if (permanent(error)) return "stop";
    });
  }, [client,scope,refresh]);
  React.useEffect(()=>{
    if (!["demo","real"].includes(kind)) return;
    setHistory({scope:historyScope,status:"loading",rows:[],truncated:false});
    return pollWhileVisible(async signal => {
      const result = await client.rpc("desun_monitor_history", { device: device.id, history_range: BACKEND_RANGES[range], is_demo: kind === "demo" }).abortSignal(signal);
      if (result.error) throw result.error;
      const rows = result.data || [];
      if (!signal.aborted) setHistory({scope:historyScope,status:rows.length?"ready":"empty",rows,truncated:false});
    }, 60000, 15000, error => {
      setHistory({scope:historyScope,status:permanent(error)?"unavailable":"error",rows:[],truncated:false});
      if (permanent(error)) return "stop";
    });
  }, [client,historyScope,refresh]);
  const enabled=kind==="demo"||kind==="real";
  return {kind,latest:enabled&&latest.scope===scope?latest:{status:enabled?"loading":"empty",row:null},history:enabled&&history.scope===historyScope?history:{status:enabled?"loading":"empty",rows:[],truncated:false}};
}
// DESUN_CUSTOMER_ALERTS_V1 — authenticated, read-only, device-scoped.
const CUSTOMER_ALERT_FIELDS = "id,inverter_id,severity,title,message,created_at,resolved_at";
async function loadCustomerAlerts(client, inverterId, signal) {
  const base = () => client.from("system_alerts")
    .select(CUSTOMER_ALERT_FIELDS, { count: "exact" })
    .eq("inverter_id", inverterId);
  const [open, closed] = await Promise.all([
    base().is("resolved_at", null).order("created_at", {ascending:false}).order("id", {ascending:false}).limit(100).abortSignal(signal),
    base().not("resolved_at", "is", null).order("resolved_at", {ascending:false}).order("id", {ascending:false}).limit(50).abortSignal(signal),
  ]);
  for (const [result, isOpen] of [[open,true],[closed,false]]) {
    if (result.error || !Array.isArray(result.data) || !Number.isSafeInteger(result.count) || result.count < result.data.length || (result.count > 0 && !result.data.length) || result.data.some(a => a.inverter_id !== inverterId || (a.resolved_at === null) !== isOpen)) {
      throw new Error("Could not verify system alerts");
    }
  }
  return {open:open.data, closed:closed.data, openCount:open.count, closedCount:closed.count};
}
function CustomerAlertsPanel({client, owner, device, kind, refresh}) {
  const { t, lang } = useI18n();

  const [retry, setRetry] = React.useState(0);
  const [snapshot, setSnapshot] = React.useState({status:"loading"});
  const id = device?.id;
  React.useEffect(() => {
    setSnapshot({status:"loading"});
    if (!id || !owner) return;
    let active = true, timer, controller;
    async function poll() {
      controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      try {
        const result = await loadCustomerAlerts(client, id, controller.signal);
        if (active) setSnapshot({status:"ready", ...result, checkedAt:new Date().toISOString()});
      } catch {
        if (active) setSnapshot({status:"error"});
      } finally {
        clearTimeout(timeout);
        if (active) timer = setTimeout(poll, 5000);
      }
    }
    void poll();
    return () => { active=false; clearTimeout(timer); controller?.abort(); };
  }, [client, owner, id, retry, refresh]);
  const ready = snapshot.status === "ready" && !!id;
  const renderAlert = a => <article className="cm-alert-row" key={a.id}>
    <div className="cm-alert-row-head">
      <span className={"cm-alert-icon " + (a.resolved_at ? "is-resolved" : "is-" + a.severity)}><Icon name={a.resolved_at?"check":a.severity==="info"?"info":"bell"}/></span>
      <div><h3>{a.title}</h3><span className="cm-alert-meta">{t(a.severity)} · {a.resolved_at ? t("Resolved") : t("Active")}</span></div>
    </div>
    {a.message && <p>{a.message}</p>}
    <dl className="cm-alert-dates"><div><dt>{t("Opened")}</dt><dd>{t(customerTime(a.created_at,lang))}</dd></div>{a.resolved_at && <div><dt>{t("Resolved")}</dt><dd>{t(customerTime(a.resolved_at,lang))}</dd></div>}</dl>
  </article>;
  return <section className="panel cm-alerts" aria-label={t("System alerts")}>
    <div className="cm-alert-heading"><div><p className="kicker"><Icon name="bell" size={15}/>{" " + t("System notifications")}</p><h2>{t("System alerts")}</h2></div>{id && <button type="button" className="secondary" onClick={()=>setRetry(n=>n+1)} disabled={snapshot.status==="loading"}><Icon name="refresh" size={15}/>{" " + t("Refresh")}</button>}</div>
    <p className="cm-note">{kind==="demo"?t("Demo device · test notifications only."):t("Account notifications for the selected inverter.")}{" " + t("All times in Cairo.")}</p>
    {!id ? <p className="cm-alert-state" role="status">{t("Select a registered inverter to view alerts.")}</p> : snapshot.status==="loading" ? <p className="cm-alert-state" role="status">{t("Loading alerts…")}</p> : snapshot.status==="error" ? <p className="cm-alert-state" role="status">{t("Could not load alerts. Status unknown. Retry or check your connection.")}</p> : ready && <>
      <div className="cm-alert-counts"><div><span>{t("Active alerts")}</span><strong className={snapshot.openCount?"cm-alert-count-warning":"cm-alert-count-ok"}>{snapshot.openCount}</strong></div><div><span>{t("Resolved alerts")}</span><strong>{snapshot.closedCount}</strong></div></div>
      <p className="cm-alert-meta" role="status">{t("{count} active · Last checked {time}",{count:snapshot.openCount,time:customerTime(snapshot.checkedAt,lang)})}</p>
      <h3>{t("Active alerts")}</h3>
      {snapshot.openCount===0 ? <div className="cm-alert-state"><b>{t("No active alerts")}</b><p>{t("No unresolved alerts recorded. This does not confirm device connectivity.")}</p></div> : snapshot.open.map(renderAlert)}
      {snapshot.openCount>snapshot.open.length && <p className="cm-note">{t("Showing the latest {shown} of {count} active alerts.",{shown:snapshot.open.length,count:snapshot.openCount})}</p>}
      <h3>{t("Alert history")}</h3>
      {snapshot.closedCount===0 ? <p className="cm-alert-state">{t("No resolved alerts recorded.")}</p> : snapshot.closed.map(renderAlert)}
      {snapshot.closedCount>snapshot.closed.length && <p className="cm-note">{t("Showing the latest {shown} of {count} resolved alerts.",{shown:snapshot.closed.length,count:snapshot.closedCount})}</p>}
    </>}
  </section>;
}

function CustomerMonitorExperience({client,owner,onDemo,onAccount,initialPage = "Overview",initialDeviceId,onPageChange}){
  const { t, lang, theme, setTheme, resolvedTheme } = useI18n();

  const data=useCustomerData(client,owner);
  const [plantId,setPlantId]=React.useState("");
  const [deviceId,setDeviceId]=React.useState("");
  const [page,setPage]=React.useState(initialPage);
  React.useEffect(() => setPage(initialPage), [initialPage]);
  const changePage = next => {
    setPage(next);
    onPageChange?.(next);
  };
  const [range,setRange]=React.useState("Today");
  const [refresh,setRefresh]=React.useState(0);
  const [sheet,setSheet]=React.useState(null);

  const focusedDevice = data.devices.find(device => device.id === initialDeviceId);
  React.useEffect(() => {
    if (!focusedDevice) return;
    setPlantId(focusedDevice.plant_id);
    setDeviceId(focusedDevice.id);
  }, [focusedDevice?.id]);
  const plant=data.plants.find(p=>p.id===plantId)||data.plants[0];
  const devices=data.devices.filter(d=>d.plant_id===plant?.id);
  const device=devices.find(d=>d.id===deviceId)||devices[0];
  const {kind,latest,history}=useCustomerSamples(client,owner,device,range,refresh);
  const row=latest.row, stamp=row?Date.parse(row.recorded_at):NaN;
  const fresh=latest.status==="ready"&&Number.isFinite(stamp)&&Date.now()-stamp<=120000;
  const state=!device?"Waiting for inverter":kind==="unconfigured"?"Waiting for connection":latest.status==="error"?"Could not load readings":latest.status==="loading"?"Loading readings…":!row?"Waiting for readings":fresh?kind==="demo"?"Demo sample received":"Recent recorded sample":"Last recorded sample · stale";
  const system={id:device?.id||plant?.id||"none",name:plant?.name||"My solar systems",type:customerType(plant?.system_type),location:plant?.location||"Location unavailable",capacity:plant?.capacity_kw,brand:device?.brand||"—",model:device?.model||"—",serial:device?.serial_number||"—",logger:"Unavailable"};
  const normalized = kind === "demo" || (row?.source === "inverter" && !!row.normalization_profile);
  const reading={...noReading(state),clock:Number.isFinite(stamp)?stamp:null,daily:validNumber(row?.today_energy_kwh),soc:validNumber(row?.battery_soc_percent),lifetime:validNumber(row?.total_energy_kwh),equipment:{inverterC:validNumber(row?.temperature_c) ?? undefined},flowVerified:normalized&&fresh,componentPower:{pv:validNumber(row?.pv_power_kw),load:validNumber(row?.load_power_kw),grid:normalized?validNumber(row?.grid_power_kw):null,battery:normalized?validNumber(row?.battery_power_kw):null}};
  // Only explicitly normalized device rows can drive signed connections.
  if(normalized&&row&&[row.pv_power_kw,row.load_power_kw,row.grid_power_kw,row.battery_power_kw].every(v=>validNumber(v)!==null)){
    reading.power={pv:row.pv_power_kw,load:row.load_power_kw,grid:row.grid_power_kw,battery:row.battery_power_kw};reading.state=fresh ? kind === "demo" ? "Demo" : "Online" : "Stale data";
  }
  const hist={...blankHistory(range),customer:true,kind,dateLabel:"Average recorded power · Cairo time",points:history.rows.filter(x=>validNumber(x.pv_power_kw)!==null&&Number.isFinite(Date.parse(x.recorded_at))).map(x=>{const time=Date.parse(x.recorded_at),date=new Date(time);return {time,label:customerTime(x.recorded_at,lang),axis:date.toLocaleString(lang,{timeZone:"Africa/Cairo",...(range==="Today"?{hour:"2-digit",minute:"2-digit"}:{day:"numeric",month:"short"})}),values:{solar:x.pv_power_kw,home:validNumber(x.load_power_kw)}};})};
  hist.series=["solar",...(hist.points.length&&hist.points.every(x=>x.values.home!==null)?["home"]:[])];
  const historyStatus=history.status==="ready"&&!hist.points.length?"empty":history.status;
  const todayValue=row&&Number.isFinite(stamp)&&stamp>=Date.parse(customerRangeStart("Today"))?validNumber(row.today_energy_kwh):null;
  const metric=(label,value,unit)=><div className="cm-metric" key={label}><span>{t(label)}</span><strong>{value==null?"—":formatNumber(value,2)} {value==null?"":unit}</strong></div>;
  return <div className="dm" data-theme={resolvedTheme} data-monitor-page={page}><header className="dm-header"><div className="mast"><span className="monitor-logo"><DesunLogo size={22}/></span><span className="mast-line"/><span className="module-name">{t("Monitor")}</span><div className="mast-actions"><span className="demo-badge">{kind==="demo"?t("Account demo"):t("My account")}</span><GlassIconButton icon="sliders" label="Appearance" onClick={()=>setSheet("appearance")}/></div></div></header><div className="dm-main cm-main">
    <div className="site-header"><div><button className="breadcrumb" onClick={onAccount}><Icon name="solutions" size={14}/>{t("My solar systems")}<Icon name="chev" size={12}/></button><h1>{plant?.name || t("My solar systems")}</h1>{plant&&<p className="site-meta">{t(system.location)} · {t(system.type)}{system.capacity!=null?` · ${system.capacity} kWp`:""}</p>}</div></div>
    <div className="cm-actions"><button className="secondary" onClick={onDemo}>{t("Open public demo")}</button><button className="secondary" onClick={()=>{data.reload();setRefresh(n=>n+1);}}>{t("Refresh systems")}</button></div>
    {data.status!=="ready"?<section className="panel"><h2>{data.status==="loading"?t("Loading your systems…"):t("Could not load your systems")}</h2><p className="fine">{data.status==="error"?t("Check the connection or database access and retry."):t("Checking your account installations.")}</p></section>:!plant?<section className="panel"><h2>{t("No solar systems yet")}</h2><p className="fine">{t("Add your installation from DESUN Account.")}</p><button className="primary" onClick={onAccount}>{t("Add solar system")}</button></section>:<>
    <section className="panel cm-select"><label>{t("Solar system")}<select value={plant.id} onChange={e=>{setPlantId(e.target.value);setDeviceId("");setSheet(null);setRange("Today");}}>{data.plants.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>{t("Registered inverter")}<select disabled={!devices.length} value={device?.id||""} onChange={e=>{setDeviceId(e.target.value);setSheet(null);}}>{!devices.length&&<option value="">{t("No registered inverter")}</option>}{devices.map(d=><option key={d.id} value={d.id}>{d.brand} · {d.model||t("Model unavailable")}{d.serial_number?` · ${d.serial_number}`:""}</option>)}</select></label>{!device&&<button className="secondary" onClick={onAccount}>{t("Register inverter")}</button>}</section>
    <div className="workbar"><GlassSegments label="Monitor sections" className="work-tabs cm-alert-tabs" options={["Overview","Analytics","Devices","Alerts"].map(p=>({id:p,label:p,icon:p==="Alerts"?"bell":p.toLowerCase()}))} value={page} onChange={changePage}/></div>
    <div className="cm-status" role="status"><b>{t(state)}</b><p className="cm-note">{kind==="demo"?t("Recorded simulation for this account's demo inverter. Not physical telemetry."):kind==="real"?t("Recorded inverter readings. The timestamp shows when the device last reported."):t("Awaiting device configuration by DESUN.")}{row&&` · ${customerTime(row.recorded_at,lang)}`}</p></div>
    {page==="Overview"&&<><div className="hero-grid"><EnergyFlowPanel key={system.id} system={system} reading={reading} scenario="sunny" backend customerKind={kind} inspect={setSheet}/><section className="panel yield"><p className="kicker"><Icon name="pv" size={16}/>{" " + t("Production")}</p><h2>{t("Energy yield")}</h2><div className="big-number">{todayValue==null?"—":formatNumber(todayValue,2)} <small>kWh</small></div><p className="fine">{kind==="demo"?t("Recorded demo counter"):t("Recorded device counter")}{" " + t("· Cairo day")}</p><div className="cm-metrics">{metric("Solar production",validNumber(row?.pv_power_kw),"kW")}{metric("Consumption",validNumber(row?.load_power_kw),"kW")}</div></section></div></>}
    {page==="Analytics"&&<EnergyHistoryPanel key={system.id} data={hist} system={system} setRange={setRange} status={historyStatus} retry={()=>setRefresh(n=>n+1)} expanded/>}
    {page==="Alerts"&&<CustomerAlertsPanel key={JSON.stringify([owner,device?.id])} client={client} owner={owner} device={device} kind={kind} refresh={refresh}/>}
    {page==="Devices"&&<section className="panel"><p className="kicker">{t("Equipment")}</p><h2>{t("Registered inverter")}</h2>{device?<dl className="cm-device">{[["Manufacturer",device.brand],["Model",device.model],["Serial number",device.serial_number],["Connection configuration",device.connection_type],["Reported database status",device.status],["Last seen",customerTime(device.last_seen,lang)]].map(([label,value])=><React.Fragment key={label}><dt>{t(label)}</dt><dd>{t(value||"Unavailable")}</dd></React.Fragment>)}</dl>:<p className="fine">{t("No approved inverter assigned.")}</p>}<button className="secondary" onClick={onAccount}>{t("Manage devices")}</button></section>}
    </>}
  </div>{sheet&&<GlassSheet title={sheet==="appearance"?"Appearance":DEVICE_LABELS[sheet]||"Device details"} onClose={()=>setSheet(null)}>{sheet==="appearance"?<GlassSegments label="Color theme" value={theme} options={[{id:"light",label:"Light",icon:"sun"},{id:"dark",label:"Dark",icon:"moon"},{id:"system",label:"System Default",icon:"devices"}]} onChange={setTheme}/>:<CustomerEquipmentDetails equipment={sheet} site={plant?.name || t("My solar systems")}
      device={device} readings={row} capacity={plant?.capacity_kw} normalized={normalized} demo={kind === "demo"} status={state}/>}</GlassSheet>}</div>;
}
export { CustomerMonitorExperience };
