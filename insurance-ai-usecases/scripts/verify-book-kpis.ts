import "./_load-env";

/**
 * Business KPIs on the Decision Centre: one submission counts once, real and
 * sample are never combined, and absent is never zero.
 *
 *   npm run verify:book-kpis
 */

import { buildBookKpis, TAT_TARGET_DAYS } from "@/lib/underwriting-workbench/stq/book-kpis";
import type { BookRow } from "@/lib/underwriting-workbench/stq/book";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

const NOW = Date.parse("2026-10-07T12:00:00Z");
const day = 86_400_000;
const row = (o: Partial<BookRow>): BookRow => ({
  id: 1, ref: "UK-PROP-2026-01", receivedAt: new Date(NOW - day).toISOString(), insured: "X Ltd", broker: "Northstar", line: "property",
  sumInsured: 10_000_000, inception: null, deadline: null, band: "AMBER", state: "DOSSIER_READY", stage: "ready_for_review", stateLabel: "",
  isRerun: false, synthetic: false, overriddenFields: [], decisionOverridden: false, premium: null, decidedAt: null, ...o,
});
const tileOf = (k: ReturnType<typeof buildBookKpis>, label: string) => k.groups.flatMap((g) => g.tiles).find((t) => t.label === label)!;

console.log("=== Nothing recorded ===");
const empty = buildBookKpis([], NOW);
check("every tile is unavailable, none reads 0", empty.groups.flatMap((g) => g.tiles).every((t) => t.provenance === "unavailable" && t.value == null));

console.log("=== One submission counts once ===");
const rerun = buildBookKpis([
  row({ id: 1, receivedAt: new Date(NOW - 10 * day).toISOString(), sumInsured: 10_000_000 }),
  row({ id: 2, receivedAt: new Date(NOW - 2 * day).toISOString(), sumInsured: 12_000_000, isRerun: true }),
], NOW);
check("pipeline uses the newest run only", tileOf(rerun, "Sum insured in pipeline").value === "£12.0m", String(tileOf(rerun, "Sum insured in pipeline").value));
check("turnaround is measured from first receipt, not the re-run", tileOf(rerun, `Over ${TAT_TARGET_DAYS}-day turnaround`).value === "1");
const rows14 = [row({ id: 1, receivedAt: new Date(NOW - 10 * day).toISOString() })];
check("the turnaround target is the configured one, and the tile says which", tileOf(buildBookKpis(rows14, NOW, 14), "Over 14-day turnaround").value === "0" && tileOf(buildBookKpis(rows14, NOW, 7), "Over 7-day turnaround").value === "1");

console.log("=== Real and sample are never combined ===");
const mixed = buildBookKpis([row({ id: 1, ref: "R1" }), row({ id: 2, ref: "S1", synthetic: true, sumInsured: 99_000_000 })], NOW);
check("with any real submission, only real ones count", mixed.basis === "real" && tileOf(mixed, "Sum insured in pipeline").value === "£10.0m");
check("and the tiles say observed", tileOf(mixed, "Quote rate").provenance === "observed");
const onlySamples = buildBookKpis([row({ synthetic: true })], NOW);
check("with only samples, tiles are marked synthetic", onlySamples.basis === "synthetic" && tileOf(onlySamples, "Quote rate").provenance === "synthetic");

console.log("=== Arithmetic ===");
const priced = buildBookKpis([
  row({ id: 1, ref: "A", premium: 20_000, sumInsured: 10_000_000, state: "QUOTED", decidedAt: new Date(NOW - 0.5 * day).toISOString() }),
  row({ id: 2, ref: "B", premium: 30_000, sumInsured: 10_000_000, state: "DECLINED", decidedAt: new Date(NOW).toISOString(), decisionOverridden: true }),
], NOW);
check("rate per mille is premium per £1,000 sum insured", tileOf(priced, "Average rate").value === "2.50‰", String(tileOf(priced, "Average rate").value));
check("quote rate is quoted ÷ received", tileOf(priced, "Quote rate").value === "50%");
check("override rate is over decisions only", tileOf(priced, "Decision override rate").value === "50%");
check("no decision yet: time to decision is unavailable, not zero", tileOf(rerun, "Average time to decision").value === null);
check("a deadline past is counted overdue", tileOf(buildBookKpis([row({ deadline: "01 Oct 2026" })], NOW), "Quotes overdue").value === "1");

console.log(failures === 0 ? "\nEvery business figure counts each submission once and says what it is over." : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
