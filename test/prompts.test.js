import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FIELDS, setMaps } from "../public/js/maps.js";
import { buildGradeRequest, buildLessonRequest } from "../public/js/lesson.js";

setMaps(Object.fromEntries(FIELDS.map((f) => [f.id, JSON.parse(readFileSync(`concept-maps/${f.file}`, "utf8"))])));

function walk(schema, fn) {
  fn(schema);
  for (const v of Object.values(schema.properties || {})) walk(v, fn);
  if (schema.items) walk(schema.items, fn);
}

test("lesson request stays in the map and has a strict schema", () => {
  const r = buildLessonRequest({ field: "pf", new_id: "pf.emergency_fund", recall_id: "pf.cash_flow", review_ids: ["pf.gross_vs_net"], learner: { learned_ids: ["pf.gross_vs_net", "pf.cash_flow", "pf.budgeting", "pf.fixed_vs_variable"] } });
  assert.match(r.user, /Emergency fund/);
  assert.match(r.user, /Cash flow/);
  assert.ok(r.schema.required.includes("recall"));
  assert.equal(r.meta.activity, "choices");
  assert.ok(!r.schema.required.includes("game"), "choices lessons don't add a second game");
  const g = buildLessonRequest({ field: "pf", new_id: "pf.compound_interest", recall_id: "pf.interest_apr_apy", learner: {} });
  assert.equal(g.meta.activity, "growth");
  assert.ok(g.schema.required.includes("game"));
  assert.ok(g.schema.properties.activity.properties.scenarios);
  walk(r.schema, (s) => {
    if (s.type === "object") {
      assert.equal(s.additionalProperties, false);
      assert.deepEqual([...s.required].sort(), Object.keys(s.properties).sort());
    }
  });
  assert.deepEqual(r.schema.properties.questions.items.properties.concept_id.enum, ["pf.emergency_fund", "pf.cash_flow", "pf.gross_vs_net"]);
});

test("rejects concepts outside the map or field", () => {
  assert.throws(() => buildLessonRequest({ field: "pf", new_id: "pf.made_up" }), /isn't in the map/);
  assert.throws(() => buildLessonRequest({ field: "pf", new_id: "econ.supply_demand" }), /isn't in the map/);
  assert.throws(() => buildLessonRequest({ field: "econ", new_id: "econ.x" }), /field/);
  const r = buildLessonRequest({ field: "pf", new_id: "pf.cash_flow", recall_id: "pf.nope", review_ids: ["x", "pf.gross_vs_net"] });
  assert.ok(!r.schema.required.includes("recall"));
});

test("grade request adds a follow-up only for confident bets", () => {
  const q = { format: "typed", prompt: "Why?", ideal_answer: "Because", key_points: ["because"] };
  assert.ok(!buildGradeRequest({ concept_id: "pf.cash_flow", question: q, user_answer: "x", bet: 10 }).schema.properties.follow_up);
  assert.ok(buildGradeRequest({ concept_id: "pf.cash_flow", question: q, user_answer: "x", bet: 25 }).schema.properties.follow_up);
});
