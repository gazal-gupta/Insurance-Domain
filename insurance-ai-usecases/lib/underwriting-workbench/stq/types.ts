// Submission-to-Quote — the contracts for turning a broker submission pack
// into an underwriting-ready quote recommendation.
//
// The layer above UC4's assessment pipeline. UC4 already answers "is this risk
// acceptable and what should it cost". Submission-to-Quote answers the question
// that actually consumes the underwriting day: "is this submission even
// decision-ready, and how long did it take to get there".
//
// Almost everything in here is produced by deterministic code. Validation,
// triage, exposure and loss analysis are arithmetic and rule evaluation over
// figures already read from cells — a model asked to reconcile a schedule
// against its own summary sheet will produce a confident, plausible, wrong
// answer, and this is precisely the finding an underwriter would be asked to
// defend. See skills/insurance-ai-workbench/SKILL.md.

import { DocumentKind, SubmissionIntake } from "@/lib/underwriting-workbench/intake/types";
import { ExtractionOutput, LineConfig } from "@/lib/underwriting-workbench/lines/types";

// ---------------------------------------------------------------------------
// Evidence
// ---------------------------------------------------------------------------

/**
 * Where a fact came from. Every material statement the dossier makes carries
 * one of these, and the locator is built from our own parser metadata — the
 * sheet name and row index we actually read — never from a model.
 */
export interface EvidenceRef {
  document: string;
  /** e.g. "sheet Locations, row 23" or "Summary sheet, cell for Total TIV". */
  locator: string;
  /** The value as it was read, rendered for display. */
  value: string;
}

/**
 * The blueprint's three-way distinction, kept explicit in the type system so a
 * concentration statistic can never be presented as an appetite recommendation.
 */
export type InsightKind = "fact" | "insight" | "concern";

export interface DerivedInsight {
  kind: InsightKind;
  statement: string;
  evidence: EvidenceRef[];
}

// ---------------------------------------------------------------------------
// Workflow state
// ---------------------------------------------------------------------------

export const STQ_STATES = [
  "RECEIVED",
  "CLASSIFIED",
  "EXTRACTED",
  "VALIDATED",
  "INCOMPLETE",
  // The ask has gone out and we are waiting. Distinct from INCOMPLETE, which
  // only says the pack is short: "how many are sitting awaiting broker
  // information" cannot be answered from a state that also covers the ones
  // nobody has chased.
  "AWAITING_BROKER",
  "TRIAGED",
  "ASSESSED",
  "PRICED",
  "DOSSIER_READY",
  "UW_REVIEW",
  // A human decided. Which of the two it is, is the override flag as a state:
  // a book where most decisions land in UW_OVERRIDE is a workbench whose
  // thresholds are wrong, and that is visible on the ledger rather than only
  // in the agreement breakdown.
  "UW_APPROVED",
  "UW_OVERRIDE",
  "QUOTE_READY",
  // Issued to the broker. QUOTE_READY is the workbench's position; QUOTED is
  // an act with a date on it, and only one of the two is a commitment.
  "QUOTED",
  "REFERRED",
  "DECLINED",
] as const;

export type StqState = (typeof STQ_STATES)[number];

export interface StateTransition {
  from: StqState | null;
  to: StqState;
  at: string;
  by: "system" | "underwriter";
  reason: string;
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export type ValidationSeverity = "critical" | "major" | "minor";
export type ValidationStatus = "pass" | "fail" | "not_applicable";

export interface ValidationFinding {
  rule_id: string;
  /** The rule's full text. A bare "V001" tells an underwriter nothing. */
  rule_text: string;
  severity: ValidationSeverity;
  status: ValidationStatus;
  /** Plain-English statement of what was found, with the numbers in it. */
  detail: string;
  evidence: EvidenceRef[];
}

export interface MissingDocument {
  kind: DocumentKind;
  label: string;
  critical: boolean;
  /** Why an underwriter needs it — goes straight into the broker request. */
  why: string;
}

export type CompletenessVerdict = "Complete" | "Incomplete" | "Conflicting" | "Needs human review";

export interface ValidationResult {
  verdict: CompletenessVerdict;
  findings: ValidationFinding[];
  missingDocuments: MissingDocument[];
  /** Fields the submission must carry that were not found anywhere. */
  missingFields: string[];
  /** 0-100, derived in code from rule outcomes — see validation.ts. */
  dataQualityScore: number;
  counts: { critical: number; major: number; minor: number; passed: number; notApplicable: number };
}

// ---------------------------------------------------------------------------
// Reconciliation — submission truth
// ---------------------------------------------------------------------------

/**
 * How a figure reached the ledger. Never invented: "declared" means a summary
 * sheet stated it, "computed" means our own parser summed rows, "extracted"
 * means the extraction model read it from prose, "parsed" means a structured
 * field (e.g. a survey's inspection date) was read directly off a document.
 */
export type EvidenceType = "declared" | "computed" | "extracted" | "parsed";

export interface FieldSource {
  document: string;
  locator: string;
  /** As rendered, e.g. "£58,420,000". */
  value: string;
  numericValue: number | null;
  evidenceType: EvidenceType;
}

/**
 * One critical field's full evidence, reconciled but never trimmed.
 *
 * `sources` always carries every value found, conflict or not — the same
 * rule that governs everything else in this workbench: a decision that must
 * be reproducible does not go to a model, and neither does silently picking
 * a winner. `reconciledSource` names which one downstream code treats as
 * authoritative, and `reason` states the policy in words, so a reader can
 * disagree with a specific choice rather than with "the reconciliation".
 */
export interface ReconciledField {
  field: string;
  sources: FieldSource[];
  reconciledValue: string;
  reconciledSource: FieldSource;
  reason: string;
  /** True when sources disagree beyond the line's configured tolerance. */
  conflict: boolean;
}

export interface ReconciliationLedger {
  fields: ReconciledField[];
  conflictCount: number;
}

// ---------------------------------------------------------------------------
// COPE profile — Construction, Occupancy, Protection, Exposure
// ---------------------------------------------------------------------------

export interface LocationCope {
  ref: string | null;
  address: string | null;
  construction: string | null;
  occupancy: string | null;
  protection: { sprinklered: boolean | null };
  exposure: { tiv: number; sharePct: number; floodZone: string | null };
  evidence: EvidenceRef[];
}

export interface AccountCope {
  /** By TIV. "Not stated" is its own bucket — never dropped from the mix. */
  constructionMix: { name: string; value: number }[];
  occupancyMix: { name: string; value: number }[];
  protectionSummary: { sprinkleredPct: number | null; unknownPct: number };
  exposureSummary: { totalTiv: number; floodExposedPct: number | null; topSector: string | null };
}

export interface CopeProfile {
  available: boolean;
  unavailableReason: string | null;
  account: AccountCope;
  locations: LocationCope[];
}

// ---------------------------------------------------------------------------
// Triage
// ---------------------------------------------------------------------------

export type TriageBand = "GREEN" | "AMBER" | "RED";
export type AutonomyMode = "Accelerated" | "Assisted" | "Human-led";

export interface TriageComponentResult {
  key: string;
  label: string;
  weight: number;
  /** 0-100, where 100 is maximally complex. */
  score: number;
  rationale: string;
}

export interface TriageResult {
  complexityScore: number;
  band: TriageBand;
  autonomy: AutonomyMode;
  components: TriageComponentResult[];
  /** The two or three things actually driving the band, for the UI headline. */
  drivers: string[];
  /** Thresholds in force for this run, so a band is reproducible after a config change. */
  bands: { green: number; amber: number };
  /**
   * Set when the weighted score said GREEN but a critical gap or an
   * unclassifiable document kept the pack off the accelerated path. Null when
   * the band is the score's own.
   */
  floorReason: string | null;
}

// ---------------------------------------------------------------------------
// Exposure analysis
// ---------------------------------------------------------------------------

export interface RegionExposure {
  region: string;
  tiv: number;
  sharePct: number;
  locationCount: number;
}

/**
 * One postcode sector's share of the schedule.
 *
 * The sector — "SL1 4" — is the unit UK accumulation is managed in: roughly
 * 3,000 addresses, which is the scale at which one fire, one flood or one
 * storm takes out several risks at once. A region answers "where do we write";
 * a sector answers "what could one event cost us", which is the question a
 * reinsurance programme is bought against.
 */
export interface SectorExposure {
  /** "SL1 4", or null for rows whose address carried no readable postcode. */
  sector: string | null;
  region: string;
  tiv: number;
  sharePct: number;
  locationCount: number;
  /** Towns in this sector, for a label a reader recognises faster than a code. */
  towns: string[];
  /**
   * The worst flood zone any location in this sector carries, from the pack's
   * simulated enrichment file. Null when nothing supplied one — which is not
   * the same as Zone 1, and is never rendered as though it were.
   */
  floodZone: string | null;
  locationRefs: string[];
}

export interface PerilExposure {
  peril: string;
  tier: string;
  tiv: number;
  sharePct: number;
  locationRefs: string[];
}

export interface LocationExposure {
  ref: string | null;
  address: string | null;
  tiv: number;
  sharePct: number;
  construction: string | null;
  occupancy: string | null;
  sprinklered: boolean | null;
}

export interface ExposureAnalysis {
  available: boolean;
  unavailableReason: string | null;
  totalTiv: number;
  locationCount: number;
  topFiveConcentrationPct: number | null;
  topLocations: LocationExposure[];
  byRegion: RegionExposure[];
  /**
   * Sums insured grouped by postcode sector, largest first.
   *
   * Empty when no address carried a readable postcode, which is reported
   * rather than shown as an empty chart: a concentration view with nothing in
   * it reads as "no concentration".
   */
  bySector: SectorExposure[];
  /** Populated only when simulated enrichment data was supplied with the pack. */
  byPeril: PerilExposure[];
  /** True when byPeril came from a file marked as simulated, not a live API. */
  perilDataIsSimulated: boolean;
  insights: DerivedInsight[];
}

// ---------------------------------------------------------------------------
// Loss analysis
// ---------------------------------------------------------------------------

export interface LossYearPoint {
  year: number;
  count: number;
  incurred: number;
}

export interface LossCauseGroup {
  cause: string;
  count: number;
  incurred: number;
  sharePct: number;
}

export interface LossTrend {
  recentYears: number[];
  priorYears: number[];
  recentAvgIncurredPerYear: number;
  priorAvgIncurredPerYear: number;
  direction: "improving" | "stable" | "deteriorating" | "insufficient_history";
  changePct: number | null;
}

export interface LossAnalysis {
  available: boolean;
  unavailableReason: string | null;
  claimCount: number;
  yearsCovered: number[];
  frequencyPerYear: number | null;
  totalIncurred: number;
  totalPaid: number;
  openCount: number;
  openReserve: number;
  averageSeverity: number | null;
  largestLoss: { amount: number; claimRef: string | null; description: string | null } | null;
  /** Share of total incurred sitting in the largest single loss. */
  largestLossSharePct: number | null;
  /** Share of total incurred sitting in the three largest losses — the severity-concentration question. */
  topThreeSharePct: number | null;
  byYear: LossYearPoint[];
  byCause: LossCauseGroup[];
  trend: LossTrend;
  insights: DerivedInsight[];
}

// ---------------------------------------------------------------------------
// Process map
// ---------------------------------------------------------------------------

export type AgentKind = "deterministic" | "model" | "mixed";
export type StepStatus = "ok" | "degraded" | "failed" | "skipped";

/** One value in or out of a step, with where it came from where that is known. */
export interface TraceValue {
  label: string;
  value: string;
  source?: string;
}

export interface ProcessStep {
  seq: number;
  step: string;
  label: string;
  agent: string | null;
  kind: AgentKind;
  purpose: string;
  trigger: string;
  /** Why this step is code, or why it is a model. The defensibility argument. */
  rationale: string;
  dependsOn: string[];
  parallelWith: string[];
  status: StepStatus;
  durationMs: number;
  modelCalls: number;
  tokens: number;
  inputs: TraceValue[];
  outputs: TraceValue[];
  /** What was decided here, and the rule or figure behind it. */
  decisions: { statement: string; basis: string }[];
  note: string | null;
}

export interface ProcessMap {
  steps: ProcessStep[];
  totalSteps: number;
  stepsRun: number;
  stepsSkipped: number;
  deterministicSteps: number;
  modelSteps: number;
  modelCalls: number;
  totalTokens: number;
  /** Step durations added together. */
  sumOfStepMs: number;
  /** Wall clock. Lower than the sum wherever steps ran in parallel. */
  elapsedMs: number;
  parallelSavingMs: number;
}

// ---------------------------------------------------------------------------
// Enrichment
// ---------------------------------------------------------------------------

/**
 * Where an enriched fact came from, and whether it can be relied on.
 *
 * "simulated" is not a footnote. A peril rating from a file shipped with the
 * demo and one from a hazard service look identical on screen, and an
 * underwriter who cannot tell them apart will treat both as real.
 */
export type EnrichmentSourceKind = "internal_book" | "submission_document" | "simulated_file" | "live_service";

export interface EnrichedFact {
  label: string;
  value: string;
  sourceKind: EnrichmentSourceKind;
  /** The named origin: a file, a table, a service. */
  source: string;
  /** True for anything an underwriter must not treat as externally verified. */
  simulated: boolean;
  evidence: EvidenceRef[];
  /** Why this changes the underwriting picture. Absent when it is context only. */
  underwritingRelevance: string | null;
}

export interface EnrichmentResult {
  facts: EnrichedFact[];
  /** Counts by source kind, so the dossier can say what is real at a glance. */
  counts: Record<EnrichmentSourceKind, number>;
  /** True when nothing came from a live external service — which is the case here. */
  noLiveExternalData: boolean;
}

// ---------------------------------------------------------------------------
// Compliance
// ---------------------------------------------------------------------------

export type ComplianceStatus = "PASS" | "REVIEW" | "FAIL" | "NOT_RUN";

export interface ComplianceCheck {
  id: string;
  /** The check's full text. A bare "C001" is not something anyone can act on. */
  description: string;
  status: ComplianceStatus;
  detail: string;
  /** Named so a reviewer can tell a real register from a configured example. */
  source: string;
  /** When the check ran, and — for a dated register — how current it was. */
  checkedAt: string;
  sourceAsAt: string | null;
  /**
   * What this check does NOT cover. A compliance PASS invites more trust than
   * any other output here, so its limits travel with it rather than sitting in
   * documentation nobody opens.
   */
  limitations: string[];
  evidence: EvidenceRef[];
}

export interface ComplianceResult {
  /** Worst status across the checks: any FAIL fails, any REVIEW refers. */
  overall: ComplianceStatus;
  checks: ComplianceCheck[];
  /** True when at least one check could not run — an overall PASS would mislead. */
  incomplete: boolean;
}

// ---------------------------------------------------------------------------
// Cycle time
// ---------------------------------------------------------------------------

export interface StepTiming {
  step: string;
  label: string;
  /** Wall-clock time this step took inside the pipeline. */
  machineMs: number;
  /** True when the step ran as code rather than a model call. */
  deterministic: boolean;
}

export interface BaselineStep {
  step: string;
  label: string;
  manualMinutes: number;
  /**
   * "assumption" = shipped default, not measured at this insurer.
   * "observed"   = an underwriter timed themselves on this same pack.
   * Displayed on screen either way; a synthetic baseline reads exactly as
   * authoritative as a real one unless it is labelled.
   */
  source: "assumption" | "observed";
}

/**
 * The blueprint's process KPIs (§32.2), as stage-to-stage elapsed times.
 *
 * Derived from the step timings rather than stored separately, so they cannot
 * disagree with the trace they are computed from.
 */
export interface ProcessKpis {
  /** Receipt to a handling band being set. */
  submissionToTriageMs: number;
  /** Receipt to the dossier being ready for an underwriter. */
  submissionToReadyForUwMs: number;
  /** Receipt to a quote-ready recommendation. */
  submissionToQuoteMs: number;
  /** Points where the run could not continue without a person. */
  manualTouchpoints: number;
  /** Minutes of underwriter attention assumed for those touchpoints. */
  underwriterHandlingMinutes: number;
  /**
   * Whether this submission needed no human preparation — GREEN band, complete
   * pack, quote-ready. The accelerated-rate numerator.
   */
  acceleratedPath: boolean;
  /** Set once a broker request is answered; null while it is outstanding. */
  missingInformationCycleHours: number | null;
}

export interface CycleTimeResult {
  steps: StepTiming[];
  totalMachineMs: number;
  /** Model calls made. Cost and latency both scale with this. */
  agentCalls: number;
  /** Points at which a human had to act for the run to continue. */
  humanTouchpoints: number;
  baseline: {
    steps: BaselineStep[];
    totalManualMinutes: number;
    /** True when every step's figure is a shipped assumption. */
    isAssumption: boolean;
    sourceNote: string;
  };
  aiAssistedMinutes: number;
  reductionPct: number;
  processKpis: ProcessKpis;
}

// ---------------------------------------------------------------------------
// The dossier
// ---------------------------------------------------------------------------

export interface DossierExecutiveSummary {
  submissionRef: string;
  insured: string | null;
  broker: string | null;
  lineLabel: string;
  effectiveDate: string | null;
  quoteDeadline: string | null;
  requestedLimit: string | null;
  totalInsuredValue: number | null;
  indicativePremium: { min: number; expected: number; max: number } | null;
  /** "Not assessed" when no appetite position was reached. */
  appetiteDecision: string;
  compositeScore: number | null;
  triageBand: TriageBand;
  autonomy: AutonomyMode;
  /** Extraction confidence, carried through rather than re-derived. */
  confidence: number;
  recommendation: string;
}

export interface DossierRiskInsights {
  positives: DerivedInsight[];
  concerns: DerivedInsight[];
  unknowns: string[];
}

/**
 * How complete a dossier is.
 *
 * "full" ran every step. "deterministic_only" ran the steps that need no
 * language model — intake, validation, exposure, loss and triage — because
 * none was reachable. The distinction is on the dossier itself, not in a log,
 * because a dossier with no appetite position must never be mistaken for one
 * where the risk was assessed and found unremarkable.
 */
export type DossierCompleteness = "full" | "deterministic_only";

/**
 * Which rules a run was made under. `version` null means the shipped file, and
 * a dossier saved before this existed has no stamp at all, which the screen
 * reports as "not recorded" rather than as the shipped defaults.
 */
export interface ConfigStamp {
  version: number | null;
  source: "file" | "database";
}

export interface RiskDossier {
  submissionRef: string;
  /** The configuration this run read. Absent on dossiers saved before it was recorded. */
  configStamp?: ConfigStamp;
  /**
   * Every document intake classified, with the signals behind the call.
   * Absent on dossiers saved before it was recorded.
   */
  documents?: { fileName: string; kind: string; reasons: string[] }[];
  /** Documents nobody could read, kept apart from ones read and found empty. */
  unreadableDocuments?: { fileName: string; reason: string }[];
  /** What was read from each document and whether the run used it. Absent on older dossiers. */
  fieldsRead?: import("./fields-read").FieldRead[];
  /** The submission mapped onto the insurance ontology, with coverage against the line's requirements. Absent on older dossiers. */
  ontology?: import("./ontology").SubmissionOntology;
  /** What changed from last year. Absent on older dossiers. */
  renewal?: import("./renewal").RenewalChange;
  /** The accounts as read, for the charts. Absent on older dossiers. */
  financialSummary?: import("./financial-summary").FinancialSummary;
  /** Follow-lead analysis of a London-market slip. Absent when the pack carries no slip. */
  londonMarket?: import("./london-market").LondonMarketAnalysis;
  /** Marine cargo transits, conveyance limits, routes and stock. Present on a cargo line only. */
  cargo?: import("./cargo").CargoAnalysis;
  /** Why a slip in the pack was not analysed. Absent when there was no slip, or it was analysed. */
  londonMarketNotRun?: string;
  /** Values an underwriter overrode for this run, and any that could not be applied. Absent = none recorded. */
  overrides?: { applied: import("./field-overrides").FieldOverride[]; notApplied: { field: string; reason: string }[] };
  generatedAt: string;
  state: StqState;
  completeness: DossierCompleteness;
  /** Steps that did not run, and why. Empty for a full dossier. */
  stepsNotRun: { step: string; reason: string }[];
  executiveSummary: DossierExecutiveSummary;
  validation: ValidationResult;
  /** Every critical field's sources, reconciled but never trimmed to a single winner. */
  reconciliation: ReconciliationLedger;
  /** Construction, Occupancy, Protection, Exposure — account and location level. */
  cope: CopeProfile;
  triage: TriageResult;
  exposure: ExposureAnalysis;
  loss: LossAnalysis;
  /** Null when the assessment did not run — see completeness. */
  appetite: {
    decision: string;
    compositeScore: number;
    rationale: string;
    triggeredAdRules: string[];
    triggeredMcFailures: string[];
    dimensionScores: Record<
      string,
      {
        score: number;
        rationale: string;
        cited_rules: string[];
        /** Present when code set the score. The model's own figure is kept for comparison. */
        anchor?: { source: "code"; basis: string; modelScore: number };
      }
    >;
    /** Which scores are arithmetic over parsed figures, and which could not be. */
    scoreAnchors: {
      anchored: { dimension: string; score: number; basis: string; modelScore: number }[];
      notAnchored: { dimension: string; reason: string }[];
    };
  } | null;
  riskInsights: DossierRiskInsights;
  enrichment: EnrichmentResult;
  compliance: ComplianceResult;
  pricing: {
    baseRate: number;
    loadings: { label: string; multiplier: number; driven_by: string[] }[];
    min: number;
    expected: number;
    max: number;
    assumptions: string[];
  } | null;
  missingInformation: {
    items: string[];
    missingDocuments: MissingDocument[];
    brokerRequestDraft: string | null;
  };
  /** Straight-through-quote eligibility, carried from UC4's deterministic rule engine. */
  stq: { eligible: boolean; failedCriteria: { code: string; description: string; reason: string }[] } | null;
  routing: { target: string; priority: string; reasons: string[] } | null;
  memoText: string | null;
  cycleTime: CycleTimeResult;
  /** How the dossier was produced: what ran, why, and with what. */
  processMap: ProcessMap;
  stateHistory: StateTransition[];
  /** Everything in this run that is synthetic or simulated, listed for the demo. */
  provenanceNotes: string[];
}

// ---------------------------------------------------------------------------
// Quote package
// ---------------------------------------------------------------------------

export interface QuoteMoney {
  net: number;
  ipt: number;
  gross: number;
}

export interface SumsInsured {
  buildings: number | null;
  plantAndMachinery: number | null;
  businessInterruption: number | null;
  total: number | null;
  /** "Reinstatement, Day One (uplift 15%)" — as the submission stated it. */
  basis: string | null;
  /** Months of business interruption cover, as stated. Null when nobody stated one. */
  indemnityPeriodMonths: number | null;
}

export interface QuoteSheet {
  submissionRef: string;
  insured: string | null;
  lineLabel: string;
  status: QuotePackage["status"];
  inception: string | null;
  /** How long the terms stand. A quote with no expiry is one nobody can diary. */
  validUntil: string | null;
  sumsInsured: SumsInsured;
  excess: string | null;
  /** Null when no price was reached — declined, or the pricing step did not run. */
  premium: { min: QuoteMoney; expected: QuoteMoney; max: QuoteMoney } | null;
  iptRatePct: number;
  iptBasis: string;
  /**
   * Premium per £1,000 of sum insured, on the expected net premium.
   *
   * The number a UK underwriter checks a quote against before reading anything
   * else, because it is the one figure comparable across risks. Null when
   * either input is missing — a rate computed over an unknown sum insured is a
   * number with no meaning that looks exactly like one with meaning.
   */
  ratePerMille: number | null;
  /** The line this workbench assumes it writes. See the note below. */
  share: { writtenLinePct: number; basis: string };
  subjectivities: string[];
  conditions: { code: string; label: string; note: string }[];
  blockers: string[];
  assumptions: string[];
  preparedAt: string;
  disclaimer: string;
}

export interface QuotePackage {
  submissionRef: string;
  insured: string | null;
  lineLabel: string;
  status: "QUOTE_READY" | "REFERRED" | "DECLINED";
  effectiveDate: string | null;
  requestedLimit: string | null;
  premium: { min: number; expected: number; max: number } | null;
  deductible: string | null;
  subjectivities: string[];
  assumptions: string[];
  /** Populated when status is not QUOTE_READY. */
  blockers: string[];
  preparedAt: string;
  /** Always present: a POC quote is not a binding offer. */
  disclaimer: string;
  /**
   * The same quote in the form a UK broker reads: sums insured by heading,
   * basis of settlement, indemnity period, excess, the rate it works out at,
   * and IPT shown separately from the net premium. Built in
   * `stq/quote-sheet.ts`, from figures this package already fixed.
   */
  marketTerms: QuoteSheet | null;
}

// ---------------------------------------------------------------------------
// Per-line configuration
// ---------------------------------------------------------------------------

export interface RequiredDocument {
  kind: DocumentKind;
  label: string;
  critical: boolean;
  why: string;
}

/**
 * The JSON side of a line's Submission-to-Quote setup. Thresholds, tolerances,
 * weights and baseline minutes live in a data file so an underwriting manager
 * can change them without a deploy — the blueprint's "configurable rules rather
 * than hardcoded underwriting policy".
 */
export interface StqConfig {
  lineId: string;
  requiredDocuments: RequiredDocument[];
  requiredFields: { field: string; label: string }[];
  validation: {
    /** Fractional tolerance when reconciling a declared total against a computed one. */
    totalTolerancePct: number;
    /** Two revenue figures further apart than this are a cross-document conflict. */
    revenueTolerancePct: number;
    maxLossRunAgeYears: number;
    /** A survey older than this no longer describes the risk being priced. */
    maxSurveyAgeMonths: number;
  };
  triage: {
    weights: Record<string, number>;
    bands: { green: number; amber: number };
    /** TIV at which exposure complexity is considered maximal, for scaling. */
    tivComplexityCeiling: number;
    locationComplexityCeiling: number;
  };
  compliance: {
    /** ISO country names or codes this line will not write. POC examples. */
    restrictedCountries: string[];
    /** Above this indicative premium the desk's authority is exceeded. */
    premiumAuthorityLimit: number;
    /** Above this total insured value the desk's authority is exceeded. */
    tivAuthorityLimit: number;
  };
  baselineMinutes: BaselineStep[];
  /**
   * Following a lead on a London-market slip: our line limits, the terms we
   * require, the price we need and our outward reinsurance. Optional because a
   * line that never sees a slip (cyber, today) has nothing to set; a slip
   * arriving on such a line says the analysis did not run rather than using
   * another line's limits.
   */
  londonMarket?: LondonMarketSettings;
  /** Renewal change: a site moved by more than this percentage is flagged. */
  renewal?: { flagPct: number };
  /** Service standard the Decision Centre measures against. */
  service?: { tatTargetDays: number };
  /** Marine cargo: conveyance and location limits, and what counts as theft-attractive or exposed. */
  cargo?: import("./cargo").CargoSettings;
}

/** Every figure here is a policy choice for the insurer, not a market standard. */
export interface LondonMarketSettings {
  /** Our stamp as it appears on a slip, e.g. "Syndicate 9907 (Harbourline)". Fictional. */
  ourMarket: string;
  /** Largest line we write on one risk, as % of the order. */
  maxLinePct: number;
  /** Largest share of sum insured we hold on one risk, in currency. */
  maxGrossLineAmount: number;
  /** At or above this flood-exposed share of sum insured, the line is halved. */
  floodExposedSharePct: number;
  /** Slip premium ÷ our technical price below this: no line. */
  minRateAdequacy: number;
  /** At or above this: a full line. Between the two: half. */
  fullLineRateAdequacy: number;
  maxBrokeragePct: number;
  minDeductible: number;
  /** Clauses that must be on the slip before we follow. */
  requiredClauses: { code: string; name: string }[];
  /** Our outward programme: a quota share, then per-risk excess of loss. */
  reinsurance: { quotaSharePct: number; xolRetention: number; xolLimit: number };
  /** On an inward facultative slip, the share the ceding insurer must keep. */
  facultative: { minCedantRetentionPct: number };
  /** Line sizes priced side by side on the slip tab, as % of the order. */
  lineOptionsPct?: number[];
  /** In the flood-event scenario, the share of sum insured damaged at each flood-zone 2 or 3 site. */
  floodEventDamagePct?: number;
  /**
   * Our outward treaty: a quota share and per-risk excess-of-loss layers with
   * event limits. Applied to the placements it names; any other placement is
   * shown against the illustrative `reinsurance` programme and says so.
   */
  treaty?: import("./treaty").TreatySettings;
}

/**
 * The code side. Anything that needs a line's domain knowledge — how to read a
 * region out of a location, which perils matter — rather than a number.
 */
export interface StqProfile {
  lineId: string;
  /** false = declared so the extension path is visible, but not demo-ready. */
  isWired: boolean;
  loadConfig: () => Promise<StqConfig>;
  /** The same configuration with the version it came from, read once so the two cannot disagree. */
  loadConfigWithStamp: () => Promise<{ config: StqConfig; stamp: ConfigStamp }>;
  /** Groups locations for the concentration view. Null when the line has no schedule. */
  regionOf?: (address: string | null, ref: string | null) => string;
  /** Regions the line treats as catastrophe-exposed, for the triage geography component. */
  catRegions?: string[];
  notes: string;
}

// ---------------------------------------------------------------------------
// Pipeline context
// ---------------------------------------------------------------------------

/** Simulated per-location peril ratings supplied with a submission pack. */
export interface ExternalRiskRecord {
  location_id: string;
  [peril: string]: string;
}

export interface ExternalRiskData {
  fileName: string;
  locations: ExternalRiskRecord[];
  /** False only if this were ever wired to a real hazard API. It is not. */
  simulated: boolean;
}

/**
 * Declared totals read off a summary sheet — the numbers the broker says are
 * true, as opposed to the ones we computed from the detail rows. Validation
 * exists to compare the two.
 */
export interface DeclaredTotals {
  document: string;
  sheet: string;
  values: Record<string, { value: number; locator: string; raw: string }>;
}

export interface StqContext {
  line: LineConfig;
  config: StqConfig;
  profile: StqProfile;
  intake: SubmissionIntake | null;
  declaredTotals: DeclaredTotals[];
  externalRisk: ExternalRiskData | null;
  extraction: ExtractionOutput;
  submissionText: string;
  /** Marine cargo analysis, on a cargo line. Read by triage; absent everywhere else. */
  cargo?: import("./cargo").CargoAnalysis | null;
}
