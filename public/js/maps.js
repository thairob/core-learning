// Loads the concept maps (copied from concept-maps/ into maps/ when the site
// is built). Lessons are only ever built from concepts found here.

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

let maps = null;
let concepts = null;

/** Loads all six maps (all are needed so cross-field links have names). */
export async function loadMaps(fetchJSON = defaultFetch) {
  if (maps) return;
  const loaded = await Promise.all(FIELDS.map((f) => fetchJSON(`maps/${f.file}`)));
  setMaps(Object.fromEntries(FIELDS.map((f, i) => [f.id, loaded[i]])));
}

async function defaultFetch(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Couldn't load ${url} (${res.status}).`);
  return res.json();
}

/** For tests: install maps directly, keyed by field id. */
export function setMaps(byField) {
  maps = byField;
  concepts = {};
  for (const [field, map] of Object.entries(byField)) {
    for (const c of map.concepts) concepts[c.id] = { ...c, field };
  }
}

export function getMap(fieldId) {
  const f = FIELDS.find((x) => x.id === fieldId);
  if (!f || !f.enabled || !maps) return null;
  return maps[fieldId];
}

export function getConcept(id) {
  return (concepts && concepts[id]) || null;
}

export function fieldName(fieldId) {
  return FIELDS.find((f) => f.id === fieldId)?.name || fieldId;
}
