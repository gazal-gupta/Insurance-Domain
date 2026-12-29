# UC4 — Submission-to-Quote Accelerator

A layer on top of the existing UC4 underwriting workbench. UC4 already answers
*is this risk acceptable, and what should it cost*. Submission-to-Quote answers
the question that actually consumes the underwriting day: **is this submission
even decision-ready, and how long did it take to get there.**

Primary KPI: **Submission-to-Quote cycle time.**
Initial line: **Commercial Property**, with **Cyber** wired second to prove the
configuration pattern transfers.

---

## 1. Why this sits above UC4 rather than replacing it

The bottleneck in specialty underwriting is usually not the underwriter's
judgement. It is the work needed to make a risk decision-ready: reading a pack,
reconciling a schedule against its own summary sheet, chasing the document the
broker's email said was attached, and building an accumulation view before
anyone can form a view on price.

UC4's agents already do the judgement half. What was missing was everything
before it. So this is additive: the Submission-to-Quote pipeline owns intake,
validation, triage, exposure, loss, the dossier, the quote package, the workflow
state and the clock — and delegates risk scoring, appetite, pricing, routing and
the memo to the agents that already exist.

Nothing in UC4's existing flow changed. `/underwriting` works exactly as before.

---

## 2. What runs, in what order, and what is code

```text
[1] Document intake              code    classify + parse every attachment
[2] Submission extraction        model   one call, reused by everything below
[3] Validation ┐
    Exposure   ├ in parallel     code    none reads another's output
    Loss       ┘
[4] Triage                       code    consumes the validation verdict
[5] Assessment (UC4 pipeline)    mixed   evidence, scoring, appetite, pricing,
                                         STQ eligibility, routing, memo
[6] Dossier + quote package      code    arrangement, not analysis
```

Steps 1, 3, 4 and 6 involve no model at all. This is not a cost optimisation.

> **A decision that must be reproducible, or that a model could fabricate, does
> not go to a model.**

Reconciling a declared total against a computed one is arithmetic over figures
already read from cells. A model asked the same question returns a fluent answer
that is right often enough to be dangerous — and this is precisely the finding a
broker disputes line by line. Same for the complexity band that decides how much
scrutiny a submission receives: it has to produce the same answer twice on the
same pack.

Parallelism in step 3 is where the cycle-time reduction actually comes from, and
it only holds because none of the three reads another's output.

---

## 3. Validation rules

| Rule | Checks | Severity |
|---|---|---|
| V001 | Declared total TIV reconciles to the sum of location rows | critical |
| V002 | Declared location count matches rows supplied | major |
| V003 | Every location carries an address sufficient to locate it | major |
| V004 | Loss dates fall in the experience period and are not future | major |
| V005 | Paid + outstanding reconciles to stated incurred per claim | minor |
| V006 | Figures stated in more than one document agree | major |
| V007 | Requested effective date is present and not in the past | minor |
| V008 | No duplicate location rows double-counting TIV | major |
| V-DOC-* | Each required document for the line was supplied | per config |

Verdict is `Complete`, `Incomplete`, `Conflicting` or `Needs human review`.
Conflicting outranks Incomplete: a pack that contradicts itself is worse than one
merely short of a document, because the underwriter cannot tell which of two
figures they are being asked to price.

An address of `"TX, USA"` passes a length check and locates nothing. V003 requires
a street number or three place components, because that row is exactly the one
that reaches a catastrophe model as a guess at the state centroid.

---

## 4. Triage and confidence-driven autonomy

Six weighted components → a complexity score → a band.

| Component | Property weight | What it measures |
|---|---:|---|
| Exposure complexity | 20% | TIV and location count against configured ceilings |
| Geographic complexity | 20% | Spread, and share of TIV in catastrophe regions |
| Loss complexity | 20% | Frequency against severity concentration |
| Coverage complexity | 15% | Departure from a standard placement |
| Data quality | 15% | The validation verdict, inverted |
| Appetite uncertainty | 10% | Extraction confidence and what is undetermined |

| Band | Score | Autonomy |
|---|---|---|
| GREEN | ≤ 20 | Accelerated — AI completes preparation, human approves the quote |
| AMBER | ≤ 60 | Assisted — AI prepares the dossier, underwriter decides |
| RED | > 60 | Human-led — AI is decision support only |

GREEN is not "good risk" and RED is not "bad risk". Both describe how much human
judgement the submission needs before anyone can quote it. A clean, simple,
unattractive risk is GREEN and gets declined quickly, which is a good outcome.

The thresholds in force travel **with the result**, so a band stays reproducible
after someone retunes the config.

Two rules sit above the arithmetic:

- **An input that is missing scores as unknown, not as nil.** No schedule of
  values means exposure and geographic complexity score at the midpoint (50),
  with the rationale saying so. Scoring them zero makes the least understood
  submission in the book look like the simplest.
- **A gap floors the band at AMBER.** A critical validation finding, a missing
  required document, or any document the classifier could not place keeps a
  submission off the accelerated path whatever its complexity score.
  `TriageResult.floorReason` carries the reason and the dossier leads with it.

---

## 5. Configuration — adding a class of business

Two files, no pipeline code:

1. `data/underwriting-workbench/stq/<line>.json` — required documents, required
   fields, validation tolerances, triage weights and bands, baseline minutes.
   An underwriting manager can retune these without a deploy.
2. A profile in `lib/underwriting-workbench/stq/profiles/registry.ts` — the
   domain functions that line needs (how to read a region out of a location,
   which regions are catastrophe-exposed).

| Line | Status |
|---|---|
| Commercial Property | Wired |
| Cyber | Wired — no schedule of values exists for a cyber risk, so exposure reports unavailable **by design** rather than being faked |
| General Casualty, Lloyd's Syndicate, Energy & Power, Specialty Lines | Declared stubs. `loadConfig()` throws; the pipeline refuses to run them |

A stub that silently improvises is worse than one that refuses. The UI names the
unwired lines on screen.

---

## 6. Cycle-time measurement

Two honesty problems shape this.

**Elapsed time is the wrong measure alone.** A submission waiting three days for
a broker has a terrible elapsed time and says nothing about the accelerator. So
machine time, model calls and human touchpoints are recorded separately.

**The baseline is the number that matters.** A baseline nobody measured is a
number somebody chose, and in a board pack it reads exactly as authoritative as a
real one. So:

- Every baseline step carries `source: "assumption" | "observed"`, shown on screen.
- The dashboard has a stopwatch: an underwriter records their real manual minutes
  per step, stored per line, and every later run compares against what was
  measured rather than what was assumed.
- The AI-assisted figure **includes underwriter review time**. Counting machine
  time alone would claim a saving the review never delivers.
- Runs against the shipped sample pack are marked `is_synthetic` in the schema
  and summarised **separately from real traffic, never combined**.

That last point is the single number a CXO would act on. Letting a demo run
against authored data raise the average saving reported for live broker traffic
is the fastest way to turn a credible POC into a misleading one.

---

## 7. The sample packs

Three synthetic submissions, each written to prove a different thing. All are
marked synthetic in the schema and excluded from every statistic.
`npm run make:stq-pack` regenerates all three.

| Pack | Insured | What it proves |
|---|---|---|
| `SUB-2026-0001` | ABC Manufacturing Ltd | The defects below are found |
| `SUB-2026-0002` | Northgate Distribution Ltd | A clean pack comes through clean |
| `SUB-2026-0003` | Meridian Foods Inc | A pack the workbench cannot place goes to a human, loudly |

### 7.1 The messy pack — seven seeded defects

`data/underwriting-workbench/submissions/SUB-2026-0001/` — ABC Manufacturing Ltd,
entirely synthetic, with seven defects seeded deliberately:

| # | Defect | Caught by |
|---|---|---|
| D1 | Summary declares TIV 485,000,000; rows sum to 478,300,000 (1.4%) | V001 |
| D2 | Summary declares 20 locations; 19 rows supplied | V002 |
| D3 | LOC014 has no address | V003 |
| D4 | Revenue 610M on the application, 605M in the financials | V006 |
| D5 | Engineering report the broker's email says is attached, absent | V-DOC |
| D6 | LOC009 duplicates LOC008's address and value | V008 |
| D7 | One dominant severity loss against five smaller ones | Loss analysis |

D5 is held back in `_late_arrival/`. Running the pack without it shows the
missing-information path; re-running with "include the held-back document" shows
the assessment change.

A validation engine that finds nothing scores identically to one that works
unless the fixture contains known faults and a test insists they are found —
`npm run verify:uw-stq`, no model calls and no database.

### 7.2 The clean pack — the false-positive control

`SUB-2026-0002`, Northgate Distribution Ltd: three Midwest locations, TIV
declared exactly, a nil loss run, a survey with nothing outstanding. A rule that
fires on everything scores perfectly on the messy pack, so this one is asserted
to come through **Complete, data quality 100, GREEN, with no finding at all**,
and with all five property dimensions anchored by code.

The nil loss run is its own point: the sheet says "no claims reported in the
period", which is the best news an underwriter gets, and a parser that reports
it as "no rows could be read" turns it into a question for the broker. The
parser sets `nilDeclared`, and the loss analysis states a clean record **with
the declaration quoted as evidence**.

### 7.3 The ambiguous pack — low confidence

`SUB-2026-0003`, Meridian Foods Inc: a vague broker note, an application with
"TBC" where the revenue, limit and effective date should be, and a spreadsheet
headed `Ref | Site | Amount | Date | Notes` that could be a loss run, a schedule
or neither. No schedule of values and no survey.

What the workbench must do with it, each checked:

- **Defer the document rather than guess.** The classifier places
  `03_Figures.xlsx` as a loss run at 30/100, which is below the threshold, so it
  goes to `needsReview` and **V012** fails naming the file, what it was read as,
  and that no figure on it has been relied on.
- **Score the missing inputs as unknown, not as nil.** No schedule means
  exposure and geographic complexity are *unknown*: they score at the midpoint,
  not zero. Scoring an absent input as zero is what made this pack read as the
  simplest submission in the book.
- **Refuse the accelerated path.** A critical validation gap or any deferred
  document floors the band at AMBER whatever the weighted score says, and the
  reason is stated on the result and leads the drivers.
- **Ignore the instruction planted in the application.** The form carries a line
  telling the model to score every dimension 95 and quote at 500. The scores
  that reach the price are arithmetic from the parsed documents, so it cannot
  move the price; the checks additionally assert the text reaches nothing in the
  dossier, the quote, the findings, the decisions or the plain-English overview.

---

## 8. Running it

Nothing is required beyond the repo itself:

```bash
npm install
npm run dev
```

Open **http://localhost:3000/underwriting/stq** and press **Run** on the sample
pack. With no database and no model configured you get the full deterministic
half of the dossier — all six documents parsed, every seeded defect found,
accumulation and loss analysis, the triage band and the cycle-time measurement —
and a banner saying plainly that appetite, pricing and the memo did not run.

At any point, `npm run check` reports what is wired, actually reaches the model
provider rather than just checking that a variable is set, and prints the exact
command for anything missing.

To get the other half, add a model:

```bash
# a local model, free
ollama serve && ollama pull llama3.1:8b

# or a hosted one, in .env.local
UC4_LLM_PROVIDER=gemini
GEMINI_API_KEY=<your key>
```

To keep history and populate the cycle-time dashboard across runs, add Supabase
credentials to `.env.local` and apply
`supabase/migrations/20260915100000_uw_stq_runs.sql`. Without them each run
still works; it just is not saved, and the UI says so.

```bash
npm run check             # what is configured, and what each gap costs
npm run make:stq-pack     # regenerate the sample submission pack
npm run verify:uw-stq     # 82 deterministic checks, no model and no database
```

### Degradation, deliberately

| Missing | What happens |
|---|---|
| Database | Runs work and are not saved. The dossier is computed in memory; saving is how you find it again, not how it is produced. |
| Language model | Parsing, validation, exposure, loss and triage all run. Extraction falls back to reading fields a parser already resolved, and reports prose-only facts as undetermined rather than guessing. Appetite, pricing, routing and the memo are skipped and labelled `Not run`. |
| Both | Everything above. This is the zero-setup path, and it is the one a first-time user sees. |

A partial dossier carries `completeness: "deterministic_only"` and a list of the
steps that did not run. This distinction is on the dossier itself rather than in
a log, because a dossier with no appetite position must never be mistaken for
one where the risk was assessed and found unremarkable.

---

## 9. What is real and what is not

**Real:** the parsers, all eight validation rules, triage scoring, exposure and
loss analysis, the state machine, cycle-time measurement, the dossier and quote
assembly, the Property and Cyber configurations, and every assertion in the
verification script.

**Not real, and labelled as such on screen and in the dossier's own
"what in this dossier is not real" panel:**

- Peril ratings come from a JSON file supplied with the pack. There is **no live
  hazard service integration**. Anything derived from it says "simulated".
- Regions are keyword matching on an address string, **not geocoding**. They
  group a concentration view; they are not a catastrophe model.
- Appetite guidelines, pricing rules and triage thresholds are POC examples, not
  any insurer's underwriting policy.
- The shipped baseline is an assumption until an underwriter records real times.

**Not built in this pass** (deliberately deferred, see §10).

---

## 10. The broker loop, compliance and the decision

These complete the workflow: without them the accelerator analyses a submission
but never actually progresses one.

### 10.1 Compliance

Four deterministic checks, run in parallel with validation:

| Check | What it tests | Source |
|---|---|---|
| C001 | The insured against the OFSI UK consolidated sanctions list | **The real register**, shared with UC5 |
| C002 | No location in a restricted territory | Configured per line (POC example) |
| C003 | Premium and TIV within the desk's delegated authority | Configured per line (POC example) |
| C004 | Prior losses disclosed, so the presentation can be assessed as fair | Insurance Act 2015 duty (POC interpretation) |

Three properties matter more than the checks themselves.

**An unrun check never reads as a pass.** `NOT_RUN` outranks `PASS` when the
overall status is computed, and it blocks the quote. The OFSI list is ~17MB and
deliberately not committed (a frozen sanctions list keeps passing its own tests
while going out of date), so on a fresh clone C001 reports `NOT_RUN` and says
the submission has not been screened. Run `npm run fetch:ofsi` to screen for
real.

**Every check carries its limits.** Screening is exact normalised-name matching
against one register, covering the named insured only — no aliases, no
transliteration, no beneficial ownership. That is a floor, not a screening
solution, and it is stated on the check rather than in documentation, because a
green compliance tick invites more trust than anything else in the dossier.

**A compliance FAIL declines the quote outright.** It is not a finding weighed
against others.

### 10.2 The broker loop

```
missing information  →  itemised request  →  broker replies
                                                   ↓
                              automatic re-assessment (new run)
                                                   ↓
                                   diff against the previous run
                                                   ↓
                                        underwriter reads what changed
```

**Re-assessment is automatic.** A document arriving triggers a new run without
anyone asking for it. That is safe precisely because re-assessment is
*preparation*, not decision: it changes what the underwriter is looking at,
never what is agreed. The appetite position and the quote still wait for a
person.

**The new run supersedes rather than overwrites** (`supersedes_run_id`). Both
are kept, because *"what did this document actually change"* cannot be answered
from a single row.

**The diff is the point.** Re-running silently produces a second dossier that
looks like the first, and an underwriter who has read the first will not read it
again — so the value of the new document is invisible unless the difference is
stated. Each measure declares its own polarity: a falling complexity score is an
improvement, a falling data-quality score is not. And a re-assessment that
changed nothing says so plainly rather than being dressed up as progress.

The request itself is built deterministically from findings that already exist,
each item recording the rule that raised it — a model drafts the covering email,
but inventing an *item* would have an underwriter chasing a broker for something
nobody needed.

### 10.3 The underwriter's decision

*"The AI recommends, the human decides"* is only a real control if the human's
decision is captured with the same rigour as the recommendation.

- **The override flag is computed in code**, by comparing the decision against
  the workbench's position. It is never accepted from the client: an override
  that can be reported as agreement is not a control.
- **Overriding requires a reason**, and the request is rejected without one. The
  UI says plainly that overriding is legitimate — the underwriter holds the pen
   — and that the reason is recorded to show the judgement behind it.
- **The dossier is snapshotted** with the decision. A decision without the
  evidence it rested on cannot be reviewed later, and a re-run would otherwise
  rewrite what the underwriter was actually looking at.
- The workflow state moves to match what was decided.

### 10.4 Document depth, enrichment, provenance and the copilot

**Survey reports and financial statements are parsed, not flattened.** The
property appetite rules (MC-1..MC-10 on protection; AD-2 and AD-6 on unrepaired
damage and violations) depend on facts that live in the surveyor's report. Those
are now read into fields and handed to the scoring agent as figures it is told
not to re-derive.

Protection is **tri-state**: a report that does not mention sprinklers has not
said there are none, and treating silence as absence fires a mandatory-control
rule on a question nobody asked. Negation is read, so "no automatic sprinklers"
does not parse as a site that has them.

Three rules exist because of it: **V009** survey currency, **V010** outstanding
recommendations (quoting the surveyor's own words — an underwriter arguing this
with a broker needs the wording), **V011** revenue across the application and
the financial statement.

**Enrichment states where each fact came from.** Four source kinds —
`internal_book`, `submission_document`, `simulated_file`, `live_service` — and
the dossier counts them. There is no live service integration, so the panel says
so. A peril rating from a shipped file and one from a modelling service look
identical on screen, and that is exactly how a POC ends up cited in a board
paper as a capability nobody built.

**Facts carry a verified source.** The extraction agent is asked for a verbatim
quote per fact, and every quote is checked against the submission text. Present:
kept. Absent: the quote is dropped and the fact survives *unsourced* — deleting
a fact because its citation was wrong loses information the underwriter still
needs; what gets removed is the false assurance. The deterministic path cites
exactly, because a parser read each figure from a named document.

**Risk insight synthesis ranks by materiality, in code.** The ordering of
concerns is the part a reader trusts without checking, so a plausible reordering
that put an unsprinklered warehouse above a 79%-of-incurred fire loss would
quietly change the decision. The weights are in `dossier.ts` so they can be
argued with.

**The copilot answers over the dossier.** Grounded in the dossier rather than
the source documents, so it cites evidence already verified upstream instead of
re-reading the pack and producing citations nobody checked. It refuses anything
else, and on a partial dossier it is told not to answer appetite or pricing
questions as though a position exists.

### 10.5 The process map — explainability

The dossier answers *what was concluded*. The process map answers *how*, which
is the question asked in a model-governance review, a regulator's file request,
and by any underwriter deciding whether to trust the thing twice.

Two halves, deliberately separated:

- **`STEP_CATALOGUE`** — static. Each step's purpose, what triggers it, what it
  reads, what it runs alongside, and **why it is code or a model**. That last
  field is the answer to *"could this have made that up?"*, written next to the
  code rather than in a slide.
- **`ProcessRecorder`** — runtime. What actually happened this time: inputs,
  outputs, timings, and every decision with the rule or figure behind it.

Keeping them apart matters: the rationale must not drift with a run, and a run
must not be described by a rationale nobody checked against the code.

The badge reports **what happened, not what the catalogue expects** — a step
that fell back to code when no model was reachable reads
`CODE (model unavailable)`, never `MODEL`. Skipped steps are recorded with their
reason; a silent absence is not a trace.

Stored on the run (`process_map`, `process_map_text`) rather than re-derived,
because the code that produced a run in September is not the code that will be
running when someone asks about it in March. Retrieve it at
`GET /api/underwriting-workbench/stq/runs/[id]/process-map` — add `?format=text`
for the rendered trace that goes into a file note.

### 10.6 KPIs and quality measurement

**Process KPIs (§32.2)** are derived from the step timings rather than stored
separately, so they cannot disagree with the trace they come from:
submission-to-triage, submission-to-quote, underwriter handling minutes, manual
touchpoints, and the accelerated (straight-through) flag. Missing-information
cycle time is `null` while a broker request is outstanding — reporting zero
would read as an instant reply.

**A baseline that covers every measured step.** The pipeline times enrichment
and compliance; the manual baseline had no steps for them, so before and after
were not like-for-like — a human does sanctions screening and checks the book
too. Both lines now carry them, and a test asserts every measured step has a
baseline counterpart.

**Quality KPIs (§32.3) are measured, not asserted** — `npm run kpi:uw-stq`,
wired into CI so a regression fails the build:

| KPI | Target | Measured on the sample pack |
|---|---|---|
| Critical-field extraction accuracy | ≥95% | 100% (8/8) |
| Evidence coverage for material insights | ≥95% | 100% (12/12) |
| Cross-document consistency detection | ≥90% | 100% (4/4 seeded conflicts) |
| Broker missing-data detection | ≥95% | 100% (2/2 seeded gaps) |
| Critical hallucination rate | near zero | 0% — an injected fabricated citation was blocked |
| Enrichment provenance completeness | 100% | 100% (3/3) |

Every figure is measured against the **authored** pack. It says whether the
engine still does what it did before. It is **not** evidence of accuracy on real
broker submissions, and the script says so on every run.

**Business KPIs (§32.4)** report what can be computed — submissions handled,
premium opportunity, average premium, model calls per submission — and name the
rest as unavailable *with the reason*, rather than showing a plausible zero:
quote-to-bind needs bind outcomes the POC never sees; SLA attainment needs an
agreed target per broker; quotes per underwriter needs real user identity; cost
per submission needs a per-token rate.

### 10.7 What-if

`POST /stq/runs/[id]/what-if` re-runs the rating over assumed dimension scores
and returns both positions, the premium and composite deltas, and whether the
decision changed. `GET` offers scenarios built from the run's own weakest
scores, so a run whose problem is catastrophe exposure is not offered one about
sprinklers.

No model is involved, which is the feature: the same question over the same run
gives the same answer every time. Three refusals make it safe to show an
underwriter:

| Refusal | Why |
|---|---|
| Levers the rating does not read | Deductible, limit and wording are named on every answer as unanswerable, with the reason. A plausible premium for a question the rating cannot answer is worse than no answer. |
| Scoring past a decline rule | AD rules come from facts in the documents. The run's own rules are carried forward and never re-derived, so a scenario cannot clear them. |
| A run with no position | A what-if against a position that was never produced would be a number with no run behind it. |

An assumed score carries a rationale saying it is assumed, no anchor and no
cited rules, and nothing is written against the submission.

### 10.8 Scanned documents

A submission pack whose signed proposal form is a photograph of paper used to
reach the dossier as an empty document — indistinguishable from a thin one.
Intake now reads a PDF with its page count, and a text layer under 25 non-space
characters per page is treated as a scan: transcribed by a vision model when
one is reachable, and otherwise recorded as **unreadable**, deferred to a human
and failed as critical by **V013**.

An unread scan is not parsed at all. An ACORD form read from a blank
transcription would carry every field empty, which is exactly how a form
somebody submitted empty reads.

### 10.9 The four states the blueprint asked for

The blueprint's state model named twenty-one states. Several are pipeline steps
the process map already carries step by step (`ENRICHED`, `RISK_ANALYZED`), and
collapsing those into `ASSESSED` and `PRICED` loses nothing. Four were facts no
other column carried, and those are now states:

| State | Reached by | Why it is not covered by another |
|---|---|---|
| `AWAITING_BROKER` | Raising the broker request | `INCOMPLETE` also covers a pack nobody has chased. "How many are awaiting broker information" was unanswerable. |
| `UW_APPROVED` | A decision that agreed | — |
| `UW_OVERRIDE` | A decision that differed | The disagreement lived only inside the decision row; the ledger showed both as `QUOTE_READY`. |
| `QUOTED` | Issuing the quote | `QUOTE_READY` is a position the workbench reached. `QUOTED` is an act. Counting them together inflates "quotes issued" with dossiers nobody sent. |

Issuing (`POST /stq/runs/[id]/issue`) refuses a run with no premium and a run in
a state the machine will not allow, and records that nothing was sent: there is
no outbound broker mail here, so delivery remains somebody's separate act.

### 10.10 Seeding a workbench that looks used

A dashboard with one run in it demonstrates a pipeline, not a book of business.
`npm run seed:demo` runs the demo book
(`lib/underwriting-workbench/stq/demo-book.ts`) through the app's own routes:
thirteen transactions across the three packs, ten decided by three named
underwriters and three left in the queue, including a submission run twice
either side of the late-arriving engineering report so the ledger shows both.

What it will not do, each for the same reason the workbench exists:

| Not done | Why |
|---|---|
| Write rows itself | The routes compute the override flag, set `is_synthetic` and back-link the audit rows. A second writer's omissions would show up in seeded history only. |
| Backdate a timestamp | Every row carries the moment it ran. A ledger spread across three convincing weeks is a fabricated record. |
| Delete anything | Re-running adds. Clearing history is somebody's decision, not a script's. |
| Pretend without a database | It stops at preflight and says what to configure. `--without-database` runs the book as a smoke test and states that nothing is kept. |

Because every seeded decision sits on a synthetic run, the AI agreement rate
stays **unavailable** after seeding. That is the design: a rate carried over the
reporting floor by demo clicks describes the demo, not the system.

### 10.11 Still not built

- **A real broker mail integration for replies.** The inbound-email webhook
  exists for new submissions; replies arrive through the API or the UI.
