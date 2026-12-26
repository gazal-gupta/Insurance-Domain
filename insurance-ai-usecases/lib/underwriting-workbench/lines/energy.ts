import { LineConfig } from "@/lib/underwriting-workbench/lines/types";
import { loadTextFile } from "@/lib/underwriting-workbench/rules";

// Config stub — guidelines and dimensions are illustrative placeholders,
// not calibrated against real energy-sector underwriting judgment.
export const energyLine: LineConfig = {
  id: "energy",
  label: "Energy & Power",
  shortLabel: "Energy",
  accentColor: "#059669",
  isFullyWired: false,

  extractionPromptGuidance: `Energy & power-specific guidance:
- key_facts: operation type (upstream/midstream/downstream/power generation), asset age, single-site revenue concentration, and maximum foreseeable loss (MFL) estimate if stated.
- risk_factors_present / absent / unknown: control names such as "process safety management program", "documented MFL estimate", "recent regulatory inspection", "business interruption plan".`,

  evidencePanelLabel: "Regulatory & Incident Database Match (not yet wired)",

  dimensions: {
    process_safety: { label: "Process Safety", weight: 0.3, maxPriceLoad: 0.55 },
    business_interruption_exposure: { label: "Business Interruption Exposure", weight: 0.25, maxPriceLoad: 0.45 },
    environmental_regulatory_risk: { label: "Environmental / Regulatory Risk", weight: 0.2, maxPriceLoad: 0.5 },
    loss_history: { label: "Loss History", weight: 0.15, maxPriceLoad: 0.35 },
    asset_age_maintenance: { label: "Asset Age & Maintenance", weight: 0.1, maxPriceLoad: 0.25 },
  },
  loadAppetiteGuidelines: () => loadTextFile("energy/appetite_guidelines.txt"),

  classifyIndustry: () => "general",
  baseRateTable: {
    general: [25000, 58000, 130000, 290000],
  },

  demoScenarios: [
    {
      id: "energy-placeholder",
      label: "Prairie Midstream Pipeline Co (placeholder)",
      expectedDecision: "Refer",
      submissionText: `Company: Prairie Midstream Pipeline Co
Industry: Midstream natural gas gathering and processing
Employees: 210
Annual revenue: $140M

Submission notes from broker:
Prairie Midstream operates a natural gas gathering pipeline network and a single processing
facility in the central plains. A process safety management program is documented and covers the
processing facility, though the last full PSM audit was 4 years ago (overdue for the typical
3-year cycle). Business interruption exposure is significant given the single-site processing
concentration; a maximum foreseeable loss estimate of $85M has been documented by an independent
engineering firm. No active regulatory enforcement actions; one minor EPA notice of violation 3
years ago was resolved with a documented corrective action plan. One prior property loss —
equipment failure resulting in a 6-week processing outage — occurred 4 years ago, approximately
$650K, fully resolved. Core processing equipment is approximately 18 years old with a documented
preventive maintenance program. Requesting $75M property and business interruption limits.`,
    },
  ],
};
