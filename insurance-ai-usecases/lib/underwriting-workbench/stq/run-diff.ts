// What changed between two runs of the same submission.
//
// The ledger keeps both runs when a broker sends the document they left out,
// and the stated reason is that "what changed when the engineering report
// arrived" cannot be answered from a row that was overwritten. Until now
// nothing answered it: you could open each run and compare them from memory.
//
// This is that comparison, computed rather than narrated. Four rules keep it
// honest, and each one is a way the screen could otherwise mislead:
//
// 1. **Older and newer are decided by the clock**, not by the order the two
//    ids were passed. A comparison that reads backwards tells the opposite
//    story with the same numbers.
// 2. **Two runs of different submissions are refused.** A delta between two
//    insureds is arithmetic with no meaning, and it would look exactly like a
//    finding.
// 3. **Absent is not zero.** A run that reached no appetite position has no
//    composite, and showing that as a fall from 78 to nothing — or worse, to
//    0 — invents a deterioration. Those fields report as "not established in
//    one of the runs" and stay out of the deltas.
// 4. **A finding that is still failing is not a finding that was fixed.**
//    Resolved, new and persisting are three separate lists, because the
//    interesting one for an underwriter is the third.

import { RiskDossier, ValidationFinding } from "@/lib/underwriting-workbench/stq/types";

export interface RunSide {
  id: number | string;
  createdAt: string;
  state: string;
  dossier: RiskDossier;
}

/** A value that moved, with both ends and whether it could be compared at all. */
export interface Delta<T> {
  before: T | null;
  after: T | null;
  changed: boolean;
  /** Set when one side has no value, so no delta exists to report. */
  notEstablished: string | null;
}

export interface RunDiff {
  submissionRef: string;
  insured: string | null;
  older: { id: number | string; createdAt: string; state: string };
  newer: { id: number | string; createdAt: string; state: string };
  /** Hours between the two runs — the broker's turnaround, in effect. */
  hoursBetween: number | null;

  documentsAdded: string[];
  documentsRemoved: string[];

  findingsResolved: { rule_id: string; rule_text: string; severity: string; detail: string }[];
  findingsNew: { rule_id: string; rule_text: string; severity: string; detail: string }[];
  findingsPersisting: { rule_id: string; rule_text: string; severity: string; detail: string }[];

  verdict: Delta<string>;
  dataQuality: Delta<number>;
  triageBand: Delta<string>;
  complexity: Delta<number>;
  autonomy: Delta<string>;
  appetite: Delta<string>;
  composite: Delta<number>;
  premium: Delta<number>;
  compliance: Delta<string>;
  completeness: Delta<string>;

  /** Dimension scores that moved, and by how much. */
  dimensionMoves: { dimension: string; before: number; after: number; delta: number; anchored: boolean }[];

  /** One line per material change, composed from the fields above. */
  headline: string[];
}

function delta<T>(before: T | null | undefined, after: T | null | undefined, missingLabel: string): Delta<T> {
  const b = before ?? null;
  const a = after ?? null;
  if (b == null || a == null) {
    return {
      before: b,
      after: a,
      changed: false,
      // Not "unchanged" and not a fall to zero: there is nothing to compare,
      // and saying so is the only honest answer.
      notEstablished: `${missingLabel} was not established in ${b == null && a == null ? "either run" : b == null ? "the earlier run" : "the later run"}.`,
    };
  }
  return { before: b, after: a, changed: b !== a, notEstablished: null };
}

function failing(d: RiskDossier): ValidationFinding[] {
  return (d.validation?.findings ?? []).filter((f) => f.status === "fail");
}

function slim(f: ValidationFinding) {
  return { rule_id: f.rule_id, rule_text: f.rule_text, severity: f.severity, detail: f.detail };
}

function money(n: number): string {
  return `£${Math.round(n).toLocaleString("en-GB")}`;
}

export class DifferentSubmissionsError extends Error {}

/**
 * Compares two runs of one submission, oldest first whichever way they arrive.
 */
export function diffRuns(a: RunSide, b: RunSide): RunDiff {
  if (a.dossier.submissionRef !== b.dossier.submissionRef) {
    throw new DifferentSubmissionsError(
      `These runs are of different submissions (${a.dossier.submissionRef} and ${b.dossier.submissionRef}). A delta between two insureds is arithmetic with no meaning.`
    );
  }

  // The clock decides, not the argument order.
  const [older, newer] =
    new Date(a.createdAt).getTime() <= new Date(b.createdAt).getTime() ? [a, b] : [b, a];

  const o = older.dossier;
  const n = newer.dossier;

  // Documents are named on the intake step's inputs, and on the evidence of
  // any finding raised against them.
  const namesFrom = (d: RiskDossier): Set<string> => {
    const names = new Set<string>();
    const intake = (d.processMap?.steps ?? []).find((s) => s.step === "intake");
    for (const i of intake?.inputs ?? []) {
      if (typeof i.value === "string" && /\.(pdf|xlsx|xls|csv|docx|txt)$/i.test(i.value)) names.add(i.value);
    }
    for (const f of d.validation?.findings ?? []) {
      for (const e of f.evidence ?? []) if (e.document) names.add(e.document);
    }
    return names;
  };

  const before = namesFrom(o);
  const after = namesFrom(n);
  const documentsAdded = Array.from(after).filter((x) => !before.has(x)).sort();
  const documentsRemoved = Array.from(before).filter((x) => !after.has(x)).sort();

  const failBefore = failing(o);
  const failAfter = failing(n);
  const idsAfter = new Set(failAfter.map((f) => f.rule_id));
  const idsBefore = new Set(failBefore.map((f) => f.rule_id));

  const findingsResolved = failBefore.filter((f) => !idsAfter.has(f.rule_id)).map(slim);
  const findingsNew = failAfter.filter((f) => !idsBefore.has(f.rule_id)).map(slim);
  const findingsPersisting = failAfter.filter((f) => idsBefore.has(f.rule_id)).map(slim);

  const verdict = delta(o.validation?.verdict, n.validation?.verdict, "A validation verdict");
  const dataQuality = delta(o.validation?.dataQualityScore, n.validation?.dataQualityScore, "A data quality score");
  const triageBand = delta(o.triage?.band, n.triage?.band, "A triage band");
  const complexity = delta(o.triage?.complexityScore, n.triage?.complexityScore, "A complexity score");
  const autonomy = delta(o.triage?.autonomy, n.triage?.autonomy, "An autonomy mode");
  const appetite = delta(o.appetite?.decision, n.appetite?.decision, "An appetite position");
  const composite = delta(o.appetite?.compositeScore, n.appetite?.compositeScore, "A composite score");
  const premium = delta(o.pricing?.expected, n.pricing?.expected, "An indicative premium");
  const compliance = delta(o.compliance?.overall, n.compliance?.overall, "A compliance outcome");
  const completeness = delta(o.completeness, n.completeness, "A completeness");

  const dimensionMoves: RunDiff["dimensionMoves"] = [];
  for (const [dimension, after_] of Object.entries(n.appetite?.dimensionScores ?? {})) {
    const before_ = o.appetite?.dimensionScores?.[dimension];
    if (!before_) continue;
    if (before_.score === after_.score) continue;
    dimensionMoves.push({
      dimension,
      before: before_.score,
      after: after_.score,
      delta: after_.score - before_.score,
      anchored: !!after_.anchor,
    });
  }
  dimensionMoves.sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta));

  const ms = new Date(newer.createdAt).getTime() - new Date(older.createdAt).getTime();
  const hoursBetween = Number.isFinite(ms) ? Math.round((ms / 3_600_000) * 10) / 10 : null;

  // Composed from the fields above, so a comparison that found nothing says
  // nothing rather than reaching for something to report.
  const headline: string[] = [];
  if (documentsAdded.length > 0) {
    headline.push(`${documentsAdded.length} document(s) arrived: ${documentsAdded.join(", ")}.`);
  }
  if (findingsResolved.length > 0) {
    headline.push(`${findingsResolved.length} finding(s) cleared, including ${findingsResolved[0].rule_text}`);
  }
  // Only once something has moved. On two identical runs, "six findings still
  // open after the re-run" is true and reads as a result, when the result is
  // that the re-run changed nothing.
  if (findingsPersisting.length > 0 && (documentsAdded.length > 0 || findingsResolved.length > 0 || findingsNew.length > 0)) {
    headline.push(`${findingsPersisting.length} finding(s) still open after the re-run.`);
  }
  if (findingsNew.length > 0) {
    headline.push(`${findingsNew.length} finding(s) appeared that the first run did not raise.`);
  }
  if (triageBand.changed) headline.push(`Triage moved ${triageBand.before} → ${triageBand.after}.`);
  if (appetite.changed) headline.push(`Appetite moved ${appetite.before} → ${appetite.after}.`);
  if (premium.changed && premium.before != null && premium.after != null) {
    const direction = premium.after > premium.before ? "up" : "down";
    headline.push(
      `Indicative premium ${direction} ${money(Math.abs(premium.after - premium.before))}, ${money(premium.before)} → ${money(premium.after)}.`
    );
  }
  if (headline.length === 0) {
    headline.push("Nothing material changed between these two runs.");
  }

  return {
    submissionRef: o.submissionRef,
    insured: n.executiveSummary?.insured ?? o.executiveSummary?.insured ?? null,
    older: { id: older.id, createdAt: older.createdAt, state: older.state },
    newer: { id: newer.id, createdAt: newer.createdAt, state: newer.state },
    hoursBetween,
    documentsAdded,
    documentsRemoved,
    findingsResolved,
    findingsNew,
    findingsPersisting,
    verdict,
    dataQuality,
    triageBand,
    complexity,
    autonomy,
    appetite,
    composite,
    premium,
    compliance,
    completeness,
    dimensionMoves,
    headline,
  };
}
