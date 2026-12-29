// Notification-to-Settlement orchestration.
//
// Owns the workflow state, the order of work, what runs in parallel and the
// clock. The shape is the one Submission-to-Quote settled on: intake, facts,
// the independent deterministic analyses together, then the steps that consume
// them, then one model step, then the dossier.
//
// The pipeline ends at ADJUSTER_REVIEW and can go no further. Confirming cover,
// approving a reserve, paying, pursuing a recovery and closing are gates in
// workflow.ts, each of which needs a named person.

import { randomUUID } from "crypto";
import { ingestClaimPack, PackFile } from "@/lib/claim-workbench/nts/intake";
import { buildDeterministicFacts, mergeFacts } from "@/lib/claim-workbench/nts/facts";
import { loadUnderwritingFile } from "@/lib/claim-workbench/nts/underwriting-file";
import { runValidation } from "@/lib/claim-workbench/nts/validation";
import { runCoverage } from "@/lib/claim-workbench/nts/coverage";
import { runQuantum } from "@/lib/claim-workbench/nts/quantum";
import { runTriggers } from "@/lib/claim-workbench/nts/triggers";
import { runControls } from "@/lib/claim-workbench/nts/controls";
import { runTriage } from "@/lib/claim-workbench/nts/triage";
import { runFraudIndicators } from "@/lib/claim-workbench/nts/fraud";
import { runMarket } from "@/lib/claim-workbench/nts/market";
import { runBenchmark } from "@/lib/claim-workbench/nts/benchmark";
import { extractFactsWithModel, runAssessment } from "@/lib/claim-workbench/nts/assessment";
import { AgentAudit, ModelUnavailableError } from "@/lib/claim-workbench/nts/run-agent";
import { buildDossier, buildSettlementPackage } from "@/lib/claim-workbench/nts/dossier";
import { CycleTimer } from "@/lib/claim-workbench/nts/kpi";
import { ClaimState } from "@/lib/claim-workbench/nts/state";
import { loadNtsConfig } from "@/lib/claim-workbench/nts/sample-pack";
import { money } from "@/lib/claim-workbench/nts/text";
import {
  AssessmentResult,
  ClaimDossier,
  ClaimFacts,
  NtsContext,
  SettlementPackage,
} from "@/lib/claim-workbench/nts/types";
import { SanctionsList } from "@/lib/bordereaux-workbench/screening/uksl";

export type NtsProgressEvent =
  | { type: "stage_start"; stage: string; label: string; message: string }
  | { type: "stage_complete"; stage: string; label: string; message: string; data?: unknown }
  | { type: "stage_error"; stage: string; message: string }
  | { type: "state_change"; state: string; reason: string };

export type OnNtsProgress = (e: NtsProgressEvent) => void;

export interface NtsRunResult {
  runId: string;
  claimRef: string;
  dossier: ClaimDossier;
  settlement: SettlementPackage;
  agentAudit: AgentAudit[];
}

export async function runNtsPipeline(opts: {
  files: PackFile[];
  claimRef?: string;
  lineId?: string;
  /** Skip the model steps entirely — used by the offline verification. */
  useModel?: boolean;
  isSamplePack?: boolean;
  asOf?: string;
  loadRegister?: () => SanctionsList;
  onProgress?: OnNtsProgress;
}): Promise<NtsRunResult> {
  const emit = opts.onProgress ?? (() => {});
  const useModel = opts.useModel !== false;
  const runId = randomUUID();
  const claimRef = opts.claimRef ?? `CLM-${new Date().getUTCFullYear()}-${String(Date.now()).slice(-6)}`;
  const config = await loadNtsConfig(opts.lineId ?? "property");
  const timer = new CycleTimer();
  const agentAudit: AgentAudit[] = [];
  const stepsNotRun: { step: string; reason: string }[] = [];

  const sm = new ClaimState("NOTIFIED", `Claim ${claimRef} notified with ${opts.files.length} document(s).`);
  const announce = () => emit({ type: "state_change", state: sm.state, reason: sm.history[sm.history.length - 1].reason });
  const move = (to: Parameters<ClaimState["transition"]>[0], reason: string) => {
    sm.transition(to, reason);
    announce();
  };
  announce();

  // --- 1. Intake ---------------------------------------------------------------
  emit({ type: "stage_start", stage: "intake", label: "Claim pack intake", message: `Classifying and parsing ${opts.files.length} document(s)…` });
  const pack = await timer.time("intake", "Claim pack intake", true, () =>
    ingestClaimPack(opts.files, config, {
      onProgress: (e) => emit({ type: "stage_complete", stage: "intake_file", label: e.fileName, message: e.message }),
    })
  );
  move("CLASSIFIED", `${pack.documents.length} document(s) classified, ${pack.needsReview.length} needing review.`);
  emit({
    type: "stage_complete",
    stage: "intake",
    label: "Claim pack intake",
    message: `${pack.documents.length} document(s) classified${pack.estimate ? `; estimate of ${pack.estimate.lines.length} line(s)` : "; no itemised estimate"}.`,
    data: { documents: pack.documents.map((d) => ({ fileName: d.fileName, kind: d.kind, classifiedBy: d.classifiedBy })), needsReview: pack.needsReview },
  });
  if (pack.needsReview.length > 0) timer.countHumanTouchpoint(pack.needsReview.length);

  // --- 2. Facts ----------------------------------------------------------------
  // Labelled fields first, in code. A model is asked to read the prose only
  // when the labels leave a required fact unanswered — most packs never need it.
  emit({ type: "stage_start", stage: "extraction", label: "Claim facts", message: "Reading the labelled fields of each document…" });
  let facts: ClaimFacts = await timer.time("extraction", "Claim facts", true, () => buildDeterministicFacts(pack, config));
  let modelAvailable = useModel;
  if (!useModel) stepsNotRun.push({ step: "assessment", reason: "The run was started with the model steps switched off." });

  if (facts.missing_info.length > 0 && useModel && pack.narrativeText.trim()) {
    try {
      const read = await timer.time("extraction_model", "Claim facts from prose", false, () => extractFactsWithModel(pack));
      timer.countAgentCalls(1);
      agentAudit.push(read.audit);
      facts = mergeFacts(read.facts, facts);
    } catch (err) {
      if (!(err instanceof ModelUnavailableError)) throw err;
      modelAvailable = false;
      stepsNotRun.push({ step: "extraction_from_prose", reason: `${err.message} Facts were taken from labelled document fields only.` });
      emit({ type: "stage_error", stage: "extraction", message: `${err.message} Continuing with the facts the labelled fields supply.` });
    }
  }
  move(
    "EXTRACTED",
    facts.source === "model"
      ? `${facts.key_facts.length} fact(s) read, labelled fields taking precedence over the model's reading.`
      : `${facts.key_facts.length} fact(s) read from labelled document fields; no prose was interpreted.`
  );
  emit({
    type: "stage_complete",
    stage: "extraction",
    label: "Claim facts",
    message: `${facts.insured_name ?? "Insured not stated"} — policy ${facts.policy_number ?? "not stated"}, loss ${facts.date_of_loss ?? "date not stated"}, ${facts.cause_of_loss ?? "cause not stated"}.`,
    data: facts,
  });

  // --- 3. The underwriting file -----------------------------------------------
  // Opened by the policy number the claim quotes. Without it there is nothing
  // to measure the claim against, and the run stops with a reason.
  emit({ type: "stage_start", stage: "underwriting_file", label: "Underwriting file", message: "Opening the underwriting submission the policy was bound from…" });
  if (!facts.policy_number) {
    throw new Error("The claim pack does not state a policy number, so the underwriting file could not be opened. An adjuster needs to identify the policy.");
  }
  const uw = await timer.time("underwriting_file", "Underwriting file", true, () => loadUnderwritingFile((facts.policy_number as string).trim().toUpperCase()));
  emit({
    type: "stage_complete",
    stage: "underwriting_file",
    label: "Underwriting file",
    message: `${uw.policy.policyNumber} bound from ${uw.submissionRef}: ${uw.locations.length} location(s) on the Statement of Values, ${uw.priorLosses.length} prior loss(es), ${uw.recommendations.length} survey recommendation(s), ${uw.policy.conditions.length} term(s) imposed at binding.`,
    data: { submissionRef: uw.submissionRef, warnings: uw.warnings },
  });

  const ctx: NtsContext = { config, uw, pack, facts };
  const cur = uw.policy.currency;

  // --- 4. Validation, coverage, quantum and trigger points — in parallel ---------
  // All four read the parsed pack and the underwriting file; none reads
  // another's output.
  emit({
    type: "stage_start",
    stage: "analysis",
    label: "Validation, coverage, quantum and underwriting cross-check",
    message: "Reconciling the pack, verifying cover against the underwriting file, measuring each head of claim and testing the underwriting trigger points — in parallel…",
  });
  const [validation, coverage, quantum, triggers] = await Promise.all([
    timer.time("validation", "Cross-document validation", true, () => runValidation(ctx)),
    timer.time("coverage", "Coverage verification", true, () => runCoverage(ctx)),
    timer.time("quantum", "Quantum", true, () => runQuantum(ctx)),
    timer.time("underwriting_triggers", "Underwriting trigger points", true, () => runTriggers(ctx)),
  ]);

  emit({ type: "stage_complete", stage: "validation", label: "Cross-document validation", message: `${validation.verdict} — ${validation.counts.critical} critical, ${validation.counts.major} major, ${validation.counts.minor} minor finding(s); data quality ${validation.dataQualityScore}/100.`, data: validation });
  if (validation.verdict !== "Complete") {
    move("INCOMPLETE", `Validation verdict: ${validation.verdict}.`);
    timer.countHumanTouchpoint();
  }
  move("VALIDATED", `Validation complete — data quality ${validation.dataQualityScore}/100.`);

  const breaches = coverage.conditions.filter((c) => c.status === "Potential breach").length;
  emit({ type: "stage_complete", stage: "coverage", label: "Coverage verification", message: `${coverage.position}: ${coverage.checks.map((c) => `${c.id} ${c.status}`).join(", ")}; ${coverage.conditions.length} term(s) tested, ${breaches} potential breach(es).`, data: coverage });
  move("COVERAGE_CHECKED", `${coverage.position}.`);

  emit({
    type: "stage_complete",
    stage: "quantum",
    label: "Quantum",
    message: quantum.available
      ? `Claimed ${money(quantum.totalClaimed, cur)}; recommended reserve ${money(quantum.recommendedReserve, cur)}, ceiling ${money(quantum.ceilingReserve, cur)}.`
      : quantum.unavailableReason ?? "Quantum unavailable.",
    data: quantum,
  });
  move("QUANTIFIED", quantum.available ? `Recommended reserve ${money(quantum.recommendedReserve, cur)}.` : "No reserve could be measured.");

  emit({ type: "stage_complete", stage: "underwriting_triggers", label: "Underwriting trigger points", message: `${triggers.triggeredCount} of ${triggers.triggers.length} trigger point(s) fired${triggers.triggeredCount ? `: ${triggers.triggers.filter((t) => t.status === "TRIGGERED").map((t) => t.id).join(", ")}` : ""}.`, data: triggers });
  move("UW_CROSS_CHECKED", `${triggers.triggeredCount} underwriting trigger point(s) fired.`);
  if (triggers.triggeredCount > 0 || breaches > 0) timer.countHumanTouchpoint();

  // --- 5. Controls ---------------------------------------------------------------
  emit({ type: "stage_start", stage: "controls", label: "Controls", message: "Screening the parties against the UK Sanctions List and testing authority, reinsurance and the handling clock…" });
  const controls = await timer.time("controls", "Controls", true, () => runControls(ctx, quantum, { asOf: opts.asOf, loadRegister: opts.loadRegister }));
  emit({ type: "stage_complete", stage: "controls", label: "Controls", message: `${controls.overall}${controls.incomplete ? " — one or more checks could not run" : ""}: ${controls.checks.map((c) => `${c.id} ${c.status}`).join(", ")}.`, data: controls });

  // --- 5b. Fraud indicators, market split and benchmark ----------------------------
  // All three are derived from results that now exist; none needs a model.
  emit({ type: "stage_start", stage: "market", label: "Fraud indicators, market and benchmark", message: "Testing the fraud indicators, splitting the loss across the subscription and its reinsurance, and benchmarking the reserve…" });
  const [fraud, market, benchmark] = await Promise.all([
    timer.time("fraud_indicators", "Fraud indicators", true, () => runFraudIndicators(ctx, { validation, coverage, quantum, triggers, controls })),
    timer.time("market", "Market and reinsurance", true, () => runMarket(ctx, quantum, controls, claimRef)),
    timer.time("benchmark", "Reserve benchmark", true, () => runBenchmark(ctx, quantum)),
  ]);
  emit({ type: "stage_complete", stage: "fraud_indicators", label: "Fraud indicators", message: `${fraud.presentCount} of ${fraud.indicators.length} indicator(s) present — score ${fraud.score}/100 (${fraud.band})${fraud.referralRecommended ? "; an SIU decision is required before any payment" : ""}.`, data: fraud });
  emit({
    type: "stage_complete",
    stage: "market",
    label: "Market and reinsurance",
    message: market.ourShare
      ? `Our ${market.ourShare.pct}% line: ${money(market.ourShare.recommendedReserve, cur)}${market.reinsurance ? `; reinsurance recoverable ${money(market.reinsurance.recoverable, cur)}, net ${money(market.reinsurance.netRetained, cur)}` : ""}; ${market.agreementsRequired.length} follower agreement(s) required.`
      : "No reserve to split.",
    data: market,
  });
  if (fraud.referralRecommended) timer.countHumanTouchpoint();

  // --- 6. Triage -----------------------------------------------------------------
  emit({ type: "stage_start", stage: "triage", label: "Triage", message: "Scoring complexity to set the handling track…" });
  const triage = await timer.time("triage", "Triage", true, () => runTriage(ctx, { validation, coverage, quantum, triggers, controls }));
  move("TRIAGED", `Complexity ${triage.complexityScore}/100 → ${triage.band} (${triage.track}).`);
  emit({ type: "stage_complete", stage: "triage", label: "Triage", message: `Complexity ${triage.complexityScore}/100 → ${triage.band}: ${triage.track}.`, data: triage });

  // --- 7. Assessment — the one drafting step --------------------------------------
  let assessment: AssessmentResult | null = null;
  if (modelAvailable) {
    emit({ type: "stage_start", stage: "assessment", label: "Adjuster's assessment", message: "Drafting the coverage questions, issues, recovery view and file note, then checking every quotation against the pack…" });
    try {
      const drafted = await timer.time("assessment", "Adjuster's assessment", false, () => runAssessment(ctx, { validation, coverage, quantum, triggers, controls }));
      timer.countAgentCalls(1);
      agentAudit.push(drafted.audit);
      assessment = drafted.assessment;
      move("ASSESSED", `${assessment.issues.length} issue(s) with verified quotations, ${assessment.blockedIssueCount} withheld; recovery ${assessment.recovery.potential}.`);
      emit({
        type: "stage_complete",
        stage: "assessment",
        label: "Adjuster's assessment",
        message: `${assessment.issues.length} issue(s) carried forward, ${assessment.blockedIssueCount} withheld because the quotation could not be found; recovery ${assessment.recovery.potential}.`,
        data: assessment,
      });
    } catch (err) {
      if (!(err instanceof ModelUnavailableError)) throw err;
      stepsNotRun.push({ step: "assessment", reason: err.message });
      emit({ type: "stage_error", stage: "assessment", message: `${err.message}\n\nThe dossier below is complete in every computed respect; only the drafted commentary is missing.` });
    }
  } else if (useModel) {
    stepsNotRun.push({ step: "assessment", reason: "No language model was reachable earlier in this run." });
  }
  if (!assessment) {
    emit({ type: "stage_complete", stage: "assessment", label: "Adjuster's assessment", message: "Skipped — the coverage view, issues, recovery view and file note need a language model. Everything else is computed." });
  }

  // --- 8. Dossier ------------------------------------------------------------------
  emit({ type: "stage_start", stage: "dossier", label: "Claim dossier", message: "Assembling the dossier and the settlement package…" });
  move("DOSSIER_READY", assessment ? "Dossier assembled." : "Dossier assembled from the deterministic steps only.");
  // The adjuster's review of the dossier is itself a touchpoint.
  timer.countHumanTouchpoint();
  move("ADJUSTER_REVIEW", "Awaiting an adjuster. No coverage position, reserve or payment exists until a person records one.");

  const dossier = buildDossier({
    claimRef,
    ctx,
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
    stepsNotRun,
    cycleTime: timer.finish(config.baselineMinutes),
    state: sm.state,
    stateHistory: sm.history,
    isSamplePack: opts.isSamplePack === true,
  });
  const settlement = buildSettlementPackage(dossier);
  emit({ type: "stage_complete", stage: "dossier", label: "Claim dossier", message: dossier.executiveSummary.recommendation.headline });

  return { runId, claimRef, dossier, settlement, agentAudit };
}
