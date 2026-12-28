import { z } from "zod";
import { gemini, GEMINI_MODEL_CHAIN } from "@/lib/gemini";
import { supabaseAdmin } from "@/lib/supabase/server";

// Stamped on every audit row. Without it a historic decision cannot be
// reproduced, which is most of what an audit trail is for. Bump it whenever
// a prompt in this use case changes in a way that could move an outcome.
export const PROMPT_VERSION = "claims-2026-08-09";

export interface RunAgentResult<T> {
  output: T;
  totalTokens: number;
  durationMs: number;
  attempts: number;
}

export interface ImageInput {
  base64: string;
  mimeType: string;
}

// Runs one LLM agent: sends the system prompt + input to Gemini in JSON mode
// with the zod schema enforced as responseJsonSchema, validates the response,
// and retries once on parse/validation failure. Writes one audit_log row per
// agent call (success or final failure) — every AI call is logged per
// Claude.md section 9.
export async function runAgent<T>(opts: {
  agentName: string;
  systemPrompt: string;
  input: string;
  images?: ImageInput[];
  schema: z.ZodType<T>;
  claimId: number | null;
}): Promise<RunAgentResult<T>> {
  const { agentName, systemPrompt, input, images, schema, claimId } = opts;
  const startedAt = Date.now();

  const parts: object[] = [{ text: input }];
  for (const img of images ?? []) {
    parts.push({ inlineData: { data: img.base64, mimeType: img.mimeType } });
  }

  let totalTokens = 0;
  let rawText = "";
  let lastError: unknown;

  // Transient API errors (rate limit / overload) get up to 4 attempts with
  // backoff; schema/parse failures get the single retry the spec asks for.
  const isTransient = (err: unknown) =>
    /\b(429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|overloaded|high demand)\b/i.test(
      String(err)
    );
  const maxAttempts = Math.max(4, GEMINI_MODEL_CHAIN.length + 1);
  let schemaFailures = 0;
  let modelIdx = 0;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await gemini.models.generateContent({
        model: GEMINI_MODEL_CHAIN[Math.min(modelIdx, GEMINI_MODEL_CHAIN.length - 1)],
        contents: [{ role: "user", parts }],
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          // Enforce the exact output shape — without this the model invents
          // its own key names even when the prompt describes the fields.
          responseJsonSchema: z.toJSONSchema(schema),
          temperature: 0,
        },
      });
      rawText = response.text ?? "";
      totalTokens += response.usageMetadata?.totalTokenCount ?? 0;

      const output = schema.parse(JSON.parse(rawText));
      const durationMs = Date.now() - startedAt;

      await supabaseAdmin.from("audit_log").insert({
      prompt_version: PROMPT_VERSION,
        claim_id: claimId,
        agent_name: agentName,
        input_summary: input.slice(0, 500),
        prompt_sent: systemPrompt,
        model_output: output,
        guardrail_triggered: false,
        duration_ms: durationMs,
        tokens: totalTokens,
        cost_usd: 0, // Gemini free tier
      });

      return { output, totalTokens, durationMs, attempts: attempt };
    } catch (err) {
      lastError = err;
      if (attempt === maxAttempts) break;
      if (isTransient(err)) {
        // Quota/overload: advance to the next model in the chain (each has
        // its own free-tier bucket) after a short pause.
        modelIdx++;
        await new Promise((r) => setTimeout(r, 1500));
      } else {
        // Schema/parse failure: retry once, then give up.
        schemaFailures++;
        if (schemaFailures >= 2) break;
      }
    }
  }

  await supabaseAdmin.from("audit_log").insert({
      prompt_version: PROMPT_VERSION,
    claim_id: claimId,
    agent_name: agentName,
    input_summary: input.slice(0, 500),
    prompt_sent: systemPrompt,
    model_output: {
      error: String(lastError),
      raw_response: rawText.slice(0, 2000),
    },
    guardrail_triggered: true,
    duration_ms: Date.now() - startedAt,
    tokens: totalTokens,
    cost_usd: 0,
  });
  throw lastError;
}
