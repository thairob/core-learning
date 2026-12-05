// Local test server: serves public/ and runs the api/ functions the way the
// host does. Usage: APP_PASSCODE=test MOCK_AI=1 node dev-server.mjs
// (Not needed for deployment.)
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const PORT = Number(process.env.PORT || 3000);
const root = path.join(process.cwd(), "public");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml" };

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname.startsWith("/api/")) {
    const name = url.pathname.slice(5).replace(/[^a-z]/g, "");
    let chunks = "";
    for await (const c of req) chunks += c;
    req.body = chunks ? (() => { try { return JSON.parse(chunks); } catch { return chunks; } })() : undefined;
    try {
      const mod = await import(`./api/${name}.js`);
      return await mod.default(req, res);
    } catch (e) {
      console.error(e);
      res.statusCode = 404;
      return res.end("not found");
    }
  }
  let p = path.normalize(path.join(root, url.pathname === "/" ? "index.html" : url.pathname));
  if (!p.startsWith(root)) { res.statusCode = 403; return res.end(); }
  try {
    const data = await readFile(p);
    res.setHeader("Content-Type", types[path.extname(p)] || "application/octet-stream");
    res.end(data);
  } catch {
    res.statusCode = 404;
    res.end("not found");
  }
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
