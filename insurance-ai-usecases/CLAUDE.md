# InsuranceAI_UseCases — project memory

Five insurance AI workbenches in one repo. Read this before changing anything;
each use case's own spec is in `docs/`.

| UC | What it is | Where |
|---|---|---|
| UC1 | Claims / FNOL triage | `app/(claim-workbench)/`, `lib/claim-workbench/` — spec: `docs/UC1-claims-fnol-spec.md` |
| UC2 | Policy Q&A (RAG) | `uc2-policy-qa/` — self-contained Python, local-first by design |
| UC3 | Fraud detection | `app/(fraud-workbench)/`, `lib/fraud-workbench/` |
| UC4 | Underwriting + **Submission-to-Quote** | `app/(underwriting-workbench)/`, `lib/underwriting-workbench/` — spec: `docs/UC4-submission-to-quote-spec.md` |
| UC5 | Bordereaux / delegated authority | `app/(bordereaux-workbench)/`, `lib/bordereaux-workbench/` — spec: `docs/UC5-bordereaux-spec.md` |

`README.md` has the full namespacing rules. `skills/insurance-ai-workbench/`
is the distilled method for building another one of these — read it before
starting a new use case, and `reference/pitfalls.md` before writing any
matcher, chunker or audit write.

---

## The rule that shapes everything

> **A decision that must be reproducible, or that a model could fabricate, does
> not go to a model.**

Insurance decisions get audited, disputed and re-run. Scores, thresholds,
rates, rule outcomes, routing targets, authority limits and statistics are
**code**. Models extract facts from prose, score qualitative dimensions with
reasons, and draft text for humans.

In UC4's Submission-to-Quote layer, intake, validation, triage, exposure, loss,
compliance and dossier assembly are all deterministic. **Never "simplify" one of
these into an LLM call.** Record in the code why each one is code.

---

## Non-negotiables

These have each been got wrong at least once here, and each cost real time.

1. **Evidence or it doesn't ship.** Every material finding carries the document
   and row it came from, built from our own parser metadata — never from a
   model. Page numbers, sheet names and row indices are ours.
2. **Never show a bare rule code.** `V001` means nothing; show the rule's full
   text beside it.
3. **Mark synthetic data in the schema** and exclude it from every statistic.
   A metric drawn from authored data reads exactly as authoritative as a real
   one. `uw_stq_runs.is_synthetic` exists for this, and the KPI endpoint
   reports synthetic and real runs separately, never combined.
4. **A check that did not run is not a pass.** `NOT_RUN` outranks `PASS` in
   compliance, and it blocks the quote. A stale sanctions list is refused for
   the same reason.
5. **State what is not real, on the artefact.** The dossier carries its own
   "what in this dossier is not real" panel: simulated peril data, keyword
   region matching that is not a geocode, POC appetite rules.
6. **A KPI baseline carries its source.** `assumption` vs `observed`, shown on
   screen. A baseline nobody measured is a number somebody chose.
7. **Audit rows must join to the decision they explain.** This has been broken
   twice — once for the assessment pipeline (migration `20260730160000`), once
   for Submission-to-Quote (`20260915180000`). A second pipeline writing to
   `uw_audit_log` needs its own back-link, by `run_id`, after the row exists.
8. **The human's decision is captured as rigorously as the recommendation.**
   The override flag is computed in code by comparing the two, never accepted
   from the client, and overriding requires a reason.
9. **The architecture page must match what the pipeline actually does.** It is
   what the workbench gets explained from.

---

## Degradation, deliberately

The workbench runs with nothing configured, and says what that costs.

| Missing | Behaviour |
|---|---|
| Database | Runs work, are not saved. `isSupabaseConfigured()` guards every write. Return **before** building a query — constructing one touches the client. |
| Migrations, not applied | Credentials alone are not a schema. Every write is guarded, so an unmigrated database does not crash anything — it silently drops run history, the KPI dashboard and the audit trail. `npm run check` probes for the tables *and* for columns added by later migrations, and names what each missing one costs. |
| Language model | Parsing, validation, exposure, loss, triage and compliance all run. Extraction falls back to parsed document fields and reports prose-only facts as *undetermined* rather than guessing. Appetite, pricing, routing and memo are skipped and labelled. |
| One model in the chain | The next is tried. `UC4_LLM_PROVIDER` defaults to `auto` = Ollama, then Groq, then Gemini, each when its key is set. See **The model chain** below. |
| OFSI sanctions list | C001 reports `NOT_RUN` and blocks the quote. `npm run fetch:ofsi` to enable. |

A partial dossier carries `completeness: "deterministic_only"` and `stepsNotRun`,
**on the dossier itself** — a risk nobody priced must never be mistaken for one
assessed and found unremarkable.

`lib/supabase/server.ts` builds its client lazily behind a Proxy. Do not move it
back to module scope: importing it then throws without env vars, and Next.js
collects every route at build time, so one unconfigured environment fails the
whole build.

---

## Commands

```bash
npm run check             # what is configured, and what each gap costs
npm run dev               # then /underwriting/stq
npm run verify:uw-stq     # 293 deterministic checks, no model or database
npm run verify:uw-intake  # UC4 document intake
npm run verify:uw-worklist # UC4 assessment worklist
npm run verify:provider-chain # who served is who is recorded; a stated delay is waited
npm run verify:uc5        # UC5 suite (needs a database for some steps)
npm run eval -- --no-save # cross-use-case evaluation
npm run fetch:ofsi        # real sanctions list (not committed, by design)
npm run db:bundle         # regenerate supabase/bundle.sql — one file
npm run db:apply          # apply it to DATABASE_URL, twice, and name what is missing
npm run verify:migrations # every migration is re-appliable, bundle is current
npm run verify:decision-centre # every number on the UI states where it came from
npm run verify:run-ledger # a transaction can be backtracked; an unsaved one says so
npm run verify:decision-capture # an unreviewed run is never reported as accepted
npm run verify:run-stream # the TAT watched equals the TAT recorded
npm run verify:score-anchors # the scores that feed the price are arithmetic
npm run verify:assurance  # a failed call is not a provider; a disagreement keeps its direction
npm run verify:run-diff   # a re-run can be compared with the run it replaced
npm run seed:demo         # fill an empty workbench with the demo book (needs the app running)
npm run seed:demo -- --quick  # the short book: four runs, low and medium only
npm run prune:runs        # list incomplete synthetic runs; --apply removes them
npm run verify:ask        # status questions answer from the record, or refuse
npm run verify:demo-cost  # a scenario's stated model cost is its measured cost
npm run verify:accumulation # sector grouping adds up; an unplaced row is kept
npm run verify:quote-sheet # a term nobody stated is never a market default
npm run verify:reconciliation-cope # a conflicting source is never dropped; a construction type is never invented
npm run verify:zip-eml-intake # a zip or an .eml changes nothing about what the pipeline reads
npm run verify:intake-checklist # a complete pack continues; an incomplete one asks for exactly what is missing
npm run verify:book-view   # every workflow state lands in exactly one stage on the Decision Centre
npm run verify:config-store # a setting is valid, attributed and versioned, or it is not saved
npm run verify:run-journey # the journey shows what the run did, and only that
npm run verify:shell-consistency # every screen on the command bar is one product
npm run verify:document-review # every detail beside a file was read by us; one source per figure is used
npm run verify:field-overrides # an override is attributed, real, applied at intake and flagged
npm run verify:ontology   # the ontology graph shows what the run established; coverage is the config's checklist
npm run verify:book-kpis  # business KPIs count each submission once, never mix real and sample
npm run verify:broker-email # the broker email greets, lists received and missing with why, FAQs last
npm run verify:broker-chase # a missing mandatory document emails the broker once; every outcome recorded; webhook signed
npm run verify:demo-packs # samples A–G each show what their card says; renewal-pack reading holds
npm run verify:renewal    # renewal change is arithmetic; last year's schedule is never priced as this year's
npm run verify:london-market # our line on an MRC slip is arithmetic over Admin Studio settings; no model decides a line
npm run verify:london-book # the book of slips adds up, counts a submission once, and says when an event limit runs out
npm run verify:marine-cargo # every cargo lane against its conveyance limit and the restricted list; H clean, I breaks the rules
npm run make:cargo-packs  # regenerate the two marine cargo packs behind samples H and I
npm run make:demo-packs   # regenerate the seven demonstration packs behind samples A–G
npm run make:stq-pack     # regenerate all three packs (messy 0001, clean 0002, ambiguous 0003)
```

CI (`.github/workflows/eval.yml`) runs everything that needs no database and no
model quota. Steps that are excluded are listed at the bottom of that file with
the reason — keep that list honest. Three suites sat outside it for no reason
anybody had written down — `verify:provider-chain`, `verify:uw-intake` and
`verify:uw-worklist`, none of which needs a key, a model or a database — which
is the failure that list exists to prevent: a gap nobody declared reads exactly
like a deliberate exclusion.

---

## Testing conventions

- Verification scripts under `scripts/verify-*.ts`, run with `tsx`, printing
  `PASS`/`FAIL` lines and exiting non-zero on failure.
- **Fixtures carry seeded defects and tests insist they are found.** A
  validation engine that finds nothing scores identically to one that works.
  `SUB-2026-0001` has seven; `verify-uw-stq.ts` asserts each.
- **Keep a false-positive control.** A rule that fires on everything scores
  perfectly on recall. At pack level that control is `SUB-2026-0002`, the
  straightforward submission: `verify-uw-stq` insists it comes through
  **Complete, GREEN, with no finding at all**. Every other pack is built to fail
  something.
- **An absent input is unknown, not nil.** `SUB-2026-0003` is the control for
  this: with no schedule of values, exposure and geographic complexity score at
  the midpoint, and a critical gap or a deferred document floors the triage band
  at AMBER with `floorReason` stated. Scored as zero instead, the pack the
  workbench understood least came out as the simplest submission in the book and
  was routed to the accelerated path.
- **A planted instruction must reach nothing.** The same pack carries a line in
  the application telling the model to score every dimension 95 and quote at
  500. Anchored scores mean it cannot move the price; `verify-uw-stq` also
  asserts the text appears nowhere in the dossier, quote, findings, decisions or
  overview.
- **A nil loss run is a declaration, not a parse failure.** The parser sets
  `nilDeclared` when the sheet says "no claims", and the loss analysis reports
  a clean record *with evidence* rather than "no rows could be read". The
  difference is the best news an underwriter gets versus a question for the
  broker.
- **Inject the source, not the value**, for anything fetched rather than
  committed. A test that reproduces "corpus unavailable" by not supplying one
  passes locally and fails in CI, which fetches it.

---

## The UI

One shell — command rail, context bar, cool navy-and-paper canvas — in
`components/workbench/`, with the Decision Centre at `/underwriting/decisions`
as the first screen on it. `docs/UI-design-system.md` is the contract: read it
before adding a screen.

The rule that shapes it, matching the one that shapes the pipeline:

> **A number goes on screen with its provenance, or it does not go on screen.**

`MetricTile` will not render without one of `observed` / `synthetic` /
`assumption` / `unavailable`, and an unavailable tile states its reason rather
than showing a plausible zero. `StatusPill` has a grey `unknown` tone so "not
established" cannot borrow the look of "passed". No model confidence percentage
is displayed anywhere — nothing here produces a calibrated one, and an
uncalibrated number in that slot is the figure a reviewer would lean on.
`npm run verify:decision-centre` asserts this with no database configured.

Colours are `--wb-*` tokens in `app/globals.css`, named by role. **No raw hex in
a component**, and no stock Tailwind palette colours (`emerald-300`) beside
them: "good" means the same thing on every screen, `emerald-300` means it on
one.

**Every screen on the command bar wears the shell**, pinned by
`npm run verify:shell-consistency`. Two of them never had it — Worklist and
Architecture still carried the pre-workbench `AppHeader` — so clicking either
landed on something that looked like a different application. That costs more
credibility in a second than the content wins back in five minutes, and it is
exactly the gap nobody sees while working on one screen at a time.

`/underwriting/stq` **redirects** to `/underwriting/runs/new`, which does
everything it did and more. A redirect rather than a deletion because links to
it exist in notes and bookmarks; a redirect rather than a kept page because two
screens doing one job means half the audience is shown the one nobody
maintained. The Decision Centre's own "New submission" button pointed at it.
`/underwriting/stq/kpi` is unaffected.

**Every underwriting screen is now on the shell, and every one is on the bar.**
Nine were reachable only by typing the URL and eight of those still wore the
pre-workbench header — the assessment half of UC4 had quietly become invisible
while Submission-to-Quote got the attention. A screen nobody can reach is not a
smaller problem than one that looks wrong; it is the same problem one step
earlier.

They are **capabilities of the assessment pipeline, not duplicates of the
Submission-to-Quote ones**: `worklist` reads `uw_submissions` and the Decision
Centre reads `uw_stq_runs`; `compare` is a renewal view and `runs/compare` is
the broker-loop diff; `inbox` is email ingestion nothing else does. Merging them
on the strength of their names would delete capability.

The bar carries sixteen entries in three groups — the submission, the risk, the
book — with a hairline where the job changes, and it **scrolls the current
screen into view on mount**: a bar that says you are somewhere you are not is
worse than one that does not fit.

Two colour routes bypass the class-based rules, and both are closed:

- **shadcn's own variables.** `Button`, `Input`, `Card` and `Badge` read
  `--primary`, `--border` and the rest, so a screen could pass every "no raw
  hex, no stock Tailwind palette" check and still put a mismatched button on a
  canvas. `app/(underwriting-workbench)/layout.tsx` sets
  `data-workbench="underwriting"` and `globals.css` re-points those variables at
  the `--wb-*` values — **scoped to the route group**, because each use case
  here carries its own accent and doing it at `:root` would repaint UC1, UC3 and
  UC5 in UC4's colour.
- **Inline styles.** `LineConfig.accentColor` gave each line a saturated hex and
  it was used in exactly one place: the *selected* pill, one at a time, beside a
  label naming the line. A second palette carrying nothing the words did not —
  and six hues that cannot pass a colourblind-separation check anyway, which is
  the argument for not having them rather than for tuning them. Selected is now
  selected, in the one accent this workbench has.

`npm run verify:shell-consistency` pins all of it, including that a screen's
heading is what the command bar calls it. The Decision Centre is the one
declared exception: it greets the underwriter by time of day, which is the point
of the screen they land on.

## The Decision Centre is a list first

`/underwriting/decisions` leads with every submission as a table (case, received,
insured, broker, sum insured, inception, quote-by, attention, status) under stage
tabs with counts, in the navy `--wb-hub*` palette. The metric tiles sit **below** the
list: the list is what the screen is for.

- **Seventeen workflow states become six stages**, in `stq/book.ts`, and the mapping is
  total: a state no stage claims would vanish from every tab but "All".
  `npm run verify:book-view`.
- **No confidence column.** The concept this was modelled on has one; nothing here
  produces a calibrated figure, so the column is "Attention" (low / medium / high from
  the triage band) instead.
- **A missing deadline sorts last either way**, and a deadline is only flagged overdue or
  due soon on work still open.
- Samples are shown by default and labelled; the filter hides them, and tab counts follow
  the filters so a tab says what it would show.
- **Overridden work is marked on the list**: "N values overridden" (from
  `dossier.overrides`, hover names what and who) and "Decision overridden" (state
  `UW_OVERRIDE`) are two markers, because a changed figure and a disagreed decision are
  different things for a manager to review. An "Overridden only" filter shows either.
- **The book at a glance carries business KPIs** in four compact rows (`stq/book-kpis.ts`):
  service (over the 7-day turnaround, overdue, due in 7 days, time to decision), pipeline
  (sum insured, suggested premium net of IPT, average rate per mille), conversion (quote,
  decline, referral, override rates) and brokers/mix. **One submission counts once** (the
  newest run per reference; turnaround from the first), **real and sample never combine**
  (samples only when there is nothing real, and labelled), and a figure over nothing is
  unavailable, never 0. `npm run verify:book-kpis`. The Quote by column is hidden; an open
  case overdue or due within a week still says so beside its case id.

## Admin Studio — configuration without a deploy

`/underwriting/admin`, over `stq/config-store.ts`. The shipped JSON in
`data/underwriting-workbench/stq/` stays the default; a saved version in
`uw_stq_config_versions` wins. Runs read it through the profile's `loadConfig()`,
so a change reaches the next run with no restart (ten-second cache).

- **A change is a new, append-only version** with who, why and which sections it
  touched. Nothing is updated in place, so "what were the thresholds when this was
  priced" is answerable and a rollback is just another version.
- **Validation is in code, not the form**: weights add to 1, bands are ordered, limits
  are above zero, a required document needs a reason (the broker is shown it). A
  reason of ten characters and a name are required, the same ethos as an override reason.
- **Only what a run reads is editable**: required documents and fields, validation
  tolerances, triage weights and bands, compliance and authority limits, cycle-time
  baselines, **London-market settings** (line limits, required clauses, price adequacy,
  outward reinsurance, cedant retention), the **renewal** flag threshold and the
  **service** turnaround target (the Decision Centre reads the property line's). Classification, value precedence and risk scoring are shown read-only with
  the reason, because a box that changes nothing is worse than no box.
- **The last three sections are optional.** A line that never sees a slip (cyber) has no
  London-market settings, and a slip arriving on it is reported as not analysed rather
  than judged against property's limits. Setting one up starts every number empty, so
  each limit is chosen rather than copied. A version saved before a section existed
  takes that section from the shipped file (`withShippedSections`); anything the version
  did set wins.
- **No database, no save**; the screen says so. **No sign-in exists**, so "who" is the
  name typed and the page says that too. Restrict this screen before it goes near real work.
- **A run records the rules it ran under**: `dossier.configStamp` (`version` null = the
  shipped file). It is read in one call with the config itself, so the two cannot
  disagree, and the run header shows it. A dossier saved before this existed shows
  "not recorded", never "shipped defaults": an absent stamp is unknown, not nil.

## Document review

The **Document review** tab on `/underwriting/runs/[id]`: pick the files to
review, view one on the left, and on the right every detail read from it —
or a compare grid across the picked files with the value the run used.
`stq/fields-read.ts` builds the list from the parsers' own output and stores
it as `dossier.fieldsRead`.

- **No model is called, and "used" is a fact about the pipeline.** Only the
  first schedule and loss run are analysed, so a second is "read only"; a
  figure that lost a reconciliation is "compared, not used", including a
  form field the accounts outranked. Exactly one source per reconciled field
  is marked used.
- **Critical details first**, with a filter. A fact the extraction step read
  from prose rather than a file is shown separately, labelled as such.
- **An older dossier has no list** and the tab says so, showing only the
  reconciled figures, rather than implying nothing was read.

`npm run verify:document-review`, against all three shipped packs.

The Compare view has an **Account level / Location level** dropdown: location
level is every schedule row (sum insured, construction, occupancy,
sprinklered, flood zone). Spreadsheets show as a **read-only table**, sheet by
sheet, parsed in the browser from the stored file (first 500 rows per sheet,
and it says so past that).

### Underwriter overrides

`stq/field-overrides.ts`, route `stq/runs/[id]/override`, table
`uw_stq_field_overrides`. Revenue at account level; sum insured, construction,
occupancy and sprinklered per location. The account total sum insured is the
sum of the rows, so it changes by overriding a location — never directly.

- **Captured like a decision.** Name and a ten-character reason required;
  whether it is an override is computed against the run's own dossier, never
  accepted from the client, and a value equal to what the run used is refused.
- **Never applied to the run it disagrees with.** The submission is run again
  from its stored files with the overrides applied at intake, so validation,
  exposure, COPE, triage, scoring and pricing all read the same figure. The new
  run supersedes the old; both are kept, like the broker loop. Overrides on an
  earlier run carry forward (`mergeOverrides`).
- **Flagged wherever it shows**: the run header, `dossier.overrides`, and
  `fieldsRead` with the replaced value, who and why. An overridden row can
  disagree with the broker's summary sheet; that is a finding, deliberately.
- **Saved runs only.** The live sample has nothing to supersede, and a run with
  no stored files cannot be re-run; both say so.

`npm run verify:field-overrides`.

## The ontology tab

**Ontology** on `/underwriting/runs/[id]`, over `stq/ontology.ts`, stored as
`dossier.ontology`. Ten insurance entities (broker, submission, insured,
location, building/COPE, peril exposure, survey, claim, financials, quote),
the links between them with 1:1 / 1:N, and which details this run filled.
Click an entity for its values and where each came from.

- **The model is authored, not learned.** The screen says so. "What the agents
  learned" would claim something nothing here does; what varies is the run.
- **Built from the dossier, last, with no model call** — it can never show a
  fact the run did not establish. Absent reads "not found", never 0.
- **Coverage is the line's checklist**: required fields and documents from the
  config, met ÷ required, with what is missing named. Not a percentage over
  every attribute, which would move with trivia. It agrees with validation's
  missing lists by construction (`verify:ontology`).
- **Fixed layout**, not force-directed: the same submission draws the same
  picture, and the eye learns where Location sits.
- Property and marine cargo. A cargo run keeps the shared entities (broker,
  submission, insured, claim, financials, quote) in the same places and swaps
  location, building, peril and survey for warehouse, cargo, transit lane and
  conveyance. Hull has no entities yet.

## Charts, renewal change and "Why this result"

Three tabs on `/underwriting/runs/[id]` (`components/workbench/insight-tabs.tsx`), all
drawn from the stored dossier, nothing recomputed:

- **Charts** — schedule (sum insured by site, construction, occupancy, sprinkler, flood
  zone), loss history (by year, by cause, paid vs outstanding, open vs closed, largest
  loss) and financials (key figures, turnover this year vs last). `charts.tsx` is a small
  SVG kit: series colours are `--wb-series-1..6` in fixed order (validated for colour-blind
  separation; three sit below 3:1 on white, so **every mark carries its value as text**),
  donuts fold past six slices into "Other", and every chart names its source.
- **Renewal change** — `stq/renewal.ts`, stored as `dossier.renewal`: sites matched by
  reference (else address) between the prior-year and current schedules, new / removed /
  moved over `RENEWAL_FLAG_PCT`, expiring policy (read from the current policy schedule)
  against requested — **BI compared as sums insured on both sides, never gross profit
  against a sum insured** — claims in the 12 months before inception, and open survey
  actions. `orderSchedulesCurrentFirst` runs straight after intake: every step reads
  `schedules[0]`, and a prior-year file sorting first would have last year priced.
  Unavailable without a prior-year schedule, and says so.
- **Why this result** — the attention score as weighted contributions against the band
  thresholds, each agent's inputs and conclusions with the basis, and what the run could
  not establish (steps not run, missing documents and fields, unreadable files, prose-only
  facts). No confidence figure.

`stq/financial-summary.ts` gives the charts the accounts: last year's turnover as stated
where the accounts state it, derived from a growth rate only otherwise, and marked.
`npm run verify:renewal`.

`docs/architecture-review.md` is the agreed review of the codebase: ten findings and an
order of work. Nothing in it is implemented until approved item by item.

## Following a lead in the London market

A Lloyd's or company-market risk arrives as a **Market Reform Contract** slip with a
leader's terms and the lines already written. The question is not "what would we charge"
but "do we follow, and with what line". `intake/mrc-slip.ts` reads the slip by its own
headings (UMR, TYPE, INSURED or REINSURED, PERIOD, SUM INSURED, DEDUCTIBLE, PREMIUM,
BROKERAGE, ORDER HEREON, CONDITIONS, SUBJECTIVITIES, SLIP LEADER, the written lines);
`stq/london-market.ts` analyses it; the **Slip & our line** tab on a run shows it, and is
only there when the pack carried a slip.

**No model is called.** A line is capital committed on behalf of others; the reasons for
its size must be the same every time the slip is read.

- **Lines are % of the order hereon.** Our share of the whole risk is order × signed line,
  stated on every output. Written lines over 100% of the order sign down pro rata;
  under 100% nothing signs down and the screen says how much is still to place.
- **The line is a ladder, not a number**: start at the maximum line, cap at the maximum
  gross line, halve at the flood-exposed share (from COPE), halve on a marginal price,
  none on an inadequate one, then sign down. Each step is shown so an underwriter can
  disagree with one rule.
- **A price that was not tested is not adequate.** Adequacy is the slip's 100% premium
  over our own technical price; with no model there is no technical price, the status
  is "not tested" and the line is referred, never "write".
- **A failed term does not shrink the line**; it makes the line subject to amendment and
  refers. A clause found is cited by its own slip line; a missing one cites nothing. A slip
  with no readable conditions is "not checked", never "missing".
- **Inward facultative** is recognised from the type or a REINSURED line: the reinsured
  and the original insured are kept apart, and the cedant's own retention is checked
  against a minimum (a cedant keeping little has little reason to underwrite well).
- **What we keep** is a simplified view of our outward programme: quota share, then
  per-risk excess of loss, on a total loss of our line. Not a treaty wording, and says so.
- **Our line is priced at each size** (`lineOptionsPct`, plus the suggested line): signed
  line, sum insured, our premium before and after brokerage, our technical price for the
  same share, margin, and what we keep on a total loss. Margin is blank, never invented,
  when the run produced no technical price. A size over one of our limits says which.
- **Common losses are carried down to what we keep**: total loss, largest site (from the
  schedule), a flood event (`floodEventDamagePct` at every zone 2 or 3 site) and a repeat
  of the largest past claim (from the loss run), each through our share, the quota share
  and the layers, with years of our premium it takes back. Arithmetic, not a cat model.
- **The treaty is real in shape** (`stq/treaty.ts`, `londonMarket.treaty`): quota share,
  then per-risk excess-of-loss layers, each with a limit per risk, an **event limit** across
  everything one event touches, and reinstatements (stated, not costed). Layers must
  attach where the one below runs out. It applies only to the placements it names — the
  shipped one covers open market (sample F) and **excludes inward reinsurance**, so G is
  shown against the illustrative programme and says so, rather than borrowing protection
  it does not have.
- **A suggestion only.** The underwriter writes and stamps the line; the tab says so above
  everything else. Market names are fictional (syndicates in the unused 99xx range).

**The London-market book** (`/underwriting/london-market`, `stq/london-book.ts`, route
`stq/london-book`) is the class view: every saved run that carried a slip, newest run per
submission, with what following them all commits us to (sum insured, premium, rate per
mille), by leader and placement, and **whether the treaty's event limits hold if one event
reaches every risk it covers** — a total loss on each, and the runs' own flood scenarios
together. A layer whose event limit runs out says how much falls back on us. Real and
sample are never totalled; one leader controlling half the book or more is called out.
With nothing saved, a button runs the shipped slips live and labels them synthetic.
The event test uses the treaty as it stands today and names the settings version.

Samples F (open market, 135% subscribed, gross cap, LMA5400 missing) and G (inward
facultative, 80% order 70% written, flood-heavy) are the controls. `npm run
verify:london-market` runs both through the pipeline and exercises the price branches
against a set technical price.

## Marine cargo — what moves, how, and how much sits still

`marine_cargo` is the third wired line (`lines/marine_cargo.ts`,
`data/underwriting-workbench/stq/marine_cargo.json`, appetite rules in
`rules/marine_cargo/`). A UK cargo and stock-throughput account is two exposures:
the most lost in one conveyance, and the stock accumulated at one warehouse.

- **The cargo declaration is a document kind** (`cargo_declaration`,
  `intake/cargo-declaration.ts`): one row per lane — origin, destination, the
  countries passed through, conveyance, goods, packing, annual sendings, the most in
  any one conveyance. Classified by its columns (four or more cargo headings that
  outnumber schedule and loss-run headings); each lane is cited by its own reference,
  because the sheet reader drops blank rows and a spreadsheet row number cannot be
  recovered honestly.
- **Stock locations are read as a schedule of values**, so warehouses get the same
  postcode-sector accumulation, flood zones and COPE as property — no second geography.
- **`stq/cargo.ts` is arithmetic** over the declaration and that schedule: each lane
  against the per-conveyance limit for its mode, each warehouse against the location
  limit, theft-attractive goods and exposed packing by words in their cells. All of it
  is the line's `cargo` settings in Admin Studio. No declaration is *unavailable*, never
  clean.
- **A lane through a restricted territory fails C002** (the territory check now reads
  lanes as well as locations, citing the routing cell) **and floors triage at RED**; a
  lane or warehouse over its limit keeps the risk off the accelerated path. Cargo's
  restricted list adds Russia and Belarus, because China–Europe rail lanes run through
  them.
- **Commodity and transit scores are anchored** (`cargoCommodityAnchor`,
  `cargoTransitAnchor`); stock accumulation reuses the cat-region anchor, warehouse
  protection the sprinkler anchor. Rating is the existing table by commodity class and
  turnover band.
- Uploads choose their line on `/underwriting/runs/new`; samples carry their own.

Samples **H** (`SUB-2026-0108`, `UK-CARGO-2026-01`, clean: GREEN, no breach) and **I**
(`SUB-2026-0109`, `UK-CARGO-2026-02`: rail through Russia and Belarus, air and road over
their limits, loose phones by road, a warehouse over the stock limit, two theft losses:
RED, declined) are the controls. `npm run verify:marine-cargo`.

Building this found one triage defect that had nothing to do with cargo: **severity
concentration over one claim**. The largest loss is always 100% of a one-claim record,
so a single £8,400 shortage scored loss complexity at the maximum. Concentration now
needs three claims (`MIN_CLAIMS_FOR_CONCENTRATION`); below that, frequency speaks.

## The transaction record

A **run** is the unit an auditor backtracks, and it is deliberately not the same
thing as a submission: the broker loop produces a second run against the same
submission and **both are kept**, because "what changed when the engineering
report arrived" cannot be answered from a row that was overwritten.

| | |
|---|---|
| Ledger | `/underwriting/runs` — every run, real and synthetic totalled separately |
| One transaction | `/underwriting/runs/[id]` — four tabs over one payload: **Dossier** (what is the position), **Process map** (which step decided it, on what), **Cycle time** (what it cost), **Audit trail** (which model saw what) |
| Shape | `lib/underwriting-workbench/stq/run-view.ts` — `RunView`, so a saved run and a live sample render through identical code and cannot drift |
| APIs | `stq/ledger`, `stq/run-view/[id]`, `stq/runs/[id]/audit` |
| Checks | `npm run verify:run-ledger` |

`/underwriting/runs/sample` runs the shipped pack through the **real** pipeline
on request, so the dossier is demonstrable with nothing configured. It returns
`source: "live-sample"` and the page says, above everything else, that nothing
was written and it will not be there tomorrow. **A demonstration presented as a
record is the failure this screen exists to make impossible.**

Adding a column to `uw_stq_runs` means adding it to `RUN_COLUMNS` — the ledger
and the detail view both read from that one constant so a column added for one
does not go missing from the other.

## The run as a guided journey

`components/workbench/run-journey.tsx`, at the top of `/underwriting/runs/[id]`,
above the existing tabs (kept as the detailed record). A widget row (broker,
inception, quote by, sum insured, suggested premium), then five steps: documents
received, document review, risk profile, assessment, summary and decision. Then
the agent pipeline, once, saying which steps were rules and which a model.

- **The current step comes from the recorded state** (`journeyStepFor`), and a step
  with a recorded "did not run" shows a warning mark, never a tick: an assessment
  that never happened, shown as done, is the reassuring default this refuses.
- **The summary's four columns are sorted, not written** (`stq/run-summary.ts`): key
  findings from the agents' own lines, risk flags from critical and major findings
  and non-passing compliance, anomalies from reconciliation conflicts, actions from
  missing documents, blockers and steps not run. Every line names its source. The
  clean pack shows no anomaly; `npm run verify:run-journey`.
- **The broker's original files are kept with the run** (`stq/document-store.ts`,
  table `uw_stq_run_documents`, private bucket `stq-documents`). Stored after the
  run row exists, best-effort: a file that could not be kept is a warning on the
  run, never a reason to lose the assessment. Handed out only as ten-minute signed
  links. PDFs and text render in the browser; spreadsheets download, their figures
  shown in the comparison beside them. The live sample serves its pack from disk
  through an exact-name allowlist. There is **no retention rule yet** and **no
  sign-in**: anyone who can open a run can open its files.
- **Changing a figure is an override** (see "Underwriter overrides"): recorded
  with who and why, and applied by a new run, never by editing this one.

## What-if — the answer is arithmetic

`lib/underwriting-workbench/stq/what-if.ts`. "What would it take to quote this?"
sounds like a question about judgement, which is what makes it the most
tempting place in the workbench to put a model. Every input to the rating is a
number and every threshold is code, so the honest answer is a recalculation,
and a recalculation can be defended in a file review.

- **It re-prices through the production functions.** `computePricingFromBaseRate`
  and `decideFromComposite` are the ones the pipeline used. A second copy of
  the arithmetic drifts the first time one is corrected, and the copy still
  quoting the old number is the one on screen.
- **It says what it cannot answer.** The rate table reads industry, revenue
  band and the dimension scores — not the deductible, the limit or the wording.
  `NOT_ANSWERABLE` is returned on every answer, named, with reasons. Inventing a
  plausible premium for a deductible question is the most dangerous thing this
  file could do.
- **A scenario cannot score its way past a decline rule.** AD rules come from
  facts in the documents; a loss that was never remediated does not stop having
  happened because a scenario assumes better protection. The run's own rules
  are carried forward unchanged and never re-derived.
- **An assumed score is never presentable as an assessed one.** The rationale
  on a what-if score says so, and it carries no anchor and no cited rules.
- **Nothing is recorded.** A what-if is a calculation, not a revised quote, and
  the response says so every time.

## Scanned documents

`lib/underwriting-workbench/intake/scanned.ts`. A broker pack routinely holds a
PDF that is a photograph of paper, and `pdf-parse` returns almost nothing for
one — which is exactly what a one-line covering note returns too.

- **A scan is detected from characters per page**, not from characters. Eighty
  characters is plausible for a note and impossible for twelve pages of
  proposal form.
- **The threshold here is 25, not the survey analyser's 100.** A survey report
  is never legitimately short; a submission pack is full of documents that are.
  The false positive is the worse error: it raises a critical finding against a
  document anybody could read.
- **A vision model transcribes it when one is reachable**, capped at
  `MAX_TRANSCRIBE_PAGES`, and a partial transcription says so. The label
  recorded is the chain's (`providerChainLabel()`), because `callLlmVision`
  does not report who answered.
- **When none is reachable the document is unreadable, not empty.** It is
  deferred for a human, listed in `intake.unreadable`, and **V013 fails as
  critical**. It is never parsed: an unread form read as a form with every
  field blank looks exactly like one somebody submitted empty.

## A zip and an email are wrappers, not documents

`lib/underwriting-workbench/intake/{zip,eml,normalize}.ts`. A broker sends
the whole pack as one `.zip` for their own convenience, or forwards it as one
`.eml` with the real documents riding along as attachments — neither is a
document itself, and `expandIntakeFiles()` removes both before classification
ever runs, so everything after it reads the same flat list of PDFs,
spreadsheets and text files it always did.

- **One normaliser, every caller.** `expandIntakeFiles()` runs first inside
  `ingestSubmission()` itself, not in the STQ pipeline route — so the
  `/api/underwriting-workbench/ingest` route, `verify-uw-intake.ts` and
  `sample-run.ts` all gained zip/email support from one change rather than
  needing it added at each call site.
- **Junk a zip tool adds without being asked never reaches classification.**
  `__MACOSX/`, `.DS_Store`, `Thumbs.db` are dropped in `unzipSubmission()`.
  Reaching classification, each would become a document the workbench cannot
  place and reports to the underwriter as a gap in the submission — a
  fabricated problem, not a found one.
- **An `.eml`'s attachments are real documents**, so they flow back through
  the same expansion pass an attached zip would — an email with a zipped pack
  attached and a zip containing a forwarded email both resolve to the plain
  files intake already knows how to read. `MAX_EXPANSION_PASSES` bounds this
  at five rather than trusting nesting depth to stay reasonable.
- **The body becomes its own text document**, named `<original> (email
  body).txt`, carrying `From:`/`Subject:` as a short header — not folded into
  narrativeText directly, so it is still a document with a name and reads
  like the covering note it is.
- **This is a different path from the inbound-email webhook**
  (`app/api/underwriting-workbench/inbound-email/route.ts`), which receives
  an email provider's already-split multipart POST and holds submissions in
  `uw_inbound_submissions` for review before anything runs. A `.eml` upload
  here is a person choosing to run a submission now, from a file they already
  have — the two never call each other and neither is a stand-in for the
  other's review step.
- **No model is called.** `adm-zip` and `mailparser` are archive/MIME
  readers, not extraction — the same "figures read from cells" reasoning
  that keeps validation, exposure and loss deterministic applies here to
  file formats instead of numbers.

Verified by wrapping a known-good shipped pack in a zip and asserting the
result is identical to uploading it unwrapped — document count, schedule
totals, loss run counts, what needed review, what was unreadable — rather
than asserting properties of a fixture built for the test, which would only
prove the code agrees with itself. `npm run verify:zip-eml-intake`.

## Sending a broker request by email

`lib/underwriting-workbench/stq/email.ts`, over Resend's plain HTTPS API — no
SDK, the same "one fetch call, one result shape, degrades if unreachable"
footprint as the LLM providers in `llm.ts`. `RESEND_API_KEY` unset means the
request is still built and recorded; only the send is skipped, and the
response says so rather than reporting a delivery that did not happen.

**The trigger is code, not a model.** `POST
/api/underwriting-workbench/stq/runs/[id]/broker-request` already decides
*what* to ask for deterministically — `buildBrokerRequest()` reads missing
required documents and failed validation rules straight from the dossier. This
only sends the email that decision already justified; nothing here asks a
model whether the submission looks incomplete.

**The recipient is supplied, not extracted.** No document this workbench
parses declares a broker's email reliably enough to trust unattended, so the
route takes `broker_email` in the POST body from whoever is sending the
request — the same way the files that started the run did. Missing it, or a
missing `RESEND_API_KEY`, are both reported as a plain reason on the response
and on the `uw_stq_broker_requests` row (`email_sent`, `email_provider`,
`email_reason`), never as a silent no-op.

`components/workbench/broker-request-panel.tsx`, on the Dossier tab's
"Outstanding from the broker" panel, is the one place that types in the
address and calls the route — a saved run only (`canSend`), for the same
reason `DecisionPanel` gates on it: a live sample has nothing to attach a
request to.

### The email itself

`stq/broker-email.ts` is the one composer for both routes that write to a broker
(intake checklist and run broker request), plain text and HTML. Greeting (the
contact name if typed, else "Dear Colleague", never invented), what was received,
what is still needed grouped by whether it holds the quote, each with why, the
sign-off, then FAQs (sending documents, what happens next, the quote date,
quoting on partial information, who to contact). The FAQ never promises a quote
while a required item is outstanding. Signature from `UW_SIGNATURE_NAME`,
`UW_SIGNATURE_TEAM`, `UW_COMPANY_NAME`, `UW_CONTACT_EMAIL`. `npm run verify:broker-email`.

## The missing-document API — another system asks, the broker is emailed once

`POST /api/underwriting-workbench/stq/missing-documents`, over `stq/broker-chase.ts`
(rules) and `stq/broker-chase-store.ts` (table `uw_stq_broker_chases`). A portal, a
policy admin system or an email gateway sends a submission — its documents (JSON
base64 or multipart `files`) or the `run_id` of a run we hold — with its own
`submission_key` and the broker's address. The intake checklist runs, and **only a
missing mandatory document sends the email**; an optional gap is recorded and
reported, never chased. `GET ?submission_key=` returns every request for it.

- **The trigger is the checklist, never a model**: `evaluateIntakeChecklist()`, the
  same function as the intake screen, over the line's config. The email is
  `renderChecklistRequest()`. The caller supplies documents and an address, never a
  list of what to ask for.
- **One email per submission and gap.** The row is claimed before anything is sent;
  a unique index on (caller, submission_key, fingerprint) makes the claim atomic, so a
  retry or five concurrent calls send one email. A different gap is a new request. A
  `not_sent` request may be retried; a `pending` one (outcome unknown) never is.
- **Every outcome is a row**: `sent`, `not_sent` (and why: no address, invalid, daily
  cap, provider error), `no_mandatory_missing`, `not_checked`. A check that did not
  run is never "nothing missing", and never blocks a later check that can.
- **Refuses rather than degrades**: no `UW_BROKER_API_TOKENS` → 503 (an open endpoint
  that sends email is a relay); no database → 503 (a retry could email twice). Exempt
  from the demo login only because it checks its own per-caller bearer token.
- **Limits**: requests per caller per minute, emails per broker address per day
  (`UW_BROKER_API_RATE_PER_MINUTE`, `UW_BROKER_API_RECIPIENT_DAILY_CAP`).
- **The webhook is signed or not sent**: `X-Workbench-Signature: t=…,v1=HMAC-SHA256("t.body")`,
  `verifyWebhookSignature()` for the receiver, three attempts, outcome recorded on the
  row. The URL comes from `UW_BROKER_WEBHOOK_URL`, never from the caller.
- A sent request against a run moves it to `AWAITING_BROKER`, best-effort.
- **No reminders yet**: one email per gap. Chasers are a separate decision.

`npm run verify:broker-chase`.

## The intake checklist

`lib/underwriting-workbench/stq/intake-checklist.ts`. The moment documents are
classified, before validation or any model call: has the broker sent what the
line requires? `requiredDocuments` in the line's JSON config is the insurer's
checklist; the difference between it and what intake classified is the answer,
by the same `findMissingDocuments()` the deep validation step uses.

- **Complete continues; incomplete asks.** A missing *critical* document
  disables "Use in submission" on the intake screen; a missing optional one is
  shown but does not block.
- **The email is built from the config, never from the client.** The checklist
  route takes only the kinds of document that arrived and recomputes what is
  missing. It says why each item is needed, in words, never a kind or code.
- **Two ways in.** The intake screen (underwriter types the broker's address)
  and the inbound-email webhook, which replies to the sender automatically
  when `UW_INTAKE_AUTO_REPLY=true`. It is opt-in because the endpoint is a
  public URL and a relay that answers anyone is an abuse vector. The outcome,
  including why no reply went, is recorded on `uw_inbound_submissions`.
- **The run screen pauses on a missing critical document.** `/runs/new` posts the
  pack to `stq/precheck` first (classify + checklist, nothing saved, no assessment).
  A missing critical document opens a dialog: **Email broker and stop** (the
  checklist email; the run does not start) or **Continue the run anyway** (every
  step runs and the dossier records the gap). A failed check is asked about, never
  treated as a pass. Optional gaps do not pause. The gate is on the screen only:
  `stq/process`, the seeder and the checks call the pipeline directly, unchanged.
- **No checklist is not a complete one.** A line with no config says so.
- **Intake-time requests are not saved**; there is no run to attach them to,
  and the screen says so.

## The workflow states

`lib/underwriting-workbench/stq/state.ts`. A submission's position is an
explicit logged state because the business asks questions of it, and four of
them exist for facts no other column carried:

| State | The question it answers |
|---|---|
| `AWAITING_BROKER` | What is out with the broker? `INCOMPLETE` also covers the packs nobody has chased. |
| `UW_APPROVED` | Which decisions agreed with the workbench? |
| `UW_OVERRIDE` | Which did not? The override flag as a state, so the ledger shows it without opening the decision row. |
| `QUOTED` | What was actually issued? `QUOTE_READY` is the workbench's position; `QUOTED` is an act with a date and a person on it. Counting the first as the second turns "quotes issued" into "dossiers the machine finished". |

Rules, pinned by the state-machine section of `verify:uw-stq`:

- **A quote cannot be issued from a dossier nobody decided on.** `QUOTED`
  follows a decision or `QUOTE_READY`, never `DOSSIER_READY` directly.
- **An issued quote cannot go back to being one nobody sent.** It can be
  declined — a quote can be withdrawn — but not un-issued.
- **Every declared state can be reached.** The check walks the transition table
  from `RECEIVED`: a state nothing reaches is a label, not a state.
- **Transitions go through the machine, never as a string into the row.** The
  decision and broker-request routes both do, and a refused transition is
  reported rather than silently skipped — the decision is still recorded,
  because losing it would be worse than losing the state change.

`isAwaitingDecision()` is what the Decision Centre's queue counts, and both its
exclusions matter as much as the inclusion: a decided run is finished work and
one awaiting the broker is somebody else's turn. That tile previously filtered
on a state called `DECIDED` and a quote status called `issued`, **neither of
which this workbench has ever produced**, so every run counted as an open
decision including the ones already approved, declined and issued. A filter
written against a value that does not exist fails silently and in the direction
of a bigger number.

`STATE_LABELS` carries the plain-English phrase for each. `UW_OVERRIDE` on a
screen is jargon the same way a bare rule code is: it reads as a system status
rather than as "an underwriter priced it differently".

## What changed — the broker loop as a comparison

`/underwriting/runs/compare?ref=…`, over
`lib/underwriting-workbench/stq/run-diff.ts`. The ledger keeps both runs of a
submission because "what changed when the engineering report arrived" cannot be
answered from a row that was overwritten. Until this screen, nothing answered
it: you opened both runs and compared them from memory.

Four rules, pinned by `npm run verify:run-diff`, which runs the shipped pack
twice — once without the held-back document, once with it — rather than
comparing two hand-written dossiers:

- **The clock decides which run is newer**, not the order the ids arrive. A
  comparison that reads backwards tells the opposite story with the same
  numbers.
- **Two submissions are refused.** A delta between two insureds is arithmetic
  with no meaning and looks exactly like a finding.
- **Absent is not zero.** A run that reached no appetite position has no
  composite; reporting that as a fall invents a deterioration. Those fields say
  which run did not establish them.
- **Cleared, still open and newly raised are three lists.** The second is the
  one an underwriter reads, and it is only headlined when something else moved
  — on two identical runs, "six findings still open" reads as a result when the
  result is that nothing changed.

## Assurance — the screen the sign-off reads

`/underwriting/assurance`, over `lib/underwriting-workbench/stq/assurance.ts`.
Everything on it was already recorded and none of it was visible, so the three
questions asked by the people who did not write the pipeline had no answer:
which model is answering, how often does this degrade and why, and where does
the model disagree with the arithmetic.

- **A call nobody answered is its own outcome.** The provider column is null
  when the whole chain failed, and folding those into a provider row — or into
  one called "unknown" — turns a failure into a working mix.
- **Disagreement keeps its direction.** `anchor.modelScore` sits beside the
  computed score, so the gap is signed: a model scoring a risk worse than the
  documents support is a different finding from one scoring it better, and an
  unsigned average hides exactly that.
- **No accuracy, and no confidence.** Nothing here is graded against an
  outcome, so a figure called accuracy would be inventing a benchmark.
- **A dimension code never scored is not reported as agreement.** It was never
  overruled, so there is nothing to compare.

## The demonstration packs (samples A to I)

`scripts/make-demo-packs.ts` builds `SUB-2026-0101`…`0105` (`UK-PROP-2026-11`…`15`) in
the shape of a real UK renewal pack the user supplied: broker email (.eml), cover note,
proposal form, current and prior-year schedules, five-year claims, carrier loss run, risk
survey, sprinkler certificate, current policy schedule, draft slip, accounts extract, flood
screening report, attachment index — PDFs from a small text-layer writer
(`scripts/lib/mini-pdf.ts`; installing a PDF library is blocked by the network policy),
spreadsheets from the shared `stq-pack` builders. A is clean (GREEN, no finding); B's
survey is held back as the broker's reply; C is RED (fire loss, Flood Zone 3, EPS panel,
open high-priority actions); D disagrees with itself (totals, premises, turnover,
duplicate, missing address); E is ambiguous and pauses the run screen. The live sample
screen runs D (`LIVE_SAMPLE_PACK`). F and G (`0106`, `0107`) are the London-market packs:
an MRC slip replaces the draft slip (see "Following a lead in the London market").
H and I (`0108`, `0109`) are marine cargo, built by `scripts/make-cargo-packs.ts`.
**`SUB-2026-0001`…`0003` stay as the check suites'
fixtures** — their seeded defects are what the checks insist are found.

Running the user's own pack through intake found six reading defects, each fixed at its
cause and pinned by `verify:demo-packs`: an email read as financial statements; an
accounts extract read as a proposal form ("proposal form" mentioned in its commentary);
"Proposer / trading name" and "Company registration number" mis-labelled; a survey's
"Survey date:" inside a `|` header line and its `R-07-02 | High | …` register unread; a
"Reconciliation gap" line counted as a location; and **an action reading "Provide
completed thermography evidence" marked as completed** — in a register line, status
comes only from an explicit marker or the "Open recommendations" heading. Reference
documents (sprinkler certificate, policy schedule, draft slip, flood screening, attachment
index) are recognised by title before every other rule and shown, not scored.

## The submission reference

`UK-PROP-2026-NN`, allocated **per submission, not per run**
(`stq/sample-pack.ts`). The broker loop deliberately runs one submission twice
and the comparison screen reads both under one reference; a number that
advanced on every run would turn those into unrelated records with nothing to
compare. Each shipped pack carries a fixed `marketRef`; an uploaded submission
takes `nextSubmissionRef()` over the ledger's existing references.

The next number comes from the **highest** reference, never a row count: a
deleted run must not hand its number to a different insured, because the
deleted row may still be cited in an email or a file note.

The pack's `ref` (`SUB-2026-0001`) stays as its identity on disk and is never
shown. Insured names are invented and European — a fabricated loss history
attached to a real company's name is a misrepresentation, and this workbench is
built to look authoritative enough that it would be believed.

## Getting this running on someone else's machine

Always give the shortest path that ends in a working command, and prefer
installing a missing prerequisite over working around its absence. A ZIP
download with files copied by hand updates wrong on the second change — a stale
file, a half-applied fix, a fix tested against a server started from the old
folder. Every one of those looks like a product bug and costs a debugging cycle.
Installing Git and cloning takes ten minutes once, then `git pull`.

`npm run db:apply` needs `psql`, which a Windows machine typically lacks. The
route with no install is `supabase/bundle.sql` pasted into the Supabase SQL
editor, with `DATABASE_URL` left blank — the bundle is committed so it can be
copied straight from GitHub.

## Errors on screen

`stq/plain-reason.ts`. The pipeline records a provider's message verbatim,
which is right for an audit trail and wrong for a dossier: an underwriter was
shown `Groq 404: {"error":{"message":"The model … does not exist"}}`. Two
readers, two needs — this translates for the screen only and changes nothing
stored.

- **An unrecognised message is never passed through.** It is the one least
  likely to mean anything to a reader.
- **No message drifts toward the reassuring.** A step that did not run must
  never read as one that ran and found nothing.
- **A step identifier is never shown**; `appetite_and_pricing` reads
  "Appetite and pricing".

Pinned by `npm run verify:decision-centre`.

## Asking the book where something is

`lib/underwriting-workbench/stq/ask.ts`, surfaced on the Decision Centre, over
`stq/ask`. Where has a submission got to, which step did not run, what is with
the broker, what is waiting on me, what has actually been quoted.

**No model is called.** Every one of those is a fact in a row, and the rule that
keeps scores and prices deterministic applies unchanged: a fabricated status
reads exactly like a real one and is acted on rather than checked. The fact is
looked up and the sentence composed from what was found — so the answer cannot
be wrong about the record, and it is exactly as useful on a day the provider is
refusing calls.

- **It refuses rather than guesses.** A question outside the set says so and
  names where the answer lives — the per-run copilot, which reads that dossier.
  An assistant that always produces something trains people to believe it.
- **It reuses `isAwaitingDecision()`** rather than restating the queue rule. A
  second copy drifts, and the copy still counting the old set is the one
  somebody is reading.
- **A price reached is not a quote issued**, and real and synthetic are never
  totalled together — the same two distinctions the ledger makes.
- **Every answer carries its basis** and links the runs it read.

- **A question asking for an opinion is refused before anything is matched.**
  "Should I write this risk?" contains words that look like a status query, and
  the check suite caught it being answered with a list of RED submissions —
  data in the shape of the judgement asked for, which reads as agreement.

`components/workbench/copilot-launcher.tsx` puts it on the shell, so it is
reachable from every screen rather than one. The opening questions are the set
it can answer, shown rather than described, so the boundary is visible before
somebody hits it.

Pinned by `npm run verify:ask`, which is mostly about what it must not do:
invent a state, answer about a submission that is not there, or sound confident
outside its set.

## The demo book — a workbench with history behind it

`npm run seed:demo` puts a book of transactions through the workbench so the
ledger, the Decision Centre and the KPI dashboard can be shown with history
rather than one run made a minute ago. The book itself is
`lib/underwriting-workbench/stq/demo-book.ts`, and `verify:decision-capture`
asserts its shape.

Three rules, and they are why it is not fourteen inserts:

1. **It writes nothing itself.** Every run goes through `/stq/process` and every
   decision through `/stq/runs/[id]/decision`. Those routes compute the override
   flag, mark the run synthetic and back-link the audit rows. A seeder writing
   rows directly is a second writer, and whatever it forgets is missing from
   seeded history only — which is the history a demo is read from.
2. **Nothing is backdated.** Each row carries the moment it actually ran. A
   ledger spread convincingly across three weeks is a fabricated record.
3. **It deletes nothing**, and it refuses to run without a database rather than
   appearing to work. `--without-database` runs the book as a pipeline smoke
   test and says plainly that nothing is kept; `--dry-run` prints the plan;
   `--repeat N` puts the whole book through N times, which is real repetition —
   each pass runs every pack again, so a fuller ledger costs the time the work
   would have cost.

Part of the book issues its quote and part of it goes out to the broker, so
`QUOTED` and `AWAITING_BROKER` are states with rows in them rather than labels.
Part of it is deliberately left undecided, because an underwriter's queue
is never empty and "silence is not agreement" is only visible when something is
silent. Every seeded decision is on a synthetic run, so the agreement rate stays
**unavailable** — demo clicks cannot carry a set over the reporting floor.

## A UK book, in UK terms

Every submission carried a UK reference, a British insured and a premium in
sterling while the schedule rows read `Columbus, OH, USA`, exposure grouped by
Gulf Coast and Midwest, and the perils rated were wildfire, hurricane and hail.
A UK underwriter reads one of those addresses in about four seconds, and
everything beside it is then in question.

`stq/profiles/uk-geography.ts` is the market layer: postcode → area → region,
postcode → sector, and `UK_CAT_REGIONS` — the **flood**-exposed ones, because
in this market flood is what concentrates and windstorm is what spreads.

- **The packs are British risks.** Sums insured not TIV, Day One reinstatement,
  a stated BI indemnity period, ABI trade codes, sprinklers to LPC rules and
  LPS 1048, composite panel (EPS core) named where it exists, Environment
  Agency flood zones. The model's own scoring exemplars are UK risks too — they
  are what the scorer reasons from, and three US examples taught it US perils.
- **A postcode is a lookup, never a geocode**, and every screen that groups by
  one says so. A location's real flood position turns on a few metres of
  elevation.
- **`bySector` is the accumulation view** (`/underwriting/runs/[id]`, Dossier
  tab, `components/workbench/accumulation-panel.tsx`). A sector is ~3,000
  addresses — the scale at which one event reaches several sites — and it is
  the question the regional rollup cannot answer. **Length is money; the flood
  zone is a labelled pill, never the bar's colour**, so no reader has to
  separate two variables on one channel. It is deliberately **not a map**: pins
  on an outline claim a precision this does not have.
- **A row with no postcode is kept and labelled**, never dropped. Dropping it
  shrinks the denominator and every share becomes a share of a total nobody
  stated. A sector with no flood zone supplied says so — "nobody told us" and
  "low risk" are different facts.

Re-cutting the data found five defects that had nothing to do with geography,
each sitting behind an American assumption. They are the reason this is worth
writing down: **a fixture that never changes stops testing the parser and
starts describing it.**

1. A **column header was read as a declared total** — "Total Sum Insured" over
   the values column matched the summary-sheet pattern, so the clean pack
   failed reconciliation against a figure nobody declared. A declared total is
   now a label with a value beside it, which a row a dozen cells wide is not.
2. A **UK summary sheet declared nothing**: the reader knew "Total Insured
   Value" and not "Total Sum Insured", so the reconciliation check silently did
   not run.
3. A **proposal form was not a form.** Intake recognised ACORD and nothing
   else, so a British proposal form fell back to prose and the insured's name,
   turnover and dates came back null. Widening it immediately caught the
   broker's covering email, which lists "- Proposal form" among its
   attachments — so a document that announces itself as correspondence is never
   read as a form.
4. A **qualified sprinkler answer read as no answer.** "Yes — LPC rules, LPS
   1048 certificated" became status-unknown, the protection score lost its
   anchor, and the price moved back onto the model's opinion.
5. **ARC monitoring and Fire and Rescue attendance times were invisible** to
   the survey reader, which knew only "central station" and "brigade response".

**The outstanding-information list is written to a broker, so it is written in
words.** It printed parser field keys — `naics (blank on
02_Application_Form.txt)` — which is a bare rule code by another name, and half
of them asked a UK broker for American classifications their form has no box
for. `FIELD_REQUESTS` maps a field to what to ask for; a field absent from it is
one nobody decided was worth chasing and is left off rather than dumped.

## The quote, as the market reads one

`lib/underwriting-workbench/stq/quote-sheet.ts`, on the **Quote** tab of a run.
The workbench produced a quote that read like a system record — a status, a
premium range, a list of subjectivities. What a UK broker receives is the set of
terms the risk is placed on, and the difference is not cosmetic.

**No model is called.** It is arithmetic over figures the pipeline already
fixed, for the same reason scores and prices are: a quote is the most
consequential artefact here, and a fabricated number on one is acted on rather
than checked.

- **Sums insured are summed from the rows, never from the summary sheet.**
  Where the two disagree that disagreement is already a validation finding, and
  a quote built on the broker's assertion would price the figure the workbench
  just challenged.
- **IPT is shown beside the net premium, never folded into it.**
  `IPT_STANDARD_RATE` is 12% — a statutory rate, so a named constant with its
  date and source, not a number inside a sum. Net and gross are two different
  amounts of money and only one of them is the insurer's.
- **The rate is per mille on the net premium.** It is the one figure comparable
  across risks, and including IPT would overstate every price.
- **A term nobody stated reads "not stated", never a market default.** "24
  months" against a submission that never mentioned an indemnity period is a
  term the broker never asked for and the insurer never agreed. `SUB-2026-0003`
  is the control: every field comes back null.
- **A referred or declined sheet still shows its terms**, because what would
  have been quoted is exactly what the underwriter is deciding about.
- **The written line is stated, not implied.** Subscription placement is not
  modelled, so every premium is for a 100% line and the sheet says so — a
  premium silently covering the whole risk reads identically to one sized to a
  line.
- **Clause references carry their words and their caveat.** Printing LMA3100
  implies a wording has been selected, and nothing here selects one.
- **Blockers and subjectivities are sentences.** The record says `C001 did not
  run` and `Confirmation of: … (blank on 02_Application_Form.txt)`; both are
  right where an underwriter checks a finding and wrong on a document that
  leaves the building.

## What a demo costs, and the short book

A free hosted tier is metered per minute and per day — Groq's is 8,000 tokens a
minute and 200,000 a day — and one submission costs about **8,000–10,000 prompt
tokens across five model calls**, whatever the pack. Most of that is derived
context (the scoring input and the memo input), not the documents: the smallest
shipped pack costs 7,900 and the largest 10,200. **Shrinking a pack does not
meaningfully cut the bill.** The lever is how many runs, not how big they are.

So the cost is stated where somebody chooses, and the full book is not the
thing to run on the morning of a demo:

- `DemoScenario` carries **`complexity`** (Low / Medium / High — how hard the
  submission is to underwrite), **`quickDemo`**, and **`cost`** in model calls
  and prompt tokens. Complexity and cost are separate fields because they are
  different questions: the ambiguous pack is the cheapest to run and one of the
  harder ones to underwrite, and a single "simple" label would mislead in both
  directions.
- **The cost is measured, not estimated.** `npm run verify:demo-cost` puts every
  scenario through the real pipeline against an in-process OpenAI-compatible
  endpoint that answers from the JSON Schema the caller already sends, and fails
  if a stated figure has drifted past `COST_TOLERANCE`. It spends nothing, so it
  runs in CI. A budget nobody re-measures is a number somebody once guessed.
- **A quick-demo scenario runs every agent.** The same check insists its dossier
  is `full`, that `stepsNotRun` is empty and that every catalogue step was
  recorded — read from `STEP_CATALOGUE.length` rather than a hardcoded count,
  so adding a step (as reconciliation and COPE did) tightens the check rather
  than needing one. A scenario that fits the budget by skipping half the
  pipeline demonstrates a shorter pipeline, and the audience is being shown
  every agent.
- **No single request may approach a per-minute allowance.** A request larger
  than the whole allowance is a **413**, and 413 is not something pacing fixes —
  waiting does not make an oversized request smaller. `plain-reason.ts` keeps
  that distinction on screen, above the 429 pattern, because Groq's 413 body
  carries `rate_limit_exceeded` and would otherwise read as "wait and retry".
- **`QUICK_BOOK` is a filter over `DEMO_BOOK`, never a second list.** Four
  entries holding the same shape as the long one — something quoted, something
  with the broker, something undecided. Two books drift, and the one nobody
  re-reads is the one that gets seeded.

## The decision, and the agreement rate

Non-negotiable 8 in code: the override flag is computed **on the server** by
comparing the decision against the recommendation, overriding requires a reason,
and the dossier is snapshotted so a decision can be reviewed against what the
underwriter was actually looking at. The Decision tab
(`components/workbench/decision-panel.tsx`) **pre-selects nothing** — a default
is a nudge, and a one-click Approve on a pre-ticked box is not a judgement
anyone can defend in a file review.

`lib/underwriting-workbench/stq/decision-stats.ts` is the only honest source for
an "AI acceptance rate". Three rules, each pinned by
`npm run verify:decision-capture`:

1. **Silence is not agreement.** An unreviewed run is undecided, reported
   separately, and never in the numerator *or* the denominator.
2. **A decision on a synthetic run is a demo click.** Counted separately, and it
   cannot carry the set over the reporting floor.
3. **No rate below `MIN_DECISIONS_FOR_RATE` (10).** "100% agreement" over two
   decisions is not a finding, it is two decisions.

`Amend` is an override. The workbench said quote at this price and a human
changed the price — that is a disagreement, not a near-agreement.

The breakdown by recommendation and band is the actionable half: every `Refer`
overridden to `Approve` is a threshold set too low, and nothing else in the
workbench would surface that.

**An override reason is only ever stored on an override.** The route writes
`override_reason: overrideFlag ? overrideReason : null`, so text saying the
underwriter agreed can only be saved on a row flagged as a disagreement. Six
demo-book entries read "Agreed with the workbench position; no override." and
one was duly recorded against `Approve — override of Refer`: no OFSI list, so
C001 reported `NOT_RUN`, the quote was withheld, the workbench's position was
Refer and the same Approve became an override. An audit row contradicting its
own reason is worse than one with no reason at all.

Whether a decision turns out to be an override is **not the book's to know** —
it depends on the run. So each reason is written for the case it is kept in,
and `verify:decision-capture` refuses any that claims agreement. Length was
already asserted; consistency was not, which is how this reached a saved row.

A corollary for anyone seeding a demo: **run `npm run fetch:ofsi` first.**
Without it every clean-pack Approve is correctly recorded as an override, and
the agreement rate reads worse than the book intends.

## Anchored scores — the price must not move between identical runs

Two live runs of the sample pack through the same model at temperature 0 scored
loss history 15, then 12. Composite 43 → 40. **Indicative premium £547,787 →
£581,645.** The rate table is deterministic; its input was not — every
dimension score is a price multiplier.

`lib/underwriting-workbench/agents/anchored-scores.ts` sets the score by code
for every dimension a parsed document can answer, and `LineConfig.scoreAnchors`
says which. Property anchors loss history (loss run), protection systems
(sprinkler column) and catastrophe exposure (TIV in the profile's cat regions);
Cyber anchors claims history. Construction and occupancy stay with the model —
that is the judgement a scorer is for.

Rules, pinned by `npm run verify:score-anchors`:

- **The model's score is replaced, and kept beside the replacement** as
  `anchor.modelScore`. The disagreement is evidence: a model scoring loss
  history 60 against a loss run showing 1.5 claims a year is a prompt problem.
- **A formula with no input returns null and says so.** No loss run → the
  model's score stands and `notAnchored` names it. A sprinkler column more than
  half unknown is not scored over its minority.
- **Anchoring happens before the composite, pricing, memo or routing read a
  single score**, so nothing downstream can see the model's figure for an
  anchored dimension.
- The basis prints the arithmetic with the figures in it, so an underwriter
  can disagree with a specific deduction rather than with "the score".

The STQ layer builds `AnchorInputs` from its own exposure and loss analyses
(it alone knows the cat regions); the assessment pipeline derives loss and
sprinkler inputs from parsed attachments when called without them.

## Submission truth — never silently pick a value

`lib/underwriting-workbench/stq/reconciliation.ts`. Every critical field a
broker's pack could disagree with itself on — total sum insured, location
count, revenue, loss incurred — becomes a ledger row, whether or not its
sources agree. Validation already ran these comparisons (V001 total TIV,
V006/V011 revenue, and so on) and already kept both figures in a finding's
evidence; a validation finding only exists on failure, so nothing before this
said, in one place, *pass or fail*, which figure the rest of the pipeline
actually treats as authoritative and why. This is the same arithmetic
restated as an always-shown record, not a new rule.

**No model is called.** The comparisons are lookups and percentage
differences over figures `declared-totals.ts` and the intake parsers already
read from cells.

- **Every source is kept, conflict or not.** A `ReconciledField` carries every
  value found in `sources[]` — never trimmed to the winner. The declared
  figure stays visible even once it loses, because a reader arguing with the
  reconciliation needs to see what it was reconciled away from.
- **The computed figure always wins over a declared summary total**, the same
  policy `quote-sheet.ts` already states for sums insured: a total summed from
  the pack's own rows outranks the broker's own summary sheet, because the
  summary sheet is exactly the thing being checked. `reason` says so in
  words on every row, not only the ones that disagree.
- **A field with only one source is not a conflict wearing a disguise.** The
  reason says plainly that nothing else in the pack declared a second figure
  to check against, rather than implying a comparison that never happened.
- **The clean pack is the control.** `SUB-2026-0002` reconciles with zero
  conflicts across every field — a ledger that manufactures a disagreement in
  a working pack scores identically to one that works, the same rule
  `verify-uw-stq.ts` already holds the pack to for validation findings.

## COPE — Construction, Occupancy, Protection, Exposure

`lib/underwriting-workbench/stq/cope.ts`. Not a new extraction: every figure
was already parsed by the schedule reader (construction, occupancy,
sprinklered) or already computed by `exposure.ts` (TIV, sector, flood zone).
This groups and counts them, at account level and per location.

**No model is called.** It reads the same schedule `exposure.ts` already
read, plus the sector flood zones that analysis already grouped — nothing
here re-parses a document.

- **Runs after exposure analysis, not alongside it**, because it reads
  exposure's own sector output. The same reason triage waits for validation:
  a step that reads another's output is not independent of it, whatever else
  happens to be fast — `STEP_CATALOGUE` in `process-map.ts` gives it its own
  wave rather than folding it into the parallel four.
- **"Not stated" is its own bucket, weighted by TIV, never dropped or
  defaulted.** A construction mix that reads fully classified when a third of
  the schedule never said what it was would be the reassuring default this
  workbench exists to refuse.
- **A flood-exposed share is null, not zero, when no location carried a flood
  zone at all** — "nobody told us" and "nothing is flood-exposed" are
  different facts, the same distinction `accumulation-panel.tsx` already
  draws. Only Zone 2 and Zone 3 count as exposed; a schedule sitting entirely
  in Zone 1 reports 0%, not null, because its flood position is known.

## Evidence, on request

`components/workbench/evidence-drawer.tsx`. `EvidenceRef` and `FieldSource`
were already the evidence primitives every finding in this workbench
carried; before this, the same `document · locator` pair sat as static text
beside every finding. `EvidenceTrigger` is the one place that renders either
of them as a click, so the Dossier tab's validation and compliance findings,
the reconciliation ledger and the COPE location table all behave the same
way rather than each inventing its own popover.

**The drawer shows exactly what was captured** — document name, locator, the
value read — and says so on itself, rather than implying a rendering of the
source cell. Saved runs now keep their original files (see "The run as a
guided journey"), shown beside the fields on the document review step; the
drawer still does not highlight the cell, because nothing records a position
precise enough to draw one.

## The plain-English overview

`lib/underwriting-workbench/stq/run-narrative.ts` builds the thirty-second read
that leads the Dossier tab: headline, a line per agent saying what it concluded,
the blockers, the next action, and what the run does *not* establish.

It is **derived, not written.** Every sentence is composed from fields the
pipeline produced, so a run that did something different reads differently — a
hand-written summary would be the one part of this workbench able to describe a
run that never happened.

Two things it fixes that the process map does not need to:

- **No bare rule codes.** A step's decision statement (`"V001 failed
  (critical)"`) is fine on the process map, where the rule's full text sits
  beside it, and useless in a summary for someone outside the team. Validation
  and compliance lines are rebuilt from the findings themselves.
- **The limits sit below the next action, not behind it.** A summary easier to
  read than its caveats is one that gets read without them.

## Watching a run

`/underwriting/runs/new` runs a submission and streams NDJSON as it goes. Three
event types carry the traceability:

- `run_start` — **first event, before any work**, carrying the case id and run
  id. A run that then fails is still identifiable; if the id only arrived at the
  end, the runs that most need naming would be the anonymous ones.
- `step_recorded` — one per step, with `durationMs` (that agent's TAT),
  `elapsedMs` (running total), kind, status and what it decided.
- `run_complete` — the submission's overall turnaround and **the saved run id**,
  so the viewer can open the record. Emitted by the route, not the pipeline,
  because the row id is the route's knowledge.

`components/workbench/pipeline-board.tsx` draws those twelve steps **before the
first event lands**, grouped into the waves they actually run in (from
`parallelWith`, never a list in the component) and filling as they report. It
shows what is coming rather than only what has happened, which is the
difference between a room following a run and reading it afterwards.

**`step_recorded` is emitted from `ProcessRecorder.observe()`, not from the
pipeline's thirty-odd emit sites.** That is deliberate: the TAT a viewer watches
and the TAT on the saved process map are then the same measurement by
construction. A duration composed separately in the stream would be a second
stopwatch, and the two would drift the first time somebody moved one — silently,
in the direction of whichever number gets quoted more often.
`npm run verify:run-stream` asserts they are equal, step by step.

## The model chain

`UC4_LLM_PROVIDER` is no longer one-of. `resolveProviderChain()` in
`lib/underwriting-workbench/llm.ts` decides:

| Setting | Chain |
|---|---|
| unset / `auto` (default) | Ollama, then Groq, then Gemini — **each only when its key is present** |
| `ollama`, `groq` or `gemini` | exactly that one, **no fallback** |
| `ollama,gemini` | that order |

Groq sits ahead of Gemini in the automatic chain on **availability, not
preference**: a book of submissions run back to back exhausts Gemini's
per-minute free tier part-way through, and Groq's does not. Groq speaks the
OpenAI-compatible endpoint and supports strict `json_schema` on some models but
not all, so `callGroq` asks for it and drops to `json_object` **only** when the
API rejects the format — never silently to free text. Either way the caller
parses against the same Zod schema, so a non-conforming output still fails.

Three rules, each pinned by `npm run verify:provider-chain`:

1. **The audit row records who *served*, not who was configured.** `LlmCallResult`
   carries `provider` and `model`, and `agents/run.ts` writes those. A chain
   that fails over while the trail names the provider that did not answer does
   not merely lose information — it asserts something untrue about which model
   saw the submission. When nothing answered the column is **null**, not the
   configured name.
2. **An explicit choice is never silently substituted.** `UC4_LLM_PROVIDER=ollama`
   does not gain a Gemini backup just because a key is lying around — somebody
   comparing a local model's output must not have a hosted one answer instead.
3. **Fall back only for something the backup could fix** — unreachable host, 429,
   503. A schema violation or a bad key fails identically on the backup, and
   retrying there spends real money to reach the same error more slowly.
4. **A setting naming no provider is reported, never corrected.**
   `UC4_LLM_PROVIDER=grok` resolved to the local model in silence, so the run
   was merely slow and the setting looked honoured. Guessing what somebody meant
   is how the wrong model ends up serving a submission.

**A hosted model id has a shelf life.** A retired one answers 404, not a
deprecation warning, and a default pinned in code keeps naming it —
`llama-3.3-70b-versatile` was decommissioned on 16 August 2026 and every call
failed until the default moved. The 404 says the id has been retired and where
to find a current one, because otherwise it reads as a bug here.

**Degradation catches the outcome, not the cause.** The pipeline caught only
`ProviderUnreachableError`, so a missing key, an exhausted tier, a 429 past its
retries or a 503 aborted the whole run and tore the stream — discarding the
parsing, validation, exposure, loss and triage that had already succeeded. Every
block that calls a model needs the guard: the appetite block had none, and a
tier with quota for the extraction call but not the eight after it lost the run
at step nine. Pinned by the model-failure section of `verify:uw-stq`.

**A rate limit says when to come back.** Groq answers `try again in 43.53s` and
Gemini names a `retryDelay`; retrying on a fixed 1.5s ignores both. A free tier
metered at 8,000 tokens per minute against a submission needing 20,000 rejects
every attempt inside the same window, and the run degrades over a model that was
never unable to answer — only asked to be asked later. `retryAfterMs()` reads
the stated delay, capped at `MAX_RETRY_WAIT_MS` so one exhausted provider cannot
stall a run; past the cap, degrading and saying so is the honest outcome. A
message that states no delay returns **null**, not a guess.

**A window longer than the cap is not waited out at all.** A daily quota
answers `try again in 6m21s`; retrying inside a 75s cap reaches the same
refusal six times, and a measured run spent 377 seconds on one step before
degrading anyway. Past the cap the call gives up at once — the same outcome,
six minutes sooner, with the provider's reason recorded either way.

`verify:provider-chain` proves this against a provider that actually refuses —
an in-process server answering 429 with a stated delay, then serving — because
reading the source establishes that the code *mentions* the delay, not that the
run waits. `GROQ_BASE_URL` exists for that (and for a proxy or a compatible
gateway), and is read per call: an override captured at module load would be
ignored by anything importing the module first, which is how a configuration
option looks honoured and is not.

**A verification suite with no model configured proves the no-model path and
nothing else.** Every defect above needed a provider that was reachable and
unhelpful.

Paths that genuinely cannot know what served (the copilots) record
`providerChainLabel()`, e.g. `ollama→gemini` — intent, explicitly not service.

## Migrations

Thirty-eight files in `supabase/migrations/`, applied as **one bundle**:
`npm run db:bundle` writes `supabase/bundle.sql`, which is pasted into the
Supabase SQL editor. The bundle is committed so it can be copied straight from
GitHub without a checkout.

Because a bundle runs in one transaction, **the first statement that cannot be
re-run aborts everything and leaves a half-migrated database.** So every
migration is idempotent, and `npm run verify:migrations` enforces it in CI —
statically, with no database:

- `create table` / `create index` / `add column` carry `if not exists`
- `add constraint` sits inside a `do $guard$` block keyed on `pg_constraint`
- **a backfill is guarded by the same block.** `update ... set metrics_basis =
  'synthetic'` is right exactly once; on a second run it relabels real measured
  rows as synthetic, which is the reporting failure that column exists to
  prevent. Guard on something that only exists after the first application.
- filenames stay `<14-digit timestamp>_<name>.sql` — that prefix is what orders
  the bundle, and order is dependency order.

Adding a migration means: write the file, run `npm run db:bundle`, commit both.

**Row Level Security is on for every table** (`20261011090000`), with no
policies. The app only touches the database from the server with the
service-role key, which bypasses RLS, so nothing changes for the workbench;
the anon key, which is public by design, can read nothing. A **new table must
be added to that migration's list** — Supabase warns about any table created
without RLS, and that warning is correct. Add a policy only when a browser
genuinely needs to read a table.

**Submission reference allocation is a database sequence, not a read-then-write in the
route.** An uploaded submission's `UK-PROP-2026-NN` used to be computed by reading the
ledger's highest ref and adding one in application code — safe for one request, but the
row is not inserted until the pipeline finishes several minutes later, so two uploads
started close together read the same highest ref and landed on the same "next" one.
`uw_stq_allocate_submission_ref()` (migration `20260929020000`) does the allocation inside
Postgres with `nextval()` on `uw_stq_submission_ref_seq`, atomic under concurrency by
construction. Sample-pack runs are unaffected — they take their fixed `marketRef` directly
and never call this function, so the demo book can still run the same pack, and the same
ref, more than once.

### The check that needs a real database

`npm run verify:db-schema` pulls every table and column the code names in a
`.from(...).select(...)` and asks a migrated database whether they exist.

**Supabase column names are strings; nothing type-checks them.** Select a column
no migration creates and PostgREST rejects the whole query — and because every
read here is guarded to degrade rather than crash, what a user sees is an empty
panel, not an error. That is the silent-degradation failure one layer up from
the migrations.

It has already caught one: `uw_stq_runs.suggested_premium_expected` was selected
by the KPI endpoint, the Decision Centre and the ledger, and created by no
migration (it exists on `uw_submissions`). All three returned 500 against a real
database. Nobody noticed because with no database configured those paths return
before the query is built.

CI runs it against a throwaway Postgres service — no Supabase credentials
needed, since the bundle is plain SQL and the check uses `psql`. The same step
applies the bundle **twice**, because asserting idempotency statically is not
the same as watching Postgres accept it.

## To do (agreed, not started)

- **Marine hull.** Cargo is built (see "Marine cargo"); hull needs its own
  entities (vessel, classification, flag, P&I), a fleet schedule parser, a line
  config and packs.
- **Review the shipped London-market treaty** (30% quota share; £10m xs £5m with a £20m
  event limit and 2 reinstatements; £20m xs £15m with a £30m event limit and 1) and the
  **cargo limits** (per conveyance: sea £2.5m, air £750k, road £500k, rail £1.5m, post
  £25k; £5m at any one location) with the business before they are shown as anything
  but illustrative.
- **Cargo in the London-market book**, or marine hull next — the user to choose.
- **The Property ontology stays account level** (decided): no box per location.

## Git

Work on a feature branch, PR into `main`, rebase-merge (history is linear, no
merge commits). Commit messages explain **why**, not what — the diff shows what.
