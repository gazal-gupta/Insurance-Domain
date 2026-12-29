// London market mechanics — the shares, the agreements and the reinsurance.
//
// A subscription risk is several insurers each liable for its own line. The
// reserve an adjuster sets is a 100% figure; what each insurer carries, whose
// agreement is needed before a settlement binds them, and what the lead's own
// reinsurers owe are all arithmetic on the placement, done here.
//
// Three outputs: the split by line, the reinsurance recovery on our share with
// a notification drafted for a person to send, and one row of a claims
// bordereau in the column order the bordereaux workbench reads.

import {
  ControlsResult,
  MarketResult,
  NtsContext,
  QuantumResult,
} from "@/lib/claim-workbench/nts/types";
import { formatDate, money } from "@/lib/claim-workbench/nts/text";

export function runMarket(ctx: NtsContext, quantum: QuantumResult, controls: ControlsResult, claimRef: string): MarketResult {
  const { uw, facts } = ctx;
  const policy = uw.policy;
  const cur = policy.currency;
  const sub = policy.subscription ?? null;
  const notes: string[] = [];
  const reserve = quantum.available ? quantum.recommendedReserve : 0;
  const share = (n: number, pct: number) => Math.round((n * pct) / 100);

  if (!sub) notes.push("The binding record carries no subscription, so the policy is treated as written 100% by one insurer.");
  const ourPct = sub?.ourSharePct ?? 100;
  const ourShare = quantum.available
    ? { pct: ourPct, claimed: share(quantum.totalClaimed, ourPct), recommendedReserve: share(reserve, ourPct), ceilingReserve: share(quantum.ceilingReserve, ourPct) }
    : null;

  const shares = (sub?.lines ?? []).map((l) => ({ insurer: l.insurer, role: l.role, sharePct: l.sharePct, recommendedReserve: share(reserve, l.sharePct) }));
  const total = (sub?.lines ?? []).reduce((s, l) => s + l.sharePct, 0);
  if (sub && Math.abs(total - 100) > 0.001) notes.push(`The lines on the binding record add up to ${total}%, not 100%. The split below cannot be relied on until that is corrected.`);

  // Followers' agreement: needed once the 100% loss passes the threshold.
  const agreementsRequired =
    sub && quantum.available && reserve > sub.followerAgreementThreshold
      ? sub.lines
          .filter((l) => l.role === "follower")
          .map((l) => ({
            party: l.insurer,
            why: `Follows for ${l.sharePct}% (${money(share(reserve, l.sharePct), cur)}). The 100% reserve of ${money(reserve, cur)} is above the ${money(sub.followerAgreementThreshold, cur)} agreement threshold, so the lead cannot bind this line alone.`,
          }))
      : [];
  if (sub && agreementsRequired.length === 0 && quantum.available) {
    notes.push(`The 100% reserve is within the ${money(sub.followerAgreementThreshold, cur)} agreement threshold; the lead may agree the claim for the market.`);
  }

  // Outward reinsurance on our share.
  let reinsurance: MarketResult["reinsurance"] = null;
  const ri = policy.reinsurance;
  if (ri && ourShare) {
    const loss = ourShare.recommendedReserve;
    const toTreaty = Math.max(0, loss - ri.retention);
    const recoverable = Math.min(toTreaty, ri.limit);
    const exhausted = toTreaty > ri.limit;
    const netRetained = loss - recoverable;
    const notificationRequired = toTreaty > 0 || ourShare.ceilingReserve > ri.retention;
    const workings = [
      `Our ${ourPct}% of the ${money(reserve, cur)} reserve = ${money(loss, cur)}.`,
      `Less retention ${money(ri.retention, cur)} → ${money(toTreaty, cur)} to the treaty (${ri.basis}).`,
      exhausted ? `The treaty limit is ${money(ri.limit, cur)}; ${money(toTreaty - ri.limit, cur)} above it falls back on us.` : `Within the treaty limit of ${money(ri.limit, cur)}.`,
      `Recoverable ${money(recoverable, cur)}; net retained ${money(netRetained, cur)}.`,
    ];
    reinsurance = {
      treaty: ri.treaty,
      reinsurers: ri.reinsurers,
      retention: ri.retention,
      limit: ri.limit,
      ourShareLoss: loss,
      recoverable,
      netRetained,
      exhausted,
      notificationRequired,
      claimsCooperation: ri.claimsCooperation,
      notificationDraft: notificationRequired
        ? [
            `To: ${ri.reinsurers}`,
            `Re: ${ri.treaty} — loss advice — ${facts.insured_name ?? policy.insuredName} — ${claimRef}`,
            "",
            `We give notice of a loss which may involve the above treaty.`,
            "",
            `Original insured: ${facts.insured_name ?? policy.insuredName}`,
            `Original policy: ${policy.policyNumber}${policy.umr ? ` (UMR ${policy.umr})` : ""}`,
            `Date of loss: ${formatDate(facts.date_of_loss)}`,
            `Cause: ${facts.cause_of_loss ?? "not yet established"}`,
            `Location: ${facts.loss_location ?? "not stated"}`,
            `Our line: ${ourPct}%`,
            `Our share of the reserve: ${money(loss, cur)}`,
            `Retention: ${money(ri.retention, cur)}`,
            `Indicated recovery: ${money(recoverable, cur)}`,
            "",
            ri.claimsCooperation
              ? "Coverage is under review and no position has been communicated to the insured. In accordance with the claims co-operation clause we will consult you before any admission of liability or settlement."
              : "We will keep you advised of developments.",
            "",
            "DRAFT — for a person to review and send. Nothing has been sent.",
          ].join("\n")
        : null,
      workings,
    };
    if (ri.claimsCooperation && notificationRequired) notes.push("The treaty carries a claims co-operation clause: reinsurers are to be consulted before liability is admitted or a settlement agreed.");
  } else if (!ri) {
    notes.push("No outward reinsurance is recorded against this policy.");
  }

  const approval = controls.approvalLevel;
  const bordereauRow: MarketResult["bordereauRow"] = [
    { column: "UMR", value: policy.umr ?? null },
    { column: "Claim Reference", value: claimRef },
    { column: "Policy Number", value: policy.policyNumber },
    { column: "Insured Name", value: facts.insured_name ?? policy.insuredName },
    { column: "Date of Loss", value: facts.date_of_loss },
    { column: "Date Notified", value: facts.date_notified },
    { column: "Cause of Loss", value: facts.cause_of_loss },
    { column: "Loss Location", value: facts.loss_location },
    { column: "Currency", value: cur },
    { column: "Gross Claimed 100%", value: quantum.available ? quantum.totalClaimed : null },
    { column: "Outstanding Reserve 100%", value: quantum.available ? reserve : null },
    { column: "Paid 100%", value: 0 },
    { column: "Our Share %", value: ourPct },
    { column: "Outstanding Reserve Our Share", value: ourShare?.recommendedReserve ?? null },
    { column: "Reinsurance Recoverable", value: reinsurance?.recoverable ?? null },
    { column: "Claim Status", value: "Open — reserve recommended, not yet approved" },
    { column: "Reserve Authority", value: approval },
  ];
  notes.push("The bordereau row is built at dossier time, so it shows the recommended reserve and nil paid. The case view rebuilds it from the approved reserve and confirmed payments.");

  return { umr: policy.umr ?? null, subscription: sub, ourShare, shares, agreementsRequired, reinsurance, bordereauRow, notes };
}

/** A bordereau row as one CSV record with its header. */
export function bordereauCsv(row: MarketResult["bordereauRow"]): string {
  const esc = (v: string | number | null) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return `${row.map((c) => esc(c.column)).join(",")}\n${row.map((c) => esc(c.value)).join(",")}\n`;
}
