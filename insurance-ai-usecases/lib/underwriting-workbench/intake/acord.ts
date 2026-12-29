// ACORD forms — a structured standard, read as structure rather than prose.
//
// An ACORD 125 has named fields in a fixed vocabulary. Handing its text layer
// to a language model and asking "what's the applicant's name?" works most of
// the time, which is the problem: the form already tells us, and a form field
// read by a model is a fact that can be wrong. Label-driven extraction cannot
// hallucinate a FEIN — it either finds the label or reports it missing.
//
// This reads the text layer, so it depends on the PDF carrying one. A flattened
// scan falls back to the vision path like any other scanned document.

import { AcordExtraction } from "@/lib/underwriting-workbench/intake/types";

interface FieldSpec {
  key: string;
  /** Labels as printed on the form, longest first so the specific wins. */
  labels: string[];
}

// Common to the commercial application set.
const COMMON_FIELDS: FieldSpec[] = [
  // UK labels sit alongside the US ones rather than replacing them: a London
  // broker placing a US risk still sends an ACORD, and the same reader has to
  // cope with both. What is not acceptable is reading only the American form —
  // a UK proposal form says "Proposer" and "Turnover", and against those
  // labels the parser returned nothing at all while reporting no error.
  { key: "applicant_name", labels: ["applicant name", "named insured", "first named insured", "proposer / trading name", "proposer/trading name", "trading name", "proposer name", "proposer", "insured", "applicant"] },
  { key: "mailing_address", labels: ["mailing address", "applicant address", "business address", "registered office", "principal address"] },
  { key: "fein", labels: ["fein or soc sec", "fein", "federal employer id", "tax id", "company registration number", "company number", "vat number"] },
  { key: "business_phone", labels: ["business phone", "phone no", "telephone"] },
  { key: "website", labels: ["website address", "web address", "website"] },
  { key: "sic", labels: ["sic", "sic code"] },
  // The UK trade classification. An underwriter prices from the trade code
  // before they read a word of the prose.
  { key: "abi_code", labels: ["abi trade code", "abi code", "trade code"] },
  { key: "trade", labels: ["trade / nature of business", "nature of business", "trade"] },
  { key: "naics", labels: ["naics", "naics code"] },
  { key: "years_in_business", labels: ["years in business", "years trading", "date business started"] },
  { key: "annual_revenue", labels: ["annual revenues", "annual revenue", "annual turnover", "turnover", "gross sales", "annual gross sales"] },
  { key: "employee_count", labels: ["number of employees", "no of employees", "total employees", "estimated employees", "employees"] },
  { key: "number_of_locations", labels: ["number of premises declared", "number of premises", "number of locations", "number of sites"] },
  { key: "proposed_eff_date", labels: ["proposed eff date", "proposed effective date", "requested inception", "renewal date", "inception date", "effective date"] },
  { key: "proposed_exp_date", labels: ["proposed exp date", "proposed expiration date", "expiry date", "period of insurance"] },
  { key: "producer", labels: ["producer name", "producer", "agency", "broker"] },
  { key: "carrier", labels: ["carrier", "company"] },
  { key: "legal_entity", labels: ["legal entity", "entity type", "corporation", "business type"] },
  { key: "description_of_operations", labels: ["description of primary operations", "description of operations", "nature of business"] },
];

// 140 is the property section: values and construction detail.
const PROPERTY_FIELDS: FieldSpec[] = [
  { key: "building_value", labels: ["building value", "building limit", "subject of insurance building"] },
  { key: "contents_value", labels: ["contents value", "business personal property", "bpp limit"] },
  { key: "construction_type", labels: ["construction type", "construction"] },
  { key: "year_built", labels: ["year built", "yr built"] },
  { key: "total_area", labels: ["total area", "square footage", "sq ft"] },
  { key: "sprinkler", labels: ["sprinkler", "sprinklered", "automatic sprinkler"] },
  // The three a UK property underwriter reads first, and none of which an
  // ACORD form has a field for. An indemnity period in particular is not a
  // detail: twelve months on a business that takes two years to rebuild is
  // the gap that turns a recoverable loss into an uninsured one.
  { key: "sum_insured", labels: ["total sum insured", "sum insured", "declared value"] },
  { key: "basis_of_settlement", labels: ["basis of settlement", "settlement basis", "reinstatement basis"] },
  { key: "indemnity_period", labels: ["bi indemnity period", "indemnity period", "maximum indemnity period"] },
  { key: "protection_class", labels: ["protection class", "ppc"] },
  { key: "burglar_alarm", labels: ["burglar alarm type", "burglar alarm"] },
  { key: "fire_alarm", labels: ["fire alarm type", "fire alarm"] },
];

// 126 is general liability.
const LIABILITY_FIELDS: FieldSpec[] = [
  { key: "each_occurrence_limit", labels: ["each occurrence", "occurrence limit"] },
  { key: "general_aggregate", labels: ["general aggregate", "gen aggregate"] },
  { key: "products_aggregate", labels: ["products completed operations aggregate", "products aggregate"] },
  { key: "deductible", labels: ["deductible", "excess", "per claim deductible"] },
  { key: "claims_made_or_occurrence", labels: ["claims made", "occurrence form", "coverage form"] },
];

function detectVariant(text: string): string | null {
  const t = text.toLowerCase();
  // The form number is printed on the page; prefer it over inference.
  const explicit = t.match(/acord\s*(\d{2,3})/);
  if (explicit) return explicit[1];
  // A UK proposal form carries no form number, so it is named rather than
  // numbered. Reporting it as "ACORD 125" would be stating something untrue
  // about a document on screen.
  if (/proposal\s+form/.test(t)) return "UK proposal form";
  if (/commercial\s+insurance\s+application/.test(t)) return "125";
  if (/commercial\s+general\s+liability\s+section/.test(t)) return "126";
  if (/property\s+section/.test(t)) return "140";
  return null;
}

/**
 * Pulls the value that follows a printed label. Values sit either on the same
 * line after the label or on the line below it, so both are tried — and a
 * candidate that is itself another label is rejected, which is what stops a
 * blank field from stealing the next field's caption as its value.
 */
function valueAfterLabel(lines: string[], labels: string[], allLabels: string[]): string | null {
  // Longest first: "annual revenues" must be tried before "annual revenue",
  // or the shorter one matches and leaves a stray "s" on the front of the value.
  for (const label of [...labels].sort((a, b) => b.length - a.length)) {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lower = line.toLowerCase();
      const idx = lower.indexOf(label);
      if (idx === -1) continue;
      // "Company registration number" is not the label "company" followed by a
      // value. When a longer label belonging to another field starts at the
      // same place, this line is that field's, not this one's.
      if (allLabels.some((l) => l.length > label.length && l.startsWith(label) && lower.indexOf(l) === idx)) continue;

      const sameLine = line
        .slice(idx + label.length)
        .replace(/^[\s:.\-–—]+/, "")
        .trim();
      // A form value is a name, a figure or a date; a sentence of declaration
      // wording that happens to follow a label is not one.
      if (sameLine.length > 100) continue;
      if (sameLine.length > 0 && !isLabelLine(sameLine, allLabels)) {
        return sameLine.split(/\s{3,}/)[0].trim() || null;
      }

      const next = (lines[i + 1] ?? "").trim();
      if (next.length > 100) continue;
      if (next.length > 0 && !isLabelLine(next, allLabels)) {
        return next.split(/\s{3,}/)[0].trim() || null;
      }
    }
  }
  return null;
}

function isLabelLine(candidate: string, allLabels: string[]): boolean {
  const raw = candidate.trim();
  if (!raw) return true;

  // Digits must survive normalisation. Stripping them first — which is the
  // obvious way to write this — makes every purely numeric value ("240",
  // "12-3456789", "48,000,000") normalise to an empty string and be rejected
  // as a label, silently losing exactly the fields most worth extracting.
  const c = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!c) return true;

  // A value that is mostly digits is data, whatever else it contains.
  const digits = (c.match(/\d/g) ?? []).length;
  if (digits > 0 && digits >= c.replace(/\s/g, "").length / 2) return false;

  return allLabels.some((l) => c === l || c.startsWith(l));
}

export function extractAcord(text: string, fileName: string): AcordExtraction {
  const variant = detectVariant(text);
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length > 0);

  let spec = [...COMMON_FIELDS];
  if (variant === "140") spec = [...spec, ...PROPERTY_FIELDS];
  else if (variant === "126") spec = [...spec, ...LIABILITY_FIELDS];
  else spec = [...spec, ...PROPERTY_FIELDS, ...LIABILITY_FIELDS];

  const allLabels = spec.flatMap((f) => f.labels);
  const fields: Record<string, string> = {};
  const emptyFields: string[] = [];

  for (const f of spec) {
    const value = valueAfterLabel(lines, f.labels, allLabels);
    if (value) fields[f.key] = value;
    else emptyFields.push(f.key);
  }

  const warnings: string[] = [];
  if (variant == null) {
    warnings.push("ACORD form number could not be read — the common field set was used.");
  }
  if (Object.keys(fields).length === 0) {
    warnings.push(
      "No ACORD fields could be located. If this is a scanned form it has no text layer and needs the vision path."
    );
  }
  // A mostly-empty form is a real underwriting signal, not just a parsing note.
  if (Object.keys(fields).length > 0 && emptyFields.length > Object.keys(fields).length) {
    warnings.push(
      `${emptyFields.length} form field(s) are blank — the application is incomplete as submitted.`
    );
  }

  return { fileName, formVariant: variant, fields, emptyFields, warnings };
}

/**
 * Whether this document is a structured application or proposal form.
 *
 * Named for ACORD because that is where it started, and widened because this
 * workbench underwrites UK business: a British broker sends a proposal form,
 * never an ACORD, and a reader that recognised only the American document
 * silently fell back to reading the form as loose prose.
 */
export function looksLikeAcord(text: string, fileName: string): boolean {
  const t = text.toLowerCase().slice(0, 4000);

  // A covering email is never a form, however much of a form it talks about.
  // Widening the test to recognise UK proposal forms immediately caught the
  // broker's own email, because it lists "- Proposal form" among the
  // attachments — and the form reader then returned a line from that list as
  // the insured's name. A document that announces itself as correspondence is
  // correspondence.
  if (/^\s*from:\s/im.test(t) && /^\s*(to|subject):\s/im.test(t)) return false;

  return (
    /acord/.test(t) ||
    /acord/.test(fileName.toLowerCase()) ||
    /commercial insurance application/.test(t) ||
    // In the title, not anywhere: an accounts extract that mentions "the
    // insurance proposal form" in its commentary is not a proposal form.
    /proposal form|renewal proposal|new business proposal/.test(t.slice(0, 500)) ||
    (/proposer/.test(t) && /(trade|turnover)/.test(t)) ||
    (/applicant information/.test(t) && /producer/.test(t))
  );
}
