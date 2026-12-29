import "./_load-env";

/**
 * The run journey: its summary is sorted out of what the run recorded, the
 * clean pack shows no anomaly, a step that did not run is never shown as done,
 * and a stored file cannot be written outside its run's folder.
 *
 *   npm run verify:run-journey
 *
 * No model, database or server: the shipped packs go through the real pipeline.
 */

import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { loadSamplePackFiles } from "@/lib/underwriting-workbench/stq/sample-pack";
import { buildRunNarrative } from "@/lib/underwriting-workbench/stq/run-narrative";
import { buildRunSummary } from "@/lib/underwriting-workbench/stq/run-summary";
import { storageKey, viewKind, mimeFor } from "@/lib/underwriting-workbench/stq/document-store";
import { journeyStepFor } from "@/components/workbench/run-journey";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

async function run(ref: string) {
  const r = await runStqPipeline({ lineId: "property", files: await loadSamplePackFiles(ref), submissionRef: ref });
  return { d: r.dossier, s: buildRunSummary(r.dossier, buildRunNarrative(r.dossier)) };
}

async function main() {
  console.log("=== The messy pack ===");
  const messy = await run("SUB-2026-0001");
  check("the dossier lists the documents it read", (messy.d.documents?.length ?? 0) > 0, String(messy.d.documents?.length));
  check("risk flags carry the critical finding", messy.s.riskFlags.some((l) => /485,000,000/.test(l.text)));
  check("anomalies carry the conflicting totals", messy.s.anomalies.some((l) => /Total sum insured/.test(l.text)));
  check("the missing survey becomes an action", messy.s.actions.some((l) => /survey/i.test(l.text)));
  const all = [...messy.s.keyFindings, ...messy.s.riskFlags, ...messy.s.anomalies, ...messy.s.actions];
  check("every summary line says where it came from", all.every((l) => l.source.trim().length > 0));
  check("no summary line is a bare rule code", all.every((l) => !/^[A-Z]{1,2}\d{3}\b/.test(l.text.trim())));

  console.log("\n=== The clean pack is the control ===");
  const clean = await run("SUB-2026-0002");
  check("no anomaly is invented", clean.s.anomalies.length === 0, clean.s.anomalies.map((a) => a.text).join(" | "));
  check("no missing document is asked for", !clean.s.actions.some((l) => /Ask the broker for the/.test(l.text)));

  console.log("\n=== A step that did not run is not shown as done ===");
  check("a run awaiting the broker sits at document review", journeyStepFor("AWAITING_BROKER") === 1);
  check("a decided run has reached the summary", journeyStepFor("UW_APPROVED") === 4);
  check("an unknown state lands on the summary, not on step one", journeyStepFor("SOMETHING_OLD") === 4);
  check("without a model, the run records steps that did not run", messy.d.stepsNotRun.length > 0, messy.d.stepsNotRun.map((x) => x.step).join(","));

  console.log("\n=== Stored files stay in their folder ===");
  const k = storageKey(42, 0, "../../etc/passwd");
  check("a path in a file name cannot climb out", k.startsWith("42/") && !k.includes("../") && k.split("/").length === 2, k);
  check("two files with one name do not collide", storageKey(42, 0, "a.pdf") !== storageKey(42, 1, "a.pdf"));
  check("a PDF is shown, a spreadsheet is a download", viewKind("x.PDF") === "pdf" && viewKind("x.xlsx") === "download" && viewKind("x.txt") === "text");
  check("an unknown type is served as a download, never as HTML", mimeFor("x.html") === "application/octet-stream");

  console.log(failures === 0 ? "\nThe journey shows what the run did, and only that." : `\n${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}
main();
