// POST /api/grade -> grades one typed answer with Claude.
import { askForJSON } from "../lib/ai.js";
import { checkPasscode, mockMode, readBody, send, sendError } from "../lib/http.js";
import { buildGradeRequest } from "../lib/lesson.js";
import { mockGrade } from "../lib/mock.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Use POST." });
  if (!checkPasscode(req, res)) return;
  try {
    const body = readBody(req);
    if (!body) return send(res, 400, { error: "Bad request." });
    const r = buildGradeRequest(body);
    const out = mockMode()
      ? mockGrade(body, r)
      : await askForJSON({ system: r.system, user: r.user, schema: r.schema, effort: "low", maxTokens: 8000 });
    send(res, 200, out);
  } catch (err) {
    sendError(res, err);
  }
}
