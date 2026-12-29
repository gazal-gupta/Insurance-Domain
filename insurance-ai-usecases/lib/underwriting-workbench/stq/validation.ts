// Validation — is this submission decision-ready?
//
// Not "is the risk acceptable": that is the appetite question and it comes
// later. This asks the question an underwriting assistant asks first, and the
// one that generates most of the rework in a real submission queue — does the
// pack hold together, and what is missing.
//
// Every rule here is code. Reconciling a schedule against its own summary sheet
// is arithmetic on figures already read from cells: a model asked the same
// question returns a fluent answer that is right often enough to be dangerous,
// and this is exactly the finding a broker will dispute line by line.

import {
  EvidenceRef,
  StqContext,
  ValidationFinding,
  ValidationResult,
  ValidationSeverity,
} from "@/lib/underwriting-workbench/stq/types";
import { findMissingDocuments } from "@/lib/underwriting-workbench/stq/document-checklist";

/** Weight each severity carries against the 0-100 data quality score. */
const QUALITY_PENALTY: Record<ValidationSeverity, number> = {
  critical: 25,
  major: 10,
  minor: 3,
};

/** Exported for reconciliation.ts, which uses the same tolerance arithmetic. */
export function pct(a: number, b: number): number {
  if (b === 0) return a === 0 ? 0 : 100;
  return Math.abs((a - b) / b) * 100;
}

function money(n: number): string {
  return n.toLocaleString("en-GB", { maximumFractionDigits: 0 });
}

/**
 * Pulls a declared total by any of several labels a broker might have used.
 *
 * Exported for `reconciliation.ts`, which needs the same lookup to build the
 * submission truth ledger — a second copy of this search would drift from
 * this one the first time either was corrected.
 */
export function findDeclared(
  ctx: StqContext,
  keys: string[]
): { value: number; locator: string; document: string; raw: string } | null {
  for (const dt of ctx.declaredTotals) {
    for (const key of keys) {
      const hit = dt.values[key];
      if (hit) return { value: hit.value, locator: hit.locator, document: dt.document, raw: hit.raw };
    }
  }
  return null;
}

/** Reads a number out of extraction key_facts, e.g. an application form's revenue. Exported for reconciliation.ts. */
export function factNumber(ctx: StqContext, labelPattern: RegExp): { value: number; label: string; raw: string } | null {
  for (const f of ctx.extraction.key_facts) {
    if (!labelPattern.test(f.label)) continue;
    const parsed = parseAmount(f.value);
    if (parsed != null) return { value: parsed, label: f.label, raw: f.value };
  }
  return null;
}

/**
 * Reads "USD 610M", "$605,000,000", "610m" into a number. Deliberately strict:
 * a string it cannot read returns null rather than a guess, because a wrong
 * number here becomes a cross-document conflict finding that does not exist.
 */
export function parseAmount(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const text = String(raw).replace(/,/g, "").trim();
  const m = text.match(/(-?\d+(?:\.\d+)?)\s*(bn|billion|b|m|million|k|thousand)?\b/i);
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n)) return null;
  const unit = (m[2] ?? "").toLowerCase();
  if (unit === "bn" || unit === "billion" || unit === "b") return n * 1_000_000_000;
  if (unit === "m" || unit === "million") return n * 1_000_000;
  if (unit === "k" || unit === "thousand") return n * 1_000;
  return n;
}

// ---------------------------------------------------------------------------
// The rules
// ---------------------------------------------------------------------------

type RuleFn = (ctx: StqContext) => ValidationFinding | null;

/**
 * An address locates a site if it carries a street number or names enough
 * places to identify one. "TX, USA" passes a length check and locates nothing,
 * which is exactly the row that slips through to a catastrophe model as a
 * guess at the state centroid.
 */
function isLocatable(address: string | null): boolean {
  if (!address) return false;
  const text = address.trim();
  if (text.length < 5) return false;
  if (/\d/.test(text)) return true; // street number or postcode
  return text.split(",").filter((p) => p.trim().length > 1).length >= 3;
}

/**
 * V001 — the schedule must add up. A summary sheet that disagrees with its own
 * location rows is the single most common defect in a property submission, and
 * the one most likely to be priced on if nobody re-adds the column.
 */
const V001_SOV_RECONCILES: RuleFn = (ctx) => {
  const rule = {
    rule_id: "V001",
    rule_text:
      "The total sum insured declared on the schedule summary must equal the sum of the location-level sums insured, within tolerance.",
    severity: "critical" as const,
  };
  const schedule = ctx.intake?.schedules[0];
  if (!schedule) return null;

  const computed = schedule.summary.totalTiv;
  const declared = findDeclared(ctx, ["total_tiv", "total_insured_value"]);
  if (!declared) {
    return {
      ...rule,
      status: "not_applicable",
      detail: `No declared total TIV found to reconcile against. Computed total from ${schedule.summary.locationCount} location row(s): ${money(computed)}.`,
      evidence: [
        { document: schedule.fileName, locator: `${schedule.summary.locationCount} location rows`, value: money(computed) },
      ],
    };
  }

  const deltaPct = pct(computed, declared.value);
  const evidence: EvidenceRef[] = [
    { document: declared.document, locator: declared.locator, value: declared.raw },
    {
      document: schedule.fileName,
      locator: `sum of ${schedule.summary.locationCount} location rows`,
      value: money(computed),
    },
  ];

  if (deltaPct <= ctx.config.validation.totalTolerancePct) {
    return {
      ...rule,
      status: "pass",
      detail: `Declared total ${money(declared.value)} reconciles to the computed location total ${money(computed)} (${deltaPct.toFixed(2)}% difference, within the ${ctx.config.validation.totalTolerancePct}% tolerance).`,
      evidence,
    };
  }

  const diff = computed - declared.value;
  return {
    ...rule,
    status: "fail",
    detail: `Declared total TIV is ${money(declared.value)} but the location rows sum to ${money(computed)} — a difference of ${money(Math.abs(diff))} (${deltaPct.toFixed(1)}%). The schedule and its summary disagree; the correct figure must be confirmed with the broker before this risk is priced.`,
    evidence,
  };
};

/** V002 — location count declared vs rows actually present. */
const V002_LOCATION_COUNT: RuleFn = (ctx) => {
  const rule = {
    rule_id: "V002",
    rule_text: "Number of locations declared on the schedule summary must equal the number of location rows supplied.",
    severity: "major" as const,
  };
  const schedule = ctx.intake?.schedules[0];
  if (!schedule) return null;
  const declared = findDeclared(ctx, ["number_of_locations", "location_count"]);
  if (!declared) return null;

  const computed = schedule.summary.locationCount;
  const evidence: EvidenceRef[] = [
    { document: declared.document, locator: declared.locator, value: declared.raw },
    { document: schedule.fileName, locator: "location rows parsed", value: String(computed) },
  ];
  if (declared.value === computed) {
    return { ...rule, status: "pass", detail: `Declared ${computed} location(s), and ${computed} location row(s) were supplied.`, evidence };
  }
  return {
    ...rule,
    status: "fail",
    detail: `Summary declares ${declared.value} location(s) but ${computed} location row(s) were supplied — ${Math.abs(declared.value - computed)} row(s) unaccounted for. Locations missing from the schedule are exposure being underwritten unseen.`,
    evidence,
  };
};

/** V003 — every material location needs enough address detail to be rated or modelled. */
const V003_LOCATION_ADDRESSES: RuleFn = (ctx) => {
  const rule = {
    rule_id: "V003",
    rule_text: "Every location on the schedule must carry an address sufficient to identify its catastrophe exposure.",
    severity: "major" as const,
  };
  const schedule = ctx.intake?.schedules[0];
  if (!schedule) return null;

  const missing = schedule.locations.filter((l) => !isLocatable(l.address));
  if (missing.length === 0) {
    return {
      ...rule,
      status: "pass",
      detail: `All ${schedule.locations.length} location(s) carry an address.`,
      evidence: [{ document: schedule.fileName, locator: "address column", value: `${schedule.locations.length} populated` }],
    };
  }
  const refs = missing.map((l) => l.ref ?? "(no ref)").slice(0, 8);
  return {
    ...rule,
    status: "fail",
    detail: `${missing.length} location(s) have no usable address: ${refs.join(", ")}${missing.length > refs.length ? "…" : ""}. Catastrophe exposure cannot be assessed for these sites.`,
    evidence: missing.slice(0, 8).map((l) => ({
      document: schedule.fileName,
      locator: `location ${l.ref ?? "(no ref)"}`,
      value: l.address ?? "(blank)",
    })),
  };
};

/** V004 — a loss year in the future, or older than the requested period, is a data error. */
const V004_LOSS_DATES: RuleFn = (ctx) => {
  const rule = {
    rule_id: "V004",
    rule_text: "Loss dates must fall within the requested experience period and must not be in the future.",
    severity: "major" as const,
  };
  const lossRun = ctx.intake?.lossRuns[0];
  if (!lossRun) return null;

  const currentYear = new Date().getUTCFullYear();
  const oldest = currentYear - ctx.config.validation.maxLossRunAgeYears;
  const future = lossRun.records.filter((r) => r.year != null && r.year > currentYear);
  const stale = lossRun.records.filter((r) => r.year != null && r.year < oldest);
  const undated = lossRun.records.filter((r) => r.year == null);

  const problems: string[] = [];
  if (future.length > 0) problems.push(`${future.length} claim(s) dated after ${currentYear}`);
  if (stale.length > 0) problems.push(`${stale.length} claim(s) older than the ${ctx.config.validation.maxLossRunAgeYears}-year experience period`);
  if (undated.length > 0) problems.push(`${undated.length} claim(s) with an unreadable date`);

  const evidence: EvidenceRef[] = [...future, ...stale, ...undated].slice(0, 8).map((r) => ({
    document: lossRun.fileName,
    locator: `claim ${r.claimRef ?? "(no ref)"}`,
    value: r.dateOfLoss ?? "(no date)",
  }));

  if (problems.length === 0) {
    return {
      ...rule,
      status: "pass",
      detail: `All ${lossRun.records.length} claim date(s) fall within ${oldest}-${currentYear}.`,
      evidence: [{ document: lossRun.fileName, locator: "date of loss column", value: `${lossRun.summary.years.join(", ")}` }],
    };
  }
  return {
    ...rule,
    status: "fail",
    detail: `Loss run date problems: ${problems.join("; ")}. Claims that cannot be placed in a year cannot be trended.`,
    evidence,
  };
};

/** V005 — incurred should equal paid plus outstanding on every claim. */
const V005_LOSS_ARITHMETIC: RuleFn = (ctx) => {
  const rule = {
    rule_id: "V005",
    rule_text: "Incurred on each claim must equal paid plus outstanding reserve, within tolerance.",
    severity: "minor" as const,
  };
  const lossRun = ctx.intake?.lossRuns[0];
  if (!lossRun) return null;

  const checkable = lossRun.records.filter(
    (r) => !r.incurredDerived && r.incurred != null && (r.paid != null || r.reserve != null)
  );
  if (checkable.length === 0) {
    return {
      ...rule,
      status: "not_applicable",
      detail: "No claim carries a separately stated incurred figure to cross-check — incurred was derived as paid + reserve.",
      evidence: [],
    };
  }
  const bad = checkable.filter((r) => {
    const sum = (r.paid ?? 0) + (r.reserve ?? 0);
    return pct(sum, r.incurred as number) > ctx.config.validation.totalTolerancePct;
  });
  if (bad.length === 0) {
    return {
      ...rule,
      status: "pass",
      detail: `Paid + outstanding reconciles to incurred on all ${checkable.length} claim(s) carrying all three figures.`,
      evidence: [{ document: lossRun.fileName, locator: "paid / outstanding / incurred columns", value: `${checkable.length} claims checked` }],
    };
  }
  return {
    ...rule,
    status: "fail",
    detail: `${bad.length} of ${checkable.length} claim(s) do not reconcile: paid + outstanding does not equal the stated incurred.`,
    evidence: bad.slice(0, 8).map((r) => ({
      document: lossRun.fileName,
      locator: `claim ${r.claimRef ?? "(no ref)"}`,
      value: `paid ${money(r.paid ?? 0)} + reserve ${money(r.reserve ?? 0)} vs incurred ${money(r.incurred ?? 0)}`,
    })),
  };
};

/**
 * V006 — the same figure stated twice, differently. Revenue on the application
 * against revenue in the financials is the classic case, and the one the
 * blueprint seeds deliberately.
 */
const V006_REVENUE_CONSISTENCY: RuleFn = (ctx) => {
  const rule = {
    rule_id: "V006",
    rule_text: "Financial figures stated in more than one document must agree across those documents.",
    severity: "major" as const,
  };
  const fromExtraction = parseAmount(ctx.extraction.annual_revenue);
  const fromFacts = factNumber(ctx, /revenue|turnover|sales/i);
  if (fromExtraction == null || fromFacts == null) return null;
  if (Math.abs(fromExtraction - fromFacts.value) < 1) return null; // same figure, nothing to compare

  const delta = pct(fromExtraction, fromFacts.value);
  const evidence: EvidenceRef[] = [
    { document: "submission (extracted)", locator: "annual revenue", value: ctx.extraction.annual_revenue ?? "" },
    { document: "submission (extracted)", locator: fromFacts.label, value: fromFacts.raw },
  ];
  if (delta <= ctx.config.validation.revenueTolerancePct) {
    return { ...rule, status: "pass", detail: `Revenue figures agree within ${delta.toFixed(1)}%.`, evidence };
  }
  return {
    ...rule,
    status: "fail",
    detail: `Revenue is stated as ${money(fromExtraction)} in one place and ${money(fromFacts.value)} in another — a ${delta.toFixed(1)}% difference. Business interruption values depend on which is correct.`,
    evidence,
  };
};

/** V007 — the policy period must be coherent and in the future. */
const V007_DATES_COHERENT: RuleFn = (ctx) => {
  const rule = {
    rule_id: "V007",
    rule_text: "The requested effective date must be present and must not be in the past.",
    severity: "minor" as const,
  };
  const fact = ctx.extraction.key_facts.find((f) => /effective date|inception|policy period/i.test(f.label));
  if (!fact) {
    return {
      ...rule,
      status: "fail",
      detail: "No requested effective date was found in the submission. The quote cannot be dated or the period rated without it.",
      evidence: [],
    };
  }
  const parsed = Date.parse(fact.value);
  const evidence: EvidenceRef[] = [{ document: "submission (extracted)", locator: fact.label, value: fact.value }];
  if (Number.isNaN(parsed)) {
    return { ...rule, status: "fail", detail: `Effective date "${fact.value}" could not be read as a date.`, evidence };
  }
  if (parsed < Date.now()) {
    return {
      ...rule,
      status: "fail",
      detail: `Requested effective date ${fact.value} is in the past. Confirm the intended inception with the broker.`,
      evidence,
    };
  }
  return { ...rule, status: "pass", detail: `Requested effective date ${fact.value} is valid and in the future.`, evidence };
};

/** V008 — duplicate location rows, which double-count exposure. */
const V008_DUPLICATE_LOCATIONS: RuleFn = (ctx) => {
  const rule = {
    rule_id: "V008",
    rule_text: "The schedule must not contain duplicate location rows.",
    severity: "major" as const,
  };
  const schedule = ctx.intake?.schedules[0];
  if (!schedule || schedule.locations.length === 0) return null;

  const seen = new Map<string, number>();
  for (const l of schedule.locations) {
    const key = `${(l.address ?? "").toLowerCase().replace(/\s+/g, " ").trim()}|${l.tiv ?? ""}`;
    if (key === "|") continue;
    seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  const dupes = Array.from(seen.entries()).filter(([, n]) => n > 1);
  if (dupes.length === 0) {
    return {
      ...rule,
      status: "pass",
      detail: `No duplicate location rows found across ${schedule.locations.length} location(s).`,
      evidence: [{ document: schedule.fileName, locator: "address + TIV", value: `${schedule.locations.length} unique rows` }],
    };
  }
  return {
    ...rule,
    status: "fail",
    detail: `${dupes.length} location(s) appear more than once on the schedule, double-counting their TIV.`,
    evidence: dupes.slice(0, 5).map(([key, n]) => ({
      document: schedule.fileName,
      locator: "duplicate address + TIV",
      value: `${key.split("|")[0]} × ${n}`,
    })),
  };
};

/**
 * V009 — a survey is only evidence while it is current. An engineering report
 * from four years ago describes a building that has since been re-roofed,
 * re-let or left empty, and pricing a risk on it is pricing a different risk.
 */
const V009_SURVEY_CURRENCY: RuleFn = (ctx) => {
  const rule = {
    rule_id: "V009",
    rule_text: "Any risk survey relied on must have been carried out recently enough to still describe the risk.",
    severity: "major" as const,
  };
  const reports = ctx.intake?.surveyReports ?? [];
  if (reports.length === 0) return null;

  const maxAgeMonths = ctx.config.validation.maxSurveyAgeMonths;
  const stale = reports.filter((r) => r.ageMonths != null && r.ageMonths > maxAgeMonths);
  const undated = reports.filter((r) => r.inspectionDate == null);

  const evidence: EvidenceRef[] = reports.map((r) => ({
    document: r.fileName,
    locator: r.propertyRef ?? r.propertyName ?? "survey",
    value: r.inspectionDate ? `inspected ${r.inspectionDate}${r.ageMonths != null ? ` (${r.ageMonths} months ago)` : ""}` : "no inspection date",
  }));

  if (stale.length === 0 && undated.length === 0) {
    return {
      ...rule,
      status: "pass",
      detail: `All ${reports.length} survey(s) were carried out within the last ${maxAgeMonths} months.`,
      evidence,
    };
  }
  const problems: string[] = [];
  if (stale.length > 0) problems.push(`${stale.length} survey(s) older than ${maxAgeMonths} months`);
  if (undated.length > 0) problems.push(`${undated.length} survey(s) with no readable inspection date`);
  return { ...rule, status: "fail", detail: `${problems.join("; ")}. A survey is only evidence while it still describes the risk.`, evidence };
};

/**
 * V010 — the surveyor's own outstanding actions. This is a referral trigger in
 * the property guidelines, and the surveyor saying a control is missing is
 * stronger evidence than the broker's narrative saying it is fine.
 */
const V010_OUTSTANDING_RECOMMENDATIONS: RuleFn = (ctx) => {
  const rule = {
    rule_id: "V010",
    rule_text:
      "Risk-improvement recommendations left outstanding by the surveyor must be resolved or accepted before terms are offered.",
    severity: "major" as const,
  };
  const reports = ctx.intake?.surveyReports ?? [];
  if (reports.length === 0) return null;

  const outstanding = reports.flatMap((r) =>
    r.recommendations
      .filter((x) => x.status === "outstanding" || x.status === "in_progress")
      .map((x) => ({ report: r.fileName, rec: x }))
  );

  if (outstanding.length === 0) {
    return {
      ...rule,
      status: "pass",
      detail: `No outstanding recommendations across ${reports.length} survey(s).`,
      evidence: reports.map((r) => ({
        document: r.fileName,
        locator: "recommendations",
        value: `${r.recommendations.length} recommendation(s), all closed`,
      })),
    };
  }

  const high = outstanding.filter((o) => o.rec.priority === "high").length;
  return {
    ...rule,
    status: "fail",
    detail: `${outstanding.length} recommendation(s) remain outstanding${high > 0 ? `, ${high} of them high priority` : ""}. Under the appetite guidelines this is a referral trigger.`,
    // The surveyor's own words: an underwriter arguing this with a broker needs
    // the wording, not a paraphrase.
    evidence: outstanding.slice(0, 8).map((o) => ({
      document: o.report,
      locator: `${o.rec.ref}${o.rec.priority !== "unstated" ? ` · ${o.rec.priority} priority` : ""}`,
      value: o.rec.text,
    })),
  };
};

/**
 * V011 — revenue across the application and the financial statement.
 *
 * V006 compares whatever the extraction happened to surface, which depends on a
 * model noticing both figures. This compares the parsed financial statement
 * against the application directly, so the check holds whether or not a model
 * was involved at all.
 */
const V011_FINANCIALS_VS_APPLICATION: RuleFn = (ctx) => {
  const rule = {
    rule_id: "V011",
    rule_text:
      "Turnover in the financial statement must agree with the turnover declared on the proposal form, within tolerance.",
    severity: "major" as const,
  };
  const financials = ctx.intake?.financials ?? [];
  const statement = financials.find((f) => f.revenue != null);
  if (!statement || !statement.revenue) return null;

  const declared = parseAmount(ctx.extraction.annual_revenue);
  if (declared == null) {
    return {
      ...rule,
      status: "not_applicable",
      detail: `The financial statement reports revenue of ${statement.revenue.raw}, but no revenue was declared on the application to compare it with.`,
      evidence: [{ document: statement.fileName, locator: statement.revenue.label, value: statement.revenue.raw }],
    };
  }

  const delta = pct(statement.revenue.value, declared);
  const evidence: EvidenceRef[] = [
    { document: "submission (application)", locator: "annual revenue", value: ctx.extraction.annual_revenue ?? "" },
    { document: statement.fileName, locator: statement.revenue.label, value: statement.revenue.raw },
  ];

  if (delta <= ctx.config.validation.revenueTolerancePct) {
    return {
      ...rule,
      status: "pass",
      detail: `Revenue agrees between the application and the financial statement within ${delta.toFixed(1)}%.`,
      evidence,
    };
  }
  return {
    ...rule,
    status: "fail",
    detail: `The application declares revenue of ${money(declared)} but the financial statement reports ${money(statement.revenue.value)}${statement.periodLabel ? ` for ${statement.periodLabel}` : ""} — a ${delta.toFixed(1)}% difference. Business interruption values depend on which is correct.`,
    evidence,
  };
};

/**
 * V012 — every document must be placeable with confidence.
 *
 * The classifier defers a document below its confidence threshold rather
 * than guessing, and until now that deferral lived only as a note on the
 * process map. A deferred document is a data-quality problem in the same
 * sense a missing one is — the figures on it cannot be trusted to be what the
 * pipeline read them as — so it is a finding here, where it lowers the data
 * quality score and, through triage, the autonomy the run is allowed.
 */
const V012_DOCUMENTS_CLASSIFIED: RuleFn = (ctx) => {
  const rule = {
    rule_id: "V012",
    rule_text: "Every document in the pack must be classifiable with confidence; one the workbench cannot place is read by a person, not guessed at.",
    severity: "major" as const,
  };
  const deferred = ctx.intake?.needsReview ?? [];
  if (deferred.length === 0) {
    return { ...rule, status: "pass", detail: "Every document was classified above the review threshold.", evidence: [] };
  }
  return {
    ...rule,
    status: "fail",
    detail: `${deferred.length} document(s) could not be classified with confidence and need an underwriter to confirm what they are: ${deferred
      .map((d) => `${d.fileName} (read as ${d.kind.replace(/_/g, " ")} at ${d.confidence}/100)`)
      .join("; ")}. Figures on them have not been relied on.`,
    evidence: deferred.map((d) => ({ document: d.fileName, locator: "classification", value: `${d.kind} @ ${d.confidence}` })),
  };
};

/**
 * A document nobody could read.
 *
 * Critical, and deliberately more serious than a document the classifier could
 * not place: that one was read and is merely ambiguous, this one was never
 * opened. An underwriter looking at a dossier has no way to tell a scan that
 * failed from an attachment that happened to be thin, and the risk is often in
 * the page that would not parse.
 */
const V013_DOCUMENTS_READABLE: RuleFn = (ctx) => {
  const rule = {
    rule_id: "V013",
    rule_text:
      "Every document in the pack must be readable; a scan with no text layer that no vision model could transcribe is a gap in the submission, not an empty document.",
    severity: "critical" as const,
  };
  const unreadable = ctx.intake?.unreadable ?? [];
  if (unreadable.length === 0) {
    return { ...rule, status: "pass", detail: "Every document in the pack could be read.", evidence: [] };
  }
  return {
    ...rule,
    status: "fail",
    detail: `${unreadable.length} document(s) could not be read and nothing on them has been relied on: ${unreadable
      .map((u) => u.reason)
      .join(" ")}`,
    evidence: unreadable.map((u) => ({ document: u.fileName, locator: "document", value: "no readable text" })),
  };
};

const RULES: RuleFn[] = [
  V001_SOV_RECONCILES,
  V002_LOCATION_COUNT,
  V003_LOCATION_ADDRESSES,
  V004_LOSS_DATES,
  V005_LOSS_ARITHMETIC,
  V006_REVENUE_CONSISTENCY,
  V007_DATES_COHERENT,
  V008_DUPLICATE_LOCATIONS,
  V009_SURVEY_CURRENCY,
  V010_OUTSTANDING_RECOMMENDATIONS,
  V011_FINANCIALS_VS_APPLICATION,
  V012_DOCUMENTS_CLASSIFIED,
  V013_DOCUMENTS_READABLE,
];

// ---------------------------------------------------------------------------
// Completeness
// ---------------------------------------------------------------------------

function findMissingFields(ctx: StqContext): string[] {
  const missing: string[] = [];
  const factLabels = ctx.extraction.key_facts.map((f) => f.label.toLowerCase());
  for (const rf of ctx.config.requiredFields) {
    const direct = (ctx.extraction as unknown as Record<string, unknown>)[rf.field];
    if (direct != null && String(direct).trim() !== "") continue;
    if (factLabels.some((l) => l.includes(rf.label.toLowerCase()))) continue;
    missing.push(rf.label);
  }
  return missing;
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

export function runValidation(ctx: StqContext): ValidationResult {
  const findings: ValidationFinding[] = [];
  for (const rule of RULES) {
    const finding = rule(ctx);
    if (finding) findings.push(finding);
  }

  const missingDocuments = findMissingDocuments(ctx.config.requiredDocuments, ctx.intake?.documents ?? []);
  const missingFields = findMissingFields(ctx);

  // A missing critical document is itself a critical finding — it belongs in
  // the same list the underwriter reads, not in a separate panel they might not.
  for (const md of missingDocuments) {
    findings.push({
      rule_id: `V-DOC-${md.kind.toUpperCase().replace(/_/g, "-")}`,
      rule_text: `A ${md.label} is required for a ${ctx.config.lineId} submission to be assessed.`,
      severity: md.critical ? "critical" : "major",
      status: "fail",
      detail: `No ${md.label} was supplied. ${md.why}`,
      evidence: [],
    });
  }

  const failed = findings.filter((f) => f.status === "fail");
  const counts = {
    critical: failed.filter((f) => f.severity === "critical").length,
    major: failed.filter((f) => f.severity === "major").length,
    minor: failed.filter((f) => f.severity === "minor").length,
    passed: findings.filter((f) => f.status === "pass").length,
    notApplicable: findings.filter((f) => f.status === "not_applicable").length,
  };

  let score = 100;
  for (const f of failed) score -= QUALITY_PENALTY[f.severity];
  score -= missingFields.length * 4;
  const dataQualityScore = Math.max(0, Math.min(100, Math.round(score)));

  // Conflicting outranks Incomplete: a pack that contradicts itself is a worse
  // problem than one that is merely short of a document, because the underwriter
  // cannot tell which of the two figures they are being asked to price.
  const hasConflict = failed.some((f) => ["V001", "V002", "V005", "V006", "V008", "V011"].includes(f.rule_id));
  const hasCriticalGap = counts.critical > 0;

  let verdict: ValidationResult["verdict"];
  if (hasConflict && hasCriticalGap) verdict = "Needs human review";
  else if (hasConflict) verdict = "Conflicting";
  else if (hasCriticalGap || missingDocuments.length > 0 || missingFields.length > 0) verdict = "Incomplete";
  else verdict = "Complete";

  return { verdict, findings, missingDocuments, missingFields, dataQualityScore, counts };
}
