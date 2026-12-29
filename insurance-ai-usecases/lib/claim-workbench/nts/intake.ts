// Claim pack intake — a pile of attachments becomes structured facts.
//
// Read each file in whatever form it arrives, decide what it is, and pull out
// what a parser can read with certainty: labelled fields from the prose
// documents, line items from the estimate. All deterministic. A figure read
// from a cell and summed in code is one an adjuster can defend; a figure a
// model was asked to total is a plausible number.

import { extractTextFromFile } from "@/lib/underwriting-workbench/utils/extract-text";
import { readSpreadsheet, isSpreadsheet, parseMoney, SheetTable } from "@/lib/underwriting-workbench/intake/sheet";
import {
  ClaimDocKind,
  ClaimDocument,
  ClaimPack,
  EstimateLine,
  LossEstimate,
  NtsConfig,
  SectionKey,
} from "@/lib/claim-workbench/nts/types";
import { hasPhrase, readLabelledFields } from "@/lib/claim-workbench/nts/text";

export interface PackFile {
  fileName: string;
  buffer: Buffer;
  mimeType?: string;
}

export type IntakeProgress = (e: { fileName: string; message: string }) => void;

const KIND_LABEL: Record<ClaimDocKind, string> = {
  fnol: "first notification of loss",
  adjuster_report: "loss adjuster's report",
  loss_estimate: "loss estimate",
  incident_report: "incident report",
  condition_evidence: "condition evidence (certificate)",
  unknown: "unrecognised document",
};

export function kindLabel(kind: ClaimDocKind): string {
  return KIND_LABEL[kind];
}

/**
 * Content decides; the file name is only a fallback. A report saved as
 * "scan_0042.txt" is still a report, and a file named "FNOL" that turns out to
 * be a certificate should not be read as a notification.
 */
function classifyText(fileName: string, text: string): { kind: ClaimDocKind; by: ClaimDocument["classifiedBy"] } {
  const fields = readLabelledFields(text);
  const hasLabel = (re: RegExp) => fields.some((f) => re.test(f.label));

  if (hasLabel(/^incident (number|no)/i) || (/fire (department|service|and rescue)/i.test(text) && hasLabel(/^time of call/i))) {
    return { kind: "incident_report", by: "content" };
  }
  // A heading, not a mention: a notification that says "the loss adjuster's
  // preliminary report is attached" is not itself that report.
  if (/^\s*loss adjuster\S*\s+(preliminary |interim |final )?report/im.test(text) || (/loss adjuster/i.test(text) && /^KEY FIGURES\s*$/m.test(text))) {
    return { kind: "adjuster_report", by: "content" };
  }
  if (/certificate/i.test(text) && hasLabel(/^(date of (inspection|service|completion)|inspection date|completion date)/i)) {
    return { kind: "condition_evidence", by: "content" };
  }
  if ((/^From:/m.test(text) && /^Subject:/m.test(text) && /\b(claim|loss)\b/i.test(text)) || /notification of (loss|claim)/i.test(text)) {
    return { kind: "fnol", by: "content" };
  }

  const name = fileName.toLowerCase();
  if (/fnol|notification/.test(name)) return { kind: "fnol", by: "filename" };
  if (/adjust/.test(name)) return { kind: "adjuster_report", by: "filename" };
  if (/incident|fire[\s_-]*(dep|serv|brig)/.test(name)) return { kind: "incident_report", by: "filename" };
  if (/certificate/.test(name)) return { kind: "condition_evidence", by: "filename" };
  return { kind: "unknown", by: "unclassified" };
}

/** Maps an estimate's own section wording onto a policy section. Exact first, then word-prefix. */
export function mapSection(raw: string | null, synonyms: NtsConfig["sectionSynonyms"]): SectionKey | null {
  if (!raw) return null;
  const value = raw.trim().toLowerCase();
  if (!value) return null;

  const entries = (Object.entries(synonyms) as [SectionKey, string[]][]).flatMap(([key, list]) =>
    list.map((syn) => ({ key, syn: syn.toLowerCase() }))
  );
  const exact = entries.find((e) => e.syn === value);
  if (exact) return exact.key;

  // Longest synonym first, so "business interruption" wins over "bi".
  for (const e of [...entries].sort((a, b) => b.syn.length - a.syn.length)) {
    if (e.syn.length >= 4 && hasPhrase(value, e.syn)) return e.key;
  }
  return null;
}

function headerOf(table: SheetTable, wanted: RegExp): string | undefined {
  return table.headers.find((h) => wanted.test(h.trim()));
}

function cell(row: Record<string, unknown>, header: string | undefined): string | null {
  if (!header) return null;
  const v = row[header];
  if (v == null) return null;
  const s = String(v).trim();
  return s === "" ? null : s;
}

/**
 * Reads an itemised estimate. A total row is recognised and kept apart as the
 * figure the document declares — it is never added to the lines, which would
 * double the claim, and never trusted over them, which is what validation is for.
 */
export function parseEstimate(tables: SheetTable[], fileName: string, config: NtsConfig): LossEstimate | null {
  for (const table of tables) {
    const amountH = headerOf(table, /^(amount|value|cost|total|claimed)/i);
    const descH = headerOf(table, /^(description|item description|details|particulars)/i);
    if (!amountH || !descH) continue;
    const sectionH = headerOf(table, /^(section|head of claim|category|cover)/i);
    const itemH = headerOf(table, /^(item|no|ref|#)/i);

    const lines: EstimateLine[] = [];
    let declaredTotal: LossEstimate["declaredTotal"] = null;

    table.rows.forEach((row, i) => {
      const description = cell(row, descH);
      const amount = parseMoney(row[amountH]);
      if (!description || amount == null) return;
      const sheetRow = table.headerRowIndex + 2 + i;

      if (/^(grand\s+)?total\b/i.test(description)) {
        declaredTotal = { value: amount, locator: `sheet ${table.sheetName}, row ${sheetRow} ("${description}")` };
        return;
      }
      const sectionRaw = cell(row, sectionH);
      lines.push({
        row: sheetRow,
        item: cell(row, itemH),
        sectionRaw,
        section: mapSection(sectionRaw, config.sectionSynonyms),
        description,
        amount,
      });
    });

    if (lines.length === 0) continue;
    return {
      fileName,
      sheetName: table.sheetName,
      lines,
      computedTotal: lines.reduce((s, l) => s + l.amount, 0),
      declaredTotal,
    };
  }
  return null;
}

export async function ingestClaimPack(
  files: PackFile[],
  config: NtsConfig,
  opts: { onProgress?: IntakeProgress } = {}
): Promise<ClaimPack> {
  const emit = opts.onProgress ?? (() => {});
  const pack: ClaimPack = { documents: [], estimate: null, needsReview: [], narrativeText: "" };
  const narrative: string[] = [];

  for (const file of files) {
    try {
      if (isSpreadsheet(file.fileName, file.mimeType)) {
        const tables = await readSpreadsheet(file.buffer, file.fileName);
        const estimate = parseEstimate(tables, file.fileName, config);
        if (estimate) {
          // A second estimate is kept as a document but not merged: two
          // estimates in one pack is itself something a person must resolve.
          if (pack.estimate) {
            pack.documents.push({ fileName: file.fileName, kind: "loss_estimate", classifiedBy: "content", text: null, fields: [], note: "A second estimate — not merged with the first." });
            pack.needsReview.push({ fileName: file.fileName, reason: "The pack contains more than one estimate; only the first was measured." });
          } else {
            pack.estimate = estimate;
            pack.documents.push({ fileName: file.fileName, kind: "loss_estimate", classifiedBy: "content", text: null, fields: [], note: null });
          }
          emit({
            fileName: file.fileName,
            message: `Loss estimate: ${estimate.lines.length} line item(s) totalling ${estimate.computedTotal.toLocaleString("en-GB")}${estimate.declaredTotal ? `, against a declared total of ${estimate.declaredTotal.value.toLocaleString("en-GB")}` : ""}.`,
          });
        } else {
          pack.documents.push({ fileName: file.fileName, kind: "unknown", classifiedBy: "unclassified", text: null, fields: [], note: "Spreadsheet with no recognisable estimate table." });
          pack.needsReview.push({ fileName: file.fileName, reason: "Spreadsheet could not be read as an itemised estimate (no description and amount columns found)." });
          emit({ fileName: file.fileName, message: "Spreadsheet not recognised as an estimate — needs review." });
        }
        continue;
      }

      const text = await extractTextFromFile(file.fileName, file.mimeType ?? "", file.buffer);
      if (text == null) throw new Error("Unsupported file type — cannot be read as text or as a spreadsheet.");

      const { kind, by } = classifyText(file.fileName, text);
      const fields = readLabelledFields(text);
      pack.documents.push({ fileName: file.fileName, kind, classifiedBy: by, text, fields, note: null });
      narrative.push(`--- ${file.fileName} (${kindLabel(kind)}) ---\n${text}`);

      if (kind === "unknown") {
        pack.needsReview.push({ fileName: file.fileName, reason: "Document type could not be determined from its content or file name." });
      }
      emit({ fileName: file.fileName, message: `Read as ${kindLabel(kind)} — ${fields.length} labelled field(s).` });
    } catch (err) {
      // One unreadable attachment must not fail the claim: the readable ones
      // are still worth processing, and the adjuster needs to know which failed.
      const reason = err instanceof Error ? err.message : String(err);
      pack.documents.push({ fileName: file.fileName, kind: "unknown", classifiedBy: "unclassified", text: null, fields: [], note: `Could not be read: ${reason}` });
      pack.needsReview.push({ fileName: file.fileName, reason: `Could not be read: ${reason}` });
      emit({ fileName: file.fileName, message: `Could not be read — ${reason}` });
    }
  }

  pack.narrativeText = narrative.join("\n\n");
  return pack;
}
