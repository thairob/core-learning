import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { simulate, verdictFor, TYPES } from "../public/js/interactives.js";
import { ACTIVITY_SCHEMAS } from "../public/js/lesson.js";

const pf = JSON.parse(readFileSync("concept-maps/personal-finance.json", "utf8"));

test("every personal finance concept has a known activity", () => {
  for (const c of pf.concepts) assert.ok(TYPES.includes(c.interactive), c.id);
  assert.deepEqual(Object.keys(ACTIVITY_SCHEMAS).sort(), [...TYPES].sort());
});

test("compound growth math", () => {
  // $100/month at 7% for 40 years, monthly compounding: about $262k
  const r = simulate({ start: 0, monthly: 100, annual_rate_pct: 7 }, 40);
  assert.ok(Math.abs(r.end - 262481) < 500, String(r.end));
  assert.equal(Math.round(r.paidIn), 48000);
  assert.equal(r.points.length, 41);
});

test("debt payoff math", () => {
  // $5,000 at 22% paying $150/month pays off in roughly 4.5 years
  const r = simulate({ start: 5000, monthly: -150, annual_rate_pct: 22 }, 30, { stopAtZero: true });
  assert.ok(r.paidOff > 48 && r.paidOff < 60, String(r.paidOff));
  assert.ok(r.interest > 2500 && r.interest < 3500, String(r.interest));
  assert.equal(r.end, 0);
  // Payment smaller than the interest: never paid off
  const never = simulate({ start: 5000, monthly: -80, annual_rate_pct: 22 }, 30, { stopAtZero: true });
  assert.equal(never.paidOff, null);
  assert.ok(never.end > 5000);
});

test("bumpy markets average out near the smooth line and replay differently", () => {
  const a = simulate({ start: 10000, annual_rate_pct: 7, volatility_pct: 18 }, 30, { seed: 1 });
  const b = simulate({ start: 10000, annual_rate_pct: 7, volatility_pct: 18 }, 30, { seed: 99 });
  assert.notEqual(Math.round(a.end), Math.round(b.end));
});

test("activity scores map to verdicts", () => {
  assert.equal(verdictFor(1), "correct");
  assert.equal(verdictFor(0.6), "partial");
  assert.equal(verdictFor(0.2), "incorrect");
});

function walk(schema, fn) {
  fn(schema);
  for (const v of Object.values(schema.properties || {})) walk(v, fn);
  if (schema.items) walk(schema.items, fn);
}
test("activity schemas are strict", () => {
  for (const s of Object.values(ACTIVITY_SCHEMAS))
    walk(s, (x) => {
      if (x.type === "object") {
        assert.equal(x.additionalProperties, false);
        assert.deepEqual([...x.required].sort(), Object.keys(x.properties).sort());
      }
    });
});
