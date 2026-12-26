/**
 * UC5 Phase 2 gate — proves the schema holds the shape the design depends on.
 *
 *   npx tsx scripts/verify-uc5-schema.ts
 *
 * Two things are checked, and the second matters more:
 *
 *   1. A hand-inserted finding joins to its file, its row AND its binder
 *      clause. If that join can't be made, the audit trail is decorative.
 *   2. The check constraints actually reject the rows they exist to reject —
 *      a cell-scoped finding with no coordinates, a breach with no binder term,
 *      a weak finding with no reason. A constraint nobody has seen fire is a
 *      comment.
 *
 * Everything written here is marked source='seed' and deleted at the end, so
 * running it leaves no rows that could later be counted as real signal.
 */

import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

// tsx does not read .env.local, and the Supabase client reads its config at
// import time — so load the env file before importing anything that uses it.
function loadEnvLocal() {
  const file = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(file)) throw new Error(".env.local not found — run from the repo root");
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!m) continue;
    const value = m[2].trim().replace(/^["']|["']$/g, "");
    if (!process.env[m[1]]) process.env[m[1]] = value;
  }
}

type Check = { label: string; ok: boolean; detail: string };
const checks: Check[] = [];
const record = (label: string, ok: boolean, detail = "") => {
  checks.push({ label, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
};

async function main() {
  loadEnvLocal();
  const { supabaseAdmin: db } = await import("../lib/supabase/server");

  const runId = randomUUID();
  const stamp = `verify-uc5-${runId.slice(0, 8)}`;
  let binderId: number | null = null;
  let fileId: number | null = null;

  try {
    // -- Arrange: binder -> term -> file -> row ------------------------------

    const { data: binder, error: binderErr } = await db
      .from("dab_binders")
      .insert({
        programme_id: "uk_property_sme",
        umr: "B1234TEST00001",
        coverholder_name: stamp,
        binder_reference: "SPECIMEN/2026/001",
        period_start: "2026-01-01",
        period_end: "2026-12-31",
        document_name: "specimen-binder.pdf",
        document_pages: 12,
        run_id: runId,
        source: "seed",
      })
      .select("id")
      .single();
    if (binderErr) throw new Error(`binder insert failed: ${binderErr.message}`);
    binderId = binder!.id;
    record("insert binder", true, `id=${binderId}`);

    const { data: term, error: termErr } = await db
      .from("dab_binder_terms")
      .insert({
        binder_id: binderId,
        kind: "sum_insured_max",
        value: { amount: 5_000_000, currency: "GBP" },
        value_number: 5_000_000,
        currency: "GBP",
        clause_ref: "Schedule 4.2",
        clause_quote:
          "The maximum sum insured for any one risk bound hereunder shall not exceed GBP 5,000,000.",
        page: 7,
        verified: true,
      })
      .select("id")
      .single();
    if (termErr) throw new Error(`binder term insert failed: ${termErr.message}`);
    record("insert binder term", true, `id=${term!.id}`);

    const { data: file, error: fileErr } = await db
      .from("dab_files")
      .insert({
        binder_id: binderId,
        programme_id: "uk_property_sme",
        coverholder_name: stamp,
        bordereau_type: "risk",
        basis: "incremental",
        period_start: "2026-06-01",
        period_end: "2026-06-30",
        file_name: "specimen-june.xlsx",
        sheet_name: "Risk BDX",
        header_row_index: 4,
        data_start_row_index: 5,
        row_count: 1,
        valid_row_count: 1,
        failed_row_pct: 0,
        currencies: ["GBP"],
        mapping_status: "human_confirmed",
        decision: "Accepted with exceptions — escalate",
        decision_reasons: { critical_breaches: 1 },
        run_id: runId,
        source: "seed",
      })
      .select("id")
      .single();
    if (fileErr) throw new Error(`file insert failed: ${fileErr.message}`);
    fileId = file!.id;
    record("insert file", true, `id=${fileId}`);

    const { data: row, error: rowErr } = await db
      .from("dab_rows")
      .insert({
        file_id: fileId,
        source_row: 42,
        risk_reference: "PRP-2026-0042",
        insured_name: "Specimen Trading Ltd",
        data: { sum_insured: 7500000, currency: "GBP", risk_country: "GB" },
        // raw holds the pre-normalisation strings keyed by SOURCE column —
        // this is what cell verification re-reads.
        raw: { H: "£7,500,000.00", I: "GBP", K: "United Kingdom" },
        valid: true,
      })
      .select("id")
      .single();
    if (rowErr) throw new Error(`row insert failed: ${rowErr.message}`);
    record("insert row", true, `id=${row!.id}`);

    const { data: finding, error: findingErr } = await db
      .from("dab_findings")
      .insert({
        file_id: fileId,
        row_id: row!.id,
        binder_term_id: term!.id,
        type: "binder_breach",
        severity: "critical",
        scope: "cell",
        message:
          "Sum insured GBP 7,500,000 exceeds the binder maximum of GBP 5,000,000 for any one risk.",
        rule_id: "BC-SI-01",
        sheet: "Risk BDX",
        source_row: 42,
        source_column: "H",
        raw_value: "£7,500,000.00",
        support: "verified",
      })
      .select("id")
      .single();
    if (findingErr) throw new Error(`finding insert failed: ${findingErr.message}`);
    record("insert finding", true, `id=${finding!.id}`);

    // -- The gate: one read, finding -> row -> file AND finding -> term -> binder

    const { data: joined, error: joinErr } = await db
      .from("dab_findings")
      .select(
        `id, message, severity, sheet, source_row, source_column, raw_value,
         dab_rows ( source_row, risk_reference, raw ),
         dab_files ( file_name, decision, coverholder_name ),
         dab_binder_terms ( clause_ref, clause_quote, verified, dab_binders ( umr, coverholder_name ) )`
      )
      .eq("id", finding!.id)
      .single();
    if (joinErr) throw new Error(`join failed: ${joinErr.message}`);

    const j = joined as any;
    record("finding joins to its file", !!j.dab_files?.file_name, j.dab_files?.file_name ?? "");
    record(
      "finding joins to its row",
      j.dab_rows?.source_row === 42 && j.dab_rows?.risk_reference === "PRP-2026-0042",
      `row ${j.dab_rows?.source_row} / ${j.dab_rows?.risk_reference}`
    );
    record(
      "finding joins to its binder clause",
      !!j.dab_binder_terms?.clause_quote && j.dab_binder_terms?.verified === true,
      j.dab_binder_terms?.clause_ref ?? ""
    );
    record(
      "clause resolves to its binder",
      j.dab_binder_terms?.dab_binders?.umr === "B1234TEST00001",
      j.dab_binder_terms?.dab_binders?.umr ?? ""
    );
    // The citation must be re-checkable from stored data alone: the value the
    // finding cites has to still be the value in that cell of that row.
    record(
      "cited value re-reads from the stored raw row",
      j.dab_rows?.raw?.[j.source_column] === j.raw_value,
      `${j.source_column}="${j.dab_rows?.raw?.[j.source_column]}"`
    );

    // -- Audit trail: written with no file_id, joined by run_id, then backfilled

    const { error: auditErr } = await db.from("dab_audit_log").insert({
      file_id: null,
      run_id: runId,
      agent_name: "agent1_binder_terms",
      input_summary: "specimen-binder.pdf, 12 pages",
      provider: "verify-script",
      duration_ms: 0,
      tokens: 0,
    });
    if (auditErr) throw new Error(`audit insert failed: ${auditErr.message}`);

    const { error: backfillErr } = await db
      .from("dab_audit_log")
      .update({ file_id: fileId })
      .eq("run_id", runId)
      .is("file_id", null);
    if (backfillErr) throw new Error(`audit backfill failed: ${backfillErr.message}`);

    const { count: orphanCount } = await db
      .from("dab_audit_log")
      .select("id", { count: "exact", head: true })
      .eq("run_id", runId)
      .is("file_id", null);
    record("audit row backfilled from run_id", orphanCount === 0, `${orphanCount} still orphaned`);

    // -- The constraints must actually fire ---------------------------------

    const { error: noCellErr } = await db.from("dab_findings").insert({
      file_id: fileId,
      type: "data_quality",
      severity: "minor",
      scope: "cell", // cell-scoped but no coordinates
      message: "should be rejected",
    });
    record(
      "rejects a cell-scoped finding with no coordinates",
      !!noCellErr,
      noCellErr ? "constraint fired" : "INSERT SUCCEEDED — constraint missing"
    );

    const { error: noTermErr } = await db.from("dab_findings").insert({
      file_id: fileId,
      type: "binder_breach", // breach with no binder term
      severity: "critical",
      scope: "file",
      message: "should be rejected",
    });
    record(
      "rejects a breach with no binder term",
      !!noTermErr,
      noTermErr ? "constraint fired" : "INSERT SUCCEEDED — constraint missing"
    );

    const { error: noReasonErr } = await db.from("dab_findings").insert({
      file_id: fileId,
      type: "data_quality",
      severity: "minor",
      scope: "file",
      message: "should be rejected",
      support: "weak", // weak with no reason
    });
    record(
      "rejects a weak finding with no reason",
      !!noReasonErr,
      noReasonErr ? "constraint fired" : "INSERT SUCCEEDED — constraint missing"
    );

    const { error: badBasisErr } = await db.from("dab_files").insert({
      programme_id: "uk_property_sme",
      bordereau_type: "claims",
      basis: "monthly", // not a valid basis
      source: "seed",
    });
    record(
      "rejects an invalid bordereau basis",
      !!badBasisErr,
      badBasisErr ? "constraint fired" : "INSERT SUCCEEDED — constraint missing"
    );

    // -- Learned column mapping is unique per coverholder/header -------------

    const mappingKey = {
      coverholder_name: stamp,
      programme_id: "uk_property_sme",
      bordereau_type: "risk",
      source_header: "Sum Insured (GBP)",
    };
    const { error: map1Err } = await db
      .from("dab_column_mappings")
      .insert({ ...mappingKey, crs_field_id: "sum_insured", verdict: "confirmed_by_human", confidence: 92, confirmed_by_human: true, last_file_id: fileId });
    if (map1Err) throw new Error(`mapping insert failed: ${map1Err.message}`);
    const { error: map2Err } = await db
      .from("dab_column_mappings")
      .insert({ ...mappingKey, crs_field_id: "premium_gross", verdict: "accepted" });
    record(
      "one remembered mapping per header per coverholder",
      !!map2Err,
      map2Err ? "unique index fired" : "DUPLICATE ACCEPTED — index missing"
    );
  } finally {
    // -- Clean up. Nothing seeded by this script survives the run.
    if (fileId) {
      await db.from("dab_column_mappings").delete().eq("coverholder_name", stamp);
      await db.from("dab_files").delete().eq("id", fileId); // cascades rows, findings, audit, chat
    }
    if (binderId) {
      await db.from("dab_binders").delete().eq("id", binderId); // cascades terms
    }
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
  if (failed.length) {
    console.log("Failed:", failed.map((f) => f.label).join(", "));
    process.exit(1);
  }
  console.log("UC5 Phase 2 gate: schema holds.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
