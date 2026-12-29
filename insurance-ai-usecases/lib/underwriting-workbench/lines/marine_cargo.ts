import { LineConfig, ExtractionOutput } from "@/lib/underwriting-workbench/lines/types";
import { lossHistoryAnchor, protectionAnchor, catExposureAnchor, cargoCommodityAnchor, cargoTransitAnchor } from "@/lib/underwriting-workbench/agents/anchored-scores";
import { loadTextFile } from "@/lib/underwriting-workbench/rules";

// AD-2 has a structured precondition — two theft losses over £100k in three
// years — and a model reading a loss run applies it inconsistently. Code
// decides it both ways from the extracted losses, as property does for AD-4.
function sanitizeAdRules(extraction: ExtractionOutput, triggered: string[]): string[] {
  let rules = [...triggered];
  const cutoff = new Date();
  cutoff.setFullYear(cutoff.getFullYear() - 3);
  const thefts = extraction.prior_losses.filter((l) => {
    if ((l.amount_usd ?? 0) <= 100_000) return false;
    if (!/theft|stolen|hijack/i.test(l.description ?? "")) return false;
    if (!l.date) return true;
    const d = new Date(l.date);
    return Number.isNaN(d.getTime()) ? true : d >= cutoff;
  }).length;
  if (thefts >= 2 && !rules.includes("AD-2")) rules.push("AD-2");
  if (thefts < 2) rules = rules.filter((r) => r !== "AD-2");
  return rules;
}

/** Commodity class from the insured's trade, for the base rate. */
function classifyCommodity(industry: string | null): string {
  const t = (industry ?? "").toLowerCase();
  if (/electronic|mobile|phone|computer|laptop|semiconductor/.test(t)) return "electronics";
  if (/pharma|medic|alcohol|spirit|wine|tobacco|cosmetic|designer/.test(t)) return "high_value";
  if (/food|perishable|chilled|frozen|fresh|produce/.test(t)) return "perishable";
  if (/machinery|engineering|steel|metal|industrial/.test(t)) return "machinery";
  return "general";
}

export const marineCargoLine: LineConfig = {
  id: "marine_cargo",
  label: "Marine Cargo",
  shortLabel: "Cargo",
  accentColor: "#0E7490",
  isFullyWired: true,

  extractionPromptGuidance: `Marine cargo and stock-throughput guidance:
- key_facts: the goods (commodity) and how they are packed, the conveyances used (sea, air, road, rail), the main trade lanes with origin, destination and routing, annual sendings or turnover in transit, the maximum value in any one conveyance, Incoterms, stock locations and the most held at each, security on road transits (tracking, alarms, secure parking), temperature control.
- risk_factors_present / absent / unknown: control names such as "tracked vehicles with approved alarm and immobiliser", "no unattended overnight parking", "ARC-monitored intruder alarm at stock locations", "containerised or crated packing", "temperature monitoring with alarm", "per-conveyance limit stated for every lane".
- This is a UK and European book. Name a country a lane passes through exactly as the documents do; sanctions screening reads those names.`,

  evidencePanelLabel: "No reference corpus for cargo yet",

  dimensions: {
    commodity_risk: { label: "Commodity Risk", weight: 0.25, maxPriceLoad: 0.5 },
    transit_exposure: { label: "Transit Exposure", weight: 0.25, maxPriceLoad: 0.5 },
    stock_accumulation: { label: "Stock Accumulation", weight: 0.2, maxPriceLoad: 0.4 },
    warehouse_protection: { label: "Warehouse Protection", weight: 0.1, maxPriceLoad: 0.2 },
    loss_history: { label: "Loss History", weight: 0.2, maxPriceLoad: 0.4 },
  },
  loadAppetiteGuidelines: () => loadTextFile("marine_cargo/appetite_guidelines.txt"),
  sanitizeAdRules,
  // Every cargo dimension a parsed document answers is arithmetic: goods and
  // packing and conveyance limits from the declaration, stock in flood-exposed
  // regions and sprinklers from the stock schedule, losses from the loss run.
  scoreAnchors: {
    commodity_risk: cargoCommodityAnchor,
    transit_exposure: cargoTransitAnchor,
    stock_accumulation: catExposureAnchor,
    warehouse_protection: protectionAnchor,
    loss_history: lossHistoryAnchor,
  },

  classifyIndustry: classifyCommodity,
  stqAuthorityLimit: 30000,
  baseRateTable: {
    //               <£10M   £10-50M  £50-250M  >£250M   (annual turnover bands)
    electronics: [11000, 30000, 78000, 180000],
    high_value: [10000, 27000, 70000, 160000],
    perishable: [8000, 22000, 56000, 130000],
    machinery: [6000, 16000, 42000, 100000],
    general: [5000, 14000, 36000, 85000],
  },

  demoScenarios: [
    {
      id: "harbour-homewares-accept",
      label: "Harbour Homewares (clean cargo Accept)",
      expectedDecision: "Accept",
      submissionText: `Company: Harbour Homewares Ltd
Industry: Importer and distributor of furniture and homewares
Annual turnover: GBP 38M

Broker notes: imports furniture and homewares in 40ft containers from Vietnam and China to
Felixstowe and Southampton, then by road to two UK warehouses. Every lane states a maximum any one
conveyance; the largest is GBP 1.2M by sea. Goods are crated or palletised and shrink-wrapped.
Warehouses at Daventry and Doncaster are sprinklered and ARC monitored. No cargo losses in five
years apart from one shortage claim of GBP 8,400, settled.`,
    },
  ],
};
