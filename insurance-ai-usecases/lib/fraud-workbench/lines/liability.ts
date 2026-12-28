import { FraudLineConfig } from "@/lib/fraud-workbench/lines/types";
import { loadJsonFile } from "@/lib/fraud-workbench/rules";
import { matchScenariosGeneric } from "@/lib/fraud-workbench/utils/scenario-match";

export const liabilityLine: FraudLineConfig = {
  id: "liability",
  label: "Liability / Commercial",
  shortLabel: "Liability",
  accentColor: "#B91C1C",
  isFullyWired: true,

  entityTypes: [
    { key: "claimant_name", label: "Claimant name" },
    { key: "medical_provider", label: "Medical provider / clinic" },
    { key: "legal_rep_firm", label: "Legal representative / CMC" },
    { key: "employer", label: "Employer" },
    { key: "phone", label: "Phone number" },
    { key: "email", label: "Email address" },
    { key: "bank_account", label: "Bank account / sort code" },
  ],

  extractionPromptGuidance: `Liability/Commercial-specific guidance:
- entities: the claimant's full name, any medical provider/clinic named for treatment or a medical report, any legal representative or claims management company (CMC) instructed, the employer if this is an employer's liability claim, phone numbers, email addresses, and any bank account or sort code given for settlement. Use entity_type values exactly matching: claimant_name, medical_provider, legal_rep_firm, employer, phone, email, bank_account.
- incident_summary: a one-sentence description of how the injury/incident occurred, in the claimant's own framing.
- claimed_amount: the total amount being claimed (general damages + special damages/loss of earnings) if stated, else null.`,

  dimensions: {
    narrative_inconsistency: { label: "Narrative Inconsistency", weight: 0.16, description: "Contradictions between the claimant's account, any witness statements, and the physical scene/CCTV where available" },
    timing_anomaly: { label: "Timing Anomaly", weight: 0.13, description: "Incident reported long after it allegedly occurred, or clustering with other claims from the same location/employer in a short window" },
    documentation_gaps: { label: "Documentation Gaps", weight: 0.14, description: "No accident book entry, no contemporaneous incident report, or a medical report produced by a provider with no direct examination record" },
    financial_motive: { label: "Financial Motive", weight: 0.11, description: "Evidence of financial distress, a recent redundancy notice pre-dating an employer's liability claim, or claimed loss of earnings inconsistent with employment records" },
    behavioural_red_flags: { label: "Behavioural Red Flags", weight: 0.24, description: "Claimant instructed a claims management company before any medical treatment, refuses an independent medical examination, or the injury described is disproportionate to the mechanism of injury" },
    network_risk: { label: "Network Risk", weight: 0.22, description: "Shared medical provider, legal representative, or employer with other claims suggesting a referral-mill or collusive ring" },
  },

  loadScenarioLibrary: () => loadJsonFile("liability/fraud_scenarios.json"),
  matchScenarios: matchScenariosGeneric,
  loadGoldTestSet: () => loadJsonFile("liability/gold_test_set.json"),

  demoScenarios: [
    {
      id: "liability-slip-fall-staged",
      label: "Staged slip-and-fall (referral mill)",
      narrative: `Claimant Marcus Webb alleges he slipped on a wet floor at Greenfield Supermarket on 3 May with no wet-floor sign displayed, sustaining a back injury. No accident book entry was made at the time; the claim was first notified six weeks later, by a claims management company, "FastClaim Solutions," rather than by the claimant directly. The claimant attended a medical assessment at "Redcross Physio Clinic" the same week the CMC took instruction, and the medical report describes ongoing severe pain but records no objective clinical findings. Store CCTV retention had already lapsed by the time it was requested. Claimant's phone number 07700 900234 appears identically on two other slip-and-fall claims against unrelated retailers filed by the same CMC and clinic in the preceding four months.`,
    },
    {
      id: "liability-genuine-workplace",
      label: "Genuine workplace injury",
      narrative: `Claimant Elena Kowalski, a warehouse operative at Briggs Logistics, sustained a crush injury to her hand when a pallet shifted during unloading on 11 June. The incident was recorded in the site accident book within the hour, witnessed by two colleagues whose statements are consistent with each other and with the claimant's account. She was taken by ambulance to A&E the same day, and hospital records confirm a fractured metacarpal consistent with the described mechanism. Briggs Logistics' own RIDDOR report was filed within the statutory timeframe. Claimant has not instructed a CMC and is dealing with the claim directly through her union representative; loss of earnings claimed matches her payslips exactly.`,
    },
    {
      id: "liability-phantom-employee",
      label: "Phantom employee injury claim",
      narrative: `A claim is submitted alleging an employee, name given as "Robert Chen," sustained a back injury while lifting stock at a small retail unit on 20 August. HMRC PAYE records provided by the employer show no record of a Robert Chen employed at that business in the relevant tax year, and the employer's own staff rota for the claimed date does not list him as scheduled to work. The medical report was produced by a clinic that also appears on two unrelated liability claims in the same postcode within the last year, each represented by the same legal firm. The employer has been unable to produce any onboarding paperwork, right-to-work check, or payslip for the claimant. Phone number on file for the claimant is unreachable and unregistered.`,
    },
  ],
};
