import "./_load-env";

/**
 * Document review: every detail shown beside a document was read by our own
 * parsers, a figure that lost a comparison is shown as compared rather than
 * used, and only one source is ever marked as the one the run used.
 *
 *   npm run verify:document-review
 *
 * No model, database or server: the shipped packs go through the real pipeline.
 */

import { readFileSync } from "node:fs";
import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { loadSamplePackFiles } from "@/lib/underwriting-workbench/stq/sample-pack";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

async function run(ref: string) {
  const r = await runStqPipeline({ lineId: "property", files: await loadSamplePackFiles(ref), submissionRef: ref });
  return r.dossier;
}

async function main() {
  for (const ref of ["SUB-2026-0001", "SUB-2026-0002", "SUB-2026-0003"]) {
    console.log(`=== ${ref} ===`);
    const d = await run(ref);
    const f = d.fieldsRead ?? [];
    const names = new Set((d.documents ?? []).map((x) => x.fileName));
    check("details were recorded", f.length > 0, String(f.length));
    // "submission (extracted)" is the one source that is not a file: a fact the
    // extraction step read across the pack. It is shown, labelled as such.
    check("every detail names a document the run classified", f.every((x) => names.has(x.document) || x.document === "submission (extracted)"));
    check("every detail says where it was read", f.every((x) => x.locator.trim().length > 0));
    check("every detail says how the run used it", f.every((x) => x.useNote.trim().length > 0));
    check("no empty value is shown as a detail", f.every((x) => x.value.trim().length > 0));
    for (const rf of d.reconciliation.fields) {
      const used = f.filter((x) => x.field === rf.field && x.use === "used");
      check(`"${rf.field}": exactly one source marked used`, used.length === 1, String(used.length));
      check(`"${rf.field}": every source kept`, rf.sources.every((s) => f.some((x) => x.field === rf.field && x.document === s.document)));
    }
    if (ref === "SUB-2026-0001") {
      const tsi = f.filter((x) => x.field === "Total sum insured");
      check("the conflicting declared total is shown as compared, not used", tsi.some((x) => x.use === "compared"));
    }
    if (ref === "SUB-2026-0002") {
      // The clean pack still has compared sources — a summary total that agrees
      // is checked against, not used — but none of them disagrees.
      check("the clean pack has no figure in conflict", d.reconciliation.conflictCount === 0);
      check("a revenue figure on the form defers to the accounts", f.some((x) => x.locator.startsWith("form field") && /revenue/i.test(x.field) && x.use === "compared"));
    }
  }

  const src = readFileSync("lib/underwriting-workbench/stq/fields-read.ts", "utf8");
  check("no model is called", !/runAgent|callLlm|from "\.\.\/llm"|underwriting-workbench\/llm/.test(src));

  console.log(failures === 0 ? "\nAll document-review checks passed." : `\n${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
