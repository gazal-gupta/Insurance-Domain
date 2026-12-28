import { LineConfig } from "@/lib/underwriting-workbench/lines/types";
import { loadTextFile } from "@/lib/underwriting-workbench/rules";

// Config stub — represents a generic bespoke/specialty class (e.g.
// management liability, product recall), not a real specialty underwriting
// guide.
export const specialtyLine: LineConfig = {
  id: "specialty",
  label: "Specialty Lines",
  shortLabel: "Specialty",
  accentColor: "#DB2777",
  isFullyWired: false,

  extractionPromptGuidance: `Specialty lines-specific guidance:
- key_facts: the specific specialty class being requested (e.g. management liability, product recall, kidnap & ransom), unique wording or coverage requests, and any bespoke terms proposed by the broker.
- risk_factors_present / absent / unknown: control names such as "wording reviewed against approved library", "full claims history disclosed", "third-party verification completed".`,

  evidencePanelLabel: "Wording Library Match (not yet wired)",

  dimensions: {
    program_fit: { label: "Program Fit", weight: 0.3, maxPriceLoad: 0.5 },
    disclosure_quality: { label: "Disclosure Quality", weight: 0.25, maxPriceLoad: 0.45 },
    loss_history: { label: "Loss History", weight: 0.2, maxPriceLoad: 0.35 },
    wording_complexity: { label: "Wording Complexity", weight: 0.15, maxPriceLoad: 0.25 },
    counterparty_reputational_risk: { label: "Counterparty / Reputational Risk", weight: 0.1, maxPriceLoad: 0.2 },
  },
  loadAppetiteGuidelines: () => loadTextFile("specialty/appetite_guidelines.txt"),

  classifyIndustry: () => "general",
  baseRateTable: {
    general: [9000, 21000, 48000, 108000],
  },

  demoScenarios: [
    {
      id: "specialty-placeholder",
      label: "Northgate Consumer Products (placeholder)",
      expectedDecision: "Accept",
      submissionText: `Company: Northgate Consumer Products Inc
Industry: Consumer packaged goods manufacturer — product recall coverage requested
Employees: 320
Annual revenue: $210M

Submission notes from broker:
Northgate is requesting product recall coverage for its consumer packaged goods manufacturing
operation. The requested wording aligns closely with the specialty program's approved wording
library with no material amendments proposed. Full claims and incident history for the last 5
years has been disclosed, including one voluntary precautionary recall 3 years ago (no
confirmed product defect, proactive labeling correction) that did not result in a claim payment.
Third-party verification of the disclosed information has been completed with no discrepancies
identified. No management or reputational concerns identified for the company or its leadership.
Requesting a $10M product recall limit.`,
    },
  ],
};
