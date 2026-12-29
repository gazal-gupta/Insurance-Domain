// The book — every submission, grouped into the stages an underwriter thinks in.
//
// The workflow has seventeen states because the pipeline needs them; nobody
// scanning a list wants seventeen filters. This maps each state to one of
// seven stages, and the mapping is total on purpose: a state that fell out of
// it would vanish from every tab except "All" and nobody would know it had.
// verify:book-view asserts every declared state is placed.
//
// No model, no database: a lookup over a column that is already recorded.

import { STQ_STATES } from "@/lib/underwriting-workbench/stq/types";
import type { StqState, TriageBand } from "@/lib/underwriting-workbench/stq/types";

export type StageKey =
  | "in_progress"
  | "awaiting_broker"
  | "ready_for_review"
  | "approved"
  | "quoted"
  | "declined";

export interface StageDef {
  key: StageKey;
  label: string;
  /** What this stage means, said once, shown as a tooltip. */
  meaning: string;
  states: StqState[];
  tone: "info" | "warn" | "good" | "alert" | "unknown";
}

export const STAGES: StageDef[] = [
  {
    key: "in_progress",
    label: "In progress",
    meaning: "The workbench is still preparing it: reading, checking, profiling or pricing.",
    states: ["RECEIVED", "CLASSIFIED", "EXTRACTED", "VALIDATED", "TRIAGED", "ASSESSED", "PRICED"],
    tone: "info",
  },
  {
    key: "awaiting_broker",
    label: "Awaiting broker",
    meaning: "Something is missing, so it is the broker's turn.",
    states: ["INCOMPLETE", "AWAITING_BROKER"],
    tone: "warn",
  },
  {
    key: "ready_for_review",
    label: "Ready for review",
    meaning: "Prepared and waiting for an underwriter's decision, including referrals.",
    states: ["DOSSIER_READY", "UW_REVIEW", "REFERRED"],
    tone: "warn",
  },
  {
    key: "approved",
    label: "Approved",
    meaning: "An underwriter has decided; no quote has been issued yet.",
    states: ["UW_APPROVED", "UW_OVERRIDE", "QUOTE_READY"],
    tone: "good",
  },
  {
    key: "quoted",
    label: "Quoted",
    meaning: "A quote has been issued to the broker.",
    states: ["QUOTED"],
    tone: "good",
  },
  {
    key: "declined",
    label: "Declined",
    meaning: "Not a risk we are writing.",
    states: ["DECLINED"],
    tone: "alert",
  },
];

const STAGE_BY_STATE = new Map<string, StageDef>();
for (const s of STAGES) for (const st of s.states) STAGE_BY_STATE.set(st, s);

export function stageOf(state: string | null | undefined): StageDef | null {
  return state ? STAGE_BY_STATE.get(state) ?? null : null;
}

/** States declared by the workflow that no stage claims. Must be empty. */
export function unplacedStates(): string[] {
  return (STQ_STATES as readonly string[]).filter((s) => !STAGE_BY_STATE.has(s));
}

/** Plain-English triage: the band is a code, "attention needed" is a sentence. */
export const BAND_ATTENTION: Record<TriageBand, string> = {
  GREEN: "Low",
  AMBER: "Medium",
  RED: "High",
};

export interface BookRow {
  id: number;
  ref: string | null;
  receivedAt: string;
  insured: string | null;
  broker: string | null;
  line: string;
  sumInsured: number | null;
  inception: string | null;
  deadline: string | null;
  band: TriageBand | null;
  state: string | null;
  stage: StageKey | null;
  stateLabel: string;
  /** A re-run of a submission already in the book. */
  isRerun: boolean;
  synthetic: boolean;
  /** Values an underwriter overrode for this run; empty when none. */
  overriddenFields: { label: string; by: string }[];
  /** The underwriter's decision disagreed with the workbench's recommendation. */
  decisionOverridden: boolean;
  /** The workbench's suggested net premium; null when the run was not priced. */
  premium: number | null;
  /** When an underwriter first recorded a decision on this run; null when none has. */
  decidedAt: string | null;
}

interface RunRowForBook {
  id: number;
  created_at: string;
  submission_ref: string | null;
  product_line: string;
  state: string | null;
  triage_band: string | null;
  is_synthetic: boolean | null;
  supersedes_run_id: number | null;
  exec: {
    insured?: string | null;
    broker?: string | null;
    effectiveDate?: string | null;
    quoteDeadline?: string | null;
    totalInsuredValue?: number | null;
  } | null;
  /** dossier.overrides.applied — absent on runs saved before overrides existed. */
  ovr?: { label?: string; by?: string }[] | null;
  suggested_premium_expected?: number | null;
  decided_at?: string | null;
}

export function bookRowFromRun(r: RunRowForBook, labelOf: (s: string | null) => string): BookRow {
  const stage = stageOf(r.state);
  const band = r.triage_band === "GREEN" || r.triage_band === "AMBER" || r.triage_band === "RED" ? r.triage_band : null;
  return {
    id: r.id,
    ref: r.submission_ref,
    receivedAt: r.created_at,
    insured: r.exec?.insured ?? null,
    broker: r.exec?.broker ?? null,
    line: r.product_line,
    sumInsured: r.exec?.totalInsuredValue ?? null,
    inception: r.exec?.effectiveDate ?? null,
    deadline: r.exec?.quoteDeadline ?? null,
    band,
    state: r.state,
    stage: stage?.key ?? null,
    stateLabel: labelOf(r.state),
    isRerun: r.supersedes_run_id != null,
    synthetic: r.is_synthetic === true,
    overriddenFields: (Array.isArray(r.ovr) ? r.ovr : []).map((o) => ({ label: o.label ?? "A value", by: o.by ?? "an underwriter" })),
    decisionOverridden: r.state === "UW_OVERRIDE",
    premium: r.suggested_premium_expected ?? null,
    decidedAt: r.decided_at ?? null,
  };
}

/** Either kind of override: a value changed, or a decision against the recommendation. */
export function isOverridden(r: BookRow): boolean {
  return r.overriddenFields.length > 0 || r.decisionOverridden;
}

export function stageCounts(rows: BookRow[]): Record<StageKey | "all", number> {
  const out = { all: rows.length, in_progress: 0, awaiting_broker: 0, ready_for_review: 0, approved: 0, quoted: 0, declined: 0 };
  for (const r of rows) if (r.stage) out[r.stage] += 1;
  return out;
}
