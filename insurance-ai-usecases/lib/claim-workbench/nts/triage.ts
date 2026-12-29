// Triage — how much handling this claim needs.
//
// A weighted score over five components, each computed from a result already
// produced in code. The band decides the handling track, never the outcome:
// GREEN does not mean "pay" and RED does not mean "decline". The weights and
// band edges are configuration, and the rationale for every component is on the
// result so a handler can see why a claim landed where it did.

import {
  ControlsResult,
  CoverageResult,
  HandlingTrack,
  NtsContext,
  QuantumResult,
  TriageBand,
  TriageComponentResult,
  TriageResult,
  TriggerResult,
  ValidationResult,
} from "@/lib/claim-workbench/nts/types";
import { money } from "@/lib/claim-workbench/nts/text";

const TRACK: Record<TriageBand, HandlingTrack> = {
  GREEN: "Fast-track desk settlement",
  AMBER: "Desk adjuster with technical review",
  RED: "Loss adjuster and large loss unit",
};

export function runTriage(
  ctx: NtsContext,
  r: { validation: ValidationResult; coverage: CoverageResult; quantum: QuantumResult; triggers: TriggerResult; controls: ControlsResult }
): TriageResult {
  const { config, uw } = ctx;
  const w = config.triage.weights;
  const cur = uw.policy.currency;
  const components: TriageComponentResult[] = [];
  const add = (key: string, label: string, score: number, rationale: string) =>
    components.push({ key, label, weight: w[key] ?? 0, score: Math.max(0, Math.min(100, Math.round(score))), rationale });

  // Quantum: the reserve as a share of the size at which a claim is as complex as it gets.
  const ceiling = config.triage.reserveComplexityCeiling;
  if (r.quantum.available) {
    add("quantum", "Size of loss", (r.quantum.recommendedReserve / ceiling) * 100, `Recommended reserve ${money(r.quantum.recommendedReserve, cur)} against a complexity ceiling of ${money(ceiling, cur)}.`);
  } else {
    add("quantum", "Size of loss", 60, "No reserve could be measured; scored as uncertain rather than small.");
  }

  const coverageScore: Record<CoverageResult["position"], number> = {
    "Cover confirmed on the documents": 0,
    "Cover apparent — conditions to be evidenced": 35,
    "Cover could not be verified": 60,
    "Coverage query — adjuster decision required": 100,
  };
  add("coverage", "Coverage position", coverageScore[r.coverage.position], r.coverage.position + ".");

  const fired = r.triggers.triggers.filter((t) => t.status === "TRIGGERED");
  add(
    "underwriting_triggers",
    "Underwriting trigger points",
    fired.length * 25,
    fired.length === 0 ? "No underwriting trigger point fired." : `${fired.length} fired: ${fired.map((t) => `${t.id} ${t.title.toLowerCase()}`).join("; ")}.`
  );

  add(
    "data_quality",
    "Quality of the claim pack",
    100 - r.validation.dataQualityScore,
    `Validation verdict "${r.validation.verdict}" — data quality ${r.validation.dataQualityScore}/100 (${r.validation.counts.critical} critical, ${r.validation.counts.major} major, ${r.validation.counts.minor} minor).`
  );

  const controlBase = r.controls.overall === "FAIL" ? 100 : r.controls.overall === "REVIEW" ? 50 : r.controls.overall === "NOT_RUN" ? 60 : 0;
  const notRun = r.controls.checks.filter((c) => c.status === "NOT_RUN");
  add(
    "controls",
    "Controls",
    controlBase + (r.controls.incomplete && r.controls.overall !== "NOT_RUN" ? 25 : 0),
    `Controls ${r.controls.overall}${notRun.length > 0 ? `; ${notRun.map((c) => c.id).join(", ")} could not run` : ""}. Reserve approval: ${r.controls.approvalLevel}.`
  );

  const totalWeight = components.reduce((s, c) => s + c.weight, 0) || 1;
  const complexityScore = Math.round(components.reduce((s, c) => s + c.score * c.weight, 0) / totalWeight);

  let band: TriageBand = complexityScore <= config.triage.bands.green ? "GREEN" : complexityScore <= config.triage.bands.amber ? "AMBER" : "RED";

  // Floors. A score is an average, and an average can hide the one thing that
  // on its own rules out a fast track.
  const drivers: string[] = [];
  if (r.controls.overall === "FAIL") {
    band = "RED";
    drivers.push("A control failed — the claim cannot be fast-tracked whatever its score.");
  }
  if (r.coverage.position === "Coverage query — adjuster decision required" && band === "GREEN") {
    band = "AMBER";
    drivers.push("A coverage query is open — a desk settlement is not available until an adjuster has decided it.");
  }

  for (const c of [...components].sort((a, b) => b.score * b.weight - a.score * a.weight).slice(0, 3)) {
    if (c.score > 0) drivers.push(`${c.label} (${c.score}/100 at ${Math.round(c.weight * 100)}% weight): ${c.rationale}`);
  }

  return { complexityScore, band, track: TRACK[band], components, drivers, bands: config.triage.bands };
}
