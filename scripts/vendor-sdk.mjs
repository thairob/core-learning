// Rebuilds public/js/vendor/anthropic.js, a browser copy of the official
// Anthropic SDK, from node_modules. Run `npm install` then `npm run vendor`.
import { build } from "esbuild";

await build({
  stdin: { contents: "export { default as Anthropic } from '@anthropic-ai/sdk';", resolveDir: process.cwd() },
  bundle: true,
  format: "esm",
  platform: "browser",
  minify: true,
  legalComments: "eof",
  outfile: "public/js/vendor/anthropic.js",
});
console.log("Wrote public/js/vendor/anthropic.js");
