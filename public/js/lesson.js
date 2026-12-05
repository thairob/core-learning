// Builds lesson and grading prompts from the concept map, and the JSON shapes
// the AI must answer in. Every concept id is checked against the map first.
import { getConcept, getMap, fieldName } from "./maps.js";

export const FORMATS = [
  "typed",        // short typed answer to a direct question
  "reverse",      // given the description/definition/example, name the concept
  "fill_blank",   // a sentence with ____ to fill
  "spot_error",   // a statement with one planted error to find and fix
  "order_steps",  // put steps or items in the right order
  "one_sentence", // explain it in one sentence
  "scenario",     // apply the concept to a realistic situation
];

const FORMAT_GUIDE = `Question formats:
- typed: a direct question with a short typed answer.
- reverse: give the description, example, or consequence and ask which idea or term it is (the reverse of the usual direction).
- fill_blank: one sentence with exactly one blank written as ____ . "answer" holds the missing word or short phrase.
- spot_error: a short passage (2 to 4 sentences) that sounds right but contains exactly one planted factual or reasoning error. Ask the learner to find and fix it. "answer" names the error and the correction.
- order_steps: 3 to 6 steps, events, or items with one clearly correct order. "items" lists them IN THE CORRECT ORDER (the app shuffles them). The prompt says what the order is (for example "in the order they happen").
- one_sentence: ask the learner to explain the idea, or why it matters, in one sentence.
- scenario: a realistic situation with names and numbers where the learner has to apply the idea to decide or calculate something.
For every format, "ideal_answer" is a model answer, "key_points" lists the 1 to 3 things a correct answer must contain, and "explanation" says why, in 1 to 3 sentences. "items" is an empty list unless the format is order_steps. "answer" is an empty string unless the format is fill_blank or spot_error.`;

export const SYSTEM_PROMPT = `You write lessons for Core Learning, a phone app that teaches an adult the practical basics school skipped, one short lesson a day.

How a lesson works:
- It covers exactly one concept from the app's fixed concept map, the one you are given. Teach that concept and nothing beyond it. You may mention earlier concepts the learner already knows, and briefly point to a linked concept in another field, but don't teach concepts the learner hasn't reached yet.
- It opens with a recall question about an earlier concept that today's lesson builds on, framed as "we're about to use this", when one is given.
- Then a hook: a puzzle, a short story, or a "why does this happen?" question that makes the learner want the answer. The concept arrives as the answer to the hook. A suggested hook is provided; you may use it as-is, sharpen it, or replace it with a better one about the same concept.
- Then the teaching, in 2 to 4 short sections that take about 4 minutes to read in total (roughly 400 to 650 words). Plain, warm, specific language. Concrete numbers and worked examples beat abstractions. Write for a smart adult, not a child. Use short paragraphs. You may use **bold** for key terms and lines starting with "- " for lists. No headings inside a section body.
- It ends with active recall questions in varied formats.

Accuracy matters more than anything else:
- Stick to well-established, mainstream material that reputable sources (government agencies, major nonprofits, standard textbooks) agree on. If something is debated, say so briefly instead of picking a side.
- Never invent statistics, studies, quotes, or sources. Use round, clearly illustrative numbers in examples and say they're illustrative.
- For figures that change over time (tax brackets, contribution limits, rates), describe how the thing works, give a figure only with "about" and the year it applies to, and tell the learner to check the current number.
- The learner is in the United States; use US rules and terms.
- Sources: name organizations and the kind of page to look for (for example "CFPB: its explainer on credit reports"). Never write URLs or titles you aren't certain exist.

${FORMAT_GUIDE}

Questions must be answerable from the lesson (or, for review questions, from the earlier concept's core idea). Avoid trick questions. Keep prompts short enough to read on a phone.`;

function questionSchema(conceptIds) {
  return {
    type: "object",
    additionalProperties: false,
    required: ["concept_id", "format", "prompt", "items", "answer", "ideal_answer", "key_points", "explanation"],
    properties: {
      concept_id: { type: "string", enum: conceptIds },
      format: { type: "string", enum: FORMATS },
      prompt: { type: "string" },
      items: { type: "array", items: { type: "string" } },
      answer: { type: "string" },
      ideal_answer: { type: "string" },
      key_points: { type: "array", items: { type: "string" } },
      explanation: { type: "string" },
    },
  };
}

function lessonSchema({ newId, recallId, reviewIds }) {
  const ids = [newId, recallId, ...reviewIds].filter(Boolean);
  const props = {
    hook: {
      type: "object",
      additionalProperties: false,
      required: ["title", "story"],
      properties: { title: { type: "string" }, story: { type: "string" } },
    },
    sections: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["heading", "body"],
        properties: { heading: { type: "string" }, body: { type: "string" } },
      },
    },
    takeaway: { type: "string" },
    connection: { type: "string" },
    questions: { type: "array", items: questionSchema(ids) },
    sources: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "what_to_look_for"],
        properties: { name: { type: "string" }, what_to_look_for: { type: "string" } },
      },
    },
  };
  const required = ["hook", "sections", "takeaway", "connection", "questions", "sources"];
  if (recallId) {
    props.recall = {
      type: "object",
      additionalProperties: false,
      required: ["question", "bridge"],
      properties: { question: questionSchema([recallId]), bridge: { type: "string" } },
    };
    required.unshift("recall");
  }
  return { type: "object", additionalProperties: false, required, properties: props };
}

function reviewSchema(reviewIds) {
  return {
    type: "object",
    additionalProperties: false,
    required: ["intro", "questions"],
    properties: {
      intro: { type: "string" },
      questions: { type: "array", items: questionSchema(reviewIds) },
    },
  };
}

function describe(c) {
  return `${c.name} [${c.id}]: ${c.summary}`;
}

function linksText(c) {
  if (!c.links?.length) return "none";
  return c.links
    .map((l) => {
      const t = getConcept(l.to);
      return t ? `- ${t.name} (${fieldName(t.field)}, ${l.type}): ${l.why}` : null;
    })
    .filter(Boolean)
    .join("\n");
}

function learnerText(learner, field) {
  const learned = (learner.learned_ids || [])
    .map(getConcept)
    .filter((c) => c && c.field === field)
    .map((c) => c.name);
  const weak = (learner.weak || [])
    .map((w) => {
      const c = getConcept(w.id);
      return c ? `${c.name}${w.confident_misses ? ` (${w.confident_misses} confident mistake${w.confident_misses > 1 ? "s" : ""})` : ""}` : null;
    })
    .filter(Boolean);
  return `Concepts the learner has already covered in this field: ${learned.length ? learned.join("; ") : "none yet (this is their first lesson here)"}.
Weak spots: ${weak.length ? weak.join("; ") : "none known"}.`;
}

function formatsToAvoid(learner, id) {
  const recent = learner.recent_formats?.[id];
  return Array.isArray(recent) && recent.length ? recent.filter((f) => FORMATS.includes(f)).slice(-3) : [];
}

/** Validates the browser's request against the map and builds the prompt. */
export function buildLessonRequest(body) {
  const field = body.field;
  const map = getMap(field);
  if (!map) throw badRequest("Unknown or unavailable field.");
  const inField = (id) => {
    const c = getConcept(id);
    return c && c.field === field ? c : null;
  };
  const learner = body.learner && typeof body.learner === "object" ? body.learner : {};
  const reviewIds = Array.isArray(body.review_ids) ? body.review_ids.filter(inField).slice(0, 5) : [];

  if (body.mode === "review") {
    if (!reviewIds.length) throw badRequest("Nothing to review.");
    const concepts = reviewIds.map(getConcept);
    const user = `Write a short review session (no new teaching) for these concepts the learner studied earlier:
${concepts.map((c) => `- ${describe(c)}\n  Avoid these formats for it (used recently): ${formatsToAvoid(learner, c.id).join(", ") || "none"}`).join("\n")}

${learnerText(learner, field)}

Write one or two questions per concept (two for weak spots), 3 to 8 questions in total, using at least three different formats overall, with at least one scenario question. Put "intro" as one friendly sentence that sets up the review.`;
    return { mode: "review", user, schema: reviewSchema(reviewIds), effort: "low" };
  }

  const c = inField(body.new_id);
  if (!c) throw badRequest("That concept isn't in the map.");
  const recall = body.recall_id ? inField(body.recall_id) : null;
  const reviews = reviewIds.filter((id) => id !== c.id && id !== recall?.id).slice(0, 2).map(getConcept);
  const prereqs = c.prereqs.map(getConcept).filter(Boolean);
  const unitName = map.units.find((u) => u.id === c.unit)?.name || c.unit;

  const user = `Field: ${map.field.name}. Unit: ${unitName}.

Today's concept: ${describe(c)}
Suggested hook: ${c.hook}
Prerequisites inside this field: ${prereqs.length ? prereqs.map((p) => p.name).join("; ") : "none"}
Links to other fields:
${linksText(c)}
Facts here that change over time: ${c.facts_that_change?.length ? c.facts_that_change.join("; ") : "none listed"}
Map sources: ${c.sources?.join(", ") || "none listed"}

${learnerText(learner, field)}

${recall
    ? `Recall opener: write "recall.question" about this earlier concept, which today's lesson builds on: ${describe(recall)}
Frame it as "we're about to use this". Avoid these formats for it (used recently): ${formatsToAvoid(learner, recall.id).join(", ") || "none"}. Prefer one_sentence, typed, or scenario. "recall.bridge" is one or two sentences, shown after they answer, linking that idea to today's hook.`
    : "There is no recall opener for this lesson."}

"connection" is one or two sentences pointing to the most interesting link above to another field (name the field), or an empty string if there are no links.

Questions: write 4 questions about today's concept in at least 3 different formats, including at least one scenario and, where it fits naturally, one spot_error or order_steps. Order them from easier to harder.
${reviews.length
    ? `Then add one review question for each of these earlier concepts that are due for review (concept_id must match):
${reviews.map((r) => `- ${describe(r)}. Avoid formats: ${formatsToAvoid(learner, r.id).join(", ") || "none"}`).join("\n")}
Where you can, make the review question connect to today's concept.`
    : "No extra review questions this time."}

"sources": 2 or 3 entries, starting from the map sources above.`;

  return {
    mode: "lesson",
    user,
    schema: lessonSchema({ newId: c.id, recallId: recall?.id, reviewIds: reviews.map((r) => r.id) }),
    effort: "medium",
    meta: { new_id: c.id, recall_id: recall?.id || null, review_ids: reviews.map((r) => r.id) },
  };
}

// ---------- Grading ----------

const GRADE_SYSTEM = `You grade answers in Core Learning, a phone learning app for adults. Be fair and encouraging but honest.
- "correct": the answer gets the key points right, even if it's worded differently, informal, misspelled, or brief.
- "partial": on the right track but missing a key point or containing a minor error.
- "incorrect": wrong, missing the point, or blank / "I don't know".
"feedback" speaks to the learner directly in 1 to 3 short sentences about THEIR answer: what they got right, what was missing or wrong, and the correct idea. Don't repeat the whole model answer.
Stick to well-established facts. Never invent statistics.`;

function gradeSchema(conceptId, withFollowUp) {
  const props = {
    verdict: { type: "string", enum: ["correct", "partial", "incorrect"] },
    feedback: { type: "string" },
  };
  const required = ["verdict", "feedback"];
  if (withFollowUp) {
    props.misconception = { type: "string" };
    props.follow_up = questionSchema([conceptId]);
    required.push("misconception", "follow_up");
  }
  return { type: "object", additionalProperties: false, required, properties: props };
}

function clip(s, n) {
  return typeof s === "string" ? s.slice(0, n) : "";
}

export function buildGradeRequest(body) {
  const c = getConcept(body.concept_id);
  if (!c || !getMap(c.field)) throw badRequest("That concept isn't in the map.");
  const q = body.question && typeof body.question === "object" ? body.question : {};
  const format = FORMATS.includes(q.format) ? q.format : "typed";
  const confident = Number(body.bet) >= 25;
  const answer = clip(body.user_answer, 2000).trim();
  const items = Array.isArray(q.items) ? q.items.slice(0, 8).map((s) => clip(s, 300)) : [];
  const userOrder = Array.isArray(body.user_order) ? body.user_order.slice(0, 8).map((s) => clip(s, 300)) : [];

  const user = `Concept: ${describe(c)}
Question format: ${format}
Question: ${clip(q.prompt, 2000)}
${format === "order_steps" ? `Correct order:\n${items.map((s, i) => `${i + 1}. ${s}`).join("\n")}\nLearner's order:\n${userOrder.map((s, i) => `${i + 1}. ${s}`).join("\n")}` : ""}
${q.answer ? `Expected answer: ${clip(q.answer, 1000)}` : ""}
Model answer: ${clip(q.ideal_answer, 2000)}
Key points: ${Array.isArray(q.key_points) ? q.key_points.map((k) => clip(k, 300)).join("; ") : ""}

Learner's answer: ${format === "order_steps" ? "(the order above)" : answer || "(blank)"}
The learner bet ${confident ? "a lot of points, so they felt confident" : "few or no points"}.
${confident
    ? `If the verdict is "partial" or "incorrect", this was a confident mistake: fill "misconception" with one or two sentences naming the likely wrong belief and correcting it, and write "follow_up", a new question on the same concept in a DIFFERENT format from "${format}" that targets that misconception (concept_id "${c.id}"). If the verdict is "correct", set "misconception" to an empty string and still write a follow_up question (it will be ignored).`
    : ""}`;

  return { user, schema: gradeSchema(c.id, confident), system: GRADE_SYSTEM };
}

export class BadRequest extends Error {
  constructor(m) {
    super(m);
    this.status = 400;
  }
}
function badRequest(m) {
  return new BadRequest(m);
}
