// The Underwriter Risk Dossier — one page an underwriter can decide from.
//
// The dossier does not compute anything. Every figure in it was fixed by an
// earlier step, and assembling it is arrangement, not analysis: if a number
// appears here that no upstream step produced, that is a bug, not a feature.
//
// The blueprint's fact / derived insight / recommendation distinction is kept
// structurally — positives and concerns are DerivedInsight values carrying the
// rows they came from, and the recommendation is a separate field sourced from
// the appetite decision, so a concentration statistic can never be read as an
// underwriting decision.

import { buildQuoteSheet } from "@/lib/underwriting-workbench/stq/quote-sheet";
import {
  CopeProfile,
  CycleTimeResult,
  DerivedInsight,
  DossierExecutiveSummary,
  ComplianceResult,
  EnrichmentResult,
  ExposureAnalysis,
  LossAnalysis,
  ProcessMap,
  QuotePackage,
  ReconciliationLedger,
  RiskDossier,
  StateTransition,
  StqContext,
  StqState,
  TriageResult,
  ValidationResult,
} from "@/lib/underwriting-workbench/stq/types";
import { PipelineResult } from "@/lib/underwriting-workbench/agents/pipeline";
import { parseAmount } from "@/lib/underwriting-workbench/stq/validation";

function factValue(ctx: StqContext, pattern: RegExp): string | null {
  return ctx.extraction.key_facts.find((f) => pattern.test(f.label))?.value ?? null;
}

function recommendationText(
  assessment: PipelineResult | null,
  triage: TriageResult,
  validation: ValidationResult
): string {
  // No assessment means no appetite position, and saying anything about the
  // risk's acceptability here would be inventing one. Report what did run.
  if (!assessment) {
    const parts = [
      `Submission prepared to ${validation.verdict === "Complete" ? "a complete" : `a ${validation.verdict.toLowerCase()}`} state; complexity ${triage.complexityScore}/100 (${triage.band}).`,
      "No appetite position, pricing or memo was produced — those steps need a language model and none was reachable.",
    ];
    if (validation.counts.critical > 0) {
      parts.push(`${validation.counts.critical} critical validation finding(s) need resolving with the broker before this risk can be quoted.`);
    }
    return parts.join(" ");
  }

  const decision = assessment.appetiteDecision;
  if (decision === "Decline") {
    return `Decline. ${assessment.decisionRationale}`;
  }
  if (validation.verdict === "Conflicting" || validation.verdict === "Needs human review") {
    return `Resolve data conflicts before quoting. The pack contradicts itself on at least one material figure; ${decision.toLowerCase()} is the appetite position once the correct figures are confirmed.`;
  }
  if (decision === "Refer") {
    return `Refer to ${assessment.routing.targetLabel}. ${assessment.decisionRationale}`;
  }
  if (assessment.stq.stq_eligible && triage.band === "GREEN") {
    return "Accept. All straight-through-quote criteria passed and the submission is low complexity — quote can be issued on underwriter approval.";
  }
  return `Accept, underwriter review required. ${assessment.stq.failed_criteria.length > 0 ? `Straight-through quoting was not available: ${assessment.stq.failed_criteria.map((c) => c.code).join(", ")}.` : `Complexity band is ${triage.band}.`}`;
}

/**
 * Positives and concerns, drawn from what the analyses already derived rather
 * than re-reasoned. Order matters on screen: concerns first, because that is
 * what the underwriter is looking for.
 */
/**
 * Materiality, so the list leads with what an underwriter would act on.
 *
 * Ranked in code rather than by a model: the ordering of concerns is the part
 * a reader trusts without checking, and a plausible-looking reordering that put
 * an unsprinklered warehouse above a 79%-of-incurred fire loss would quietly
 * change the decision. The weights are stated here so they can be argued with.
 */
function materiality(statement: string): number {
  const pctMatch = statement.match(/(\d{1,3}(?:\.\d+)?)\s*%/);
  const share = pctMatch ? Number(pctMatch[1]) : 0;

  let score = share; // a concentration figure is the strongest single signal
  if (/single claim|severity record|largest single/i.test(statement)) score += 40;
  if (/deteriorat/i.test(statement)) score += 25;
  if (/unsprinklered|no usable address|could not be read/i.test(statement)) score += 20;
  if (/outstanding recommendation/i.test(statement)) score += 20;
  if (/simulated/i.test(statement)) score -= 10; // real findings outrank illustrative ones
  return score;
}

function buildRiskInsights(
  ctx: StqContext,
  assessment: PipelineResult | null,
  exposure: ExposureAnalysis,
  loss: LossAnalysis,
  enrichment: EnrichmentResult
): RiskDossier["riskInsights"] {
  const concerns: DerivedInsight[] = [
    ...exposure.insights.filter((i) => i.kind === "concern"),
    ...loss.insights.filter((i) => i.kind === "concern"),
  ];

  const positives: DerivedInsight[] = [
    ...exposure.insights.filter((i) => i.kind === "insight"),
    ...loss.insights.filter((i) => i.kind === "insight"),
  ];

  // Enrichment contributes on both sides: an outstanding engineering action is
  // a concern, a closed one is a positive, and each carries its source.
  for (const f of enrichment.facts) {
    if (!f.underwritingRelevance) continue;
    const isConcern = /referral trigger|declined before|outstanding/i.test(f.underwritingRelevance);
    (isConcern ? concerns : positives).push({
      kind: isConcern ? "concern" : "insight",
      statement: `${f.label}: ${f.value}.${f.simulated ? " Source is simulated data, not an external service." : ""}`,
      evidence: f.evidence,
    });
  }

  // Risk controls the submission states are present are a genuine positive and
  // do not appear in either analysis, so they come from extraction directly.
  for (const factor of ctx.extraction.risk_factors_present.slice(0, 6)) {
    positives.push({
      kind: "insight",
      statement: `Risk control stated as present: ${factor}.`,
      evidence: [{ document: "submission (extracted)", locator: "risk factors present", value: factor }],
    });
  }

  for (const factor of ctx.extraction.risk_factors_absent.slice(0, 6)) {
    concerns.push({
      kind: "concern",
      statement: `Risk control stated as absent: ${factor}.`,
      evidence: [{ document: "submission (extracted)", locator: "risk factors absent", value: factor }],
    });
  }

  // Unknowns are neither: an underwriter needs to see what nobody established.
  const unknowns = [
    ...ctx.extraction.risk_factors_unknown,
    ...(exposure.available ? [] : [exposure.unavailableReason ?? "Exposure could not be analysed."]),
    ...(loss.available ? [] : [loss.unavailableReason ?? "Loss history could not be analysed."]),
    ...(assessment?.extraction.missing_info ?? ctx.extraction.missing_info),
  ];

  // Most material first. Facts stay above derived insights within each list,
  // because "TIV is 478m" is context for the rest rather than competing with it.
  const rank = (a: DerivedInsight, b: DerivedInsight) => materiality(b.statement) - materiality(a.statement);
  concerns.sort(rank);
  positives.sort(rank);

  return { positives, concerns, unknowns: Array.from(new Set(unknowns)) };
}

function buildExecutiveSummary(
  ctx: StqContext,
  submissionRef: string,
  assessment: PipelineResult | null,
  triage: TriageResult,
  exposure: ExposureAnalysis,
  validation: ValidationResult
): DossierExecutiveSummary {
  return {
    submissionRef,
    insured: ctx.extraction.applicant_name,
    broker: factValue(ctx, /broker|intermediary|producer/i),
    lineLabel: ctx.line.label,
    effectiveDate: factValue(ctx, /effective date|inception|policy period/i),
    quoteDeadline: factValue(ctx, /quote deadline|response required|quote by/i),
    requestedLimit: factValue(ctx, /requested limit|limit of liability|policy limit/i),
    totalInsuredValue: exposure.available ? exposure.totalTiv : parseAmount(factValue(ctx, /total insured value|^tiv\b/i)),
    indicativePremium: assessment
      ? {
          min: assessment.pricing.suggested_premium_min,
          expected: assessment.pricing.suggested_premium_expected,
          max: assessment.pricing.suggested_premium_max,
        }
      : null,
    appetiteDecision: assessment?.appetiteDecision ?? "Not assessed",
    compositeScore: assessment?.compositeScore ?? null,
    triageBand: triage.band,
    autonomy: triage.autonomy,
    confidence: ctx.extraction.extraction_confidence,
    recommendation: recommendationText(assessment, triage, validation),
  };
}

/** Everything in the run that is synthetic or simulated, collected for the demo. */
function buildProvenanceNotes(ctx: StqContext, exposure: ExposureAnalysis, degraded: boolean): string[] {
  const notes: string[] = [];
  if (degraded) {
    notes.push(
      "No language model was reachable for this run. Facts were read only from documents a parser resolved to fields; nothing was inferred from prose. No appetite position, pricing or memo was produced."
    );
  }
  if (exposure.perilDataIsSimulated && exposure.byPeril.length > 0) {
    notes.push(
      `Peril ratings come from ${ctx.externalRisk?.fileName ?? "an enrichment file"} supplied with the submission pack. This is simulated enrichment data, not a live hazard service.`
    );
  }
  notes.push(
    "Appetite guidelines, pricing rules and triage thresholds in this workbench are POC examples, not any insurer's underwriting policy."
  );
  if (ctx.profile.regionOf) {
    notes.push(
      "Regions and postcode sectors are read from the postcode in each schedule row — a lookup, not a geocode. They group the concentration view; they are not a catastrophe model, and a location's real flood position turns on a few metres of elevation that a postcode cannot see."
    );
  }
  return notes;
}

export function buildDossier(input: {
  ctx: StqContext;
  submissionRef: string;
  state: StqState;
  assessment: PipelineResult | null;
  validation: ValidationResult;
  reconciliation: ReconciliationLedger;
  cope: CopeProfile;
  triage: TriageResult;
  exposure: ExposureAnalysis;
  loss: LossAnalysis;
  compliance: ComplianceResult;
  enrichment: EnrichmentResult;
  cycleTime: CycleTimeResult;
  processMap: ProcessMap;
  stateHistory: StateTransition[];
  /** Steps skipped because no language model was reachable. */
  stepsNotRun?: { step: string; reason: string }[];
}): RiskDossier {
  const { ctx, assessment, validation, triage, exposure, loss } = input;

  const stepsNotRun = input.stepsNotRun ?? [];

  return {
    submissionRef: input.submissionRef,
    generatedAt: new Date().toISOString(),
    state: input.state,
    completeness: assessment ? "full" : "deterministic_only",
    stepsNotRun,
    executiveSummary: buildExecutiveSummary(ctx, input.submissionRef, assessment, triage, exposure, validation),
    validation,
    reconciliation: input.reconciliation,
    cope: input.cope,
    triage,
    exposure,
    loss,
    appetite: assessment
      ? {
          decision: assessment.appetiteDecision,
          compositeScore: assessment.compositeScore,
          rationale: assessment.decisionRationale,
          triggeredAdRules: assessment.triggeredAdRules,
          triggeredMcFailures: assessment.triggeredMcFailures,
          dimensionScores: assessment.dimensionScores,
          scoreAnchors: assessment.scoreAnchors,
        }
      : null,
    riskInsights: buildRiskInsights(ctx, assessment, exposure, loss, input.enrichment),
    compliance: input.compliance,
    enrichment: input.enrichment,
    pricing: assessment
      ? {
          baseRate: assessment.pricing.base_rate,
          loadings: assessment.pricing.key_loadings,
          min: assessment.pricing.suggested_premium_min,
          expected: assessment.pricing.suggested_premium_expected,
          max: assessment.pricing.suggested_premium_max,
          assumptions: buildPricingAssumptions(ctx, assessment),
        }
      : null,
    missingInformation: {
      items: assessment?.extraction.missing_info ?? ctx.extraction.missing_info,
      missingDocuments: validation.missingDocuments,
      brokerRequestDraft: assessment?.brokerQuery
        ? `${assessment.brokerQuery.subject}\n\n${assessment.brokerQuery.body}`
        : null,
    },
    stq: assessment ? { eligible: assessment.stq.stq_eligible, failedCriteria: assessment.stq.failed_criteria } : null,
    routing: assessment
      ? {
          target: assessment.routing.targetLabel,
          priority: assessment.routing.priority,
          reasons: assessment.routing.routingReasons,
        }
      : null,
    memoText: assessment?.memoText ?? null,
    cycleTime: input.cycleTime,
    processMap: input.processMap,
    stateHistory: input.stateHistory,
    provenanceNotes: buildProvenanceNotes(ctx, exposure, assessment == null),
  };
}

/**
 * What the indicative premium assumed. Stated explicitly because a premium
 * range without its assumptions is a number an underwriter cannot argue with,
 * and therefore cannot trust.
 */
function buildPricingAssumptions(ctx: StqContext, assessment: PipelineResult): string[] {
  const assumptions: string[] = [
    `Base rate ${assessment.pricing.base_rate} applied from the ${ctx.line.label} rate table for the classified occupancy and revenue band — a configured table, not a model output.`,
  ];
  const deductible = factValue(ctx, /deductible|excess/i);
  if (deductible) assumptions.push(`Deductible as requested: ${deductible}.`);
  else assumptions.push("No deductible stated in the submission; the indication assumes the line's standard deductible.");

  if (ctx.extraction.missing_info.length > 0) {
    assumptions.push(
      `${ctx.extraction.missing_info.length} item(s) of information are outstanding; the range will narrow once they are received.`
    );
  }
  assumptions.push("Indicative only. No terms are offered and no capacity is committed until an underwriter approves the quote.");
  return assumptions;
}

// ---------------------------------------------------------------------------
// Quote package
// ---------------------------------------------------------------------------

export function buildQuotePackage(input: {
  ctx: StqContext;
  dossier: RiskDossier;
  assessment: PipelineResult | null;
}): QuotePackage {
  const { ctx, dossier, assessment } = input;

  const blockers: string[] = [];
  if (!assessment) {
    blockers.push(
      "No appetite position or price was produced: the assessment steps need a language model and none was reachable."
    );
  }
  if (assessment?.appetiteDecision === "Decline") blockers.push(`Appetite decision is Decline: ${assessment.decisionRationale}`);
  if (assessment?.appetiteDecision === "Refer") blockers.push(`Referred to ${assessment.routing.targetLabel}: ${assessment.routing.routingReasons.join("; ")}`);
  // A compliance failure is not a finding to weigh against others. It stops
  // the quote outright, and a check that never ran cannot clear it either.
  // Each blocker in the rule's own words. These reach the quote sheet, which
  // is the artefact closest to a broker, and "C001 did not run" means nothing
  // outside this codebase — the same failure as a bare rule code anywhere
  // else, at the point where it is read by the most people.
  for (const c of dossier.compliance.checks.filter((c) => c.status === "FAIL")) {
    blockers.push(`${c.description} — failed: ${c.detail}`);
  }
  for (const c of dossier.compliance.checks.filter((c) => c.status === "REVIEW")) {
    blockers.push(`${c.description} — needs review: ${c.detail}`);
  }
  for (const c of dossier.compliance.checks.filter((c) => c.status === "NOT_RUN")) {
    blockers.push(`${c.description} — this check did not run, so it cannot clear the risk: ${c.detail}`);
  }
  for (const f of dossier.validation.findings.filter((f) => f.status === "fail" && f.severity === "critical")) {
    blockers.push(`${f.rule_text} ${f.detail}`);
  }
  for (const md of dossier.validation.missingDocuments.filter((m) => m.critical)) {
    blockers.push(`Required document missing: ${md.label}.`);
  }

  const status: QuotePackage["status"] =
    assessment?.appetiteDecision === "Decline" || dossier.compliance.overall === "FAIL"
      ? "DECLINED"
      : blockers.length > 0
        ? "REFERRED"
        : "QUOTE_READY";

  // Subjectivities come from the memo where one was drafted; otherwise they are
  // derived from what validation and extraction found outstanding, so the quote
  // never goes out silently conditional on information nobody asked for.
  const subjectivities =
    assessment?.memo?.subjectivities && assessment.memo.subjectivities.length > 0
      ? assessment.memo.subjectivities
      : [
          ...dossier.validation.missingDocuments.map((m) => `Receipt and review of the ${m.label}.`),
          ...(assessment?.extraction.missing_info ?? ctx.extraction.missing_info).map((i) => `Confirmation of: ${i}`),
        ];

  const pkg: QuotePackage = {
    submissionRef: dossier.submissionRef,
    insured: ctx.extraction.applicant_name,
    lineLabel: ctx.line.label,
    status,
    effectiveDate: dossier.executiveSummary.effectiveDate,
    requestedLimit: dossier.executiveSummary.requestedLimit,
    premium:
      status === "DECLINED" || !assessment
        ? null
        : {
            min: assessment.pricing.suggested_premium_min,
            expected: assessment.pricing.suggested_premium_expected,
            max: assessment.pricing.suggested_premium_max,
          },
    deductible: factValue(ctx, /deductible|excess/i),
    subjectivities,
    assumptions: dossier.pricing?.assumptions ?? [],
    blockers,
    preparedAt: new Date().toISOString(),
    disclaimer:
      "Prepared by an AI-assisted underwriting workbench as a proof of concept. Indicative only: this is not an offer of terms, no capacity is committed, and an authorised underwriter must approve before anything is issued to a broker.",
    marketTerms: null,
  };

  // Built last and from the finished package, so the market sheet and the
  // record behind it cannot state different terms. A second derivation of the
  // premium, the excess or the sums insured would drift the first time one was
  // corrected — and the copy on the sheet is the one that reaches the broker.
  return { ...pkg, marketTerms: buildQuoteSheet(pkg, dossier, ctx) };
}
