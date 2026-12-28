import { LineConfig } from "@/lib/underwriting-workbench/lines/types";
import { loadTextFile } from "@/lib/underwriting-workbench/rules";

// Config stub — represents a generic Lloyd's delegated-authority binder
// appetite, not a real syndicate's class of business underwriting guide.
export const lloydsSyndicateLine: LineConfig = {
  id: "lloyds_syndicate",
  label: "Lloyd's Syndicate (Delegated Authority)",
  shortLabel: "Lloyd's",
  accentColor: "#B91C1C",
  isFullyWired: false,

  extractionPromptGuidance: `Lloyd's delegated-authority-specific guidance:
- key_facts: class of business under the binder, risk domicile/jurisdiction, requested limit and any aggregation with existing bound risks, and beneficial ownership structure.
- risk_factors_present / absent / unknown: control names such as "sanctions and PEP screening documented", "risk within registered class of business", "aggregate exposure within binder capacity".`,

  evidencePanelLabel: "Binder Aggregation Match (not yet wired)",

  dimensions: {
    binder_compliance: { label: "Binder Compliance", weight: 0.25, maxPriceLoad: 0.4 },
    aggregation_capacity_risk: { label: "Aggregation / Capacity Risk", weight: 0.25, maxPriceLoad: 0.45 },
    loss_history: { label: "Loss History", weight: 0.2, maxPriceLoad: 0.35 },
    jurisdiction_sanctions_risk: { label: "Jurisdiction / Sanctions Risk", weight: 0.2, maxPriceLoad: 0.5 },
    wording_coverage_fit: { label: "Wording & Coverage Fit", weight: 0.1, maxPriceLoad: 0.2 },
  },
  loadAppetiteGuidelines: () => loadTextFile("lloyds_syndicate/appetite_guidelines.txt"),

  classifyIndustry: () => "general",
  baseRateTable: {
    general: [11000, 26000, 60000, 135000],
  },

  demoScenarios: [
    {
      id: "lloyds-placeholder",
      label: "Aegis Marine Cargo Binder (placeholder)",
      expectedDecision: "Accept",
      submissionText: `Company: Aegis Marine Cargo Ltd
Industry: Marine cargo binder — general commodities, non-hazardous
Employees: N/A (binder risk, corporate cargo owner)
Annual revenue: $60M (annual cargo throughput value)

Submission notes from broker:
Aegis Marine Cargo is a UK-domiciled commodities trading business seeking cargo cover under the
syndicate's marine cargo binder for non-hazardous general commodities shipments. Sanctions and PEP
screening has been completed and documented for the company and its beneficial owners, with no
matches identified. The risk falls squarely within the binder's registered class of business
(general cargo, non-hazardous). Requested per-shipment limit is within the binder's delegated
authority threshold, and aggregate exposure across all bound risks under this binder remains
within the agreed capacity. No prior cargo losses in the last 5 years. Wording requested is the
syndicate's standard marine cargo clause set with no material amendments. Requesting a $5M
per-conveyance limit.`,
    },
  ],
};
