import assert from "node:assert/strict";
import test from "node:test";
import { KNOWLEDGE } from "../src/aiKnowledge.ts";
import { getKnowledgeContext } from "../server/retrieval.ts";
import { PROJECTS } from "../src/data.ts";

test("public reference count matches the assistant knowledge", () => {
  assert.equal(PROJECTS.length, 5);
  for (const id of ["projects", "projects_deep_8"]) {
    const entry = KNOWLEDGE.find(e => e.id === id)!;
    assert.match(entry.answerEn, /five project references/);
    for (const project of PROJECTS) assert.ok(entry.answerEn.includes(project.name), project.name);
  }
});
test("unconfirmed Plaza capacity is not presented as a fact", () => {
  const context = getKnowledgeContext("Plaza Al Salam capacity 500 kwp");
  assert.match(context, /does not disclose a confirmed capacity/);
  assert.doesNotMatch(context, /1,240|820 tons|at 500 kWp/);
});
test("parking is not asserted to be a sixth reference", () => {
  const entry = KNOWLEDGE.find(e => e.id === "parking")!;
  assert.match(entry.answerEn, /not listed as a separate reference/);
  assert.doesNotMatch(KNOWLEDGE.map(e=>e.answerEn).join("\n"), /six reference projects|including Desun Factory and Factory Parking/);
});
