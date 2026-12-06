// The four hands-on activities a lesson can be built around. The AI only
// fills in numbers, labels, and story text; all math happens here, so the
// numbers on screen are always calculated correctly.
//
//   growth  - money over time on a chart, with a slider to play with
//   jars    - a sum of money poured into jars (watch it, or plan it yourself)
//   sort    - tap each item into the right bucket
//   choices - Maya faces decisions; each choice changes her numbers

import { sfx, speak } from "./audio.js";
import { SERIES_COLORS, countUp, lineChart, maya, money } from "./visuals.js";

export const TYPES = ["growth", "jars", "sort", "choices"];

const SCORE = { best: 1, ok: 0.5, poor: 0 };

export function verdictFor(score) {
  return score >= 0.8 ? "correct" : score >= 0.5 ? "partial" : "incorrect";
}

/**
 * Renders an activity into `el`. Calls `done({ score })` when finished
 * (score 0..1, or null when there's nothing to grade).
 */
export function mountActivity(el, type, spec, { esc, rich, done }) {
  const fn = { growth, jars, sort, choices }[type];
  if (!fn || !spec) {
    el.innerHTML = `<p class="muted">This activity couldn't load.</p>`;
    done({ score: null });
    return;
  }
  fn(el, spec, { esc, rich, done });
}

// ---------- growth ----------

/** Deterministic random numbers, so "replay" can show a different market. */
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function gauss(rand) {
  const u = Math.max(rand(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

/** Month-by-month balance. Returns yearly points plus totals. */
export function simulate({ start = 0, monthly = 0, annual_rate_pct = 0, volatility_pct = 0 }, years, { stopAtZero = false, seed = 1 } = {}) {
  const rand = rng(seed);
  let bal = Number(start) || 0;
  let paidIn = bal;
  let paidOff = null;
  let interest = 0;
  const points = [[0, bal]];
  const contrib = [[0, Math.max(paidIn, 0)]];
  for (let yr = 1; yr <= years; yr++) {
    const r = (Number(annual_rate_pct) + (volatility_pct ? volatility_pct * gauss(rand) : 0)) / 100;
    for (let m = 0; m < 12; m++) {
      if (stopAtZero && paidOff !== null) break;
      interest += bal * (r / 12);
      bal = bal * (1 + r / 12) + Number(monthly || 0);
      paidIn += Number(monthly || 0);
      if (stopAtZero && bal <= 0) {
        bal = 0;
        paidOff = (yr - 1) * 12 + m + 1;
      }
    }
    points.push([yr, Math.round(bal)]);
    contrib.push([yr, Math.max(Math.round(paidIn), 0)]);
  }
  return { points, contrib, end: bal, paidIn, paidOff, interest };
}

const SLIDER_LABEL = { years: "Years", annual_rate_pct: "Yearly rate", monthly: "Monthly amount", start: "Starting amount" };

function fmtSlider(key, v) {
  if (key === "years") return `${v} yr`;
  if (key === "annual_rate_pct") return `${v}%`;
  return money(v);
}

function growth(el, spec, { esc, rich, done }) {
  const key = SLIDER_LABEL[spec.slider] ? spec.slider : "years";
  const scen = (spec.scenarios || []).slice(0, 3);
  if (!scen.length) return done({ score: null });
  let years = clamp(Math.round(spec.years || 30), 1, 60);
  const min = Number.isFinite(spec.slider_min) ? spec.slider_min : key === "years" ? 1 : 0;
  const max = Number.isFinite(spec.slider_max) && spec.slider_max > min ? spec.slider_max : key === "years" ? 50 : min + 100;
  const step = spec.slider_step > 0 ? spec.slider_step : key === "years" ? 1 : key === "annual_rate_pct" ? 0.5 : 50;
  let value = key === "years" ? years : Number(scen[0][key] ?? min);
  value = clamp(value, min, max);
  let seed = 7;
  let moved = false;
  const hasVol = scen.some((s) => s.volatility_pct > 0);

  el.innerHTML = `<div class="activity growth">
    <h2>${esc(spec.title)}</h2>
    <div class="try">${rich(spec.prompt)}</div>
    <div class="chart-wrap"></div>
    <div class="legend"></div>
    <label class="slider-label"><span>${SLIDER_LABEL[key]}</span><strong class="slider-val"></strong></label>
    <input type="range" min="${min}" max="${max}" step="${step}" value="${value}" class="slider" aria-label="${SLIDER_LABEL[key]}">
    ${hasVol ? `<button class="replay">🎲 Replay with a different market</button>` : ""}
    <button class="primary big seen" disabled>Move the slider first</button>
    <div class="after"></div>
  </div>`;
  const $ = (s) => el.querySelector(s);

  function draw(first) {
    if (key === "years") years = value;
    const results = scen.map((s, i) => {
      const params = { ...s };
      if (key !== "years" && (spec.applies_to === "all" || i === 0)) params[key] = value;
      return { s, r: simulate(params, years, { stopAtZero: spec.stop_at_zero, seed: seed + i * 101 }) };
    });
    const series = results.map(({ s, r }, i) => ({ label: s.label, points: r.points, color: SERIES_COLORS[i] }));
    const area = scen.length === 1 && !spec.stop_at_zero && results[0].r.paidIn > 0 ? results[0].r.contrib : null;
    $(".chart-wrap").innerHTML = lineChart(series, { yLabel: spec.y_label, area, draw: first });
    $(".legend").innerHTML = results
      .map(({ s, r }, i) => {
        const extra = spec.stop_at_zero
          ? r.paidOff !== null
            ? `Paid off in ${Math.floor(r.paidOff / 12)} yr ${r.paidOff % 12} mo · ${money(r.interest)} in interest`
            : r.end > Number(s.start)
              ? "Never paid off: the balance keeps growing"
              : `Still owed after ${years} yr`
          : area
            ? `You put in ${money(r.paidIn)} · growth ${money(r.end - r.paidIn)}`
            : "";
        return `<div class="legend-item"><span class="dot" style="background:${SERIES_COLORS[i]}"></span>
          <span class="lbl">${esc(s.label)}</span><strong class="val" data-i="${i}">${money(0)}</strong>
          ${extra ? `<span class="muted small extra">${esc(extra)}</span>` : ""}</div>`;
      })
      .join("");
    results.forEach(({ r }, i) => countUp(el.querySelector(`.val[data-i="${i}"]`), r.end, money, first ? 900 : 300));
    $(".slider-val").textContent = fmtSlider(key, value);
  }
  draw(true);

  const unlock = () => {
    if (moved) return;
    moved = true;
    const b = $(".seen");
    b.disabled = false;
    b.textContent = "I see it";
  };
  let last = 0;
  $(".slider").addEventListener("input", (e) => {
    value = Number(e.target.value);
    draw(false);
    const now = performance.now();
    if (now - last > 90) {
      sfx("tap");
      last = now;
    }
    unlock();
  });
  $(".replay")?.addEventListener("click", () => {
    seed += 13;
    sfx("whoosh");
    draw(true);
    unlock();
  });
  $(".seen").addEventListener("click", () => {
    $(".seen").remove();
    sfx("pop");
    speak(spec.insight);
    const cq = spec.check;
    $(".after").innerHTML = `<div class="card insight"><span class="eyebrow">What you just saw</span>${rich(spec.insight)}</div>
      ${cq ? `<div class="check"><p class="q">${esc(cq.prompt)}</p>${cq.options.map((o, i) => `<button class="option" data-i="${i}">${esc(o)}</button>`).join("")}<div class="check-result"></div></div>` : ""}`;
    if (!cq) return finish(null);
    el.querySelectorAll(".option").forEach((b) =>
      b.addEventListener("click", () => {
        const i = Number(b.dataset.i);
        const ok = i === cq.correct_index;
        el.querySelectorAll(".option").forEach((x) => {
          x.disabled = true;
          if (Number(x.dataset.i) === cq.correct_index) x.classList.add("right");
        });
        if (!ok) b.classList.add("wrong");
        sfx(ok ? "correct" : "wrong");
        $(".check-result").innerHTML = `<p class="${ok ? "ok" : "error"}"><strong>${ok ? "Yes!" : "Not quite."}</strong> ${esc(cq.explain)}</p>`;
        speak(`${ok ? "Yes!" : "Not quite."} ${cq.explain}`);
        finish(ok ? 1 : 0);
      }),
    );
  });
  function finish(score) {
    $(".after").insertAdjacentHTML("beforeend", `<button class="primary big next-act">Continue</button>`);
    $(".next-act").addEventListener("click", () => done({ score }));
  }
}

// ---------- jars ----------

function jarHTML(j, i, esc, fill, label) {
  return `<div class="jar" data-i="${i}">
    <div class="jar-glass"><div class="jar-fill" style="height:${Math.round(fill * 100)}%"></div><span class="jar-emoji">${esc(j.emoji || "🫙")}</span></div>
    <div class="jar-label">${esc(j.label)}</div>
    <div class="jar-amt">${label}</div>
  </div>`;
}

function jars(el, spec, ctx) {
  const list = (spec.jars || []).slice(0, 6);
  if (!list.length || !(spec.total > 0)) return ctx.done({ score: null });
  if (spec.mode === "allocate") return jarsAllocate(el, spec, list, ctx);
  return jarsReveal(el, spec, list, ctx);
}

function jarsReveal(el, spec, list, { esc, rich, done }) {
  const total = Number(spec.total);
  let poured = 0;
  let left = total;
  el.innerHTML = `<div class="activity jars">
    <h2>${esc(spec.title)}</h2>
    <div class="try">${rich(spec.prompt)}</div>
    <div class="pot"><span class="pot-emoji">💵</span><div><span class="muted small">${esc(spec.total_label || "Total")}</span><strong class="pot-amt" data-value="${total}">${money(total)}</strong></div></div>
    <div class="jar-row">${list.map((j, i) => jarHTML(j, i, esc, 0, "?")).join("")}</div>
    <div class="jar-note"></div>
    <button class="primary big pour">Pour into “${esc(list[0].label)}”</button>
    <div class="after"></div>
  </div>`;
  const $ = (s) => el.querySelector(s);
  $(".pour").addEventListener("click", () => {
    const j = list[poured];
    const jarEl = el.querySelector(`.jar[data-i="${poured}"]`);
    left -= Number(j.amount) || 0;
    jarEl.classList.add("filled");
    jarEl.querySelector(".jar-fill").style.height = `${Math.min(100, Math.round(((Number(j.amount) || 0) / total) * 100 * 2.2))}%`;
    jarEl.querySelector(".jar-amt").textContent = money(j.amount);
    countUp($(".pot-amt"), left);
    sfx("pour");
    $(".jar-note").innerHTML = j.note ? `<p><strong>${esc(j.emoji || "")} ${esc(j.label)}:</strong> ${esc(j.note)}</p>` : "";
    speak(`${j.label}: ${money(j.amount)}. ${j.note || ""}`);
    poured++;
    if (poured < list.length) {
      $(".pour").textContent = `Pour into “${list[poured].label}”`;
    } else {
      $(".pour").remove();
      setTimeout(() => {
        sfx("pop");
        $(".after").innerHTML = `<div class="card insight"><span class="eyebrow">What you just saw</span>${rich(spec.insight)}</div>
          <button class="primary big next-act">Continue</button>`;
        speak(spec.insight);
        $(".next-act").addEventListener("click", () => done({ score: null }));
      }, 500);
    }
  });
}

function jarsAllocate(el, spec, list, { esc, rich, done }) {
  const total = Number(spec.total);
  const step = spec.step > 0 ? Number(spec.step) : Math.max(10, Math.round(total / 40 / 10) * 10);
  const amounts = list.map(() => 0);
  const left = () => total - amounts.reduce((a, b) => a + b, 0);
  el.innerHTML = `<div class="activity jars">
    <h2>${esc(spec.title)}</h2>
    <div class="try">${rich(spec.prompt)}</div>
    <div class="pot"><span class="pot-emoji">💵</span><div><span class="muted small">Left to place</span><strong class="pot-amt">${money(total)}</strong></div></div>
    <div class="jar-list">${list
      .map(
        (j, i) => `<div class="jar-line" data-i="${i}">
        <span class="jl-emoji">${esc(j.emoji || "🫙")}</span>
        <span class="jl-label">${esc(j.label)}<span class="jl-bar"><span style="width:0%"></span></span></span>
        <button class="step" data-d="-1" aria-label="Less">−</button>
        <strong class="jl-amt">${money(0)}</strong>
        <button class="step" data-d="1" aria-label="More">+</button>
      </div>`,
      )
      .join("")}</div>
    <button class="primary big check-plan" disabled>Place all the money first</button>
    <div class="after"></div>
  </div>`;
  const $ = (s) => el.querySelector(s);
  function refresh() {
    list.forEach((_, i) => {
      const line = el.querySelector(`.jar-line[data-i="${i}"]`);
      line.querySelector(".jl-amt").textContent = money(amounts[i]);
      line.querySelector(".jl-bar span").style.width = `${Math.round((amounts[i] / total) * 100)}%`;
    });
    $(".pot-amt").textContent = money(left());
    const b = $(".check-plan");
    if (b) {
      b.disabled = left() !== 0;
      b.textContent = left() === 0 ? "Check my plan" : left() > 0 ? "Place all the money first" : "You've placed too much";
    }
  }
  el.querySelectorAll(".step").forEach((btn) =>
    btn.addEventListener("click", () => {
      const i = Number(btn.closest(".jar-line").dataset.i);
      const up = Number(btn.dataset.d) > 0;
      if (up ? left() <= 0 : amounts[i] <= 0) return sfx("wrong");
      amounts[i] = up ? amounts[i] + Math.min(step, left()) : Math.max(0, amounts[i] - step);
      sfx(up ? "drop" : "tap");
      refresh();
    }),
  );
  $(".check-plan").addEventListener("click", () => {
    const off = list.reduce((s, j, i) => s + Math.abs(amounts[i] - (Number(j.amount) || 0)), 0);
    const score = Math.max(0, 1 - off / total);
    el.querySelectorAll(".step").forEach((b) => (b.disabled = true));
    $(".check-plan").remove();
    sfx(score >= 0.8 ? "correct" : score >= 0.5 ? "partial" : "wrong");
    const rows = list
      .map(
        (j, i) => `<li><strong>${esc(j.emoji || "")} ${esc(j.label)}</strong>: you ${money(amounts[i])}, suggested ${money(j.amount)}${j.note ? `<br><span class="muted small">${esc(j.note)}</span>` : ""}</li>`,
      )
      .join("");
    $(".after").innerHTML = `<div class="verdict ${verdictFor(score)}"><strong>${score >= 0.8 ? "Solid plan" : score >= 0.5 ? "Close" : "Different from the usual guideline"}</strong><span>${Math.round(score * 100)}% match</span></div>
      <ul class="plan-compare">${rows}</ul>
      <div class="card insight"><span class="eyebrow">The idea</span>${rich(spec.insight)}</div>
      <button class="primary big next-act">Continue</button>`;
    speak(spec.insight);
    $(".next-act").addEventListener("click", () => done({ score }));
  });
}

// ---------- sort ----------

function sort(el, spec, { esc, rich, done }) {
  const buckets = (spec.buckets || []).slice(0, 3);
  const items = (spec.items || []).filter((it) => Number.isInteger(it.bucket) && it.bucket >= 0 && it.bucket < buckets.length).slice(0, 8);
  if (buckets.length < 2 || !items.length) return done({ score: null });
  let idx = 0;
  let right = 0;
  el.innerHTML = `<div class="activity sort">
    <h2>${esc(spec.title)}</h2>
    <div class="try">${rich(spec.prompt)}</div>
    <div class="sort-progress muted small"></div>
    <div class="sort-card"></div>
    <div class="buckets">${buckets.map((b, i) => `<button class="bucket" data-b="${i}"><span class="b-emoji">${esc(b.emoji || "🧺")}</span><span>${esc(b.label)}</span><span class="b-count">0</span></button>`).join("")}</div>
    <div class="sort-why"></div>
    <div class="after"></div>
  </div>`;
  const $ = (s) => el.querySelector(s);
  const counts = buckets.map(() => 0);
  function show() {
    const it = items[idx];
    $(".sort-progress").textContent = `${idx + 1} of ${items.length}`;
    $(".sort-card").innerHTML = `<div class="item-card pop-in"><span class="item-emoji">${esc(it.emoji || "❓")}</span><span>${esc(it.text)}</span></div>`;
    $(".sort-why").innerHTML = "";
    speak(it.text);
  }
  show();
  let locked = false;
  el.querySelectorAll(".bucket").forEach((btn) =>
    btn.addEventListener("click", () => {
      if (locked || idx >= items.length) return;
      locked = true;
      const it = items[idx];
      const b = Number(btn.dataset.b);
      const ok = b === it.bucket;
      if (ok) right++;
      counts[it.bucket]++;
      el.querySelector(`.bucket[data-b="${it.bucket}"] .b-count`).textContent = counts[it.bucket];
      const card = $(".item-card");
      card.classList.add(ok ? "good" : "bad");
      btn.classList.add(ok ? "flash-good" : "flash-bad");
      sfx(ok ? "correct" : "wrong");
      $(".sort-why").innerHTML = `<p class="${ok ? "ok" : "error"}"><strong>${ok ? "Right." : `It goes in “${esc(buckets[it.bucket].label)}”.`}</strong> ${esc(it.why)}</p>`;
      if (!ok) speak(`It goes in ${buckets[it.bucket].label}. ${it.why}`);
      setTimeout(() => btn.classList.remove("flash-good", "flash-bad"), 500);
      setTimeout(
        () => {
          idx++;
          locked = false;
          if (idx < items.length) return show();
          const score = right / items.length;
          sfx(score >= 0.8 ? "levelup" : "pop");
          $(".sort-card").innerHTML = `<div class="sort-score"><strong>${right}/${items.length}</strong><span>sorted right</span></div>`;
          $(".sort-why").innerHTML = "";
          $(".after").innerHTML = `<div class="card insight"><span class="eyebrow">The pattern</span>${rich(spec.insight)}</div><button class="primary big next-act">Continue</button>`;
          speak(spec.insight);
          $(".next-act").addEventListener("click", () => done({ score }));
        },
        ok ? 1100 : 2600,
      );
    }),
  );
}

// ---------- choices ----------

function choices(el, spec, { esc, rich, done }) {
  const stats = (spec.stats || []).slice(0, 3).map((s) => ({ ...s, value: Number(s.start) || 0 }));
  const rounds = (spec.rounds || []).filter((r) => r.options?.length >= 2).slice(0, 3);
  if (!rounds.length) return done({ score: null });
  const fmt = (s, v) => (s.unit === "$" ? money(v) : `${Math.round(v)}${s.unit && s.unit !== "pts" ? ` ${s.unit}` : ""}`);
  let r = 0;
  const scores = [];
  el.innerHTML = `<div class="activity choices">
    <h2>${esc(spec.title)}</h2>
    <div class="game-stats">${stats.map((s, i) => `<div class="stat"><span>${esc(s.emoji)} ${esc(s.label)}</span><strong data-s="${i}" data-value="${s.value}">${fmt(s, s.value)}</strong><em class="delta" data-d="${i}"></em></div>`).join("")}</div>
    <div class="scene"></div>
    <div class="after"></div>
  </div>`;
  const $ = (s) => el.querySelector(s);
  function round() {
    const rd = rounds[r];
    $(".scene").innerHTML = `<div class="scene-head"><div class="maya-box">${maya(rd.mood || "thinking", 72)}</div>
        <div class="bubble">${r === 0 && spec.setup ? `<p class="muted small">${esc(spec.setup)}</p>` : ""}${rich(rd.situation)}</div></div>
      <p class="muted small">Round ${r + 1} of ${rounds.length}: what should Maya do?</p>
      <div class="options">${rd.options.map((o, i) => `<button class="option" data-i="${i}">${esc(o.text)}</button>`).join("")}</div>
      <div class="outcome"></div>`;
    speak(`${r === 0 && spec.setup ? spec.setup + " " : ""}${rd.situation}`);
    el.querySelectorAll(".option").forEach((b) =>
      b.addEventListener("click", () => {
        const o = rd.options[Number(b.dataset.i)];
        el.querySelectorAll(".option").forEach((x) => (x.disabled = true));
        b.classList.add("picked");
        scores.push(SCORE[o.quality] ?? 0.5);
        stats.forEach((s, i) => {
          const d = Number(o.effects?.[i]) || 0;
          if (!d) return;
          s.value += d;
          countUp(el.querySelector(`[data-s="${i}"]`), s.value, (v) => fmt(s, v));
          const de = el.querySelector(`[data-d="${i}"]`);
          de.textContent = `${d > 0 ? "+" : "−"}${s.unit === "$" ? money(Math.abs(d)) : Math.abs(d)}`;
          de.className = `delta show ${d > 0 === !s.lower_is_better ? "up" : "down"}`;
          setTimeout(() => (de.className = "delta"), 1600);
        });
        const q = o.quality === "best" ? ["Great call", "correct", "proud"] : o.quality === "ok" ? ["Not bad", "partial", "thinking"] : ["Ouch", "wrong", "worried"];
        sfx(q[1]);
        sfx("coin");
        $(".maya-box").innerHTML = maya(q[2], 72);
        $(".outcome").innerHTML = `<div class="verdict ${q[1] === "wrong" ? "incorrect" : q[1]}"><strong>${q[0]}</strong></div>${rich(o.outcome)}
          <button class="primary big next-round">${r + 1 < rounds.length ? "Next" : "See how it ended"}</button>`;
        speak(`${q[0]}. ${o.outcome}`);
        $(".next-round").addEventListener("click", () => {
          sfx("whoosh");
          r++;
          if (r < rounds.length) return round();
          const score = scores.reduce((a, b) => a + b, 0) / scores.length;
          $(".scene").innerHTML = `<div class="scene-head"><div class="maya-box">${maya(score >= 0.8 ? "proud" : score >= 0.5 ? "happy" : "worried", 72)}</div><div class="bubble">${rich(spec.ending)}</div></div>`;
          sfx(score >= 0.8 ? "levelup" : "pop");
          speak(spec.ending);
          $(".after").innerHTML = `<button class="primary big next-act">Continue</button>`;
          $(".next-act").addEventListener("click", () => done({ score }));
        });
      }),
    );
  }
  round();
}

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}
