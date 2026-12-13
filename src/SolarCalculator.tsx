import { useMemo, useState, type CSSProperties } from "react";
import { useNav } from "./nav";
import { useI18n, type Translate } from "./i18n";
import { IconArrowRight, IconRefresh } from "./icons";
import { estimateSolarSavings } from "./solarSavings";
import "./forms.css";
import "./calculator-redesign.css";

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
};

const FIELDS: Record<FieldKey, FieldConfig> = {
  monthlyBill: {
    label: "Monthly Electricity Bill",
    unit: "EGP",
    min: 0,
    max: 50000,
    step: 100,
    defaultValue: 5000,
  },
  savingsPercentage: {
    label: "Target Savings Percentage",
    unit: "%",
    min: 1,
    max: 100,
    step: 1,
    defaultValue: 80,
  },
  systemCost: {
    label: "System Cost (Investment)",
    unit: "EGP",
    min: 1,
    max: 10000000,
    step: 1,
    defaultValue: 200000,
  },
  systemLifespan: {
    label: "System Lifespan",
    unit: "Years",
    min: 1,
    max: 50,
    step: 1,
    defaultValue: 25,
  },
  annualBillIncrease: {
    label: "Annual Electricity Price Increase",
    unit: "%",
    min: 0,
    max: 50,
    step: 1,
    defaultValue: 10,
  },
};

const DEFAULTS = Object.fromEntries(
  Object.entries(FIELDS).map(([key, field]) => [key, field.defaultValue]),
) as Record<FieldKey, number>;

function formatPaybackPeriod(years: number | null, locale: string, t: Translate, abbreviated = false) {
  if (years === null) return t("Not recovered within lifespan");
  const totalMonths = Math.round(years * 12);
  if (totalMonths === 0) return t("Less than a month");

  const wholeYears = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const duration = (value: number, unit: "year" | "month") =>
    new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: abbreviated ? "short" : "long" }).format(value);
  if (!wholeYears) return duration(months, "month");
  if (!months) return duration(wholeYears, "year");
  const parts = { years: duration(wholeYears, "year"), months: duration(months, "month") };
  return abbreviated ? `${parts.years} ${parts.months}` : t("{years} and {months}", parts);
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
  const compact = new Intl.NumberFormat(locale, { notation: "compact" });
  const hasError = (Object.keys(drafts) as FieldKey[]).some(key => parseManualValue(drafts[key]!, FIELDS[key]) === null);


  const results = useMemo(() => {
    return estimateSolarSavings(values);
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
    { label: "Total Savings", value: money(results.totalSavings), help: "Over the system lifespan" },
    { label: "Net Profit", value: money(results.netProfit), help: "Total savings after system cost" },
    { label: "Lifetime ROI", value: new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0, signDisplay: "exceptZero" }).format(results.roi / 100), help: "Profit relative to your investment" },
    {
      label: "Payback Period",
      value: formatPaybackPeriod(results.payback, locale, t),
      display: lang === "en" ? formatPaybackPeriod(results.payback, locale, t, true) : undefined,
      help: "Time to recover your investment",
    },
  ];

  return <div className="screen ds-calculator">
    <header className="ds-calculator-intro">
      <p className="glass-kicker">DESUN <span aria-hidden="true">/</span> {t("Planning")}</p>
      <h1>{t("Solar savings calculator")}</h1>
    </header>
    <section className="ds-calculator-hero-result" aria-live="polite">
      <span>{t("Estimated first-year savings")}</span>
      <strong><bdi>{hasError ? "—" : money(results.yearOne)}</bdi></strong>
    </section>
    <div className="ds-calculator-layout">
      <section className="ds-calculator-inputs">
        <div className="ds-calculator-section-heading">
          <h2>{t("Adjust your inputs")}</h2>
          <button onClick={reset} type="button" className="ds-form-quiet"><IconRefresh size={15}/>{t("Reset")}</button>
        </div>
        {(Object.keys(FIELDS) as FieldKey[]).map(key => {
          const field = FIELDS[key];
          const min = number(field.min);
          const max = number(field.max);
          const draft = drafts[key];
          const error = draft !== undefined && parseManualValue(draft, field) === null;
          const fieldId = "calc-" + key;
          const position = 100 * (values[key] - field.min) / (field.max - field.min);
          const inputText = draft ?? number(values[key]);
          return <div className="ds-calculator-field" key={key} data-field={key}>
            <div className="ds-calculator-field-head">
              <label htmlFor={fieldId}>{t(field.label)}</label>
              <div className="ds-form-input" data-invalid={error}>
                <input id={fieldId} dir="ltr" type="text" inputMode="decimal" value={inputText}
                  style={{ "--reading-width": `${Math.min(12, Math.max(2, inputText.length)) + .5}ch` } as CSSProperties}
                  onChange={event => editValue(key, event.target.value)}
                  onBlur={() => { if (draft !== undefined && !error) clearDraft(key); }}
                  aria-invalid={error} aria-describedby={error ? fieldId + "-error" : fieldId + "-unit"} />
                <span id={fieldId + "-unit"}>{t(field.unit)}</span>
              </div>
            </div>
            <input type="range" className="ds-calculator-range" min={field.min} max={field.max} step={field.step}
              value={values[key]} style={{ "--range-progress": `${position}%` } as CSSProperties}
              onChange={event => { clearDraft(key); setValue(key, Number(event.target.value)); }}
              aria-label={t("{field} slider", { field: t(field.label) })} aria-valuetext={number(values[key]) + " " + t(field.unit)} />
            <div className="calc-range-limits" aria-hidden="true"><bdi>{min}</bdi><bdi>{max}</bdi></div>
            {error && <p className="ds-form-error" role="alert" id={fieldId + "-error"}>{t("Enter a number from {min} to {max}.", { min, max })}</p>}
          </div>;
        })}
      </section>
      <div className="ds-calculator-outcome">
        <section className="ds-calculator-results">
          <h2 className="sr-only">{t("Your Results")}</h2>
          {hasError && <p role="status">{t("Check your inputs to update the estimate.")}</p>}
          <p className="sr-only">{t("Estimated over {duration}", { duration: duration.format(values.systemLifespan) })}</p>
          <dl>{metrics.map(({ label, value, display, help }) =>
            <div className="ds-calculator-metric" key={label}><dt>{t(label)}</dt>
              <dd>
                <bdi aria-hidden={!hasError && display && display !== value ? true : undefined}
                  title={!hasError && display && display !== value ? value : undefined}>{hasError ? "—" : display ?? value}</bdi>
                {!hasError && display && display !== value && <span className="sr-only">{value}</span>}
                <small className="sr-only">{t(help)}</small>
              </dd>
            </div>)}</dl>
          <p className="calc-disclosure">{t("Illustrative estimate, not a quotation. Assumes {rate}% annual electricity price growth; excludes maintenance, financing, degradation and system losses.", { rate: number(values.annualBillIncrease) })}</p>
          <details className="ds-calculator-assumptions">
            <summary>{t("How the estimate is calculated")}</summary>
            <ul>
              <li>{t("Year-one savings equal the current monthly bill multiplied by 12 and the selected savings percentage.")}</li>
              <li>{t("The annual price increase compounds over the selected lifespan. Payback is when cumulative savings cover the installation cost.")}</li>
              <li>{t("Lifetime ROI is cumulative nominal savings minus installation cost, divided by the installation cost. It is an estimate of lifetime return.")}</li>
              <li>{t("The savings percentage stands in for site generation, usage and tariff. Maintenance, financing, degradation and system losses are excluded.")}</li>
            </ul>
          </details>
        </section>
        <button className="ds-form-primary calculator-consultation" onClick={() => nav.navigate({ name: "consultation" })}>
          {t("Request a consultation")}<IconArrowRight size={16} />
        </button>
        <div className="calculator-presets" role="group" aria-label={t("Bill scenarios")}>
          <span>{t("Bill scenarios")}</span>
          {[3000, 5000, 8000].map(amount => <button key={amount} type="button" aria-label={`${compact.format(amount)} · ${money(amount)}`}
            aria-pressed={drafts.monthlyBill === undefined && values.monthlyBill === amount}
            onClick={() => { clearDraft("monthlyBill"); setValue("monthlyBill", amount); }}>
            {compact.format(amount)}
          </button>)}
        </div>
      </div>
    </div>
  </div>;
}
