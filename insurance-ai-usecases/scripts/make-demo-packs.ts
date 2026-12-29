/**
 * Generates the seven demonstration packs behind samples A to G.
 *
 *   npm run make:demo-packs
 *
 * Modelled on a real-shaped UK renewal pack: a broker's email, a cover note,
 * a proposal form, current and prior-year schedules, five years of claims and
 * the carrier's own loss run, a risk engineering survey, a sprinkler
 * certificate, the current policy schedule, a draft slip, an accounts
 * extract, a flood screening report and an attachment index. The schedule and
 * the claims are spreadsheets; everything else is PDF, as brokers send it.
 *
 * Each pack is built to show one thing, and says what in `PACKS` below:
 *   A  clean — complete, consistent, nothing to find
 *   B  the survey the email promises is missing; it arrives as the reply
 *   C  a large fire loss, flood-zone concentration and open survey actions
 *   D  the pack disagrees with itself: totals, counts, turnover, a duplicate
 *   E  ambiguous: untitled files, no schedule, no spreadsheet loss run
 *   F  London market, follow the lead: an over-subscribed open-market MRC
 *      slip, a line large enough to hit our gross cap, a missing clause
 *   G  London market, inward facultative: a cedant's slip with its own
 *      retention, an under-subscribed order and a flood-heavy schedule
 *
 * The three packs SUB-2026-0001 to 0003 are left alone. They are the check
 * suites' fixtures, each carrying defects the checks insist are found;
 * replacing them would remove that protection rather than refresh a demo.
 *
 * Entirely synthetic. Insureds, brokers, insurers, addresses and figures are
 * invented, and every document says so in its header.
 */

import fs from "node:fs";
import path from "node:path";
import * as XLSX from "xlsx";
import { buildSovWorkbook, buildLossRunWorkbook, type PackLocation, type PackClaim } from "./lib/stq-pack";
import { makePdf } from "./lib/mini-pdf";

const ROOT = path.join("data", "underwriting-workbench", "submissions");
const M = 1_000_000;
const gbp = (n: number) => `£${Math.round(n).toLocaleString("en-GB")}`;
const gbpM = (n: number) => `£${(n / M).toFixed(1)}m`;

interface Loc extends PackLocation {
  floodZone: 1 | 2 | 3;
  notes?: string;
}

interface Rec {
  ref: string;
  priority: "High" | "Medium" | "Low";
  text: string;
  status: "Open" | "Completed";
}

interface Pack {
  ref: string;
  marketRef: string;
  insured: string;
  regNo: string;
  regAddress: string;
  started: number;
  trade: string;
  abi: string;
  broker: { firm: string; contact: string; title: string; email: string };
  inception: string;
  expiry: string;
  quoteBy: string;
  employees: number;
  turnover: { proposal: number; accounts: number; prior: number; email: number };
  grossProfit: number;
  ebitda: number;
  indemnityMonths: number;
  excess: number;
  locations: Loc[];
  /** What the summary sheet and proposal declare; equal to the rows in a consistent pack. */
  declared: { totalTiv: number; locationCount: number };
  claims: PackClaim[];
  nilClaims?: string;
  survey: { date: string; ref: string; surveyor: string; grade: string; summary: string[]; sites: string[]; recs: Rec[] };
  sprinkler: { inspected: string; nextDue: string; status: string };
  currentPolicy: { insurer: string; number: string; pd: number; bi: number };
  emailNotes: string[];
  /** Extra "Label: value" lines in the email, for a request beyond the standard cover. */
  emailFacts?: string[];
  coverNotes: string[];
  /** Sites on last year's schedule that are not on this year's. */
  priorOnly?: Loc[];
  /** Files left out of the pack entirely, and files held back as the broker's later reply. */
  omit?: string[];
  late?: string[];
  /** Filenames replaced by meaningless ones, for the ambiguous pack. */
  rename?: Record<string, string>;
  /** A London-market slip in MRC layout, written as 10_MRC_Slip.pdf in place of the draft slip. */
  slip?: SlipSpec;
}


/** The terms of an MRC slip. Every market name and number is fictional; syndicates are in the unused 99xx range. */
interface SlipSpec {
  umr: string;
  type: string;
  /** Facultative only: the ceding insurer and what it keeps. */
  reinsured?: string;
  reinsuredRetentionPct?: number;
  interest: string;
  sumInsured: number;
  deductible: number;
  premium100: number;
  brokeragePct: number;
  orderPct: number;
  conditions: string[];
  subjectivities: string[];
  leader: string;
  lines: { market: string; pct: number; lead?: boolean }[];
}

const PACKS_RAW: Pack[] = [
  // ---------------------------------------------------------------- A
  {
    ref: "SUB-2026-0101",
    marketRef: "UK-PROP-2026-11",
    insured: "Kestrelmoor Packaging Ltd",
    regNo: "FICT-10442871",
    regAddress: "Kestrel House, Ansty Park, Coventry CV7 9JU",
    started: 2004,
    trade: "Manufacture of corrugated and folding-carton packaging",
    abi: "2121 — Paper and board packaging manufacture",
    broker: { firm: "Ashdown Harper Insurance Brokers LLP", contact: "Priya Raman", title: "Account Director", email: "priya.raman@ashdownharper.example" },
    inception: "01 December 2026",
    expiry: "30 November 2027",
    quoteBy: "13 November 2026",
    employees: 142,
    turnover: { proposal: 18_400_000, accounts: 18_400_000, prior: 17_100_000, email: 18_400_000 },
    grossProfit: 5_200_000,
    ebitda: 2_300_000,
    indemnityMonths: 18,
    excess: 25_000,
    locations: [
      { ref: "KP01", address: "Kestrel House, Ansty Park", city: "Coventry", state: "Warwickshire", postcode: "CV7 9JU", country: "United Kingdom", occupancy: "Packaging manufacture", construction: "Steel frame, brick and block elevations", yearBuilt: 2011, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 9.6 * M, floodZone: 1 },
      { ref: "KP02", address: "Unit 2, Magna Park", city: "Lutterworth", state: "Leicestershire", postcode: "LE17 4XN", country: "United Kingdom", occupancy: "Finished goods warehouse", construction: "Steel frame, insulated metal cladding (mineral wool core)", yearBuilt: 2015, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 5.1 * M, floodZone: 1 },
      { ref: "KP03", address: "4 Centurion Way", city: "Leicester", state: "Leicestershire", postcode: "LE19 1WH", country: "United Kingdom", occupancy: "Print finishing", construction: "Reinforced concrete frame", yearBuilt: 2008, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 4.3 * M, floodZone: 1 },
      { ref: "KP04", address: "First Floor, Westwood Court", city: "Coventry", state: "Warwickshire", postcode: "CV4 8HS", country: "United Kingdom", occupancy: "Offices (head office)", construction: "Reinforced concrete frame", yearBuilt: 2018, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 1.2 * M, floodZone: 1 },
    ],
    declared: { totalTiv: 20.2 * M, locationCount: 4 },
    claims: [],
    nilClaims: "No claims reported in the period 01 November 2021 to 31 October 2026 (nil return).",
    survey: {
      date: "14 September 2026",
      ref: "RES-26-2210",
      surveyor: "M. Achterberg, Sample Risk Engineering (CFPA-E registered)",
      grade: "Good",
      summary: ["A well-managed packaging risk across four Midlands sites, all sprinklered and ARC monitored.", "No composite panel construction. Housekeeping and waste control are good.", "All recommendations raised at the 2024 survey have been completed."],
      sites: ["Fire alarm to BS 5839, ARC monitored at every site.", "Fire and Rescue Service attendance time: 7 minutes (Warwickshire FRS).", "Electrical installation inspected to BS 7671, last EICR April 2026 — no C1 or C2 observations.", "Flood: Environment Agency Flood Zone 1 at every site; no history of flooding."],
      recs: [
        { ref: "R-24-01", priority: "Medium", text: "Extend sprinkler protection to the baler enclosure at KP01", status: "Completed" },
        { ref: "R-24-02", priority: "Low", text: "Relocate external pallet stack 10 metres from the building at KP02", status: "Completed" },
      ],
    },
    sprinkler: { inspected: "02 September 2026", nextDue: "02 December 2026", status: "Serviceable at inspection" },
    currentPolicy: { insurer: "Meridian Indemnity UK plc (synthetic)", number: "MI/PROP/25/30174", pd: 19.1 * M, bi: 5.0 * M },
    emailNotes: ["Turnover for the current year is £18.4m, as on the proposal form and in the accounts.", "There have been no claims in the last five years.", "All survey recommendations from 2024 are complete."],
    coverNotes: ["A straightforward manufacturing and warehousing account with a nil claims record.", "All sites sprinklered to LPC rules and ARC monitored; no composite panels.", "Values have been updated by the client's surveyor this year."],
  },
  // ---------------------------------------------------------------- B
  {
    ref: "SUB-2026-0102",
    marketRef: "UK-PROP-2026-12",
    insured: "Fellgate Cold Chain Ltd",
    regNo: "FICT-08813350",
    regAddress: "Fellgate House, Follingsby Park, Gateshead NE10 8YA",
    started: 1999,
    trade: "Temperature-controlled storage and distribution of chilled and frozen foods",
    abi: "5210 — Cold storage and warehousing",
    broker: { firm: "Larkspur Risk Partners LLP", contact: "Tom Ashworth", title: "Senior Account Executive", email: "tom.ashworth@larkspurrisk.example" },
    inception: "01 January 2027",
    expiry: "31 December 2027",
    quoteBy: "27 November 2026",
    employees: 318,
    turnover: { proposal: 46_200_000, accounts: 46_200_000, prior: 42_900_000, email: 46_200_000 },
    grossProfit: 12_600_000,
    ebitda: 5_100_000,
    indemnityMonths: 24,
    excess: 50_000,
    locations: [
      { ref: "FG01", address: "Fellgate House, Follingsby Park", city: "Gateshead", state: "Tyne and Wear", postcode: "NE10 8YA", country: "United Kingdom", occupancy: "Cold storage", construction: "Steel frame, insulated panel (PIR core)", yearBuilt: 2009, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 14.8 * M, floodZone: 1 },
      { ref: "FG02", address: "Unit 6, Durham Gate", city: "Spennymoor", state: "County Durham", postcode: "DL16 6FR", country: "United Kingdom", occupancy: "Cold storage", construction: "Steel frame, insulated panel (PIR core)", yearBuilt: 2014, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 11.2 * M, floodZone: 1 },
      { ref: "FG03", address: "Teesside Park Distribution Centre", city: "Stockton-on-Tees", state: "County Durham", postcode: "TS17 7BT", country: "United Kingdom", occupancy: "Chilled distribution", construction: "Steel frame, insulated panel (PIR core)", yearBuilt: 2012, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 9.4 * M, floodZone: 2 },
      { ref: "FG04", address: "2 Kingsway North, Team Valley", city: "Gateshead", state: "Tyne and Wear", postcode: "NE11 0JH", country: "United Kingdom", occupancy: "Ambient warehouse", construction: "Steel frame, brick and block elevations", yearBuilt: 2003, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 6.1 * M, floodZone: 2 },
      { ref: "FG05", address: "Blyth Riverside Business Park", city: "Blyth", state: "Northumberland", postcode: "NE24 4RR", country: "United Kingdom", occupancy: "Cold storage", construction: "Steel frame, insulated panel (PIR core)", yearBuilt: 2017, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 8.7 * M, floodZone: 1 },
      { ref: "FG06", address: "Unit 11, Hownsgill Industrial Park", city: "Consett", state: "County Durham", postcode: "DH8 7NU", country: "United Kingdom", occupancy: "Vehicle workshop", construction: "Steel frame, metal cladding", yearBuilt: 2001, sprinklered: "No — not required", tiv: 2.3 * M, floodZone: 1 },
    ],
    declared: { totalTiv: 52.5 * M, locationCount: 6 },
    claims: [
      { ref: "CLM-3101", date: "2022-07-19", location: "FG02", cause: "Refrigeration breakdown", description: "Compressor failure; stock spoilage", status: "Closed", paid: 185_000, outstanding: 0 },
      { ref: "CLM-3102", date: "2024-02-03", location: "FG04", cause: "Storm damage", description: "Roof sheets lifted", status: "Closed", paid: 64_000, outstanding: 0 },
      { ref: "CLM-3103", date: "2025-11-22", location: "FG03", cause: "Escape of water", description: "Sprinkler pipe leak in dispatch area", status: "Open", paid: 38_000, outstanding: 22_000 },
    ],
    survey: {
      date: "02 October 2026",
      ref: "RES-26-2318",
      surveyor: "J. Mbeki, Sample Risk Engineering (CFPA-E registered)",
      grade: "Satisfactory",
      summary: ["A modern cold-chain operation across six North East sites.", "Insulated panels are PIR-cored and certificated to LPS 1181; no EPS panel found.", "Two recommendations remain open, both in progress."],
      sites: ["Fire alarm to BS 5839, ARC monitored at the cold stores.", "Fire and Rescue Service attendance time: 9 minutes.", "Refrigeration plant rooms segregated and fire-separated.", "Flood: FG03 and FG04 sit in Environment Agency Flood Zone 2."],
      recs: [
        { ref: "R-26-01", priority: "Medium", text: "Install thermal imaging of electrical panels in the FG01 plant room", status: "Open" },
        { ref: "R-26-02", priority: "Low", text: "Extend CCTV coverage of the FG04 yard", status: "Open" },
      ],
    },
    sprinkler: { inspected: "14 August 2026", nextDue: "14 November 2026", status: "Serviceable at inspection" },
    currentPolicy: { insurer: "Meridian Indemnity UK plc (synthetic)", number: "MI/PROP/26/41106", pd: 49.8 * M, bi: 12.0 * M },
    emailNotes: ["The risk engineering survey from October is attached.", "Turnover for the year is £46.2m.", "One escape-of-water claim at Stockton remains open; repair is complete and the reserve is for business interruption."],
    coverNotes: ["A North East cold-chain account with good protection and modest claims.", "Survey completed October 2026 — see attached.", "The vehicle workshop at Consett is not sprinklered and is separated from storage."],
    late: ["07_Risk_Engineering_Survey.pdf"],
  },
  // ---------------------------------------------------------------- C
  {
    ref: "SUB-2026-0103",
    marketRef: "UK-PROP-2026-13",
    insured: "Calderwick Timber & Joinery Group Ltd",
    regNo: "FICT-03390218",
    regAddress: "Riverside Works, Quay Road, Gloucester GL1 2TZ",
    started: 1978,
    trade: "Timber processing, joinery manufacture and builders' merchant supply",
    abi: "1610 — Sawmilling and planing of wood",
    broker: { firm: "Brightwater Commercial Broking Ltd", contact: "Aisha Kendrick", title: "Divisional Director", email: "aisha.kendrick@brightwater.example" },
    inception: "01 December 2026",
    expiry: "30 November 2027",
    quoteBy: "17 November 2026",
    employees: 406,
    turnover: { proposal: 64_800_000, accounts: 64_800_000, prior: 61_300_000, email: 64_800_000 },
    grossProfit: 15_900_000,
    ebitda: 6_200_000,
    indemnityMonths: 24,
    excess: 100_000,
    locations: [
      { ref: "CW01", address: "Riverside Works, Quay Road", city: "Gloucester", state: "Gloucestershire", postcode: "GL1 2TZ", country: "United Kingdom", occupancy: "Sawmill and timber processing", construction: "Steel frame, composite panel (EPS core) to processing hall", yearBuilt: 1986, sprinklered: "No — dust extraction only", tiv: 85.6 * M, floodZone: 3, notes: "Major fire 2024" },
      { ref: "CW02", address: "Severn Wharf Joinery, Bristol Road", city: "Gloucester", state: "Gloucestershire", postcode: "GL2 5DH", country: "United Kingdom", occupancy: "Joinery manufacture", construction: "Steel frame, composite panel (EPS core)", yearBuilt: 1994, sprinklered: "Partial — finishing shop only", tiv: 58.4 * M, floodZone: 3 },
      { ref: "CW03", address: "Tewkesbury Road Timber Yard", city: "Tewkesbury", state: "Gloucestershire", postcode: "GL20 8JD", country: "United Kingdom", occupancy: "Timber yard and kilns", construction: "Steel frame, metal cladding", yearBuilt: 2001, sprinklered: "No", tiv: 39.2 * M, floodZone: 3 },
      { ref: "CW04", address: "Unit 3, Worcester Six Business Park", city: "Worcester", state: "Worcestershire", postcode: "WR4 0AN", country: "United Kingdom", occupancy: "Builders' merchant", construction: "Steel frame, brick and block elevations", yearBuilt: 2010, sprinklered: "No", tiv: 25.2 * M, floodZone: 2 },
      { ref: "CW05", address: "8 Reading Road", city: "Pangbourne", state: "Berkshire", postcode: "RG8 7LR", country: "United Kingdom", occupancy: "Builders' merchant", construction: "Brick and timber roof", yearBuilt: 1972, sprinklered: "No", tiv: 16.8 * M, floodZone: 3 },
      { ref: "CW06", address: "Thames Valley Timber, Station Road", city: "Maidenhead", state: "Berkshire", postcode: "SL6 1AA", country: "United Kingdom", occupancy: "Timber warehouse", construction: "Steel frame, metal cladding", yearBuilt: 1998, sprinklered: "No", tiv: 23.6 * M, floodZone: 2 },
      { ref: "CW07", address: "Group Office, Brunswick Square", city: "Gloucester", state: "Gloucestershire", postcode: "GL1 1UG", country: "United Kingdom", occupancy: "Offices", construction: "Brick, slate roof", yearBuilt: 1890, sprinklered: "No", tiv: 6.4 * M, floodZone: 1 },
      { ref: "CW08", address: "Hempsted Timber Terminal", city: "Gloucester", state: "Gloucestershire", postcode: "GL2 5JN", country: "United Kingdom", occupancy: "Timber import terminal", construction: "Steel frame, metal cladding", yearBuilt: 1989, sprinklered: "No", tiv: 31.5 * M, floodZone: 3 },
      { ref: "CW09", address: "Upton Road Sawmill", city: "Tewkesbury", state: "Gloucestershire", postcode: "GL20 5DT", country: "United Kingdom", occupancy: "Sawmill", construction: "Timber frame, composite panel (EPS core)", yearBuilt: 1979, sprinklered: "No", tiv: 22.8 * M, floodZone: 3 },
      { ref: "CW10", address: "Caversham Wharf", city: "Reading", state: "Berkshire", postcode: "RG4 8AA", country: "United Kingdom", occupancy: "Builders' merchant", construction: "Brick and timber roof", yearBuilt: 1968, sprinklered: "No", tiv: 14.6 * M, floodZone: 3 },
      { ref: "CW11", address: "Marlow Road Joinery", city: "Henley-on-Thames", state: "Oxfordshire", postcode: "RG9 2HU", country: "United Kingdom", occupancy: "Joinery manufacture", construction: "Steel frame, composite panel (EPS core)", yearBuilt: 1991, sprinklered: "No", tiv: 18.9 * M, floodZone: 3 },
      { ref: "CW12", address: "Severn Bridge Distribution Park", city: "Chepstow", state: "Monmouthshire", postcode: "NP16 5UH", country: "United Kingdom", occupancy: "Timber warehouse", construction: "Steel frame, metal cladding", yearBuilt: 2004, sprinklered: "No", tiv: 26.2 * M, floodZone: 2 },
      { ref: "CW13", address: "Diglis Basin Works", city: "Worcester", state: "Worcestershire", postcode: "WR5 3BW", country: "United Kingdom", occupancy: "Kiln drying", construction: "Steel frame, metal cladding", yearBuilt: 1997, sprinklered: "No", tiv: 17.4 * M, floodZone: 3 },
      { ref: "CW14", address: "Windsor Road Timber", city: "Datchet", state: "Berkshire", postcode: "SL3 9HY", country: "United Kingdom", occupancy: "Builders' merchant", construction: "Brick and timber roof", yearBuilt: 1975, sprinklered: "No", tiv: 12.3 * M, floodZone: 3 },
      { ref: "CW15", address: "Lydney Harbour Sawmill", city: "Lydney", state: "Gloucestershire", postcode: "GL15 4ER", country: "United Kingdom", occupancy: "Sawmill", construction: "Timber frame, metal cladding", yearBuilt: 1983, sprinklered: "No", tiv: 16.8 * M, floodZone: 3 },
      { ref: "CW16", address: "Bourne End Timber Yard", city: "Bourne End", state: "Buckinghamshire", postcode: "SL8 5AS", country: "United Kingdom", occupancy: "Timber yard", construction: "Steel frame, metal cladding", yearBuilt: 1993, sprinklered: "No", tiv: 11.9 * M, floodZone: 3 },
      { ref: "CW17", address: "Evesham Road Joinery", city: "Pershore", state: "Worcestershire", postcode: "WR10 2DA", country: "United Kingdom", occupancy: "Joinery manufacture", construction: "Steel frame, composite panel (EPS core)", yearBuilt: 1988, sprinklered: "No", tiv: 15.4 * M, floodZone: 2 },
      { ref: "CW18", address: "Abingdon Wharf", city: "Abingdon", state: "Oxfordshire", postcode: "OX14 5AX", country: "United Kingdom", occupancy: "Builders' merchant", construction: "Brick and timber roof", yearBuilt: 1971, sprinklered: "No", tiv: 13.2 * M, floodZone: 3 },
    ],
    declared: { totalTiv: 0, locationCount: 18 },
    claims: [
      { ref: "CLM-4201", date: "2022-03-11", location: "CW03", cause: "Fire", description: "Kiln fire; contained by brigade", status: "Closed", paid: 420_000, outstanding: 0 },
      { ref: "CLM-4202", date: "2023-01-17", location: "CW02", cause: "Flood", description: "River Severn flooding of finishing shop", status: "Closed", paid: 880_000, outstanding: 0 },
      { ref: "CLM-4203", date: "2024-06-04", location: "CW01", cause: "Fire", description: "Dust explosion and fire in processing hall; extensive EPS panel involvement", status: "Closed", paid: 6_200_000, outstanding: 0 },
      { ref: "CLM-4204", date: "2025-02-26", location: "CW05", cause: "Flood", description: "Thames flood water to ground floor", status: "Closed", paid: 310_000, outstanding: 0 },
      { ref: "CLM-4206", date: "2021-12-08", location: "CW09", cause: "Fire", description: "Saw dust fire in extraction ducting", status: "Closed", paid: 510_000, outstanding: 0 },
      { ref: "CLM-4207", date: "2024-01-05", location: "CW13", cause: "Flood", description: "Severn flooding of kiln yard", status: "Closed", paid: 690_000, outstanding: 0 },
      { ref: "CLM-4208", date: "2024-11-23", location: "CW10", cause: "Flood", description: "Thames flooding of yard and stock", status: "Closed", paid: 455_000, outstanding: 0 },
      { ref: "CLM-4209", date: "2025-09-14", location: "CW11", cause: "Fire", description: "Spray booth fire", status: "Closed", paid: 760_000, outstanding: 0 },
      { ref: "CLM-4205", date: "2026-05-30", location: "CW01", cause: "Fire", description: "Saw-line fire; partial roof loss", status: "Open", paid: 240_000, outstanding: 390_000 },
    ],
    survey: {
      date: "21 August 2026",
      ref: "RES-26-1904",
      surveyor: "K. Lindqvist, Sample Risk Engineering (CFPA-E registered)",
      grade: "Below average",
      summary: ["A high-hazard woodworking account with recurrent fire losses and significant river flood exposure.", "Composite panel (EPS core) remains in the processing hall at CW01 and throughout CW02.", "Dust extraction is in place but not to current standards; three high-priority recommendations remain open."],
      sites: ["Fire alarm to BS 5839 at CW01 and CW02; not ARC monitored.", "Fire and Rescue Service attendance time: 12 minutes.", "Flood: CW01, CW02, CW03 and CW05 sit in Environment Agency Flood Zone 3; CW02 and CW05 flooded in the last five years.", "Hot work permits not consistently used by contractors."],
      recs: [
        { ref: "R-01-01", priority: "High", text: "Replace EPS composite panel in the CW01 processing hall with non-combustible construction", status: "Open" },
        { ref: "R-01-02", priority: "High", text: "Upgrade dust extraction to ATEX-compliant spark detection and suppression", status: "Open" },
        { ref: "R-02-01", priority: "High", text: "Provide a flood resilience plan for CW02, including raised storage of finished joinery", status: "Open" },
        { ref: "R-03-01", priority: "Medium", text: "Introduce a written hot work permit system for all contractors", status: "Open" },
      ],
    },
    sprinkler: { inspected: "11 February 2026", nextDue: "11 May 2026", status: "Partial system at CW02 finishing shop only" },
    currentPolicy: { insurer: "Meridian Indemnity UK plc (synthetic)", number: "MI/PROP/25/22817", pd: 368.0 * M, bi: 15.0 * M },
    emailFacts: ["Requested limit: GBP 400,000,000 any one loss", "Contingent business interruption: required for two key timber suppliers"],
    emailNotes: ["Turnover is £64.8m for the year.", "The 2024 processing-hall fire at Gloucester is closed; the client has rebuilt but EPS panels remain in part of the hall pending budget.", "The incumbent is looking to restructure terms at renewal."],
    coverNotes: ["A substantial timber and joinery account with a challenging claims record.", "The 2024 dust explosion and fire at CW01 cost £6.2m.", "Several sites sit close to the Severn and the Thames and have flooded recently."],
  },
  // ---------------------------------------------------------------- D
  {
    ref: "SUB-2026-0104",
    marketRef: "UK-PROP-2026-14",
    insured: "Ossington Food Ingredients Ltd",
    regNo: "FICT-02284419",
    regAddress: "12 Meridian Square, Birmingham B1 1AA",
    started: 1996,
    trade: "Manufacture, storage and distribution of food ingredients",
    abi: "1089 — Food ingredient manufacture",
    broker: { firm: "Northgate Specialty Partners LLP", contact: "Helen Mercer", title: "Senior Account Executive", email: "helen.mercer@northgatespecialty.example" },
    inception: "01 November 2026",
    expiry: "31 October 2027",
    quoteBy: "16 October 2026",
    employees: 486,
    turnover: { proposal: 87_500_000, accounts: 92_100_000, prior: 84_700_000, email: 93_800_000 },
    grossProfit: 22_900_000,
    ebitda: 8_400_000,
    indemnityMonths: 24,
    excess: 75_000,
    locations: [
      { ref: "OF01", address: "Unit 4, Meridian Industrial Estate", city: "Birmingham", state: "West Midlands", postcode: "B11 2AB", country: "United Kingdom", occupancy: "Distribution warehouse", construction: "Steel frame, brick and block elevations", yearBuilt: 1998, sprinklered: "Yes — LPS 1048", tiv: 28.3 * M, floodZone: 1 },
      { ref: "OF02", address: "Unit 7, Riverside Industrial Park", city: "Slough", state: "Berkshire", postcode: "SL1 4AB", country: "United Kingdom", occupancy: "Food ingredient blending", construction: "Steel frame, insulated panel (PIR core)", yearBuilt: 2004, sprinklered: "Yes — LPS 1048", tiv: 30.3 * M, floodZone: 2 },
      { ref: "OF03", address: "14 Foundry Way", city: "West Bromwich", state: "West Midlands", postcode: "B70 9AA", country: "United Kingdom", occupancy: "Food ingredient manufacturing", construction: "Brick and steel, part composite panel", yearBuilt: 1987, sprinklered: "Yes — monitored", tiv: 44.3 * M, floodZone: 1 },
      { ref: "OF04", address: "3 Mill Lane", city: "Derby", state: "Derbyshire", postcode: "DE21 4ZZ", country: "United Kingdom", occupancy: "Cold storage", construction: "Steel frame, insulated panel (PIR core)", yearBuilt: 2010, sprinklered: "Yes — LPS 1048", tiv: 31.2 * M, floodZone: 2 },
      { ref: "OF05", address: "18 Station Road", city: "Cardiff", state: "South Glamorgan", postcode: "CF24 5GH", country: "United Kingdom", occupancy: "Office / laboratory", construction: "Reinforced concrete frame", yearBuilt: 2018, sprinklered: "Partial", tiv: 11.0 * M, floodZone: 1 },
      { ref: "OF06", address: "Warehouse 2, East Park", city: "Coalville", state: "Leicestershire", postcode: "LE67 1QT", country: "United Kingdom", occupancy: "Distribution warehouse", construction: "Steel frame, metal cladding", yearBuilt: 2001, sprinklered: "Yes — LPS 1048", tiv: 22.5 * M, floodZone: 1 },
      { ref: "OF07", address: "East Midlands Manufacturing Campus", city: "Newark", state: "Nottinghamshire", postcode: "NG24 2QF", country: "United Kingdom", occupancy: "Food manufacturing", construction: "Brick and concrete, part composite panel", yearBuilt: 1992, sprinklered: "Yes — monitored", tiv: 60.3 * M, floodZone: 2 },
      { ref: "OF08", address: "20 Canal Road", city: "Salford", state: "Greater Manchester", postcode: "M5 4TT", country: "United Kingdom", occupancy: "Packaging / processing", construction: "Steel frame, metal cladding", yearBuilt: 2006, sprinklered: "Yes", tiv: 20.0 * M, floodZone: 2 },
      { ref: "OF09", address: "", city: "Rotherham", state: "South Yorkshire", postcode: "S60 1XX", country: "United Kingdom", occupancy: "Cold storage", construction: "Steel frame, insulated panel (PIR core)", yearBuilt: 2009, sprinklered: "Yes — LPS 1048", tiv: 23.1 * M, floodZone: 1, notes: "Street address missing" },
      { ref: "OF10", address: "27 Riverside Road", city: "Reading", state: "Berkshire", postcode: "RG2 0RP", country: "United Kingdom", occupancy: "Cold storage", construction: "Steel frame, insulated panel (PIR core)", yearBuilt: 1996, sprinklered: "Yes — LPS 1048", tiv: 26.8 * M, floodZone: 2 },
      { ref: "OF10B", address: "27 Riverside Rd", city: "Reading", state: "Berkshire", postcode: "RG2 0RP", country: "United Kingdom", occupancy: "Cold storage", construction: "Steel frame, insulated panel (PIR core)", yearBuilt: 1996, sprinklered: "Yes — LPS 1048", tiv: 25.9 * M, floodZone: 2, notes: "Likely duplicate of OF10" },
    ],
    // Ten premises declared; the rows hold eleven and total more than the summary says.
    declared: { totalTiv: 296.4 * M, locationCount: 10 },
    claims: [
      { ref: "CLM-2601", date: "2021-11-09", location: "OF06", cause: "Storm damage", description: "Roof and stock damage", status: "Closed", paid: 290_000, outstanding: 0 },
      { ref: "CLM-2602", date: "2022-06-03", location: "OF08", cause: "Escape of water", description: "Processing line downtime", status: "Closed", paid: 410_000, outstanding: 0 },
      { ref: "CLM-2603", date: "2023-03-21", location: "OF07", cause: "Electrical fire", description: "Major fire; reinstatement completed", status: "Closed", paid: 6_250_000, outstanding: 0 },
      { ref: "CLM-2604", date: "2024-08-16", location: "OF02", cause: "Flood", description: "Surface water and stock damage", status: "Closed", paid: 1_150_000, outstanding: 50_000 },
      { ref: "CLM-2605", date: "2025-01-18", location: "OF10", cause: "Escape of water", description: "Outstanding contractor and business interruption", status: "Open", paid: 320_000, outstanding: 180_000 },
    ],
    survey: {
      date: "17 August 2026",
      ref: "RES-26-1847",
      surveyor: "P. Varga, Sample Risk Engineering (CFPA-E registered)",
      grade: "Satisfactory",
      summary: ["Manufacturing, storage and distribution risks across ten declared premises.", "Protection is adequate at the principal manufacturing sites but varies between premises.", "Flood screening applies to four locations; it is not a property-level assessment."],
      sites: ["Sprinkler systems at OF03 and OF07 are monitored; elsewhere protection is to LPS 1048.", "Fire and Rescue Service attendance time: 8 minutes.", "OF07 electrical distribution upgraded after the 2023 fire; thermography evidence not supplied."],
      recs: [
        { ref: "R-07-02", priority: "High", text: "Provide completed electrical thermography evidence for OF07", status: "Open" },
        { ref: "R-02-01", priority: "High", text: "Obtain an updated flood resilience plan for OF02", status: "Open" },
        { ref: "R-10-01", priority: "Medium", text: "Confirm permanent repair of recurring pipework issue at OF10", status: "Open" },
      ],
    },
    sprinkler: { inspected: "31 March 2026", nextDue: "30 June 2026", status: "Serviceable at inspection — next inspection overdue at renewal" },
    currentPolicy: { insurer: "Meridian Indemnity UK plc (synthetic)", number: "MI/PROP/25/48117", pd: 268.4 * M, bi: 72.5 * M },
    priorOnly: [{ ref: "OF11", address: "Unit 9, Hams Hall Distribution Park", city: "Coleshill", state: "Warwickshire", postcode: "B46 1AL", country: "United Kingdom", occupancy: "Distribution warehouse", construction: "Steel frame, metal cladding", yearBuilt: 2002, sprinklered: "Yes", tiv: 18.4 * M, floodZone: 1 }],
    emailNotes: ["Turnover is expected to be around £93.8m for the next year; the proposal form used the figure available when it was signed.", "The current programme has 10 locations.", "The 2023 fire at the Newark campus is closed and reinstatement is complete."],
    coverNotes: ["A multi-site food ingredients account with manufacturing and cold-storage exposures.", "Values have increased materially on the expiring policy.", "One water-damage claim remains open at Reading."],
  },
  // ---------------------------------------------------------------- E
  {
    ref: "SUB-2026-0105",
    marketRef: "UK-PROP-2026-15",
    insured: "Tavistock Engineering Services Ltd",
    regNo: "FICT-07734102",
    regAddress: "Unit 9, Pitts Cleave Industrial Estate, Tavistock PL19 0PY",
    started: 2012,
    trade: "Precision machining and fabrication",
    abi: "2562 — Machining",
    broker: { firm: "Hollins & Ward Insurance Services", contact: "Sam Hollins", title: "Director", email: "sam.hollins@hollinsward.example" },
    inception: "01 January 2027",
    expiry: "31 December 2027",
    quoteBy: "04 December 2026",
    employees: 58,
    turnover: { proposal: 7_900_000, accounts: 7_900_000, prior: 7_400_000, email: 7_900_000 },
    grossProfit: 2_100_000,
    ebitda: 900_000,
    indemnityMonths: 12,
    excess: 10_000,
    locations: [
      { ref: "TE01", address: "Unit 9, Pitts Cleave Industrial Estate", city: "Tavistock", state: "Devon", postcode: "PL19 0PY", country: "United Kingdom", occupancy: "Precision machining", construction: "Steel frame, metal cladding", yearBuilt: 1999, sprinklered: "No", tiv: 3.4 * M, floodZone: 1 },
      { ref: "TE02", address: "Unit 2, Langage Business Park", city: "Plymouth", state: "Devon", postcode: "PL7 5JY", country: "United Kingdom", occupancy: "Fabrication", construction: "Steel frame, metal cladding", yearBuilt: 2006, sprinklered: "No", tiv: 2.1 * M, floodZone: 2 },
    ],
    declared: { totalTiv: 5.5 * M, locationCount: 2 },
    claims: [{ ref: "CLM-5101", date: "2023-09-14", location: "TE02", cause: "Theft", description: "Break-in; tooling stolen", status: "Closed", paid: 46_000, outstanding: 0 }],
    survey: {
      date: "09 March 2025",
      ref: "RES-25-0412",
      surveyor: "L. Pascoe, Sample Risk Engineering",
      grade: "Satisfactory",
      summary: ["Two light-engineering sites in Devon."],
      sites: ["Intruder alarm to BS EN 50131; fire alarm not monitored."],
      recs: [{ ref: "R-25-01", priority: "Medium", text: "Install ARC monitoring of the fire alarm at TE01", status: "Open" }],
    },
    sprinkler: { inspected: "n/a", nextDue: "n/a", status: "No sprinkler system" },
    currentPolicy: { insurer: "Meridian Indemnity UK plc (synthetic)", number: "MI/PROP/26/50981", pd: 5.2 * M, bi: 2.0 * M },
    emailNotes: ["Sending what the client has given us so far; the schedule is still being finalised.", "Claims information is in the attached document."],
    coverNotes: ["Small engineering account, two sites in Devon."],
    // No schedule of values and no spreadsheet loss run; untitled files.
    omit: ["03_Schedule_of_Values_Current.xlsx", "04_Schedule_of_Values_Prior_Year.xlsx", "05_Claims_Experience_5Y.xlsx", "08_Sprinkler_Inspection_Certificate.pdf", "10_Draft_Slip.pdf", "13_Attachment_Index.pdf"],
    rename: {
      "01_Broker_Cover_Note.pdf": "Document_1.pdf",
      "02_Property_Proposal_Form.pdf": "Scan_20261102.pdf",
      "06_Carrier_Loss_Run.pdf": "Attachment_3.pdf",
      "07_Risk_Engineering_Survey.pdf": "Attachment_4.pdf",
      "11_Financial_Accounts_Extract.pdf": "Accounts_summary.pdf",
    },
  },
  // ---------------------------------------------------------------- F
  {
    ref: "SUB-2026-0106",
    marketRef: "UK-PROP-2026-16",
    insured: "Harrowgate Retail Logistics plc",
    regNo: "FICT-04417730",
    regAddress: "Harrowgate House, Daventry International Rail Freight Terminal, Daventry NN6 7GX",
    started: 1994,
    trade: "Retail distribution, e-commerce fulfilment and chilled logistics",
    abi: "5210 — Warehousing and storage",
    broker: { firm: "Thamesgate Wholesale Brokers Ltd (Lloyd's broker)", contact: "Olivia Marsh", title: "Divisional Director, Property", email: "olivia.marsh@thamesgatewholesale.example" },
    inception: "01 January 2027",
    expiry: "31 December 2027",
    quoteBy: "27 November 2026",
    employees: 2_380,
    turnover: { proposal: 412_000_000, accounts: 412_000_000, prior: 389_000_000, email: 412_000_000 },
    grossProfit: 58_000_000,
    ebitda: 31_000_000,
    indemnityMonths: 18,
    excess: 250_000,
    locations: [
      { ref: "HR01", address: "Harrowgate House, DIRFT", city: "Daventry", state: "Northamptonshire", postcode: "NN6 7GX", country: "United Kingdom", occupancy: "National distribution centre", construction: "Steel frame, insulated metal cladding (mineral wool core)", yearBuilt: 2014, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 74 * M, floodZone: 1 },
      { ref: "HR02", address: "Plot 4, Magna Park", city: "Lutterworth", state: "Leicestershire", postcode: "LE17 4XN", country: "United Kingdom", occupancy: "E-commerce fulfilment centre", construction: "Steel frame, insulated metal cladding (mineral wool core)", yearBuilt: 2019, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 66 * M, floodZone: 1 },
      { ref: "HR03", address: "Unit 1, Hams Hall Distribution Park", city: "Coleshill", state: "Warwickshire", postcode: "B46 1AL", country: "United Kingdom", occupancy: "Chilled distribution", construction: "Steel frame, insulated panel (PIR core)", yearBuilt: 2008, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 48 * M, floodZone: 1 },
      { ref: "HR04", address: "Prologis Park, Midpoint Way", city: "Middlewich", state: "Cheshire", postcode: "CW10 0QJ", country: "United Kingdom", occupancy: "Regional distribution centre", construction: "Steel frame, metal cladding", yearBuilt: 2012, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 42 * M, floodZone: 1 },
      { ref: "HR05", address: "Unit 6, Sherburn Commercial Park", city: "Wigan", state: "Greater Manchester", postcode: "WN2 4GH", country: "United Kingdom", occupancy: "Returns processing", construction: "Steel frame, metal cladding", yearBuilt: 2006, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 28 * M, floodZone: 2 },
      { ref: "HR06", address: "Panattoni Park", city: "Northampton", state: "Northamptonshire", postcode: "NN4 7BF", country: "United Kingdom", occupancy: "Distribution warehouse", construction: "Steel frame, insulated metal cladding (mineral wool core)", yearBuilt: 2021, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 36 * M, floodZone: 1 },
      { ref: "HR07", address: "Harrowgate Court, Grange Park", city: "Northampton", state: "Northamptonshire", postcode: "NN4 5EZ", country: "United Kingdom", occupancy: "Offices (head office)", construction: "Reinforced concrete frame", yearBuilt: 2016, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 12 * M, floodZone: 1 },
      { ref: "HR08", address: "Unit 3, Centrum 100", city: "Burton upon Trent", state: "Staffordshire", postcode: "DE14 2WF", country: "United Kingdom", occupancy: "Distribution warehouse", construction: "Steel frame, metal cladding", yearBuilt: 2010, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 14 * M, floodZone: 2 },
    ],
    declared: { totalTiv: 0, locationCount: 8 },
    claims: [
      { ref: "CLM-6101", date: "2022-02-18", location: "HR04", cause: "Storm damage", description: "Roof sheeting lifted in Storm Eunice", status: "Closed", paid: 185_000, outstanding: 0 },
      { ref: "CLM-6102", date: "2024-07-09", location: "HR02", cause: "Escape of water", description: "Sprinkler head damaged by forklift", status: "Closed", paid: 96_000, outstanding: 0 },
    ],
    survey: {
      date: "02 September 2026",
      ref: "RES-26-2391",
      surveyor: "H. Okafor, Sample Risk Engineering (CFPA-E registered)",
      grade: "Good",
      summary: ["A large, modern distribution portfolio across the Midlands and North West.", "Every site sprinklered to LPC rules; the one PIR-core building is compartmented and sprinklered.", "Management of contractors and hot work is good."],
      sites: ["Fire alarm to BS 5839, ARC monitored at every site.", "Fire and Rescue Service attendance time: 9 minutes.", "Flood: two sites in Environment Agency Flood Zone 2, none in Zone 3."],
      recs: [{ ref: "R-26-01", priority: "Medium", text: "Install high-level flame detection in the HR03 chilled chamber", status: "Open" }],
    },
    sprinkler: { inspected: "11 August 2026", nextDue: "11 November 2026", status: "Serviceable at inspection" },
    currentPolicy: { insurer: "Lloyd's subscription market (synthetic)", number: "B0999TG2025PROP04", pd: 301 * M, bi: 82 * M },
    emailNotes: [
      "This is a Lloyd's open-market placement. The slip is attached; Syndicate 9902 (Ashgrove) leads.",
      "The order is already over-subscribed, so written lines will sign down.",
      "We would welcome a following line on the leader's terms.",
    ],
    coverNotes: ["A large, well-protected distribution account, renewing in the London market.", "Leader's terms are on the attached MRC slip."],
    omit: ["04_Schedule_of_Values_Prior_Year.xlsx"],
    slip: {
      umr: "B0999TG2027PROP16",
      type: "Property Damage and Business Interruption — open market",
      interest: "All Risks of physical loss or damage to property, and consequent business interruption, at the scheduled premises",
      sumInsured: 320 * M,
      deductible: 250_000,
      premium100: 712_000,
      brokeragePct: 17.5,
      orderPct: 100,
      conditions: ["LMA3100 Sanctions Limitation and Exclusion Clause", "NMA2918 War and Terrorism Exclusion Endorsement", "Several liability notice LMA5096", "Premium payment clause LSW3001 — 60 days"],
      subjectivities: ["Satisfactory survey of HR03 within 60 days of inception", "Updated valuation for HR01 by 31 March 2027"],
      leader: "Syndicate 9902 (Ashgrove)",
      lines: [
        { market: "Syndicate 9902 (Ashgrove)", pct: 25, lead: true },
        { market: "Syndicate 9915 (Calderwood)", pct: 20 },
        { market: "Syndicate 9921 (Pembury)", pct: 20 },
        { market: "Northbridge Insurance Company UK Ltd (synthetic)", pct: 25 },
        { market: "Syndicate 9933 (Wexcombe)", pct: 20 },
        { market: "Kestrel Re UK Ltd (synthetic)", pct: 25 },
      ],
    },
  },
  // ---------------------------------------------------------------- G
  {
    ref: "SUB-2026-0107",
    marketRef: "UK-PROP-2026-17",
    insured: "Severnside Maltings Ltd",
    regNo: "FICT-02218845",
    regAddress: "The Maltings, Diglis Road, Worcester WR5 3BW",
    started: 1972,
    trade: "Malt production and grain storage",
    abi: "1106 — Manufacture of malt",
    broker: { firm: "Thamesgate Wholesale Brokers Ltd (Lloyd's broker)", contact: "Daniel Okoro", title: "Facultative Reinsurance Broker", email: "daniel.okoro@thamesgatewholesale.example" },
    inception: "01 February 2027",
    expiry: "31 January 2028",
    quoteBy: "08 January 2027",
    employees: 210,
    turnover: { proposal: 96_000_000, accounts: 96_000_000, prior: 91_000_000, email: 96_000_000 },
    grossProfit: 14_000_000,
    ebitda: 7_600_000,
    indemnityMonths: 12,
    excess: 150_000,
    locations: [
      { ref: "SM01", address: "The Maltings, Diglis Road", city: "Worcester", state: "Worcestershire", postcode: "WR5 3BW", country: "United Kingdom", occupancy: "Malting and kilning", construction: "Brick and timber, part steel frame", yearBuilt: 1931, sprinklered: "No", tiv: 22 * M, floodZone: 3 },
      { ref: "SM02", address: "Riverside Grain Terminal, Severn Road", city: "Tewkesbury", state: "Gloucestershire", postcode: "GL20 5TU", country: "United Kingdom", occupancy: "Grain storage (silos)", construction: "Reinforced concrete silos, steel intake buildings", yearBuilt: 1968, sprinklered: "No", tiv: 16 * M, floodZone: 3 },
      { ref: "SM03", address: "Unit 12, Shire Business Park", city: "Worcester", state: "Worcestershire", postcode: "WR4 9FA", country: "United Kingdom", occupancy: "Packing and dispatch", construction: "Steel frame, metal cladding", yearBuilt: 2009, sprinklered: "Yes — LPC rules, LPS 1048 certificated", tiv: 12 * M, floodZone: 1 },
      { ref: "SM04", address: "Upton Road Maltings", city: "Upton upon Severn", state: "Worcestershire", postcode: "WR8 0LR", country: "United Kingdom", occupancy: "Malting", construction: "Brick, timber floors", yearBuilt: 1908, sprinklered: "No", tiv: 10 * M, floodZone: 2 },
    ],
    declared: { totalTiv: 0, locationCount: 4 },
    claims: [
      { ref: "CLM-7101", date: "2024-01-05", location: "SM02", cause: "Flood", description: "River Severn flood; intake pit and conveyors", status: "Closed", paid: 640_000, outstanding: 0 },
      { ref: "CLM-7102", date: "2025-11-27", location: "SM01", cause: "Fire", description: "Kiln fire contained to one floor", status: "Open", paid: 210_000, outstanding: 290_000 },
    ],
    survey: {
      date: "21 October 2026",
      ref: "RES-26-2604",
      surveyor: "R. Lindqvist, Sample Risk Engineering (CFPA-E registered)",
      grade: "Fair",
      summary: ["A malting and grain-storage risk on the River Severn.", "Three of four sites unsprinklered; dust explosion and kiln fire are the main hazards.", "Two sites lie in Environment Agency Flood Zone 3 and have flooded before."],
      sites: ["Fire alarm to BS 5839, ARC monitored at SM01 and SM03 only.", "Fire and Rescue Service attendance time: 11 minutes.", "Demountable flood barriers held at SM02; not deployed in the 2024 event."],
      recs: [
        { ref: "R-26-11", priority: "High", text: "Provide a written flood emergency plan with barrier deployment drills at SM02", status: "Open" },
        { ref: "R-26-12", priority: "High", text: "Install spark detection and extinguishing on the SM01 kiln exhaust", status: "Open" },
      ],
    },
    sprinkler: { inspected: "14 May 2026", nextDue: "14 November 2026", status: "Serviceable at inspection (SM03 only)" },
    currentPolicy: { insurer: "Northgate Mutual Insurance plc (synthetic)", number: "NGM/PROP/26/1187", pd: 57 * M, bi: 13 * M },
    emailNotes: [
      "Northgate Mutual is ceding 80% of this risk on a facultative basis and keeps 20% for its own account.",
      "Syndicate 9902 (Ashgrove) leads the facultative slip; the order is not yet complete.",
      "The kiln fire claim at Worcester is still open.",
    ],
    coverNotes: ["Facultative reinsurance of Northgate Mutual's property risk on a Severn-side maltings group.", "Flood is the main accumulation concern; see the survey."],
    omit: ["04_Schedule_of_Values_Prior_Year.xlsx"],
    slip: {
      umr: "B0999TG2027FAC017",
      type: "Facultative Reinsurance — Property Damage and Business Interruption",
      reinsured: "Northgate Mutual Insurance plc (synthetic)",
      reinsuredRetentionPct: 20,
      interest: "As original: All Risks of physical loss or damage and consequent business interruption",
      sumInsured: 74 * M,
      deductible: 150_000,
      premium100: 286_000,
      brokeragePct: 12.5,
      orderPct: 80,
      conditions: ["Follow the settlements of the Reinsured", "LMA3100 Sanctions Limitation and Exclusion Clause", "LMA5400 Property Cyber and Data Exclusion", "NMA2918 War and Terrorism Exclusion Endorsement", "Claims cooperation clause"],
      subjectivities: ["Written flood emergency plan for SM02 within 30 days of inception"],
      leader: "Syndicate 9902 (Ashgrove)",
      lines: [
        { market: "Syndicate 9902 (Ashgrove)", pct: 30, lead: true },
        { market: "Syndicate 9915 (Calderwood)", pct: 20 },
        { market: "Syndicate 9921 (Pembury)", pct: 20 },
      ],
    },
  },
];

/** A declared total of 0 means the pack declares exactly what its rows add up to. */
const PACKS: Pack[] = PACKS_RAW.map((p) => ({ ...p, declared: { ...p.declared, totalTiv: p.declared.totalTiv || p.locations.reduce((t, l) => t + l.tiv, 0) } }));

// ---------------------------------------------------------------------------
// Documents
// ---------------------------------------------------------------------------

const header = (p: Pack) => `Synthetic test submission • ${p.marketRef} • ${p.insured} (fictional)`;
/** BI sum insured: annual gross profit across the indemnity period. */
const biSum = (p: Pack) => Math.round((p.grossProfit * p.indemnityMonths) / 12);
const totalRows = (p: Pack) => p.locations.reduce((s, l) => s + l.tiv, 0);
const split = (tiv: number) => ({ b: Math.round(tiv * 0.45), pm: Math.round(tiv * 0.25), st: Math.round(tiv * 0.15), bi: Math.round(tiv * 0.15) });

function brokerEmail(p: Pack): string {
  return [
    `From: ${p.broker.email}`,
    "To: commercial.property@insurer.example",
    `Subject: Submission ${p.inception} | ${p.insured} | Property & BI`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="utf-8"',
    "",
    "Good morning,",
    "",
    `Please find attached our submission for ${p.insured}, inception ${p.inception}.`,
    "",
    `Insured: ${p.insured}`,
    `Broker: ${p.broker.firm}`,
    `Requested inception: ${p.inception}`,
    `Quote deadline: ${p.quoteBy}`,
    `Total sum insured: GBP ${p.declared.totalTiv.toLocaleString("en-GB")} (declared value)`,
    `BI indemnity period: ${p.indemnityMonths} months`,
    `Target excess: GBP ${p.excess.toLocaleString("en-GB")}`,
    ...(p.emailFacts ?? []),
    "",
    "A few points to flag:",
    ...p.emailNotes.map((n) => `- ${n}`),
    "",
    "Could you please provide an indicative quotation and terms?",
    "",
    "Thanks,",
    p.broker.contact,
    p.broker.title,
    p.broker.firm,
    "",
  ].join("\r\n");
}

function coverNote(p: Pack): string[] {
  return [
    "# COMMERCIAL PROPERTY & BUSINESS INTERRUPTION — BROKER COVER NOTE",
    `Insured: ${p.insured}`,
    `Broker: ${p.broker.firm}`,
    `Inception: ${p.inception}`,
    "",
    "# Nature of business",
    p.trade + ".",
    "",
    "# Requested cover",
    `Property Damage — All Risks — ${gbp(p.declared.totalTiv)} declared value; location schedule attached`,
    `Business Interruption — Gross Profit — ${gbp(p.grossProfit)}, ${p.indemnityMonths} month indemnity period`,
    "Flood and subsidence — included as per schedule",
    "Terrorism — quotation required",
    "",
    "# Broker commentary",
    ...p.coverNotes.map((n) => `• ${n}`),
    "",
    "Requested response: indicative terms, price, key subjectivities and any material information requirements.",
  ];
}

function proposalForm(p: Pack): string[] {

  const s = split(p.declared.totalTiv);
  return [
    "# COMMERCIAL PROPERTY & BUSINESS INTERRUPTION — PROPOSAL FORM",
    "# A. Business and general details",
    `Proposer / trading name: ${p.insured}`,
    `Company registration number: ${p.regNo}`,
    `Registered office: ${p.regAddress}`,
    `Trade / nature of business: ${p.trade}`,
    `ABI trade code: ${p.abi}`,
    `Date business started: ${p.started}`,
    `Requested inception: ${p.inception}`,
    `Period of insurance: ${p.inception} to ${p.expiry}`,
    `Annual turnover: ${gbp(p.turnover.proposal)}`,
    `Number of employees: ${p.employees}`,
    `Number of premises declared: ${p.declared.locationCount}`,
    "",
    "# B. Property damage",
    "Cover requested: All Risks",
    `Total sum insured: ${gbp(p.declared.totalTiv)}`,
    `Buildings declared value: ${gbp(s.b)}`,
    `Plant & machinery: ${gbp(s.pm)}`,
    `Stock: ${gbp(s.st)}`,
    `Business interruption gross profit: ${gbp(p.grossProfit)}`,
    `Business interruption sum insured: ${gbp(biSum(p))} (gross profit over ${p.indemnityMonths} months)`,
    "Basis of settlement: Reinstatement, Day One (uplift 15%)",
    `BI indemnity period: ${p.indemnityMonths} months`,
    `Excess: ${gbp(p.excess)}`,
    "",
    "# C. Protection and property",
    `Automatic sprinkler protection: ${p.locations.every((l) => /^yes/i.test(l.sprinklered)) ? "Yes — all sites, LPC rules" : "Not at all sites — see schedule"}`,
    `Composite panel construction: ${p.locations.some((l) => /eps/i.test(l.construction)) ? "Yes — EPS core at some sites" : p.locations.some((l) => /panel/i.test(l.construction)) ? "Yes — PIR / mineral wool core only" : "None"}`,
    `History of flooding: ${p.claims.some((c) => /flood/i.test(c.cause)) ? "Yes — see claims experience" : "No"}`,
    "",
    "# D. General",
    `Previous insurer: ${p.currentPolicy.insurer}`,
    `Previous policy number: ${p.currentPolicy.number}`,
    "Any insurer declined or cancelled cover: No",
    `Prior losses (last 5 years): ${p.claims.length === 0 ? "None" : `${p.claims.length} — see claims experience`}`,
    "",
    "The information provided is believed to be correct as at the date of submission.",
  ].filter((l, i, a) => !(l === "" && a[i - 1] === ""));
}

function priorYearSov(p: Pack): XLSX.WorkBook {
  const rows: (string | number)[][] = [
    [`${p.insured.toUpperCase()} — PRIOR-YEAR SCHEDULE OF VALUES`],
    ["Valuation date", "30 Sep 2025", "Policy year", "2025/26"],
    [],
    ["Location ID", "Risk Address", "Postcode", "Buildings (£)", "Plant & Machinery (£)", "Stock (£)", "BI Gross Profit (£)", "Total Sum Insured (£)", "Status"],
  ];
  // Last year's values move by different amounts per site, as real revaluations do.
  const factors = [0.93, 0.96, 0.78, 0.94, 1.0, 0.91, 0.84, 0.97];
  const rowsFor = [...p.locations.filter((x) => !/duplicate/i.test(x.notes ?? "")), ...(p.priorOnly ?? [])];
  rowsFor.forEach((l, i) => {
    const s = split(l.tiv * (p.priorOnly?.includes(l) ? 1 : factors[i % factors.length]));
    rows.push([l.ref, l.address, l.postcode, s.b, s.pm, s.st, s.bi, s.b + s.pm + s.st + s.bi, "Prior"]);
  });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), "SOV_Prior");
  return wb;
}

function carrierLossRun(p: Pack): string[] {
  return [
    `# CARRIER LOSS RUN — ${p.insured.toUpperCase()}`,
    `Carrier: ${p.currentPolicy.insurer} | Policy: ${p.currentPolicy.number} | Valuation: 30 Sep 2026`,
    "",
    "Claim | Loss date | Site | Cause | Status | Paid | Reserve | Incurred",
    ...(p.claims.length === 0
      ? ["No claims notified in the five-year period."]
      : p.claims.map((c) => `${c.ref} | ${c.date} | ${c.location} | ${c.cause} | ${c.status} | ${gbp(c.paid)} | ${gbp(c.outstanding)} | ${gbp(c.paid + c.outstanding)}`)),
  ];
}

function survey(p: Pack): string[] {
  const s = p.survey;
  return [
    "# RISK ENGINEERING SURVEY — COMMERCIAL PROPERTY",
    `Insured: ${p.insured} | Survey date: ${s.date} | Survey reference: ${s.ref}`,
    `Surveyor: ${s.surveyor}`,
    `Occupancy: ${p.trade}`,
    `Construction: ${Array.from(new Set(p.locations.map((l) => l.construction))).slice(0, 3).join("; ")}`,
    `Overall risk grade: ${s.grade}`,
    "",
    "# Executive summary",
    ...s.summary.map((x) => `• ${x}`),
    "",
    "# Protection and site observations",
    ...s.sites.map((x) => `• ${x}`),
    "",
    s.recs.some((r) => r.status === "Open") ? "# Open recommendations" : "# Recommendations",
    ...s.recs.map((r) => `• ${r.ref} | ${r.priority} | ${r.text}${r.status === "Completed" ? " — completed" : ""}`),
    ...(s.recs.every((r) => r.status === "Completed") ? ["", "No recommendations are outstanding."] : []),
  ];
}

function sprinklerCert(p: Pack): string[] {
  return [
    "# AUTOMATIC SPRINKLER INSPECTION CERTIFICATE",
    `Certificate reference: SP-LPS-1048-${p.marketRef.slice(-2)}`,
    `Inspection date: ${p.sprinkler.inspected}`,
    `System status: ${p.sprinkler.status}`,
    `Scope: ${p.locations.filter((l) => /^(yes|partial)/i.test(l.sprinklered)).map((l) => l.ref).join(", ") || "None"}`,
    `Next inspection due: ${p.sprinkler.nextDue}`,
  ];
}

function policySchedule(p: Pack): string[] {
  return [
    "# CURRENT POLICY SCHEDULE — PROPERTY & BUSINESS INTERRUPTION",
    `Insured: ${p.insured}`,
    `Insurer: ${p.currentPolicy.insurer}`,
    `Policy no.: ${p.currentPolicy.number}`,
    "Period: 12 months to the day before inception",
    `Property Damage: ${gbp(p.currentPolicy.pd)} — reinstatement / declared value`,
    `Business Interruption: ${gbp(Math.round(biSum(p) * 0.92))} — gross profit, ${p.indemnityMonths} months`,
    `Excess: ${gbp(p.excess)}`,
  ];
}

function draftSlip(p: Pack): string[] {
  return [
    "# DRAFT SLIP — PROPERTY & BUSINESS INTERRUPTION",
    `Assured: ${p.insured}`,
    `Period: ${p.inception} to ${p.expiry}`,
    `Broker: ${p.broker.firm}`,
    "Placement: 100% order (indicative only)",
    `Property Damage: ${gbp(p.declared.totalTiv)} — All Risks; subject to updated valuation evidence`,
    `Business Interruption: ${p.indemnityMonths} months — subject to reconciliation`,
    "All premiums and rates to be agreed. This draft is not a bound order.",
  ];
}

/** An LMA Market Reform Contract, laid out with its own headings so each term is read from its line. */
function mrcSlip(p: Pack, sl: SlipSpec): string[] {
  const money = (n: number) => `GBP ${n.toLocaleString("en-GB")}`;
  return [
    "# MARKET REFORM CONTRACT",
    `UNIQUE MARKET REFERENCE: ${sl.umr}`,
    `TYPE: ${sl.type}`,
    ...(sl.reinsured ? [`REINSURED: ${sl.reinsured}`, `ORIGINAL INSURED: ${p.insured}`, `REINSURED'S RETENTION: ${sl.reinsuredRetentionPct}% of 100% for its own net account`] : [`INSURED: ${p.insured}`]),
    `PERIOD: ${p.inception} to ${p.expiry}, both days inclusive, local standard time`,
    `INTEREST: ${sl.interest}`,
    `SUM INSURED: ${money(sl.sumInsured)} combined Property Damage and Business Interruption, 100%`,
    `DEDUCTIBLE: ${money(sl.deductible)} each and every loss`,
    `PREMIUM: ${money(sl.premium100)} at 100%, annual`,
    `BROKERAGE: ${sl.brokeragePct}%`,
    `ORDER HEREON: ${sl.orderPct}% of 100%`,
    "CONDITIONS:",
    ...sl.conditions.map((c) => `- ${c}`),
    "SUBJECTIVITIES:",
    ...sl.subjectivities.map((c) => `- ${c}`),
    "CHOICE OF LAW AND JURISDICTION: England and Wales",
    "",
    "# SECURITY DETAILS",
    `SLIP LEADER: ${sl.leader}`,
    "Written lines are percentages of the order hereon. Several liability: each market is liable only for its own proportion.",
    "Market | Written line | Note",
    ...sl.lines.map((l) => `${l.market} | ${l.pct.toFixed(1)}% | ${l.lead ? "Lead" : "Follow"}`),
  ];
}

function accounts(p: Pack): string[] {
  const pct = (a: number, b: number) => `${(((a - b) / b) * 100).toFixed(1)}%`;
  return [
    "# MANAGEMENT FINANCIAL INFORMATION EXTRACT",
    `Company: ${p.insured} (fictional) | Financial year ended 31 March 2026`,
    "",
    `Turnover: ${gbpM(p.turnover.accounts)} (prior year ${gbpM(p.turnover.prior)}, change ${pct(p.turnover.accounts, p.turnover.prior)})`,
    `Gross profit: ${gbpM(p.grossProfit)}`,
    `EBITDA: ${gbpM(p.ebitda)}`,
    `Total assets: ${gbpM(totalRows(p) * 0.6)}`,
    `Net debt: ${gbpM(p.ebitda * 0.8)}`,
    "",
    "Prepared for insurance underwriting; no statutory filing is asserted.",
  ];
}

function floodScreening(p: Pack): string[] {
  const zone = (z: number) => (z === 3 ? "3" : z === 2 ? "2" : "1");
  return [
    "# FLOOD SCREENING SUMMARY — POSTCODE-BASED TRIAGE",
    "A screening extract for workflow testing, not a property-level flood determination.",
    "",
    "Site | Postcode | River/sea zone | Prior flood loss",
    ...p.locations.map((l) => `${l.ref} | ${l.postcode} | Zone ${zone(l.floodZone)} | ${p.claims.some((c) => c.location === l.ref && /flood/i.test(c.cause)) ? "Yes" : "No"}`),
    "",
    "Flood maps indicate risk to an area and are not suitable on their own to decide whether an individual property is at risk.",
  ];
}

function attachmentIndex(p: Pack, files: string[]): string[] {
  return [
    "# SUBMISSION PACK — ATTACHMENT INDEX",
    `Insured: ${p.insured}`,
    `Broker: ${p.broker.firm}`,
    "",
    ...files.map((f) => `• ${f}`),
  ];
}

function externalRisk(p: Pack) {
  return {
    _note: "SIMULATED enrichment data supplied with the sample pack. Not from the Environment Agency or any live hazard service.",
    source: "synthetic",
    simulated: true,
    locations: p.locations.map((l) => ({
      location_id: l.ref,
      flood_zone: l.floodZone === 3 ? "ZONE 3 (HIGH)" : l.floodZone === 2 ? "ZONE 2 (MEDIUM)" : "ZONE 1 (LOW)",
      surface_water_risk: l.floodZone === 3 ? "HIGH" : l.floodZone === 2 ? "MEDIUM" : "LOW",
      subsidence_risk: "LOW",
      windstorm_risk: "LOW",
      escape_of_water_risk: "MEDIUM",
    })),
  };
}

// ---------------------------------------------------------------------------

function build(p: Pack): { dir: string; files: string[]; late: string[] } {
  const dir = path.join(ROOT, p.ref);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(path.join(dir, "_late_arrival"), { recursive: true });
  const h = header(p);
  const out = new Map<string, Buffer>();
  const xlsx = (wb: XLSX.WorkBook) => XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

  out.set("00_Broker_Email.eml", Buffer.from(brokerEmail(p), "utf8"));
  out.set("01_Broker_Cover_Note.pdf", makePdf(coverNote(p), h));
  out.set("02_Property_Proposal_Form.pdf", makePdf(proposalForm(p), h));
  out.set(
    "03_Schedule_of_Values_Current.xlsx",
    xlsx(
      buildSovWorkbook({
        insured: p.insured,
        broker: p.broker.firm,
        valuationDate: "01 September 2026",
        locations: p.locations,
        declared: { totalTiv: p.declared.totalTiv, locationCount: p.declared.locationCount, requestedLimit: p.declared.totalTiv, deductible: p.excess },
        basis: "Reinstatement, Day One (uplift 15%)",
        indemnityPeriodMonths: p.indemnityMonths,
      })
    )
  );
  out.set("04_Schedule_of_Values_Prior_Year.xlsx", xlsx(priorYearSov(p)));
  out.set(
    "05_Claims_Experience_5Y.xlsx",
    xlsx(buildLossRunWorkbook({ insured: p.insured, valuedAt: "30 September 2026", claims: p.claims, nilDeclaration: p.nilClaims }))
  );
  out.set("06_Carrier_Loss_Run.pdf", makePdf(carrierLossRun(p), h));
  out.set("07_Risk_Engineering_Survey.pdf", makePdf(survey(p), h));
  out.set("08_Sprinkler_Inspection_Certificate.pdf", makePdf(sprinklerCert(p), h));
  out.set("09_Current_Policy_Schedule.pdf", makePdf(policySchedule(p), h));
  if (p.slip) out.set("10_MRC_Slip.pdf", makePdf(mrcSlip(p, p.slip), h));
  else out.set("10_Draft_Slip.pdf", makePdf(draftSlip(p), h));
  out.set("11_Financial_Accounts_Extract.pdf", makePdf(accounts(p), h));
  out.set("12_Flood_Screening_Report.pdf", makePdf(floodScreening(p), h));
  out.set("15_External_Risk_Data.json", Buffer.from(JSON.stringify(externalRisk(p), null, 2) + "\n"));

  for (const f of p.omit ?? []) out.delete(f);
  const listed = Array.from(out.keys()).filter((f) => !f.endsWith(".json"));
  out.set("13_Attachment_Index.pdf", makePdf(attachmentIndex(p, listed), h));
  for (const f of p.omit ?? []) out.delete(f);

  const late: string[] = [];
  const files: string[] = [];
  for (const [name, buf] of Array.from(out.entries())) {
    const finalName = p.rename?.[name] ?? name;
    const isLate = (p.late ?? []).includes(name);
    fs.writeFileSync(path.join(dir, isLate ? "_late_arrival" : "", finalName), buf);
    (isLate ? late : files).push(finalName);
  }
  if (late.length === 0) fs.rmSync(path.join(dir, "_late_arrival"), { recursive: true, force: true });
  return { dir, files, late };
}

for (const p of PACKS) {
  const r = build(p);
  console.log(`${p.ref} (${p.marketRef}) ${p.insured}: ${r.files.length} file(s)${r.late.length ? `, held back: ${r.late.join(", ")}` : ""}; rows total ${gbp(totalRows(p))} against ${gbp(p.declared.totalTiv)} declared.`);
}
