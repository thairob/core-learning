// Plays the app's AI requests against a fake Anthropic server that behaves
// like the real one on the points that matter here: it streams replies as
// server-sent events and rejects big structured-output schemas with the same
// 400 "compiled grammar is too large" error Rob saw.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FIELDS, setMaps } from "../public/js/maps.js";
import { buildGradeRequest, buildLessonRequest, SYSTEM_PROMPT } from "../public/js/lesson.js";
import { mockLesson } from "../public/js/mock.js";

setMaps(Object.fromEntries(FIELDS.map((f) => [f.id, JSON.parse(readFileSync(`concept-maps/${f.file}`, "utf8"))])));
const store = { "core-learning.api-key": "sk-ant-test-not-a-real-key" };
globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => (store[k] = v), removeItem: (k) => delete store[k] };
const { askForJSON, isSchemaTooBig } = await import("../public/js/ai.js");

let calls, replies, grammarLimit, errors;
beforeEach(() => {
  calls = [];
  replies = [];
  errors = [];
  grammarLimit = 4000; // bytes of schema the fake server will compile
});

function sse(text) {
  const ev = (type, data) => `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;
  return (
    ev("message_start", { message: { id: "msg_1", type: "message", role: "assistant", model: "claude-opus-5-5", content: [], stop_reason: null, usage: { input_tokens: 1, output_tokens: 0 } } }) +
    ev("content_block_start", { index: 0, content_block: { type: "text", text: "" } }) +
    ev("content_block_delta", { index: 0, delta: { type: "text_delta", text } }) +
    ev("content_block_stop", { index: 0 }) +
    ev("message_delta", { delta: { stop_reason: "end_turn" }, usage: { output_tokens: 10 } }) +
    ev("message_stop", {})
  );
}

globalThis.fetch = async (url, init) => {
  const body = JSON.parse(init.body);
  const headers = new Headers(init.headers);
  calls.push({ url: String(url), body, headers });
  assert.equal(headers.get("x-api-key"), "sk-ant-test-not-a-real-key");
  assert.ok(String(url).startsWith("https://api.anthropic.com/"));
  const schema = body.output_config?.format?.schema;
  if (schema && JSON.stringify(schema).length > grammarLimit) {
    return new Response(
      JSON.stringify({ type: "error", error: { type: "invalid_request_error", message: "The compiled grammar is too large, which would cause performance issues. Simplify your tool schemas or reduce the number of strict tools." } }),
      { status: 400, headers: { "content-type": "application/json", "request-id": "req_test" } },
    );
  }
  if (errors.length) {
    const message = errors.shift();
    return new Response(JSON.stringify({ type: "error", error: { type: "invalid_request_error", message } }), { status: 400, headers: { "content-type": "application/json" } });
  }
  const text = replies.shift();
  assert.ok(text !== undefined, "unexpected extra request");
  return new Response(sse(text), { status: 200, headers: { "content-type": "text/event-stream" } });
};

function growthLesson() {
  const r = buildLessonRequest({ field: "pf", new_id: "pf.compound_interest", recall_id: "pf.interest_apr_apy", review_ids: ["pf.budgeting"], learner: { learned_ids: ["pf.interest_apr_apy", "pf.budgeting"] } });
  return { r, sample: mockLesson(r) };
}

test("a full lesson is asked for as plain JSON (no grammar), and comes back checked", async () => {
  const { r, sample } = growthLesson();
  assert.equal(r.strict, false);
  replies.push("```json\n" + JSON.stringify(sample) + "\n```");
  const out = await askForJSON({ system: SYSTEM_PROMPT, user: r.user, schema: r.schema, effort: r.effort, strict: r.strict, maxTokens: r.maxTokens });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].body.output_config.format, undefined, "no structured-output schema sent");
  assert.match(calls[0].body.messages[0].content, /Answer in this JSON shape/);
  assert.match(calls[0].body.messages[0].content, /"annual_rate_pct": number/);
  assert.deepEqual(Object.keys(out).sort(), [...r.schema.required].sort());
});

test("small slips are fixed, and a broken reply gets one correction round", async () => {
  const { r, sample } = growthLesson();
  const slipped = structuredClone(sample);
  slipped.hook.panels[0].mood = "Happy"; // capitalized enum
  slipped.activity.years = "30"; // number as text
  const broken = structuredClone(slipped);
  delete broken.takeaway;
  replies.push(JSON.stringify(broken), JSON.stringify(slipped));
  const out = await askForJSON({ system: SYSTEM_PROMPT, user: r.user, schema: r.schema, strict: false });
  assert.equal(calls.length, 2);
  const fix = calls[1].body.messages;
  assert.equal(fix.length, 3);
  assert.match(fix[2].content, /\$\.takeaway is missing/);
  assert.equal(out.hook.panels[0].mood, "happy");
  assert.equal(out.activity.years, 30);
});

test("gives up with a clear message after the correction round fails", async () => {
  const { r } = growthLesson();
  replies.push("not json", "{}");
  await assert.rejects(askForJSON({ system: SYSTEM_PROMPT, user: r.user, schema: r.schema, strict: false }), (e) => {
    assert.match(e.message, /incomplete/);
    assert.match(e.details, /missing/);
    return true;
  });
});

test("a strict request rejected as too big switches to plain JSON by itself", async () => {
  const { r, sample } = growthLesson();
  replies.push(JSON.stringify(sample));
  const out = await askForJSON({ system: SYSTEM_PROMPT, user: r.user, schema: r.schema, strict: true });
  assert.equal(calls.length, 2, "one rejected strict try, one plain try (no pointless retry)");
  assert.ok(calls[0].body.output_config.format);
  assert.equal(calls[1].body.output_config.format, undefined);
  assert.ok(out.activity);
});

test("small requests (grading) still use strict structured outputs", async () => {
  const g = buildGradeRequest({ concept_id: "pf.budgeting", question: { format: "typed", prompt: "Q", ideal_answer: "A", key_points: ["A"] }, user_answer: "A", bet: 50 });
  replies.push(JSON.stringify({ verdict: "Correct", feedback: "Nice.", misconception: "", follow_up: { concept_id: "pf.budgeting", format: "typed", prompt: "Q2", items: [], answer: "", ideal_answer: "A", key_points: ["A"], explanation: "E" } }));
  const out = await askForJSON({ system: g.system, user: g.user, schema: g.schema, effort: "low", maxTokens: 8000 });
  assert.equal(calls.length, 1);
  assert.ok(calls[0].body.output_config.format);
  assert.equal(out.verdict, "correct");
});

test("only real billing errors mention credit", async () => {
  const mk = (msg) => ({ status: 400, error: { error: { message: msg } } });
  assert.ok(isSchemaTooBig(mk("The compiled grammar is too large")));
  assert.ok(isSchemaTooBig(mk("Schema is too complex for compilation.")));
  assert.ok(!isSchemaTooBig(mk("Your credit balance is too low")));
  const { r } = growthLesson();
  errors.push("max_tokens: too big", "max_tokens: too big");
  await assert.rejects(askForJSON({ system: "s", user: "u", schema: r.schema, strict: false }), (e) => {
    assert.doesNotMatch(e.message, /credit/i);
    assert.match(e.details, /max_tokens/);
    return true;
  });
  errors.push("Your credit balance is too low to access the Anthropic API.", "Your credit balance is too low to access the Anthropic API.");
  await assert.rejects(askForJSON({ system: "s", user: "u", schema: r.schema, strict: false }), /out of credit/);
});
