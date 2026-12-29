/**
 * Watching a run, and the turnaround it reports.
 *
 *   npm run verify:run-stream
 *
 * The claim this screen makes is about time, so the numbers have to hold up.
 * The one that matters most is the last section: **the turnaround a viewer
 * watches is the same measurement the saved record keeps.** Both come from the
 * process recorder, and a second stopwatch in the stream would drift the first
 * time somebody moved one — silently, and in the direction of whichever number
 * was quoted more often.
 *
 * Runs with no model and no database, so the only claim it can make is about
 * the deterministic layers, which is the claim being checked.
 */

import "./_load-env";
import { POST } from "../app/api/underwriting-workbench/stq/process/route";
import { NextRequest } from "next/server";

let failures = 0;

function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

interface Ev {
  type: string;
  [k: string]: unknown;
}

async function collect(): Promise<Ev[]> {
  const res = await POST(
    new NextRequest("http://localhost/api/underwriting-workbench/stq/process", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sample_pack: "SUB-2026-0001" }),
    })
  );
  if (!res.body) throw new Error(`No stream: ${res.status} ${await res.text()}`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  const events: Ev[] = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (line.trim()) events.push(JSON.parse(line) as Ev);
    }
  }
  if (buffer.trim()) events.push(JSON.parse(buffer) as Ev);
  return events;
}

async function main(): Promise<void> {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    console.log("These checks assert the no-database contract; unset NEXT_PUBLIC_SUPABASE_URL to run them.");
    process.exit(0);
  }

  const events = await collect();
  const steps = events.filter((e) => e.type === "step_recorded") as unknown as {
    seq: number;
    stage: string;
    label: string;
    kind: string;
    status: string;
    durationMs: number;
    elapsedMs: number;
    modelCalls: number;
    note: string | null;
    decisions: { statement: string; basis: string }[];
  }[];
  const startEv = events.find((e) => e.type === "run_start");
  const completeEv = events.find((e) => e.type === "run_complete");
  const finalEv = events.find((e) => e.type === "complete");

  console.log("=== The case id exists before the work does ===");
  check("a run_start is emitted", Boolean(startEv));
  // A run that fails halfway must still be identifiable. If the id only arrived
  // at the end, the runs that most need naming would be the anonymous ones.
  check("it is the first event", events[0]?.type === "run_start", events[0]?.type ?? "none");
  check("it carries the case id", typeof startEv?.submissionRef === "string",
    String(startEv?.submissionRef));
  check("it carries a distinct run id", typeof startEv?.runId === "string" &&
    startEv.runId !== startEv.submissionRef);
  check("it states how many documents came in", typeof startEv?.documentCount === "number",
    String(startEv?.documentCount));

  console.log("\n=== Every step reports its own turnaround ===");
  check("steps were streamed", steps.length > 0, `${steps.length}`);
  check("every step carries a duration", steps.every((s) => typeof s.durationMs === "number"));
  check("every step carries the running total", steps.every((s) => typeof s.elapsedMs === "number"));
  check("every step says whether it was code or a model",
    steps.every((s) => s.kind === "deterministic" || s.kind === "model" || s.kind === "mixed"));
  check("sequence numbers are in order",
    steps.every((s, i) => s.seq === i + 1), steps.map((s) => s.seq).join(","));

  console.log("\n=== What a step reports is readable without a rule book ===");
  // Non-negotiable 2. These statements are rendered live, on the process map
  // and in the plain-English overview, and "C001 NOT_RUN" is actionable on
  // none of them. Checked here because the live runner is where it surfaced.
  const decisions = steps.flatMap((s) => s.decisions ?? []);
  check("steps report what they decided", decisions.length > 0, `${decisions.length}`);
  const bare = decisions.filter((d) => /^[A-Z]{1,2}\d{3}\b/.test(d.statement.trim()));
  check("no decision statement is a bare rule code", bare.length === 0,
    bare.map((d) => d.statement).join(" | ") || "none");
  check("every decision states its basis", decisions.every((d) => d.basis.trim().length > 0));

  console.log("\n=== The clock only moves forwards ===");
  // A running total that went backwards would be two clocks, not one.
  let monotonic = true;
  for (let i = 1; i < steps.length; i += 1) {
    if (steps[i].elapsedMs < steps[i - 1].elapsedMs) monotonic = false;
  }
  check("the running total never decreases", monotonic);
  check("no step claims to have taken longer than the run so far",
    steps.every((s) => s.durationMs <= s.elapsedMs + 1));

  console.log("\n=== The run reports its overall turnaround ===");
  check("a run_complete is emitted", Boolean(completeEv));
  check("it reports the total", typeof completeEv?.totalMs === "number", `${completeEv?.totalMs}ms`);
  check("the total is at least the last step's elapsed time",
    (completeEv?.totalMs as number) >= (steps[steps.length - 1]?.elapsedMs ?? 0));
  // Wall clock below the sum of steps is what parallelism bought. Above it is
  // time spent somewhere nobody is measuring, which is worth knowing.
  check("the parallel saving is the difference between the sum and the clock",
    (completeEv?.parallelSavingMs as number) ===
      Math.max(0, (completeEv?.sumOfStepMs as number) - (completeEv?.totalMs as number)),
    `sum ${completeEv?.sumOfStepMs} vs clock ${completeEv?.totalMs}`);
  // With no database there is nothing to open afterwards, and saying so is the
  // difference between a demo and a record.
  check("it reports that nothing was saved", completeEv?.savedRunId === null,
    String(completeEv?.savedRunId));
  check("it names the state the run ended in", typeof completeEv?.state === "string",
    String(completeEv?.state));
  check("run_complete precedes the final payload",
    events.indexOf(completeEv!) < events.indexOf(finalEv!));

  console.log("\n=== What was watched is what was saved ===");
  const saved = (finalEv?.data as { dossier?: { processMap?: { steps?: { seq: number; step: string; durationMs: number; status: string }[] } } })
    ?.dossier?.processMap?.steps;
  check("the run's process map is in the final payload", Array.isArray(saved), `${saved?.length}`);
  if (Array.isArray(saved)) {
    check("the same number of steps was streamed as recorded",
      saved.length === steps.length, `${steps.length} streamed vs ${saved.length} recorded`);
    // The anti-drift guarantee. If this ever fails, there are two stopwatches.
    const mismatched = steps.filter((s, i) =>
      saved[i]?.step !== s.stage ||
      saved[i]?.durationMs !== s.durationMs ||
      saved[i]?.status !== s.status
    );
    check("every streamed turnaround equals the one on the saved record",
      mismatched.length === 0,
      mismatched.map((m) => m.stage).join(", ") || "all match");
  }

  console.log("\n=== A skipped step is still reported ===");
  const skipped = steps.filter((s) => s.status === "skipped");
  check("a step that did not run is streamed rather than omitted", skipped.length > 0,
    skipped.map((s) => s.label).join(", ") || "none");
  check("and it says why", skipped.every((s) => Boolean(s.note)));
  check("no model call was made with no model configured",
    steps.every((s) => s.modelCalls === 0));

  console.log(`\n${failures === 0 ? "The turnaround watched is the turnaround recorded." : `${failures} check(s) FAILED.`}`);
  process.exit(failures === 0 ? 0 : 1);
}

void main();
