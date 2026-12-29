import "./_load-env";

/**
 * "What changed when the engineering report arrived?"
 *
 *   npm run verify:run-diff
 *
 * The ledger keeps both runs of a submission for exactly this question, and
 * the comparison is the screen that answers it. These checks run the shipped
 * pack twice — once without the document the broker held back, once with it —
 * and insist the diff reports what actually moved.
 *
 * That is deliberate rather than convenient: a comparison tested against two
 * hand-written dossiers proves that the arithmetic subtracts, not that it
 * describes a real broker loop. Here the second run is a genuine re-run.
 *
 * No model and no database: both runs come through the deterministic layers.
 */

import { runStqPipeline } from "../lib/underwriting-workbench/stq/pipeline";
import { loadSamplePackFiles } from "../lib/underwriting-workbench/stq/sample-pack";
import { diffRuns, DifferentSubmissionsError, type RunSide } from "../lib/underwriting-workbench/stq/run-diff";

let failures = 0;

function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

async function main(): Promise<void> {
  const withoutReport = await runStqPipeline({
    lineId: "property",
    files: await loadSamplePackFiles("SUB-2026-0001"),
    submissionRef: "SUB-2026-0001",
  });
  const withReport = await runStqPipeline({
    lineId: "property",
    files: await loadSamplePackFiles("SUB-2026-0001", { includeLateArrival: true }),
    submissionRef: "SUB-2026-0001",
  });

  const first: RunSide = {
    id: 1,
    createdAt: "2026-09-01T09:00:00.000Z",
    state: withoutReport.dossier.state,
    dossier: withoutReport.dossier,
  };
  const second: RunSide = {
    id: 2,
    createdAt: "2026-09-03T14:30:00.000Z",
    state: withReport.dossier.state,
    dossier: withReport.dossier,
  };

  console.log("\n=== The broker loop, as a comparison ===");
  {
    const d = diffRuns(first, second);
    check("both runs are recognised as one submission", d.submissionRef === "SUB-2026-0001");
    check("the older run is the older one", d.older.id === 1 && d.newer.id === 2);
    check("the broker's turnaround is reported", d.hoursBetween === 53.5, `${d.hoursBetween}`);
    check("the engineering report shows as arriving",
      d.documentsAdded.some((f) => /engineer|survey|report/i.test(f)),
      d.documentsAdded.join(", ") || "none");
    check("at least one finding clears", d.findingsResolved.length >= 1,
      d.findingsResolved.map((f) => f.rule_id).join(", ") || "none");
    check("a cleared finding is named in full, not by its code",
      d.findingsResolved.every((f) => f.rule_text.length > 20));
    // The one an underwriter actually reads: what is still wrong after the
    // broker replied.
    check("findings that survive the re-run are listed separately",
      d.findingsPersisting.length >= 1, d.findingsPersisting.map((f) => f.rule_id).join(", ") || "none");
    check("no finding appears in two lists at once",
      d.findingsResolved.every((r) => !d.findingsPersisting.some((p) => p.rule_id === r.rule_id)));
    check("the headline says something happened", d.headline.length >= 1 && !/Nothing material/.test(d.headline[0]),
      d.headline[0]);
  }

  console.log("\n=== Order of the arguments does not change the story ===");
  {
    const forward = diffRuns(first, second);
    const backward = diffRuns(second, first);
    check("the clock decides which run is newer, not the call",
      backward.older.id === 1 && backward.newer.id === 2);
    check("the same comparison comes out either way",
      JSON.stringify(forward) === JSON.stringify(backward));
  }

  console.log("\n=== Absent is not zero ===");
  {
    // Neither run reached an appetite position without a model, so there is no
    // composite to compare. Reporting that as a fall to zero would invent a
    // deterioration that never happened.
    const d = diffRuns(first, second);
    check("a score neither run established is reported as not established",
      d.composite.notEstablished != null && d.composite.changed === false, JSON.stringify(d.composite));
    check("the reason names which run was missing it",
      /either run|earlier run|later run/.test(d.composite.notEstablished ?? ""), d.composite.notEstablished ?? "");
    check("an absent premium is not a premium of zero",
      d.premium.before === null || d.premium.after === null ? d.premium.changed === false : true);
    check("the headline does not claim a price movement that cannot be computed",
      !d.headline.some((h) => /premium/i.test(h) && /£0/.test(h)));
  }

  console.log("\n=== Two submissions are not comparable ===");
  {
    const other = await runStqPipeline({
      lineId: "property",
      files: await loadSamplePackFiles("SUB-2026-0002"),
      submissionRef: "SUB-2026-0002",
    });
    let refused = false;
    let message = "";
    try {
      diffRuns(first, { id: 9, createdAt: "2026-09-04T09:00:00.000Z", state: other.dossier.state, dossier: other.dossier });
    } catch (err) {
      refused = err instanceof DifferentSubmissionsError;
      message = err instanceof Error ? err.message : String(err);
    }
    check("a comparison across submissions is refused", refused);
    check("the refusal says why", /different submissions/i.test(message), message);
  }

  console.log("\n=== A run compared with itself ===");
  {
    const d = diffRuns(first, { ...first, id: 3, createdAt: "2026-09-02T09:00:00.000Z" });
    check("nothing is reported as having changed",
      d.findingsResolved.length === 0 && d.findingsNew.length === 0 && d.documentsAdded.length === 0);
    check("the headline says so rather than reaching for something",
      /Nothing material changed/.test(d.headline[0]), d.headline[0]);
  }

  console.log(`\n${failures === 0 ? "A re-run can be compared with the run it replaced." : `${failures} check(s) FAILED.`}`);
  process.exit(failures === 0 ? 0 : 1);
}

void main();
