import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const own = readdirSync("public/js").filter((f) => f.endsWith(".js")).map((f) => `public/js/${f}`);

test("no API key is written into the site's code", () => {
  for (const f of [...own, "public/index.html", "public/sw.js"]) {
    assert.doesNotMatch(readFileSync(f, "utf8"), /sk-ant-[A-Za-z0-9_-]{8,}/, f);
  }
});

test("the app's own code never logs anything to the console", () => {
  for (const f of own) assert.doesNotMatch(readFileSync(f, "utf8"), /console\./, f);
});

test("the key is only sent to Anthropic", () => {
  const app = own.map((f) => readFileSync(f, "utf8")).join("\n");
  assert.doesNotMatch(app, /fetch\(\s*["'`]https?:/, "no fetch to outside sites");
});
