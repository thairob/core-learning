// Shared request handling for the /api functions: passcode check, body
// parsing, and error replies.
import { timingSafeEqual } from "node:crypto";

const MAX_BODY = 50_000;

/** Returns true if the request carries the right passcode; otherwise replies and returns false. */
export function checkPasscode(req, res) {
  const expected = process.env.APP_PASSCODE;
  if (!expected) {
    send(res, 500, { error: "The server has no APP_PASSCODE set. Add one in your host's environment variables, then redeploy." });
    return false;
  }
  const given = String(req.headers["x-app-passcode"] || "");
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    send(res, 401, { error: "Wrong passcode." });
    return false;
  }
  return true;
}

export function readBody(req) {
  let body = req.body;
  if (typeof body === "string") {
    if (body.length > MAX_BODY) return null;
    try {
      body = JSON.parse(body);
    } catch {
      return null;
    }
  }
  if (!body || typeof body !== "object") return null;
  if (JSON.stringify(body).length > MAX_BODY) return null;
  return body;
}

export function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}

export function sendError(res, err) {
  const status = err && Number.isInteger(err.status) ? err.status : 500;
  const message = status === 500 && !err?.status ? "Something went wrong on the server." : err.message;
  if (status >= 500) console.error(err);
  send(res, status, { error: message });
}

export function mockMode() {
  return process.env.MOCK_AI === "1";
}
