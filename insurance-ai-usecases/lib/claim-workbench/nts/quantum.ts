// Quantum — what the documents support as a reserve.
//
// Arithmetic, start to finish. Each head of claim is measured against the value
// underwriting was shown for that section at that location (read from the
// Statement of Values, not re-keyed), duplicated lines are held out, average is
// applied where the policy applies it and the pack states a value at risk, and
// the deductible is taken once.
//
// Two figures come out, because one would hide a decision. The recommended
// reserve is what the documents support. The ceiling is the claim as presented,
// less limits and the deductible only — where the reserve goes if every query
// raised here is resolved in the insured's favour. The gap between them is the
// amount in question, and an adjuster should see it as a number.

import {
  DerivedInsight,
  EvidenceRef,
  LossEstimate,
  NtsContext,
  QuantumResult,
  SectionKey,
  SectionQuantum,
} from "@/lib/claim-workbench/nts/types";
import { locationEvidence, matchLocation } from "@/lib/claim-workbench/nts/coverage";
import { findField, money, parseAmount } from "@/lib/claim-workbench/nts/text";

const SECTION_LABEL: Record<SectionKey, string> = {
  buildings: "Buildings",
  contents: "Contents (plant, machinery and stock)",
  business_interruption: "Business interruption",
  debris_removal: "Debris removal",
};

const SECTION_ORDER: SectionKey[] = ["buildings", "contents", "business_interruption", "debris_removal"];

/** Lines repeating an earlier line's description and amount exactly. */
export function findDuplicateLines(est: LossEstimate): QuantumResult["duplicateLines"] {
  const seen = new Map<string, number>();
  const out: QuantumResult["duplicateLines"] = [];
  for (const line of est.lines) {
    const key = `${line.description.trim().toLowerCase().replace(/\s+/g, " ")}|${line.amount}`;
    const first = seen.get(key);
    if (first != null) out.push({ row: line.row, duplicateOfRow: first, description: line.description, amount: line.amount });
    else seen.set(key, line.row);
  }
  return out;
}

function unavailable(currency: string, deductible: number, reason: string): QuantumResult {
  return {
    available: false,
    unavailableReason: reason,
    currency,
    sections: [],
    duplicateLines: [],
    unallocatedLines: [],
    totalClaimed: 0,
    totalDuplicates: 0,
    totalUnallocated: 0,
    grossAdjusted: 0,
    deductible,
    recommendedReserve: 0,
    ceilingReserve: 0,
    adjusterReserve: null,
    workings: [],
    insights: [],
  };
}

export function runQuantum(ctx: NtsContext): QuantumResult {
  const { pack, uw, config } = ctx;
  const policy = uw.policy;
  const cur = policy.currency;
  const est = pack.estimate;
  if (!est) return unavailable(cur, policy.deductible, "No itemised estimate was supplied, so no head of claim could be measured.");

  const { location } = matchLocation(ctx);
  const duplicateLines = findDuplicateLines(est);
  const duplicateRows = new Set(duplicateLines.map((d) => d.row));
  const unallocatedLines = est.lines.filter((l) => l.section == null).map((l) => ({ row: l.row, description: l.description, amount: l.amount }));
  const workings: string[] = [];
  const insights: DerivedInsight[] = [];

  const sections: SectionQuantum[] = [];
  let ceilingGross = 0;

  for (const key of SECTION_ORDER) {
    const lines = est.lines.filter((l) => l.section === key);
    if (lines.length === 0) continue;
    const notes: string[] = [];
    const claimed = lines.reduce((s, l) => s + l.amount, 0);
    const duplicated = lines.filter((l) => duplicateRows.has(l.row)).reduce((s, l) => s + l.amount, 0);
    const net = claimed - duplicated;
    if (duplicated > 0) notes.push(`${money(duplicated, cur)} held out as duplicated line(s).`);

    // The sum insured: a sub-limit where the policy sets one, otherwise the
    // value declared for this section at the loss location.
    const sublimit = policy.sublimits.find((s) => s.key === key);
    let sumInsured: number | null = null;
    let sumInsuredSource: EvidenceRef | null = null;
    if (sublimit) {
      sumInsured = sublimit.limit;
      sumInsuredSource = { document: `Policy ${policy.policyNumber} (binding record)`, locator: `sub-limit: ${sublimit.label}`, value: money(sublimit.limit, cur) };
    } else if (location) {
      const declared = key === "buildings" ? location.buildingValue : key === "contents" ? location.contentsValue : key === "business_interruption" ? location.businessInterruption : null;
      if (declared != null) {
        sumInsured = declared;
        sumInsuredSource = locationEvidence(ctx, location, `${SECTION_LABEL[key]} declared at ${money(declared, cur)}`);
      }
    }
    if (sumInsured == null) notes.push("No declared value or sub-limit could be read for this section, so no cap was applied.");

    const afterLimit = sumInsured != null ? Math.min(net, sumInsured) : net;
    if (sumInsured != null && net > sumInsured) notes.push(`Capped at the ${sublimit ? "sub-limit" : "declared value"} of ${money(sumInsured, cur)}.`);

    // Average: only where the policy applies it to this section, the pack
    // states a value at risk, and that value exceeds what was declared.
    const varHit = findField(pack.documents, config.quantum.valueAtRiskLabels[key] ?? []);
    const valueAtRisk = varHit ? parseAmount(varHit.field.value) : null;
    let averageFactor = 1;
    if (policy.averageApplies.includes(key) && sumInsured != null && valueAtRisk != null && valueAtRisk > sumInsured) {
      averageFactor = sumInsured / valueAtRisk;
      notes.push(`Average applied: declared ${money(sumInsured, cur)} against a value at risk of ${money(valueAtRisk, cur)} — ${(averageFactor * 100).toFixed(1)}% insured.`);
      insights.push({
        kind: "concern",
        statement: `${SECTION_LABEL[key]} appear under-declared: ${money(sumInsured, cur)} on the Statement of Values against ${money(valueAtRisk, cur)} at risk on the day of the loss. Average reduces the section by ${money(afterLimit - Math.round(afterLimit * averageFactor), cur)}.`,
        evidence: [
          ...(sumInsuredSource ? [sumInsuredSource] : []),
          ...(varHit ? [{ document: varHit.document.fileName, locator: `line ${varHit.field.line}`, value: varHit.field.value }] : []),
        ],
      });
    } else if (policy.averageApplies.includes(key) && valueAtRisk == null) {
      notes.push("Average applies to this section, but the pack states no value at risk, so it could not be tested.");
    }
    const adjusted = Math.round(afterLimit * averageFactor);

    ceilingGross += sumInsured != null ? Math.min(claimed, sumInsured) : claimed;
    sections.push({ key, label: SECTION_LABEL[key], claimed, claimedNetOfDuplicates: net, sumInsured, sumInsuredSource, afterLimit, valueAtRisk, averageFactor, adjusted, notes });

    workings.push(
      `${SECTION_LABEL[key]}: ${lines.length} line(s) claimed ${money(claimed, cur)}` +
        (duplicated > 0 ? ` − duplicates ${money(duplicated, cur)} = ${money(net, cur)}` : "") +
        (sumInsured != null ? `; sum insured ${money(sumInsured, cur)}${net > sumInsured ? ` → capped ${money(afterLimit, cur)}` : " (not exceeded)"}` : "; no sum insured read") +
        (averageFactor < 1 ? `; × average ${(averageFactor * 100).toFixed(1)}% = ${money(adjusted, cur)}` : "") +
        "."
    );
  }

  const totalClaimed = est.computedTotal;
  const totalDuplicates = duplicateLines.reduce((s, d) => s + d.amount, 0);
  const totalUnallocated = unallocatedLines.reduce((s, l) => s + l.amount, 0);

  const grossBeforeLimit = sections.reduce((s, x) => s + x.adjusted, 0);
  const grossAdjusted = Math.min(grossBeforeLimit, policy.limitAnyOneLoss);
  const recommendedReserve = Math.max(0, grossAdjusted - policy.deductible);
  const ceilingReserve = Math.max(0, Math.min(ceilingGross + totalUnallocated, policy.limitAnyOneLoss) - policy.deductible);

  if (totalUnallocated > 0) {
    workings.push(`Unallocated: ${unallocatedLines.length} line(s) totalling ${money(totalUnallocated, cur)} held out of the recommended reserve until a section is confirmed.`);
  }
  workings.push(
    `Adjusted loss ${sections.map((s) => money(s.adjusted, cur)).join(" + ")} = ${money(grossBeforeLimit, cur)}` +
      (grossBeforeLimit > policy.limitAnyOneLoss ? `, capped at the limit any one loss of ${money(policy.limitAnyOneLoss, cur)}` : ` (limit any one loss ${money(policy.limitAnyOneLoss, cur)} not exceeded)`) +
      "."
  );
  workings.push(`Less deductible ${money(policy.deductible, cur)} → recommended reserve ${money(recommendedReserve, cur)}.`);
  workings.push(`Ceiling: the claim as presented (${money(totalClaimed, cur)}), limits applied, less deductible → ${money(ceilingReserve, cur)}. The ${money(ceilingReserve - recommendedReserve, cur)} between the two is what the queries above put in question.`);

  // The adjuster's own figure, as a cross-check rather than an input.
  const reserveHit = findField(pack.documents, config.quantum.adjusterReserveLabels, ["adjuster_report"]);
  const reserveValue = reserveHit ? parseAmount(reserveHit.field.value) : null;
  let adjusterReserve: QuantumResult["adjusterReserve"] = null;
  if (reserveHit && reserveValue != null) {
    adjusterReserve = { value: reserveValue, evidence: { document: reserveHit.document.fileName, locator: `line ${reserveHit.field.line}`, value: reserveHit.field.value } };
    const diffPct = recommendedReserve > 0 ? (Math.abs(reserveValue - recommendedReserve) / recommendedReserve) * 100 : 100;
    const within = diffPct <= config.quantum.adjusterReserveTolerancePct;
    insights.push({
      kind: within ? "fact" : "concern",
      statement: `The loss adjuster recommends a reserve of ${money(reserveValue, cur)}; the documents support ${money(recommendedReserve, cur)} — ${diffPct.toFixed(1)}% apart${within ? `, within the ${config.quantum.adjusterReserveTolerancePct}% tolerance` : `, outside the ${config.quantum.adjusterReserveTolerancePct}% tolerance and to be reconciled before the reserve is set`}.`,
      evidence: [adjusterReserve.evidence],
    });
  }

  if (duplicateLines.length > 0) {
    insights.push({
      kind: "concern",
      statement: `${duplicateLines.length} line(s) totalling ${money(totalDuplicates, cur)} repeat an earlier line and are held out of the reserve.`,
      evidence: duplicateLines.map((d) => ({ document: est.fileName, locator: `sheet ${est.sheetName}, row ${d.row}`, value: `${d.description} — ${money(d.amount, cur)} (repeats row ${d.duplicateOfRow})` })),
    });
  }

  return {
    available: true,
    unavailableReason: null,
    currency: cur,
    sections,
    duplicateLines,
    unallocatedLines,
    totalClaimed,
    totalDuplicates,
    totalUnallocated,
    grossAdjusted,
    deductible: policy.deductible,
    recommendedReserve,
    ceilingReserve,
    adjusterReserve,
    workings,
    insights,
  };
}
