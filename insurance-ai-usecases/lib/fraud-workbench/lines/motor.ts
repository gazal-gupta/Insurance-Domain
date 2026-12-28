import { FraudLineConfig } from "@/lib/fraud-workbench/lines/types";
import { loadJsonFile } from "@/lib/fraud-workbench/rules";
import { matchScenariosGeneric } from "@/lib/fraud-workbench/utils/scenario-match";

export const motorLine: FraudLineConfig = {
  id: "motor",
  label: "Motor",
  shortLabel: "Motor",
  accentColor: "#B91C1C",
  isFullyWired: true,

  entityTypes: [
    { key: "vehicle_reg", label: "Vehicle registration" },
    { key: "phone", label: "Phone number" },
    { key: "email", label: "Email address" },
    { key: "repairer_name", label: "Repairer / garage" },
    { key: "claimant_address", label: "Claimant address" },
    { key: "bank_account", label: "Bank account / sort code" },
    { key: "witness_name", label: "Witness name" },
  ],

  extractionPromptGuidance: `Motor-specific guidance:
- entities: every vehicle registration mentioned (claimant's and any third party), phone numbers, email addresses, the repairer/garage name if a repair estimate is referenced, the claimant's address, any bank account or sort code given for settlement, and any witness names. Use entity_type values exactly matching: vehicle_reg, phone, email, repairer_name, claimant_address, bank_account, witness_name.
- incident_summary: a one-sentence description of how the collision/loss occurred, in the claimant's own framing.
- claimed_amount: the total amount being claimed if stated (repair estimate + any injury/PI claim), else null.`,

  dimensions: {
    narrative_inconsistency: { label: "Narrative Inconsistency", weight: 0.18, description: "Contradictions or implausible sequencing within the claimant's own account of the collision" },
    timing_anomaly: { label: "Timing Anomaly", weight: 0.22, description: "Suspicious timing — e.g. policy inception shortly before loss, late reporting, incident falling exactly at a convenient time (end of month, just after a lapse)" },
    documentation_gaps: { label: "Documentation Gaps", weight: 0.13, description: "Missing or inconsistent police report, repair estimate, or photographic evidence for the claimed damage" },
    financial_motive: { label: "Financial Motive", weight: 0.12, description: "Evidence of financial distress, an over-insured or already-damaged vehicle, or a repair estimate disproportionate to the described damage" },
    behavioural_red_flags: { label: "Behavioural Red Flags", weight: 0.15, description: "Claimant behaviour such as pressuring for cash settlement, refusing an independent engineer inspection, or using a solicitor/claims management company from first contact" },
    network_risk: { label: "Network Risk", weight: 0.20, description: "Shared entities (repairer, phone, address, passengers) with other claims suggesting an organised ring" },
  },

  loadScenarioLibrary: () => loadJsonFile("motor/fraud_scenarios.json"),
  matchScenarios: matchScenariosGeneric,
  loadGoldTestSet: () => loadJsonFile("motor/gold_test_set.json"),

  demoScenarios: [
    {
      id: "motor-staged-collision",
      label: "Staged rear-end collision (ring)",
      narrative: `Claimant John Aldridge reports that on 14 March his vehicle, registration LM19 KPX, was rear-ended at a roundabout by a van whose driver immediately admitted fault and left the scene without exchanging full details, saying only "call my garage, Redline Repairs will sort it." Two rear-seat passengers, both unrelated to the claimant by his account, are claiming whiplash injuries. The policy incepted eleven days before the incident. Claimant's phone number is 07700 900123. He is pushing hard for a cash settlement "to avoid the hassle of a garage" and has already obtained a repair quote from Redline Repairs for GBP 4,850, quoting damage that photos show is limited to light rear bumper scuffing. Claimant address given as 14 Barton Close, Luton.`,
    },
    {
      id: "motor-genuine-multi-car",
      label: "Genuine multi-vehicle pile-up",
      narrative: `Claimant Priya Nasser reports a five-vehicle collision on the M1 during heavy fog on 2 February, caused by a lorry braking suddenly ahead of her. Police attended the scene and a full incident report (ref GX-2291) was filed; the claimant's dashcam footage has been uploaded and clearly shows the chain-reaction braking. Her vehicle, registration YD68 CRM, sustained front and rear damage consistent with being sandwiched between two other cars; repair estimate of GBP 6,200 from a Volkswagen main dealer aligns with the described damage. Policy has been continuously held for six years with no prior claims. Claimant has been cooperative, agreed readily to an independent engineer inspection, and is not seeking a cash settlement.`,
    },
    {
      id: "motor-cloned-vin-writeoff",
      label: "Cloned VIN / phantom vehicle write-off",
      narrative: `Claimant reports his vehicle, registration NX15 GHT, was stolen from outside his home overnight and later found burnt out on wasteland, three days after the fully comprehensive policy's mid-term adjustment increased the sum insured to GBP 18,000. The claimant cannot produce a service history or MOT certificate for the vehicle and has been slow to provide the V5 logbook, giving different explanations each time it's requested. The VIN on file does not match DVLA records for that registration. No CCTV or witness to the theft has been identified. Claimant's phone number 07700 900456 also appears on a claim filed eight months ago under a different name at the same address.`,
    },
  ],
};
