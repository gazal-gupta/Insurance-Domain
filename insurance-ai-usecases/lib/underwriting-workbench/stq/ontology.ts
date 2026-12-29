/**
 * The submission as an insurance ontology: the entities an underwriter reasons
 * about (insured, broker, location, building, claim, survey…), how they link,
 * and which of their attributes this run's documents actually filled.
 *
 * The model is fixed and authored here — it is not something the agents
 * learned. What varies is the run: every value is read from the dossier the
 * pipeline already produced, so a graph can never show a fact the run did not
 * establish. No model is called.
 *
 * Coverage counts only what the line's configuration requires — its required
 * fields and required documents — so the headline means "has the insurer's
 * checklist been met", not "how many boxes happen to be full". A percentage
 * over every attribute would rise with trivia and is not reported.
 */
import type { RiskDossier } from "./types";

export interface OntologyAttribute {
  label: string;
  value: string | null;
  /** Where the value came from, when the run recorded it. */
  source: string | null;
  /** The configuration requirement this attribute satisfies, in words. */
  requiredBy: string | null;
}

export interface OntologyEntity {
  key: string;
  label: string;
  /** One line on what the entity is, for a reader new to the terms. */
  meaning: string;
  /** How many of it this submission has, when it is a collection. */
  count: number | null;
  attributes: OntologyAttribute[];
  /** A required document behind this entity that did not arrive. */
  missingDocument: string | null;
}

export interface OntologyRelation {
  from: string;
  to: string;
  label: string;
  cardinality: "1:1" | "1:N";
}

export interface RequirementStatus {
  label: string;
  kind: "field" | "document";
  met: boolean;
  entity: string;
}

export interface SubmissionOntology {
  lineId: string;
  entities: OntologyEntity[];
  relations: OntologyRelation[];
  requirements: RequirementStatus[];
  /** Required items met ÷ required items, from the line's config. Null when the config requires nothing. */
  coveragePct: number | null;
}

/** Which entity a required document or field belongs to. Unlisted ones fall to the submission. */
const DOC_ENTITY: Record<string, string> = {
  sov_schedule: "location",
  loss_run: "claim",
  acord_form: "insured",
  survey_report: "survey",
  financial_statement: "financials",
};
/** On a cargo line the documents belong to cargo entities instead. */
const CARGO_DOC_ENTITY: Record<string, string> = {
  cargo_declaration: "transit",
  sov_schedule: "warehouse",
  survey_report: "warehouse",
  loss_run: "claim",
  acord_form: "insured",
  financial_statement: "financials",
};
const FIELD_ENTITY: Record<string, string> = {
  applicant_name: "insured",
  industry: "insured",
  annual_revenue: "insured",
};

export const PROPERTY_RELATIONS: OntologyRelation[] = [
  { from: "broker", to: "submission", label: "submits", cardinality: "1:N" },
  { from: "submission", to: "insured", label: "proposes cover for", cardinality: "1:1" },
  { from: "insured", to: "location", label: "occupies", cardinality: "1:N" },
  { from: "location", to: "building", label: "is built as", cardinality: "1:1" },
  { from: "location", to: "peril", label: "is exposed to", cardinality: "1:N" },
  { from: "survey", to: "location", label: "inspects", cardinality: "1:N" },
  { from: "insured", to: "claim", label: "has history of", cardinality: "1:N" },
  { from: "financials", to: "insured", label: "describe", cardinality: "1:1" },
  { from: "submission", to: "quote", label: "is priced as", cardinality: "1:1" },
];

export const CARGO_RELATIONS: OntologyRelation[] = [
  { from: "broker", to: "submission", label: "submits", cardinality: "1:N" },
  { from: "submission", to: "insured", label: "proposes cover for", cardinality: "1:1" },
  { from: "insured", to: "cargo", label: "ships", cardinality: "1:N" },
  { from: "cargo", to: "transit", label: "moves on", cardinality: "1:N" },
  { from: "transit", to: "conveyance", label: "is carried by", cardinality: "1:N" },
  { from: "insured", to: "warehouse", label: "stores at", cardinality: "1:N" },
  { from: "insured", to: "claim", label: "has history of", cardinality: "1:N" },
  { from: "financials", to: "insured", label: "describe", cardinality: "1:1" },
  { from: "submission", to: "quote", label: "is priced as", cardinality: "1:1" },
];

const money = (n: number | null | undefined) =>
  n == null ? null : n >= 1_000_000 ? `£${(n / 1_000_000).toFixed(1)}m` : `£${Math.round(n).toLocaleString("en-GB")}`;
const pct = (n: number | null | undefined) => (n == null ? null : `${Math.round(n)}%`);

export function buildOntology(
  d: RiskDossier,
  config: { lineId: string; requiredFields: { field: string; label: string }[]; requiredDocuments: { kind: string; label: string }[] }
): SubmissionOntology {
  const es = d.executiveSummary;
  const read = d.fieldsRead ?? [];
  const fromDoc = (field: string) => read.find((f) => f.field === field && f.use === "used") ?? read.find((f) => f.field === field) ?? null;
  const src = (field: string) => {
    const f = fromDoc(field);
    return f ? `${f.document} · ${f.locator}` : null;
  };
  const missingFields = new Set(d.validation.missingFields.map((m) => m.toLowerCase()));
  const missingDocs = new Map<string, string>(d.validation.missingDocuments.map((m) => [m.kind as string, m.label]));
  const reqField = (field: string) => {
    const rf = config.requiredFields.find((r) => r.field === field);
    return rf ? `Required field: ${rf.label}` : null;
  };
  const revenue = d.reconciliation.fields.find((f) => f.field === "Annual revenue / turnover");
  const tsi = d.reconciliation.fields.find((f) => f.field === "Total sum insured");
  const topOf = (mix: { name: string; value: number }[]) => mix.filter((m) => m.name !== "Not stated").sort((a, b) => b.value - a.value)[0]?.name ?? null;
  const loss = d.loss;
  const surveyDoc = read.find((f) => f.field === "Inspection date")?.document ?? null;
  const surveyVal = (field: string) => (surveyDoc ? read.find((f) => f.document === surveyDoc && f.field === field)?.value ?? null : null);
  const isCargo = config.lineId === "marine_cargo" || !!d.cargo;
  const docMap = isCargo ? CARGO_DOC_ENTITY : DOC_ENTITY;
  const docEntityMissing = (entity: string) => {
    for (const [kind, label] of Array.from(missingDocs.entries())) if ((docMap[kind] ?? "submission") === entity) return label;
    return null;
  };
  const attr = (label: string, value: string | null, source: string | null = null, requiredBy: string | null = null): OntologyAttribute => ({ label, value, source, requiredBy });

  const entities: OntologyEntity[] = [
    {
      key: "broker",
      label: "Broker",
      meaning: "The intermediary who places the risk with the insurer on the insured's behalf.",
      count: null,
      attributes: [attr("Name", es.broker, "Covering note or application")],
      missingDocument: null,
    },
    {
      key: "submission",
      label: "Submission",
      meaning: "The request for a quote: the pack of documents, the cover asked for and the dates.",
      count: null,
      attributes: [
        attr("Reference", d.submissionRef),
        attr("Policy inception", es.effectiveDate, src("Inception") ?? src("Effective date")),
        attr("Quote needed by", es.quoteDeadline),
        attr("Limit requested", es.requestedLimit),
        attr("Documents received", String(d.documents?.length ?? 0)),
      ],
      missingDocument: docEntityMissing("submission"),
    },
    {
      key: "insured",
      label: "Insured",
      meaning: "The business whose property is covered — the policyholder.",
      count: null,
      attributes: [
        attr("Name", es.insured, src("Insured name") ?? src("Applicant name"), reqField("applicant_name")),
        attr("Industry / occupancy", missingFields.has("occupancy or industry") ? null : (fromDoc("Industry")?.value ?? fromDoc("Occupation")?.value ?? topOf(d.cope.account.occupancyMix)), src("Industry") ?? src("Occupation"), reqField("industry")),
        attr("Annual revenue", revenue?.reconciledValue ?? null, revenue ? `${revenue.reconciledSource.document} · ${revenue.reconciledSource.locator}` : null, reqField("annual_revenue")),
      ],
      missingDocument: docEntityMissing("insured"),
    },
    {
      key: "location",
      label: "Location",
      meaning: "A site whose buildings, contents and business income are insured. Sums insured are set per location.",
      count: d.cope.available ? d.cope.locations.length : null,
      attributes: [
        attr("Locations", d.exposure.available ? String(d.exposure.locationCount) : null, src("Location count")),
        attr("Total sum insured", tsi?.reconciledValue ?? null, tsi ? `${tsi.reconciledSource.document} · ${tsi.reconciledSource.locator}` : null),
        attr("Top five locations' share", pct(d.exposure.topFiveConcentrationPct)),
      ],
      missingDocument: docEntityMissing("location"),
    },
    {
      key: "building",
      label: "Building (COPE)",
      meaning: "Construction, occupancy and protection of each building — what decides how a fire would develop.",
      count: null,
      attributes: [
        attr("Main construction", d.cope.available ? topOf(d.cope.account.constructionMix) : null, "Schedule of values, construction column"),
        attr("Main occupancy", d.cope.available ? topOf(d.cope.account.occupancyMix) : null, "Schedule of values, occupancy column"),
        attr("Sprinklered (by sum insured)", d.cope.available ? pct(d.cope.account.protectionSummary.sprinkleredPct) : null, "Schedule of values, sprinkler column"),
      ],
      missingDocument: null,
    },
    {
      key: "peril",
      label: "Peril exposure",
      meaning: "Natural hazards the locations face — in the UK chiefly flood, read from postcode, not a geocode.",
      count: d.exposure.bySector?.length ?? null,
      attributes: [
        attr("Flood-exposed share", d.cope.available ? pct(d.cope.account.exposureSummary.floodExposedPct) : null, "Flood zones supplied per location"),
        attr("Largest postcode sector", d.cope.available ? d.cope.account.exposureSummary.topSector : null),
      ],
      missingDocument: null,
    },
    {
      key: "survey",
      label: "Risk survey",
      meaning: "A surveyor's inspection of a site, with recommendations the insured is asked to complete.",
      count: null,
      attributes: [
        attr("Inspection date", surveyVal("Inspection date"), surveyDoc),
        attr("Recommendations", surveyVal("Recommendations"), surveyDoc),
        attr("Overall grade", surveyVal("Overall grade"), surveyDoc),
      ],
      missingDocument: docEntityMissing("survey"),
    },
    {
      key: "claim",
      label: "Claim",
      meaning: "A past loss. Frequency and size of claims are the best guide to future ones.",
      count: loss.available ? loss.claimCount : null,
      attributes: [
        attr("Claims", loss.available ? String(loss.claimCount) : null, src("Claim count")),
        attr("Total incurred", loss.available ? money(loss.totalIncurred) : null, src("Loss incurred (total)")),
        attr("Largest loss", loss.available ? money(loss.largestLoss?.amount) : null),
        attr("Claims per year", loss.available && loss.frequencyPerYear != null ? loss.frequencyPerYear.toFixed(1) : null),
      ],
      missingDocument: docEntityMissing("claim"),
    },
    {
      key: "financials",
      label: "Financials",
      meaning: "The insured's accounts — turnover and profit, which size business interruption cover.",
      count: null,
      attributes: [attr("Turnover", fromDoc("Annual revenue / turnover")?.value ?? null, src("Annual revenue / turnover")), attr("EBITDA", fromDoc("EBITDA")?.value ?? null, src("EBITDA"))],
      missingDocument: docEntityMissing("financials"),
    },
    {
      key: "quote",
      label: "Quote",
      meaning: "The terms the insurer would offer — a suggestion here, for the underwriter to recheck and decide.",
      count: null,
      attributes: [
        attr("Appetite position", d.appetite?.decision ?? null),
        attr("Suggested premium", money(es.indicativePremium?.expected ?? null)),
      ],
      missingDocument: null,
    },
  ];

  const requirements: RequirementStatus[] = [
    ...config.requiredFields.map((rf) => ({ label: rf.label, kind: "field" as const, met: !missingFields.has(rf.label.toLowerCase()), entity: FIELD_ENTITY[rf.field] ?? "submission" })),
    ...config.requiredDocuments.map((rd) => ({ label: rd.label, kind: "document" as const, met: !missingDocs.has(rd.kind), entity: docMap[rd.kind] ?? "submission" })),
  ];
  const coveragePct = requirements.length === 0 ? null : Math.round((requirements.filter((r) => r.met).length / requirements.length) * 100);

  if (isCargo) {
    // The shared entities stay; location, building, peril and survey give way
    // to what a cargo account is made of.
    const keep = new Set(["broker", "submission", "insured", "claim", "financials", "quote"]);
    const c = d.cargo;
    const lanes = c?.available ? c.transits : [];
    const commodities = Array.from(new Set(lanes.map((t) => t.commodity).filter(Boolean))) as string[];
    const src = c?.document ?? null;
    const cargoEntities: OntologyEntity[] = [
      {
        key: "cargo",
        label: "Cargo",
        meaning: "The goods insured while they move and while they wait — what a thief targets and what breaks.",
        count: commodities.length || null,
        attributes: [
          attr("Goods", commodities.length ? commodities.slice(0, 3).join("; ") + (commodities.length > 3 ? "…" : "") : null, src ? `${src} · commodity column` : null),
          attr("Theft-attractive share of sendings", c?.available && c.totals.theftAttractiveSharePct != null ? pct(c.totals.theftAttractiveSharePct) : null, src),
          attr("Lanes in exposed packing", c?.available ? String(lanes.filter((t) => t.poorPacking).length) : null, src ? `${src} · packing column` : null),
        ],
        missingDocument: null,
      },
      {
        key: "transit",
        label: "Transit lane",
        meaning: "A regular route the goods travel: origin, destination and the countries in between.",
        count: c?.available ? lanes.length : null,
        attributes: [
          attr("Lanes", c?.available ? String(lanes.length) : null, src),
          attr("Annual sendings", c?.available ? money(c.totals.annualSendings) : null, src ? `${src} · annual sendings column` : null),
          attr("Lanes through a restricted territory", c?.available ? String(lanes.filter((t) => t.restricted.length > 0).length) : null, src ? `${src} · routing column` : null),
        ],
        missingDocument: docEntityMissing("transit"),
      },
      {
        key: "conveyance",
        label: "Conveyance",
        meaning: "What carries the goods — a ship, an aircraft, a lorry, a train. The most in one conveyance is the largest single loss.",
        count: c?.available ? c.byMode.length : null,
        attributes: [
          attr("Main conveyance", c?.available ? c.byMode[0]?.label ?? null : null, src),
          attr("Largest in one conveyance", c?.available && c.totals.largestConveyance ? money(c.totals.largestConveyance.value) : null, src ? `${src} · max any one conveyance column` : null),
          attr("Lanes over our conveyance limit", c?.available ? String(lanes.filter((t) => t.overLimit).length) : null),
        ],
        missingDocument: null,
      },
      {
        key: "warehouse",
        label: "Warehouse",
        meaning: "A location where stock waits between transits. Value accumulates here, and so does flood and theft.",
        count: c?.stock.available ? c.stock.locations : null,
        attributes: [
          attr("Stock locations", c?.stock.available ? String(c.stock.locations) : null, c?.stock.document ?? null),
          attr("Largest stock at one location", c?.stock.largest ? money(c.stock.largest.value) : null, c?.stock.document ?? null),
          attr("Locations over our stock limit", c?.stock.available ? String(c.stock.overLimit.length) : null),
        ],
        missingDocument: docEntityMissing("warehouse"),
      },
    ];
    const insured = entities.find((e) => e.key === "insured");
    if (insured) insured.meaning = "The business whose goods are covered in transit and in store — the policyholder.";
    return { lineId: config.lineId, entities: [...entities.filter((e) => keep.has(e.key)), ...cargoEntities], relations: CARGO_RELATIONS, requirements, coveragePct };
  }

  return { lineId: config.lineId, entities, relations: PROPERTY_RELATIONS, requirements, coveragePct };
}
