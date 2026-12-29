/**
 * Business KPIs for "The book at a glance", computed in code from the book's
 * rows. No model is called: every figure is a count, a sum or a ratio over
 * recorded runs, and each says what it was counted over.
 *
 * Three rules, pinned by `npm run verify:book-kpis`:
 *
 * - **One submission counts once.** The broker loop and overrides produce a
 *   second run against the same submission; counting both would double the
 *   pipeline. The newest run per reference stands for the submission.
 * - **Real and sample are never combined.** Real submissions are used when
 *   there are any; otherwise the samples are, and every tile says "synthetic".
 * - **Absent is not zero.** A rate over nothing, an average over nothing, a
 *   premium nobody priced: each is unavailable with its reason, never 0.
 */
import { stageOf, BAND_ATTENTION, type BookRow } from "./book";

export type KpiProvenance = "observed" | "synthetic" | "unavailable";

export interface KpiTile {
  label: string;
  value: string | null;
  detail: string;
  provenance: KpiProvenance;
  unavailableReason?: string;
}

export interface KpiGroup {
  title: string;
  tiles: KpiTile[];
}

/**
 * The shipped turnaround target. The live one is the property line's
 * `service.tatTargetDays`, set in Admin Studio, and the book route passes it in.
 */
export const TAT_TARGET_DAYS = 7;
const DAY_MS = 86_400_000;

const OPEN_STAGES = new Set(["in_progress", "awaiting_broker", "ready_for_review"]);

const money = (n: number) => (n >= 1_000_000 ? `£${(n / 1_000_000).toFixed(1)}m` : `£${Math.round(n).toLocaleString("en-GB")}`);
const pct = (n: number, d: number) => `${Math.round((n / d) * 100)}%`;

/** The newest run of each submission. A run with no reference stands alone. */
export function latestPerSubmission(rows: BookRow[]): BookRow[] {
  const byRef = new Map<string, BookRow>();
  for (const r of rows) {
    const key = r.ref ?? `run-${r.id}`;
    const prev = byRef.get(key);
    if (!prev || Date.parse(r.receivedAt) > Date.parse(prev.receivedAt)) byRef.set(key, r);
  }
  return Array.from(byRef.values());
}

/** When the submission first arrived: the oldest run of its reference. */
function firstSeen(rows: BookRow[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const r of rows) {
    const key = r.ref ?? `run-${r.id}`;
    const t = Date.parse(r.receivedAt);
    if (!out.has(key) || t < out.get(key)!) out.set(key, t);
  }
  return out;
}

function daysUntil(dateText: string | null, nowMs: number): number | null {
  if (!dateText) return null;
  const t = Date.parse(dateText);
  if (Number.isNaN(t)) return null;
  return Math.floor((t - nowMs) / DAY_MS);
}

export function buildBookKpis(allRows: BookRow[], nowMs: number, tatTargetDays: number = TAT_TARGET_DAYS): { basis: "real" | "synthetic" | "none"; groups: KpiGroup[] } {
  const real = allRows.filter((r) => !r.synthetic);
  const pool = real.length > 0 ? real : allRows.filter((r) => r.synthetic);
  const basis: "real" | "synthetic" | "none" = pool.length === 0 ? "none" : real.length > 0 ? "real" : "synthetic";
  const prov: KpiProvenance = basis === "real" ? "observed" : "synthetic";
  const none = "No submissions recorded yet.";
  const tile = (label: string, value: string | null, detail: string, reason?: string): KpiTile =>
    value == null ? { label, value: null, detail, provenance: "unavailable", unavailableReason: reason ?? none } : { label, value, detail, provenance: prov };

  const subs = latestPerSubmission(pool);
  const arrived = firstSeen(pool);
  const keyOf = (r: BookRow) => r.ref ?? `run-${r.id}`;
  const open = subs.filter((r) => OPEN_STAGES.has(stageOf(r.state)?.key ?? ""));
  const scope = basis === "synthetic" ? " (sample submissions only)" : "";

  // --- Service -------------------------------------------------------------
  const exceeded = open.filter((r) => nowMs - (arrived.get(keyOf(r)) ?? Date.parse(r.receivedAt)) > tatTargetDays * DAY_MS);
  const overdue = open.filter((r) => (daysUntil(r.deadline, nowMs) ?? 1) < 0);
  const dueSoon = open.filter((r) => {
    const d = daysUntil(r.deadline, nowMs);
    return d != null && d >= 0 && d <= 7;
  });
  const decided = subs.filter((r) => r.decidedAt);
  const avgDecisionDays =
    decided.length === 0
      ? null
      : decided.reduce((s, r) => s + (Date.parse(r.decidedAt!) - (arrived.get(keyOf(r)) ?? Date.parse(r.receivedAt))), 0) / decided.length / DAY_MS;

  // --- Pipeline ------------------------------------------------------------
  const openTsi = open.filter((r) => r.sumInsured != null);
  const priced = subs.filter((r) => r.premium != null);
  const rated = priced.filter((r) => r.sumInsured != null && r.sumInsured > 0);
  const ratePerMille = rated.length === 0 ? null : rated.reduce((s, r) => s + (r.premium! / r.sumInsured!) * 1000, 0) / rated.length;

  // --- Conversion ----------------------------------------------------------
  const closedOrDecided = subs.filter((r) => ["approved", "quoted", "declined"].includes(stageOf(r.state)?.key ?? ""));
  const quoted = subs.filter((r) => stageOf(r.state)?.key === "quoted");
  const declined = subs.filter((r) => stageOf(r.state)?.key === "declined");
  const referred = subs.filter((r) => r.state === "REFERRED");
  const overridden = decided.filter((r) => r.decisionOverridden);

  // --- Brokers and mix -----------------------------------------------------
  const byBroker = new Map<string, { n: number; premium: number }>();
  for (const r of subs) {
    if (!r.broker) continue;
    const b = byBroker.get(r.broker) ?? { n: 0, premium: 0 };
    b.n += 1;
    b.premium += r.premium ?? 0;
    byBroker.set(r.broker, b);
  }
  const brokers = Array.from(byBroker.entries());
  const topByCount = brokers.sort((a, b) => b[1].n - a[1].n)[0] ?? null;
  const topByPremium = brokers.filter(([, v]) => v.premium > 0).sort((a, b) => b[1].premium - a[1].premium)[0] ?? null;
  const band = { GREEN: 0, AMBER: 0, RED: 0 };
  for (const r of subs) if (r.band) band[r.band] += 1;
  const banded = band.GREEN + band.AMBER + band.RED;

  const groups: KpiGroup[] = [
    {
      title: "Service",
      tiles: [
        tile(
          `Over ${tatTargetDays}-day turnaround`,
          subs.length === 0 ? null : String(exceeded.length),
          exceeded.length === 0
            ? `No open submission is older than ${tatTargetDays} days${scope}.`
            : `Open more than ${tatTargetDays} days: ${exceeded.slice(0, 3).map((r) => r.ref ?? `run ${r.id}`).join(", ")}${exceeded.length > 3 ? ` and ${exceeded.length - 3} more` : ""}.`
        ),
        tile("Quotes overdue", subs.length === 0 ? null : String(overdue.length), `Open submissions past their quote-by date${scope}.`),
        tile("Quotes due in 7 days", subs.length === 0 ? null : String(dueSoon.length), `Open submissions due within a week${scope}.`),
        tile(
          "Average time to decision",
          avgDecisionDays == null ? null : avgDecisionDays < 1 ? `${Math.round(avgDecisionDays * 24)}h` : `${avgDecisionDays.toFixed(1)} days`,
          `From first receipt to the underwriter's decision, over ${decided.length} decided submission(s)${scope}.`,
          "No underwriter has recorded a decision yet."
        ),
      ],
    },
    {
      title: "Pipeline and premium",
      tiles: [
        tile("Sum insured in pipeline", open.length === 0 ? null : money(openTsi.reduce((s, r) => s + r.sumInsured!, 0)), `Across ${open.length} open submission(s); ${open.length - openTsi.length} with no sum insured stated${scope}.`, "No open submissions."),
        tile("Suggested premium", priced.length === 0 ? null : money(priced.reduce((s, r) => s + r.premium!, 0)), `Net of insurance premium tax, ${priced.length} priced submission(s). A suggestion, not written premium${scope}.`, "No submission has been priced yet."),
        tile("Average rate", ratePerMille == null ? null : `${ratePerMille.toFixed(2)}‰`, `Suggested premium per £1,000 sum insured, over ${rated.length} priced submission(s)${scope}.`, "Needs a priced submission with a sum insured."),
      ],
    },
    {
      title: "Conversion and quality",
      tiles: [
        tile("Quote rate", subs.length === 0 ? null : pct(quoted.length, subs.length), `${quoted.length} quoted of ${subs.length} received${scope}.`),
        tile("Decline rate", closedOrDecided.length === 0 ? null : pct(declined.length, closedOrDecided.length), `${declined.length} declined of ${closedOrDecided.length} decided or closed${scope}.`, "Nothing decided or closed yet."),
        tile("Referral rate", subs.length === 0 ? null : pct(referred.length, subs.length), `${referred.length} referred to a senior underwriter of ${subs.length}${scope}.`),
        tile("Decision override rate", decided.length === 0 ? null : pct(overridden.length, decided.length), `${overridden.length} of ${decided.length} decisions went against the workbench${scope}.`, "No underwriter has recorded a decision yet."),
      ],
    },
    {
      title: "Brokers and mix",
      tiles: [
        tile("Top broker by submissions", topByCount ? topByCount[0] : null, topByCount ? `${topByCount[1].n} of ${subs.length} submissions${scope}.` : "", "No broker was named on any submission."),
        tile("Top broker by premium", topByPremium ? topByPremium[0] : null, topByPremium ? `${money(topByPremium[1].premium)} suggested premium${scope}.` : "", "No priced submission names a broker."),
        tile(
          "Attention mix",
          banded === 0 ? null : `${band.GREEN} · ${band.AMBER} · ${band.RED}`,
          `${BAND_ATTENTION.GREEN} · ${BAND_ATTENTION.AMBER} · ${BAND_ATTENTION.RED} attention, of ${banded} triaged${scope}.`,
          "No submission has been triaged yet."
        ),
      ],
    },
  ];
  return { basis, groups };
}
