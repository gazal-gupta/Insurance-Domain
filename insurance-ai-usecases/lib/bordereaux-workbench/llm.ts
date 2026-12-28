import { z } from "zod";

// UC5's provider client.
//
// UC4 had the same bug twice: `callLlm` was fixed to advance through the Gemini
// model chain on 429/503, and `callLlmChat` had the identical gap and took both
// copilots down when one model's quota ran out. The fix there was to grep every
// call site. The fix here is structural — there is exactly ONE function that
// talks to a provider, and every variant (structured, chat, vision) routes
// through it, so the retry cannot be present in one path and missing in another.

export const LLM_PROVIDER = process.env.UC5_LLM_PROVIDER ?? "ollama";
export const OLLAMA_HOST = process.env.OLLAMA_HOST ?? "http://localhost:11434";
export const OLLAMA_MODEL = process.env.UC5_OLLAMA_MODEL ?? "llama3.2:3b";

export interface LlmResult {
  text: string;
  totalTokens: number;
  provider: string;
  model: string;
  attempts: number;
}

type Mode =
  | { kind: "structured"; schema: z.ZodType<unknown> }
  | { kind: "chat" }
  ;

export interface Request {
  system: string;
  /** Conversation turns. A structured call is a single user turn. */
  turns: { role: "user" | "assistant"; content: string }[];
  mode: Mode;
  temperature: number;
}

export function isTransientLlmError(err: unknown): boolean {
  return /\b(429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|overloaded|high demand|ECONNREFUSED|fetch failed)\b/i.test(
    String(err)
  );
}

async function callOllama(req: Request): Promise<LlmResult> {
  const res = await fetch(`${OLLAMA_HOST}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      messages: [{ role: "system", content: req.system }, ...req.turns],
      // Ollama enforces the JSON schema on the output directly, the same
      // guarantee Gemini's responseJsonSchema gives.
      ...(req.mode.kind === "structured" ? { format: z.toJSONSchema(req.mode.schema) } : {}),
      options: { temperature: req.temperature },
      stream: false,
    }),
  });
  if (!res.ok) throw new Error(`Ollama ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return {
    text: data.message?.content ?? "",
    totalTokens: (data.prompt_eval_count ?? 0) + (data.eval_count ?? 0),
    provider: "ollama",
    model: OLLAMA_MODEL,
    attempts: 1,
  };
}

async function callGemini(req: Request, modelIndex: number): Promise<LlmResult> {
  const { gemini, GEMINI_MODEL_CHAIN } = await import("@/lib/gemini");
  const model = GEMINI_MODEL_CHAIN[Math.min(modelIndex, GEMINI_MODEL_CHAIN.length - 1)];
  const response = await gemini.models.generateContent({
    model,
    contents: req.turns.map((t) => ({
      role: t.role === "assistant" ? ("model" as const) : ("user" as const),
      parts: [{ text: t.content }],
    })),
    config: {
      systemInstruction: req.system,
      temperature: req.temperature,
      ...(req.mode.kind === "structured"
        ? {
            responseMimeType: "application/json",
            // Without an explicit schema Gemini invents JSON key names.
            responseJsonSchema: z.toJSONSchema(req.mode.schema),
          }
        : {}),
    },
  });
  return {
    text: response.text ?? "",
    totalTokens: response.usageMetadata?.totalTokenCount ?? 0,
    provider: "gemini",
    model,
    attempts: 1,
  };
}

/**
 * One attempt against whichever provider is configured. Injectable so the retry
 * behaviour above it can be exercised without spending free-tier quota — the
 * alternative is a retry path that is only ever tested in production.
 */
export type Invoke = (req: Request, modelIndex: number) => Promise<LlmResult>;

const defaultInvoke: Invoke = (req, modelIndex) =>
  LLM_PROVIDER === "gemini" ? callGemini(req, modelIndex) : callOllama(req);

/**
 * The only path to a provider. `modelIndex` advances on transient failures,
 * which walks GEMINI_MODEL_CHAIN and spreads load across per-model free-tier
 * buckets rather than hammering an exhausted one.
 */
async function call(req: Request, invoke: Invoke = defaultInvoke, maxAttempts = 4): Promise<LlmResult> {
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const result = await invoke(req, attempt);
      return { ...result, attempts: attempt + 1 };
    } catch (err) {
      lastError = err;
      if (!isTransientLlmError(err)) throw err;
      // No sleep on the last attempt — it would delay the failure, not help it.
      if (attempt < maxAttempts - 1) await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
    }
  }
  throw lastError;
}

/** Overridable so the gate does not sit for six seconds proving a retry works. */
export const RETRY_DELAY_MS = Number(process.env.UC5_RETRY_DELAY_MS ?? 1500);

/** Schema-enforced call. Used by every UC5 agent that is an LLM agent. */
export function callStructured(
  system: string,
  input: string,
  schema: z.ZodType<unknown>,
  invoke?: Invoke
): Promise<LlmResult> {
  return call(
    {
      system,
      turns: [{ role: "user", content: input }],
      mode: { kind: "structured", schema },
      temperature: 0,
    },
    invoke
  );
}

/** Conversational call for the copilot. Same retry path — that is the point. */
export function callChat(
  system: string,
  turns: { role: "user" | "assistant"; content: string }[],
  invoke?: Invoke
): Promise<LlmResult> {
  return call({ system, turns, mode: { kind: "chat" }, temperature: 0.2 }, invoke);
}

export function providerSummary(): string {
  return LLM_PROVIDER === "gemini" ? "gemini (chain)" : `ollama ${OLLAMA_MODEL}`;
}
