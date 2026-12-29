// Cause-of-loss classification.
//
// Matched only against the short, labelled cause statement ("Cause of Loss:
// Fire"), never against the whole narrative: a report that says "there was no
// evidence of flood damage" would otherwise classify as a flood. Word-prefix
// matching, longest keyword first.

import { NtsConfig } from "@/lib/claim-workbench/nts/types";
import { hasPhrase } from "@/lib/claim-workbench/nts/text";

export function classifyCause(cause: string | null | undefined, config: NtsConfig): string | null {
  if (!cause) return null;
  const candidates = Object.entries(config.causeKeywords)
    .flatMap(([category, keywords]) => keywords.map((keyword) => ({ category, keyword })))
    .sort((a, b) => b.keyword.length - a.keyword.length);
  for (const { category, keyword } of candidates) {
    if (hasPhrase(cause, keyword)) return category;
  }
  return null;
}

export function causeLabel(category: string | null): string {
  return category ? category.replace(/_/g, " ") : "not stated";
}
