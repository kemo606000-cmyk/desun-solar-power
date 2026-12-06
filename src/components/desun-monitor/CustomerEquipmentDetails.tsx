import { useI18n } from "../../i18n";

type Facts = {
  pv_power_kw?: number | null;
  load_power_kw?: number | null;
  grid_power_kw?: number | null;
  battery_power_kw?: number | null;
  battery_soc_percent?: number | null;
  today_energy_kwh?: number | null;
  temperature_c?: number | null;
  recorded_at?: string;
};

type Props = {
  equipment: "inverter" | "pv" | "load" | "battery" | "grid";
  site: string;
  device: { brand?: string; model?: string; serial_number?: string; last_seen?: string } | undefined;
  readings: Facts | null;
  capacity?: number;
  normalized: boolean;
  demo: boolean;
  status: string;
};

export function CustomerEquipmentDetails({ equipment, site, device, readings, capacity, normalized, demo, status }: Props) {
  const { t, lang } = useI18n();
  function measure(value: number | null | undefined, unit: string) {
    return typeof value === "number" && Number.isFinite(value)
      ? value.toLocaleString(lang, { maximumFractionDigits: 2 }) + " " + unit
      : null;
  }
  const pv = measure(readings?.pv_power_kw, "kW");
  const dayEnergy = measure(readings?.today_energy_kwh, "kWh");
  const battery = normalized ? readings?.battery_power_kw : null;
  const grid = normalized ? readings?.grid_power_kw : null;
  const measuredAt = readings?.recorded_at ?? (equipment === "inverter" ? device?.last_seen : undefined);
  const stamp = measuredAt && Number.isFinite(Date.parse(measuredAt))
    ? new Date(measuredAt).toLocaleString(lang, { timeZone: "Africa/Cairo" }) : null;
  const details: Record<Props["equipment"], [string, string | null | undefined][]> = {
    inverter: [["Manufacturer", device?.brand], ["Model", device?.model], ["Serial number", device?.serial_number],
      ["PV DC input", pv], ["Temperature", measure(readings?.temperature_c, "°C")]],
    pv: [["Current generation", pv], ["Daily generation", dayEnergy], ["Installed PV capacity", measure(capacity, "kWp")]],
    load: [["Load consumption", measure(readings?.load_power_kw, "kW")]],
    battery: [["State of charge", measure(readings?.battery_soc_percent, "%")],
      [(battery ?? 0) > 0 ? "Charging power" : (battery ?? 0) < 0 ? "Discharging power" : "Battery power",
        measure(battery == null ? null : Math.abs(battery), "kW")]],
    grid: [[(grid ?? 0) > 0 ? "Grid import" : (grid ?? 0) < 0 ? "Grid export" : "Grid exchange",
      measure(grid == null ? null : Math.abs(grid), "kW")]],
  };
  const available = details[equipment].filter(([, value]) => value);
  return <>
    <div className="device-lead"><div>
      <b>{site}</b><p>{t(demo ? "Recorded demo samples" : "Recorded inverter readings")} · {t(status)}</p>
    </div></div>
    {available.length > 0 ? <dl className="detail-list">
      {available.map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd><bdi>{value}</bdi></dd></div>)}
    </dl> : <p>{t("Unavailable")}</p>}
    {stamp && <p className="fine">{t("Last sample:")} <bdi>{stamp}</bdi></p>}
  </>;
}
