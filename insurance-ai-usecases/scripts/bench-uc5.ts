/**
 * UC5 scale benchmark.
 *
 *   npm run bench:uc5                 1k, 10k, 50k rows
 *   npm run bench:uc5 -- 100000       one custom size
 *
 * The spec says a bordereau is 5,000–50,000 rows. Every fixture is 12. This
 * builds a realistic file at the stated sizes and times each stage of the
 * deterministic pipeline separately, so a slowdown can be attributed to a stage
 * rather than guessed at.
 *
 * No database, no model. Everything here is the deterministic spine, which is
 * the part that has to scale with row count — model calls are per-file, not
 * per-row, by design.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as XLSX from "xlsx";

const HEADERS = [
  "Certificate Reference", "Insured Name", "Insured Country", "Transaction Type",
  "Location of Risk Postcode", "Location of Risk Country", "Class of Business", "Type of Insurance",
  "Risk Inception Date", "Risk Expiry Date", "Sum Insured Currency", "Total Sum Insured", "Deductible",
  "Original Currency", "Gross Written Premium", "Commission %", "Taxes and Levies",
  "UMR", "Coverholder Name", "Group Reference",
];

const POSTCODES = ["BS1 4TR", "LS29 8AB", "EH9 1HL", "EH20 9SY", "NR12 8AA", "CF11 8AZ", "CB1 3HG", "LE15 9QT", "M20 2RN", "CW5 8HG"];

function serial(y: number, m: number, d: number): number {
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000) + 25569;
}

/**
 * A clean file at N rows, with a defect every 997 rows so the finding paths are
 * exercised at scale too — a benchmark over a file that triggers nothing only
 * measures the happy path.
 */
function buildWorkbook(rows: number): XLSX.WorkBook {
  const aoa: (string | number)[][] = [HEADERS];
  for (let i = 0; i < rows; i++) {
    const day = (i % 28) + 1;
    const premium = 1000 + (i % 9000);
    const defect = i % 997 === 0;
    aoa.push([
      `PRP-2026-${String(100000 + i)}`,
      `Insured Company ${i} Ltd`,
      "GB",
      "New",
      POSTCODES[i % POSTCODES.length],
      defect ? "IE" : "GB",
      "Commercial Property",
      "Direct",
      serial(2026, 6, day),
      serial(2027, 6, day),
      "GBP",
      defect ? 7_500_000 : 250_000 + (i % 40) * 50_000,
      1000,
      "GBP",
      premium,
      22.5,
      Math.round(premium * 0.12 * 100) / 100,
      "B1234KES2026001",
      "Kestrel Underwriting Limited",
      `GRP-${i}`,
    ]);
  }
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Risk BDX");
  return wb;
}

interface Timing {
  stage: string;
  ms: number;
  heapMb: number;
}

async function time<T>(stage: string, timings: Timing[], fn: () => T | Promise<T>): Promise<T> {
  global.gc?.();
  const heapBefore = process.memoryUsage().heapUsed;
  const t0 = performance.now();
  const out = await fn();
  const ms = performance.now() - t0;
  // Collected again before reading the heap, so the figure is what the stage
  // RETAINED rather than what it happened to leave uncollected. Run with
  // `node --expose-gc`; without it these are upper bounds.
  global.gc?.();
  const heapMb = (process.memoryUsage().heapUsed - heapBefore) / 1024 / 1024;
  timings.push({ stage, ms, heapMb });
  return out;
}

async function benchOne(rows: number) {
  const { profileWorkbook } = await import("../lib/bordereaux-workbench/agents/agent2-profiler");
  const { mapColumns, normaliseRows } = await import("../lib/bordereaux-workbench/agents/mapping");
  const { validateRows } = await import("../lib/bordereaux-workbench/agents/agent4-row-validator");
  const { checkBinderCompliance, screenExcludedTrades } = await import("../lib/bordereaux-workbench/agents/agent5-binder-compliance");
  const { accumulate } = await import("../lib/bordereaux-workbench/agents/agent6-accumulation");
  const { screen } = await import("../lib/bordereaux-workbench/agents/agent7-screening");
  const { verifyCitations } = await import("../lib/bordereaux-workbench/verify/verify-citation");
  const { loadBinder, UK_PROPERTY_SME } = await import("../lib/bordereaux-workbench/binders/uk_property_sme");
  const { resetFindingIds } = await import("../lib/bordereaux-workbench/agents/findings");

  const file = path.join(os.tmpdir(), `uc5-bench-${rows}.xlsx`);
  if (!fs.existsSync(file)) XLSX.writeFile(buildWorkbook(rows), file);
  const bytes = new Uint8Array(fs.readFileSync(file));
  const { terms } = await loadBinder();
  resetFindingIds();

  const t: Timing[] = [];
  const risk = await time("2 profile (read + header detect)", t, () => profileWorkbook(bytes));
  const mapping = await time("  map columns", t, () =>
    mapColumns(risk.grid, risk.headers, risk.profile.dataStartRowIndex, ["risk", "premium_core_risk", "premium_paid"])
  );
  const table = await time("  normalise rows", t, () => normaliseRows(risk.grid, mapping, risk.profile.dataStartRowIndex));
  const validation = await time("4 validate rows", t, () =>
    validateRows(table, mapping, "premium_core_risk", risk.profile.sheet, UK_PROPERTY_SME.additionalMandatoryFields)
  );
  const compliance = await time("5 binder compliance", t, () => checkBinderCompliance(table, terms, risk.profile.sheet));
  await time("5 excluded-trade screen", t, () => screenExcludedTrades(table, terms, risk.profile.sheet));
  await time("6 accumulation", t, () => accumulate(table, terms));
  await time("7 sanctions + tax", t, () => screen(table, risk.profile.sheet));
  const all = [...validation.findings, ...compliance.findings];
  await time("  verify citations", t, () => verifyCitations(all, table, risk.profile.sheet));

  // What persistence would send. Measured rather than assumed, because it is
  // the figure that decides whether one insert is viable.
  const rowPayloadBytes = table.rows.reduce(
    (n, row) =>
      n +
      JSON.stringify({
        data: Object.fromEntries(Object.entries(row.values).map(([k, v]) => [k, v.value])),
        raw: Object.fromEntries(Object.entries(row.values).map(([, v]) => [v.column, v.raw])),
      }).length,
    0
  );

  const total = t.reduce((n, x) => n + x.ms, 0);
  console.log(`\n${rows.toLocaleString()} rows — ${(fs.statSync(file).size / 1024 / 1024).toFixed(1)}MB xlsx — ${(total / 1000).toFixed(2)}s total, ${table.rows.length} rows read, ${all.length} findings`);
  for (const x of t) {
    const share = ((x.ms / total) * 100).toFixed(0).padStart(3);
    console.log(`  ${x.stage.padEnd(36)} ${x.ms.toFixed(0).padStart(7)}ms ${share}%   retained ${x.heapMb >= 0 ? "+" : ""}${x.heapMb.toFixed(0)}MB`);
  }
  console.log(`  row payload for persistence: ${(rowPayloadBytes / 1024 / 1024).toFixed(1)}MB of JSON (${Math.ceil(table.rows.length / 1000)} batches of 1,000)`);
  // Peak resident memory for the process so far — the figure that decides
  // whether a serverless function with a fixed memory limit survives the file.
  console.log(`  peak process memory: ${(process.resourceUsage().maxRSS / 1024).toFixed(0)}MB`);
  return { rows, total, peakMb: process.memoryUsage().heapUsed / 1024 / 1024, file, terms };
}

async function main() {
  // The full-pipeline section goes through the agent runner, which writes audit
  // rows. Placeholders keep the client constructible; the writes fail soft and
  // nothing is stored, which is what a benchmark wants.
  process.env.NEXT_PUBLIC_SUPABASE_URL ??= "http://127.0.0.1:9";
  process.env.SUPABASE_SERVICE_ROLE_KEY ??= "bench";

  const arg = Number(process.argv[2]);
  const sizes = Number.isFinite(arg) && arg > 0 ? [arg] : [1_000, 10_000, 50_000];
  const results = [];
  for (const n of sizes) results.push(await benchOne(n));

  // The recompute path: Agent 3 resolves a column, so every table-dependent
  // agent runs again. With a scripted provider this isolates the code cost. If
  // the recompute re-parsed the workbook, this would take about twice the
  // deterministic pass above; it should take roughly one parse plus two passes.
  if (process.argv.includes("--pass-only")) return;
  const last = results[results.length - 1];
  const { runPipeline } = await import("../lib/bordereaux-workbench/agents/pipeline");
  const scripted = async (req: { system: string }) => ({
    text: req.system.includes("mapping the columns")
      ? JSON.stringify({ decisions: [{ source_column: "D", crs_field_id: "CR0022", confidence: 90, rationale: "bench" }] })
      : req.system.includes("oversight commentary")
        ? JSON.stringify({ headline: "bench", observations: [], consumer_duty_commentary: "bench", recommended_actions: [] })
        : req.system.includes("findings letter")
          ? JSON.stringify({ subject: "bench", summary: "bench", sections: [], queries_for_coverholder: [], closing: "bench" })
          : JSON.stringify({ verdicts: [] }),
    totalTokens: 0,
    provider: "scripted",
    model: "scripted",
    attempts: 1,
  });
  const quiet = console.error;
  console.error = () => {}; // audit writes fail soft when no database is reachable
  const t0 = performance.now();
  let full;
  try {
    full = await runPipeline({
      riskFilePath: last.file,
      binderPdfPath: "",
      binderGuidance: "",
      coverholderName: "bench",
      period: "bench",
      presetTerms: last.terms,
      useJudge: false,
      invoke: scripted as never,
    });
  } finally {
    // Restored in a finally: silencing errors and then throwing is how a
    // benchmark ends up reporting nothing at all.
    console.error = quiet;
  }
  const recomputed = full.mapping?.decisions.some((d) => d.outcome === "accepted") ?? false;
  console.log(
    `
Full pipeline at ${last.rows.toLocaleString()} rows, scripted provider: ${((performance.now() - t0) / 1000).toFixed(2)}s ` +
      `(recompute after Agent 3: ${recomputed ? "yes" : "NO — the comparison below does not apply"}; ` +
      `deterministic pass alone: ${(last.total / 1000).toFixed(2)}s)`
  );

  if (results.length > 1) {
    console.log("\nScaling (ms per 1,000 rows — flat means linear):");
    for (const r of results) {
      console.log(`  ${r.rows.toLocaleString().padStart(7)} rows  ${((r.total / r.rows) * 1000).toFixed(0).padStart(6)}ms/1k   heap in use ${r.peakMb.toFixed(0)}MB`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
