/**
 * Generates SUB-2026-0002 — the straightforward submission.
 *
 *   npm run make:stq-pack
 *
 * Blueprint Scenario A: complete, within appetite, low complexity, accelerated
 * path. Pack 0001 is deliberately messy and proves the engine finds what is
 * wrong; this pack proves it recognises when nothing is. Without it the
 * straight-through rate — the number the capacity story rests on — reads 0%
 * on every run ever made, because the only pack ever run could never qualify.
 *
 * Everything here is designed to pass, and each choice says which rule it is
 * passing: three Midlands locations (one region, no catastrophe exposure), all
 * sprinklered to LPC rules, concrete and steel rather than composite panel, a
 * nil loss run stated by the broker, a survey with nothing outstanding,
 * revenue under the lowest rating band so the indicative premium sits inside
 * the delegated auto-quote authority, and a requested limit well under the
 * coverage-complexity threshold.
 *
 * **A UK submission, in UK terms.** Sums insured rather than TIV, a Day One
 * reinstatement basis, a stated BI indemnity period, an ABI trade code,
 * sprinklers certificated to LPS 1048, and an Environment Agency flood zone
 * rather than a FEMA one. The previous version of this pack was three sites in
 * Ohio and Indiana carrying a British insured's name — which is the first
 * thing a UK underwriter would have noticed and the last thing they would have
 * forgotten.
 *
 * Entirely synthetic. The insured, broker, addresses and figures are invented.
 */

import fs from "node:fs";
import path from "node:path";
import * as XLSX from "xlsx";
import { buildSovWorkbook, buildLossRunWorkbook, type PackLocation } from "./lib/stq-pack";

const OUT_DIR = path.join("data", "underwriting-workbench", "submissions", "SUB-2026-0002");
const INSURED = "Brackenfield Distribution Ltd";
const BROKER = "Calderwood Commercial Insurance Brokers";
const M = 1_000_000;

// All three in the Midlands: one region, and none of them in a flood-exposed
// one. A clean pack must not trip the concentration view it exists to be the
// control for.
const LOCATIONS: PackLocation[] = [
  { ref: "LOC001", address: "Unit 4, Swift Valley Industrial Estate", city: "Rugby", state: "Warwickshire", postcode: "CV21 1QH", country: "United Kingdom", occupancy: "Distribution Warehouse", construction: "Steel frame, brick and block elevations", yearBuilt: 2016, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 3.2 * M },
  { ref: "LOC002", address: "Brampton Way, Brackmills Industrial Estate", city: "Northampton", state: "Northamptonshire", postcode: "NN4 7BG", country: "United Kingdom", occupancy: "Warehouse and Distribution", construction: "Steel frame, insulated metal cladding (mineral wool core)", yearBuilt: 2019, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 2.6 * M },
  { ref: "LOC003", address: "Second Floor, Bermuda House, St Davids Way", city: "Nuneaton", state: "Warwickshire", postcode: "CV10 7SD", country: "United Kingdom", occupancy: "Offices (ancillary to warehousing)", construction: "Reinforced concrete frame", yearBuilt: 2014, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 1.4 * M },
];
const TOTAL_TIV = LOCATIONS.reduce((s, l) => s + l.tiv, 0); // 7,200,000 — the summary declares exactly this

const BROKER_EMAIL = `From: jane.holloway@calderwoodbrokers.co.uk
To: property.underwriting@sampleinsurer.co.uk
Subject: New Business Submission - ${INSURED} - 01 January 2027

Hi Underwriting Team,

Please find attached our new business submission for ${INSURED}, a
regional distribution business operating three owned sites across
Warwickshire and Northamptonshire. The business receives packaged consumer
goods from national manufacturers, holds short-term stock, and distributes
onward to regional retail customers under long-term contracts with two
national grocery chains. The Nuneaton site also houses the head office and
a small ancillary office function.

Requested inception: 01 January 2027
Quote deadline: 15 November 2026
Total sum insured: GBP 7,200,000 (declared value, Day One uplift 15%)
BI indemnity period: 24 months
Target excess: GBP 25,000

The submission includes:
- Completed proposal form
- Schedule of sums insured (3 sites)
- Five-year claims experience (nil)
- Risk survey report, July 2026
- Financial summary FY2025

All three sites are sprinklered to LPC rules and LPS 1048 certificated, and
the fire and intruder alarms are ARC monitored by an NSI Gold installer.
There have been no claims in the last five years and no risk improvements
remain outstanding from the July 2026 survey. Client is a straightforward
renewal-shaped risk looking to move from their incumbent on service grounds
rather than price - happy to talk through the account whenever suits.

Regards,
Jane Holloway
Account Executive
${BROKER}
`;

const APPLICATION = `COMMERCIAL PROPERTY PROPOSAL FORM (synthetic sample)

Proposer / Named Insured: ${INSURED}
Registered Office: Bermuda House, St Davids Way, Nuneaton CV10 7SD, United Kingdom
Company Registration Number: 09412877 (synthetic)
Trade / Nature of Business: Regional distribution and warehousing of packaged consumer goods
ABI Trade Code: 6312 — Storage and warehousing (non-hazardous)
Years Trading: 11
Annual Turnover: GBP 8.4M
Number of Employees: 64
Total Sum Insured: GBP 7,200,000
Basis of Settlement: Reinstatement, Day One (uplift 15%)
BI Indemnity Period: 24 months
Excess: GBP 25,000
Period of Insurance: 01-Jan-2027 to 31-Dec-2027
Currency: GBP

Primary Operations:
Receipt, storage and onward distribution of packaged consumer goods (no
hazardous materials, no cold storage, no food processing). Goods are
received by curtain-sided HGV, palletised and racked to a maximum of four
tiers, and picked for onward distribution by the company's own delivery
fleet and a contracted regional haulier. Head office and a small ancillary
office function are co-located with the Nuneaton warehouse.

Trading history and improvements:
- 2024: racking layout re-certificated (SEMA inspection) at all three sites
- 2025: LED lighting retrofit completed at Rugby and Northampton, reducing
  the number of fixed heat sources in the racking aisles
- 2026: NSI Gold intruder alarm contract renewed across the group; no gaps
  in monitoring during the transition

Risk Controls:
- Automatic sprinkler protection at all three sites, installed to LPC rules
  and LPS 1048 certificated, inspected quarterly
- Fire and intruder alarms at all sites, ARC monitored, NSI Gold installer
- No composite panel (EPS or PIR core) construction at any site
- Business continuity plan reviewed annually, last review March 2026
- Fixed electrical installation inspected to BS 7671, last EICR May 2026
- No storage of flammable liquids or hazardous materials

Flood: No site has flooded. All three within Environment Agency Flood Zone 1.
Subsidence: No history of subsidence, heave or landslip at any site.
Escape of water: Sprinkler and wet systems inspected quarterly; no incidents.

Prior Losses (last 5 years): None

Known Concerns Disclosed: None
`;

const FINANCIALS = `${INSURED.toUpperCase()} - FINANCIAL SUMMARY (synthetic sample)
Financial year ended 31 December 2025

Turnover: GBP 8.4M
EBITDA: GBP 1.1M
Total Assets: GBP 6.9M
Net Debt: GBP 0.4M

Operating profile:
- Three owned distribution sites in Warwickshire and Northamptonshire, 64
  employees
- 6% turnover growth over prior year
- Long-term contracts with two national grocery chains, both renewed in 2025
  for a further three years
- No related-party debt; net debt fully serviced from operating cashflow
`;

const SURVEY = `RISK SURVEY REPORT (synthetic sample)

Property: ${INSURED} - Rugby Distribution Centre (LOC001)
Address: Unit 4, Swift Valley Industrial Estate, Rugby CV21 1QH, United Kingdom
Inspection Date: 22 July 2026
Surveyor: R. Okafor, Sample Risk Engineering (CFPA-E registered)
Occupancy: Distribution warehouse - packaged consumer goods
Construction: Steel frame with brick and block elevations, built 2016,
single storey, 8,900 sq m. No composite panel construction.
Roof: Single-ply membrane, installed 2016, inspected July 2026 - good condition

Protection:
- Automatic sprinkler protection throughout, ESFR heads, installed to LPC
  rules and LPS 1048 certificated, inspected quarterly
- Fire alarm to BS 5839, ARC monitored
- Intruder alarm to BS EN 50131 and CCTV, ARC monitored, NSI Gold installer
- Hydrant within 60 metres
- Fire and Rescue Service attendance time: 6 minutes (Warwickshire FRS)

Electrical: Fixed installation inspected to BS 7671, last EICR May 2026 - no C1
or C2 observations
Boiler and machinery: No boilers on site; forklift charging area segregated
and sprinklered
Flood: Environment Agency Flood Zone 1 (low probability). No history of
flooding at the site.
Subsidence: No evidence of movement. No trees within influencing distance of
the foundations.
Escape of water: Wet systems and sprinkler valves inspected quarterly; isolation
valves labelled; no incidents recorded.
Housekeeping: Good. No hazardous material storage.
Business continuity: Documented plan in place, last reviewed March 2026

Recommendations:
No recommendations are outstanding. The two recommendations raised at the
2023 survey (extend racking sprinkler coverage; add second emergency exit
signage) were both completed in 2024. Racking layout re-certificated to
SEMA guidance in 2024; no changes to layout since.

Overall risk grade: Good

(A well-managed, single-occupancy distribution risk with no outstanding
recommendations at any of the three sites.)
`;

// Perils a UK property underwriter prices, not a US one. The keys are read
// generically by the enrichment step, so what appears on screen is whatever a
// pack supplies — which is exactly why a pack supplying hurricane and wildfire
// made the whole workbench read as an American product.
const EXTERNAL_RISK = {
  _note: "SIMULATED enrichment data supplied with the sample pack. Not from the Environment Agency or any live hazard service.",
  locations: LOCATIONS.map((l) => ({
    location_id: l.ref,
    flood_zone: "ZONE 1 (LOW)",
    surface_water_risk: "LOW",
    subsidence_risk: "LOW",
    windstorm_risk: "LOW",
    escape_of_water_risk: l.occupancy.startsWith("Offices") ? "MEDIUM" : "LOW",
  })),
};

function main(): void {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, "01_Broker_Email.txt"), BROKER_EMAIL);
  fs.writeFileSync(path.join(OUT_DIR, "02_Application_Form.txt"), APPLICATION);
  XLSX.writeFile(
    buildSovWorkbook({
      insured: INSURED,
      broker: BROKER,
      valuationDate: "01 October 2026",
      locations: LOCATIONS,
      declared: { totalTiv: TOTAL_TIV, locationCount: LOCATIONS.length, requestedLimit: TOTAL_TIV, deductible: 25_000 },
      basis: "Reinstatement, Day One (uplift 15%)",
      indemnityPeriodMonths: 24,
    }),
    path.join(OUT_DIR, "03_SOV.xlsx")
  );
  XLSX.writeFile(
    buildLossRunWorkbook({
      insured: INSURED,
      valuedAt: "01 October 2026",
      claims: [],
      nilDeclaration: "No claims reported in the period 01 October 2021 to 01 October 2026 (nil return).",
    }),
    path.join(OUT_DIR, "04_Loss_Run.xlsx")
  );
  fs.writeFileSync(path.join(OUT_DIR, "05_Risk_Survey_Report.txt"), SURVEY);
  fs.writeFileSync(path.join(OUT_DIR, "06_Financials.txt"), FINANCIALS);
  fs.writeFileSync(path.join(OUT_DIR, "09_External_Risk_Data.json"), JSON.stringify(EXTERNAL_RISK, null, 2) + "\n");
  console.log(`Wrote ${OUT_DIR}: ${fs.readdirSync(OUT_DIR).length} files, sum insured ${TOTAL_TIV.toLocaleString("en-GB")}, ${LOCATIONS.length} locations, nil claims experience.`);
}

main();
