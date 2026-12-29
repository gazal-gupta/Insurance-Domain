/**
 * UC5 Phase 6 gate — the six deterministic agents, end to end.
 *
 *   npm run verify:uc5-agents
 *
 * The spec's gate: from a mapped file, breaches are found, each with row
 * coordinates and a clause id. No model is called anywhere in this run.
 *
 * The two assertions that matter most are the last two: every seeded defect in
 * the ugly file is found, and the clean file produces NOTHING. Without the
 * second, a validator that flags everything scores perfectly on the first.
 */

import path from "node:path";
import type { Finding } from "../lib/bordereaux-workbench/binders/types";
import { loadBinder, UK_PROPERTY_SME } from "../lib/bordereaux-workbench/binders/uk_property_sme";
import { runDeterministicPipeline } from "../lib/bordereaux-workbench/agents/deterministic-pipeline";

const checks: { label: string; ok: boolean; detail: string }[] = [];
const record = (label: string, ok: boolean, detail = "") => {
  checks.push({ label, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
};

const DEMO = path.join("data", "bordereaux-workbench", "demo", "uk_property_sme");
const has = (fs: Finding[], ruleId: string) => fs.filter((f) => f.rule_id === ruleId);

async function main() {
  // -- Binder terms, verified against the document --------------------------

  const { binder, terms, blocked } = await loadBinder();
  record("binder terms load", terms.length === 11, `${terms.length} terms, ${blocked.length} blocked`);
  record("every applied term was located in the document", blocked.length === 0, blocked.map((b) => b.id).join(", ") || "none blocked");
  record("every applied term is marked verified", terms.every((t) => t.verified));
  record(
    "page numbers come from the located position, not the terms file",
    terms.find((t) => t.id === "T-SUM-INSURED")?.page === 2,
    `T-SUM-INSURED on page ${terms.find((t) => t.id === "T-SUM-INSURED")?.page}`
  );
  record("binder identifies its coverholder", binder.coverholder_name === "Kestrel Underwriting Limited", binder.umr);

  // -- The ugly file ---------------------------------------------------------

  const ugly = runDeterministicPipeline({
    riskFilePath: path.join(DEMO, "ugly-june-2026.xlsx"),
    claimsFilePath: path.join(DEMO, "claims-june-2026.xlsx"),
    terms,
    blockedTerms: blocked,
    additionalMandatoryFields: UK_PROPERTY_SME.additionalMandatoryFields,
  });

  record(
    "profiles the file",
    ugly.profile.sheet === "Risk BDX June" && ugly.profile.rowCount === 12,
    `${ugly.profile.sheet}, ${ugly.profile.rowCount} rows, type ${ugly.profile.detectedType}`
  );
  record(
    "the deterministic mapper resolves most columns without a model",
    ugly.mapping.resolved.length >= 12,
    `${ugly.mapping.resolved.length} resolved, ${ugly.mapping.unresolved.length} left for Agent 3`
  );
  record(
    "what it cannot resolve is handed on rather than guessed",
    ugly.mapping.unresolved.every((u) => u.reason === "ambiguous" || u.reason === "no_candidate" || u.reason === "all_candidates_rejected"),
    ugly.mapping.unresolved.map((u) => `${u.column}:${u.reason}`).join(", ") || "none"
  );

  // -- Every seeded defect ---------------------------------------------------

  record(
    "Agent 5 finds the sum insured over the binder limit",
    has(ugly.findings, "BC-SUM-INSURED").length === 1,
    has(ugly.findings, "BC-SUM-INSURED")[0]?.message ?? "not found"
  );
  record(
    "Agent 5 finds the out-of-territory risk",
    has(ugly.findings, "BC-TERRITORY").length === 1,
    has(ugly.findings, "BC-TERRITORY")[0]?.message ?? "not found"
  );
  record(
    "Agent 7 finds the wrong tax rate",
    has(ugly.findings, "TX-RATE-MISMATCH").length === 1,
    has(ugly.findings, "TX-RATE-MISMATCH")[0]?.message ?? "not found"
  );
  record(
    "Agent 4 finds the duplicate certificate reference",
    has(ugly.findings, "DQ-DUPLICATE-REFERENCE").length === 1,
    has(ugly.findings, "DQ-DUPLICATE-REFERENCE")[0]?.message ?? "not found"
  );
  record(
    "Agent 4 finds the blank mandatory postcode",
    has(ugly.findings, "DQ-MANDATORY-VALUE").length >= 1,
    has(ugly.findings, "DQ-MANDATORY-VALUE")[0]?.message ?? "not found"
  );
  record(
    "Agent 4 finds the negative premium with no cancellation transaction",
    has(ugly.findings, "DQ-NEGATIVE-PREMIUM").length === 1,
    has(ugly.findings, "DQ-NEGATIVE-PREMIUM")[0]?.message ?? "not found"
  );

  // -- Citations -------------------------------------------------------------

  const cellScoped = ugly.findings.filter((f) => f.scope === "cell" || f.scope === "row");
  record(
    "every row-level finding carries its cell coordinates",
    cellScoped.every((f) => f.cell !== null && f.cell.row > 0 && f.cell.sheet !== ""),
    `${cellScoped.length} row-level findings`
  );
  const breaches = ugly.findings.filter((f) => f.type === "binder_breach");
  record(
    "every breach names the binder term it breached",
    breaches.length > 0 && breaches.every((f) => f.binder_term_id !== null),
    `${breaches.length} breaches`
  );
  record(
    "every breach's term resolves to a verified clause",
    breaches.every((f) => terms.some((t) => t.id === f.binder_term_id && t.verified && t.clause_quote.length > 20)),
    breaches.map((f) => f.binder_term_id).join(", ")
  );
  const siBreach = has(ugly.findings, "BC-SUM-INSURED")[0];
  record(
    "the cited raw value is the string the cell displayed",
    /£/.test(siBreach?.cell?.raw_value ?? "") || /7,500,000/.test(siBreach?.cell?.raw_value ?? ""),
    `cited "${siBreach?.cell?.raw_value}" at ${siBreach?.cell?.sheet}!${siBreach?.cell?.column}${siBreach?.cell?.row}`
  );
  record("every finding names the rule that produced it", ugly.findings.every((f) => !!f.rule_id));

  // -- Agent 6 ---------------------------------------------------------------

  record(
    "Agent 6 totals the exposure",
    ugly.accumulation.totalSumInsured > 0 && ugly.accumulation.aggregateCap === 40_000_000,
    `TSI ${ugly.accumulation.totalSumInsured.toLocaleString()}, ${ugly.accumulation.aggregateUsedPct}% of cap`
  );
  record(
    "Agent 6 groups exposure by postcode district",
    ugly.accumulation.concentrations.length > 0 && /^[A-Z]{1,2}\d/.test(ugly.accumulation.concentrations[0].key),
    ugly.accumulation.concentrations.map((c) => c.key).join(", ")
  );
  record(
    "an unparseable postcode is reported as unplaced, not counted as zero",
    ugly.accumulation.notAssessed.some((n) => /not a UK format/.test(n)),
    ugly.accumulation.notAssessed.join(" | ") || "none"
  );

  // -- Agent 8 ---------------------------------------------------------------

  record(
    "Agent 8 finds the orphan claim",
    has(ugly.findings, "RC-ORPHAN-CLAIM").length === 1,
    has(ugly.findings, "RC-ORPHAN-CLAIM")[0]?.message ?? "not found"
  );
  record(
    "Agent 8 finds the claim exceeding its sum insured",
    has(ugly.findings, "RC-EXCEEDS-SUM-INSURED").length === 1,
    has(ugly.findings, "RC-EXCEEDS-SUM-INSURED")[0]?.message ?? "not found"
  );
  record(
    "Agent 8 finds the loss dated before inception",
    has(ugly.findings, "RC-LOSS-BEFORE-INCEPTION").length === 1,
    has(ugly.findings, "RC-LOSS-BEFORE-INCEPTION")[0]?.message ?? "not found"
  );
  record(
    "Agent 8 matched the remaining claims",
    (ugly.reconciliation?.claimsMatched ?? 0) === 5 && (ugly.reconciliation?.claimsOrphaned ?? 0) === 1,
    `${ugly.reconciliation?.claimsMatched} matched, ${ugly.reconciliation?.claimsOrphaned} orphaned`
  );

  // -- Honesty about what was not assessed -----------------------------------

  record(
    "the run reports what it could not assess",
    ugly.notAssessed.length > 0,
    ugly.notAssessed.join(" | ")
  );
  record(
    "sanctions screening either ran or said loudly that it did not",
    ugly.screening.namesScreened > 0 || has(ugly.findings, "SC-NOT-SCREENED").length === 1,
    ugly.screening.namesScreened > 0
      ? `${ugly.screening.namesScreened} names screened against the list published ${ugly.screening.listPublished}`
      : "not screened, and said so"
  );
  // The Irish risk is taxed at Ireland's 3% levy, not the UK's 12%. If the tax
  // check applied one territory's rate to every row it would flag this one, so
  // its silence is the assertion.
  record(
    "tax is assessed against the risk's own territory, not the file's",
    has(ugly.findings, "TX-RATE-MISMATCH").every((f) => !/IE|Ireland/.test(f.message)),
    
  );
  record(
    "a field the mapper deferred is reported as pending, not as a missing column",
    ugly.validation.pendingMandatoryFields.includes("CR0022") &&
      !ugly.validation.missingMandatoryFields.includes("CR0022"),
    
  );
  record(
    "a pending field never becomes a finding",
    !ugly.findings.some((f) => /CR0022/.test(f.message)),
    ugly.notAssessed.find((n) => /Agent 3/.test(n))?.slice(0, 80) ?? ""
  );

  // -- The decision ----------------------------------------------------------

  // 3 of 12 rows fail validation, which is over the 20% threshold, so the file
  // goes back to the coverholder. The critical breaches must still be escalated
  // rather than lost inside that decision.
  record(
    "the ugly file is returned to the coverholder, not silently accepted",
    ugly.decision === "Rejected — returned to coverholder",
    `${ugly.decision} (${ugly.decisionReasons.join("; ")})`
  );
  record(
    "critical findings are escalated even when the file is rejected",
    ugly.decisionReasons.some((r) => /critical finding\(s\) require escalation/.test(r)),
    ugly.decisionReasons.join("; ")
  );
  record(
    "the decision is reproducible",
    runDeterministicPipeline({
      riskFilePath: path.join(DEMO, "ugly-june-2026.xlsx"),
      claimsFilePath: path.join(DEMO, "claims-june-2026.xlsx"),
      terms,
      blockedTerms: blocked,
      additionalMandatoryFields: UK_PROPERTY_SME.additionalMandatoryFields,
    }).findings.length === ugly.findings.length,
    `${ugly.findings.length} findings on both runs`
  );

  // -- The clean file: the false-positive control ----------------------------

  const clean = runDeterministicPipeline({
    riskFilePath: path.join(DEMO, "clean-june-2026.xlsx"),
    terms,
    blockedTerms: blocked,
    additionalMandatoryFields: UK_PROPERTY_SME.additionalMandatoryFields,
  });
  record(
    "the clean file produces ZERO findings",
    clean.findings.length === 0,
    clean.findings.length === 0
      ? "silent, as it must be"
      : clean.findings.map((f) => `${f.rule_id}: ${f.message}`).join(" | ")
  );
  record(
    "the clean file is accepted clean",
    clean.decision === "Accepted clean",
    `${clean.decision} (${clean.decisionReasons.join("; ")})`
  );
  record(
    "the clean file still maps its columns and reads its rows",
    clean.table.rows.length === 12 && clean.mapping.resolved.length >= 12,
    `${clean.table.rows.length} rows, ${clean.mapping.resolved.length} columns mapped`
  );

  console.log(`\nUgly file: ${ugly.findings.length} findings`);
  for (const f of ugly.findings) {
    const at = f.cell ? `${f.cell.sheet}!${f.cell.column}${f.cell.row}` : "file";
    console.log(`  [${f.severity}] ${f.rule_id} @ ${at} — ${f.message.slice(0, 110)}`);
  }

  // -- Batched persistence ---------------------------------------------------

  const { inBatches, INSERT_BATCH_SIZE } = await import("../lib/bordereaux-workbench/agents/persist");
  const items = Array.from({ length: 2501 }, (_, i) => i);
  const batches = inBatches(items, 1000);
  record(
    "batching loses nothing, duplicates nothing and keeps order",
    batches.length === 3 && batches.flat().every((v, i) => v === i) && batches.flat().length === 2501,
    batches.map((b) => b.length).join(" + ")
  );
  record("an empty list yields no batches, so no empty insert is sent", inBatches([], 1000).length === 0);
  record("no batch exceeds the insert batch size", inBatches(items, INSERT_BATCH_SIZE).every((b) => b.length <= INSERT_BATCH_SIZE));

  // -- Complete reads ---------------------------------------------------------
  //
  // A fake source that behaves like PostgREST: it serves whatever range it is
  // asked for and never more than its own cap, with no error and no marker.

  const { fetchAllPages } = await import("../lib/bordereaux-workbench/utils/paging");
  const source = Array.from({ length: 2501 }, (_, i) => ({ id: i }));
  let calls = 0;
  const serve = (rows: { id: number }[]) => async (from: number, to: number) => {
    calls += 1;
    return { data: rows.slice(from, Math.min(to + 1, from + 1000)), error: null };
  };

  const all = await fetchAllPages(serve(source));
  record(
    "a result longer than the server cap is read completely",
    all.error === null && all.data.length === 2501 && all.data.every((r, i) => r.id === i),
    `${all.data.length} rows in ${calls} requests`
  );

  calls = 0;
  const exact = await fetchAllPages(serve(source.slice(0, 2000)));
  record(
    "a result that is an exact multiple of the page size is not cut short or duplicated",
    exact.data.length === 2000 && calls === 3,
    `${exact.data.length} rows in ${calls} requests`
  );

  const failing = await fetchAllPages(async (from: number) =>
    from === 0 ? { data: source.slice(0, 1000), error: null } : { data: null, error: { message: "connection reset" } }
  );
  record(
    "a failure part-way through is reported, not returned as a short list",
    failing.error?.message === "connection reset",
    failing.error?.message ?? "no error surfaced"
  );

  const capped = await fetchAllPages(serve(source), { maxRows: 2000 });
  record(
    "hitting the row ceiling is an error, never a silently capped list",
    capped.error !== null && /truncated/.test(capped.error.message),
    capped.error?.message ?? "no error"
  );

  // -- The findings list at scale ---------------------------------------------
  //
  // Rendered for real, server-side, with 5,000 findings. The list must draw one
  // window of them while its counts still describe all 5,000.

  const React = await import("react");
  // Next compiles JSX with the automatic runtime; this script runner uses the
  // classic one, which expects React in scope.
  (globalThis as { React?: unknown }).React = React;
  const { renderToString } = await import("react-dom/server");
  const { FindingsTable, FINDINGS_PAGE } = await import("../components/bordereaux-workbench/panels/findings-panels");
  const many = Array.from({ length: 5000 }, (_, i) => ({
    id: i + 1,
    type: i % 2 ? "data_quality" : "binder_breach",
    severity: i % 5 === 0 ? "critical" : "major",
    scope: "cell",
    message: `Finding ${i + 1}`,
    rule_id: "DQ-TEST",
    sheet: "Risk BDX",
    source_row: i + 2,
    source_column: "L",
    raw_value: "1",
    support: "verified",
    support_reason: null,
    dab_binder_terms: null,
    dab_rows: null,
  }));
  const t0 = performance.now();
  const html = renderToString(React.createElement(FindingsTable, { findings: many }));
  const renderMs = performance.now() - t0;
  const drawn = (html.match(/<li /g) ?? []).length;
  record(
    "5,000 findings draw one window, not 5,000 list items",
    drawn === FINDINGS_PAGE,
    `${drawn} items drawn in ${renderMs.toFixed(0)}ms`
  );
  record(
    "the counts still describe every finding, not just the drawn window",
    html.includes("All <!-- -->5000") && html.includes("critical<!-- --> <!-- -->1000"),
    html.includes("All <!-- -->5000") ? "All 5000 · critical 1000" : html.slice(html.indexOf("All"), html.indexOf("All") + 60)
  );
  record(
    "the reader is told how many are not yet drawn",
    html.includes("Showing <!-- -->50<!-- --> of <!-- -->5000"),
    "Showing 50 of 5000"
  );

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
  if (failed.length) {
    console.log("Failed:", failed.map((f) => f.label).join(", "));
    process.exit(1);
  }
  console.log(`UC5 Phase 6 gate: the deterministic spine holds (${UK_PROPERTY_SME.label}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
