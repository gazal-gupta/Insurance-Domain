// The assurance summary: what the models did, and where code overruled them.
//
// Everything here was already recorded — the audit log says who served each
// call, and every anchored dimension keeps the model's own figure beside the
// one computed from documents. None of it was on a screen, so the questions the
// people who sign this off actually ask had no answer: which model is
// answering, how often does this degrade and why, and where does the model
// disagree with the arithmetic.
//
// Three rules, the same ones the rest of the workbench runs on:
//
//  - **Real and synthetic are counted separately, never combined.** A demo pack
//    in an assurance figure is worse than no figure.
//  - **A call nobody answered is its own outcome**, not a missing row. The
//    provider column is null when the chain failed, and that null is the most
//    important value in the table.
//  - **Disagreement is reported as a gap in points**, never as a confidence or
//    an accuracy. Nothing here is graded against ground truth, so calling it
//    accuracy would be inventing a benchmark.
//
// Pure functions over rows, so `verify:assurance` can feed them a book without
// a database.

import { RiskDossier } from "@/lib/underwriting-workbench/stq/types";

export interface ProviderRow {
  provider: string;
  model: string;
  calls: number;
  avgDurationMs: number | null;
  tokens: number;
}

export interface DisagreementRow {
  dimension: string;
  /** Runs where this dimension was scored by code and the model also scored it. */
  comparisons: number;
  /** Mean of (code score − model score). Signed: direction is the finding. */
  avgGap: number;
  /** Comparisons where they differed by more than 20 points. */
  wideGaps: number;
  /** The widest single disagreement, with the run it came from. */
  widest: { gap: number; codeScore: number; modelScore: number; submissionRef: string } | null;
}

export interface DegradationRow {
  step: string;
  runs: number;
  reasons: string[];
}

export interface AssuranceSet {
  runs: number;
  providers: ProviderRow[];
  /** Calls where the chain produced nothing. Separate, because it is a failure. */
  unanswered: number;
  disagreements: DisagreementRow[];
  degradations: DegradationRow[];
  /** Runs that produced a full dossier, and runs that stopped short. */
  fullDossiers: number;
  partialDossiers: number;
  /** Documents the classifier deferred, and documents nobody could read. */
  deferredDocuments: number;
  unreadableDocuments: number;
}

export interface RunRow {
  id: number;
  submission_ref: string;
  is_synthetic: boolean;
  dossier: RiskDossier | null;
}

export interface AuditRow {
  stq_run_id: number | null;
  agent_name: string | null;
  provider: string | null;
  model: string | null;
  duration_ms: number | null;
  tokens: number | null;
}

export function emptyAssuranceSet(): AssuranceSet {
  return {
    runs: 0,
    providers: [],
    unanswered: 0,
    disagreements: [],
    degradations: [],
    fullDossiers: 0,
    partialDossiers: 0,
    deferredDocuments: 0,
    unreadableDocuments: 0,
  };
}

export function summariseAssurance(runs: RunRow[], audit: AuditRow[]): AssuranceSet {
  const set = emptyAssuranceSet();
  set.runs = runs.length;

  // --- Who answered ---------------------------------------------------------
  const byProvider = new Map<string, { calls: number; duration: number; timed: number; tokens: number }>();
  for (const row of audit) {
    if (!row.provider) {
      // Null means the chain was tried and nothing served. Counting it as a
      // provider called "unknown" would hide a failure inside a mix.
      set.unanswered += 1;
      continue;
    }
    const key = `${row.provider}||${row.model ?? "unnamed model"}`;
    const slot = byProvider.get(key) ?? { calls: 0, duration: 0, timed: 0, tokens: 0 };
    slot.calls += 1;
    if (row.duration_ms != null) {
      slot.duration += row.duration_ms;
      slot.timed += 1;
    }
    slot.tokens += row.tokens ?? 0;
    byProvider.set(key, slot);
  }
  set.providers = Array.from(byProvider, ([key, v]) => {
    const [provider, model] = key.split("||");
    return {
      provider,
      model,
      calls: v.calls,
      avgDurationMs: v.timed > 0 ? Math.round(v.duration / v.timed) : null,
      tokens: v.tokens,
    };
  }).sort((a, b) => b.calls - a.calls);

  // --- Where code overruled the model --------------------------------------
  const byDimension = new Map<
    string,
    { gaps: number[]; widest: DisagreementRow["widest"] }
  >();
  const byStep = new Map<string, { runs: number; reasons: Set<string> }>();

  for (const run of runs) {
    const d = run.dossier;
    if (!d) continue;

    if (d.completeness === "full") set.fullDossiers += 1;
    else set.partialDossiers += 1;

    for (const s of d.stepsNotRun ?? []) {
      const slot = byStep.get(s.step) ?? { runs: 0, reasons: new Set<string>() };
      slot.runs += 1;
      slot.reasons.add(s.reason);
      byStep.set(s.step, slot);
    }

    const deferred = d.validation?.findings?.find((f) => f.rule_id === "V012" && f.status === "fail");
    if (deferred) set.deferredDocuments += deferred.evidence?.length ?? 1;
    const unreadable = d.validation?.findings?.find((f) => f.rule_id === "V013" && f.status === "fail");
    if (unreadable) set.unreadableDocuments += unreadable.evidence?.length ?? 1;

    for (const [dimension, score] of Object.entries(d.appetite?.dimensionScores ?? {})) {
      // Only anchored dimensions carry the model's figure beside the computed
      // one; the rest were never overruled, so there is nothing to compare.
      if (!score.anchor) continue;
      const gap = score.score - score.anchor.modelScore;
      const slot = byDimension.get(dimension) ?? { gaps: [], widest: null };
      slot.gaps.push(gap);
      if (slot.widest == null || Math.abs(gap) > Math.abs(slot.widest.gap)) {
        slot.widest = {
          gap,
          codeScore: score.score,
          modelScore: score.anchor.modelScore,
          submissionRef: run.submission_ref,
        };
      }
      byDimension.set(dimension, slot);
    }
  }

  set.disagreements = Array.from(byDimension, ([dimension, v]) => ({
    dimension,
    comparisons: v.gaps.length,
    avgGap: Math.round((v.gaps.reduce((s, g) => s + g, 0) / v.gaps.length) * 10) / 10,
    wideGaps: v.gaps.filter((g) => Math.abs(g) > 20).length,
    widest: v.widest,
  })).sort((a, b) => Math.abs(b.avgGap) - Math.abs(a.avgGap));

  set.degradations = Array.from(byStep, ([step, v]) => ({
    step,
    runs: v.runs,
    reasons: Array.from(v.reasons).slice(0, 3),
  })).sort((a, b) => b.runs - a.runs);

  return set;
}

