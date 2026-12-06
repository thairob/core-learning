// Calls the Claude API straight from the phone, using the API key saved on
// this phone only (localStorage). The key is never written into the code,
// never logged, and only ever sent to api.anthropic.com.
import { Anthropic } from "./vendor/anthropic.js";
import { parseJSONLoose, shapeOf, validate } from "./schema.js";

export const MODEL = "claude-opus-5-5";
export const KEY_STORAGE = "core-learning.api-key";
export const DEMO_KEY = "demo";

export function getKey() {
  return localStorage.getItem(KEY_STORAGE) || "";
}
export function setKey(k) {
  localStorage.setItem(KEY_STORAGE, k);
  client = null;
}
export function clearKey() {
  localStorage.removeItem(KEY_STORAGE);
  client = null;
}
export function isDemo() {
  return getKey() === DEMO_KEY;
}
/** Shows only the start and last 4 characters, for the settings screen. */
export function maskedKey() {
  const k = getKey();
  if (!k) return "";
  if (k === DEMO_KEY) return "demo mode";
  return `${k.slice(0, 7)}…${k.slice(-4)}`;
}

let client = null;
function getClient() {
  if (!client) {
    // dangerouslyAllowBrowser: fine here because the key is the phone
    // owner's own and never ships with the site.
    // The key goes in the x-api-key header on purpose. Passed as `apiKey`, this
    // SDK version sends "Authorization: Bearer", which Anthropic ignores on
    // requests made directly from a browser (it answered "x-api-key header is
    // required"), so every key was rejected.
    client = new Anthropic({
      apiKey: null,
      authToken: null,
      defaultHeaders: { "x-api-key": getKey() },
      dangerouslyAllowBrowser: true,
      maxRetries: 2,
    });
  }
  return client;
}

export class AIError extends Error {
  constructor(message, kind = "other", details = "") {
    super(message);
    this.kind = kind;
    this.details = details; // Anthropic's own error text, shown small for troubleshooting
  }
}

/** Cleans a pasted key: drops spaces, line breaks, and invisible characters. */
export function cleanKey(raw) {
  return String(raw || "").replace(/[^\x21-\x7E]/g, "");
}

/** Anthropic's own error text (never contains the key). */
function details(err) {
  if (!(err instanceof Anthropic.APIError)) return "";
  const body = err.error?.error;
  const parts = [`HTTP ${err.status ?? "?"}`];
  if (body?.type) parts.push(body.type);
  if (body?.message) parts.push(body.message);
  if (err.requestID) parts.push(`request ${err.requestID}`);
  return parts.join(" · ");
}

/** Free check that the key works (looks up the model, no tokens used). */
export async function testKey() {
  try {
    await getClient().models.retrieve(MODEL);
  } catch (err) {
    throw toAIError(err);
  }
}

/** True when Anthropic says the structured-output schema is too big to compile. */
export function isSchemaTooBig(err) {
  const m = err?.error?.error?.message || err?.message || "";
  return err?.status === 400 && /grammar|too complex|schema/i.test(m);
}

/** One streamed request, with the server-side fallback option when allowed. */
async function send(params) {
  try {
    // Server-side fallback: if a safety check wrongly declines a lesson, the
    // API retries it on another model instead of failing.
    return await getClient()
      .beta.messages.stream({ ...params, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" })
      .finalMessage();
  } catch (err) {
    // Safety net in case the fallback option itself is rejected: try once
    // without it. A schema problem would fail the same way, so skip that.
    if (err instanceof Anthropic.BadRequestError && !isSchemaTooBig(err)) {
      return await getClient().messages.stream(params).finalMessage();
    }
    throw err;
  }
}

function textOf(msg) {
  if (msg.stop_reason === "refusal") throw new AIError("The AI declined to write this one. Try again, or pick another lesson.");
  if (msg.stop_reason === "max_tokens") throw new AIError("The AI ran out of room writing this. Try again.");
  return msg.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
}

const PLAIN_JSON_RULES = `Reply with exactly one JSON object and nothing else: no code fences, no comments, no text before or after it. Use every key shown, spelled exactly as shown. Use "" or [] when a value doesn't apply, never null.`;

/**
 * Ask Claude for JSON that matches `schema`. Returns the parsed object.
 *
 * strict: true uses the API's structured outputs (the reply is guaranteed to
 * match). Big schemas are too large for that, so strict: false describes the
 * shape in the prompt instead, checks the reply here, and asks once for a
 * corrected version if something is off. A strict request that Anthropic
 * rejects as too big automatically switches to the plain way.
 */
export async function askForJSON({ system, user, schema, effort = "medium", maxTokens = 16000, strict = true }) {
  if (!getKey()) throw new AIError("Add your Anthropic API key in Settings first.", "key");
  const base = { model: MODEL, max_tokens: maxTokens, system, cache_control: { type: "ephemeral" } };

  if (strict) {
    try {
      const msg = await send({
        ...base,
        messages: [{ role: "user", content: user }],
        output_config: { effort, format: { type: "json_schema", schema } },
      });
      const text = textOf(msg);
      const parsed = parseJSONLoose(text);
      if (parsed === undefined) throw new AIError("The AI sent back something unreadable. Try again.");
      return validate(schema, parsed).value;
    } catch (err) {
      if (!isSchemaTooBig(err)) throw toAIError(err);
      // Fall through to the plain-JSON way below.
    }
  }

  const prompt = `${user}\n\nAnswer in this JSON shape:\n${shapeOf(schema)}\n\n${PLAIN_JSON_RULES}`;
  const messages = [{ role: "user", content: prompt }];
  let problems = [];
  for (let attempt = 0; attempt < 2; attempt++) {
    let msg;
    try {
      msg = await send({ ...base, messages, output_config: { effort } });
    } catch (err) {
      throw toAIError(err);
    }
    const text = textOf(msg);
    const parsed = parseJSONLoose(text);
    if (parsed === undefined) {
      problems = ["the reply was not valid JSON"];
    } else {
      const { value, errors } = validate(schema, parsed);
      if (!errors.length) return value;
      problems = errors;
    }
    // Ask once for a corrected version, showing exactly what was wrong.
    messages.push(
      { role: "assistant", content: text || "{}" },
      {
        role: "user",
        content: `That JSON has these problems:\n${problems.slice(0, 15).map((p) => `- ${p}`).join("\n")}\nSend the whole corrected JSON object. ${PLAIN_JSON_RULES}`,
      },
    );
  }
  throw new AIError(
    "The AI's lesson came back incomplete. Tap Try again.",
    "other",
    `Problems: ${problems.slice(0, 3).join("; ")}`,
  );
}

// Plain-language messages. Never includes the key or raw error details.
function toAIError(err) {
  if (err instanceof AIError) return err;
  const e = classify(err);
  e.details = details(err);
  return e;
}

function classify(err) {
  if (err instanceof Anthropic.AuthenticationError) {
    return new AIError("Anthropic didn't accept your API key. It may be incomplete, expired, or deleted. Copy it again from the Claude Console and paste it in Settings.", "key");
  }
  if (err instanceof Anthropic.PermissionDeniedError) {
    return new AIError("Your API key isn't allowed to use this model. Check your Claude Console account.", "key");
  }
  if (err instanceof Anthropic.NotFoundError) {
    return new AIError("Anthropic couldn't find the AI model. The app may need an update.");
  }
  if (err instanceof Anthropic.RateLimitError) {
    return new AIError("Too many requests, or your monthly spending limit was reached. Wait a minute, or check Limits in the Claude Console.");
  }
  if (err instanceof Anthropic.APIConnectionError) {
    return new AIError("Couldn't reach Anthropic. Check your internet connection and try again.");
  }
  if (err instanceof Anthropic.BadRequestError && /anthropic-workspace-id/.test(err.error?.error?.message || "")) {
    return new AIError("This key was created for the whole organization. Create a new key with the scope set to your workspace (usually \"Default\") and paste that instead.", "key");
  }
  if (err instanceof Anthropic.APIError && /credit balance|billing|purchase credits/i.test(err.error?.error?.message || "")) {
    return new AIError("Your Anthropic account is out of credit. Add credit under Billing in the Claude Console, then try again.");
  }
  if (err instanceof Anthropic.APIError && err.status === 400) {
    return new AIError("Anthropic couldn't handle the request the app sent. That's a problem in the app, not your account. Tap Try again, and if it keeps happening, send Claude the details below.");
  }
  if (err instanceof Anthropic.APIError) {
    return new AIError(`Anthropic had a problem (error ${err.status ?? "unknown"}). Try again in a minute.`);
  }
  return new AIError("Something went wrong talking to the AI. Try again.");
}
