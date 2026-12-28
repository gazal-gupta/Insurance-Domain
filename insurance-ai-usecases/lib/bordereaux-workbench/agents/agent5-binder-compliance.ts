import type { BinderTerm, Finding } from "../binders/types";
import { term } from "../binders/uk_property_sme";
import { cellFinding, money, rowFinding } from "./findings";
import type { NormalisedTable } from "./mapping";
import { numberOf, textOf } from "./mapping";

// Agent 5 — Binder Compliance / Breach Detector. Deterministic, and the reason
// the whole use case is built the way it is.
//
// A breach allegation against a coverholder must be reproducible, defensible at
// audit, identical on every re-run of the same file, and it carries a
// contractual consequence. Every finding here names the term it breached, and
// that term carries the clause reference and the verbatim clause text located
// in the binder document by code.
//
// An unverified term is never applied. If the clause could not be found in the
// binder, no breach is alleged against it — silence is the correct output, and
// the blocked term is reported separately so the gap is visible.

export interface ComplianceResult {
  findings: Finding[];
  /** Terms that could not be applied, and why — shown so a clean report is not mistaken for a complete one. */
  notAssessed: { termId: string; reason: string }[];
}

export function checkBinderCompliance(
  table: NormalisedTable,
  terms: BinderTerm[],
  sheet: string
): ComplianceResult {
  const findings: Finding[] = [];
  const notAssessed: { termId: string; reason: string }[] = [];

  const sumInsuredMax = term(terms, "sum_insured_max");
  const deductibleMin = term(terms, "deductible_min");
  const territory = term(terms, "territory");
  const period = term(terms, "period");
  const classTerm = term(terms, "class_of_business");
  const commission = term(terms, "commission");

  const has = (fieldId: string) => table.rows.some((r) => r.values[fieldId] !== undefined);

  // A term the file gives us no way to test is "not assessed", never "passed".
  // A clean report that quietly skipped half the binder is the most dangerous
  // output this agent could produce.
  const requireColumn = (t: BinderTerm | undefined, fieldId: string, label: string) => {
    if (!t) return false;
    if (!has(fieldId)) {
      notAssessed.push({ termId: t.id, reason: `no column maps to ${fieldId} (${label})` });
      return false;
    }
    return true;
  };

  const canSumInsured = requireColumn(sumInsuredMax, "CR0052", "total sum insured");
  const canDeductible = requireColumn(deductibleMin, "CR0054", "deductible");
  const canTerritory = requireColumn(territory, "CR0050", "location of risk country");
  const canPeriod = requireColumn(period, "CR0030", "risk inception date");
  const canClass = requireColumn(classTerm, "CR0017", "class of business");
  const canCommission = requireColumn(commission, "CR0061", "commission %");

  for (const row of table.rows) {
    if (canSumInsured && sumInsuredMax) {
      const si = numberOf(row, "CR0052");
      const max = Number(sumInsuredMax.value_number ?? sumInsuredMax.value);
      if (si !== null && si > max) {
        findings.push(
          cellFinding({
            type: "binder_breach",
            severity: "critical",
            ruleId: "BC-SUM-INSURED",
            message: `Total sum insured ${money(si, sumInsuredMax.currency)} exceeds the binder maximum of ${money(max, sumInsuredMax.currency)} for any one risk (clause ${sumInsuredMax.clause_ref}).`,
            sheet,
            row,
            fieldId: "CR0052",
            binderTermId: sumInsuredMax.id,
          })
        );
      }
    }

    if (canDeductible && deductibleMin) {
      const ded = numberOf(row, "CR0054");
      const min = Number(deductibleMin.value_number ?? deductibleMin.value);
      if (ded !== null && ded < min) {
        findings.push(
          cellFinding({
            type: "binder_breach",
            severity: "major",
            ruleId: "BC-DEDUCTIBLE",
            message: `Deductible ${money(ded, deductibleMin.currency)} is below the binder minimum of ${money(min, deductibleMin.currency)} (clause ${deductibleMin.clause_ref}).`,
            sheet,
            row,
            fieldId: "CR0054",
            binderTermId: deductibleMin.id,
          })
        );
      }
    }

    if (canTerritory && territory) {
      const country = textOf(row, "CR0050");
      const allowed = (territory.value as string[]).map((c) => c.toUpperCase());
      if (country && !allowed.includes(country.toUpperCase())) {
        findings.push(
          cellFinding({
            type: "binder_breach",
            severity: "critical",
            ruleId: "BC-TERRITORY",
            message: `Risk located in ${country}, outside the binder's permitted territory (${allowed.join(", ")}) (clause ${territory.clause_ref}).`,
            sheet,
            row,
            fieldId: "CR0050",
            binderTermId: territory.id,
          })
        );
      }
    }

    if (canPeriod && period) {
      const inception = textOf(row, "CR0030");
      const p = period.value as unknown as { from: string; to: string };
      if (inception && (inception < p.from || inception > p.to)) {
        findings.push(
          cellFinding({
            type: "binder_breach",
            severity: "critical",
            ruleId: "BC-PERIOD",
            message: `Risk incepts ${inception}, outside the binder period ${p.from} to ${p.to} (clause ${period.clause_ref}).`,
            sheet,
            row,
            fieldId: "CR0030",
            binderTermId: period.id,
          })
        );
      }
    }

    if (canClass && classTerm) {
      const cob = textOf(row, "CR0017");
      const allowed = (classTerm.value as string[]).map((c) => c.toLowerCase());
      // Word-based comparison, not substring: "Property Owners" must not pass as
      // "Commercial Property" by sharing a word, and "Commercial Property (SME)"
      // must not fail for carrying an extra one.
      if (cob) {
        const words = cob.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
        const matches = allowed.some((a) =>
          a.split(/\s+/).every((w) => words.some((v) => v === w || v.startsWith(w)))
        );
        if (!matches) {
          findings.push(
            cellFinding({
              type: "binder_breach",
              severity: "major",
              ruleId: "BC-CLASS",
              message: `Class of business "${cob}" is not within the binder's authorised class ${(classTerm.value as string[]).join(", ")} (clause ${classTerm.clause_ref}).`,
              sheet,
              row,
              fieldId: "CR0017",
              binderTermId: classTerm.id,
            })
          );
        }
      }
    }

    if (canCommission && commission) {
      const pct = numberOf(row, "CR0061");
      const allowed = Number(commission.value_number ?? commission.value);
      if (pct !== null && pct > allowed + 0.001) {
        findings.push(
          rowFinding({
            type: "binder_breach",
            severity: "major",
            ruleId: "BC-COMMISSION",
            message: `Commission of ${pct}% exceeds the ${allowed}% permitted by the binder (clause ${commission.clause_ref}).`,
            sheet,
            row,
            fieldId: "CR0061",
            binderTermId: commission.id,
          })
        );
      }
    }
  }

  return { findings, notAssessed };
}

/**
 * Excluded-trade screening, kept separate because it is the one check here that
 * can only ever raise a QUERY rather than a breach.
 *
 * A bordereau carries a class of business and an insured name, not a trade
 * code. "Riverside Tavern" is suggestive of licensed premises and proves
 * nothing, so the finding says a check is needed rather than that a term was
 * breached — and its severity reflects that.
 */
export function screenExcludedTrades(
  table: NormalisedTable,
  terms: BinderTerm[],
  sheet: string
): Finding[] {
  const excluded = term(terms, "excluded_trade");
  if (!excluded) return [];
  const patterns = (excluded.value as string[]).map((t) => t.toLowerCase());
  const findings: Finding[] = [];

  for (const row of table.rows) {
    const name = (textOf(row, "CR0035") ?? "").toLowerCase();
    if (!name) continue;
    const nameWords = name.split(/[^a-z0-9]+/).filter(Boolean);
    for (const p of patterns) {
      const pWords = p.split(/\s+/);
      const hit = pWords.every((w) => nameWords.some((v) => v === w || v.startsWith(w)));
      if (hit) {
        findings.push(
          rowFinding({
            type: "binder_breach",
            severity: "minor",
            ruleId: "BC-EXCLUDED-TRADE-QUERY",
            message: `Insured name suggests "${p}", which the binder excludes (clause ${excluded.clause_ref}). The bordereau carries no trade code, so this is a query for the coverholder, not a confirmed breach.`,
            sheet,
            row,
            fieldId: "CR0035",
            binderTermId: excluded.id,
          })
        );
        break;
      }
    }
  }
  return findings;
}
