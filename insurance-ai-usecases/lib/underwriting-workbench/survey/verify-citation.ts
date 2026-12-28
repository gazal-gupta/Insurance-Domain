// Citation guardrail for the Survey Report Analyser.
//
// The appetite/architecture rule is that every risk flag must cite the survey
// page and section it came from, and flags without supporting text are
// blocked. A model asserting a citation is not evidence that the citation is
// real — so every quote it returns is checked back against the exact source
// chunk it claims to come from. A quote that cannot be located is not
// "trusted anyway"; the finding is blocked.

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^a-z0-9'"%.\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Longest run of consecutive quote words appearing in order in the source. */
function longestConsecutiveRun(quoteWords: string[], sourceWords: string[]): number {
  let best = 0;
  for (let i = 0; i < quoteWords.length; i++) {
    for (let j = 0; j < sourceWords.length; j++) {
      let run = 0;
      while (
        i + run < quoteWords.length &&
        j + run < sourceWords.length &&
        quoteWords[i + run] === sourceWords[j + run]
      ) {
        run++;
      }
      if (run > best) best = run;
    }
  }
  return best;
}

/**
 * True when `quote` is genuinely supported by `sourceText`. Exact containment
 * passes outright; otherwise a long enough in-order run of the quote's own
 * words must appear in the source, which tolerates truncation and minor
 * transcription differences without tolerating invention.
 */
export function verifyQuote(quote: string, sourceText: string): boolean {
  const q = normalize(quote);
  const src = normalize(sourceText);
  if (q.length < 8) return false;
  if (src.includes(q)) return true;

  const quoteWords = q.split(" ").filter(Boolean);
  const sourceWords = src.split(" ").filter(Boolean);
  if (quoteWords.length === 0) return false;

  const required = Math.max(6, Math.ceil(quoteWords.length * 0.6));
  return longestConsecutiveRun(quoteWords, sourceWords) >= required;
}
