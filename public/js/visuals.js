// Drawings made in code: Maya (the recurring character), comic panels, and
// the line chart used by the growth activity.

export const MOODS = ["happy", "worried", "thinking", "surprised", "proud"];

/** Maya, drawn as an SVG. Mood changes her eyebrows, eyes, and mouth. */
export function maya(mood = "happy", size = 96) {
  const m = MOODS.includes(mood) ? mood : "happy";
  const brows = {
    happy: "M36 37 q6 -4 12 0 M60 37 q6 -4 12 0",
    worried: "M36 35 l12 4 M72 35 l-12 4",
    thinking: "M36 36 q6 -3 12 0 M60 33 l12 2",
    surprised: "M36 32 q6 -5 12 0 M60 32 q6 -5 12 0",
    proud: "M36 38 q6 -3 12 1 M60 39 q6 -4 12 -1",
  }[m];
  const eyes =
    m === "surprised"
      ? `<circle cx="42" cy="45" r="3.6" fill="#2b2118"/><circle cx="66" cy="45" r="3.6" fill="#2b2118"/>`
      : m === "proud"
        ? `<path d="M38 46 q4 -4 8 0 M62 46 q4 -4 8 0" stroke="#2b2118" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
        : `<circle cx="42" cy="46" r="2.8" fill="#2b2118"/><circle cx="66" cy="46" r="2.8" fill="#2b2118"/>`;
  const mouth = {
    happy: `<path d="M44 60 q10 9 20 0" stroke="#7a3b2e" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    worried: `<path d="M45 64 q9 -6 18 0" stroke="#7a3b2e" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    thinking: `<path d="M47 62 l14 -2" stroke="#7a3b2e" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    surprised: `<ellipse cx="54" cy="62" rx="4.5" ry="5.5" fill="#7a3b2e"/>`,
    proud: `<path d="M42 58 q12 12 24 0 z" fill="#7a3b2e"/>`,
  }[m];
  const extra =
    m === "thinking"
      ? `<circle cx="92" cy="20" r="3" fill="#9aa5b4"/><circle cx="99" cy="11" r="4.5" fill="#9aa5b4"/>`
      : m === "worried"
        ? `<path d="M80 34 q3 6 0 9 q-3 -3 0 -9" fill="#7cc4f2"/>`
        : "";
  return `<svg class="maya mood-${m}" viewBox="0 0 108 120" width="${size}" height="${size * 1.11}" aria-label="Maya looks ${m}" role="img">
    <path d="M22 120 q0 -32 32 -34 q32 2 32 34 z" fill="#2fa58a"/>
    <path d="M44 86 l10 10 l10 -10" fill="#f6efe4"/>
    <rect x="48" y="72" width="12" height="14" rx="5" fill="#d9a07a"/>
    <path d="M22 50 q-2 -34 32 -36 q34 2 32 36 q2 16 -6 26 q2 -24 -4 -34 q-22 6 -44 -2 q-6 12 -4 36 q-8 -10 -6 -26z" fill="#3a2a22"/>
    <ellipse cx="54" cy="50" rx="25" ry="27" fill="#e7b48f"/>
    <path d="M29 42 q8 -22 25 -22 q20 0 26 22 q-14 -10 -26 -12 q-14 2 -25 12z" fill="#3a2a22"/>
    <circle cx="35" cy="56" r="4" fill="#f09b8a" opacity="0.5"/><circle cx="73" cy="56" r="4" fill="#f09b8a" opacity="0.5"/>
    <path d="${brows}" stroke="#3a2a22" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    ${eyes}${mouth}${extra}
  </svg>`;
}

export function money(n, { cents = false } = {}) {
  const v = Number(n) || 0;
  const s = Math.abs(v).toLocaleString("en-US", { maximumFractionDigits: cents ? 2 : 0, minimumFractionDigits: cents ? 2 : 0 });
  return `${v < 0 ? "−" : ""}$${s}`;
}

/** Animates a number from its current text to `to`. */
export function countUp(el, to, format = money, ms = 700) {
  if (!el) return;
  const from = Number(el.dataset.value || 0);
  el.dataset.value = String(to);
  const start = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - start) / ms);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = format(from + (to - from) * e);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export const SERIES_COLORS = ["#f2b544", "#4cc38a", "#7cc4f2", "#ef6b6b"];

/**
 * Line chart. `series` = [{ label, points: [[year, value], ...], color }].
 * Optional `area` = points for a shaded "money you put in" band.
 */
export function lineChart(series, { width = 340, height = 210, yLabel = "", area = null, draw = true } = {}) {
  const pad = { l: 46, r: 12, t: 12, b: 26 };
  const all = series.flatMap((s) => s.points);
  if (!all.length) return "";
  const maxX = Math.max(...all.map((p) => p[0]), 1);
  const ys = all.map((p) => p[1]).concat(area ? area.map((p) => p[1]) : []);
  let maxY = Math.max(...ys, 1);
  let minY = Math.min(...ys, 0);
  const span = niceStep((maxY - minY) / 4);
  maxY = Math.ceil(maxY / span) * span;
  minY = Math.floor(minY / span) * span;
  const x = (v) => pad.l + (v / maxX) * (width - pad.l - pad.r);
  const y = (v) => pad.t + (1 - (v - minY) / (maxY - minY || 1)) * (height - pad.t - pad.b);
  const grid = [];
  for (let v = minY; v <= maxY + 1e-9; v += span) {
    grid.push(`<line x1="${pad.l}" x2="${width - pad.r}" y1="${y(v)}" y2="${y(v)}" class="grid"/>
      <text x="${pad.l - 6}" y="${y(v) + 4}" class="tick" text-anchor="end">${short(v)}</text>`);
  }
  const xticks = [0, Math.round(maxX / 2), maxX]
    .map((v) => `<text x="${x(v)}" y="${height - 6}" class="tick" text-anchor="middle">${v === 0 ? "now" : `${v} yr`}</text>`)
    .join("");
  const path = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join("");
  const areaPath = area ? `<path d="${path(area)}L${x(area[area.length - 1][0])},${y(Math.max(minY, 0))}L${x(0)},${y(Math.max(minY, 0))}Z" class="area"/>` : "";
  const lines = series
    .map((s, i) => {
      const c = s.color || SERIES_COLORS[i % SERIES_COLORS.length];
      const last = s.points[s.points.length - 1];
      return `<path d="${path(s.points)}" stroke="${c}" class="line ${draw ? "draw" : ""}" pathLength="1"/>
        <circle cx="${x(last[0])}" cy="${y(last[1])}" r="4" fill="${c}"/>`;
    })
    .join("");
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${yLabel || "chart"}">${grid.join("")}${xticks}${areaPath}${lines}</svg>`;
}

function niceStep(raw) {
  if (raw <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

function short(v) {
  const a = Math.abs(v);
  const s = a >= 1e6 ? `${+(a / 1e6).toFixed(1)}M` : a >= 1e3 ? `${+(a / 1e3).toFixed(0)}k` : `${Math.round(a)}`;
  return `${v < 0 ? "−" : ""}$${s}`;
}
