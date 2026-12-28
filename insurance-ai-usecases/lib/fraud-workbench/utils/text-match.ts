// Shared deterministic matching helpers used by every line's Agent 4
// (scenario matcher) and Agent 3 (entity link) — kept generic so a model
// never has to be trusted to invent a fraud-ring connection or archetype
// match. Mirrors lib/underwriting-workbench/utils/text-match.ts.
export function normalize(s: string): string {
  return s.toLowerCase().trim();
}

export function containsPhrase(haystack: string, phrase: string): boolean {
  return normalize(haystack).includes(normalize(phrase));
}
