import { z } from "zod";

// UC4 runs against a local model by default and can fall back to a hosted one.
// Both paths return the same shape so agents/run.ts does not need to know which
// one is active — but the result says which one *served*, because the audit
// trail's job is to record which model saw the submission, and a chain that
// silently fails over while the trail still names the first provider is worse
// than no chain at all.
export type ProviderId = "ollama" | "groq" | "gemini";

/**
 * The configured setting, kept for messages and for callers that only need to
 * name the intent. **Not** what served a given call — read the result for that.
 */
export const LLM_PROVIDER = process.env.UC4_LLM_PROVIDER ?? "auto";

/**
 * Providers to try, in order.
 *
 *   auto (default)   local first, hosted as backup — the local model costs
 *                    nothing and keeps the submission on the machine; the
 *                    hosted one is there so a laptop without Ollama running
 *                    still demonstrates the full pipeline.
 *   ollama | gemini  exactly that one. An explicit choice is honoured with no
 *                    fallback: somebody testing Gemini specifically must not
 *                    silently get a local model and draw conclusions from it.
 *   "ollama,gemini"  an explicit chain, in the order given.
 *
 * Gemini is only ever included when a key is present. A chain entry that cannot
 * possibly run is not a fallback, it is a slower failure.
 */
/**
 * Names in UC4_LLM_PROVIDER that match no provider, collected as the chain
 * resolves so `npm run check` can say the setting was ignored.
 */
const UNRECOGNISED_PROVIDERS: string[] = [];

/** Anything in the setting that matched no provider, de-duplicated. */
export function unrecognisedProviders(): string[] {
  return Array.from(new Set(UNRECOGNISED_PROVIDERS));
}

export function resolveProviderChain(): ProviderId[] {
  const raw = (process.env.UC4_LLM_PROVIDER ?? "auto").trim().toLowerCase();
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY);
  const hasGroqKey = Boolean(process.env.GROQ_API_KEY);

  if (raw === "auto" || raw === "") {
    UNRECOGNISED_PROVIDERS.length = 0;
    // Groq sits ahead of Gemini in the automatic chain for one measured
    // reason: its free tier is metered far more generously, and a book of
    // submissions run back to back exhausts Gemini's before it finishes.
    // Order here is availability, not preference.
    return ["ollama" as ProviderId]
      .concat(hasGroqKey ? ["groq"] : [])
      .concat(hasGeminiKey ? ["gemini"] : []) as ProviderId[];
  }

  const requested = raw
    .split(",")
    .map((p) => p.trim())
    .filter((p): p is ProviderId => p === "ollama" || p === "groq" || p === "gemini");

  // What was asked for and does not exist. `groq` misspelt `grok` is the one
  // that actually happens, and it costs real time: the chain silently resolves
  // to the local model, the run is slow rather than broken, and nothing on
  // screen says the setting was ignored. Reported rather than corrected — a
  // guess at what somebody meant is how the wrong model ends up serving a
  // submission.
  //
  // Recorded **before** the empty-chain return: a setting that names only
  // unrecognised providers is exactly the case this exists for, and it is the
  // one that takes that return.
  const unrecognised = raw
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p && p !== "ollama" && p !== "groq" && p !== "gemini");
  // Replaced, not appended: this reports what the setting says *now*. A list
  // that accumulated would keep naming a typo somebody has already corrected,
  // which is a worse failure than the silence it replaced.
  UNRECOGNISED_PROVIDERS.length = 0;
  UNRECOGNISED_PROVIDERS.push(...unrecognised);

  if (requested.length === 0) return ["ollama"];
  // An explicitly requested hosted provider with no key is left in the chain on
  // purpose, so the error names the missing key rather than quietly doing
  // something else.
  if (requested.length === 1) return requested;
  return requested.filter(
    (p) => (p !== "gemini" || hasGeminiKey) && (p !== "groq" || hasGroqKey)
  );
}

/**
 * A short label for the configured chain, e.g. "ollama→gemini".
 *
 * This is **intent, not service**: it says what would be tried, not what
 * answered. Call sites that can know which provider actually served — the
 * agent runner, via the call result — must record that instead. This exists
 * for the paths that genuinely cannot, where writing the literal "auto" into
 * a provider column would be less informative than writing the chain.
 */
export function providerChainLabel(): string {
  return resolveProviderChain().join("\u2192");
}

/** One line for `npm run check` and for an error that has run out of options. */
export function describeProviderChain(): string {
  const chain = resolveProviderChain();
  return chain
    .map((p) =>
      p === "ollama"
        ? `Ollama (${OLLAMA_MODEL} at ${OLLAMA_HOST})`
        : p === "groq"
          ? `Groq (${GROQ_MODEL_CHAIN.join(", then ")})`
          : "Gemini"
    )
    .join(" then ");
}

export const OLLAMA_HOST = process.env.OLLAMA_HOST ?? "http://localhost:11434";
export const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "llama3.1:8b";
// Scanned survey pages need a vision model; llama3.1 is text-only.
export const OLLAMA_VISION_MODEL = process.env.OLLAMA_VISION_MODEL ?? "llava:latest";

// Groq retires models on a schedule and a retired id answers 404, not a
// deprecation warning — llama-3.3-70b-versatile was decommissioned on
// 16 August 2026 and this default was still naming it. Overridable precisely
// because this will happen again.
export const GROQ_MODEL = process.env.GROQ_MODEL ?? "openai/gpt-oss-120b";

/**
 * Groq models tried in order when one is rate-limited, overloaded or retired.
 * Each model has its own limit bucket, so advancing beats hammering an
 * exhausted one. Configuration, not a constant: set GROQ_MODEL_CHAIN from the
 * current list at console.groq.com/docs/models. Unset, it is GROQ_MODEL alone
 * — a weaker fallback model answering in silence is a quality change nobody
 * chose, so one is only used when somebody lists it.
 */
export const GROQ_MODEL_CHAIN = (process.env.GROQ_MODEL_CHAIN ?? GROQ_MODEL)
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);

/** Vision model for scanned pages. Groq's text models cannot read images. */
export const GROQ_VISION_MODEL = process.env.GROQ_VISION_MODEL ?? "meta-llama/llama-4-scout-17b-16e-instruct";
/**
 * Groq's endpoint, overridable.
 *
 * A hard-coded URL cannot be pointed at a stand-in, and the behaviour that
 * most needs proving here — that a 429 is waited out rather than degraded over
 * — can only be exercised against a provider that rate-limits on demand.
 * Exhausting a real free tier to reproduce it is not a test, it is a wait.
 *
 * Also the seam for a corporate proxy or a compatible gateway, which an
 * insurer is more likely to have than a direct route to a US inference host.
 */
// Read per call, not captured at module load: an override set after this
// module is first imported would otherwise be ignored, which is exactly how a
// configuration option looks honoured and is not.
function groqUrl(): string {
  return process.env.GROQ_BASE_URL?.replace(/\/$/, "") ?? "https://api.groq.com/openai/v1/chat/completions";
}

export interface LlmCallResult {
  text: string;
  totalTokens: number;
  /** Which provider actually answered. Recorded on the audit row. */
  provider: ProviderId;
  /** The specific model, for the same reason. */
  model: string;
}

/**
 * Turns an unreachable provider into an instruction.
 *
 * Node reports a refused connection as the bare string "fetch failed", which
 * tells someone trying the workbench for the first time nothing at all — the
 * app looks broken when in fact no model has been configured. The two ways
 * forward are named here instead.
 */
export class ProviderUnreachableError extends Error {}

function providerUnreachable(cause: unknown): Error {
  return new ProviderUnreachableError(
    `Cannot reach a language model. UC4 would try ${describeProviderChain()}, and none responded.\n\n` +
      `Either start a local model:\n` +
      `  ollama serve  &&  ollama pull ${OLLAMA_MODEL}\n\n` +
      `or use a hosted one by putting one of these in .env.local and restarting:\n` +
      `  UC4_LLM_PROVIDER=groq\n  GROQ_API_KEY=<your key>      (free at https://console.groq.com, and fast)\n` +
      `  UC4_LLM_PROVIDER=gemini\n  GEMINI_API_KEY=<your key>   (free, but metered per minute)\n\n` +
      `The document parsing, validation, exposure, loss and triage steps are deterministic and need no model; only the extraction and drafting steps do.\n\n` +
      `Underlying error: ${String(cause)}`
  );
}

async function callOllama(
  systemPrompt: string,
  userInput: string,
  schema: z.ZodType<unknown>
): Promise<LlmCallResult> {
  let res: Response;
  try {
    res = await fetch(`${OLLAMA_HOST}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userInput },
        ],
        // Ollama enforces this JSON schema on the output directly — same
        // guarantee Gemini's responseJsonSchema gives us.
        format: z.toJSONSchema(schema),
        options: { temperature: 0 },
        stream: false,
      }),
    });
  } catch (err) {
    throw providerUnreachable(err);
  }

  if (res.status === 404) {
    throw new Error(
      `Ollama is running at ${OLLAMA_HOST} but has no model named "${OLLAMA_MODEL}". Pull it with:\n  ollama pull ${OLLAMA_MODEL}\n\nOr point OLLAMA_MODEL in .env.local at a model you already have (ollama list).`
    );
  }
  if (!res.ok) {
    throw new Error(`Ollama ${res.status}: ${await res.text()}`);
  }

  const data = await res.json();
  return {
    text: data.message?.content ?? "",
    totalTokens: (data.prompt_eval_count ?? 0) + (data.eval_count ?? 0),
    provider: "ollama",
    model: OLLAMA_MODEL,
  };
}

/**
 * Groq, over its OpenAI-compatible endpoint.
 *
 * Added because the two providers before it each fail in a way the other does
 * not fix: a local model is private and free but too slow on a laptop CPU to
 * put a book of submissions through, and Gemini's free tier is metered per
 * minute and exhausts within a few runs. Groq is fast and its free limits are
 * high enough to seed a demo.
 *
 * **Schema enforcement is attempted, not assumed.** Groq supports strict
 * `json_schema` on some models and not others, so the call asks for it and
 * drops to `json_object` when the API rejects the format — never silently
 * dropping to free text. Either way the caller parses the result against the
 * same Zod schema, so an output that does not conform still fails; the
 * difference is only whether the provider rejects it or we do.
 */
async function callGroq(
  systemPrompt: string,
  userInput: string,
  schema: z.ZodType<unknown>,
  modelIndex = 0
): Promise<LlmCallResult> {
  const model = GROQ_MODEL_CHAIN[Math.min(modelIndex, GROQ_MODEL_CHAIN.length - 1)] ?? GROQ_MODEL;
  if (!process.env.GROQ_API_KEY) {
    throw new Error(
      "UC4_LLM_PROVIDER includes groq but GROQ_API_KEY is not set. Get a free key at https://console.groq.com, add it to .env.local and restart, or set UC4_LLM_PROVIDER=ollama to use a local model."
    );
  }

  const jsonSchema = z.toJSONSchema(schema);

  const body = (responseFormat: Record<string, unknown>, prompt: string) => ({
    model,
    messages: [
      { role: "system", content: prompt },
      { role: "user", content: userInput },
    ],
    temperature: 0,
    response_format: responseFormat,
  });

  // The weaker mode guarantees valid JSON and says nothing about its shape, so
  // the schema has to travel in the prompt instead. Without this the fallback
  // reliably produces well-formed JSON of the wrong shape, the caller's Zod
  // parse rejects it, and the run degrades — reported as "the model did not
  // answer" when it answered perfectly well and was never told what to say.
  const promptWithSchema =
    `${systemPrompt}\n\nRespond with JSON conforming exactly to this JSON Schema. ` +
    `Use only the property names it defines, and include every required property:\n` +
    JSON.stringify(jsonSchema);

  const post = async (responseFormat: Record<string, unknown>, prompt: string): Promise<Response> => {
    try {
      return await fetch(groqUrl(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify(body(responseFormat, prompt)),
      });
    } catch (err) {
      throw providerUnreachable(err);
    }
  };

  let res = await post(
    { type: "json_schema", json_schema: { name: "output", strict: true, schema: jsonSchema } },
    systemPrompt
  );

  // A model that cannot do strict schemas rejects the format itself, with a
  // 400. That is not the submission's fault and not a reason to fail the run,
  // so the call is repeated in the weaker JSON mode — and only then.
  if (res.status === 400) {
    const detail = await res.text();
    if (/response_format|json_schema|schema/i.test(detail)) {
      res = await post({ type: "json_object" }, promptWithSchema);
    } else {
      throw new Error(`Groq 400: ${detail}`);
    }
  }

  if (res.status === 429) {
    // Named rather than folded into a generic failure: isTransientLlmError
    // reads the message, and a rate limit is the one error where advancing to
    // the next provider is exactly the right move.
    throw new Error(`Groq 429 (rate limited): ${await res.text()}`);
  }
  if (res.status === 404) {
    // The one Groq failure that looks like a fault in this code and is not:
    // the model id no longer exists. Retirements are routine, so the message
    // says what to change rather than quoting the status.
    throw new Error(
      `Groq has no model named "${model}" (404) — it has most likely been retired. Set GROQ_MODEL or GROQ_MODEL_CHAIN in .env.local to a current model id from https://console.groq.com/docs/models and restart.`
    );
  }
  if (!res.ok) throw new Error(`Groq ${res.status}: ${await res.text()}`);

  const data = await res.json();
  return {
    text: data.choices?.[0]?.message?.content ?? "",
    totalTokens: data.usage?.total_tokens ?? 0,
    provider: "groq",
    model,
  };
}

async function callGemini(
  systemPrompt: string,
  userInput: string,
  schema: z.ZodType<unknown>,
  modelIndex: number
): Promise<LlmCallResult> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      "UC4_LLM_PROVIDER is set to gemini but GEMINI_API_KEY is not set. Add it to .env.local and restart, or set UC4_LLM_PROVIDER=ollama to use a local model."
    );
  }
  const { gemini, GEMINI_MODEL_CHAIN } = await import("@/lib/gemini");
  const model = GEMINI_MODEL_CHAIN[Math.min(modelIndex, GEMINI_MODEL_CHAIN.length - 1)];
  const response = await gemini.models.generateContent({
    model,
    contents: [{ role: "user", parts: [{ text: userInput }] }],
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseJsonSchema: z.toJSONSchema(schema),
      temperature: 0,
    },
  });
  return {
    text: response.text ?? "",
    totalTokens: response.usageMetadata?.totalTokenCount ?? 0,
    provider: "gemini",
    model,
  };
}

/**
 * How long a provider asked us to wait, in milliseconds.
 *
 * A 429 is not an opinion — Groq answers `try again in 8.227499999s` and sends
 * a `retry-after` header, and Gemini names a `retryDelay`. Retrying on a fixed
 * short pause ignores all of it: a free tier metered at 8,000 tokens per minute
 * against a submission that needs 20,000 rejects every attempt inside the same
 * window, and the run degrades with a model that was never actually unable to
 * answer — only asked to be asked later.
 *
 * Returns null when nothing said, so the caller keeps its own default rather
 * than inventing a delay.
 */
/** The longest any retry here waits on one provider's rate limit. */
export const MAX_RETRY_WAIT_MS = 75_000;

export function retryAfterMs(err: unknown): number | null {
  const text = String(err instanceof Error ? err.message : err);

  // "Please try again in 8.227499999s" / "in 1m12s" / "in 450ms"
  const inSeconds = /try again in\s+([\d.]+)\s*s(?:econds?)?\b/i.exec(text);
  if (inSeconds) return Math.ceil(Number(inSeconds[1]) * 1000);
  const inMillis = /try again in\s+([\d.]+)\s*ms\b/i.exec(text);
  if (inMillis) return Math.ceil(Number(inMillis[1]));
  const inMinutes = /try again in\s+(\d+)m(?:([\d.]+)s)?/i.exec(text);
  if (inMinutes) return (Number(inMinutes[1]) * 60 + Number(inMinutes[2] ?? 0)) * 1000;

  // Gemini: "retryDelay":"37s"
  const retryDelay = /"retryDelay"\s*:\s*"?([\d.]+)s"?/i.exec(text);
  if (retryDelay) return Math.ceil(Number(retryDelay[1]) * 1000);

  // A bare retry-after, in seconds.
  const header = /retry-?after[":\s]+([\d.]+)/i.exec(text);
  if (header) return Math.ceil(Number(header[1]) * 1000);

  return null;
}

export function isTransientLlmError(err: unknown): boolean {
  // A provider that is not running will not start during a retry loop, and its
  // message quotes the underlying "fetch failed" — so it must be excluded
  // explicitly, or the user waits through five pointless attempts before being
  // told to start a model.
  if (err instanceof ProviderUnreachableError) return false;

  // A retired Groq model is worth "retrying" — not the same model, but the next
  // one in the chain, which is exactly what advancing modelIndex does. Groq
  // decommissions models often enough that one stale name must not take the
  // whole pipeline down while working models sit behind it in the chain.
  if (/Groq has no model named/.test(String(err))) return true;

  return /\b(429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|overloaded|high demand|ECONNREFUSED|fetch failed)\b/i.test(
    String(err)
  );
}

// modelIndex advances the hosted providers' model chains (Groq and Gemini) on
// transient 429/503s instead of retrying the same exhausted or overloaded
// model. Ollama has a single local model, so it ignores the index.
export async function callLlm(
  systemPrompt: string,
  userInput: string,
  schema: z.ZodType<unknown>,
  modelIndex = 0
): Promise<LlmCallResult> {
  const chain = resolveProviderChain();
  const failures: string[] = [];

  for (let i = 0; i < chain.length; i += 1) {
    const provider = chain[i];
    const isLast = i === chain.length - 1;
    try {
      return provider === "gemini"
        ? await callGemini(systemPrompt, userInput, schema, modelIndex)
        : provider === "groq"
          ? await callGroq(systemPrompt, userInput, schema, modelIndex)
          : await callOllama(systemPrompt, userInput, schema);
    } catch (err) {
      // Only move on for a reason the next provider could actually fix: an
      // unreachable host, or a transient overload. A schema violation or a bad
      // prompt would fail identically on the backup, and retrying it there
      // spends quota to arrive at the same error more slowly.
      const worthFallingBack = err instanceof ProviderUnreachableError || isTransientLlmError(err);
      if (isLast || !worthFallingBack) throw err;
      failures.push(`${provider}: ${err instanceof Error ? err.message.split("\n")[0] : String(err)}`);
    }
  }

  // Unreachable: the loop either returns or throws on its last iteration.
  throw new ProviderUnreachableError(
    `No provider in the chain answered (${describeProviderChain()}).\n${failures.join("\n")}`
  );
}

/**
 * callLlm with transient-error retry that advances through the Gemini model
 * chain (each model has its own free-tier bucket) rather than hammering an
 * exhausted or overloaded one. Callers that write their own audit rows —
 * notably agents/run.ts — implement this inline instead; this helper is for
 * call sites outside the agent runner, such as the survey analyser.
 */
export async function callLlmWithRetry(
  systemPrompt: string,
  userInput: string,
  schema: z.ZodType<unknown>,
  maxAttempts = 5
): Promise<LlmCallResult> {
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await callLlm(systemPrompt, userInput, schema, attempt);
    } catch (err) {
      lastError = err;
      if (!isTransientLlmError(err)) throw err;
      // The provider's own stated delay, for the reason given on retryAfterMs.
      // A window longer than the cap is a daily quota, not a busy minute:
      // retrying inside it reaches the same refusal more slowly.
      const asked = retryAfterMs(err);
      if (asked != null && asked > MAX_RETRY_WAIT_MS) throw err;
      await new Promise((r) => setTimeout(r, Math.min(asked ?? 1500, MAX_RETRY_WAIT_MS)));
    }
  }
  throw lastError;
}

/**
 * Text-from-image call used for scanned survey pages, where there is no
 * extractable text layer to chunk. Returns the transcribed page text; the
 * normal chunking/extraction/citation path then runs over that transcript
 * exactly as it would for a digital PDF.
 */
export async function callLlmVision(prompt: string, imagesBase64: string[]): Promise<string> {
  // Walks the chain like the agent path: with UC4_LLM_PROVIDER unset the chain
  // starts with a local model that may not be running, and a scanned page must
  // not be declared unreadable while a hosted vision model sits behind it.
  const chain = resolveProviderChain();
  let lastError: unknown;
  for (let i = 0; i < chain.length; i += 1) {
    try {
      return await visionWith(chain[i], prompt, imagesBase64);
    } catch (err) {
      lastError = err;
      const worthFallingBack = err instanceof ProviderUnreachableError || isTransientLlmError(err);
      if (i === chain.length - 1 || !worthFallingBack) throw err;
    }
  }
  throw lastError;
}

async function visionWith(provider: ProviderId, prompt: string, imagesBase64: string[]): Promise<string> {
  if (provider === "gemini") {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error(
        "UC4_LLM_PROVIDER is set to gemini but GEMINI_API_KEY is not set. Add it to .env.local and restart, or set UC4_LLM_PROVIDER=ollama to use a local model."
      );
    }
    const { gemini, GEMINI_MODEL_CHAIN } = await import("@/lib/gemini");
    const response = await gemini.models.generateContent({
      model: GEMINI_MODEL_CHAIN[0],
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            ...imagesBase64.map((data) => ({ inlineData: { data, mimeType: "image/png" } })),
          ],
        },
      ],
      config: { temperature: 0 },
    });
    return response.text ?? "";
  }

  if (provider === "groq") {
    if (!process.env.GROQ_API_KEY) {
      throw new Error("UC4_LLM_PROVIDER includes groq but GROQ_API_KEY is not set. Add it to .env.local and restart.");
    }
    let res: Response;
    try {
      res = await fetch(groqUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
        body: JSON.stringify({
          model: GROQ_VISION_MODEL,
          temperature: 0,
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                ...imagesBase64.map((data) => ({ type: "image_url", image_url: { url: `data:image/png;base64,${data}` } })),
              ],
            },
          ],
        }),
      });
    } catch (err) {
      throw providerUnreachable(err);
    }
    if (res.status === 404) {
      throw new Error(`Groq has no model named "${GROQ_VISION_MODEL}" (404). Set GROQ_VISION_MODEL in .env.local to a current vision model.`);
    }
    if (!res.ok) throw new Error(`Groq vision ${res.status}: ${await res.text()}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content ?? "";
  }

  let res: Response;
  try {
    res = await fetch(`${OLLAMA_HOST}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_VISION_MODEL,
        messages: [{ role: "user", content: prompt, images: imagesBase64 }],
        options: { temperature: 0 },
        stream: false,
      }),
    });
  } catch (err) {
    throw providerUnreachable(err);
  }
  if (!res.ok) throw new Error(`Ollama vision ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.message?.content ?? "";
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

// Unstructured chat reply (no JSON schema enforcement) for the underwriter
// copilot — plain conversational text, not a validated agent output.
// modelIndex advances through the Gemini chain; see callLlmChatWithRetry.
export async function callLlmChat(
  systemPrompt: string,
  history: ChatTurn[],
  modelIndex = 0
): Promise<string> {
  const chain = resolveProviderChain();

  // The chat path falls back the same way the agent path does. Its callers are
  // the copilots, where an unreachable local model should mean "answer from
  // the hosted one", not "the assistant is broken".
  if (chain.length > 1) {
    let lastError: unknown;
    for (let i = 0; i < chain.length; i += 1) {
      try {
        return await callChatWith(chain[i], systemPrompt, history, modelIndex);
      } catch (err) {
        lastError = err;
        const worthFallingBack = err instanceof ProviderUnreachableError || isTransientLlmError(err);
        if (i === chain.length - 1 || !worthFallingBack) throw err;
      }
    }
    throw lastError;
  }

  return callChatWith(chain[0], systemPrompt, history, modelIndex);
}

async function callChatWith(
  provider: ProviderId,
  systemPrompt: string,
  history: ChatTurn[],
  modelIndex: number
): Promise<string> {
  if (provider === "gemini") {
    if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      "UC4_LLM_PROVIDER is set to gemini but GEMINI_API_KEY is not set. Add it to .env.local and restart, or set UC4_LLM_PROVIDER=ollama to use a local model."
    );
  }
  const { gemini, GEMINI_MODEL_CHAIN } = await import("@/lib/gemini");
    const response = await gemini.models.generateContent({
      model: GEMINI_MODEL_CHAIN[Math.min(modelIndex, GEMINI_MODEL_CHAIN.length - 1)],
      contents: history.map((t) => ({
        role: t.role === "assistant" ? ("model" as const) : ("user" as const),
        parts: [{ text: t.content }],
      })),
      config: { systemInstruction: systemPrompt, temperature: 0.2 },
    });
    return response.text ?? "";
  }

  if (provider === "groq") {
    if (!process.env.GROQ_API_KEY) {
      throw new Error(
        "UC4_LLM_PROVIDER includes groq but GROQ_API_KEY is not set. Get a free key at https://console.groq.com, add it to .env.local and restart."
      );
    }
    let groqRes: Response;
    try {
      groqRes = await fetch(groqUrl(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: GROQ_MODEL_CHAIN[Math.min(modelIndex, GROQ_MODEL_CHAIN.length - 1)] ?? GROQ_MODEL,
          messages: [
            { role: "system", content: systemPrompt },
            ...history.map((t) => ({ role: t.role, content: t.content })),
          ],
          temperature: 0.2,
        }),
      });
    } catch (err) {
      throw providerUnreachable(err);
    }
    if (groqRes.status === 429) throw new Error(`Groq 429 (rate limited): ${await groqRes.text()}`);
    if (!groqRes.ok) throw new Error(`Groq ${groqRes.status}: ${await groqRes.text()}`);
    const groqData = await groqRes.json();
    return groqData.choices?.[0]?.message?.content ?? "";
  }

  let res: Response;
  try {
    res = await fetch(`${OLLAMA_HOST}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          ...history.map((t) => ({ role: t.role, content: t.content })),
        ],
        options: { temperature: 0.2 },
        stream: false,
      }),
    });
  } catch (err) {
    // Distinguishable from "answered badly", which is what lets the chain
    // decide whether trying the backup could possibly help.
    throw providerUnreachable(err);
  }
  if (!res.ok) throw new Error(`Ollama ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.message?.content ?? "";
}

/**
 * callLlmChat with the same model-chain fallback as callLlmWithRetry. Without
 * it a single exhausted Gemini model takes the copilots down even though the
 * chain has other models with their own quota buckets.
 */
export async function callLlmChatWithRetry(
  systemPrompt: string,
  history: ChatTurn[],
  maxAttempts = 5
): Promise<string> {
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const reply = await callLlmChat(systemPrompt, history, attempt);
      if (reply) return reply;
    } catch (err) {
      lastError = err;
      if (!isTransientLlmError(err)) throw err;
      // The provider's own stated delay, for the reason given on retryAfterMs.
      // A window longer than the cap is a daily quota, not a busy minute:
      // retrying inside it reaches the same refusal more slowly.
      const asked = retryAfterMs(err);
      if (asked != null && asked > MAX_RETRY_WAIT_MS) throw err;
      await new Promise((r) => setTimeout(r, Math.min(asked ?? 1500, MAX_RETRY_WAIT_MS)));
    }
  }
  if (lastError) throw lastError;
  return "";
}
