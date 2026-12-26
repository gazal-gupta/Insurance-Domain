// Second guardrail for the Survey Report Analyser: does the quote actually
// support the finding?
//
// verify-citation.ts answers a different question — is this quote real? That
// catches a fabricated citation, but not the subtler and more dangerous
// failure: a quote copied perfectly from the survey, attached to a claim the
// quote does not make. "Sprinkler certification dated 2019" is real text; the
// finding "sprinkler certification has lapsed and the system is unreliable"
// adds a lapse, a consequence and a severity the surveyor never wrote. An
// underwriter reading the citation sees supporting text and moves on.
//
// Two layers, in the usual order. Code first, because these checks are
// reproducible and cost nothing. Then an isolated model pass for the semantic
// judgement code cannot make — deliberately given only the claim and the
// quote, with no document context, so it has nothing to fill a gap with.

import { z } from "zod";
import { callLlmWithRetry } from "@/lib/underwriting-workbench/llm";
import { FindingSeverity } from "@/lib/underwriting-workbench/survey/types";

export type SupportVerdict = "supported" | "weak" | "unsupported";

/** Wording that signals the surveyor identified a defect, expiry or required action. */
const DEFICIENCY_MARKERS = [
  "expir", "laps", "overdue", "out of date", "outdated", "defect", "deficien",
  "non-compliant", "noncompliant", "not compliant", "breach", "fail", "inadequate",
  "insufficient", "missing", "absent", "no longer", "not been", "has not", "have not",
  "is not", "are not", "requir", "recommend", "should", "must", "urgent", "poor",
  "damag", "corro", "obsolete", "unserviceable", "blocked", "obstruct", "worn",
  "leak", "crack", "rust", "beyond", "exceed", "lack", "await", "outstanding",
  "remedial", "remediat", "action", "unable", "restrict",
  // Added after a real run flagged surveyor wording that plainly describes a
  // problem but used none of the words above: "found chained in the partially
  // closed position", "cameras were inoperative", "combustible chipboard
  // rather than the composite decking specified".
  "inoperative", "impair", "chained", "rather than", "combustible", "intermixed",
  "closed position", "not covered", "reduced", "without", "no impairment",
  "no notification", "not reinstated", "unattended", "instead of", "below",
  "shortfall", "overdue", "not fully", "only", "flag (",
];

const NEGATION_MARKERS = [
  "no", "not", "never", "without", "absence", "absent", "lacks", "lacking",
  "lack", "none", "neither", "nor", "cannot", "isn't", "aren't", "wasn't",
  "weren't", "doesn't", "don't", "didn't", "hasn't", "haven't", "failed",
];

/** Words too common to carry meaning when checking polarity. */
const STOPWORDS = new Set([
  "the", "a", "an", "of", "to", "in", "on", "at", "for", "and", "or", "is",
  "are", "was", "were", "be", "been", "being", "it", "its", "this", "that",
  "these", "those", "there", "any", "all", "has", "have", "had", "with",
  "as", "by", "from", "which", "their", "them", "they",
]);

function words(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9'%.\-\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function containsAny(haystack: string, markers: string[]): boolean {
  const h = haystack.toLowerCase();
  return markers.some((m) => h.includes(m));
}

/**
 * Numeric tokens a reader would treat as fact: years, counts, percentages,
 * money. Trailing punctuation is stripped; ordinals and units stay attached to
 * the number so "2019" and "20" are not confused.
 */
function figures(s: string): string[] {
  const out = new Set<string>();
  const re = /\d[\d,]*(?:\.\d+)?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s)) !== null) {
    out.add(m[0].replace(/,/g, "").replace(/\.0+$/, ""));
  }
  return Array.from(out);
}

/**
 * True when the finding asserts the absence of something the quote asserts the
 * presence of, or the reverse. Checked per shared term rather than per
 * sentence: a bare polarity comparison flags far too much to be useful.
 */
function polarityConflicts(findingWords: string[], quoteWords: string[]): string[] {
  const conflicts: string[] = [];
  const quoteSet = new Set(quoteWords);

  const negatedTerms = (ws: string[]): Set<string> => {
    const negated = new Set<string>();
    ws.forEach((w, i) => {
      if (!NEGATION_MARKERS.includes(w)) return;
      // The thing being negated is normally within the next few words.
      for (let j = i + 1; j <= i + 3 && j < ws.length; j++) {
        if (!STOPWORDS.has(ws[j]) && ws[j].length > 3) negated.add(ws[j]);
      }
    });
    return negated;
  };

  const findingNegated = negatedTerms(findingWords);
  const quoteNegated = negatedTerms(quoteWords);

  findingNegated.forEach((term) => {
    // Finding says "no X"; the quote mentions X and never negates it.
    if (quoteSet.has(term) && !quoteNegated.has(term)) {
      conflicts.push(
        `the finding asserts the absence of "${term}" but the quote mentions it without any negation`
      );
    }
  });

  quoteNegated.forEach((term) => {
    const findingSet = new Set(findingWords);
    if (findingSet.has(term) && !findingNegated.has(term)) {
      conflicts.push(
        `the quote negates "${term}" but the finding states it affirmatively`
      );
    }
  });

  return conflicts;
}

/**
 * Reproducible checks for a finding claiming more than its quote says. These
 * only ever *flag* — they are heuristics, and a heuristic that blocks a valid
 * finding is the same class of error it exists to catch. `sourceText` is the
 * whole chunk, so a figure stated a sentence away from the quote still counts
 * as grounded in the document.
 */
export function checkSupportDeterministic(opts: {
  finding: string;
  severity: FindingSeverity;
  quote: string;
  sourceText: string;
}): string[] {
  const { finding, severity, quote, sourceText } = opts;
  const flags: string[] = [];

  if (severity === "deficiency" && !containsAny(quote, DEFICIENCY_MARKERS)) {
    flags.push(
      "graded a deficiency, but the quote contains no wording indicating a defect, expiry, shortfall or required action"
    );
  }

  const quoteFigures = new Set([...figures(quote), ...figures(sourceText)]);
  const ungrounded = figures(finding).filter((f) => !quoteFigures.has(f));
  if (ungrounded.length > 0) {
    flags.push(
      `the finding states figure(s) ${ungrounded.join(", ")} that do not appear in the cited section — a derived or assumed number`
    );
  }

  flags.push(...polarityConflicts(words(finding), words(quote)));

  return flags;
}

// ---------------------------------------------------------------------------
// Isolated entailment judge
// ---------------------------------------------------------------------------

const judgeSchema = z.object({
  judgements: z.array(
    z.object({
      index: z.number(),
      verdict: z.enum(["supported", "partial", "not_supported"]),
      reason: z.string(),
    })
  ),
});

export type JudgeVerdict = z.infer<typeof judgeSchema>["judgements"][number]["verdict"];

const JUDGE_PROMPT = `You are an evidence checker. For each numbered item you are given a QUOTE taken from a property survey report and a CLAIM that was written from it. You decide only one thing: does the quote state the claim?

You have no other information. You have not read the rest of the survey. You must not use general knowledge about buildings, fire safety, insurance or anything else. If the quote does not say it, it is not supported — even if the claim is obviously true in the real world, and even if it is likely true of this building.

Verdicts:
- "supported": everything the claim asserts is stated in the quote.
- "partial": the quote states part of the claim but the claim adds something — a cause, a consequence, a quantity, a time period, a judgement of severity, or a conclusion the quote does not state.
- "not_supported": the quote does not state the claim, contradicts it, or is about something else.

Common failures you must catch:
- The quote records a fact; the claim adds what it means. Quote: "certificate dated 2019." Claim: "certification has lapsed." -> partial or not_supported; the quote does not say it lapsed.
- The quote describes something; the claim grades it. Quote: "single-skin cladding." Claim: "cladding is inadequate and presents a severe fire risk." -> not_supported.
- The claim quantifies something the quote does not. Quote: "inspected some years ago." Claim: "inspected 6 years ago." -> not_supported.
- The claim asserts absence from silence. Quote is silent on sprinklers. Claim: "no sprinkler protection." -> not_supported.

Return one judgement per item, using the item's index. "reason" must be one short sentence naming exactly what the claim adds or changes. Respond with a single JSON object matching the schema, no prose outside it.` as const;

/**
 * Judges a batch of (claim, quote) pairs in one call. The batch carries no
 * document, no section headings and no category — only the pairs — so the model
 * cannot quietly justify a claim from surrounding context the way it could
 * during extraction.
 */
export async function judgeSupport(
  items: { finding: string; quote: string }[]
): Promise<{ verdicts: Map<number, { verdict: JudgeVerdict; reason: string }>; tokens: number }> {
  const verdicts = new Map<number, { verdict: JudgeVerdict; reason: string }>();
  if (items.length === 0) return { verdicts, tokens: 0 };

  const payload = items
    .map((it, i) => `ITEM ${i}\nQUOTE: "${it.quote}"\nCLAIM: ${it.finding}`)
    .join("\n\n");

  const { text, totalTokens } = await callLlmWithRetry(JUDGE_PROMPT, payload, judgeSchema);
  const parsed = judgeSchema.parse(JSON.parse(text));
  for (const j of parsed.judgements) {
    if (j.index >= 0 && j.index < items.length) {
      verdicts.set(j.index, { verdict: j.verdict, reason: j.reason });
    }
  }
  return { verdicts, tokens: totalTokens };
}

/**
 * Combines both layers. Only the judge can block: the deterministic checks are
 * heuristics and downgrade to "weak" at worst. If the judge could not run —
 * quota exhausted, provider down — findings degrade to "weak" rather than
 * disappearing, so a failed guardrail never silently removes evidence.
 *
 * The two layers see different things, and their disagreement is informative.
 * The judge sees only the quote; the code also sees the whole cited section.
 * So when the judge rejects a claim but the code found nothing wrong — every
 * figure grounded, polarity consistent, severity language present — the likely
 * fault is that the model quoted the wrong sentence from the right section,
 * not that it invented the claim. That is a mis-citation: worth flagging,
 * because the evidence shown to the underwriter genuinely does not back the
 * finding, but not worth destroying a finding the document does support.
 */
export function combineSupport(
  flags: string[],
  judged: { verdict: JudgeVerdict; reason: string } | undefined
): { support: SupportVerdict; notes: string[] } {
  const notes = [...flags];
  if (judged && judged.verdict !== "supported") notes.push(judged.reason);

  if (judged?.verdict === "not_supported") {
    if (flags.length === 0) {
      return {
        support: "weak",
        notes: [
          ...notes,
          "the cited quote does not state this, though nothing in the section contradicts it — the supporting sentence is probably elsewhere on the page",
        ],
      };
    }
    return { support: "unsupported", notes };
  }
  if (judged?.verdict === "partial") return { support: "weak", notes };
  if (!judged && flags.length > 0) {
    return { support: "weak", notes: [...notes, "not independently re-checked — the support check did not run"] };
  }
  if (flags.length > 0) return { support: "weak", notes };
  return { support: "supported", notes: [] };
}
