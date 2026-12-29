import { supabaseAdmin } from "@/lib/supabase/server";
import type { BinderTerm } from "../binders/types";
import { backfillAuditFileId } from "./run";
import type { PipelineResult } from "./pipeline";

// Writing a run to the database.
//
// Order matters and is not arbitrary: the binder and its terms first, because a
// finding's binder_term_id is a foreign key and the schema refuses a breach
// that does not name one; then the file; then the rows, so a finding can point
// at the row it came from; then the findings; then the audit backfill.
//
// Nothing here is best-effort. A run that half-saved would produce a findings
// page that looks complete and is not.

/** Rows per insert request. Small enough to stay well under gateway body limits, large enough that 50,000 rows is 50 round trips. */
export const INSERT_BATCH_SIZE = 1000;

/** Splits a list into consecutive batches. Order is preserved; an empty list yields nothing. */
export function inBatches<T>(items: T[], size: number): T[][] {
  if (size < 1) throw new Error("batch size must be at least 1");
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

/**
 * Removes a file whose rows or findings only partly saved.
 *
 * Batching means a failure can now land between batches. The rule this module
 * states at the top — nothing here is best-effort, a half-saved run looks
 * complete and is not — is kept by deleting the file row, which cascades to
 * whatever rows, findings and audit links were already written.
 */
async function discardFile(fileId: number): Promise<void> {
  const { error } = await supabaseAdmin.from("dab_files").delete().eq("id", fileId);
  if (error) console.error(`[uc5] could not discard partly-saved file ${fileId}: ${error.message}`);
}

export interface PersistArgs {
  result: PipelineResult;
  programmeId: string;
  coverholderName: string;
  umr: string | null;
  binderReference: string | null;
  periodStart: string | null;
  periodEnd: string | null;
  binderDocumentName: string;
  riskFileName: string;
  terms: BinderTerm[];
  /** 'seed' for anything authored to exercise the code. Defaults to real. */
  source?: "real" | "seed";
  daysLate?: number | null;
}

export interface PersistResult {
  fileId: number;
  binderId: number;
  rowsInserted: number;
  findingsInserted: number;
  auditRowsLinked: number;
  /** Findings that could not be written, with the reason. Empty on a healthy run. */
  rejected: { findingId: string; reason: string }[];
}

export async function persistRun(args: PersistArgs): Promise<PersistResult> {
  const db = supabaseAdmin;
  const source = args.source ?? "real";
  const r = args.result;

  // -- Binder and terms ------------------------------------------------------

  const { data: binderRow, error: binderErr } = await db
    .from("dab_binders")
    .insert({
      programme_id: args.programmeId,
      umr: args.umr,
      coverholder_name: args.coverholderName,
      binder_reference: args.binderReference,
      period_start: args.periodStart,
      period_end: args.periodEnd,
      document_name: args.binderDocumentName,
      run_id: r.runId,
      source,
    })
    .select("id")
    .single();
  if (binderErr) throw new Error(`binder insert failed: ${binderErr.message}`);
  const binderId = binderRow!.id as number;

  // Map our in-memory term ids (T-SUM-INSURED) onto the database ids a finding
  // must reference.
  const termIdByKey = new Map<string, number>();
  if (args.terms.length > 0) {
    const { data: termRows, error: termErr } = await db
      .from("dab_binder_terms")
      .insert(
        args.terms.map((t) => ({
          binder_id: binderId,
          kind: t.kind,
          value: t.value as never,
          value_number: t.value_number ?? null,
          currency: t.currency ?? null,
          clause_ref: t.clause_ref,
          clause_quote: t.clause_quote,
          page: t.page,
          verified: t.verified,
        }))
      )
      .select("id, kind");
    if (termErr) throw new Error(`binder terms insert failed: ${termErr.message}`);
    args.terms.forEach((t, i) => termIdByKey.set(t.id, (termRows as { id: number }[])[i].id));
  }

  // -- File ------------------------------------------------------------------

  const { data: fileRow, error: fileErr } = await db
    .from("dab_files")
    .insert({
      binder_id: binderId,
      programme_id: args.programmeId,
      coverholder_name: args.coverholderName,
      bordereau_type: r.deterministic.profile.detectedType,
      basis: r.deterministic.profile.basis,
      period_start: args.periodStart,
      period_end: args.periodEnd,
      received_at: new Date().toISOString(),
      days_late: args.daysLate ?? null,
      file_name: args.riskFileName,
      sheet_name: r.deterministic.profile.sheet,
      header_row_index: r.deterministic.profile.headerRowIndex,
      data_start_row_index: r.deterministic.profile.dataStartRowIndex,
      row_count: r.deterministic.profile.rowCount,
      valid_row_count: r.deterministic.validation.validRowCount,
      failed_row_pct: r.deterministic.validation.failedRowPct,
      currencies: r.deterministic.profile.currencies,
      has_merged_header_cells: r.deterministic.profile.hasMergedHeaderCells,
      hidden_columns: r.deterministic.profile.hiddenColumns,
      mapping_status: r.deterministic.mapping.unresolved.length === 0 ? "validated" : "proposed",
      decision: r.decision,
      decision_reasons: { reasons: r.decisionReasons, not_assessed: r.notAssessed },
      run_id: r.runId,
      processing_time_ms: r.totalMs,
      total_tokens:
        (r.binder?.metric.tokens ?? 0) +
        (r.mapping?.metric?.tokens ?? 0) +
        (r.coverholder?.metric?.tokens ?? 0) +
        (r.auditPack?.metric.tokens ?? 0),
      source,
    })
    .select("id")
    .single();
  if (fileErr) throw new Error(`file insert failed: ${fileErr.message}`);
  const fileId = fileRow!.id as number;

  // -- Rows ------------------------------------------------------------------

  const rowIdBySourceRow = new Map<number, number>();
  // Rows go in batches. A 50,000-row bordereau serialises to 34MB of JSON
  // (measured, scripts/bench-uc5.ts), and a single insert of that size is one request the gateway can
  // reject or time out — taking the whole run with it after the expensive work
  // is already done. Each batch's payload is built just before it is sent, so
  // the full serialised file never exists in memory at once.
  const tableRows = r.deterministic.table.rows;
  for (let start = 0; start < tableRows.length; start += INSERT_BATCH_SIZE) {
    const payload = tableRows.slice(start, start + INSERT_BATCH_SIZE).map((row) => ({
      file_id: fileId,
      source_row: row.sourceRow,
      risk_reference: asText(row.values["CR0029"]?.value),
      claim_reference: asText(row.values["CR0104"]?.value),
      insured_name: asText(row.values["CR0035"]?.value),
      data: Object.fromEntries(Object.entries(row.values).map(([k, v]) => [k, v.value])) as never,
      // Keyed by SOURCE column, because that is what a citation names and what
      // verification re-reads.
      raw: Object.fromEntries(Object.entries(row.values).map(([, v]) => [v.column, v.raw])) as never,
      valid: true,
    }));
    const { data: rows, error: rowErr } = await db.from("dab_rows").insert(payload).select("id, source_row");
    if (rowErr) {
      await discardFile(fileId);
      throw new Error(`rows insert failed at row ${start + 1}: ${rowErr.message}`);
    }
    for (const row of rows as { id: number; source_row: number }[]) {
      rowIdBySourceRow.set(row.source_row, row.id);
    }
  }

  // -- Findings --------------------------------------------------------------

  const rejected: PersistResult["rejected"] = [];
  const findingPayload = [];
  for (const f of r.findings) {
    // A breach whose term did not make it into the database cannot be written —
    // the schema refuses it, and rightly: a breach with no clause behind it is
    // the fabrication this design exists to prevent. Record it as rejected
    // rather than dropping it silently.
    const termId = f.binder_term_id ? (termIdByKey.get(f.binder_term_id) ?? null) : null;
    if (f.type === "binder_breach" && termId === null) {
      rejected.push({ findingId: f.id, reason: `binder term ${f.binder_term_id} was not persisted` });
      continue;
    }
    findingPayload.push({
      file_id: fileId,
      row_id: f.cell ? (rowIdBySourceRow.get(f.cell.row) ?? null) : null,
      binder_term_id: termId,
      type: f.type,
      severity: f.severity,
      scope: f.scope,
      message: f.message,
      rule_id: f.rule_id,
      sheet: f.cell?.sheet ?? null,
      source_row: f.cell?.row ?? null,
      source_column: f.cell?.column ?? null,
      raw_value: f.cell?.raw_value ?? null,
      support: f.support,
      support_reason: f.support_reason,
    });
  }

  for (const batch of inBatches(findingPayload, INSERT_BATCH_SIZE)) {
    const { error: findingErr } = await db.from("dab_findings").insert(batch);
    if (findingErr) {
      await discardFile(fileId);
      throw new Error(`findings insert failed: ${findingErr.message}`);
    }
  }

  // -- Audit -----------------------------------------------------------------

  const auditRowsLinked = await backfillAuditFileId(r.runId, fileId);

  return {
    fileId,
    binderId,
    rowsInserted: rowIdBySourceRow.size,
    findingsInserted: findingPayload.length,
    auditRowsLinked,
    rejected,
  };
}

/**
 * Records a human-confirmed column mapping so the next period's file reuses it.
 *
 * This is where the compounding value lives: period 1 is reviewed by a person,
 * period 2 applies what they decided, and a divergence from it is itself worth
 * reporting.
 */
export async function rememberMapping(args: {
  coverholderName: string;
  programmeId: string;
  bordereauType: string;
  sourceHeader: string;
  crsFieldId: string | null;
  confidence?: number;
  rationale?: string;
  confirmedByHuman: boolean;
  fileId?: number;
}): Promise<void> {
  const { error } = await supabaseAdmin.from("dab_column_mappings").upsert(
    {
      coverholder_name: args.coverholderName,
      programme_id: args.programmeId,
      bordereau_type: args.bordereauType,
      source_header: args.sourceHeader,
      crs_field_id: args.crsFieldId,
      verdict: args.confirmedByHuman ? "confirmed_by_human" : args.crsFieldId ? "accepted" : "needs_human",
      confidence: args.confidence ?? null,
      rationale: args.rationale ?? null,
      confirmed_by_human: args.confirmedByHuman,
      last_file_id: args.fileId ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "coverholder_name,programme_id,bordereau_type,source_header" }
  );
  if (error) throw new Error(`mapping upsert failed: ${error.message}`);
}

function asText(v: unknown): string | null {
  return typeof v === "string" && v !== "" ? v : null;
}
