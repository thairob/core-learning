// Small JSON-schema helpers for the subset of JSON Schema this app uses
// (object, array, string, number, integer, boolean, enum).
//
// Why this exists: the full lesson shape is too big for the API's
// "structured outputs" grammar ("The compiled grammar is too large"), so the
// lesson is requested as plain JSON described in the prompt, then checked and
// lightly repaired here.

/** A compact, TypeScript-like description of a schema, for the prompt. */
export function shapeOf(s, indent = "") {
  if (!s || typeof s !== "object") return "any";
  if (Array.isArray(s.enum)) return s.enum.map((v) => JSON.stringify(v)).join(" | ");
  const t = s.type;
  if (t === "string") return "string";
  if (t === "number") return "number";
  if (t === "integer") return "integer";
  if (t === "boolean") return "true | false";
  if (t === "array") return `[ ${shapeOf(s.items, indent)}, ... ]`;
  if (t === "object") {
    const inner = indent + "  ";
    const keys = Object.keys(s.properties || {});
    if (!keys.length) return "{}";
    const lines = keys.map((k) => `${inner}${JSON.stringify(k)}: ${shapeOf(s.properties[k], inner)}`);
    return `{\n${lines.join(",\n")}\n${indent}}`;
  }
  return "any";
}

/**
 * Checks `value` against `schema`, fixing small slips in place where the
 * meaning is unambiguous (enum capitalization, a number sent as a string,
 * 2.0 for an integer). Returns { value, errors } with readable error paths.
 */
export function validate(schema, value, path = "$") {
  const errors = [];
  const out = check(schema, value, path, errors);
  return { value: out, errors };
}

function check(s, v, path, errors) {
  if (!s || typeof s !== "object") return v;
  if (Array.isArray(s.enum)) {
    if (s.enum.includes(v)) return v;
    if (typeof v === "string") {
      const hit = s.enum.find((e) => typeof e === "string" && e.toLowerCase() === v.trim().toLowerCase());
      if (hit !== undefined) return hit;
    }
    errors.push(`${path} must be one of ${s.enum.map((e) => JSON.stringify(e)).join(", ")} (got ${short(v)})`);
    return v;
  }
  switch (s.type) {
    case "string":
      if (typeof v === "string") return v;
      if (typeof v === "number") return String(v);
      errors.push(`${path} must be a string (got ${short(v)})`);
      return v;
    case "number":
    case "integer": {
      let n = v;
      if (typeof n === "string" && n.trim() !== "" && !isNaN(Number(n.replace(/[$,%\s]/g, "")))) n = Number(n.replace(/[$,%\s]/g, ""));
      if (typeof n !== "number" || !isFinite(n)) {
        errors.push(`${path} must be a number (got ${short(v)})`);
        return v;
      }
      if (s.type === "integer" && !Number.isInteger(n)) {
        if (Math.abs(n - Math.round(n)) < 1e-9) return Math.round(n);
        errors.push(`${path} must be a whole number (got ${n})`);
      }
      return n;
    }
    case "boolean":
      if (typeof v === "boolean") return v;
      if (v === "true" || v === "false") return v === "true";
      errors.push(`${path} must be true or false (got ${short(v)})`);
      return v;
    case "array":
      if (!Array.isArray(v)) {
        errors.push(`${path} must be a list (got ${short(v)})`);
        return v;
      }
      return v.map((item, i) => check(s.items, item, `${path}[${i}]`, errors));
    case "object": {
      if (!v || typeof v !== "object" || Array.isArray(v)) {
        errors.push(`${path} must be an object (got ${short(v)})`);
        return v;
      }
      const props = s.properties || {};
      const out = {};
      for (const k of s.required || []) {
        if (!(k in v)) errors.push(`${path}.${k} is missing`);
      }
      for (const k of Object.keys(props)) {
        if (k in v) out[k] = check(props[k], v[k], `${path}.${k}`, errors);
      }
      return out; // unknown keys are dropped
    }
    default:
      return v;
  }
}

function short(v) {
  if (v === undefined) return "nothing";
  const s = JSON.stringify(v);
  return s && s.length > 40 ? s.slice(0, 37) + "..." : s;
}

/** Pulls one JSON object out of model text, tolerating code fences or a stray sentence. */
export function parseJSONLoose(text) {
  const t = String(text || "").trim();
  try {
    return JSON.parse(t);
  } catch {}
  const fenced = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) {
    try {
      return JSON.parse(fenced[1]);
    } catch {}
  }
  const a = t.indexOf("{");
  const b = t.lastIndexOf("}");
  if (a !== -1 && b > a) {
    try {
      return JSON.parse(t.slice(a, b + 1));
    } catch {}
  }
  return undefined;
}
