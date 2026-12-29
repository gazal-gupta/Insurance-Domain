import "./_load-env";

/**
 * "Where is this submission?" must be answered from the record.
 *
 * The questions this handles — a submission's status, which step did not run,
 * what is with the broker — are facts in rows. The reason they are not put to
 * a model is that a fabricated status reads exactly like a real one and is
 * acted on rather than checked, which is the same argument that keeps scores
 * and prices deterministic.
 *
 * So these checks are mostly about what it must NOT do: invent a state, answer
 * about a submission that is not there, or produce something confident for a
 * question outside its set.
 */

import { ask, type AskRow } from "@/lib/underwriting-workbench/stq/ask";

let failures = 0;
function check(label: string, ok: boolean, detail?: string): void {
  if (!ok) failures += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
}
function section(title: string): void {
  console.log(`\n=== ${title} ===`);
}

function row(over: Partial<AskRow> & { id: number }): AskRow {
  return {
    created_at: new Date("2026-09-17T09:00:00Z").toISOString(),
    submission_ref: null,
    product_line: "property",
    state: "DOSSIER_READY",
    validation_verdict: "Complete",
    data_quality_score: 90,
    complexity_score: 20,
    triage_band: "GREEN",
    appetite_decision: null,
    composite_score: null,
    quote_status: null,
    total_machine_ms: 1000,
    agent_calls: 1,
    human_touchpoints: 0,
    ai_assisted_minutes: null,
    baseline_manual_minutes: null,
    baseline_is_assumption: true,
    reduction_pct: null,
    submission_to_triage_ms: null,
    accelerated_path: false,
    is_synthetic: true,
    supersedes_run_id: null,
    suggested_premium_expected: null,
    dossier: null,
    ...over,
  } as AskRow;
}

const BOOK: AskRow[] = [
  row({
    id: 1,
    submission_ref: "UK-PROP-2026-01",
    state: "AWAITING_BROKER",
    validation_verdict: "Needs human review",
    triage_band: "RED",
  }),
  row({
    id: 2,
    submission_ref: "UK-PROP-2026-02",
    state: "QUOTED",
    appetite_decision: "Accept",
    suggested_premium_expected: 13903,
  }),
  row({
    id: 3,
    submission_ref: "UK-PROP-2026-03",
    state: "DOSSIER_READY",
    triage_band: "AMBER",
    dossier: {
      stepsNotRun: [{ step: "appetite_and_pricing", reason: 'Groq 404: {"error":{"message":"The model does not exist"}}' }],
    } as unknown as AskRow["dossier"],
  }),
  // The second run of -01, newer. "Where is it" must read this one.
  row({
    id: 4,
    submission_ref: "UK-PROP-2026-01",
    created_at: new Date("2026-09-17T14:00:00Z").toISOString(),
    state: "UW_APPROVED",
    validation_verdict: "Complete",
    triage_band: "AMBER",
    appetite_decision: "Refer",
    suggested_premium_expected: 103799,
  }),
];

function main(): void {
  section("A named submission is reported from its most recent run");
  {
    const a = ask("where is UK-PROP-2026-01?", BOOK);
    // Both runs are kept on purpose; the answer must be the current position,
    // not whichever row happened to come first.
    check("it reads the newer of the two runs", /approved|UW_APPROVED/i.test(a.answer), a.answer);
    check("it says the submission has more than one run", /2 runs/.test(a.answer), a.answer);
    check("it cites the runs it read", a.runs.length === 2, `${a.runs.length}`);
    check("it states the basis", /Read from 4 saved run/.test(a.basis), a.basis);
    check("it is not marked unanswered", !a.unanswered);
  }

  section("A reference that is not in the ledger is refused, not guessed");
  {
    const a = ask("what is the status of UK-PROP-2026-99?", BOOK);
    check("it says nothing carries that reference", /Nothing in the ledger carries/.test(a.answer), a.answer);
    check("it is marked unanswered", a.unanswered);
    check("it invents no state", !/QUOTED|AWAITING|approved|declined/i.test(a.answer), a.answer);
    check("it cites no runs", a.runs.length === 0);
  }

  section("Which step did not run");
  {
    const a = ask("which agent failed?", BOOK);
    check("it names the step in words, not its identifier",
      /Appetite and pricing/.test(a.answer) && !/appetite_and_pricing/.test(a.answer), a.answer);
    // The provider's message is on the record; it is not a sentence for a
    // screen, and the same rule applies wherever it would be shown.
    check("no provider error text reaches the answer", !/groq|404|\{/i.test(a.answer), a.answer);
    check("it reports how many runs are affected", /1 run\(s\)/.test(a.answer), a.answer);
  }

  section("With the broker, and waiting on an underwriter");
  {
    const broker = ask("what is with the broker?", BOOK);
    check("only AWAITING_BROKER rows are counted", /1 submission\(s\) are with the broker/.test(broker.answer), broker.answer);
    check("it names them", /UK-PROP-2026-01/.test(broker.answer), broker.answer);

    const waiting = ask("what is waiting for a decision?", BOOK);
    // The Decision Centre's own exclusions: a decided run is finished work and
    // one with the broker is somebody else's turn. Only run 3 qualifies.
    check("a decided run is not counted as waiting", !/UK-PROP-2026-02/.test(waiting.answer), waiting.answer);
    check("a run with the broker is not counted as waiting", !/2026-01/.test(waiting.answer), waiting.answer);
    check("the open one is counted", /UK-PROP-2026-03/.test(waiting.answer), waiting.answer);
    check("the exclusions are stated", /excluded/.test(waiting.basis), waiting.basis);
  }

  section("A price reached is not a quote issued");
  {
    const a = ask("what has been quoted?", BOOK);
    check("issued quotes are counted from the state", /1 quote\(s\) have actually been issued/.test(a.answer), a.answer);
    // Two rows carry a premium; only one was issued. Counting the first as the
    // second is how "quotes issued" becomes "dossiers the machine finished".
    check("prices reached are counted separately", /2 run\(s\) reached an indicative premium/.test(a.answer), a.answer);
    check("the distinction is stated", /not a quote until somebody issued it/.test(a.answer), a.answer);
  }

  section("Real and demo runs are never totalled together");
  {
    const a = ask("how many runs are in the book?", BOOK);
    check("it separates them", /0 real, 4 demo/.test(a.answer), a.answer);
    check("it says they are not combined", /never totalled together/.test(a.answer), a.answer);
  }

  section("Anything outside the set is declined");
  {
    for (const q of [
      "should I write this risk?",
      "what will the loss ratio be next year?",
      "summarise the portfolio strategy",
      "is Harrowgate a good customer?",
    ]) {
      const a = ask(q, BOOK);
      check(`"${q.slice(0, 32)}" is declined`, a.unanswered, a.answer.slice(0, 60));
      // The failure to avoid: a confident sentence about something it did not
      // read. An assistant that always answers trains people to believe it.
      // Whatever the wording, a refusal must name where the answer does live.
      // A bare "I cannot help with that" sends somebody back to the pile of
      // documents the workbench exists to read for them.
      check(`  and it points at where the answer lives`,
        /open the (run|submission)|copilot/i.test(a.answer), a.answer.slice(0, 80));
    }
  }

  section("Critical is a computed band, not a judgement");
  {
    const a = ask("which submissions are critical?", BOOK);
    // RED band or a verdict that already says a human must look — both
    // computed upstream in code. This reports them; it does not decide afresh.
    check("it reports RED or needs-human-review rows", /1 submission\(s\) are RED or need human review/.test(a.answer), a.answer);
    check("it says how many are still undecided", /waiting for a decision|decided or are with the broker/.test(a.answer), a.answer);
    check("the basis defines what critical means", /computed in code, not judged here/.test(a.basis), a.basis);
  }

  section("A question asking for an opinion is refused, whatever words it uses");
  {
    // The danger is a judgement question that happens to contain status words:
    // answering it with a list of RED submissions offers data in the shape of
    // the judgement asked for, which reads as agreement.
    for (const q of [
      "should I write this risk?",
      "would you decline UK-PROP-2026-01?",
      "do you recommend quoting this?",
      "is this a good risk?",
    ]) {
      const a = ask(q, BOOK);
      check(`"${q.slice(0, 30)}" is refused`, a.unanswered, a.answer.slice(0, 50));
      // What must not happen is a *result*: a count of submissions, or named
      // references. A refusal that lists what it can answer is fine — that is
      // signposting, not an answer.
      check(`  it returns no result`,
        !/\d+ submission\(s\)|\d+ run\(s\)|UK-PROP-\d{4}-\d+/.test(a.answer), a.answer.slice(0, 70));
    }
  }

  section("What has just arrived");
  {
    const a = ask("what is new today?", BOOK);
    check("it reports the most recent runs", /most recent run/.test(a.answer), a.answer);
    // Run 4 is the newest by clock, so it must lead.
    check("the newest leads", a.runs[0]?.id === 4, `run ${a.runs[0]?.id}`);
    check("it says a re-run does not replace what it followed", /rather than replacing it/.test(a.answer), a.answer);
    check("the basis says nothing is backdated", /nothing is backdated/.test(a.basis), a.basis);
  }

  section("An empty ledger says so rather than reporting nothing as a result");
  {
    const a = ask("what is waiting for a decision?", []);
    check("it does not claim an empty queue is a finding", /Nothing is waiting/.test(a.answer), a.answer);
    check("the basis says nothing was read", /Read from 0 saved run/.test(a.basis), a.basis);
  }

  console.log(
    `\n${failures === 0 ? "Status questions are answered from the record, and refused when they cannot be." : `${failures} check(s) FAILED.`}`
  );
  process.exit(failures === 0 ? 0 : 1);
}

main();
