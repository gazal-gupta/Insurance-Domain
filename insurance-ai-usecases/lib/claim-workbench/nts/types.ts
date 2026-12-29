// Notification-to-Settlement — the contracts for turning a commercial property
// claim pack into a settlement-ready recommendation for an adjuster.
//
// The claims counterpart of Underwriting's Submission-to-Quote, built from what
// that flow taught: a claim arrives as a pack of documents, not a paragraph;
// its position in the process is an explicit, logged state; everything that is
// arithmetic or rule evaluation is code; a model is used for reading prose and
// drafting, and what it says about a document is checked back against that
// document; and the output is one decision view, not a stack of agent cards.
//
// The policy basis is not a document in the claim pack. It is the underwriting
// file: the same Statement of Values, application, loss run and engineering
// report the Submission-to-Quote flow assessed, plus the terms the risk was
// bound on. A claim is the moment an underwriting assumption is tested, so the
// claim flow reads what underwriting relied on and says, rule by rule, whether
// it held — see underwriting-file.ts and triggers.ts.
//
// Almost everything here is produced by deterministic code. Whether a policy
// was in force, whether an estimate reconciles, what a declared value caps a
// section at and what average does to an under-declared one are not matters of
// opinion, and they are precisely the figures an adjuster is asked to defend.

// ---------------------------------------------------------------------------
// Evidence
// ---------------------------------------------------------------------------

/**
 * Where a fact came from. The locator is built from our own parser metadata —
 * the line or row actually read — never from a model.
 */
export interface EvidenceRef {
  document: string;
  /** e.g. "line 14" or "sheet Locations, row 6". */
  locator: string;
  /** The value as it was read, rendered for display. */
  value: string;
}

export type InsightKind = "fact" | "insight" | "concern";

export interface DerivedInsight {
  kind: InsightKind;
  statement: string;
  evidence: EvidenceRef[];
}

// ---------------------------------------------------------------------------
// Claim documents
// ---------------------------------------------------------------------------

export type ClaimDocKind =
  | "fnol"
  | "adjuster_report"
  | "loss_estimate"
  | "incident_report"
  | "condition_evidence"
  | "unknown";

export interface LabelledField {
  label: string;
  value: string;
  /** 1-based line number in the source document. */
  line: number;
}

export interface ClaimDocument {
  fileName: string;
  kind: ClaimDocKind;
  /** What the classification rested on, so a wrong call can be explained. */
  classifiedBy: "content" | "filename" | "unclassified";
  /** Full text for prose documents; null for spreadsheets. */
  text: string | null;
  /** "Label: value" lines read from the document, in order. */
  fields: LabelledField[];
  note: string | null;
}

/**
 * The sections a loss is measured against. The first three are the value
 * columns of the underwriting Statement of Values, so a section's sum insured
 * at a location is the figure underwriting was shown, not one re-keyed here.
 */
export type SectionKey = "buildings" | "contents" | "business_interruption" | "debris_removal";

export interface EstimateLine {
  /** 1-based spreadsheet row, for the locator. */
  row: number;
  item: string | null;
  sectionRaw: string | null;
  section: SectionKey | null;
  description: string;
  amount: number;
}

export interface LossEstimate {
  fileName: string;
  sheetName: string;
  lines: EstimateLine[];
  /** Sum of every line as presented, duplicates included. */
  computedTotal: number;
  /** The total the document itself declares, when it carries one. */
  declaredTotal: { value: number; locator: string } | null;
}

export interface ClaimPack {
  documents: ClaimDocument[];
  estimate: LossEstimate | null;
  /** Documents that could not be classified or read; each needs a person. */
  needsReview: { fileName: string; reason: string }[];
  /** Concatenated prose of the narrative documents — what the model reads. */
  narrativeText: string;
}

// ---------------------------------------------------------------------------
// The underwriting file
// ---------------------------------------------------------------------------

/** An underwriting rule as written in the appetite guidelines — id plus its full text. */
export interface UwRule {
  id: string;
  text: string;
}

export type ConditionMode = "completion" | "certificate";

/**
 * A term the risk was bound on. Each one records where it came from in the
 * underwriting file and which underwriting rule it exists to satisfy, so a
 * condition queried at claim time can be explained back to the reason it was
 * imposed.
 */
export interface PolicyCondition {
  id: string;
  text: string;
  /** Underwriting rule ids this condition gives effect to, e.g. ["MC-4"]. */
  uwRules: string[];
  /** Where in the underwriting file the condition originated. */
  origin: string;
  /**
   * "completion": a specified piece of work was to be done by dueDate.
   * "certificate": a dated certificate no older than maxAgeMonths at the loss.
   */
  mode: ConditionMode;
  dueDate?: string;
  maxAgeMonths?: number;
  /** Labels in a claim document that state whether the work was done. */
  statusLabels?: string[];
  satisfiedValues?: string[];
  breachValues?: string[];
  /** Phrases identifying a condition_evidence document as relating to this condition. */
  evidenceMatch?: string[];
  dateLabels?: string[];
  evidenceLabel: string;
  /** The schedule location the term concerns. A loss elsewhere does not engage it. */
  appliesToLocation?: string;
}

/** The subscription the risk was placed on: who holds what share, and who leads. */
export interface Subscription {
  ourSharePct: number;
  lines: { insurer: string; sharePct: number; role: "lead" | "follower" }[];
  /** 100% loss above which every follower must record its own agreement. */
  followerAgreementThreshold: number;
  note: string;
}

/** The insurer's own outward reinsurance protecting its share. */
export interface ReinsuranceProgramme {
  treaty: string;
  reinsurers: string;
  retention: number;
  limit: number;
  basis: string;
  claimsCooperation: boolean;
}

export interface BoundPolicy {
  policyNumber: string;
  /** The underwriting submission this policy was bound from. */
  submissionRef: string;
  lineId: string;
  /** The carrier and the market the risk was written in. */
  insurer: string;
  market: string;
  /** The law the policy is construed under; it decides how a breached term is treated. */
  governingLaw: string;
  insuredName: string;
  broker: string;
  currency: string;
  periodFrom: string;
  periodTo: string;
  limitAnyOneLoss: number;
  deductible: number;
  perils: string[];
  exclusions: string[];
  sublimits: { key: SectionKey; label: string; limit: number }[];
  /** Sections the average (under-insurance) condition applies to. */
  averageApplies: SectionKey[];
  notificationDays: number;
  conditions: PolicyCondition[];
  /** Unique Market Reference of the placement. */
  umr?: string;
  /** File name of the policy wording, beside the binding record. */
  wordingFile?: string;
  subscription?: Subscription;
  reinsurance?: ReinsuranceProgramme;
  /** Always true in this build: the binding record is authored for the demonstration. */
  synthetic: boolean;
}

export interface UwLocation {
  ref: string | null;
  address: string | null;
  buildingValue: number | null;
  contentsValue: number | null;
  businessInterruption: number | null;
  tiv: number | null;
  construction: string | null;
  occupancy: string | null;
  yearBuilt: number | null;
  sprinklered: boolean | null;
  /** 1-based position among the schedule's data rows, for the locator. */
  row: number;
}

export interface UwPriorLoss {
  claimRef: string | null;
  dateOfLoss: string | null;
  cause: string | null;
  /** The loss run's own location column, as written. */
  location: string | null;
  description: string | null;
  incurred: number | null;
  status: string;
  row: number;
}

export interface UwRecommendation {
  number: string;
  status: "OUTSTANDING" | "COMPLETED" | "UNKNOWN";
  text: string;
  priority: string | null;
  raised: string | null;
  /** The surveyed premises the recommendation belongs to, as the report names it. */
  property: string | null;
  evidence: EvidenceRef;
}

/**
 * What underwriting had in front of it when the risk was written. Read from the
 * underwriting submission pack itself, through the underwriting intake parsers,
 * so claims and underwriting are looking at the same bytes.
 */
export interface UnderwritingFile {
  submissionRef: string;
  policy: BoundPolicy;
  sovFileName: string | null;
  locations: UwLocation[];
  lossRunFileName: string | null;
  priorLosses: UwPriorLoss[];
  applicationFileName: string | null;
  /** "Label: value" lines of the application form. */
  applicationFields: LabelledField[];
  /** Risk controls the applicant declared, one per bullet. */
  declaredControls: { text: string; evidence: EvidenceRef }[];
  surveyFileName: string | null;
  recommendations: UwRecommendation[];
  /** Appetite-guideline rules by id, so a cited rule is shown with its wording. */
  rules: Record<string, UwRule>;
  /** Anything about the file that could not be read, stated rather than hidden. */
  warnings: string[];
}

// ---------------------------------------------------------------------------
// Claim facts
// ---------------------------------------------------------------------------

/**
 * The claim headline facts. Read by a model from the narrative when one is
 * available, and from labelled document fields when not — see
 * deterministic-extraction.ts. `source` says which.
 */
export interface ClaimFacts {
  insured_name: string | null;
  policy_number: string | null;
  date_of_loss: string | null;
  date_notified: string | null;
  loss_location: string | null;
  /** The underwriting location id the claim names (e.g. "LOC001"), when it names one. */
  location_ref: string | null;
  cause_of_loss: string | null;
  /** Where in the premises the loss started, when stated. */
  origin_of_loss: string | null;
  estimated_loss: number | null;
  third_parties: string[];
  key_facts: { label: string; value: string }[];
  missing_info: string[];
  extraction_confidence: number;
  source: "model" | "document_fields";
}

// ---------------------------------------------------------------------------
// Workflow state
// ---------------------------------------------------------------------------

export const NTS_STATES = [
  "NOTIFIED",
  "CLASSIFIED",
  "EXTRACTED",
  "VALIDATED",
  "INCOMPLETE",
  "COVERAGE_CHECKED",
  "QUANTIFIED",
  "UW_CROSS_CHECKED",
  "TRIAGED",
  "ASSESSED",
  "DOSSIER_READY",
  "ADJUSTER_REVIEW",
  "INFORMATION_REQUESTED",
  "SETTLEMENT_READY",
  "REFERRED",
  "REPUDIATED",
] as const;

export type NtsState = (typeof NTS_STATES)[number];

export interface StateTransition {
  from: NtsState | null;
  to: NtsState;
  at: string;
  by: "system" | "adjuster";
  reason: string;
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export type ValidationSeverity = "critical" | "major" | "minor";
export type ValidationStatus = "pass" | "fail" | "not_applicable";

export interface ValidationFinding {
  rule_id: string;
  /** The rule in full. A bare "VC004" tells an adjuster nothing. */
  rule_text: string;
  severity: ValidationSeverity;
  status: ValidationStatus;
  /** Plain-English statement of what was found, with the numbers in it. */
  detail: string;
  evidence: EvidenceRef[];
}

export interface MissingDocument {
  kind: ClaimDocKind;
  label: string;
  critical: boolean;
  /** Why an adjuster needs it — goes straight into the information request. */
  why: string;
}

export type CompletenessVerdict = "Complete" | "Incomplete" | "Conflicting" | "Needs human review";

export interface ValidationResult {
  verdict: CompletenessVerdict;
  findings: ValidationFinding[];
  missingDocuments: MissingDocument[];
  missingFields: string[];
  /** 0-100, derived in code from rule outcomes — see validation.ts. */
  dataQualityScore: number;
  counts: { critical: number; major: number; minor: number; passed: number; notApplicable: number };
}

// ---------------------------------------------------------------------------
// Coverage verification
// ---------------------------------------------------------------------------

/**
 * PASS / REVIEW / FAIL / NOT_RUN. A FAIL is a fact about the documents ("the
 * loss date is outside the period"), never a coverage decision: declining
 * cover is an adjuster act, and the recommendation layer routes every FAIL to
 * a person rather than acting on it.
 */
export type CheckStatus = "PASS" | "REVIEW" | "FAIL" | "NOT_RUN";

export interface CoverageCheck {
  id: string;
  description: string;
  status: CheckStatus;
  detail: string;
  /** Evidence from both sides: the claim pack and the underwriting file. */
  evidence: EvidenceRef[];
}

export type ConditionStatus = "Evidenced" | "Not evidenced" | "Potential breach" | "Not assessed" | "Not applicable";

export interface ConditionAssessment {
  conditionId: string;
  conditionText: string;
  /** The underwriting rules the condition gives effect to, with their wording. */
  uwRules: UwRule[];
  /** Where in the underwriting file the condition came from. */
  origin: string;
  status: ConditionStatus;
  detail: string;
  evidence: EvidenceRef[];
  /** The document that would evidence compliance, when one is outstanding. */
  evidenceRequired: string | null;
}

export type CoveragePosition =
  | "Cover confirmed on the documents"
  | "Cover apparent — conditions to be evidenced"
  | "Coverage query — adjuster decision required"
  | "Cover could not be verified";

export interface CoverageResult {
  position: CoveragePosition;
  /** The underwriting schedule row the loss was matched to, when it was. */
  location: UwLocation | null;
  causeCategory: string | null;
  /** Where the cause came from: a labelled document field, or the model reading. */
  causeSource: "document_field" | "model" | "not_stated";
  checks: CoverageCheck[];
  conditions: ConditionAssessment[];
  insights: DerivedInsight[];
}

// ---------------------------------------------------------------------------
// Quantum
// ---------------------------------------------------------------------------

export interface SectionQuantum {
  key: SectionKey;
  label: string;
  /** Every line allocated to this section, as presented. */
  claimed: number;
  /** Claimed, less lines identified as duplicates of an earlier line. */
  claimedNetOfDuplicates: number;
  /** The value underwriting was shown for this section at the loss location, or the sub-limit. */
  sumInsured: number | null;
  sumInsuredSource: EvidenceRef | null;
  /** After the declared value or sub-limit cap. */
  afterLimit: number;
  /** Value at risk, when the pack states one for this section. */
  valueAtRisk: number | null;
  /** Declared value ÷ value at risk when average bites; 1 otherwise. */
  averageFactor: number;
  /** After average. This is the section contribution to the reserve. */
  adjusted: number;
  notes: string[];
}

export interface QuantumResult {
  available: boolean;
  unavailableReason: string | null;
  currency: string;
  sections: SectionQuantum[];
  duplicateLines: { row: number; duplicateOfRow: number; description: string; amount: number }[];
  unallocatedLines: { row: number; description: string; amount: number }[];
  totalClaimed: number;
  totalDuplicates: number;
  totalUnallocated: number;
  grossAdjusted: number;
  deductible: number;
  /**
   * The reserve the documents support: duplicates and unallocated lines held
   * out, declared values and average applied, deductible taken.
   */
  recommendedReserve: number;
  /** The claim as presented, less limits and deductible only. */
  ceilingReserve: number;
  adjusterReserve: { value: number; evidence: EvidenceRef } | null;
  /** The arithmetic, line by line, so every figure on screen can be re-derived. */
  workings: string[];
  insights: DerivedInsight[];
}

// ---------------------------------------------------------------------------
// Underwriting trigger points
// ---------------------------------------------------------------------------

export type TriggerStatus = "TRIGGERED" | "CLEAR" | "NOT_ASSESSED";

/** Who has to act when a trigger fires. */
export type TriggerRoute = "Claims technical" | "Underwriting feedback" | "Both";

/**
 * A point where the claim tests something underwriting relied on. Each one
 * names the underwriting rule it relates to and carries evidence from both
 * files, so "why was this flagged" is answered on the row itself.
 */
export interface TriggerPoint {
  id: string;
  title: string;
  /** The question the trigger asks, in full. */
  description: string;
  status: TriggerStatus;
  detail: string;
  uwRules: UwRule[];
  route: TriggerRoute;
  /** What the person it routes to is being asked to do. Null when clear. */
  action: string | null;
  claimEvidence: EvidenceRef[];
  underwritingEvidence: EvidenceRef[];
}

export interface TriggerResult {
  triggers: TriggerPoint[];
  triggeredCount: number;
  /** Items for the underwriter at renewal or mid-term, drawn from the triggers. */
  underwritingFeedback: string[];
}

// ---------------------------------------------------------------------------
// Controls
// ---------------------------------------------------------------------------

export interface ControlCheck {
  id: string;
  description: string;
  status: CheckStatus;
  detail: string;
  source: string;
  checkedAt: string;
  /** What this check does NOT cover. Travels with the result, not in a README. */
  limitations: string[];
  evidence: EvidenceRef[];
}

export interface ControlsResult {
  overall: CheckStatus;
  checks: ControlCheck[];
  /** True when at least one check could not run — an overall PASS would mislead. */
  incomplete: boolean;
  /** Who may approve the reserve, derived from the authority table. */
  approvalLevel: string;
}

// ---------------------------------------------------------------------------
// Fraud indicators
// ---------------------------------------------------------------------------

export type IndicatorStatus = "PRESENT" | "ABSENT" | "NOT_ASSESSED";

/**
 * A reason to look, never a finding. Each indicator is a fact about the
 * documents that claims-fraud practice treats as worth a second pair of eyes;
 * most claims that show several are honest.
 */
export interface FraudIndicator {
  id: string;
  title: string;
  status: IndicatorStatus;
  weight: number;
  detail: string;
  evidence: EvidenceRef[];
}

export interface FraudResult {
  /** 0-100: weight of the indicators present over the weight of those assessed. */
  score: number;
  band: "LOW" | "ELEVATED" | "HIGH";
  indicators: FraudIndicator[];
  presentCount: number;
  /** True when the score is at or above the referral threshold. */
  referralRecommended: boolean;
  threshold: number;
  /** A narrative for the fraud workbench, built from the indicators present. */
  siuNarrative: string;
  limitations: string[];
}

// ---------------------------------------------------------------------------
// London market: subscription, reinsurance, bordereau
// ---------------------------------------------------------------------------

export interface MarketResult {
  umr: string | null;
  subscription: Subscription | null;
  /** Every figure on our share of the placement. Null without a subscription. */
  ourShare: { pct: number; claimed: number; recommendedReserve: number; ceilingReserve: number } | null;
  shares: { insurer: string; role: "lead" | "follower"; sharePct: number; recommendedReserve: number }[];
  /** Parties whose agreement must be recorded before a payment binds them. */
  agreementsRequired: { party: string; why: string }[];
  reinsurance: {
    treaty: string;
    reinsurers: string;
    retention: number;
    limit: number;
    ourShareLoss: number;
    recoverable: number;
    netRetained: number;
    /** Loss to the treaty exceeds its limit — the excess falls back on the insurer. */
    exhausted: boolean;
    notificationRequired: boolean;
    claimsCooperation: boolean;
    notificationDraft: string | null;
    workings: string[];
  } | null;
  /** One row of a claims bordereau for this claim, in column order. */
  bordereauRow: { column: string; value: string | number | null }[];
  notes: string[];
}

// ---------------------------------------------------------------------------
// Reserve benchmark
// ---------------------------------------------------------------------------

export interface BenchmarkResult {
  available: boolean;
  /** Prior losses of the same cause on the loss run underwriting priced. */
  comparables: { claimRef: string | null; dateOfLoss: string | null; location: string | null; cause: string | null; incurred: number | null; status: string; sameLocation: boolean; evidence: EvidenceRef }[];
  medianIncurred: number | null;
  maxIncurred: number | null;
  /** Adjusted loss as a share of the location's total insured value. */
  damageRatioPct: number | null;
  statements: string[];
}

// ---------------------------------------------------------------------------
// Triage
// ---------------------------------------------------------------------------

export type TriageBand = "GREEN" | "AMBER" | "RED";
export type HandlingTrack =
  | "Fast-track desk settlement"
  | "Desk adjuster with technical review"
  | "Loss adjuster and large loss unit";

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
  track: HandlingTrack;
  components: TriageComponentResult[];
  drivers: string[];
  bands: { green: number; amber: number };
}

// ---------------------------------------------------------------------------
// Model assessment
// ---------------------------------------------------------------------------

export type CitationStatus = "verified" | "found_elsewhere";

export interface AssessedIssue {
  title: string;
  detail: string;
  severity: "high" | "medium" | "low";
  sourceDocument: string;
  quote: string;
  /**
   * "verified"        the quote is in the named document, verbatim.
   * "found_elsewhere" verbatim in the pack, but in a different document.
   * Issues whose quote is in no document are withheld and only counted.
   */
  citation: CitationStatus;
  /** Line of the quote in the document it was found in — our metadata. */
  locator: string | null;
}

export interface AssessmentResult {
  coverageView: string;
  issues: AssessedIssue[];
  /** Issues the model raised whose quotation could not be found in the pack. */
  blockedIssueCount: number;
  recovery: {
    potential: "none" | "possible" | "likely";
    thirdParty: string | null;
    basis: string;
    quote: string | null;
    /** Null when there is no quote, or the quote could not be found. */
    citation: CitationStatus | null;
  };
  recommendedInvestigations: string[];
  fileNote: string | null;
}

// ---------------------------------------------------------------------------
// Cycle time
// ---------------------------------------------------------------------------

export interface StepTiming {
  step: string;
  label: string;
  machineMs: number;
  deterministic: boolean;
}

export interface BaselineStep {
  step: string;
  label: string;
  manualMinutes: number;
  /** "assumption" = shipped default, not measured. "observed" = timed by a handler. */
  source: "assumption" | "observed";
}

export interface CycleTimeResult {
  steps: StepTiming[];
  totalMachineMs: number;
  agentCalls: number;
  humanTouchpoints: number;
  baseline: {
    steps: BaselineStep[];
    totalManualMinutes: number;
    isAssumption: boolean;
    sourceNote: string;
  };
  aiAssistedMinutes: number;
  reductionPct: number;
}

// ---------------------------------------------------------------------------
// The dossier
// ---------------------------------------------------------------------------

export type DossierCompleteness = "full" | "deterministic_only";

export type RecommendationStatus =
  | "SETTLEMENT_READY"
  | "INFORMATION_REQUIRED"
  | "REFERRED"
  | "COVERAGE_QUERY";

export interface ClaimRecommendation {
  status: RecommendationStatus;
  headline: string;
  /** Every reason that produced the status, in the order they were tested. */
  reasons: string[];
}

export interface DossierExecutiveSummary {
  claimRef: string;
  insured: string | null;
  broker: string | null;
  policyNumber: string | null;
  /** The underwriting submission the policy was bound from. */
  submissionRef: string;
  currency: string;
  dateOfLoss: string | null;
  dateNotified: string | null;
  lossLocation: string | null;
  causeOfLoss: string | null;
  totalClaimed: number | null;
  recommendedReserve: number | null;
  ceilingReserve: number | null;
  coveragePosition: CoveragePosition;
  triggeredCount: number;
  triageBand: TriageBand;
  track: HandlingTrack;
  approvalLevel: string;
  confidence: number;
  recommendation: ClaimRecommendation;
}

export interface ClaimDossier {
  claimRef: string;
  generatedAt: string;
  state: NtsState;
  completeness: DossierCompleteness;
  /** Steps that did not run, and why. Empty for a full dossier. */
  stepsNotRun: { step: string; reason: string }[];
  executiveSummary: DossierExecutiveSummary;
  facts: ClaimFacts;
  documents: { fileName: string; kind: ClaimDocKind; classifiedBy: string; note: string | null }[];
  /** What the claim was measured against: the bound terms and where they came from. */
  underwritingFile: {
    submissionRef: string;
    policy: BoundPolicy;
    documents: { label: string; fileName: string | null }[];
    warnings: string[];
  };
  validation: ValidationResult;
  coverage: CoverageResult;
  quantum: QuantumResult;
  triggers: TriggerResult;
  controls: ControlsResult;
  fraud: FraudResult;
  market: MarketResult;
  benchmark: BenchmarkResult;
  triage: TriageResult;
  /** Null when no model was reachable — see completeness. */
  assessment: AssessmentResult | null;
  missingInformation: {
    items: string[];
    missingDocuments: MissingDocument[];
    /** Built in code from the gaps above, so it exists with or without a model. */
    requestDraft: string | null;
  };
  cycleTime: CycleTimeResult;
  stateHistory: StateTransition[];
  /** Everything in this run that is synthetic, simulated or assumed. */
  provenanceNotes: string[];
}

// ---------------------------------------------------------------------------
// Settlement package
// ---------------------------------------------------------------------------

export interface SettlementPackage {
  claimRef: string;
  insured: string | null;
  currency: string;
  status: RecommendationStatus;
  reserve: { recommended: number; ceiling: number } | null;
  deductible: number | null;
  approvalLevel: string;
  /** What must be true before any payment — the claims analogue of subjectivities. */
  conditionsPrecedent: string[];
  /** Populated when status is not SETTLEMENT_READY. */
  blockers: string[];
  preparedAt: string;
  /** Always present: this system recommends, it never pays. */
  disclaimer: string;
}

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

export interface RequiredDocument {
  kind: ClaimDocKind;
  label: string;
  critical: boolean;
  why: string;
  /** Only required for these cause categories. */
  requiredForCauses?: string[];
}

/** A declared risk control tested against what the claim documents show. */
export interface RepresentationCheck {
  id: string;
  title: string;
  /** Phrase identifying the control among the declared controls of the application. */
  applicationPhrase: string;
  /** Labels in a claim document carrying the date the control was last exercised. */
  claimLabels: string[];
  maxAgeMonths: number;
  uwRules: string[];
}

/**
 * Thresholds, tolerances, weights and baseline minutes live in a data file so a
 * claims manager can retune them without a deploy.
 */
export interface NtsConfig {
  lineId: string;
  requiredDocuments: RequiredDocument[];
  requiredFields: { field: keyof ClaimFacts; label: string }[];
  validation: {
    /** Percentage tolerance when reconciling a declared total against computed lines. */
    totalTolerancePct: number;
    /** Percentage tolerance between the notified estimate and the itemised one. */
    notifiedEstimateTolerancePct: number;
  };
  causeKeywords: Record<string, string[]>;
  /** Which bound peril each cause category falls under. */
  causePerils: Record<string, string[]>;
  sectionSynonyms: Record<SectionKey, string[]>;
  quantum: {
    /** Labels under which a claim document may state a section value at risk. */
    valueAtRiskLabels: Partial<Record<SectionKey, string[]>>;
    adjusterReserveLabels: string[];
    adjusterReserveTolerancePct: number;
  };
  triggers: {
    /** Labels in the incident report stating how each protection behaved. */
    protectionLabels: { sprinkler: string[]; alarm: string[] };
    protectionOperatedValues: string[];
    protectionFailedValues: string[];
    /** Minimum distinctive words a recommendation must share with the stated origin. */
    recommendationMinOverlap: number;
    /** A prior loss counts as "large" for the loss-history rules above this. */
    largeLossThreshold: number;
    lossHistoryYears: number;
    representationChecks: RepresentationCheck[];
  };
  controls: {
    authorityLimits: { level: string; upTo: number | null }[];
    reinsuranceNotificationThreshold: number;
    earlyLossDays: number;
    thirdPartyLabels: string[];
  };
  fraud: {
    weights: Record<string, number>;
    referralThreshold: number;
    /** A loss within this many days after a compliance deadline lapsed is noted. */
    deadlineProximityDays: number;
    pressurePhrases: string[];
  };
  /** Claims-handling service standards, in working days from notification. */
  handling: {
    acknowledgeWorkingDays: number;
    coveragePositionWorkingDays: number;
    /** Share of the undisputed adjusted loss an interim payment may not exceed. */
    interimPaymentMaxPct: number;
  };
  triage: {
    weights: Record<string, number>;
    bands: { green: number; amber: number };
    reserveComplexityCeiling: number;
  };
  baselineMinutes: BaselineStep[];
}

// ---------------------------------------------------------------------------
// Pipeline context
// ---------------------------------------------------------------------------

export interface NtsContext {
  config: NtsConfig;
  uw: UnderwritingFile;
  pack: ClaimPack;
  facts: ClaimFacts;
}
