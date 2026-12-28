import { LineConfig } from "@/lib/underwriting-workbench/lines/types";
import { loadTextFile } from "@/lib/underwriting-workbench/rules";

// Config stub — guidelines and dimensions are illustrative placeholders,
// not calibrated underwriting judgment. No evidence corpus yet (unlike
// Cyber/Property), so Agent 2 is skipped entirely for this line.
export const casualtyLine: LineConfig = {
  id: "casualty",
  label: "General Casualty",
  shortLabel: "Casualty",
  accentColor: "#7C3AED",
  isFullyWired: false,

  extractionPromptGuidance: `General casualty-specific guidance:
- key_facts: primary operations description, subcontractor usage, fleet/vehicle exposure, annual payroll, and geographic operating footprint.
- risk_factors_present / absent / unknown: control names such as "documented safety program", "OSHA compliance plan", "subcontractor COI tracking", "contractual risk transfer (additional insured/indemnification)".`,

  evidencePanelLabel: "Loss Trend Match (not yet wired)",

  dimensions: {
    operational_risk: { label: "Operational Risk", weight: 0.3, maxPriceLoad: 0.5 },
    liability_loss_history: { label: "Liability Loss History", weight: 0.25, maxPriceLoad: 0.4 },
    contractual_risk_transfer: { label: "Contractual Risk Transfer", weight: 0.2, maxPriceLoad: 0.3 },
    industry_class_hazard: { label: "Industry Class Hazard", weight: 0.15, maxPriceLoad: 0.3 },
    safety_program_maturity: { label: "Safety Program Maturity", weight: 0.1, maxPriceLoad: 0.2 },
  },
  loadAppetiteGuidelines: () => loadTextFile("casualty/appetite_guidelines.txt"),

  classifyIndustry: () => "general",
  baseRateTable: {
    general: [7000, 17000, 40000, 90000],
  },

  demoScenarios: [
    {
      id: "casualty-placeholder",
      label: "Ferro Steel Fabricators (placeholder)",
      expectedDecision: "Refer",
      submissionText: `Company: Ferro Steel Fabricators Inc
Industry: Structural steel fabrication and erection contractor
Employees: 140
Annual revenue: $32M

Submission notes from broker:
Ferro Steel operates a fabrication shop and provides on-site erection crews for commercial
construction projects across three states. A documented safety program exists but has not been
reviewed or updated in the last 3 years. The company uses subcontractors for approximately 20% of
erection work; subcontractor certificates of insurance are collected but not systematically
tracked for expiration. Contracts typically include indemnification and additional-insured
requirements, though enforcement is inconsistent on smaller projects. Fleet includes 12
company-owned vehicles. One prior liability loss 2 years ago — a jobsite injury claim settled for
$180K — with a documented corrective action (updated fall-protection protocol) implemented
afterward. No OSHA citations in the last 3 years. Requesting $2M/$4M general liability limits.`,
    },
  ],
};
