// Verifying the sources a model attaches to the facts it extracts.
//
// Asking a model to cite where a fact came from is cheap and useful. Trusting
// the answer is not: a fabricated quote is indistinguishable from a real one on
// screen, and it is *more* damaging than no citation at all, because it invites
// an underwriter to stop checking.
//
// So every model-supplied quote is looked for in the submission text. Present:
// kept. Absent: the quote is dropped and the fact survives without one, marked
// as unverified. The fact itself is not discarded — it may well be true, and
// deleting extracted facts because the citation was wrong loses information the
// underwriter needs. What gets removed is the false assurance.
//
// This mirrors the citation guardrail already applied to survey findings, and
// UC5's rule that a finding citing a cell must match what the cell holds.

import { ExtractionOutput, KeyFact } from "@/lib/underwriting-workbench/lines/types";

export interface FactVerificationSummary {
  total: number;
  verified: number;
  unverified: number;
  /** Quotes the model supplied that do not appear in the submission. */
  rejected: { label: string; quote: string }[];
}

/** Loose comparison: whitespace and punctuation vary, wording must not. */
function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’“”]/g, "'")
    .replace(/[^a-z0-9'%.,-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Too short to be evidence: "USD" appears everywhere and proves nothing. */
const MIN_QUOTE_CHARS = 12;

export function verifyKeyFactSources(
  extraction: ExtractionOutput,
  submissionText: string
): { extraction: ExtractionOutput; summary: FactVerificationSummary } {
  const haystack = normalise(submissionText);
  const rejected: { label: string; quote: string }[] = [];
  let verified = 0;

  const key_facts: KeyFact[] = extraction.key_facts.map((fact) => {
    const quote = fact.source_quote?.trim();
    if (!quote) return { ...fact, source_quote: null };

    if (quote.length < MIN_QUOTE_CHARS) {
      rejected.push({ label: fact.label, quote });
      return { ...fact, source_quote: null };
    }

    if (haystack.includes(normalise(quote))) {
      verified++;
      return fact;
    }

    rejected.push({ label: fact.label, quote });
    return { ...fact, source_quote: null };
  });

  return {
    extraction: { ...extraction, key_facts },
    summary: {
      total: key_facts.length,
      verified,
      unverified: key_facts.length - verified,
      rejected,
    },
  };
}
