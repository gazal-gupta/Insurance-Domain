import { LineConfig, ExtractionOutput, MatchedEvidence } from "@/lib/underwriting-workbench/lines/types";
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
  const hasUnrepairedLoss = extraction.prior_losses.some((l) => l.remediated === false);
  if (hasUnrepairedLoss && !triggeredAdRules.includes("AD-2")) {
    return [...triggeredAdRules, "AD-2"];
  }
  return triggeredAdRules;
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
- REQUIRED: always include one key_fact with label exactly "Property location" and value set to the city and state/region mentioned in the text (e.g. value "Malibu, California"). This is mandatory even if it means duplicating information from elsewhere in the text — it is the only way the catastrophe/hazard-zone matching step can work. If no location is stated at all, use value "Not stated".
- Other key_facts: construction type, building age, roof age/condition, square footage, number of stories, protection systems (sprinklers, fire alarm, security).
- risk_factors_present / absent / unknown: control names such as "automatic sprinkler system", "central-station fire alarm", "updated electrical (within 25 years)", "defensible space clearance", "flood insurance", "elevation certificate", "security monitoring", "boiler inspection current".`,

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
      submissionText: `Company: Sunridge Ridge Apartments LLC
Industry: Habitational — 120-unit apartment complex
Employees: 8 (on-site management and maintenance)
Annual revenue: $4.2M (rental income, total insured value approximately $22M)

Submission notes from broker:
Sunridge Ridge is a wood-frame apartment complex located in the hills above Malibu, California,
in a CAL FIRE Very High Fire Hazard Severity Zone rated Extreme for wildfire exposure. The
property has no defensible space clearance — vegetation grows directly against several building
exteriors — and the roofing is original wood shake, not fire-resistant. There is no automatic
sprinkler system installed despite the building being a 4-story habitational occupancy over
50,000 sq ft. A central-station monitored fire alarm is in place. The property suffered a
significant fire loss 8 months ago affecting one of the four residential buildings; the damage
remains unrepaired with no restoration timeline confirmed by ownership. Electrical systems have
not been updated since the buildings were constructed 38 years ago and no recent electrical
inspection has been conducted. Requesting $20M building limits.`,
    },
    {
      id: "meridian-tower-accept",
      label: "Meridian Tower Office Park (clean Accept)",
      expectedDecision: "Accept",
      submissionText: `Company: Meridian Tower Office Park LP
Industry: General commercial office
Employees: N/A (single-tenant investment property)
Annual revenue: $6.8M (rental income, total insured value approximately $45M)

Submission notes from broker:
Meridian Tower is a 12-story reinforced-concrete and steel-frame office building located in
Columbus, Ohio — a low-catastrophe interior region with no material wildfire, flood, hurricane,
or earthquake exposure. The building was fully renovated 6 years ago to current code, including
a full electrical system replacement. An automatic sprinkler system covers 100% of the building
and is inspected quarterly. A central-station monitored fire alarm is in place and tested monthly.
Roof was replaced 4 years ago with a 30-year rated membrane system. No prior property losses in
the last 10 years. Security includes 24/7 monitored access control and CCTV coverage of all
common areas. Boiler equipment was installed 3 years ago and has a current inspection
certificate. Business continuity plan is documented and reviewed annually with tenants.
Requesting $40M building limits.`,
    },
    {
      id: "gulfview-refer",
      label: "Gulfview Distribution Center (Refer)",
      expectedDecision: "Refer",
      submissionText: `Company: Gulfview Distribution Center Inc
Industry: Warehouse and logistics distribution
Employees: 65
Annual revenue: $18M (total insured value approximately $30M)

Submission notes from broker:
Gulfview operates a single warehouse/distribution facility near Houston, Texas, in a FEMA Flood
Zone A area with undetermined base flood elevation, and within a NOAA hurricane-prone Gulf Coast
county. The building is tilt-up concrete construction (favorable), approximately 180,000 sq ft,
with high-piled combustible storage racking in roughly 40% of the floor area. An automatic
sprinkler system is installed and was inspected 14 months ago (slightly overdue for the annual
inspection cycle). Roof condition was last formally inspected 6 years ago; ownership reports no
known issues but has not scheduled a follow-up inspection given the hurricane exposure. The
facility does not currently carry flood insurance and has not obtained an elevation certificate.
One prior loss 2 years ago — wind damage to a section of roofing, approximately $140K, fully
repaired with contractor documentation on file. Central-station fire alarm is in place. Security
is a monitored alarm system without on-site guard coverage. Requesting $28M building limits.`,
    },
  ],
};
