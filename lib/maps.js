// Loads the concept maps from concept-maps/*.json (the single source of truth).
// The server uses them to build prompts, so the AI only ever teaches concepts
// that exist in a map, whatever the browser sends.
import { readFileSync } from "node:fs";
import path from "node:path";

// Fields in the order the app shows them. `enabled` controls which ones the
// prototype offers; the rest show as "coming soon".
export const FIELDS = [
  { id: "pf", file: "personal-finance.json", name: "Personal finance", enabled: true },
  { id: "econ", file: "economics.json", name: "Economics", enabled: false },
  { id: "home", file: "home-systems.json", name: "Home systems", enabled: false },
  { id: "phys", file: "physics.json", name: "Physics", enabled: false },
  { id: "health", file: "health.json", name: "Health and the body", enabled: false },
  { id: "crit", file: "critical-thinking.json", name: "Critical thinking and statistics", enabled: false },
];

let cache = null;

function load() {
  if (cache) return cache;
  const dir = path.join(process.cwd(), "concept-maps");
  const maps = {};
  const concepts = {};
  for (const f of FIELDS) {
    const map = JSON.parse(readFileSync(path.join(dir, f.file), "utf8"));
    maps[f.id] = map;
    for (const c of map.concepts) concepts[c.id] = { ...c, field: f.id };
  }
  cache = { maps, concepts };
  return cache;
}

export function getMap(fieldId) {
  const f = FIELDS.find((x) => x.id === fieldId);
  if (!f || !f.enabled) return null;
  return load().maps[fieldId];
}

export function getConcept(id) {
  return load().concepts[id] || null;
}

export function fieldName(fieldId) {
  return FIELDS.find((f) => f.id === fieldId)?.name || fieldId;
}

export function fieldList() {
  return FIELDS.map(({ id, name, enabled }) => ({ id, name, enabled }));
}
