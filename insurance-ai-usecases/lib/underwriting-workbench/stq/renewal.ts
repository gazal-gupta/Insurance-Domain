/**
 * Renewal change: what is different from last year.
 *
 * A renewal is priced against the expiring position, so the first questions an
 * underwriter asks are which sites moved and by how much, what is new and what
 * has gone, how the requested values compare with the expiring policy, and
 * what has happened in claims and survey actions since. All of that is
 * arithmetic over documents the pack already carries — the prior-year
 * schedule, the current policy schedule, the loss run and the survey — so no
 * model is called, and a figure the pack does not state is reported as not
 * stated, never as zero.
 */
import type { SubmissionIntake, ParsedSov, LocationRecord } from "@/lib/underwriting-workbench/intake/types";

/** A site whose value moved by more than this is flagged for the underwriter to ask why. */
/** The shipped default; the line's `renewal.flagPct` setting wins and is recorded on the result. */
export const RENEWAL_FLAG_PCT = 15;

export type SiteChangeStatus = "new" | "removed" | "increased" | "decreased" | "unchanged";

export interface SiteChange {
  ref: string | null;
  address: string | null;
  prior: number | null;
  current: number | null;
  change: number | null;
  changePct: number | null;
  status: SiteChangeStatus;
  flagged: boolean;
}

export interface RenewalChange {
  /** False when the pack carried no prior-year schedule; the reason says so. */
  available: boolean;
  unavailableReason: string | null;
  priorDocument: string | null;
  currentDocument: string | null;
  sites: SiteChange[];
  totals: { prior: number; current: number; change: number; changePct: number | null };
  counts: { new: number; removed: number; increased: number; decreased: number; unchanged: number; flagged: number };
  /** Expiring policy against what the submission requests. Null where either side is not stated. */
  policy: {
    document: string | null;
    expiringPd: number | null;
    requestedPd: number | null;
    expiringBi: number | null;
    requestedBi: number | null;
  };
  claimsSinceRenewal: {
    available: boolean;
    windowFrom: string | null;
    count: number;
    incurred: number;
    open: number;
    priorYearsAvgIncurred: number | null;
  };
  survey: { available: boolean; date: string | null; open: number; openHigh: number; completed: number };
  /** Plain sentences, for the overview: what changed that an underwriter should ask about. */
  headlines: string[];
  /** The threshold this result was flagged against, from the line's settings. */
  flagPct: number;
}

const PRIOR_NAME = /prior|previous|expiring|last[\s_-]*year|20\d\d[\s_-]*\/?[\s_-]*\d{2}[\s_-]*prior/i;

/**
 * Which schedule is last year's. Named by its file ("…Prior_Year…") — a rule
 * a broker's own filenames satisfy, and one that never guesses from values.
 */
export function isPriorYearSchedule(s: ParsedSov): boolean {
  return PRIOR_NAME.test(s.fileName);
}

/**
 * Puts the current schedule first. Every step reads `schedules[0]` as the
 * schedule being priced, so a prior-year file sorting ahead of the current one
 * would have last year's values priced as this year's.
 */
export function orderSchedulesCurrentFirst(intake: SubmissionIntake): void {
  intake.schedules.sort((a, b) => Number(isPriorYearSchedule(a)) - Number(isPriorYearSchedule(b)));
}

const norm = (s: string | null) => (s ?? "").toLowerCase().replace(/\b(road|rd)\b/g, "rd").replace(/[^a-z0-9]/g, "");
const pct = (a: number, b: number) => (b === 0 ? null : Math.round(((a - b) / b) * 1000) / 10);
const gbp = (n: number) => `£${(Math.abs(n) / 1_000_000).toFixed(1)}m`;

function money(text: string): number | null {
  const m = text.match(/£\s?([\d,]+(?:\.\d+)?)\s*(m|bn)?/i);
  if (!m) return null;
  const n = Number(m[1].replace(/,/g, ""));
  return m[2]?.toLowerCase() === "m" ? n * 1_000_000 : m[2]?.toLowerCase() === "bn" ? n * 1_000_000_000 : n;
}

/** The text of one document, as intake kept it in the narrative. */
function docText(intake: SubmissionIntake, fileName: string): string {
  const parts = intake.narrativeText.split(/\n(?=--- .+ ---\n)/);
  const hit = parts.find((p) => p.startsWith(`--- ${fileName} ---`));
  return hit ?? "";
}

function lineValue(text: string, label: RegExp): number | null {
  // The first labelled line that carries a figure: a title such as "PROPERTY &
  // BUSINESS INTERRUPTION" names the section and states no amount.
  for (const line of text.split(/\r?\n/)) {
    if (!label.test(line)) continue;
    const v = money(line);
    if (v != null) return v;
  }
  return null;
}

export function buildRenewalChange(
  intake: SubmissionIntake,
  opts: { requestedPd: number | null; inception: string | null; flagPct?: number }
): RenewalChange {
  const flagPct = opts.flagPct ?? RENEWAL_FLAG_PCT;
  const current = intake.schedules.find((s) => !isPriorYearSchedule(s)) ?? null;
  const prior = intake.schedules.find(isPriorYearSchedule) ?? null;

  const sites: SiteChange[] = [];
  if (current && prior) {
    const priorByKey = new Map<string, LocationRecord>();
    for (const l of prior.locations) priorByKey.set(l.ref ? `ref:${l.ref.toUpperCase()}` : `addr:${norm(l.address)}`, l);
    const seen = new Set<string>();
    for (const l of current.locations) {
      const key = l.ref ? `ref:${l.ref.toUpperCase()}` : `addr:${norm(l.address)}`;
      const p = priorByKey.get(key) ?? null;
      if (p) seen.add(key);
      const cur = l.tiv;
      const pre = p?.tiv ?? null;
      const change = cur != null && pre != null ? cur - pre : null;
      const changePct = cur != null && pre != null ? pct(cur, pre) : null;
      const status: SiteChangeStatus = !p ? "new" : change == null || change === 0 ? "unchanged" : change > 0 ? "increased" : "decreased";
      sites.push({ ref: l.ref, address: l.address, prior: pre, current: cur, change, changePct, status, flagged: status === "new" || (changePct != null && Math.abs(changePct) > flagPct) });
    }
    for (const [key, p] of Array.from(priorByKey.entries())) {
      if (seen.has(key)) continue;
      sites.push({ ref: p.ref, address: p.address, prior: p.tiv, current: null, change: p.tiv != null ? -p.tiv : null, changePct: -100, status: "removed", flagged: true });
    }
  }

  const priorTotal = sites.reduce((t, s) => t + (s.prior ?? 0), 0);
  const currentTotal = sites.reduce((t, s) => t + (s.current ?? 0), 0);
  const count = (st: SiteChangeStatus) => sites.filter((s) => s.status === st).length;

  // --- Expiring policy ------------------------------------------------------
  const policyDoc = intake.documents.find((d) => d.kind === "policy_schedule")?.fileName ?? null;
  const policyText = policyDoc ? docText(intake, policyDoc) : "";
  const expiringPd = policyText ? lineValue(policyText, /property damage/i) : null;
  const expiringBi = policyText ? lineValue(policyText, /business interruption/i) : null;
  // Compared like with like: the expiring BI figure is a sum insured, so the
  // requested side is the stated BI sum insured, never the annual gross profit.
  let biFromText: number | null = null;
  for (const d of intake.documents.filter((x) => x.kind === "acord_form")) {
    biFromText = lineValue(docText(intake, d.fileName), /business interruption sum insured/i);
    if (biFromText != null) break;
  }

  // --- Claims since the last renewal ---------------------------------------
  const lossRun = intake.lossRuns[0];
  const inceptionMs = opts.inception ? Date.parse(opts.inception) : NaN;
  const windowStart = Number.isNaN(inceptionMs) ? null : new Date(inceptionMs - 365 * 86_400_000);
  let claims = { available: false, windowFrom: null as string | null, count: 0, incurred: 0, open: 0, priorYearsAvgIncurred: null as number | null };
  if (lossRun && windowStart) {
    const recent = lossRun.records.filter((r) => r.dateOfLoss && Date.parse(r.dateOfLoss) >= windowStart.getTime());
    const older = lossRun.records.filter((r) => r.dateOfLoss && Date.parse(r.dateOfLoss) < windowStart.getTime());
    const olderYears = new Set(older.map((r) => r.year).filter((y): y is number => y != null)).size;
    claims = {
      available: true,
      windowFrom: windowStart.toISOString().slice(0, 10),
      count: recent.length,
      incurred: recent.reduce((t, r) => t + (r.incurred ?? 0), 0),
      open: recent.filter((r) => r.status === "open").length,
      priorYearsAvgIncurred: olderYears > 0 ? older.reduce((t, r) => t + (r.incurred ?? 0), 0) / olderYears : null,
    };
  }

  // --- Survey actions ------------------------------------------------------
  const sv = intake.surveyReports[0];
  const survey = sv
    ? {
        available: true,
        date: sv.inspectionDate,
        open: sv.recommendations.filter((r) => r.status === "outstanding" || r.status === "in_progress").length,
        openHigh: sv.recommendations.filter((r) => (r.status === "outstanding" || r.status === "in_progress") && r.priority === "high").length,
        completed: sv.recommendations.filter((r) => r.status === "completed").length,
      }
    : { available: false, date: null, open: 0, openHigh: 0, completed: 0 };

  // --- What to ask about ---------------------------------------------------
  const headlines: string[] = [];
  if (current && prior) {
    const ch = currentTotal - priorTotal;
    headlines.push(`Sums insured ${ch >= 0 ? "up" : "down"} ${gbp(ch)} (${pct(currentTotal, priorTotal) ?? 0}%) on last year across matched and changed sites.`);
    if (count("new") > 0) headlines.push(`${count("new")} site(s) not on last year's schedule: ${sites.filter((s) => s.status === "new").map((s) => s.ref ?? s.address).join(", ")}.`);
    if (count("removed") > 0) headlines.push(`${count("removed")} site(s) from last year are not on this schedule: ${sites.filter((s) => s.status === "removed").map((s) => s.ref ?? s.address).join(", ")}.`);
    const big = sites.filter((s) => s.flagged && (s.status === "increased" || s.status === "decreased"));
    if (big.length > 0) headlines.push(`${big.length} site(s) moved by more than ${flagPct}%: ask what drove the change.`);
  }
  if (expiringPd != null && opts.requestedPd != null && opts.requestedPd !== expiringPd)
    headlines.push(`Requested property damage ${gbp(opts.requestedPd)} against ${gbp(expiringPd)} expiring (${pct(opts.requestedPd, expiringPd)}%).`);
  if (claims.available && claims.count > 0) headlines.push(`${claims.count} claim(s) in the last 12 months, ${gbp(claims.incurred)} incurred${claims.open > 0 ? `, ${claims.open} still open` : ""}.`);
  if (survey.openHigh > 0) headlines.push(`${survey.openHigh} high-priority survey action(s) still open.`);

  return {
    available: Boolean(current && prior),
    unavailableReason: !prior ? "The pack carries no prior-year schedule, so site-by-site change cannot be shown." : !current ? "No current schedule was read." : null,
    priorDocument: prior?.fileName ?? null,
    currentDocument: current?.fileName ?? null,
    sites: sites.sort((a, b) => Math.abs(b.change ?? 0) - Math.abs(a.change ?? 0)),
    totals: { prior: priorTotal, current: currentTotal, change: currentTotal - priorTotal, changePct: pct(currentTotal, priorTotal) },
    counts: { new: count("new"), removed: count("removed"), increased: count("increased"), decreased: count("decreased"), unchanged: count("unchanged"), flagged: sites.filter((s) => s.flagged).length },
    policy: { document: policyDoc, expiringPd, requestedPd: opts.requestedPd, expiringBi, requestedBi: biFromText },
    claimsSinceRenewal: claims,
    survey,
    headlines,
    flagPct,
  };
}
