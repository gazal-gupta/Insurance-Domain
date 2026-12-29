import { NextRequest, NextResponse } from "next/server";
import { ingestSubmission, IntakeFile } from "@/lib/underwriting-workbench/intake";
import { lossRunForAgents } from "@/lib/underwriting-workbench/intake/loss-run";
import { sovForAgents } from "@/lib/underwriting-workbench/intake/sov";
import { DocumentKind } from "@/lib/underwriting-workbench/intake/types";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { evaluateIntakeChecklist } from "@/lib/underwriting-workbench/stq/intake-checklist";

export const maxDuration = 300;

/** Matches the per-file cap already applied to inbound email attachments. */
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_FILES = 20;

// Parses a bundle of broker attachments into structured facts. No model call
// anywhere in this route — classification, spreadsheet reading, loss-run and
// schedule parsing and ACORD extraction are all deterministic, so the same
// bundle always produces the same figures.
export async function POST(req: NextRequest) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected a multipart form upload." }, { status: 400 });
  }

  const productLine = String(form.get("line") ?? "") || null;

  // Lets the underwriter correct a classification and re-parse without
  // re-uploading — the classifier proposes, a human disposes.
  let kindOverride: Record<string, DocumentKind> | undefined;
  const overrideRaw = form.get("kindOverride");
  if (typeof overrideRaw === "string" && overrideRaw.trim()) {
    try {
      kindOverride = JSON.parse(overrideRaw);
    } catch {
      return NextResponse.json({ error: "kindOverride must be valid JSON." }, { status: 400 });
    }
  }

  const uploads = form.getAll("files").filter((f): f is File => f instanceof File);
  if (uploads.length === 0) {
    return NextResponse.json({ error: "No files were supplied." }, { status: 400 });
  }
  if (uploads.length > MAX_FILES) {
    return NextResponse.json({ error: `At most ${MAX_FILES} files can be processed at once.` }, { status: 400 });
  }

  const files: IntakeFile[] = [];
  const rejected: { fileName: string; reason: string }[] = [];
  for (const upload of uploads) {
    if (upload.size > MAX_FILE_BYTES) {
      // Rejected per-file rather than failing the bundle: the rest of the
      // submission is still worth parsing, and the underwriter needs to know
      // which attachment did not make it.
      rejected.push({ fileName: upload.name, reason: `Exceeds the ${MAX_FILE_BYTES / 1024 / 1024}MB limit.` });
      continue;
    }
    files.push({
      fileName: upload.name,
      buffer: Buffer.from(await upload.arrayBuffer()),
      mimeType: upload.type || undefined,
    });
  }

  if (files.length === 0) {
    return NextResponse.json({ error: "Every file was rejected.", rejected }, { status: 400 });
  }

  try {
    const intake = await ingestSubmission(files, { kindOverride });
    const loss = lossRunForAgents(intake.lossRuns);
    const sov = sovForAgents(intake.schedules);
    // Before anything heavier runs: has the broker sent what this line needs?
    const checklist = await evaluateIntakeChecklist(productLine ?? "property", intake.documents);

    // Saving is how the intake is carried into a submission later, not how it
    // is parsed, so a database that is missing or not migrated must not take
    // the checklist down with it.
    let intakeId: number | null = null;
    let saveWarning: string | null = null;
    if (!isSupabaseConfigured()) {
      saveWarning = "No database is configured, so this intake was not saved. The document checklist below is unaffected.";
    } else {
      const { data, error } = await supabaseAdmin
        .from("uw_submission_intakes")
        .insert({
          product_line: productLine,
          documents: intake.documents,
          loss_runs: intake.lossRuns,
          schedules: intake.schedules,
          acord_forms: intake.acordForms,
          survey_reports: intake.surveyReports,
          financials: intake.financials,
          total_claim_count: (loss?.claim_count as number | undefined) ?? null,
          total_incurred: (loss?.total_incurred as number | undefined) ?? null,
          location_count: (sov?.location_count as number | undefined) ?? null,
          total_tiv: (sov?.total_tiv as number | undefined) ?? null,
          top_five_concentration_pct: (sov?.top_five_concentration_pct as number | undefined) ?? null,
          needs_review_count: intake.needsReview.length,
          narrative_length: intake.narrativeText.length,
        })
        .select("id")
        .single();
      if (error) saveWarning = `The intake could not be saved: ${error.message}`;
      else intakeId = data.id;
    }

    return NextResponse.json({
      intake_id: intakeId,
      saveWarning,
      documents: intake.documents,
      lossRuns: intake.lossRuns,
      schedules: intake.schedules,
      acordForms: intake.acordForms,
      needsReview: intake.needsReview,
      narrativeText: intake.narrativeText,
      lossSummary: loss,
      exposureSummary: sov,
      checklist,
      rejected,
    });
  } catch (err) {
    console.error("ingest failed:", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}

// Returns a stored intake so the workbench can attach it to a submission.
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

  const { data, error } = await supabaseAdmin
    .from("uw_submission_intakes")
    .select("*")
    .eq("id", Number(id))
    .single();

  if (error || !data) return NextResponse.json({ error: "Intake not found" }, { status: 404 });
  return NextResponse.json({ intake: data });
}
