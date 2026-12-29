/**
 * Checks the UC4 provider wiring end to end against whichever provider is
 * selected — Groq by default, but it works unchanged for gemini and ollama, so
 * it doubles as a "is my provider actually reachable?" check before a demo.
 *
 *   npx tsx scripts/verify-uw-groq.ts
 *   UC4_LLM_PROVIDER=gemini npx tsx scripts/verify-uw-groq.ts
 *
 * It spends a handful of model calls. That is the point: a provider is only
 * verified by calling it.
 */

import "./_load-env";

import { z } from "zod";
import {
  LLM_PROVIDER,
  GROQ_MODEL_CHAIN,
  GROQ_VISION_MODEL,
  callLlm,
  callLlmWithRetry,
  callLlmChat,
  isTransientLlmError,
} from "../lib/underwriting-workbench/llm";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

// Deliberately shaped like a real agent output: nested object, enum, array and
// a number. A provider that only manages flat key/value pairs would pass a
// toy schema and fail the actual pipeline.
const schema = z.object({
  applicant_name: z.string(),
  industry: z.string(),
  risk_factors_absent: z.array(z.string()),
  prior_losses: z.array(
    z.object({ description: z.string(), amount_usd: z.number().nullable(), remediated: z.boolean() })
  ),
  appetite_hint: z.enum(["accept", "refer", "decline"]),
  extraction_confidence: z.number(),
});

const SUBMISSION = `Northgate Retail Park Ltd, a UK retail landlord with 240 staff and GBP 48m turnover,
seeks commercial property cover. Single site, steel portal frame warehouse built 2010, sprinklered
throughout. No intruder alarm is fitted. One prior loss: escape of water in 2022, GBP 12,500, pipework
since replaced. Business continuity plan is not mentioned anywhere in the submission.`;

async function main() {
  console.log(`Provider: ${LLM_PROVIDER}`);
  if (LLM_PROVIDER === "groq") {
    console.log(`Model chain: ${GROQ_MODEL_CHAIN.join(" -> ")}`);
    console.log(`Vision model: ${GROQ_VISION_MODEL}`);
    if (!process.env.GROQ_API_KEY) {
      console.log("\nFAIL  GROQ_API_KEY is not set — add it to .env.local and re-run.");
      process.exit(1);
    }
  }

  console.log("\n=== Structured output ===");
  const started = Date.now();
  let parsed: z.infer<typeof schema> | null = null;
  try {
    const { text, totalTokens } = await callLlm(
      "You are the Submission Extraction agent in a commercial property underwriting pipeline. " +
        "Extract only what the submission states. A control that is not mentioned is unknown, not absent.",
      SUBMISSION,
      schema
    );
    const elapsed = ((Date.now() - started) / 1000).toFixed(1);
    parsed = schema.parse(JSON.parse(text));
    check("call returns schema-valid JSON", true, `${elapsed}s, ${totalTokens} tokens`);
  } catch (err) {
    check("call returns schema-valid JSON", false, String(err).slice(0, 300));
  }

  if (parsed) {
    check(
      "applicant read from the submission",
      /northgate/i.test(parsed.applicant_name),
      parsed.applicant_name
    );
    check(
      "a stated absent control is captured",
      parsed.risk_factors_absent.some((f) => /alarm/i.test(f)),
      JSON.stringify(parsed.risk_factors_absent)
    );
    check(
      "the prior loss is extracted with its amount",
      parsed.prior_losses.length === 1 && parsed.prior_losses[0].amount_usd === 12500,
      JSON.stringify(parsed.prior_losses)
    );
    // The three-way present/absent/unknown split is the schema decision that
    // keeps the engine from declining risks for controls nobody mentioned.
    check(
      "an unmentioned control is NOT reported as absent",
      !parsed.risk_factors_absent.some((f) => /business continuity|bcp/i.test(f)),
      JSON.stringify(parsed.risk_factors_absent)
    );
  }

  console.log("\n=== Retry helper and chat ===");
  try {
    const { text } = await callLlmWithRetry("Reply with JSON only.", "Say ok.", z.object({ ok: z.boolean() }));
    check("callLlmWithRetry succeeds", JSON.parse(text).ok === true, text.slice(0, 80));
  } catch (err) {
    check("callLlmWithRetry succeeds", false, String(err).slice(0, 200));
  }

  try {
    const reply = await callLlmChat(
      "You are an underwriting copilot. Answer in one short sentence.",
      [{ role: "user", content: "What does a mandatory control failure mean for appetite?" }]
    );
    check("unstructured chat returns prose", reply.trim().length > 20, reply.slice(0, 120));
  } catch (err) {
    check("unstructured chat returns prose", false, String(err).slice(0, 200));
  }

  console.log("\n=== Error classification ===");
  check("rate limits are transient", isTransientLlmError(new Error("Groq 429: rate_limit_exceeded")));
  check("overload is transient", isTransientLlmError(new Error("Groq 503: service unavailable")));
  check(
    "a retired model advances the chain instead of failing the run",
    isTransientLlmError(new Error('Groq has no model named "old-model" (404).'))
  );
  check(
    "a bad key is NOT retried as transient",
    !isTransientLlmError(new Error("Groq 401: invalid_api_key")),
    "a wrong key should fail immediately, not after five retries"
  );

  console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`}`);
  process.exit(failures > 0 ? 1 : 0);
}

main();
