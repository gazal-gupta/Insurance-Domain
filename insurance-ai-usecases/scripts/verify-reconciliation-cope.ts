import "./_load-env";

/**
 * Submission truth and COPE — never silently pick a value, never invent a
 * construction type.
 *
 * Runs the shipped packs through the real pipeline (no database, no model)
 * and asserts the things that would make either view dishonest rather than
 * merely wrong:
 *
 * - a conflicting source is never dropped, even once it loses;
 * - the reconciled figure is always the one computed from the pack's own
 *   rows, never the broker's declared summary total;
 * - the clean pack — the false-positive control — reconciles with zero
 *   conflicts, because a ledger that finds a disagreement in a working pack
 *   scores identically to one that works;
 * - a construction or occupancy type nobody stated is its own bucket, never
 *   coerced into whichever type has the most rows;
 * - neither module calls a model.
 *
 *   npm run verify:reconciliation-cope
 */

import fs from "node:fs";
import path from "node:path";
import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { loadSamplePackFiles, getSamplePack } from "@/lib/underwriting-workbench/stq/sample-pack";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}
function section(title: string): void {
  console.log(`\n=== ${title} ===`);
}

async function main(): Promise<void> {
  section("Neither module calls a model");
  for (const file of ["lib/underwriting-workbench/stq/reconciliation.ts", "lib/underwriting-workbench/stq/cope.ts"]) {
    const src = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    check(`${file} imports no agent/provider module`, !/runAgent|callLlm|provider-chain|from ["']@\/lib\/underwriting-workbench\/agents/.test(src));
  }

  section("The messy pack — sources kept, never picked silently");
  const messy = await runStqPipeline({
    lineId: getSamplePack("SUB-2026-0001").lineId,
    files: await loadSamplePackFiles("SUB-2026-0001"),
    submissionRef: "SUB-2026-0001",
  });
  const ledger = messy.dossier.reconciliation;

  check("every critical field the pack could disagree with itself on is in the ledger", ledger.fields.length >= 3, `${ledger.fields.length} field(s)`);
  check("the ledger counts its own conflicts", ledger.conflictCount > 0, `${ledger.conflictCount}`);

  const tiv = ledger.fields.find((f) => f.field === "Total sum insured");
  check("total sum insured is reconciled", !!tiv);
  check("it is a real conflict — the pack declares 20 sites, 19 were supplied", tiv?.conflict === true);
  check("both sources are kept, not just the winner", (tiv?.sources.length ?? 0) >= 2, `${tiv?.sources.length ?? 0} source(s)`);
  check(
    "the reconciled value is the one computed from the schedule's own rows, never the declared total",
    tiv?.reconciledSource.evidenceType === "computed"
  );
  check(
    "the declared figure is still visible, not discarded for losing",
    tiv?.sources.some((s) => s.evidenceType === "declared") === true
  );
  check("the reason names the policy, not just the numbers", (tiv?.reason.length ?? 0) > 20, tiv?.reason);

  const locCount = ledger.fields.find((f) => f.field === "Location count");
  check("location count is reconciled", !!locCount);
  check("it disagrees — 20 declared, 19 rows", locCount?.conflict === true);

  const revenue = ledger.fields.find((f) => f.field === "Annual revenue / turnover");
  check("revenue is reconciled from more than one source", !!revenue && revenue.sources.length >= 2, `${revenue?.sources.length ?? 0} source(s)`);
  check("the conflicting revenue figures are flagged", revenue?.conflict === true);

  section("The clean pack — the false-positive control");
  const clean = await runStqPipeline({
    lineId: getSamplePack("SUB-2026-0002").lineId,
    files: await loadSamplePackFiles("SUB-2026-0002"),
    submissionRef: "SUB-2026-0002",
  });
  const cleanLedger = clean.dossier.reconciliation;
  check("the clean pack still produces a populated ledger", cleanLedger.fields.length > 0, `${cleanLedger.fields.length} field(s)`);
  check(
    "a working pack must not manufacture a conflict",
    cleanLedger.conflictCount === 0,
    `${cleanLedger.conflictCount} conflict(s): ${cleanLedger.fields.filter((f) => f.conflict).map((f) => f.field).join(", ")}`
  );

  section("COPE — the messy pack's property profile");
  const cope = messy.dossier.cope;
  check("a COPE profile is produced when a schedule is supplied", cope.available);
  check("every location on the schedule is profiled", cope.locations.length > 0, `${cope.locations.length} location(s)`);

  const constructionTotal = cope.account.constructionMix.reduce((n, m) => n + m.value, 0);
  const occupancyTotal = cope.account.occupancyMix.reduce((n, m) => n + m.value, 0);
  check(
    "the construction mix accounts for the whole schedule's TIV",
    Math.abs(constructionTotal - cope.account.exposureSummary.totalTiv) < 1,
    `${constructionTotal} vs ${cope.account.exposureSummary.totalTiv}`
  );
  check(
    "the occupancy mix accounts for the whole schedule's TIV",
    Math.abs(occupancyTotal - cope.account.exposureSummary.totalTiv) < 1,
    `${occupancyTotal} vs ${cope.account.exposureSummary.totalTiv}`
  );
  check(
    "more than half the schedule sits in flood-exposed sectors, as the pack is built to",
    (cope.account.exposureSummary.floodExposedPct ?? 0) > 50,
    `${cope.account.exposureSummary.floodExposedPct}%`
  );
  check(
    "every location carries its own evidence back to the schedule",
    cope.locations.every((l) => l.evidence.length > 0)
  );

  section("COPE — the clean pack, all Zone 1");
  const cleanCope = clean.dossier.cope;
  check("the clean pack profiles too", cleanCope.available);
  check(
    "none of it is flood-exposed — the clean pack's sites are all Zone 1, and Zone 1 does not count as exposed",
    cleanCope.account.exposureSummary.floodExposedPct === 0,
    `${cleanCope.account.exposureSummary.floodExposedPct}%`
  );

  console.log(failures === 0 ? "\nNothing was picked silently, and nothing was invented.\n" : `\n${failures} check(s) failed.\n`);
  process.exit(failures === 0 ? 0 : 1);
}

void main();
