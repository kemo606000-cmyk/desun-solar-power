import { Icon } from "./Glass";
import { deviceNames } from "./Flow";
import {
  demoTime,
  number,
  type Device,
  type Reading,
  type System,
  type History,
  type Scenario,
} from "./model";
export function batteryState(r: Reading) {
  return !r.power
    ? "Unavailable"
    : r.power.battery > 0.001
      ? "Charging"
      : r.power.battery < -0.001
        ? "Discharging"
        : "Idle";
}
export function gridState(r: Reading, mode: Scenario) {
  return !r.power
    ? "Unavailable"
    : mode === "outage"
      ? "Unavailable"
      : r.power.grid > 0.001
        ? "Importing"
        : r.power.grid < -0.001
          ? "Exporting"
          : "Standby";
}
export function Details({
  device: k,
  system: s,
  reading: r,
  data,
  scenario,
}: {
  device: Device;
  system: System;
  reading: Reading;
  data: History;
  scenario: Scenario;
}) {
  const p = r.power,
    q = (v: number | undefined, u: string, d = 2) =>
      v === undefined ? "Unavailable" : number(v, d) + " " + u;
  let rows: [string, string][];
  if (k === "inverter")
    rows = [
      ["Manufacturer", s.brand],
      ["Model", s.model],
      ["Serial number", s.serial],
      ["Data logger", s.logger],
      ["Connection", r.state + " · simulated"],
      [
        "Operating status",
        !p ? "Unavailable" : p.pv + p.load > 0.001 ? "Active" : "Standby",
      ],
      ["PV DC input", q(p?.pv, "kW")],
      ["PV-derived AC output", q(p ? p.pv - p.loss : undefined, "kW")],
      ["AC bus voltage", q(r.equipment.acVolts, "V", 0)],
      ["PV-derived AC current¹", q(r.equipment.acAmps, "A")],
      ["Frequency", q(r.equipment.frequencyHz, "Hz", 1)],
      ["Temperature", q(r.equipment.inverterC, "°C", 1)],
      [
        "Last communication",
        p ? demoTime(r.clock) + " · demo clock" : "Unavailable",
      ],
    ];
  else if (k === "battery")
    rows = [
      ["State of charge", q(r.soc ?? undefined, "%", 0)],
      ["Operating state", batteryState(r)],
      ["Storage capacity", q(r.equipment.batteryKWh, "kWh", 1)],
      ["Available energy", q(r.equipment.availableKWh, "kWh")],
      ["Charging power", q(p ? Math.max(0, p.battery) : undefined, "kW")],
      ["Discharging power", q(p ? Math.max(0, -p.battery) : undefined, "kW")],
      ["Temperature", q(r.equipment.batteryC, "°C", 1)],
      ["Battery health", q(r.equipment.healthPercent, "%")],
    ];
  else if (k === "pv")
    rows = [
      ["Installed PV capacity", q(s.capacity, "kWp", 1)],
      ["Current generation", q(p?.pv, "kW")],
      ["Daily generation · archive", q(data.daily, "kWh")],
      ["String-level telemetry", r.equipment.stringReadings ?? "Unavailable"],
      ["Curtailed potential", q(p?.curtailed, "kW")],
    ];
  else if (k === "grid")
    rows = [
      ["Exchange", gridState(r, scenario)],
      ["Grid import", q(p ? Math.max(0, p.grid) : undefined, "kW")],
      ["Grid export", q(p ? Math.max(0, -p.grid) : undefined, "kW")],
    ];
  else
    rows = [
      ["Supplied home load", q(p?.load, "kW")],
      ["Unserved demand", q(p?.unserved, "kW")],
      ["Daily consumption · archive", q(data.total.home, "kWh")],
    ];
  return (
    <>
      <div className="device-lead">
        <span className="equipment-icon">
          <Icon name={k} size={26} />
        </span>
        <div>
          <b>{s.name}</b>
          <p>Generic simulated readings</p>
        </div>
      </div>
      <dl className="detail-list">
        {rows.map(([a, b]) => (
          <div key={a}>
            <dt>{a}</dt>
            <dd>{b}</dd>
          </div>
        ))}
      </dl>
      {k === "inverter" && (
        <p className="fine">
          ¹ Equivalent single-phase current at 230 V and unity power factor.
          Demo electrical values are illustrative.
        </p>
      )}
    </>
  );
}
export function DeviceList({
  system: s,
  r,
  inspect,
  scenario,
  compact = false,
}: {
  system: System;
  r: Reading;
  inspect: (k: Device) => void;
  scenario: Scenario;
  compact?: boolean;
}) {
  const ids: Device[] = compact
    ? ["inverter", "battery", "grid"]
    : ["inverter", "pv", "battery", "load", "grid"];
  const devices = ids.filter(
    (k) =>
      !(
        (k === "battery" && s.type === "On-Grid") ||
        (k === "grid" && s.type === "Off-Grid")
      ),
  );
  const sub: Record<Device, string> = {
    inverter: s.brand + " · " + s.model,
    pv: s.capacity + " kWp installed",
    battery:
      r.soc === null ? "No reading" : number(r.soc, 0) + "% state of charge",
    grid: "Utility connection",
    load: "Household consumption",
  };
  const state: Record<Device, string> = {
    inverter: r.state === "Demo" ? "Demo online" : r.state,
    pv: r.power ? number(r.power.pv) + " kW" : "Unavailable",
    battery: batteryState(r),
    grid: gridState(r, scenario),
    load: r.power ? number(r.power.load) + " kW" : "Unavailable",
  };
  return (
    <section className="panel device-panel">
      <p className="kicker">Equipment</p>
      <h2>{compact ? "System status" : "System devices"}</h2>
      {devices.map((k) => (
        <button className="device-row" key={k} onClick={() => inspect(k)}>
          <span className="equipment-icon">
            <Icon name={k} />
          </span>
          <span>
            <b>{deviceNames[k]}</b>
            <small>{sub[k]}</small>
          </span>
          <strong>{state[k]}</strong>
          <Icon name="chev" size={14} />
        </button>
      ))}
    </section>
  );
}
