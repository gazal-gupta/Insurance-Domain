// The claim workflow state machine.
//
// Where a claim sits in the process is a fact the business asks about ("how
// many are waiting on the insured?"), so it is an explicit, logged state rather
// than something inferred from which columns happen to be filled. Every
// transition records why it happened and who caused it.

import { NtsState, StateTransition } from "@/lib/claim-workbench/nts/types";

/**
 * Legal transitions. A pipeline that tries to jump from NOTIFIED to
 * SETTLEMENT_READY is a bug, and it should fail loudly here rather than produce
 * a settlement nobody can trace back through the steps that were skipped.
 */
const ALLOWED: Record<NtsState, NtsState[]> = {
  NOTIFIED: ["CLASSIFIED"],
  CLASSIFIED: ["EXTRACTED"],
  EXTRACTED: ["VALIDATED", "INCOMPLETE"],
  // Incomplete is not a dead end: the assessment still runs on what is there,
  // so the adjuster sees what can be said now rather than nothing until the
  // insured replies.
  INCOMPLETE: ["VALIDATED"],
  VALIDATED: ["COVERAGE_CHECKED"],
  COVERAGE_CHECKED: ["QUANTIFIED"],
  QUANTIFIED: ["UW_CROSS_CHECKED"],
  UW_CROSS_CHECKED: ["TRIAGED"],
  // DOSSIER_READY direct from TRIAGED is the partial-dossier path: with no
  // model reachable the deterministic steps still produce a dossier, and it
  // says so itself (completeness: "deterministic_only").
  TRIAGED: ["ASSESSED", "DOSSIER_READY"],
  ASSESSED: ["DOSSIER_READY"],
  DOSSIER_READY: ["ADJUSTER_REVIEW"],
  ADJUSTER_REVIEW: ["SETTLEMENT_READY", "REFERRED", "INFORMATION_REQUESTED", "REPUDIATED"],
  INFORMATION_REQUESTED: ["ADJUSTER_REVIEW"],
  REFERRED: ["ADJUSTER_REVIEW", "SETTLEMENT_READY", "REPUDIATED"],
  SETTLEMENT_READY: ["REFERRED"],
  REPUDIATED: [],
};

/**
 * States only a person may move a claim into. No pipeline transition leads to
 * any of them: the system recommends, and settling, referring, asking the
 * insured for more or declining cover are an adjuster's acts.
 */
const ADJUSTER_ONLY: NtsState[] = ["SETTLEMENT_READY", "REFERRED", "INFORMATION_REQUESTED", "REPUDIATED"];

export class StateMachineError extends Error {}

export class ClaimState {
  private current: NtsState | null = null;
  private readonly log: StateTransition[] = [];

  constructor(initial: NtsState = "NOTIFIED", reason = "Claim notified.") {
    this.transition(initial, reason, "system");
  }

  get state(): NtsState {
    // Only null before the constructor's first transition, which always runs.
    return this.current as NtsState;
  }

  get history(): StateTransition[] {
    return [...this.log];
  }

  canTransition(to: NtsState): boolean {
    if (this.current == null) return true;
    return ALLOWED[this.current].includes(to);
  }

  transition(to: NtsState, reason: string, by: "system" | "adjuster" = "system"): StateTransition {
    if (!this.canTransition(to)) {
      throw new StateMachineError(
        `Illegal state transition ${this.current} → ${to}. Allowed from ${this.current}: ${ALLOWED[this.current as NtsState].join(", ") || "(none — terminal state)"}.`
      );
    }
    if (by === "system" && ADJUSTER_ONLY.includes(to)) {
      throw new StateMachineError(
        `${to} can only be reached by an adjuster's decision. The pipeline recommends; it does not settle, refer or repudiate.`
      );
    }
    const entry: StateTransition = { from: this.current, to, at: new Date().toISOString(), by, reason };
    this.log.push(entry);
    this.current = to;
    return entry;
  }

  /** Restores a machine from its logged history, for a run resumed from the database. */
  static fromHistory(history: StateTransition[]): ClaimState {
    if (history.length === 0) return new ClaimState();
    const sm = Object.create(ClaimState.prototype) as ClaimState;
    // Private fields are assigned directly because the public constructor
    // would emit a spurious NOTIFIED transition on top of the restored log.
    Object.assign(sm, { current: history[history.length - 1].to, log: [...history] });
    return sm;
  }
}
