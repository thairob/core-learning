// Progress, spaced review, and lesson choice. Everything is saved on the phone
// (localStorage); nothing goes to a database. Pure functions where possible so
// they can be tested outside the browser.

export const DAY = 86_400_000;
export const STORAGE_KEY = "core-learning.v1";
export const BETS = [
  { value: 0, label: "No idea" },
  { value: 10, label: "Unsure" },
  { value: 25, label: "Pretty sure" },
  { value: 50, label: "Certain" },
];
export const CONFIDENT_BET = 25;

export function newState() {
  return {
    version: 1,
    points: 100,
    lessons: 0,
    streak: { count: 0, last: null },
    concepts: {},
    current: null,
    lastField: null,
    fieldLastStudied: {},
  };
}

export function load(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return newState();
    const s = JSON.parse(raw);
    if (!s || s.version !== 1) return newState();
    return { ...newState(), ...s };
  } catch {
    return newState();
  }
}

export function save(storage, state) {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function isLearned(state, id) {
  return Boolean(state.concepts[id]?.learned);
}

/** How far through its review interval a concept is: 1 = due now, >1 = overdue. */
export function retentionRatio(cs, now) {
  if (!cs?.learned) return 0;
  const interval = Math.max(cs.interval || 1, 0.25) * DAY;
  const last = cs.lastReview || cs.learned;
  return (now - last) / interval;
}

export function dueIds(state, map, now) {
  return map.concepts
    .filter((c) => isLearned(state, c.id) && state.concepts[c.id].due <= now)
    .sort((a, b) => retentionRatio(state.concepts[b.id], now) - retentionRatio(state.concepts[a.id], now))
    .map((c) => c.id);
}

export function weakIds(state, map) {
  return map.concepts
    .map((c) => ({ id: c.id, cs: state.concepts[c.id] }))
    .filter(({ cs }) => cs?.learned && (cs.confidentMisses > 0 || cs.lapses > 0 || cs.ease < 2.2))
    .sort((a, b) => b.cs.confidentMisses - a.cs.confidentMisses || a.cs.ease - b.cs.ease)
    .map(({ id }) => id);
}

/**
 * Picks what to do next in a field, staying inside the concept map:
 * a new concept whose prerequisites are all learned (preferring one that
 * builds on something learned, especially something due), a recall opener
 * from its prerequisites, and up to 2 due reviews.
 */
export function pickLesson(state, map, now) {
  const learned = (id) => isLearned(state, id);
  const due = dueIds(state, map, now);
  const unlocked = map.concepts
    .filter((c) => !learned(c.id) && c.prereqs.every(learned))
    .sort((a, b) => a.order - b.order);

  if (!unlocked.length) {
    const learnedIds = map.concepts.filter((c) => learned(c.id)).map((c) => c.id);
    if (!learnedIds.length) return { mode: "empty" };
    const ids = due.length
      ? due.slice(0, 5)
      : learnedIds
          .sort((a, b) => retentionRatio(state.concepts[b], now) - retentionRatio(state.concepts[a], now))
          .slice(0, 5);
    return { mode: "review", review_ids: ids };
  }

  const candidates = unlocked.slice(0, 3);
  let best = candidates[0];
  let bestScore = -Infinity;
  candidates.forEach((c, i) => {
    const prereqRatios = c.prereqs.map((p) => retentionRatio(state.concepts[p], now));
    const score = (c.prereqs.length ? 2 : 0) + (prereqRatios.some((r) => r >= 1) ? 1 : 0) - i * 0.75;
    if (score > bestScore) {
      best = c;
      bestScore = score;
    }
  });

  let recall = null;
  if (best.prereqs.length) {
    recall = [...best.prereqs].sort(
      (a, b) =>
        retentionRatio(state.concepts[b], now) - retentionRatio(state.concepts[a], now) ||
        (state.concepts[b].confidentMisses || 0) - (state.concepts[a].confidentMisses || 0),
    )[0];
  } else if (due.length) {
    recall = due[0];
  }

  const review_ids = due.filter((id) => id !== recall).slice(0, 2);
  return { mode: "lesson", new_id: best.id, recall_id: recall, review_ids };
}

export function learnerSummary(state, map) {
  const learned_ids = map.concepts.filter((c) => isLearned(state, c.id)).map((c) => c.id);
  const weak = weakIds(state, map)
    .slice(0, 5)
    .map((id) => ({ id, confident_misses: state.concepts[id].confidentMisses || 0 }));
  const recent_formats = {};
  for (const id of learned_ids) {
    const f = state.concepts[id].formats;
    if (f?.length) recent_formats[id] = f.slice(-3);
  }
  return { learned_ids, weak, recent_formats };
}

/** "Should I choose?": the enabled field with the most due reviews, else the least recently studied. */
export function chooseField(state, fields, dueCounts) {
  const enabled = fields.filter((f) => f.enabled);
  return [...enabled].sort(
    (a, b) =>
      (dueCounts[b.id] || 0) - (dueCounts[a.id] || 0) ||
      (state.fieldLastStudied[a.id] || 0) - (state.fieldLastStudied[b.id] || 0),
  )[0];
}

/** Points change for one answer. */
export function betDelta(bet, verdict) {
  if (verdict === "correct") return bet + 5;
  if (verdict === "partial") return 0;
  return -bet;
}

const SCORE = { correct: 1, partial: 0.5, incorrect: 0 };

/**
 * Applies one lesson's results to spaced review. `results` is a list of
 * { concept_id, verdict, bet, format }. Results for the same concept are
 * combined; confident mistakes count one by one.
 */
export function applyResults(state, results, newId, now) {
  const byConcept = {};
  for (const r of results) (byConcept[r.concept_id] ||= []).push(r);
  for (const [id, rs] of Object.entries(byConcept)) {
    const mean = rs.reduce((s, r) => s + SCORE[r.verdict], 0) / rs.length;
    const verdict = mean >= 0.75 ? "correct" : mean >= 0.4 ? "partial" : "incorrect";
    const confidentMisses = rs.filter((r) => r.verdict !== "correct" && r.bet >= CONFIDENT_BET).length;
    updateConcept(state, id, verdict, {
      now,
      isNew: id === newId && !isLearned(state, id),
      confidentMisses,
      formats: rs.map((r) => r.format),
    });
  }
  if (newId && !isLearned(state, newId)) {
    // Finished a lesson even if every question was skipped.
    updateConcept(state, newId, "incorrect", { now, isNew: true, confidentMisses: 0, formats: [] });
  }
}

export function updateConcept(state, id, verdict, { now, isNew, confidentMisses = 0, formats = [] }) {
  const cs = state.concepts[id] || {
    learned: null,
    interval: 0,
    ease: 2.5,
    reps: 0,
    lapses: 0,
    confidentMisses: 0,
    due: now,
    lastReview: null,
    formats: [],
    history: [],
  };
  if (isNew || !cs.learned) cs.learned = now;

  if (verdict === "correct") {
    cs.interval = cs.reps === 0 ? 1 : cs.reps === 1 ? 3 : Math.round(cs.interval * cs.ease * 10) / 10;
    cs.reps += 1;
    cs.ease = Math.min(3, cs.ease + 0.05);
  } else if (verdict === "partial") {
    cs.interval = Math.max(1, Math.round(cs.interval * 1.2 * 10) / 10);
    cs.ease = Math.max(1.3, cs.ease - 0.1);
  } else {
    cs.interval = 1;
    cs.reps = 0;
    cs.lapses += isNew ? 0 : 1;
    cs.ease = Math.max(1.3, cs.ease - 0.2);
  }

  if (confidentMisses > 0) {
    // Confident mistakes come back sooner: within the next day's session.
    cs.confidentMisses += confidentMisses;
    cs.ease = Math.max(1.3, cs.ease - 0.1 * confidentMisses);
    cs.interval = Math.min(cs.interval, 0.5);
  }

  cs.lastReview = now;
  cs.due = now + cs.interval * DAY;
  cs.formats = [...cs.formats, ...formats].slice(-6);
  cs.history = [...cs.history, { t: now, v: verdict, cm: confidentMisses }].slice(-20);
  state.concepts[id] = cs;
  return cs;
}

/** Each new day, points are topped back up to at least 50 so you can always bet. */
export const DAILY_FLOOR = 50;
export function dailyTopUp(state, now) {
  const today = new Date(now).toDateString();
  if (state.topUpDay === today) return false;
  state.topUpDay = today;
  if (state.points >= DAILY_FLOOR) return false;
  state.points = DAILY_FLOOR;
  return true;
}

export function bumpStreak(state, now) {
  const today = new Date(now).toDateString();
  const yesterday = new Date(now - DAY).toDateString();
  if (state.streak.last === today) return;
  state.streak.count = state.streak.last === yesterday ? state.streak.count + 1 : 1;
  state.streak.last = today;
}

// ---------- Answer checking that doesn't need the AI ----------

export function normalize(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}%$.\s]/gu, " ")
    .replace(/\.(?!\d)/g, " ")
    .replace(/\b(a|an|the)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function fillBlankMatches(answer, expected) {
  const a = normalize(answer);
  return a.length > 0 && a === normalize(expected);
}

/** Returns { exact, fraction } comparing the learner's order to the right one. */
export function orderScore(userOrder, correct) {
  let right = 0;
  correct.forEach((item, i) => {
    if (userOrder[i] === item) right++;
  });
  return { exact: right === correct.length, fraction: correct.length ? right / correct.length : 0 };
}

export function shuffle(arr, rand = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  // Never hand back the answer already in order.
  if (a.length > 1 && a.every((x, i) => x === arr[i])) [a[0], a[1]] = [a[1], a[0]];
  return a;
}
