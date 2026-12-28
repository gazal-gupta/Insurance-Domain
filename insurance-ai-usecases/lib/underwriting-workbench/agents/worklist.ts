// Ranked worklist — which submission should an underwriter pick up next?
//
// The submissions list was ordered by arrival date, which is the one ordering
// that ignores everything the pipeline worked out. A book sorted by date makes
// an underwriter read a declined risk before a referred one worth six figures.
//
// Ranking is deterministic and lexicographic rather than a weighted score,
// deliberately. A single blended number would be tunable and opaque: nobody
// could say why one submission outranked another. Ordering by named factors in
// a stated precedence means every row's position has a reason, and the reasons
// are shown next to it.

export type WorklistDecision = "Accept" | "Refer" | "Decline";

export interface WorklistRow {
  id: number;
  created_at: string;
  product_line: string;
  applicant_name: string | null;
  industry: string | null;
  appetite_decision: WorklistDecision | string;
  composite_score: number | null;
  suggested_premium_expected: number | null;
  routing_priority: string | null;
  routing_target: string | null;
  stq_eligible: boolean | null;
  /** True when an underwriter has already recorded a decision on this submission. */
  actioned: boolean;
}

export interface RankedRow extends WorklistRow {
  rank: number;
  /** Why this submission sits where it does, in the order the factors were applied. */
  rankReasons: string[];
  ageDays: number;
}

/** Urgency as set by the routing agent's deterministic half. */
const PRIORITY_RANK: Record<string, number> = { Urgent: 0, High: 1, Normal: 2, Low: 3 };

/**
 * What the underwriter has to do about it, which matters more than the
 * decision itself. A Refer needs judgement and is therefore the queue's
 * purpose. An Accept that cannot auto-quote still needs someone to issue it.
 * An Accept that can auto-quote needs nothing. A Decline is already resolved.
 */
const ACTION_RANK: Record<string, number> = {
  refer: 0,
  accept_manual: 1,
  accept_stq: 2,
  decline: 3,
};

function actionClass(row: WorklistRow): { key: string; label: string } {
  if (row.appetite_decision === "Refer") return { key: "refer", label: "Referred — needs underwriter judgement" };
  if (row.appetite_decision === "Decline") return { key: "decline", label: "Declined — no action unless appealed" };
  if (row.appetite_decision === "Accept") {
    return row.stq_eligible
      ? { key: "accept_stq", label: "Accepted and auto-quotable — no manual step required" }
      : { key: "accept_manual", label: "Accepted but not auto-quotable — needs manual quote" };
  }
  return { key: "accept_manual", label: row.appetite_decision };
}

function ageInDays(createdAt: string): number {
  return Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / 86_400_000));
}

/** Beyond this, age is escalated so nothing can sit in the queue indefinitely. */
export const STALE_AFTER_DAYS = 5;

function money(n: number | null): string {
  if (n == null) return "no indicative premium";
  return `indicative premium ${n.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;
}

/**
 * Ranks submissions. Precedence, highest first:
 *
 *   1. Needs action at all — decided work and declines sink to the bottom.
 *   2. Routing urgency (Urgent → Low), a deliberate escalation by the routing rules.
 *   3. Stale — waiting longer than STALE_AFTER_DAYS. A starvation guard applied
 *      within a priority band, so endless new arrivals cannot bury old work.
 *   4. What action is required (refer → manual accept → auto-quotable).
 *   5. Indicative premium, descending — the "value" half of prioritisation.
 *   6. Oldest first, so equal-ranked work is handled fairly.
 */
export function rankWorklist(rows: WorklistRow[]): RankedRow[] {
  const enriched = rows.map((row) => {
    const age = ageInDays(row.created_at);
    const action = actionClass(row);
    const priority = row.routing_priority ?? "Normal";
    const stale = age > STALE_AFTER_DAYS && !row.actioned;

    const reasons: string[] = [];
    if (stale) reasons.push(`Waiting ${age} days — escalated so it cannot be crowded out by newer work`);
    if (priority !== "Normal") reasons.push(`Routing priority ${priority}`);
    reasons.push(action.label);
    if (row.suggested_premium_expected != null) reasons.push(money(row.suggested_premium_expected));
    if (row.composite_score != null) reasons.push(`Composite ${row.composite_score}/100`);
    if (row.routing_target) reasons.push(`Routed to ${row.routing_target}`);

    // 0 needs action · 1 open but nothing to do · 2 already decided.
    // Ordering these explicitly rather than letting two separate boolean
    // checks interact: an open decline still deserves to sit above work an
    // underwriter has already closed out.
    const tier = row.actioned ? 2 : action.key === "decline" ? 1 : 0;

    return {
      row,
      age,
      stale,
      tier,
      priorityRank: PRIORITY_RANK[priority] ?? 2,
      actionRank: ACTION_RANK[action.key] ?? 2,
      reasons,
    };
  });

  enriched.sort((a, b) => {
    // Tier before anything else. The decline case matters more than it looks:
    // routing sends every Decline to the chief underwriting officer at High
    // priority, so without this a book's declines would permanently occupy the
    // top of the queue. A decline needing attention is an appeal, and appeals
    // arrive through referral routing, not through the work queue.
    if (a.tier !== b.tier) return a.tier - b.tier;

    // Priority before staleness: "Urgent" is a deliberate escalation by the
    // routing rules, whereas staleness is an automatic guard. An explicit
    // escalation should not be displaced by something merely old.
    if (a.priorityRank !== b.priorityRank) return a.priorityRank - b.priorityRank;

    // Within a priority band, long-waiting work rises — which is where
    // starvation would otherwise happen, since new arrivals are endless.
    if (a.stale !== b.stale) return a.stale ? -1 : 1;

    if (a.actionRank !== b.actionRank) return a.actionRank - b.actionRank;

    const av = a.row.suggested_premium_expected ?? -1;
    const bv = b.row.suggested_premium_expected ?? -1;
    if (av !== bv) return bv - av;

    return new Date(a.row.created_at).getTime() - new Date(b.row.created_at).getTime();
  });

  return enriched.map((e, i) => ({
    ...e.row,
    rank: i + 1,
    rankReasons: e.reasons,
    ageDays: e.age,
  }));
}

export interface WorklistSummary {
  open: number;
  actioned: number;
  referrals: number;
  autoQuotable: number;
  stale: number;
  openPremium: number;
}

/** Headline counts, computed in code from the same rows the table shows. */
export function summariseWorklist(rows: RankedRow[]): WorklistSummary {
  const open = rows.filter((r) => !r.actioned);
  return {
    open: open.length,
    actioned: rows.length - open.length,
    referrals: open.filter((r) => r.appetite_decision === "Refer").length,
    autoQuotable: open.filter((r) => r.appetite_decision === "Accept" && r.stq_eligible).length,
    stale: open.filter((r) => r.ageDays > STALE_AFTER_DAYS).length,
    openPremium: open.reduce((sum, r) => sum + (r.suggested_premium_expected ?? 0), 0),
  };
}
