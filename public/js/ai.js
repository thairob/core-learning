// Calls the Claude API straight from the phone, using the API key saved on
// this phone only (localStorage). The key is never written into the code,
// never logged, and only ever sent to api.anthropic.com.
import { Anthropic } from "./vendor/anthropic.js";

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

/** Ask Claude for JSON that matches `schema`. Returns the parsed object. */
export async function askForJSON({ system, user, schema, effort = "medium", maxTokens = 16000 }) {
  if (!getKey()) throw new AIError("Add your Anthropic API key in Settings first.", "key");
  const base = {
    model: MODEL,
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: user }],
    output_config: { effort, format: { type: "json_schema", schema } },
    cache_control: { type: "ephemeral" },
  };

  let msg;
  try {
    // Server-side fallback: if a safety check wrongly declines a lesson, the
    // API retries it on another model instead of failing.
    msg = await getClient()
      .beta.messages.stream({ ...base, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" })
      .finalMessage();
  } catch (err) {
    if (err instanceof Anthropic.BadRequestError) {
      // Safety net in case the fallback option is rejected: try once without it.
      try {
        msg = await getClient().messages.stream(base).finalMessage();
      } catch (err2) {
        throw toAIError(err2);
      }
    } else {
      throw toAIError(err);
    }
  }

  if (msg.stop_reason === "refusal") throw new AIError("The AI declined to write this one. Try again, or pick another lesson.");
  if (msg.stop_reason === "max_tokens") throw new AIError("The AI ran out of room writing this. Try again.");
  const text = msg.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
  try {
    return JSON.parse(text);
  } catch {
    throw new AIError("The AI sent back something unreadable. Try again.");
  }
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
  if (err instanceof Anthropic.APIError && err.status === 400) {
    return new AIError("Anthropic rejected the request. If this keeps happening, your account may be out of credit (check Billing in the Claude Console).");
  }
  if (err instanceof Anthropic.APIError) {
    return new AIError(`Anthropic had a problem (error ${err.status ?? "unknown"}). Try again in a minute.`);
  }
  return new AIError("Something went wrong talking to the AI. Try again.");
}
