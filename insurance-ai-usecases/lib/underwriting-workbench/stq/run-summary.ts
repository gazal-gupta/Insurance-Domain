// The summary step's four columns, built from what the run already recorded.
//
// Key findings, risk flags, anomalies and recommended actions are sorted out of
// fields the pipeline produced, never written by a model: a summary that could
// describe something the run did not find would be the one untrustworthy part
// of the screen. Every line names where it came from.

export interface SummaryLine {
  text: string;
  /** Where the line comes from, in words. */
  source: string;
}

export interface RunSummaryColumns {
  keyFindings: SummaryLine[];
  riskFlags: SummaryLine[];
  anomalies: SummaryLine[];
  actions: SummaryLine[];
}

interface SummaryInput {
  validation: { findings: { status: string; severity: string; detail: string; rule_text: string }[] };
  reconciliation?: { fields: { field: string; conflict: boolean; reason: string; reconciledValue: string }[] };
  compliance: { checks: { status: string; description: string; detail: string }[] };
  missingInformation: { items: string[]; missingDocuments: { label: string; critical: boolean }[] };
  stepsNotRun: { step: string; reason: string }[];
}

interface NarrativeInput {
  agents: { actor: string; found: string | null; status: string }[];
  nextAction: string;
  blockers: string[];
}

export function buildRunSummary(d: SummaryInput, n: NarrativeInput | null): RunSummaryColumns {
  const keyFindings: SummaryLine[] = (n?.agents ?? [])
    .filter((a) => a.found && a.status !== "skipped")
    .map((a) => ({ text: a.found as string, source: a.actor }));

  const riskFlags: SummaryLine[] = [
    ...d.validation.findings
      .filter((f) => f.status === "fail" && (f.severity === "critical" || f.severity === "major"))
      .map((f) => ({ text: f.detail, source: `Validation: ${f.rule_text}` })),
    ...d.compliance.checks
      .filter((c) => c.status !== "PASS")
      .map((c) => ({ text: c.detail, source: `Compliance: ${c.description}` })),
  ];

  const anomalies: SummaryLine[] = [
    ...(d.reconciliation?.fields ?? [])
      .filter((f) => f.conflict)
      .map((f) => ({ text: `${f.field}: the documents disagree. ${f.reason}`, source: "Submission truth" })),
    ...d.validation.findings
      .filter((f) => f.status === "fail" && f.severity === "minor")
      .map((f) => ({ text: f.detail, source: `Validation: ${f.rule_text}` })),
  ];

  const actions: SummaryLine[] = [
    ...d.missingInformation.missingDocuments.map((m) => ({
      text: `Ask the broker for the ${m.label}${m.critical ? ", needed before a quote" : ""}.`,
      source: "Required documents",
    })),
    ...(n?.blockers ?? []).map((b) => ({ text: b, source: "What is blocking the quote" })),
    ...d.stepsNotRun.map((s) => ({ text: `Re-run once ${s.step.replace(/_/g, " ")} can run: ${s.reason}`, source: "Steps that did not run" })),
    ...(n?.nextAction ? [{ text: n.nextAction, source: "Next step" }] : []),
  ];

  return { keyFindings, riskFlags, anomalies, actions };
}
