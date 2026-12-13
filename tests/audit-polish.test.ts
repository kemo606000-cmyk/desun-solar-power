import assert from "node:assert/strict";
import test from "node:test";
import { resolveLocationRoute } from "../src/routes.ts";
import { estimateSolarSavings } from "../src/solarSavings.ts";

test("clean links and existing hash routes resolve without swallowing unknown routes", () => {
  for (const name of ["solutions", "projects", "monitor", "more", "calculator", "consultation", "about", "services", "partners", "contact", "privacy", "terms"]) {
    assert.deepEqual(resolveLocationRoute(`/${name}`, ""), { name });
    assert.deepEqual(resolveLocationRoute("/", `#/${name}`), { name });
  }
  assert.deepEqual(resolveLocationRoute("/", ""), { name: "home" });
  assert.deepEqual(resolveLocationRoute("/monitor", "#/projects"), { name: "projects" });
  assert.deepEqual(resolveLocationRoute("/", "#/monitor/analytics?utm_source=test"), { name: "monitor-section", section: "analytics" });
  assert.deepEqual(resolveLocationRoute("/", "#/solution/hybrid"), { name: "solution", id: "energy-storage" });
  assert.deepEqual(resolveLocationRoute("/does-not-exist", ""), { name: "not-found" });
  assert.deepEqual(resolveLocationRoute("/", "#/login"), { name: "account" });
});

test("calculator retains existing nominal savings and payback methodology", () => {
  const result = estimateSolarSavings({ monthlyBill: 5000, savingsPercentage: 80, systemCost: 200000, systemLifespan: 25, annualBillIncrease: 10 });
  assert.equal(result.yearOne, 48000);
  assert.equal(Math.round(result.totalSavings), 4720659);
  assert.equal(Math.round(result.payback! * 100), 365);
  assert.equal(estimateSolarSavings({ monthlyBill: 0, savingsPercentage: 80, systemCost: 200000, systemLifespan: 25, annualBillIncrease: 10 }).payback, null);
});
