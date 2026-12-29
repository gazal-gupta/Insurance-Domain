// The underwriting file — what the risk was written on.
//
// A claim is where an underwriting assumption gets tested, so the claim flow
// does not keep its own copy of the policy. It opens the underwriting
// submission the policy was bound from and reads the same documents the
// Submission-to-Quote flow assessed, through the same intake parsers:
//
//   Statement of Values   -> insured locations and the value declared for each
//   Application form      -> the risk controls the applicant declared
//   Loss run              -> the loss history underwriting priced
//   Engineering report    -> recommendations outstanding when the risk was bound
//   Appetite guidelines   -> the wording of every rule a finding cites
//
// plus the binding record: the terms agreed, each tied to the rule it serves.
//
// This is the one place the claims workbench deliberately imports from the
// underwriting workbench. Re-parsing the schedule here with a second parser
// would give claims and underwriting two readings of one spreadsheet.

import { promises as fs } from "fs";
import path from "path";
import { ingestSubmission } from "@/lib/underwriting-workbench/intake";
import { readSpreadsheet, parseMoney, parseDate as parseSheetDate } from "@/lib/underwriting-workbench/intake/sheet";
import type { IntakeFile } from "@/lib/underwriting-workbench/intake";
import { loadTextFile } from "@/lib/underwriting-workbench/rules";
import {
  BoundPolicy,
  EvidenceRef,
  UnderwritingFile,
  UwLocation,
  UwPriorLoss,
  UwRecommendation,
  UwRule,
} from "@/lib/claim-workbench/nts/types";
import { readLabelledFields } from "@/lib/claim-workbench/nts/text";

const POLICY_ROOT = path.join(process.cwd(), "data", "claim-workbench", "nts", "policies");

export async function loadBoundPolicy(policyNumber: string): Promise<BoundPolicy> {
  const file = path.join(POLICY_ROOT, `${policyNumber}.json`);
  let raw: string;
  try {
    raw = await fs.readFile(file, "utf8");
  } catch {
    throw new Error(`No binding record found for policy ${policyNumber}.`);
  }
  const { _note, ...policy } = JSON.parse(raw) as BoundPolicy & { _note?: string };
  void _note;
  return policy;
}

/**
 * Rules as written in the appetite guidelines: an id at the start of a line,
 * its text, and any indented continuation lines.
 */
export function parseGuidelineRules(text: string): Record<string, UwRule> {
  const rules: Record<string, UwRule> = {};
  let current: UwRule | null = null;
  for (const line of text.split(/\r?\n/)) {
    const start = line.match(/^([A-Z]{2,3}-\d+)\s+(\S.*)$/);
    if (start) {
      current = { id: start[1], text: start[2].trim() };
      rules[current.id] = current;
      continue;
    }
    if (current && /^\s+\S/.test(line)) {
      current.text = `${current.text} ${line.trim()}`;
    } else {
      current = null;
    }
  }
  return rules;
}

/**
 * Numbered recommendations from a survey report: "1. OUTSTANDING - text" with
 * indented continuation lines carrying the priority and the date first raised.
 */
export function parseRecommendations(text: string, fileName: string): UwRecommendation[] {
  const lines = text.split(/\r?\n/);
  const property = readLabelledFields(text).find((f) => /^property$/i.test(f.label))?.value ?? null;
  const out: UwRecommendation[] = [];

  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^\s*(\d+)\.\s+(OUTSTANDING|COMPLETED|OPEN|CLOSED)\s*[-–:]\s*(.+)$/i);
    if (!m) continue;

    const parts = [m[3].trim()];
    let j = i + 1;
    while (j < lines.length && /^\s+\S/.test(lines[j]) && !/^\s*\d+\.\s/.test(lines[j])) {
      parts.push(lines[j].trim());
      j++;
    }
    const full = parts.join(" ");
    const status = /^(OUTSTANDING|OPEN)$/i.test(m[2]) ? "OUTSTANDING" : "COMPLETED";
    const priority = full.match(/Priority:\s*([A-Za-z]+)/i)?.[1] ?? null;
    const raised = full.match(/raised\s+([A-Za-z]+\s+\d{4})/i)?.[1] ?? null;
    // The recommendation itself, without the trailing priority/raised metadata.
    const body = full.replace(/\s*Priority:.*$/i, "").trim();

    const evidence: EvidenceRef = { document: fileName, locator: `line ${i + 1}`, value: `${m[1]}. ${m[2].toUpperCase()} - ${body}` };
    out.push({ number: m[1], status, text: body, priority, raised, property, evidence });
  }
  return out;
}

/** Bulleted lines under a heading such as "Risk controls:". */
function bulletsUnder(text: string, heading: RegExp, fileName: string): { text: string; evidence: EvidenceRef }[] {
  const lines = text.split(/\r?\n/);
  const out: { text: string; evidence: EvidenceRef }[] = [];
  const start = lines.findIndex((l) => heading.test(l.trim()));
  if (start === -1) return out;
  for (let i = start + 1; i < lines.length; i++) {
    const bullet = lines[i].match(/^\s*[-*•]\s+(.+)$/);
    if (!bullet) {
      if (lines[i].trim() === "") continue;
      break;
    }
    out.push({ text: bullet[1].trim(), evidence: { document: fileName, locator: `line ${i + 1}`, value: bullet[1].trim() } });
  }
  return out;
}

function pick(row: Record<string, unknown>, headers: string[], wanted: RegExp): unknown {
  const h = headers.find((x) => wanted.test(x.trim()));
  return h ? row[h] : undefined;
}

function str(v: unknown): string | null {
  if (v == null) return null;
  const s = v instanceof Date ? v.toISOString().slice(0, 10) : String(v).trim();
  return s === "" ? null : s;
}

/**
 * The loss run, read for the one column the underwriting loss record does not
 * keep — where each loss happened — alongside the fields it does.
 */
async function readPriorLosses(buffer: Buffer, fileName: string): Promise<UwPriorLoss[]> {
  const tables = await readSpreadsheet(buffer, fileName);
  const out: UwPriorLoss[] = [];
  for (const t of tables) {
    if (!t.headers.some((h) => /date of loss|loss date/i.test(h))) continue;
    t.rows.forEach((row, i) => {
      const claimRef = str(pick(row, t.headers, /^claim\s*(ref|no|number|id)/i));
      const dateOfLoss = parseSheetDate(pick(row, t.headers, /date of loss|loss date/i));
      if (!claimRef && !dateOfLoss) return;
      out.push({
        claimRef,
        dateOfLoss,
        cause: str(pick(row, t.headers, /^cause/i)),
        location: str(pick(row, t.headers, /^location/i)),
        description: str(pick(row, t.headers, /^description/i)),
        incurred: parseMoney(pick(row, t.headers, /^incurred|total incurred/i)),
        status: str(pick(row, t.headers, /^status/i)) ?? "unknown",
        row: t.headerRowIndex + 2 + i,
      });
    });
  }
  return out;
}

/**
 * Opens the underwriting file for a policy. Every part that cannot be read is
 * recorded as a warning rather than thrown: a claim on a policy whose survey is
 * missing still has to be handled, and the adjuster needs to know what the
 * comparison could not see.
 */
export async function loadUnderwritingFile(policyNumber: string): Promise<UnderwritingFile> {
  const policy = await loadBoundPolicy(policyNumber);
  const warnings: string[] = [];

  // The whole underwriting pack, including documents that reached underwriting
  // after first submission: by the time of a claim they are all on the file.
  const files = await loadBoundUnderwritingFiles(policy.submissionRef);
  const intake = await ingestSubmission(files);
  const kindOf = (fileName: string) => intake.documents.find((d) => d.fileName === fileName)?.kind ?? "unknown";
  const textOf = (fileName: string) => files.find((f) => f.fileName === fileName)?.buffer.toString("utf8") ?? "";

  // --- Statement of Values ---------------------------------------------------
  const sov = intake.schedules[0] ?? null;
  const locations: UwLocation[] = (sov?.locations ?? []).map((l, i) => ({
    ref: l.ref,
    address: l.address,
    buildingValue: l.buildingValue,
    contentsValue: l.contentsValue,
    businessInterruption: l.businessInterruption,
    tiv: l.tiv,
    construction: l.construction,
    occupancy: l.occupancy,
    yearBuilt: l.yearBuilt,
    sprinklered: l.sprinklered,
    row: i + 1,
  }));
  if (!sov) warnings.push("No Statement of Values was found on the underwriting file; insured locations and declared values could not be read.");

  // --- Loss run --------------------------------------------------------------
  const lossRunFile = files.find((f) => kindOf(f.fileName) === "loss_run") ?? null;
  let priorLosses: UwPriorLoss[] = [];
  if (lossRunFile) {
    try {
      priorLosses = await readPriorLosses(lossRunFile.buffer, lossRunFile.fileName);
    } catch (err) {
      warnings.push(`The loss run could not be read (${err instanceof Error ? err.message : String(err)}).`);
    }
  } else {
    warnings.push("No loss run was found on the underwriting file; the loss-history trigger could not be assessed.");
  }

  // --- Application -----------------------------------------------------------
  const applicationFile = files.find((f) => kindOf(f.fileName) === "acord_form") ?? null;
  const applicationText = applicationFile ? textOf(applicationFile.fileName) : "";
  const declaredControls = applicationFile ? bulletsUnder(applicationText, /^risk controls:?$/i, applicationFile.fileName) : [];
  if (!applicationFile) warnings.push("No application form was found on the underwriting file; declared risk controls could not be read.");

  // --- Engineering report ----------------------------------------------------
  const surveyFile = files.find((f) => kindOf(f.fileName) === "survey_report") ?? null;
  const recommendations = surveyFile ? parseRecommendations(textOf(surveyFile.fileName), surveyFile.fileName) : [];
  if (!surveyFile) warnings.push("No engineering report was found on the underwriting file; outstanding recommendations could not be compared with the cause of loss.");

  // --- Rules -----------------------------------------------------------------
  let rules: Record<string, UwRule> = {};
  try {
    rules = parseGuidelineRules(await loadTextFile(`${policy.lineId}/appetite_guidelines.txt`));
  } catch {
    warnings.push("The appetite guidelines could not be read; cited rule ids are shown without their wording.");
  }

  return {
    submissionRef: policy.submissionRef,
    policy,
    sovFileName: sov?.fileName ?? null,
    locations,
    lossRunFileName: lossRunFile?.fileName ?? null,
    priorLosses,
    applicationFileName: applicationFile?.fileName ?? null,
    applicationFields: applicationFile ? readLabelledFields(applicationText) : [],
    declaredControls,
    surveyFileName: surveyFile?.fileName ?? null,
    recommendations,
    rules,
    warnings,
  };
}

/** A rule by id, with a stated placeholder when the guidelines do not carry it. */
export function ruleOf(uw: UnderwritingFile, id: string): UwRule {
  return uw.rules[id] ?? { id, text: "(rule wording not found in the appetite guidelines)" };
}

/**
 * The underwriting file as it stood when the policy was bound, kept with the
 * claims demo rather than read from the underwriting workbench's own sample
 * packs. Those packs are the underwriting checks' fixtures and change when the
 * underwriting demo changes (they were re-cut as UK risks); a bound policy's
 * file does not change after binding, and the claim scenarios here (the
 * hurricane, the application's declarations) are written against this one.
 * Documents that reached underwriting after first submission (_late_arrival)
 * are on the file by the time of a claim, so they are included.
 */
const BOUND_FILES_ROOT = path.join(process.cwd(), "data", "claim-workbench", "nts", "underwriting-files");

async function loadBoundUnderwritingFiles(submissionRef: string): Promise<IntakeFile[]> {
  const dir = path.join(BOUND_FILES_ROOT, submissionRef);
  const files: IntakeFile[] = [];
  for (const sub of [dir, path.join(dir, "_late_arrival")]) {
    let entries;
    try {
      entries = await fs.readdir(sub, { withFileTypes: true });
    } catch {
      if (sub === dir) throw new Error(`No bound underwriting file is held for ${submissionRef}.`);
      continue;
    }
    for (const entry of entries.filter((e) => e.isFile()).sort((a, b) => a.name.localeCompare(b.name))) {
      files.push({ fileName: entry.name, buffer: await fs.readFile(path.join(sub, entry.name)) });
    }
  }
  return files;
}
