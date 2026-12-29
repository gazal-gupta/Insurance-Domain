// Loss analysis — what the claims record actually says.
//
// Frequency and severity answer different underwriting questions. Eighteen
// small losses is an attritional problem you price for; one large loss and
// seventeen small ones is a severity problem you underwrite for, and the two
// have the same claim count. So both are computed, and the split between them
// is stated explicitly rather than left in a table for someone to eyeball.
//
// All arithmetic over records the loss-run parser already read. A model is
// never asked to total a loss run.

import {
  DerivedInsight,
  EvidenceRef,
  LossAnalysis,
  LossCauseGroup,
  LossTrend,
  LossYearPoint,
  StqContext,
} from "@/lib/underwriting-workbench/stq/types";
import { LossRecord } from "@/lib/underwriting-workbench/intake/types";

/** Below this many years there is no trend to speak of, only two data points. */
const MIN_YEARS_FOR_TREND = 3;
/** Change smaller than this either way is noise, not a direction. */
const TREND_NOISE_PCT = 15;

function money(n: number): string {
  return n.toLocaleString("en-GB", { maximumFractionDigits: 0 });
}

function share(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 1000) / 10 : 0;
}

function claimEvidence(fileName: string, r: LossRecord): EvidenceRef {
  return {
    document: fileName,
    locator: `claim ${r.claimRef ?? "(no ref)"}${r.dateOfLoss ? `, ${r.dateOfLoss}` : ""}`,
    value: `incurred ${money(r.incurred ?? 0)}${r.cause ? ` — ${r.cause}` : ""}`,
  };
}

/**
 * Splits the experience period in half and compares incurred per year across
 * the two halves. Crude on purpose: with five years of data a regression would
 * imply a precision the data does not carry.
 */
function computeTrend(byYear: LossYearPoint[]): LossTrend {
  if (byYear.length < MIN_YEARS_FOR_TREND) {
    return {
      recentYears: byYear.map((p) => p.year),
      priorYears: [],
      recentAvgIncurredPerYear: 0,
      priorAvgIncurredPerYear: 0,
      direction: "insufficient_history",
      changePct: null,
    };
  }
  const ordered = [...byYear].sort((a, b) => a.year - b.year);
  const splitAt = Math.floor(ordered.length / 2);
  const prior = ordered.slice(0, splitAt);
  const recent = ordered.slice(splitAt);

  const avg = (points: LossYearPoint[]) =>
    points.length > 0 ? points.reduce((s, p) => s + p.incurred, 0) / points.length : 0;
  const priorAvg = avg(prior);
  const recentAvg = avg(recent);

  let changePct: number | null = null;
  let direction: LossTrend["direction"] = "stable";
  if (priorAvg > 0) {
    changePct = Math.round(((recentAvg - priorAvg) / priorAvg) * 1000) / 10;
    if (changePct > TREND_NOISE_PCT) direction = "deteriorating";
    else if (changePct < -TREND_NOISE_PCT) direction = "improving";
  } else if (recentAvg > 0) {
    direction = "deteriorating";
  }

  return {
    recentYears: recent.map((p) => p.year),
    priorYears: prior.map((p) => p.year),
    recentAvgIncurredPerYear: Math.round(recentAvg),
    priorAvgIncurredPerYear: Math.round(priorAvg),
    direction,
    changePct,
  };
}

function groupByCause(records: LossRecord[], totalIncurred: number): LossCauseGroup[] {
  const map = new Map<string, { count: number; incurred: number }>();
  for (const r of records) {
    const cause = (r.cause ?? r.description ?? "Unclassified").trim() || "Unclassified";
    const cur = map.get(cause) ?? { count: 0, incurred: 0 };
    cur.count += 1;
    cur.incurred += r.incurred ?? 0;
    map.set(cause, cur);
  }
  return Array.from(map.entries())
    .map(([cause, v]) => ({ cause, count: v.count, incurred: v.incurred, sharePct: share(v.incurred, totalIncurred) }))
    .sort((a, b) => b.incurred - a.incurred);
}

export function runLossAnalysis(ctx: StqContext): LossAnalysis {
  const lossRun = ctx.intake?.lossRuns[0];

  // A declared nil run is a clean record with evidence, not an absent one.
  // Reported as available so the loss dimension is anchored at clean rather
  // than handed back to the model for want of data.
  if (lossRun && lossRun.records.length === 0 && lossRun.nilDeclared) {
    return {
      available: true,
      unavailableReason: null,
      claimCount: 0,
      yearsCovered: [],
      frequencyPerYear: 0,
      totalIncurred: 0,
      totalPaid: 0,
      openCount: 0,
      openReserve: 0,
      averageSeverity: null,
      largestLoss: null,
      largestLossSharePct: null,
      topThreeSharePct: null,
      byYear: [],
      byCause: [],
      trend: {
        recentYears: [],
        priorYears: [],
        recentAvgIncurredPerYear: 0,
        priorAvgIncurredPerYear: 0,
        direction: "insufficient_history",
        changePct: null,
      },
      insights: [
        {
          kind: "fact",
          statement: "The loss run declares no claims in the period — a clean record, stated by the broker rather than inferred from an empty file.",
          evidence: [{ document: lossRun.fileName, locator: "declaration", value: lossRun.nilDeclaration ?? "nil" }],
        },
      ],
    };
  }

  if (!lossRun || lossRun.records.length === 0) {
    const declared = ctx.extraction.prior_losses;
    return {
      available: false,
      unavailableReason: lossRun
        ? "A loss run was supplied but no claim rows could be read from it."
        : declared.length > 0
          ? `No loss run was supplied. ${declared.length} prior loss(es) are described in the submission narrative but cannot be verified or trended without the run.`
          : "No loss run was supplied with this submission.",
      claimCount: 0,
      yearsCovered: [],
      frequencyPerYear: null,
      totalIncurred: 0,
      totalPaid: 0,
      openCount: 0,
      openReserve: 0,
      averageSeverity: null,
      largestLoss: null,
      largestLossSharePct: null,
      topThreeSharePct: null,
      byYear: [],
      byCause: [],
      trend: {
        recentYears: [],
        priorYears: [],
        recentAvgIncurredPerYear: 0,
        priorAvgIncurredPerYear: 0,
        direction: "insufficient_history",
        changePct: null,
      },
      insights: [],
    };
  }

  const fileName = lossRun.fileName;
  const s = lossRun.summary;
  const records = lossRun.records;
  const bySeverity = [...records].sort((a, b) => (b.incurred ?? 0) - (a.incurred ?? 0));

  const largestShare = s.largestLoss ? share(s.largestLoss.amount, s.totalIncurred) : null;
  const topThree = bySeverity.slice(0, 3).reduce((sum, r) => sum + (r.incurred ?? 0), 0);
  const topThreeSharePct = records.length >= 3 ? share(topThree, s.totalIncurred) : null;
  const openReserve = records.filter((r) => r.status === "open").reduce((sum, r) => sum + (r.reserve ?? 0), 0);

  const byCause = groupByCause(records, s.totalIncurred);
  const trend = computeTrend(s.byYear);

  const insights: DerivedInsight[] = [];

  insights.push({
    kind: "fact",
    statement: `${s.claimCount} claim(s) over ${s.years.length} year(s) (${s.years.join(", ")}), total incurred ${money(s.totalIncurred)}.`,
    evidence: [{ document: fileName, locator: `${s.claimCount} claim rows`, value: money(s.totalIncurred) }],
  });

  if (topThreeSharePct != null && topThreeSharePct >= 50) {
    insights.push({
      kind: "concern",
      statement: `${topThreeSharePct}% of total incurred sits in the three largest claim(s) — this is a severity record, not an attritional one.`,
      evidence: bySeverity.slice(0, 3).map((r) => claimEvidence(fileName, r)),
    });
  }

  if (s.largestLoss && largestShare != null && largestShare >= 30) {
    const rec = bySeverity[0];
    insights.push({
      kind: "concern",
      statement: `A single claim${rec?.cause ? ` (${rec.cause}` : ""}${rec?.dateOfLoss ? `, ${rec.dateOfLoss})` : rec?.cause ? ")" : ""} accounts for ${largestShare}% of total incurred at ${money(s.largestLoss.amount)}.`,
      evidence: [claimEvidence(fileName, bySeverity[0])],
    });
  }

  if (trend.direction === "deteriorating") {
    insights.push({
      kind: "concern",
      statement: `Loss experience is deteriorating: incurred averaged ${money(trend.recentAvgIncurredPerYear)}/year across ${trend.recentYears.join(", ")} against ${money(trend.priorAvgIncurredPerYear)}/year across ${trend.priorYears.join(", ")}${trend.changePct != null ? ` (${trend.changePct > 0 ? "+" : ""}${trend.changePct}%)` : ""}.`,
      evidence: s.byYear.map((p) => ({
        document: fileName,
        locator: `claims dated ${p.year}`,
        value: `${p.count} claim(s), incurred ${money(p.incurred)}`,
      })),
    });
  } else if (trend.direction === "improving") {
    insights.push({
      kind: "insight",
      statement: `Loss experience is improving: incurred averaged ${money(trend.recentAvgIncurredPerYear)}/year across ${trend.recentYears.join(", ")} against ${money(trend.priorAvgIncurredPerYear)}/year across ${trend.priorYears.join(", ")}.`,
      evidence: s.byYear.map((p) => ({
        document: fileName,
        locator: `claims dated ${p.year}`,
        value: `${p.count} claim(s), incurred ${money(p.incurred)}`,
      })),
    });
  }

  if (s.openCount > 0) {
    insights.push({
      kind: "insight",
      statement: `${s.openCount} claim(s) remain open carrying ${money(openReserve)} in outstanding reserve — the incurred figure can still move.`,
      evidence: records
        .filter((r) => r.status === "open")
        .slice(0, 6)
        .map((r) => claimEvidence(fileName, r)),
    });
  }

  const topCause = byCause[0];
  if (topCause && byCause.length > 1 && topCause.sharePct >= 40) {
    insights.push({
      kind: "insight",
      statement: `${topCause.sharePct}% of incurred arises from a single cause: ${topCause.cause} (${topCause.count} claim(s)).`,
      evidence: records
        .filter((r) => (r.cause ?? r.description ?? "Unclassified").trim() === topCause.cause)
        .slice(0, 6)
        .map((r) => claimEvidence(fileName, r)),
    });
  }

  if (s.unparsedRowCount > 0) {
    insights.push({
      kind: "concern",
      statement: `${s.unparsedRowCount} row(s) on the loss run could not be read and are excluded from every figure above.`,
      evidence: [{ document: fileName, locator: "unparsed rows", value: String(s.unparsedRowCount) }],
    });
  }

  return {
    available: true,
    unavailableReason: null,
    claimCount: s.claimCount,
    yearsCovered: s.years,
    frequencyPerYear: s.frequencyPerYear,
    totalIncurred: s.totalIncurred,
    totalPaid: s.totalPaid,
    openCount: s.openCount,
    openReserve: Math.round(openReserve),
    averageSeverity: s.averageSeverity,
    largestLoss: s.largestLoss,
    largestLossSharePct: largestShare,
    topThreeSharePct,
    byYear: s.byYear,
    byCause,
    trend,
    insights,
  };
}
