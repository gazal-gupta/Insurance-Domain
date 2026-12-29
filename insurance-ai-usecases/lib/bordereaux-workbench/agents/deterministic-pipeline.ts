import fs from "node:fs";
import type { BinderTerm, FileDecision, Finding, FileProfile } from "../binders/types";
import type { CrsContext } from "../crs/dictionary";
import { accumulate, type AccumulationResult } from "./agent6-accumulation";
import { checkBinderCompliance, screenExcludedTrades } from "./agent5-binder-compliance";
import { profileWorkbook, type ProfileResult } from "./agent2-profiler";
import { reconcile, type ReconciliationResult } from "./agent8-reconciliation";
import { resetFindingIds, countBySeverity } from "./findings";
import { mapColumns, normaliseRows, type MappingResult, type NormalisedTable } from "./mapping";
import { screen, type ScreeningResult } from "./agent7-screening";
import { verifyCitations, type CitationCheck } from "../verify/verify-citation";
import { validateRows, type RowValidationResult } from "./agent4-row-validator";

// The deterministic spine: agents 2, 4, 5, 6, 7 and 8 in order, with the
// acceptance decision made in code between validation and the expensive work.
//
// No model is called anywhere in this file. That is the point — this is the
// half of UC5 whose answers must be identical on every run, and it is built and
// verified before a single LLM agent exists.

export interface DeterministicRunResult {
  profile: FileProfile;
  mapping: MappingResult;
  table: NormalisedTable;
  validation: RowValidationResult;
  compliance: { findings: Finding[]; notAssessed: { termId: string; reason: string }[] };
  accumulation: AccumulationResult;
  screening: ScreeningResult;
  reconciliation: ReconciliationResult | null;
  findings: Finding[];
  /** Guardrail 1 outcomes, so a blocked citation is visible rather than just absent. */
  citationChecks: CitationCheck[];
  decision: FileDecision;
  decisionReasons: string[];
  /** Everything the run could not assess, gathered in one place. */
  notAssessed: string[];
  /**
   * The parsed workbooks, kept so a recompute after Agent 3 does not parse the
   * same files again. Parsing is ~80% of this pipeline's time — about 4s for a
   * 50,000-row file — and the first version paid it twice.
   *
   * Optional, and the orchestrator drops it once the mapping is final: the grid
   * is the largest object in the run and must not stay alive through minutes of
   * model calls.
   */
  parsed?: { risk: ProfileResult; claims: ProfileResult | null };
}

export interface DeterministicRunArgs {
  riskFilePath: string;
  claimsFilePath?: string;
  terms: BinderTerm[];
  /** Terms blocked by verification, so the decision can account for them. */
  blockedTerms?: { id: string; reason: string }[];
  context?: CrsContext;
  /** From the programme's BinderConfig — fields this class must report beyond the core set. */
  additionalMandatoryFields?: string[];
  currency?: string;
  /** Hand the parsed workbooks back on the result, for a caller that may recompute. */
  keepParsed?: boolean;
}

/**
 * The context a file's MANDATORY fields are judged against.
 *
 * Most binders require a combined risk-and-premium bordereau, which Lloyd's
 * treats as "premium — core risk". That is the strictest of the risk-side
 * contexts, so judging a combined file against it is right; judging a
 * claims file against it would not be.
 */
const CONTEXT_BY_TYPE: Record<string, CrsContext> = {
  risk: "premium_core_risk",
  premium: "premium_paid",
  claims: "claims",
  technical_account: "premium_paid",
};

/**
 * The contexts a file's COLUMNS may legitimately belong to. Wider than the
 * mandatory-field context on purpose: a combined bordereau carries risk fields,
 * core-risk fields and premium-paid fields side by side, and narrowing to one
 * leaves genuine columns unmappable.
 */
const COLUMN_CONTEXTS: Record<string, CrsContext[]> = {
  risk: ["risk", "premium_core_risk", "premium_paid"],
  premium: ["premium_paid", "premium_core_risk", "risk"],
  claims: ["claims"],
  technical_account: ["premium_paid", "premium_core_risk"],
};

export function runDeterministicPipeline(args: DeterministicRunArgs): DeterministicRunResult {
  resetFindingIds();
  const currency = args.currency ?? "GBP";

  // -- Agent 2 ---------------------------------------------------------------
  const risk = profileWorkbook(new Uint8Array(fs.readFileSync(args.riskFilePath)));
  const context = args.context ?? CONTEXT_BY_TYPE[risk.profile.detectedType] ?? "premium_core_risk";

  // Mapping: code resolves what it can and hands the rest to Agent 3 in Phase 7.
  const columnContexts = COLUMN_CONTEXTS[risk.profile.detectedType] ?? [context];
  const mapping = mapColumns(risk.grid, risk.headers, risk.profile.dataStartRowIndex, columnContexts);
  const table = normaliseRows(risk.grid, mapping, risk.profile.dataStartRowIndex);

  // -- Agent 4 ---------------------------------------------------------------
  // The programme's own additional mandatory fields are passed in: a property
  // binder needs the risk postcode that the standard leaves conditional,
  // because without it there is no accumulation view at all.
  const validation = validateRows(
    table,
    mapping,
    context,
    risk.profile.sheet,
    args.additionalMandatoryFields ?? []
  );

  // -- Agents 5, 6, 7 --------------------------------------------------------
  const compliance = checkBinderCompliance(table, args.terms, risk.profile.sheet);
  const tradeQueries = screenExcludedTrades(table, args.terms, risk.profile.sheet);
  const accumulation = accumulate(table, args.terms, currency);
  const screening = screen(table, risk.profile.sheet, currency);

  // -- Agent 8, only when a claims file was supplied -------------------------
  let reconciliation: ReconciliationResult | null = null;
  let claims: ProfileResult | null = null;
  if (args.claimsFilePath) {
    claims = profileWorkbook(new Uint8Array(fs.readFileSync(args.claimsFilePath)));
    const claimsMapping = mapColumns(claims.grid, claims.headers, claims.profile.dataStartRowIndex, "claims");
    const claimsTable = normaliseRows(claims.grid, claimsMapping, claims.profile.dataStartRowIndex);
    reconciliation = reconcile(claimsTable, table, claims.profile.basis, claims.profile.sheet);
  }

  const assembled: Finding[] = [
    ...validation.findings,
    ...compliance.findings,
    ...tradeQueries,
    ...accumulation.findings,
    ...screening.findings,
    ...(reconciliation?.findings ?? []),
  ];

  // Guardrail 1, applied to the risk-file findings. A finding whose cited cell
  // does not hold the cited value is blocked here rather than shown — in normal
  // operation this blocks nothing, and that is the point: it is the check that
  // notices when normalisation or a refactor starts rewriting values under the
  // citations.
  const citation = verifyCitations(
    assembled.filter((f) => f.cell === null || f.cell.sheet === risk.profile.sheet),
    table,
    risk.profile.sheet
  );
  const findings: Finding[] = [
    ...citation.findings,
    // Claims-file findings cite the claims sheet and are verified against the
    // claims table by Agent 8's own run; they pass through here untouched.
    ...assembled.filter((f) => f.cell !== null && f.cell.sheet !== risk.profile.sheet),
  ];

  const notAssessed = [
    ...(validation.pendingMandatoryFields.length > 0
      ? [
          `${validation.pendingMandatoryFields.join(", ")} could not be mapped by code alone and await Agent 3; ` +
            "their values were not validated. This is a pipeline state, not a defect in the file.",
        ]
      : []),
    ...compliance.notAssessed.map((n) => `Binder term ${n.termId}: ${n.reason}`),
    ...(args.blockedTerms ?? []).map((b) => `Binder term ${b.id} was blocked: ${b.reason}`),
    ...accumulation.notAssessed,
    ...screening.notAssessed,
    ...(reconciliation?.notAssessed ?? []),
  ];

  // -- The decision, in code -------------------------------------------------
  const { decision, decisionReasons } = decide(validation, findings);

  return {
    profile: risk.profile,
    mapping,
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
    parsed: args.keepParsed ? { risk, claims } : undefined,
    notAssessed: [
      ...notAssessed,
      ...(citation.blocked > 0
        ? [`${citation.blocked} finding(s) were blocked because the cell they cite does not hold the cited value.`]
        : []),
    ],
  };
}

/**
 * Spec section 5. Ordered: the first condition that holds decides.
 *
 * Rejection and escalation are not alternatives. A file can be too broken to
 * rely on AND contain a territory breach, and the breach does not stop being
 * one because the file also has data-quality problems — so a critical count is
 * appended to the reasons whatever the decision, and never swallowed by an
 * earlier branch.
 */
export function decide(
  validation: RowValidationResult,
  findings: Finding[]
): { decision: FileDecision; decisionReasons: string[] } {
  const severity = countBySeverity(findings);
  const reasons: string[] = [];
  const escalation =
    severity.critical > 0
      ? [`${severity.critical} critical finding(s) require escalation regardless of the file decision`]
      : [];

  if (validation.missingMandatoryFields.length > 0) {
    reasons.push(
      `${validation.missingMandatoryFields.length} mandatory field(s) have no column: ${validation.missingMandatoryFields.join(", ")}`
    );
    return { decision: "Rejected — cannot process", decisionReasons: [...reasons, ...escalation] };
  }

  if (validation.failedRowPct > 20) {
    reasons.push(`${validation.failedRowPct}% of rows failed validation`);
    return { decision: "Rejected — returned to coverholder", decisionReasons: [...reasons, ...escalation] };
  }

  if (severity.critical > 0) {
    reasons.push(`${severity.critical} critical finding(s)`);
    return { decision: "Accepted with exceptions — escalate", decisionReasons: reasons };
  }

  if (findings.length > 0) {
    reasons.push(`${severity.major} major, ${severity.minor} minor, ${severity.info} informational finding(s)`);
    return { decision: "Accepted with queries", decisionReasons: reasons };
  }

  return { decision: "Accepted clean", decisionReasons: ["no findings"] };
}
