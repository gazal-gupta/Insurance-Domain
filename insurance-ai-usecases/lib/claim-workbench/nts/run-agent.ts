// The one place this flow calls a language model.
//
// Deliberately free of any database dependency: the deterministic steps must
// produce a dossier with no model and no database, so a failure here has to be
// a clean, typed signal the pipeline can degrade on — not an exception from an
// audit insert. The caller receives an audit record and decides where it goes.

import { z } from "zod";
import { gemini, GEMINI_MODEL_CHAIN } from "@/lib/gemini";

/** Bump when a prompt in this flow changes in a way that could move an outcome. */
export const NTS_PROMPT_VERSION = "claims-nts-2026-10-13";

/** No model could be reached, or none returned something usable. The run degrades; it does not fail. */
export class ModelUnavailableError extends Error {}

export interface AgentAudit {
  agentName: string;
  model: string | null;
  promptVersion: string;
  promptSent: string;
  inputSummary: string;
  output: unknown;
  failed: boolean;
  durationMs: number;
  tokens: number;
}

const isTransient = (err: unknown) =>
  /\b(429|500|503|UNAVAILABLE|RESOURCE_EXHAUSTED|overloaded|high demand|fetch failed|ENOTFOUND|ECONNRESET|ETIMEDOUT|timed out|aborted)\b/i.test(String(err));

/**
 * A model that does not answer is treated like one that cannot be reached. An
 * adjuster waiting on a spinner has no dossier; one told "the commentary was
 * not drafted" has everything that matters.
 */
const ATTEMPT_TIMEOUT_MS = 30_000;
const TOTAL_BUDGET_MS = 70_000;

export async function runNtsAgent<T>(opts: {
  agentName: string;
  systemPrompt: string;
  input: string;
  schema: z.ZodType<T>;
}): Promise<{ output: T; audit: AgentAudit }> {
  const startedAt = Date.now();
  const audit = (model: string | null, output: unknown, failed: boolean, tokens: number): AgentAudit => ({
    agentName: opts.agentName,
    model,
    promptVersion: NTS_PROMPT_VERSION,
    promptSent: opts.systemPrompt,
    inputSummary: opts.input.slice(0, 500),
    output,
    failed,
    durationMs: Date.now() - startedAt,
    tokens,
  });

  if (!process.env.GEMINI_API_KEY) {
    throw new ModelUnavailableError("No language model is configured (GEMINI_API_KEY is not set).");
  }

  let tokens = 0;
  let lastError: unknown;
  let schemaFailures = 0;
  let modelIdx = 0;
  const maxAttempts = GEMINI_MODEL_CHAIN.length + 1;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const model = GEMINI_MODEL_CHAIN[Math.min(modelIdx, GEMINI_MODEL_CHAIN.length - 1)];
    const remaining = TOTAL_BUDGET_MS - (Date.now() - startedAt);
    if (remaining < 5_000) {
      lastError = new Error(`no model answered within ${TOTAL_BUDGET_MS / 1000} seconds`);
      break;
    }
    const abort = new AbortController();
    const limit = Math.min(ATTEMPT_TIMEOUT_MS, remaining);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        abort.abort();
        reject(new Error(`${model} timed out after ${Math.round(limit / 1000)} seconds`));
      }, limit);
    });
    try {
      const request = gemini.models.generateContent({
        model,
        contents: [{ role: "user", parts: [{ text: opts.input }] }],
        config: {
          systemInstruction: opts.systemPrompt,
          responseMimeType: "application/json",
          responseJsonSchema: z.toJSONSchema(opts.schema),
          temperature: 0,
          abortSignal: abort.signal,
        },
      });
      // The race is the guarantee; the abort signal only stops the request
      // being left open behind it.
      request.catch(() => {});
      const response = await Promise.race([request, timeout]);
      clearTimeout(timer);
      tokens += response.usageMetadata?.totalTokenCount ?? 0;
      const output = opts.schema.parse(JSON.parse(response.text ?? ""));
      return { output, audit: audit(model, output, false, tokens) };
    } catch (err) {
      lastError = err;
      clearTimeout(timer);
      if (isTransient(err)) {
        // Each model in the chain has its own quota bucket.
        modelIdx++;
        if (modelIdx >= GEMINI_MODEL_CHAIN.length) break;
        await new Promise((r) => setTimeout(r, 1200));
      } else {
        schemaFailures++;
        if (schemaFailures >= 2) break;
      }
    }
  }

  const raw = String(lastError instanceof Error ? lastError.message : lastError);
  // The provider wraps its reason in a JSON envelope; the sentence inside is what a person needs.
  const reason = (raw.match(/"message"\s*:\s*"([^"]+)"/)?.[1] ?? raw.split("\n")[0]).slice(0, 300);
  throw new ModelUnavailableError(`The language model could not be used for ${opts.agentName}: ${reason}`);
}
