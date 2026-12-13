import { useEffect, useRef, useState } from "react";
import { COMPANY } from "./data";
import { apiBase, apiUrl } from "./apiConfig";
import { useI18n } from "./i18n";
import {
  IconAlert, IconArrowLeft, IconArrowRight, IconBattery, IconBuilding, IconCheck,
  IconChevronDown, IconConsult, IconFactory, IconFarm, IconGrid, IconHome, IconInfo,
  IconMail, IconPanel, IconShield, IconStreetlight, IconSun, IconVilla,
} from "./icons";
import { SubScreen } from "./ui";
import "./forms.css";

const STEPS = ["Purpose", "Solution", "Bill", "Location", "Contact", "Review"];
const GOVERNORATES = [
  "Cairo", "Giza", "Qalyubia", "Alexandria", "Minya", "Sharkia", "Dakahlia", "Gharbia",
  "Beheira", "Kafr El Sheikh", "Menoufia", "Fayoum", "Beni Suef", "Asyut", "Sohag", "Qena", "Luxor",
  "Aswan", "Port Said", "Suez", "Ismailia", "Damietta", "Red Sea", "Matrouh", "North Sinai",
  "South Sinai", "New Valley", "Other",
];

const PURPOSES = [
  { id: "Home", icon: IconHome }, { id: "Villa", icon: IconVilla },
  { id: "Business", icon: IconBuilding }, { id: "Factory", icon: IconFactory },
  { id: "Farm", icon: IconFarm }, { id: "Street Lighting", icon: IconStreetlight },
  { id: "Other", icon: IconSun },
];
const SOLUTION_TYPES = [
  { id: "On-Grid", icon: IconGrid }, { id: "Off-Grid", icon: IconPanel },
  { id: "Energy Storage", icon: IconBattery }, { id: "Solar Lighting", icon: IconStreetlight },
  { id: "Not sure", icon: IconConsult },
];

const EMPTY = {
  purpose: "", solution: "", bill: "", governorate: "", city: "",
  name: "", phone: "", email: "", company: "", details: "",
};
type Form = typeof EMPTY;
type Errors = Partial<Record<keyof Form, string>>;
const draftKey = "desun.consultation.choices";
function savedChoices(): Pick<Form, "purpose" | "solution"> {
  try {
    const saved = JSON.parse(sessionStorage.getItem(draftKey) ?? "{}");
    return {
      purpose: PURPOSES.some(option => option.id === saved.purpose) ? saved.purpose : "",
      solution: SOLUTION_TYPES.some(option => option.id === saved.solution) ? saved.solution : "",
    };
  } catch { return { purpose: "", solution: "" }; }
}

function normalizeDigits(raw: string) {
  return raw.normalize("NFKC")
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0));
}

function positiveNumber(raw: string) {
  const value = normalizeDigits(raw.trim()).replace(/٫/g, ".");
  if (!/^(?:\d+|\d{1,3}(?:[,٬]\d{3})+)?(?:\.\d+)?$/.test(value)) return null;
  const n = Number(value.replace(/[,٬]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

function errorsFor(step: number, form: Form) {
  const errors: Errors = {};
  if (step === 0 && !form.purpose) errors.purpose = "Choose what you are powering.";
  if (step === 1 && !form.solution) errors.solution = "Choose a solution type.";
  if (step === 2 && positiveNumber(form.bill) === null) errors.bill = "Enter a monthly bill greater than zero.";
  if (step === 3) {
    if (!form.governorate) errors.governorate = "Select a governorate.";
    if (!form.city.trim()) errors.city = "Enter your city.";
  }
  if (step === 4) {
    if (!form.name.trim()) errors.name = "Enter your full name.";
    const phone = normalizeDigits(form.phone.trim()).replace(/[\s()-]/g, "");
    if (!/^\+?\d{8,15}$/.test(phone)) errors.phone = "Enter a valid phone number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Enter a valid email address.";
  }
  return errors;
}

function ErrorText({ id, message }: { id: string; message?: string }) {
  const { t } = useI18n();
  return message ? (
    <p id={id} className="ds-form-error" role="alert"><IconAlert size={15} />{t(message)}</p>
  ) : null;
}

function TextField({ name, label, placeholder, value, change, error, type = "text", autoComplete, unit, hint }: {
  name: string; label: string; placeholder?: string; value: string; change: (value: string) => void;
  error?: string; type?: "text" | "email" | "tel" | "decimal"; autoComplete?: string; unit?: string; hint?: string;
}) {
  const { t } = useI18n();
  const id = `ds-form-${name}`;
  return (
    <div className="ds-form-field">
      <label htmlFor={id}>{t(label)}{["name", "email", "phone", "city", "bill"].includes(name) && <span aria-hidden="true"> *</span>}</label>
      <div className="ds-form-input" data-invalid={!!error}>
        <input id={id} name={name} type={type === "decimal" ? "text" : type}
          inputMode={type} dir={type === "email" || type === "tel" || type === "decimal" ? "ltr" : "auto"}
          value={value} onChange={(e) => change(e.target.value)} autoComplete={autoComplete}
          placeholder={placeholder ? t(placeholder) : undefined}
          aria-required={["name", "email", "phone", "city", "bill"].includes(name)} aria-invalid={!!error} aria-describedby={error || hint ? id + "-hint" : undefined} />
        {unit && <span>{t(unit)}</span>}
      </div>
      {error ? <ErrorText id={id + "-hint"} message={error} /> : hint && <p id={id + "-hint"}>{t(hint)}</p>}
    </div>
  );
}

function GovernorateSelect({ value, change, error, label = "Governorate" }: {
  value: string; change: (value: string) => void; error?: string; label?: string;
}) {
  const { t } = useI18n();
  return (
    <div className="ds-form-field">
      <label htmlFor="ds-governorate">{t(label)}</label>
      <div className="ds-form-select">
        <select id="ds-governorate" name="governorate" value={value} onChange={(e) => change(e.target.value)}
          aria-invalid={!!error} aria-describedby={error ? "ds-governorate-error" : undefined}>
          <option value="" disabled>{t("Select governorate")}</option>
          {GOVERNORATES.map((g) => <option key={g} value={g}>{t(g)}</option>)}
        </select>
        <IconChevronDown size={16} />
      </div>
      <ErrorText id="ds-governorate-error" message={error} />
    </div>
  );
}

const TITLES = [
  ["What are you powering?", "Choose the property or application for your solar system."],
  ["Which solution interests you?", "If you are unsure, our engineers can help you choose."],
  ["Monthly electricity bill", "An approximate figure in Egyptian pounds is enough."],
  ["Where is your project?", "Tell us where the system will be installed."],
  ["How can we reach you?", "How should our engineers reach you?"],
  ["Review your request", "Check the details and add anything else our engineers should know."],
];

export function ConsultationScreen({ initialStep }: { initialStep?: number }) {
  const { t, lang } = useI18n();
  const locale = lang === "ar" ? "ar-EG" : lang === "zh" ? "zh-CN" : "en-EG";
  const [step, setStep] = useState(() => Math.min(Math.max(Math.trunc(initialStep ?? (savedChoices().purpose && savedChoices().solution ? 2 : savedChoices().purpose ? 1 : 0)), 0), STEPS.length - 1));
  const [form, setForm] = useState<Form>(() => ({ ...EMPTY, ...savedChoices() }));
  const [errors, setErrors] = useState<Errors>({});
  const [draftReady, setDraftReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState(false);
  const [consent, setConsent] = useState(false);
  const pending = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusNextStep = useRef(false);
  useEffect(() => {
    if (focusNextStep.current) {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      focusNextStep.current = false;
    }
  }, [step, draftReady, reference]);

  useEffect(() => {
    try {
      if (reference) sessionStorage.removeItem(draftKey);
      else sessionStorage.setItem(draftKey, JSON.stringify({ purpose: form.purpose, solution: form.solution }));
    } catch { /* Consultation is usable without session storage. */ }
  }, [form.purpose, form.solution, reference]);

  const set = (key: keyof Form, value: string) => {
    setConsent(false);
    setSubmitError(false);
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  function go(to: number) {
    focusNextStep.current = true;
    setErrors({});
    setStep(to);
  }
  async function next(e: React.FormEvent) {
    e.preventDefault();
    if (pending.current || (step === STEPS.length - 1 && !consent)) return;
    const start = step === STEPS.length - 1 ? 0 : step;
    for (let index = start; index <= step; index++) {
      const issues = errorsFor(index, form);
      if (Object.keys(issues).length) {
        if (index !== step) go(index);
        setErrors(issues);
        return;
      }
    }
    if (step < STEPS.length - 1) go(step + 1);
    else {
      if (!apiBase) {
        focusNextStep.current = true;
        setDraftReady(true);
        return;
      }
      if (pending.current) return;
      pending.current = true;
      setSubmitting(true);
      setSubmitError(false);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const response = await fetch(apiUrl("/api/consultations"), {
          method: "POST", signal: controller.signal, headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, monthlyBill: positiveNumber(form.bill), phone: normalizeDigits(form.phone) }),
        });
        if (!response.ok) throw new Error("Submission failed");
        const result = await response.json();
        if (typeof result.reference !== "string") throw new Error("Missing reference");
        focusNextStep.current = true;
        setReference(result.reference);
      } catch { setSubmitError(true); }
      finally { clearTimeout(timeout); pending.current = false; setSubmitting(false); }
    }
  }

  const reviewSteps: Record<string, number> = { Powering: 0, Solution: 1, "Monthly bill": 2, Governorate: 3, City: 3, "Full name": 4, Phone: 4, Email: 4, Company: 4 };
  const bill = positiveNumber(form.bill);
  const summary = [
    ["Powering", t(form.purpose === "Home" ? "Residential home" : form.purpose)], ["Solution", t(form.solution)],
    ["Monthly bill", bill === null ? "" : t("{value} EGP", { value: bill.toLocaleString(locale) })],
    ["Governorate", t(form.governorate)], ["City", form.city], ["Full name", form.name],
    ["Phone", form.phone], ["Email", form.email], ["Company", form.company],
  ].filter(([, value]) => value.trim());
  const draft = [...summary, ...(form.details.trim() ? [["Additional information", form.details.trim()]] : [])]
    .map(([key, value]) => `${t(key)}: ${value}`).join("\r\n");

  if (reference) return <SubScreen title={t("Consultation")}>
    <section className="ds-form-shell"><div className="ds-form-panel">
      <h1 ref={heading} tabIndex={-1}>{t("Consultation submitted")}</h1>
      <p>{t("Keep this reference for follow-up with DESUN.")}</p>
      <bdi dir="ltr">{reference}</bdi>
    </div></section>
  </SubScreen>;

  if (draftReady) {
    const mailto = `mailto:${COMPANY.email}?subject=${encodeURIComponent(t("Solar consultation request"))}&body=${encodeURIComponent(draft)}`;
    return (
      <SubScreen title={t("Consultation")}>
        <section className="ds-form-shell ds-form-handoff">
          <div className="ds-form-panel">
            <div className="ds-form-symbol"><IconMail size={26} /></div>
            <h1 ref={heading} tabIndex={-1}>{t("Your email draft is ready")}</h1>
            <p>{t("Open your email app, review your project details, and send the request to the DESUN engineering team.")}</p>
            <div className="ds-form-field">
              <span>{t("Recipient")}</span>
              <bdi dir="ltr">{COMPANY.email}</bdi>
            </div>
            <div className="ds-form-field">
              <label htmlFor="ds-draft">{t("Request details")}</label>
              <textarea id="ds-draft" readOnly value={draft} rows={8} />
              <p>{t("If your email app does not open, copy these details into an email to the address above.")}</p>
            </div>
            <a href={mailto} className="ds-form-primary"><IconMail size={17} />{t("Open email draft")}</a>
            <button className="ds-form-quiet" onClick={() => { focusNextStep.current = true; setDraftReady(false); }}>
              {t("Edit request")}
            </button>
            <button className="ds-form-quiet" onClick={() => window.dispatchEvent(new CustomEvent("desun:go-home"))}>
              {t("Back to Home")}
            </button>
          </div>
        </section>
      </SubScreen>
    );
  }
  const stepText = t("Step {step} of {total}", {
    step: (step + 1).toLocaleString(locale), total: STEPS.length.toLocaleString(locale),
  });
  return (
    <SubScreen title={t("Get a Free Consultation")}>
      <div className="ds-form-shell">
        <div className="ds-form-progress">
          <div><span>{stepText}</span><strong>{t(STEPS[step])}</strong></div>
          <ol aria-label={stepText}>
            {STEPS.map((s, i) => <li key={s} data-done={i <= step} aria-current={i === step ? "step" : undefined}
              aria-label={t(s)} />)}
          </ol>
        </div>
        <form className="ds-form-panel" data-consultation-step={step + 1} onSubmit={next} noValidate>
          <div className="ds-form-heading">
            <h1 ref={heading} tabIndex={-1}>{t(TITLES[step][0])}</h1>
            {step !== 4 && <p>{t(TITLES[step][1])}</p>}
          </div>
          {step < 2 && (() => {
            const key = step === 0 ? "purpose" : "solution";
            return <>
              <div className="ds-form-options" data-list={step === 1} role="group"
                aria-label={t(TITLES[step][0])} aria-describedby={errors[key] ? "ds-option-error" : undefined}>
                {(step === 0 ? PURPOSES : SOLUTION_TYPES).map(({ id, icon: Icon }) => (
                  <button type="button" key={id} value={id} aria-pressed={form[key] === id} onClick={() => set(key, id)}>
                    <Icon className="ds-form-choice-icon" size={22} /><span>{t(id === "Home" ? "Residential home" : id)}</span>
                    <span className="ds-form-check" aria-hidden="true">{form[key] === id && <IconCheck size={12} />}</span>
                  </button>
                ))}
              </div>
              <ErrorText id="ds-option-error" message={errors[key]} />
            </>;
          })()}
          {step === 2 && <TextField name="bill" label="Monthly electricity bill" type="decimal" unit="EGP"
            value={form.bill} change={(v) => set("bill", v)} placeholder="e.g. 2500" error={errors.bill} />}
          {step === 3 && <>
            <GovernorateSelect value={form.governorate} change={(v) => set("governorate", v)} error={errors.governorate} />
            <TextField name="city" label="City" value={form.city} change={(v) => set("city", v)} error={errors.city}
              placeholder="e.g. El Obour City" autoComplete="address-level2" />
          </>}
          {step === 4 && <>
            <TextField name="name" label="Full name" value={form.name} change={(v) => set("name", v)}
              error={errors.name} autoComplete="name" />
            <TextField name="email" label="Email" type="email" value={form.email} change={(v) => set("email", v)}
              error={errors.email} autoComplete="email" placeholder="you@example.com" />
            <TextField name="phone" label="Phone" type="tel" value={form.phone} change={(v) => set("phone", v)}
              error={errors.phone} autoComplete="tel" placeholder="+20 …" />
            <TextField name="company" label="Company (optional)" value={form.company} change={(v) => set("company", v)}
              autoComplete="organization" />
          </>}
          {step === 5 && <>
            <dl className="ds-form-review">
              {summary.map(([key, value]) => <div key={key}><dt>{t(key)}</dt><dd><bdi>{value}</bdi><button type="button" disabled={submitting} className="ds-form-quiet review-edit" onClick={() => go(reviewSteps[key] ?? 0)}>{t("Edit")}</button></dd></div>)}
            </dl>
            <div className="ds-form-field">
              <label htmlFor="ds-details">{t("Additional information (optional)")}</label>
              <textarea id="ds-details" dir="auto" value={form.details} disabled={submitting} onChange={(e) => set("details", e.target.value)}
                placeholder={t("Roof area, shading, equipment, or project timeline…")} rows={4} />
            </div>
            <label className="consultation-consent"><input type="checkbox" checked={consent} disabled={submitting} onChange={e => {setConsent(e.target.checked); setSubmitError(false);}}/><span>{t("I agree that DESUN may use these details to respond to my consultation request.")} <a href="#/privacy" target="_blank" rel="noopener noreferrer">{t("Privacy Policy")}</a></span></label>
          </>}
          <div className="ds-form-actions">
            {step > 0 && <button type="button" className="ds-form-secondary" disabled={submitting} onClick={() => go(step - 1)}>
              <IconArrowLeft className="ds-direction" size={16} />{t("Back")}
            </button>}
            <button type="submit" className="ds-form-primary" disabled={submitting || (step === 5 ? !consent : step < 2 && Object.keys(errorsFor(step, form)).length > 0)}>
              {t(submitting ? "Submitting…" : step === STEPS.length - 1 ? apiBase ? "Submit request" : "Prepare email draft" : step === 4 ? "Review request" : "Continue")}
              <IconArrowRight className="ds-direction" size={17} />
            </button>
          </div>
        </form>
        {submitError && <div className="ds-form-panel"><p role="alert">{t("Request could not be submitted. Retry or prepare an email draft.")}</p>
          <button className="ds-form-secondary" type="button" disabled={!consent || submitting} onClick={() => setDraftReady(true)}>{t("Prepare email draft")}</button>
        </div>}
        <p className="ds-form-privacy"><IconShield size={16} />{t(apiBase ? "Your request is sent to DESUN for follow-up. You can review it before submitting." : "You review your email before sharing your details with DESUN.")}</p>
      </div>
    </SubScreen>
  );
}

const UPPER_EGYPT = ["Minya", "Asyut", "Sohag", "Qena", "Luxor", "Aswan"];

export function CalculatorScreen() {
  const { t, lang } = useI18n();
  const locale = lang === "ar" ? "ar-EG" : lang === "zh" ? "zh-CN" : "en-EG";
  const [inputs, setInputs] = useState({ bill: "", consumption: "", roof: "", cost: "" });
  const [type, setType] = useState("Home");
  const [gov, setGov] = useState("Cairo");
  const set = (key: keyof typeof inputs, value: string) => setInputs((s) => ({ ...s, [key]: value }));
  const error = (key: keyof typeof inputs) => inputs[key] && positiveNumber(inputs[key]) === null ? "Enter a number greater than zero." : undefined;
  const bill = positiveNumber(inputs.bill);
  const consumption = positiveNumber(inputs.consumption);
  const area = positiveNumber(inputs.roof);
  const cost = positiveNumber(inputs.cost);
  const tariff = bill && consumption ? bill / consumption : 0;
  const upper = UPPER_EGYPT.includes(gov);
  const annualYield = upper ? 1780 : 1680;
  const size = Math.min(((consumption || 0) * 12 * 0.9) / annualYield, area ? area / 7 : Infinity);
  const annualGen = size * annualYield;
  const annualSavings = annualGen * tariff;
  const fmt = (n: number, digits = n < 100 ? 1 : 0) => n.toLocaleString(locale, { maximumFractionDigits: digits });
  const showResult = bill && consumption && size > 0 && !error("roof") && !error("cost") &&
    [tariff, size, annualGen, annualSavings, annualGen * 0.572, cost ? cost * size / annualSavings : 0].every(Number.isFinite);

  return (
    <SubScreen title={t("Estimate Your Solar Potential")} sub={t("Preliminary calculator")} >
      <div className="ds-form-shell">
        <p className="ds-form-notice"><IconInfo size={19} />{t("This is a preliminary estimate. Final system sizing requires a site survey and consumption analysis.")}</p>
        <section className="ds-form-panel">
          <TextField name="monthly-bill" label="Monthly electricity bill" type="decimal" unit="EGP" placeholder="e.g. 2500"
            value={inputs.bill} change={(v) => set("bill", v)} error={error("bill")} />
          <TextField name="consumption" label="Average monthly consumption" type="decimal" unit="kWh" placeholder="e.g. 800"
            value={inputs.consumption} change={(v) => set("consumption", v)} error={error("consumption")} />
          {!!tariff && Number.isFinite(tariff) && <p className="ds-form-tariff">{t("Implied tariff ≈ {value} EGP/kWh", {
            value: fmt(tariff, 2),
          })}</p>}
          <div className="ds-form-field"><span>{t("Project type")}</span>
            <div className="ds-form-chips" role="group" aria-label={t("Project type")}>
              {["Home", "Villa", "Business", "Factory", "Farm"].map((id) => <button type="button" key={id}
                aria-pressed={type === id} onClick={() => setType(id)}>{t(id === "Home" ? "Residential home" : id)}</button>)}
            </div>
          </div>
          <GovernorateSelect label="Location (governorate)" value={gov} change={setGov} />
          <TextField name="roof" label="Available roof area (optional)" type="decimal" unit="m²" placeholder="e.g. 120"
            value={inputs.roof} change={(v) => set("roof", v)} error={error("roof")}
            hint="Without roof area, sizing is based on consumption alone." />
          <TextField name="cost" label="Installed cost per kW (optional)" type="decimal" unit="EGP/kW"
            value={inputs.cost} change={(v) => set("cost", v)} error={error("cost")}
            hint="Enter the installed cost from your quotation to estimate payback." />
        </section>
        {showResult ? <section className="ds-form-panel">
          <h2>{t("Preliminary estimate")}</h2>
          <dl className="ds-form-estimates">
            {[
              ["Estimated System Size", fmt(size, 1), "kWp"],
              ["Annual Generation", fmt(annualGen), "kWh"],
              ["Annual Savings", fmt(annualSavings), "EGP"],
              ["CO₂ Reduction", fmt(annualGen * 0.572), "kg/yr"],
              ["Payback Period", cost ? fmt(cost * size / annualSavings, 1) : "—", cost ? "yr" : ""],
            ].map(([label, value, unit]) => <div key={label}><dt>{t(label)}</dt><dd>{value} {unit && t(unit)}</dd></div>)}
          </dl>
          {!cost && <p>{t("Add installed cost to estimate payback.")}</p>}
          <p>{t("Estimates use {region} solar yields and assume 90% of consumption is offset.", {
            region: t(upper ? "Upper Egypt" : "Lower Egypt / Delta"),
          })}</p>
          <button className="ds-form-primary" onClick={() => window.dispatchEvent(new CustomEvent("desun:go-consult"))}>
            {t("Get a Detailed Assessment")}<IconArrowRight className="ds-direction" size={17} />
          </button>
        </section> : <section className="ds-form-panel ds-form-empty">
          <IconSun size={25} /><h2>{t("Enter your bill and consumption")}</h2><p>{t("Your preliminary estimate will appear here.")}</p>
        </section>}
      </div>
    </SubScreen>
  );
}
