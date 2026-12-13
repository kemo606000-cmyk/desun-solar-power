import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { once } from "node:events";
import test from "node:test";
import { startOfRange, syntheticDemoHistory } from "../server/demoHistory.ts";
import { consumeQuota } from "../server/httpSafety.ts";
import { getKnowledgeContext, redactChat } from "../server/retrieval.ts";
import { parseConsultation } from "../server/consultations.ts";
import { readAnswerStream } from "../src/aiApi.ts";
import { resolveApiBase } from "../src/apiConfig.ts";

const lead = {
  purpose: "home", solution: "hybrid", governorate: "Cairo", city: "Cairo", name: "Test Lead",
  phone: "01234567890", email: "TEST@example.test", company: "", details: "", monthlyBill: 450,
};

test("Cairo history includes the right day across a daylight-saving transition", () => {
  const now = new Date("2026-04-25T12:00:00Z");
  assert.equal(startOfRange("today", now).toISOString(), "2026-04-24T21:00:00.000Z");
  assert.equal(startOfRange("7d", now).toISOString(), "2026-04-18T22:00:00.000Z");
  for (const range of ["today", "7d", "30d", "1y"] as const) {
    const result = syntheticDemoHistory(range, now);
    assert.equal(result.dataset, "synthetic");
    assert.equal(result.unit, "kW");
    assert.ok(result.readings.length > 0);
    assert.ok(result.readings.every(row => row.source === "demo" && +new Date(row.recorded_at) <= +now));
  }
});

test("grounding uses English and Arabic knowledge fields and redacts contact data", () => {
  assert.match(getKnowledgeContext("how can I contact DESUN"), /knowledge \(contact\)[\s\S]*AR:/);
  assert.match(getKnowledgeContext("ما هو رقم الهاتف"), /knowledge \(contact\)/);
  assert.doesNotMatch(getKnowledgeContext("factory size and annual output"), /company_stats/);
  assert.equal(redactChat("test@example.test 01234567890"), "[email removed] [phone removed]");
});

test("consultation input validation preserves a normalized legitimate draft", () => {
  assert.equal(parseConsultation(lead).email, "test@example.test");
  assert.throws(() => parseConsultation({ ...lead, monthlyBill: -1 }), /Invalid/);
  assert.throws(() => parseConsultation({ ...lead, website: "filled" }), /Invalid/);
});

test("quota blocks the busiest dimension and recovers after its window", () => {
  assert.equal(consumeQuota([["test:ip", 1, 1000], ["test:global", 2, 10000]], 100), 0);
  assert.equal(consumeQuota([["test:ip", 1, 1000], ["test:global", 2, 10000]], 101), 1);
  assert.equal(consumeQuota([["test:new-ip", 1, 1000], ["test:global", 2, 10000]], 101), 0);
  assert.equal(consumeQuota([["test:new-ip", 1, 1000], ["test:global", 2, 10000]], 1101), 9);
  assert.equal(consumeQuota([["test:new-ip", 1, 1000], ["test:global", 2, 10000]], 10100), 0);
});

test("SSE preserves UTF-8 split across packets and reports incomplete responses", async () => {
  const encode = (text: string) => new ReadableStream<Uint8Array>({
    start(controller) {
      for (const byte of new TextEncoder().encode(text)) controller.enqueue(Uint8Array.of(byte));
      controller.close();
    },
  });
  const progress: string[] = [];
  assert.equal(await readAnswerStream(encode('data: {"delta":"أهلاً"}\r\n\r\ndata: {"delta":" 中国"}\n\ndata: {"done":true}\n\n'), value => progress.push(value)), "أهلاً 中国");
  assert.deepEqual(progress, ["أهلاً", "أهلاً 中国"]);
  await assert.rejects(readAnswerStream(encode('data: {"delta":"stopped"}\n\n')), /interrupted/);
});

test("production and native targets require HTTPS while local web development can use HTTP", () => {
  assert.equal(resolveApiBase("http://127.0.0.1:3001", false, false), null);
  assert.equal(resolveApiBase("http://127.0.0.1:3001", true, true), null);
  assert.equal(resolveApiBase("http://127.0.0.1:3001", true, false), "http://127.0.0.1:3001");
  assert.equal(resolveApiBase("https://example.test/api/ai/", false, false), "https://example.test");
});

test("HTTP integration keeps public history synthetic and gates customer, AI and consultation operations", async t => {
  const local = createServer();
  local.listen(0, "127.0.0.1");
  await once(local, "listening");
  const address = local.address();
  assert.ok(address && typeof address === "object");
  await new Promise<void>(resolve => local.close(() => resolve()));
  const { port } = address;
  const child = spawn(process.execPath, ["--import", "tsx", "server/index.ts"], {
    env: { ...process.env, NODE_ENV: "production", PORT: String(port), MONITOR_MODE: "demo",
      DEMO_HISTORY_SOURCE: "synthetic", SUPABASE_URL: "", SUPABASE_SECRET_KEY: "", OPENAI_API_KEY: "", AI_ALLOW_GUESTS: "true" },
  });
  t.after(() => child.kill());
  const base = `http://127.0.0.1:${port}`;
  await Promise.race([
    once(child.stdout!, "data"),
    once(child, "exit").then(() => assert.fail("Server exited before becoming ready")),
  ]);
  const request = (path: string, options?: RequestInit) => fetch(base + path, { ...options, signal: AbortSignal.timeout(5000) });
  for (const range of ["today", "7d", "30d", "1y"]) {
    const response = await request("/api/monitor/history?range=" + range);
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.equal(data.mode, "demo");
    assert.equal(data.range, range);
    assert.ok(data.readings.length);
  }
  assert.equal((await request("/api/monitor/history?range=invalid")).status, 400);
  const allowed = await request("/api/monitor", { headers: { Origin: "https://desun-solar-power.vercel.app" } });
  assert.equal(allowed.headers.get("access-control-allow-origin"), "https://desun-solar-power.vercel.app");
  assert.equal(allowed.headers.get("cache-control"), "no-store");
  assert.equal((await request("/api/monitor", { headers: { Origin: "https://example.test" } })).status, 403);
  const health = await request("/api/health");
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok" });
  assert.equal(health.headers.get("strict-transport-security"), "max-age=31536000");
  // Even the legacy guest flag cannot authorize a paid AI call.
  const post = (body: unknown) => ({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  assert.equal((await request("/api/ai", post({ message: "Hello" }))).status, 401);
  assert.equal((await request("/api/ai", post({ message: "x".repeat(17_000) }))).status, 413);
  assert.equal((await request("/api/consultations", post({ ...lead, website: "filled" }))).status, 400);
  assert.equal((await request("/api/consultations", post(lead))).status, 503);
});

test("calculator preserves the existing nominal lifetime model", async () => {
  const { estimateSolarSavings } = await import("../src/solarSavings.ts");
  const values = { monthlyBill: 5000, savingsPercentage: 80, annualBillIncrease: 10, systemLifespan: 25, systemCost: 200000 };
  const estimate = estimateSolarSavings(values);
  const manual = Array.from({length: 25}, (_, year) => 48000 * 1.1 ** year).reduce((a, b) => a + b);
  assert.equal(estimate.yearOne, 48000);
  assert.ok(Math.abs(estimate.totalSavings - manual) < .00001);
  assert.equal(Math.round(estimate.roi), 2260);
  assert.equal(estimateSolarSavings({ ...values, monthlyBill: 0 }).payback, null);
  assert.equal(estimateSolarSavings({ ...values, annualBillIncrease: 0 }).totalSavings, 1200000);
});
