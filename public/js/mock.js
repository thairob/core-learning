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

const MOCK_ACTIVITIES = {
  growth: {
    title: "Watch $100 a month grow",
    prompt: "Drag the years slider to 40 and watch the gap between the two lines.",
    y_label: "Balance",
    scenarios: [
      { label: "Invested at 7%", start: 0, monthly: 100, annual_rate_pct: 7, volatility_pct: 0 },
      { label: "Under the mattress", start: 0, monthly: 100, annual_rate_pct: 0, volatility_pct: 0 },
    ],
    years: 10,
    slider: "years",
    slider_min: 1,
    slider_max: 50,
    slider_step: 1,
    applies_to: "all",
    stop_at_zero: false,
    insight: "Early on the lines barely differ. Later, growth on past growth takes over and the gap keeps widening. (Sample numbers.)",
    check: { prompt: "What made the gap grow fastest?", options: ["More years", "Bigger first deposit", "Nothing, it grows evenly"], correct_index: 0, explain: "Time does the heavy lifting with compounding." },
  },
  jars: {
    title: "Where a paycheck goes",
    prompt: "Tap Pour to see where Maya's $5,000 goes before it reaches her bank.",
    total: 5000,
    total_label: "Monthly gross pay (sample)",
    mode: "reveal",
    step: 50,
    jars: [
      { label: "Federal tax", emoji: "🏛️", amount: 550, note: "Withheld based on her W-4." },
      { label: "FICA", emoji: "👵", amount: 380, note: "Social Security and Medicare." },
      { label: "Health plan", emoji: "🩺", amount: 220, note: "Her share of the premium." },
      { label: "401(k)", emoji: "🌱", amount: 300, note: "Saved before taxes." },
      { label: "Take-home", emoji: "🏠", amount: 3550, note: "What actually lands in checking." },
    ],
    insight: "Gross is the promise; net is what you can spend. Plan with net. (Sample numbers.)",
  },
  sort: {
    title: "Asset or debt?",
    prompt: "Tap each item into the right bucket.",
    buckets: [
      { label: "Asset", emoji: "💎" },
      { label: "Debt", emoji: "⛓️" },
    ],
    items: [
      { text: "Savings account", emoji: "🏦", bucket: 0, why: "Money you own." },
      { text: "Car loan balance", emoji: "🚗", bucket: 1, why: "Money you owe." },
      { text: "Retirement account", emoji: "🌱", bucket: 0, why: "Yours, even if locked up." },
      { text: "Credit card balance", emoji: "💳", bucket: 1, why: "Owed, usually at high interest." },
      { text: "The car itself", emoji: "🔑", bucket: 0, why: "It has resale value, even while you owe on it." },
    ],
    insight: "Net worth is everything you own minus everything you owe. (Sample.)",
  },
  choices: {
    title: "Maya's surprise bill",
    setup: "Maya's car needs a $1,200 repair. She has $800 saved.",
    stats: [
      { label: "Savings", emoji: "🏦", start: 800, unit: "$", lower_is_better: false },
      { label: "Debt", emoji: "💳", start: 0, unit: "$", lower_is_better: true },
      { label: "Stress", emoji: "😬", start: 40, unit: "pts", lower_is_better: true },
    ],
    rounds: [
      {
        situation: "The mechanic wants payment today. What does Maya do?",
        mood: "worried",
        options: [
          { text: "Put it all on a credit card", effects: [0, 1200, 20], outcome: "Done today, but now it grows at 24% a year.", quality: "poor" },
          { text: "Use savings, card the rest", effects: [-800, 400, 5], outcome: "Smaller debt she can clear in a month or two.", quality: "best" },
          { text: "Skip the repair for now", effects: [0, 0, 30], outcome: "The problem gets worse and pricier.", quality: "poor" },
        ],
      },
      {
        situation: "Next month she has $300 spare. Where does it go?",
        mood: "thinking",
        options: [
          { text: "A weekend trip", effects: [0, 0, -10], outcome: "Fun, but the card keeps charging interest.", quality: "ok" },
          { text: "Pay down the card", effects: [0, -300, -15], outcome: "Debt shrinks and so does the stress.", quality: "best" },
        ],
      },
    ],
    ending: "A cash cushion turns emergencies into inconveniences. (Sample story.)",
  },
};

export function mockLesson(r) {
  if (r.mode === "review") {
    const ids = r.schema.properties.questions.items.properties.concept_id.enum;
    return { intro: "Quick review of things you've learned.", questions: ids.map((id, i) => q(id, ["reverse", "scenario", "one_sentence"][i % 3])) };
  }
  const { new_id, recall_id, review_ids, activity, game } = r.meta;
  const c = getConcept(new_id);
  const out = {
    hook: {
      panels: [
        { mood: "happy", scene: "📬💼", caption: "Maya just got her first real job offer.", speech: "Finally!" },
        { mood: "surprised", scene: "💸❓", caption: "Then something didn't add up.", speech: "Wait, what?" },
      ],
      puzzle: c.hook,
    },
    activity:
      activity === "jars" && new_id === "pf.budgeting"
        ? {
            ...MOCK_ACTIVITIES.jars,
            title: "Plan Maya's $3,500",
            prompt: "Use + and − to place every dollar of take-home pay.",
            total: 3500,
            mode: "allocate",
            step: 50,
            jars: [
              { label: "Needs", emoji: "🏠", amount: 1750, note: "Rent, groceries, utilities: about half." },
              { label: "Wants", emoji: "🎉", amount: 1050, note: "Fun money: about 30%." },
              { label: "Savings", emoji: "🌱", amount: 700, note: "Future you: about 20%." },
            ],
          }
        : MOCK_ACTIVITIES[activity],
    cards: [
      { emoji: "💡", title: "The idea", text: `${c.summary} (Sample card in demo mode.)` },
      { emoji: "🧮", title: "Why it matters", text: "Small numbers repeated over time turn into big ones. **That's the whole trick.**" },
    ],
    takeaway: c.summary,
    connection: "This links to economics.",
    questions: [q(new_id, "fill_blank"), q(new_id, "order_steps"), ...review_ids.map((id) => q(id, "reverse"))],
    sources: (c.sources || []).map((s) => ({ name: s, what_to_look_for: `its explainer on ${c.name.toLowerCase()}` })),
  };
  if (game) out.game = MOCK_ACTIVITIES.choices;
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
