/**
 * Builds the Submission-to-Quote sample submission pack.
 *
 *   npm run make:stq-pack
 *
 * A deliberately messy Commercial Property submission for Harrowgate Precision Engineering
 * Ltd, matching the POC blueprint. Messy is the point: a pack where everything
 * reconciles proves nothing about a validation engine, so specific defects are
 * seeded here and asserted against in scripts/verify-uw-stq.ts.
 *
 * Seeded defects
 *   D1  Schedule summary declares total TIV 485,000,000; the location rows sum
 *       to 478,300,000 — a 6.7m (1.4%) discrepancy for V001 to catch, above the
 *       0.5% reconciliation tolerance but small enough to be missed by eye.
 *   D2  Summary declares 20 locations; 19 location rows are supplied (V002).
 *   D3  LOC014 has no address (V003).
 *   D4  Turnover is GBP 610M on the proposal form and GBP 605M in the financials
 *       (V006).
 *   D5  No engineering/survey report is supplied, although the broker's email
 *       says one is attached — the missing-document path, and the closed broker
 *       loop's starting point.
 *   D6  LOC009 duplicates LOC004's address and value (V008).
 *   D7  The loss run carries one dominant severity loss (2024 Slough fire,
 *       GBP 6.2m incurred) against five smaller ones, so the analysis must report a
 *       severity record rather than an attritional one.
 *
 * Everything here is synthetic. Harrowgate Precision Engineering Ltd does not exist; no real
 * broker, insurer or client data is used anywhere in this pack.
 */

import * as XLSX from "xlsx";
import { buildSovWorkbook, buildLossRunWorkbook, type PackLocation, type PackClaim } from "./lib/stq-pack";
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join("data", "underwriting-workbench", "submissions", "SUB-2026-0001");

type Loc = PackLocation;

const M = 1_000_000;

// 19 rows. The summary sheet claims 20 — seeded defect D2.
//
// A UK manufacturing book, and deliberately a difficult one: the three largest
// sites sit in flood-exposed regions (the Thames corridor, the Severn and the
// Humber), four of the older sites are unsprinklered, and two carry composite
// panel construction with a combustible core — which is the single fastest way
// to lose capacity in this market and has no equivalent on a US schedule.
const LOCATIONS: Loc[] = [
  { ref: "LOC001", address: "Ajax Works, Bath Road", city: "Slough", state: "Berkshire", postcode: "SL1 4DX", country: "United Kingdom", occupancy: "Manufacturing", construction: "Steel frame, brick elevations", yearBuilt: 1998, sprinklered: "Yes", tiv: 135 * M },
  { ref: "LOC002", address: "Severnbank Industrial Park, Hempsted", city: "Gloucester", state: "Gloucestershire", postcode: "GL2 5DB", country: "United Kingdom", occupancy: "Manufacturing", construction: "Reinforced concrete", yearBuilt: 2004, sprinklered: "Yes", tiv: 92 * M },
  { ref: "LOC003", address: "Clive Sullivan Way, Priory Park", city: "Hull", state: "East Yorkshire", postcode: "HU4 7DY", country: "United Kingdom", occupancy: "Manufacturing", construction: "Steel frame", yearBuilt: 1987, sprinklered: "Yes", tiv: 72 * M },
  { ref: "LOC004", address: "Sheffield Road, Templeborough", city: "Rotherham", state: "South Yorkshire", postcode: "S60 1DX", country: "United Kingdom", occupancy: "Warehouse", construction: "Reinforced concrete", yearBuilt: 2011, sprinklered: "Yes", tiv: 48 * M },
  { ref: "LOC005", address: "Trentside Works, Whieldon Road", city: "Stoke-on-Trent", state: "Staffordshire", postcode: "ST4 4HS", country: "United Kingdom", occupancy: "Distribution", construction: "Masonry, composite panel (EPS core) to finishing bay", yearBuilt: 1979, sprinklered: "No", tiv: 38 * M },
  { ref: "LOC006", address: "Kings Weston Lane, Avonmouth", city: "Bristol", state: "Bristol", postcode: "BS11 8AZ", country: "United Kingdom", occupancy: "Manufacturing", construction: "Steel frame", yearBuilt: 2001, sprinklered: "Yes", tiv: 15 * M },
  { ref: "LOC007", address: "Estate Road 5, South Humberside Industrial Estate", city: "Grimsby", state: "Lincolnshire", postcode: "DN31 2TG", country: "United Kingdom", occupancy: "Warehouse", construction: "Steel frame", yearBuilt: 1994, sprinklered: "No", tiv: 13 * M },
  { ref: "LOC008", address: "Neachells Lane, Willenhall", city: "Wolverhampton", state: "West Midlands", postcode: "WV13 3RG", country: "United Kingdom", occupancy: "Manufacturing", construction: "Reinforced concrete", yearBuilt: 2008, sprinklered: "Yes", tiv: 11 * M },
  // D6 — duplicates LOC008's address and value exactly.
  { ref: "LOC009", address: "Neachells Lane, Willenhall", city: "Wolverhampton", state: "West Midlands", postcode: "WV13 3RG", country: "United Kingdom", occupancy: "Manufacturing", construction: "Reinforced concrete", yearBuilt: 2008, sprinklered: "Yes", tiv: 11 * M },
  { ref: "LOC010", address: "Trafford Wharf Road", city: "Salford", state: "Greater Manchester", postcode: "M50 3AZ", country: "United Kingdom", occupancy: "Distribution", construction: "Masonry", yearBuilt: 1972, sprinklered: "No", tiv: 7.5 * M },
  { ref: "LOC011", address: "Manor Farm Road, Reading Business Park", city: "Reading", state: "Berkshire", postcode: "RG2 0JT", country: "United Kingdom", occupancy: "Manufacturing", construction: "Steel frame", yearBuilt: 1999, sprinklered: "Yes", tiv: 6.5 * M },
  { ref: "LOC012", address: "Lenton Lane Industrial Estate", city: "Nottingham", state: "Nottinghamshire", postcode: "NG7 2PR", country: "United Kingdom", occupancy: "Warehouse", construction: "Reinforced concrete", yearBuilt: 2015, sprinklered: "Yes", tiv: 5.5 * M },
  { ref: "LOC013", address: "Corporation Road, Docks Estate", city: "Newport", state: "Gwent", postcode: "NP19 4RF", country: "United Kingdom", occupancy: "Distribution", construction: "Masonry", yearBuilt: 1985, sprinklered: "No", tiv: 5.5 * M },
  // D3 — no address supplied.
  { ref: "LOC014", address: "", city: "", state: "Berkshire", postcode: "", country: "United Kingdom", occupancy: "Warehouse", construction: "Steel frame", yearBuilt: 2006, sprinklered: "Yes", tiv: 3.8 * M },
  { ref: "LOC015", address: "Sheffield Forgemasters Way, Attercliffe", city: "Sheffield", state: "South Yorkshire", postcode: "S9 1TZ", country: "United Kingdom", occupancy: "Manufacturing", construction: "Steel frame", yearBuilt: 1991, sprinklered: "Yes", tiv: 4 * M },
  { ref: "LOC016", address: "Express Park, Bristol Road", city: "Bridgwater", state: "Somerset", postcode: "TA6 4RN", country: "United Kingdom", occupancy: "Warehouse", construction: "Steel frame, composite panel (EPS core) to cold store", yearBuilt: 2003, sprinklered: "Yes", tiv: 3.5 * M },
  { ref: "LOC017", address: "Wheatley Hall Road", city: "Doncaster", state: "South Yorkshire", postcode: "DN2 4PE", country: "United Kingdom", occupancy: "Distribution", construction: "Masonry", yearBuilt: 1988, sprinklered: "No", tiv: 3 * M },
  { ref: "LOC018", address: "Bayton Road Industrial Estate, Exhall", city: "Coventry", state: "West Midlands", postcode: "CV7 9EJ", country: "United Kingdom", occupancy: "Manufacturing", construction: "Reinforced concrete", yearBuilt: 1996, sprinklered: "Yes", tiv: 2.5 * M },
  { ref: "LOC019", address: "Queens Road, Immingham Dock", city: "Immingham", state: "Lincolnshire", postcode: "DN40 2PN", country: "United Kingdom", occupancy: "Warehouse", construction: "Steel frame", yearBuilt: 2010, sprinklered: "Yes", tiv: 1.5 * M },
];

/** D1 — what the broker declares, which is not what the rows add up to. */
const DECLARED_TOTAL_TIV = 485_000_000;
const DECLARED_LOCATION_COUNT = 20;


function buildSov() {
  return buildSovWorkbook({
    insured: "Harrowgate Precision Engineering Ltd",
    broker: "Sample Broker",
    valuationDate: "01 September 2026",
    locations: LOCATIONS,
    // The summary deliberately does not match the rows — seeded defects D1 and D2.
    declared: { totalTiv: DECLARED_TOTAL_TIV, locationCount: DECLARED_LOCATION_COUNT, requestedLimit: 100_000_000, deductible: 500_000 },
    basis: "Reinstatement, Day One (uplift 15%)",
    // Twelve months on a manufacturer with bespoke plant is short, and a UK
    // underwriter reads it as a question rather than an answer. Left as the
    // broker stated it.
    indemnityPeriodMonths: 12,
  });
}

type Claim = PackClaim;

// D7 — one dominant severity loss against five smaller ones.
const CLAIMS: Claim[] = [
  { ref: "CLM001", date: "2022-04-12", cause: "Machinery Breakdown", location: "Hull", description: "Press line motor failure — bearing seizure on the No.2 forging press drive motor, replacement motor and rewind of coupled gearbox", status: "Closed", paid: 120_000, outstanding: 0 },
  { ref: "CLM002", date: "2023-09-02", cause: "Escape of Water", location: "Slough", description: "Sprinkler valve failure, water damage to finished stock — alarm valve seat corrosion, valve replaced and annual wet-test regime introduced", status: "Closed", paid: 240_000, outstanding: 0 },
  { ref: "CLM003", date: "2024-02-14", cause: "Fire", location: "Slough", description: "Electrical fire in main production hall, originating in the distribution board serving Building A; production hall and adjoining stores damaged, business interruption ongoing pending reinstatement of Building B switchgear", status: "Open", paid: 4_900_000, outstanding: 1_300_000 },
  { ref: "CLM004", date: "2024-08-10", cause: "Storm", location: "Gloucester", description: "Windstorm damage to cladding and roof — approximately 400 sq m of composite roof sheeting lifted, water ingress to plant below", status: "Closed", paid: 580_000, outstanding: 120_000 },
  { ref: "CLM005", date: "2025-06-03", cause: "Equipment Failure", location: "Hull", description: "Compressor failure, consequential BI — main compressed-air compressor failure halted the press shop for four days pending a replacement unit", status: "Closed", paid: 180_000, outstanding: 40_000 },
  { ref: "CLM006", date: "2025-11-21", cause: "Storm", location: "Rotherham", description: "Windstorm damage to warehouse doors — three roller-shutter doors and adjacent cladding damaged in a named storm, loss adjuster's final report awaited", status: "Open", paid: 330_000, outstanding: 50_000 },
];

function buildLossRun() {
  return buildLossRunWorkbook({ insured: "Harrowgate Precision Engineering Ltd", valuedAt: "01 September 2026", claims: CLAIMS });
}

const BROKER_EMAIL = `From: jane.holloway@calderwoodbrokers.co.uk
To: property.underwriting@sampleinsurer.co.uk
Date: 14 September 2026
Subject: New Business Submission - Harrowgate Precision Engineering Ltd - 01 Dec 2026

Hi Underwriting Team,

Please find attached our new business submission for Harrowgate Precision Engineering Ltd.

Broker: Calderwood Commercial Insurance Brokers
Requested inception: 01 December 2026
Quote deadline: 05 October 2026
Requested limit: GBP 100,000,000
Target excess: GBP 500,000

The submission includes:
- Proposal form
- Schedule of sums insured (20 sites)
- Five-year claims experience
- Latest risk survey report
- Financial information

Harrowgate is a long-established UK precision engineering group supplying the
automotive, rail and off-highway plant sectors from four primary production
works and a wider network of finishing and distribution sites. The insured is
keen to move quickly on this one - their incumbent has indicated a significant
rate increase at renewal, driven in part by the February 2024 Slough fire. The
Building B electrical works recommended at the last survey are programmed for
completion during FY2026 - happy to arrange a call with their risk manager if
that would help. Please let us know if any further information is required.

Regards,
Jane Holloway
Account Executive
Calderwood Commercial Insurance Brokers

--- SYNTHETIC DEMONSTRATION DATA. Harrowgate Precision Engineering Ltd, Calderwood
Commercial Insurance Brokers and Sample Insurer are invented for this proof of concept. ---
`;

const APPLICATION = `COMMERCIAL PROPERTY PROPOSAL FORM (synthetic sample)

Proposer: Harrowgate Precision Engineering Ltd
Trade: Industrial components manufacturing — precision-machined fasteners,
forged and cast components, and sheet-metal fabrications for the automotive,
rail and off-highway plant sectors.
ABI Trade Code: 2599 — Manufacture of other fabricated metal products
Registered Office: Ajax Works, Bath Road, Slough SL1 4DX, United Kingdom
Company Registration Number: 02233914 (synthetic)
Years trading: 34
Annual Turnover: GBP 610M
Employees: 3450
Requested Limit: GBP 100,000,000
Excess: GBP 500,000
Basis of Settlement: Reinstatement, Day One (uplift 15%)
BI Indemnity Period: 12 months
Inception Date: 2026-12-01
Period of Insurance: 01-Dec-2026 to 30-Nov-2027
Broker: Calderwood Commercial Insurance Brokers

Primary operations:
Industrial components manufacturing across 20 owned and leased sites in the
United Kingdom, comprising four primary production works (Slough, Gloucester,
Hull and Rotherham), a network of regional distribution and finishing sites,
and a head-office function co-located with the Slough works. Production runs
a three-shift pattern at the four primary works and a single-shift pattern
elsewhere. Raw steel, aluminium billet and forgings are received at Hull and
Rotherham and machined components are moved between sites by the group's own
haulage fleet and third-party carriers.

Risk improvement history:
- 2023: racking sprinkler coverage extended at the Rotherham warehouse
- 2024: partial replacement of electrical distribution equipment in the
  Slough main production hall following the February 2024 fire (see Known
  concerns, below); Building B distribution board replacement not yet
  completed — see attached risk survey report
- 2025: fixed electrical installations at all four primary works brought
  onto a rolling five-year BS 7671 inspection programme
- 2026: hot-work permit system extended to all sites carrying welding or
  cutting operations

Risk controls:
- ARC-monitored fire alarms at all major sites, to BS 5839
- Automatic sprinkler protection at major sites, installed to LPC rules;
  certification status varies by site — see schedule of values
- Business continuity plan reviewed annually, last reviewed March 2026
- Fixed electrical installation inspected to BS 7671 on a rolling programme
- Permit-to-work system for hot work, confined space and contractor access
- Forklift and mobile plant segregated from pedestrian routes at all
  production sites

Known concerns disclosed by the proposer:
- Major fire loss in February 2024 at the Slough works, originating in the
  main production hall electrical distribution equipment; a recommendation
  to replace the remaining ageing switchgear in Building B remains
  outstanding from the previous engineering survey
- Concentration of sums insured in the Thames corridor and Severn catchment
- Four distribution sites remain unsprinklered (Grimsby, Salford, Newport,
  Doncaster)
- Composite panel (EPS core) construction present at Stoke-on-Trent and
  Bridgwater; replacement programme not yet scheduled
- Windstorm damage to cladding and roof at the Gloucester works, August 2024
- Windstorm damage to warehouse doors at the Rotherham site, November 2025

Claims experience narrative:
Six losses over the five-year experience period, dominated by the February
2024 Slough fire. Two claims remain open: the Slough fire (reserve retained
pending reinstatement of Building B) and the November 2025 Rotherham storm
claim (awaiting a loss adjuster's final report on the warehouse door
replacement). No claim relates to escape of water from sprinkler
installations other than the September 2023 Slough incident, which followed
a valve failure rather than a design or maintenance defect and has since
been remediated.

Coverage requested:
- Material damage
- Business interruption, 12 month indemnity period
- Engineering / machinery breakdown

--- SYNTHETIC DEMONSTRATION DATA. Not a real application. ---
`;

// D4 — revenue here is 605M against the application's 610M.
const FINANCIALS = `HARROWGATE PRECISION ENGINEERING LTD - FINANCIAL SUMMARY (synthetic sample)

FY2025 Turnover: GBP 605M
FY2025 EBITDA: GBP 84M
Total Assets: GBP 740M
Net Debt: GBP 210M

Operating profile:
- UK manufacturing and distribution, 20 sites, 3,450 employees
- 12% turnover growth over prior year
- 24% of turnover derived from the Slough and Gloucester works
- Capital expenditure programme of GBP 45M committed for FY2026, including
  the Building B switchgear replacement at Slough and a new finishing line
  at Rotherham
- Automotive and rail sector customers account for approximately 60% of
  revenue under multi-year supply agreements; the balance is off-highway
  plant and general engineering
- Order book covers approximately 9 months of forward production at the
  date of this summary

Prepared for insurance placement purposes only.

--- SYNTHETIC DEMONSTRATION DATA. Not real financial statements, and not
investment information. ---
`;

/**
 * D5 — the engineering report the broker's email says is attached. It is NOT
 * written into the pack directory: it is the missing document the validation
 * engine must detect, and the document the broker loop later supplies. It is
 * written alongside the pack, under _late_arrival/, so a demo can add it.
 */
const ENGINEERING_REPORT = `RISK ENGINEERING SURVEY REPORT (synthetic sample)

Property: Slough Manufacturing Works (LOC001)
Address: Ajax Works, Bath Road, Slough SL1 4DX, United Kingdom
Inspection Date: 14 August 2026
Surveyor: Sample Risk Engineering Services (CFPA-E registered)
Occupancy: Industrial Manufacturing
Construction: Steel frame with brick elevations, built 1998

Protection:
- Automatic sprinkler protection throughout the production hall, installed to
  LPC rules; LPS 1048 certification not produced at the visit
- Fire alarm to BS 5839, ARC monitored
- Fire and Rescue Service attendance time: 7 minutes (Royal Berkshire FRS)
- Hydrant coverage adequate

Flood: Environment Agency Flood Zone 2 (medium probability). The site has not
flooded; the perimeter of the yard is within the zone.
Subsidence: No evidence of movement.

Findings:
The site is well managed and housekeeping standards are good. The February 2024
fire originated in the main production hall electrical distribution equipment,
which has been partially replaced. Replacement of the remaining ageing
switchgear in Building B was recommended at the previous survey and remains
outstanding.

Recommendations:
1. OUTSTANDING - Replace ageing electrical distribution equipment in Building B.
   Priority: High. Originally raised August 2025.
2. COMPLETED - Improve separation of combustible materials in the finishing area.
3. OUTSTANDING - Review emergency power maintenance schedule.
   Priority: Medium.

Boiler and machinery: Two steam boilers serving the heat-treatment plant,
last statutory inspection March 2026, no defects reported. Forging presses
and CNC machining centres on a documented planned-maintenance schedule.

Business continuity: Group business continuity plan in place, last
reviewed March 2026. No formal contingent business interruption survey of
key raw-material suppliers has been carried out.

Overall engineering risk grade: Moderate

(Driven principally by the outstanding Building B electrical recommendation
and the site's flood zone position rather than by housekeeping or
maintenance standards, both of which the surveyor assessed as good.)

--- SYNTHETIC DEMONSTRATION DATA. Not a real engineering survey. ---
`;

const EXTERNAL_RISK = {
  _note:
    "SIMULATED ENRICHMENT DATA. These peril ratings are invented for the proof of concept and are not sourced from the Environment Agency, the British Geological Survey or any hazard modelling service. Anything derived from this file is labelled as simulated wherever it is shown.",
  source: "synthetic",
  simulated: true,
  // UK perils. Flood zone and surface water are the ones that move a UK
  // property rate; subsidence is the one with no US analogue; windstorm loads
  // a rate rather than grouping a concentration. Hurricane, wildfire and hail
  // are not perils this book is exposed to, and listing them was the clearest
  // signal that this pack had been written for a different market.
  locations: [
    { location_id: "LOC001", flood_zone: "ZONE 2 (MEDIUM)", surface_water_risk: "MEDIUM", subsidence_risk: "MEDIUM", windstorm_risk: "MEDIUM", escape_of_water_risk: "HIGH" },
    { location_id: "LOC002", flood_zone: "ZONE 3 (HIGH)", surface_water_risk: "HIGH", subsidence_risk: "LOW", windstorm_risk: "MEDIUM", escape_of_water_risk: "MEDIUM" },
    { location_id: "LOC003", flood_zone: "ZONE 3 (HIGH)", surface_water_risk: "HIGH", subsidence_risk: "LOW", windstorm_risk: "HIGH", escape_of_water_risk: "MEDIUM" },
    { location_id: "LOC004", flood_zone: "ZONE 2 (MEDIUM)", surface_water_risk: "MEDIUM", subsidence_risk: "LOW", windstorm_risk: "MEDIUM", escape_of_water_risk: "MEDIUM" },
    { location_id: "LOC005", flood_zone: "ZONE 2 (MEDIUM)", surface_water_risk: "MEDIUM", subsidence_risk: "LOW", windstorm_risk: "LOW", escape_of_water_risk: "MEDIUM" },
    { location_id: "LOC006", flood_zone: "ZONE 3 (HIGH)", surface_water_risk: "HIGH", subsidence_risk: "LOW", windstorm_risk: "HIGH", escape_of_water_risk: "MEDIUM" },
    { location_id: "LOC007", flood_zone: "ZONE 3 (HIGH)", surface_water_risk: "HIGH", subsidence_risk: "LOW", windstorm_risk: "HIGH", escape_of_water_risk: "LOW" },
    { location_id: "LOC008", flood_zone: "ZONE 1 (LOW)", surface_water_risk: "LOW", subsidence_risk: "MEDIUM", windstorm_risk: "LOW", escape_of_water_risk: "MEDIUM" },
    { location_id: "LOC009", flood_zone: "ZONE 1 (LOW)", surface_water_risk: "LOW", subsidence_risk: "MEDIUM", windstorm_risk: "LOW", escape_of_water_risk: "MEDIUM" },
    { location_id: "LOC010", flood_zone: "ZONE 2 (MEDIUM)", surface_water_risk: "MEDIUM", subsidence_risk: "LOW", windstorm_risk: "MEDIUM", escape_of_water_risk: "HIGH" },
    { location_id: "LOC011", flood_zone: "ZONE 3 (HIGH)", surface_water_risk: "HIGH", subsidence_risk: "MEDIUM", windstorm_risk: "LOW", escape_of_water_risk: "MEDIUM" },
    { location_id: "LOC012", flood_zone: "ZONE 1 (LOW)", surface_water_risk: "LOW", subsidence_risk: "LOW", windstorm_risk: "LOW", escape_of_water_risk: "LOW" },
    { location_id: "LOC013", flood_zone: "ZONE 3 (HIGH)", surface_water_risk: "HIGH", subsidence_risk: "LOW", windstorm_risk: "HIGH", escape_of_water_risk: "MEDIUM" },
    { location_id: "LOC014", flood_zone: "NOT ESTABLISHED", surface_water_risk: "NOT ESTABLISHED", subsidence_risk: "NOT ESTABLISHED", windstorm_risk: "NOT ESTABLISHED", escape_of_water_risk: "NOT ESTABLISHED" },
    { location_id: "LOC015", flood_zone: "ZONE 2 (MEDIUM)", surface_water_risk: "MEDIUM", subsidence_risk: "LOW", windstorm_risk: "MEDIUM", escape_of_water_risk: "LOW" },
    { location_id: "LOC016", flood_zone: "ZONE 3 (HIGH)", surface_water_risk: "HIGH", subsidence_risk: "LOW", windstorm_risk: "MEDIUM", escape_of_water_risk: "LOW" },
    { location_id: "LOC017", flood_zone: "ZONE 1 (LOW)", surface_water_risk: "LOW", subsidence_risk: "LOW", windstorm_risk: "MEDIUM", escape_of_water_risk: "MEDIUM" },
    { location_id: "LOC018", flood_zone: "ZONE 1 (LOW)", surface_water_risk: "LOW", subsidence_risk: "MEDIUM", windstorm_risk: "LOW", escape_of_water_risk: "LOW" },
    { location_id: "LOC019", flood_zone: "ZONE 3 (HIGH)", surface_water_risk: "HIGH", subsidence_risk: "LOW", windstorm_risk: "HIGH", escape_of_water_risk: "LOW" },
  ],
};

function main(): void {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const lateDir = path.join(OUT_DIR, "_late_arrival");
  fs.mkdirSync(lateDir, { recursive: true });

  fs.writeFileSync(path.join(OUT_DIR, "01_Broker_Email.txt"), BROKER_EMAIL);
  fs.writeFileSync(path.join(OUT_DIR, "02_Application_Form.txt"), APPLICATION);
  XLSX.writeFile(buildSov(), path.join(OUT_DIR, "03_SOV.xlsx"));
  XLSX.writeFile(buildLossRun(), path.join(OUT_DIR, "04_Loss_Run.xlsx"));
  fs.writeFileSync(path.join(OUT_DIR, "06_Financials.txt"), FINANCIALS);
  fs.writeFileSync(path.join(OUT_DIR, "09_External_Risk_Data.json"), JSON.stringify(EXTERNAL_RISK, null, 2) + "\n");

  // Deliberately outside the pack — see D5.
  fs.writeFileSync(path.join(lateDir, "05_Engineering_Report.txt"), ENGINEERING_REPORT);

  const computedTiv = LOCATIONS.reduce((s, l) => s + l.tiv, 0);
  console.log(`Sample pack written to ${OUT_DIR}`);
  console.log(`  Locations supplied:  ${LOCATIONS.length} (summary declares ${DECLARED_LOCATION_COUNT})`);
  console.log(`  Computed total TIV:  ${computedTiv.toLocaleString("en-GB")}`);
  console.log(`  Declared total TIV:  ${DECLARED_TOTAL_TIV.toLocaleString("en-GB")}`);
  console.log(`  Seeded discrepancy:  ${(DECLARED_TOTAL_TIV - computedTiv).toLocaleString("en-GB")}`);
  console.log(`  Claims:              ${CLAIMS.length}, total incurred ${CLAIMS.reduce((s, c) => s + c.paid + c.outstanding, 0).toLocaleString("en-GB")}`);
  console.log(`  Engineering report held back at ${lateDir} (missing-document path)`);
}

main();
