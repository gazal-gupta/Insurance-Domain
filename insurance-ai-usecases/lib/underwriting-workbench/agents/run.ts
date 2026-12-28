import { z } from "zod";
import { callLlm, isTransientLlmError, LLM_PROVIDER } from "@/lib/underwriting-workbench/llm";
import { supabaseAdmin } from "@/lib/supabase/server";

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
  let rawText = "";
  let lastError: unknown;
  let schemaFailures = 0;
  let modelIdx = 0;
  const maxAttempts = 6;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const { text, totalTokens: tokens } = await callLlm(systemPrompt, input, schema, modelIdx);
      rawText = text;
      totalTokens += tokens;

      const output = schema.parse(JSON.parse(rawText));
      const durationMs = Date.now() - startedAt;

      await supabaseAdmin.from("uw_audit_log").insert({
      prompt_version: PROMPT_VERSION,
        submission_id: submissionId,
        run_id: runId ?? null,
        agent_name: agentName,
        input_summary: input.slice(0, 500),
        prompt_sent: systemPrompt,
        model_output: output,
        provider: LLM_PROVIDER,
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
        // chain (each has its own free-tier bucket) after a short pause.
        // No-op for Ollama, which only has the one configured model.
        modelIdx++;
        await new Promise((r) => setTimeout(r, 1500));
      } else {
        schemaFailures++;
        if (schemaFailures >= 2) break;
      }
    }
  }

  await supabaseAdmin.from("uw_audit_log").insert({
      prompt_version: PROMPT_VERSION,
    submission_id: submissionId,
    run_id: runId ?? null,
    agent_name: agentName,
    input_summary: input.slice(0, 500),
    prompt_sent: systemPrompt,
    model_output: { error: String(lastError), raw_response: rawText.slice(0, 2000) },
    provider: LLM_PROVIDER,
    guardrail_triggered: true,
    duration_ms: Date.now() - startedAt,
    tokens: totalTokens,
  });
  throw lastError;
}
