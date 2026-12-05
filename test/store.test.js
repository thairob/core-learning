import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as S from "../public/js/store.js";

const map = JSON.parse(readFileSync("concept-maps/personal-finance.json", "utf8"));
const NOW = Date.UTC(2026, 11, 5, 12);

test("first lesson is the first concept, with no recall", () => {
  const p = S.pickLesson(S.newState(), map, NOW);
  assert.deepEqual(p, { mode: "lesson", new_id: "pf.gross_vs_net", recall_id: null, review_ids: [] });
});

test("next lesson builds on a learned prerequisite and recalls it", () => {
  const s = S.newState();
  S.applyResults(s, [{ concept_id: "pf.gross_vs_net", verdict: "correct", bet: 10, format: "typed" }], "pf.gross_vs_net", NOW);
  const p = S.pickLesson(s, map, NOW + 60_000);
  assert.equal(p.new_id, "pf.cash_flow");
  assert.equal(p.recall_id, "pf.gross_vs_net");
});

test("new concepts always have every prerequisite learned, and never leave the map", () => {
  const s = S.newState();
  let t = NOW;
  const ids = new Set(map.concepts.map((c) => c.id));
  for (let i = 0; i < map.concepts.length; i++) {
    const p = S.pickLesson(s, map, t);
    assert.equal(p.mode, "lesson");
    assert.ok(ids.has(p.new_id));
    const c = map.concepts.find((x) => x.id === p.new_id);
    assert.ok(c.prereqs.every((x) => S.isLearned(s, x)));
    if (p.recall_id) assert.ok(S.isLearned(s, p.recall_id));
    p.review_ids.forEach((r) => assert.ok(S.isLearned(s, r)));
    S.applyResults(s, [{ concept_id: p.new_id, verdict: "correct", bet: 0, format: "typed" }], p.new_id, t);
    t += S.DAY;
  }
  assert.equal(S.pickLesson(s, map, t).mode, "review");
});

test("spaced intervals grow when right and reset when wrong", () => {
  const s = S.newState();
  const id = "pf.gross_vs_net";
  S.updateConcept(s, id, "correct", { now: NOW, isNew: true });
  assert.equal(s.concepts[id].interval, 1);
  S.updateConcept(s, id, "correct", { now: NOW + S.DAY });
  assert.equal(s.concepts[id].interval, 3);
  S.updateConcept(s, id, "correct", { now: NOW + 4 * S.DAY });
  assert.ok(s.concepts[id].interval > 7);
  S.updateConcept(s, id, "incorrect", { now: NOW + 20 * S.DAY });
  assert.equal(s.concepts[id].interval, 1);
  assert.equal(s.concepts[id].lapses, 1);
});

test("confident mistakes come back within half a day and count as weak", () => {
  const s = S.newState();
  S.applyResults(s, [
    { concept_id: "pf.gross_vs_net", verdict: "correct", bet: 0, format: "typed" },
    { concept_id: "pf.gross_vs_net", verdict: "incorrect", bet: 50, format: "scenario" },
  ], "pf.gross_vs_net", NOW);
  const cs = s.concepts["pf.gross_vs_net"];
  assert.equal(cs.confidentMisses, 1);
  assert.ok(cs.due - NOW <= S.DAY / 2);
  assert.deepEqual(S.weakIds(s, map), ["pf.gross_vs_net"]);
});

test("due concepts show up as review in the next lesson", () => {
  const s = S.newState();
  S.applyResults(s, [{ concept_id: "pf.gross_vs_net", verdict: "correct", bet: 0, format: "typed" }], "pf.gross_vs_net", NOW);
  S.applyResults(s, [{ concept_id: "pf.cash_flow", verdict: "correct", bet: 0, format: "typed" }], "pf.cash_flow", NOW);
  S.applyResults(s, [{ concept_id: "pf.budgeting", verdict: "correct", bet: 0, format: "typed" }], "pf.budgeting", NOW);
  const p = S.pickLesson(s, map, NOW + 2 * S.DAY);
  assert.ok(p.recall_id);
  assert.ok(p.review_ids.length >= 1);
  assert.ok(!p.review_ids.includes(p.recall_id));
});

test("bets", () => {
  assert.equal(S.betDelta(25, "correct"), 30);
  assert.equal(S.betDelta(25, "partial"), 0);
  assert.equal(S.betDelta(25, "incorrect"), -25);
});

test("local answer checks", () => {
  assert.ok(S.fillBlankMatches(" The Net Pay. ", "net pay"));
  assert.ok(S.fillBlankMatches("7.5%", "7.5%"));
  assert.ok(!S.fillBlankMatches("", "x"));
  assert.deepEqual(S.orderScore(["a", "c", "b"], ["a", "b", "c"]), { exact: false, fraction: 1 / 3 });
  const sh = S.shuffle(["a", "b", "c"], () => 0.999);
  assert.notDeepEqual(sh, ["a", "b", "c"]);
});

test("streak", () => {
  const s = S.newState();
  S.bumpStreak(s, NOW);
  S.bumpStreak(s, NOW + 1000);
  assert.equal(s.streak.count, 1);
  S.bumpStreak(s, NOW + S.DAY);
  assert.equal(s.streak.count, 2);
  S.bumpStreak(s, NOW + 3 * S.DAY);
  assert.equal(s.streak.count, 1);
});

test("daily top-up keeps bets possible", () => {
  const s = S.newState();
  s.points = 0;
  assert.ok(S.dailyTopUp(s, NOW));
  assert.equal(s.points, 50);
  s.points = 0;
  assert.ok(!S.dailyTopUp(s, NOW + 1000));
  assert.ok(S.dailyTopUp(s, NOW + S.DAY));
});
