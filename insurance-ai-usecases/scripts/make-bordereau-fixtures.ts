/**
 * Builds the UC5 bordereau test fixtures.
 *
 *   npm run make:uc5-fixtures
 *
 * Three files, and the second matters as much as the first:
 *
 *   ugly-june-2026.xlsx    every ingestion hazard a real coverholder file
 *                          contains, plus seeded defects for the deterministic
 *                          agents to find.
 *   clean-june-2026.xlsx   the same programme with nothing wrong — every
 *                          mandatory CRS field present and every value correct.
 *                          The gold test asserts it produces ZERO findings.
 *                          Without a false-positive control, a validator that
 *                          flags everything scores perfectly on recall.
 *   claims-june-2026.xlsx  a claims bordereau for the same period, for the
 *                          reconciliation agent.
 *
 * Everything here is synthetic. Insured names are invented; no client binder or
 * real coverholder data is used anywhere in UC5.
 */

import * as XLSX from "xlsx";
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join("data", "bordereaux-workbench", "demo", "uk_property_sme");

const UMR = "B1234KES2026001";
const COVERHOLDER = "Kestrel Underwriting Limited";

/** Excel serial for an ISO date, computed as calendar arithmetic — no timezone involved. */
function serial(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000) + 25569;
}

interface Risk {
  ref: string;
  insured: string;
  insuredCountry: string;
  transaction: string;
  postcode: string;
  country: string;
  classOfBusiness: string;
  typeOfInsurance: string;
  inception: string;
  expiry: string;
  siCurrency: string;
  sumInsured: number | string;
  deductible: number;
  currency: string;
  premium: number | string;
  commissionPct: number;
  tax: number;
  groupRef: string;
}

/** Twelve clean risks: within limit, in territory, correctly taxed at 12% UK IPT. */
function cleanRisks(): Risk[] {
  const base: [string, string, string, number, number][] = [
    ["Harbourside Bakery Ltd", "BS1 4TR", "2026-06-01", 850_000, 4_200],
    ["Kettlewell Joinery Ltd", "LS29 8AB", "2026-06-01", 1_250_000, 6_400],
    ["Marchmont Dental Practice", "EH9 1HL", "2026-06-03", 640_000, 3_100],
    ["Pentland Print Services", "EH20 9SY", "2026-06-04", 2_100_000, 9_800],
    ["Rookery Farm Shop Ltd", "NR12 8AA", "2026-06-05", 480_000, 2_450],
    ["Saltmarsh Engineering Ltd", "CF11 8AZ", "2026-06-08", 3_400_000, 15_600],
    ["Tollgate Veterinary Group", "CB1 3HG", "2026-06-10", 720_000, 3_600],
    ["Uppingham Bookbinders", "LE15 9QT", "2026-06-11", 310_000, 1_700],
    ["Verity Textiles Ltd", "M20 2RN", "2026-06-15", 1_680_000, 7_900],
    ["Wrenbury Garden Centre", "CW5 8HG", "2026-06-17", 940_000, 4_600],
    ["Yarnfield Care Services", "ST15 0NL", "2026-06-22", 1_150_000, 5_500],
    ["Zennor Coastal Cottages", "TR26 3BY", "2026-06-25", 560_000, 2_900],
  ];
  return base.map(([insured, postcode, inception, sumInsured, premium], i) => ({
    ref: `PRP-2026-${String(1001 + i)}`,
    insured,
    insuredCountry: "GB",
    transaction: i === 3 ? "Renewal" : "New",
    postcode,
    country: "GB",
    classOfBusiness: "Commercial Property",
    typeOfInsurance: "Direct",
    inception,
    expiry: `${Number(inception.slice(0, 4)) + 1}${inception.slice(4)}`,
    siCurrency: "GBP",
    sumInsured,
    deductible: 1_000,
    currency: "GBP",
    premium,
    commissionPct: 22.5,
    tax: Math.round(premium * 0.12 * 100) / 100,
    groupRef: `GRP-${String(1001 + i)}`,
  }));
}

// Column definition drives everything: the header rows, the merges and the row
// builder. Parallel arrays with magic indices are how a fixture drifts out of
// step with the file it is meant to describe.
interface ColumnDef {
  group: string;
  header: string;
  cleanHeader?: string;
  key: keyof Risk | "internal";
  kind: "text" | "date" | "money" | "number";
}

const COLUMNS: ColumnDef[] = [
  { group: "", header: "Certificate Reference", key: "ref", kind: "text" },
  { group: "", header: "Insured Name", key: "insured", kind: "text" },
  { group: "", header: "Insured Country", key: "insuredCountry", kind: "text" },
  { group: "", header: "Transaction Type", key: "transaction", kind: "text" },
  { group: "Risk", header: "Location of Risk Postcode", key: "postcode", kind: "text" },
  { group: "Risk", header: "Location of Risk Country", key: "country", kind: "text" },
  { group: "Risk", header: "Class of Business", key: "classOfBusiness", kind: "text" },
  { group: "Risk", header: "Type of Insurance", key: "typeOfInsurance", kind: "text" },
  { group: "Cover", header: "Risk Inception Date", key: "inception", kind: "date" },
  { group: "Cover", header: "Risk Expiry Date", key: "expiry", kind: "date" },
  { group: "Cover", header: "Sum Insured Currency", key: "siCurrency", kind: "text" },
  { group: "Cover", header: "Total Sum Insured", key: "sumInsured", kind: "money" },
  { group: "Cover", header: "Deductible", key: "deductible", kind: "money" },
  { group: "Premium", header: "Original Currency", key: "currency", kind: "text" },
  // "Gross Written" and "Taxes" are deliberately NOT self-describing: they only
  // resolve once the merged "Premium" group label above them is joined on. That
  // is the real two-row header case, and a reader resolves it the same way.
  { group: "Premium", header: "Gross Written", cleanHeader: "Gross Written Premium", key: "premium", kind: "money" },
  { group: "Premium", header: "Commission %", key: "commissionPct", kind: "number" },
  { group: "Premium", header: "Taxes", cleanHeader: "Taxes and Levies", key: "tax", kind: "money" },
  { group: "", header: "UMR", key: "ref", kind: "text" },
  { group: "", header: "Coverholder Name", key: "insured", kind: "text" },
  { group: "", header: "Group Reference", key: "groupRef", kind: "text" },
  { group: "", header: "Internal Ref", key: "internal", kind: "text" },
];

const INTERNAL_COL = COLUMNS.findIndex((c) => c.key === "internal");
const DATE_COLS = COLUMNS.map((c, i) => (c.kind === "date" ? i : -1)).filter((i) => i >= 0);
const MONEY_COLS = COLUMNS.map((c, i) => (c.kind === "money" ? i : -1)).filter((i) => i >= 0);

function riskToRow(r: Risk): (string | number)[] {
  return COLUMNS.map((c) => {
    if (c.key === "internal") return "";
    if (c.header === "UMR") return UMR;
    if (c.header === "Coverholder Name") return COVERHOLDER;
    const v = r[c.key as keyof Risk];
    if (c.kind === "date" && typeof v === "string") return serial(v);
    return v as string | number;
  });
}

function styleSheet(ws: XLSX.WorkSheet, headerRows: number[]) {
  const range = XLSX.utils.decode_range(ws["!ref"]!);
  for (let r = range.s.r; r <= range.e.r; r++) {
    if (headerRows.includes(r)) continue;
    for (const c of DATE_COLS) {
      const cell = ws[XLSX.utils.encode_cell({ r, c })] as XLSX.CellObject | undefined;
      if (cell && cell.t === "n") cell.z = "dd/mm/yyyy";
    }
    for (const c of MONEY_COLS) {
      const cell = ws[XLSX.utils.encode_cell({ r, c })] as XLSX.CellObject | undefined;
      if (cell && cell.t === "n") cell.z = '"£"#,##0.00';
    }
  }
}

function buildClean(): XLSX.WorkBook {
  const headers = COLUMNS.map((c) => c.cleanHeader ?? c.header);
  const ws = XLSX.utils.aoa_to_sheet([headers, ...cleanRisks().map(riskToRow)]);
  styleSheet(ws, [0]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Risk BDX");
  return wb;
}

function buildUgly(): XLSX.WorkBook {
  const risks = cleanRisks();

  // Seeded defects. Each is a real failure mode and each is what one specific
  // agent has to catch.
  risks[2] = { ...risks[2], sumInsured: 7_500_000 };                                    // over the GBP 5m per-risk limit
  risks[5] = { ...risks[5], country: "IE", insuredCountry: "IE", postcode: "D02 XY45", tax: 468 }; // outside territory, correctly taxed at Ireland's 3%
  risks[7] = { ...risks[7], tax: 340 };                                                 // 20% applied where 12% is due
  risks[9] = { ...risks[9], ref: risks[8].ref };                                        // duplicate certificate reference

  const body = risks.map(riskToRow);

  const col = (header: string) => COLUMNS.findIndex((c) => c.header === header);

  // Row-level ugliness that has nothing to do with the risks themselves.
  body[1][col("Total Sum Insured")] = "1,250,000";      // number stored as text
  body[4][col("Gross Written")] = "(2,450)";            // parenthesised negative — a refund
  body[4][col("Taxes")] = "(294)";                      // its tax is negative too, so only the premium is a defect
  body[6][col("Risk Inception Date")] = "10/06/2026";   // date as text, day-first, unambiguous
  body[10][col("Risk Inception Date")] = "05/07/2026";  // ambiguous alone; the column decides it
  body[11][col("Insured Name")] = `  ${risks[11].insured}  `; // untrimmed
  body[3][col("Location of Risk Postcode")] = "";       // missing mandatory postcode

  const groupRow = COLUMNS.map((c) => c.group);
  const fieldRow = COLUMNS.map((c) => c.header);

  const aoa: (string | number)[][] = [
    ["KESTREL UNDERWRITING LIMITED"],                        // coverholder letterhead
    ["Risk Bordereau — Commercial Property SME"],
    [`Binder: ${UMR}    Period: 01/06/2026 to 30/06/2026`],
    [],                                                       // blank spacer
    groupRow,
    fieldRow,
    ...body,
  ];

  const ws = XLSX.utils.aoa_to_sheet(aoa);

  // Merged group labels across the two-row header, derived from the column
  // definitions so they cannot drift.
  const merges: XLSX.Range[] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }];
  let i = 0;
  while (i < COLUMNS.length) {
    const g = COLUMNS[i].group;
    if (!g) {
      i++;
      continue;
    }
    let j = i;
    while (j + 1 < COLUMNS.length && COLUMNS[j + 1].group === g) j++;
    merges.push({ s: { r: 4, c: i }, e: { r: 4, c: j } });
    i = j + 1;
  }
  ws["!merges"] = merges;

  // A hidden column the coverholder uses internally.
  ws["!cols"] = COLUMNS.map((_, idx) => (idx === INTERNAL_COL ? { wch: 12, hidden: true } : { wch: 18 }));

  styleSheet(ws, [0, 1, 2, 3, 4, 5]);

  const wb = XLSX.utils.book_new();
  // A cover sheet first, so sheet selection has to be a decision rather than
  // "take the first one".
  const cover = XLSX.utils.aoa_to_sheet([
    [COVERHOLDER],
    ["Monthly bordereau submission"],
    ["Prepared by", "Operations"],
    ["Contact", "operations@example.invalid"],
  ]);
  XLSX.utils.book_append_sheet(wb, cover, "Cover");
  XLSX.utils.book_append_sheet(wb, ws, "Risk BDX June");
  const notes = XLSX.utils.aoa_to_sheet([["Notes"], ["Sent 14/07/2026 — apologies for the delay"]]);
  XLSX.utils.book_append_sheet(wb, notes, "Notes");
  return wb;
}

/**
 * A claims bordereau for the same programme and period.
 *
 * "Paid this month" and "Reserve" are both present: that is what a real claims
 * bordereau looks like, and it is what makes the basis detectable. Reserve is a
 * POSITION at the period end, never summed across periods; paid is a movement.
 *
 * Every certificate reference here except the deliberate orphan exists in the
 * UGLY risk file — including after its seeded duplicate overwrote PRP-2026-1010.
 */
function buildClaims(): XLSX.WorkBook {
  const risks = cleanRisks();
  const headers = [
    "Claim Reference", "Certificate Reference", "Insured Name", "Date of Loss",
    "Claim Status", "Original Currency", "Paid this month - Indemnity", "Reserve - Indemnity",
  ];

  const rows: (string | number)[][] = [
    ["CLM-2026-0001", risks[0].ref, risks[0].insured, serial("2026-06-12"), "Open", "GBP", 12_400, 38_000],
    ["CLM-2026-0002", risks[4].ref, risks[4].insured, serial("2026-06-18"), "Open", "GBP", 3_250, 9_500],
    ["CLM-2026-0003", risks[6].ref, risks[6].insured, serial("2026-06-20"), "Closed", "GBP", 1_800, 0],
    // Orphan: no risk with this certificate reference was ever reported.
    ["CLM-2026-0004", "PRP-2026-9999", "Ashfield Motors Ltd", serial("2026-06-14"), "Open", "GBP", 5_600, 22_000],
    // Paid plus reserve exceeds the GBP 310,000 sum insured reported for that risk.
    ["CLM-2026-0005", risks[7].ref, risks[7].insured, serial("2026-06-23"), "Open", "GBP", 180_000, 260_000],
    // Loss predates the risk's own inception date of 2026-06-22.
    ["CLM-2026-0006", risks[10].ref, risks[10].insured, serial("2026-05-02"), "Open", "GBP", 2_100, 7_400],
  ];

  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  const range = XLSX.utils.decode_range(ws["!ref"]!);
  for (let r = 1; r <= range.e.r; r++) {
    const d = ws[XLSX.utils.encode_cell({ r, c: 3 })] as XLSX.CellObject | undefined;
    if (d && d.t === "n") d.z = "dd/mm/yyyy";
    for (const c of [6, 7]) {
      const cell = ws[XLSX.utils.encode_cell({ r, c })] as XLSX.CellObject | undefined;
      if (cell && cell.t === "n") cell.z = '"£"#,##0.00';
    }
  }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Claims BDX");
  return wb;
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const ugly = path.join(OUT_DIR, "ugly-june-2026.xlsx");
  const clean = path.join(OUT_DIR, "clean-june-2026.xlsx");
  const claims = path.join(OUT_DIR, "claims-june-2026.xlsx");

  XLSX.writeFile(buildUgly(), ugly, { bookType: "xlsx", cellStyles: true });
  XLSX.writeFile(buildClean(), clean, { bookType: "xlsx", cellStyles: true });
  XLSX.writeFile(buildClaims(), claims, { bookType: "xlsx", cellStyles: true });

  console.log(`Wrote ${ugly}`);
  console.log(`  3 sheets, 5 junk rows, merged group-label header, 1 hidden column, ${COLUMNS.length} columns`);
  console.log("  hazards: number-as-text, (negative), 2 text dates, untrimmed name, blank mandatory");
  console.log("  seeded: sum insured over limit, out-of-territory risk, 20% tax where 12% due, duplicate reference");
  console.log(`Wrote ${clean}`);
  console.log("  12 rows, every mandatory CRS field present — must produce zero findings");
  console.log(`Wrote ${claims}`);
  console.log("  6 claims; seeded: 1 orphan, 1 exceeding sum insured, 1 loss before inception");
}

main();
