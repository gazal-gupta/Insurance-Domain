import "./_load-env";

/**
 * Underwriter overrides: refused unless attributed, reasoned and a real change;
 * applied at intake so every step reads the overridden figure; flagged on the
 * dossier beside the value it replaced.
 *
 *   npm run verify:field-overrides
 *
 * No model, database or server: the shipped pack goes through the real pipeline.
 */

import { readFileSync } from "node:fs";
import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { loadSamplePackFiles } from "@/lib/underwriting-workbench/stq/sample-pack";
import { buildOverride, mergeOverrides, type FieldOverride } from "@/lib/underwriting-workbench/stq/field-overrides";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

async function main() {
  const files = await loadSamplePackFiles("SUB-2026-0002");
  const base = (await runStqPipeline({ lineId: "property", files, submissionRef: "SUB-2026-0002" })).dossier;
  const who = { by: "A. Underwriter", reason: "Engineering survey confirms a higher rebuild cost.", at: new Date().toISOString() };

  console.log("=== What is refused ===");
  const refused = (label: string, r: ReturnType<typeof buildOverride>) => check(label, !r.ok, r.ok ? "accepted" : r.reason);
  refused("no name", buildOverride(base, { field: "tiv", locationIndex: 0, value: "9m" }, { ...who, by: " " }));
  refused("a reason too short", buildOverride(base, { field: "tiv", locationIndex: 0, value: "9m" }, { ...who, reason: "because" }));
  refused("a location not on the schedule", buildOverride(base, { field: "tiv", locationIndex: 99, value: "9m" }, who));
  refused("a sum insured that is not an amount", buildOverride(base, { field: "tiv", locationIndex: 0, value: "lots" }, who));
  refused("a sprinkler answer that is not yes or no", buildOverride(base, { field: "sprinklered", locationIndex: 0, value: "maybe" }, who));
  const same = base.cope.locations[0].exposure.tiv;
  refused("the value the run already used — not an override", buildOverride(base, { field: "tiv", locationIndex: 0, value: String(same) }, who));

  console.log("=== What is recorded ===");
  const tiv = buildOverride(base, { field: "tiv", locationIndex: 0, value: String(same + 1_000_000) }, who);
  const spr = buildOverride(base, { field: "sprinklered", locationIndex: 1, value: base.cope.locations[1].protection.sprinklered ? "No" : "Yes" }, who);
  const rev = buildOverride(base, { field: "annual_revenue", value: "9.9m" }, who);
  check("valid overrides are accepted", tiv.ok && spr.ok && rev.ok);
  if (!tiv.ok || !spr.ok || !rev.ok) process.exit(1);
  check("the previous value is the run's own, not the client's", tiv.override.previousValue === `£${Math.round(same).toLocaleString("en-GB")}`, String(tiv.override.previousValue));
  const merged = mergeOverrides([tiv.override], [{ ...tiv.override, value: "£1" } as FieldOverride]);
  check("a later override of the same value replaces the earlier", merged.length === 1 && merged[0].value === "£1");

  console.log("=== Applied in a new run ===");
  const overrides = [tiv.override, spr.override, rev.override];
  const after = (await runStqPipeline({ lineId: "property", files, submissionRef: "SUB-2026-0002", overrides })).dossier;
  check("the dossier carries the overrides", after.overrides?.applied.length === 3);
  check("nothing was left unapplied", (after.overrides?.notApplied.length ?? -1) === 0);
  check("the location reads the overridden sum insured", after.cope.locations[0].exposure.tiv === same + 1_000_000);
  check("the total sum insured is the sum of the overridden rows", after.exposure.totalTiv === base.exposure.totalTiv + 1_000_000, `${base.exposure.totalTiv} → ${after.exposure.totalTiv}`);
  check("the sprinkler answer changed at the location", after.cope.locations[1].protection.sprinklered === (spr.override.value === "Yes"));
  const revRow = after.reconciliation.fields.find((f) => f.field === "Annual revenue / turnover");
  check("revenue reconciles to the override", revRow?.reconciledValue === "£9,900,000" || /9\.9|9,900,000/.test(revRow?.reconciledValue ?? ""), revRow?.reconciledValue);
  const flagged = (after.fieldsRead ?? []).filter((f) => f.overridden);
  check("every override is flagged in the details read", flagged.length === 3);
  check("each flag keeps the value it replaced and the reason", flagged.every((f) => f.overridden!.reason === who.reason && f.use === "used"));
  check("the original run is unchanged", base.exposure.totalTiv !== after.exposure.totalTiv && base.overrides?.applied.length === 0);

  const src = readFileSync("lib/underwriting-workbench/stq/field-overrides.ts", "utf8");
  check("no model is called", !/runAgent|callLlm|underwriting-workbench\/llm/.test(src));

  console.log(failures === 0 ? "\nAn override is attributed, real, applied everywhere and flagged." : `\n${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
