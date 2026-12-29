import type { RiskDossier, QuotePackage, ProcessStep } from "./types";
import { buildRunNarrative, type RunNarrative } from "./run-narrative";

/**
 * One transaction, as the ledger and the dossier screen read it.
 *
 * A run is the unit an auditor backtracks: which submission, what the pipeline
 * decided, which step produced that decision, what went into the step and what
 * came out, what it cost in time and model calls, and what a human then did
 * about it. All of that is already recorded — this view is the single shape the
 * UI reads it in, so a saved run and a live sample render through identical
 * code and cannot drift apart.
 *
 * `source` is on the view because it is the difference between a record and a
 * demonstration. A live sample has no row, no audit trail and no permanence;
 * presenting it as a transaction record would be exactly the kind of quiet
 * fabrication the rest of this codebase is built to prevent.
 */

export type RunSource =
  /** A row in uw_stq_runs. Has an audit trail and survives a restart. */
  | "saved"
  /** Computed on request from the shipped pack. Nothing is written. */
  | "live-sample";

export interface AuditEntry {
  id: number;
  createdAt: string;
  agentName: string | null;
  inputSummary: string | null;
  provider: string | null;
  model: string | null;
  promptVersion: string | null;
  durationMs: number | null;
  tokens: number | null;
  guardrailTriggered: boolean | null;
}

/** The per-transaction KPIs, computed once so the ledger and detail agree. */
export interface RunKpis {
  machineSeconds: number | null;
  agentCalls: number | null;
  humanTouchpoints: number | null;
  aiAssistedMinutes: number | null;
  baselineManualMinutes: number | null;
  baselineIsAssumption: boolean;
  reductionPct: number | null;
  submissionToTriageSeconds: number | null;
  acceleratedPath: boolean | null;
  dataQualityScore: number | null;
  complexityScore: number | null;
  stepsRun: number | null;
  stepsSkipped: number | null;
  modelCalls: number | null;
  deterministicSteps: number | null;
  parallelSavingMs: number | null;
}

export interface DecisionRecord {
  id: number;
  createdAt: string;
  decision: string;
  decidedBy: string | null;
  rationale: string | null;
  /** Computed in code by comparing the decision against the recommendation. */
  overrideFlag: boolean;
  overrideReason: string | null;
  aiRecommendation: string | null;
  amendedPremium: number | null;
}

export interface RunView {
  id: string;
  source: RunSource;
  synthetic: boolean;
  createdAt: string;
  submissionRef: string;
  productLine: string;
  state: string;
  /** Null when the run was saved before a dossier could be assembled. */
  dossier: RiskDossier | null;
  /**
   * The thirty-second read, derived from the dossier rather than written.
   * Null when there is no dossier to derive it from.
   */
  narrative: RunNarrative | null;
  quote: QuotePackage | null;
  kpis: RunKpis;
  audit: AuditEntry[];
  /** Why the audit trail looks the way it does. Never left to be inferred. */
  auditNote: string;
  /**
   * What the human did about the recommendation, newest first.
   *
   * Empty means undecided, which is a real state and not the same as agreement.
   * Nothing infers acceptance from silence: a run nobody has looked at would
   * otherwise inflate every agreement statistic in the workbench.
   */
  decisions: DecisionRecord[];
  /** Run this one supersedes, from the broker loop. */
  supersedesRunId: number | null;
}

/** Columns the ledger and the detail view both read. Kept in one place so a
 *  column added for one does not go missing from the other. */
export const RUN_COLUMNS =
  "id, created_at, run_id, submission_ref, product_line, state, state_history, " +
  "validation_verdict, data_quality_score, complexity_score, triage_band, " +
  "appetite_decision, composite_score, quote_status, total_machine_ms, agent_calls, " +
  "human_touchpoints, ai_assisted_minutes, baseline_manual_minutes, " +
  "baseline_is_assumption, reduction_pct, submission_to_triage_ms, accelerated_path, " +
  "is_synthetic, supersedes_run_id, suggested_premium_expected";

export interface StqRunRow {
  id: number;
  created_at: string;
  submission_ref: string | null;
  product_line: string;
  state: string | null;
  validation_verdict: string | null;
  data_quality_score: number | null;
  complexity_score: number | null;
  triage_band: string | null;
  appetite_decision: string | null;
  composite_score: number | null;
  quote_status: string | null;
  total_machine_ms: number | null;
  agent_calls: number | null;
  human_touchpoints: number | null;
  ai_assisted_minutes: number | null;
  baseline_manual_minutes: number | null;
  baseline_is_assumption: boolean | null;
  reduction_pct: number | null;
  submission_to_triage_ms: number | null;
  accelerated_path: boolean | null;
  is_synthetic: boolean;
  supersedes_run_id: number | null;
  // Selected by RUN_COLUMNS and missing here, so every caller reading it was
  // reaching through a type that said it did not exist.
  suggested_premium_expected: number | null;
  dossier?: RiskDossier | null;
  quote_package?: QuotePackage | null;
}

function kpisFromRow(row: StqRunRow, dossier: RiskDossier | null): RunKpis {
  const map = dossier?.processMap ?? null;
  return {
    machineSeconds: row.total_machine_ms != null ? row.total_machine_ms / 1000 : null,
    agentCalls: row.agent_calls,
    humanTouchpoints: row.human_touchpoints,
    aiAssistedMinutes: row.ai_assisted_minutes,
    baselineManualMinutes: row.baseline_manual_minutes,
    // Defaults to true. An unrecorded baseline is an unmeasured one, and the
    // safe reading of an unmeasured baseline is that somebody chose it.
    baselineIsAssumption: row.baseline_is_assumption ?? true,
    reductionPct: row.reduction_pct,
    submissionToTriageSeconds:
      row.submission_to_triage_ms != null ? row.submission_to_triage_ms / 1000 : null,
    acceleratedPath: row.accelerated_path,
    dataQualityScore: row.data_quality_score,
    complexityScore: row.complexity_score,
    stepsRun: map?.stepsRun ?? null,
    stepsSkipped: map?.stepsSkipped ?? null,
    modelCalls: map?.modelCalls ?? null,
    deterministicSteps: map?.deterministicSteps ?? null,
    parallelSavingMs: map?.parallelSavingMs ?? null,
  };
}

export function toRunView(row: StqRunRow, audit: AuditEntry[], decisions: DecisionRecord[] = []): RunView {
  const dossier = row.dossier ?? null;
  return {
    id: String(row.id),
    source: "saved",
    synthetic: row.is_synthetic,
    createdAt: row.created_at,
    submissionRef: row.submission_ref ?? `RUN-${row.id}`,
    productLine: row.product_line,
    state: row.state ?? "UNKNOWN",
    dossier,
    narrative: dossier ? buildRunNarrative(dossier) : null,
    quote: row.quote_package ?? null,
    kpis: kpisFromRow(row, dossier),
    audit,
    decisions,
    auditNote:
      audit.length > 0
        ? `${audit.length} model call(s) recorded against this run, each with the prompt version and provider that produced it.`
        : "No model calls are recorded against this run. Either no language model was configured — in which case every step shown ran deterministically — or the audit back-link migration has not been applied.",
    supersedesRunId: row.supersedes_run_id,
  };
}

/**
 * A run computed on request from the shipped pack, for a workbench with no
 * database. Marked `live-sample` throughout: nothing was written, so there is
 * nothing to backtrack to later, and the view says so rather than looking like
 * a transaction that happens to have no audit rows.
 */
export function toSampleRunView(opts: {
  dossier: RiskDossier;
  quote: QuotePackage | null;
  productLine: string;
}): RunView {
  const { dossier } = opts;
  const cycle = dossier.cycleTime;
  const map = dossier.processMap;
  return {
    id: "sample",
    source: "live-sample",
    synthetic: true,
    createdAt: dossier.generatedAt,
    submissionRef: dossier.submissionRef,
    productLine: opts.productLine,
    state: dossier.state,
    dossier,
    narrative: buildRunNarrative(dossier),
    quote: opts.quote,
    kpis: {
      machineSeconds: cycle.totalMachineMs / 1000,
      agentCalls: cycle.agentCalls,
      humanTouchpoints: cycle.humanTouchpoints,
      aiAssistedMinutes: cycle.aiAssistedMinutes,
      baselineManualMinutes: cycle.baseline.totalManualMinutes,
      baselineIsAssumption: cycle.baseline.isAssumption,
      reductionPct: cycle.reductionPct,
      submissionToTriageSeconds: cycle.processKpis.submissionToTriageMs / 1000,
      acceleratedPath: cycle.processKpis.acceleratedPath,
      dataQualityScore: dossier.validation.dataQualityScore,
      complexityScore: dossier.triage.complexityScore,
      stepsRun: map.stepsRun,
      stepsSkipped: map.stepsSkipped,
      modelCalls: map.modelCalls,
      deterministicSteps: map.deterministicSteps,
      parallelSavingMs: map.parallelSavingMs,
    },
    audit: [],
    decisions: [],
    auditNote:
      "This run was computed on request and not saved, so it has no audit trail and cannot be backtracked to later. Configure a database to keep transaction records.",
    supersedesRunId: null,
  };
}

/** A step's headline, for the ledger's expanded row. */
export function stepHeadline(step: ProcessStep): string {
  if (step.status === "skipped") return step.note ?? "Skipped.";
  const first = step.decisions[0];
  return first ? `${first.statement} (${first.basis})` : step.purpose;
}
