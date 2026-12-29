import "./_load-env";

/**
 * Admin Studio's rules: the shipped configurations are valid, a bad edit is
 * refused with its reason, and a change that cannot be recorded is not made.
 *
 *   npm run verify:config-store
 *
 * No database, model or server.
 */

import fs from "node:fs";
import path from "node:path";
import { validateConfig, changedSections, effectiveConfig, saveConfigVersion } from "@/lib/underwriting-workbench/stq/config-store";
import type { StqConfig } from "@/lib/underwriting-workbench/stq/types";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}
const load = (f: string) => JSON.parse(fs.readFileSync(path.join(process.cwd(), "data/underwriting-workbench/stq", f), "utf8")) as StqConfig;
const clone = (c: StqConfig) => structuredClone(c);

async function main() {
  const property = load("property.json");
  const cyber = load("cyber.json");

  console.log("=== The shipped configurations are valid ===");
  check("property passes its own rules", validateConfig(property).length === 0, validateConfig(property).join("; "));
  check("cyber passes its own rules", validateConfig(cyber).length === 0, validateConfig(cyber).join("; "));

  console.log("\n=== A bad edit is refused, with the reason ===");
  const w = clone(property); w.triage.weights[Object.keys(w.triage.weights)[0]] += 0.2;
  check("weights that do not add up to 1", validateConfig(w).some((e) => /add up to 1/.test(e)));
  const b = clone(property); b.triage.bands = { green: 70, amber: 40 };
  check("bands out of order", validateConfig(b).some((e) => /below the medium/.test(e)));
  const neg = clone(property); neg.validation.totalTolerancePct = -1;
  check("a negative tolerance", validateConfig(neg).some((e) => /Total tolerance/.test(e)));
  const kind = clone(property); (kind.requiredDocuments[0] as { kind: string }).kind = "passport";
  check("a document type intake cannot recognise", validateConfig(kind).some((e) => /not a document type/.test(e)));
  const dup = clone(property); dup.requiredDocuments.push({ ...dup.requiredDocuments[0] });
  check("the same document listed twice", validateConfig(dup).some((e) => /listed twice/.test(e)));
  const why = clone(property); why.requiredDocuments[0].why = "  ";
  check("a required document with no reason (the broker is shown it)", validateConfig(why).some((e) => /say why/.test(e)));
  const lim = clone(property); lim.compliance.premiumAuthorityLimit = 0;
  check("an authority limit of zero", validateConfig(lim).some((e) => /premium authority/.test(e)));
  const nan = clone(property); nan.triage.tivComplexityCeiling = NaN;
  check("a blank number", validateConfig(nan).some((e) => /sum-insured ceiling/.test(e)));

  console.log("\n=== A change says what it changed ===");
  const edit = clone(property); edit.validation.maxSurveyAgeMonths = 24;
  check("only the edited section is reported", changedSections(property, edit).join() === "validation", changedSections(property, edit).join());
  check("no change reports nothing", changedSections(property, clone(property)).length === 0);

  console.log("\n=== Without a database ===");
  const eff = await effectiveConfig("property", property);
  check("a run uses the shipped file", eff.source === "file" && eff.version === null);
  const noDb = await saveConfigVersion({ lineId: "property", shipped: property, next: edit, changedBy: "Tester", reason: "Survey age is too lax for this book." });
  check("a change is refused rather than appearing to save", !noDb.ok && noDb.errors.some((e) => /No database/.test(e)));
  const noReason = await saveConfigVersion({ lineId: "property", shipped: property, next: edit, changedBy: "Tester", reason: "short" });
  check("a change with no real reason is refused", !noReason.ok && noReason.errors.some((e) => /reason/.test(e)));
  const noName = await saveConfigVersion({ lineId: "property", shipped: property, next: edit, changedBy: " ", reason: "Survey age is too lax for this book." });
  check("a change with nobody's name on it is refused", !noName.ok && noName.errors.some((e) => /who/.test(e)));

  console.log("\n=== A run says which rules it used ===");
  const { getStqProfile } = await import("@/lib/underwriting-workbench/stq/profiles/registry");
  const stamped = await getStqProfile("property").loadConfigWithStamp();
  check("with nothing saved, the stamp says shipped defaults", stamped.stamp.version === null && stamped.stamp.source === "file");
  check("the config and its stamp come from one read", stamped.config.lineId === "property");
  check("an unwired line has no stamp to give", await getStqProfile("casualty").loadConfigWithStamp().then(() => false, () => true));

  console.log("\n=== Nothing here asks a model ===");
  const src = fs.readFileSync("lib/underwriting-workbench/stq/config-store.ts", "utf8");
  check("config-store imports no model code", !/agents\/run|\/llm"|runAgent|callLlm/.test(src));

  console.log(failures === 0 ? "\nA setting is valid, attributed and versioned, or it is not saved." : `\n${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}
main();
