/**
 * Generates the two marine cargo packs behind samples H and I.
 *
 *   npm run make:cargo-packs
 *
 * A UK cargo and stock-throughput submission: broker email, cover note,
 * marine cargo proposal form, cargo declaration (one row per transit lane),
 * stock locations schedule, five years of cargo claims, a warehouse security
 * survey and an accounts extract.
 *
 *   H  clean — every lane and warehouse within our limits, crated goods
 *   I  the account breaks our rules: a rail lane routed through Russia and
 *      Belarus, an air lane and a road lane over their conveyance limits,
 *      loose theft-attractive goods by road, a warehouse over the stock
 *      limit, and two theft losses over £100,000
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

interface Lane {
  ref: string;
  origin: string;
  destination: string;
  via: string;
  conveyance: string;
  commodity: string;
  packing: string;
  sendings: number;
  maoc: number;
  incoterms: string;
}

interface CargoPack {
  ref: string;
  marketRef: string;
  insured: string;
  regNo: string;
  regAddress: string;
  trade: string;
  broker: { firm: string; contact: string; title: string; email: string };
  inception: string;
  expiry: string;
  quoteBy: string;
  turnover: number;
  priorTurnover: number;
  employees: number;
  excess: number;
  lanes: Lane[];
  stock: (PackLocation & { floodZone: 1 | 2 | 3 })[];
  claims: PackClaim[];
  nilClaims?: string;
  currentInsurer: string;
  security: string[];
  survey: { date: string; ref: string; surveyor: string; grade: string; summary: string[]; recs: { ref: string; priority: string; text: string; status: "Open" | "Completed" }[] };
  emailNotes: string[];
}

const warehouse = (ref: string, address: string, city: string, county: string, postcode: string, stock: number, sprinklered: string, floodZone: 1 | 2 | 3): PackLocation & { floodZone: 1 | 2 | 3 } => ({
  ref,
  address,
  city,
  state: county,
  postcode,
  country: "United Kingdom",
  occupancy: "Warehouse (stock in store)",
  construction: "Steel frame, insulated metal cladding (mineral wool core)",
  yearBuilt: 2012,
  sprinklered,
  tiv: stock,
  floodZone,
});

const PACKS: CargoPack[] = [
  // ---------------------------------------------------------------- H
  {
    ref: "SUB-2026-0108",
    marketRef: "UK-CARGO-2026-01",
    insured: "Harbour Homewares Ltd",
    regNo: "FICT-09918820",
    regAddress: "Harbour House, Daventry International Rail Freight Terminal, Daventry NN6 7GX",
    trade: "Importer and distributor of furniture and homewares",
    broker: { firm: "Ashdown Harper Insurance Brokers LLP", contact: "Priya Raman", title: "Account Director, Marine", email: "priya.raman@ashdownharper.example" },
    inception: "01 January 2027",
    expiry: "31 December 2027",
    quoteBy: "04 December 2026",
    turnover: 38 * M,
    priorTurnover: 35.5 * M,
    employees: 96,
    excess: 2_500,
    lanes: [
      { ref: "T01", origin: "Ningbo, China", destination: "Felixstowe, United Kingdom", via: "Direct", conveyance: "Sea — 40ft container", commodity: "Furniture", packing: "Crated, containerised", sendings: 14.2 * M, maoc: 1.2 * M, incoterms: "FOB" },
      { ref: "T02", origin: "Ho Chi Minh City, Vietnam", destination: "Southampton, United Kingdom", via: "Singapore", conveyance: "Sea — 40ft container", commodity: "Homewares and ceramics", packing: "Palletised, shrink-wrapped, containerised", sendings: 8.6 * M, maoc: 0.9 * M, incoterms: "FOB" },
      { ref: "T03", origin: "Felixstowe, United Kingdom", destination: "Daventry, United Kingdom", via: "Direct", conveyance: "Road — tracked HGV", commodity: "Furniture", packing: "Crated", sendings: 14.2 * M, maoc: 0.38 * M, incoterms: "n/a" },
      { ref: "T04", origin: "Daventry, United Kingdom", destination: "Retail stores, United Kingdom", via: "Direct", conveyance: "Road — own fleet", commodity: "Furniture and homewares", packing: "Palletised", sendings: 21 * M, maoc: 0.25 * M, incoterms: "n/a" },
      { ref: "T05", origin: "Daventry, United Kingdom", destination: "Dublin, Ireland", via: "Holyhead ferry", conveyance: "Road — trailer on ferry", commodity: "Furniture and homewares", packing: "Palletised", sendings: 2.4 * M, maoc: 0.3 * M, incoterms: "DAP" },
      { ref: "T06", origin: "Milan, Italy", destination: "Daventry, United Kingdom", via: "Direct", conveyance: "Air", commodity: "Textile samples", packing: "Cartons", sendings: 0.4 * M, maoc: 0.06 * M, incoterms: "EXW" },
    ],
    stock: [
      warehouse("W01", "Harbour House, DIRFT", "Daventry", "Northamptonshire", "NN6 7GX", 3.8 * M, "Yes — LPC rules, LPS 1048 certificated", 1),
      warehouse("W02", "Unit 4, Magna Park", "Milton Keynes", "Buckinghamshire", "MK17 8EW", 2.6 * M, "Yes — LPC rules, LPS 1048 certificated", 1),
    ],
    claims: [{ ref: "MC-4410", date: "2024-05-14", cause: "Shortage", location: "T01", description: "Two cartons short on delivery, Felixstowe", status: "Closed", paid: 8_400, outstanding: 0 }],
    currentInsurer: "Meridian Indemnity UK plc (synthetic)",
    security: ["Road vehicles tracked, with approved alarm and immobiliser", "No unattended overnight parking outside secure parks", "Both warehouses: ARC-monitored intruder alarm to BS EN 50131 Grade 3, CCTV"],
    survey: {
      date: "02 September 2026",
      ref: "WSS-26-0118",
      surveyor: "J. Mensah, Sample Risk Engineering (marine and cargo)",
      grade: "Good",
      summary: ["Two well-run warehouses with good physical security.", "Goods are low theft-attractiveness; packing is crated or palletised throughout."],
      recs: [{ ref: "W-26-01", priority: "Low", text: "Extend CCTV coverage to the W02 trailer park", status: "Completed" }],
    },
    emailNotes: ["Every lane states a maximum any one conveyance.", "Turnover for the coming year is £38.0m.", "One small shortage claim in five years."],
  },
  // ---------------------------------------------------------------- I
  {
    ref: "SUB-2026-0109",
    marketRef: "UK-CARGO-2026-02",
    insured: "Voltane Distribution Ltd",
    regNo: "FICT-11734409",
    regAddress: "Voltane House, Brackmills Industrial Estate, Northampton NN4 7PB",
    trade: "Distributor of consumer electronics — laptops, mobile phones and tablets",
    broker: { firm: "Thamesgate Wholesale Brokers Ltd", contact: "Olivia Marsh", title: "Divisional Director, Marine", email: "olivia.marsh@thamesgatewholesale.example" },
    inception: "01 February 2027",
    expiry: "31 January 2028",
    quoteBy: "11 January 2027",
    turnover: 64 * M,
    priorTurnover: 52 * M,
    employees: 140,
    excess: 10_000,
    lanes: [
      { ref: "V01", origin: "Shenzhen, China", destination: "Felixstowe, United Kingdom", via: "Direct", conveyance: "Sea — 40ft container", commodity: "Laptops and tablets", packing: "Cartons, containerised, sealed", sendings: 22 * M, maoc: 2.2 * M, incoterms: "FOB" },
      { ref: "V02", origin: "Chongqing, China", destination: "Northampton, United Kingdom", via: "Kazakhstan, Russia, Belarus, Poland, Germany", conveyance: "Rail — container block train", commodity: "Mobile phones", packing: "Cartons, containerised, sealed", sendings: 9.5 * M, maoc: 1.4 * M, incoterms: "FCA" },
      { ref: "V03", origin: "Hong Kong", destination: "London Heathrow, United Kingdom", via: "Direct", conveyance: "Air", commodity: "Mobile phones", packing: "Cartons on pallets", sendings: 14 * M, maoc: 1.1 * M, incoterms: "FCA" },
      { ref: "V04", origin: "London Heathrow, United Kingdom", destination: "Northampton, United Kingdom", via: "Direct", conveyance: "Road — curtain-sided trailer", commodity: "Mobile phones", packing: "Loose cartons", sendings: 14 * M, maoc: 0.65 * M, incoterms: "n/a" },
      { ref: "V05", origin: "Northampton, United Kingdom", destination: "Rotterdam, Netherlands", via: "Harwich ferry", conveyance: "Road — tracked HGV", commodity: "Laptops and tablets", packing: "Palletised, shrink-wrapped", sendings: 6 * M, maoc: 0.42 * M, incoterms: "DAP" },
    ],
    stock: [
      warehouse("N01", "Voltane House, Brackmills Industrial Estate", "Northampton", "Northamptonshire", "NN4 7PB", 7.5 * M, "Yes — LPC rules, LPS 1048 certificated", 1),
      warehouse("N02", "Unit 9, London Distribution Park", "Purfleet", "Essex", "RM19 1NA", 3.2 * M, "No", 3),
    ],
    claims: [
      { ref: "MC-7701", date: "2024-03-08", cause: "Theft", location: "V04", description: "Trailer theft from lay-by, A14, mobile phones stolen", status: "Closed", paid: 412_000, outstanding: 0 },
      { ref: "MC-7702", date: "2025-09-21", cause: "Theft", location: "V04", description: "Curtain-slashing theft at services, laptops stolen", status: "Open", paid: 95_000, outstanding: 80_000 },
      { ref: "MC-7703", date: "2025-12-02", cause: "Water damage", location: "V01", description: "Container condensation, tablets damaged", status: "Closed", paid: 38_000, outstanding: 0 },
    ],
    currentInsurer: "Meridian Indemnity UK plc (synthetic)",
    security: ["Some road vehicles tracked; curtain-sided trailers used for Heathrow collections", "Drivers use public lay-bys and services overnight", "N01: ARC-monitored intruder alarm Grade 3; N02: local alarm only"],
    survey: {
      date: "18 October 2026",
      ref: "WSS-26-0371",
      surveyor: "J. Mensah, Sample Risk Engineering (marine and cargo)",
      grade: "Poor",
      summary: ["High-value, highly theft-attractive goods with weak road security.", "Purfleet warehouse sits in Flood Zone 3 with a local alarm only."],
      recs: [
        { ref: "W-26-11", priority: "High", text: "Replace curtain-sided trailers with box trailers and tracked units for all Heathrow collections", status: "Open" },
        { ref: "W-26-12", priority: "High", text: "Install an ARC-monitored intruder alarm to Grade 3 at N02 Purfleet", status: "Open" },
      ],
    },
    emailNotes: [
      "Turnover has grown to £64.0m with the new mobile phone contract.",
      "The China rail lane is cheaper than air and quicker than sea; it routes via Kazakhstan, Russia and Belarus.",
      "The September 2025 theft claim is still open.",
    ],
  },
];

const header = (p: CargoPack) => `Synthetic test submission • ${p.marketRef} • ${p.insured} (fictional)`;

function brokerEmail(p: CargoPack): string {
  return [
    `From: ${p.broker.email}`,
    "To: marine.cargo@insurer.example",
    `Subject: Submission ${p.inception} | ${p.insured} | Marine cargo and stock throughput`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="utf-8"',
    "",
    "Good morning,",
    "",
    `Please find attached our marine cargo submission for ${p.insured}, inception ${p.inception}.`,
    "",
    `Insured: ${p.insured}`,
    `Broker: ${p.broker.firm}`,
    `Requested inception: ${p.inception}`,
    `Quote deadline: ${p.quoteBy}`,
    `Annual turnover: GBP ${p.turnover.toLocaleString("en-GB")}`,
    "",
    "A few points to flag:",
    ...p.emailNotes.map((n) => `- ${n}`),
    "",
    "Could you please provide indicative terms?",
    "",
    "Thanks,",
    p.broker.contact,
    p.broker.title,
    p.broker.firm,
    "",
  ].join("\r\n");
}

function coverNote(p: CargoPack): string[] {
  return [
    "# MARINE CARGO AND STOCK THROUGHPUT — BROKER COVER NOTE",
    `Insured: ${p.insured}`,
    `Broker: ${p.broker.firm}`,
    `Inception: ${p.inception}`,
    "",
    "# Nature of business",
    p.trade + ".",
    "",
    "# Requested cover",
    "Institute Cargo Clauses (A) — all risks, warehouse to warehouse, including stock in store at scheduled locations",
    `Annual turnover (rating base): ${gbp(p.turnover)}`,
    `Excess: ${gbp(p.excess)} each and every loss`,
    "",
    "# Security",
    ...p.security.map((s) => `• ${s}`),
  ];
}

function proposalForm(p: CargoPack): string[] {
  return [
    "# MARINE CARGO AND STOCK THROUGHPUT — PROPOSAL FORM",
    "# A. Business and general details",
    `Proposer / trading name: ${p.insured}`,
    `Company registration number: ${p.regNo}`,
    `Registered office: ${p.regAddress}`,
    `Trade / nature of business: ${p.trade}`,
    `Requested inception: ${p.inception}`,
    `Period of insurance: ${p.inception} to ${p.expiry}`,
    `Annual turnover: ${gbp(p.turnover)}`,
    `Number of employees: ${p.employees}`,
    "",
    "# B. Cover",
    "Conditions: Institute Cargo Clauses (A)",
    "Basis of valuation: invoice value plus 10%",
    `Number of stock locations declared: ${p.stock.length}`,
    `Excess: ${gbp(p.excess)}`,
    "Transits: see the cargo declaration attached",
    "",
    "# C. General",
    `Previous insurer: ${p.currentInsurer}`,
    "Any insurer declined or cancelled cover: No",
    `Prior losses (last 5 years): ${p.claims.length === 0 ? "None" : `${p.claims.length} — see claims experience`}`,
    "",
    "The information provided is believed to be correct as at the date of submission.",
  ];
}

function cargoDeclaration(p: CargoPack): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();
  const rows: (string | number)[][] = [
    [`${p.insured} — Cargo Declaration (annual transits)`],
    [`Period ${p.inception} to ${p.expiry}. Values in GBP.`],
    [],
    ["Transit Ref", "Origin", "Destination", "Routing (via)", "Conveyance", "Commodity", "Packing", "Annual Sendings (GBP)", "Max Any One Conveyance (GBP)", "Incoterms"],
    ...p.lanes.map((l) => [l.ref, l.origin, l.destination, l.via, l.conveyance, l.commodity, l.packing, l.sendings, l.maoc, l.incoterms]),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), "Transits");
  return wb;
}

function survey(p: CargoPack): string[] {
  const s = p.survey;
  return [
    "# RISK SURVEY REPORT — WAREHOUSE AND TRANSIT SECURITY",
    `Insured: ${p.insured} | Survey date: ${s.date} | Survey reference: ${s.ref}`,
    `Surveyor: ${s.surveyor}`,
    `Occupancy: ${p.trade}`,
    "Construction: Steel frame warehouses, insulated metal cladding",
    `Overall risk grade: ${s.grade}`,
    "",
    "# Executive summary",
    ...s.summary.map((x) => `• ${x}`),
    "",
    "# Protection and site observations",
    ...p.security.map((x) => `• ${x}`),
    "",
    s.recs.some((r) => r.status === "Open") ? "# Open recommendations" : "# Recommendations",
    ...s.recs.map((r) => `• ${r.ref} | ${r.priority} | ${r.text}${r.status === "Completed" ? " — completed" : ""}`),
    ...(s.recs.every((r) => r.status === "Completed") ? ["", "No recommendations are outstanding."] : []),
  ];
}

function accounts(p: CargoPack): string[] {
  const pct = (a: number, b: number) => `${(((a - b) / b) * 100).toFixed(1)}%`;
  return [
    "# MANAGEMENT FINANCIAL INFORMATION EXTRACT",
    `Company: ${p.insured} (fictional) | Financial year ended 31 March 2026`,
    "",
    `Turnover: ${gbpM(p.turnover)} (prior year ${gbpM(p.priorTurnover)}, change ${pct(p.turnover, p.priorTurnover)})`,
    `Gross profit: ${gbpM(p.turnover * 0.22)}`,
    `EBITDA: ${gbpM(p.turnover * 0.07)}`,
    "",
    "Prepared for insurance underwriting; no statutory filing is asserted.",
  ];
}

function externalRisk(p: CargoPack) {
  return {
    _note: "SIMULATED enrichment data supplied with the sample pack. Not from the Environment Agency or any live hazard service.",
    source: "synthetic",
    simulated: true,
    locations: p.stock.map((l) => ({
      location_id: l.ref,
      flood_zone: l.floodZone === 3 ? "ZONE 3 (HIGH)" : l.floodZone === 2 ? "ZONE 2 (MEDIUM)" : "ZONE 1 (LOW)",
      surface_water_risk: l.floodZone === 3 ? "HIGH" : "LOW",
      subsidence_risk: "LOW",
      windstorm_risk: "LOW",
      escape_of_water_risk: "LOW",
    })),
  };
}

function build(p: CargoPack): string[] {
  const dir = path.join(ROOT, p.ref);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const h = header(p);
  const xlsx = (wb: XLSX.WorkBook) => XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
  const totalStock = p.stock.reduce((t, l) => t + l.tiv, 0);
  const out: [string, Buffer][] = [
    ["00_Broker_Email.eml", Buffer.from(brokerEmail(p), "utf8")],
    ["01_Broker_Cover_Note.pdf", makePdf(coverNote(p), h)],
    ["02_Marine_Cargo_Proposal_Form.pdf", makePdf(proposalForm(p), h)],
    ["03_Cargo_Declaration.xlsx", xlsx(cargoDeclaration(p))],
    [
      "04_Stock_Locations_Schedule.xlsx",
      xlsx(buildSovWorkbook({ insured: p.insured, broker: p.broker.firm, valuationDate: "01 October 2026", locations: p.stock, declared: { totalTiv: totalStock, locationCount: p.stock.length, requestedLimit: totalStock, deductible: p.excess }, basis: "Maximum stock value at any one time" })),
    ],
    ["05_Cargo_Claims_5Y.xlsx", xlsx(buildLossRunWorkbook({ insured: p.insured, valuedAt: "30 September 2026", claims: p.claims, nilDeclaration: p.nilClaims }))],
    ["06_Warehouse_Security_Survey.pdf", makePdf(survey(p), h)],
    ["07_Financial_Accounts_Extract.pdf", makePdf(accounts(p), h)],
    ["15_External_Risk_Data.json", Buffer.from(JSON.stringify(externalRisk(p), null, 2) + "\n")],
  ];
  for (const [name, buf] of out) fs.writeFileSync(path.join(dir, name), buf);
  return out.map(([n]) => n);
}

for (const p of PACKS) {
  const files = build(p);
  const sendings = p.lanes.reduce((t, l) => t + l.sendings, 0);
  console.log(`${p.ref} (${p.marketRef}) ${p.insured}: ${files.length} file(s); ${p.lanes.length} lanes, ${gbp(sendings)} sendings, ${gbp(p.stock.reduce((t, l) => t + l.tiv, 0))} stock.`);
}
