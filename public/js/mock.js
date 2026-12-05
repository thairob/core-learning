// Fake AI answers for trying the app without spending anything.
// Used when the saved API key is the word "demo".
import { getConcept } from "./maps.js";

function q(id, format, extra = {}) {
  const c = getConcept(id);
  const base = {
    concept_id: id,
    format,
    prompt: `(${format}) Question about ${c.name}?`,
    items: [],
    answer: "",
    ideal_answer: c.summary,
    key_points: [c.summary],
    explanation: `Because: ${c.summary}`,
  };
  if (format === "fill_blank") Object.assign(base, { prompt: `${c.name} is about ____ .`, answer: "money" });
  if (format === "order_steps") Object.assign(base, { prompt: "Put these in order.", items: ["First", "Second", "Third", "Fourth"] });
  if (format === "spot_error") Object.assign(base, { prompt: "Money grows on trees. Find the error.", answer: "Money doesn't grow on trees." });
  return { ...base, ...extra };
}

export function mockLesson(r) {
  const fmts = ["fill_blank", "order_steps", "scenario", "spot_error"];
  if (r.mode === "review") {
    const ids = r.schema.properties.questions.items.properties.concept_id.enum;
    return { intro: "Quick review of things you've learned.", questions: ids.map((id, i) => q(id, ["reverse", "scenario", "one_sentence"][i % 3])) };
  }
  const { new_id, recall_id, review_ids } = r.meta;
  const c = getConcept(new_id);
  const out = {
    hook: { title: "A puzzle", story: c.hook },
    sections: [
      { heading: "The idea", body: `${c.summary}\n\n**Key term** in a paragraph.\n- point one\n- point two` },
      { heading: "An example", body: "Say you earn $1,000 (illustrative numbers)." },
    ],
    takeaway: c.summary,
    connection: "This links to economics.",
    questions: [...fmts.map((f) => q(new_id, f)), ...review_ids.map((id) => q(id, "reverse"))],
    sources: (c.sources || []).map((s) => ({ name: s, what_to_look_for: `its explainer on ${c.name.toLowerCase()}` })),
  };
  if (recall_id) out.recall = { question: q(recall_id, "one_sentence"), bridge: "That idea matters for today's puzzle." };
  return out;
}

export function mockGrade(body, r) {
  const a = String(body.user_answer || "").toLowerCase();
  const verdict = a.includes("right") ? "correct" : a.includes("half") ? "partial" : "incorrect";
  const out = { verdict, feedback: `Mock feedback: ${verdict}.` };
  if (r.schema.properties.follow_up) {
    out.misconception = verdict === "correct" ? "" : "You may have mixed this up with something else.";
    out.follow_up = q(body.concept_id, "scenario", { prompt: "(follow-up) Apply it to a new case?" });
  }
  return out;
}
