import { ExtractedEntity, FraudArchetype, MatchedScenario } from "@/lib/fraud-workbench/lines/types";
import { containsPhrase } from "@/lib/fraud-workbench/utils/text-match";

// Deterministic scenario matching shared by every line's Agent 4 (see
// FraudLineConfig.matchScenarios) — a signal counts as matched only if its
// exact phrase appears (case-insensitively) in the narrative or an
// extracted entity value, never an LLM's judgment call. This is what lets
// the "specific matching signals" the spec requires be shown without any
// hallucination risk.
export function matchScenariosGeneric(
  entities: ExtractedEntity[],
  narrative: string,
  archetypes: FraudArchetype[]
): MatchedScenario[] {
  const entityText = entities.map((e) => e.value).join(" \n ");
  const haystack = `${narrative}\n${entityText}`;

  const results: MatchedScenario[] = archetypes
    .map((archetype) => {
      const matched = archetype.signals.filter((signal) => containsPhrase(haystack, signal));
      const confidence = archetype.signals.length === 0 ? 0 : Math.round((matched.length / archetype.signals.length) * 100);
      return {
        scenario_id: archetype.id,
        label: archetype.label,
        confidence,
        matched_signals: matched,
      };
    })
    .filter((r) => r.matched_signals.length > 0)
    .sort((a, b) => b.confidence - a.confidence || b.matched_signals.length - a.matched_signals.length);

  return results.slice(0, 3);
}
