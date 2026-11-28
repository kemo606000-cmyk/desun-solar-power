import { useMemo, useState } from "react";
import { DesunLogo } from "./logo";
import { useNav } from "./nav";
import {
  IconChevronRight,
  IconGauge,
  IconMonitorChart,
  IconPin,
  IconSun,
  IconZap,
} from "./icons";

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

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function formatNumber(value: number) {
  return Math.round(value).toLocaleString("en-US");
}

function formatCurrency(value: number) {
  if (!Number.isFinite(value)) return "—";
  return `EGP ${formatNumber(value)}`;
}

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

function formatPaybackPeriod(years: number | null) {
  if (years === null) return "Not recovered within lifespan";

  const totalMonths = Math.round(years * 12);
  const wholeYears = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  if (wholeYears <= 0 && months <= 0) return "Less than a month";

  const parts: string[] = [];
  if (wholeYears > 0) {
    parts.push(`${wholeYears} ${wholeYears === 1 ? "year" : "years"}`);
  }
  if (months > 0) {
    parts.push(`${months} ${months === 1 ? "month" : "months"}`);
  }

  return parts.join(" and ");
}

export function SolarCalculatorScreen() {
  const nav = useNav();
  const [values, setValues] = useState<Record<FieldKey, number>>(DEFAULTS);

  const results = useMemo(() => {
    const yearOne = calculateYearOneSavings(
      values.monthlyBill,
      values.savingsPercentage,
    );
    const totalSavings = calculateTotalSavings(
      yearOne,
      values.annualBillIncrease,
      values.systemLifespan,
    );
    const netProfit = calculateNetProfit(totalSavings, values.systemCost);
    const roi = calculateROI(netProfit, values.systemCost);
    const payback = calculatePaybackPeriod(
      yearOne,
      values.systemCost,
      values.annualBillIncrease,
      values.systemLifespan,
    );

    return { totalSavings, netProfit, roi, payback };
  }, [values]);

  const update = (key: FieldKey, rawValue: number) => {
    const field = FIELDS[key];
    setValues((current) => ({
      ...current,
      [key]: clamp(rawValue, field.min, field.max),
    }));
  };

  const reset = () => setValues(DEFAULTS);

  const gaugeProgress = clamp(
    Math.round(values.savingsPercentage * 0.86 + values.systemLifespan * 0.4),
    16,
    92,
  );

  return (
    <div className="screen desun-calculator">
      {/* Top bar */}
      <header className="desun-calculator__header">
        <button
          className="desun-calculator__back"
          onClick={() => nav.switchTab("home")}
          aria-label="Back to Home"
        >
          ←
        </button>

        <DesunLogo size={28} />

        <div className="desun-calculator__country">
          <IconPin size={12} />
          Egypt
        </div>
      </header>

      {/* Hero */}
      <section className="desun-calculator__hero">
        <div className="desun-calculator__hero-copy">
          <div className="desun-calculator__eyebrow">
            PLAN TODAY
            <br />
            BRIGHTER TOMORROW
          </div>

          <h1>See Your Solar Savings</h1>

          <p>
            Find out how much you can save and make a smarter investment
            for a cleaner, brighter future.
          </p>

          <div className="desun-calculator__hero-note">
            <span>
              <IconSun size={18} />
            </span>
            <div>
              <strong>Cleaner energy.</strong>
              <strong>Lower costs.</strong>
              <strong>A brighter Egypt.</strong>
            </div>
          </div>
        </div>

        <div className="desun-calculator__gauge-wrap">
          <div className="desun-calculator__gauge-image" />
          <div
            className="desun-calculator__gauge"
            style={
              {
                "--gauge": `${gaugeProgress}%`,
              } as React.CSSProperties
            }
          >
            <div className="desun-calculator__gauge-center">
              <IconSun size={22} />
              <span>Total Savings</span>
              <strong>{formatCurrency(results.totalSavings)}</strong>
              <small>Over {values.systemLifespan} years</small>
            </div>
          </div>
        </div>
      </section>

      {/* Inputs */}
      <section className="desun-calculator__panel">
        <div className="desun-calculator__panel-head">
          <div>
            <h2>Adjust Your Inputs</h2>
            <p>Set your details and see the results update instantly.</p>
          </div>

          <button
            className="desun-calculator__reset"
            onClick={reset}
            type="button"
          >
            ↻ Reset
          </button>
        </div>

        <div className="desun-calculator__fields">
          {(Object.keys(FIELDS) as FieldKey[]).map((key) => {
            const field = FIELDS[key];
            const value = values[key];
            const percent =
              ((value - field.min) / (field.max - field.min)) * 100;

            return (
              <label className="desun-calculator__field" key={key}>
                <span className="desun-calculator__field-icon">
                  {field.icon}
                </span>

                <div className="desun-calculator__field-main">
                  <div className="desun-calculator__field-top">
                    <span>{field.label}</span>
                    <div className="desun-calculator__manual-wrap">
                      <input
                        className="desun-calculator__manual-input"
                        type="number"
                        min={field.min}
                        max={field.max}
                        step={field.step}
                        value={value}
                        onChange={(event) => {
                          const raw = event.target.value;
                          if (raw === "") return;
                          const parsed = Number(raw);
                          if (Number.isFinite(parsed)) update(key, parsed);
                        }}
                        onBlur={() => update(key, values[key])}
                        aria-label={`${field.label} value`}
                      />
                      <em>{field.unit}</em>
                    </div>
                  </div>

                  <input
                    className="desun-calculator__range"
                    type="range"
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    value={value}
                    onChange={(event) =>
                      update(key, Number(event.target.value))
                    }
                    style={
                      {
                        "--range-progress": `${percent}%`,
                      } as React.CSSProperties
                    }
                    aria-label={field.label}
                  />

                  <div className="desun-calculator__range-labels">
                    <span>{formatNumber(field.min)}</span>
                    <span>{formatNumber(field.max)}</span>
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* Results */}
      <section className="desun-calculator__results">
        <div className="desun-calculator__results-head">
          <div>
            <h2>Your Results</h2>
            <p>Based on the information you provided.</p>
          </div>

          <span>
            <i />
            Live calculation
          </span>
        </div>

        <div className="desun-calculator__result-grid">
          <div className="desun-calculator__result">
            <div className="desun-calculator__result-icon">▥</div>
            <small>Total Savings</small>
            <strong>{formatCurrency(results.totalSavings)}</strong>
            <span>Over the system lifespan</span>
          </div>

          <div className="desun-calculator__result">
            <div className="desun-calculator__result-icon">◎</div>
            <small>Net Profit</small>
            <strong>{formatCurrency(results.netProfit)}</strong>
            <span>Total savings after system cost</span>
          </div>

          <div className="desun-calculator__result">
            <div className="desun-calculator__result-icon">%</div>
            <small>Return on Investment</small>
            <strong>{results.roi >= 0 ? "+" : ""}{Math.round(results.roi)}%</strong>
            <span>Profit relative to your investment</span>
          </div>

          <div className="desun-calculator__result">
            <div className="desun-calculator__result-icon">◷</div>
            <small>Payback Period</small>
            <strong>{formatPaybackPeriod(results.payback)}</strong>
            <span>Time to recover your investment</span>
          </div>
        </div>
      </section>

      <div className="desun-calculator__note">
        These results are estimates based on the values you entered. Actual
        results may vary based on site conditions, system design, and other factors.
      </div>

      {/* Consultation */}
      <button
        className="desun-calculator__consult"
        onClick={() => nav.navigate({ name: "consultation" })}
      >
        <span className="desun-calculator__consult-icon">◌</span>
        <span>
          <strong>Want a personalized recommendation?</strong>
          <small>Talk to our solar experts and get a tailored solution.</small>
        </span>
        <span className="desun-calculator__consult-arrow">
          Request a Consultation <IconChevronRight size={16} />
        </span>
      </button>
    </div>
  );
}
