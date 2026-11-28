/**
 * DESUN Load Estimator
 *
 * Converts natural-language appliance/load information into a
 * preliminary electrical load estimate for DESUN AI.
 *
 * IMPORTANT:
 * This is an estimation layer, not a final electrical design.
 * Actual input power should be taken from the appliance nameplate,
 * datasheet, measured load, or a verified model specification.
 */

export type LoadCategory =
  | "air-conditioner"
  | "refrigerator"
  | "freezer"
  | "water-heater"
  | "washing-machine"
  | "dishwasher"
  | "television"
  | "lighting"
  | "fan"
  | "pump"
  | "computer"
  | "router"
  | "microwave"
  | "oven"
  | "kettle"
  | "other";

export type EstimatedLoad = {
  category: LoadCategory;
  name: string;
  quantity: number;

  /**
   * Estimated running power per unit in watts.
   */
  wattsPerUnit: number;

  /**
   * Estimated running power for all units in watts.
   */
  totalWatts: number;

  /**
   * Optional appliance size extracted from the user's wording.
   */
  hp?: number | null;

  confidence: "estimated" | "user-specified";
};

export type LoadEstimateResult = {
  loads: EstimatedLoad[];

  totalRunningWatts: number;
  totalRunningKW: number;

  /**
   * Preliminary inverter load with a 20% sizing margin.
   */
  recommendedInverterKW: number;

  notes: string[];
};

/* =========================================================
   DEFAULT ESTIMATED RUNNING POWERS
========================================================= */

/**
 * These are intentionally conservative planning estimates.
 * They are NOT manufacturer specifications.
 */
const DEFAULT_POWER_WATTS: Record<LoadCategory, number> = {
  "air-conditioner": 1200,
  refrigerator: 180,
  freezer: 250,
  "water-heater": 2000,
  "washing-machine": 700,
  dishwasher: 1500,
  television: 120,
  lighting: 15,
  fan: 70,
  pump: 750,
  computer: 200,
  router: 15,
  microwave: 1200,
  oven: 2500,
  kettle: 2000,
  other: 500,
};

const DISPLAY_NAMES: Record<LoadCategory, string> = {
  "air-conditioner": "Air Conditioner",
  refrigerator: "Refrigerator",
  freezer: "Freezer",
  "water-heater": "Water Heater",
  "washing-machine": "Washing Machine",
  dishwasher: "Dishwasher",
  television: "Television",
  lighting: "Lighting",
  fan: "Fan",
  pump: "Water Pump",
  computer: "Computer",
  router: "Router",
  microwave: "Microwave",
  oven: "Electric Oven",
  kettle: "Electric Kettle",
  other: "Other Load",
};

/* =========================================================
   TEXT HELPERS
========================================================= */

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[ًٌٍَُِّْـ]/g, "")
    .replace(/[^a-z0-9\u0600-\u06ff\s.+-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function round(value: number, decimals = 2) {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

function positive(value: number | null | undefined) {
  return value !== null &&
    value !== undefined &&
    Number.isFinite(value) &&
    value > 0
    ? value
    : null;
}

function toArabicDigits(value: string) {
  return value
    .replace(/[٠-٩]/g, digit =>
      String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))
    )
    .replace(/[۰-۹]/g, digit =>
      String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
    );
}

/* =========================================================
   NUMBER EXTRACTION
========================================================= */

function extractNumber(text: string) {
  const normalized = toArabicDigits(text);

  const match = normalized.match(
    /(\d+(?:\.\d+)?)/
  );

  if (!match) return null;

  const value = Number(match[1]);

  return Number.isFinite(value) && value > 0
    ? value
    : null;
}

function extractQuantity(
  text: string,
  category?: LoadCategory
) {
  const q = normalize(text);

  /*
   * Quantity parsing must be tied to the appliance itself.
   * Never use an unrelated number from the same segment.
   *
   * Examples:
   *   "2 تكييفات 1.5 حصان" -> 2
   *   "تكييفين 1.5 حصان"    -> 2
   *   "10 لمبات"            -> 10
   *   "ثلاجة"               -> 1
   *   "ثلاجتين"             -> 2
   */

const quantityWords: Array<[number, string[]]> = [
  [1, [
    "one",
    "a",
    "an",
    "واحد",
    "واحده",
    "واحدة",
  ]],

  [2, [
    "two",
    "اتنين",
    "اثنين",
    "اثنان",
    "اتنان",
  ]],

  [3, [
    "three",
    "تلاته",
    "ثلاثه",
    "ثلاث",
  ]],

  [4, [
    "four",
    "اربعه",
    "اربع",
  ]],

  [5, [
    "five",
    "خمسه",
    "خمس",
  ]],

  [6, [
    "six",
    "سته",
    "ست",
  ]],

  [7, [
    "seven",
    "سبعه",
    "سبع",
  ]],

  [8, [
    "eight",
    "تمانيه",
    "ثمانيه",
    "ثمان",
  ]],

  [9, [
    "nine",
    "تسعه",
    "تسع",
  ]],

  [10, [
    "ten",
    "عشره",
    "عشرة",
    "عشر",
  ]],
];

  const formsByCategory: Record<LoadCategory, string[]> = {
    "air-conditioner": [
      "تكييفات",
      "تكييف",
      "مكيفات",
      "مكيف",
      "air conditioners",
      "air conditioner",
      "air conditioning",
      "horsepower air conditioners",
      "horsepower air conditioner",
      "hp air conditioners",
      "hp air conditioner",
      "ac",
      "a c",
    ],
    refrigerator: [
      "ثلاجات",
      "ثلاجه",
      "refrigerators",
      "refrigerator",
      "fridges",
      "fridge",
    ],
    freezer: [
      "فريزرات",
      "فريزر",
      "freezers",
      "freezer",
      "deep freezer",
    ],
    "water-heater": [
      "سخانات مياه",
      "سخانات",
      "سخان مياه",
      "سخان كهرباء",
      "سخان",
      "water heaters",
      "water heater",
      "electric heaters",
      "electric heater",
    ],
    "washing-machine": [
      "غسالات",
      "غساله",
      "washing machines",
      "washing machine",
      "washers",
      "washer",
    ],
    dishwasher: [
      "غسالات اطباق",
      "غسالات مواعين",
      "غساله اطباق",
      "غساله مواعين",
      "dishwashers",
      "dishwasher",
    ],
    television: [
      "تلفزيونات",
      "تلفزيون",
      "تليفزيونات",
      "تليفزيون",
      "شاشات",
      "شاشه",
      "televisions",
      "television",
      "tvs",
      "tv",
    ],
    lighting: [
      "لمبات",
      "لمبه",
      "اضاءه",
      "lights",
      "light",
      "light bulbs",
      "light bulb",
      "lighting",
    ],
    fan: [
      "مراوح",
      "مروحه",
      "fans",
      "fan",
    ],
    pump: [
      "موتورات مياه",
      "موتورات",
      "موتور مياه",
      "موتور",
      "مضخات",
      "مضخه",
      "طلمبات",
      "طلمبه",
      "water pumps",
      "water pump",
      "pumps",
      "pump",
    ],
    computer: [
      "كمبيوترات",
      "كمبيوتر",
      "لاب توبات",
      "لاب توب",
      "لابتوبات",
      "لابتوب",
      "computers",
      "laptops",
      "computer",
      "laptop",
    ],
    router: [
      "راوترات",
      "راوتر",
      "routers",
      "router",
      "wifi",
      "wi fi",
    ],
    microwave: [
      "ميكروويفات",
      "ميكروويف",
      "microwaves",
      "microwave",
    ],
    oven: [
      "افران كهرباء",
      "افران",
      "فرن كهرباء",
      "فرن كهربائي",
      "فرن",
      "electric ovens",
      "electric oven",
      "ovens",
      "oven",
    ],
    kettle: [
      "غلايات",
      "غلايه",
      "كاتلات",
      "كاتل",
      "kettles",
      "kettle",
    ],
    other: [],
  };

  const forms = (category ? formsByCategory[category] : [])
    .map(normalize)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  if (!forms.length) return 1;

  /*
   * Find the appliance occurrence inside this local segment.
   * We prefer the longest form so "air conditioners" is not reduced
   * to "ac" or another shorter match.
   */
  let applianceStart = -1;
  let applianceEnd = -1;

  for (const form of forms) {
    const index = q.indexOf(form);
    if (index !== -1) {
      applianceStart = index;
      applianceEnd = index + form.length;
      break;
    }
  }

  /*
   * Handle Arabic attached dual forms. We intentionally do NOT use \b
   * because JavaScript word boundaries are not reliable for Arabic text.
   */
  const attachedDuals: Record<LoadCategory, string[]> = {
    "air-conditioner": ["تكييفين", "مكيفين"],
    refrigerator: ["ثلاجتين"],
    freezer: ["فريزرين"],
    "water-heater": ["سخانين"],
    "washing-machine": ["غسالتين"],
    dishwasher: ["غسالتين"],
    television: ["شاشتين", "تلفزيونين", "تليفزيونين"],
    lighting: ["لمبتين"],
    fan: ["مروحتين"],
    pump: ["موتورين", "مضختين", "طلمبتين"],
    computer: ["كمبيوترين", "لابتوبين"],
    router: ["راوترين"],
    microwave: ["ميكروويفين"],
    oven: ["فرنين"],
    kettle: ["غلايتين", "كاتلين"],
    other: [],
  };

  for (const form of attachedDuals[category ?? "other"]) {
    if (q.includes(form)) return 2;
  }

  if (applianceStart === -1) {
    return 1;
  }

  const before = q.slice(0, applianceStart).trim();

  /*
   * Numeric quantity immediately before the appliance.
   * This deliberately checks ONLY the text immediately before the appliance,
   * so "1.5 حصان" can never become the quantity.
   */
const numericBefore = before.match(/(\d+(?:\.\d+)?)\s*$/);

if (numericBefore) {
  const value = Number(numericBefore[1]);

  // Decimal numbers such as 1.5 HP are appliance specifications,
  // not quantities.
  if (
    Number.isFinite(value) &&
    value > 0 &&
    Number.isInteger(value)
  ) {
    return Math.max(1, Math.round(value));
  }
}

  /*
   * Arabic quantity word immediately before the appliance.
   */
  const previousWords = before
  .split(/\s+/)
  .filter(Boolean)
  .slice(-6);

for (const [value, words] of quantityWords) {
  const normalizedCandidates = words.map(normalize);

  if (
    previousWords.some(word =>
      normalizedCandidates.includes(normalize(word))
    )
  ) {
    return value;
  }
}

  /*
   * Common plural forms without an explicit number mean one appliance
   * unless the user used an attached dual form handled above.
   */
  return 1;
}

/* =========================================================
   APPLIANCE DETECTION
========================================================= */

type ApplianceRule = {
  category: LoadCategory;
  patterns: string[];
};

const APPLIANCE_RULES: ApplianceRule[] = [
  {
    category: "air-conditioner",
    patterns: [
      "تكييف",
      "تكييفات",
      "تكييف هواء",
      "مكيف",
      "مكيفات",
      "air conditioner",
      "air conditioning",
      "horsepower air conditioners",
      "horsepower air conditioner",
      "hp air conditioners",
      "hp air conditioner",
      "ac",
      "a c",
    ],
  },
  {
    category: "refrigerator",
    patterns: [
      "ثلاجه",
      "ثلاجة",
      "ثلاجات",
      "refrigerator",
      "fridge",
    ],
  },
  {
    category: "freezer",
    patterns: [
      "فريزر",
      "freezer",
      "deep freezer",
    ],
  },
  {
    category: "water-heater",
    patterns: [
      "سخان",
      "سخان مياه",
      "سخان كهرباء",
      "water heater",
      "electric heater",
    ],
  },
  {
    category: "washing-machine",
    patterns: [
      "غساله",
      "غسالة",
      "غسالات",
      "washing machine",
      "washer",
    ],
  },
  {
    category: "dishwasher",
    patterns: [
      "غساله اطباق",
      "غسالة اطباق",
      "غساله مواعين",
      "غسالة مواعين",
      "dishwasher",
    ],
  },
  {
    category: "television",
    patterns: [
      "تلفزيون",
      "تليفزيون",
      "شاشه",
      "شاشة",
      "tv",
      "television",
    ],
  },
  {
    category: "lighting",
    patterns: [
      "لمبه",
      "لمبة",
      "لمبات",
      "لمبات",
      "اضاءه",
      "إضاءة",
      "lighting",
      "light",
      "lights",
      "light bulbs",
      "light bulb",
    ],
  },
  {
    category: "fan",
    patterns: [
      "مروحه",
      "مروحة",
      "مراوح",
      "fan",
      "fans",
    ],
  },
  {
    category: "pump",
    patterns: [
      "موتور مياه",
      "موتور",
      "مضخه",
      "مضخة",
      "طلمبه",
      "طلمبة",
      "water pump",
      "pump",
    ],
  },
  {
    category: "computer",
    patterns: [
      "كمبيوتر",
      "لاب توب",
      "لابتوب",
      "computer",
      "laptop",
    ],
  },
  {
    category: "router",
    patterns: [
      "راوتر",
      "router",
      "wifi",
      "wi fi",
    ],
  },
  {
    category: "microwave",
    patterns: [
      "ميكروويف",
      "microwave",
    ],
  },
  {
    category: "oven",
    patterns: [
      "فرن كهرباء",
      "فرن كهربائي",
      "electric oven",
      "oven",
    ],
  },
  {
    category: "kettle",
    patterns: [
      "غلايه",
      "غلاية",
      "كاتل",
      "kettle",
    ],
  },
];

/* =========================================================
   POWER / HP EXTRACTION
========================================================= */

function extractExplicitWatts(text: string) {
  const normalized = toArabicDigits(text);

  const match = normalized.match(
    /(\d+(?:\.\d+)?)\s*(?:w|watt|watts|وات|واط)\b/i
  );

  if (!match) return null;

  const watts = Number(match[1]);

  return positive(watts);
}

function extractExplicitKW(text: string) {
  const normalized = toArabicDigits(text);

  const match = normalized.match(
    /(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات)\b/i
  );

  if (!match) return null;

  const kw = Number(match[1]);

  return positive(kw);
}

function extractHP(text: string) {
  const normalized = toArabicDigits(text);

  const match = normalized.match(
    /(\d+(?:\.\d+)?)\s*(?:hp|horsepower|حصان)\b/i
  );

  if (!match) return null;

  const hp = Number(match[1]);

  return positive(hp);
}

/**
 * A rough planning estimate for common AC horsepower ratings.
 *
 * This is NOT a conversion of mechanical HP into electrical input power.
 * It represents an approximate electrical running-power assumption for
 * preliminary sizing only.
 */
function estimateACPowerFromHP(hp: number | null) {
  if (hp === null) {
    return DEFAULT_POWER_WATTS["air-conditioner"];
  }

  if (hp <= 1) return 850;
  if (hp <= 1.25) return 1000;
  if (hp <= 1.5) return 1200;
  if (hp <= 2) return 1700;
  if (hp <= 2.25) return 1900;
  if (hp <= 2.5) return 2200;
  if (hp <= 3) return 2800;

  return Math.round(hp * 950);
}

/* =========================================================
   FIND APPLIANCES IN TEXT
========================================================= */

function findRule(text: string): ApplianceRule | null {
  const q = normalize(text);

  let best: ApplianceRule | null = null;
  let bestLength = 0;

  for (const rule of APPLIANCE_RULES) {
    for (const pattern of rule.patterns) {
      const p = normalize(pattern);

      if (q.includes(p) && p.length > bestLength) {
        best = rule;
        bestLength = p.length;
      }
    }
  }

  return best;
}

/**
 * Estimate one appliance mention.
 *
 * This intentionally looks at a local segment around the appliance
 * rather than trying to parse the entire sentence as one load.
 */
function estimateMention(
  segment: string,
  category: LoadCategory
): EstimatedLoad {
  const quantity = extractQuantity(segment, category);

  const explicitWatts =
    extractExplicitWatts(segment);

  const explicitKW =
    extractExplicitKW(segment);

  const hp =
    category === "air-conditioner"
      ? extractHP(segment)
      : null;

  let wattsPerUnit: number;
  let confidence: EstimatedLoad["confidence"];

  if (explicitWatts !== null) {
    wattsPerUnit = explicitWatts;
    confidence = "user-specified";
  } else if (explicitKW !== null) {
    wattsPerUnit = explicitKW * 1000;
    confidence = "user-specified";
  } else if (
    category === "air-conditioner" &&
    hp !== null
  ) {
    wattsPerUnit =
      estimateACPowerFromHP(hp);
    confidence = "estimated";
  } else {
    wattsPerUnit =
      DEFAULT_POWER_WATTS[category];
    confidence = "estimated";
  }

  return {
    category,
    name: DISPLAY_NAMES[category],
    quantity,
    wattsPerUnit: Math.round(wattsPerUnit),
    totalWatts: Math.round(
      wattsPerUnit * quantity
    ),
    hp,
    confidence,
  };
}

/* =========================================================
   PARSE LOADS
========================================================= */

export function estimateLoadsFromText(
  text: string
): LoadEstimateResult {
  const normalized = normalize(text);

  const loads: EstimatedLoad[] = [];

  /*
   * Search each appliance type independently.
   * We avoid adding the same category twice unless the user
   * explicitly mentions different power ratings.
   */
  for (const rule of APPLIANCE_RULES) {
    const positions: number[] = [];

    for (const pattern of rule.patterns) {
      const p = normalize(pattern);
      let start = 0;

      while (true) {
        const index =
          normalized.indexOf(p, start);

        if (index === -1) break;

        positions.push(index);
        start = index + p.length;
      }
    }

    if (!positions.length) continue;

    /*
     * Use the first/strongest occurrence for this category.
     * A later explicit wattage/HP in the same local sentence
     * can still be captured.
     */
    const position = Math.min(...positions);

    const segmentStart =
      Math.max(0, position - 35);

    const segmentEnd =
      Math.min(
        normalized.length,
        position + 70
      );

    const segment =
      normalized.slice(
        segmentStart,
        segmentEnd
      );

    loads.push(
      estimateMention(
        segment,
        rule.category
      )
    );
  }

  const totalRunningWatts =
    loads.reduce(
      (sum, load) =>
        sum + load.totalWatts,
      0
    );

  const totalRunningKW =
    totalRunningWatts / 1000;

  const recommendedInverterKW =
    totalRunningKW > 0
      ? round(totalRunningKW * 1.20)
      : 0;

  const notes: string[] = [];

  if (!loads.length) {
    notes.push(
      "No recognizable appliance was found in the provided text."
    );
  }

  if (
    loads.some(
      load =>
        load.confidence === "estimated"
    )
  ) {
    notes.push(
      "Some appliance powers are preliminary estimates. Use nameplate/datasheet values for final sizing."
    );
  }

  if (
    loads.some(
      load =>
        load.category ===
        "air-conditioner"
    )
  ) {
    notes.push(
      "AC running power varies by model, inverter technology, temperature, and operating conditions. Starting/surge behavior also needs separate consideration."
    );
  }

  if (totalRunningKW > 0) {
    notes.push(
      "The inverter estimate includes a preliminary 20% running-load margin; final selection must account for surge/start-up current and equipment specifications."
    );
  }

  return {
    loads,
    totalRunningWatts:
      Math.round(totalRunningWatts),
    totalRunningKW:
      round(totalRunningKW),
    recommendedInverterKW,
    notes,
  };
}

/* =========================================================
   DIRECT LOAD CALCULATION API
========================================================= */

export function calculateLoad(
  category: LoadCategory,
  quantity = 1,
  wattsPerUnit?: number
): EstimatedLoad {
  const safeQuantity =
    Math.max(1, Math.round(quantity));

  const watts =
    positive(wattsPerUnit) ??
    DEFAULT_POWER_WATTS[category];

  return {
    category,
    name: DISPLAY_NAMES[category],
    quantity: safeQuantity,
    wattsPerUnit: Math.round(watts),
    totalWatts:
      Math.round(watts) * safeQuantity,
    hp: null,
    confidence:
      wattsPerUnit !== undefined
        ? "user-specified"
        : "estimated",
  };
}

export function calculateTotalLoad(
  loads: EstimatedLoad[]
) {
  const totalWatts =
    loads.reduce(
      (sum, load) =>
        sum + load.totalWatts,
      0
    );

  return {
    totalWatts,
    totalKW: round(
      totalWatts / 1000
    ),
    recommendedInverterKW:
      totalWatts > 0
        ? round(
            (totalWatts / 1000) *
              1.20
          )
        : 0,
  };
}

/* =========================================================
   FRIENDLY SUMMARY
========================================================= */

export function formatLoadEstimate(
  result: LoadEstimateResult,
  arabic = true
) {
  if (!result.loads.length) {
    return arabic
      ? "مش قدرت أحدد أجهزة واضحة من السؤال. اكتب أسماء الأجهزة وقدرتها أو عددها."
      : "I could not identify clear appliances from the question. Provide the appliance names and their power or quantities.";
  }

  const lines = result.loads.map(
    load =>
      arabic
        ? `• ${load.quantity} × ${load.name} ≈ ${load.totalWatts} W`
        : `• ${load.quantity} × ${load.name} ≈ ${load.totalWatts} W`
  );

  if (arabic) {
    return `قدرة الأحمال التشغيلية التقديرية:

${lines.join("\n")}

إجمالي الحمل التشغيلي ≈ **${result.totalRunningKW} kW**
وحجم الـinverter المبدئي ≈ **${result.recommendedInverterKW} kW**

ده تقدير مبدئي؛ القدرة الفعلية لازم تتراجع من الـnameplate أو datasheet لكل جهاز.`;
  }

  return `Estimated running loads:

${lines.join("\n")}

Total running load ≈ **${result.totalRunningKW} kW**
Preliminary inverter size ≈ **${result.recommendedInverterKW} kW**

This is a preliminary estimate; actual appliance input power should be checked from each nameplate or datasheet.`;
}
