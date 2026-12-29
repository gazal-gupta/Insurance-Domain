import "./_load-env";

/**
 * Marine cargo: a declaration is read lane by lane, every lane is tested
 * against its conveyance limit and the restricted-territory list, stock is
 * tested at each warehouse, and the limits are settings, not code.
 *
 *   npm run verify:marine-cargo
 *
 * No model, database or server. Samples H (clean) and I (breaks our rules) go
 * through the real pipeline; H is the false-positive control — a cargo engine
 * that flags everything would score perfectly on I.
 */

import fs from "node:fs";
import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { loadSamplePackFiles } from "@/lib/underwriting-workbench/stq/sample-pack";
import { ingestSubmission } from "@/lib/underwriting-workbench/intake";
import { analyseCargo } from "@/lib/underwriting-workbench/stq/cargo";
import { loadShippedConfig, getStqProfile } from "@/lib/underwriting-workbench/stq/profiles/registry";
import { validateConfig, changedSections } from "@/lib/underwriting-workbench/stq/config-store";
import { cargoCommodityAnchor, cargoTransitAnchor } from "@/lib/underwriting-workbench/agents/anchored-scores";
import { getLine } from "@/lib/underwriting-workbench/lines/registry";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

async function main() {
  const cfg = await loadShippedConfig("marine_cargo.json");

  console.log("=== The line is configuration ===");
  check("the cargo line is registered and wired", getLine("marine_cargo").isFullyWired && getStqProfile("marine_cargo").isWired);
  const w = Object.values(getLine("marine_cargo").dimensions).reduce((t, d) => t + d.weight, 0);
  check("its scoring weights add to 1", Math.abs(w - 1) < 1e-9, String(w));
  check("the shipped cargo settings are valid", validateConfig(cfg).length === 0, validateConfig(cfg).join("; "));
  check("a cargo declaration is a document the line can require", cfg.requiredDocuments.some((d) => d.kind === "cargo_declaration" && d.critical));
  const bad = structuredClone(cfg);
  bad.cargo!.conveyanceLimits.air = 0;
  bad.cargo!.locationLimit = -1;
  bad.cargo!.theftAttractive.push(" ");
  const errs = validateConfig(bad);
  check("a zero conveyance limit is refused", errs.some((e) => /air conveyance limit/.test(e)));
  check("a negative location limit is refused", errs.some((e) => /any one location/.test(e)));
  check("a blank theft-attractive word is refused", errs.some((e) => /theft-attractive/.test(e)));
  const changed = structuredClone(cfg);
  changed.cargo!.locationLimit = 6_000_000;
  check("a change to the cargo limits is named as such in the version", changedSections(cfg, changed).join() === "cargo");
  check("property carries no cargo settings, so it never assesses a declaration", !(await loadShippedConfig("property.json")).cargo);

  console.log("=== Reading the declaration ===");
  const hIntake = await ingestSubmission(await loadSamplePackFiles("SUB-2026-0108"));
  const kind = (re: RegExp) => hIntake.documents.find((d) => re.test(d.fileName))?.kind;
  check("the cargo declaration is classified as one", kind(/Cargo_Declaration/) === "cargo_declaration");
  check("the stock locations schedule is read as a schedule", kind(/Stock_Locations/) === "sov_schedule");
  check("the cargo claims are read as a loss run", kind(/Cargo_Claims/) === "loss_run");
  const aIntake = await ingestSubmission(await loadSamplePackFiles("SUB-2026-0101"));
  check("a property schedule of values is never read as a cargo declaration", aIntake.cargoDeclarations.length === 0 && aIntake.documents.every((d) => d.kind !== "cargo_declaration"));
  const hd = hIntake.cargoDeclarations[0];
  check("every lane is read", hd?.transits.length === 6, String(hd?.transits.length));
  check("each conveyance is recognised", hd!.transits.map((t) => t.mode).join(",") === "sea,sea,road,road,road,air");
  check("'Direct' is not a country the lane passes through", hd!.transits[0].via.length === 0);
  check("each lane is cited by its own reference on its own sheet", hd!.transits[0].locator === "Transits, lane T01" && hd!.transits[5].locator === "Transits, lane T06", hd!.transits[0].locator);
  const iIntake = await ingestSubmission(await loadSamplePackFiles("SUB-2026-0109"));
  const v02 = iIntake.cargoDeclarations[0].transits.find((t) => t.ref === "V02")!;
  check("a routing cell becomes the list of countries passed through", v02.via.join("|") === "Kazakhstan|Russia|Belarus|Poland|Germany", v02.via.join("|"));
  check("annual sendings and the maximum in one conveyance are figures, not text", v02.annualSendings === 9_500_000 && v02.maxConveyance === 1_400_000);

  console.log("=== H: the clean control ===");
  const h = (await runStqPipeline({ lineId: "marine_cargo", files: await loadSamplePackFiles("SUB-2026-0108"), submissionRef: "SUB-2026-0108" })).dossier;
  check("the run carries a cargo analysis", !!h.cargo?.available);
  check("no breach of any kind", h.cargo!.breaches.length === 0, h.cargo!.breaches.map((b) => b.text).join(" | "));
  check("sendings by conveyance add up to the total", h.cargo!.byMode.reduce((t, m) => t + m.sendings, 0) === h.cargo!.totals.annualSendings);
  check("no theft-attractive goods are invented", h.cargo!.totals.theftAttractiveSharePct === 0);
  check("both warehouses sit within the stock limit", h.cargo!.stock.available && h.cargo!.stock.overLimit.length === 0 && h.cargo!.stock.locations === 2);
  const hC002 = h.compliance.checks.find((c) => c.id === "C002")!;
  check("the territory check covers the lanes as well as the warehouses, and passes", hC002.status === "PASS" && /transit lane/.test(hC002.detail));
  check("low attention: GREEN, with nothing missing", h.triage.band === "GREEN" && h.validation.missingDocuments.length === 0, `${h.triage.band} ${h.triage.complexityScore}`);
  check("the cargo entities are filled from this run, not left empty", ["cargo", "transit", "conveyance", "warehouse"].every((k) => h.ontology!.entities.find((e) => e.key === k)!.attributes.every((a) => a.value != null)));
  check("the ontology is the cargo one, with the checklist met", !!h.ontology?.entities.some((e) => e.key === "transit") && !h.ontology?.entities.some((e) => e.key === "building") && h.ontology?.coveragePct === 100);

  console.log("=== I: the account that breaks our rules ===");
  const i = (await runStqPipeline({ lineId: "marine_cargo", files: await loadSamplePackFiles("SUB-2026-0109"), submissionRef: "SUB-2026-0109" })).dossier;
  const lane = (ref: string) => i.cargo!.transits.find((t) => t.ref === ref)!;
  check("the rail lane through Russia and Belarus is found", lane("V02").restricted.join(",") === "Russia,Belarus");
  const route = i.cargo!.breaches.find((b) => b.kind === "route");
  check("…cited by the declaration row it came from", route?.evidence.document === "03_Cargo_Declaration.xlsx" && route.evidence.locator === lane("V02").locator);
  const iC002 = i.compliance.checks.find((c) => c.id === "C002")!;
  check("…and it fails the territory check, with the route as evidence", iC002.status === "FAIL" && iC002.evidence.some((e) => /Russia/.test(e.value)));
  check("the air lane over £750k in one aircraft is a breach", lane("V03").overLimit && lane("V03").limit === 750_000);
  check("the road lane over £500k in one lorry is a breach", lane("V04").overLimit);
  check("lanes within their limits are not flagged", !lane("V01").overLimit && !lane("V02").overLimit && !lane("V05").overLimit);
  check("loose cartons are exposed packing", lane("V04").poorPacking && !lane("V01").poorPacking);
  check("phones and laptops are theft-attractive", i.cargo!.totals.theftAttractiveSharePct === 100);
  check("the Northampton warehouse is over the stock limit", i.cargo!.stock.overLimit.map((l) => l.ref).join() === "N01");
  check("a restricted lane floors attention at RED, and says why", i.triage.band === "RED" && /restricted territory/.test(i.triage.floorReason ?? ""), i.triage.floorReason ?? "");
  check("the quote is not offered", ["DECLINED", "REFERRED", "BLOCKED"].includes(String((await runStqPipeline({ lineId: "marine_cargo", files: await loadSamplePackFiles("SUB-2026-0109"), submissionRef: "x" })).quote.status)));

  console.log("=== Scores that are arithmetic ===");
  const iIn = { annualSendings: 65_500_000, theftAttractiveSendings: 65_500_000, poorPackingSendings: 14_000_000, transits: 5, overLimitTransits: 2 };
  check("commodity: 100 less theft and packing deductions", cargoCommodityAnchor({ cargo: iIn })?.score === Math.round(100 - 100 * 0.6 - (14 / 65.5) * 100 * 0.3));
  check("transit: 25 points for each lane over its limit", cargoTransitAnchor({ cargo: iIn })?.score === 50);
  check("no declaration, no anchor: the model's score stands and says so", cargoTransitAnchor({}) === null && cargoCommodityAnchor({}) === null);

  console.log("=== The limits are settings ===");
  const strict = { ...cfg, cargo: { ...cfg.cargo!, conveyanceLimits: { ...cfg.cargo!.conveyanceLimits, air: 50_000 } } };
  const hStrict = analyseCargo(hIntake, strict);
  check("a lower air limit flags H's samples lane, with no code change", hStrict.transits.find((t) => t.ref === "T06")!.overLimit && hStrict.breaches.length === 1);
  const noDecl = analyseCargo({ ...hIntake, cargoDeclarations: [] }, cfg);
  check("no declaration is unknown, not clean: unavailable, with the reason", !noDecl.available && /No cargo declaration/.test(noDecl.unavailableReason ?? "") && noDecl.breaches.length === 0);

  console.log("=== Property is unchanged ===");
  const a = (await runStqPipeline({ lineId: "property", files: await loadSamplePackFiles("SUB-2026-0101"), submissionRef: "SUB-2026-0101" })).dossier;
  check("a property run carries no cargo analysis", a.cargo === undefined);
  check("its territory check still reads as locations only", !/transit/.test(a.compliance.checks.find((c) => c.id === "C002")!.detail));
  check("its ontology is still the property one", !!a.ontology?.entities.some((e) => e.key === "building") && !a.ontology?.entities.some((e) => e.key === "transit"));

  console.log("=== No model ===");
  for (const file of ["lib/underwriting-workbench/stq/cargo.ts", "lib/underwriting-workbench/intake/cargo-declaration.ts"]) {
    check(`${file} calls no model`, !/from ["'][^"']*(llm|agents\/run|provider)/.test(fs.readFileSync(file, "utf8")));
  }

  console.log(failures === 0 ? "\nAll marine cargo checks passed." : `\n${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
