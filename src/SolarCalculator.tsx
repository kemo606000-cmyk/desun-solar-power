import { useEffect, useMemo, useState } from "react";
import { DesunLogo } from "./logo";
import { useNav } from "./nav";
import { useI18n, type Translate } from "./i18n";
import {
  IconArrowLeft, IconArrowRight, IconClock, IconGauge, IconGlobe,
  IconMonitorChart, IconRefresh, IconSun, IconZap,
} from "./icons";
import "./forms.css";

type FieldKey =
  | "monthlyBill"
  | "savingsPercentage"
  | "systemCost"
  | "systemLifespan"
  | "annualBillIncrease";

type FieldConfig = {
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  icon: React.ReactNode;
};

const FIELDS: Record<FieldKey, FieldConfig> = {
  monthlyBill: {
    label: "Monthly Electricity Bill",
    unit: "EGP",
    min: 0,
    max: 50000,
    step: 100,
    defaultValue: 5000,
    icon: <IconZap size={19} />,
  },
  savingsPercentage: {
    label: "Target Savings Percentage",
    unit: "%",
    min: 1,
    max: 100,
    step: 1,
    defaultValue: 80,
    icon: <IconGauge size={19} />,
  },
  systemCost: {
    label: "System Cost (Investment)",
    unit: "EGP",
    min: 1,
    max: 10000000,
    step: 1000,
    defaultValue: 200000,
    icon: <IconSun size={19} />,
  },
  systemLifespan: {
    label: "System Lifespan",
    unit: "Years",
    min: 1,
    max: 50,
    step: 1,
    defaultValue: 25,
    icon: <IconMonitorChart size={19} />,
  },
  annualBillIncrease: {
    label: "Annual Electricity Price Increase",
    unit: "%",
    min: 0,
    max: 50,
    step: 1,
    defaultValue: 10,
    icon: <IconGauge size={19} />,
  },
};

const DEFAULTS = Object.fromEntries(
  Object.entries(FIELDS).map(([key, field]) => [key, field.defaultValue]),
) as Record<FieldKey, number>;

function calculateYearOneSavings(monthlyBill: number, savingsPercentage: number) {
  return monthlyBill * 12 * (savingsPercentage / 100);
}

function calculateTotalSavings(
  yearOneSavings: number,
  annualIncreasePct: number,
  lifespanYears: number,
) {
  if (yearOneSavings <= 0) return 0;

  const r = annualIncreasePct / 100;
  if (r === 0) return yearOneSavings * lifespanYears;

  const total =
    yearOneSavings * ((Math.pow(1 + r, lifespanYears) - 1) / r);

  return Number.isFinite(total) ? total : 0;
}

function calculateNetProfit(totalSavings: number, systemCost: number) {
  return totalSavings - systemCost;
}

function calculateROI(netProfit: number, systemCost: number) {
  if (!(systemCost > 0)) return 0;
  const roi = (netProfit / systemCost) * 100;
  return Number.isFinite(roi) ? roi : 0;
}

function calculatePaybackPeriod(
  yearOneSavings: number,
  systemCost: number,
  annualIncreasePct: number,
  lifespanYears: number,
) {
  if (!(yearOneSavings > 0) || !(systemCost > 0)) return null;

  const r = annualIncreasePct / 100;
  let years: number;

  if (r === 0) {
    years = systemCost / yearOneSavings;
  } else {
    const arg = 1 + (systemCost * r) / yearOneSavings;
    years = Math.log(arg) / Math.log(1 + r);
  }

  if (!Number.isFinite(years) || years < 0 || years > lifespanYears) {
    return null;
  }

  return years;
}

function formatPaybackPeriod(years: number | null, locale: string, t: Translate) {
  if (years === null) return t("Not recovered within lifespan");
  const totalMonths = Math.round(years * 12);
  if (totalMonths === 0) return t("Less than a month");

  const wholeYears = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const duration = (value: number, unit: "year" | "month") =>
    new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "long" }).format(value);
  if (!wholeYears) return duration(months, "month");
  if (!months) return duration(wholeYears, "year");
  return t("{years} and {months}", { years: duration(wholeYears, "year"), months: duration(months, "month") });
}

function parseManualValue(raw: string, field: FieldConfig) {
  const normalized = raw.trim().normalize("NFKC")
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x6f0))
    .replace(/٫/g, ".");
  if (!/^(?:\d+|\d{1,3}(?:[,٬]\d{3})+)(?:\.\d*)?$/.test(normalized)) return null;
  const value = Number(normalized.replace(/[,٬]/g, ""));
  return Number.isFinite(value) && value >= field.min && value <= field.max ? value : null;
}

export function SolarCalculatorScreen() {
  const nav = useNav();
  const { t, lang } = useI18n();
  const locale = lang === "ar" ? "ar-EG" : lang === "zh" ? "zh-CN" : "en-EG";
  const [values, setValues] = useState<Record<FieldKey, number>>(DEFAULTS);
  const [drafts, setDrafts] = useState<Partial<Record<FieldKey, string>>>({});
  const number = (value: number) => value.toLocaleString(locale, { maximumFractionDigits: 2 });
  const money = (value: number) => t("{value} EGP", { value: number(Math.round(value)) });
  const duration = new Intl.NumberFormat(locale, { style: "unit", unit: "year", unitDisplay: "long" });
  const hasError = (Object.keys(drafts) as FieldKey[]).some(key => parseManualValue(drafts[key]!, FIELDS[key]) === null);

  useEffect(() => {
    document.title = t("Solar savings calculator") + " — DESUN Solar Power Egypt";
  }, [t]);

  const results = useMemo(() => {
    const yearOne = calculateYearOneSavings(values.monthlyBill, values.savingsPercentage);
    const totalSavings = calculateTotalSavings(yearOne, values.annualBillIncrease, values.systemLifespan);
    const netProfit = calculateNetProfit(totalSavings, values.systemCost);
    const roi = calculateROI(netProfit, values.systemCost);
    const payback = calculatePaybackPeriod(yearOne, values.systemCost, values.annualBillIncrease, values.systemLifespan);
    return { yearOne, totalSavings, netProfit, roi, payback };
  }, [values]);

  function setValue(key: FieldKey, value: number) {
    setValues(current => ({ ...current, [key]: value }));
  }
  function clearDraft(key: FieldKey) {
    setDrafts(current => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }
  function editValue(key: FieldKey, raw: string) {
    setDrafts(current => ({ ...current, [key]: raw }));
    const value = parseManualValue(raw, FIELDS[key]);
    if (value !== null) setValue(key, value);
  }
  function reset() {
    setValues(DEFAULTS);
    setDrafts({});
  }

  const metrics = [
    { label: "Total Savings", value: money(results.totalSavings), help: "Over the system lifespan", icon: IconSun },
    { label: "Net Profit", value: money(results.netProfit), help: "Total savings after system cost", icon: IconMonitorChart },
    { label: "Return on Investment", value: new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0, signDisplay: "exceptZero" }).format(results.roi / 100), help: "Profit relative to your investment", icon: IconGauge },
    { label: "Payback Period", value: formatPaybackPeriod(results.payback, locale, t), help: "Time to recover your investment", icon: IconClock },
  ];

  return <div className="screen ds-calculator">
    <header className="ds-calculator-header">
      <button className="iconbtn" type="button" onClick={() => nav.switchTab("home")} aria-label={t("Back to Home")}>
        <IconArrowLeft size={19} />
      </button>
      <DesunLogo size={24} />
      <button className="iconbtn ds-calculator-settings" type="button" onClick={() => window.dispatchEvent(new Event("desun:preferences"))} aria-label={t("Display settings")}>
        <IconGlobe size={19} />
      </button>
    </header>
    <section className="ds-calculator-hero">
      <div className="ds-calculator-intro">
        <h1>{t("Solar savings calculator")}</h1>
        <p>{t("Estimate electricity savings and how long it could take to recover your solar investment.")}</p>
      </div>
      <div className="ds-calculator-hero-result">
        <span>{t("Estimated first-year savings")}</span>
        <strong><bdi>{hasError ? "—" : money(results.yearOne)}</bdi></strong>
      </div>
    </section>
    <div className="ds-calculator-layout">
      <section className="ds-form-panel ds-calculator-inputs">
        <div className="ds-calculator-section-heading">
          <h2>{t("Adjust Your Inputs")}</h2>
          <button onClick={reset} type="button" className="ds-form-quiet"><IconRefresh size={15}/>{t("Reset")}</button>
        </div>
        {(Object.keys(FIELDS) as FieldKey[]).map(key => {
          const field = FIELDS[key];
          const min = number(field.min);
          const max = number(field.max);
          const draft = drafts[key];
          const error = draft !== undefined && parseManualValue(draft, field) === null;
          const fieldId = "calc-" + key;
          return <div className="ds-calculator-field" key={key}>
            <div className="ds-calculator-field-head">
              <label htmlFor={fieldId}>{field.icon}{t(field.label)}</label>
              <div className="ds-form-input" data-invalid={error}>
                <input id={fieldId} dir="ltr" type="text" inputMode="decimal" value={draft ?? number(values[key])}
                  onChange={event => editValue(key, event.target.value)}
                  onBlur={() => { if (draft !== undefined && !error) clearDraft(key); }}
                  aria-invalid={error} aria-describedby={error ? fieldId + "-error" : fieldId + "-unit"} />
                <span id={fieldId + "-unit"}>{t(field.unit)}</span>
              </div>
            </div>
            <input type="range" className="ds-calculator-range" min={field.min} max={field.max} step={field.step}
              value={values[key]} onChange={event => { clearDraft(key); setValue(key, Number(event.target.value)); }}
              aria-label={t("{field} slider", { field: t(field.label) })} aria-valuetext={number(values[key]) + " " + t(field.unit)} />
            <div className="ds-calculator-limits" aria-hidden="true"><span>{min}</span><span>{max}</span></div>
            {error && <p className="ds-form-error" role="alert" id={fieldId + "-error"}>{t("Enter a number from {min} to {max}.", { min, max })}</p>}
          </div>;
        })}
      </section>
      <div className="ds-calculator-outcome">
        <section className="ds-form-panel ds-calculator-results">
          <h2>{t("Your Results")}</h2>
          <p>{hasError ? t("Check your inputs to update the estimate.") : t("Estimated over {duration}", { duration: duration.format(values.systemLifespan) })}</p>
          <dl>{metrics.map(({label, value, help, icon: Icon}) =>
            <div className="ds-calculator-metric" key={label}><dt><Icon size={17}/>{t(label)}</dt>
              <dd><bdi>{hasError ? "—" : value}</bdi><small>{t(help)}</small></dd>
            </div>)}</dl>
          <p className="ds-calculator-note">{t("Actual savings depend on site conditions, system design and future electricity prices.")}</p>
        </section>
        <button className="ds-form-primary" onClick={() => nav.navigate({ name: "consultation" })}>
          {t("Request a Consultation")}<IconArrowRight size={17} />
        </button>
      </div>
    </div>
  </div>;
}
