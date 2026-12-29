// Human in the loop — the gates between a dossier and a closed claim.
//
// The pipeline stops at ADJUSTER_REVIEW. Everything after that is an act by a
// named person, taken through one of five gates:
//
//   1. Coverage decision   confirm cover, reserve rights, ask for information,
//                          refer, or propose repudiation
//   2. Reserve             proposed by one person, approved by another whose
//                          authority covers the amount
//   3. Payment             requested, sanctions-screened on the payee, approved
//                          by a second person, and released OUTSIDE this system
//   4. Recovery            pursue or not, with a reason
//   5. Closure             only when nothing is left open
//
// and two that sit alongside them and hold the payment gate shut until they
// are answered: the market gate (each following insurer's agreement, and loss
// advice to reinsurers) and the SIU decision when the fraud indicators reach
// the referral threshold.
//
// This file is a pure function from (case, dossier, action) to a new case. It
// holds no state and calls no model, so every rule in it can be tested offline.
// Each gate enforces its own preconditions and refuses with a reason; the
// screen disabling a button is a courtesy, not the control.
//
// Three things the engine will not do under any input: move money (a payment
// ends at "approved — awaiting manual release", and "paid" is a person typing
// in the bank's reference), repudiate on one person's say-so, or let the person
// who proposed a figure approve it.

import {
  ClaimDossier,
  ControlCheck,
  NtsConfig,
  NtsState,
  RecommendationStatus,
  StateTransition,
} from "@/lib/claim-workbench/nts/types";
import { ClaimState, StateMachineError } from "@/lib/claim-workbench/nts/state";
import { authorityFor, screenParties } from "@/lib/claim-workbench/nts/controls";
import { money } from "@/lib/claim-workbench/nts/text";
import { SanctionsList } from "@/lib/bordereaux-workbench/screening/uksl";

export type CoverageDecision = "confirm_cover" | "reserve_rights" | "request_information" | "refer" | "propose_repudiation";

export interface Actor {
  name: string;
  /** One of the levels in the authority table. Self-declared in this build — there is no sign-on. */
  role: string;
}

export interface PaymentRecord {
  id: string;
  kind: "interim" | "final";
  amount: number;
  payee: string;
  status: "requested" | "approved_awaiting_release" | "paid" | "rejected";
  requestedBy: Actor;
  requestedAt: string;
  requiredLevel: string;
  sanctions: ControlCheck;
  approvedBy: Actor | null;
  approvedAt: string | null;
  /** The bank's reference, typed by the person who released the payment outside this system. */
  paidReference: string | null;
  paidConfirmedBy: Actor | null;
  rejectedReason: string | null;
}

export interface CaseEvent {
  at: string;
  gate: "coverage" | "reserve" | "payment" | "recovery" | "closure" | "information" | "market" | "siu" | "underwriting";
  actor: Actor;
  action: string;
  detail: string;
  /** True when the person departed from what the dossier recommended. */
  override: boolean;
  reason: string | null;
}

/** One movement of the reserve: who proposed it, who approved it, and why. */
export interface ReserveMovement {
  at: string;
  amount: number;
  /** The approved reserve in force when this figure was proposed. */
  previousApproved: number | null;
  movement: number | null;
  /** What the dossier supported at the time, so a departure stays visible. */
  recommendedAtTime: number | null;
  proposedBy: Actor;
  approvedBy: Actor | null;
  approvedAt: string | null;
  reason: string | null;
  status: "proposed" | "approved" | "superseded";
}

export interface CaseFile {
  claimRef: string;
  currency: string;
  state: NtsState;
  stateHistory: StateTransition[];
  coverage: {
    decision: CoverageDecision | null;
    decidedBy: Actor | null;
    decidedAt: string | null;
    /** What the dossier recommended when the decision was taken. */
    recommended: RecommendationStatus;
    override: boolean;
    reason: string | null;
    repudiation: { proposedBy: Actor; reason: string; approvedBy: Actor | null } | null;
  };
  reserve: {
    recommended: number | null;
    proposed: number | null;
    proposedBy: Actor | null;
    requiredLevel: string | null;
    approved: number | null;
    approvedBy: Actor | null;
    override: boolean;
    reason: string | null;
    history: ReserveMovement[];
    /** Set when a new dossier version supports a different figure from the one approved. */
    reviewNeeded: string | null;
  };
  /** The SIU decision, required before payment when the fraud indicators reach the threshold. */
  siu: { decision: "referred" | "not_referred" | "cleared" | null; decidedBy: Actor | null; reason: string | null };
  market: {
    agreements: { party: string; agreed: boolean; reference: string; recordedBy: Actor; at: string }[];
    reinsurerNotified: { reference: string; recordedBy: Actor; at: string } | null;
  };
  /** Trigger-point findings released to the underwriter. */
  uwFeedback: { releasedBy: Actor; at: string; note: string | null } | null;
  /** The dossier version the case is currently reading. */
  dossierVersion: number;
  payments: PaymentRecord[];
  recovery: { decision: "pursue" | "not_pursued" | null; decidedBy: Actor | null; reason: string | null };
  closed: { at: string; by: Actor; reason: string } | null;
  events: CaseEvent[];
}

export type CaseAction =
  | { type: "decide_coverage"; actor: Actor; decision: CoverageDecision; reason?: string }
  | { type: "approve_repudiation"; actor: Actor; reason?: string }
  | { type: "information_received"; actor: Actor; reason?: string }
  | { type: "propose_reserve"; actor: Actor; amount: number; reason?: string }
  | { type: "approve_reserve"; actor: Actor }
  | { type: "request_payment"; actor: Actor; kind: "interim" | "final"; amount: number; payee: string }
  | { type: "approve_payment"; actor: Actor; paymentId: string }
  | { type: "reject_payment"; actor: Actor; paymentId: string; reason?: string }
  | { type: "confirm_paid"; actor: Actor; paymentId: string; reference: string }
  | { type: "decide_siu"; actor: Actor; decision: "referred" | "not_referred" | "cleared"; reason?: string }
  | { type: "record_market_agreement"; actor: Actor; party: string; agreed: boolean; reference: string }
  | { type: "record_reinsurer_notification"; actor: Actor; reference: string }
  | { type: "release_uw_feedback"; actor: Actor; reason?: string }
  | { type: "decide_recovery"; actor: Actor; pursue: boolean; reason?: string }
  | { type: "close"; actor: Actor; reason?: string };

/** A gate refused the action. The message is the reason, written for the person who tried. */
export class GateRefused extends Error {}

/** The coverage decision that follows the dossier's recommendation. Anything else is an override. */
const ALIGNED: Record<RecommendationStatus, CoverageDecision[]> = {
  SETTLEMENT_READY: ["confirm_cover"],
  COVERAGE_QUERY: ["reserve_rights", "refer"],
  INFORMATION_REQUIRED: ["request_information"],
  REFERRED: ["refer"],
};

const MIN_REASON = 15;
/** Repudiation needs sign-off at or above this position in the authority table. */
const REPUDIATION_MIN_LEVEL_INDEX = 2;

export function openCase(dossier: ClaimDossier): CaseFile {
  return {
    claimRef: dossier.claimRef,
    currency: dossier.executiveSummary.currency,
    state: dossier.state,
    stateHistory: dossier.stateHistory,
    coverage: { decision: null, decidedBy: null, decidedAt: null, recommended: dossier.executiveSummary.recommendation.status, override: false, reason: null, repudiation: null },
    reserve: {
      recommended: dossier.quantum.available ? dossier.quantum.recommendedReserve : null,
      proposed: null,
      proposedBy: null,
      requiredLevel: null,
      approved: null,
      approvedBy: null,
      override: false,
      reason: null,
      history: [],
      reviewNeeded: null,
    },
    siu: { decision: null, decidedBy: null, reason: null },
    market: { agreements: [], reinsurerNotified: null },
    uwFeedback: null,
    dossierVersion: 1,
    payments: [],
    recovery: { decision: null, decidedBy: null, reason: null },
    closed: null,
    events: [],
  };
}

function levelIndex(config: NtsConfig, role: string): number {
  return config.controls.authorityLimits.findIndex((l) => l.level === role);
}

function requireActor(config: NtsConfig, actor: Actor): number {
  if (!actor?.name?.trim()) throw new GateRefused("A named person must take this action.");
  const idx = levelIndex(config, actor.role);
  if (idx === -1) throw new GateRefused(`"${actor.role}" is not a role in the claims authority table.`);
  return idx;
}

function requireReason(reason: string | undefined, why: string): string {
  const r = (reason ?? "").trim();
  if (r.length < MIN_REASON) throw new GateRefused(`${why} A reason of at least ${MIN_REASON} characters is required and is kept on the file.`);
  return r;
}

const samePerson = (a: Actor | null, b: Actor) => a != null && a.name.trim().toLowerCase() === b.name.trim().toLowerCase();

function committed(c: CaseFile): number {
  return c.payments.filter((p) => p.status !== "rejected").reduce((s, p) => s + p.amount, 0);
}

/** Everything outside the payment gate itself that holds it shut. */
export function paymentBlockers(c: CaseFile, dossier: ClaimDossier): string[] {
  const out: string[] = [];
  if (dossier.fraud.referralRecommended) {
    if (c.siu.decision == null) out.push(`The fraud indicators are at ${dossier.fraud.score}/100, at or above the referral threshold of ${dossier.fraud.threshold}. An SIU decision must be recorded first.`);
    else if (c.siu.decision === "referred") out.push("The claim is with SIU. No payment can be requested until SIU has cleared it.");
  } else if (c.siu.decision === "referred") {
    out.push("The claim is with SIU. No payment can be requested until SIU has cleared it.");
  }
  for (const need of dossier.market.agreementsRequired) {
    const latest = [...c.market.agreements].reverse().find((a) => a.party === need.party);
    if (!latest) out.push(`${need.party} has not recorded its agreement.`);
    else if (!latest.agreed) out.push(`${need.party} has recorded that it does not agree (reference ${latest.reference}).`);
  }
  if (dossier.market.reinsurance?.notificationRequired && !c.market.reinsurerNotified) {
    out.push(`Loss advice under the ${dossier.market.reinsurance.treaty} has not been recorded.`);
  }
  return out;
}

function recoveryOpen(dossier: ClaimDossier): boolean {
  return dossier.facts.third_parties.length > 0 || (dossier.assessment?.recovery.potential ?? "none") !== "none";
}

export function applyAction(
  current: CaseFile,
  dossier: ClaimDossier,
  config: NtsConfig,
  action: CaseAction,
  opts: { loadRegister?: () => SanctionsList; now?: string } = {}
): CaseFile {
  const now = opts.now ?? new Date().toISOString();
  const c: CaseFile = structuredClone(current);
  const cur = c.currency;
  const sm = ClaimState.fromHistory(c.stateHistory);
  const actorLevel = requireActor(config, action.actor);

  if (c.closed) throw new GateRefused("The claim is closed. No further action can be recorded on it.");
  if (c.state === "REPUDIATED" && action.type !== "close" && action.type !== "decide_recovery") {
    throw new GateRefused("Cover has been repudiated. The only remaining actions are the recovery decision and closure.");
  }

  const move = (to: NtsState, reason: string) => {
    if (sm.state === to) return;
    try {
      sm.transition(to, reason, "adjuster");
    } catch (err) {
      if (err instanceof StateMachineError) throw new GateRefused(err.message);
      throw err;
    }
  };
  const log = (gate: CaseEvent["gate"], what: string, detail: string, override = false, reason: string | null = null) =>
    c.events.push({ at: now, gate, actor: action.actor, action: what, detail, override, reason });
  const maybeSettlementReady = () => {
    if (c.coverage.decision === "confirm_cover" && c.reserve.approved != null) {
      move("SETTLEMENT_READY", `Cover confirmed by ${c.coverage.decidedBy?.name} and reserve of ${money(c.reserve.approved, cur)} approved by ${c.reserve.approvedBy?.name}.`);
    }
  };

  switch (action.type) {
    // --- Gate 1: coverage -------------------------------------------------------
    case "decide_coverage": {
      const sanctions = dossier.controls.checks.find((x) => x.id === "CT-1");
      if (action.decision === "confirm_cover" && sanctions?.status === "FAIL") {
        throw new GateRefused("Cover cannot be confirmed while there is an unresolved sanctions match. Refer to the sanctions officer.");
      }
      const override = !ALIGNED[c.coverage.recommended].includes(action.decision);
      let reason = action.reason?.trim() || null;
      if (override) reason = requireReason(action.reason, `The dossier recommended ${c.coverage.recommended.replace(/_/g, " ").toLowerCase()}; this decision departs from it.`);
      if (action.decision === "propose_repudiation") {
        reason = requireReason(action.reason, "A proposal to repudiate must state its grounds.");
        if (actorLevel < 1) throw new GateRefused("A proposal to repudiate must come from a Senior adjuster or above.");
      }
      if (action.decision === "reserve_rights") reason = requireReason(action.reason, "A reservation of rights must state what is reserved and why.");

      c.coverage = { ...c.coverage, decision: action.decision, decidedBy: action.actor, decidedAt: now, override, reason, repudiation: null };

      if (action.decision === "confirm_cover") {
        log("coverage", "Cover confirmed", "Cover confirmed by the adjuster.", override, reason);
        maybeSettlementReady();
      } else if (action.decision === "reserve_rights") {
        move("REFERRED", `Rights reserved by ${action.actor.name}; referred for a coverage decision.`);
        log("coverage", "Rights reserved", "Coverage position held; rights reserved pending investigation. No payment may be requested until cover is confirmed.", override, reason);
      } else if (action.decision === "refer") {
        move("REFERRED", `Referred by ${action.actor.name}.`);
        log("coverage", "Referred", "Referred for technical review.", override, reason);
      } else if (action.decision === "request_information") {
        if (sm.state === "REFERRED") move("ADJUSTER_REVIEW", `Returned from referral by ${action.actor.name}.`);
        move("INFORMATION_REQUESTED", `Information requested by ${action.actor.name}.`);
        log("information", "Information requested", "The request to the broker was released by the adjuster. The handling clock continues to run.", override, reason);
      } else {
        c.coverage.repudiation = { proposedBy: action.actor, reason: reason as string, approvedBy: null };
        move("REFERRED", `Repudiation proposed by ${action.actor.name}; awaiting a second approval.`);
        log("coverage", "Repudiation proposed", `Awaiting approval by ${config.controls.authorityLimits[REPUDIATION_MIN_LEVEL_INDEX]?.level ?? "a senior authority"} or above. Nothing has been communicated.`, override, reason);
      }
      break;
    }

    case "approve_repudiation": {
      const proposal = c.coverage.repudiation;
      if (!proposal || c.coverage.decision !== "propose_repudiation") throw new GateRefused("There is no repudiation proposal to approve.");
      if (proposal.approvedBy) throw new GateRefused("The repudiation has already been approved.");
      if (samePerson(proposal.proposedBy, action.actor)) throw new GateRefused("The person who proposed the repudiation cannot approve it.");
      if (actorLevel < REPUDIATION_MIN_LEVEL_INDEX) {
        throw new GateRefused(`A repudiation must be approved by ${config.controls.authorityLimits[REPUDIATION_MIN_LEVEL_INDEX]?.level} or above.`);
      }
      if (c.payments.some((p) => p.status === "approved_awaiting_release" || p.status === "requested")) {
        throw new GateRefused("There are payments in progress. Reject them before cover is repudiated.");
      }
      proposal.approvedBy = action.actor;
      move("REPUDIATED", `Repudiation proposed by ${proposal.proposedBy.name} and approved by ${action.actor.name}.`);
      log("coverage", "Repudiation approved", "Cover repudiated on two signatures. The letter to the insured is for the adjuster to write and send; it must give the reasons.", false, action.reason?.trim() || null);
      break;
    }

    case "information_received": {
      if (c.state !== "INFORMATION_REQUESTED") throw new GateRefused("No information request is outstanding.");
      move("ADJUSTER_REVIEW", `Information received, recorded by ${action.actor.name}.`);
      c.coverage = { ...c.coverage, decision: null, decidedBy: null, decidedAt: null, override: false, reason: null };
      log("information", "Information received", "Returned to adjuster review. Re-run the pack with the new documents so the dossier reflects them.", false, action.reason?.trim() || null);
      break;
    }

    // --- Gate 2: reserve --------------------------------------------------------
    case "propose_reserve": {
      if (!Number.isFinite(action.amount) || action.amount <= 0) throw new GateRefused("A reserve must be a positive amount.");
      const amount = Math.round(action.amount);
      const override = c.reserve.recommended == null || amount !== c.reserve.recommended;
      let reason = action.reason?.trim() || null;
      if (override) {
        reason = requireReason(
          action.reason,
          c.reserve.recommended == null ? "No reserve could be computed for this claim." : `The dossier supports ${money(c.reserve.recommended, cur)}; ${money(amount, cur)} departs from it.`
        );
      }
      if (committed(c) > amount) throw new GateRefused(`Payments of ${money(committed(c), cur)} are already requested or made; the reserve cannot be set below them.`);
      const required = authorityFor(amount, config.controls.authorityLimits);
      const previousApproved = c.reserve.approved;
      const history = c.reserve.history.map((h) => (h.status === "proposed" ? { ...h, status: "superseded" as const } : h));
      history.push({
        at: now,
        amount,
        previousApproved,
        movement: previousApproved == null ? null : amount - previousApproved,
        recommendedAtTime: c.reserve.recommended,
        proposedBy: action.actor,
        approvedBy: null,
        approvedAt: null,
        reason,
        status: "proposed",
      });
      c.reserve = { ...c.reserve, proposed: amount, proposedBy: action.actor, requiredLevel: required.level, approved: null, approvedBy: null, override, reason, history, reviewNeeded: null };
      log("reserve", "Reserve proposed", `${money(amount, cur)} proposed. Approval required from: ${required.level}.`, override, reason);
      break;
    }

    case "approve_reserve": {
      if (c.reserve.proposed == null || !c.reserve.proposedBy) throw new GateRefused("No reserve has been proposed.");
      if (c.reserve.approved != null) throw new GateRefused("The reserve has already been approved. Propose a new figure to change it.");
      if (samePerson(c.reserve.proposedBy, action.actor)) throw new GateRefused("The person who proposed the reserve cannot approve it.");
      const required = authorityFor(c.reserve.proposed, config.controls.authorityLimits);
      if (actorLevel < required.index) {
        throw new GateRefused(`${money(c.reserve.proposed, cur)} is above the authority of ${action.actor.role}. It needs: ${required.level}.`);
      }
      c.reserve.approved = c.reserve.proposed;
      c.reserve.approvedBy = action.actor;
      const openMovement = [...c.reserve.history].reverse().find((h) => h.status === "proposed");
      if (openMovement) {
        openMovement.status = "approved";
        openMovement.approvedBy = action.actor;
        openMovement.approvedAt = now;
      }
      log("reserve", "Reserve approved", `${money(c.reserve.approved, cur)} approved at ${action.actor.role} authority.`);
      maybeSettlementReady();
      break;
    }

    // --- Gate 3: payment --------------------------------------------------------
    case "request_payment": {
      if (c.coverage.decision !== "confirm_cover") throw new GateRefused("No payment can be requested until an adjuster has confirmed cover.");
      if (c.reserve.approved == null) throw new GateRefused("No payment can be requested until the reserve has been approved.");
      const held = paymentBlockers(c, dossier);
      if (held.length > 0) throw new GateRefused(`No payment can be requested yet. ${held.join(" ")}`);
      if (c.reserve.reviewNeeded) throw new GateRefused(`The reserve needs review before a further payment: ${c.reserve.reviewNeeded}`);
      if (!Number.isFinite(action.amount) || action.amount <= 0) throw new GateRefused("A payment must be a positive amount.");
      if (!action.payee?.trim()) throw new GateRefused("A payment must name its payee.");
      const amount = Math.round(action.amount);
      const already = committed(c);
      if (already + amount > c.reserve.approved) {
        throw new GateRefused(`${money(amount, cur)} would take payments to ${money(already + amount, cur)}, above the approved reserve of ${money(c.reserve.approved, cur)}. Increase the reserve first.`);
      }
      if (action.kind === "interim") {
        const cap = Math.floor((config.handling.interimPaymentMaxPct / 100) * c.reserve.approved);
        const interims = c.payments.filter((p) => p.kind === "interim" && p.status !== "rejected").reduce((s, p) => s + p.amount, 0);
        if (interims + amount > cap) {
          throw new GateRefused(`Interim payments are limited to ${config.handling.interimPaymentMaxPct}% of the approved reserve (${money(cap, cur)}). ${money(interims, cur)} is already committed.`);
        }
      }
      if (action.kind === "final" && c.payments.some((p) => p.kind === "final" && p.status !== "rejected")) {
        throw new GateRefused("A final payment has already been requested.");
      }

      // The payee is screened here, at the gate, on the name actually being paid.
      const sanctions = screenParties([{ name: action.payee.trim(), role: "payee" }], now, opts.loadRegister);
      if (sanctions.status !== "PASS") {
        throw new GateRefused(
          sanctions.status === "FAIL"
            ? `Payment refused: ${sanctions.detail}`
            : `Payment refused: the payee could not be screened. ${sanctions.detail}`
        );
      }
      const required = authorityFor(amount, config.controls.authorityLimits);
      const id = `PAY-${String(c.payments.length + 1).padStart(3, "0")}`;
      c.payments.push({
        id,
        kind: action.kind,
        amount,
        payee: action.payee.trim(),
        status: "requested",
        requestedBy: action.actor,
        requestedAt: now,
        requiredLevel: required.level,
        sanctions,
        approvedBy: null,
        approvedAt: null,
        paidReference: null,
        paidConfirmedBy: null,
        rejectedReason: null,
      });
      log("payment", `${action.kind === "interim" ? "Interim" : "Final"} payment requested`, `${id}: ${money(amount, cur)} to ${action.payee.trim()}. Payee screened clean. Approval required from: ${required.level}.`);
      break;
    }

    case "approve_payment": {
      const p = c.payments.find((x) => x.id === action.paymentId);
      if (!p) throw new GateRefused(`No payment ${action.paymentId}.`);
      if (p.status !== "requested") throw new GateRefused(`${p.id} is ${p.status.replace(/_/g, " ")} and cannot be approved.`);
      if (samePerson(p.requestedBy, action.actor)) throw new GateRefused("The person who requested the payment cannot approve it.");
      const required = authorityFor(p.amount, config.controls.authorityLimits);
      if (actorLevel < required.index) throw new GateRefused(`${money(p.amount, cur)} is above the authority of ${action.actor.role}. It needs: ${required.level}.`);
      p.status = "approved_awaiting_release";
      p.approvedBy = action.actor;
      p.approvedAt = now;
      log("payment", "Payment approved", `${p.id}: ${money(p.amount, cur)} approved. It has NOT been paid — release is made in the finance system by a person, and confirmed back here.`);
      break;
    }

    case "reject_payment": {
      const p = c.payments.find((x) => x.id === action.paymentId);
      if (!p) throw new GateRefused(`No payment ${action.paymentId}.`);
      if (p.status === "paid") throw new GateRefused(`${p.id} has been paid and cannot be rejected here.`);
      if (p.status === "rejected") throw new GateRefused(`${p.id} has already been rejected.`);
      p.rejectedReason = requireReason(action.reason, "Rejecting a payment must be explained.");
      p.status = "rejected";
      log("payment", "Payment rejected", `${p.id}: ${money(p.amount, cur)} rejected.`, false, p.rejectedReason);
      break;
    }

    case "confirm_paid": {
      const p = c.payments.find((x) => x.id === action.paymentId);
      if (!p) throw new GateRefused(`No payment ${action.paymentId}.`);
      if (p.status !== "approved_awaiting_release") throw new GateRefused(`${p.id} is ${p.status.replace(/_/g, " ")}; only an approved payment can be confirmed as paid.`);
      if (!action.reference?.trim()) throw new GateRefused("Confirming a payment needs the bank or finance-system reference for it.");
      p.status = "paid";
      p.paidReference = action.reference.trim();
      p.paidConfirmedBy = action.actor;
      log("payment", "Payment confirmed as paid", `${p.id}: ${money(p.amount, cur)} recorded as paid, reference ${p.paidReference}. Recorded from a person's confirmation; this system did not make the payment.`);
      break;
    }

    // --- SIU ---------------------------------------------------------------------
    case "decide_siu": {
      const reason = requireReason(action.reason, "An SIU decision must be explained.");
      if (action.decision === "cleared") {
        if (c.siu.decision !== "referred") throw new GateRefused("Only a claim that has been referred to SIU can be cleared by it.");
        if (samePerson(c.siu.decidedBy, action.actor)) throw new GateRefused("The person who referred the claim to SIU cannot be the one to clear it.");
      }
      if (action.decision === "not_referred" && dossier.fraud.referralRecommended && actorLevel < 1) {
        throw new GateRefused("Deciding not to refer a claim at or above the fraud threshold needs a Senior adjuster or above.");
      }
      const override = action.decision === "not_referred" && dossier.fraud.referralRecommended;
      c.siu = { decision: action.decision, decidedBy: action.actor, reason };
      log(
        "siu",
        action.decision === "referred" ? "Referred to SIU" : action.decision === "cleared" ? "Cleared by SIU" : "Not referred to SIU",
        action.decision === "referred"
          ? "Payments are held until SIU clears the claim. The indicator narrative is ready for the fraud workbench."
          : action.decision === "cleared"
            ? "SIU has cleared the claim; the payment gate is no longer held on this ground."
            : `Decision not to refer, with indicators at ${dossier.fraud.score}/100.`,
        override,
        reason
      );
      break;
    }

    // --- Market ------------------------------------------------------------------
    case "record_market_agreement": {
      const need = dossier.market.agreementsRequired.find((a) => a.party === action.party);
      if (!need) throw new GateRefused(`${action.party || "That party"} is not an insurer whose agreement this claim requires.`);
      if (!action.reference?.trim()) throw new GateRefused("Recording a market agreement needs its reference — the message or system entry in which the insurer gave it.");
      c.market.agreements.push({ party: action.party, agreed: action.agreed, reference: action.reference.trim(), recordedBy: action.actor, at: now });
      log("market", action.agreed ? "Follower agreement recorded" : "Follower disagreement recorded", `${action.party}: ${action.agreed ? "agrees" : "does NOT agree"} — reference ${action.reference.trim()}. Recorded from what the insurer said; this system did not obtain it.`);
      break;
    }

    case "record_reinsurer_notification": {
      if (!dossier.market.reinsurance?.notificationRequired) throw new GateRefused("This claim does not reach the reinsurance treaty; there is no loss advice to record.");
      if (!action.reference?.trim()) throw new GateRefused("Recording the loss advice needs the reference under which it was sent.");
      c.market.reinsurerNotified = { reference: action.reference.trim(), recordedBy: action.actor, at: now };
      log("market", "Reinsurer loss advice recorded", `Loss advice under the ${dossier.market.reinsurance.treaty} recorded as sent, reference ${action.reference.trim()}. A person sent it; this system drafted it.`);
      break;
    }

    // --- Underwriting feedback ---------------------------------------------------
    case "release_uw_feedback": {
      if (dossier.triggers.underwritingFeedback.length === 0) throw new GateRefused("No underwriting trigger point fired, so there is no feedback to release.");
      if (c.uwFeedback) throw new GateRefused("The underwriting feedback has already been released.");
      c.uwFeedback = { releasedBy: action.actor, at: now, note: action.reason?.trim() || null };
      log("underwriting", "Underwriting feedback released", `${dossier.triggers.underwritingFeedback.length} finding(s) released to the underwriter of ${dossier.underwritingFile.submissionRef}.`, false, action.reason?.trim() || null);
      break;
    }

    // --- Gate 4: recovery -------------------------------------------------------
    case "decide_recovery": {
      const reason = requireReason(action.reason, "A recovery decision must be explained either way.");
      c.recovery = { decision: action.pursue ? "pursue" : "not_pursued", decidedBy: action.actor, reason };
      log("recovery", action.pursue ? "Recovery to be pursued" : "Recovery not pursued", action.pursue ? "Instruct recovery; preserve evidence and put the third party on notice." : "No recovery action.", false, reason);
      break;
    }

    // --- Gate 5: closure --------------------------------------------------------
    case "close": {
      const open: string[] = [];
      const inFlight = c.payments.filter((p) => p.status === "requested" || p.status === "approved_awaiting_release");
      if (inFlight.length > 0) open.push(`${inFlight.length} payment(s) requested or approved but not confirmed as paid`);
      if (c.state !== "REPUDIATED") {
        if (c.coverage.decision !== "confirm_cover") open.push("no coverage decision confirming cover (or an approved repudiation)");
        if (!c.payments.some((p) => p.kind === "final" && p.status === "paid")) open.push("no final payment confirmed as paid");
      }
      if (dossier.triggers.underwritingFeedback.length > 0 && !c.uwFeedback) open.push("underwriting trigger points fired and the feedback has not been released to the underwriter");
      if (c.siu.decision === "referred") open.push("the claim is with SIU");
      if (recoveryOpen(dossier) && c.recovery.decision == null) open.push("a third party is named on the file and no recovery decision has been recorded");
      if (open.length > 0) throw new GateRefused(`The claim cannot be closed: ${open.join("; ")}.`);
      const reason = requireReason(action.reason, "Closing a claim must be explained.");
      c.closed = { at: now, by: action.actor, reason };
      log("closure", "Claim closed", `Closed with ${money(c.payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0), cur)} paid${c.recovery.decision === "pursue" ? "; recovery continues" : ""}.`, false, reason);
      break;
    }
  }

  c.state = sm.state;
  c.stateHistory = sm.history;
  return c;
}

export interface GateStatus {
  gate: "coverage" | "reserve" | "market" | "siu" | "payment" | "recovery" | "underwriting" | "closure";
  title: string;
  status: "open" | "done" | "blocked" | "not_required";
  summary: string;
}

/** Where each gate stands, for display. The rules themselves live in applyAction. */
export function gateStatuses(c: CaseFile, dossier: ClaimDossier): GateStatus[] {
  const cur = c.currency;
  const paid = c.payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const inFlight = c.payments.filter((p) => p.status === "requested" || p.status === "approved_awaiting_release");
  const repudiated = c.state === "REPUDIATED";
  const held = paymentBlockers(c, dossier);
  const canPay = c.coverage.decision === "confirm_cover" && c.reserve.approved != null && held.length === 0;
  const agreementsNeeded = dossier.market.agreementsRequired;
  const agreed = agreementsNeeded.filter((n) => [...c.market.agreements].reverse().find((a) => a.party === n.party)?.agreed === true).length;
  const riNeeded = dossier.market.reinsurance?.notificationRequired === true;
  const marketOpen = agreed < agreementsNeeded.length || (riNeeded && !c.market.reinsurerNotified);
  const finalPaid = c.payments.some((p) => p.kind === "final" && p.status === "paid");

  return [
    {
      gate: "coverage",
      title: "1. Coverage decision",
      status: repudiated || c.coverage.decision === "confirm_cover" ? "done" : "open",
      summary: repudiated
        ? `Repudiated — proposed by ${c.coverage.repudiation?.proposedBy.name}, approved by ${c.coverage.repudiation?.approvedBy?.name}.`
        : c.coverage.decision == null
          ? `Awaiting an adjuster. The dossier recommends: ${c.coverage.recommended.replace(/_/g, " ").toLowerCase()}.`
          : c.coverage.decision === "confirm_cover"
            ? `Cover confirmed by ${c.coverage.decidedBy?.name}${c.coverage.override ? " — against the dossier's recommendation" : ""}.`
            : c.coverage.decision === "propose_repudiation"
              ? `Repudiation proposed by ${c.coverage.decidedBy?.name}; awaiting a second approval.`
              : `${c.coverage.decision.replace(/_/g, " ")} — recorded by ${c.coverage.decidedBy?.name}.`,
    },
    {
      gate: "reserve",
      title: "2. Reserve",
      status: repudiated ? "not_required" : c.reserve.approved != null ? "done" : "open",
      summary:
        c.reserve.approved != null
          ? `${money(c.reserve.approved, cur)} approved by ${c.reserve.approvedBy?.name} (proposed by ${c.reserve.proposedBy?.name}).`
          : c.reserve.proposed != null
            ? `${money(c.reserve.proposed, cur)} proposed by ${c.reserve.proposedBy?.name}; needs approval from ${c.reserve.requiredLevel}, by someone else.`
            : c.reserve.recommended != null
              ? `Not yet proposed. The documents support ${money(c.reserve.recommended, cur)}.`
              : "Not yet proposed. No reserve could be computed.",
    },
    {
      gate: "market",
      title: "Market — followers and reinsurers",
      status: agreementsNeeded.length === 0 && !riNeeded ? "not_required" : marketOpen ? "open" : "done",
      summary:
        agreementsNeeded.length === 0 && !riNeeded
          ? "The lead may agree this claim for the market and it does not reach the reinsurance treaty."
          : `${agreed} of ${agreementsNeeded.length} follower agreement(s) recorded${riNeeded ? `; reinsurer loss advice ${c.market.reinsurerNotified ? `recorded (${c.market.reinsurerNotified.reference})` : "not yet recorded"}` : ""}.`,
    },
    {
      gate: "siu",
      title: "SIU decision",
      status: c.siu.decision === "referred" ? "open" : c.siu.decision != null ? "done" : dossier.fraud.referralRecommended ? "open" : "not_required",
      summary:
        c.siu.decision == null
          ? dossier.fraud.referralRecommended
            ? `Required: fraud indicators ${dossier.fraud.score}/100 against a threshold of ${dossier.fraud.threshold}.`
            : `Not required: fraud indicators ${dossier.fraud.score}/100, below the threshold of ${dossier.fraud.threshold}.`
          : `${c.siu.decision.replace(/_/g, " ")} — ${c.siu.decidedBy?.name}.`,
    },
    {
      gate: "payment",
      title: "3. Payment",
      status: repudiated ? "not_required" : !canPay ? "blocked" : finalPaid ? "done" : "open",
      summary: !canPay && !repudiated
        ? `Blocked until cover is confirmed and the reserve is approved${held.length > 0 ? `, and: ${held.join(" ")}` : "."}`
        : `${money(paid, cur)} confirmed as paid; ${inFlight.length} in progress. This system records approvals — it does not release funds.`,
    },
    {
      gate: "recovery",
      title: "4. Recovery",
      status: c.recovery.decision != null ? "done" : recoveryOpen(dossier) ? "open" : "not_required",
      summary:
        c.recovery.decision != null
          ? `${c.recovery.decision === "pursue" ? "To be pursued" : "Not pursued"} — ${c.recovery.decidedBy?.name}.`
          : recoveryOpen(dossier)
            ? `A decision is needed: ${dossier.facts.third_parties.join(", ") || dossier.assessment?.recovery.thirdParty || "a third party"} is named on the file.`
            : "No third party is named on the file.",
    },
    {
      gate: "underwriting",
      title: "Feedback to underwriting",
      status: dossier.triggers.underwritingFeedback.length === 0 ? "not_required" : c.uwFeedback ? "done" : "open",
      summary:
        dossier.triggers.underwritingFeedback.length === 0
          ? "No underwriting trigger point fired."
          : c.uwFeedback
            ? `Released by ${c.uwFeedback.releasedBy.name}.`
            : `${dossier.triggers.underwritingFeedback.length} finding(s) waiting to be released to the underwriter of ${dossier.underwritingFile.submissionRef}.`,
    },
    {
      gate: "closure",
      title: "5. Closure",
      status: c.closed ? "done" : "open",
      summary: c.closed ? `Closed by ${c.closed.by.name}.` : "Open.",
    },
  ];
}

/**
 * Moves an open case onto a new version of its dossier — a late document has
 * arrived and the pack has been re-read. Nothing a person decided is undone:
 * the coverage decision, the approved reserve and every payment stand. What
 * changes is what the case is being compared against, and the log says so.
 */
export function rebaseCase(current: CaseFile, next: ClaimDossier, version: number, summary: string, now = new Date().toISOString()): CaseFile {
  const c: CaseFile = structuredClone(current);
  const cur = c.currency;
  const newRecommended = next.quantum.available ? next.quantum.recommendedReserve : null;
  const notes: string[] = [summary];

  if (c.coverage.decision != null && c.coverage.recommended !== next.executiveSummary.recommendation.status) {
    notes.push(`The recommendation was ${c.coverage.recommended.replace(/_/g, " ").toLowerCase()} when the coverage decision was recorded and is now ${next.executiveSummary.recommendation.status.replace(/_/g, " ").toLowerCase()}. The decision stands until a person changes it.`);
  }
  if (c.reserve.approved != null && newRecommended != null && newRecommended !== c.reserve.approved) {
    c.reserve.reviewNeeded = `the approved reserve is ${money(c.reserve.approved, cur)}; version ${version} of the dossier supports ${money(newRecommended, cur)}. Propose a reserve (the same figure with a reason, or a new one) to clear this.`;
    notes.push(`Reserve review needed: ${c.reserve.reviewNeeded}`);
  }
  if (c.coverage.decision == null) c.coverage.recommended = next.executiveSummary.recommendation.status;
  c.reserve.recommended = newRecommended;
  c.dossierVersion = version;
  c.events.push({ at: now, gate: "information", actor: { name: "System", role: "Pipeline" }, action: `Dossier updated to version ${version}`, detail: notes.join(" "), override: false, reason: null });
  return c;
}
