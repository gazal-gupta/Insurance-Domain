// What kind of document is this?
//
// A submission arrives as an undifferentiated pile of attachments, and until
// something knows that one is a loss run and another is a schedule of values,
// every one of them gets read as prose. Classification is the step that makes
// the specialised parsers reachable.
//
// Deliberately not a model call. The signals are structural — the file
// extension, the words in the filename, and above all which named columns the
// header row supplies — and those are facts, checkable and free. It also only
// pre-selects a parser the underwriter can override, exactly the argument made
// for deterministic product-line detection on inbound email.

import { SheetTable } from "@/lib/underwriting-workbench/intake/sheet";
import { CARGO_COLUMNS, columnCoverage, LOSS_RUN_COLUMNS, SOV_COLUMNS } from "@/lib/underwriting-workbench/intake/columns";
import { looksLikeAcord } from "@/lib/underwriting-workbench/intake/acord";
import { looksLikeMrc } from "@/lib/underwriting-workbench/intake/mrc-slip";
import { ClassifiedDocument, DocumentKind, CLASSIFY_REVIEW_THRESHOLD } from "@/lib/underwriting-workbench/intake/types";

const FILENAME_HINTS: { kind: DocumentKind; patterns: RegExp[] }[] = [
  { kind: "loss_run", patterns: [/loss[\s_-]*run/i, /claims?[\s_-]*(history|experience|listing|bordereau)/i, /\bclaims?\b/i] },
  { kind: "sov_schedule", patterns: [/\bsov\b/i, /schedule[\s_-]*of[\s_-]*values/i, /\bschedule\b/i, /locations?[\s_-]*(list|schedule)/i, /\btiv\b/i] },
  { kind: "acord_form", patterns: [/acord/i, /application[\s_-]*form/i] },
  { kind: "survey_report", patterns: [/survey/i, /risk[\s_-]*(report|assessment)/i, /engineer(ing)?[\s_-]*report/i, /inspection/i] },
  // "06_Financials.xlsx" is what these arrive as far more often than
  // "Financial Statement.pdf", and a filename rule that only matches the formal
  // title sends the document to the narrative pile.
  { kind: "financial_statement", patterns: [/financial[\s_-]*statement/i, /\bfinancials?\b/i, /balance[\s_-]*sheet/i, /profit[\s_-]*(and|&)[\s_-]*loss/i, /\bp&l\b/i, /annual[\s_-]*accounts/i, /\bmanagement[\s_-]*accounts\b/i] },
];

const CONTENT_HINTS: { kind: DocumentKind; patterns: RegExp[]; label: string }[] = [
  {
    kind: "survey_report",
    // [\s\S] rather than the s flag — the tsconfig target predates dotAll.
    patterns: [/risk survey report/i, /surveyor/i, /recommendations?\s*(and|&)?\s*(deficienc|action)/i, /construction[\s\S]*occupancy[\s\S]*protection/i],
    label: "surveyor's report language",
  },
  {
    kind: "financial_statement",
    // Each of these is decisive on its own. "Revenue" deliberately is not: it
    // is also a business-interruption column heading on a schedule of values.
    patterns: [
      /turnover/i,
      /gross profit/i,
      /balance sheet/i,
      /shareholders funds/i,
      /statement of financial position/i,
      /\bebitda\b/i,
      /total assets/i,
      /net debt/i,
      /profit before tax/i,
      /operating profit/i,
    ],
    label: "financial-statement terminology",
  },
];

/**
 * Documents a renewal pack carries that no parser reads yet. Recognised by
 * their own title (near the top of the text) or an unambiguous filename, and
 * checked **before** every other rule: a sprinkler *inspection* certificate
 * otherwise reads as a survey, a policy *schedule* as a schedule of values,
 * and a draft slip mentioning turnover and gross profit as financial
 * statements — each of which would feed the wrong parser.
 */
const REFERENCE_HINTS: { kind: DocumentKind; title: RegExp; file: RegExp; label: string }[] = [
  { kind: "sprinkler_certificate", title: /sprinkler[\s\w]*certificate/i, file: /sprinkler[\s_-]*(inspection[\s_-]*)?cert/i, label: "sprinkler inspection certificate" },
  { kind: "policy_schedule", title: /(current|expiring)\s+policy\s+schedule/i, file: /(current|expiring)[\s_-]*policy[\s_-]*schedule/i, label: "current policy schedule" },
  { kind: "draft_slip", title: /draft\s+slip/i, file: /draft[\s_-]*slip|\bslip\b/i, label: "draft slip" },
  { kind: "flood_screening", title: /flood\s+screening/i, file: /flood[\s_-]*screen/i, label: "flood screening report" },
  { kind: "attachment_index", title: /attachment\s+index/i, file: /attachment[\s_-]*index/i, label: "attachment index" },
];

function classifyReference(fileName: string, text: string): ClassifiedDocument | null {
  const head = text.slice(0, 400);
  // A Market Reform Contract is the contract itself, not a draft for reference.
  if (looksLikeMrc(text)) {
    return { fileName, kind: "mrc_slip", confidence: 95, reasons: ["Market Reform Contract headings found (Unique Market Reference)"], tabular: false };
  }
  for (const h of REFERENCE_HINTS) {
    const byTitle = h.title.test(head);
    const byFile = h.file.test(fileName);
    if (!byTitle && !byFile) continue;
    const reasons = [byTitle ? `Titled as a ${h.label}` : `Filename indicates a ${h.label}`, "Shown for reference; no figure is scored from it yet"];
    if (byTitle && byFile) reasons.splice(1, 0, "Filename agrees");
    return { fileName, kind: h.kind, confidence: byTitle && byFile ? 92 : byTitle ? 80 : 65, reasons, tabular: false };
  }
  return null;
}

function classifyTabular(fileName: string, tables: SheetTable[]): ClassifiedDocument {
  const reasons: string[] = [];
  let kind: DocumentKind = "unknown";
  let confidence = 0;

  // The header row is the strongest signal available: a sheet carrying "date of
  // loss" and "incurred" is a loss run whatever the file is called.
  let bestLoss = 0;
  let bestSov = 0;
  let bestCargo = 0;
  for (const t of tables) {
    if (t.headers.length === 0) continue;
    bestLoss = Math.max(bestLoss, columnCoverage(t.headers, LOSS_RUN_COLUMNS));
    bestSov = Math.max(bestSov, columnCoverage(t.headers, SOV_COLUMNS));
    bestCargo = Math.max(bestCargo, columnCoverage(t.headers, CARGO_COLUMNS));
  }

  // A cargo declaration has no address and no date of loss; when its own
  // columns outnumber both, it is one whatever the file is called.
  if (bestCargo >= 4 && bestCargo > bestLoss && bestCargo > bestSov) {
    return {
      fileName,
      kind: "cargo_declaration",
      confidence: Math.min(95, 40 + bestCargo * 8),
      reasons: [`${bestCargo} cargo columns identified in the header row (origin, destination, conveyance, sendings)`],
      tabular: true,
    };
  }

  if (bestLoss >= 3 && bestLoss >= bestSov) {
    kind = "loss_run";
    confidence = Math.min(95, 40 + bestLoss * 10);
    reasons.push(`${bestLoss} loss-run columns identified in the header row (date of loss, amounts, status)`);
  } else if (bestSov >= 3 && bestSov > bestLoss) {
    kind = "sov_schedule";
    confidence = Math.min(95, 40 + bestSov * 10);
    reasons.push(`${bestSov} schedule columns identified in the header row (location, values, construction)`);
  } else if (bestLoss > 0 || bestSov > 0) {
    kind = bestLoss >= bestSov ? "loss_run" : "sov_schedule";
    confidence = 30;
    reasons.push("Only a weak column match — too few recognised headings to be confident");
  } else {
    reasons.push("A spreadsheet, but no recognised loss-run or schedule columns");
    confidence = 20;
  }

  // The filename corroborates rather than decides — it can lift confidence but
  // cannot override what the columns say.
  for (const hint of FILENAME_HINTS) {
    if (hint.patterns.some((p) => p.test(fileName))) {
      if (hint.kind === kind) {
        confidence = Math.min(98, confidence + 15);
        reasons.push(`Filename also indicates a ${hint.kind.replace(/_/g, " ")}`);
      } else if (kind === "unknown") {
        kind = hint.kind;
        confidence = 35;
        reasons.push(`Filename indicates a ${hint.kind.replace(/_/g, " ")}, but the columns do not confirm it`);
      } else {
        reasons.push(
          `Filename suggests a ${hint.kind.replace(/_/g, " ")}, which disagrees with the columns — columns preferred`
        );
        confidence = Math.max(25, confidence - 15);
      }
      break;
    }
  }

  return { fileName, kind, confidence, reasons, tabular: true };
}

const FINANCIAL_FIGURE = /(turnover|revenue|gross profit|ebitda|total assets|net debt|operating profit|profit before tax)[^\n]{0,40}\d/i;

function classifyText(fileName: string, text: string): ClassifiedDocument {
  const reference = classifyReference(fileName, text);
  if (reference) return reference;
  // Correspondence is correspondence, however many financial words it uses.
  // A broker email saying "turnover is expected to be around £93.8m" and
  // "gross profit basis" otherwise scores as financial statements and its
  // sentence is read as audited revenue.
  if (/^\s*from:\s/im.test(text.slice(0, 600)) && /^\s*(to|subject):\s/im.test(text.slice(0, 600))) {
    return { fileName, kind: "narrative", confidence: 90, reasons: ["Email headers found — read as correspondence"], tabular: false };
  }
  const reasons: string[] = [];
  let kind: DocumentKind = "narrative";
  let confidence = 40;

  if (looksLikeAcord(text, fileName)) {
    kind = "acord_form";
    confidence = 85;
    reasons.push("ACORD form markers found in the document text");
  } else {
    for (const hint of CONTENT_HINTS) {
      const hits = hint.patterns.filter((p) => p.test(text)).length;
      // Financial statements state figures. A data dictionary or a covering
      // note that only names "turnover" and "gross profit" is not one.
      if (hint.kind === "financial_statement" && !FINANCIAL_FIGURE.test(text)) continue;
      if (hits >= 2) {
        kind = hint.kind;
        confidence = Math.min(90, 50 + hits * 12);
        reasons.push(`${hits} indicators of ${hint.label}`);
        break;
      }
    }
  }

  for (const hint of FILENAME_HINTS) {
    if (hint.patterns.some((p) => p.test(fileName))) {
      if (hint.kind === kind) {
        confidence = Math.min(98, confidence + 12);
        reasons.push(`Filename also indicates a ${hint.kind.replace(/_/g, " ")}`);
      } else if (kind === "narrative") {
        kind = hint.kind;
        confidence = 55;
        reasons.push(`Filename indicates a ${hint.kind.replace(/_/g, " ")}`);
      }
      break;
    }
  }

  // A loss run or schedule delivered as a PDF is common and cannot be parsed
  // as a table — say so rather than routing it to a parser that will fail.
  if ((kind === "loss_run" || kind === "sov_schedule") && !fileName.toLowerCase().endsWith(".csv")) {
    reasons.push(
      "Delivered as a document rather than a spreadsheet — figures will be read as text, not parsed as a table. Ask the broker for the underlying spreadsheet."
    );
    confidence = Math.min(confidence, 60);
  }

  if (reasons.length === 0) reasons.push("No specific document markers found — treated as narrative submission text");
  return { fileName, kind, confidence, reasons, tabular: false };
}

export function classifyDocument(opts: {
  fileName: string;
  text?: string;
  tables?: SheetTable[];
}): ClassifiedDocument {
  if (opts.tables && opts.tables.length > 0) return classifyTabular(opts.fileName, opts.tables);
  return classifyText(opts.fileName, opts.text ?? "");
}

/**
 * "narrative" is the fallback, not a guess: prose goes to extraction as text,
 * which is what would happen anyway, so a low-confidence narrative is not
 * something to interrupt an underwriter about. Flagging every covering email
 * for review would make the review queue worthless.
 */
export function needsReview(doc: ClassifiedDocument): boolean {
  if (doc.kind === "unknown") return true;
  if (doc.kind === "narrative") return false;
  return doc.confidence < CLASSIFY_REVIEW_THRESHOLD;
}
