import { LINE_LIST } from "@/lib/underwriting-workbench/lines/registry";

// Deterministic keyword triage for inbound email — deliberately NOT an LLM
// call. This only pre-selects a dropdown value the underwriter reviews and
// can override, so spending a model call (and Gemini free-tier quota) on
// every arriving email, including spam, isn't worth it.
const LINE_KEYWORDS: Record<string, string[]> = {
  cyber: ["cyber", "ransomware", "data breach", "privacy liability", "network security", "mfa", "phishing"],
  property: ["property", "building", "warehouse", "fire", "flood", "windstorm", "cat exposure", "sprinkler"],
  casualty: ["casualty", "general liability", "cgl", "bodily injury", "products liability", "slip and fall"],
  lloyds_syndicate: ["lloyd", "syndicate", "binder", "binding authority", "coverholder", "line slip"],
  energy: ["energy", "oil", "gas", "drilling", "offshore", "pipeline", "blowout", "refinery", "turbine"],
  specialty: ["specialty", "kidnap", "ransom", "fine art", "specie", "contingency", "event cancellation"],
};

export function guessProductLine(text: string): string | null {
  const haystack = text.toLowerCase();
  let best: { id: string; hits: number } | null = null;

  for (const line of LINE_LIST) {
    const keywords = LINE_KEYWORDS[line.id] ?? [];
    const hits = keywords.reduce((n, kw) => (haystack.includes(kw) ? n + 1 : n), 0);
    if (hits > 0 && (!best || hits > best.hits)) {
      best = { id: line.id, hits };
    }
  }

  return best?.id ?? null;
}
