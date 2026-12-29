import "./_load-env";

/**
 * Renewal change and the figures behind the charts: sites are matched and
 * classified correctly, last year's schedule is never priced as this year's,
 * the expiring policy is read, and a figure the pack does not state is not
 * shown as zero.
 *
 *   npm run verify:renewal
 */

import { readFileSync } from "node:fs";
import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { loadSamplePackFiles } from "@/lib/underwriting-workbench/stq/sample-pack";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}
const run = async (ref: string, rename?: (n: string) => string) => {
  const files = (await loadSamplePackFiles(ref)).map((f) => ({ ...f, fileName: rename ? rename(f.fileName) : f.fileName }));
  return (await runStqPipeline({ lineId: "property", files, submissionRef: ref })).dossier;
};

async function main() {
  console.log("=== D: a renewal with real movement ===");
  const d = await run("SUB-2026-0104");
  const r = d.renewal!;
  check("the comparison is available", r.available);
  check("a site not on last year's schedule is new", r.sites.some((s) => s.ref === "OF10B" && s.status === "new"));
  check("a site that has gone is removed, and kept in the list", r.sites.some((s) => s.ref === "OF11" && s.status === "removed" && s.current == null));
  check("totals are the sums of the matched rows", r.totals.current === r.sites.reduce((t, s) => t + (s.current ?? 0), 0) && r.totals.prior === r.sites.reduce((t, s) => t + (s.prior ?? 0), 0));
  check("this year's total equals the schedule being priced", r.totals.current === d.exposure.totalTiv, `${r.totals.current} vs ${d.exposure.totalTiv}`);
  check("the expiring property damage limit is read from the policy schedule", r.policy.expiringPd === 268_400_000, String(r.policy.expiringPd));
  check("the expiring BI sum insured is read, not the section title", r.policy.expiringBi === 42_136_000, String(r.policy.expiringBi));
  check("every new or removed site is flagged", r.sites.filter((s) => s.status === "new" || s.status === "removed").every((s) => s.flagged));
  check("headlines name what to ask about", r.headlines.some((h) => /OF10B/.test(h)) && r.headlines.some((h) => /OF11/.test(h)));

  console.log("=== Last year's schedule is never priced as this year's ===");
  const swapped = await run("SUB-2026-0104", (n) => (/Prior_Year/.test(n) ? "01_Prior_Year_SOV.xlsx" : n));
  check("with the prior-year file sorting first, the current schedule is still the one priced", swapped.exposure.totalTiv === d.exposure.totalTiv && swapped.exposure.locationCount === d.exposure.locationCount, `${swapped.exposure.locationCount} locations`);

  console.log("=== A: a stable renewal ===");
  const a = await run("SUB-2026-0101");
  check("no site is new or removed", a.renewal!.counts.new === 0 && a.renewal!.counts.removed === 0);
  check("no claims in the last year, with the window stated", a.renewal!.claimsSinceRenewal.count === 0 && a.renewal!.claimsSinceRenewal.windowFrom != null);

  console.log("=== A pack with no prior year ===");
  const f = await run("SUB-2026-0002");
  check("the comparison says why it is unavailable", !f.renewal!.available && /prior-year/.test(f.renewal!.unavailableReason ?? ""));
  check("an expiring limit nobody stated is null, not zero", f.renewal!.policy.expiringPd === null);

  console.log("=== The accounts, for the charts ===");
  check("last year's turnover is taken as stated when the accounts state it", d.financialSummary!.revenue.prior === 84_700_000 && !d.financialSummary!.revenue.priorDerived);
  check("and marked as derived when only a growth rate is given", f.financialSummary!.revenue.priorDerived === true);
  check("requested BI is a sum insured, comparable with the expiring one", r.policy.requestedBi === 45_800_000, String(r.policy.requestedBi));
  check("every figure carries its source line", d.financialSummary!.figures.every((x) => x.source.includes("Financial")));

  for (const file of ["lib/underwriting-workbench/stq/renewal.ts", "lib/underwriting-workbench/stq/financial-summary.ts"]) {
    check(`${file.split("/").pop()} calls no model`, !/runAgent|callLlm|underwriting-workbench\/llm/.test(readFileSync(file, "utf8")));
  }
  console.log(failures === 0 ? "\nWhat changed from last year is arithmetic, and says what it could not compare." : `\n${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
