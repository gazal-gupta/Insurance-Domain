// The broker's original files, kept with the run that read them.
//
// Stored privately and handed out only as short-lived signed links, because a
// submission pack carries an insured's financials and loss history. Storing is
// best-effort after the run is saved: a file that could not be kept is reported
// on the run, never allowed to undo the assessment that already succeeded.

import { createHash } from "node:crypto";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";

export const DOCUMENT_BUCKET = "stq-documents";
/** Long enough to open and read a document, short enough that a copied link dies. */
export const SIGNED_URL_SECONDS = 600;

const MIME_BY_EXT: Record<string, string> = {
  pdf: "application/pdf",
  txt: "text/plain; charset=utf-8",
  csv: "text/csv; charset=utf-8",
  json: "application/json",
  eml: "message/rfc822",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  xlsm: "application/vnd.ms-excel.sheet.macroEnabled.12",
  xls: "application/vnd.ms-excel",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export function mimeFor(fileName: string): string {
  const ext = fileName.toLowerCase().split(".").pop() ?? "";
  return MIME_BY_EXT[ext] ?? "application/octet-stream";
}

/** How the screen can show a file: the browser renders PDFs and text; the rest are downloads. */
export function viewKind(fileName: string): "pdf" | "text" | "download" {
  const ext = fileName.toLowerCase().split(".").pop() ?? "";
  if (ext === "pdf") return "pdf";
  if (["txt", "csv", "json", "eml"].includes(ext)) return "text";
  return "download";
}

/** A storage key that cannot climb out of its folder or collide with a sibling. */
export function storageKey(stqRunId: number, index: number, fileName: string): string {
  const safe = fileName.replace(/[\\/]/g, "_").replace(/[^A-Za-z0-9._ ()-]/g, "_").slice(0, 160) || "document";
  return `${stqRunId}/${String(index + 1).padStart(2, "0")}-${safe}`;
}

export interface StoredDocument {
  id: number;
  fileName: string;
  kind: string | null;
  mimeType: string | null;
  sizeBytes: number;
  view: "pdf" | "text" | "download";
  url: string | null;
}

export async function storeRunDocuments(params: {
  stqRunId: number;
  runId: string;
  files: { fileName: string; buffer: Buffer; mimeType?: string }[];
  kindOf: (fileName: string) => string | null;
}): Promise<{ stored: number; failed: { fileName: string; reason: string }[] }> {
  if (!isSupabaseConfigured()) return { stored: 0, failed: [] };
  let stored = 0;
  const failed: { fileName: string; reason: string }[] = [];
  for (let i = 0; i < params.files.length; i++) {
    const f = params.files[i];
    const path = storageKey(params.stqRunId, i, f.fileName);
    const contentType = f.mimeType || mimeFor(f.fileName);
    const { error: upErr } = await supabaseAdmin.storage.from(DOCUMENT_BUCKET).upload(path, f.buffer, { contentType, upsert: false });
    if (upErr) {
      failed.push({ fileName: f.fileName, reason: upErr.message });
      continue;
    }
    const { error: rowErr } = await supabaseAdmin.from("uw_stq_run_documents").insert({
      stq_run_id: params.stqRunId,
      run_id: params.runId,
      file_name: f.fileName,
      kind: params.kindOf(f.fileName),
      mime_type: contentType,
      size_bytes: f.buffer.byteLength,
      sha256: createHash("sha256").update(f.buffer).digest("hex"),
      storage_path: path,
    });
    if (rowErr) failed.push({ fileName: f.fileName, reason: rowErr.message });
    else stored += 1;
  }
  return { stored, failed };
}

export async function listRunDocuments(stqRunId: number): Promise<StoredDocument[]> {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await supabaseAdmin
    .from("uw_stq_run_documents")
    .select("id, file_name, kind, mime_type, size_bytes, storage_path")
    .eq("stq_run_id", stqRunId)
    .order("id", { ascending: true });
  if (error || !data) return [];
  const out: StoredDocument[] = [];
  for (const r of data) {
    const { data: signed } = await supabaseAdmin.storage.from(DOCUMENT_BUCKET).createSignedUrl(r.storage_path as string, SIGNED_URL_SECONDS);
    out.push({
      id: r.id as number,
      fileName: r.file_name as string,
      kind: (r.kind as string | null) ?? null,
      mimeType: (r.mime_type as string | null) ?? null,
      sizeBytes: r.size_bytes as number,
      view: viewKind(r.file_name as string),
      url: signed?.signedUrl ?? null,
    });
  }
  return out;
}

/**
 * The original files of a saved run, as bytes, so the same submission can be
 * run again. Returns what could not be read rather than running on a partial
 * pack: a re-run missing a document would describe a different submission.
 */
export async function loadRunFiles(stqRunId: number): Promise<{ files: { fileName: string; buffer: Buffer; mimeType?: string }[]; missing: string[] }> {
  if (!isSupabaseConfigured()) return { files: [], missing: [] };
  const { data, error } = await supabaseAdmin
    .from("uw_stq_run_documents")
    .select("file_name, mime_type, storage_path")
    .eq("stq_run_id", stqRunId)
    .order("id", { ascending: true });
  if (error || !data) return { files: [], missing: [] };
  const files: { fileName: string; buffer: Buffer; mimeType?: string }[] = [];
  const missing: string[] = [];
  for (const r of data) {
    const { data: blob, error: dlErr } = await supabaseAdmin.storage.from(DOCUMENT_BUCKET).download(r.storage_path as string);
    if (dlErr || !blob) missing.push(r.file_name as string);
    else files.push({ fileName: r.file_name as string, buffer: Buffer.from(await blob.arrayBuffer()), mimeType: (r.mime_type as string | null) ?? undefined });
  }
  return { files, missing };
}
