import {
  BETS,
  CONFIDENT_BET,
  DAY,
  applyResults,
  betDelta,
  bumpStreak,
  dailyTopUp,
  chooseField,
  dueIds,
  fillBlankMatches,
  isLearned,
  learnerSummary,
  load,
  newState,
  orderScore,
  pickLesson,
  save,
  shuffle,
} from "./store.js";
import { FIELDS, getMap as mapFor, loadMaps } from "./maps.js";
import { SYSTEM_PROMPT, buildGradeRequest, buildLessonRequest } from "./lesson.js";
import { mockGrade, mockLesson } from "./mock.js";
import { sfx, speak, stopSpeaking, toggleSound, toggleVoice, soundOn, voiceOn, voiceAvailable, unlockAudio, voicesReady, narrationVoices, allVoices, savedVoiceURI, setVoiceURI, previewVoice } from "./audio.js";
import { isQuality } from "./voices.js";
import { maya } from "./visuals.js";
import { mountActivity, verdictFor } from "./interactives.js";
import { DEMO_KEY, askForJSON, cleanKey, clearKey, getKey, isDemo, maskedKey, setKey, testKey } from "./ai.js";

const FORMAT_LABELS = {
  typed: "Quick answer",
  reverse: "Name it",
  fill_blank: "Fill in the blank",
  spot_error: "Spot the error",
  order_steps: "Put in order",
  one_sentence: "One sentence",
  scenario: "Use it",
};

const app = document.getElementById("app");
let state = load(localStorage);
const SESSION_VERSION = 2;
if (state.current && state.current.version !== SESSION_VERSION) state.current = null; // lesson from an older app version
const fields = FIELDS;

function persist() {
  save(localStorage, state);
}

// ---------- helpers ----------

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

/** Tiny formatter: paragraphs, **bold**, and "- " bullet lists. */
function rich(text) {
  const bold = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const isBullet = (l) => /^\s*[-•*]\s+/.test(l);
  return String(text || "")
    .trim()
    .split(/\n\s*\n/)
    .map((block) => {
      let html = "";
      let para = [];
      let list = [];
      const flush = () => {
        if (para.length) html += `<p>${para.map(bold).join("<br>")}</p>`;
        if (list.length) html += `<ul>${list.map((l) => `<li>${bold(l.replace(/^\s*[-•*]\s+/, ""))}</li>`).join("")}</ul>`;
        para = [];
        list = [];
      };
      for (const line of block.split("\n")) {
        if (isBullet(line)) {
          if (para.length) flush();
          list.push(line);
        } else {
          if (list.length) flush();
          para.push(line);
        }
      }
      flush();
      return html;
    })
    .join("");
}

/** Loads the concept maps (once). Throws if they can't be loaded. */
async function getMap(fieldId) {
  await loadMaps();
  const map = mapFor(fieldId);
  if (!map) throw new Error("That field isn't available yet.");
  return map;
}

/** Writes a lesson or review with the AI (or canned content in demo mode). */
async function writeLesson(body) {
  const r = buildLessonRequest(body);
  const lesson = isDemo() ? mockLesson(r) : await askForJSON({ system: SYSTEM_PROMPT, user: r.user, schema: r.schema, effort: r.effort, strict: r.strict, maxTokens: r.maxTokens });
  return { mode: r.mode, meta: r.meta || null, lesson };
}

function concept(map, id) {
  return map.concepts.find((c) => c.id === id);
}

function fmtDate(t) {
  const hours = (t - Date.now()) / 3_600_000;
  if (hours <= 0) return "now";
  if (hours < 20) return `in about ${Math.max(1, Math.round(hours))} hours`;
  const days = Math.round(hours / 24);
  if (days === 1) return "tomorrow";
  if (days < 14) return `in ${days} days`;
  return new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function header(back) {
  return `<header class="top">
    ${back ? `<button class="link back" data-go="${back}">‹ Back</button>` : `<span class="brand">Core Learning</span>`}
    <span class="stats"><span title="Points">◆ ${state.points}</span><span title="Day streak">🔥 ${state.streak.count}</span>
      <button class="icon" id="snd" aria-label="Sound effects ${soundOn() ? "on" : "off"}" title="Sound effects">${soundOn() ? "🔊" : "🔇"}</button>
      ${voiceAvailable() ? `<button class="icon" id="vox" aria-label="Narration ${voiceOn() ? "on" : "off"}" title="Narration">${voiceOn() ? "🗣️" : "🤐"}</button>` : ""}
    </span>
  </header>`;
}

function render(html) {
  app.innerHTML = html;
  window.scrollTo(0, 0);
}

app.addEventListener("click", (e) => {
  unlockAudio();
  const t = e.target.closest("#snd, #vox, .listen");
  if (t) {
    e.preventDefault();
    if (t.id === "snd") toggleSound();
    if (t.id === "vox") toggleVoice();
    if (t.classList.contains("listen")) return speak(t.dataset.say);
    t.outerHTML = header().match(new RegExp(`<button class="icon" id="${t.id}"[^>]*>[^<]*</button>`))?.[0] || "";
    return;
  }
  if (e.target.closest("button")) sfx("tap");
  const go = e.target.closest("[data-go]");
  if (go) {
    e.preventDefault();
    route(go.dataset.go, go.dataset.arg);
  }
});

function route(name, arg) {
  stopSpeaking();
  const screens = { home, settings, progress, plan: () => planScreen(arg), lesson: lessonScreen, quiz: () => quizConcept(arg) };
  (screens[name] || home)();
}

// ---------- screens ----------

async function home() {
  if (!getKey()) return settings(true);
  if (dailyTopUp(state, Date.now())) persist();
  render(`${header()}<main><p class="muted">Loading…</p></main>`);
  try {
    await loadMaps();
  } catch (err) {
    return render(`${header()}<main>${errorBox(err)}<button class="primary" data-go="home">Try again</button></main>`);
  }
  const resume = state.current
    ? `<button class="card resume" data-go="lesson"><span class="eyebrow">In progress</span><strong>${esc(state.current.title)}</strong><span class="muted">Pick up where you left off</span></button>`
    : "";
  render(`${header()}
  <main>
    ${resume}
    <h1>Pick a field, or should I choose?</h1>
    <button class="primary big" id="choose">You choose</button>
    <div class="fields">
      ${fields
        .map((f) =>
          f.enabled
            ? `<button class="field" data-go="plan" data-arg="${f.id}">${esc(f.name)}</button>`
            : `<button class="field" disabled>${esc(f.name)}<span class="soon">Coming soon</span></button>`,
        )
        .join("")}
    </div>
    <nav class="footer-links">
      <button class="link" data-go="progress">Your concepts</button>
      <button class="link" data-go="settings">Settings</button>
    </nav>
  </main>`);
  document.getElementById("choose").onclick = async () => {
    const dueCounts = {};
    for (const f of fields.filter((x) => x.enabled)) {
      try {
        dueCounts[f.id] = dueIds(state, await getMap(f.id), Date.now()).length;
      } catch {
        dueCounts[f.id] = 0;
      }
    }
    const f = chooseField(state, fields, dueCounts);
    if (f) planScreen(f.id);
  };
}

async function planScreen(fieldId) {
  if (state.current) return lessonScreen();
  render(`${header("home")}<main><p class="muted">Loading…</p></main>`);
  let map;
  try {
    map = await getMap(fieldId);
  } catch (err) {
    return render(`${header("home")}<main>${errorBox(err, "home")}</main>`);
  }
  const now = Date.now();
  const pick = pickLesson(state, map, now);
  const name = (id) => esc(concept(map, id)?.name);
  let body;
  if (pick.mode === "lesson") {
    const c = concept(map, pick.new_id);
    body = `<span class="eyebrow">${esc(map.field.name)} · today's lesson</span>
      <h1>${esc(c.name)}</h1>
      <p class="hook-teaser">${esc(c.hook)}</p>
      <ul class="plan">
        ${pick.recall_id ? `<li>Warm-up: recall <strong>${name(pick.recall_id)}</strong>, which this builds on</li>` : ""}
        <li>A short lesson, about 5 minutes</li>
        <li>A few questions with point bets</li>
        ${pick.review_ids.length ? `<li>Quick review: ${pick.review_ids.map(name).join(", ")}</li>` : ""}
      </ul>`;
  } else if (pick.mode === "review") {
    body = `<span class="eyebrow">${esc(map.field.name)}</span><h1>Review session</h1>
      <p>You've covered every concept in this field. Here's a review of: ${pick.review_ids.map(name).join(", ")}.</p>`;
  } else {
    return render(`${header("home")}<main><p>Nothing to do here yet.</p></main>`);
  }
  render(`${header("home")}<main>${body}<button class="primary big" id="start">Start</button></main>`);
  document.getElementById("start").onclick = () => startSession(fieldId, map, pick);
}

async function quizConcept(id) {
  if (state.current) return lessonScreen();
  const fieldId = id.split(".")[0];
  const map = await getMap(fieldId);
  startSession(fieldId, map, { mode: "review", review_ids: [id] });
}

async function startSession(fieldId, map, pick) {
  const teaser = pick.mode === "lesson" ? concept(map, pick.new_id).hook : null;
  render(`${header()}<main class="loading">
    <div class="spinner"></div>
    <p class="muted">Writing your ${pick.mode === "lesson" ? "lesson" : "review"}. This takes about half a minute.</p>
    ${teaser ? `<div class="card"><span class="eyebrow">While you wait, think about this</span><p class="hook-teaser">${esc(teaser)}</p></div>` : ""}
  </main>`);
  try {
    const data = await writeLesson({ field: fieldId, ...pick, learner: learnerSummary(state, map) });
    state.current = buildSession(fieldId, map, pick, data);
    persist();
    lessonScreen();
  } catch (err) {
    render(`${header("home")}<main>${errorBox(err, "home")}<button class="primary" id="retry">Try again</button></main>`);
    document.getElementById("retry").onclick = () => startSession(fieldId, map, pick);
  }
}

function qStep(q, role) {
  const s = { type: "question", role, q, bet: null, answer: "", result: null };
  if (q.format === "order_steps" && q.items?.length) s.order = shuffle(q.items);
  return s;
}

function buildSession(fieldId, map, pick, data) {
  const L = data.lesson;
  const steps = [];
  let title;
  if (data.mode === "lesson") {
    const newId = data.meta.new_id;
    title = concept(map, newId).name;
    if (L.recall) steps.push({ ...qStep(L.recall.question, "recall"), bridge: L.recall.bridge });
    (L.hook?.panels || []).slice(0, 4).forEach((_, i) => steps.push({ type: "panel", i }));
    steps.push({ type: "puzzle" });
    if (L.activity) steps.push({ type: "activity", kind: data.meta.activity, key: "activity", result: null });
    (L.cards || []).slice(0, 3).forEach((_, i) => steps.push({ type: "card", i }));
    if (L.game) steps.push({ type: "activity", kind: "choices", key: "game", result: null });
    steps.push({ type: "takeaway" });
    L.questions.forEach((q) => steps.push(qStep(q, q.concept_id === newId ? "new" : "review")));
  } else {
    title = "Review session";
    steps.push({ type: "intro" });
    L.questions.forEach((q) => steps.push(qStep(q, "review")));
  }
  steps.push({ type: "done" });
  return {
    version: SESSION_VERSION,
    field: fieldId,
    mode: data.mode,
    newId: data.meta?.new_id || null,
    title,
    lesson: L,
    steps,
    idx: 0,
    pointsStart: state.points,
    started: Date.now(),
  };
}

// ---------- lesson player ----------

async function lessonScreen() {
  const cur = state.current;
  if (!cur) return home();
  const map = await getMap(cur.field).catch(() => null);
  if (!map) return render(`${header("home")}<main>${errorBox(new Error("Couldn't load the concept map."), "home")}</main>`);
  const step = cur.steps[cur.idx];
  const progress = Math.round((cur.idx / (cur.steps.length - 1)) * 100);
  const bar = `<div class="progress"><div style="width:${progress}%"></div></div>`;
  const L = cur.lesson;
  let html = "";
  let next = "Continue";

  let say = "";
  if (step.type === "panel") {
    const p = L.hook.panels[step.i];
    const n = L.hook.panels.length;
    html = `<span class="eyebrow">${step.i === 0 ? "Meet Maya" : "Maya's story"} · ${step.i + 1} of ${n}</span>
      <div class="panel pop-in">
        <div class="panel-scene">${esc(p.scene)}</div>
        <div class="panel-main"><div class="maya-box">${maya(p.mood, 110)}</div>
          ${p.speech ? `<div class="bubble speech">${esc(p.speech)}</div>` : ""}</div>
        <p class="caption">${esc(p.caption)}</p>
      </div>`;
    say = `${p.caption} ${p.speech ? `Maya says: ${p.speech}` : ""}`;
    next = step.i + 1 < n ? "Next" : "And then?";
  } else if (step.type === "puzzle") {
    html = `<span class="eyebrow">The puzzle</span>
      <div class="puzzle pop-in"><div class="maya-box">${maya("thinking", 90)}</div><p class="puzzle-q">${esc(L.hook.puzzle)}</p></div>
      <p class="muted small">Take a guess in your head. Then find out with your own hands.</p>`;
    say = L.hook.puzzle;
    next = "Let's find out";
  } else if (step.type === "activity") {
    return activityScreen(cur, step, bar);
  } else if (step.type === "card") {
    const c = L.cards[step.i];
    html = `<span class="eyebrow">${esc(cur.title)} · ${step.i + 1} of ${L.cards.length}</span>
      <div class="explain pop-in"><div class="big-emoji">${esc(c.emoji)}</div><h2>${esc(c.title)}</h2>${rich(c.text)}</div>`;
    say = `${c.title}. ${c.text}`;
  } else if (step.type === "takeaway") {
    say = L.takeaway;
    html = `<span class="eyebrow">The takeaway</span>
      <div class="puzzle pop-in"><div class="maya-box">${maya("proud", 90)}</div><p class="takeaway">${esc(L.takeaway)}</p></div>
      ${L.connection ? `<div class="card connection"><span class="eyebrow">Connection</span>${rich(L.connection)}</div>` : ""}
      ${sourcesBlock(L, cur.title)}
      <p class="muted small">Now let's lock it in. Bet points on each answer before you see it.</p>`;
    next = "Start questions";
  } else if (step.type === "intro") {
    say = L.intro;
    html = `<span class="eyebrow">Review</span><div class="puzzle pop-in"><div class="maya-box">${maya("happy", 90)}</div><div><h1>Quick review</h1>${rich(L.intro)}</div></div>`;
    next = "Start";
  } else if (step.type === "question") {
    return questionScreen(cur, step, map, bar);
  } else if (step.type === "done") {
    return doneScreen(cur, map);
  }

  render(`${header("home")}<main class="lesson">${bar}${html}
    ${say && voiceAvailable() ? `<button class="link listen" data-say="${esc(say)}">🔁 Listen again</button>` : ""}
    <div class="actions"><button class="primary big" id="next">${next}</button></div></main>`);
  document.getElementById("next").onclick = advance;
  speak(say);
}

function activityScreen(cur, step, bar) {
  render(`${header("home")}<main class="lesson">${bar}<span class="eyebrow">${step.key === "game" ? "Maya's call" : "Try it"}</span><div id="act"></div></main>`);
  const spec = cur.lesson[step.key];
  speak(step.kind === "choices" ? "" : spec?.prompt);
  mountActivity(document.getElementById("act"), step.kind, spec, {
    esc,
    rich,
    done: ({ score }) => {
      step.result = { score };
      advance();
    },
  });
}

function advance() {
  stopSpeaking();
  sfx("whoosh");
  state.current.idx = Math.min(state.current.idx + 1, state.current.steps.length - 1);
  persist();
  lessonScreen();
}

function sourcesBlock(L, title) {
  const list = (L.sources || [])
    .map(
      (s) =>
        `<li><strong>${esc(s.name)}</strong>: ${esc(s.what_to_look_for)} <a href="https://duckduckgo.com/?q=${encodeURIComponent(`${s.name} ${title}`)}" target="_blank" rel="noopener">Search</a></li>`,
    )
    .join("");
  return `<details class="sources"><summary>Sources and accuracy</summary>
    <ul>${list}</ul>
    <p class="muted small">Lessons stick to well-established material, but the AI can still get things wrong. Numbers that change each year (tax brackets, limits, rates) are worth checking at the source.</p>
  </details>`;
}

function questionScreen(cur, step, map, bar) {
  const q = step.q;
  const c = concept(map, q.concept_id);
  const roleLabel = { recall: "Warm-up", new: "Check", review: "Review", followup: "Follow-up" }[step.role];
  const intro =
    step.role === "recall"
      ? `<p class="muted">Remember <strong>${esc(c?.name)}</strong>? Explain it, we're about to use it.</p>`
      : step.role === "followup"
        ? `<p class="muted">You bet big on that one and missed. Let's fix it.</p>`
        : step.role === "review"
          ? `<p class="muted">From earlier: <strong>${esc(c?.name)}</strong></p>`
          : "";
  const head = `<span class="eyebrow">${roleLabel} · ${esc(FORMAT_LABELS[q.format] || q.format)}</span>${intro}
    <div class="question">${rich(q.prompt)}</div>`;

  // 1. Bet first.
  if (step.bet === null) {
    render(`${header("home")}<main class="lesson">${bar}${head}
      <p class="bet-ask">Before you answer: how sure are you that you know this?</p>
      <div class="bets">${BETS.map(
        (b) =>
          `<button class="bet" data-bet="${b.value}" ${b.value > Math.max(state.points, 0) && b.value ? "disabled" : ""}>
            <strong>${b.label}</strong><span>${b.value ? `bet ${b.value}` : "no bet"}</span></button>`,
      ).join("")}</div></main>`);
    speak(`${step.role === "recall" ? `Remember ${c?.name}? ` : ""}${q.prompt} How sure are you?`);
    app.querySelectorAll("[data-bet]").forEach((btn) => {
      btn.onclick = () => {
        step.bet = Number(btn.dataset.bet);
        if (step.bet) sfx("coin");
        persist();
        lessonScreen();
      };
    });
    return;
  }

  // 3. Result.
  if (step.result) {
    const r = step.result;
    const verdictText = { correct: "Correct", partial: "Partly right", incorrect: "Not quite" }[r.verdict];
    const delta = r.delta > 0 ? `+${r.delta}` : `${r.delta}`;
    const yourAnswer =
      q.format === "order_steps"
        ? `<ol>${step.order.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`
        : `<p>${esc(step.answer) || "<em>(no answer)</em>"}</p>`;
    const right =
      q.format === "order_steps"
        ? `<ol>${q.items.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`
        : q.format === "fill_blank" && q.answer
          ? `<p><strong>${esc(q.answer)}</strong></p>`
          : rich(q.ideal_answer);
    render(`${header("home")}<main class="lesson">${bar}${head}
      <div class="verdict ${r.verdict}"><strong>${verdictText}</strong><span>${delta} points</span></div>
      ${r.feedback ? `<div class="feedback">${rich(r.feedback)}</div>` : ""}
      ${r.misconception ? `<div class="card warn"><span class="eyebrow">The mix-up</span>${rich(r.misconception)}<p class="muted small">You'll get a follow-up question on this before the lesson ends, and it'll come back soon.</p></div>` : ""}
      <details ${r.verdict === "correct" ? "" : "open"}><summary>Your answer vs. a strong answer</summary>
        <span class="eyebrow">You</span>${yourAnswer}<span class="eyebrow">Strong answer</span>${right}
        ${q.explanation ? `<span class="eyebrow">Why</span>${rich(q.explanation)}` : ""}
      </details>
      ${step.role === "recall" && step.bridge ? `<div class="card connection"><span class="eyebrow">Why this matters today</span>${rich(step.bridge)}</div>` : ""}
      <div class="actions"><button class="primary big" id="next">Continue</button></div></main>`);
    document.getElementById("next").onclick = advance;
    speak(`${verdictText}. ${r.feedback || ""} ${r.misconception || ""} ${step.role === "recall" && step.bridge ? step.bridge : ""}`);
    return;
  }

  // 2. Answer.
  let input;
  if (q.format === "order_steps") {
    input = `<ol class="order">${step.order
      .map(
        (s, i) => `<li><span>${esc(s)}</span><span class="moves">
        <button class="move" data-move="${i}" data-dir="-1" ${i === 0 ? "disabled" : ""} aria-label="Move up">▲</button>
        <button class="move" data-move="${i}" data-dir="1" ${i === step.order.length - 1 ? "disabled" : ""} aria-label="Move down">▼</button></span></li>`,
      )
      .join("")}</ol>`;
  } else {
    const rows = q.format === "fill_blank" ? 1 : q.format === "scenario" || q.format === "spot_error" ? 4 : 3;
    input = `<textarea id="answer" rows="${rows}" placeholder="${q.format === "fill_blank" ? "The missing word or phrase" : "Type your answer"}">${esc(step.answer)}</textarea>`;
  }
  render(`${header("home")}<main class="lesson">${bar}${head}
    <p class="muted small">Your bet: ${step.bet || "none"}</p>
    ${input}
    <div class="actions">
      <button class="primary big" id="submit">Check</button>
      <button class="link" id="idk">I don't know</button>
    </div></main>`);

  const ta = document.getElementById("answer");
  if (ta) {
    ta.oninput = () => {
      step.answer = ta.value;
      persist();
    };
  }
  app.querySelectorAll("[data-move]").forEach((btn) => {
    btn.onclick = () => {
      const i = Number(btn.dataset.move);
      const j = i + Number(btn.dataset.dir);
      [step.order[i], step.order[j]] = [step.order[j], step.order[i]];
      persist();
      lessonScreen();
    };
  });
  document.getElementById("idk").onclick = () => finishQuestion(cur, step, { verdict: "incorrect", feedback: "" });
  document.getElementById("submit").onclick = async (e) => {
    if (q.format !== "order_steps" && !step.answer.trim()) {
      ta.focus();
      return;
    }
    e.target.disabled = true;
    e.target.textContent = "Checking…";
    try {
      finishQuestion(cur, step, await grade(step));
    } catch (err) {
      e.target.disabled = false;
      e.target.textContent = "Check";
      app.querySelector(".actions").insertAdjacentHTML("beforebegin", errorBox(err));
    }
  };
}

/** Grades locally when it can (exact blanks, orderings), otherwise asks the AI. */
async function grade(step) {
  const q = step.q;
  const confident = step.bet >= CONFIDENT_BET;
  if (q.format === "fill_blank" && q.answer && fillBlankMatches(step.answer, q.answer)) {
    return { verdict: "correct", feedback: "" };
  }
  if (q.format === "order_steps") {
    const { exact, fraction } = orderScore(step.order, q.items);
    if (exact) return { verdict: "correct", feedback: "" };
    if (!confident) {
      return {
        verdict: fraction >= 0.5 ? "partial" : "incorrect",
        feedback: `${Math.round(fraction * q.items.length)} of ${q.items.length} in the right spot. Compare with the right order below.`,
      };
    }
  }
  const body = { concept_id: q.concept_id, question: q, user_answer: step.answer, user_order: step.order, bet: step.bet };
  const r = buildGradeRequest(body);
  if (isDemo()) return mockGrade(body, r);
  return askForJSON({ system: r.system, user: r.user, schema: r.schema, effort: "low", maxTokens: 8000 });
}

function finishQuestion(cur, step, r) {
  const delta = betDelta(step.bet, r.verdict);
  state.points += delta;
  step.result = { verdict: r.verdict, feedback: r.feedback || "", delta, misconception: "" };
  const confidentMiss = r.verdict !== "correct" && step.bet >= CONFIDENT_BET;
  if (confidentMiss && r.misconception) step.result.misconception = r.misconception;
  if (confidentMiss && r.follow_up && step.role !== "followup") {
    // Extra follow-up: re-ask in a different format before the lesson ends.
    const doneIdx = cur.steps.length - 1;
    cur.steps.splice(doneIdx, 0, qStep({ ...r.follow_up, concept_id: step.q.concept_id }, "followup"));
  }
  sfx(r.verdict === "incorrect" ? "wrong" : r.verdict);
  persist();
  lessonScreen();
}

function doneScreen(cur, map) {
  if (!cur.applied) {
    const now = Date.now();
    const results = cur.steps
      .filter((s) => s.type === "question" && s.result)
      .map((s) => ({ concept_id: s.q.concept_id, verdict: s.result.verdict, bet: s.bet, format: s.q.format }))
      .concat(
        cur.steps
          .filter((s) => s.type === "activity" && s.result && s.result.score !== null && cur.newId)
          .map((s) => ({ concept_id: cur.newId, verdict: verdictFor(s.result.score), bet: 0, format: `activity:${s.kind}` })),
      );
    sfx("levelup");
    applyResults(state, results, cur.newId, now);
    if (cur.mode === "lesson") state.lessons += 1;
    bumpStreak(state, now);
    state.fieldLastStudied[cur.field] = now;
    cur.applied = true;
    persist();
  }
  const qs = cur.steps.filter((s) => s.type === "question" && s.result);
  const right = qs.filter((s) => s.result.verdict === "correct").length;
  const gained = state.points - cur.pointsStart;
  const ids = [...new Set(qs.map((s) => s.q.concept_id))];
  const learnedCount = map.concepts.filter((c) => isLearned(state, c.id)).length;
  render(`${header()}<main>
    <div class="maya-box center pop-in">${maya("proud", 100)}</div>
    <span class="eyebrow">Done</span>
    <h1>${cur.mode === "lesson" ? `Lesson done: ${esc(cur.title)}` : "Review complete"}</h1>
    <div class="summary">
      <div><strong>${right}/${qs.length}</strong><span>correct</span></div>
      <div><strong>${gained >= 0 ? "+" : ""}${gained}</strong><span>points</span></div>
      <div><strong>${learnedCount}/${map.concepts.length}</strong><span>concepts</span></div>
    </div>
    <h3>Coming back</h3>
    <ul class="plan">${ids
      .map((id) => `<li><strong>${esc(concept(map, id)?.name)}</strong>: review ${fmtDate(state.concepts[id]?.due)}</li>`)
      .join("")}</ul>
    ${cur.mode === "lesson" ? sourcesBlock(cur.lesson, cur.title) : ""}
    <button class="primary big" id="finish">Finish</button>
  </main>`);
  document.getElementById("finish").onclick = () => {
    state.current = null;
    persist();
    home();
  };
}

// ---------- progress (simple list; the visual knowledge map comes later) ----------

async function progress() {
  render(`${header("home")}<main><p class="muted">Loading…</p></main>`);
  const enabled = fields.filter((f) => f.enabled);
  let html = "";
  const now = Date.now();
  for (const f of enabled) {
    const map = await getMap(f.id);
    const learnedN = map.concepts.filter((c) => isLearned(state, c.id)).length;
    html += `<h2>${esc(map.field.name)} <span class="muted small">${learnedN}/${map.concepts.length}</span></h2>`;
    for (const u of map.units) {
      const cs = map.concepts.filter((c) => c.unit === u.id).sort((a, b) => a.order - b.order);
      html += `<h3>${esc(u.name)}</h3><ul class="concepts">${cs
        .map((c) => {
          const s = state.concepts[c.id];
          if (s?.learned) {
            const due = s.due <= now;
            return `<li><button class="concept learned ${due ? "due" : ""}" data-go="quiz" data-arg="${c.id}">
              <span>${esc(c.name)}</span><span class="muted small">${due ? "review due" : `review ${fmtDate(s.due)}`}</span></button></li>`;
          }
          const open = c.prereqs.every((p) => isLearned(state, p));
          return `<li><div class="concept ${open ? "open" : "locked"}"><span>${esc(c.name)}</span><span class="muted small">${open ? "ready" : "locked"}</span></div></li>`;
        })
        .join("")}</ul>`;
    }
  }
  render(`${header("home")}<main><h1>Your concepts</h1><p class="muted small">Tap a learned concept to quiz yourself on it.</p>${html}</main>`);
}

// ---------- settings ----------

function settings(firstRun = false) {
  const has = Boolean(getKey());
  render(`${firstRun ? `<header class="top"><span class="brand">Core Learning</span></header>` : header("home")}<main>
    <h1>${firstRun ? "Welcome" : "Settings"}</h1>
    ${
      firstRun
        ? `<p>Core Learning uses Claude, Anthropic's AI, to write your lessons and check your answers. It needs your Anthropic API key, which you created in the Claude Console.</p>
           <p class="muted small">The key is saved only on this phone, inside this app. It's sent only to Anthropic, never to anyone else.</p>`
        : `<h2>Anthropic API key</h2>`
    }
    ${has ? `<p class="muted small">Saved key: <code>${esc(maskedKey())}</code></p>` : ""}
    <label for="key">${has ? "Replace with a new key" : "Paste your API key"}</label>
    <input id="key" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="sk-ant-...">
    <button class="primary" id="savekey">Save and test</button>
    <div id="keymsg"></div>
    ${has ? `<button class="danger" id="clearkey">Remove key from this phone</button>` : ""}
    ${firstRun ? `<p class="muted small">No key yet? Type <code>demo</code> to click through with sample lessons that cost nothing.</p>` : ""}
    ${
      firstRun
        ? ""
        : `<h2>Narration voice</h2>
    <div id="voicebox"><p class="muted small">Loading the voices on this phone…</p></div>
    <h2>Your progress</h2>
    <p class="muted small">Progress is saved only on this phone, inside the home-screen app. Back it up now and then.</p>
    <button id="export">Back up progress</button>
    <label class="filebtn">Restore from backup<input type="file" id="import" accept="application/json,.json"></label>
    <button class="danger" id="reset">Erase all progress</button>`
    }
  </main>`);
  document.getElementById("savekey").onclick = async () => {
    const input = document.getElementById("key");
    const v = cleanKey(input.value);
    const msg = document.getElementById("keymsg");
    if (!v) {
      input.focus();
      return;
    }
    if (v !== DEMO_KEY && !v.startsWith("sk-ant-")) {
      msg.innerHTML = `<p class="error">That doesn't look like an Anthropic API key. It should start with sk-ant-.</p>`;
      return;
    }
    if (v !== DEMO_KEY && (v.includes("…") || v.includes("...") || v.length < 60)) {
      msg.innerHTML = `<p class="error">That key looks cut short (${v.length} characters; full keys are about 100). The Console shows the full key only once, right after you create it. Create a new key and copy it from that screen.</p>`;
      return;
    }
    const previous = getKey();
    setKey(v);
    input.value = "";
    if (v === DEMO_KEY) {
      msg.innerHTML = `<p class="ok">Demo mode on. Lessons are samples, not real.</p>`;
      setTimeout(home, 900);
      return;
    }
    msg.innerHTML = `<p class="muted">Testing the key…</p>`;
    try {
      await testKey();
      msg.innerHTML = `<p class="ok">Key works. You're all set.</p>`;
      setTimeout(firstRun ? home : () => settings(false), 900);
    } catch (err) {
      if (previous) setKey(previous);
      else clearKey();
      msg.innerHTML = errorBox(err);
    }
  };
  const clearBtn = document.getElementById("clearkey");
  if (clearBtn) {
    clearBtn.onclick = () => {
      if (confirm("Remove your API key from this phone? You'll need to paste it again to get lessons.")) {
        clearKey();
        settings(true);
      }
    };
  }
  if (firstRun) return;
  voiceSettings();
  document.getElementById("export").onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 1)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `core-learning-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  document.getElementById("import").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const s = JSON.parse(await file.text());
      if (s.version !== 1 || typeof s.concepts !== "object") throw new Error("bad");
      state = { ...newState(), ...s };
      persist();
      alert("Progress restored.");
      home();
    } catch {
      alert("That file isn't a Core Learning backup.");
    }
  };
  document.getElementById("reset").onclick = () => {
    if (confirm("Erase all progress on this phone? This can't be undone.")) {
      state = newState();
      persist();
      home();
    }
  };
}

async function voiceSettings() {
  const box = document.getElementById("voicebox");
  if (!box) return;
  if (!voiceAvailable()) {
    box.innerHTML = `<p class="muted small">This browser can't read lessons aloud.</p>`;
    return;
  }
  await voicesReady();
  if (!document.body.contains(box)) return;
  const list = narrationVoices();
  const all = allVoices();
  const auto = list[0];
  const saved = savedVoiceURI();
  const label = (v) => `${v.name}${isQuality(v) && !/enhanced|premium/i.test(v.name) ? " (high quality)" : ""} · ${v.lang}`;
  const hasQuality = list.some(isQuality);
  box.innerHTML = list.length
    ? `<label for="voice">Voice for lessons</label>
    <select id="voice">
      <option value="">Automatic (best available${auto ? `: ${esc(auto.name)}` : ""})</option>
      ${list.map((v) => `<option value="${esc(v.voiceURI)}"${v.voiceURI === saved ? " selected" : ""}>${esc(label(v))}</option>`).join("")}
    </select>
    <button id="preview">▶ Play a sample</button>
    ${
      hasQuality
        ? ""
        : `<p class="muted small">No high-quality (Enhanced or Premium) voice is showing up for this app, so narration may sound flat. See the list below.</p>`
    }
    <details><summary>Voices this app can see (${all.length})</summary>
      <p class="muted small">This is exactly what your phone gives the app. If a voice you downloaded isn't here, the app can't use it.</p>
      <ul class="voicelist">${all
        .map((v) => `<li>${esc(v.name)} · ${esc(v.lang)}<br><span class="muted">${esc(v.voiceURI)}</span></li>`)
        .join("")}</ul>
    </details>`
    : `<p class="muted small">Your phone didn't report any English voices to the app (it reported ${all.length} in total). Narration will use the phone's default voice.</p>`;
  const sel = document.getElementById("voice");
  if (!sel) return;
  sel.onchange = () => {
    setVoiceURI(sel.value);
    previewVoice(sel.value);
  };
  document.getElementById("preview").onclick = () => {
    unlockAudio();
    previewVoice(sel.value);
  };
}

function errorBox(err, back) {
  const hint = err.kind === "key" ? ` <button class="link" data-go="settings">Open Settings</button>` : "";
  const more = err.details ? `<p class="muted small">Details from Anthropic: ${esc(err.details)}</p>` : "";
  return `<div class="card error"><p>${esc(err.message || "Something went wrong.")}${hint}</p>${more}${back ? `<button class="link" data-go="${back}">Back</button>` : ""}</div>`;
}

// ---------- start ----------

if ("serviceWorker" in navigator) {
  // When an update installs, reload once so the new version shows right away.
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController && !reloaded) {
      reloaded = true;
      location.reload();
    }
  });
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
home();
