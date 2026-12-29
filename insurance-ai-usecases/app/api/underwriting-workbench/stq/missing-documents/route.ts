import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { ingestSubmission, IntakeFile } from "@/lib/underwriting-workbench/intake";
import { sendEmail } from "@/lib/underwriting-workbench/stq/email";
import { SubmissionState } from "@/lib/underwriting-workbench/stq/state";
import type { RiskDossier, StateTransition } from "@/lib/underwriting-workbench/stq/types";
import {
  authenticateCaller,
  chaseMissingDocuments,
  chaseSettings,
  ChaseRequest,
  ChaseRow,
  parseCallerTokens,
  rateLimitReason,
} from "@/lib/underwriting-workbench/stq/broker-chase";
import { supabaseChaseStore } from "@/lib/underwriting-workbench/stq/broker-chase-store";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_FILES = 40;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_TOTAL_BYTES = 60 * 1024 * 1024;

/**
 * POST /api/underwriting-workbench/stq/missing-documents
 *
 * Another system sends a submission — its documents, or the id of a run we
 * hold — and the broker is emailed once if a mandatory document is missing.
 * The rules are in lib/underwriting-workbench/stq/broker-chase.ts; this route
 * only authenticates, reads the input and records.
 *
 * Refuses rather than degrades in two cases where every other route here
 * degrades: no token configured (an open endpoint that sends email is a
 * relay), and no database (without one a retried call could email the broker
 * twice and the outcome could not be recorded).
 */
export async function POST(req: NextRequest) {
  const gate = await guard(req);
  if (gate instanceof NextResponse) return gate;
  const caller = gate;

  const settings = chaseSettings();
  const limited = await rateLimitReason(caller, { store: supabaseChaseStore, settings });
  if (limited) return NextResponse.json({ error: limited }, { status: 429, headers: { "Retry-After": "60" } });

  let input: ParsedInput;
  try {
    input = await readInput(req);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "The request could not be read." }, { status: 400 });
  }

  const chase: ChaseRequest = {
    caller,
    submissionKey: input.submissionKey,
    lineId: input.line ?? "",
    brokerEmail: input.brokerEmail,
    brokerName: input.brokerName,
    reference: input.reference,
    insured: input.insured,
    documents: null,
  };

  let run: { id: number; state: string | null; state_history: StateTransition[] | null } | null = null;
  if (input.runId != null) {
    // The documents a saved run actually classified, never a list the caller asserts.
    const { data, error } = await supabaseAdmin
      .from("uw_stq_runs")
      .select("id, submission_ref, product_line, dossier, state, state_history")
      .eq("id", input.runId)
      .single();
    if (error || !data) return NextResponse.json({ error: `Run ${input.runId} was not found.` }, { status: 404 });
    const dossier = data.dossier as RiskDossier;
    run = { id: data.id, state: data.state, state_history: data.state_history as StateTransition[] | null };
    chase.runId = data.id;
    chase.lineId = data.product_line;
    chase.reference = chase.reference ?? data.submission_ref;
    chase.insured = chase.insured ?? dossier.executiveSummary?.insured ?? null;
    if (dossier.documents) chase.documents = dossier.documents.map((d) => ({ fileName: d.fileName, kind: d.kind }));
    else chase.checkNotRunReason = "This run was saved before documents were recorded on the dossier, so its documents cannot be checked. Send the documents instead.";
  } else {
    const intake = await ingestSubmission(input.files);
    chase.documents = intake.documents.map((d) => ({ fileName: d.fileName, kind: d.kind }));
    if (intake.documents.length === 0) chase.checkNotRunReason = "None of the files could be read as a document.";
    if (intake.documents.length === 0) chase.documents = null;
  }

  const result = await chaseMissingDocuments(chase, { store: supabaseChaseStore, send: sendEmail, settings });

  // Waiting on the broker is a state. Best-effort, as in the run's own broker
  // request: a run that cannot legally move says so; the email stands either way.
  let stateWarning: string | null = null;
  if (run && result.status === "recorded" && result.row.outcome === "sent") {
    try {
      const history = run.state_history ?? [];
      const t = SubmissionState.fromHistory(history).transition("AWAITING_BROKER", `Missing mandatory document(s) requested from the broker by ${caller}.`, "system");
      const { error } = await supabaseAdmin.from("uw_stq_runs").update({ state: "AWAITING_BROKER", state_history: [...history, t] }).eq("id", run.id);
      if (error) stateWarning = error.message;
    } catch (err) {
      stateWarning = err instanceof Error ? err.message : String(err);
    }
  }

  const status = result.status === "in_progress" ? 409 : result.status === "duplicate" ? 200 : 201;
  return NextResponse.json({ ...view(result.row), duplicate: result.duplicate, in_progress: result.status === "in_progress", state_warning: stateWarning }, { status });
}

/** GET ?submission_key=… — every request this caller made for that submission, newest first. */
export async function GET(req: NextRequest) {
  const gate = await guard(req);
  if (gate instanceof NextResponse) return gate;
  const key = req.nextUrl.searchParams.get("submission_key")?.trim();
  if (!key) return NextResponse.json({ error: "submission_key is required." }, { status: 400 });
  const rows = await supabaseChaseStore.list(gate, key);
  return NextResponse.json({ requests: rows.map(view) });
}

async function guard(req: NextRequest): Promise<string | NextResponse> {
  const tokens = parseCallerTokens(process.env.UW_BROKER_API_TOKENS);
  if (tokens.size === 0) {
    return NextResponse.json({ error: "This API is not configured: set UW_BROKER_API_TOKENS (name:token pairs, tokens of 24 characters or more)." }, { status: 503 });
  }
  const caller = authenticateCaller(req.headers.get("authorization"), tokens);
  if (!caller) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "A database is required: without one a retried call could email the broker twice, and the outcome could not be recorded." },
      { status: 503 }
    );
  }
  return caller;
}

/** What a caller sees: the record, minus the email body (they have the subject; the broker has the email). */
function view(row: ChaseRow) {
  return {
    request_id: row.id,
    submission_key: row.submission_key,
    line: row.line_id,
    run_id: row.run_id,
    outcome: row.outcome,
    reason: row.reason,
    mandatory_missing: row.mandatory_missing.map(({ document, why }) => ({ document, why })),
    optional_missing: row.optional_missing.map(({ document, why }) => ({ document, why })),
    received: row.received,
    email: { to: row.broker_email, subject: row.email_subject, sent_at: row.email_sent_at, provider: row.email_provider },
    webhook: { status: row.webhook_status, attempts: row.webhook_attempts, error: row.webhook_error, delivered_at: row.webhook_delivered_at },
    created_at: row.created_at,
  };
}

interface ParsedInput {
  submissionKey: string;
  line: string | null;
  runId: number | null;
  files: IntakeFile[];
  brokerEmail: string | null;
  brokerName: string | null;
  reference: string | null;
  insured: string | null;
}

/** JSON with base64 documents, or multipart with files under "files". */
async function readInput(req: NextRequest): Promise<ParsedInput> {
  const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
  const files: IntakeFile[] = [];
  let fields: Record<string, unknown>;
  const type = req.headers.get("content-type") ?? "";
  if (type.includes("multipart/form-data")) {
    const form = await req.formData();
    fields = Object.fromEntries(Array.from(form.keys()).filter((k) => k !== "files").map((k) => [k, form.get(k)]));
    for (const f of form.getAll("files")) {
      if (f instanceof File) files.push({ fileName: f.name, buffer: Buffer.from(await f.arrayBuffer()), mimeType: f.type || undefined });
    }
  } else {
    fields = (await req.json()) as Record<string, unknown>;
    if (Array.isArray(fields.documents)) {
      for (const d of fields.documents as Record<string, unknown>[]) {
        const name = str(d?.file_name);
        const content = str(d?.content_base64);
        if (!name || !content) throw new Error("Each document needs file_name and content_base64.");
        files.push({ fileName: name, buffer: Buffer.from(content, "base64") });
      }
    }
  }

  const submissionKey = str(fields.submission_key);
  if (!submissionKey || submissionKey.length > 200) throw new Error("submission_key is required: your own reference for the submission, up to 200 characters. A retry with the same key never emails the broker twice.");
  const runIdRaw = str(fields.run_id);
  const runId = runIdRaw == null ? null : Number(runIdRaw);
  if (runId != null && !Number.isInteger(runId)) throw new Error("run_id must be a whole number.");
  if (runId == null && files.length === 0) throw new Error("Send the submission's documents, or the run_id of a run already held.");
  if (runId != null && files.length > 0) throw new Error("Send documents or run_id, not both.");
  const line = str(fields.line);
  if (runId == null && !line) throw new Error("line is required with documents (for example \"property\" or \"marine_cargo\").");
  if (files.length > MAX_FILES) throw new Error(`At most ${MAX_FILES} files per request.`);
  if (files.some((f) => f.buffer.byteLength > MAX_FILE_BYTES)) throw new Error("Each file must be under 10 MB.");
  if (files.reduce((t, f) => t + f.buffer.byteLength, 0) > MAX_TOTAL_BYTES) throw new Error("The documents together must be under 60 MB.");

  return {
    submissionKey,
    line,
    runId,
    files,
    brokerEmail: str(fields.broker_email),
    brokerName: str(fields.broker_name),
    reference: str(fields.reference),
    insured: str(fields.insured),
  };
}
