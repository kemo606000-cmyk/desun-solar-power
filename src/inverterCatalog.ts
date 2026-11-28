/**
 * DESUN Inverter Catalog
 *
 * Source: DESUN-provided manufacturer catalogues:
 * - Growatt Off-grid Inverter Solution.pdf
 * - Hopewind Catalogue 1.8.25.pdf
 * - SHINEGIANT.pdf
 *
 * IMPORTANT:
 * This catalog contains only model/range information that was visible in
 * the supplied documents. Do not use it as a substitute for final
 * engineering design or current stock/price data.
 */

export type InverterBrand = "SHINEGIANT" | "HOPEWIND" | "GROWATT";

export type InverterSystemType =
  | "on-grid"
  | "hybrid"
  | "off-grid"
  | "mixed";

export type InverterCatalogItem = {
  brand: InverterBrand;
  model: string;
  systemType: InverterSystemType;
  phase: "single-phase" | "three-phase" | "split-phase" | "not-specified";
  ratedPowerKW?: number;
  ratedPowerRangeKW?: [number, number];
  notes?: string;
};

export const DESUN_INVERTER_CATALOG: InverterCatalogItem[] = [
  /* =========================================================
     SHINEGIANT
     ========================================================= */

  {
    brand: "SHINEGIANT",
    model: "PV800-12 S1.2",
    systemType: "off-grid",
    phase: "single-phase",
    ratedPowerKW: 1.2,
    notes: "Single-phase off-grid inverter. Built-in 50A solar charger.",
  },
  {
    brand: "SHINEGIANT",
    model: "FN3K6S-CH1",
    systemType: "off-grid",
    phase: "single-phase",
    ratedPowerKW: 3.6,
    notes: "Single-phase off-grid inverter.",
  },
  {
    brand: "SHINEGIANT",
    model: "PV9000-24 S5.0",
    systemType: "off-grid",
    phase: "single-phase",
    ratedPowerKW: 5,
    notes: "Single-phase off-grid inverter.",
  },
  {
    brand: "SHINEGIANT",
    model: "PV9000-48 S6.0",
    systemType: "off-grid",
    phase: "single-phase",
    ratedPowerKW: 6,
    notes: "Single-phase off-grid inverter.",
  },
  {
    brand: "SHINEGIANT",
    model: "SG-IL3K~8K-P1EU",
    systemType: "hybrid",
    phase: "single-phase",
    ratedPowerRangeKW: [3, 8],
    notes: "Hybrid inverter family shown in the supplied SHINEGIANT catalogue.",
  },
  {
    brand: "SHINEGIANT",
    model: "SG-HH8K~12K-P3EU",
    systemType: "hybrid",
    phase: "three-phase",
    ratedPowerRangeKW: [8, 12],
    notes: "Three-phase hybrid inverter family shown in the supplied catalogue.",
  },
  {
    brand: "SHINEGIANT",
    model: "SG-HH40K~60K-P3EU",
    systemType: "hybrid",
    phase: "three-phase",
    ratedPowerRangeKW: [40, 60],
    notes: "Three-phase hybrid inverter family shown in the supplied catalogue.",
  },
  {
    brand: "SHINEGIANT",
    model: "BES 2.4K",
    systemType: "mixed",
    phase: "single-phase",
    ratedPowerKW: 2.4,
    notes: "Energy-storage/off-grid hybrid product shown in the supplied catalogue.",
  },

  /* =========================================================
     HOPEWIND
     ========================================================= */

  {
    brand: "HOPEWIND",
    model: "HSSP3K-G01",
    systemType: "on-grid",
    phase: "single-phase",
    ratedPowerKW: 3,
  },
  {
    brand: "HOPEWIND",
    model: "HSSP4K-G01",
    systemType: "on-grid",
    phase: "single-phase",
    ratedPowerKW: 4,
  },
  {
    brand: "HOPEWIND",
    model: "HSSP5K-G01",
    systemType: "on-grid",
    phase: "single-phase",
    ratedPowerKW: 5,
  },
  {
    brand: "HOPEWIND",
    model: "HSSP6K-G01",
    systemType: "on-grid",
    phase: "single-phase",
    ratedPowerKW: 6,
  },
  {
    brand: "HOPEWIND",
    model: "HSSP8K-G01",
    systemType: "on-grid",
    phase: "single-phase",
    ratedPowerKW: 8,
  },
  {
    brand: "HOPEWIND",
    model: "HSSP10K-G01",
    systemType: "on-grid",
    phase: "single-phase",
    ratedPowerKW: 10,
  },

  {
    brand: "HOPEWIND",
    model: "hopeSun 8KTL",
    systemType: "on-grid",
    phase: "three-phase",
    ratedPowerKW: 8,
  },
  {
    brand: "HOPEWIND",
    model: "hopeSun 10KTL",
    systemType: "on-grid",
    phase: "three-phase",
    ratedPowerKW: 10,
  },
  {
    brand: "HOPEWIND",
    model: "hopeSun 12KTL",
    systemType: "on-grid",
    phase: "three-phase",
    ratedPowerKW: 12,
  },

  ...[
    ["15KTL", 15],
    ["17KTL", 17],
    ["20KTL", 20],
    ["22KTL", 22],
    ["25KTL", 25],
    ["30KTL", 30],
    ["33KTL", 33],
    ["36KTL", 36],
    ["40KTL", 40],
    ["50KTL", 50],
    ["60KTL", 60],
    ["70KTL", 70],
    ["75KTL", 75],
    ["100KTL", 100],
    ["110KTL", 110],
    ["250KTL", 250],
  ].map(([model, power]) => ({
    brand: "HOPEWIND" as const,
    model: `hopeSun ${model}`,
    systemType: "on-grid" as const,
    phase: "three-phase" as const,
    ratedPowerKW: power as number,
  })),

  {
    brand: "HOPEWIND",
    model: "HSHV 385K-G01",
    systemType: "on-grid",
    phase: "three-phase",
    ratedPowerKW: 385,
    notes: "High-voltage string inverter shown in the supplied catalogue.",
  },

  /* =========================================================
     GROWATT
     ========================================================= */

  {
    brand: "GROWATT",
    model: "SPF 2000TL HVM",
    systemType: "off-grid",
    phase: "single-phase",
    ratedPowerKW: 2,
    notes: "High-frequency off-grid inverter family; 2kW version shown.",
  },
  {
    brand: "GROWATT",
    model: "SPF 3000TL HVM",
    systemType: "off-grid",
    phase: "single-phase",
    ratedPowerKW: 3,
    notes: "High-frequency off-grid inverter family.",
  },
  {
    brand: "GROWATT",
    model: "SPF 5000TL HVM",
    systemType: "off-grid",
    phase: "single-phase",
    ratedPowerKW: 5,
    notes: "High-frequency off-grid inverter family; parallel operation is documented.",
  },
  {
    brand: "GROWATT",
    model: "SPF 5000TL HVM-P",
    systemType: "off-grid",
    phase: "single-phase",
    ratedPowerKW: 5,
    notes: "High-frequency off-grid inverter family with PV/grid/generator applications shown.",
  },
  {
    brand: "GROWATT",
    model: "SPF 3000~5000 ES",
    systemType: "off-grid",
    phase: "single-phase",
    ratedPowerRangeKW: [3, 5],
    notes: "Wide-PV-range family; supplied catalogue states it can work with or without battery.",
  },
  {
    brand: "GROWATT",
    model: "SPF 4~12KT HVM",
    systemType: "off-grid",
    phase: "single-phase",
    ratedPowerRangeKW: [4, 12],
    notes: "Low-frequency 230Vac output family.",
  },
  {
    brand: "GROWATT",
    model: "SPF 4000~12000T DVM",
    systemType: "off-grid",
    phase: "split-phase",
    ratedPowerRangeKW: [4, 12],
    notes: "Low-frequency 120/240Vac split-phase family.",
  },
  {
    brand: "GROWATT",
    model: "SPF 3000T HVM-G2",
    systemType: "off-grid",
    phase: "single-phase",
    ratedPowerKW: 3,
    notes: "Low-frequency 230Vac second-generation model.",
  },
  {
    brand: "GROWATT",
    model: "SPF 6000~12000T DVM-MPV",
    systemType: "off-grid",
    phase: "split-phase",
    ratedPowerRangeKW: [6, 12],
    notes: "Low-frequency 120/240Vac split-phase family with MPV.",
  },
  {
    brand: "GROWATT",
    model: "SPF 3500~5000 US",
    systemType: "off-grid",
    phase: "single-phase",
    ratedPowerRangeKW: [3.5, 5],
    notes: "US-market family shown in the supplied catalogue; do not recommend for Egypt without confirming applicability.",
  },
];

export const DESUN_INVERTER_BRANDS: InverterBrand[] = [
  "SHINEGIANT",
  "HOPEWIND",
  "GROWATT",
];

/**
 * Returns catalog items that can cover a preliminary inverter requirement.
 * This is intentionally conservative: final selection must also check
 * phase, voltage, MPPT range/current, PV sizing, battery compatibility,
 * surge/start current and site requirements.
 */
export function findInverterOptions(
  requiredKW: number,
  systemType?: "on-grid" | "hybrid" | "off-grid",
  phase?: "single-phase" | "three-phase" | "split-phase" | null,
) {
  if (!Number.isFinite(requiredKW) || requiredKW <= 0) return [];

  const compatible = DESUN_INVERTER_CATALOG.filter(item => {
    const matchesType =
      !systemType ||
      item.systemType === systemType ||
      item.systemType === "mixed";

    if (!matchesType) return false;

    const matchesPhase =
      !phase ||
      item.phase === phase;

    if (!matchesPhase) return false;

    const minPower =
      item.ratedPowerKW ??
      item.ratedPowerRangeKW?.[0] ??
      Infinity;

    const maxPower =
      item.ratedPowerKW ??
      item.ratedPowerRangeKW?.[1] ??
      0;

    return maxPower >= requiredKW && Number.isFinite(minPower);
  });

  if (!compatible.length) return [];

  const getPower = (item: InverterCatalogItem) => ({
    min:
      item.ratedPowerKW ??
      item.ratedPowerRangeKW?.[0] ??
      Infinity,
    max:
      item.ratedPowerKW ??
      item.ratedPowerRangeKW?.[1] ??
      0,
  });

  const containsRequirement = (item: InverterCatalogItem) => {
    const { min, max } = getPower(item);
    return min <= requiredKW && requiredKW <= max;
  };

  const distanceScore = (item: InverterCatalogItem) => {
    const { min, max } = getPower(item);

    // Exact/range match is always preferred.
    if (min <= requiredKW && requiredKW <= max) return 0;

    // For an undersized lower bound, choose the smallest capacity above
    // the load. This is only a fallback when no range contains the load.
    return Math.max(0, min / requiredKW - 1);
  };

  /*
   * Critical rule:
   * If one or more catalog options actually contain the requested load,
   * return ONLY those close/in-range options. Do not append much larger
   * families just to fill the list.
   *
   * Example: 3 kW hybrid -> SG-IL3K~8K-P1EU is enough; do not add
   * 8–12 kW or 40–60 kW simply because they are technically larger.
   */
  const inRange = compatible
    .filter(containsRequirement)
    .sort((a, b) => {
      const aPower = getPower(a);
      const bPower = getPower(b);

      // Prefer the smallest maximum capacity that still covers the load.
      return aPower.max - bPower.max || aPower.min - bPower.min;
    });

  if (inRange.length > 0) {
    // Keep recommendations concise, with at most one model/family per brand.
    const selected: InverterCatalogItem[] = [];

    for (const brand of DESUN_INVERTER_BRANDS) {
      const brandMatch = inRange.find(item => item.brand === brand);
      if (brandMatch) selected.push(brandMatch);
    }

    return selected
      .sort((a, b) => distanceScore(a) - distanceScore(b))
      .slice(0, 3);
  }

  /*
   * No catalog item contains the requested load.
   * Fall back to the smallest valid option(s), but avoid recommending
   * extremely oversized models when a much closer model exists.
   */
  const sorted = [...compatible].sort((a, b) => {
    const scoreDiff = distanceScore(a) - distanceScore(b);
    if (scoreDiff !== 0) return scoreDiff;

    const aPower = getPower(a);
    const bPower = getPower(b);
    return aPower.min - bPower.min;
  });

  // Prefer options no more than 50% above the requested load.
  const reasonable = sorted.filter(item => {
    const { min } = getPower(item);
    return min <= requiredKW * 1.5;
  });

  const fallbackPool = reasonable.length ? reasonable : sorted.slice(0, 1);

  const selected: InverterCatalogItem[] = [];
  for (const brand of DESUN_INVERTER_BRANDS) {
    const brandMatch = fallbackPool.find(item => item.brand === brand);
    if (brandMatch) selected.push(brandMatch);
  }

  return (selected.length ? selected : fallbackPool)
    .sort((a, b) => distanceScore(a) - distanceScore(b))
    .slice(0, 3);
}
