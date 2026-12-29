// The quote as the market would read it.
//
// The workbench produced a quote that read like a system record: a status, a
// premium range, a list of subjectivities. What a UK broker receives looks
// different, and the difference is not cosmetic — it is the set of terms the
// risk is actually placed on. Sums insured split by heading, the basis they are
// stated on, the business interruption indemnity period, the excess, the rate
// the premium works out at, and Insurance Premium Tax shown separately from
// the net premium because they are two different amounts of money and only one
// of them is the insurer's.
//
// Everything here is arithmetic over figures the pipeline already fixed. **No
// model is called**, for the same reason scores and prices are not: a quote is
// the most consequential artefact this workbench produces, and a fabricated
// number on one is acted on rather than checked.
//
// Two things it deliberately does not do:
//
//   - **It does not invent terms nobody derived.** A field the submission did
//     not establish comes back null and is rendered as "not stated", never as
//     a market-standard default. "24 months" printed against a submission that
//     never mentioned an indemnity period is a term the broker never asked for
//     and the insurer never agreed.
//   - **It does not become an offer.** The status, the blockers and the
//     disclaimer travel with it, and a REFERRED or DECLINED quote sheet still
//     shows its terms — because what would have been quoted is exactly what an
//     underwriter is deciding about.

import { QuoteMoney, QuotePackage, QuoteSheet, RiskDossier, StqContext, SumsInsured } from "@/lib/underwriting-workbench/stq/types";

/**
 * The UK standard rate of Insurance Premium Tax.
 *
 * A statutory rate, not a pricing assumption, which is why it is a named
 * constant with a date on it rather than a number inside a sum. It has moved
 * five times since 1994 and will move again; when it does, this is the one
 * place to change, and `IPT_BASIS` is what the screen says so nobody has to
 * trust the figure blind.
 *
 * The higher rate (20%, travel and some vehicle and appliance insurance) does
 * not apply to commercial property, so it is not modelled — and a line that
 * needed it would have to say so rather than inherit this.
 */
export const IPT_STANDARD_RATE = 0.12;
export const IPT_BASIS =
  "UK Insurance Premium Tax at the standard rate of 12%, unchanged since 1 June 2017. Shown for completeness: IPT treatment is the insurer's to confirm and is not part of the underwriting assessment.";

/** How long quoted terms stand, from preparation. */
const QUOTE_VALID_DAYS = 30;

/**
 * Conditions a UK commercial property quote would carry.
 *
 * **POC examples, and labelled as such on screen.** These are real market
 * clause references, which is exactly why they need the caveat: printing
 * LMA3100 against a risk implies the wording has been selected and attached,
 * and nothing in this workbench selects a wording. They are here so the shape
 * of a quote sheet is right, and an insurer's own clause set replaces them.
 */
const POC_CONDITIONS: { code: string; label: string; note: string }[] = [
  {
    code: "LMA3100",
    label: "Sanction limitation and exclusion clause",
    note: "Market-standard. This workbench screens the insured against the UK Sanctions List; the clause is what carries that into the contract.",
  },
  {
    code: "LMA5393",
    label: "Cyber losses — property damage exclusion",
    note: "Market-standard on property wordings. Not assessed here: cyber exposure is a separate line in this workbench.",
  },
  {
    code: "Subject to survey",
    label: "Satisfactory risk survey within 90 days of inception",
    note: "Attached wherever a survey was not supplied or carries outstanding recommendations — see the subjectivities.",
  },
];

function money(net: number, rate: number): QuoteMoney {
  const ipt = Math.round(net * rate);
  return { net: Math.round(net), ipt, gross: Math.round(net) + ipt };
}

function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString();
}

/** Months from "24 months", "24", "24 mths". Null when nothing said one. */
export function parseIndemnityPeriod(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const m = /(\d{1,3})\s*(month|mth|m\b)/i.exec(raw) ?? /^\s*(\d{1,3})\s*$/.exec(raw);
  if (!m) return null;
  const n = Number(m[1]);
  // A period of 0 is not a period, and one over ten years is a misread rather
  // than a long indemnity period.
  return n > 0 && n <= 120 ? n : null;
}

export function buildQuoteSheet(quote: QuotePackage, dossier: RiskDossier, ctx: StqContext): QuoteSheet {
  const schedule = ctx.intake?.schedules[0];
  const locations = schedule?.locations ?? [];

  // Summed from the rows rather than taken from the summary sheet: the summary
  // is the broker's assertion and the rows are the evidence, and where the two
  // disagree that disagreement is already a validation finding. A quote built
  // on the assertion would quietly price the figure the workbench just
  // challenged.
  const sumOf = (pick: (l: (typeof locations)[number]) => number | null): number | null => {
    const values = locations.map(pick).filter((v): v is number => typeof v === "number");
    return values.length > 0 ? values.reduce((t, v) => t + v, 0) : null;
  };

  const sumsInsured: SumsInsured = {
    buildings: sumOf((l) => l.buildingValue),
    plantAndMachinery: sumOf((l) => l.contentsValue),
    businessInterruption: sumOf((l) => l.businessInterruption),
    total: schedule ? schedule.summary.totalTiv : null,
    basis: declaredValue(ctx, /basis of settlement|settlement basis|reinstatement basis/i),
    indemnityPeriodMonths: parseIndemnityPeriod(declaredValue(ctx, /indemnity period/i)),
  };

  const premium = quote.premium
    ? {
        min: money(quote.premium.min, IPT_STANDARD_RATE),
        expected: money(quote.premium.expected, IPT_STANDARD_RATE),
        max: money(quote.premium.max, IPT_STANDARD_RATE),
      }
    : null;

  const ratePerMille =
    premium && sumsInsured.total && sumsInsured.total > 0
      ? Math.round((premium.expected.net / sumsInsured.total) * 1000 * 100) / 100
      : null;

  return {
    submissionRef: quote.submissionRef,
    insured: quote.insured,
    lineLabel: quote.lineLabel,
    status: quote.status,
    inception: quote.effectiveDate,
    validUntil: addDays(quote.preparedAt, QUOTE_VALID_DAYS),
    sumsInsured,
    excess: quote.deductible,
    premium,
    iptRatePct: IPT_STANDARD_RATE * 100,
    iptBasis: IPT_BASIS,
    ratePerMille,
    // The subscription market is the next thing this needs and is not modelled
    // yet. Stating the assumption is the honest position: a premium that is
    // silently 100% of the risk reads identically to one somebody sized to a
    // line, and an underwriter comparing the two would have no way to tell.
    share: {
      writtenLinePct: 100,
      basis:
        "This workbench prices the whole risk. Subscription placement — written and signed lines, leader and following markets — is not modelled, so every premium here is for a 100% line.",
    },
    subjectivities: quote.subjectivities.map(brokerReadable),
    conditions: POC_CONDITIONS,
    blockers: quote.blockers,
    assumptions: quote.assumptions,
    preparedAt: quote.preparedAt,
    disclaimer: quote.disclaimer,
  };
}

/**
 * A subjectivity as a broker would read it.
 *
 * The underwriting record says `Confirmation of: Number of employees (blank on
 * 02_Application_Form.txt)`, and the filename is exactly right there — it is
 * where an underwriter checks the finding. On a document that goes out of the
 * building it is internal plumbing, and it makes a condition of cover read
 * like a system message. The fact is unchanged; only the sentence is.
 */
function brokerReadable(s: string): string {
  return s
    .replace(/\s*\(blank on [^)]+\)/gi, "")
    .replace(/^Confirmation of:\s*/i, "Confirmation of ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\.?$/, ".");
}

/** A stated fact from the extraction, by label. Null rather than a default. */
function declaredValue(ctx: StqContext, pattern: RegExp): string | null {
  const fact = ctx.extraction.key_facts.find((f) => pattern.test(f.label));
  return fact?.value ?? null;
}
