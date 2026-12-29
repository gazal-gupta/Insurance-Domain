// Extraction without a model.
//
// Agent 1 reads a submission's narrative and infers facts from prose, which is
// what a model is genuinely good for. But a large part of what it produces is
// already sitting in structured form: an ACORD form has been parsed into named
// fields, a schedule into location rows, a loss run into claims. Asking a model
// to re-read those is the over-agentizing the workbench's own method warns
// against, and it is the only reason the deterministic layers cannot run when
// no model is configured.
//
// So this builds the same ExtractionOutput shape from the parsed documents
// alone. It is not a stand-in for Agent 1 and does not pretend to be: it reads
// only what a parser already resolved to a field, states a low confidence, and
// the pipeline marks every run that used it. Where the narrative is the only
// source — risk controls described in prose, say — it takes nothing, because a
// fact nobody extracted is better than one nobody can source.

import { ExtractionOutput, KeyFact } from "@/lib/underwriting-workbench/lines/types";
import { SubmissionIntake } from "@/lib/underwriting-workbench/intake/types";
import { parseAmount } from "@/lib/underwriting-workbench/stq/validation";

/** Confidence reported for a run that had no model. Deliberately low. */
export const DETERMINISTIC_EXTRACTION_CONFIDENCE = 45;

/** ACORD field labels worth promoting into key_facts, and what to call them. */
const FIELD_ALIASES: { match: RegExp; label: string }[] = [
  { match: /^requested\s*limit|limit of (liability|insurance)/i, label: "Requested limit" },
  { match: /^deductible|^excess\b/i, label: "Deductible" },
  { match: /effective date|^policy period|inception/i, label: "Effective date" },
  { match: /quote deadline|quote by|response required/i, label: "Quote deadline" },
  { match: /^broker|intermediary|producer/i, label: "Broker" },
  { match: /^insured|applicant|named insured/i, label: "Insured" },
  { match: /^industry|occupancy|trade|business type/i, label: "Industry" },
  { match: /revenue|turnover|annual sales/i, label: "Annual revenue" },
  { match: /employee|headcount|staff/i, label: "Employees" },
  // The three a UK property quote is written on, and none of which an ACORD
  // form has a box for. Without them the quote sheet has to render "not
  // stated" against terms the submission actually declared.
  { match: /total sum insured|^sum insured|declared value/i, label: "Total sum insured" },
  { match: /basis of settlement|settlement basis|reinstatement basis/i, label: "Basis of settlement" },
  { match: /indemnity period/i, label: "BI indemnity period" },
];

function aliasFor(fieldName: string): string | null {
  return FIELD_ALIASES.find((a) => a.match.test(fieldName))?.label ?? null;
}

/**
 * Pulls a labelled value out of plain text — "Requested Limit: USD 100,000,000".
 * Only exact "label: value" lines are read; nothing is inferred from prose.
 */
function labelledLines(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const m = rawLine.match(/^\s*([A-Za-z][A-Za-z0-9 ()/.'-]{2,60}?)\s*:\s*(.+?)\s*$/);
    if (!m) continue;
    const [, label, value] = m;
    if (value.length > 200) continue;
    if (!out[label]) out[label] = value;
  }
  return out;
}

/**
 * What to ask the broker for, per blank form field.
 *
 * Keyed on the parser's field names and deliberately not exhaustive: a field
 * absent from this map is one nobody decided was worth chasing, and it is left
 * off the outstanding list rather than printed as a raw key. The US-only
 * classifications an ACORD carries — NAICS, SIC, FEIN — are absent on purpose
 * for a UK book; the ABI trade code is what an underwriter here actually
 * needs.
 */
const FIELD_REQUESTS: Record<string, string> = {
  applicant_name: "The full legal name of the insured",
  mailing_address: "The insured's registered office address",
  trade: "A description of the trade carried on",
  abi_code: "The ABI trade code",
  years_in_business: "How long the business has been trading",
  annual_revenue: "Annual turnover",
  employee_count: "Number of employees",
  proposed_eff_date: "The requested inception date",
  proposed_exp_date: "The period of insurance",
  producer: "The placing broker",
  description_of_operations: "A description of the operations carried on at each site",
  sum_insured: "The total sum insured",
  basis_of_settlement: "The basis of settlement (reinstatement, Day One or indemnity)",
  indemnity_period: "The business interruption indemnity period",
  building_value: "Buildings sums insured, by location",
  contents_value: "Plant, machinery and stock sums insured, by location",
  construction_type: "Construction type at each site, including whether any composite panel is present and its core material",
  year_built: "Year of construction at each site",
  total_area: "Floor area at each site",
  sprinkler: "Sprinkler protection at each site, and the standard it is installed to",
  fire_alarm: "Fire alarm type and whether it is ARC monitored",
  burglar_alarm: "Intruder alarm type and whether it is ARC monitored",
  deductible: "The excess the insured is seeking",
  each_occurrence_limit: "The limit required for any one loss",
};

/**
 * A model that read the submission may still leave out something a parser read
 * straight off a form: with Groq serving, sample pack A, which has a clear
 * requested inception date on its proposal form, failed V007 "no requested
 * effective date was found", because the rules read the model's key facts and
 * the model did not list one. The same pack with no model passed, since the
 * parsed fields were all there was. A run's findings must not depend on which
 * path served.
 *
 * So the parsed form and labelled-line facts are used to fill gaps, and only
 * gaps: a fact on the same topic (judged by the same aliases used to name the
 * parsed facts) that the model did return is never replaced or duplicated, and
 * a parsed fact that adds a topic is marked as parsed, not as read by the model.
 */
export function addMissingParsedFacts(
  extraction: ExtractionOutput,
  intake: SubmissionIntake
): { extraction: ExtractionOutput; added: string[] } {
  const topic = (label: string) => aliasFor(label) ?? label.toLowerCase();
  const have = new Set(extraction.key_facts.map((f) => topic(f.label)));
  const added: KeyFact[] = [];
  for (const f of buildDeterministicExtraction(intake).key_facts) {
    // Only facts that came from a form field or a labelled line: they carry no
    // source document. Computed figures (totals from rows) are not topics a
    // model's differently worded label could be mistaken for.
    if (f.source_document !== null || !FIELD_ALIASES.some((a) => a.label === f.label)) continue;
    if (have.has(topic(f.label))) continue;
    have.add(topic(f.label));
    added.push({ ...f, source_document: "Parsed from a form field or labelled line (the model did not return it)" });
  }
  if (added.length === 0) return { extraction, added: [] };
  return { extraction: { ...extraction, key_facts: [...extraction.key_facts, ...added] }, added: added.map((f) => f.label) };
}

export function buildDeterministicExtraction(intake: SubmissionIntake): ExtractionOutput {
  const keyFacts: KeyFact[] = [];
  const seen = new Set<string>();
  /**
   * Source is recorded rather than inferred. These facts were read from a named
   * document by a parser, so their provenance is exact — which is more than the
   * model path can promise, and worth stating.
   */
  const push = (label: string, value: string, source?: { document: string; locator: string }) => {
    const key = label.toLowerCase();
    if (!value || seen.has(key)) return;
    seen.add(key);
    keyFacts.push({
      label,
      value,
      // Document and locator, never a quote. These figures were *computed* from
      // rows — "sum of 19 location rows" describes where the number came from
      // but is not a string that appears in the submission, and putting it in
      // source_quote would have the citation verifier correctly reject it.
      source_document: source ? `${source.document} — ${source.locator}` : null,
      source_quote: null,
      confidence: source ? 95 : DETERMINISTIC_EXTRACTION_CONFIDENCE,
    });
  };

  // --- ACORD forms: already resolved to named fields ------------------------
  const acordFields: Record<string, string> = {};
  for (const form of intake.acordForms) {
    for (const [name, value] of Object.entries(form.fields)) {
      if (!acordFields[name]) acordFields[name] = value;
    }
  }

  // --- Labelled lines in the narrative documents ---------------------------
  const narrativeFields = labelledLines(intake.narrativeText);
  const allFields = { ...narrativeFields, ...acordFields };

  for (const [name, value] of Object.entries(allFields)) {
    const alias = aliasFor(name);
    if (alias) push(alias, value);
  }

  const find = (pattern: RegExp): string | null => {
    for (const [name, value] of Object.entries(allFields)) {
      if (pattern.test(name)) return value;
    }
    return null;
  };

  const applicantName = find(/^insured|applicant|named insured|company name/i);
  const industry = find(/^industry|occupancy|trade|business type/i);
  const revenue = find(/revenue|turnover|annual sales/i);
  const employeesRaw = find(/employee|headcount|staff/i);
  const employeeCount = employeesRaw ? parseAmount(employeesRaw) : null;

  // --- Figures from the parsed spreadsheets --------------------------------
  const sov = intake.schedules[0];
  if (sov) {
    const src = (locator: string) => ({ document: sov.fileName, locator });
    push("Total insured value", sov.summary.totalTiv.toLocaleString("en-GB"), src(`sum of ${sov.summary.locationCount} location rows`));
    push("Number of locations", String(sov.summary.locationCount), src("location rows parsed from the schedule"));
    if (sov.summary.topFiveConcentrationPct != null) {
      push("Top five location concentration", `${sov.summary.topFiveConcentrationPct}% of TIV`, src("computed from the five largest location rows"));
    }
  }

  const lossRun = intake.lossRuns[0];
  const priorLosses: ExtractionOutput["prior_losses"] = [];
  if (lossRun) {
    const src = (locator: string) => ({ document: lossRun.fileName, locator });
    push("Claims in the experience period", String(lossRun.summary.claimCount), src("claim rows parsed from the loss run"));
    push("Total incurred", lossRun.summary.totalIncurred.toLocaleString("en-GB"), src("sum of the incurred column"));
    for (const record of lossRun.records) {
      priorLosses.push({
        date: record.dateOfLoss,
        amount_usd: record.incurred,
        description: record.description ?? record.cause ?? "Claim from the loss run",
        // Whether a loss was remediated is a narrative fact. A loss run does
        // not carry it, and guessing would trigger appetite rules that key on it.
        remediated: null,
      });
    }
  }

  // --- What could not be established without a model ------------------------
  // Risk controls, unresolved recommendations and disclosed concerns live in
  // prose. Reading them is exactly the job a model does, so with none available
  // they are reported as undetermined rather than assumed either way.
  const unknown: string[] = [
    "Risk controls described in the submission narrative (no model available to read prose)",
    "Disclosed concerns and unresolved engineering recommendations (no model available to read prose)",
  ];

  // What the broker still owes, in words rather than in field keys.
  //
  // This list is read by an underwriter and sent to a broker, and it was
  // printing the parser's own identifiers: "naics (blank on
  // 02_Application_Form.txt)". That is a bare rule code by another name — it
  // means nothing outside this codebase, and half of them were asking a UK
  // broker for American classifications a UK proposal form has no box for.
  const missingInfo: string[] = [];
  for (const form of intake.acordForms) {
    for (const empty of form.emptyFields.slice(0, 12)) {
      const asked = FIELD_REQUESTS[empty];
      // A field with no plain-English name is one nobody decided was worth
      // asking a broker for, so it is not asked for. An underwriter's
      // outstanding list is a list of actions, not a dump of blank cells.
      if (!asked) continue;
      missingInfo.push(`${asked} (blank on ${form.fileName})`);
    }
  }

  return {
    applicant_name: applicantName,
    industry,
    employee_count: employeeCount,
    annual_revenue: revenue,
    key_facts: keyFacts,
    // Presence and absence are prose judgements; neither is claimed here.
    risk_factors_present: [],
    risk_factors_absent: [],
    risk_factors_unknown: unknown,
    prior_losses: priorLosses,
    missing_info: missingInfo,
    extraction_confidence: DETERMINISTIC_EXTRACTION_CONFIDENCE,
  };
}
