// GET /api/map?field=pf  -> the field's concept map, plus the list of fields.
import { fieldList, getMap } from "../lib/maps.js";
import { send, sendError } from "../lib/http.js";

export default function handler(req, res) {
  try {
    const url = new URL(req.url, "http://x");
    const field = url.searchParams.get("field");
    if (!field) return send(res, 200, { fields: fieldList() });
    const map = getMap(field);
    if (!map) return send(res, 404, { error: "Unknown field." });
    // Public data (it's in the repo), so it can be cached briefly.
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=300");
    res.end(JSON.stringify({ fields: fieldList(), map }));
  } catch (err) {
    sendError(res, err);
  }
}
