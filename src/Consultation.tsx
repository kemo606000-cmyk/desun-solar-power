import { useEffect, useMemo, useState } from "react";
import { COMPANY } from "./data";
import {
  IconAlert, IconArrowLeft, IconArrowRight, IconBuilding, IconCheck, IconChevronDown,
  IconFarm, IconHome, IconStreetlight, IconSun, IconVilla, IconFactory, IconPanel,
} from "./icons";
import { SubScreen, useToast } from "./ui";

const STEPS = ["Purpose", "Solution", "Bill", "Location", "Contact", "Details"];

const GOVERNORATES = [
  "Cairo", "Giza", "Qalyubia", "Alexandria", "Minya", "Sharkia", "Dakahlia", "Gharbia",
  "Beheira", "Menoufia", "Fayoum", "Beni Suef", "Asyut", "Sohag", "Qena", "Luxor",
  "Aswan", "Port Said", "Suez", "Ismailia", "Damietta", "Red Sea", "Matrouh", "North Sinai",
  "South Sinai", "New Valley", "Other",
];

type Form = {
  purpose: string;
  solution: string;
  bill: string;
  governorate: string;
  city: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  details: string;
};

const EMPTY: Form = {
  purpose: "", solution: "", bill: "", governorate: "", city: "",
  name: "", phone: "", email: "", company: "", details: "",
};

const PURPOSES = [
  { id: "Home", icon: <IconHome size={22} /> },
  { id: "Villa", icon: <IconVilla size={22} /> },
  { id: "Business", icon: <IconBuilding size={22} /> },
  { id: "Factory", icon: <IconFactory size={22} /> },
  { id: "Farm", icon: <IconFarm size={22} /> },
  { id: "Street Lighting", icon: <IconStreetlight size={22} /> },
  { id: "Other", icon: <IconSun size={22} /> },
];

const SOLUTION_TYPES = ["On-Grid", "Off-Grid", "Energy Storage", "Solar Lighting", "Not sure"];

export function ConsultationScreen({ initialStep }: { initialStep?: number }) {
  const [step, setStep] = useState(initialStep ?? 0);
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const toast = useToast();

  useEffect(() => {
    document.title = "Get a Free Consultation — DESUN Solar Power Egypt";
  }, []);

  const set = (k: keyof Form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = (): boolean => {
    const e: Partial<Record<keyof Form, string>> = {};
    if (step === 0 && !form.purpose) e.purpose = "Choose what you are powering";
    if (step === 1 && !form.solution) e.solution = "Choose a solution type";
    if (step === 2) {
      const n = Number(form.bill);
      if (!form.bill || Number.isNaN(n) || n <= 0) e.bill = "Enter your approximate monthly bill in EGP";
    }
    if (step === 3) {
      if (!form.governorate) e.governorate = "Select a governorate";
      if (!form.city.trim()) e.city = "Enter your city";
    }
    if (step === 4) {
      if (!form.name.trim()) e.name = "Name is required";
      if (!/^(\+?\d[\d\s-]{7,})$/.test(form.phone.trim())) e.phone = "Enter a valid phone number";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = "Enter a valid email address";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validate()) return;
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      window.scrollTo(0, 0);
    } else {
      setSending(true);
      setTimeout(() => {
        setSending(false);
        setSubmitted(true);
        toast("Request submitted");
      }, 1100);
    }
  };

  const back = () => {
    if (step > 0) {
      setStep(step - 1);
      window.scrollTo(0, 0);
    }
  };

  if (submitted) {
    return (
      <SubScreen title="Consultation">
        <div className="fade-in" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: "64px 32px 32px" }}>
          <div style={{
            width: 72, height: 72, borderRadius: "50%", background: "var(--green-50)",
            display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent)",
          }}>
            <IconCheck size={34} />
          </div>
          <h1 className="t-title mt-5">Request Received</h1>
          <p className="t-body mt-3" style={{ maxWidth: 280 }}>
            Your project details have been submitted to the DESUN engineering team.
          </p>
          <p className="t-caption mt-3" style={{ maxWidth: 280 }}>
            Our engineers typically respond within one working day, {COMPANY.hours.includes("9:00") ? "during working hours" : ""} (Sat–Thu, 9:00–17:00).
          </p>
          <button
            className="btn btn-primary mt-6"
            style={{ maxWidth: 260 }}
            onClick={() => window.dispatchEvent(new CustomEvent("desun:go-home"))}
          >
            Back to Home
          </button>
        </div>
      </SubScreen>
    );
  }

  return (
    <SubScreen title="Get a Free Consultation" sub={`Step ${step + 1} of ${STEPS.length} · ${STEPS[step]}`}>
      <div className="progress-track">
        {STEPS.map((s, i) => (
          <div key={s} className={`progress-seg${i <= step ? " done" : ""}`} />
        ))}
      </div>

      <div className="hpad" key={step} style={{ animation: "fadein .25s ease" }}>
        {step === 0 && (
          <>
            <StepTitle title="What are you powering?" sub="This shapes how we size and design your system." />
            <div className="opt-grid">
              {PURPOSES.map((p) => (
                <button
                  key={p.id}
                  className={`opt${form.purpose === p.id ? " selected" : ""}`}
                  onClick={() => set("purpose", p.id)}
                >
                  <span className="opt-icon">{p.icon}</span>
                  <span className="opt-title">{p.id}</span>
                  {form.purpose === p.id && <span className="opt-check"><IconCheck size={12} /></span>}
                </button>
              ))}
            </div>
            {errors.purpose && <Err text={errors.purpose} />}
          </>
        )}

        {step === 1 && (
          <>
            <StepTitle title="What type of solution?" sub="Not sure is fine — our engineers will recommend." />
            <div className="opt-grid single" style={{ gap: 10 }}>
              {SOLUTION_TYPES.map((t) => (
                <button
                  key={t}
                  className={`opt${form.solution === t ? " selected" : ""}`}
                  onClick={() => set("solution", t)}
                >
                  <span className="opt-icon"><IconPanel size={20} /></span>
                  <span className="opt-title">{t}</span>
                  {form.solution === t && <span className="opt-check"><IconCheck size={12} /></span>}
                </button>
              ))}
            </div>
            {errors.solution && <Err text={errors.solution} />}
          </>
        )}

        {step === 2 && (
          <>
            <StepTitle title="Monthly electricity bill" sub="A rough figure is enough — it anchors the sizing." />
            <div className={`input-prefix${errors.bill ? " invalid" : ""}`}>
              <input
                inputMode="decimal"
                placeholder="e.g. 2500"
                value={form.bill}
                onChange={(e) => set("bill", e.target.value.replace(/[^\d.]/g, ""))}
                aria-label="Monthly electricity bill"
              />
              <span className="unit">EGP</span>
            </div>
            {errors.bill ? <Err text={errors.bill} /> : <div className="hint t-caption mt-2">You can refine this later with your actual consumption data.</div>}
          </>
        )}

        {step === 3 && (
          <>
            <StepTitle title="Location" sub="Where will the system be installed?" />
            <div className="field">
              <label>Governorate</label>
              <div className="select-wrap">
                <select
                  className={`select${form.governorate ? "" : " invalid"}`}
                  value={form.governorate}
                  onChange={(e) => set("governorate", e.target.value)}
                  style={form.governorate ? {} : { color: "var(--ink-4)" }}
                >
                  <option value="" disabled>Select governorate</option>
                  {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
                <IconChevronDown size={17} />
              </div>
              {errors.governorate && <Err text={errors.governorate} />}
            </div>
            <div className="field">
              <label>City</label>
              <input
                className={`input${errors.city ? " invalid" : ""}`}
                placeholder="e.g. El Obour City"
                value={form.city}
                onChange={(e) => set("city", e.target.value)}
              />
              {errors.city && <Err text={errors.city} />}
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <StepTitle title="Contact information" sub="So our engineers can reach you." />
            <div className="field">
              <label>Full name</label>
              <input
                className={`input${errors.name ? " invalid" : ""}`}
                placeholder="Your name"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                autoComplete="name"
              />
              {errors.name && <Err text={errors.name} />}
            </div>
            <div className="field">
              <label>Phone</label>
              <input
                className={`input${errors.phone ? " invalid" : ""}`}
                placeholder="+20 ··· ··· ····"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                inputMode="tel"
                autoComplete="tel"
              />
              {errors.phone && <Err text={errors.phone} />}
            </div>
            <div className="field">
              <label>Email</label>
              <input
                className={`input${errors.email ? " invalid" : ""}`}
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                inputMode="email"
                autoComplete="email"
              />
              {errors.email && <Err text={errors.email} />}
            </div>
            <div className="field">
              <label>Company <span className="opt">(optional)</span></label>
              <input
                className="input"
                placeholder="Company or organization"
                value={form.company}
                onChange={(e) => set("company", e.target.value)}
                autoComplete="organization"
              />
            </div>
          </>
        )}

        {step === 5 && (
          <>
            <StepTitle title="Additional information" sub="Roof area, shading, equipment, timelines — anything useful." />
            <textarea
              className="textarea"
              placeholder="Describe your site, loads, or anything our engineers should know…"
              value={form.details}
              onChange={(e) => set("details", e.target.value)}
            />
            <ReviewSummary form={form} />
          </>
        )}
      </div>

      {/* Nav buttons */}
      <div className="hpad mt-6 flex gap-2" style={{ paddingBottom: 8 }}>
        {step > 0 && (
          <button className="btn btn-outline" style={{ flex: "0 0 110px" }} onClick={back}>
            <IconArrowLeft size={16} /> Back
          </button>
        )}
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={next} disabled={sending}>
          {sending ? "Submitting…" : step === STEPS.length - 1 ? "Submit Request" : <>Continue <IconArrowRight size={16} /></>}
        </button>
      </div>
      <p className="t-caption hpad mt-3" style={{ textAlign: "center", paddingBottom: 12 }}>
        Your details are shared only with the DESUN engineering team.
      </p>
    </SubScreen>
  );
}

function StepTitle({ title, sub }: { title: string; sub: string }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <h2 className="t-h2" style={{ fontSize: 19 }}>{title}</h2>
      <p className="t-small mt-2">{sub}</p>
    </div>
  );
}

function Err({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-1 mt-2" style={{ color: "var(--danger)", fontSize: 12 }}>
      <IconAlert size={13} /> {text}
    </div>
  );
}

function ReviewSummary({ form }: { form: Form }) {
  const rows: [string, string][] = [
    ["Powering", form.purpose],
    ["Solution", form.solution],
    ["Monthly bill", form.bill ? `${Number(form.bill).toLocaleString()} EGP` : "—"],
    ["Location", `${form.city}, ${form.governorate}`],
    ["Contact", form.name ? `${form.name} · ${form.phone}` : "—"],
  ];
  return (
    <div className="card mt-5" style={{ overflow: "hidden" }}>
      {rows.map(([k, v]) => (
        <div key={k} className="spec-row">
          <span className="k">{k}</span>
          <span className="v" style={{ maxWidth: 190 }}>{v || "—"}</span>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Calculator                                                          */
/* ------------------------------------------------------------------ */

export function CalculatorScreen() {
  const [bill, setBill] = useState("");
  const [consumption, setConsumption] = useState("");
  const [type, setType] = useState("Home");
  const [gov, setGov] = useState("Cairo");
  const [roof, setRoof] = useState("");
  const [cost, setCost] = useState("");
  const toast = useToast();

  useEffect(() => {
    document.title = "Estimate Your Solar Potential — DESUN Solar Power Egypt";
  }, []);

  const out = useMemo(() => {
    const B = Number(bill);
    const C = Number(consumption);
    const A = Number(roof);
    const unitCost = Number(cost);
    if (!B || B <= 0 || !C || C <= 0) return null;

    const tariff = B / C; // EGP per kWh

    // Egypt-specific yields: higher in Upper Egypt
    const yieldKwhPerKwp = ["Minya", "Asyut", "Sohag", "Qena", "Luxor", "Aswan"].includes(gov) ? 1780 : 1680;

    const sizeByConsumption = (C * 12 * 0.9) / yieldKwhPerKwp; // offset ~90%
    const sizeByRoof = A > 0 ? A / 7 : Infinity;
    const size = Math.min(sizeByConsumption, sizeByRoof);
    if (!Number.isFinite(size) || size <= 0) return null;

    const annualGen = size * yieldKwhPerKwp;
    const annualSavings = annualGen * tariff;
    const co2 = annualGen * 0.572;
    const payback = unitCost > 0 ? (unitCost * size) / annualSavings : null;

    return { size, annualGen, annualSavings, co2, payback, tariff };
  }, [bill, consumption, gov, roof, cost]);

  const fmt = (n: number) => n.toLocaleString("en-EG", { maximumFractionDigits: n < 100 ? 1 : 0 });

  return (
    <SubScreen title="Estimate Your Solar Potential" sub="Preliminary calculator">
      <div className="hpad mt-3">
        <div className="card card-pad" style={{ padding: "12px 14px", background: "var(--info-bg)", borderColor: "var(--info-bg)" }}>
          <div className="t-small" style={{ color: "var(--info)", fontWeight: 550 }}>
            This tool produces a <strong>preliminary estimate</strong> only. It is not an
            engineering result. Actual system sizing requires a site survey and consumption analysis.
          </div>
        </div>
      </div>

      <div className="hpad mt-5">
        <div className="field">
          <label>Monthly electricity bill</label>
          <div className="input-prefix">
            <input inputMode="decimal" placeholder="e.g. 2500" value={bill}
              onChange={(e) => setBill(e.target.value.replace(/[^\d.]/g, ""))} />
            <span className="unit">EGP</span>
          </div>
        </div>
        <div className="field">
          <label>Average monthly consumption</label>
          <div className="input-prefix">
            <input inputMode="decimal" placeholder="e.g. 800" value={consumption}
              onChange={(e) => setConsumption(e.target.value.replace(/[^\d.]/g, ""))} />
            <span className="unit">kWh</span>
          </div>
          {bill && consumption && Number(consumption) > 0 && (
            <div className="hint t-caption mt-2">
              Implied tariff ≈ {(Number(bill) / Number(consumption)).toFixed(2)} EGP/kWh
            </div>
          )}
        </div>
        <div className="field">
          <label>Project type</label>
          <div className="chips" style={{ padding: 0 }}>
            {["Home", "Villa", "Business", "Factory", "Farm"].map((t) => (
              <button key={t} className={`chip${type === t ? " active" : ""}`} onClick={() => setType(t)}>{t}</button>
            ))}
          </div>
        </div>
        <div className="field">
          <label>Location (governorate)</label>
          <div className="select-wrap">
            <select className="select" value={gov} onChange={(e) => setGov(e.target.value)}>
              {["Cairo", "Giza", "Qalyubia", "Alexandria", "Minya", "Asyut", "Sohag", "Qena", "Luxor", "Aswan", "Sharkia", "Beheira", "Other"].map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <IconChevronDown size={17} />
          </div>
        </div>
        <div className="field">
          <label>Available roof area <span className="opt">(optional)</span></label>
          <div className="input-prefix">
            <input inputMode="decimal" placeholder="e.g. 120" value={roof}
              onChange={(e) => setRoof(e.target.value.replace(/[^\d.]/g, ""))} />
            <span className="unit">m²</span>
          </div>
          <div className="hint t-caption mt-2">Without roof area, sizing is based on consumption alone.</div>
        </div>
        <div className="field">
          <label>Assumed installed cost per kW <span className="opt">(optional — enables payback)</span></label>
          <div className="input-prefix">
            <input inputMode="decimal" placeholder="Your quotation basis" value={cost}
              onChange={(e) => setCost(e.target.value.replace(/[^\d.]/g, ""))} />
            <span className="unit">EGP/kW</span>
          </div>
          <div className="hint t-caption mt-2">
            DESUN does not publish fixed pricing — enter a cost basis from your quotation to estimate payback.
          </div>
        </div>
      </div>

      {out ? (
        <div className="hpad mt-2 fade-in">
          <div className="t-overline mb-3">PRELIMINARY ESTIMATE</div>
          <div className="metric-grid">
            <div className="metric hero-metric" style={{ gridColumn: "span 2" }}>
              <div className="m-label">Estimated System Size</div>
              <div className="m-value">{out.size.toFixed(1)}<span className="m-unit">kWp</span></div>
            </div>
            <div className="metric">
              <div className="m-label">Annual Generation</div>
              <div className="m-value" style={{ fontSize: 19 }}>{fmt(out.annualGen)}<span className="m-unit">kWh</span></div>
            </div>
            <div className="metric">
              <div className="m-label">Annual Savings</div>
              <div className="m-value" style={{ fontSize: 19 }}>{fmt(out.annualSavings)}<span className="m-unit">EGP</span></div>
            </div>
            <div className="metric">
              <div className="m-label">CO₂ Reduction</div>
              <div className="m-value" style={{ fontSize: 19 }}>{fmt(out.co2)}<span className="m-unit">kg/yr</span></div>
            </div>
            <div className="metric">
              <div className="m-label">Payback Period</div>
              <div className="m-value" style={{ fontSize: 19 }}>
                {out.payback ? `${out.payback.toFixed(1)} yr` : "—"}
              </div>
              {out.payback ? null : <div className="m-delta">Add installed cost to estimate</div>}
            </div>
          </div>
          <p className="t-caption mt-3">
            Estimates assume {["Minya", "Asyut", "Sohag", "Qena", "Luxor", "Aswan"].includes(gov) ? "Upper Egypt" : "Lower Egypt / Delta"} yield levels
            and ~90% consumption offset. Preliminary estimate only — not a guaranteed engineering result.
          </p>
          <button
            className="btn btn-primary mt-4"
            onClick={() => window.dispatchEvent(new CustomEvent("desun:go-consult"))}
          >
            Get a Detailed Assessment
          </button>
        </div>
      ) : (
        <div className="hpad mt-2">
          <div className="state-block" style={{ padding: "36px 24px" }}>
            <div className="state-ic"><IconSun size={22} /></div>
            <div className="state-title">Enter your bill and consumption</div>
            <div className="state-sub">Your preliminary estimate will appear here.</div>
          </div>
        </div>
      )}
    </SubScreen>
  );
}
