// POST /api/lesson -> writes today's lesson (or a review session) with Claude.
import { askForJSON } from "../lib/ai.js";
import { checkPasscode, mockMode, readBody, send, sendError } from "../lib/http.js";
import { SYSTEM_PROMPT, buildLessonRequest } from "../lib/lesson.js";
import { mockLesson } from "../lib/mock.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Use POST." });
  if (!checkPasscode(req, res)) return;
  try {
    const body = readBody(req);
    if (!body) return send(res, 400, { error: "Bad request." });
    const r = buildLessonRequest(body);
    const out = mockMode()
      ? mockLesson(r)
      : await askForJSON({ system: SYSTEM_PROMPT, user: r.user, schema: r.schema, effort: r.effort });
    send(res, 200, { mode: r.mode, meta: r.meta || null, lesson: out });
  } catch (err) {
    sendError(res, err);
  }
}
