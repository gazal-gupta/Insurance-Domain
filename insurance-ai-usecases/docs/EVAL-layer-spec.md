# Evaluation & observability layer (UC1–UC5)

**Status:** complete. All five use cases wired, dashboard at `/eval`, CI workflow in place.
`npm run verify:eval` — 24/24.

Four workbenches, four notions of a gold case: UC3 keeps them in a table, UC4 in its
`LineConfig` demo scenarios, UC5 in a JSON file, UC1 in fixtures. Each reported pass/fail into
a terminal and forgot. That made the question that actually matters unanswerable once a
workbench is being shown to anyone:

> **Did anything change since yesterday, and what?**

This layer answers it. It does not rewrite any use case's gold set — what they need to share
is a way of being *run* and *compared*, which is all the contract asks for.

---

## The contract

```ts
interface EvalSuite {
  id; label; useCase;
  basis: "authored" | "historical" | "mixed";
  cost: "free" | "model";
  whatFailureMeans: string;
  listCases(): Promise<EvalCase[]>;
  runCase(c): Promise<EvalOutcome>;
}
```

**`basis` is not decoration.** Every aggregate this layer prints is followed by a sentence
derived from it. An authored pass rate is a regression signal; calling it accuracy is how a
number written to exercise code ends up in a client deck six weeks later.

**`cost` keeps the default run free.** Gemini's free tier is ~20 requests/day per model. A
runner that fired every suite by default would exhaust it and then report quota errors dressed
up as evaluation failures. `npm run eval` runs only the deterministic suites; `--all` opts in.

**`whatFailureMeans` makes a red line interpretable.** UC5's failures are code changes because
no model is involved; UC3's are most exposed to model variance. Those two reds warrant
different reactions, and the suite says which.

---

## What it records

`eval_runs` — one row per run: suite, use case, **git sha, provider, model, prompt version**,
counts, duration, tokens, basis.
`eval_results` — one row per case: expected, actual, passed, duration, tokens, whether a
guardrail fired, detail.

Provenance is the point. Without the commit and the model, a historic result attributes to
nothing and drift between two runs is uninterpretable.

## Drift — the reason for storing anything

A pass rate tells you where you are. Drift tells you what moved, which is the only thing that
can be acted on. Four outcomes, all proven to fire in the gate:

| | |
|---|---|
| **regressed** | a case that passed now fails — exit code 2 |
| **fixed** | a case that failed now passes |
| **changed_but_still_passing** | the answer moved without crossing the threshold. Surfaced deliberately: this is how a slow drift goes unnoticed until it crosses |
| no drift | identical outcomes |

Comparison is against the **immediately previous run**, not the last *passing* one. Comparing
against the last green run hides a regression that has been present for three runs — exactly
the situation where drift detection is most needed.

## Failure handling

A case that throws is a **failed case with a reason**, not a missing one. An evaluation that
silently drops the cases that crashed reports a pass rate over the cases that happened to work.

---

## The gap this closed

UC4 recorded "prompt/model versioning is absent from audit rows" as a known gap. An audit row
said which agent ran and what it returned, but not which prompt or model produced it — so a
historic decision could not be reproduced, which is most of what an audit trail is for.

`prompt_version` and `model` are now on **all four** audit tables, and — because a column
nothing writes to is not a closed gap — every runner stamps them. The gate runs a real agent
call through UC5's runner and reads the row back.

## Running it

```
npm run eval                     free suites only
npm run eval -- --all            include the metered suites
npm run eval -- --suite <id>
npm run eval -- --all --limit 2  smoke run against a metered provider
npm run verify:eval              the layer's own gate
```

Exit codes: `0` clean, `1` cases failed, `2` regression against the previous run — so it can
gate a merge.

## The five suites

| Suite | Cost | What it checks |
|---|---|---|
| UC1 Claims | model | STP decision, severity band and fraud risk against what each scenario's own hint asserts |
| UC2 Policy Q&A | model | **Answerability, not correctness** — every registered demo question still gets a grounded, cited answer |
| UC3 Fraud | model | Gold narratives land in the right half of the risk scale |
| UC4 Underwriting | model | Demo scenarios reach their expected appetite decision |
| UC5 Bordereaux | **free** | The deterministic gold set — rule counts, decision, clean-file silence |

Two adapters required a judgement call, and both were made toward saying less:

**UC1** had human hints but no machine-checkable expectation. Only what a hint already asserts is
encoded — `motor-stp` asserts STP, `large-loss` asserts the band. The subrogation scenario's hint
is about liability, which has no single field to check, so it carries no expectation and the suite
excludes it. An expectation reverse-engineered from current output can never fail for the right
reason.

**UC2** has no answer key at all, so the suite does not pretend to check correctness. It checks
that every demo question still gets an answer that is cited, not withheld, and not the
no-information fallback — which catches an empty index, a broken retriever, a provider outage and
a mis-ingested wording, all of which are silent from the outside. The suite's label and
`whatFailureMeans` say this outright.

UC2 also runs as a separate Python service. When it is not up, `listCases` throws and the runner
records a **suite error** — deliberately not "0 of 0 passed", which would report green for a use
case that was never evaluated.

## The dashboard — `/eval`

Pass rate and provenance per suite, a run history strip, the drift feed, and — read from each
workbench's own audit trail — per-agent call count, average latency, tokens and guardrail rate
across every run ever recorded. Deterministic agents write no audit rows, so they are absent by
design and the page says so.

It closes with what the numbers are *not*: every suite is authored, a suite that never ran shows
"never run" rather than a pass, and latency figures mix providers across runs.

## CI

`.github/workflows/eval.yml` runs typecheck, the UK Sanctions List fetch, UC5's reference/ingestion/gold gates
and the free eval suite on every push and PR. The DB-backed gates are **listed in the workflow
with the reason they are excluded** — a workflow that silently skips half the suite when a secret
is absent is worse than one that never claimed to run it. Add the Supabase secrets and they move
in.

## First full run — 2026-08-09

`npm run eval -- --all`, UC4 forced onto Ollama so 10 scenarios could not exhaust the Gemini free
tier and report quota errors as evaluation failures.

| Suite | Result | On |
|---|---|---|
| UC1 Claims | 2/3 — `motor-stp` got STP false, expected true | gemini |
| UC2 Policy Q&A | **suite error** — service not running | — |
| UC3 Fraud | **suite error** — gold table is empty | — |
| UC4 Underwriting | 6/10, 93 minutes | ollama `llama3.2:3b` |
| UC5 Bordereaux | 2/2, 3.5s | none (deterministic) |

**Read the UC4 number carefully.** Four failures on a 3B local model are not an engine regression.
Three of them fired an auto-decline rule or a mandatory-control failure the scenario did not
expect, which is the "small models misapply rules" finding UC4 already recorded — and two of those
are stub lines whose guidelines are illustrative. A Gemini baseline would be a different number,
and the two are not comparable.

**The run found three defects in this layer**, which is what running it for real is for:

1. **A suite with zero cases reported `0 of 0` and read as green.** UC3's gold table is empty, so
   its suite had been silently passing — the exact failure this layer exists to prevent, present
   in the layer itself. An empty case list is now a suite error.
2. **Provenance was being recorded wrong.** The CLI stamped one environment guess onto every
   suite, so UC1 — which calls Gemini directly, with no Ollama path — was recorded as having run
   on Ollama. A provider that is wrong is worse than one that is absent, because it looks
   checkable. Each suite now declares the provider it actually uses.
3. **Drift did not account for a provider change.** The first Gemini run after an Ollama baseline
   would have shown every difference as a regression. The runner now says so before listing them.

## Still to do

- **Historical cases.** Every suite is `authored`. The layer distinguishes authored from
  historical precisely so the first real-outcome set changes what may be claimed — but until one
  exists, no figure here is an accuracy measurement.
- **UC1–UC4 suites have never been run**, because each costs model quota. The dashboard shows
  them as "never run" rather than implying otherwise.
