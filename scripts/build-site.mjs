// Builds the website into _site/: the app from public/ plus the concept maps
// from concept-maps/. GitHub Pages publishes _site/ (see .github/workflows/pages.yml).
import { cpSync, mkdirSync, readdirSync, rmSync } from "node:fs";

rmSync("_site", { recursive: true, force: true });
cpSync("public", "_site", { recursive: true });
mkdirSync("_site/maps", { recursive: true });
for (const f of readdirSync("concept-maps").filter((f) => f.endsWith(".json"))) {
  cpSync(`concept-maps/${f}`, `_site/maps/${f}`);
}
console.log("Built _site/");
