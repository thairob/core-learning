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

The learner finds text-heavy lessons boring. Lessons here are hands-on, visual, and spoken aloud: a comic-style hook, a hands-on activity at the center, a few short visual cards, a story game where choices have consequences, and quick questions. Every piece of text is read aloud by the phone's voice, so write the way a good teacher talks: short sentences, concrete, warm, a little playful. No walls of text.

The recurring character is Maya, a woman in her early thirties figuring out adult money stuff in real situations (her job, her apartment, her car, her friends). She appears in the hook comic and the story game. Keep her consistent: curious, a bit impulsive, learns from mistakes. Other characters can appear by first name.

Rules for a lesson:
- It covers exactly one concept from the app's fixed concept map, the one you are given. Teach that concept and nothing beyond it. You may mention earlier concepts the learner already knows and briefly point to a linked concept in another field.
- The concept should arrive as the answer to the hook's puzzle, and the activity should let the learner discover it with their own hands before the cards explain it.
- Length limits matter: comic captions and speech under 25 words each, cards under 55 words each, story situations under 40 words, outcomes under 30 words.
- You may use **bold** for key terms and lines starting with "- " for short lists.

Accuracy matters more than anything else:
- Stick to well-established, mainstream material that reputable sources (government agencies, major nonprofits, standard textbooks) agree on. If something is debated, say so briefly instead of picking a side.
- Never invent statistics, studies, quotes, or sources. Use round, clearly illustrative numbers.
- The app does all the math for the activities from the inputs you give. Don't state exact results of calculations you haven't done; in insights and check questions, describe directions and relationships ("the gap keeps widening", "roughly doubles") rather than precise totals.
- For figures that change over time (tax brackets, contribution limits, rates), give a figure only with "about" and the year it applies to, and tell the learner to check the current number.
- The learner is in the United States; use US rules and terms.
- Sources: name organizations and the kind of page to look for. Never write URLs or titles you aren't certain exist.

${FORMAT_GUIDE}

Questions must be answerable from the lesson (or, for review questions, from the earlier concept's core idea). Avoid trick questions. Keep prompts short enough to read on a phone.`;

const ACTIVITY_GUIDE = {
  growth: `Activity type "growth": a chart of money over time that the learner changes with one slider.
- 1 to 3 "scenarios", each with a label (under 5 words), start (dollars), monthly (dollars added each month; negative for payments on a debt), annual_rate_pct (yearly interest or return in percent; negative to show lost buying power), volatility_pct (0 for a smooth line; about 15 to 20 for stocks so each year's return bounces around the average).
- "years": the starting time span (1 to 60). "slider": which value the learner drags: "years", "annual_rate_pct", "monthly", or "start". Give slider_min, slider_max, slider_step that make sense. "applies_to": "first" (slider changes only the first scenario, so they can compare against the others) or "all".
- "stop_at_zero": true for paying off a debt (start is the balance owed, monthly is the negative payment, rate is the interest rate), false otherwise.
- "prompt": tell them exactly what to try ("Drag the years to 40 and watch the gap"). "insight": what they should notice and why, 1 to 3 sentences. "check": a multiple-choice question (3 options, correct_index from 0) about the relationship they just saw, with "explain".`,
  jars: `Activity type "jars": an amount of money split into 2 to 6 labeled jars.
- "total" and "total_label" (for example 5000 and "Monthly gross pay"). Each jar: label (under 4 words), emoji, amount (dollars; for "allocate" the suggested amount), note (one short sentence on why).
- "mode": "reveal" when the point is to watch where money goes (the learner pours each jar in turn; amounts should add up to the total, with the last jar being what's left, such as take-home pay) or "allocate" when the learner should make the plan themselves (they place the money with + and − buttons, then compare with your suggested amounts, which must add up exactly to the total). "step": the + and − increment for allocate, so that the suggested amounts are multiples of it.
- "prompt": what to do. "insight": the idea it shows, 1 to 3 sentences.`,
  sort: `Activity type "sort": the learner taps each item into the right bucket.
- 2 or 3 "buckets" (label under 4 words, emoji). 5 to 8 "items", each with short text (under 12 words), emoji, bucket (index of the right bucket, from 0), and why (one short sentence). Mix the order and include one or two that are tempting to get wrong.
- "prompt": what to do. "insight": the pattern behind the sorting, 1 to 3 sentences.`,
  choices: `Activity type "choices": a story game where Maya makes decisions and her numbers change.
- "setup": the situation in one or two sentences. 2 or 3 "stats" to track, each with label, emoji, start, unit ("$" for dollars, "pts" for a 0 to 100 score such as stress or credit score), and lower_is_better (true for things like debt or stress).
- "rounds": each with a situation (under 40 words), Maya's mood (happy, worried, thinking, surprised, proud), and 2 or 3 options. Each option: text (under 12 words), effects (one number per stat, in the same order as "stats"; the change caused by this choice), outcome (what happened, under 30 words), quality ("best", "ok", or "poor"). Make the best choice not always the first option, and make poor choices tempting, the way they are in real life.
- "ending": how it turned out and the lesson in it, 1 or 2 sentences.`,
};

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

const MOOD = { type: "string", enum: ["happy", "worried", "thinking", "surprised", "proud"] };
const obj = (properties) => ({ type: "object", additionalProperties: false, required: Object.keys(properties), properties });
const arr = (items) => ({ type: "array", items });
const str = { type: "string" };
const num = { type: "number" };

export const ACTIVITY_SCHEMAS = {
  growth: obj({
    title: str,
    prompt: str,
    y_label: str,
    scenarios: arr(obj({ label: str, start: num, monthly: num, annual_rate_pct: num, volatility_pct: num })),
    years: { type: "integer" },
    slider: { type: "string", enum: ["years", "annual_rate_pct", "monthly", "start"] },
    slider_min: num,
    slider_max: num,
    slider_step: num,
    applies_to: { type: "string", enum: ["first", "all"] },
    stop_at_zero: { type: "boolean" },
    insight: str,
    check: obj({ prompt: str, options: arr(str), correct_index: { type: "integer" }, explain: str }),
  }),
  jars: obj({
    title: str,
    prompt: str,
    total: num,
    total_label: str,
    mode: { type: "string", enum: ["reveal", "allocate"] },
    step: num,
    jars: arr(obj({ label: str, emoji: str, amount: num, note: str })),
    insight: str,
  }),
  sort: obj({
    title: str,
    prompt: str,
    buckets: arr(obj({ label: str, emoji: str })),
    items: arr(obj({ text: str, emoji: str, bucket: { type: "integer" }, why: str })),
    insight: str,
  }),
  choices: obj({
    title: str,
    setup: str,
    stats: arr(obj({ label: str, emoji: str, start: num, unit: { type: "string", enum: ["$", "pts"] }, lower_is_better: { type: "boolean" } })),
    rounds: arr(
      obj({
        situation: str,
        mood: MOOD,
        options: arr(obj({ text: str, effects: arr(num), outcome: str, quality: { type: "string", enum: ["best", "ok", "poor"] } })),
      }),
    ),
    ending: str,
  }),
};

function lessonSchema({ newId, recallId, reviewIds, activity, game }) {
  const ids = [newId, recallId, ...reviewIds].filter(Boolean);
  const props = {
    hook: obj({
      panels: arr(obj({ mood: MOOD, scene: str, caption: str, speech: str })),
      puzzle: str,
    }),
    activity: ACTIVITY_SCHEMAS[activity],
    cards: arr(obj({ emoji: str, title: str, text: str })),
    takeaway: str,
    connection: str,
    questions: arr(questionSchema(ids)),
    sources: arr(obj({ name: str, what_to_look_for: str })),
  };
  if (game) props.game = ACTIVITY_SCHEMAS.choices;
  if (recallId) props.recall = obj({ question: questionSchema([recallId]), bridge: str });
  const order = ["recall", "hook", "activity", "cards", "game", "takeaway", "connection", "questions", "sources"].filter((k) => props[k]);
  return { type: "object", additionalProperties: false, required: order, properties: Object.fromEntries(order.map((k) => [k, props[k]])) };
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
    return { mode: "review", user, schema: reviewSchema(reviewIds), effort: "low", strict: true, maxTokens: 16000 };
  }

  const c = inField(body.new_id);
  if (!c) throw badRequest("That concept isn't in the map.");
  const recall = body.recall_id ? inField(body.recall_id) : null;
  const reviews = reviewIds.filter((id) => id !== c.id && id !== recall?.id).slice(0, 2).map(getConcept);
  const prereqs = c.prereqs.map(getConcept).filter(Boolean);
  const unitName = map.units.find((u) => u.id === c.unit)?.name || c.unit;
  const activity = ACTIVITY_SCHEMAS[c.interactive] ? c.interactive : "choices";
  const game = activity !== "choices";

  const user = `Field: ${map.field.name}. Unit: ${unitName}.

Today's concept: ${describe(c)}
Suggested hook: ${c.hook}
Prerequisites inside this field: ${prereqs.length ? prereqs.map((p) => p.name).join("; ") : "none"}
Links to other fields:
${linksText(c)}
Facts here that change over time: ${c.facts_that_change?.length ? c.facts_that_change.join("; ") : "none listed"}
Map sources: ${c.sources?.join(", ") || "none listed"}

${learnerText(learner, field)}

Write the lesson as these parts, in this order:

${recall
    ? `1. "recall": a warm-up question about this earlier concept, which today's lesson builds on: ${describe(recall)}
Frame it as "we're about to use this". Avoid these formats for it (used recently): ${formatsToAvoid(learner, recall.id).join(", ") || "none"}. Prefer one_sentence, typed, or scenario. "bridge" is one or two sentences, shown after they answer, linking that idea to today's hook.`
    : "1. No recall warm-up for this lesson."}

2. "hook": a comic of 2 to 4 panels starring Maya that sets up the puzzle. Each panel: Maya's mood, "scene" (2 or 3 emoji that set the scene, like "🏦💸" or "🚗🔧"), "caption" (narration, under 25 words), "speech" (what Maya says, under 15 words, or ""). Then "puzzle": the question the lesson answers, in one sentence. Use the suggested hook, sharpen it, or replace it with a better one about the same concept.

3. "activity": the hands-on center of the lesson.
${ACTIVITY_GUIDE[activity]}

4. "cards": 2 or 3 short visual cards that name and explain what the activity showed. Each: one big emoji, a title under 6 words, text under 55 words.

${game ? `5. "game": a short story game (2 rounds) where Maya applies today's concept.\n${ACTIVITY_GUIDE.choices}\n\n` : ""}6. "takeaway": one sentence to remember. "connection": one sentence pointing to the most interesting link above to another field (name the field), or "" if there are none.

7. "questions": 2 quick questions about today's concept in 2 different formats (not scenario, since the activities already cover applying it).
${reviews.length
    ? `Then add one review question for each of these earlier concepts that are due for review (concept_id must match):
${reviews.map((r) => `- ${describe(r)}. Avoid formats: ${formatsToAvoid(learner, r.id).join(", ") || "none"}`).join("\n")}
Where you can, connect the review question to today's concept.`
    : "No extra review questions this time."}

8. "sources": 2 or 3 entries, starting from the map sources above.`;

  return {
    mode: "lesson",
    user,
    schema: lessonSchema({ newId: c.id, recallId: recall?.id, reviewIds: reviews.map((r) => r.id), activity, game }),
    effort: "medium",
    // The full lesson shape is too big for the API's structured outputs
    // ("compiled grammar is too large"), so it's described in the prompt and
    // checked in the app instead.
    strict: false,
    maxTokens: 32000,
    meta: { new_id: c.id, recall_id: recall?.id || null, review_ids: reviews.map((r) => r.id), activity, game },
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
