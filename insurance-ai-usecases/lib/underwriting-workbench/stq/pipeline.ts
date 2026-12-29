// Submission-to-Quote orchestration.
//
// The layer above UC4's assessment pipeline. It owns the workflow state, the
// order of work, what runs in parallel, and the clock — and it delegates the
// underwriting judgement to the agents that already exist rather than
// duplicating them.
//
// Parallelism is where the cycle-time reduction actually comes from, and it
// only holds where there is no dependency. Validation, exposure and loss
// analysis all read the same parsed intake and none reads the others' output,
// so they run together. Triage cannot: it consumes the validation verdict.

import { randomUUID } from "crypto";
import {
  ingestSubmission,
  IntakeFile,
} from "@/lib/underwriting-workbench/intake";
import { isSpreadsheet } from "@/lib/underwriting-workbench/intake/sheet";
import { readDeclaredTotals } from "@/lib/underwriting-workbench/stq/declared-totals";
import { runValidation } from "@/lib/underwriting-workbench/stq/validation";
import { runTriage } from "@/lib/underwriting-workbench/stq/triage";
import { runExposureAnalysis } from "@/lib/underwriting-workbench/stq/exposure";
import { runLossAnalysis } from "@/lib/underwriting-workbench/stq/loss";
import { runCompliance } from "@/lib/underwriting-workbench/stq/compliance";
import { runReconciliation } from "@/lib/underwriting-workbench/stq/reconciliation";
import { runCope } from "@/lib/underwriting-workbench/stq/cope";
import { runEnrichment } from "@/lib/underwriting-workbench/stq/enrichment";
import { loadInternalHistory } from "@/lib/underwriting-workbench/agents/internal-history";
import {
  buildDossier,
  buildQuotePackage,
} from "@/lib/underwriting-workbench/stq/dossier";
import { CycleTimer } from "@/lib/underwriting-workbench/stq/kpi";
import {
  loadObservedBaseline,
  mergeBaseline,
} from "@/lib/underwriting-workbench/stq/baseline-store";
import { SubmissionState } from "@/lib/underwriting-workbench/stq/state";
import { getStqProfile } from "@/lib/underwriting-workbench/stq/profiles/registry";
import {
  DeclaredTotals,
  ExposureAnalysis,
  ExternalRiskData,
  LossAnalysis,
  QuotePackage,
  RiskDossier,
  StqContext,
} from "@/lib/underwriting-workbench/stq/types";
import {
  runSubmissionPipeline,
  PipelineResult,
} from "@/lib/underwriting-workbench/agents/pipeline";
import { runAgent } from "@/lib/underwriting-workbench/agents/run";
import type { AnchorInputs } from "@/lib/underwriting-workbench/agents/anchored-scores";
import { buildExtractionPrompt } from "@/lib/underwriting-workbench/prompts/generic";
import {
  extractionSchema,
  ExtractionOutput,
} from "@/lib/underwriting-workbench/lines/types";
import { getLine } from "@/lib/underwriting-workbench/lines/registry";
import { SubmissionIntake } from "@/lib/underwriting-workbench/intake/types";
import { buildFieldsRead } from "./fields-read";
import { buildOntology } from "./ontology";
import { buildRenewalChange, orderSchedulesCurrentFirst, RENEWAL_FLAG_PCT } from "./renewal";
import { summariseFinancials } from "./financial-summary";
import { analyseFollowLine } from "./london-market";
import { analyseCargo } from "./cargo";
import { applyIntakeOverrides, overriddenRevenue, type FieldOverride } from "./field-overrides";
import { addMissingParsedFacts, buildDeterministicExtraction } from "@/lib/underwriting-workbench/stq/deterministic-extraction";
import { verifyKeyFactSources } from "@/lib/underwriting-workbench/stq/verify-facts";
import {
  ProcessRecorder,
  renderProcessMap,
} from "@/lib/underwriting-workbench/stq/process-map";

export type StqProgressEvent =
  | { type: "stage_start"; stage: string; label: string; message: string }
  | {
      type: "stage_complete";
      stage: string;
      label: string;
      message: string;
      data?: unknown;
    }
  | { type: "stage_error"; stage: string; message: string }
  | { type: "state_change"; state: string; reason: string }
  /** The case id, emitted first so a viewer can quote it before anything runs. */
  | {
      type: "run_start";
      runId: string;
      submissionRef: string;
      lineId: string;
      lineLabel: string;
      documentCount: number;
      startedAt: string;
    }
  /**
   * One step finished, with its turnaround time.
   *
   * Emitted from the process recorder rather than composed here, so the TAT a
   * viewer watches is the same measurement the saved process map carries. Two
   * separate timings of the same step would drift the first time one moved.
   */
  | {
      type: "step_recorded";
      seq: number;
      stage: string;
      label: string;
      agent: string | null;
      /** deterministic | model | mixed — what a viewer needs to judge the TAT. */
      kind: string;
      status: string;
      /** This step's turnaround. */
      durationMs: number;
      /** Wall-clock since the run began, so the running total is visible live. */
      elapsedMs: number;
      modelCalls: number;
      tokens: number;
      decisions: { statement: string; basis: string }[];
      note: string | null;
    }
  /** The whole submission's turnaround, and where the record can be found. */
  | {
      type: "run_complete";
      runId: string;
      submissionRef: string;
      /** Null when no database is configured: there is no record to open. */
      savedRunId: number | null;
      totalMs: number;
      sumOfStepMs: number;
      parallelSavingMs: number;
      stepsRun: number;
      stepsSkipped: number;
      modelCalls: number;
      state: string;
    };

export type OnStqProgress = (e: StqProgressEvent) => void;

export interface StqRunResult {
  submissionRef: string;
  runId: string;
  /** The process map rendered as text, for a file note or a review pack. */
  processMapText: string;
  dossier: RiskDossier;
  quote: QuotePackage;
  /** Null when no language model was reachable — see dossier.completeness. */
  assessment: PipelineResult | null;
  intake: SubmissionIntake;
}

/** A file whose name marks it as the pack's simulated enrichment data. */
function isExternalRiskFile(fileName: string): boolean {
  return (
    /external.*risk|risk.*data|enrichment/i.test(fileName) &&
    /\.json$/i.test(fileName)
  );
}

function parseExternalRisk(
  fileName: string,
  buffer: Buffer,
): ExternalRiskData | null {
  try {
    const parsed = JSON.parse(buffer.toString("utf8")) as {
      locations?: unknown;
    };
    if (!Array.isArray(parsed.locations)) return null;
    return {
      fileName,
      locations: parsed.locations as ExternalRiskData["locations"],
      // Always true in this build. There is no live hazard integration, and
      // labelling mock data as live is the fastest way to lose a demo.
      simulated: true,
    };
  } catch {
    return null;
  }
}

export async function runStqPipeline(opts: {
  lineId: string;
  files: IntakeFile[];
  /** Reference for this submission, e.g. SUB-2026-0001. Generated when absent. */
  submissionRef?: string;
  /** Row in uw_submissions to attach audit rows to, when the run is persisted. */
  submissionId?: number | null;
  /** An underwriter's own timings for the manual baseline, by step key. */
  observedBaseline?: Record<string, number>;
  onProgress?: OnStqProgress;
  /** An underwriter's overrides of values read from the documents, applied at intake. */
  overrides?: FieldOverride[];
}): Promise<StqRunResult> {
  const emit = opts.onProgress ?? (() => {});
  const line = getLine(opts.lineId);
  const profile = getStqProfile(opts.lineId);

  if (!profile.isWired) {
    throw new Error(
      `${line.label} has no Submission-to-Quote configuration yet. ${profile.notes} Wired lines: property, cyber, marine_cargo.`,
    );
  }

  const { config, stamp: configStamp } = await profile.loadConfigWithStamp();
  const submissionRef =
    opts.submissionRef ??
    `SUB-${new Date().getUTCFullYear()}-${String(Date.now()).slice(-6)}`;
  const submissionId = opts.submissionId ?? null;
  const runId = randomUUID();
  const timer = new CycleTimer();
  // The process map runs alongside the timer: the timer answers how long, this
  // answers what and why.
  const trace = new ProcessRecorder();

  // The case id goes out before any work starts, so a viewer watching the run
  // can quote it while it is still going — and so a run that then fails is
  // still identifiable rather than anonymous.
  emit({
    type: "run_start",
    runId,
    submissionRef,
    lineId: opts.lineId,
    lineLabel: line.label,
    documentCount: opts.files.length,
    startedAt: new Date().toISOString(),
  });

  // Every step's turnaround, from the one place that measures it.
  trace.observe((step, elapsedMs) => {
    emit({
      type: "step_recorded",
      seq: step.seq,
      stage: step.step,
      label: step.label,
      agent: step.agent,
      kind: step.kind,
      status: step.status,
      durationMs: step.durationMs,
      elapsedMs,
      modelCalls: step.modelCalls,
      tokens: step.tokens,
      decisions: step.decisions,
      note: step.note,
    });
  });

  const sm = new SubmissionState(
    "RECEIVED",
    `Submission ${submissionRef} received with ${opts.files.length} document(s).`,
  );
  emit({ type: "state_change", state: sm.state, reason: sm.history[0].reason });

  // --- 1. Intake: classify and parse every attachment ------------------------
  emit({
    type: "stage_start",
    stage: "intake",
    label: "Document intake",
    message: `Classifying and parsing ${opts.files.length} document(s)…`,
  });

  const enrichmentFiles = opts.files.filter((f) =>
    isExternalRiskFile(f.fileName),
  );
  const documentFiles = opts.files.filter(
    (f) => !isExternalRiskFile(f.fileName),
  );

  const intake = await timer.time("intake", "Document intake", true, () =>
    ingestSubmission(documentFiles, {
      onProgress: (e) =>
        emit({
          type: "stage_complete",
          stage: "intake_file",
          label: e.fileName,
          message: e.message,
        }),
    }),
  );
  // Overrides land before anything reads the intake, so every step that
  // follows sees the underwriter's figure and none sees the one it replaced.
  const overrides = opts.overrides ?? [];
  // Every step reads schedules[0] as the schedule being priced; last year's must not be it.
  orderSchedulesCurrentFirst(intake);
  const overridesNotApplied = applyIntakeOverrides(intake, overrides);
  // Marine cargo: transits, conveyance limits, routes and stock, from the
  // declaration and the stock schedule. Before scoring, because the transit
  // and commodity scores are arithmetic over it.
  const cargo = config.cargo ? analyseCargo(intake, config) : null;

  // Declared totals are read from the raw grid, separately from the SOV parser,
  // because validation needs the broker's own figure rather than ours.
  const declaredTotals: DeclaredTotals[] = [];
  for (const f of documentFiles) {
    if (!isSpreadsheet(f.fileName, f.mimeType)) continue;
    try {
      declaredTotals.push(...(await readDeclaredTotals(f.fileName, f.buffer)));
    } catch {
      // The intake pass above already recorded this file as unreadable and
      // surfaced it; failing again here would double-report the same problem.
    }
  }

  let externalRisk: ExternalRiskData | null = null;
  for (const f of enrichmentFiles) {
    externalRisk = parseExternalRisk(f.fileName, f.buffer);
    if (externalRisk) break;
  }

  trace.record({
    step: "intake",
    status: intake.needsReview.length > 0 ? "degraded" : "ok",
    durationMs: timer.lastDurationMs("intake"),
    inputs: opts.files.map((f) => ({
      label: f.fileName,
      value: `${(f.buffer.length / 1024).toFixed(0)} KB`,
    })),
    outputs: [
      { label: "Documents classified", value: String(intake.documents.length) },
      {
        label: "Schedules parsed",
        value: `${intake.schedules.length} (${intake.schedules[0]?.summary.locationCount ?? 0} locations)`,
      },
      {
        label: "Loss runs parsed",
        value: `${intake.lossRuns.length} (${intake.lossRuns[0]?.summary.claimCount ?? 0} claims)`,
      },
      {
        label: "Survey reports parsed",
        value: String(intake.surveyReports.length),
      },
      {
        label: "Financial statements parsed",
        value: String(intake.financials.length),
      },
      {
        label: "Declared totals read",
        value: `${declaredTotals.length} summary sheet(s)`,
      },
    ],
    decisions: intake.documents.map((d) => ({
      statement: `${d.fileName} treated as ${d.kind.replace(/_/g, " ")} (${d.confidence}% confidence)`,
      basis: d.reasons.join("; "),
    })),
    note:
      intake.needsReview.length > 0
        ? `${intake.needsReview.length} document(s) need an underwriter to confirm the classification.`
        : null,
  });

  sm.transition(
    "CLASSIFIED",
    `${intake.documents.length} document(s) classified, ${intake.needsReview.length} needing review.`,
  );
  emit({
    type: "state_change",
    state: sm.state,
    reason: sm.history[sm.history.length - 1].reason,
  });
  emit({
    type: "stage_complete",
    stage: "intake",
    label: "Document intake",
    message: `${intake.documents.length} document(s) classified — ${intake.schedules.length} schedule(s), ${intake.lossRuns.length} loss run(s), ${intake.acordForms.length} application form(s)${externalRisk ? ", plus simulated enrichment data" : ""}.`,
    data: {
      documents: intake.documents,
      needsReview: intake.needsReview,
      externalRisk: externalRisk?.fileName ?? null,
    },
  });
  if (intake.needsReview.length > 0)
    timer.countHumanTouchpoint(intake.needsReview.length);

  // --- 2. Extraction ---------------------------------------------------------
  // Run here rather than inside the assessment pipeline because validation,
  // triage and the analyses all need the extracted facts, and paying for the
  // call twice would be the only alternative.
  emit({
    type: "stage_start",
    stage: "extraction",
    label: "Submission extraction",
    message:
      "Reading the submission narrative for company facts, risk factors and gaps…",
  });
  const submissionText = buildSubmissionText(intake);

  // The steps that follow — validation, exposure, loss, triage — need no model
  // at all. So an unreachable provider degrades the run rather than ending it:
  // facts are taken from the documents a parser already resolved to fields, and
  // every output says so. A workbench that shows nothing without a model is one
  // nobody can try.
  let extraction: ExtractionOutput;
  let modelAvailable = true;
  // Carried out of the try block so the step can record it. Left at 0 the
  // process map under-reported every run's token use by the whole extraction
  // call — and on a document-heavy pack that is the largest one, so the cost
  // figure was wrong in the direction that flatters.
  let extractionTokens = 0;
  const stepsNotRun: { step: string; reason: string }[] = [];

  try {
    const extractionResult = await timer.time(
      "extraction",
      "Submission extraction",
      false,
      () =>
        runAgent({
          agentName: "stq_extraction",
          systemPrompt: buildExtractionPrompt(line),
          input: submissionText,
          schema: extractionSchema,
          submissionId,
          runId,
        }),
    );
    timer.countAgentCalls(1);
    extractionTokens = extractionResult.totalTokens;
    // A source the model supplied is only worth showing if it is real. Quotes
    // that cannot be found in the submission are dropped; the fact survives
    // without one, marked unverified, because deleting a fact over a bad
    // citation loses information the underwriter needs.
    const checked = verifyKeyFactSources(
      extractionResult.output,
      submissionText,
    );
    // Fill only what the model left out from what the parsers read, so the
    // findings do not depend on which path served (see addMissingParsedFacts).
    const completed = addMissingParsedFacts(checked.extraction, intake);
    extraction = completed.extraction;
    if (checked.summary.rejected.length > 0) {
      emit({
        type: "stage_error",
        stage: "extraction",
        message: `${checked.summary.rejected.length} source quote(s) could not be found in the submission and were discarded — those facts are shown without a source rather than with an invented one: ${checked.summary.rejected
          .map((r) => r.label)
          .join(", ")}.`,
      });
    }
  } catch (err) {
    // **Every** way of not getting an answer degrades, not just an unreachable
    // host. This previously caught only ProviderUnreachableError, so a missing
    // key, an exhausted free tier, a 429 that outlived its retries or a 503
    // killed the whole run — and with the run streaming NDJSON, the caller saw
    // the connection tear with no reason attached. The deterministic half had
    // already succeeded and was thrown away with it.
    //
    // The reason a model did not answer is not the underwriter's problem and
    // never changes what the arithmetic can still establish. It is recorded
    // verbatim on stepsNotRun and the dossier carries completeness
    // "deterministic_only", so a degraded run is never mistaken for a full
    // one — which is what makes degrading safe here rather than lossy.
    modelAvailable = false;
    extraction = buildDeterministicExtraction(intake);
    const reason = (err instanceof Error ? err.message : String(err)).split(
      "\n",
    )[0];
    stepsNotRun.push(
      {
        step: "extraction",
        reason: `${reason} Facts were read from parsed document fields instead; nothing was inferred from prose.`,
      },
      { step: "appetite_and_pricing", reason: reason },
      { step: "broker_query_and_memo", reason: reason },
    );
    emit({
      type: "stage_error",
      stage: "extraction",
      message: `${err instanceof Error ? err.message : String(err)}\n\nContinuing with the deterministic steps only — document parsing, validation, exposure, loss and triage all run without a model.`,
    });
  }

  sm.transition(
    "EXTRACTED",
    modelAvailable
      ? `${extraction.key_facts.length} key fact(s) extracted at confidence ${extraction.extraction_confidence}/100.`
      : `${extraction.key_facts.length} key fact(s) read from parsed document fields (no model available) at confidence ${extraction.extraction_confidence}/100.`,
  );
  emit({
    type: "state_change",
    state: sm.state,
    reason: sm.history[sm.history.length - 1].reason,
  });
  emit({
    type: "stage_complete",
    stage: "extraction",
    label: "Submission extraction",
    message: modelAvailable
      ? `${extraction.key_facts.length} key fact(s), ${extraction.missing_info.length} item(s) of information outstanding — confidence ${extraction.extraction_confidence}/100.`
      : `${extraction.key_facts.length} key fact(s) read directly from parsed document fields — confidence ${extraction.extraction_confidence}/100, because no prose was interpreted.`,
    data: extraction,
  });

  trace.record({
    step: "extraction",
    status: modelAvailable ? "ok" : "degraded",
    durationMs: timer.lastDurationMs("extraction"),
    modelCalls: modelAvailable ? 1 : 0,
    tokens: extractionTokens,
    inputs: [
      {
        label: "Submission text",
        value: `${submissionText.length.toLocaleString("en-GB")} characters`,
        source: "narrative documents plus parsed totals",
      },
    ],
    outputs: [
      {
        label: "Applicant",
        value: extraction.applicant_name ?? "not identified",
      },
      { label: "Key facts", value: String(extraction.key_facts.length) },
      {
        label: "Facts with a verified source",
        value: String(
          extraction.key_facts.filter((f) => !!f.source_quote).length,
        ),
      },
      {
        label: "Information outstanding",
        value: String(extraction.missing_info.length),
      },
      {
        label: "Extraction confidence",
        value: `${extraction.extraction_confidence}/100`,
      },
    ],
    decisions: modelAvailable
      ? []
      : [
          {
            statement:
              "Facts read from parsed document fields instead of prose",
            basis:
              "no language model was reachable; prose-only facts are reported as undetermined rather than guessed",
          },
        ],
    note: modelAvailable ? null : "Degraded: deterministic extraction.",
  });

  const revenueOverride = overriddenRevenue(overrides);
  if (revenueOverride) extraction.annual_revenue = revenueOverride;

  const ctx: StqContext = {
    line,
    config,
    profile,
    intake,
    declaredTotals,
    externalRisk,
    extraction,
    submissionText,
    cargo,
  };

  // --- 3. Validation, exposure and loss, in parallel -------------------------
  // None of the three reads another's output; all three read the same parsed
  // intake. Running them in sequence would add nothing but wall-clock time.
  emit({
    type: "stage_start",
    stage: "analysis",
    label: "Validation, exposure and loss analysis",
    message:
      "Reconciling the pack, analysing accumulation, analysing the loss record and running compliance checks — in parallel…",
  });

  const [validation, exposure, loss, reconciliation] = await Promise.all([
    timer.time("validation", "Cross-document validation", true, () =>
      runValidation(ctx),
    ),
    timer.time("exposure_analysis", "Exposure analysis", true, () =>
      runExposureAnalysis(ctx),
    ),
    timer.time("loss_analysis", "Loss analysis", true, () =>
      runLossAnalysis(ctx),
    ),
    // Reads the same parsed intake as the other three and none of theirs — the
    // same "no dependency" test that put validation, exposure and loss in this
    // batch in the first place.
    timer.time("reconciliation", "Submission truth reconciliation", true, () =>
      runReconciliation(ctx),
    ),
  ]);

  emit({
    type: "stage_complete",
    stage: "validation",
    label: "Cross-document validation",
    message: `${validation.verdict} — ${validation.counts.critical} critical, ${validation.counts.major} major, ${validation.counts.minor} minor finding(s); data quality ${validation.dataQualityScore}/100.`,
    data: validation,
  });
  emit({
    type: "stage_complete",
    stage: "exposure_analysis",
    label: "Exposure analysis",
    message: exposure.available
      ? `${exposure.locationCount} location(s), total insured value ${exposure.totalTiv.toLocaleString("en-GB")}${exposure.topFiveConcentrationPct != null ? `, ${exposure.topFiveConcentrationPct}% in the top five` : ""}.`
      : (exposure.unavailableReason ?? "Exposure analysis unavailable."),
    data: exposure,
  });
  emit({
    type: "stage_complete",
    stage: "loss_analysis",
    label: "Loss analysis",
    message: loss.available
      ? `${loss.claimCount} claim(s) over ${loss.yearsCovered.length} year(s), total incurred ${loss.totalIncurred.toLocaleString("en-GB")}${loss.topThreeSharePct != null ? `, ${loss.topThreeSharePct}% in the three largest` : ""}.`
      : (loss.unavailableReason ?? "Loss analysis unavailable."),
    data: loss,
  });
  emit({
    type: "stage_complete",
    stage: "reconciliation",
    label: "Submission truth reconciliation",
    message:
      reconciliation.fields.length === 0
        ? "No critical field had a second source to reconcile against."
        : `${reconciliation.fields.length} field(s) reconciled — ${reconciliation.conflictCount} conflict(s) between sources.`,
    data: reconciliation,
  });
  trace.record({
    step: "reconciliation",
    status: reconciliation.conflictCount > 0 ? "degraded" : "ok",
    durationMs: timer.lastDurationMs("reconciliation"),
    inputs: reconciliation.fields.map((f) => ({
      label: f.field,
      value: `${f.sources.length} source(s)`,
    })),
    outputs: reconciliation.fields.map((f) => ({
      label: f.field,
      value: f.reconciledValue,
      source: f.reconciledSource.document,
    })),
    decisions: reconciliation.fields
      .filter((f) => f.conflict)
      .map((f) => ({ statement: `${f.field}: sources disagree`, basis: f.reason })),
    note:
      reconciliation.fields.length === 0
        ? "No critical field carried a second source to check."
        : reconciliation.conflictCount === 0
          ? "Every reconciled field's sources agree."
          : null,
  });

  // COPE reads exposure.ts's own sector/flood output, so it runs once that has
  // resolved rather than inside the batch above — the same reason triage waits
  // for validation: a step that reads another's output is not independent of
  // it, whatever else happens to be fast.
  const cope = await timer.time("cope", "COPE profile", true, () => runCope(ctx, exposure));
  emit({
    type: "stage_complete",
    stage: "cope",
    label: "COPE profile",
    message: cope.available
      ? `${cope.locations.length} location(s) profiled — ${cope.account.constructionMix.length} construction type(s), ${cope.account.occupancyMix.length} occupancy type(s).`
      : (cope.unavailableReason ?? "COPE profile unavailable."),
    data: cope,
  });
  trace.record({
    step: "cope",
    status: cope.available ? "ok" : "skipped",
    durationMs: timer.lastDurationMs("cope"),
    inputs: [
      { label: "Locations", value: String(cope.locations.length) },
      { label: "Total TIV", value: cope.account.exposureSummary.totalTiv.toLocaleString("en-GB") },
    ],
    outputs: cope.available
      ? [
          { label: "Construction mix", value: cope.account.constructionMix.map((c) => `${c.name}`).join(", ") },
          { label: "Occupancy mix", value: cope.account.occupancyMix.map((c) => `${c.name}`).join(", ") },
          {
            label: "Sprinklered",
            value: cope.account.protectionSummary.sprinkleredPct != null ? `${cope.account.protectionSummary.sprinkleredPct}%` : "unknown",
          },
        ]
      : [],
    decisions: [],
    note: cope.available ? null : cope.unavailableReason,
  });

  // An incomplete pack is a state, not a failure: the assessment still runs, so
  // the underwriter sees what can be said now rather than nothing until the
  // broker replies.
  if (validation.verdict !== "Complete") {
    sm.transition("INCOMPLETE", `Validation verdict: ${validation.verdict}.`);
    emit({
      type: "state_change",
      state: sm.state,
      reason: sm.history[sm.history.length - 1].reason,
    });
    timer.countHumanTouchpoint();
  }
  sm.transition(
    "VALIDATED",
    `Validation complete — data quality ${validation.dataQualityScore}/100.`,
  );
  emit({
    type: "state_change",
    state: sm.state,
    reason: sm.history[sm.history.length - 1].reason,
  });

  // --- 3a. Enrichment --------------------------------------------------------
  // What we know that the broker did not send: our own prior decisions, facts
  // parsed out of the pack, and the simulated peril file. Each fact carries its
  // source kind, because a rating from a shipped file and one from a modelling
  // service look identical on screen.
  emit({
    type: "stage_start",
    stage: "enrichment",
    label: "Enrichment",
    message:
      "Checking our own book and drawing the facts parsed from the pack together…",
  });
  const internalHistory = await loadInternalHistory({
    applicantName: extraction.applicant_name,
    productLine: line.id,
    excludeId: submissionId,
  });
  const enrichment = await timer.time("enrichment", "Enrichment", true, () =>
    runEnrichment(ctx, internalHistory),
  );
  emit({
    type: "stage_complete",
    stage: "enrichment",
    label: "Enrichment",
    message: `${enrichment.facts.length} enriched fact(s) — ${enrichment.counts.internal_book} from our book, ${enrichment.counts.submission_document} from the pack, ${enrichment.counts.simulated_file} simulated${enrichment.noLiveExternalData ? ". No live external service was called." : "."}`,
    data: enrichment,
  });

  trace.record({
    step: "enrichment",
    status: "ok",
    durationMs: timer.lastDurationMs("enrichment"),
    inputs: [
      {
        label: "Applicant",
        value: extraction.applicant_name ?? "not identified",
      },
      {
        label: "Parsed documents",
        value: `${ctx.intake?.surveyReports.length ?? 0} survey(s), ${ctx.intake?.financials.length ?? 0} financial statement(s)`,
      },
      {
        label: "Supplied peril data",
        value: ctx.externalRisk ? ctx.externalRisk.fileName : "none",
      },
    ],
    outputs: enrichment.facts.map((f) => ({
      label: f.label,
      value: f.value,
      source: `${f.source}${f.simulated ? " — SIMULATED" : ""}`,
    })),
    decisions: enrichment.noLiveExternalData
      ? [
          {
            statement: "No externally verified data was added",
            basis:
              "no live data service is integrated; everything came from our book, the pack, or a simulated file",
          },
        ]
      : [],
  });

  // --- 3b. Compliance --------------------------------------------------------
  // Runs on the parsed pack. The authority check needs a premium, which only
  // exists after pricing, so compliance is computed again below once it does —
  // cheap, deterministic, and it keeps the dossier's authority line truthful
  // rather than reporting on a premium that had not been calculated yet.
  emit({
    type: "stage_start",
    stage: "compliance",
    label: "Compliance checks",
    message:
      "Screening the insured against the UK Sanctions List and testing territory, authority and disclosure…",
  });
  let compliance = await timer.time(
    "compliance",
    "Compliance checks",
    true,
    () =>
      runCompliance(ctx, {
        totalTiv: exposure.available ? exposure.totalTiv : null,
      }),
  );
  emit({
    type: "stage_complete",
    stage: "compliance",
    label: "Compliance checks",
    message: `${compliance.overall}${compliance.incomplete ? " — one or more checks could not run" : ""}: ${compliance.checks.map((c) => `${c.id} ${c.status}`).join(", ")}.`,
    data: compliance,
  });

  trace.record({
    step: "compliance",
    status: compliance.incomplete ? "degraded" : "ok",
    durationMs: timer.lastDurationMs("compliance"),
    inputs: [
      {
        label: "Insured screened",
        value: extraction.applicant_name ?? "not identified",
      },
      {
        label: "Locations tested",
        value: String(ctx.intake?.schedules[0]?.summary.locationCount ?? 0),
      },
      {
        label: "Restricted territories",
        value: ctx.config.compliance.restrictedCountries.join(", "),
      },
    ],
    outputs: compliance.checks.map((c) => ({
      label: c.id,
      value: c.status,
      source: c.source,
    })),
    // The check's full text, not its code. "C001 NOT_RUN" tells a reader
    // nothing they can act on, and this statement is what the process map, the
    // live run stream and the plain-English overview all render.
    decisions: compliance.checks.map((c) => ({
      statement: `${c.status}: ${c.description}`,
      basis: c.detail,
    })),
    note: compliance.incomplete
      ? "A check that did not run cannot clear the risk, so the overall result is not a pass."
      : null,
  });

  trace.record({
    step: "validation",
    status: validation.verdict === "Complete" ? "ok" : "degraded",
    durationMs: timer.lastDurationMs("validation"),
    inputs: [
      {
        label: "Declared totals",
        value: `${declaredTotals.length} summary sheet(s)`,
        source: "broker's own figures",
      },
      {
        label: "Computed totals",
        value: "from the parsed rows",
        source: "our parsers",
      },
      {
        label: "Required documents",
        value: ctx.config.requiredDocuments.map((d) => d.label).join(", "),
      },
    ],
    outputs: [
      { label: "Verdict", value: validation.verdict },
      { label: "Data quality", value: `${validation.dataQualityScore}/100` },
      {
        label: "Failing checks",
        value: `${validation.counts.critical} critical, ${validation.counts.major} major, ${validation.counts.minor} minor`,
      },
      { label: "Checks passed", value: String(validation.counts.passed) },
    ],
    decisions: validation.findings
      .filter((f) => f.status === "fail")
      .map((f) => ({
        statement: `${f.severity} finding: ${f.rule_text}`,
        basis: f.detail,
      })),
  });

  trace.record({
    step: "exposure_analysis",
    status: exposure.available ? "ok" : "skipped",
    durationMs: timer.lastDurationMs("exposure_analysis"),
    inputs: [
      {
        label: "Location rows",
        value: String(ctx.intake?.schedules[0]?.summary.locationCount ?? 0),
        source: ctx.intake?.schedules[0]?.fileName,
      },
    ],
    outputs: exposure.available
      ? [
          {
            label: "Total insured value",
            value: exposure.totalTiv.toLocaleString("en-GB"),
          },
          {
            label: "Top-five concentration",
            value: `${exposure.topFiveConcentrationPct ?? 0}%`,
          },
          {
            label: "Regions",
            value: exposure.byRegion
              .map((r) => `${r.region} ${r.sharePct}%`)
              .join(", "),
          },
        ]
      : [],
    decisions: exposure.insights
      .filter((i) => i.kind === "concern")
      .map((i) => ({
        statement: i.statement,
        basis:
          i.evidence.map((e) => `${e.document} · ${e.locator}`).join("; ") ||
          "computed from the schedule",
      })),
    note: exposure.available ? null : exposure.unavailableReason,
  });

  trace.record({
    step: "loss_analysis",
    status: loss.available ? "ok" : "skipped",
    durationMs: timer.lastDurationMs("loss_analysis"),
    inputs: [
      {
        label: "Claim rows",
        value: String(ctx.intake?.lossRuns[0]?.summary.claimCount ?? 0),
        source: ctx.intake?.lossRuns[0]?.fileName,
      },
    ],
    outputs: loss.available
      ? [
          {
            label: "Total incurred",
            value: loss.totalIncurred.toLocaleString("en-GB"),
          },
          {
            label: "Frequency",
            value: `${(loss.frequencyPerYear ?? 0).toFixed(1)}/year`,
          },
          {
            label: "Severity concentration",
            value: `${loss.topThreeSharePct ?? 0}% in the three largest`,
          },
          { label: "Trend", value: loss.trend.direction },
        ]
      : [],
    decisions: loss.insights
      .filter((i) => i.kind === "concern")
      .map((i) => ({
        statement: i.statement,
        basis:
          i.evidence.map((e) => `${e.document} · ${e.locator}`).join("; ") ||
          "computed from the loss run",
      })),
    note: loss.available ? null : loss.unavailableReason,
  });

  // --- 4. Triage -------------------------------------------------------------
  emit({
    type: "stage_start",
    stage: "triage",
    label: "Triage and complexity",
    message:
      "Scoring complexity across six weighted components to set the handling band…",
  });
  const triage = await timer.time("triage", "Triage and complexity", true, () =>
    runTriage(ctx, validation),
  );
  sm.transition(
    "TRIAGED",
    `Complexity ${triage.complexityScore}/100 → ${triage.band} (${triage.autonomy}).`,
  );
  emit({
    type: "state_change",
    state: sm.state,
    reason: sm.history[sm.history.length - 1].reason,
  });
  emit({
    type: "stage_complete",
    stage: "triage",
    label: "Triage and complexity",
    message: `Complexity ${triage.complexityScore}/100 → ${triage.band}: ${triage.autonomy}.`,
    data: triage,
  });

  trace.record({
    step: "triage",
    status: "ok",
    durationMs: timer.lastDurationMs("triage"),
    inputs: triage.components.map((c) => ({
      label: c.label,
      value: `${c.score}/100 at weight ${Math.round(c.weight * 100)}%`,
    })),
    outputs: [
      { label: "Complexity", value: `${triage.complexityScore}/100` },
      { label: "Band", value: `${triage.band} — ${triage.autonomy}` },
      {
        label: "Thresholds in force",
        value: `GREEN ≤${triage.bands.green}, AMBER ≤${triage.bands.amber}`,
      },
    ],
    decisions: [
      {
        statement: `Handling band ${triage.band} (${triage.autonomy})`,
        basis: `weighted score ${triage.complexityScore} against thresholds GREEN ≤${triage.bands.green}, AMBER ≤${triage.bands.amber}. Drivers: ${triage.drivers.join(" | ")}`,
      },
    ],
  });

  // --- 5. Assessment — UC4's existing agent pipeline --------------------------
  // Skipped entirely without a model: risk scoring, appetite, pricing, routing
  // and the memo are all model-driven, and there is no honest deterministic
  // stand-in for an appetite position.
  let assessment: PipelineResult | null = null;
  if (modelAvailable) {
    // The same degradation as extraction, for the same reason. A free tier that
    // has enough quota left for the extraction call and not for the eight
    // scoring calls after it is the ordinary case, not an edge one — and
    // before this, it threw away a run whose parsing, validation, exposure,
    // loss and triage had all already succeeded.
    try {
      emit({
        type: "stage_start",
        stage: "assessment",
        label: "Risk assessment, appetite and pricing",
        message:
          "Running the underwriting assessment: evidence, risk scoring, appetite, pricing, routing and memo…",
      });
      assessment = await timer.time(
        "assessment",
        "Risk assessment, appetite and pricing",
        false,
        () =>
          runSubmissionPipeline(
            line,
            submissionText,
            submissionId,
            (e) => {
              if (e.type === "stage_error")
                emit({
                  type: "stage_error",
                  stage: e.agent,
                  message: e.message,
                });
              else
                emit({
                  type: e.type,
                  stage: e.agent,
                  label: e.label,
                  message: e.message,
                  data: "data" in e ? e.data : undefined,
                });
            },
            [],
            // The extraction is already paid for above; handing it in stops the
            // assessment re-running Agent 1 on the same text.
            extraction,
            intake,
            // Built from this layer's own analyses, which already computed every
            // figure the anchors need — including the catastrophe share, which
            // depends on the profile's region list and nothing upstream knows.
            buildAnchorInputs(ctx, exposure, loss, profile.catRegions ?? [], cargo),
          ),
      );
      timer.countAgentCalls(
        assessment.agentMetrics.filter((m) => m.tokens > 0).length,
      );

      sm.transition(
        "ASSESSED",
        `Appetite decision ${assessment.appetiteDecision} at composite ${assessment.compositeScore}/100.`,
      );
      emit({
        type: "state_change",
        state: sm.state,
        reason: sm.history[sm.history.length - 1].reason,
      });
      sm.transition(
        "PRICED",
        `Indicative premium ${assessment.pricing.suggested_premium_expected.toLocaleString("en-GB")}.`,
      );
      emit({
        type: "state_change",
        state: sm.state,
        reason: sm.history[sm.history.length - 1].reason,
      });
      emit({
        type: "stage_complete",
        stage: "assessment",
        label: "Risk assessment, appetite and pricing",
        message: `${assessment.appetiteDecision} at composite ${assessment.compositeScore}/100; indicative premium ${assessment.pricing.suggested_premium_expected.toLocaleString("en-GB")}.`,
        data: {
          appetiteDecision: assessment.appetiteDecision,
          compositeScore: assessment.compositeScore,
          pricing: assessment.pricing,
          stq: assessment.stq,
          routing: assessment.routing,
        },
      });
    } catch (err) {
      const reason = (err instanceof Error ? err.message : String(err)).split(
        "\n",
      )[0];
      modelAvailable = false;
      assessment = null;
      stepsNotRun.push(
        { step: "appetite_and_pricing", reason },
        { step: "broker_query_and_memo", reason },
      );
      emit({
        type: "stage_error",
        stage: "assessment",
        message: `${err instanceof Error ? err.message : String(err)}\n\nThe extraction had already run, so the dossier keeps every deterministic finding; it carries no appetite position, price, routing or memo, and says so.`,
      });
      emit({
        type: "stage_complete",
        stage: "assessment",
        label: "Risk assessment, appetite and pricing",
        message:
          "Stopped part-way — no appetite position, price, routing or memo. Everything that does not need a model is below.",
      });
    }
  } else {
    emit({
      type: "stage_complete",
      stage: "assessment",
      label: "Risk assessment, appetite and pricing",
      message:
        "Skipped — appetite, pricing, routing and the memo all need a language model. The dossier below covers everything that does not.",
    });
  }

  if (assessment) {
    trace.record({
      step: "assessment",
      status: "ok",
      durationMs: timer.lastDurationMs("assessment"),
      modelCalls: assessment.agentMetrics.filter((m) => m.tokens > 0).length,
      tokens: assessment.totalTokens,
      inputs: [
        {
          label: "Extraction",
          value: `${extraction.key_facts.length} key fact(s)`,
        },
        {
          label: "Parsed attachments",
          value: "loss totals and schedule totals, given as authoritative",
        },
        {
          label: "Appetite guidelines",
          value: `${line.label} guidelines document`,
          source: "config",
        },
      ],
      outputs: [
        { label: "Composite score", value: `${assessment.compositeScore}/100` },
        { label: "Appetite decision", value: assessment.appetiteDecision },
        {
          label: "Indicative premium",
          value:
            assessment.pricing.suggested_premium_expected.toLocaleString(
              "en-GB",
            ),
        },
        {
          label: "Straight-through quote",
          value: assessment.stq.stq_eligible
            ? "eligible"
            : `not eligible (${assessment.stq.failed_criteria.map((c) => c.code).join(", ")})`,
        },
        {
          label: "Routed to",
          value: `${assessment.routing.targetLabel} (${assessment.routing.priority})`,
        },
      ],
      decisions: [
        ...assessment.scoreAnchors.anchored.map((a) => ({
          statement: `${line.dimensions[a.dimension]?.label ?? a.dimension} scored ${a.score}/100 by code (model had said ${a.modelScore})`,
          basis: a.basis,
        })),
        ...assessment.scoreAnchors.notAnchored.map((n) => ({
          statement: `${line.dimensions[n.dimension]?.label ?? n.dimension} left to the model`,
          basis: n.reason,
        })),
        {
          statement: `Appetite decision ${assessment.appetiteDecision}`,
          basis: `${assessment.decisionRationale}${assessment.triggeredAdRules.length > 0 ? ` Auto-decline rule(s): ${assessment.triggeredAdRules.join(", ")}.` : ""} Threshold arithmetic is in code, not the model.`,
        },
        ...assessment.stq.failed_criteria.map((c) => ({
          statement: `Auto-quote blocked: ${c.description}`,
          basis: c.reason,
        })),
      ],
    });
  } else {
    trace.skip(
      "assessment",
      stepsNotRun.find((s) => s.step === "appetite_and_pricing")?.reason ??
        "No language model was reachable.",
    );
  }

  // Authority depends on the premium, so the check is redone now that one
  // exists. Deterministic, so re-running it cannot change anything else.
  if (assessment) {
    compliance = runCompliance(ctx, {
      indicativePremium: assessment.pricing.suggested_premium_expected,
      totalTiv: exposure.available ? exposure.totalTiv : null,
    });
  }

  // --- 6. Dossier and quote --------------------------------------------------
  emit({
    type: "stage_start",
    stage: "dossier",
    label: "Underwriter Risk Dossier",
    message: "Assembling the decision view from every step above…",
  });

  // The underwriter reviewing the dossier is the human touchpoint the target
  // operating model requires, so it is counted before the clock is read.
  timer.countHumanTouchpoint();
  // Observations an underwriter has recorded for this line replace the shipped
  // assumption automatically — a baseline someone measured should not need to be
  // passed in by hand on every run to be used.
  const observed =
    opts.observedBaseline ?? (await loadObservedBaseline(opts.lineId));
  const baseline = mergeBaseline(config, observed);
  // Accelerated means this submission needed no human preparation: low
  // complexity, a pack that holds together, compliance clear and a quote
  // available. It is the numerator of the straight-through rate.
  const acceleratedPath =
    triage.band === "GREEN" &&
    validation.verdict === "Complete" &&
    compliance.overall === "PASS" &&
    assessment?.stq.stq_eligible === true;
  const cycleTime = timer.finish(baseline, { acceleratedPath });

  sm.transition(
    "DOSSIER_READY",
    modelAvailable
      ? "Risk dossier assembled and ready for underwriter review."
      : "Partial dossier assembled from the deterministic steps; no appetite position was reached.",
  );
  emit({
    type: "state_change",
    state: sm.state,
    reason: sm.history[sm.history.length - 1].reason,
  });

  trace.record({
    step: "dossier",
    status: modelAvailable ? "ok" : "degraded",
    durationMs: 0,
    inputs: [
      { label: "Validation", value: validation.verdict },
      {
        label: "Triage",
        value: `${triage.complexityScore}/100 ${triage.band}`,
      },
      { label: "Compliance", value: compliance.overall },
      {
        label: "Appetite",
        value: assessment?.appetiteDecision ?? "not assessed",
      },
    ],
    outputs: [
      {
        label: "Dossier",
        value: modelAvailable ? "complete" : "deterministic_only",
      },
    ],
    decisions: [],
    note: modelAvailable
      ? null
      : "Partial: no appetite position, price, routing or memo.",
  });
  const processMap = trace.finish();

  const dossier = buildDossier({
    ctx,
    submissionRef,
    state: sm.state,
    assessment,
    stepsNotRun,
    validation,
    reconciliation,
    cope,
    triage,
    exposure,
    loss,
    compliance,
    enrichment,
    cycleTime,
    processMap,
    stateHistory: sm.history,
  });
  dossier.configStamp = configStamp;
  dossier.documents = intake.documents.map((d) => ({ fileName: d.fileName, kind: d.kind, reasons: d.reasons }));
  dossier.unreadableDocuments = intake.unreadable;
  dossier.overrides = { applied: overrides, notApplied: overridesNotApplied };
  dossier.fieldsRead = buildFieldsRead(intake, dossier.reconciliation, overrides);
  if (cargo) dossier.cargo = cargo;
  // Built last: it reads the dossier the rest of the run produced, never the documents.
  dossier.ontology = buildOntology(dossier, config);
  dossier.renewal = buildRenewalChange(intake, { requestedPd: dossier.exposure.available ? dossier.exposure.totalTiv : null, inception: dossier.executiveSummary.effectiveDate, flagPct: config.renewal?.flagPct ?? RENEWAL_FLAG_PCT });
  dossier.financialSummary = summariseFinancials(intake);
  // Last, because it reads our technical price and the COPE flood share.
  // A slip on a line with no London-market settings is said, not analysed
  // against another line's limits.
  if (intake.slips[0]) {
    if (config.londonMarket) dossier.londonMarket = analyseFollowLine(intake.slips[0], dossier, config.londonMarket);
    else dossier.londonMarketNotRun = `A slip (${intake.slips[0].fileName}) was received, but this line has no London-market settings, so no line was suggested. Set them in Admin Studio.`;
  }
  const quote = buildQuotePackage({ ctx, dossier, assessment });

  emit({
    type: "stage_complete",
    stage: "dossier",
    label: "Underwriter Risk Dossier",
    message: `Dossier ready — recommendation: ${dossier.executiveSummary.recommendation}`,
    data: {
      recommendation: dossier.executiveSummary.recommendation,
      quoteStatus: quote.status,
    },
  });

  return {
    submissionRef,
    runId,
    processMapText: renderProcessMap(processMap, submissionRef),
    dossier,
    quote,
    assessment,
    intake,
  };
}

/**
 * The text the agents read. Tabular documents are deliberately excluded: their
 * figures reach the agents as computed totals through the intake object, and
 * putting two hundred schedule rows into the prompt would both swamp it and
 * invite the model to do arithmetic that has already been done in code.
 */
function buildSubmissionText(intake: SubmissionIntake): string {
  const parts: string[] = [intake.narrativeText];

  for (const sov of intake.schedules) {
    const s = sov.summary;
    parts.push(
      [
        `--- ${sov.fileName} (schedule of values, parsed) ---`,
        `Locations: ${s.locationCount}`,
        `Total insured value: ${s.totalTiv.toLocaleString("en-GB")}`,
        s.largestLocation
          ? `Largest location: ${s.largestLocation.address ?? s.largestLocation.ref ?? "unknown"} at ${s.largestLocation.tiv.toLocaleString("en-GB")}`
          : "",
        s.topFiveConcentrationPct != null
          ? `Top five locations hold ${s.topFiveConcentrationPct}% of total insured value`
          : "",
        `Sprinklered: ${s.sprinkleredCount}; unsprinklered: ${s.unsprinkleredCount}; not stated: ${s.sprinklerUnknownCount}`,
      ]
        .filter(Boolean)
        .join("\n"),
    );
  }

  for (const lr of intake.lossRuns) {
    const s = lr.summary;
    parts.push(
      [
        `--- ${lr.fileName} (loss run, parsed) ---`,
        `Claims: ${s.claimCount} over ${s.years.join(", ")}`,
        `Total incurred: ${s.totalIncurred.toLocaleString("en-GB")} (paid ${s.totalPaid.toLocaleString("en-GB")}, outstanding ${s.totalReserve.toLocaleString("en-GB")})`,
        s.largestLoss
          ? `Largest loss: ${s.largestLoss.amount.toLocaleString("en-GB")} — ${s.largestLoss.description ?? s.largestLoss.claimRef ?? "no description"}`
          : "",
        `Open claims: ${s.openCount}`,
      ]
        .filter(Boolean)
        .join("\n"),
    );
  }

  return parts.filter((p) => p && p.trim().length > 0).join("\n\n");
}

/**
 * The figures the anchored scores are computed from, taken from analyses this
 * layer already ran. A dimension whose input is absent is left out, and the
 * anchoring reports it as not anchored rather than scoring it from nothing.
 */
function buildAnchorInputs(
  ctx: StqContext,
  exposure: ExposureAnalysis,
  loss: LossAnalysis,
  catRegions: string[],
  cargo: import("./cargo").CargoAnalysis | null = null,
): AnchorInputs {
  const inputs: AnchorInputs = {};
  if (cargo?.available) {
    const lanes = cargo.transits;
    const sendingsWhere = (pred: (t: (typeof lanes)[number]) => boolean) => lanes.filter(pred).reduce((n, t) => n + (t.annualSendings ?? 0), 0);
    inputs.cargo = {
      annualSendings: cargo.totals.annualSendings,
      theftAttractiveSendings: sendingsWhere((t) => t.theftAttractive),
      poorPackingSendings: sendingsWhere((t) => t.poorPacking),
      transits: cargo.totals.transits,
      overLimitTransits: cargo.transits.filter((t) => t.overLimit).length,
    };
  }

  if (loss.available) {
    const direction = loss.trend.direction;
    inputs.loss = {
      claimCount: loss.claimCount,
      yearsCovered: Math.max(1, loss.yearsCovered.length),
      frequencyPerYear: loss.frequencyPerYear,
      totalIncurred: loss.totalIncurred,
      tiv: exposure.available ? exposure.totalTiv : null,
      largestLossSharePct: loss.largestLossSharePct,
      openCount: loss.openCount,
      trend:
        direction === "deteriorating"
          ? "worsening"
          : direction === "improving"
            ? "improving"
            : direction === "stable"
              ? "stable"
              : "insufficient_data",
    };
  }

  // Sprinkler counts come from the parsed schedules' own summaries — the
  // exposure analysis is about value, not protection. Summed across schedules
  // for a pack that split its locations over more than one file.
  const schedules = ctx.intake?.schedules ?? [];
  if (schedules.length > 0) {
    const totals = schedules.reduce(
      (acc, sov) => ({
        locationCount: acc.locationCount + sov.summary.locationCount,
        sprinkleredCount: acc.sprinkleredCount + sov.summary.sprinkleredCount,
        unsprinkleredCount:
          acc.unsprinkleredCount + sov.summary.unsprinkleredCount,
        sprinklerUnknownCount:
          acc.sprinklerUnknownCount + sov.summary.sprinklerUnknownCount,
      }),
      {
        locationCount: 0,
        sprinkleredCount: 0,
        unsprinkleredCount: 0,
        sprinklerUnknownCount: 0,
      },
    );
    if (totals.locationCount > 0) inputs.protection = totals;
    inputs.schedule = {
      locations: schedules.flatMap((sov) =>
        sov.locations.map((l) => ({
          construction: l.construction,
          occupancy: l.occupancy,
          tiv: l.tiv,
        })),
      ),
    };
  }

  if (
    exposure.available &&
    exposure.locationCount > 0 &&
    catRegions.length > 0
  ) {
    const catTiv = exposure.byRegion
      .filter((r) => catRegions.includes(r.region))
      .reduce((n, r) => n + r.tiv, 0);
    inputs.cat = { totalTiv: exposure.totalTiv, catTiv, catRegions };
  }
  return inputs;
}
