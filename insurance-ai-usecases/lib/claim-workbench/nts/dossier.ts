// The claim dossier — one decision view, assembled from results already computed.
//
// Nothing is decided here that was not decided upstream; this file orders the
// findings, derives the recommendation from them by fixed rules, and writes the
// two documents that follow from it: the settlement package and, when something
// is missing, the request to the broker.
//
// The recommendation is a routing statement, not an outcome. Its four values
// say who has to act next. None of them is "pay" and none is "decline".

import {
  AssessmentResult,
  BenchmarkResult,
  ClaimDossier,
  ClaimRecommendation,
  ControlsResult,
  CoverageResult,
  CycleTimeResult,
  DossierCompleteness,
  FraudResult,
  MarketResult,
  NtsContext,
  NtsState,
  QuantumResult,
  SettlementPackage,
  StateTransition,
  TriageResult,
  TriggerResult,
  ValidationResult,
} from "@/lib/claim-workbench/nts/types";
import { formatDate, money } from "@/lib/claim-workbench/nts/text";

export interface DossierInputs {
  claimRef: string;
  ctx: NtsContext;
  validation: ValidationResult;
  coverage: CoverageResult;
  quantum: QuantumResult;
  triggers: TriggerResult;
  controls: ControlsResult;
  fraud: FraudResult;
  market: MarketResult;
  benchmark: BenchmarkResult;
  triage: TriageResult;
  assessment: AssessmentResult | null;
  stepsNotRun: { step: string; reason: string }[];
  cycleTime: CycleTimeResult;
  state: NtsState;
  stateHistory: StateTransition[];
  isSamplePack: boolean;
}

export function buildRecommendation(i: Omit<DossierInputs, "cycleTime" | "state" | "stateHistory" | "claimRef" | "isSamplePack" | "stepsNotRun" | "assessment">): ClaimRecommendation {
  const { validation, coverage, quantum, triggers, controls, triage, fraud, market } = i;
  const cur = i.ctx.uw.policy.currency;

  // Each group is tested in order of how much it stops. The status is the first
  // group with anything in it; the reasons are everything from every group, so
  // resolving the first does not reveal a second nobody mentioned.
  const stop: string[] = [];
  const coverageQuery: string[] = [];
  const information: string[] = [];
  const refer: string[] = [];

  for (const c of controls.checks) {
    if (c.status === "FAIL") stop.push(`${c.id}: ${c.detail}`);
  }

  for (const c of coverage.checks) {
    if (c.status === "FAIL") coverageQuery.push(`${c.id}: ${c.detail}`);
  }
  for (const c of coverage.conditions) {
    if (c.status === "Potential breach") coverageQuery.push(`${c.conditionId} (${c.uwRules.map((r) => r.id).join(", ")}): the term appears not to have been complied with at the date of loss.`);
  }

  for (const m of validation.missingDocuments) information.push(`Missing document: ${m.label}.`);
  for (const f of validation.missingFields) information.push(`Not stated in the pack: ${f}.`);
  for (const f of validation.findings) {
    if (f.status === "fail" && f.rule_id !== "VC001" && f.severity !== "minor") information.push(`${f.rule_id}: ${f.detail}`);
  }
  for (const c of coverage.conditions) {
    if (c.status === "Not evidenced" && c.evidenceRequired) information.push(`${c.conditionId}: ${c.evidenceRequired} not yet supplied.`);
  }
  for (const c of coverage.checks) {
    if (c.status === "NOT_RUN") information.push(`${c.id} could not be checked: ${c.detail}`);
  }

  for (const c of coverage.checks) {
    if (c.status === "REVIEW") refer.push(`${c.id}: ${c.detail}`);
  }
  for (const t of triggers.triggers) {
    if (t.status === "TRIGGERED") refer.push(`${t.id} ${t.title} → ${t.route}.`);
  }
  for (const c of controls.checks) {
    if (c.status === "NOT_RUN") refer.push(`${c.id} did not run: ${c.detail}`);
    if (c.status === "REVIEW" && c.id !== "CT-2") refer.push(`${c.id}: ${c.detail}`);
  }
  if (fraud.referralRecommended) refer.push(`Fraud indicators ${fraud.score}/100 (${fraud.presentCount} present) — an SIU decision must be recorded before any payment.`);
  if (market.agreementsRequired.length > 0) refer.push(`Subscription: the agreement of ${market.agreementsRequired.map((a) => a.party).join(" and ")} is required before a settlement binds their lines.`);
  if (triage.band === "RED") refer.push(`Triage ${triage.band} at complexity ${triage.complexityScore}/100 — ${triage.track}.`);
  if (!quantum.available) refer.push(quantum.unavailableReason ?? "No reserve could be measured.");

  const reasons = [...stop, ...coverageQuery, ...information, ...refer];

  if (stop.length > 0) {
    return { status: "REFERRED", headline: "Stop — a control failed. Refer before any further handling.", reasons };
  }
  if (coverageQuery.length > 0) {
    return {
      status: "COVERAGE_QUERY",
      headline: `Coverage query for an adjuster to decide — ${coverageQuery.length} point(s). No coverage position has been taken.`,
      reasons,
    };
  }
  if (information.length > 0) {
    return { status: "INFORMATION_REQUIRED", headline: `Information required before the claim can be progressed — ${information.length} item(s).`, reasons };
  }
  if (refer.length > 0) {
    return { status: "REFERRED", headline: `Refer for technical review — ${refer.length} point(s).`, reasons };
  }
  return {
    status: "SETTLEMENT_READY",
    headline: `Ready for an adjuster to confirm cover and set the reserve at ${money(quantum.recommendedReserve, cur)}.`,
    reasons: ["Every coverage check passed, every applicable term is evidenced, the estimate reconciles, no underwriting trigger point fired, the fraud indicators are below the referral threshold and every control ran clean."],
  };
}

/**
 * The request to the broker. Built in code so it exists with or without a
 * model, and so it can only ask for things: it carries no reserve, no coverage
 * view and no trigger point, none of which belong in a letter to the insured.
 */
export function buildInformationRequest(i: Pick<DossierInputs, "claimRef" | "ctx" | "validation" | "coverage" | "quantum">): string | null {
  const { ctx, validation, coverage, quantum } = i;
  const policy = ctx.uw.policy;
  const asks: string[] = [];

  for (const m of validation.missingDocuments) asks.push(`The ${m.label}.`);
  for (const f of validation.missingFields) asks.push(`Confirmation of the ${f}.`);
  for (const c of coverage.conditions) {
    if (c.evidenceRequired && c.status !== "Evidenced") asks.push(`The ${c.evidenceRequired} (policy condition ${c.conditionId}).`);
  }
  for (const d of quantum.duplicateLines) {
    asks.push(`Clarification of the estimate: row ${d.row} ("${d.description}", ${money(d.amount, policy.currency)}) appears to repeat row ${d.duplicateOfRow}. Please confirm whether it is a separate item.`);
  }
  for (const u of quantum.unallocatedLines) {
    asks.push(`The head of claim for estimate row ${u.row} ("${u.description}", ${money(u.amount, policy.currency)}), which is not allocated to a section.`);
  }
  const total = validation.findings.find((f) => f.rule_id === "VC006" && f.status === "fail");
  if (total && quantum.duplicateLines.length === 0) asks.push("A corrected estimate: the line items do not add up to the total stated.");

  if (asks.length === 0) return null;

  return [
    `To: ${policy.broker}`,
    `Re: ${ctx.facts.insured_name ?? policy.insuredName} — Policy ${policy.policyNumber} — Claim ${i.claimRef} — loss of ${formatDate(ctx.facts.date_of_loss)}`,
    "",
    "Thank you for the notification of this loss, which we acknowledge. So that we can progress the claim without delay, please let us have the following:",
    "",
    ...asks.map((a, n) => `${n + 1}. ${a}`),
    "",
    "Our enquiries are continuing and this request is made without prejudice to the terms and conditions of the policy, all rights under which are reserved.",
    "",
    "DRAFT — for an adjuster to review, amend and send. Nothing has been sent.",
  ].join("\n");
}

export function buildDossier(i: DossierInputs): ClaimDossier {
  const { ctx, validation, coverage, quantum, triggers, controls, triage, assessment, fraud, market, benchmark } = i;
  const policy = ctx.uw.policy;
  const recommendation = buildRecommendation(i);
  const completeness: DossierCompleteness = assessment ? "full" : "deterministic_only";

  // Confidence is the weaker of how completely the facts were read and how well
  // the pack reconciles, reduced when a control could not run. It is a
  // statement about the inputs, not about the recommendation.
  const confidence = Math.max(0, Math.min(ctx.facts.extraction_confidence, validation.dataQualityScore) - (controls.incomplete ? 15 : 0));

  const items: string[] = [
    ...validation.missingFields.map((f) => `Not stated: ${f}`),
    ...coverage.conditions.filter((c) => c.evidenceRequired && c.status !== "Evidenced").map((c) => `${c.conditionId}: ${c.evidenceRequired}`),
    ...quantum.unallocatedLines.map((u) => `Estimate row ${u.row} has no head of claim`),
    ...(ctx.facts.source === "model" ? ctx.facts.missing_info : []),
  ];

  const provenanceNotes: string[] = [
    `The binding record for ${policy.policyNumber} is synthetic. It represents the terms on which underwriting submission ${policy.submissionRef} was bound; no such policy exists.`,
    "The underwriting file is the Submission-to-Quote sample pack, read through the underwriting workbench's own parsers. It is synthetic.",
    ...(i.isSamplePack ? ["The claim pack is a shipped sample. Every party, figure and document in it is invented."] : []),
    "Authority limits, the reinsurance threshold, handling service standards and triage weights are example configuration, not any insurer's.",
    "References to the Insurance Act 2015, ICOBS and the Enterprise Act 2016 describe the regime the checks are designed around. They are not legal advice, and the s.11 and fair-presentation indicators are prompts for an adjuster, not findings.",
    ...(assessment ? [] : ["No language model was reachable. The coverage view, issues, recovery view and file note were not drafted; everything shown was computed from the documents."]),
    ...(ctx.facts.source === "document_fields" ? ["Claim facts were read from labelled document fields only; no prose was interpreted."] : []),
    ...ctx.uw.warnings.map((w) => `Underwriting file: ${w}`),
  ];

  return {
    claimRef: i.claimRef,
    generatedAt: new Date().toISOString(),
    state: i.state,
    completeness,
    stepsNotRun: i.stepsNotRun,
    executiveSummary: {
      claimRef: i.claimRef,
      insured: ctx.facts.insured_name,
      broker: policy.broker,
      policyNumber: ctx.facts.policy_number,
      submissionRef: policy.submissionRef,
      currency: policy.currency,
      dateOfLoss: ctx.facts.date_of_loss,
      dateNotified: ctx.facts.date_notified,
      lossLocation: ctx.facts.loss_location,
      causeOfLoss: ctx.facts.cause_of_loss,
      totalClaimed: quantum.available ? quantum.totalClaimed : ctx.facts.estimated_loss,
      recommendedReserve: quantum.available ? quantum.recommendedReserve : null,
      ceilingReserve: quantum.available ? quantum.ceilingReserve : null,
      coveragePosition: coverage.position,
      triggeredCount: triggers.triggeredCount,
      triageBand: triage.band,
      track: triage.track,
      approvalLevel: controls.approvalLevel,
      confidence,
      recommendation,
    },
    facts: ctx.facts,
    documents: ctx.pack.documents.map((d) => ({ fileName: d.fileName, kind: d.kind, classifiedBy: d.classifiedBy, note: d.note })),
    underwritingFile: {
      submissionRef: policy.submissionRef,
      policy,
      documents: [
        { label: "Statement of Values", fileName: ctx.uw.sovFileName },
        { label: "Application form", fileName: ctx.uw.applicationFileName },
        { label: "Loss run", fileName: ctx.uw.lossRunFileName },
        { label: "Engineering report", fileName: ctx.uw.surveyFileName },
        { label: "Appetite guidelines", fileName: Object.keys(ctx.uw.rules).length > 0 ? `${policy.lineId}/appetite_guidelines.txt` : null },
      ],
      warnings: ctx.uw.warnings,
    },
    validation,
    coverage,
    quantum,
    triggers,
    controls,
    fraud,
    market,
    benchmark,
    triage,
    assessment,
    missingInformation: {
      items,
      missingDocuments: validation.missingDocuments,
      requestDraft: buildInformationRequest(i),
    },
    cycleTime: i.cycleTime,
    stateHistory: i.stateHistory,
    provenanceNotes,
  };
}

export function buildSettlementPackage(dossier: ClaimDossier): SettlementPackage {
  const { quantum, controls, coverage, executiveSummary: s } = dossier;
  const cur = s.currency;
  const conditionsPrecedent: string[] = [
    "An adjuster has confirmed cover. This package does not do so.",
    `The reserve has been approved by ${controls.approvalLevel}, who is not the person proposing it.`,
    "Sanctions screening has run clean on the insured and on the payee, on a list within its permitted age.",
  ];
  for (const c of coverage.conditions) {
    if (c.status !== "Evidenced" && c.status !== "Not applicable" && c.evidenceRequired) conditionsPrecedent.push(`${c.conditionId}: the ${c.evidenceRequired} has been received, or the adjuster has recorded why it is not required.`);
  }
  if (quantum.duplicateLines.length > 0) conditionsPrecedent.push(`The insured has confirmed the ${quantum.duplicateLines.length} duplicated estimate line(s) are removed.`);
  if (quantum.unallocatedLines.length > 0) conditionsPrecedent.push(`The ${quantum.unallocatedLines.length} unallocated estimate line(s) have been allocated to a section or excluded.`);
    for (const a of dossier.market.agreementsRequired) conditionsPrecedent.push(`${a.party} has recorded its agreement.`);
  if (dossier.market.reinsurance?.notificationRequired) conditionsPrecedent.push(`Loss advice has been given under the ${dossier.market.reinsurance.treaty}.`);
  if (dossier.fraud.referralRecommended) conditionsPrecedent.push("An SIU decision has been recorded: referred and cleared, or not referred with the reason.");
  if (quantum.available) conditionsPrecedent.push(`Any interim payment is within the configured share of the approved reserve and is net of the ${money(quantum.deductible, cur)} deductible.`);

  return {
    claimRef: dossier.claimRef,
    insured: s.insured,
    currency: cur,
    status: s.recommendation.status,
    reserve: quantum.available ? { recommended: quantum.recommendedReserve, ceiling: quantum.ceilingReserve } : null,
    deductible: quantum.available ? quantum.deductible : null,
    approvalLevel: controls.approvalLevel,
    conditionsPrecedent,
    blockers: s.recommendation.status === "SETTLEMENT_READY" ? [] : s.recommendation.reasons,
    preparedAt: dossier.generatedAt,
    disclaimer:
      "Internal — not for the insured or the broker. This is a recommendation to an adjuster. The system does not confirm or decline cover, does not approve a reserve and does not make, instruct or release any payment.",
  };
}
