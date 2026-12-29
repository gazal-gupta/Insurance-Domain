import { z } from "zod";
import {
  callLlm,
  isTransientLlmError,
  retryAfterMs,
  MAX_RETRY_WAIT_MS,
  LLM_PROVIDER,
} from "@/lib/underwriting-workbench/llm";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";

// Stamped on every audit row. Without it a historic decision cannot be
// reproduced, which is most of what an audit trail is for. Bump it whenever
// a prompt in this use case changes in a way that could move an outcome.
export const PROMPT_VERSION = "uw-2026-08-09";

export interface RunAgentResult<T> {
  output: T;
  totalTokens: number;
  durationMs: number;
  attempts: number;
}

// Runs one underwriting-workbench agent against whichever provider llm.ts is configured for
// (Ollama locally by default, Gemini when UC4_LLM_PROVIDER=gemini), enforces
// the zod schema on the JSON response, retries once on parse/validation
// failure, and writes one uw_audit_log row per call — every AI call must
// be traceable back to the exact prompt and output, per the appetite guidelines audit requirement.
/**
 * Writes one audit row, and never throws.
 *
 * Two reasons it cannot throw. Without a database configured there is nowhere
 * to write, and the workbench is still usable — the UI says plainly that the
 * run was not saved. And on the success path this call sits inside the retry
 * try/catch, so an exception here was being caught as a *model* failure: a
 * database hiccup would burn an LLM retry and could ultimately fail a call
 * whose output was already valid.
 *
 * A write that fails is logged rather than swallowed. Every AI call being
 * traceable is an audit requirement, so a missing row is a problem to see, not
 * one to hide — it is simply not the agent runner's problem to fail over.
 */
async function writeAuditRow(row: Record<string, unknown>): Promise<void> {
  if (!isSupabaseConfigured()) {
    if (!warnedNoAuditSink) {
      warnedNoAuditSink = true;
      console.warn(
        "[uc4] No database configured — agent calls are running without an audit trail. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local to record one."
      );
    }
    return;
  }
  try {
    const { error } = await supabaseAdmin.from("uw_audit_log").insert(row);
    if (error) console.error("[uc4] audit row write failed:", error.message, "agent:", row.agent_name);
  } catch (err) {
    console.error("[uc4] audit row write threw:", err, "agent:", row.agent_name);
  }
}

/** Once per process, not once per call — this would otherwise flood the log. */
let warnedNoAuditSink = false;

export async function runAgent<T>(opts: {
  agentName: string;
  systemPrompt: string;
  input: string;
  schema: z.ZodType<T>;
  submissionId: number | null;
  /** Correlates every call in one pipeline run so audit rows can be linked to the submission afterwards. */
  runId?: string;
}): Promise<RunAgentResult<T>> {
  const { agentName, systemPrompt, input, schema, submissionId, runId } = opts;
  const startedAt = Date.now();

  let totalTokens = 0;
  // Which provider and model actually answered, as opposed to which one was
  // configured. With a fallback chain these differ exactly when it matters —
  // an audit trail naming the provider that did not respond is worse than one
  // naming none, because it reads as a fact.
  let servedBy: string | null = null;
  let servedModel: string | null = null;
  let rawText = "";
  let lastError: unknown;
  let schemaFailures = 0;
  let modelIdx = 0;
  const maxAttempts = 6;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const { text, totalTokens: tokens, provider, model } = await callLlm(systemPrompt, input, schema, modelIdx);
      servedBy = provider;
      servedModel = model;
      rawText = text;
      totalTokens += tokens;

      const output = schema.parse(JSON.parse(rawText));
      const durationMs = Date.now() - startedAt;

      await writeAuditRow({
        prompt_version: PROMPT_VERSION,
        submission_id: submissionId,
        run_id: runId ?? null,
        agent_name: agentName,
        input_summary: input.slice(0, 500),
        prompt_sent: systemPrompt,
        model_output: output,
        provider: servedBy ?? LLM_PROVIDER,
        model: servedModel,
        guardrail_triggered: false,
        duration_ms: durationMs,
        tokens: totalTokens,
      });

      return { output, totalTokens, durationMs, attempts: attempt };
    } catch (err) {
      lastError = err;
      if (attempt === maxAttempts) break;
      if (isTransientLlmError(err)) {
        // Quota/overload: advance to the next model in the Gemini fallback
        // chain (each has its own free-tier bucket) after a pause.
        // No-op for Ollama, which only has the one configured model.
        modelIdx++;
        // Wait as long as the provider asked, not a fixed 1.5s. A tier metered
        // at 8,000 tokens per minute against a submission needing 20,000
        // rejects every attempt inside the same window, and the run degrades
        // with a model that was never unable to answer — only asked to be
        // asked later. Capped so one exhausted provider cannot stall a run
        // indefinitely; past the cap, degrading and saying so is the honest
        // outcome.
        const asked = retryAfterMs(err);
        // A window longer than we will ever wait is not worth waiting for.
        // A daily quota answers "try again in 6m21s"; retrying inside the cap
        // reaches the same refusal, six times, and a measured run spent 377
        // seconds doing exactly that before degrading anyway. Stopping now
        // reaches the same outcome six minutes sooner, with the provider's
        // reason recorded either way.
        if (asked != null && asked > MAX_RETRY_WAIT_MS) break;
        await new Promise((r) => setTimeout(r, Math.min(asked ?? 1500, MAX_RETRY_WAIT_MS)));
      } else {
        schemaFailures++;
        if (schemaFailures >= 2) break;
      }
    }
  }

  await writeAuditRow({
    prompt_version: PROMPT_VERSION,
    submission_id: submissionId,
    run_id: runId ?? null,
    agent_name: agentName,
    input_summary: input.slice(0, 500),
    prompt_sent: systemPrompt,
    model_output: { error: String(lastError), raw_response: rawText.slice(0, 2000) },
    // Null rather than the configured name when nothing answered: no model saw
    // this input, and naming one would be a fabricated trail.
    provider: servedBy,
    model: servedModel,
    guardrail_triggered: true,
    duration_ms: Date.now() - startedAt,
    tokens: totalTokens,
  });
  throw lastError;
}
