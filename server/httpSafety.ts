import type { IncomingMessage, ServerResponse } from "node:http";
import { isIP } from "node:net";

export class RequestError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

const origins = new Set([
  "https://desun-solar-power.vercel.app",
  "https://localhost", "capacitor://localhost",
  ...(process.env.NODE_ENV === "production" ? [] : ["http://localhost:3000", "http://localhost:5173", "http://localhost:8100"]),
  ...(process.env.CORS_ALLOWED_ORIGINS ?? "").split(",").map(s => s.trim()).filter(s => /^https?:\/\/[^/*?#]+$/.test(s)),
]);

export function prepareResponse(req: IncomingMessage, res: ServerResponse) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (process.env.NODE_ENV === "production") res.setHeader("Strict-Transport-Security", "max-age=31536000");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
  res.setHeader("Vary", "Origin");
  const origin = req.headers.origin;
  if (!origin) return true;
  if (!origins.has(origin)) return false;
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  return true;
}

export async function readJson(req: IncomingMessage, limit = 16384): Promise<Record<string, unknown>> {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] ?? "")) {
    req.resume();
    throw new RequestError(415, "Expected JSON");
  }
  if (Number(req.headers["content-length"]) > limit) {
    req.resume();
    throw new RequestError(413, "Request too large");
  }
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    bytes += buffer.length;
    if (bytes > limit) {
      req.resume();
      throw new RequestError(413, "Request too large");
    }
    chunks.push(buffer);
  }
  try {
    const parsed = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks)));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    return parsed;
  } catch { throw new RequestError(400, "Invalid JSON"); }
}

export function clientIp(req: IncomingMessage) {
  const forwarded = req.headers["x-forwarded-for"];
  // Only enable when a trusted, exclusive ingress appends the peer address.
  const last = typeof forwarded === "string" ? forwarded.split(",").at(-1)?.trim() : undefined;
  if (process.env.TRUST_PROXY_LAST_HOP === "true" && last && isIP(last)) return last;
  return req.socket.remoteAddress ?? "unknown";
}

type Rule = readonly [key: string, limit: number, windowMs: number];
const counters = new Map<string, { count: number; expiry: number }>();

export function consumeQuota(rules: Rule[], now = Date.now()) {
  for (const [key, record] of counters) if (record.expiry <= now) counters.delete(key);
  const exhausted = rules.map(([key, limit]) => {
    const record = counters.get(key);
    return record && record.count >= limit ? record.expiry - now : 0;
  });
  if (exhausted.some(Boolean) || counters.size >= 10000) {
    return Math.max(1, Math.ceil(Math.max(...exhausted) / 1000));
  }
  for (const [key, , windowMs] of rules) {
    const existing = counters.get(key);
    if (existing) existing.count++;
    else counters.set(key, { count: 1, expiry: now + windowMs });
  }
  return 0;
}
