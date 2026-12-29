// The submission workflow state machine.
//
// A submission's position in the process is a fact the business asks about
// ("how many are sitting awaiting broker information?"), so it is an explicit,
// logged state rather than something inferred from which columns happen to be
// populated. Every transition records why it happened and who caused it.

import { StateTransition, StqState } from "@/lib/underwriting-workbench/stq/types";

/**
 * Legal transitions. A pipeline that tries to jump from RECEIVED to QUOTE_READY
 * is a bug, and it should fail loudly here rather than produce a quote nobody
 * can trace back through the steps that were skipped.
 */
const ALLOWED: Record<StqState, StqState[]> = {
  RECEIVED: ["CLASSIFIED", "DECLINED"],
  CLASSIFIED: ["EXTRACTED", "INCOMPLETE", "DECLINED"],
  EXTRACTED: ["VALIDATED", "INCOMPLETE", "DECLINED"],
  VALIDATED: ["TRIAGED", "INCOMPLETE", "DECLINED"],
  // Incomplete is not a dead end: the broker loop returns here, and a
  // submission that is short of a non-critical document can still be assessed.
  INCOMPLETE: ["CLASSIFIED", "EXTRACTED", "VALIDATED", "TRIAGED", "AWAITING_BROKER", "DECLINED"],
  // Waiting on the broker. The reply re-enters the pipeline wherever the new
  // document belongs, which is why this fans back out rather than returning to
  // one fixed step.
  AWAITING_BROKER: ["CLASSIFIED", "EXTRACTED", "VALIDATED", "TRIAGED", "INCOMPLETE", "DOSSIER_READY", "REFERRED", "DECLINED"],
  // DOSSIER_READY direct from TRIAGED is the partial-dossier path: when no
  // language model is reachable, the deterministic steps still produce a
  // dossier, it simply carries no appetite position or price. The dossier says
  // so itself (completeness: "deterministic_only"), so this is a real state to
  // reach rather than a shortcut around the assessment.
  TRIAGED: ["ASSESSED", "DOSSIER_READY", "INCOMPLETE", "AWAITING_BROKER", "REFERRED", "DECLINED"],
  ASSESSED: ["PRICED", "REFERRED", "DECLINED"],
  PRICED: ["DOSSIER_READY", "REFERRED", "DECLINED"],
  // A decision can be taken on the dossier without a separate review step
  // being logged first — opening the tab is not an event worth recording.
  DOSSIER_READY: ["UW_REVIEW", "UW_APPROVED", "UW_OVERRIDE", "AWAITING_BROKER", "REFERRED", "DECLINED"],
  UW_REVIEW: ["UW_APPROVED", "UW_OVERRIDE", "AWAITING_BROKER", "REFERRED", "DECLINED", "INCOMPLETE"],
  // The two decided states carry the same options: approving does not bind
  // anyone, and a quote can still be pulled before it is issued.
  UW_APPROVED: ["QUOTE_READY", "QUOTED", "REFERRED", "DECLINED"],
  UW_OVERRIDE: ["QUOTE_READY", "QUOTED", "REFERRED", "DECLINED"],
  QUOTE_READY: ["QUOTED", "REFERRED", "DECLINED"],
  // Issued. It can still be declined — a quote can be withdrawn — but it
  // cannot go back to being a position nobody sent.
  QUOTED: ["DECLINED"],
  REFERRED: ["UW_REVIEW", "UW_APPROVED", "UW_OVERRIDE", "AWAITING_BROKER", "QUOTE_READY", "DECLINED"],
  DECLINED: [],
};

export class StateMachineError extends Error {}

export class SubmissionState {
  private current: StqState | null = null;
  private readonly log: StateTransition[] = [];

  constructor(initial: StqState = "RECEIVED", reason = "Submission received.") {
    this.transition(initial, reason, "system");
  }

  get state(): StqState {
    // Only null before the constructor's first transition, which always runs.
    return this.current as StqState;
  }

  get history(): StateTransition[] {
    return [...this.log];
  }

  canTransition(to: StqState): boolean {
    if (this.current == null) return true;
    return ALLOWED[this.current].includes(to);
  }

  transition(to: StqState, reason: string, by: "system" | "underwriter" = "system"): StateTransition {
    if (!this.canTransition(to)) {
      throw new StateMachineError(
        `Illegal state transition ${this.current} → ${to}. Allowed from ${this.current}: ${ALLOWED[this.current as StqState].join(", ") || "(none — terminal state)"}.`
      );
    }
    const entry: StateTransition = { from: this.current, to, at: new Date().toISOString(), by, reason };
    this.log.push(entry);
    this.current = to;
    return entry;
  }

  /** Restores a machine from its logged history, for a run resumed from the database. */
  static fromHistory(history: StateTransition[]): SubmissionState {
    if (history.length === 0) return new SubmissionState();
    const sm = Object.create(SubmissionState.prototype) as SubmissionState;
    // Private fields are assigned directly because the public constructor
    // would emit a spurious RECEIVED transition on top of the restored log.
    Object.assign(sm, { current: history[history.length - 1].to, log: [...history] });
    return sm;
  }
}

/**
 * What each state means, in the words someone outside the team would use.
 *
 * `UW_OVERRIDE` on a screen is jargon in the same way a bare rule code is: it
 * reads as a system status rather than as "an underwriter priced it
 * differently", which is the fact a reader of the ledger is actually after.
 */
export const STATE_LABELS: Record<StqState, string> = {
  RECEIVED: "Received",
  CLASSIFIED: "Documents identified",
  EXTRACTED: "Facts extracted",
  VALIDATED: "Checked",
  INCOMPLETE: "Information missing",
  AWAITING_BROKER: "Waiting on the broker",
  TRIAGED: "Triaged",
  ASSESSED: "Appetite assessed",
  PRICED: "Priced",
  DOSSIER_READY: "Ready for review",
  UW_REVIEW: "With the underwriter",
  UW_APPROVED: "Approved as recommended",
  UW_OVERRIDE: "Decided against the recommendation",
  QUOTE_READY: "Quote ready to issue",
  QUOTED: "Quote issued",
  REFERRED: "Referred",
  DECLINED: "Declined",
};

/** The label, falling back to the raw state for a row written by older code. */
export function stateLabel(state: string | null | undefined): string {
  if (!state) return "—";
  return STATE_LABELS[state as StqState] ?? state;
}

/**
 * A run nobody has decided yet, and that is not waiting on somebody else.
 *
 * This is the count an underwriter reads as "my queue", so the two exclusions
 * matter as much as the inclusion: a decided run is finished work, and one
 * awaiting the broker is somebody else's turn. Counting either as an open
 * decision makes a queue that never empties, which is a queue nobody trusts.
 */
export function isAwaitingDecision(state: string | null | undefined): boolean {
  if (!state) return false;
  return !DECIDED_STATES.includes(state as StqState) && state !== "AWAITING_BROKER";
}

/** Decided, one way or another. Further work on these is a new run. */
export const DECIDED_STATES: StqState[] = ["UW_APPROVED", "UW_OVERRIDE", "QUOTED", "DECLINED"];

export function isDecided(state: string | null | undefined): boolean {
  return !!state && DECIDED_STATES.includes(state as StqState);
}
