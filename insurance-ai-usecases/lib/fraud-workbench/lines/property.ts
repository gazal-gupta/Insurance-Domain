import { FraudLineConfig } from "@/lib/fraud-workbench/lines/types";
import { loadJsonFile } from "@/lib/fraud-workbench/rules";
import { matchScenariosGeneric } from "@/lib/fraud-workbench/utils/scenario-match";

export const propertyLine: FraudLineConfig = {
  id: "property",
  label: "Property",
  shortLabel: "Property",
  accentColor: "#B91C1C",
  isFullyWired: true,

  entityTypes: [
    { key: "property_address", label: "Property address" },
    { key: "contractor_name", label: "Contractor / builder" },
    { key: "loss_adjuster", label: "Loss adjuster referenced" },
    { key: "phone", label: "Phone number" },
    { key: "email", label: "Email address" },
    { key: "bank_account", label: "Bank account / sort code" },
  ],

  extractionPromptGuidance: `Property-specific guidance:
- entities: the property address, any contractor/builder named for repairs or a prior quote, a loss adjuster if one is named, phone numbers, email addresses, and bank account/sort code details if payment redirection is mentioned. Use entity_type values exactly matching: property_address, contractor_name, loss_adjuster, phone, email, bank_account.
- incident_summary: a one-sentence description of the loss (fire, water damage, storm, theft) in the claimant's own framing.
- claimed_amount: the total claimed amount if stated (contents + buildings), else null.`,

  dimensions: {
    narrative_inconsistency: { label: "Narrative Inconsistency", weight: 0.16, description: "Contradictions between the claimant's account and the physical evidence of the loss" },
    timing_anomaly: { label: "Timing Anomaly", weight: 0.14, description: "Loss occurring shortly after policy inception, a sum-insured increase, or a lapsed renewal being reinstated" },
    documentation_gaps: { label: "Documentation Gaps", weight: 0.24, description: "Missing receipts/valuations for contents claimed, no fire/police report for an incident that would normally generate one, or contractor invoices lacking itemisation" },
    financial_motive: { label: "Financial Motive", weight: 0.22, description: "Evidence of financial distress, a property recently listed for sale, over-insurance relative to rebuild cost, or invoice amounts inflated well above local market rates" },
    behavioural_red_flags: { label: "Behavioural Red Flags", weight: 0.11, description: "Claimant pressuring for a cash settlement direct to a contractor's account, refusing loss adjuster access, or being unusually familiar with policy wording/limits" },
    network_risk: { label: "Network Risk", weight: 0.13, description: "Shared contractor, address, or bank account with other property claims suggesting an organised inflation ring" },
  },

  loadScenarioLibrary: () => loadJsonFile("property/fraud_scenarios.json"),
  matchScenarios: matchScenariosGeneric,
  loadGoldTestSet: () => loadJsonFile("property/gold_test_set.json"),

  demoScenarios: [
    {
      id: "property-invoice-inflation",
      label: "Renovation invoice inflation",
      narrative: `Claimant reports a kitchen fire at 22 Hazelwood Drive, Reading, on 9 January, caused by an unattended chip pan. The claimant has submitted a single-page invoice from "Premier Restoration Ltd" for GBP 34,000 covering "full kitchen and adjoining room refurbishment," with no itemised breakdown of labour versus materials. Photographs show fire damage limited to the kitchen ceiling and one wall; the adjoining lounge shows no smoke or heat damage but is included in the invoice as "smoke remediation." The claimant asked twice within the first week whether payment could be made "directly to the contractor's account to speed things up" rather than following the normal loss-adjuster-approved payment route. Contractor phone number given as 07700 900789.`,
    },
    {
      id: "property-genuine-storm",
      label: "Genuine storm damage claim",
      narrative: `Claimant reports roof tile damage and a fallen chimney stack at 8 Millbrook Terrace, Bristol, following the named storm event of 21 October, which is independently confirmed by Met Office severe weather records for that postcode on that date. Photographs taken the following morning show tiles scattered across the garden consistent with wind uplift, and the claimant reported the loss to the insurer within 48 hours. A structural engineer's report has been obtained recommending chimney rebuild, and the claimant has provided three like-for-like contractor quotes ranging GBP 4,100-4,600, all itemised. The claimant readily agreed to a loss adjuster site visit and has made no request for cash settlement.`,
    },
    {
      id: "property-preexisting-damage",
      label: "Pre-existing damage claimed as new (arson-adjacent)",
      narrative: `Claimant reports a fire at a rental property, 5 Foundry Court, Leeds, four days after increasing the buildings sum insured by GBP 40,000 via a mid-term adjustment. The property had been listed for sale two months prior at a price below current market rebuild cost, with the listing withdrawn the week before the fire. Fire investigators note the point of origin is consistent with an accelerant near the electrical consumer unit, but the claimant's account describes an electrical fault starting in a different room. No contents receipts have been provided for GBP 9,000 of claimed contents losses. The claimant has been difficult to reach by phone and has changed the described cause of the fire twice in written correspondence.`,
    },
  ],
};
