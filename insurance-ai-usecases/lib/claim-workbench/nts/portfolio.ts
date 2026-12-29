// The claims manager's view — every open case in one set of figures.
//
// Computed from the stored cases, each read at its current dossier version and
// its current gate state. Nothing here is estimated: a total is a sum of the
// figures on the cases, and every row links back to the case it came from.

import { ClaimCase, latest } from "@/lib/claim-workbench/nts/store";
import { gateStatuses, paymentBlockers } from "@/lib/claim-workbench/nts/workflow";
import { addWorkingDays } from "@/lib/claim-workbench/nts/controls";
import { NtsConfig } from "@/lib/claim-workbench/nts/types";
import { daysBetween } from "@/lib/claim-workbench/nts/text";

export interface PortfolioRow {
  claimRef: string;
  insured: string | null;
  cause: string | null;
  location: string | null;
  dateOfLoss: string | null;
  dateNotified: string | null;
  state: string;
  recommendation: string;
  coveragePosition: string;
  triageBand: string;
  currency: string;
  claimed: number | null;
  recommendedReserve: number | null;
  approvedReserve: number | null;
  paid: number;
  outstanding: number | null;
  ourSharePct: number;
  reinsuranceRecoverable: number | null;
  leakage: number;
  triggeredCount: number;
  fraudScore: number;
  daysOpen: number | null;
  coveragePositionDue: string | null;
  /** Past the coverage-position date with no coverage decision recorded. */
  overdue: boolean;
  waitingOn: string;
  version: number;
  isSynthetic: boolean;
  closed: boolean;
}

export interface PortfolioSummary {
  asOf: string;
  /** Why asOf is not today, when it is not. */
  asOfNote: string | null;
  currency: string;
  mixedCurrencies: boolean;
  counts: { total: number; open: number; closed: number; coverageQueries: number; overdue: number; awaitingApproval: number; withSiu: number; feedbackPending: number };
  totals: { claimed: number; recommendedReserve: number; approvedReserve: number; paid: number; outstanding: number; ourShareOutstanding: number; reinsuranceRecoverable: number };
  leakage: { duplicates: number; average: number; unallocated: number; limits: number; total: number };
  byBand: Record<string, number>;
  byState: Record<string, number>;
  rows: PortfolioRow[];
  syntheticCount: number;
}

function waitingOn(c: ClaimCase): string {
  const d = latest(c).dossier;
  const f = c.caseFile;
  if (f.closed) return "Closed";
  if (f.state === "REPUDIATED") return "Closure";
  if (f.coverage.decision === "propose_repudiation") return "Second approval of repudiation";
  if (f.state === "INFORMATION_REQUESTED") return "Broker — information requested";
  if (f.siu.decision === "referred") return "SIU";
  if (f.coverage.decision == null) return "Adjuster — coverage decision";
  if (f.coverage.decision !== "confirm_cover") return "Coverage — referred / rights reserved";
  if (f.reserve.proposed == null) return "Adjuster — reserve proposal";
  if (f.reserve.approved == null) return `${f.reserve.requiredLevel} — reserve approval`;
  if (f.reserve.reviewNeeded) return "Adjuster — reserve review after new documents";
  const held = paymentBlockers(f, d);
  if (held.length > 0) return gateStatuses(f, d).find((g) => g.gate === "siu" && g.status === "open") ? "Adjuster — SIU decision" : "Market — followers / reinsurers";
  const pending = f.payments.find((p) => p.status === "requested");
  if (pending) return `${pending.requiredLevel} — payment approval`;
  if (f.payments.some((p) => p.status === "approved_awaiting_release")) return "Finance — release of approved payment";
  if (!f.payments.some((p) => p.kind === "final" && p.status === "paid")) return "Adjuster — payment";
  return "Adjuster — recovery, feedback and closure";
}

export function buildPortfolio(cases: ClaimCase[], config: NtsConfig, opts: { asOf?: string } = {}): PortfolioSummary {
  const today = new Date().toISOString().slice(0, 10);
  const notified = cases.map((c) => latest(c).dossier.facts.date_notified).filter((d): d is string => d != null).sort();
  const lastNotified = notified[notified.length - 1] ?? null;

  // Sample packs are dated in the future. Ageing them from today would show
  // every claim as "minus 150 days old", so the view is taken shortly after the
  // most recent notification instead — and says that it has done so.
  let asOf = opts.asOf ?? today;
  let asOfNote: string | null = null;
  if (!opts.asOf && lastNotified && lastNotified > today) {
    asOf = addWorkingDays(lastNotified, 5);
    asOfNote = `The cases are dated after today (${today}), so ageing is shown as at ${asOf}, five working days after the latest notification. Pass a date to see another.`;
  }

  const rows: PortfolioRow[] = cases.map((c) => {
    const v = latest(c);
    const d = v.dossier;
    const f = c.caseFile;
    const q = d.quantum;
    const paid = f.payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
    const reserve = f.reserve.approved ?? (q.available ? q.recommendedReserve : null);
    const pct = d.market.ourShare?.pct ?? 100;
    const average = q.sections.reduce((s, x) => s + (x.afterLimit - x.adjusted), 0);
    const limits = q.sections.reduce((s, x) => s + (x.claimedNetOfDuplicates - x.afterLimit), 0);
    const due = d.facts.date_notified ? addWorkingDays(d.facts.date_notified, config.handling.coveragePositionWorkingDays) : null;
    const daysOpen = d.facts.date_notified ? daysBetween(d.facts.date_notified, asOf) : null;
    return {
      claimRef: c.claimRef,
      insured: d.facts.insured_name,
      cause: d.facts.cause_of_loss,
      location: d.coverage.location?.ref ?? d.facts.loss_location,
      dateOfLoss: d.facts.date_of_loss,
      dateNotified: d.facts.date_notified,
      state: f.state,
      recommendation: d.executiveSummary.recommendation.status,
      coveragePosition: d.coverage.position,
      triageBand: d.triage.band,
      currency: d.executiveSummary.currency,
      claimed: q.available ? q.totalClaimed : null,
      recommendedReserve: q.available ? q.recommendedReserve : null,
      approvedReserve: f.reserve.approved,
      paid,
      outstanding: reserve == null ? null : Math.max(0, reserve - paid),
      ourSharePct: pct,
      reinsuranceRecoverable: d.market.reinsurance?.recoverable ?? null,
      leakage: q.available ? q.totalDuplicates + q.totalUnallocated + average + limits : 0,
      triggeredCount: d.triggers.triggeredCount,
      fraudScore: d.fraud.score,
      daysOpen,
      coveragePositionDue: due,
      overdue: !f.closed && f.coverage.decision == null && due != null && asOf > due,
      waitingOn: waitingOn(c),
      version: v.version,
      isSynthetic: c.isSynthetic,
      closed: f.closed != null,
    };
  });

  const open = rows.filter((r) => !r.closed);
  const sum = (pick: (r: PortfolioRow) => number | null) => open.reduce((s, r) => s + (pick(r) ?? 0), 0);
  const currencies = Array.from(new Set(rows.map((r) => r.currency)));

  const leakage = { duplicates: 0, average: 0, unallocated: 0, limits: 0, total: 0 };
  for (const c of cases) {
    const q = latest(c).dossier.quantum;
    if (!q.available) continue;
    leakage.duplicates += q.totalDuplicates;
    leakage.unallocated += q.totalUnallocated;
    leakage.average += q.sections.reduce((s, x) => s + (x.afterLimit - x.adjusted), 0);
    leakage.limits += q.sections.reduce((s, x) => s + (x.claimedNetOfDuplicates - x.afterLimit), 0);
  }
  leakage.total = leakage.duplicates + leakage.unallocated + leakage.average + leakage.limits;

  const tally = (key: (r: PortfolioRow) => string) => rows.reduce<Record<string, number>>((acc, r) => ({ ...acc, [key(r)]: (acc[key(r)] ?? 0) + 1 }), {});

  return {
    asOf,
    asOfNote,
    currency: currencies[0] ?? "USD",
    mixedCurrencies: currencies.length > 1,
    counts: {
      total: rows.length,
      open: open.length,
      closed: rows.length - open.length,
      coverageQueries: open.filter((r) => r.recommendation === "COVERAGE_QUERY").length,
      overdue: open.filter((r) => r.overdue).length,
      awaitingApproval: open.filter((r) => /approval/.test(r.waitingOn)).length,
      withSiu: open.filter((r) => r.waitingOn === "SIU").length,
      feedbackPending: cases.filter((c) => !c.caseFile.closed && latest(c).dossier.triggers.underwritingFeedback.length > 0 && !c.caseFile.uwFeedback).length,
    },
    totals: {
      claimed: sum((r) => r.claimed),
      recommendedReserve: sum((r) => r.recommendedReserve),
      approvedReserve: sum((r) => r.approvedReserve),
      paid: rows.reduce((s, r) => s + r.paid, 0),
      outstanding: sum((r) => r.outstanding),
      ourShareOutstanding: open.reduce((s, r) => s + Math.round(((r.outstanding ?? 0) * r.ourSharePct) / 100), 0),
      reinsuranceRecoverable: sum((r) => r.reinsuranceRecoverable),
    },
    leakage,
    byBand: tally((r) => r.triageBand),
    byState: tally((r) => r.state),
    rows: rows.sort((a, b) => (b.recommendedReserve ?? 0) - (a.recommendedReserve ?? 0)),
    syntheticCount: rows.filter((r) => r.isSynthetic).length,
  };
}
