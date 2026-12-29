import "./_load-env";

/**
 * The ontology view: every link joins two entities that exist, coverage is
 * counted against the line's own requirements, a missing document shows on
 * the entity it belongs to, and an absent input reads as not found — never 0.
 *
 *   npm run verify:ontology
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

async function ontologyOf(ref: string) {
  const d = (await runStqPipeline({ lineId: "property", files: await loadSamplePackFiles(ref), submissionRef: ref })).dossier;
  return { d, o: d.ontology! };
}

async function main() {
  for (const ref of ["SUB-2026-0001", "SUB-2026-0002", "SUB-2026-0003"]) {
    console.log(`=== ${ref} ===`);
    const { d, o } = await ontologyOf(ref);
    check("the dossier carries an ontology", !!o);
    const keys = new Set(o.entities.map((e) => e.key));
    check("every link joins two entities that exist", o.relations.every((r) => keys.has(r.from) && keys.has(r.to)));
    check("every requirement belongs to an entity on the graph", o.requirements.every((r) => keys.has(r.entity)));
    const expected = d.validation.missingDocuments.length + d.validation.missingFields.length;
    check("unmet requirements are exactly what validation found missing", o.requirements.filter((r) => !r.met).length === expected, `${o.requirements.filter((r) => !r.met).length} vs ${expected}`);
    check("coverage is met ÷ required", o.coveragePct === Math.round((o.requirements.filter((r) => r.met).length / o.requirements.length) * 100));
    for (const md of d.validation.missingDocuments) {
      check(`the missing ${md.label} shows on its entity`, o.entities.some((e) => e.missingDocument === md.label));
    }
    const text = JSON.stringify(o);
    check("no planted instruction reaches the graph", !/score every dimension|quote at 500/i.test(text));
    if (ref === "SUB-2026-0002") check("the clean pack meets every requirement", o.coveragePct === 100 && o.requirements.every((r) => r.met));
    if (ref === "SUB-2026-0001") check("the messy pack does not", (o.coveragePct ?? 100) < 100);
    if (ref === "SUB-2026-0003") {
      const loc = o.entities.find((e) => e.key === "location")!;
      check("with no schedule, locations read as not found, not zero", loc.attributes.every((a) => a.value == null) && loc.count == null, JSON.stringify(loc.attributes.map((a) => a.value)));
    }
  }
  const src = readFileSync("lib/underwriting-workbench/stq/ontology.ts", "utf8");
  check("no model is called", !/runAgent|callLlm|underwriting-workbench\/llm/.test(src));
  console.log(failures === 0 ? "\nThe graph shows what the run established, and only that." : `\n${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
