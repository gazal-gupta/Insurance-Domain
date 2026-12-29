// The broker loop — the part that makes this agentic rather than a pipeline.
//
// A submission is rarely complete on arrival. The loop is: notice what is
// missing, ask for precisely that, and when it arrives, re-assess and show what
// changed. The last step is the one that matters. Re-running silently produces
// a second dossier that looks like the first, and an underwriter who has
// already read the first will not read it again — so the value of the new
// document is invisible unless the difference is stated explicitly.
//
// Re-assessment is automatic: a document arriving triggers a new run without
// anyone asking. That is safe precisely because re-assessment is *preparation*,
// not decision — the appetite position and the quote still wait for a human.

import {
  ComplianceStatus,
  MissingDocument,
  RiskDossier,
  TriageBand,
} from "@/lib/underwriting-workbench/stq/types";

// ---------------------------------------------------------------------------
// The request
// ---------------------------------------------------------------------------

export type BrokerRequestUrgency = "blocking" | "important" | "routine";

export interface BrokerRequestItem {
  /** Stable id so a reply can be matched back to what was asked. */
  ref: string;
  item: string;
  /** Why an underwriter needs it — a broker who understands why replies faster. */
  why: string;
  urgency: BrokerRequestUrgency;
  /** Which finding or gap produced this ask, for the audit trail. */
  raisedBy: string;
}

export interface BrokerRequest {
  submissionRef: string;
  items: BrokerRequestItem[];
  createdAt: string;
  /** True when nothing outstanding actually blocks a quote. */
  isRoutineOnly: boolean;
}

/**
 * Builds the request deterministically from what validation and extraction
 * already found outstanding. The model's job is to write the covering email
 * (Agent 5); the *list* is a record of what was asked and why, and inventing an
 * item here would have an underwriter chasing a broker for something nobody
 * needed.
 */
export function buildBrokerRequest(dossier: RiskDossier): BrokerRequest {
  const items: BrokerRequestItem[] = [];
  let n = 0;
  const ref = () => `Q${String(++n).padStart(2, "0")}`;

  // Missing documents first: they are the largest single cause of rework.
  for (const doc of dossier.missingInformation.missingDocuments) {
    items.push({
      ref: ref(),
      item: `The ${doc.label}`,
      why: doc.why,
      urgency: doc.critical ? "blocking" : "important",
      raisedBy: `required document (${doc.kind})`,
    });
  }

  // Then anything the pack contradicts itself on. A broker cannot resolve a
  // conflict they have not been shown, so the finding's detail is the ask.
  for (const f of dossier.validation.findings) {
    if (f.status !== "fail") continue;
    if (f.rule_id.startsWith("V-DOC-")) continue; // already covered above
    items.push({
      ref: ref(),
      item: f.detail,
      why: f.rule_text,
      urgency: f.severity === "critical" ? "blocking" : f.severity === "major" ? "important" : "routine",
      raisedBy: f.rule_id,
    });
  }

  // Finally the softer gaps the extraction noticed.
  for (const info of dossier.missingInformation.items) {
    items.push({
      ref: ref(),
      item: info,
      why: "Needed to complete the underwriting assessment.",
      urgency: "routine",
      raisedBy: "extraction",
    });
  }

  return {
    submissionRef: dossier.submissionRef,
    items,
    createdAt: new Date().toISOString(),
    isRoutineOnly: items.every((i) => i.urgency === "routine"),
  };
}

/** Renders the request as text a broker can act on, without a model. */
export function renderBrokerRequest(request: BrokerRequest, insured: string | null): string {
  const lines: string[] = [
    `Submission ${request.submissionRef}${insured ? ` — ${insured}` : ""}`,
    "",
    "To progress this submission we need the following:",
    "",
  ];
  const order: BrokerRequestUrgency[] = ["blocking", "important", "routine"];
  const heading: Record<BrokerRequestUrgency, string> = {
    blocking: "Required before we can quote",
    important: "Needed to complete the assessment",
    routine: "Helpful, not blocking",
  };

  for (const urgency of order) {
    const group = request.items.filter((i) => i.urgency === urgency);
    if (group.length === 0) continue;
    lines.push(`${heading[urgency]}:`);
    for (const i of group) {
      lines.push(`  ${i.ref}. ${i.item}`);
      lines.push(`      Why: ${i.why}`);
    }
    lines.push("");
  }
  return lines.join("\n").trimEnd();
}

// ---------------------------------------------------------------------------
// The difference a document made
// ---------------------------------------------------------------------------

export type ChangeDirection = "improved" | "worsened" | "changed" | "unchanged";

export interface DossierChange {
  field: string;
  label: string;
  before: string;
  after: string;
  direction: ChangeDirection;
  /** Why this matters to an underwriter, in their language. */
  note: string;
}

export interface DossierDiff {
  previousRunRef: string;
  currentRunRef: string;
  documentsAdded: string[];
  changes: DossierChange[];
  resolvedFindings: { rule_id: string; detail: string }[];
  newFindings: { rule_id: string; detail: string }[];
  /** True when the new document changed nothing the underwriter would act on. */
  materiallyUnchanged: boolean;
  summary: string;
}

function band(v: TriageBand): number {
  return { GREEN: 0, AMBER: 1, RED: 2 }[v];
}

function complianceRank(v: ComplianceStatus): number {
  return { PASS: 0, NOT_RUN: 1, REVIEW: 2, FAIL: 3 }[v];
}

function num(v: number | null | undefined): string {
  return v == null ? "—" : v.toLocaleString("en-GB", { maximumFractionDigits: 0 });
}

/**
 * What changed between two runs of the same submission.
 *
 * Direction is stated from the underwriter's point of view rather than the
 * number's: a complexity score going *down* is an improvement, a data-quality
 * score going down is not. Getting that backwards would make the panel
 * actively misleading, so each comparison declares its own polarity.
 */
export function diffDossiers(previous: RiskDossier, current: RiskDossier, documentsAdded: string[] = []): DossierDiff {
  const changes: DossierChange[] = [];

  const compare = (
    field: string,
    label: string,
    before: number | null | undefined,
    after: number | null | undefined,
    lowerIsBetter: boolean,
    note: (delta: number) => string
  ) => {
    if (before == null || after == null || before === after) return;
    const delta = after - before;
    const improved = lowerIsBetter ? delta < 0 : delta > 0;
    changes.push({
      field,
      label,
      before: num(before),
      after: num(after),
      direction: improved ? "improved" : "worsened",
      note: note(delta),
    });
  };

  compare(
    "dataQualityScore",
    "Data quality",
    previous.validation.dataQualityScore,
    current.validation.dataQualityScore,
    false,
    (d) => `${d > 0 ? "Up" : "Down"} ${Math.abs(d)} points — ${d > 0 ? "fewer unresolved findings" : "new findings were raised"}.`
  );

  compare(
    "complexityScore",
    "Complexity",
    previous.triage.complexityScore,
    current.triage.complexityScore,
    true,
    (d) => `${d < 0 ? "Down" : "Up"} ${Math.abs(d)} points — ${d < 0 ? "the submission needs less scrutiny than before" : "the submission needs more scrutiny than before"}.`
  );

  if (previous.triage.band !== current.triage.band) {
    const improved = band(current.triage.band) < band(previous.triage.band);
    changes.push({
      field: "triageBand",
      label: "Handling band",
      before: `${previous.triage.band} (${previous.triage.autonomy})`,
      after: `${current.triage.band} (${current.triage.autonomy})`,
      direction: improved ? "improved" : "worsened",
      note: improved
        ? "The submission has moved to a lighter-touch handling path."
        : "The submission now needs more senior attention than it did.",
    });
  }

  if (previous.validation.verdict !== current.validation.verdict) {
    changes.push({
      field: "validationVerdict",
      label: "Completeness",
      before: previous.validation.verdict,
      after: current.validation.verdict,
      direction: current.validation.verdict === "Complete" ? "improved" : "changed",
      note:
        current.validation.verdict === "Complete"
          ? "The pack now holds together and is complete."
          : "The completeness position has changed.",
    });
  }

  if (previous.compliance.overall !== current.compliance.overall) {
    const improved = complianceRank(current.compliance.overall) < complianceRank(previous.compliance.overall);
    changes.push({
      field: "compliance",
      label: "Compliance",
      before: previous.compliance.overall,
      after: current.compliance.overall,
      direction: improved ? "improved" : "worsened",
      note: improved ? "A compliance check that was open has cleared." : "A compliance check has moved against the risk.",
    });
  }

  const prevDecision = previous.appetite?.decision ?? "Not assessed";
  const currDecision = current.appetite?.decision ?? "Not assessed";
  if (prevDecision !== currDecision) {
    changes.push({
      field: "appetiteDecision",
      label: "Appetite position",
      before: prevDecision,
      after: currDecision,
      direction: "changed",
      note: "The appetite position moved. This is the change most likely to matter — read the rationale before acting on it.",
    });
  }

  compare(
    "premium",
    "Indicative premium",
    previous.pricing?.expected,
    current.pricing?.expected,
    false,
    (d) => `${d > 0 ? "Up" : "Down"} ${num(Math.abs(d))} on the expected figure.`
  );

  compare(
    "totalTiv",
    "Total insured value",
    previous.exposure.available ? previous.exposure.totalTiv : null,
    current.exposure.available ? current.exposure.totalTiv : null,
    false,
    (d) => `${d > 0 ? "Increased" : "Reduced"} by ${num(Math.abs(d))}.`
  );

  // Findings opened and closed, keyed on the rule rather than the wording so a
  // reworded detail does not read as a new problem.
  const prevFailed = new Map(
    previous.validation.findings.filter((f) => f.status === "fail").map((f) => [f.rule_id, f.detail])
  );
  const currFailed = new Map(
    current.validation.findings.filter((f) => f.status === "fail").map((f) => [f.rule_id, f.detail])
  );

  const resolvedFindings = Array.from(prevFailed.entries())
    .filter(([id]) => !currFailed.has(id))
    .map(([rule_id, detail]) => ({ rule_id, detail }));
  const newFindings = Array.from(currFailed.entries())
    .filter(([id]) => !prevFailed.has(id))
    .map(([rule_id, detail]) => ({ rule_id, detail }));

  const materiallyUnchanged = changes.length === 0 && resolvedFindings.length === 0 && newFindings.length === 0;

  const parts: string[] = [];
  if (documentsAdded.length > 0) {
    parts.push(`${documentsAdded.join(", ")} arrived.`);
  }
  if (materiallyUnchanged) {
    // Stated plainly and early. A re-assessment that changed nothing is a real
    // and useful outcome, and dressing it up as progress wastes the reader.
    parts.push("Nothing material changed: the assessment stands as it did before.");
  } else {
    if (resolvedFindings.length > 0) parts.push(`${resolvedFindings.length} finding(s) resolved.`);
    if (newFindings.length > 0) parts.push(`${newFindings.length} new finding(s) raised.`);
    const improved = changes.filter((c) => c.direction === "improved").length;
    const worsened = changes.filter((c) => c.direction === "worsened").length;
    if (improved > 0) parts.push(`${improved} measure(s) improved.`);
    if (worsened > 0) parts.push(`${worsened} measure(s) moved against the risk.`);
  }

  return {
    previousRunRef: previous.submissionRef,
    currentRunRef: current.submissionRef,
    documentsAdded,
    changes,
    resolvedFindings,
    newFindings,
    materiallyUnchanged,
    summary: parts.join(" "),
  };
}

/** Matches an arriving document against what was asked for, where it can. */
export function matchReplyToRequest(request: BrokerRequest, fileNames: string[]): {
  ref: string;
  item: string;
  matchedFile: string;
}[] {
  const matched: { ref: string; item: string; matchedFile: string }[] = [];
  for (const item of request.items) {
    const words = item.item.toLowerCase().match(/[a-z]{4,}/g) ?? [];
    const hit = fileNames.find((f) => {
      const name = f.toLowerCase();
      return words.some((w) => name.includes(w));
    });
    if (hit) matched.push({ ref: item.ref, item: item.item, matchedFile: hit });
  }
  return matched;
}

/** Outstanding items are those nothing in the reply appears to answer. */
export function outstandingAfterReply(request: BrokerRequest, fileNames: string[]): MissingDocument[] | string[] {
  const matchedRefs = new Set(matchReplyToRequest(request, fileNames).map((m) => m.ref));
  return request.items.filter((i) => !matchedRefs.has(i.ref)).map((i) => i.item);
}
