import assert from "node:assert/strict";
import {
  allowed,
  dispatch,
  history,
  keys,
  scenarios,
  seeds,
  snapshot,
} from "../src/monitor/model.ts";
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + " != " + b);
let snapshots = 0,
  dispatches = 0,
  histories = 0;
for (const s of seeds) {
  for (const mode of Object.keys(scenarios)) {
    if (!allowed(s, mode)) continue;
    const r = snapshot(s, mode);
    snapshots++;
    if (mode === "disconnected") {
      assert.equal(r.power, null);
      continue;
    }
    const p = r.power;
    near(p.pv + p.grid - p.battery, p.load + p.loss);
    if (s.type === "On-Grid") {
      near(p.battery, 0);
      assert.equal(r.soc, null);
    }
    if (s.type === "Off-Grid" || mode === "outage") near(p.grid, 0);
    if (mode === "night") near(p.pv, 0);
    if (mode === "charge") assert.ok(p.battery > 0);
    if (mode === "discharge") assert.ok(p.battery < 0);
  }
  for (const capacity of [0.1, 1, 6.4, 1000]) {
    for (const pv of [0, 0.08, 0.3, 0.9, 1]) {
      for (const demand of [0, 0.1, 0.5, 1, 1.4]) {
        for (const outage of [true, false]) {
          const p = dispatch(
            s.type,
            pv * capacity,
            demand * capacity,
            0.3 * capacity,
            0.2 * capacity,
            outage,
          );
          dispatches++;
          near(p.pv + p.grid - p.battery, p.load + p.loss);
          near(p.pv + p.curtailed, pv * capacity);
          near(p.load + p.unserved, demand * capacity);
          for (const k of ["pv", "load", "curtailed", "unserved", "loss"])
            assert.ok(p[k] >= -1e-8);
        }
      }
    }
  }
  for (const range of ["Today", "Week", "Month", "Year"]) {
    const h = history(s, range);
    histories++;
    for (const k of keys)
      near(
        h.points.reduce(
          (a, p) => a + p.values[k] * (range === "Today" ? 0.5 : 1),
          0,
        ),
        h.total[k],
      );
    near(
      h.total.solar * 0.97 + h.total.import + h.total.discharge,
      h.total.home + h.total.export + h.total.charge,
    );
    assert.ok(
      h.self >= -1e-8 &&
        h.self <= 100.0001 &&
        h.independence >= 0 &&
        h.independence <= 100.0001,
    );
    assert.ok(h.peak <= s.capacity && h.lifetime >= h.total.solar);
    if (s.type === "On-Grid") near(h.total.charge + h.total.discharge, 0);
    if (s.type === "Off-Grid") near(h.total.import + h.total.export, 0);
  }
  assert.equal(snapshot(s, "sunny", "error").power, null);
  assert.equal(snapshot(s, "sunny", "offline").power, null);
  near(
    snapshot(s, "sunny").clock - snapshot(s, "sunny", "stale").clock,
    1200000,
  );
}
console.log(
  "Passed:",
  snapshots,
  "applicable scenario snapshots,",
  dispatches,
  "dispatch combinations,",
  histories,
  "history ranges.",
);
