import "./_load-env";

/**
 * The book view: every workflow state belongs to exactly one stage.
 *
 *   npm run verify:book-view
 *
 * A state that no stage claims would vanish from every tab except "All" and
 * nobody would know it had. No model, database or server.
 */

import { STQ_STATES } from "@/lib/underwriting-workbench/stq/types";
import { STAGES, stageOf, unplacedStates, bookRowFromRun, stageCounts, isOverridden } from "@/lib/underwriting-workbench/stq/book";
import { stateLabel } from "@/lib/underwriting-workbench/stq/state";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

console.log("=== Every state has a stage ===");
check("no declared state is left out of every stage", unplacedStates().length === 0, unplacedStates().join(",") || "none");
const claimed = STAGES.flatMap((s) => s.states);
check("no state is claimed by two stages", new Set(claimed).size === claimed.length);
check("no stage claims a state the workflow does not declare", claimed.every((s) => (STQ_STATES as readonly string[]).includes(s)));
check("an unknown state maps to no stage rather than a guess", stageOf("SOMETHING_OLD") === null && stageOf(null) === null);

console.log("\n=== The groupings say what an underwriter means ===");
check("waiting on the broker is its own stage", stageOf("AWAITING_BROKER")?.key === "awaiting_broker" && stageOf("INCOMPLETE")?.key === "awaiting_broker");
check("a decision against the recommendation is still approved, not hidden", stageOf("UW_OVERRIDE")?.key === "approved");
check("a quote ready to issue is not yet quoted", stageOf("QUOTE_READY")?.key === "approved" && stageOf("QUOTED")?.key === "quoted");
check("a referral is work waiting for a person", stageOf("REFERRED")?.key === "ready_for_review");

console.log("\n=== The row ===");
const row = bookRowFromRun(
  {
    id: 7, created_at: "2026-09-30T13:03:00Z", submission_ref: "UK-PROP-2026-07", product_line: "property", state: "AWAITING_BROKER",
    triage_band: "AMBER", is_synthetic: true, supersedes_run_id: 3,
    exec: { insured: "Test Insured Ltd", broker: "Northstar", effectiveDate: "01 Nov 2026", quoteDeadline: "05 Oct 2026", totalInsuredValue: 130_000_000 },
  },
  stateLabel
);
check("a row carries insured, broker, sum insured and dates", row.insured === "Test Insured Ltd" && row.broker === "Northstar" && row.sumInsured === 130_000_000 && row.deadline === "05 Oct 2026");
check("a sample run says so", row.synthetic);
check("a re-run says so", row.isRerun);
const bare = bookRowFromRun({ id: 8, created_at: "2026-09-30T13:03:00Z", submission_ref: null, product_line: "cyber", state: "RECEIVED", triage_band: null, is_synthetic: null, supersedes_run_id: null, exec: null }, stateLabel);
check("a run with no dossier keeps nulls, not zeros", bare.sumInsured === null && bare.insured === null && bare.band === null);
check("an untriaged run has no band", bare.band === null);
const counts = stageCounts([row, bare]);
check("counts add up to the rows", counts.all === 2 && counts.awaiting_broker === 1 && counts.in_progress === 1);

console.log("=== Overridden submissions are marked ===");
const base = { created_at: "2026-09-30T13:03:00Z", submission_ref: "UK-PROP-2026-09", product_line: "property", triage_band: "AMBER", is_synthetic: false, supersedes_run_id: 7, exec: null };
const valueOv = bookRowFromRun({ ...base, id: 9, state: "DOSSIER_READY", ovr: [{ label: "Sum insured", by: "A. Underwriter" }] }, stateLabel);
check("a run with an overridden value is marked, with what and who", valueOv.overriddenFields.length === 1 && valueOv.overriddenFields[0].by === "A. Underwriter" && isOverridden(valueOv));
const decisionOv = bookRowFromRun({ ...base, id: 10, state: "UW_OVERRIDE" }, stateLabel);
check("a decision against the recommendation is marked", decisionOv.decisionOverridden && isOverridden(decisionOv));
check("a run saved before overrides existed is not marked", bare.overriddenFields.length === 0 && !isOverridden(bare));
check("an approval in line with the workbench is not marked", !isOverridden(bookRowFromRun({ ...base, id: 11, state: "UW_APPROVED", ovr: [] }, stateLabel)));

console.log(failures === 0 ? "\nEvery submission lands in exactly one stage." : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
