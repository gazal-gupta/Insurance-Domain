// Why a step did not run, in words a room can read.
//
// The pipeline records the provider's own message verbatim, which is correct:
// the audit trail is where an engineer establishes what actually happened, and
// a summarised error is a lost one. But that string is also what reached the
// screen, so a dossier told an underwriter `Groq 404: {"error":{"message":
// "The model \`llama-3.3-70b-versatile\` does not exist"}}`.
//
// Two different readers, two different needs. This translates for the screen
// only; nothing here changes what is stored.
//
// Three rules, and the third is the one that matters:
//
// 1. **Say what happened to the work, not what the API returned.** A status
//    code is a fact about a vendor's HTTP response. "The model was not
//    available" is a fact about this submission.
// 2. **Never invent a cause.** An unrecognised message falls through to a
//    plain statement that the step did not complete, rather than to a guess
//    that reads authoritative and may be wrong.
// 3. **Never imply the work was done.** Every message here says a step did
//    *not* run. Softening that into something reassuring would be the same
//    failure as reporting an unpriced risk as unremarkable — the thing this
//    workbench exists to make impossible.

import { stepDefinition } from "@/lib/underwriting-workbench/stq/process-map";

/** Step ids that carry no entry in the process-map catalogue. */
const EXTRA_STEP_LABELS: Record<string, string> = {
  appetite_and_pricing: "Appetite and pricing",
  broker_query_and_memo: "Broker query and underwriting memo",
};

/** The step's own name, never its identifier. */
export function plainStepLabel(step: string): string {
  const fromCatalogue = stepDefinition(step)?.label;
  if (fromCatalogue) return fromCatalogue;
  if (EXTRA_STEP_LABELS[step]) return EXTRA_STEP_LABELS[step];
  // Last resort: make the identifier readable rather than printing it raw.
  return step.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
}

/**
 * Matched in order, so the specific patterns sit above the general ones.
 *
 * Deliberately matched on the message text rather than on an error class: the
 * providers do not share a taxonomy, and the text is the only thing every path
 * — a thrown Error, a JSON body, a wrapped cause — actually carries.
 */
const PATTERNS: { test: RegExp; message: string }[] = [
  {
    // A retired model id. Routine at every hosted provider, and it reads as a
    // fault in this workbench until somebody says otherwise.
    test: /\b404\b|does not exist|no model named|model_not_found|decommissioned|has been retired/i,
    message: "The language model configured for this step is no longer available from the provider.",
  },
  {
    // Above the rate-limit pattern, because the provider's own message for
    // this carries the code `rate_limit_exceeded` and would otherwise read as
    // "wait and it will work". It will not: a single request larger than the
    // whole per-minute allowance is refused however long anybody waits. The
    // fix is a smaller request, not a later one, and saying otherwise sends
    // somebody to retry a thing that cannot succeed.
    test: /\b413\b|request too large|too large for model|reduce your message size|context length|maximum context/i,
    message:
      "This submission was too large for the language model to accept in one request, so this step was not run. Waiting does not change that.",
  },
  {
    test: /\b429\b|rate.?limit|RESOURCE_EXHAUSTED|too many requests|quota/i,
    message: "The language model provider's usage limit was reached, so this step was not run.",
  },
  {
    test: /timeout|timed out|ETIMEDOUT|UND_ERR_(BODY|HEADERS)_TIMEOUT|aborted/i,
    message: "The language model did not answer in time, so this step was not run.",
  },
  {
    test: /\b401\b|\b403\b|api key|unauthorized|invalid.{0,12}key|permission denied/i,
    message: "The language model rejected the credentials it was given, so this step was not run.",
  },
  {
    test: /\b5\d\d\b|UNAVAILABLE|overloaded|high demand|service unavailable/i,
    message: "The language model provider was unavailable, so this step was not run.",
  },
  {
    test: /cannot reach|unreachable|ECONNREFUSED|fetch failed|ENOTFOUND|socket hang up|ECONNRESET/i,
    message: "No language model could be reached, so this step was not run.",
  },
  {
    // Our own Zod parse of the model's output. The model answered; the answer
    // was not usable. Worth distinguishing, because it is the one case where
    // retrying the same model changes nothing.
    test: /schema|validation failed|invalid_type|ZodError|unexpected token|JSON/i,
    message: "The language model's answer did not match the format this step requires, so it was not used.",
  },
  {
    test: /not set|not configured|no key/i,
    message: "No language model is configured, so this step was not run.",
  },
];

/**
 * A screen-safe sentence for a recorded failure.
 *
 * Returns a plain statement for anything it does not recognise rather than
 * passing the raw text through: an unmatched provider message is exactly the
 * case where the raw string is least likely to mean anything to a reader.
 */
export function plainReason(raw: string | null | undefined): string {
  if (!raw || !raw.trim()) return "This step did not run.";
  for (const p of PATTERNS) {
    if (p.test.test(raw)) return p.message;
  }
  return "This step did not complete, so its result is not included.";
}

/** One line per step that did not run, for a panel a non-engineer reads. */
export function plainStepsNotRun(
  steps: { step: string; reason: string }[]
): { step: string; label: string; message: string }[] {
  return steps.map((s) => ({
    step: s.step,
    label: plainStepLabel(s.step),
    message: plainReason(s.reason),
  }));
}
