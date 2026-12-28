import type { BinderTerm, Finding } from "../binders/types";
import { term } from "../binders/uk_property_sme";
import { fileFinding, money } from "./findings";
import type { NormalisedTable } from "./mapping";
import { numberOf, textOf } from "./mapping";

// Agent 6 — Aggregate & Accumulation. Deterministic.
//
// Arithmetic. Aggregate erosion against a binder cap is not a judgement, and
// the answer must be identical every time the same file is processed.

export interface AccumulationResult {
  findings: Finding[];
  totalSumInsured: number;
  totalGrossPremium: number;
  aggregateCap: number | null;
  aggregateUsedPct: number | null;
  gpilUsedPct: number | null;
  /** Largest concentrations by postcode district — the accumulation a property binder cares about. */
  concentrations: { key: string; count: number; sumInsured: number }[];
  notAssessed: string[];
}

/** "EC3M 7HR" -> "EC3M". The outward code is the unit of property accumulation. */
export function postcodeDistrict(postcode: string): string | null {
  const cleaned = postcode.replace(/\s+/g, "").toUpperCase();
  const m = cleaned.match(/^([A-Z]{1,2}\d[A-Z\d]?)\d[A-Z]{2}$/);
  return m ? m[1] : null;
}

const TOP_CONCENTRATIONS = 5;

export function accumulate(
  table: NormalisedTable,
  terms: BinderTerm[],
  currency = "GBP"
): AccumulationResult {
  const findings: Finding[] = [];
  const notAssessed: string[] = [];

  const aggregateTerm = term(terms, "aggregate_cap");
  const gpilTerm = term(terms, "gpil");
  const epiTerm = term(terms, "epi");

  let totalSumInsured = 0;
  let totalGrossPremium = 0;
  const byDistrict = new Map<string, { count: number; sumInsured: number }>();
  let unmappedPostcodes = 0;

  for (const row of table.rows) {
    const si = numberOf(row, "CR0052");
    if (si !== null) totalSumInsured += si;

    const gross = numberOf(row, "CR0021");
    if (gross !== null) totalGrossPremium += gross;

    const postcode = textOf(row, "CR0049");
    if (si !== null && postcode) {
      const district = postcodeDistrict(postcode);
      if (!district) {
        // A postcode we cannot parse is not an accumulation of zero; it is an
        // exposure we cannot place, and the difference has to reach the reader.
        unmappedPostcodes += 1;
      } else {
        const cur = byDistrict.get(district) ?? { count: 0, sumInsured: 0 };
        cur.count += 1;
        cur.sumInsured += si;
        byDistrict.set(district, cur);
      }
    }
  }

  if (unmappedPostcodes > 0) {
    notAssessed.push(
      `${unmappedPostcodes} row(s) carry a postcode that is not a UK format, so their sum insured is excluded from the concentration view.`
    );
  }

  // -- Aggregate cap ---------------------------------------------------------
  //
  // This file's exposure alone, not the programme to date. Saying so matters:
  // a single month under the cap tells you nothing about the year, and a reader
  // who assumes otherwise is reassured by the wrong number.

  let aggregateCap: number | null = null;
  let aggregateUsedPct: number | null = null;
  if (aggregateTerm) {
    aggregateCap = Number(aggregateTerm.value_number ?? aggregateTerm.value);
    aggregateUsedPct = Math.round((totalSumInsured / aggregateCap) * 1000) / 10;
    if (totalSumInsured > aggregateCap) {
      findings.push(
        fileFinding({
          type: "accumulation",
          severity: "critical",
          ruleId: "AC-AGGREGATE-CAP",
          message: `Total sum insured in this file alone, ${money(totalSumInsured, currency)}, exceeds the binder's aggregate limit of ${money(aggregateCap, currency)} (clause ${aggregateTerm.clause_ref}).`,
          binderTermId: aggregateTerm.id,
        })
      );
    } else if (aggregateUsedPct >= 80) {
      findings.push(
        fileFinding({
          type: "accumulation",
          severity: "major",
          ruleId: "AC-AGGREGATE-WARNING",
          message: `This file uses ${aggregateUsedPct}% of the binder's aggregate limit of ${money(aggregateCap, currency)} (clause ${aggregateTerm.clause_ref}). Prior periods are not included in this figure.`,
          binderTermId: aggregateTerm.id,
        })
      );
    }
  } else {
    notAssessed.push("No verified aggregate limit in the binder, so aggregate erosion was not assessed.");
  }

  // -- Gross premium income limit -------------------------------------------

  let gpilUsedPct: number | null = null;
  if (gpilTerm) {
    const gpil = Number(gpilTerm.value_number ?? gpilTerm.value);
    gpilUsedPct = Math.round((totalGrossPremium / gpil) * 1000) / 10;
    if (totalGrossPremium > gpil) {
      findings.push(
        fileFinding({
          type: "accumulation",
          severity: "critical",
          ruleId: "AC-GPIL",
          message: `Gross written premium in this file, ${money(totalGrossPremium, currency)}, exceeds the gross premium income limit of ${money(gpil, currency)} (clause ${gpilTerm.clause_ref}).`,
          binderTermId: gpilTerm.id,
        })
      );
    }
  } else {
    notAssessed.push("No verified gross premium income limit in the binder.");
  }

  if (epiTerm) {
    const epi = Number(epiTerm.value_number ?? epiTerm.value);
    // Written premium far above a pro-rata share of EPI is not a breach — EPI
    // is an estimate — but it is the earliest signal that a binder is running
    // hot, which is the whole point of reading bordereaux monthly.
    if (totalGrossPremium > epi) {
      findings.push(
        fileFinding({
          type: "accumulation",
          severity: "minor",
          ruleId: "AC-EPI-INFO",
          message: `Gross written premium in this file, ${money(totalGrossPremium, currency)}, already exceeds the full-period estimated premium income of ${money(epi, currency)} (clause ${epiTerm.clause_ref}). EPI is an estimate, not a limit.`,
          binderTermId: epiTerm.id,
        })
      );
    }
  }

  const concentrations = Array.from(byDistrict.entries())
    .map(([key, v]) => ({ key, ...v }))
    .sort((a, b) => b.sumInsured - a.sumInsured)
    .slice(0, TOP_CONCENTRATIONS);

  return {
    findings,
    totalSumInsured,
    totalGrossPremium,
    aggregateCap,
    aggregateUsedPct,
    gpilUsedPct,
    concentrations,
    notAssessed,
  };
}
