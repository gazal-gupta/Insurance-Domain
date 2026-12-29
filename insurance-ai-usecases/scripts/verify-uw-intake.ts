/**
 * Verifies structured submission intake: classification, spreadsheet reading,
 * the loss-run and schedule parsers, and ACORD field extraction.
 *
 *   npx tsx scripts/verify-uw-intake.ts
 *
 * Fixtures are generated in memory as real .xlsx workbooks — deliberately
 * messy ones, with title rows above the header, totals rows, blanks and
 * inconsistent money formatting, because that is what brokers actually send
 * and a parser tested only on clean data proves nothing.
 */

import "./_load-env";

import * as XLSX from "xlsx";
import { readSpreadsheet, parseMoney, parseDate, parseYesNo } from "../lib/underwriting-workbench/intake/sheet";
import { classifyDocument } from "../lib/underwriting-workbench/intake/classify";
import { parseLossRun } from "../lib/underwriting-workbench/intake/loss-run";
import { parseSov } from "../lib/underwriting-workbench/intake/sov";
import { extractAcord } from "../lib/underwriting-workbench/intake/acord";
import { ingestSubmission } from "../lib/underwriting-workbench/intake";
import { isTextLayerThin } from "../lib/underwriting-workbench/intake/scanned";
import { renderMemoText, uwMemoSchema } from "../lib/underwriting-workbench/agents/uw-memo";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function sheetToBuffer(rows: unknown[][], sheetName: string): Buffer {
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
}

// A loss run as a broker sends it: carrier name in A1, a blank row, then the
// header, mixed money formats, an open claim, a row with no date, and a totals
// row at the bottom that must not be counted as a claim.
const LOSS_RUN_ROWS: unknown[][] = [
  ["Northgate Insurance Services — Claims Experience"],
  [],
  ["Claim Ref", "Date of Loss", "Cause of Loss", "Description", "Status", "Paid", "Reserve", "Total Incurred"],
  ["CLM-001", "14/03/2022", "Escape of water", "Burst pipe, ground floor", "Closed", "12,500", "0", "12,500"],
  ["CLM-002", "02/11/2022", "Impact", "Forklift damage to racking", "Closed", "£3,200", "-", "£3,200"],
  ["CLM-003", "21/07/2023", "Fire", "Electrical fire in plant room", "Open", "45,000", "155,000", "200,000"],
  ["CLM-004", "09/01/2024", "Theft", "Break-in, stock loss", "Closed", "8,750", "0", "8,750"],
  ["CLM-005", null, "Storm", "Roof damage, date not confirmed", "Open", "1,200", "4,800", "6,000"],
  [],
  ["TOTAL", null, null, null, null, "70,650", "159,800", "230,450"],
];

// A schedule of values with a derived-TIV row (components but no TIV column
// value), a tri-state sprinkler column, and a totals row.
const SOV_ROWS: unknown[][] = [
  ["Schedule of Values — Policy Year 2026"],
  [],
  ["Location No", "Address", "Building", "Contents", "BI", "TIV", "Construction", "Occupancy", "Year Built", "Sprinklered"],
  ["1", "Unit 7 Trafford Park Road, Manchester", "8,000,000", "4,000,000", "2,000,000", "14,000,000", "Steel portal frame", "Warehouse", "2010", "Y"],
  ["2", "12 Barton Close, Luton", "2,500,000", "900,000", "600,000", null, "Masonry", "Office", "1974", "N"],
  ["3", "Riverside Depot, Hull", "1,200,000", "300,000", null, "1,500,000", "Brick", "Storage", "1958", ""],
  ["4", "Eastgate Yard, Leeds", "600,000", "150,000", null, "750,000", "Steel", "Storage", "1999", "Yes"],
  ["5", "North Point, Glasgow", "400,000", "100,000", null, "500,000", "Brick", "Storage", "2001", "No"],
  ["6", "Southfield, Bristol", "250,000", "50,000", null, "300,000", "Brick", "Storage", "2005", "N"],
  ["TOTAL", null, "12,950,000", "5,500,000", "2,600,000", "21,050,000", null, null, null, null],
];

const ACORD_TEXT = `ACORD 125 (2016/03)
COMMERCIAL INSURANCE APPLICATION
APPLICANT INFORMATION SECTION

AGENCY: Marchmont Brokers LLP
CARRIER: Meridian Gulf Insurance plc

APPLICANT NAME: Al Noor Retail Group Ltd
MAILING ADDRESS: Unit 7 Trafford Park Road, Manchester M17 1AB
FEIN: 12-3456789
BUSINESS PHONE: 0161 555 0142
WEBSITE ADDRESS: www.alnoorretail.example
SIC: 5411
NAICS: 445110
YEARS IN BUSINESS: 18
ANNUAL REVENUES: 48,000,000
NUMBER OF EMPLOYEES: 240
PROPOSED EFF DATE: 01/04/2026
PROPOSED EXP DATE: 01/04/2027
LEGAL ENTITY: Private Limited Company
DESCRIPTION OF PRIMARY OPERATIONS: Distribution of consumer electronics and homeware
PROTECTION CLASS:
BURGLAR ALARM TYPE: NSI Gold monitored
`;

function testCellCoercion() {
  console.log("\n=== Cell coercion ===");
  check("comma-grouped money", parseMoney("1,250,000") === 1_250_000);
  check("currency symbols stripped", parseMoney("£3,200") === 3200);
  check("parenthesised value is negative", parseMoney("(4,500)") === -4500);
  check("shorthand millions", parseMoney("1.25m") === 1_250_000);
  check("dash means absent, not zero", parseMoney("-") === null, `got ${parseMoney("-")}`);
  check("n/a means absent", parseMoney("n/a") === null);
  check("zero is preserved as zero", parseMoney("0") === 0, `got ${parseMoney("0")}`);
  check("day-first dates, not month-first", parseDate("05/03/2024") === "2024-03-05", `got ${parseDate("05/03/2024")}`);
  check("two-digit years", parseDate("14/03/22") === "2022-03-14", `got ${parseDate("14/03/22")}`);
  check("sprinkler yes/no/unknown is tri-state", parseYesNo("Y") === true && parseYesNo("N") === false && parseYesNo("") === null);
}

async function testLossRun() {
  console.log("\n=== Loss run ===");
  const buf = sheetToBuffer(LOSS_RUN_ROWS, "Claims");
  const tables = await readSpreadsheet(buf, "loss_run_2026.xlsx");

  check(
    "header row found below the title, not taken as row 0",
    tables[0].headerRowIndex > 0 && tables[0].headers.includes("Date of Loss"),
    `index ${tables[0].headerRowIndex}, headers ${JSON.stringify(tables[0].headers.slice(0, 3))}`
  );

  const cls = classifyDocument({ fileName: "loss_run_2026.xlsx", tables });
  check("classified as a loss run", cls.kind === "loss_run", `${cls.kind} @ ${cls.confidence}%`);
  check("classification is confident", cls.confidence >= 70, `${cls.confidence}%`);

  const parsed = parseLossRun(tables, "loss_run_2026.xlsx");
  const s = parsed.summary;

  check("five claims, totals row excluded", s.claimCount === 5, `got ${s.claimCount}`);
  check("total incurred is the sum of the claims, not the totals row", s.totalIncurred === 230_450, `got ${s.totalIncurred}`);
  check("open claims counted", s.openCount === 2, `got ${s.openCount}`);
  check("closed claims counted", s.closedCount === 3, `got ${s.closedCount}`);
  check("largest loss identified", s.largestLoss?.amount === 200_000 && s.largestLoss?.claimRef === "CLM-003", JSON.stringify(s.largestLoss));
  check("years span 2022-2024 inclusive", JSON.stringify(s.years) === JSON.stringify([2022, 2023, 2024]), JSON.stringify(s.years));
  check("frequency uses an inclusive span (5 claims / 3 years)", s.frequencyPerYear === 1.67, `got ${s.frequencyPerYear}`);
  check("average severity computed", s.averageSeverity === 46_090, `got ${s.averageSeverity}`);
  check("undated claim still counted but warned about", parsed.warnings.some((w) => /no readable date/.test(w)));
  check("by-year breakdown produced", s.byYear.length === 3, JSON.stringify(s.byYear));
}

async function testSov() {
  console.log("\n=== Schedule of values ===");
  const buf = sheetToBuffer(SOV_ROWS, "SOV");
  const tables = await readSpreadsheet(buf, "sov_2026.xlsx");

  const cls = classifyDocument({ fileName: "sov_2026.xlsx", tables });
  check("classified as a schedule", cls.kind === "sov_schedule", `${cls.kind} @ ${cls.confidence}%`);

  const parsed = parseSov(tables, "sov_2026.xlsx");
  const s = parsed.summary;

  check("six locations, totals row excluded", s.locationCount === 6, `got ${s.locationCount}`);
  const derived = parsed.locations.find((l) => l.ref === "2");
  check("TIV derived where the column is blank", derived?.tiv === 4_000_000 && derived?.tivDerived === true, JSON.stringify({ tiv: derived?.tiv, derived: derived?.tivDerived }));
  check("total TIV sums locations, not the totals row", s.totalTiv === 21_050_000, `got ${s.totalTiv}`);
  check("largest location identified", s.largestLocation?.tiv === 14_000_000, JSON.stringify(s.largestLocation));
  check("top-five concentration computed", s.topFiveConcentrationPct === 98.6, `got ${s.topFiveConcentrationPct}`);
  check("sprinkler status is tri-state", s.sprinkleredCount === 2 && s.unsprinkleredCount === 3 && s.sprinklerUnknownCount === 1, JSON.stringify({ y: s.sprinkleredCount, n: s.unsprinkleredCount, u: s.sprinklerUnknownCount }));
  check("oldest building found", s.oldestYearBuilt === 1958, `got ${s.oldestYearBuilt}`);
}

function testAcord() {
  console.log("\n=== ACORD ===");
  const acord = extractAcord(ACORD_TEXT, "acord_125.pdf");
  check("form variant detected", acord.formVariant === "125", `got ${acord.formVariant}`);
  check("applicant name read from the form, not inferred", acord.fields.applicant_name === "Al Noor Retail Group Ltd", acord.fields.applicant_name);
  check("FEIN read", acord.fields.fein === "12-3456789", acord.fields.fein);
  check("revenue read", acord.fields.annual_revenue === "48,000,000", acord.fields.annual_revenue);
  check("employee count read", acord.fields.employee_count === "240", acord.fields.employee_count);
  check("operations description read", /consumer electronics/.test(acord.fields.description_of_operations ?? ""), acord.fields.description_of_operations);
  check("a blank field is reported empty, not filled with the next caption", acord.emptyFields.includes("protection_class"), JSON.stringify(acord.fields.protection_class));
  check("populated field after a blank one still reads correctly", acord.fields.burglar_alarm === "NSI Gold monitored", acord.fields.burglar_alarm);

  const cls = classifyDocument({ fileName: "acord_125.pdf", text: ACORD_TEXT });
  check("classified as an ACORD form", cls.kind === "acord_form", `${cls.kind} @ ${cls.confidence}%`);
}

async function testEndToEnd() {
  console.log("\n=== Whole submission ===");
  const intake = await ingestSubmission([
    { fileName: "loss_run_2026.xlsx", buffer: sheetToBuffer(LOSS_RUN_ROWS, "Claims") },
    { fileName: "sov_2026.xlsx", buffer: sheetToBuffer(SOV_ROWS, "SOV") },
    { fileName: "acord_125_application.txt", buffer: Buffer.from(ACORD_TEXT, "utf8"), mimeType: "text/plain" },
    { fileName: "broker_email.txt", buffer: Buffer.from("Please find attached our client's renewal submission.", "utf8"), mimeType: "text/plain" },
    { fileName: "corrupt.xyz", buffer: Buffer.from("nonsense", "utf8") },
  ]);

  check("all five documents accounted for", intake.documents.length === 5, `got ${intake.documents.length}`);
  check("loss run routed to its parser", intake.lossRuns.length === 1);
  check("schedule routed to its parser", intake.schedules.length === 1);
  check("ACORD routed to field extraction", intake.acordForms.length === 1);
  check("narrative text collected from the prose documents", /renewal submission/.test(intake.narrativeText));
  check(
    "an unreadable file fails that file only, and is flagged for review",
    intake.needsReview.some((d) => d.fileName === "corrupt.xyz") && intake.lossRuns.length === 1,
    JSON.stringify(intake.needsReview.map((d) => d.fileName))
  );
}

function testMemoRendering() {
  console.log("\n=== Underwriting memo ===");

  const memo = uwMemoSchema.parse({
    headline: "Al Noor Retail Group — property renewal, referred to senior underwriter.",
    risk_summary: "Distribution of consumer electronics from a single Manchester warehouse.",
    exposure_summary: "Six locations, total TIV 21,050,000, with 98.6% concentrated in the five largest.",
    loss_history_summary: "Five claims over 2022-2024 totalling 230,450 incurred, two still open.",
    key_findings: ["Mezzanine lacks dedicated sprinkler coverage", "Sprinkler zone valve found impaired"],
    appetite_position: "Refer under MC-4 — mandatory sprinkler protection is not met throughout.",
    pricing_rationale: "Base rate loaded for protection systems and occupancy.",
    subjectivities: ["Sprinkler certification to be provided", "Impairment permit process to be confirmed"],
    information_still_required: ["Confirmation of mezzanine sprinkler installation date"],
    recommendation: "Refer to senior underwriter with the survey attached.",
  });

  const text = renderMemoText(memo, {
    applicantName: "Al Noor Retail Group Ltd",
    lineLabel: "Commercial Property",
    decision: "Refer",
    composite: 62,
    submissionId: 42,
  });

  check("memo carries every section heading", ["RISK", "EXPOSURE", "LOSS HISTORY", "KEY FINDINGS", "APPETITE POSITION", "PRICING", "SUBJECT TO", "INFORMATION STILL REQUIRED", "RECOMMENDATION"].every((h) => text.includes(h)));
  check("subjectivities are rendered as bullets", /- Sprinkler certification to be provided/.test(text));
  check("header states the position and composite", /Position: Refer · composite 62\/100/.test(text));
  check("submission id included when known", /Submission #42/.test(text));
  check("memo states it is a draft, not a quotation", /not a quotation or a binder/.test(text));

  const empty = renderMemoText({ ...memo, subjectivities: [], information_still_required: [] }, {
    applicantName: null,
    lineLabel: "Cyber",
    decision: "Accept",
    composite: 88,
    submissionId: null,
  });
  check("empty lists render explicitly rather than blank", (empty.match(/None identified\./g) ?? []).length === 2, `got ${(empty.match(/None identified\./g) ?? []).length}`);
  check("unnamed applicant handled", /Unnamed applicant/.test(empty));
  check("submission line omitted when there is no id", !/Submission #/.test(empty));
}


/**
 * A PDF with pages and no text layer: the scan a broker photographs and sends.
 *
 * Built here rather than committed, so the fixture cannot drift from what the
 * parser actually does with it, and so the suite carries no binary.
 */
function textlessPdf(pageCount: number): Buffer {
  const objs: string[] = [];
  const kids = Array.from({ length: pageCount }, (_, i) => `${4 + i} 0 R`);
  objs.push("<< /Type /Catalog /Pages 2 0 R >>");
  objs.push(`<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${pageCount} >>`);
  objs.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  for (let i = 0; i < pageCount; i++) {
    objs.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> >>");
  }
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  objs.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objs.length; i++) pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1");
}

async function testScannedDocuments() {
  console.log("\n=== Scanned documents ===");

  // The heuristic, on its own. A covering note is short; a scan is thin per
  // page, and the difference is the page count.
  // The false positive that matters more than the miss: a genuinely short
  // document called a scan raises a critical finding against a file anyone
  // could read.
  check("a two-line covering note is not a scan", !isTextLayerThin("Please find attached our submission for renewal.", 1));
  check("a one-line broker instruction is not a scan", !isTextLayerThin("Renewal terms please, as expiring.", 1));
  check("twelve pages yielding a line of text is a scan", isTextLayerThin("ACORD 125 page 1", 12));
  check("a real text layer is not a scan", !isTextLayerThin("x".repeat(4000), 3));
  check("a file with no pages is not judged", !isTextLayerThin("", 0));

  const intake = await ingestSubmission([
    { fileName: "04_Signed_Proposal_Form.pdf", buffer: textlessPdf(12), mimeType: "application/pdf" },
  ]);

  const doc = intake.documents.find((d) => d.fileName === "04_Signed_Proposal_Form.pdf");
  check("the scanned document is still listed", !!doc);
  check("it is recorded as a scan, with its page count", doc?.scan?.pageCount === 12, `${doc?.scan?.pageCount}`);

  // No vision model is reachable in this suite or in CI, which is the point:
  // the unread path is the one that has to be honest.
  if (doc?.scan?.transcribed) {
    check("a transcription names what produced it", typeof doc.scan.transcribedBy === "string" && doc.scan.transcribedBy.length > 0);
  } else {
    check("an unread scan is recorded as unreadable", intake.unreadable.length === 1, `${intake.unreadable.length}`);
    check("the reason says it is a scan nobody could read",
      /scan|text layer/i.test(intake.unreadable[0]?.reason ?? ""), intake.unreadable[0]?.reason ?? "");
    check("the reason says nothing on it was relied on",
      /relied on|could not be rendered/i.test(intake.unreadable[0]?.reason ?? ""));
    check("it is deferred to a human", intake.needsReview.some((d) => d.fileName === "04_Signed_Proposal_Form.pdf"));
    // The failure this exists to prevent: an unread form parsed as a form with
    // every field blank reads exactly like one somebody submitted empty.
    check("an unread scan is not parsed as an ACORD form", intake.acordForms.length === 0);
    check("an unread scan contributes nothing to the narrative",
      !intake.narrativeText.includes("04_Signed_Proposal_Form.pdf"), intake.narrativeText.slice(0, 80));
  }
}

async function main() {
  testCellCoercion();
  await testLossRun();
  await testSov();
  testAcord();
  await testEndToEnd();
  testMemoRendering();
  await testScannedDocuments();
  console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`}`);
  process.exit(failures > 0 ? 1 : 0);
}

main();
