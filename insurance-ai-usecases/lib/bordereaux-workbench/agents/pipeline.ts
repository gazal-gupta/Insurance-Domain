import fs from "node:fs";
import { randomUUID } from "node:crypto";
import type { BinderTerm, FileDecision, Finding } from "../binders/types";
import { readBinderPdf } from "../ingest/binder-pdf";
import { AGENTS } from "./registry";
import { extractBinderTerms, type BinderExtractionResult } from "./agent1-binder-terms";
import { mapRemainingColumns, type AgentMappingResult } from "./agent3-column-mapper";
import { computeMetrics, interpretMetrics, type CoverholderResult } from "./agent9-coverholder";
import { draftAuditPack, type AuditPackResult } from "./agent10-audit-pack";
import { runDeterministicPipeline, decide, type DeterministicRunResult } from "./deterministic-pipeline";
import { mapColumns, normaliseRows } from "./mapping";
import { resetFindingIds } from "./findings";
import { validateRows } from "./agent4-row-validator";
import { checkBinderCompliance, screenExcludedTrades } from "./agent5-binder-compliance";
import { accumulate } from "./agent6-accumulation";
import { screen } from "./agent7-screening";
import { reconcile } from "./agent8-reconciliation";
import type { Invoke } from "../llm";
import { profileWorkbook } from "./agent2-profiler";
import type { CrsContext } from "../crs/dictionary";
import { verifySupport, decisionWeight, type SupportCheck } from "../verify/verify-support";
import { verifyCitations } from "../verify/verify-citation";

// The full pipeline: all ten agents, with the acceptance decision made in code
// between mapping and the expensive work.
//
// Progress is emitted through a callback rather than written anywhere, so the
// API route owns the transport (NDJSON over a chunked response) and this file
// stays testable from a script.

export type PipelineEvent =
  | { type: "agent_start"; agent: string; label: string; order: number }
  | { type: "agent_done"; agent: string; label: string; order: number; detail: string; ms: number }
  | { type: "agent_skipped"; agent: string; label: string; reason: string }
  | { type: "decision"; decision: FileDecision; reasons: string[] }
  | { type: "error"; agent: string; message: string };

export interface PipelineArgs {
  riskFilePath: string;
  claimsFilePath?: string;
  binderPdfPath: string;
  binderGuidance: string;
  coverholderName: string;
  period: string;
  additionalMandatoryFields?: string[];
  /** Skip Agent 1 and use these terms instead — for runs where the binder is already parsed. */
  presetTerms?: BinderTerm[];
  onEvent?: (e: PipelineEvent) => void;
  invoke?: Invoke;
  /** Days between period end and receipt, for the timeliness metric. */
  daysLate?: number | null;
  /** Guardrail 2's isolated judge. Off makes the run free and code-only. */
  useJudge?: boolean;
}

export interface PipelineResult {
  runId: string;
  deterministic: DeterministicRunResult;
  binder: BinderExtractionResult | null;
  terms: BinderTerm[];
  mapping: AgentMappingResult | null;
  coverholder: CoverholderResult | null;
  auditPack: AuditPackResult | null;
  findings: Finding[];
  /** Guardrail 2 outcomes, per finding. */
  supportChecks: SupportCheck[];
  decision: FileDecision;
  decisionReasons: string[];
  notAssessed: string[];
  totalMs: number;
}

const labelOf = (name: string) => AGENTS.find((a) => a.name === name)?.label ?? name;
const orderOf = (name: string) => AGENTS.find((a) => a.name === name)?.order ?? 0;

export async function runPipeline(args: PipelineArgs): Promise<PipelineResult> {
  const runId = randomUUID();
  const started = Date.now();
  const emit = (e: PipelineEvent) => args.onEvent?.(e);

  const step = async <T>(agent: string, fn: () => Promise<T>, detail: (r: T) => string): Promise<T> => {
    emit({ type: "agent_start", agent, label: labelOf(agent), order: orderOf(agent) });
    const t0 = Date.now();
    const result = await fn();
    emit({
      type: "agent_done",
      agent,
      label: labelOf(agent),
      order: orderOf(agent),
      detail: detail(result),
      ms: Date.now() - t0,
    });
    return result;
  };

  // -- Agent 1 ---------------------------------------------------------------

  let binder: BinderExtractionResult | null = null;
  let terms: BinderTerm[] = args.presetTerms ?? [];

  if (args.presetTerms) {
    emit({
      type: "agent_skipped",
      agent: "agent1_binder_terms",
      label: labelOf("agent1_binder_terms"),
      reason: `binder terms supplied (${args.presetTerms.length} verified terms)`,
    });
  } else {
    const doc = await readBinderPdf(new Uint8Array(fs.readFileSync(args.binderPdfPath)), args.binderPdfPath);
    binder = await step(
      "agent1_binder_terms",
      () => extractBinderTerms({ runId, doc, guidance: args.binderGuidance, invoke: args.invoke }),
      (r) => `${r.terms.length} terms verified, ${r.blocked.length} blocked, ${r.notFound.length} not stated`
    );
    terms = binder.terms;
  }

  // -- Agents 2 and 4-8, plus the deterministic pre-mapper --------------------
  //
  // The deterministic spine runs first and in full. Agent 3 then reworks only
  // the columns it could not settle, and anything that changes is recomputed.

  const deterministicFirstPass = runDeterministicPipeline({
    riskFilePath: args.riskFilePath,
    claimsFilePath: args.claimsFilePath,
    terms,
    additionalMandatoryFields: args.additionalMandatoryFields,
    keepParsed: true,
  });

  emit({
    type: "agent_done",
    agent: "agent2_profiler",
    label: labelOf("agent2_profiler"),
    order: 2,
    detail: `${deterministicFirstPass.profile.sheet}, ${deterministicFirstPass.profile.rowCount} rows, basis ${deterministicFirstPass.profile.basis}`,
    ms: 0,
  });

  // -- Agent 3 ---------------------------------------------------------------

  let mapping: AgentMappingResult | null = null;
  let deterministic = deterministicFirstPass;

  if (deterministicFirstPass.mapping.unresolved.some((u) => u.candidates.length > 0)) {
    mapping = await step(
      "agent3_column_mapper",
      () => mapRemainingColumns({ runId, mapping: deterministicFirstPass.mapping, invoke: args.invoke }),
      (r) =>
        `${r.decisions.filter((d) => d.outcome === "accepted").length} accepted, ` +
        `${r.decisions.filter((d) => d.outcome === "rejected_by_validator").length} rejected by the validator, ` +
        `${r.decisions.filter((d) => d.outcome === "model_declined").length} declined`
    );

    // Anything Agent 3 resolved changes the table, so the deterministic agents
    // that depend on it are recomputed rather than patched.
    if (mapping.decisions.some((d) => d.outcome === "accepted")) {
      deterministic = recompute(args, deterministicFirstPass, mapping, terms);
    }
  } else {
    emit({
      type: "agent_skipped",
      agent: "agent3_column_mapper",
      label: labelOf("agent3_column_mapper"),
      reason: "code resolved every column with a candidate; no model call needed",
    });
  }

  // The mapping is final from here on, so nothing will recompute. Drop the
  // parsed grids now rather than holding the run's largest objects alive
  // through the model calls that follow.
  deterministic = { ...deterministic, parsed: undefined };
  deterministicFirstPass.parsed = undefined;

  // -- Guardrail 2 -----------------------------------------------------------
  //
  // Does the cited clause actually impose what the finding alleges? Run before
  // the decision is emitted, because a blocked breach must not reach it and a
  // weak one must not carry a verified one's weight.
  const support = await verifySupport(deterministic.findings, terms, {
    useJudge: args.useJudge ?? true,
    invoke: args.invoke,
  });

  if (support.blocked > 0 || support.weak > 0) {
    emit({
      type: "agent_done",
      agent: "guardrail_clause_support",
      label: "Clause-support check",
      order: 10,
      detail: `${support.blocked} blocked, ${support.weak} downgraded to weak`,
      ms: 0,
    });
  }

  // The decision is re-derived from findings that survived, and weak findings
  // are excluded from it — they are shown with their reason, but a finding the
  // guardrail is unsure of must not escalate a file on its own.
  const surviving = support.findings;
  const rederived = decide(deterministic.validation, decisionWeight(surviving));
  deterministic = {
    ...deterministic,
    findings: surviving,
    decision: rederived.decision,
    decisionReasons: rederived.decisionReasons,
  };

  emit({ type: "decision", decision: deterministic.decision, reasons: deterministic.decisionReasons });

  // -- Agent 9 ---------------------------------------------------------------

  const metrics = computeMetrics({
    findings: deterministic.findings,
    accumulation: deterministic.accumulation,
    reconciliation: deterministic.reconciliation,
    rowCount: deterministic.profile.rowCount,
    validRowCount: deterministic.validation.validRowCount,
    daysLate: args.daysLate ?? null,
    reportingDeadlineDays: numberTerm(terms, "reporting_deadline"),
    unresolvedColumnCount: deterministic.mapping.unresolved.length,
    totalColumnCount: deterministic.mapping.resolved.length + deterministic.mapping.unresolved.length,
  });

  const coverholder = await step(
    "agent9_coverholder",
    () =>
      interpretMetrics({
        runId,
        coverholderName: args.coverholderName,
        period: args.period,
        metrics,
        decision: deterministic.decision,
        notAssessed: deterministic.notAssessed,
        invoke: args.invoke,
      }),
    (r) => `${r.output?.observations.length ?? 0} observations, ${r.invented.length} dropped as unsupplied metrics`
  );

  // -- Agent 10 --------------------------------------------------------------

  const auditPack = await step(
    "agent10_audit_pack",
    () =>
      draftAuditPack({
        runId,
        coverholderName: args.coverholderName,
        period: args.period,
        fileName: args.riskFilePath,
        decision: deterministic.decision,
        decisionReasons: deterministic.decisionReasons,
        findings: deterministic.findings,
        notAssessed: deterministic.notAssessed,
        invoke: args.invoke,
      }),
    (r) => `${r.output?.sections.length ?? 0} sections, ${r.invented.length} invented citation(s) stripped`
  );

  const notAssessed = [
    ...deterministic.notAssessed,
    ...(support.blocked > 0
      ? [`${support.blocked} breach finding(s) were blocked: the clause cited does not impose what the finding alleged.`]
      : []),
    ...(support.weak > 0
      ? [`${support.weak} finding(s) are marked weak and excluded from the decision — see their support reason.`]
      : []),
    ...(binder?.blocked ?? []).map((b) => `Binder term ${b.kind} (clause ${b.clauseRef}) was blocked: ${b.reason}`),
    ...(binder?.notFound ?? []).map((k) => `The binder does not state a ${k.replace(/_/g, " ")}, so it was not checked.`),
    ...(auditPack.uncited.length
      ? [`${auditPack.uncited.length} finding(s) are not mentioned in the drafted letter: ${auditPack.uncited.join(", ")}`]
      : []),
  ];

  return {
    runId,
    deterministic,
    binder,
    terms,
    mapping,
    coverholder,
    auditPack,
    findings: deterministic.findings,
    supportChecks: support.checks,
    decision: deterministic.decision,
    decisionReasons: deterministic.decisionReasons,
    notAssessed,
    totalMs: Date.now() - started,
  };
}

/**
 * Re-runs the deterministic agents that consume the column map, after Agent 3
 * resolved something.
 *
 * Recomputing rather than patching is deliberate: a finding derived from a
 * half-updated table would cite a cell correctly and mean something else.
 */
function recompute(
  args: PipelineArgs,
  first: DeterministicRunResult,
  mapping: AgentMappingResult,
  terms: BinderTerm[]
): DeterministicRunResult {
  // Reset the id sequence, or the recomputed findings continue numbering from
  // the first pass and the file's findings start at F-00012. Ids are cited in
  // the letter the coverholder receives; they have to start at 1 and mean the
  // same thing on every run of the same file.
  resetFindingIds();

  // Reuse the first pass's parse. Re-reading the workbook here doubled the
  // most expensive step in the pipeline for no change in the result.
  const risk =
    first.parsed?.risk ?? profileWorkbook(new Uint8Array(fs.readFileSync(args.riskFilePath)));
  const context: CrsContext =
    risk.profile.detectedType === "claims"
      ? "claims"
      : risk.profile.detectedType === "premium"
        ? "premium_paid"
        : "premium_core_risk";

  const table = normaliseRows(risk.grid, mapping.mapping, risk.profile.dataStartRowIndex);
  const validation = validateRows(
    table,
    mapping.mapping,
    context,
    risk.profile.sheet,
    args.additionalMandatoryFields ?? []
  );
  const compliance = checkBinderCompliance(table, terms, risk.profile.sheet);
  const tradeQueries = screenExcludedTrades(table, terms, risk.profile.sheet);
  const accumulation = accumulate(table, terms);
  const screening = screen(table, risk.profile.sheet);

  // Reconciliation reads the risk table, so it is recomputed too rather than
  // carried over — its first-pass findings hold ids from the old sequence and
  // would collide with the reset one.
  const reconciliation = args.claimsFilePath
    ? (() => {
        const claims =
          first.parsed?.claims ?? profileWorkbook(new Uint8Array(fs.readFileSync(args.claimsFilePath!)));
        const claimsMapping = mapColumns(claims.grid, claims.headers, claims.profile.dataStartRowIndex, "claims");
        const claimsTable = normaliseRows(claims.grid, claimsMapping, claims.profile.dataStartRowIndex);
        return reconcile(claimsTable, table, claims.profile.basis, claims.profile.sheet);
      })()
    : null;

  const assembled: Finding[] = [
    ...validation.findings,
    ...compliance.findings,
    ...tradeQueries,
    ...accumulation.findings,
    ...screening.findings,
    ...(reconciliation?.findings ?? []),
  ];

  // Guardrail 1 again — the recomputed findings are new objects citing new
  // cells, so carrying the first pass's verdicts forward would mean the
  // findings actually shown were never checked.
  const citation = verifyCitations(
    assembled.filter((f) => f.cell === null || f.cell.sheet === risk.profile.sheet),
    table,
    risk.profile.sheet
  );
  const findings: Finding[] = [
    ...citation.findings,
    ...assembled.filter((f) => f.cell !== null && f.cell.sheet !== risk.profile.sheet),
  ];

  const { decision, decisionReasons } = decide(validation, findings);

  return {
    ...first,
    mapping: mapping.mapping,
    table,
    validation,
    compliance,
    accumulation,
    screening,
    reconciliation,
    findings,
    citationChecks: citation.checks,
    decision,
    decisionReasons,
    notAssessed: [
      ...(validation.pendingMandatoryFields.length
        ? [`${validation.pendingMandatoryFields.join(", ")} remain unmapped after Agent 3 and await human confirmation.`]
        : []),
      ...compliance.notAssessed.map((n) => `Binder term ${n.termId}: ${n.reason}`),
      ...accumulation.notAssessed,
      ...screening.notAssessed,
      ...(reconciliation?.notAssessed ?? []),
    ],
  };
}

function numberTerm(terms: BinderTerm[], kind: string): number | null {
  const t = terms.find((x) => x.kind === kind);
  if (!t) return null;
  const n = t.value_number ?? (typeof t.value === "number" ? t.value : null);
  return typeof n === "number" ? n : null;
}
