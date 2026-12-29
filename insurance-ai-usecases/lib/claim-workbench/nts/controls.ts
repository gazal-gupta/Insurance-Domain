// Controls — the checks that sit around the claim rather than inside it.
//
// Sanctions, who may approve the reserve, whether reinsurers have to be told,
// and the handling clock. This is the section that invites more trust than it
// can carry: a green "sanctions: PASS" reads as a cleared name. So every check
// states its source, when it ran and what it does NOT cover, and a check that
// could not run says NOT_RUN — it never falls back to PASS.
//
// All deterministic. Screening a name against a register is a lookup; a model
// asked to do it gives a fluent answer to the one question here with criminal
// consequences.

import {
  CheckStatus,
  ControlCheck,
  ControlsResult,
  NtsContext,
  QuantumResult,
} from "@/lib/claim-workbench/nts/types";
import {
  findExact,
  loadSanctionsList,
  MAX_LIST_AGE_DAYS,
  SanctionsList,
  SanctionsListRetired,
  SanctionsListStale,
  SanctionsListUnavailable,
} from "@/lib/bordereaux-workbench/screening/uksl";
import { daysBetween, formatDate, money } from "@/lib/claim-workbench/nts/text";

/** Adds working days, skipping Saturdays and Sundays. Public holidays are not known here. */
export function addWorkingDays(fromIso: string, days: number): string {
  const d = new Date(`${fromIso}T00:00:00Z`);
  let left = days;
  while (left > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    const dow = d.getUTCDay();
    if (dow !== 0 && dow !== 6) left--;
  }
  return d.toISOString().slice(0, 10);
}

/** The lowest authority level whose limit covers the amount. */
export function authorityFor(amount: number, limits: { level: string; upTo: number | null }[]): { level: string; upTo: number | null; index: number } {
  const index = limits.findIndex((l) => l.upTo == null || amount <= l.upTo);
  const i = index === -1 ? limits.length - 1 : index;
  return { ...limits[i], index: i };
}

/**
 * Screens the named parties against the UK Sanctions List — the real
 * register shared with the bordereaux workbench. Exact normalised-name matching
 * only, which is a floor: a clean result here is not a cleared name.
 */
export function screenParties(
  parties: { name: string; role: string }[],
  checkedAt: string,
  loadRegister: () => SanctionsList = () => loadSanctionsList()
): ControlCheck {
  const base = {
    id: "CT-1",
    description: "Every party to the claim must be screened against the UK Sanctions List before any payment is considered.",
    checkedAt,
    limitations: [
      "Exact normalised-name matching only — no alias, transliteration or fuzzy matching.",
      "Screens the names in the claim pack; directors, parent companies and beneficial owners are not screened.",
      "The payee is screened again at the payment gate, because the payee is not known at notification.",
      "A clean result is not a cleared name. It is one check against one register.",
    ],
  };

  if (parties.length === 0) {
    return { ...base, status: "NOT_RUN", detail: "No party name could be read from the claim pack, so nothing was screened.", source: "UK Sanctions List", evidence: [] };
  }

  let list: SanctionsList;
  try {
    list = loadRegister();
  } catch (err) {
    if (err instanceof SanctionsListUnavailable || err instanceof SanctionsListStale || err instanceof SanctionsListRetired) {
      return {
        ...base,
        status: "NOT_RUN",
        detail: `Sanctions screening did not run: ${err.message} No payment can be approved until it has.`,
        source: `UK Sanctions List (must be no older than ${MAX_LIST_AGE_DAYS} days)`,
        evidence: [],
      };
    }
    throw err;
  }

  const source = `UK Sanctions List, published ${list.publishedIso ?? list.fetchedIso.slice(0, 10)} (${list.ageDays} days old at screening), ${list.targets.length.toLocaleString("en-GB")} targets`;
  const hits = parties.flatMap((p) => findExact(p.name, list).map((t) => ({ p, t })));
  if (hits.length > 0) {
    return {
      ...base,
      status: "FAIL",
      detail: `Exact name match on the consolidated list: ${hits.map((h) => `${h.p.name} (${h.p.role}) — Unique ID ${h.t.uniqueId}, ${h.t.regime}`).join("; ")}. Stop: no payment, and escalate to the sanctions officer. A name match is not an identity match, but it must be resolved by a person.`,
      source,
      evidence: hits.map((h) => ({ document: "UK Sanctions List", locator: `Unique ID ${h.t.uniqueId}`, value: h.t.name })),
    };
  }
  return {
    ...base,
    status: "PASS",
    detail: `No exact name match for ${parties.map((p) => `${p.name} (${p.role})`).join(", ")}.`,
    source,
    evidence: [],
  };
}

export function runControls(
  ctx: NtsContext,
  quantum: QuantumResult,
  opts: { asOf?: string; loadRegister?: () => SanctionsList } = {}
): ControlsResult {
  const { facts, uw, config } = ctx;
  const policy = uw.policy;
  const cur = policy.currency;
  const checkedAt = new Date().toISOString();
  const asOf = opts.asOf ?? checkedAt.slice(0, 10);
  const checks: ControlCheck[] = [];

  // --- CT-1 Sanctions -----------------------------------------------------------
  const parties: { name: string; role: string }[] = [];
  const insured = facts.insured_name ?? policy.insuredName;
  if (insured) parties.push({ name: insured, role: "insured" });
  for (const t of facts.third_parties) parties.push({ name: t, role: "third party" });
  checks.push(screenParties(parties, checkedAt, opts.loadRegister));

  // --- CT-2 Reserve authority ---------------------------------------------------
  const limits = config.controls.authorityLimits;
  const authority = authorityFor(quantum.available ? quantum.recommendedReserve : 0, limits);
  const table = limits.map((l) => `${l.level}: ${l.upTo == null ? "above" : `up to ${money(l.upTo, cur)}`}`).join("; ");
  if (!quantum.available) {
    checks.push({ id: "CT-2", description: "The reserve must be approved by someone whose authority covers it.", status: "NOT_RUN", detail: "No reserve could be measured, so no authority level could be determined.", source: "Claims authority table (configuration)", checkedAt, limitations: ["The table is an example configuration, not any insurer's delegated authority."], evidence: [] });
  } else {
    const ceilingAuthority = authorityFor(quantum.ceilingReserve, limits);
    checks.push({
      id: "CT-2",
      description: "The reserve must be approved by someone whose authority covers it.",
      status: authority.index === 0 ? "PASS" : "REVIEW",
      detail:
        `A reserve of ${money(quantum.recommendedReserve, cur)} needs the approval of: ${authority.level}.` +
        (ceilingAuthority.index !== authority.index ? ` At the ceiling of ${money(quantum.ceilingReserve, cur)} it would need: ${ceilingAuthority.level}.` : "") +
        ` The handler who proposes a reserve cannot be the person who approves it.`,
      source: `Claims authority table (configuration) — ${table}`,
      checkedAt,
      limitations: ["The table is an example configuration, not any insurer's delegated authority.", "Authority is tested on the reserve; each payment is tested again when it is requested."],
      evidence: [],
    });
  }

  // --- CT-3 Reinsurance notification --------------------------------------------
  const threshold = config.controls.reinsuranceNotificationThreshold;
  const exposure = quantum.available ? Math.max(quantum.recommendedReserve, quantum.ceilingReserve) : facts.estimated_loss;
  if (exposure == null) {
    checks.push({ id: "CT-3", description: `Losses that may exceed ${money(threshold, cur)} must be notified to reinsurers.`, status: "NOT_RUN", detail: "No reserve or estimate is available to test against the threshold.", source: "Reinsurance notification threshold (configuration)", checkedAt, limitations: ["The threshold is an example; the treaty wording governs."], evidence: [] });
  } else {
    const over = exposure >= threshold;
    checks.push({
      id: "CT-3",
      description: `Losses that may exceed ${money(threshold, cur)} must be notified to reinsurers.`,
      status: over ? "REVIEW" : "PASS",
      detail: over
        ? `Potential exposure of ${money(exposure, cur)} is at or above the ${money(threshold, cur)} threshold. Reinsurers are to be notified; claims-control or claims-cooperation clauses may require their agreement before a coverage position or settlement is communicated.`
        : `Potential exposure of ${money(exposure, cur)} is below the ${money(threshold, cur)} notification threshold.`,
      source: "Reinsurance notification threshold (configuration)",
      checkedAt,
      limitations: ["The threshold is an example; the treaty wording governs.", "This flags the obligation. It does not notify anyone."],
      evidence: [],
    });
  }

  // --- CT-4 Early loss ----------------------------------------------------------
  if (!facts.date_of_loss) {
    checks.push({ id: "CT-4", description: `A loss within ${config.controls.earlyLossDays} days of inception is reviewed before handling proceeds.`, status: "NOT_RUN", detail: "The date of loss is not stated.", source: "Policy period (binding record)", checkedAt, limitations: [], evidence: [] });
  } else {
    const days = daysBetween(policy.periodFrom, facts.date_of_loss);
    const early = days >= 0 && days <= config.controls.earlyLossDays;
    checks.push({
      id: "CT-4",
      description: `A loss within ${config.controls.earlyLossDays} days of inception is reviewed before handling proceeds.`,
      status: early ? "REVIEW" : "PASS",
      detail: early
        ? `The loss was ${days} day(s) after inception on ${formatDate(policy.periodFrom)}. An early loss is not evidence of anything on its own; it is a reason to confirm the circumstances of placement.`
        : `The loss was ${days} day(s) after inception on ${formatDate(policy.periodFrom)}.`,
      source: "Policy period (binding record)",
      checkedAt,
      limitations: ["A timing indicator only."],
      evidence: [{ document: `Policy ${policy.policyNumber} (binding record)`, locator: "period of insurance", value: `${formatDate(policy.periodFrom)} to ${formatDate(policy.periodTo)}` }],
    });
  }

  // --- CT-5 Handling clock ------------------------------------------------------
  const clockDescription = "The claim must be handled promptly and fairly, and paid within a reasonable time.";
  const clockSource = "Service standards (configuration), set in support of FCA ICOBS 8.1.1R and Insurance Act 2015 s.13A (as inserted by the Enterprise Act 2016)";
  const clockLimits = [
    "The working-day targets are this carrier's example service standards. Neither ICOBS nor s.13A sets a number of days.",
    "Weekends are skipped; public holidays are not.",
  ];
  if (!facts.date_notified) {
    checks.push({ id: "CT-5", description: clockDescription, status: "NOT_RUN", detail: "The date of notification is not stated, so the handling clock could not be started.", source: clockSource, checkedAt, limitations: clockLimits, evidence: [] });
  } else {
    const ackDue = addWorkingDays(facts.date_notified, config.handling.acknowledgeWorkingDays);
    const positionDue = addWorkingDays(facts.date_notified, config.handling.coveragePositionWorkingDays);
    const overdue = asOf > positionDue;
    checks.push({
      id: "CT-5",
      description: clockDescription,
      status: overdue ? "REVIEW" : "PASS",
      detail:
        `Notified ${formatDate(facts.date_notified)}. Acknowledgement due by ${formatDate(ackDue)}; a coverage position or a reasoned holding response due by ${formatDate(positionDue)}.` +
        (overdue ? ` As at ${formatDate(asOf)} the coverage-position date has passed.` : "") +
        ` Under s.13A the insurer is entitled to a reasonable time to investigate, and delay while a genuine coverage dispute is resolved is not a breach if the grounds for disputing are reasonable — so the reasons for any delay need to be on the file.`,
      source: clockSource,
      checkedAt,
      limitations: clockLimits,
      evidence: [],
    });
  }

  const order: CheckStatus[] = ["FAIL", "REVIEW", "PASS"];
  const ran = checks.filter((c) => c.status !== "NOT_RUN");
  const overall: CheckStatus = ran.length === 0 ? "NOT_RUN" : (order.find((s) => ran.some((c) => c.status === s)) as CheckStatus);

  return {
    overall,
    checks,
    incomplete: checks.some((c) => c.status === "NOT_RUN"),
    approvalLevel: quantum.available ? authority.level : "Not determined — no reserve measured",
  };
}
