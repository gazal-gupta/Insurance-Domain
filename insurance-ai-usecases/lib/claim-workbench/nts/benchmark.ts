// Reserve benchmark — is this reserve in line with what losses like it have cost?
//
// The comparables are the insured's own prior losses of the same cause, from
// the loss run underwriting priced. That is a small, honest sample: it is the
// evidence the file actually holds, and it is shown as a list an adjuster can
// read rather than a model's "similar claims suggest…".

import { BenchmarkResult, NtsContext, QuantumResult } from "@/lib/claim-workbench/nts/types";
import { classifyCause, causeLabel } from "@/lib/claim-workbench/nts/cause";
import { matchLocation } from "@/lib/claim-workbench/nts/coverage";
import { formatDate, hasPhrase, money } from "@/lib/claim-workbench/nts/text";

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
}

export function runBenchmark(ctx: NtsContext, quantum: QuantumResult): BenchmarkResult {
  const { uw, facts, config } = ctx;
  const cur = uw.policy.currency;
  const category = classifyCause(facts.cause_of_loss, config);
  const { location } = matchLocation(ctx);

  if (!quantum.available || !category || !uw.lossRunFileName) {
    return { available: false, comparables: [], medianIncurred: null, maxIncurred: null, damageRatioPct: null, statements: ["No benchmark: it needs a measured reserve, a classified cause and a loss run on the underwriting file."] };
  }

  const comparables = uw.priorLosses
    .filter((l) => classifyCause(l.cause, config) === category && (!facts.date_of_loss || !l.dateOfLoss || l.dateOfLoss < facts.date_of_loss))
    .map((l) => ({
      claimRef: l.claimRef,
      dateOfLoss: l.dateOfLoss,
      location: l.location,
      cause: l.cause,
      incurred: l.incurred,
      status: l.status,
      sameLocation: Boolean(l.location && location?.address && hasPhrase(location.address, l.location)),
      evidence: { document: uw.lossRunFileName as string, locator: `row ${l.row}`, value: `${l.claimRef ?? "(no ref)"} — ${formatDate(l.dateOfLoss)}, incurred ${money(l.incurred ?? 0, cur)}` },
    }));

  const incurred = comparables.map((c) => c.incurred).filter((n): n is number => n != null);
  const med = median(incurred);
  const max = incurred.length ? Math.max(...incurred) : null;
  const gross = quantum.grossAdjusted;
  const damageRatioPct = location?.tiv ? Math.round((gross / location.tiv) * 1000) / 10 : null;

  const statements: string[] = [];
  if (comparables.length === 0) {
    statements.push(`The loss run holds no earlier ${causeLabel(category)} loss to compare with. The reserve rests on this claim's own documents.`);
  } else {
    statements.push(
      `${comparables.length} earlier ${causeLabel(category)} loss(es) on the loss run: median incurred ${money(med ?? 0, cur)}, largest ${money(max ?? 0, cur)}. This reserve of ${money(quantum.recommendedReserve, cur)} is ${max ? `${(quantum.recommendedReserve / max).toFixed(1)}×` : "above"} the largest of them.`
    );
    const same = comparables.filter((c) => c.sameLocation);
    if (same.length > 0) statements.push(`${same.length} of them at the same location: ${same.map((c) => `${c.claimRef} (${money(c.incurred ?? 0, cur)}, ${c.status})`).join("; ")}.`);
    if (comparables.length < 5) statements.push(`${comparables.length} comparable(s) is too few to call a pattern. It is context, not a test.`);
  }
  if (damageRatioPct != null && location) {
    statements.push(`Adjusted loss of ${money(gross, cur)} is ${damageRatioPct}% of the ${money(location.tiv ?? 0, cur)} total insured value declared for ${location.ref ?? "the location"}.`);
  }

  return { available: true, comparables, medianIncurred: med, maxIncurred: max, damageRatioPct, statements };
}
