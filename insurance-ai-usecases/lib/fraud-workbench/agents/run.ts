import { z } from "zod";
import { gemini, GEMINI_MODEL_CHAIN } from "@/lib/gemini";
import { supabaseAdmin } from "@/lib/supabase/server";

// Stamped on every audit row. Without it a historic decision cannot be
// reproduced, which is most of what an audit trail is for. Bump it whenever
// a prompt in this use case changes in a way that could move an outcome.
export const PROMPT_VERSION = "fraud-2026-08-09";

export interface RunAgentResult<T> {
  output: T;
  totalTokens: number;
  durationMs: number;
  attempts: number;
}

// Runs one fraud-workbench LLM agent against Gemini in JSON mode with the
// zod schema enforced as responseJsonSchema, validates the response, and
// retries on parse/validation failure or transient API errors. Writes one
// fraud_audit_log row per call. Mirrors lib/claim-workbench/agents/run.ts.
//
// Dimension-scoring schemas require a non-empty verbatim quote per
// dimension (see lines/types.ts dimensionScoreSchema) — a response missing
// one fails schema.parse() here and is retried automatically, which is the
// structural enforcement of UC3_SPEC.md section 10's "reject and retry if
// missing" guardrail.
export async function runAgent<T>(opts: {
  agentName: string;
  systemPrompt: string;
  input: string;
  schema: z.ZodType<T>;
  claimId: number | null;
}): Promise<RunAgentResult<T>> {
  const { agentName, systemPrompt, input, schema, claimId } = opts;
  const startedAt = Date.now();

  let totalTokens = 0;
  let rawText = "";
  let lastError: unknown;

  const isTransient = (err: unknown) =>
    /\b(429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|overloaded|high demand)\b/i.test(String(err));
  const maxAttempts = Math.max(4, GEMINI_MODEL_CHAIN.length + 1);
  let schemaFailures = 0;
  let modelIdx = 0;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await gemini.models.generateContent({
        model: GEMINI_MODEL_CHAIN[Math.min(modelIdx, GEMINI_MODEL_CHAIN.length - 1)],
        contents: [{ role: "user", parts: [{ text: input }] }],
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseJsonSchema: z.toJSONSchema(schema),
          temperature: 0,
        },
      });
      rawText = response.text ?? "";
      totalTokens += response.usageMetadata?.totalTokenCount ?? 0;

      const output = schema.parse(JSON.parse(rawText));
      const durationMs = Date.now() - startedAt;

      await supabaseAdmin.from("fraud_audit_log").insert({
      prompt_version: PROMPT_VERSION,
        claim_id: claimId,
        agent_name: agentName,
        input_summary: input.slice(0, 500),
        prompt_sent: systemPrompt,
        model_output: output,
        guardrail_triggered: false,
        duration_ms: durationMs,
        tokens: totalTokens,
      });

      return { output, totalTokens, durationMs, attempts: attempt };
    } catch (err) {
      lastError = err;
      if (attempt === maxAttempts) break;
      if (isTransient(err)) {
        modelIdx++;
        await new Promise((r) => setTimeout(r, 1500));
      } else {
        schemaFailures++;
        if (schemaFailures >= 2) break;
      }
    }
  }

  await supabaseAdmin.from("fraud_audit_log").insert({
      prompt_version: PROMPT_VERSION,
    claim_id: claimId,
    agent_name: agentName,
    input_summary: input.slice(0, 500),
    prompt_sent: systemPrompt,
    model_output: { error: String(lastError), raw_response: rawText.slice(0, 2000) },
    guardrail_triggered: true,
    duration_ms: Date.now() - startedAt,
    tokens: totalTokens,
  });
  throw lastError;
}
