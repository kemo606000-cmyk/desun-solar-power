import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "./auth";
import { supabase } from "./supabaseClient";
import { useNav } from "./nav";
import { SubScreen } from "./ui";
import { DesunLogo } from "./logo";
import "./account.css";
import { unregisterDeviceToken } from "./pushNotifications";

const SYSTEM_TYPES = [
  { value: "on-grid", label: "On-Grid" },
  { value: "hybrid", label: "Hybrid" },
  { value: "off-grid", label: "Off-Grid" },
] as const;
type SystemType = (typeof SYSTEM_TYPES)[number]["value"];
type Plant = { id: string; name: string; location: string | null; capacity_kw: number | null; system_type: string | null };

function systemLabel(value: string | null) {
  return SYSTEM_TYPES.find(item => item.value === value)?.label ?? "System type not set";
}

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : typeof error === "object" && error && "message" in error ? String(error.message) : "Something went wrong. Please try again.";
}

function AddSolarSystem({ owner, onSaved, disabled }: { owner: string; onSaved: () => void; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [capacity, setCapacity] = useState("");
  const [systemType, setSystemType] = useState<SystemType | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const pending = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || disabled || pending.current) return;
    setError(""); setNotice("");
    const capacityKW = Number(capacity);
    if (!name.trim() || !location.trim() || !capacity.trim() || !Number.isFinite(capacityKW) || capacityKW <= 0 || !systemType) {
      setError("Enter a name, location, positive installed capacity and system type.");
      return;
    }
    pending.current = true; setSaving(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || authData.user?.id !== owner) throw new Error("Your session changed. Please sign in again.");
      if (!mounted.current) return;
      const { error: insertError } = await supabase.from("solar_plants").insert({
        owner_id: owner,
        name: name.trim(),
        location: location.trim(),
        capacity_kw: capacityKW,
        system_type: systemType,
      });
      if (insertError) throw insertError;
      if (!mounted.current) return;
      setName(""); setLocation(""); setCapacity(""); setSystemType(null);
      setOpen(false);
      setNotice("Solar system saved. Inverter connection is not configured yet.");
      onSaved();
    } catch (e) { if (mounted.current) setError(messageOf(e)); }
    finally { pending.current = false; if (mounted.current) setSaving(false); }
  }

  return (
    <>
      <button type="button" className="da-primary" disabled={disabled || saving} aria-expanded={open} aria-controls="da-new-system" onClick={() => { setOpen(v => !v); setError(""); setNotice(""); }}>
        {open ? "Cancel" : "+ Add solar system"}
      </button>
      {open && <form id="da-new-system" className="da-form" onSubmit={save}>
        <h2>Add solar system</h2>
        <p className="da-note">Register your installation. Connecting an inverter is a separate step.</p>
        <label htmlFor="da-plant-name">System name</label>
        <input id="da-plant-name" value={name} onChange={e => setName(e.target.value)} placeholder="My Home" maxLength={100} required disabled={saving || disabled} />
        <label htmlFor="da-plant-location">Location</label>
        <input id="da-plant-location" value={location} onChange={e => setLocation(e.target.value)} placeholder="Cairo, Egypt" maxLength={200} required disabled={saving || disabled} />
        <label htmlFor="da-plant-capacity">Installed solar capacity (kWp)</label>
        <input id="da-plant-capacity" type="number" inputMode="decimal" min="0.01" step="any" value={capacity} onChange={e => setCapacity(e.target.value)} placeholder="5.0" required disabled={saving || disabled} />
        <div role="group" aria-label="System type" className="da-form">
          <label>System type</label>
          <div className="da-switch" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
            {SYSTEM_TYPES.map(item => <button key={item.value} type="button" aria-pressed={systemType === item.value} disabled={saving || disabled} onClick={() => setSystemType(item.value)}>{item.label}</button>)}
          </div>
        </div>
        <button type="submit" className="da-primary" disabled={saving || disabled || !systemType}>{saving ? "Saving…" : "Save solar system"}</button>
      </form>}
      {error && <p role="alert" className="da-message da-error">{error}</p>}
      {notice && <p role="status" className="da-message">{notice}</p>}
    </>
  );
}

const INVERTER_BRANDS = ["GROWATT", "HOPEWIND", "SHINEGIANT"] as const;
type InverterBrand = (typeof INVERTER_BRANDS)[number];
type RegistrationRequest = { id: string; brand: string; model: string; serial_number: string; status: string };
type RegisteredInverter = { id: string; brand: string; model: string | null; status: string };

function InverterRegistration({ owner, plantId, disabled }: { owner: string; plantId: string; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  const [brand, setBrand] = useState<InverterBrand | null>(null);
  const [model, setModel] = useState("");
  const [serial, setSerial] = useState("");
  const [logger, setLogger] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [requests, setRequests] = useState<RegistrationRequest[]>([]);
  const [devices, setDevices] = useState<RegisteredInverter[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [retry, setRetry] = useState(0);
  const mounted = useRef(true);
  const pending = useRef(false);
  const prefix = `da-device-${plantId}`;
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const client = supabase;
    setLoadState("loading");
    async function load() {
      try {
        const [r, d] = await Promise.all([
          client.from("inverter_registration_requests").select("id,brand,model,serial_number,status").eq("owner_id", owner).eq("plant_id", plantId).order("created_at", { ascending: false }),
          client.from("inverters").select("id,brand,model,status").eq("plant_id", plantId),
        ]);
        if (r.error) throw r.error;
        if (d.error) throw d.error;
        if (active) { setRequests((r.data ?? []) as RegistrationRequest[]); setDevices((d.data ?? []) as RegisteredInverter[]); setLoadState("ready"); }
      } catch { if (active) { setRequests([]); setDevices([]); setLoadState("error"); } }
    }
    void load();
    return () => { active = false; };
  }, [owner, plantId, retry]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || disabled || pending.current) return;
    setError(""); setNotice("");
    if (!brand || !model.trim() || !serial.trim() || model.trim().length > 100 || serial.trim().length > 100 || logger.trim().length > 100) {
      setError("Select the manufacturer and enter a valid model and serial number."); return;
    }
    pending.current = true; setSaving(true);
    try {
      const { data, error: authError } = await supabase.auth.getUser();
      if (authError || data.user?.id !== owner) throw new Error("Your session changed. Please sign in again.");
      if (!mounted.current) return;
      const { error: insertError } = await supabase.from("inverter_registration_requests").insert({
        owner_id: owner, plant_id: plantId, brand, model: model.trim(),
        serial_number: serial.trim(), logger_serial_number: logger.trim() || null,
      });
      if (insertError) {
        if (insertError.code === "23505") throw new Error("A pending request for this inverter already exists in this system.");
        throw insertError;
      }
      if (!mounted.current) return;
      setOpen(false); setBrand(null); setModel(""); setSerial(""); setLogger("");
      setNotice("Registration request saved. Ownership verification is pending. No live connection has been established.");
      setRetry(n => n + 1);
    } catch (e) { if (mounted.current) setError(messageOf(e)); }
    finally { pending.current = false; if (mounted.current) setSaving(false); }
  }

  return <div style={{ display: "grid", gap: 10, marginTop: 10, minWidth: 0 }}>
    {loadState === "loading" ? <p className="da-note" role="status">Loading devices…</p> : loadState === "error" ? <div><p className="da-note" role="alert">Could not load devices or requests.</p><button type="button" className="da-text" onClick={() => setRetry(n => n + 1)}>Retry</button></div> : <>
      {devices.length === 0 && <p className="da-note">No registered inverter yet.</p>}
      {devices.map(d => <div key={d.id} style={{ overflowWrap: "anywhere" }}><strong>{d.brand} {d.model || ""}</strong><span>Registered device · {d.status}</span></div>)}
      {requests.map(r => <div key={r.id} style={{ borderTop: "1px solid rgba(100,120,110,.2)", paddingTop: 8, overflowWrap: "anywhere" }}><strong>{r.brand} · {r.model}</strong><span>Serial: {r.serial_number}</span><span>{r.status === "pending" ? "Pending ownership verification" : r.status === "approved" ? "Request approved — connection status is separate" : "Request rejected"}</span></div>)}
    </>}
    <button type="button" className="da-secondary" disabled={disabled || saving} aria-expanded={open} aria-controls={`${prefix}-form`} onClick={() => { setOpen(v => !v); setError(""); setNotice(""); }}>{open ? "Cancel" : "+ Add inverter"}</button>
    {open && <form id={`${prefix}-form`} className="da-form" onSubmit={save}>
      <h2>Register inverter</h2><p className="da-note">Use the exact model and serial number on the device label. Registration does not connect the inverter.</p>
      <div role="group" aria-label="Manufacturer" className="da-form"><label>Manufacturer</label>
      {INVERTER_BRANDS.map(b => <button key={b} type="button" className={brand === b ? "da-primary" : "da-secondary"} aria-pressed={brand === b} onClick={() => setBrand(b)} disabled={disabled || saving}>{b}</button>)}
      </div>
      <label htmlFor={`${prefix}-model`}>Inverter model</label><input id={`${prefix}-model`} value={model} onChange={e => setModel(e.target.value)} placeholder="Exact model from device label" maxLength={100} required disabled={disabled || saving} />
      <label htmlFor={`${prefix}-serial`}>Inverter serial number</label><input id={`${prefix}-serial`} value={serial} onChange={e => setSerial(e.target.value)} placeholder="Device serial number" maxLength={100} required disabled={disabled || saving} autoComplete="off" />
      <label htmlFor={`${prefix}-logger`}>Data logger serial (optional)</label><input id={`${prefix}-logger`} value={logger} onChange={e => setLogger(e.target.value)} placeholder="Logger serial number" maxLength={100} disabled={disabled || saving} autoComplete="off" />
      <button className="da-primary" type="submit" disabled={disabled || saving || !brand}>{saving ? "Submitting…" : "Submit registration request"}</button>
    </form>}
    {error && <p className="da-message da-error" role="alert">{error}</p>}
    {notice && <p className="da-message" role="status">{notice}</p>}
  </div>;
}

export function AccountScreen() {
  const { session, loading, configured } = useAuth();
  const nav = useNav();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [plants, setPlants] = useState<Plant[]>([]);
  const [plantsState, setPlantsState] = useState<"loading" | "ready" | "error">("loading");
  const [retry, setRetry] = useState(0);
  const owner = session?.user.id;
  const [loadedOwner, setLoadedOwner] = useState<string | undefined>();

  useEffect(() => {
    setPlants([]);
    setLoadedOwner(undefined);
    setPlantsState("loading");
    if (!owner || !supabase) return;
    let active = true;
    async function load() {
      try {
        const { data, error } = await supabase!.from("solar_plants")
          .select("id,name,location,capacity_kw,system_type").eq("owner_id", owner!).order("name");
        if (error) throw error;
        if (active) { setPlants((data ?? []) as Plant[]); setLoadedOwner(owner); setPlantsState("ready"); }
      } catch { if (active) { setLoadedOwner(owner); setPlantsState("error"); } }
    }
    void load();
    return () => { active = false; };
  }, [owner, retry]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || busy) return;
    setError(""); setNotice(""); setBusy(true);
    try {
      const credentials = { email: email.trim(), password };
      if (mode === "signup") {
        const redirect = new URL(window.location.href);
        redirect.hash = ""; redirect.search = "";
        const { data, error } = await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo: redirect.href } });
        if (error) throw error;
        if (!data.session) {
          setNotice("If your address can be registered, check your inbox for a confirmation link. Open it in this same browser, then sign in.");
          setMode("login");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword(credentials);
        if (error) throw error;
      }
      setPassword(""); setShow(false);
    } catch (e) { setError(messageOf(e)); }
    finally { setBusy(false); }
  }

  async function signOut() {
    if (!supabase || busy) return;
    setBusy(true); setError(""); setNotice("");
    try {
     if (session?.access_token) {
  await unregisterDeviceToken(session.access_token);
}
 const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;
      setPlants([]); setLoadedOwner(undefined); setEmail(""); setPassword(""); setMode("login");
      setNotice("You have been signed out.");
    } catch (e) { setError(messageOf(e)); }
    finally { setBusy(false); }
  }

  const changeMode = (next: "login" | "signup") => {
    setMode(next); setError(""); setNotice(""); setPassword(""); setShow(false);
  };

  return (
    <SubScreen title="DESUN Account" sub="Your energy. Your account.">
      <div className="desun-account">
        <div className="da-hero">
          <DesunLogo dark size={25} />
          <span className="da-eyebrow">CUSTOMER ACCESS</span>
          <h1>{session ? "Your solar systems" : "Power your tomorrow."}</h1>
          <p>{session ? "Manage your account and view installations assigned to you." : "Sign in to your DESUN account or create a new one."}</p>
        </div>
        {loading ? <p role="status" className="da-panel">Checking your account…</p> : !configured ? (
          <div className="da-panel"><h2>Account connection unavailable</h2><p>The application needs its public Supabase configuration. You can still browse DESUN and use the demonstration monitor.</p></div>
        ) : session ? (
          <>
            <section className="da-panel"><span className="da-eyebrow">SIGNED IN</span><h2 className="da-email">{session.user.email || "DESUN customer"}</h2><button className="da-secondary" disabled={busy} onClick={signOut}>{busy ? "Signing out…" : "Sign out"}</button></section>
            <section className="da-panel">
              <div className="da-heading"><h2>My solar systems</h2><button className="da-text" onClick={() => setRetry(n => n + 1)}>Refresh</button></div>
              {plantsState === "loading" || loadedOwner !== owner ? <p role="status">Loading your systems…</p> : plantsState === "error" ? <p role="alert">Could not load your systems. Check the database connection and try Refresh.</p> : plants.length === 0 ? <p>No systems added yet. Add your first solar installation below.</p> : plants.map(plant => (
                <div className="da-plant" key={`${owner}-${plant.id}`}><strong>{plant.name}</strong><span>{plant.location || "Location unavailable"} · {plant.capacity_kw == null ? "Capacity unavailable" : `${plant.capacity_kw} kW`}</span><span>{systemLabel(plant.system_type)}</span><InverterRegistration owner={session.user.id} plantId={plant.id} disabled={busy} /></div>
              ))}
              <AddSolarSystem key={session.user.id} owner={session.user.id} disabled={busy} onSaved={() => setRetry(n => n + 1)} />
              <p className="da-note">Your installations are listed here. The Monitor still displays demo data until per-device access is implemented.</p>
            </section>
          </>
        ) : (
          <section className="da-panel">
            <div className="da-switch" role="group" aria-label="Account action">
              <button type="button" aria-pressed={mode === "login"} disabled={busy} onClick={() => changeMode("login")}>Sign in</button>
              <button type="button" aria-pressed={mode === "signup"} disabled={busy} onClick={() => changeMode("signup")}>Create account</button>
            </div>
            <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
            <form className="da-form" onSubmit={submit}>
              <label htmlFor="da-email">Email address</label>
              <input id="da-email" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" required disabled={busy} />
              <label htmlFor="da-password">Password</label>
              <div className="da-password"><input id="da-password" type={show ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "signup" ? 8 : undefined} required disabled={busy} /><button type="button" className="da-text" onClick={() => setShow(v => !v)} aria-pressed={show}>{show ? "Hide" : "Show"}</button></div>
              {mode === "signup" && <p className="da-note">Use at least 8 characters. Email confirmation may be required.</p>}
              <button className="da-primary" disabled={busy} type="submit">{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
            </form>
          </section>
        )}
        {error && <p className="da-message da-error" role="alert">{error}</p>}
        {notice && <p className="da-message" role="status">{notice}</p>}
        <button className="da-secondary" onClick={() => nav.switchTab("monitor")}>Open demo monitor</button>
        <button className="da-text da-back" onClick={() => nav.switchTab("more")}>Back to More</button>
      </div>
    </SubScreen>
  );
}