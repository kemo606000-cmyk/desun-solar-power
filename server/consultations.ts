import type { IncomingMessage, ServerResponse } from "node:http";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { RequestError, clientIp, consumeQuota, readJson } from "./httpSafety.ts";

const fields = { purpose: 40, solution: 60, governorate: 60, city: 120, name: 120, phone: 30, email: 254, company: 160, details: 2000 };

export function parseConsultation(input: Record<string, unknown>) {
  const lead = Object.fromEntries(Object.entries(fields).map(([name, limit]) => {
    const value = input[name];
    if (typeof value !== "string" || value.length > limit) throw new RequestError(400, "Invalid consultation details");
    return [name, value.trim()];
  })) as Record<keyof typeof fields, string>;
  const monthlyBill = input.monthlyBill;
  if (!lead.purpose || !lead.solution || !lead.governorate || !lead.city || !lead.name
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)
    || !/^\+?\d{8,15}$/.test(lead.phone.replace(/[\s()-]/g, ""))
    || typeof monthlyBill !== "number" || !Number.isFinite(monthlyBill) || monthlyBill <= 0 || monthlyBill > 100_000_000
    || (input.website !== undefined && input.website !== "")) {
    throw new RequestError(400, "Invalid consultation details");
  }
  return { ...lead, email: lead.email.toLowerCase(), monthly_bill: monthlyBill };
}

// The original frontend sends bill as a localized string and expects success:true.
// Convert only the legacy route; the new contract remains strict.
export function normalizeLegacyConsultation(input: Record<string, unknown>) {
  const bill = typeof input.bill === "string" ? input.bill.trim()
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x6f0))
    .replace(/٫/g, ".") : "";
  if (!/^(?:\d+|\d{1,3}(?:[,٬]\d{3})+)(?:\.\d+)?$/.test(bill)) {
    throw new RequestError(400, "Invalid consultation details");
  }
  return { ...input, monthlyBill: Number(bill.replace(/[,٬]/g, "")) };
}

export async function handleConsultation(req: IncomingMessage, res: ServerResponse, db: SupabaseClient | null,
  send: (res: ServerResponse, status: number, data: unknown) => void) {
  try {
    const retry = consumeQuota([["consultation:ip:" + clientIp(req), 8, 3600000], ["consultation:global", 50, 3600000]]);
    if (retry) {
      req.resume();
      res.setHeader("Retry-After", retry);
      throw new RequestError(429, "Too many requests");
    }
    const input = await readJson(req, 8192);
    const legacy = req.url === "/api/leads";
    const lead = parseConsultation(legacy ? normalizeLegacyConsultation(input) : input);
    if (!db) throw new RequestError(503, "Consultation submission unavailable");
    // Retry identical submissions in the same UTC day without creating duplicate leads.
    const legacyId = legacy && typeof input.requestId === "string" && /^[A-Za-z0-9-]{8,64}$/.test(input.requestId)
      ? input.requestId : null;
    const scope = legacyId ? `legacy:${legacyId}:` : new Date().toISOString().slice(0, 10);
    const dedup = createHash("sha256").update(scope).update(JSON.stringify(lead)).digest("hex");
    const { data, error } = await db.rpc("submit_consultation", { lead, dedup });
    if (error || typeof data !== "string") throw new RequestError(503, "Consultation submission unavailable");
    send(res, 201, legacy ? { success: true, reference: data } : { reference: data });
  } catch (error) {
    send(res, error instanceof RequestError ? error.status : 503,
      { error: error instanceof RequestError ? error.message : "Consultation submission unavailable" });
  }
}
