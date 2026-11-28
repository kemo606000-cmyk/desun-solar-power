import { COMPANY, PROJECTS, SOLUTIONS } from "./data";
import { KNOWLEDGE, type KnowledgeEntry } from "./aiKnowledge";
import {
  calculateSolarSizing,
  type SolarSystemType,
} from "./solarSizing";
import {
  estimateLoadsFromText,
  formatLoadEstimate,
} from "./loadEstimator";
import {
  findInverterOptions,
} from "./inverterCatalog";

export type ChatTurn = {
  role: "user" | "assistant";
  text: string;
};

/* =========================================================
   BASIC TEXT HELPERS
========================================================= */

const normalize = (v: string) =>
  v
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[ًٌٍَُِّْـ]/g, "")
    .replace(/[^a-z0-9\u0600-\u06ff\s+-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const arabic = (v: string) => /[\u0600-\u06ff]/.test(v);

const has = (q: string, value: string) =>
  q.includes(normalize(value));

const words = (text: string) =>
  normalize(text)
    .split(" ")
    .filter(word => word.length >= 3);

/*
 * Lightweight semantic/fuzzy matching.
 * This is intentionally local and dependency-free: it helps with
 * typos and unseen wording without requiring a hard-coded phrase for
 * every customer sentence.
 */
function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);

  for (let i = 1; i <= a.length; i++) {
    const current = [i];

    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        current[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }

    for (let j = 0; j <= b.length; j++) {
      prev[j] = current[j];
    }
  }

  return prev[b.length];
}

function fuzzyTokenMatch(a: string, b: string): boolean {
  if (!a || !b) return false;
  if (a === b) return true;

  const minLength = Math.min(a.length, b.length);
  const maxLength = Math.max(a.length, b.length);

  if (minLength < 4) return false;
  if (a.includes(b) || b.includes(a)) return true;

  const distance = editDistance(a, b);

  if (maxLength <= 5) return distance <= 1;
  if (maxLength <= 8) return distance <= 2;

  return distance <= 2 || distance / maxLength <= 0.28;
}

function fuzzyOverlap(questionWords: string[], candidateWords: string[]) {
  let matched = 0;

  for (const qWord of questionWords) {
    if (qWord.length < 4) continue;

    if (candidateWords.some(cWord => fuzzyTokenMatch(qWord, cWord))) {
      matched++;
    }
  }

  return matched;
}

function buildKnowledgeQuery(
  question: string,
  history: ChatTurn[]
): string {
  const currentWords = words(question);

  /*
   * Very short follow-ups such as "والبطارية؟", "طب السعر؟",
   * "طيب كام؟" need the previous user context to be meaningful.
   */
  if (currentWords.length <= 3) {
    const previous = history
      .filter(turn => turn.role === "user")
      .slice(-2)
      .map(turn => turn.text)
      .join(" ");

    return `${previous} ${question}`.trim();
  }

  return question;
}

/* =========================================================
   KNOWLEDGE RETRIEVAL
========================================================= */

type KnowledgeHit = {
  entry: KnowledgeEntry;
  score: number;
};

function scoreKnowledge(
  question: string,
  entry: KnowledgeEntry
): number {
  const q = normalize(question);

  if (!q) return 0;

  let score = 0;

  /* ---------- Exact / phrase patterns ---------- */
  for (const pattern of entry.patterns ?? []) {
    const p = normalize(pattern);
    if (!p) continue;

    if (q === p) {
      score += 220;
      continue;
    }

    if (q.includes(p)) {
      const patternWords = p.split(" ").filter(Boolean);
      if (patternWords.length >= 4) score += 55;
      else if (patternWords.length === 3) score += 40;
      else if (patternWords.length === 2) score += 25;
      else score += 10;
    }
  }

  /* ---------- Canonical question matching ----------
     The generated KB contains questionAr/questionEn. These are
     much stronger intent signals than generic topic words. */
  const canonicalQuestions = [
    entry.questionAr,
    entry.questionEn,
  ]
    .filter(Boolean)
    .map(value => normalize(value as string));

  for (const cq of canonicalQuestions) {
    if (!cq) continue;

    if (q === cq) {
      score += 260;
    } else {
      const qWords = new Set(words(q));
      const cWords = words(cq).filter(word => word.length >= 3);
      const overlap = cWords.filter(word => qWords.has(word)).length;

      if (cWords.length > 0) {
        const ratio = overlap / cWords.length;
        if (ratio >= 0.75) score += 80;
        else if (ratio >= 0.55) score += 55;
        else if (ratio >= 0.40) score += 30;
      }
    }
  }

  /* ---------- Keywords ---------- */
  const questionWords = new Set(words(q));
  const keywords = [
    ...(entry.keywordsEn ?? []),
    ...(entry.keywordsAr ?? []),
  ];

  for (const keyword of keywords) {
    const k = normalize(keyword);
    if (!k || k.length < 3) continue;

    if (k.includes(" ")) {
      if (q.includes(k)) score += 15;
    } else if (questionWords.has(k)) {
      score += 4;
    }
  }

  /* ---------- Intent-aware boosts ---------- */
  const isComparison =
    has(q, "فرق") ||
    has(q, "الفرق") ||
    has(q, "مقارنة") ||
    has(q, "compare") ||
    has(q, "difference") ||
    has(q, "vs") ||
    has(q, "versus");

  const isOnGrid =
    has(q, "on grid") ||
    has(q, "on-grid") ||
    has(q, "ongrid") ||
    has(q, "اون جريد") ||
    has(q, "اونجريد");

  const isBattery =
    has(q, "بطاريه") ||
    has(q, "بطارية") ||
    has(q, "بطاريات") ||
    has(q, "battery") ||
    has(q, "batteries");

  const isBatteryNeedQuestion =
    isOnGrid &&
    isBattery &&
    (
      has(q, "محتاج") ||
      has(q, "يحتاج") ||
      has(q, "لازم") ||
      has(q, "هل لازم") ||
      has(q, "هل يحتاج") ||
      has(q, "هل محتاج") ||
      has(q, "need") ||
      has(q, "requires") ||
      has(q, "require")
    );

  const entryIntentText = normalize(
    [
      entry.id,
      entry.questionAr,
      entry.questionEn,
      ...(entry.patterns ?? []),
    ]
      .filter(Boolean)
      .join(" ")
  );

  if (isComparison) {
    if (
      entryIntentText.includes("فرق") ||
      entryIntentText.includes("مقارن") ||
      entryIntentText.includes("difference") ||
      entryIntentText.includes("compare") ||
      entryIntentText.includes(" vs ")
    ) {
      score += 120;
    }
  }

  if (isBatteryNeedQuestion) {
    if (
      entry.id === "battery_ongrid" ||
      entry.id === "ongrid_deep_2"
    ) {
      score += 150;
    } else if (
      entryIntentText.includes("do i need battery") ||
      entryIntentText.includes("هل الاون جريد يحتاج بطاري") ||
      entryIntentText.includes("هل اون جريد يحتاج بطاري") ||
      entryIntentText.includes("battery with on grid")
    ) {
      score += 80;
    } else if (entry.id === "on_grid") {
      score -= 25;
    }
  }

  /* ---------- Generic semantic-ish overlap ---------- */
  const searchableText = normalize(
    [
      ...(entry.patterns ?? []),
      ...(entry.keywordsEn ?? []),
      ...(entry.keywordsAr ?? []),
      entry.answerEn,
      entry.answerAr,
    ].join(" ")
  );

  for (const word of questionWords) {
    if (word.length < 4) continue;
    if (searchableText.includes(word)) score += 1;
  }

  /*
   * Fuzzy semantic overlap:
   * catches natural variations and common spelling mistakes without
   * requiring an exact pattern entry in the knowledge base.
   */
  const searchableWords = words(searchableText);
  const fuzzyMatches = fuzzyOverlap(
    Array.from(questionWords),
    searchableWords
  );

  score += Math.min(fuzzyMatches * 3, 24);

  return score;
}

function retrieveKnowledge(
  question: string,
  history: ChatTurn[] = [],
  limit = 5
): KnowledgeHit[] {
  const query = buildKnowledgeQuery(question, history);

  return KNOWLEDGE
    .map(entry => ({
      entry,
      score: scoreKnowledge(query, entry),
    }))
    .filter(hit => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/* =========================================================
   PROJECT MATCHING
========================================================= */

function projectMatch(question: string) {
  const q = normalize(question);

  return PROJECTS.find(project =>
    [
      project.name,
      project.solution,
      project.location,
      project.sector,
      ...(project.filterTags || []),
    ].some(value =>
      q.includes(normalize(value))
    )
  );
}

/* =========================================================
   SOLUTION MATCHING
========================================================= */

function solutionMatch(question: string) {
  const q = normalize(question);

  let bestSolution: any = null;
  let highestScore = 0;

  for (const solution of SOLUTIONS) {
    const text = normalize(
      [
        solution.title,
        solution.short,
        solution.category,
        solution.tagline,
        solution.overview,
        ...(solution.benefits || []),
        ...(solution.applications || []),
      ].join(" ")
    );

    let score = 0;

    for (const word of words(q)) {
      if (word.length >= 4 && text.includes(word)) {
        score++;
      }
    }

    if (score > highestScore) {
      highestScore = score;
      bestSolution = solution;
    }
  }

  return highestScore >= 2
    ? bestSolution
    : null;
}

/* =========================================================
   CONVERSATION CONTEXT
========================================================= */

function getPreviousUserText(history: ChatTurn[]) {
  return history
    .filter(turn => turn.role === "user")
    .slice(-4)
    .map(turn => normalize(turn.text))
    .join(" ");
}

function detectSystemType(text: string) {
  const q = normalize(text);

  if (
    has(q, "on-grid") ||
    has(q, "ongrid") ||
    has(q, "on grid")
  ) {
    return "on-grid";
  }

  if (
    has(q, "off-grid") ||
    has(q, "offgrid") ||
    has(q, "off grid")
  ) {
    return "off-grid";
  }

  if (
    has(q, "hybrid") ||
    has(q, "هايبرد")
  ) {
    return "hybrid";
  }

  return null;
}

type InverterPhase = "single-phase" | "three-phase" | "split-phase";

function detectPhase(text: string): InverterPhase | null {
  const q = normalize(text);

  if (
    has(q, "single-phase") ||
    has(q, "single phase") ||
    has(q, "singlephase") ||
    q === "single" ||
    q === "1 phase" ||
    q === "1 فاز" ||
    has(q, "احادي فاز") ||
    has(q, "فاز واحد") ||
    has(q, "فازه واحده") ||
    has(q, "فازة واحدة") ||
    has(q, "فازه واحد") ||
    has(q, "فازة واحد") ||
    has(q, "طور واحد")
  ) {
    return "single-phase";
  }

  if (
    has(q, "three-phase") ||
    has(q, "three phase") ||
    has(q, "threephase") ||
    q === "three" ||
    q === "3 phase" ||
    q === "3 فاز" ||
    has(q, "ثلاثي فاز") ||
    has(q, "ثلاث فازات") ||
    has(q, "ثلاثه فاز") ||
    has(q, "ثلاثة فاز") ||
    has(q, "ثلاثي الفاز")
  ) {
    return "three-phase";
  }

  if (
    has(q, "split-phase") ||
    has(q, "split phase") ||
    has(q, "splitphase") ||
    has(q, "سبليت فاز") ||
    has(q, "سبليت فايز")
  ) {
    return "split-phase";
  }

  return null;
}

function getLatestPhaseContext(history: ChatTurn[]) {
  const userTurns = history.filter(turn => turn.role === "user");

  for (let i = userTurns.length - 1; i >= 0; i--) {
    const phase = detectPhase(userTurns[i].text);
    if (phase) {
      return phase;
    }
  }

  return null;
}

/* =========================================================
   CONTEXT-AWARE "I DON'T KNOW" REPLIES
========================================================= */

function getLatestAssistantText(history: ChatTurn[]) {
  const assistantTurns = history.filter(turn => turn.role === "assistant");

  return assistantTurns.length
    ? assistantTurns[assistantTurns.length - 1].text
    : "";
}

function isUnknownReply(question: string) {
  const q = normalize(question);

  return (
    q === "مش عارف" ||
    q === "مش عارفه" ||
    q === "مش عارفه" ||
    q === "معرفش" ||
    q === "ماعرفش" ||
    q === "مش متاكد" ||
    q === "مش متأكد" ||
    q === "مش متاكده" ||
    q === "مش متأكده" ||
    q === "لا اعرف" ||
    q === "لا أعلم" ||
    q === "i dont know" ||
    q === "i don't know" ||
    q === "not sure" ||
    q === "unknown"
  );
}

function unknownReplyAnswer(
  question: string,
  history: ChatTurn[]
) {
  if (!isUnknownReply(question)) return null;

  const lastAssistant = normalize(getLatestAssistantText(history));

  if (!lastAssistant) return null;

  /*
   * Important: "I don't know" is interpreted from the previous
   * assistant question, not as a global trigger. This prevents
   * unrelated "I don't know" replies from receiving the same answer.
   */

  if (
    has(lastAssistant, "single-phase") ||
    has(lastAssistant, "single phase") ||
    has(lastAssistant, "three-phase") ||
    has(lastAssistant, "three phase") ||
    has(lastAssistant, "نوع الكهرباء") ||
    has(lastAssistant, "نوع الكهربة") ||
    has(lastAssistant, "الـphase")
  ) {
    return arabic(question)
      ? "ولا يهمك 👍 تقدر تعرف نوع الكهرباء من عداد أو لوحة الكهرباء أو من بيانات العداد. لو عندك **Single-phase** هختار لك موديلات Single-phase، ولو **Three-phase** هختار موديلات Three-phase. لو مش متأكد، ابعتلي صورة العداد أو لوحة الكهرباء وأنا أساعدك تحدده."
      : "No problem 👍 You can usually find the electrical phase from the meter, electrical panel, or its specifications. If it is **Single-phase**, I’ll select Single-phase models; if it is **Three-phase**, I’ll select Three-phase models. If you’re still unsure, send me a photo of the meter or electrical panel and I can help you identify it.";
  }

  if (
    has(lastAssistant, "كام ساعة") ||
    has(lastAssistant, "كم ساعة") ||
    has(lastAssistant, "how many hours") ||
    has(lastAssistant, "how long") ||
    has(lastAssistant, "مدة") ||
    has(lastAssistant, "ساعات")
  ) {
    return arabic(question)
      ? "ولا يهمك 👍 لو مش عارف مدة الانقطاع بالضبط، قولي تقريبًا الانقطاع عندك بيستمر قد إيه عادةً، أو أقدر أحسب لك أكثر من سيناريو مثل 2 و5 و10 ساعات عشان تقارن احتياج البطارية."
      : "No problem 👍 If you don’t know the exact outage duration, tell me roughly how long outages usually last, or I can calculate a few scenarios such as 2, 5, and 10 hours so you can compare the battery requirement.";
  }

  if (
    has(lastAssistant, "single-phase ولا three-phase") ||
    has(lastAssistant, "single phase or three phase") ||
    has(lastAssistant, "نوع النظام") ||
    has(lastAssistant, "system type") ||
    has(lastAssistant, "on-grid") ||
    has(lastAssistant, "hybrid") ||
    has(lastAssistant, "off-grid")
  ) {
    return arabic(question)
      ? "ولا يهمك 👍 لو مش عارف نوع النظام، قولي هدفك من الطاقة الشمسية: تقليل فاتورة الكهرباء، تشغيل الأحمال أثناء انقطاع الكهرباء، ولا نظام مستقل عن الشبكة؟ وبناءً على هدفك أشرح لك النوع المناسب."
      : "No problem 👍 If you don’t know the system type, tell me your goal: reduce the electricity bill, keep loads running during outages, or operate independently from the grid. Then I can explain which system type fits that goal.";
  }

  if (
    has(lastAssistant, "نوع المشروع") ||
    has(lastAssistant, "project type")
  ) {
    return arabic(question)
      ? "ولا يهمك 👍 قولي بس المشروع عبارة عن إيه تقريبًا، مثل منزل، فيلا، مصنع، مزرعة أو محل، ولو مش متأكد من التصنيف ممكن توصف لي المكان وأنا أساعدك."
      : "No problem 👍 Just tell me what the project is roughly, such as a home, villa, factory, farm, or shop. If you’re unsure of the category, describe the site and I’ll help you identify it.";
  }

  return arabic(question)
    ? "ولا يهمك 👍 قولي إيه المعلومة اللي مش متأكد منها، وأنا أوضحها لك خطوة بخطوة."
    : "No problem 👍 Tell me which part you’re unsure about, and I’ll explain it step by step.";
}

/* =========================================================
   CONTEXT-AWARE FOLLOW UPS
========================================================= */

function contextAnswer(
  question: string,
  history: ChatTurn[]
) {
  const q = normalize(question);
  const previous = getPreviousUserText(history);

  if (!previous) return null;

  const systemType =
    detectSystemType(previous) ||
    detectSystemType(q);

  /* -------------------------------------------------------
     ELECTRICITY OUTAGE / BACKUP
  ------------------------------------------------------- */

  if (
    has(q, "الكهرباء قطعت") ||
    has(q, "الكهربا قطعت") ||
    has(q, "النور قطع") ||
    has(q, "الكهرباء تفصل") ||
    has(q, "لو الكهرباء قطعت") ||
    has(q, "وقت انقطاع الكهرباء") ||
    has(q, "انقطاع الكهرباء") ||
    has(q, "power outage") ||
    has(q, "electricity outage") ||
    has(q, "backup")
  ) {
    if (
      systemType === "on-grid" ||
      has(previous, "on-grid") ||
      has(previous, "ongrid") ||
      has(previous, "اون جريد")
    ) {
      return arabic(question)
        ? "لو النظام On-Grid فقط، عند انقطاع كهرباء الشبكة النظام عادةً بيفصل عن الشبكة لأسباب أمان، وبالتالي مش هيشغل التكييفات أو أحمال البيت أثناء الانقطاع. لو محتاج الأحمال تفضل شغالة وقت القطع، لازم نظام يسمح بالـBackup مثل Hybrid مع بطارية، مع تحديد الأحمال اللي مطلوب تشغيلها."
        : "If the system is On-Grid only, it normally shuts down when the utility grid goes out for safety. So it will not keep your AC units or home loads running during the outage. If you need backup power, you need a backup-capable system such as Hybrid with batteries, with the backed-up loads defined.";
    }

    return arabic(question)
      ? "أيوه ممكن النظام يشغل أحمال البيت أثناء انقطاع الكهرباء، لكن مش أي نظام شمسي. الـOn-Grid فقط لا يستمر عادةً أثناء انقطاع الشبكة. لو عايز التكييفات أو أحمال معينة تشتغل وقت القطع، محتاج نظام Backup مثل Hybrid مع بطاريات، والحجم يعتمد على الأحمال ومدة التشغيل المطلوبة."
      : "Yes, solar can power home loads during an outage, but not every solar system can do that. A standard On-Grid system normally shuts down when the grid is unavailable. For backup operation, a system such as Hybrid with batteries is required, and sizing depends on the loads and required backup duration.";
  }

  /* -------------------------------------------------------
     BATTERY FOLLOW-UP
  ------------------------------------------------------- */

  if (
    has(q, "بطارية") ||
    has(q, "بطاريات") ||
    has(q, "battery") ||
    has(q, "batteries") ||
    has(q, "storage")
  ) {
    if (
      has(previous, "بيت") ||
      has(previous, "منزل") ||
      has(previous, "فاتوره") ||
      has(previous, "5000") ||
      has(previous, "تكييف") ||
      has(previous, "سخان")
    ) {
      return arabic(question)
        ? "لو هدفك الأساسي تقليل فاتورة الكهرباء، البطارية مش شرط تكون موجودة. لكن لو هدفك كمان إن التكييفات أو أحمال معينة تفضل شغالة وقت انقطاع الكهرباء، هنا البطارية ونظام الـBackup بيبقوا مهمين. حجم البطارية يتحدد حسب الأحمال اللي عايز تشغلها ومدة التشغيل أثناء الانقطاع."
        : "If your main goal is reducing the electricity bill, batteries are not necessarily required. But if you also want AC units or selected loads to keep running during outages, battery storage and a backup-capable system become important. Battery size depends on the loads and required backup duration.";
    }
  }

  /* -------------------------------------------------------
     PRICE / COST FOLLOW-UP
  ------------------------------------------------------- */

  if (
    has(q, "سعر") ||
    has(q, "تكلفه") ||
    has(q, "تكلفة") ||
    has(q, "price") ||
    has(q, "cost")
  ) {
    if (
      has(previous, "مصنع") ||
      has(previous, "factory")
    ) {
      return arabic(question)
        ? "تسعير نظام المصنع محتاج بيانات أكتر من مجرد نوع المشروع، أهمها الاستهلاك أو Load Profile، ساعات التشغيل، الأحمال، مساحة التركيب، وهل مطلوب Backup. بعد البيانات دي ممكن تحديد النظام والسعة ثم التسعير."
        : "Factory system pricing needs more than the project type. Important inputs include consumption or the load profile, operating hours, loads, installation area, and whether backup is required. The system size and pricing can then be determined.";
    }
  }

  /* -------------------------------------------------------
     SIZE / KW FOLLOW-UP
  ------------------------------------------------------- */

  if (
    has(q, "كام كيلو") ||
    has(q, "كم كيلو") ||
    has(q, "حجم النظام") ||
    has(q, "سعه النظام") ||
    has(q, "capacity") ||
    has(q, "kw")
  ) {
    if (
      has(previous, "5000") ||
      has(previous, "فاتوره") ||
      has(previous, "فاتورة") ||
      has(previous, "تكييف") ||
      has(previous, "سخان")
    ) {
      return arabic(question)
        ? "الفاتورة الشهرية لوحدها مش كفاية عشان أحدد الـkW بدقة. نحتاج استهلاك الكهرباء بالكيلووات ساعة (kWh) ويفضل فواتير آخر 6–12 شهر، بالإضافة للأحمال وساعات تشغيل التكييف والسخان. بعدها نقدر نحدد السعة بشكل أدق."
        : "A monthly bill alone is not enough to accurately determine the required kW. We need electricity consumption in kWh, preferably from the last 6–12 months of bills, plus the loads and operating hours of the AC and water heater. Then the system size can be estimated more accurately.";
    }
  }

  return null;
}

/* =========================================================
   CONVERSATIONAL INTENT + ENTITY UNDERSTANDING
========================================================= */

type ConversationIntent =
  | "backup_sizing"
  | "battery_sizing"
  | "inverter_selection"
  | "pv_sizing"
  | "system_comparison"
  | "general";

type ConversationState = {
  intent: ConversationIntent;
  loadKW: number | null;
  backupHours: number | null;
  phase: InverterPhase | null;
  systemType: SolarSystemType | null;
  hasBackupGoal: boolean;
  hasBatteryGoal: boolean;
  hasInverterGoal: boolean;
  hasSizingGoal: boolean;
};

function parseArabicNumberWord(value: string): number | null {
  const q = normalize(value);

  const map: Record<string, number> = {
    واحد: 1,
    واحدة: 1,
    اتنين: 2,
    اثنين: 2,
    اثنان: 2,
    تلاته: 3,
    ثلاثه: 3,
    ثلاثة: 3,
    اربعه: 4,
    اربعة: 4,
    خمسه: 5,
    خمسة: 5,
    سته: 6,
    ستة: 6,
    سبعه: 7,
    سبعة: 7,
    تمانيه: 8,
    ثمانيه: 8,
    ثمانية: 8,
    تسعه: 9,
    تسعة: 9,
    عشره: 10,
    عشرة: 10,
  };

  return map[q] ?? null;
}

function extractNaturalHours(text: string): number | null {
  const normalized = normalizeDigits(text);

  if (
    /نصف\s*(اليوم|يوم)|نص\s*(اليوم|يوم)|half\s*(a\s*)?day/i.test(normalized)
  ) {
    return 12;
  }

  if (
    /ربع\s*(اليوم|يوم)|ربع\s*(a\s*)?day/i.test(normalized)
  ) {
    return 6;
  }

  if (
    /ثلث\s*(اليوم|يوم)/i.test(normalized)
  ) {
    return 8;
  }

  if (
    /طول\s*(ال)?ليل|طوال\s*(ال)?ليل|كل\s*(ال)?ليل|الليل\s*كله|overnight/i.test(
      normalized
    )
  ) {
    return 10;
  }

  if (
    /طول\s*(ال)?يوم|طوال\s*(ال)?يوم|اليوم\s*كله|all\s*day/i.test(
      normalized
    )
  ) {
    return 12;
  }

  const numeric = extractHoursFromText(normalized);
  if (numeric !== null) return numeric;

  const wordMatch = normalized.match(
    /(?:لمدة|حوالي|تقريبا|تقريبًا|لمده|for|about)?\s*(واحده?|اتنين|اثنين|اثنان|تلاته|ثلاثه|ثلاثة|اربعه|اربعة|خمسه|خمسة|سته|ستة|سبعه|سبعة|تمانيه|ثمانيه|ثمانية|تسعه|تسعة|عشره|عشرة)\s*(?:ساع(?:ة|ات)|ساعة|hours?|hrs?)/i
  );

  if (wordMatch?.[1]) {
    return parseArabicNumberWord(wordMatch[1]);
  }

  return null;
}

function extractNaturalLoadKW(text: string): number | null {
  const normalized = normalizeDigits(text);

  const patterns = [
    /(?:حمل(?:ي|نا)?|ال?حمل|احمال|أحمال|قدرت(?:ي|ه|ها)?|load|power)[^\d]{0,35}(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات|كيلو)/i,
    /(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات|كيلو)[^\d]{0,35}(?:حمل|احمال|أحمال|load|backup|power)/i,
    /(?:عايز|اريد|محتاج|need|want|run|تشغيل|يشغل|اشغل)[^\d]{0,25}(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات|كيلو)/i,
    /(?:backup|باك\s*اب)[^\d]{0,25}(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات|كيلو)/i,
  ];

  for (const pattern of patterns) {
    const match = normalized.match(pattern);
    if (match?.[1]) {
      const value = Number(match[1]);
      if (Number.isFinite(value) && value > 0) return value;
    }
  }

  return null;
}

function inferConversationIntent(
  question: string,
  history: ChatTurn[]
): ConversationState {
  const combined = normalize(
    [
      ...history
        .filter(turn => turn.role === "user")
        .slice(-5)
        .map(turn => turn.text),
      question,
    ].join(" ")
  );

  const loadKW =
    extractNaturalLoadKW(question) ??
    extractDirectLoadKW(question) ??
    getLatestDirectLoadContext(history)?.loadKW ??
    null;

  const backupHours =
    extractNaturalHours(question) ??
    getLatestHoursContext(history)?.hours ??
    null;

  const phase =
    detectPhase(question) ??
    getLatestPhaseContext(history);

  const systemType = detectSystemType(combined);

  const hasBackupGoal =
    hasBackupIntent(combined) ||
    /وقت\s*(ال)?قطع|وقت\s*(انقطاع|فصل)|الكهربا.*(قطعت|تفصل)|power\s*outage|backup|باك\s*اب/i.test(
      combined
    );

  const hasBatteryGoal =
    hasBatterySizingIntent(combined) ||
    /\b(battery|batteries|storage)\b|بطاريه|بطارية|بطاريات|تخزين/i.test(
      combined
    );

  const hasInverterGoal =
    /inverter|انفرتر|انفرتر كام|الانفرتر|موديل.*انفرتر|اختار.*انفرتر|اختيار.*انفرتر|inverter.*size/i.test(
      combined
    );

  const hasSizingGoal =
    wantsSizing(question) ||
    wantsBatterySizing(question) ||
    /احسب|حساب|مقاس|سعه|سعة|حجم|size|sizing|capacity|كام كيلو|كم كيلو/i.test(
      combined
    );

  let intent: ConversationIntent = "general";

  if (hasBackupGoal && (loadKW !== null || backupHours !== null)) {
    intent = "backup_sizing";
  } else if (hasBatteryGoal && (loadKW !== null || backupHours !== null)) {
    intent = "battery_sizing";
  } else if (hasInverterGoal && loadKW !== null) {
    intent = "inverter_selection";
  } else if (
    hasSizingGoal &&
    /pv|solar|شمسي|الواح|ألواح|استهلاك|kwh|كيلووات\s*ساعه/i.test(combined)
  ) {
    intent = "pv_sizing";
  } else if (
    /فرق|الفرق|مقارنة|قارن|compare|difference|vs|versus/i.test(combined)
  ) {
    intent = "system_comparison";
  }

  return {
    intent,
    loadKW,
    backupHours,
    phase,
    systemType,
    hasBackupGoal,
    hasBatteryGoal,
    hasInverterGoal,
    hasSizingGoal,
  };
}


type ConversationGoal =
  | "reduce_bill"
  | "backup"
  | "solar_generation"
  | "battery"
  | "inverter"
  | "comparison"
  | "general";

type CustomerConversationState = {
  goals: ConversationGoal[];
  loadKW: number | null;
  backupHours: number | null;
  phase: InverterPhase | null;
  systemType: SolarSystemType | null;
  monthlyBillEGP: number | null;
};

function extractMonthlyBillEGP(text: string): number | null {
  const q = normalizeDigits(text);

  const match = q.match(
    /(?:فاتور(?:ة|ه)|bill|electricity bill|monthly bill)[^\d]{0,30}(\d+(?:\.\d+)?)\s*(?:جنيه|ج|egp|pounds?)?/i
  );

  if (!match?.[1]) return null;

  const value = Number(match[1]);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function getCustomerConversationState(
  question: string,
  history: ChatTurn[]
): CustomerConversationState {
  const userText = [
    ...history.filter(turn => turn.role === "user").map(turn => turn.text),
    question,
  ].join(" ");

  const q = normalize(userText);
  const goals: ConversationGoal[] = [];

  if (
    /فاتور|الفاتور|تقليل.*(كهرب|فاتور)|وفر.*(كهرب|فاتور)|توفير.*(كهرب|فاتور)|bill|save.*electric/i.test(
      q
    )
  ) {
    goals.push("reduce_bill");
  }

  if (
    /قطع|انقطاع|تفصل|باك.?اب|backup|outage|وقت.*النور|وقت.*الكهربا/i.test(
      q
    )
  ) {
    goals.push("backup");
  }

  if (
    /بطاري|battery|storage|تخزين/i.test(q)
  ) {
    goals.push("battery");
  }

  if (
    /انفرتر|inverter|عايز.*موديل|اختيار.*inverter|اختار.*inverter/i.test(q)
  ) {
    goals.push("inverter");
  }

  if (
    /لوح|الواح|ألواح|pv|solar|شمسي|توليد|انتاج|إنتاج/i.test(q)
  ) {
    goals.push("solar_generation");
  }

  if (
    /فرق|الفرق|مقارن|قارن|compare|difference|vs|versus/i.test(q)
  ) {
    goals.push("comparison");
  }

  if (!goals.length) {
    goals.push("general");
  }

  return {
    goals: Array.from(new Set(goals)),
    loadKW:
      extractNaturalLoadKW(question) ??
      extractDirectLoadKW(question) ??
      getLatestDirectLoadContext(history)?.loadKW ??
      null,
    backupHours:
      extractNaturalHours(question) ??
      getLatestHoursContext(history)?.hours ??
      null,
    phase:
      detectPhase(question) ??
      getLatestPhaseContext(history),
    systemType: detectSystemType(q),
    monthlyBillEGP: extractMonthlyBillEGP(userText),
  };
}

/* =========================================================
   NATURAL-LANGUAGE LOAD ESTIMATION + BACKUP SIZING
========================================================= */

function normalizeApplianceLanguage(text: string) {
  return text
    // Common Egyptian/colloquial refrigerator spellings.
    .replace(/تلاجة|تلاجه|تلاجات|تلاجاته|تلاجاتي/gi, "ثلاجة")
    .replace(/ثلاجه|ثلاجات/gi, "ثلاجة")
    // Common AC spellings.
    .replace(/تكييفات?/gi, "تكييف")
    .replace(/مكيفات?/gi, "تكييف")
    // Common lighting spellings.
    .replace(/لمبات?/gi, "لمبة")
    .replace(/لمبه/gi, "لمبة");
}

function combinedConversationText(
  question: string,
  history: ChatTurn[]
) {
  const previous = history
    .filter(turn => turn.role === "user")
    .slice(-4)
    .map(turn => turn.text)
    .join(" ");

  return `${previous} ${question}`.trim();
}

/**
 * Find the most recent user message that actually contains recognizable
 * appliance/load information. This is safer than combining several old
 * messages, which could accidentally mix unrelated loads from an older topic.
 */
function extractDirectLoadKW(text: string): number | null {
  const normalized = normalizeDigits(text);
  const patterns = [
    /(?:حمل|احمال|أحمال|load|backup)[^\d]{0,20}(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات|كيلو)/i,
    /(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات|كيلو)[^\d]{0,20}(?:حمل|احمال|أحمال|load|backup)/i,
  ];

  for (const pattern of patterns) {
    const match = normalized.match(pattern);
    if (match?.[1]) {
      const value = Number(match[1]);
      if (Number.isFinite(value) && value > 0) return value;
    }
  }

  return null;
}

function getLatestDirectLoadContext(history: ChatTurn[]) {
  const userTurns = history.filter(turn => turn.role === "user");

  for (let i = userTurns.length - 1; i >= 0; i--) {
    const loadKW = extractDirectLoadKW(userTurns[i].text);
    if (loadKW !== null) {
      return { text: userTurns[i].text, loadKW };
    }
  }

  return null;
}

function getLatestHoursContext(history: ChatTurn[]) {
  const userTurns = history.filter(turn => turn.role === "user");

  for (let i = userTurns.length - 1; i >= 0; i--) {
    const hours = extractHoursFromText(userTurns[i].text);
    if (hours !== null) {
      return { text: userTurns[i].text, hours };
    }
  }

  return null;
}

function getLatestLoadContext(history: ChatTurn[]) {
  const userTurns = history.filter(turn => turn.role === "user");

  for (let i = userTurns.length - 1; i >= 0; i--) {
    const estimate = estimateLoadsFromText(
      normalizeApplianceLanguage(userTurns[i].text)
    );

    if (estimate.loads.length > 0) {
      return {
        text: userTurns[i].text,
        estimate,
      };
    }
  }

  return null;
}

function extractHoursFromText(text: string) {
  const normalized = normalizeDigits(text);

  const patterns = [
    /(\d+(?:\.\d+)?)\s*(?:ساع(?:ة|ات)|hours?|hrs?)/i,
    /لمده\s*(\d+(?:\.\d+)?)\s*(?:ساع(?:ة|ات)|hours?)/i,
    /لمدة\s*(\d+(?:\.\d+)?)\s*(?:ساع(?:ة|ات)|hours?)/i,
  ];

  for (const pattern of patterns) {
    const match = normalized.match(pattern);

    if (match?.[1]) {
      const value = Number(match[1]);

      if (Number.isFinite(value) && value > 0) {
        return value;
      }
    }
  }

  return null;
}

function hasBackupIntent(text: string) {
  const q = normalize(text);

  return (
    has(q, "الكهرباء قطعت") ||
    has(q, "الكهربا قطعت") ||
    has(q, "وقت انقطاع الكهرباء") ||
    has(q, "انقطاع الكهرباء") ||
    has(q, "وقت قطع الكهرباء") ||
    has(q, "قطع النور") ||
    has(q, "وقت القطع") ||
    has(q, "backup") ||
    has(q, "باك اب") ||
    has(q, "بطارية") ||
    has(q, "بطاريات") ||
    has(q, "battery") ||
    has(q, "batteries")
  );
}

function hasBatterySizingIntent(text: string) {
  const q = normalize(text);

  return (
    has(q, "بطارية كام") ||
    has(q, "البطارية كام") ||
    has(q, "البطاريه كام") ||
    has(q, "حجم البطارية") ||
    has(q, "حجم البطاريه") ||
    has(q, "سعة البطارية") ||
    has(q, "سعه البطاريه") ||
    has(q, "battery size") ||
    has(q, "battery capacity") ||
    has(q, "كام بطارية") ||
    has(q, "كم بطارية")
  );
}

/*
 * Keep the response language consistent with the conversation.
 * A short technical reply such as "Single-phase" should not switch
 * an Arabic conversation to English.
 */
function isArabicConversation(
  question: string,
  history: ChatTurn[]
) {
  const firstUserTurn = history.find(turn => turn.role === "user");

  if (firstUserTurn?.text?.trim()) {
    return arabic(firstUserTurn.text);
  }

  return arabic(question);
}

/**
 * Conversational load/backup flow:
 *
 * A) User gives appliances but no duration:
 *    -> summarize the loads and ask how many hours they need.
 *
 * B) User gives only duration:
 *    -> recover the most recent appliance context from the conversation
 *       and continue the calculation.
 *
 * C) User gives appliances + duration in one message:
 *    -> calculate immediately.
 */
function loadBasedBackupAnswer(
  question: string,
  history: ChatTurn[]
) {
  const currentEstimate = estimateLoadsFromText(
    normalizeApplianceLanguage(question)
  );
  const currentHasApplianceLoads = currentEstimate.loads.length > 0;
  const currentDirectLoadKW =
    extractNaturalLoadKW(question) ??
    extractDirectLoadKW(question);
  const currentHasDirectLoad = currentDirectLoadKW !== null;
  const currentHours =
    extractNaturalHours(question) ??
    extractHoursFromText(question);

  const previousLoadContext = getLatestLoadContext(history);
  const previousDirectLoadContext = getLatestDirectLoadContext(history);
  const previousHoursContext = getLatestHoursContext(history);

  const applianceEstimate = currentHasApplianceLoads
    ? currentEstimate
    : previousLoadContext?.estimate ?? null;

  const loadKW = currentHasApplianceLoads
    ? currentEstimate.totalRunningKW
    : currentHasDirectLoad
      ? currentDirectLoadKW!
      : previousDirectLoadContext?.loadKW ?? applianceEstimate?.totalRunningKW ?? null;

  if (loadKW === null || !Number.isFinite(loadKW) || loadKW <= 0) {
    return null;
  }

  const hours =
    currentHours ??
    previousHoursContext?.hours ??
    extractNaturalHours(previousLoadContext?.text ?? "") ??
    extractNaturalHours(previousDirectLoadContext?.text ?? "") ??
    extractHoursFromText(previousLoadContext?.text ?? "") ??
    extractHoursFromText(previousDirectLoadContext?.text ?? "");

  const understanding = inferConversationIntent(question, history);

  const backupIntent =
    understanding.hasBackupGoal ||
    understanding.hasBatteryGoal ||
    understanding.intent === "backup_sizing" ||
    understanding.intent === "battery_sizing" ||
    currentHours !== null;

  const ar = isArabicConversation(question, history);

  /* Appliances/load given without duration: ask for the missing duration. */
  if (hours === null && !backupIntent) {
    if (currentHasApplianceLoads) {
      const loadSummary = currentEstimate.loads
        .map(load => `• ${load.quantity} × ${load.name} ≈ ${load.totalWatts} W`)
        .join("\n");

      return ar
        ? `فهمت الأحمال اللي عندك:\n\n${loadSummary}\n\nإجمالي الحمل التشغيلي التقديري ≈ **${currentEstimate.totalRunningKW} kW**\n\nعايز الأحمال دي تشتغل كام ساعة وقت انقطاع الكهرباء؟ عشان أحسب لك البطارية والـinverter مبدئيًا.`
        : `I understood the loads you have:\n\n${loadSummary}\n\nEstimated running load ≈ **${currentEstimate.totalRunningKW} kW**\n\nHow many hours do you want these loads to run during a power outage? Then I can estimate the battery and inverter.`;
    }

    if (currentHasDirectLoad) {
      const preliminaryInverterKW = Math.round(currentDirectLoadKW! * 1.2 * 100) / 100;
      return ar
        ? `فهمت إن الحمل المطلوب حوالي **${currentDirectLoadKW} kW**. مبدئيًا احتياج الـinverter حوالي **${preliminaryInverterKW} kW**.\n\nعايز الحمل ده يشتغل كام ساعة وقت انقطاع الكهرباء عشان أحسب لك البطارية؟`
        : `I understand the required load is about **${currentDirectLoadKW} kW**. The preliminary inverter requirement is about **${preliminaryInverterKW} kW**.\n\nHow many hours should it run during a power outage so I can estimate the battery?`;
    }
  }

  if (hours === null && backupIntent) {
    return ar
      ? `أقدر أحسبها لك. الحمل اللي عندي حاليًا حوالي **${loadKW} kW**. عايز الحمل ده يشتغل كام ساعة أثناء انقطاع الكهرباء؟`
      : `I can calculate it. The load I have is about **${loadKW} kW**. How many hours do you want it to run during the outage?`;
  }

  if (hours === null) return null;

  const phase = detectPhase(question) ?? getLatestPhaseContext(history);

  /*
   * Battery/energy sizing does not require the electrical phase.
   * Calculate the backup requirement first. Ask for phase only when
   * we need to narrow the inverter catalog to a specific phase.
   */
  const result = calculateSolarSizing({
    backupLoadKW: loadKW,
    backupHours: hours,
    systemType: "hybrid",
  });

  if (result.recommendedBatteryKWh === null) return null;

  const loadSummary = applianceEstimate?.loads.length
    ? applianceEstimate.loads
        .map(load => `• ${load.quantity} × ${load.name} ≈ ${load.totalWatts} W`)
        .join("\n")
    : null;

  if (!phase) {
    if (ar) {
      return `${loadSummary ? `بناءً على الأجهزة المذكورة، ده تقدير مبدئي للأحمال:\n\n${loadSummary}\n\n` : ""}إجمالي الحمل التشغيلي التقديري ≈ **${loadKW} kW**\n\nولمدة Backup حوالي **${hours} ساعات**:\n\n• الطاقة المطلوبة للأحمال ≈ **${Math.round(loadKW * hours * 100) / 100} kWh**\n• سعة البطارية الاسمية المبدئية ≈ **${result.recommendedBatteryKWh} kWh**\n• الطاقة القابلة للاستخدام المقدرة ≈ **${result.usableBatteryKWh} kWh**\n\n⚠️ دي حسبة مبدئية. التصميم النهائي لازم يعتمد على بيانات الأحمال الفعلية، مواصفات الأجهزة، وتيارات البدء.\n\nولو عايز أحدد لك موديل الـInverter المناسب من كتالوج DESUN، محتاج أعرف نوع الكهرباء عندك: **Single-phase ولا Three-phase؟**`;
    }

    return `${loadSummary ? `Based on the appliances mentioned, this is a preliminary load estimate:\n\n${loadSummary}\n\n` : ""}Estimated running load ≈ **${loadKW} kW**\n\nFor about **${hours} hours** of backup:\n\n• Required load energy ≈ **${Math.round(loadKW * hours * 100) / 100} kWh**\n• Preliminary nominal battery size ≈ **${result.recommendedBatteryKWh} kWh**\n• Estimated usable battery energy ≈ **${result.usableBatteryKWh} kWh**\n\n⚠️ This is a preliminary estimate. Final design should use actual load data, appliance specifications, and starting/surge currents.\n\nTo narrow down the correct DESUN inverter model, I need to know the electrical phase: **Single-phase or Three-phase?**`;
  }

  const inverterText = inverterRecommendation(
    result.recommendedInverterKW,
    "hybrid",
    ar,
    phase
  );

  if (ar) {
    return `${loadSummary ? `بناءً على الأجهزة المذكورة، ده تقدير مبدئي للأحمال:\n\n${loadSummary}\n\n` : ""}إجمالي الحمل التشغيلي التقديري ≈ **${loadKW} kW**\n\nولمدة Backup حوالي **${hours} ساعات**:\n\n• الطاقة المطلوبة للأحمال ≈ **${Math.round(loadKW * hours * 100) / 100} kWh**\n• سعة البطارية الاسمية المبدئية ≈ **${result.recommendedBatteryKWh} kWh**\n• الطاقة القابلة للاستخدام المقدرة ≈ **${result.usableBatteryKWh} kWh**\n\nنوع الكهرباء: **${phase}**\n\n⚠️ دي حسبة مبدئية. التصميم النهائي لازم يعتمد على بيانات الأحمال الفعلية، مواصفات الأجهزة، وتيارات البدء.${inverterText}`;
  }

  return `${loadSummary ? `Based on the appliances mentioned, this is a preliminary load estimate:\n\n${loadSummary}\n\n` : ""}Estimated running load ≈ **${loadKW} kW**\n\nFor about **${hours} hours** of backup:\n\n• Required load energy ≈ **${Math.round(loadKW * hours * 100) / 100} kWh**\n• Preliminary nominal battery size ≈ **${result.recommendedBatteryKWh} kWh**\n• Estimated usable battery energy ≈ **${result.usableBatteryKWh} kWh**\n\nElectrical phase: **${phase}**\n\n⚠️ This is a preliminary estimate. Final design should use actual load data, appliance specifications, and starting/surge currents.${inverterText}`;
}

function loadEstimateAnswer(
  question: string,
  history: ChatTurn[]
) {
  const combined = combinedConversationText(
    question,
    history
  );

  const estimate =
    estimateLoadsFromText(combined);

  if (!estimate.loads.length) {
    return null;
  }

  /*
   * Only answer with a load summary when the user is actually
   * asking about load, backup, inverter, sizing, or battery.
   */
  const q = normalize(question);

  const relevant =
    hasBackupIntent(question) ||
    hasBatterySizingIntent(question) ||
    has(q, "حمل") ||
    has(q, "احمال") ||
    has(q, "أحمال") ||
    has(q, "inverter") ||
    has(q, "انفرتر") ||
    has(q, "عايزهم يشتغلوا") ||
    has(q, "يشغل") ||
    has(q, "تشغيل");

  if (!relevant) {
    return null;
  }

  return formatLoadEstimate(
    estimate,
    arabic(question)
  );
}

/* =========================================================
   SOLAR SIZING CONTEXT + CALCULATION
========================================================= */

function normalizeDigits(value: string) {
  return value
    .replace(/[٠-٩]/g, digit =>
      String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))
    )
    .replace(/[۰-۹]/g, digit =>
      String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
    );
}

function extractNumberAfter(
  text: string,
  patterns: RegExp[]
): number | null {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      const value = Number(match[1].replace(/,/g, ""));
      if (Number.isFinite(value) && value > 0) {
        return value;
      }
    }
  }

  return null;
}

function extractSizingData(question: string, history: ChatTurn[]) {
  const current = normalizeDigits(question);
  const previous = normalizeDigits(
    getPreviousUserText(history)
  );

  // Current question has priority over older conversation.
  const combined = `${previous} ${current}`;

  const monthlyConsumptionKWh =
    extractNumberAfter(current, [
      /(\d+(?:\.\d+)?)\s*(?:kwh|كيلو\s*وات\s*ساعه|كيلووات\s*ساعه|كيلو\s*و\s*س\s*ساعه)/i,
      /استهلاك(?:ي)?\s*(?:الشهر(?:ي)?\s*)?(?:حوالي\s*)?(\d+(?:\.\d+)?)/i,
      /(\d+(?:\.\d+)?)\s*(?:كيلو\s*وات|كيلووات)\s*(?:في|شهريا|شهريًا)/i,
    ]) ??
    extractNumberAfter(previous, [
      /(\d+(?:\.\d+)?)\s*(?:kwh|كيلو\s*وات\s*ساعه|كيلووات\s*ساعه)/i,
      /استهلاك(?:ي)?\s*(?:الشهر(?:ي)?\s*)?(?:حوالي\s*)?(\d+(?:\.\d+)?)/i,
    ]);

  const monthlyBillEGP =
    extractNumberAfter(current, [
      /(?:فاتور(?:تي|ة)|bill)[^\d]{0,30}(\d+(?:\.\d+)?)\s*(?:جنيه|egp|le)?/i,
      /(\d+(?:\.\d+)?)\s*(?:جنيه|egp|le)[^\d]{0,20}(?:فاتور(?:تي|ة)|bill)/i,
    ]) ??
    extractNumberAfter(previous, [
      /(?:فاتور(?:تي|ة)|bill)[^\d]{0,30}(\d+(?:\.\d+)?)\s*(?:جنيه|egp|le)?/i,
      /(\d+(?:\.\d+)?)\s*(?:جنيه|egp|le)[^\d]{0,20}(?:فاتور(?:تي|ة)|bill)/i,
    ]);

  const backupHours =
    extractNumberAfter(current, [
      /(\d+(?:\.\d+)?)\s*(?:ساع(?:ة|ات)|hours?|hrs?)/i,
      /لمده\s*(\d+(?:\.\d+)?)\s*(?:ساع(?:ة|ات)|hours?)/i,
      /لمدة\s*(\d+(?:\.\d+)?)\s*(?:ساع(?:ة|ات)|hours?)/i,
    ]) ??
    extractNumberAfter(previous, [
      /(\d+(?:\.\d+)?)\s*(?:ساع(?:ة|ات)|hours?|hrs?)/i,
      /لمده\s*(\d+(?:\.\d+)?)\s*(?:ساع(?:ة|ات)|hours?)/i,
      /لمدة\s*(\d+(?:\.\d+)?)\s*(?:ساع(?:ة|ات)|hours?)/i,
    ]);

  const peakLoadKW =
    extractNumberAfter(current, [
      /(?:peak|maximum|اقصى|أقصى|حمل)[^\d]{0,30}(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات)/i,
      /(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات)[^\d]{0,20}(?:حمل|load)/i,
    ]) ??
    extractNumberAfter(previous, [
      /(?:peak|maximum|اقصى|أقصى|حمل)[^\d]{0,30}(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات)/i,
      /(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات)[^\d]{0,20}(?:حمل|load)/i,
    ]);

  const backupLoadKW =
    extractNumberAfter(current, [
      /(?:backup|باك\s*اب|أحمال\s*الاحتياط|احمال\s*الاحتياط)[^\d]{0,30}(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات|كيلو)/i,
      /(?:أحمال|احمال|حمل)[^\d]{0,20}(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات|كيلو)/i,
      /(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات|كيلو)[^\d]{0,20}(?:backup|باك\s*اب|أحمال|احمال)/i,
    ]) ??
    extractNumberAfter(previous, [
      /(?:backup|باك\s*اب|أحمال\s*الاحتياط|احمال\s*الاحتياط)[^\d]{0,30}(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات|كيلو)/i,
      /(?:أحمال|احمال|حمل)[^\d]{0,20}(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات|كيلو)/i,
      /(\d+(?:\.\d+)?)\s*(?:kw|كيلو\s*وات|كيلووات|كيلو)[^\d]{0,20}(?:backup|باك\s*اب|أحمال|احمال)/i,
    ]);

  const systemType: SolarSystemType =
    detectSystemType(combined) ?? "hybrid";

  return {
    monthlyConsumptionKWh,
    monthlyBillEGP,
    backupHours,
    peakLoadKW,
    backupLoadKW,
    systemType,
  };
}

function wantsSizing(question: string) {
  const q = normalize(question);

  return (
    has(q, "كام كيلو") ||
    has(q, "كم كيلو") ||
    has(q, "حجم النظام") ||
    has(q, "سعه النظام") ||
    has(q, "سعة النظام") ||
    has(q, "حجم المنظومه") ||
    has(q, "حجم المنظومة") ||
    has(q, "capacity") ||
    has(q, "system size") ||
    has(q, "solar size") ||
    has(q, "kw") ||
    has(q, "كيلووات") ||
    has(q, "كيلو وات")
  );
}

function wantsBatterySizing(question: string) {
  const q = normalize(question);

  return (
    has(q, "حجم البطاريه") ||
    has(q, "حجم البطارية") ||
    has(q, "سعه البطاريه") ||
    has(q, "سعة البطارية") ||
    has(q, "battery size") ||
    has(q, "battery capacity") ||
    has(q, "كام بطاريه") ||
    has(q, "كم بطارية") ||
    has(q, "بطاريه كام") ||
    has(q, "بطارية كام") ||
    has(q, "البطاريه كام") ||
    has(q, "البطارية كام")
  );
}

function inverterRecommendation(
  requiredKW: number | null,
  systemType: SolarSystemType,
  isArabic: boolean,
  phase?: InverterPhase | null
) {
  if (
    requiredKW === null ||
    !Number.isFinite(requiredKW) ||
    requiredKW <= 0
  ) {
    return "";
  }

  const options = findInverterOptions(
    requiredKW,
    systemType
  )
    .filter(item => !phase || item.phase === phase)
    .slice(0, 3);

  if (!options.length) {
    return isArabic
      ? `\n\n**الانفرتر:** الاحتياج المبدئي حوالي **${requiredKW} kW**، لكن مفيش موديل مطابق في الـCatalog الحالي بالبيانات المتاحة. الاختيار النهائي يحتاج مراجعة مواصفات النظام.`
      : `\n\n**Inverter:** The preliminary requirement is about **${requiredKW} kW**, but no matching model is available in the current catalog data. Final selection requires a full system-spec review.`;
  }

  const lines = options.map(item => {
    const power = item.ratedPowerKW
      ? `${item.ratedPowerKW} kW`
      : item.ratedPowerRangeKW
        ? `${item.ratedPowerRangeKW[0]}–${item.ratedPowerRangeKW[1]} kW`
        : "";

    const phase =
      item.phase === "single-phase"
        ? "Single-phase"
        : item.phase === "three-phase"
          ? "Three-phase"
          : item.phase === "split-phase"
            ? "Split-phase"
            : "";

    return `• **${item.brand} ${item.model}**${power ? ` — ${power}` : ""}${phase ? ` — ${phase}` : ""}`;
  });

  return isArabic
    ? `\n\n**خيارات انفرتر مبدئية من كتالوج DESUN:**\n${lines.join("\n")}\n\n⚠️ دي خيارات مبدئية حسب القدرة ونوع النظام فقط. قبل اعتماد أي موديل لازم نراجع الـphase والجهد، MPPT/PV input، توافق البطارية، تيارات البدء، ونطاقات التشغيل والـdatasheet.`
    : `\n\n**Preliminary inverter options from the DESUN catalog:**\n${lines.join("\n")}\n\n⚠️ These are preliminary options based on power and system type only. Final selection must verify phase/voltage, MPPT/PV input, battery compatibility, surge current, operating ranges and the datasheet.`;
}

function solarSizingAnswer(
  question: string,
  history: ChatTurn[]
) {
  const ar = arabic(question);

  if (!wantsSizing(question) && !wantsBatterySizing(question)) {
    return null;
  }

  const data = extractSizingData(question, history);

  /* A bill is useful context, but it must not be blindly
     converted to kWh because the bill can include tariff slabs
     and other charges. */
  if (
    data.monthlyConsumptionKWh === null &&
    data.monthlyBillEGP !== null &&
    wantsSizing(question)
  ) {
    return ar
      ? `أقدر أعمل تقدير مبدئي، لكن فاتورة ${Math.round(
          data.monthlyBillEGP
        ).toLocaleString("en-US")} جنيه لوحدها مش كفاية لتحويلها مباشرةً إلى kWh بسبب شرائح وتعريفات الكهرباء والرسوم.

ابعتلي استهلاك الشهر من الفاتورة بوحدة kWh (ويُفضل فواتير آخر 6–12 شهر)، وساعتها أقدر أحسب لك مبدئيًا حجم الـPV بالكيلوواط.`
      : `I can make a preliminary estimate, but a ${Math.round(
          data.monthlyBillEGP
        ).toLocaleString("en-US")} EGP bill cannot safely be converted directly into kWh because electricity tariffs and charges vary.

Send me the monthly consumption in kWh from the bill (preferably the last 6–12 months), and I can estimate the PV size in kWp.`;
  }

  if (
    data.monthlyConsumptionKWh !== null &&
    wantsSizing(question)
  ) {
    const result = calculateSolarSizing({
      monthlyConsumptionKWh:
        data.monthlyConsumptionKWh,
      monthlyBillEGP:
        data.monthlyBillEGP ?? undefined,
      peakLoadKW:
        data.peakLoadKW ?? undefined,
      backupLoadKW:
        data.backupLoadKW ?? undefined,
      backupHours:
        data.backupHours ?? undefined,
      systemType: data.systemType,
    });

    if (result.recommendedPVkWp !== null) {
      return ar
        ? `بناءً على استهلاك ${Math.round(
            data.monthlyConsumptionKWh
          ).toLocaleString("en-US")} kWh شهريًا، التقدير المبدئي لحجم الـPV حوالي **${result.recommendedPVkWp} kWp**.

متوسط الاستهلاك اليومي: حوالي ${result.dailyConsumptionKWh} kWh/day.
والإنتاج اليومي التقديري للنظام: حوالي ${result.estimatedDailyPVProductionKWh} kWh/day.

ده تقدير مبدئي، وليس تصميمًا هندسيًا نهائيًا؛ لازم نراجع بيانات الأحمال، الموقع، الـshading، واتجاه وتركيب الألواح قبل اعتماد السعة.${inverterRecommendation(
          result.recommendedInverterKW,
          data.systemType,
          true
        )}`
        : `Based on ${Math.round(
            data.monthlyConsumptionKWh
          ).toLocaleString("en-US")} kWh/month, the preliminary PV size is about **${result.recommendedPVkWp} kWp**.

Average daily consumption: about ${result.dailyConsumptionKWh} kWh/day.
Estimated daily PV production: about ${result.estimatedDailyPVProductionKWh} kWh/day.

This is a preliminary estimate, not a final engineering design. Actual load data, site conditions, shading, and installation details should be reviewed before final sizing.${inverterRecommendation(
          result.recommendedInverterKW,
          data.systemType,
          false
        )}`;
    }
  }

  if (wantsBatterySizing(question)) {
    if (
      data.backupLoadKW !== null &&
      data.backupHours !== null
    ) {
      const result = calculateSolarSizing({
        backupLoadKW:
          data.backupLoadKW,
        backupHours:
          data.backupHours,
        systemType:
          data.systemType === "on-grid"
            ? "hybrid"
            : data.systemType,
      });

      if (result.recommendedBatteryKWh !== null) {
        return ar
          ? `لأحمال Backup بحوالي ${data.backupLoadKW} kW ولمدة ${data.backupHours} ساعات:

• الطاقة المطلوبة للأحمال ≈ ${Math.round(data.backupLoadKW * data.backupHours * 100) / 100} kWh• سعة البطارية الاسمية المبدئية ≈ **${result.recommendedBatteryKWh} kWh**
• الطاقة القابلة للاستخدام المقدرة ≈ ${result.usableBatteryKWh} kWh

ده تقدير مبدئي؛ الاختيار النهائي لازم يعتمد على نوع البطارية، الـinverter، الأحمال الفعلية، واحتياج الـBackup.`
          : `For a backup load of about ${data.backupLoadKW} kW for ${data.backupHours} hours:

• Required load energy ≈ ${Math.round(data.backupLoadKW * data.backupHours * 100) / 100} kWh• Preliminary nominal battery size ≈ **${result.recommendedBatteryKWh} kWh**
• Estimated usable battery energy ≈ ${result.usableBatteryKWh} kWh

This is a preliminary estimate; final selection depends on the battery technology, inverter, actual loads, and backup requirements.`;
      }
    }

    return ar
      ? "أقدر أحسب حجم البطارية، لكن محتاج حاجتين: الأحمال اللي عايز تشغلها أثناء انقطاع الكهرباء بالكيلوواط (أو قدرة كل جهاز بالواط)، وعايزها تشتغل كام ساعة."
      : "I can estimate the battery size, but I need two things: the loads you want to keep running during an outage in kW (or each appliance's wattage), and how many hours you want them to run.";
  }

  return null;
}

/* =========================================================
   KNOWLEDGE RESPONSE
========================================================= */

function knowledgeAnswer(
  question: string,
  hits: KnowledgeHit[]
) {
  if (!hits.length) return null;

  const ar = arabic(question);

  /*
   * The strongest result is used as the main answer.
   * Related results are used only when they are genuinely
   * close to the question.
   */

  const strongest = hits[0];

  if (strongest.score < 8) {
    return null;
  }

  let answer = ar
    ? strongest.entry.answerAr
    : strongest.entry.answerEn;

  /*
   * Add one closely related knowledge point when available.
   * This helps multi-part questions without dumping the
   * entire knowledge base into the answer.
   */

  const related = hits
    .slice(1)
    .find(hit => hit.score >= Math.max(12, strongest.score * 0.55));

  if (related) {
    const relatedAnswer = ar
      ? related.entry.answerAr
      : related.entry.answerEn;

    if (
      relatedAnswer &&
      relatedAnswer !== answer &&
      relatedAnswer.length < 700
    ) {
      answer += ar
        ? `\n\nنقطة مرتبطة:\n${relatedAnswer}`
        : `\n\nRelated point:\n${relatedAnswer}`;
    }
  }

  return answer;
}

/* =========================================================
   KNOWLEDGE-FIRST INTENT GATE
========================================================= */

function shouldPreferKnowledge(
  question: string,
  hits: KnowledgeHit[]
) {
  const strongest = hits[0];
  if (!strongest || strongest.score < 25) return false;

  /* Explicit load/sizing questions must keep using the calculator. */
  const hasCurrentLoad =
    estimateLoadsFromText(question).loads.length > 0 ||
    extractDirectLoadKW(question) !== null;

  const hasSizingIntent =
    wantsSizing(question) ||
    wantsBatterySizing(question) ||
    hasBackupIntent(question) ||
    extractHoursFromText(question) !== null;

  if (hasCurrentLoad || hasSizingIntent) return false;

  return true;
}

/* =========================================================
   MAIN ANSWER ENGINE
========================================================= */

export function buildAnswer(
  question: string,
  history: ChatTurn[] = []
) {
  const q = normalize(question);
  const ar = arabic(question);

  if (!q) {
    return ar
      ? "اكتب سؤالك وأنا هجاوبك بالتحديد."
      : "Ask your question and I’ll answer it specifically.";
  }

  /* 1. Context-aware "I don't know" reply */
  const unknown = unknownReplyAnswer(question, history);

  if (unknown) {
    return unknown;
  }

  /*
   * Phase follow-up:
   * If the assistant just asked "Single-phase or Three-phase?"
   * and the user replies with a phase, continue the existing
   * backup-sizing conversation before checking the knowledge base.
   */
  const phaseReply = detectPhase(question);
  const previousAssistantText = normalize(
    getLatestAssistantText(history)
  );

  const isPhaseFollowUp =
    phaseReply !== null &&
    (
      (
        has(previousAssistantText, "single-phase") &&
        has(previousAssistantText, "three-phase")
      ) ||
      (
        has(previousAssistantText, "single phase") &&
        has(previousAssistantText, "three phase")
      ) ||
      has(previousAssistantText, "نوع الكهرباء")
    );

  if (isPhaseFollowUp) {
    const phaseSizingAnswer = loadBasedBackupAnswer(
      question,
      history
    );

    if (phaseSizingAnswer) {
      return phaseSizingAnswer;
    }
  }

  /* 2. Retrieve knowledge early for clear factual questions.
     This prevents generic load/context rules from hijacking questions
     such as "هل On-Grid محتاج بطارية؟" or comparisons. */
  const customerState = getCustomerConversationState(
    question,
    history
  );

  const hits = retrieveKnowledge(question, history, 5);

  /*
   * Sizing/backup/inverter conversations keep calculator priority even
   * when the customer also has another goal such as reducing the bill.
   */
  const hasActiveSizingGoal =
    customerState.goals.includes("backup") ||
    customerState.goals.includes("battery") ||
    customerState.goals.includes("inverter") ||
    customerState.loadKW !== null ||
    customerState.backupHours !== null;

  if (!hasActiveSizingGoal && shouldPreferKnowledge(question, hits)) {
    const knowledge = knowledgeAnswer(question, hits);
    if (knowledge) return knowledge;
  }

  /* 3. Natural-language appliance + backup sizing */
  const loadBackup = loadBasedBackupAnswer(
    question,
    history
  );

  if (loadBackup) {
    return loadBackup;
  }

  /* 3. Solar sizing / battery calculation */
  const sizing = solarSizingAnswer(question, history);

  if (sizing) {
    return sizing;
  }

  /* 4. Conversation context */
  const contextual = contextAnswer(question, history);

  if (contextual) {
    return contextual;
  }

  /* 5. Specific project */
  const project = projectMatch(question);

  if (
    project &&
    (
      has(q, "project") ||
      has(q, "مشروع") ||
      has(q, "hotel") ||
      has(q, "فندق") ||
      has(q, "factory") ||
      has(q, "مصنع") ||
      has(q, "farm") ||
      has(q, "مزرعه") ||
      has(q, "مزرعة") ||
      has(q, "petroleum") ||
      has(q, "بترول") ||
      has(q, "parking") ||
      has(q, "باركينج")
    )
  ) {
    return ar
      ? `${project.name}\n\n${project.overview}\n\nالحل المستخدم: ${project.solution}.`
      : `${project.name}\n\n${project.overview}\n\nSolution used: ${project.solution}.`;
  }

  /* 6. Search the knowledge base */
  const knowledge = knowledgeAnswer(
    question,
    hits
  );

  if (knowledge) {
    return knowledge;
  }

  /* 7. Search DESUN solutions */
  const solution = solutionMatch(question);

  if (solution) {
    return ar
      ? `${solution.title}\n\n${solution.overview}\n\nمميزات:\n• ${solution.benefits
          .slice(0, 4)
          .join("\n• ")}`
      : `${solution.title}\n\n${solution.overview}\n\nKey benefits:\n• ${solution.benefits
          .slice(0, 4)
          .join("\n• ")}`;
  }

  /* 8. Company questions */
  if (
    has(q, "desun") ||
    has(q, "ديسون") ||
    has(q, "الشركه") ||
    has(q, "الشركة") ||
    has(q, "company")
  ) {
    return ar
      ? `أقدر أجاوبك عن ${COMPANY.name} وحلولها ومشروعاتها وخدماتها الهندسية. اسألني بشكل مباشر عن النظام أو المشروع أو المنتج اللي عايز تعرف عنه.`
      : `I can answer about ${COMPANY.name}, its solutions, projects and engineering services. Ask me directly about the system, project or product you want to know about.`;
  }

  /* 9. Final fallback */
  if (customerState.goals.includes("reduce_bill")) {
    return ar
      ? "فاهم إن هدفك الأساسي تقليل فاتورة الكهرباء. أقدر أساعدك في تحديد النظام المناسب، لكن محتاج أعرف على الأقل متوسط الفاتورة الشهرية أو استهلاكك بالكيلووات ساعة، وهل محتاج Backup وقت انقطاع الكهرباء."
      : "I understand that reducing the electricity bill is one of your goals. I can help size the right system, but I need at least your average monthly bill or energy consumption, and whether backup is required during outages.";
  }

  return ar
    ? "فاهم سؤالك، لكن محتاج معلومة إضافية عشان ما أفترضش حاجة غلط. قولي الهدف من النظام أو الجهاز/الحمل اللي عايز تشغله، وأنا أكمل معاك."
    : "I understand the question, but I need one more detail so I do not make an unsupported assumption. Tell me the goal of the system or the appliance/load you want to run, and I’ll continue from there.";
}

/* =========================================================
   KNOWLEDGE STATS
========================================================= */

export const KNOWLEDGE_STATS = {
  entries: KNOWLEDGE.length,
  solutions: SOLUTIONS.length,
  projects: PROJECTS.length,
};