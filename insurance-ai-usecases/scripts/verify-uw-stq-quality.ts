/**
 * The blueprint's quality KPIs (§32.3), measured as rates rather than asserted.
 *
 *   npm run kpi:uw-stq
 *
 * The distinction matters commercially. "We prevent hallucination" is an
 * engineering claim; "unverifiable citations occur at X% and are blocked" is
 * what a chief underwriting officer asks for. These are the six targets the
 * blueprint sets, each computed over the sample pack and reported against its
 * threshold.
 *
 * Every figure here is measured against an AUTHORED fixture. It says whether
 * the engine still does what it did before. It is NOT evidence of accuracy on
 * real broker submissions and must never be reported as if it were.
 */

import { buildSampleContext } from "@/lib/underwriting-workbench/stq/sample-run";
import { runValidation } from "@/lib/underwriting-workbench/stq/validation";
import { runExposureAnalysis } from "@/lib/underwriting-workbench/stq/exposure";
import { runLossAnalysis } from "@/lib/underwriting-workbench/stq/loss";
import { runEnrichment } from "@/lib/underwriting-workbench/stq/enrichment";
import { buildDeterministicExtraction } from "@/lib/underwriting-workbench/stq/deterministic-extraction";
import { verifyKeyFactSources } from "@/lib/underwriting-workbench/stq/verify-facts";
import { DerivedInsight } from "@/lib/underwriting-workbench/stq/types";

const PACK = "SUB-2026-0001";

/**
 * The facts a critical-field extraction rate is measured against, and the value
 * each should carry. Authored from the pack, which is the only basis on which a
 * synthetic accuracy figure means anything.
 */
const CRITICAL_FIELDS: { field: string; expected: string | number }[] = [
  { field: "applicant_name", expected: "Harrowgate Precision Engineering Ltd" },
  { field: "total_insured_value", expected: 478_300_000 },
  { field: "location_count", expected: 19 },
  { field: "claim_count", expected: 6 },
  { field: "total_incurred", expected: 7_860_000 },
  { field: "survey_inspection_date", expected: "2026-08-14" },
  { field: "outstanding_recommendations", expected: 2 },
  { field: "financial_revenue", expected: 605_000_000 },
];

/** Conflicts deliberately seeded into the pack, and the rule that must find each. */
const SEEDED_CONFLICTS = ["V001", "V002", "V008", "V011"];
/** Mandatory gaps seeded into the pack. */
const SEEDED_GAPS = ["V003", "V010"];

interface Kpi {
  name: string;
  target: string;
  measured: number;
  unit: "%" | "count";
  meets: boolean;
  basis: string;
}

const kpis: Kpi[] = [];
function record(k: Kpi): void {
  kpis.push(k);
}

function pct(n: number, d: number): number {
  return d === 0 ? 0 : Math.round((n / d) * 1000) / 10;
}

async function main(): Promise<void> {
  const ctx = await buildSampleContext({ packRef: PACK, lineId: "property", includeLateArrival: true });
  const intake = ctx.intake!;
  const extraction = buildDeterministicExtraction(intake);
  const validation = runValidation({ ...ctx, extraction });
  const exposure = runExposureAnalysis(ctx);
  const loss = runLossAnalysis(ctx);
  const enrichment = runEnrichment(ctx, null);

  // --- 1. Critical-field extraction accuracy (target ≥95%) -----------------
  const sov = intake.schedules[0];
  const lossRun = intake.lossRuns[0];
  const survey = intake.surveyReports[0];
  const fin = intake.financials[0];
  const actual: Record<string, string | number | null> = {
    applicant_name: extraction.applicant_name,
    total_insured_value: sov?.summary.totalTiv ?? null,
    location_count: sov?.summary.locationCount ?? null,
    claim_count: lossRun?.summary.claimCount ?? null,
    total_incurred: lossRun?.summary.totalIncurred ?? null,
    survey_inspection_date: survey?.inspectionDate ?? null,
    outstanding_recommendations:
      survey?.recommendations.filter((r) => r.status === "outstanding").length ?? null,
    financial_revenue: fin?.revenue?.value ?? null,
  };
  const correct = CRITICAL_FIELDS.filter((f) => actual[f.field] === f.expected);
  record({
    name: "Critical-field extraction accuracy",
    target: "≥95%",
    measured: pct(correct.length, CRITICAL_FIELDS.length),
    unit: "%",
    meets: pct(correct.length, CRITICAL_FIELDS.length) >= 95,
    basis: `${correct.length}/${CRITICAL_FIELDS.length} authored critical fields read correctly from the pack`,
  });
  for (const f of CRITICAL_FIELDS) {
    if (actual[f.field] !== f.expected) {
      console.log(`    MISS  ${f.field}: expected ${f.expected}, got ${actual[f.field]}`);
    }
  }

  // --- 2. Evidence coverage for material insights (target ≥95%) ------------
  const material: DerivedInsight[] = [
    ...exposure.insights.filter((i) => i.kind !== "fact"),
    ...loss.insights.filter((i) => i.kind !== "fact"),
  ];
  const withEvidence = material.filter((i) => i.evidence.length > 0);
  record({
    name: "Evidence coverage for material insights",
    target: "≥95%",
    measured: pct(withEvidence.length, material.length),
    unit: "%",
    meets: pct(withEvidence.length, material.length) >= 95,
    basis: `${withEvidence.length}/${material.length} derived insights and concerns carry a document and row`,
  });

  // --- 3. Cross-document consistency detection (target ≥90%) ---------------
  const failed = new Set(validation.findings.filter((f) => f.status === "fail").map((f) => f.rule_id));
  const conflictsFound = SEEDED_CONFLICTS.filter((r) => failed.has(r));
  record({
    name: "Cross-document consistency detection",
    target: "≥90% of seeded conflicts",
    measured: pct(conflictsFound.length, SEEDED_CONFLICTS.length),
    unit: "%",
    meets: pct(conflictsFound.length, SEEDED_CONFLICTS.length) >= 90,
    basis: `${conflictsFound.length}/${SEEDED_CONFLICTS.length} seeded conflicts found (${SEEDED_CONFLICTS.join(", ")})`,
  });

  // --- 4. Broker missing-data detection (target ≥95%) ----------------------
  const gapsFound = SEEDED_GAPS.filter((r) => failed.has(r));
  record({
    name: "Broker missing-data detection",
    target: "≥95% of seeded gaps",
    measured: pct(gapsFound.length, SEEDED_GAPS.length),
    unit: "%",
    meets: pct(gapsFound.length, SEEDED_GAPS.length) >= 95,
    basis: `${gapsFound.length}/${SEEDED_GAPS.length} seeded mandatory gaps found`,
  });

  // --- 5. Critical hallucination rate (target near zero) -------------------
  // Measured as: of the facts and findings shown, how many carry a source that
  // does not resolve. A fabricated quote injected here must be blocked.
  const injected = verifyKeyFactSources(
    {
      ...extraction,
      key_facts: [
        ...extraction.key_facts,
        { label: "Fabricated", value: "Fully sprinklered throughout", source_quote: "the site is fully sprinklered throughout every building" },
      ],
    },
    ctx.submissionText
  );
  const shownWithBadSource = injected.extraction.key_facts.filter(
    (f) => f.source_quote != null && !ctx.submissionText.toLowerCase().includes(f.source_quote.toLowerCase().slice(0, 20))
  );
  record({
    name: "Critical hallucination rate",
    target: "near zero",
    measured: pct(shownWithBadSource.length, injected.extraction.key_facts.length),
    unit: "%",
    meets: shownWithBadSource.length === 0,
    basis: `a fabricated citation was injected and ${injected.summary.rejected.length === 0 ? "NOT " : ""}blocked; ${shownWithBadSource.length} unverifiable source(s) reached the dossier`,
  });

  // --- 6. Enrichment provenance completeness -------------------------------
  // Not in §32.3, but it is the guardrail the enrichment section rests on: a
  // fact whose source kind is unstated is indistinguishable from a verified one.
  const sourced = enrichment.facts.filter((f) => !!f.sourceKind && !!f.source);
  record({
    name: "Enrichment provenance completeness",
    target: "100%",
    measured: pct(sourced.length, enrichment.facts.length),
    unit: "%",
    meets: sourced.length === enrichment.facts.length,
    basis: `${sourced.length}/${enrichment.facts.length} enriched facts declare a source kind and a named source`,
  });

  // -------------------------------------------------------------------------
  console.log("\nSUBMISSION-TO-QUOTE QUALITY KPIs (blueprint §32.3)");
  console.log("=".repeat(78));
  for (const k of kpis) {
    const flag = k.meets ? "MEETS " : "BELOW ";
    console.log(`${flag} ${k.name.padEnd(42)} ${String(k.measured).padStart(6)}${k.unit}   target ${k.target}`);
    console.log(`        ${k.basis}`);
  }
  console.log("=".repeat(78));
  console.log(
    "Basis: every figure is measured against the AUTHORED sample pack. It shows whether the\n" +
      "engine still does what it did before. It is NOT evidence of accuracy on real broker\n" +
      "submissions and must never be reported as if it were."
  );

  const below = kpis.filter((k) => !k.meets);
  if (below.length > 0) {
    console.log(`\n${below.length} KPI(s) below target.`);
    process.exit(1);
  }
  console.log(`\nAll ${kpis.length} quality KPIs meet their targets.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
