/**
 * DESUN Solar Sizing Engine
 *
 * Purpose:
 * - Estimate PV system size (kWp)
 * - Estimate battery size (kWh) for backup
 * - Estimate inverter/backup load requirements
 *
 * IMPORTANT:
 * These are preliminary estimates, not a final engineering design.
 * Final sizing should use actual bills/load profile, site conditions,
 * equipment datasheets, shading, grid requirements, and the required
 * backup strategy.
 */

export type SolarSystemType = "on-grid" | "hybrid" | "off-grid";

export type SolarSizingInput = {
  /**
   * Preferred input: actual electricity consumption in kWh/month.
   * This is much more useful for sizing than the electricity bill in EGP.
   */
  monthlyConsumptionKWh?: number;

  /**
   * Optional electricity bill. Kept for conversation context only.
   * The engine does NOT convert EGP directly to kWh because tariffs,
   * slabs, taxes, and charges can vary.
   */
  monthlyBillEGP?: number;

  /**
   * Estimated maximum simultaneous load in kW.
   * Used mainly for inverter sizing.
   */
  peakLoadKW?: number;

  /**
   * Loads that must remain powered during a grid outage.
   * Example: refrigerator + lights + selected AC loads.
   */
  backupLoadKW?: number;

  /**
   * Required backup duration in hours.
   */
  backupHours?: number;

  systemType?: SolarSystemType;

  /**
   * Percentage of the monthly energy consumption the user wants
   * the solar system to offset.
   */
  targetSolarOffsetPct?: number;

  /**
   * Average usable peak-sun-hours/day assumption.
   * This is configurable because site conditions vary.
   */
  peakSunHours?: number;

  /**
   * Overall PV derating/loss factor.
   * 0.80 means approximately 80% of theoretical PV output is usable.
   */
  pvSystemEfficiency?: number;

  /**
   * Battery usable depth of discharge.
   * 0.80 means 80% of nominal battery energy is intended to be used.
   */
  batteryDoD?: number;

  /**
   * Approximate battery/inverter conversion efficiency.
   */
  batteryRoundTripEfficiency?: number;

  /**
   * Extra PV margin for practical design.
   */
  designMarginPct?: number;
};

export type SolarSizingResult = {
  dailyConsumptionKWh: number | null;
  targetDailySolarKWh: number | null;

  recommendedPVkWp: number | null;
  estimatedDailyPVProductionKWh: number | null;

  backupLoadKW: number | null;
  recommendedInverterKW: number | null;

  usableBatteryKWh: number | null;
  recommendedBatteryKWh: number | null;

  systemType: SolarSystemType;

  notes: string[];
};

const DEFAULTS = {
  peakSunHours: 5.5,
  pvSystemEfficiency: 0.80,
  batteryDoD: 0.80,
  batteryRoundTripEfficiency: 0.90,
  designMarginPct: 10,
};

/* ---------------------------------------------------------
   Helpers
--------------------------------------------------------- */

function positive(value: number | undefined | null): number | null {
  if (value === undefined || value === null) return null;
  return Number.isFinite(value) && value > 0 ? value : null;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function round(value: number, decimals = 2) {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

/**
 * Convert monthly electricity consumption into average daily
 * consumption. 30 days is intentionally used as a planning average.
 */
export function monthlyToDailyConsumption(
  monthlyConsumptionKWh: number
): number | null {
  const monthly = positive(monthlyConsumptionKWh);
  if (monthly === null) return null;

  return monthly / 30;
}

/**
 * Estimate PV size from daily energy demand.
 *
 * PV kWp ≈ target daily energy / (peak sun hours × PV efficiency)
 */
export function calculatePVSize(
  dailyEnergyKWh: number,
  options?: {
    peakSunHours?: number;
    pvSystemEfficiency?: number;
    designMarginPct?: number;
  }
): number | null {
  const daily = positive(dailyEnergyKWh);
  if (daily === null) return null;

  const sunHours =
    positive(options?.peakSunHours) ?? DEFAULTS.peakSunHours;

  const efficiency = clamp(
    options?.pvSystemEfficiency ??
      DEFAULTS.pvSystemEfficiency,
    0.50,
    1
  );

  const margin =
    1 +
    clamp(
      options?.designMarginPct ??
        DEFAULTS.designMarginPct,
      0,
      50
    ) /
      100;

  const size =
    (daily * margin) /
    (sunHours * efficiency);

  return round(size);
}

/**
 * Estimate daily energy produced by a PV array.
 */
export function calculateDailyPVProduction(
  pvKwp: number,
  options?: {
    peakSunHours?: number;
    pvSystemEfficiency?: number;
  }
): number | null {
  const pv = positive(pvKwp);
  if (pv === null) return null;

  const sunHours =
    positive(options?.peakSunHours) ?? DEFAULTS.peakSunHours;

  const efficiency = clamp(
    options?.pvSystemEfficiency ??
      DEFAULTS.pvSystemEfficiency,
    0.50,
    1
  );

  return round(
    pv * sunHours * efficiency
  );
}

/**
 * Battery sizing for backup.
 *
 * Required nominal battery energy =
 * backup load × backup hours /
 * (battery DoD × conversion efficiency)
 *
 * This does not replace detailed battery/inverter sizing.
 */
export function calculateBatterySize(
  backupLoadKW: number,
  backupHours: number,
  options?: {
    batteryDoD?: number;
    batteryRoundTripEfficiency?: number;
  }
): {
  nominalKWh: number;
  usableKWh: number;
} | null {
  const load = positive(backupLoadKW);
  const hours = positive(backupHours);

  if (load === null || hours === null) {
    return null;
  }

  const dod = clamp(
    options?.batteryDoD ??
      DEFAULTS.batteryDoD,
    0.50,
    0.95
  );

  const efficiency = clamp(
    options?.batteryRoundTripEfficiency ??
      DEFAULTS.batteryRoundTripEfficiency,
    0.70,
    1
  );

  const requiredLoadEnergy =
    load * hours;

  const nominal =
    requiredLoadEnergy /
    (dod * efficiency);

  const usable =
    nominal * dod;

  return {
    nominalKWh: round(nominal),
    usableKWh: round(usable),
  };
}

/**
 * Preliminary inverter sizing.
 *
 * For a first estimate, the inverter should be able to handle
 * the expected simultaneous load. A 20% margin is used here.
 *
 * Final inverter selection must also consider motor starting,
 * compressor surge, AC starting current, phase configuration,
 * grid code, and manufacturer specifications.
 */
export function calculateInverterSize(
  peakLoadKW: number
): number | null {
  const load = positive(peakLoadKW);
  if (load === null) return null;

  return round(load * 1.20);
}

/**
 * Main sizing function used by DESUN AI.
 */
export function calculateSolarSizing(
  input: SolarSizingInput
): SolarSizingResult {
  const systemType =
    input.systemType ?? "hybrid";

  const targetOffset = clamp(
    input.targetSolarOffsetPct ?? 100,
    1,
    100
  );

  const monthlyConsumption =
    positive(input.monthlyConsumptionKWh);

  const dailyConsumption =
    monthlyConsumption !== null
      ? monthlyToDailyConsumption(
          monthlyConsumption
        )
      : null;

  const targetDailySolar =
    dailyConsumption !== null
      ? dailyConsumption *
        (targetOffset / 100)
      : null;

  const recommendedPV =
    targetDailySolar !== null
      ? calculatePVSize(
          targetDailySolar,
          {
            peakSunHours:
              input.peakSunHours,
            pvSystemEfficiency:
              input.pvSystemEfficiency,
            designMarginPct:
              input.designMarginPct,
          }
        )
      : null;

  const dailyPV =
    recommendedPV !== null
      ? calculateDailyPVProduction(
          recommendedPV,
          {
            peakSunHours:
              input.peakSunHours,
            pvSystemEfficiency:
              input.pvSystemEfficiency,
          }
        )
      : null;

  const backupLoad =
    positive(input.backupLoadKW);

  const inverter =
    positive(input.peakLoadKW) !== null
      ? calculateInverterSize(
          input.peakLoadKW!
        )
      : backupLoad !== null
        ? calculateInverterSize(
            backupLoad
          )
        : null;

  const battery =
    systemType === "on-grid"
      ? null
      : backupLoad !== null &&
          positive(input.backupHours) !== null
        ? calculateBatterySize(
            backupLoad,
            input.backupHours!,
            {
              batteryDoD:
                input.batteryDoD,
              batteryRoundTripEfficiency:
                input.batteryRoundTripEfficiency,
            }
          )
        : null;

  const notes: string[] = [];

  if (monthlyConsumption === null) {
    notes.push(
      "Actual monthly consumption in kWh is required for a more useful PV size estimate."
    );
  }

  if (
    input.monthlyBillEGP !== undefined &&
    monthlyConsumption === null
  ) {
    notes.push(
      "The electricity bill in EGP was not converted directly to kWh because tariff slabs and charges can affect that conversion."
    );
  }

  if (systemType === "on-grid") {
    notes.push(
      "Standard On-Grid operation does not normally provide backup during a grid outage."
    );
  }

  if (
    systemType !== "on-grid" &&
    battery === null
  ) {
    notes.push(
      "Backup battery size requires the loads that must remain powered and the desired backup duration."
    );
  }

  if (input.peakLoadKW === undefined) {
    notes.push(
      "Peak simultaneous load was not provided, so inverter sizing is only a preliminary estimate."
    );
  }

  notes.push(
    "Final engineering design should use actual load data, site conditions, shading, equipment datasheets, and the required grid/backup configuration."
  );

  return {
    dailyConsumptionKWh:
      dailyConsumption !== null
        ? round(dailyConsumption)
        : null,

    targetDailySolarKWh:
      targetDailySolar !== null
        ? round(targetDailySolar)
        : null,

    recommendedPVkWp:
      recommendedPV,

    estimatedDailyPVProductionKWh:
      dailyPV,

    backupLoadKW:
      backupLoad,

    recommendedInverterKW:
      inverter,

    usableBatteryKWh:
      battery?.usableKWh ?? null,

    recommendedBatteryKWh:
      battery?.nominalKWh ?? null,

    systemType,

    notes,
  };
}

/* ---------------------------------------------------------
   Simple natural-language friendly helpers for DESUN AI
--------------------------------------------------------- */

/**
 * Useful when the AI has extracted:
 * - monthly consumption
 * - peak load
 * - backup load
 * - backup duration
 */
export function quickSolarEstimate(params: {
  monthlyConsumptionKWh?: number;
  peakLoadKW?: number;
  backupLoadKW?: number;
  backupHours?: number;
  systemType?: SolarSystemType;
}) {
  return calculateSolarSizing({
    ...params,
    targetSolarOffsetPct: 100,
  });
}
