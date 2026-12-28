import { z } from "zod";
import { GROUND_RULES } from "./shared";

// Agent 1 — Binder Terms Extractor. LLM, with every output verified in code.
//
// The model reads free text and returns structure. It does NOT decide whether a
// term is trustworthy: that is settled afterwards by locating the quote in the
// document and, for numeric terms, checking the figure appears in the quote it
// came from.

export const binderTermKinds = [
  "limit",
  "sum_insured_max",
  "deductible_min",
  "territory",
  "class_of_business",
  "excluded_trade",
  "period",
  "epi",
  "gpil",
  "aggregate_cap",
  "commission",
  "reporting_deadline",
] as const;

export const binderTermsSchema = z.object({
  coverholder_name: z.string().nullable(),
  umr: z.string().nullable(),
  terms: z.array(
    z.object({
      kind: z.enum(binderTermKinds),
      /** Free-form so a period, a list of territories and a limit share one schema. */
      value_text: z.string(),
      /** The figure, where the term is a monetary or numeric limit. Null otherwise. */
      value_number: z.number().nullable(),
      currency: z.string().nullable(),
      clause_ref: z.string(),
      /** Verbatim. Located in the document by code; unlocatable terms are discarded. */
      clause_quote: z.string(),
    })
  ),
  /** Terms the reader should know the model could not find. */
  not_found: z.array(z.string()),
});

export type BinderTermsOutput = z.infer<typeof binderTermsSchema>;

export function buildBinderTermsPrompt(guidance: string): string {
  return `${GROUND_RULES}

You are reading a binding authority agreement between underwriters and a coverholder. Extract the
terms that constrain what the coverholder may bind, so that each risk on a bordereau can be
checked against them.

${guidance}

Extract these kinds of term where the agreement states them:
- sum_insured_max: the maximum total sum insured for any one risk
- deductible_min: the minimum deductible that must apply
- territory: the territories in which risks may be located, as ISO 2-letter codes
- class_of_business: the classes the coverholder is authorised to write
- excluded_trade: trades or occupations that may not be bound
- period: the agreement's own effective and expiry dates, as YYYY-MM-DD
- aggregate_cap: the aggregate limit of liability for the period
- epi: estimated premium income for the period
- gpil: the gross premium income limit
- commission: the coverholder's commission percentage
- reporting_deadline: the number of days after month end a bordereau is due

For each term:
- clause_quote must be the exact sentence from the agreement that establishes it. If a figure is
  part of the term, that figure must appear in the quote you give — a quote that does not contain
  the number is not evidence for it.
- clause_ref is the clause number as printed (for example "4.1"). If the clause is unnumbered,
  give the section heading instead.
- value_number is the bare figure with no currency symbol or separators. Leave it null for terms
  that are not numeric.
- value_text is how the term reads in machine-usable form: an ISO code list for territory
  ("GB"), an ISO date range for period ("2026-01-01 to 2026-12-31"), the figure for limits.

List in not_found any of the kinds above that the agreement does not state. Do not guess a market
standard value for a term the document omits.`;
}
