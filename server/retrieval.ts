import { KNOWLEDGE } from "../src/aiKnowledge.ts";

const normalize = (value: string) => value.toLowerCase().normalize("NFKD")
  .replace(/\p{Mark}/gu, "").replace(/[^\p{Letter}\p{Number}]+/gu, " ").trim();
const ignore = new Set(["the", "and", "for", "what", "how", "can", "you", "desun"]);

export function getKnowledgeContext(query: string) {
  const text = normalize(query);
  const terms = new Set(text.split(" ").filter(word => word.length > 1 && !ignore.has(word)));
  return KNOWLEDGE.filter(entry => !["company_stats"].includes(entry.id)).map(entry => {
    const phrases = [...entry.patterns, ...(entry.keywordsEn ?? []), ...(entry.keywordsAr ?? [])].map(normalize).filter(Boolean);
    const searchable = new Set(normalize(phrases.join(" ")).split(" "));
    const score = phrases.some(phrase => ` ${text} `.includes(` ${phrase} `)) ? 6 : 0;
    return { entry, score: score + [...terms].filter(word => searchable.has(word)).length };
  }).filter(result => result.score > 0).sort((a, b) => b.score - a.score).slice(0, 5)
    .map(({ entry }) => `DESUN knowledge (${entry.id})\nEN: ${entry.answerEn}\nAR: ${entry.answerAr}`)
    .join("\n\n");
}

export function redactChat(text: string) {
  return text
    .replace(/\b[^\s@]+@[^\s@]+\.[^\s@]+\b/gu, "[email removed]")
    .replace(/\b(?:gh[pousr]_|github_pat_|sk-|sb_secret_)[\w-]{12,}/g, "[credential removed]")
    .replace(/(?:\+?20[\s-]?)?\b01[0125](?:[\s-]?\d){8}\b/g, "[phone removed]");
}
