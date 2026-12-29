// Submission truth — never silently pick a value.
//
// validation.ts already compares a broker's declared total against our own
// computed one for several fields (V001 total TIV, V006/V011 revenue, V008
// duplicates) and already keeps both figures in a finding's evidence. What it
// does not do is say so when the two AGREE, or name, as a first-class field
// rather than an implied policy, which figure the rest of the pipeline
// actually treats as authoritative and why. A validation finding only exists
// on failure; a reconciliation ledger row exists for every critical field,
// pass or fail, because "nothing to reconcile against" and "reconciled
// cleanly" are both facts an underwriter should be able to see at a glance.
//
// Every comparison here is the same arithmetic validation.ts already runs —
// this file adds no new rule, it restructures the same figures as an
// always-shown ledger instead of a pass/fail finding. No document is read
// twice: it reuses the same declaredTotals, extraction and parsed intake
// validation.ts reads, via the same exported helpers.

import { findDeclared, factNumber, parseAmount, pct } from "@/lib/underwriting-workbench/stq/validation";
import { FieldSource, ReconciledField, ReconciliationLedger, StqContext } from "@/lib/underwriting-workbench/stq/types";

function money(n: number): string {
  return `£${n.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;
}

/**
 * One field with a single computed source and, optionally, a declared one to
 * check it against.
 *
 * The policy is the same everywhere in this workbench: a figure summed from
 * the pack's own rows outranks a broker's declared summary total, because the
 * summary sheet is exactly the thing being checked. That policy is stated in
 * `reason` on every row, not just the ones that disagree.
 */
function computedVsDeclared(opts: {
  field: string;
  computed: { value: number; document: string; locator: string };
  declared: { value: number; locator: string; document: string; raw: string } | null;
  tolerancePct: number;
  computedNoun: string; // e.g. "the schedule's own 19 location rows"
  /** A count of rows, not an amount of money — shown as "19", never "£19". */
  isCount?: boolean;
}): ReconciledField {
  const { field, computed, declared, tolerancePct, computedNoun } = opts;
  const computedSource: FieldSource = {
    document: computed.document,
    locator: computed.locator,
    value: opts.isCount ? String(computed.value) : money(computed.value),
    numericValue: computed.value,
    evidenceType: "computed",
  };

  if (!declared) {
    return {
      field,
      sources: [computedSource],
      reconciledValue: computedSource.value,
      reconciledSource: computedSource,
      reason: `Only ${computedNoun} state a figure; nothing else in the pack declared one to reconcile against.`,
      conflict: false,
    };
  }

  const declaredSource: FieldSource = {
    document: declared.document,
    locator: declared.locator,
    value: declared.raw,
    numericValue: declared.value,
    evidenceType: "declared",
  };
  const delta = pct(computed.value, declared.value);
  const conflict = delta > tolerancePct;

  return {
    field,
    // Both kept, always — the declared figure is never dropped even when it
    // loses, because a reader arguing the reconciliation needs to see what it
    // was reconciled away from.
    sources: [computedSource, declaredSource],
    reconciledValue: computedSource.value,
    reconciledSource: computedSource,
    reason: conflict
      ? `Computed from ${computedNoun}; the declared figure disagrees by ${delta.toFixed(1)}% and is shown for comparison, never substituted for the computed total.`
      : `Computed from ${computedNoun}; the declared figure agrees within ${delta.toFixed(1)}% (tolerance ${tolerancePct}%).`,
    conflict,
  };
}

function reconcileRevenue(ctx: StqContext): ReconciledField | null {
  const field = "Annual revenue / turnover";
  const sources: FieldSource[] = [];

  const fromExtraction = parseAmount(ctx.extraction.annual_revenue);
  if (fromExtraction != null) {
    sources.push({
      document: "submission (extracted)",
      locator: "annual revenue",
      value: ctx.extraction.annual_revenue ?? money(fromExtraction),
      numericValue: fromExtraction,
      evidenceType: "extracted",
    });
  }

  const financials = (ctx.intake?.financials ?? []).find((f) => f.revenue != null);
  if (financials?.revenue) {
    sources.push({
      document: financials.fileName,
      locator: financials.revenue.label,
      value: financials.revenue.raw,
      numericValue: financials.revenue.value,
      evidenceType: "parsed",
    });
  }

  const otherFact = factNumber(ctx, /revenue|turnover|sales/i);
  if (otherFact && Math.abs(otherFact.value - (fromExtraction ?? NaN)) > 0.5) {
    sources.push({
      document: "submission (extracted)",
      locator: otherFact.label,
      value: otherFact.raw,
      numericValue: otherFact.value,
      evidenceType: "extracted",
    });
  }

  if (sources.length === 0) return null;

  // Audited financial statements outrank a figure declared on the proposal
  // form or read from prose — the same reasoning V011 uses to raise a
  // finding, applied here to choose which source the ledger stands behind.
  const authoritative = sources.find((s) => s.evidenceType === "parsed") ?? sources[0];
  const values = sources.map((s) => s.numericValue).filter((v): v is number => v != null);
  const spread = values.length > 1 ? pct(Math.max(...values), Math.min(...values)) : 0;
  const tolerancePct = ctx.config.validation.revenueTolerancePct;
  const conflict = values.length > 1 && spread > tolerancePct;

  return {
    field,
    sources,
    reconciledValue: authoritative.value,
    reconciledSource: authoritative,
    reason:
      sources.length === 1
        ? "Only one figure was found for revenue; no second source to reconcile against."
        : authoritative.evidenceType === "parsed"
          ? `Independently reported in the financial statements, which are audited accounts and outrank a figure declared on the proposal form or read from prose.${conflict ? ` The two disagree by ${spread.toFixed(1)}%.` : ""}`
          : `No financial statement was supplied to check against; the extracted figure stands.${conflict ? ` Sources disagree by ${spread.toFixed(1)}%.` : ""}`,
    conflict,
  };
}

/**
 * Runs the submission-truth ledger.
 *
 * Deterministic and read-only: nothing here re-parses a document or calls a
 * model. It restates figures `validation.ts` and `loss.ts`/`exposure.ts`
 * already computed, as an explicit per-field record rather than an implied
 * policy.
 */
export function runReconciliation(ctx: StqContext): ReconciliationLedger {
  const fields: ReconciledField[] = [];

  const schedule = ctx.intake?.schedules[0];
  if (schedule) {
    fields.push(
      computedVsDeclared({
        field: "Total sum insured",
        computed: {
          value: schedule.summary.totalTiv,
          document: schedule.fileName,
          locator: `sum of ${schedule.summary.locationCount} location row(s)`,
        },
        declared: findDeclared(ctx, ["total_tiv", "total_insured_value"]),
        tolerancePct: ctx.config.validation.totalTolerancePct,
        computedNoun: `the schedule's own ${schedule.summary.locationCount} location row(s)`,
      })
    );
    fields.push(
      computedVsDeclared({
        field: "Location count",
        computed: {
          value: schedule.summary.locationCount,
          document: schedule.fileName,
          locator: "location rows parsed",
        },
        declared: findDeclared(ctx, ["number_of_locations", "location_count"]),
        // A count is exact, not a tolerance band — any disagreement is a row
        // unaccounted for, so the tolerance is zero.
        tolerancePct: 0,
        isCount: true,
        computedNoun: `the schedule's own rows (${schedule.summary.locationCount} counted)`,
      })
    );
  }

  const revenue = reconcileRevenue(ctx);
  if (revenue) fields.push(revenue);

  const lossRun = ctx.intake?.lossRuns[0];
  if (lossRun) {
    fields.push(
      computedVsDeclared({
        field: "Loss incurred (total)",
        computed: {
          value: lossRun.summary.totalIncurred,
          document: lossRun.fileName,
          locator: `sum of ${lossRun.summary.claimCount} claim row(s)`,
        },
        declared: findDeclared(ctx, ["total_incurred"]),
        tolerancePct: ctx.config.validation.totalTolerancePct,
        computedNoun: `the loss run's own ${lossRun.summary.claimCount} claim row(s)`,
      })
    );
    fields.push(
      computedVsDeclared({
        field: "Claim count",
        computed: {
          value: lossRun.summary.claimCount,
          document: lossRun.fileName,
          locator: "claim rows parsed",
        },
        declared: findDeclared(ctx, ["claim_count"]),
        tolerancePct: 0,
        isCount: true,
        computedNoun: `the loss run's own rows (${lossRun.summary.claimCount} counted)`,
      })
    );
  }

  return { fields, conflictCount: fields.filter((f) => f.conflict).length };
}
