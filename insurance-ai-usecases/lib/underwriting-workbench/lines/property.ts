import { LineConfig, ExtractionOutput, MatchedEvidence } from "@/lib/underwriting-workbench/lines/types";
import { lossHistoryAnchor, protectionAnchor, catExposureAnchor, constructionAnchor, occupancyAnchor } from "@/lib/underwriting-workbench/agents/anchored-scores";
import { loadTextFile, loadJsonFile } from "@/lib/underwriting-workbench/rules";
import { tokenize, anyTokenOverlap } from "@/lib/underwriting-workbench/utils/text-match";

export interface HazardZone {
  zone_id: string;
  hazard_type: string;
  region: string;
  risk_tier: "Low" | "Moderate" | "High" | "Very High" | "Extreme";
  description: string;
}

const TIER_RANK: Record<HazardZone["risk_tier"], number> = {
  Extreme: 4,
  "Very High": 3,
  High: 2,
  Moderate: 1,
  Low: 0,
};

function matchEvidence(extraction: ExtractionOutput, corpus: unknown[]): MatchedEvidence[] {
  const zones = corpus as HazardZone[];
  const candidates: (MatchedEvidence & { rank: number })[] = [];

  for (const fact of extraction.key_facts) {
    const factTokens = tokenize(`${fact.label} ${fact.value}`);
    const factLabel = `${fact.label}${fact.value ? ` (${fact.value})` : ""}`;

    for (const zone of zones) {
      if (zone.region === "General") continue; // low-risk fallback entry, never surfaced as a "match"
      const regionMatch = anyTokenOverlap(tokenize(zone.region), factTokens);
      if (!regionMatch) continue;

      candidates.push({
        id: zone.zone_id,
        label: `${zone.hazard_type} — ${zone.risk_tier}`,
        detail: zone.description,
        severity_flag: zone.risk_tier === "Extreme" || zone.risk_tier === "Very High",
        matched_key_fact: factLabel,
        relevance_rationale: `Matches "${factLabel}" — ${zone.hazard_type} exposure rated ${zone.risk_tier} (${zone.zone_id}). ${zone.description}`,
        rank: TIER_RANK[zone.risk_tier],
      });
    }
  }

  candidates.sort((a, b) => b.rank - a.rank);
  const seen = new Set<string>();
  const top: MatchedEvidence[] = [];
  for (const c of candidates) {
    if (seen.has(c.id)) continue;
    seen.add(c.id);
    // c is MatchedEvidence & { rank }; pushing the whole object is fine —
    // the extra `rank` field is harmless on a typed (non-literal) value.
    top.push(c);
    if (top.length >= 8) break;
  }
  return top;
}

// AD-2 ("unrepaired fire, water, or structural damage from a prior loss
// with no restoration plan") is a structural fact already captured in
// prior_losses[].remediated — a small local model inconsistently cites it
// from free text across runs, so cross-check against the structured field
// rather than relying solely on the model's own rule application.
function sanitizeAdRules(extraction: ExtractionOutput, triggeredAdRules: string[]): string[] {
  let rules = [...triggeredAdRules];

  const hasUnrepairedLoss = extraction.prior_losses.some((l) => l.remediated === false);
  if (hasUnrepairedLoss && !rules.includes("AD-2")) rules.push("AD-2");

  // AD-4 ("two or more prior property losses exceeding $250K in the last 5
  // years") has a structured precondition, and the model applied it on one
  // run and not the next against the same loss run — which flipped Decline to
  // Refer. Code decides the precondition both ways: it adds AD-4 when the loss
  // run meets it and removes it when the loss run does not, so the model's
  // reading of a spreadsheet never decides an auto-decline.
  const cutoff = new Date();
  cutoff.setFullYear(cutoff.getFullYear() - 5);
  const largeRecent = extraction.prior_losses.filter((l) => {
    if ((l.amount_usd ?? 0) <= 250_000) return false;
    if (!l.date) return true; // an undated loss counts; the burden is on the pack to date it
    const d = new Date(l.date);
    return Number.isNaN(d.getTime()) ? true : d >= cutoff;
  }).length;
  if (largeRecent >= 2 && !rules.includes("AD-4")) rules.push("AD-4");
  if (largeRecent < 2) rules = rules.filter((r) => r !== "AD-4");

  return rules;
}

function classifyOccupancy(industry: string | null): string {
  const t = (industry ?? "").toLowerCase();
  if (/apartment|condo|residential|habitational/.test(t)) return "habitational";
  if (/manufactur|industrial|factory|processing/.test(t)) return "manufacturing";
  if (/warehouse|storage|distribution|logistics/.test(t)) return "warehouse";
  if (/retail|shop|store/.test(t)) return "retail";
  return "general";
}

export const propertyLine: LineConfig = {
  id: "property",
  label: "Commercial Property",
  shortLabel: "Property",
  accentColor: "#B45309",
  isFullyWired: true,

  extractionPromptGuidance: `Commercial property-specific guidance:
- REQUIRED: always include one key_fact with label exactly "Property location" and value set to the town and county or postcode mentioned in the text (e.g. value "Slough, Berkshire SL1 4DX"). This is mandatory even if it means duplicating information from elsewhere in the text — it is the only way the catastrophe/hazard-zone matching step can work. If no location is stated at all, use value "Not stated".
- Other key_facts: construction type (name composite panel and its core material where stated — it is the single largest UK property construction concern), building age, roof age/condition, floor area, number of storeys, sums insured, basis of settlement, BI indemnity period, protection systems (sprinklers and the standard they are installed to, fire alarm, intruder alarm and who monitors it).
- risk_factors_present / absent / unknown: control names such as "automatic sprinkler protection to LPC rules", "LPS 1048 certification", "ARC-monitored fire alarm", "ARC-monitored intruder alarm", "fixed electrical installation inspected to BS 7671 (EICR within 5 years)", "composite panel with combustible core", "Environment Agency flood zone stated", "flood resilience measures", "subsidence history", "business continuity plan".
- This is a UK and European book. The perils that matter are flood (tidal, fluvial and surface water), subsidence and heave, European windstorm, escape of water, fire and arson. Do not reason about hurricane, wildfire, tornado or hail unless the submission itself raises them.`,

  loadEvidenceCorpus: () => loadJsonFile<HazardZone[]>("property/hazard_zones.json"),
  matchEvidence,
  evidencePanelLabel: "Catastrophe & Hazard Zone Match",

  dimensions: {
    construction_risk: { label: "Construction Risk", weight: 0.25, maxPriceLoad: 0.5 },
    catastrophe_exposure: { label: "Catastrophe Exposure", weight: 0.3, maxPriceLoad: 0.6 },
    occupancy_risk: { label: "Occupancy Risk", weight: 0.15, maxPriceLoad: 0.3 },
    protection_systems: { label: "Protection Systems", weight: 0.15, maxPriceLoad: 0.35 },
    loss_history: { label: "Loss History", weight: 0.15, maxPriceLoad: 0.3 },
  },
  loadAppetiteGuidelines: () => loadTextFile("property/appetite_guidelines.txt"),
  sanitizeAdRules,
  // Every property dimension is a column on the schedule or a figure in the
  // loss run, so every one is arithmetic. The model still writes each
  // rationale; it no longer sets a number that reaches the price. Two live
  // runs on the same pack had moved the premium £53,000 on construction and
  // occupancy alone.
  scoreAnchors: {
    loss_history: lossHistoryAnchor,
    protection_systems: protectionAnchor,
    catastrophe_exposure: catExposureAnchor,
    construction_risk: constructionAnchor,
    occupancy_risk: occupancyAnchor,
  },

  classifyIndustry: classifyOccupancy,
  stqAuthorityLimit: 35000,
  baseRateTable: {
    //                    <$10M   $10-50M  $50-250M  >$250M   (total insured value bands, reusing the revenue-band mechanism)
    habitational:      [ 14000,  34000,   78000,    170000],
    manufacturing:     [ 16000,  38000,   88000,    195000],
    warehouse:         [ 12000,  28000,   65000,    145000],
    retail:            [ 10000,  24000,   56000,    125000],
    general:           [ 8000,   19000,   45000,    100000],
  },

  demoScenarios: [
    {
      id: "sunridge-decline",
      label: "Sunridge Ridge Apartments (auto-decline)",
      expectedDecision: "Decline",
      submissionText: `Company: Sunridge Court Residential LLP
Industry: Habitational — 120-unit residential block
Employees: 8 (on-site management and maintenance)
Annual turnover: GBP 4.2M (rental income, total sum insured approximately GBP 22M)

Submission notes from broker:
Sunridge Court is a 1980s residential block in Tewkesbury, Gloucestershire GL20 5NX, sitting in
Environment Agency Flood Zone 3 at the confluence of the Severn and the Avon, with surface water
risk rated high. The block flooded to ground-floor level in 2007 and again in 2024; no flood
resilience measures have been installed since and no flood risk assessment has been produced.
External wall construction includes composite panel with an expanded polystyrene core to the
rear elevations. There is no automatic sprinkler protection despite the building being four
storeys of habitational occupancy over 4,600 sq m. An ARC-monitored fire alarm is in place. A
significant fire loss eight months ago affected one of the four cores; the damage remains
unrepaired with no reinstatement timeline confirmed by the freeholder. The fixed electrical
installation has not been inspected since the block was built 38 years ago and no EICR has been
produced. Requesting GBP 20M buildings sum insured on a reinstatement basis.`,
    },
    {
      id: "meridian-tower-accept",
      label: "Meridian Tower offices, Milton Keynes (clean Accept)",
      expectedDecision: "Accept",
      submissionText: `Company: Meridian Tower Offices LLP
Industry: General commercial office
Employees: N/A (single-tenant investment property)
Annual turnover: GBP 6.8M (rental income, total sum insured approximately GBP 45M)

Submission notes from broker:
Meridian Tower is a 12-storey reinforced-concrete and steel-frame office building in Milton
Keynes MK9 1BP — Environment Agency Flood Zone 1, no history of surface water flooding, and no
subsidence history on a gravel substrate. The building was fully refurbished six years ago to
current Building Regulations, including complete rewiring; the latest EICR is dated last year
with no C1 or C2 observations. Automatic sprinkler protection covers 100% of the building,
installed to LPC rules and LPS 1048 certificated, inspected quarterly. An ARC-monitored fire
alarm to BS 5839 is in place and tested monthly. The roof was replaced four years ago with a
30-year rated single-ply membrane. No property losses in the last ten years, including no escape
of water. Security includes 24/7 ARC-monitored access control and CCTV throughout the common
parts. Boiler plant was installed three years ago with a current inspection certificate.
Business continuity plan documented and reviewed annually with tenants. Requesting GBP 40M
buildings sum insured, reinstatement with Day One uplift, 24-month indemnity period.`,
    },
    {
      id: "gulfview-refer",
      label: "Severnview Distribution Centre (Refer)",
      expectedDecision: "Refer",
      submissionText: `Company: Severnview Distribution Ltd
Industry: Warehouse and logistics distribution
Employees: 65
Annual turnover: GBP 18M (total sum insured approximately GBP 30M)

Submission notes from broker:
Severnview operates a single warehouse and distribution facility at Avonmouth, Bristol BS11 8AZ,
in Environment Agency Flood Zone 3 with a tidal defence to its west and no site-specific flood
risk assessment. The building is precast concrete panel construction (favourable), approximately
16,700 sq m, with high-bay combustible racked storage across roughly 40% of the floor area.
Automatic sprinkler protection is installed and was last inspected 14 months ago, slightly
overdue against the annual cycle, and LPS 1048 certification has not been produced. Roof
condition was last formally inspected six years ago; the owner reports no known issues but has
not scheduled a follow-up. No flood resilience measures are installed and no flood emergency plan
exists. One prior loss two years ago — windstorm damage to a section of roofing, approximately
GBP 140K, fully reinstated with contractor documentation on file. An ARC-monitored fire alarm is
in place. Security is an ARC-monitored intruder alarm without on-site guarding. Requesting GBP
28M buildings sum insured, 12-month indemnity period.`,
    },
  ],
};
