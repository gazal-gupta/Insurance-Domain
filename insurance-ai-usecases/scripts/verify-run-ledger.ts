/**
 * The transaction record's contract.
 *
 *   npm run verify:run-ledger
 *
 * A run is the unit an auditor backtracks: which submission, what was decided,
 * which step decided it, on what evidence, what it cost, and which model saw
 * what. These checks assert that a run can actually answer those questions —
 * and, just as importantly, that a run which was never saved says so instead of
 * presenting itself as a record.
 *
 * Runs with no database and no model, which is where the temptations are: an
 * empty ledger wants to look populated, and a computed sample wants to look
 * permanent.
 */

import "./_load-env";
import { GET as ledgerGet } from "../app/api/underwriting-workbench/stq/ledger/route";
import { GET as runGet } from "../app/api/underwriting-workbench/stq/run-view/[id]/route";
import { GET as whatIfGet, POST as whatIfPost } from "../app/api/underwriting-workbench/stq/runs/[id]/what-if/route";
import { NextRequest } from "next/server";

let failures = 0;

function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

interface Step {
  seq: number;
  label: string;
  kind: string;
  status: string;
  purpose: string;
  trigger: string;
  rationale: string;
  note: string | null;
  decisions: { statement: string; basis: string }[];
  inputs: unknown[];
  outputs: unknown[];
  modelCalls: number;
}

async function main(): Promise<void> {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    console.log("These checks assert the no-database contract; unset NEXT_PUBLIC_SUPABASE_URL to run them.");
    process.exit(0);
  }

  console.log("=== The ledger is empty, and says why ===");
  const lres = await ledgerGet(new NextRequest("http://localhost/api/underwriting-workbench/stq/ledger"));
  const ledger = (await lres.json()) as {
    databaseConfigured: boolean;
    rows: unknown[];
    real: { runs: number; avgReductionPct: number | null };
    synthetic: { runs: number };
    unavailable?: string;
  };
  check("responds without a database", lres.status === 200);
  check("reports the database as unconfigured", ledger.databaseConfigured === false);
  check("returns no rows", ledger.rows.length === 0);
  check("states why there is nothing to show", Boolean(ledger.unavailable));
  // An empty ledger reporting a saving would be inventing one.
  check("invents no average from an empty set", ledger.real.avgReductionPct === null);
  check("real and synthetic are totalled separately",
    ledger.real.runs === 0 && ledger.synthetic.runs === 0);

  console.log("\n=== A computed run does not pose as a record ===");
  const rres = await runGet(new Request("http://localhost"), { params: { id: "sample" } });
  const body = (await rres.json()) as {
    run: {
      source: string;
      synthetic: boolean;
      audit: unknown[];
      auditNote: string;
      kpis: Record<string, unknown>;
      dossier: {
        completeness: string;
        stepsNotRun: { step: string; reason: string }[];
        provenanceNotes: string[];
        validation: { findings: { rule_id: string; rule_text: string; status: string }[] };
        compliance: { incomplete: boolean; checks: { id: string; description: string; status: string; limitations: string[] }[] };
        processMap: { steps: Step[]; deterministicSteps: number; modelSteps: number; totalSteps: number };
        stateHistory: { to: string; reason: string }[];
      };
    };
  };
  check("the sample run is produced", rres.status === 200);
  const run = body.run;
  check("it is marked as computed, not saved", run.source === "live-sample", run.source);
  check("it is marked synthetic", run.synthetic === true);
  check("it carries no audit trail", run.audit.length === 0);
  check("it says why it has none, and that it will not persist",
    /not saved/i.test(run.auditNote) && /audit trail/i.test(run.auditNote));

  const d = run.dossier;

  console.log("\n=== A partial dossier declares itself partial ===");
  // With no model configured the assessment cannot run. The dossier must carry
  // that on itself: a risk nobody priced must not read as one assessed and
  // found unremarkable.
  // Asserted against the real value rather than "not complete": the field is
  // "full" | "deterministic_only", so a check written against a literal that is
  // never produced passes whatever the code does. That is how the run detail
  // page ended up showing the partial banner on a full dossier.
  check("completeness is deterministic_only with no model", d.completeness === "deterministic_only",
    d.completeness);
  check("the steps that did not run are listed", d.stepsNotRun.length > 0, `${d.stepsNotRun.length}`);
  check("each states a reason", d.stepsNotRun.every((s) => s.reason.trim().length > 0));
  check("what is not real is listed on the artefact", d.provenanceNotes.length > 0,
    `${d.provenanceNotes.length} note(s)`);

  console.log("\n=== Every step explains itself ===");
  const steps = d.processMap.steps;
  check("the process map has a step per pipeline stage", steps.length === d.processMap.totalSteps,
    `${steps.length}`);
  check("every step states its purpose", steps.every((s) => s.purpose.trim().length > 0));
  check("every step states what triggered it", steps.every((s) => s.trigger.trim().length > 0));
  // The defensibility argument. Without it the map shows what happened but not
  // why anyone should accept it.
  check("every step records why it is code or a model", steps.every((s) => s.rationale.trim().length > 0));
  check("a skipped step says why it was skipped",
    steps.filter((s) => s.status === "skipped").every((s) => Boolean(s.note)));
  check("a step that ran recorded its inputs and outputs",
    steps.filter((s) => s.status !== "skipped").every((s) => s.inputs.length > 0 || s.outputs.length > 0));

  console.log("\n=== The reproducible decisions stayed in code ===");
  // The rule that shapes the whole build. If this inverts, something that must
  // be reproducible has been handed to a model.
  check("more steps are deterministic than model-driven",
    d.processMap.deterministicSteps > d.processMap.modelSteps,
    `${d.processMap.deterministicSteps} code vs ${d.processMap.modelSteps} model`);
  check("no model call was made with no model configured",
    steps.every((s) => s.modelCalls === 0));

  console.log("\n=== Findings are actionable, not codes ===");
  const failing = d.validation.findings.filter((f) => f.status === "fail");
  check("the pack's seeded defects were found", failing.length > 0, `${failing.length} failing`);
  check("every finding carries its rule's full text, not just the code",
    d.validation.findings.every((f) => f.rule_text.trim().length > f.rule_id.length + 5));

  console.log("\n=== A check that did not run is not a pass ===");
  const notRun = d.compliance.checks.filter((c) => c.status === "NOT_RUN");
  check("a check that could not run reports NOT_RUN", notRun.length > 0,
    notRun.map((c) => c.id).join(", ") || "none");
  check("the result is marked incomplete rather than passing", d.compliance.incomplete === true);
  check("every check states what it does not cover",
    d.compliance.checks.every((c) => c.limitations.length > 0));

  console.log("\n=== The plain-English overview is derived, not written ===");
  const n = (run as unknown as { narrative: {
    headline: string;
    agents: { seq: number; actor: string; kind: string; status: string; found: string | null; durationMs: number }[];
    nextAction: string;
    blockers: string[];
    limits: string[];
    tally: Record<string, number>;
  } }).narrative;
  check("a narrative is produced", Boolean(n));
  check("it names the insured or the reference", /Ossington Food Ingredients|UK-PROP-2026-14/.test(n.headline), n.headline);
  // It is composed from the position actually reached, so a different run must
  // read differently. A hand-written summary would be the one part of this
  // workbench able to describe a run that never happened.
  // The live sample is pack D, which triages AMBER: the headline must say an
  // underwriter is needed without escalating it to a senior one.
  check("the headline reflects the band this run reached",
    n.headline.includes("underwriter's eye") && !n.headline.includes("senior underwriter"), n.headline);
  check("the headline reflects the findings this run raised",
    /critical problem/.test(n.headline), n.headline);
  check("there is a line per step", n.agents.length === d.processMap.steps.length,
    `${n.agents.length} vs ${d.processMap.steps.length}`);
  check("every step that ran says what it concluded",
    n.agents.filter((a) => a.status !== "skipped").every((a) => (a.found ?? "").trim().length > 0),
    n.agents.filter((a) => a.status !== "skipped" && !(a.found ?? "").trim()).map((a) => a.actor).join(", "));
  // Non-negotiable 2, and this is the last place a code should surface: a step
  // decision statement is written for the process map, where the rule's full
  // text sits beside it. In a summary for someone outside the team it is noise.
  const bareCoded = n.agents.filter((a) => /^[A-Z]{1,2}\d{3}\b/.test((a.found ?? "").trim()));
  check("no line is a bare rule code", bareCoded.length === 0,
    bareCoded.map((a) => a.found).join(" | ") || "none");
  check("the blockers are the things that actually stop a quote", n.blockers.length > 0,
    `${n.blockers.length}`);
  check("a critical validation failure is named as a blocker",
    n.blockers.some((b) => /total sum insured/i.test(b)), n.blockers.join(" | ").slice(0, 160));
  // A check that did not run is not a pass, and the summary has to say so too.
  check("a compliance check that could not run is named as a blocker",
    n.blockers.some((b) => /not a pass|could not run/i.test(b)));
  check("it says what to do next", n.nextAction.trim().length > 0, n.nextAction);
  check("it states what the run does not establish", n.limits.length > 0, `${n.limits.length}`);
  check("more steps are reported as code than as model",
    n.tally.decidedInCode > n.tally.decidedByModel,
    `${n.tally.decidedInCode} vs ${n.tally.decidedByModel}`);

  console.log("\n=== The cost figures carry their basis ===");
  check("the baseline is flagged as an assumption", run.kpis.baselineIsAssumption === true);
  check("machine time was measured", typeof run.kpis.machineSeconds === "number");

  console.log("\n=== Every state transition has a reason ===");
  check("the state history is recorded", d.stateHistory.length > 0, `${d.stateHistory.length}`);
  check("each transition states why it was made",
    d.stateHistory.every((t) => t.reason.trim().length > 0));

  console.log("\n=== What-if, with no database ===");
  // The temptation here is to answer anyway from the sample, which would put a
  // premium on screen with no saved run behind it.
  {
    const res = await whatIfGet(new NextRequest("http://localhost/api/underwriting-workbench/stq/runs/1/what-if"), {
      params: { id: "1" },
    });
    const body = (await res.json()) as { scenarios?: unknown[]; notAnswerable?: unknown[]; unavailable?: string };
    check("no scenarios are offered against a run that is not there", (body.scenarios ?? []).length === 0);
    check("the reason is stated rather than the panel sitting empty",
      (body.unavailable ?? "").length > 20, body.unavailable ?? "none");
    // Named even here: the levers this rating cannot answer for do not depend
    // on a database, and somebody reading the panel should see them first.
    check("the levers it cannot answer for are still named", (body.notAnswerable ?? []).length >= 3);

    const post = await whatIfPost(
      new NextRequest("http://localhost/api/underwriting-workbench/stq/runs/1/what-if", {
        method: "POST",
        body: JSON.stringify({ scenario: { key: "x", label: "x", changes: [{ dimension: "loss_history", score: 90, assumption: "clean" }] } }),
      }),
      { params: { id: "1" } }
    );
    const postBody = (await post.json()) as { error?: string };
    check("a what-if with nothing to vary is refused, not answered", post.status === 503, String(post.status));
    check("the refusal says why", /database|saved run/i.test(postBody.error ?? ""), postBody.error ?? "");
  }

  console.log(`\n${failures === 0 ? "A run can be backtracked, and one that was never saved says so." : `${failures} check(s) FAILED.`}`);
  process.exit(failures === 0 ? 0 : 1);
}

void main();
