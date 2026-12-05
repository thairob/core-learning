// Talks to the Claude API. The API key comes from the ANTHROPIC_API_KEY
// environment variable on the server (set in the host's settings), never from
// the code or the browser.
import Anthropic from "@anthropic-ai/sdk";

export const MODEL = "claude-opus-5-5";

let client = null;
function getClient() {
  if (!client) client = new Anthropic(); // reads ANTHROPIC_API_KEY
  return client;
}

export class AIError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

/**
 * Ask Claude for JSON that matches `schema`. Returns the parsed object.
 * Streams under the hood so long lessons don't hit HTTP timeouts.
 */
export async function askForJSON({ system, user, schema, effort = "medium", maxTokens = 16000 }) {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new AIError("The server has no ANTHROPIC_API_KEY set. Add it in your host's environment variables, then redeploy.", 500);
  }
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
    // Server-side fallback: if a safety classifier wrongly declines a lesson,
    // the API retries it on another model instead of failing.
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

  if (msg.stop_reason === "refusal") {
    throw new AIError("The AI declined to write this one. Try again, or pick another lesson.");
  }
  if (msg.stop_reason === "max_tokens") {
    throw new AIError("The AI ran out of room writing this. Try again.");
  }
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

function toAIError(err) {
  if (err instanceof Anthropic.AuthenticationError) {
    return new AIError("The API key was rejected. Check ANTHROPIC_API_KEY in your host's settings.", 500);
  }
  if (err instanceof Anthropic.PermissionDeniedError) {
    return new AIError("The API key isn't allowed to use this model. Check your Anthropic Console account.", 500);
  }
  if (err instanceof Anthropic.RateLimitError) {
    return new AIError("Too many requests right now (or your spending limit was reached). Wait a minute and try again.", 429);
  }
  if (err instanceof Anthropic.APIError && err.status === 400) {
    return new AIError("The AI request was rejected. If this keeps happening, your Anthropic account may be out of credit.", 502);
  }
  if (err instanceof Anthropic.APIError) {
    return new AIError(`The AI service had a problem (${err.status ?? "network"}). Try again.`, 502);
  }
  return new AIError("Couldn't reach the AI service. Try again.", 502);
}
