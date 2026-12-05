// GET /api/ping -> checks the passcode and whether the API key is set,
// without spending anything on AI.
import { checkPasscode, mockMode, send } from "../lib/http.js";

export default function handler(req, res) {
  if (!checkPasscode(req, res)) return;
  send(res, 200, { ok: true, has_api_key: Boolean(process.env.ANTHROPIC_API_KEY) || mockMode() });
}
