/**
 * The London-market book: every slip we have been offered, and what following
 * them all would commit us to.
 *
 * One run's slip tab answers "what line on this risk"; the book answers the
 * questions a class underwriter is asked about the account — how much sum
 * insured we have committed, how much of it one leader controls, and whether
 * our treaty's event limits hold if one event reaches every risk we follow.
 *
 * Arithmetic over the analyses the runs already stored, plus the treaty as it
 * stands today. No model is called. One submission counts once (its newest
 * run), and real and sample submissions are never totalled together — the
 * same two rules the Decision Centre's KPIs keep.
 */

import type { LondonMarketAnalysis } from "./london-market";
import { applyTreaty, type TreatyResult, type TreatySettings } from "./treaty";

export interface LondonBookEntry {
  runId: string;
  ref: string | null;
  insured: string | null;
  createdAt: string;
  synthetic: boolean;
  analysis: LondonMarketAnalysis;
}

export interface LondonBookRow {
  runId: string;
  ref: string | null;
  insured: string | null;
  placement: LondonMarketAnalysis["placement"];
  leader: string | null;
  writtenPct: number;
  signedPct: number;
  shareOfRiskPct: number;
  sumInsured: number | null;
  grossPremium: number | null;
  netPremium: number | null;
  recommendation: LondonMarketAnalysis["line"]["recommendation"];
  /** Covered by the treaty, or only by the illustrative programme. */
  protection: "treaty" | "illustrative";
  failedTerms: number;
}

export interface LeaderShare {
  leader: string;
  risks: number;
  sumInsured: number;
  grossPremium: number;
  /** Of our committed sum insured. */
  sharePct: number;
}

export interface EventTest {
  label: string;
  basis: string;
  /** Our gross loss on each risk the event reaches. */
  risks: { ref: string | null; ourGross: number }[];
  result: TreatyResult;
}

export interface LondonBook {
  basis: "real" | "synthetic" | "none";
  /** The other basis, counted but never added in. */
  otherBasisCount: number;
  rows: LondonBookRow[];
  totals: {
    slips: number;
    following: number;
    declined: number;
    referred: number;
    sumInsured: number;
    grossPremium: number;
    netPremium: number;
    /** Gross premium ÷ sum insured, per mille, over lines we would write. */
    ratePerMille: number | null;
  };
  byPlacement: { placement: string; risks: number; sumInsured: number }[];
  byLeader: LeaderShare[];
  /** One event reaching every risk the treaty covers: does each event limit hold? */
  treatyEvents: EventTest[];
  treatyName: string | null;
  /** Risks we follow that the treaty does not cover, and what they leave us with. */
  outsideTreaty: { risks: number; sumInsured: number };
  notes: string[];
}

/** The newest run of each submission; a run with no reference stands alone. */
function newestPerSubmission(entries: LondonBookEntry[]): LondonBookEntry[] {
  const by = new Map<string, LondonBookEntry>();
  for (const e of entries) {
    const k = e.ref ?? `run-${e.runId}`;
    const prev = by.get(k);
    if (!prev || Date.parse(e.createdAt) > Date.parse(prev.createdAt)) by.set(k, e);
  }
  return Array.from(by.values()).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function buildLondonBook(all: LondonBookEntry[], treaty: TreatySettings | null): LondonBook {
  const real = all.filter((e) => !e.synthetic);
  const pool = real.length > 0 ? real : all.filter((e) => e.synthetic);
  const basis: LondonBook["basis"] = pool.length === 0 ? "none" : real.length > 0 ? "real" : "synthetic";
  const entries = newestPerSubmission(pool);
  const otherBasisCount = new Set(all.filter((e) => (basis === "real" ? e.synthetic : !e.synthetic)).map((e) => e.ref ?? e.runId)).size;

  const rows: LondonBookRow[] = entries.map((e) => {
    const a = e.analysis;
    const covered = !!treaty && a.placement !== "unknown" && treaty.appliesTo.includes(a.placement);
    return {
      runId: e.runId,
      ref: e.ref,
      insured: e.insured ?? a.insured,
      placement: a.placement,
      leader: a.leader,
      writtenPct: a.line.writtenPct,
      signedPct: a.line.signedPct,
      shareOfRiskPct: a.line.shareOfRiskPct,
      sumInsured: a.line.sumInsured,
      grossPremium: a.line.grossPremium,
      netPremium: a.line.netPremium,
      recommendation: a.line.recommendation,
      protection: covered ? "treaty" : "illustrative",
      failedTerms: a.terms.filter((t) => t.status === "fail").length,
    };
  });

  const following = rows.filter((r) => r.recommendation !== "decline_to_follow" && (r.sumInsured ?? 0) > 0);
  const sum = (xs: (number | null)[]) => xs.reduce<number>((t, x) => t + (x ?? 0), 0);
  const si = sum(following.map((r) => r.sumInsured));
  const gp = sum(following.map((r) => r.grossPremium));

  const leaders = new Map<string, LeaderShare>();
  for (const r of following) {
    const k = r.leader ?? "Leader not stated";
    const l = leaders.get(k) ?? { leader: k, risks: 0, sumInsured: 0, grossPremium: 0, sharePct: 0 };
    l.risks += 1;
    l.sumInsured += r.sumInsured ?? 0;
    l.grossPremium += r.grossPremium ?? 0;
    leaders.set(k, l);
  }
  const byLeader = Array.from(leaders.values())
    .map((l) => ({ ...l, sharePct: si > 0 ? Math.round((l.sumInsured / si) * 1000) / 10 : 0 }))
    .sort((a, b) => b.sumInsured - a.sumInsured);

  const placements = new Map<string, { placement: string; risks: number; sumInsured: number }>();
  for (const r of following) {
    const k = r.placement === "facultative" ? "Inward facultative" : r.placement === "open_market" ? "Open market" : "Not stated";
    const p = placements.get(k) ?? { placement: k, risks: 0, sumInsured: 0 };
    p.risks += 1;
    p.sumInsured += r.sumInsured ?? 0;
    placements.set(k, p);
  }

  // One event, every risk the treaty covers. Two versions: the worst case (a
  // total loss on each) and the flood event each run already built.
  const covered = following.filter((r) => r.protection === "treaty");
  const treatyEvents: EventTest[] = [];
  if (treaty && covered.length > 0) {
    const total = covered.map((r) => ({ ref: r.ref, ourGross: r.sumInsured ?? 0 }));
    treatyEvents.push({
      label: "Every covered risk a total loss in one event",
      basis: `${covered.length} risk(s) under the treaty, each a total loss of our line. The worst case, not a likely one.`,
      risks: total,
      result: applyTreaty(total.map((x) => x.ourGross), treaty),
    });
    const flood = covered
      .map((r) => {
        const sc = entries.find((e) => e.runId === r.runId)?.analysis.scenarios?.find((s) => s.key === "flood_event");
        return { ref: r.ref, ourGross: sc?.ourGross ?? 0 };
      })
      .filter((x) => x.ourGross > 0);
    if (flood.length > 0) {
      treatyEvents.push({
        label: "One flood event across the book",
        basis: `The flood-event scenario of each covered risk with sites in flood zone 2 or 3 (${flood.length} risk(s)), assumed to happen together.`,
        risks: flood,
        result: applyTreaty(flood.map((x) => x.ourGross), treaty),
      });
    }
  }

  const outside = following.filter((r) => r.protection === "illustrative");
  const notes: string[] = [];
  if (!treaty) notes.push("No treaty is set, so no event test is run.");
  else if (covered.length === 0) notes.push("No line we would follow sits under the treaty, so its event limits are not tested.");
  if (outside.length > 0) notes.push(`${outside.length} line(s) sit outside the treaty (${treaty ? "it does not cover their placement" : "no treaty is set"}); they are shown against the illustrative programme on their own runs.`);
  const top = byLeader[0];
  if (top && byLeader.length > 0 && top.sharePct >= 50 && following.length > 1) notes.push(`${top.leader} leads ${top.sharePct}% of the sum insured we would commit: one leader's judgement carries most of the book.`);

  return {
    basis,
    otherBasisCount,
    rows,
    totals: {
      slips: rows.length,
      following: following.length,
      declined: rows.filter((r) => r.recommendation === "decline_to_follow").length,
      referred: rows.filter((r) => r.recommendation === "refer").length,
      sumInsured: si,
      grossPremium: gp,
      netPremium: sum(following.map((r) => r.netPremium)),
      ratePerMille: si > 0 ? Math.round((gp / si) * 1000 * 1000) / 1000 : null,
    },
    byPlacement: Array.from(placements.values()),
    byLeader,
    treatyEvents,
    treatyName: treaty?.name ?? null,
    outsideTreaty: { risks: outside.length, sumInsured: sum(outside.map((r) => r.sumInsured)) },
    notes,
  };
}
