import { useEffect, useRef, useState } from "react";
import { Icon } from "./Glass";
import { type System, type Topology, type Brand } from "./model";
export function Systems({
  systems,
  active,
  status,
  select,
  add,
}: {
  systems: System[];
  active: string;
  status: string;
  select: (s: System) => void;
  add: () => void;
}) {
  return (
    <section className="systems">
      <div className="section-intro">
        <div>
          <p className="kicker">Installations</p>
          <h1>My solar systems</h1>
        </div>
        <button className="primary" onClick={add}>
          <Icon name="plus" size={16} />
          Add system
        </button>
      </div>
      <div className="system-list">
        {systems.map((s) => (
          <button
            className="system-tile panel"
            key={s.id}
            onClick={() => select(s)}
          >
            <div className="sys-top">
              <span className="equipment-icon">
                <Icon name="pv" size={25} />
              </span>
              <span className="subtle-chip">
                {s.id === active ? "Selected" : "Demo"}
              </span>
            </div>
            <h2>{s.name}</h2>
            <p>
              {s.location} · {s.type}
            </p>
            <dl>
              <div>
                <dt>Installed capacity</dt>
                <dd>{s.capacity} kWp</dd>
              </div>
              <div>
                <dt>Inverter</dt>
                <dd>{s.brand}</dd>
              </div>
              <div>
                <dt>Connection</dt>
                <dd>
                  {s.id === active
                    ? status + " · simulated"
                    : s.paired
                      ? "Connected · demo"
                      : "Demo profile"}
                </dd>
              </div>
            </dl>
            <div className="tile-foot">
              Open monitor
              <Icon name="arrow" size={16} />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
const topologies: Record<Topology, string> = {
  "On-Grid":
    "Solar supplies your home and exchanges surplus energy with the utility grid.",
  "Off-Grid": "Solar and battery storage supply an independent site.",
  Hybrid: "Solar, battery storage and the grid share the household load.",
};
function TopologyDiagram({ type }: { type: Topology }) {
  const nodes = [
    "pv",
    ...(type !== "On-Grid" ? ["battery"] : []),
    ...(type !== "Off-Grid" ? ["grid"] : []),
    "home",
  ];
  return (
    <div className="topology-diagram">
      {nodes.map((n, i) => (
        <span key={n}>
          {i > 0 && <i />}
          <Icon name={n} size={18} />
        </span>
      ))}
    </div>
  );
}
export function Setup({
  existing,
  onCancel,
  onDone,
}: {
  existing?: System;
  onCancel: () => void;
  onDone: (s: System) => void;
}) {
  const [step, setStep] = useState(existing ? 2 : 1),
    [type, setType] = useState<Topology>(existing?.type ?? "Hybrid"),
    [name, setName] = useState(existing?.name ?? ""),
    [place, setPlace] = useState(existing?.location ?? ""),
    [capacity, setCapacity] = useState(String(existing?.capacity ?? 6.4)),
    [brand, setBrand] = useState<Brand>(existing?.brand ?? "GROWATT"),
    [model, setModel] = useState(existing?.model ?? "Generic hybrid"),
    [serial, setSerial] = useState(existing?.serial ?? ""),
    [logger, setLogger] = useState(existing?.logger ?? ""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [manualModel, setManualModel] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const models = Array.from(
    new Set([
      "Generic " + type.toLowerCase(),
      "Model unavailable",
      "Enter model manually",
      ...(existing ? [existing.model] : []),
    ]),
  );
  function connect() {
    if (model === "Enter model manually" && !manualModel.trim()) {
      setError("Enter the inverter model name.");
      return;
    }
    if (!serial.trim() || !logger.trim()) {
      setError("Enter a serial number and data logger ID.");
      return;
    }
    setBusy(true);
    setError("");
    timer.current = setTimeout(
      () =>
        onDone({
          id: existing?.id ?? "site-" + Date.now().toString(36),
          name: name.trim(),
          location: place.trim() || "Location unspecified",
          capacity: +capacity,
          type,
          brand,
          model: model === "Enter model manually" ? manualModel.trim() : model,
          serial: serial.trim(),
          logger: logger.trim(),
          paired: true,
        }),
      750,
    );
  }
  return (
    <div className="setup">
      <button className="text-btn" onClick={onCancel}>
        <Icon name="back" size={16} />
        My solar systems
      </button>
      <section className="panel setup-card">
        <p className="kicker">Demo installation · Step {step} of 2</p>
        <h1>{step === 1 ? "Select system type" : "Connect your inverter"}</h1>
        {step === 1 ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) {
                setError("Give your installation a name.");
                return;
              }
              setModel("Generic " + type.toLowerCase());
              setError("");
              setStep(2);
            }}
          >
            <div className="type-list">
              {(Object.keys(topologies) as Topology[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  className={"type-choice " + (t === type ? "on" : "")}
                  aria-pressed={t === type}
                  onClick={() => setType(t)}
                >
                  <TopologyDiagram type={t} />
                  <strong>
                    {t}
                    {type === t && <Icon name="check" size={16} />}
                  </strong>
                  <small>{topologies[t]}</small>
                </button>
              ))}
            </div>
            <div className="form-grid">
              <label>
                Installation name
                <input
                  autoComplete="off"
                  value={name}
                  maxLength={60}
                  required
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Garden Residence"
                />
              </label>
              <label>
                PV capacity (kWp)
                <input
                  type="number"
                  min=".1"
                  max="1000"
                  step=".1"
                  required
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                />
              </label>
              <label>
                Location (optional)
                <input
                  value={place}
                  maxLength={60}
                  onChange={(e) => setPlace(e.target.value)}
                  placeholder="City or district"
                />
              </label>
            </div>
            {error && <p role="alert">{error}</p>}
            <button className="primary">
              Continue <Icon name="arrow" size={16} />
            </button>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              connect();
            }}
          >
            <p className="desc">
              {type} · {name}. Enter demo identifiers or use the sample below to
              simulate pairing.
            </p>
            <fieldset disabled={busy}>
              <legend>Inverter manufacturer</legend>
              <div className="brands">
                {(["GROWATT", "HOPEWIND", "SHINEGIANT"] as Brand[]).map((b) => (
                  <button
                    type="button"
                    key={b}
                    aria-pressed={b === brand}
                    onClick={() => setBrand(b)}
                  >
                    {b}
                  </button>
                ))}
              </div>
              <div className="form-grid">
                <label>
                  Inverter model
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                  >
                    {models.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </label>
                {model === "Enter model manually" && (
                  <label>
                    Model name
                    <input
                      required
                      maxLength={64}
                      value={manualModel}
                      onChange={(e) => setManualModel(e.target.value)}
                      placeholder="Enter model from label"
                    />
                  </label>
                )}
                <label>
                  Serial number
                  <input
                    required
                    value={serial}
                    maxLength={64}
                    onChange={(e) => setSerial(e.target.value)}
                    placeholder="Manual entry"
                  />
                </label>
                <label>
                  Data logger ID
                  <input
                    required
                    value={logger}
                    maxLength={64}
                    onChange={(e) => setLogger(e.target.value)}
                    placeholder="Manual entry"
                  />
                </label>
              </div>
              <button
                type="button"
                className="text-btn"
                onClick={() => {
                  setSerial("DEMO-" + brand.slice(0, 3) + "-001");
                  setLogger("DEMO-LOGGER-01");
                }}
              >
                Use demo identifiers <Icon name="arrow" size={15} />
              </button>
              <div className="note">
                <Icon name="qr" />
                <span>
                  <b>QR scanning unavailable</b>
                  <br />
                  Use manual entry for this prototype.
                </span>
              </div>
              <details>
                <summary>Connection instructions</summary>
                <p>
                  Choose the manufacturer and model. Copy the serial and logger
                  identifiers from your demo record, then select Simulate
                  connection. This runs a local pairing sequence.
                </p>
              </details>
            </fieldset>
            {error && <p role="alert">{error}</p>}
            <div className="actions">
              <button
                className="secondary"
                type="button"
                disabled={busy}
                onClick={() => (existing ? onCancel() : setStep(1))}
              >
                Back
              </button>
              <button className="primary" disabled={busy}>
                {busy ? "Connecting…" : "Simulate connection"}
                <Icon name="link" size={16} />
              </button>
            </div>
            <span className="sr-only" role="status">
              {busy ? "Connecting to simulated device" : ""}
            </span>
          </form>
        )}
      </section>
    </div>
  );
}
