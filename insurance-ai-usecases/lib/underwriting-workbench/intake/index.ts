// Submission intake — a pile of broker attachments becomes structured facts.
//
// The flow is: read each file in whatever form it arrives, decide what it is,
// route it to the parser that understands that kind, and hand back a single
// structured result. Everything before the agents, and all of it deterministic.

import { extractTextFromFile, extractPdfWithPages } from "@/lib/underwriting-workbench/utils/extract-text";
import { isTextLayerThin, readScannedPdf } from "@/lib/underwriting-workbench/intake/scanned";
import { readSpreadsheet, isSpreadsheet } from "@/lib/underwriting-workbench/intake/sheet";
import { classifyDocument, needsReview } from "@/lib/underwriting-workbench/intake/classify";
import { parseLossRun } from "@/lib/underwriting-workbench/intake/loss-run";
import { parseSov } from "@/lib/underwriting-workbench/intake/sov";
import { extractAcord } from "@/lib/underwriting-workbench/intake/acord";
import { parseSurveyReport } from "@/lib/underwriting-workbench/intake/survey-report";
import { parseFinancials } from "@/lib/underwriting-workbench/intake/financials";
import { parseCargoDeclaration } from "@/lib/underwriting-workbench/intake/cargo-declaration";
import { parseMrcSlip } from "@/lib/underwriting-workbench/intake/mrc-slip";
import { SubmissionIntake, ClassifiedDocument } from "@/lib/underwriting-workbench/intake/types";
import { expandIntakeFiles } from "@/lib/underwriting-workbench/intake/normalize";

export interface IntakeFile {
  fileName: string;
  buffer: Buffer;
  mimeType?: string;
}

export type IntakeProgress = (e: { fileName: string; message: string }) => void;

/**
 * `kindOverride` lets the underwriter correct a classification and re-run
 * without re-uploading — the classifier proposes, a human disposes.
 */
export async function ingestSubmission(
  files: IntakeFile[],
  opts: { onProgress?: IntakeProgress; kindOverride?: Record<string, ClassifiedDocument["kind"]> } = {}
): Promise<SubmissionIntake> {
  const emit = opts.onProgress ?? (() => {});
  const intake: SubmissionIntake = {
    documents: [],
    lossRuns: [],
    schedules: [],
    acordForms: [],
    surveyReports: [],
    financials: [],
    slips: [],
    cargoDeclarations: [],
    narrativeText: "",
    needsReview: [],
    unreadable: [],
  };
  const narrativeParts: string[] = [];

  // A zip or an .eml is a wrapper, not a document — expanded before
  // classification ever sees it, so everything after this reads the same
  // flat list of PDFs, spreadsheets and text files it always did.
  const expandedFiles = await expandIntakeFiles(files, (message) =>
    emit({ fileName: "submission pack", message })
  );

  for (const file of expandedFiles) {
    emit({ fileName: file.fileName, message: `Reading ${file.fileName}…` });

    try {
      if (isSpreadsheet(file.fileName, file.mimeType)) {
        const tables = await readSpreadsheet(file.buffer, file.fileName);
        const doc = classifyDocument({ fileName: file.fileName, tables });
        const kind = opts.kindOverride?.[file.fileName] ?? doc.kind;
        const classified = { ...doc, kind };
        intake.documents.push(classified);

        if (kind === "loss_run") {
          const parsed = parseLossRun(tables, file.fileName);
          intake.lossRuns.push(parsed);
          emit({
            fileName: file.fileName,
            message: `Loss run: ${parsed.summary.claimCount} claim(s), total incurred ${parsed.summary.totalIncurred.toLocaleString("en-GB")}.`,
          });
        } else if (kind === "sov_schedule") {
          const parsed = parseSov(tables, file.fileName);
          intake.schedules.push(parsed);
          emit({
            fileName: file.fileName,
            message: `Schedule: ${parsed.summary.locationCount} location(s), total TIV ${parsed.summary.totalTiv.toLocaleString("en-GB")}.`,
          });
        } else if (kind === "cargo_declaration") {
          const parsed = parseCargoDeclaration(tables, file.fileName);
          intake.cargoDeclarations.push(parsed);
          emit({
            fileName: file.fileName,
            message: `Cargo declaration: ${parsed.transits.length} transit(s), ${parsed.transits.reduce((t, x) => t + (x.annualSendings ?? 0), 0).toLocaleString("en-GB")} annual sendings.`,
          });
          // Also as text: the extraction step reads commodities and routes as prose.
          narrativeParts.push(flattenTables(file.fileName, tables));
        } else {
          // An unrecognised spreadsheet is still evidence — flatten it so its
          // content reaches extraction rather than being silently discarded.
          narrativeParts.push(flattenTables(file.fileName, tables));
          emit({ fileName: file.fileName, message: "Spreadsheet read as text — no recognised table structure." });
        }

        if (needsReview(classified)) intake.needsReview.push(classified);
        continue;
      }

      // A PDF is read with its page count, because that is what separates a
      // short note from a scan: eighty characters is plausible for a covering
      // letter and impossible for twelve pages of proposal form.
      const isPdf = file.fileName.toLowerCase().endsWith(".pdf") || file.mimeType === "application/pdf";
      let text: string | null;
      let scan: ClassifiedDocument["scan"];

      if (isPdf) {
        const read = await extractPdfWithPages(file.buffer);
        text = read.text;
        if (isTextLayerThin(read.text, read.pageCount)) {
          emit({
            fileName: file.fileName,
            message: `${read.pageCount} page(s) with almost no text — treating as a scanned document.`,
          });
          const outcome = await readScannedPdf(file.buffer, file.fileName, read.text, read.pageCount);
          text = outcome.text;
          scan = {
            pageCount: outcome.pageCount,
            transcribed: outcome.transcribed,
            transcribedBy: outcome.transcribedBy,
            pagesTranscribed: outcome.pagesTranscribed,
            unreadableReason: outcome.unreadableReason,
            partialReason: outcome.partialReason,
          };
          emit({
            fileName: file.fileName,
            message: outcome.unreadableReason
              ? outcome.unreadableReason
              : `Transcribed ${outcome.pagesTranscribed} page(s) with a vision model (${outcome.transcribedBy}).`,
          });
        }
      } else {
        text = await extractTextFromFile(file.fileName, file.mimeType ?? "", file.buffer);
      }

      if (text == null) throw new Error("Unsupported file type — cannot be read as text or as a spreadsheet.");
      const doc = classifyDocument({ fileName: file.fileName, text });
      const kind = opts.kindOverride?.[file.fileName] ?? doc.kind;
      const classified: ClassifiedDocument = { ...doc, kind, ...(scan ? { scan } : {}) };
      intake.documents.push(classified);

      // A scan nobody could read is not a document that was read and found
      // empty. It is recorded as unreadable, deferred for a human, and its
      // (nonexistent) content reaches nothing downstream.
      if (scan?.unreadableReason) {
        intake.unreadable.push({ fileName: file.fileName, reason: scan.unreadableReason });
        if (!intake.needsReview.some((d) => d.fileName === file.fileName)) intake.needsReview.push(classified);
        // Nothing further: parsing an unread scan as an ACORD form would
        // produce an extraction with every field blank, which reads exactly
        // like a form somebody submitted empty.
        continue;
      }

      if (kind === "acord_form") {
        const acord = extractAcord(text, file.fileName);
        intake.acordForms.push(acord);
        emit({
          fileName: file.fileName,
          // A numbered variant is an ACORD; a named one is not, and calling a
          // UK proposal form "ACORD 125" on screen states something untrue
          // about the document an underwriter is looking at.
          message: `${/^\d+$/.test(acord.formVariant ?? "") ? `ACORD ${acord.formVariant}` : (acord.formVariant ?? "Application form")}: ${Object.keys(acord.fields).length} field(s) read, ${acord.emptyFields.length} blank.`,
        });
        // The prose still goes forward: an ACORD carries free-text sections the
        // field extractor does not model.
        narrativeParts.push(`--- ${file.fileName} ---\n${text}`);
      } else if (kind === "survey_report") {
        // The document the property appetite rules depend on: sprinklers,
        // alarms, protection and outstanding recommendations. Structured here
        // so those rules are applied to parsed facts rather than to prose.
        const survey = parseSurveyReport(text, file.fileName);
        intake.surveyReports.push(survey);
        const outstanding = survey.recommendations.filter(
          (r) => r.status === "outstanding" || r.status === "in_progress"
        ).length;
        emit({
          fileName: file.fileName,
          message: `Survey${survey.inspectionDate ? ` dated ${survey.inspectionDate}` : ""}: ${survey.recommendations.length} recommendation(s), ${outstanding} outstanding${survey.overallGrade ? `, grade ${survey.overallGrade}` : ""}.`,
        });
        // The prose still goes forward — a surveyor's narrative carries
        // judgement the field extractor does not model.
        narrativeParts.push(`--- ${file.fileName} ---\n${text}`);
      } else if (kind === "mrc_slip") {
        const slip = parseMrcSlip(text, file.fileName);
        intake.slips.push(slip);
        emit({
          fileName: file.fileName,
          message: `Slip ${slip.umr ?? ""}: ${slip.placement === "facultative" ? "facultative reinsurance" : "open market"}, ${slip.lines.length} written line(s), led by ${slip.leader ?? "an unnamed leader"}.`,
        });
        narrativeParts.push(`--- ${file.fileName} ---\n${text}`);
      } else if (kind === "financial_statement") {
        const fin = parseFinancials(text, file.fileName);
        intake.financials.push(fin);
        emit({
          fileName: file.fileName,
          message: fin.revenue
            ? `Financials${fin.periodLabel ? ` (${fin.periodLabel})` : ""}: revenue ${fin.revenue.raw}${fin.ebitda ? `, EBITDA ${fin.ebitda.raw}` : ""}.`
            : "Financial document read, but no revenue figure could be identified.",
        });
        narrativeParts.push(`--- ${file.fileName} ---\n${text}`);
      } else {
        narrativeParts.push(`--- ${file.fileName} ---\n${text}`);
        emit({ fileName: file.fileName, message: `Read as ${kind.replace(/_/g, " ")} (${text.length} characters).` });
      }

      if (needsReview(classified)) intake.needsReview.push(classified);
    } catch (err) {
      // One unreadable attachment must not fail the submission — the readable
      // ones are still worth processing, and the underwriter needs to know
      // which file failed, since the risk is often *in* the one that didn't parse.
      const failed: ClassifiedDocument = {
        fileName: file.fileName,
        kind: "unknown",
        confidence: 0,
        reasons: [`Could not be read: ${err instanceof Error ? err.message : String(err)}`],
        tabular: false,
      };
      intake.documents.push(failed);
      intake.needsReview.push(failed);
      emit({ fileName: file.fileName, message: `Could not be read — ${String(err)}` });
    }
  }

  intake.narrativeText = narrativeParts.join("\n\n");
  return intake;
}

/** Renders an unrecognised sheet as readable lines so nothing is lost. */
function flattenTables(fileName: string, tables: { sheetName: string; headers: string[]; rows: Record<string, unknown>[] }[]): string {
  const parts: string[] = [`--- ${fileName} ---`];
  for (const t of tables) {
    if (t.rows.length === 0) continue;
    parts.push(`[sheet: ${t.sheetName}]`);
    // Capped: a thousand-row sheet would swamp the extraction prompt, and the
    // first rows are enough to tell an underwriter what the file contains.
    for (const row of t.rows.slice(0, 50)) {
      const line = t.headers
        .map((h) => {
          const v = row[h];
          return v == null || String(v).trim() === "" ? null : `${h}: ${String(v).trim()}`;
        })
        .filter(Boolean)
        .join(" | ");
      if (line) parts.push(line);
    }
    if (t.rows.length > 50) parts.push(`… ${t.rows.length - 50} further row(s) not shown.`);
  }
  return parts.join("\n");
}

export * from "@/lib/underwriting-workbench/intake/types";
