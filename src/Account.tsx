import { PasswordEye, PasswordStrength } from "./components/desun-polish/Polish";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "./auth";
import { useNav } from "./nav";
import { SubScreen } from "./ui";
import { useI18n } from "./i18n";
import { IconMonitorChart, IconChevronLeft, IconRefresh } from "./icons";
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

const ACCOUNT_ERRORS: Record<string, string> = {
  invalid_credentials: "The email or password is incorrect.",
  email_not_confirmed: "Confirm your email before signing in.",
  user_already_exists: "An account already exists for this email.",
  email_exists: "An account already exists for this email.",
  signup_disabled: "Account registration is currently unavailable.",
  email_provider_disabled: "Email sign-in is currently unavailable.",
  email_address_invalid: "Enter a valid email address.",
  weak_password: "Choose a stronger password and try again.",
  over_email_send_rate_limit: "Too many attempts. Please wait before trying again.",
  over_request_rate_limit: "Too many attempts. Please wait before trying again.",
  session_expired: "Your session changed. Please sign in again.",
  session_not_found: "Your session changed. Please sign in again.",
  "42501": "You do not have permission to make this change.",
};

function messageOf(error: unknown) {
  if (typeof error === "object" && error) {
    if ("code" in error && typeof error.code === "string" && ACCOUNT_ERRORS[error.code]) return ACCOUNT_ERRORS[error.code];
    if ("message" in error && typeof error.message === "string") {
      if (["Your session changed. Please sign in again.", "A pending request for this inverter already exists in this system."].includes(error.message)) return error.message;
      if (/network|fetch|offline/i.test(error.message)) return "Check your internet connection and try again.";
    }
  }
  return "Something went wrong. Please try again.";
}

function AddSolarSystem({ owner, onSaved, disabled }: { owner: string; onSaved: () => void; disabled: boolean }) {
  const { client: supabase } = useAuth();
  const { t } = useI18n();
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
        {t(open ? "Cancel" : "Add solar system")}
      </button>
      {open && <form id="da-new-system" className="da-form" onSubmit={save}>
        <h2>{t("Add solar system")}</h2>
        <p className="da-note">{t("Register your installation. Connecting an inverter is a separate step.")}</p>
        <label htmlFor="da-plant-name">{t("System name")}</label>
        <input id="da-plant-name" dir="auto" value={name} onChange={e => setName(e.target.value)} placeholder={t("My Home")} maxLength={100} required disabled={saving || disabled} />
        <label htmlFor="da-plant-location">{t("Location")}</label>
        <input id="da-plant-location" dir="auto" value={location} onChange={e => setLocation(e.target.value)} placeholder={t("Cairo, Egypt")} maxLength={200} required disabled={saving || disabled} />
        <label htmlFor="da-plant-capacity">{t("Installed solar capacity (kWp)")}</label>
        <input id="da-plant-capacity" type="number" inputMode="decimal" min="0.01" step="any" value={capacity} onChange={e => setCapacity(e.target.value)} placeholder="5.0" required disabled={saving || disabled} />
        <div role="group" aria-label={t("System type")} className="da-form">
          <label>{t("System type")}</label>
          <div className="da-switch da-three">
            {SYSTEM_TYPES.map(item => <button key={item.value} type="button" aria-pressed={systemType === item.value} disabled={saving || disabled} onClick={() => setSystemType(item.value)}>{t(item.label)}</button>)}
          </div>
        </div>
        <button type="submit" className="da-primary" disabled={saving || disabled || !systemType}>{t(saving ? "Saving…" : "Save solar system")}</button>
      </form>}
      {error && <p role="alert" className="da-message da-error">{t(error)}</p>}
      {notice && <p role="status" className="da-message">{t(notice)}</p>}
    </>
  );
}

const INVERTER_BRANDS = ["GROWATT", "HOPEWIND", "SHINEGIANT"] as const;
type InverterBrand = (typeof INVERTER_BRANDS)[number];
type RegistrationRequest = { id: string; brand: string; model: string; serial_number: string; status: string };
type RegisteredInverter = { id: string; brand: string; model: string | null; status: string };

const REQUEST_STATUSES: Record<string, string> = {
  pending: "Pending ownership verification",
  approved: "Request approved · Connection status is separate",
  rejected: "Request rejected",
};
const DEVICE_STATUSES: Record<string, string> = {
  online: "Online", offline: "Offline", active: "Active", inactive: "Inactive",
  pending: "Pending", connected: "Connected", disconnected: "Disconnected", unknown: "Status unavailable",
};

function InverterRegistration({ owner, plantId, disabled }: { owner: string; plantId: string; disabled: boolean }) {
  const { client: supabase } = useAuth();
  const { t } = useI18n();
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

  return <div className="da-devices">
    {loadState === "loading" ? <p className="da-note" role="status">{t("Loading devices…")}</p> : loadState === "error" ?
      <div><p className="da-note" role="alert">{t("Could not load devices or requests.")}</p><button type="button" className="da-text" onClick={() => setRetry(n => n + 1)}>{t("Retry")}</button></div> : <>
        {devices.length === 0 && <p className="da-note">{t("No registered inverter yet.")}</p>}
        {devices.map(d => <div key={d.id} className="da-device">
          <strong><bdi>{d.brand} {d.model}</bdi></strong>
          <span>{t("Registered device")} · {t(DEVICE_STATUSES[d.status] ?? "Status unavailable")}</span>
        </div>)}
        {requests.map(r => <div key={r.id} className="da-device">
          <strong><bdi>{r.brand} · {r.model}</bdi></strong>
          <span>{t("Serial number")} · <bdi dir="ltr">{r.serial_number}</bdi></span>
          <span>{t(REQUEST_STATUSES[r.status] ?? "Status unavailable")}</span>
        </div>)}
    </>}
    <button type="button" className="da-secondary" disabled={disabled || saving} aria-expanded={open} aria-controls={`${prefix}-form`} onClick={() => { setOpen(v => !v); setError(""); setNotice(""); }}>{t(open ? "Cancel" : "Add inverter")}</button>
    {open && <form id={`${prefix}-form`} className="da-form" onSubmit={save}>
      <h2>{t("Register inverter")}</h2><p className="da-note">{t("Use the exact model and serial number on the device label. Registration does not connect the inverter.")}</p>
      <div role="group" aria-label={t("Manufacturer")} className="da-form"><label>{t("Manufacturer")}</label>
      <div className="da-brands">{INVERTER_BRANDS.map(b => <button key={b} type="button" className={brand === b ? "da-primary" : "da-secondary"} aria-pressed={brand === b} onClick={() => setBrand(b)} disabled={disabled || saving}>{b}</button>)}</div>
      </div>
      <label htmlFor={`${prefix}-model`}>{t("Inverter model")}</label><input id={`${prefix}-model`} dir="auto" value={model} onChange={e => setModel(e.target.value)} placeholder={t("Exact model from device label")} maxLength={100} required disabled={disabled || saving} />
      <label htmlFor={`${prefix}-serial`}>{t("Inverter serial number")}</label><input id={`${prefix}-serial`} dir="auto" value={serial} onChange={e => setSerial(e.target.value)} placeholder={t("Device serial number")} maxLength={100} required disabled={disabled || saving} autoComplete="off" />
      <label htmlFor={`${prefix}-logger`}>{t("Data logger serial (optional)")}</label><input id={`${prefix}-logger`} dir="auto" value={logger} onChange={e => setLogger(e.target.value)} placeholder={t("Logger serial number")} maxLength={100} disabled={disabled || saving} autoComplete="off" />
      <button className="da-primary" type="submit" disabled={disabled || saving || !brand}>{t(saving ? "Submitting…" : "Submit registration request")}</button>
    </form>}
    {error && <p className="da-message da-error" role="alert">{t(error)}</p>}
    {notice && <p className="da-message" role="status">{t(notice)}</p>}
  </div>;
}

export function AccountScreen() {
  const { t, lang } = useI18n();
  const { client: supabase, session, loading, configured, recovery, clearRecovery } = useAuth();
  const nav = useNav();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [rejectCount, setRejectCount] = useState(0);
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
  }, [supabase, owner, retry]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || busy) return;
    setError(""); setNotice(""); setBusy(true);
    try {
      const credentials = { email: email.trim(), password };
      if (recovery && session) {
        if (password.length < 8) throw new Error("Use at least 8 characters.");
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        clearRecovery();
        setNotice("Password updated.");
      } else if (mode === "forgot") {
        const redirect = new URL(window.location.href);
        redirect.hash = "#/account";
        redirect.search = "";
        await supabase.auth.resetPasswordForEmail(credentials.email, { redirectTo: redirect.href });
        setNotice("If recovery is available, check your inbox and open the link in this browser.");
      } else if (mode === "signup") {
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
    } catch { setError("Could not complete the account request. Check your details and try again."); setRejectCount(n => n + 1); }
    finally { setBusy(false); }
  }

  async function signOut() {
    if (!supabase || busy) return;
    setBusy(true); setError(""); setNotice("");
    try {
      if (session?.access_token) await unregisterDeviceToken(session.access_token).catch(() => {
        console.warn("Push token could not be unregistered");
      });
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;
      setPlants([]); setLoadedOwner(undefined); setEmail(""); setPassword(""); setMode("login");
      setNotice("You have been signed out.");
    } catch (e) { setError(messageOf(e)); }
    finally { setBusy(false); }
  }

  const changeMode = (next: "login" | "signup" | "forgot") => {
    setMode(next); setError(""); setNotice(""); setPassword(""); setShow(false);
  };

  return (
    <SubScreen title={t("DESUN Account")}>
      <div className="desun-account" data-auth={session ? "member" : "guest"}>
        <header className="da-hero">
          <div>
            <h1>{t(session ? "Your solar systems" : "Customer account")}</h1>
            <p>{t(session ? "Manage your installations and inverter registrations." : "Sign in to your DESUN account or create a new one.")}</p>
          </div>
        </header>
        {loading ? <p role="status" className="da-panel">{t("Checking your account…")}</p> : !configured ? (
          <section className="da-panel"><h2>{t("Account connection unavailable")}</h2><p>{t("Account access is unavailable. You can still browse DESUN and explore the public demo monitor.")}</p></section>
        ) : recovery && session ? (
          <section className="da-panel da-auth-panel">
            <h2>{t("Set a new password")}</h2>
            <form className="da-form" onSubmit={submit}>
              <label htmlFor="da-new-password">{t("New password")}</label>
              <input id="da-new-password" type="password" autoComplete="new-password" minLength={8} required
                value={password} onChange={e => setPassword(e.target.value)} disabled={busy}/>
              <PasswordStrength value={password}/>
              <button className="da-primary" disabled={busy}>{t("Update password")}</button>
            </form>
          </section>
        ) : session ? (
          <>
            <section className="da-panel da-profile"><div className="da-profile-avatar" aria-hidden="true">{(session.user.email || "D").charAt(0).toUpperCase()}</div><div className="da-profile-copy"><p className="da-kicker">{t("Signed in as")}</p><h2 className="da-email"><bdi>{session.user.email || t("DESUN customer")}</bdi></h2></div><button className="da-text" disabled={busy} onClick={signOut}>{t(busy ? "Signing out…" : "Sign out")}</button></section>
            <section className="da-panel">
              <div className="da-heading"><h2>{t("My solar systems")}</h2><button className="da-text" onClick={() => setRetry(n => n + 1)}><IconRefresh size={15} />{t("Refresh")}</button></div>
              {plantsState === "loading" || loadedOwner !== owner ? <p role="status">{t("Loading your systems…")}</p> : plantsState === "error" ? <p role="alert">{t("Could not load your systems. Check your connection and select Refresh.")}</p> : plants.length === 0 ? <p>{t("No systems added yet. Add your first solar installation below.")}</p> : plants.map(plant => (
                <div className="da-plant" key={`${owner}-${plant.id}`}>
                  <h3><bdi>{plant.name}</bdi></h3>
                  <p><bdi>{plant.location || t("Location unavailable")}</bdi> · {plant.capacity_kw == null ? t("Capacity unavailable") : t("{capacity} kW", { capacity: plant.capacity_kw.toLocaleString(lang, { maximumFractionDigits: 6 }) })}</p>
                  <p>{t(systemLabel(plant.system_type))}</p>
                  <InverterRegistration owner={session.user.id} plantId={plant.id} disabled={busy} />
                </div>
              ))}
              <AddSolarSystem key={session.user.id} owner={session.user.id} disabled={busy} onSaved={() => setRetry(n => n + 1)} />
              <p className="da-note">{t("Open Monitor to check device connection status and available readings.")}</p>
            </section>
          </>
        ) : (
          <section className="da-panel da-auth-panel">
            <div className="da-switch" role="group" aria-label={t("Account action")}>
              <button type="button" aria-pressed={mode === "login"} disabled={busy} onClick={() => changeMode("login")}>{t("Sign in")}</button>
              <button type="button" aria-pressed={mode === "signup"} disabled={busy} onClick={() => changeMode("signup")}>{t("Create account")}</button>
            </div>
            <h2>{t(mode === "forgot" ? "Reset your password" : mode === "login" ? "Welcome back" : "Create your account")}</h2>
            <form className="da-form" onSubmit={submit} data-rejected={Boolean(error && rejectCount) ? "true" : undefined}>
              <label htmlFor="da-email">{t("Email address")}</label>
              <input id="da-email" type="email" value={email} dir="ltr" onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" required disabled={busy} />
              {mode !== "forgot" && <>
              <label htmlFor="da-password">{t("Password")}</label>
              <div className="da-password"><input id="da-password" aria-describedby={mode === "signup" ? "desun-strength-note" : undefined} type={show ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "signup" ? 8 : undefined} required disabled={busy} /><PasswordEye show={show} onToggle={() => setShow(v => !v)} disabled={busy}/></div>
              {mode === "signup" && <PasswordStrength value={password}/>}
              {mode === "signup" && <p className="da-note">{t("Use at least 8 characters. Email confirmation may be required.")}</p>}
              </>}
              <button className="da-primary" disabled={busy} type="submit">{t(busy ? "Please wait…" : mode === "forgot" ? "Send reset link" : mode === "login" ? "Sign in" : "Create account")}</button>
              {mode === "forgot" ? <button type="button" className="da-text" onClick={() => changeMode("login")}>{t("Back to sign in")}</button> : <button type="button" className="da-text" onClick={() => changeMode("forgot")}>{t("Forgot password?")}</button>}
            </form>
          </section>
        )}
        {error && <p className="da-message da-error" role="alert">{t(error)}</p>}
        {notice && <p className="da-message" role="status">{t(notice)}</p>}
        <div className="da-links">
          <button className="da-secondary" onClick={() => nav.switchTab("monitor")}><IconMonitorChart size={18} />{t(session ? "Open Monitor" : "Open demo monitor")}</button>
          <button className="da-text" onClick={() => nav.switchTab("more")}><IconChevronLeft size={16} />{t("Back to More")}</button>
        </div>
      </div>
    </SubScreen>
  );
}
