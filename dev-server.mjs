// Local test server for the built site. Usage: npm run build && npm run dev
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const PORT = Number(process.env.PORT || 3000);
const root = path.join(process.cwd(), "_site");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png" };

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const p = path.normalize(path.join(root, url.pathname.endsWith("/") ? `${url.pathname}index.html` : url.pathname));
  if (!p.startsWith(root)) {
    res.statusCode = 403;
    return res.end();
  }
  try {
    const data = await readFile(p);
    res.setHeader("Content-Type", types[path.extname(p)] || "application/octet-stream");
    res.end(data);
  } catch {
    res.statusCode = 404;
    res.end("not found");
  }
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
