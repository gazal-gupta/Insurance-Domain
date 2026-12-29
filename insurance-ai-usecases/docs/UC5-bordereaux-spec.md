# UC5 — Delegated Authority / Bordereaux Intelligence Workbench

**Status:** All ten phases done. Ten agents, two guardrails, the gold set, the API and the UI —
eight gates, 255 checks, plus an end-to-end run through the browser against a live model.
**Namespace:** `bordereaux-workbench` · route `/bordereaux` · API `/api/bordereaux-workbench/*`
**Market:** UK / London (Lloyd's delegated authority), applicable to any carrier–MGA binder relationship.

This document is the authority for UC5. It is written **before** any agent code, so that
the deterministic-vs-model split is a design decision on record rather than a description
of whatever got built. Method reference: [`skills/insurance-ai-workbench/`](../skills/insurance-ai-workbench/SKILL.md).

---

## 1. Why this use case, now

Delegated authority is **over 40% of Lloyd's total premium** and rising. The data that
governs it — the bordereau — is still passed as spreadsheets over email, in a different
shape from every coverholder and often a different shape from the same coverholder last
month.

The market's answer to this for six years was "wait for the central platform." That answer
expired in **March 2026**, when Lloyd's Council approved sunsetting the name and original
vision of Blueprint Two and pivoted the 2026–30 strategy to underwriting performance and
capital efficiency. Velonetic was refocused on incremental modernisation. Lloyd's now
describes the target state as *an ecosystem of intelligent solutions built on common data
standards and interoperability* — that is, standards without a central engine to enforce
them.

The obligation stayed. The centralised solution did not. What is left is exactly the gap an
AI layer over existing systems fills: structure the inbound data, check it against the
binder, keep the system of record and the human accountability intact.

### Current requirements (mandatory today)

| Requirement | Detail |
|---|---|
| **Coverholder Reporting Standards v5.2** | Mandatory for risks/claims attached to binders incepting from July 2017. Core dataset of regulatory, tax, premium and claims fields across all classes and territories. Released August 2019 and **unchanged since** — the standard has been frozen for seven years while the data problem grew. |
| **Three bordereau types** | Risk/premium (40–60+ fields), claims (30–50+ fields), technical account. All three must reconcile to each other. |
| **DDM / DA SATS** | Delegated Data Manager live for Lloyd's DA business since 2018, mandated for Lloyd's Europe from YoA 2019; DA SATS is the mandatory data-exchange system for Lloyd's Europe. Both consume v5.2. |
| **Submission windows** | Typically 15–20 business days after period end; individual binders often impose tighter terms. |
| **DCOM** | Delegated Contract & Oversight Manager — central binder registration. The machine-readable binder is becoming the norm. |

### Future requirements (the 12–18 month window)

- The **FCA expands its oversight review to delegated authority models and remuneration
  arrangements from Q2 2026**, findings expected early 2027. A parallel review concluding
  Q4 2026 may change the nature and volume of data intermediaries must report.
- **Consumer Duty at three years**: TR24/2 found many GI firms not delivering fair value;
  investigations are open. Firms must **monitor actual outcomes**, and an MGA cannot defer
  that responsibility to the insurer whose paper it writes.
- Common data standards + interoperability replace the single-platform vision, which makes
  the mapping problem **permanent, not transitional**.

**The strategic bet:** the bordereau is about to stop being a finance artefact and become
the regulatory evidence base for customer outcomes. No bordereaux pipeline in the market is
built for that. UC5 builds for it now (Agent 9).

### The challenges, and which are actually AI-shaped

| Challenge | Right tool |
|---|---|
| Format drift — different headers, order and errors every coverholder, every month | **Gen AI** — semantic header mapping is the step every platform still leaves manual |
| Mapping errors — one mismapped field distorts premium, aggregate and loss reporting for a whole programme | **Hybrid** — model proposes, code validates and can refuse |
| Binder breaches — GPIL/EPI overrun, out-of-territory, out-of-class risks caught months late at audit | **Code only** — must be reproducible and clause-cited |
| Reconciliation across risk / claims / technical account | **Code only** |
| Query chains — missing fields and bad currencies trigger multi-day email threads | **Gen AI** — drafting queries and audit findings |
| Late or absent bordereaux — late data, late reserving decisions | **Code** — timeliness monitoring |
| Outcome evidence for the FCA | **Hybrid** — statistics in code, interpretation by model |

---

## 2. Scope

**In scope.** Ingest a risk/premium or claims bordereau (xlsx/csv) plus the governing binder
(PDF), map it to CRS v5.2, validate it, check every row against the binder terms, screen for
sanctions and premium-tax errors, reconcile claims to risks, monitor coverholder performance
and outcomes, and produce an audit pack — with every finding traceable to a source cell and
a binder clause.

**Out of scope.** Live submission to DDM / DA SATS (no sandbox access). UC5 validates
*before* submission, which is the useful half. Also out: premium settlement/funds flow,
policy administration, and rating.

---

## 3. The three design rules specific to UC5

These sit on top of the governing rule — *a decision that must be reproducible, or that a
model could fabricate, does not go to a model.*

### 3.1 Rows never go to a model

A bordereau is 5,000–50,000 rows. The LLM sees **the header row plus ~5 sample values per
column**, and nothing else. Every row-level judgement is code. This follows from the
governing rule, and it is also the only thing that makes the economics work: one file costs
a handful of model calls regardless of row count.

### 3.2 A citation is a cell coordinate, not a page quote

UC4's citation guardrail translates directly. Every finding carries
`{sheet, row, column, raw_cell_value}` and code **re-reads that cell** to confirm the value
before the finding is shown. A finding whose cell no longer holds the cited value is
blocked, not caveated.

The second guardrail translates too. Guardrail 1 asks *is the cited value real?*;
guardrail 2 asks *does the cited binder clause actually impose the limit this finding says
was breached?* A breach citing a real clause that says something else is the tabular form of
the quote-perfectly-and-over-read failure.

### 3.3 The binder is ground truth, and must be parsed, cited and re-checkable

Every breach names its clause and can show the clause text. This is UC4's survey-analyser
pattern applied to an MRC slip / binding authority agreement: extract terms with an LLM,
verify each against the source, block what cannot be located.

---

## 4. Agent pipeline — 10 agents, 6 fully deterministic

| # | Agent | Kind | Output |
|---|---|---|---|
| 1 | **Binder terms extractor** — limits, territory, classes, period, deductibles, excluded trades, EPI/GPIL, aggregate caps | LLM + code verification | `dab_binders` + clause-cited terms |
| 2 | **File profiler** — sheet/header-row detection, junk rows, merged and two-row headers, hidden columns, currency formats, Excel serial dates, **cumulative-vs-incremental basis** | **code** | file profile |
| 3 | **Column mapper** — headers + sample values → CRS v5.2 fields, with confidence and rationale | LLM proposes | proposed mapping |
| — | **Mapping validator** — runs each target field's type/format/domain validator over the samples; a mapping whose samples fail is **rejected**, never accepted on model confidence | **code** | accepted mapping |
| — | **File acceptance gate** — the decision, in code, mid-pipeline (§5) | **code** | file status |
| 4 | **Row validator** — mandatory fields, date logic, currency, UMR format, duplicates, arithmetic (gross − brokerage − tax = net), risk count vs premium total | **code** | row findings |
| 5 | **Binder compliance / breach detector** — every row vs Agent 1's terms: class, territory, limit, sum insured, deductible, inception within period, excluded trades, EPI/GPIL erosion | **code** | breach findings |
| 6 | **Aggregate & accumulation** — running aggregate vs cap, exposure by postcode/CRESTA, top-N risks, projected cap breach date | **code** | accumulation view |
| 7 | **Sanctions & tax screening** — insured names against the **UK Sanctions List** (the single UK list since 28 Jan 2026; it replaced the OFSI Consolidated List); IPT/premium-tax rate check by risk territory | **code** | screening findings |
| 8 | **Claims↔risk reconciliation & leakage** — orphan claims, claims on lapsed/cancelled risks, claim exceeding limit, reserve movement anomalies, late notification | **code** | leakage findings |
| 9 | **Coverholder performance & outcomes monitor** — loss ratio, submission timeliness, format-drift score, and **Consumer Duty outcome metrics** (claims acceptance rate, average settlement days, complaint rate by product/distributor) | hybrid — stats in code, interpretation by LLM | scorecard |
| 10 | **Audit pack drafter** — coverholder findings letter / carrier oversight report | LLM | document |
| + | **Bordereaux copilot** — grounded Q&A over the validated dataset, answering with row references | hybrid | chat |

### Why these six are not LLM calls

- **Agent 2** is structure detection. There is one right answer and it is checkable.
- **Agent 4** is validation against a published standard. A model that "mostly" applies a
  format rule produces a file that "mostly" passes DDM.
- **Agent 5 is the money agent.** A breach allegation against a coverholder must be
  reproducible, defensible at audit, and identical on every re-run of the same file. It also
  has a legal consequence. A model could fabricate a limit, a territory or a clause.
- **Agent 6** is arithmetic.
- **Agent 7** never generates a sanctions ID or a tax rate — both come from a reference
  corpus, so a match cannot be invented. Same reasoning as UC4 Agent 2.
- **Agent 8** is set reconciliation between two files.

Agent 3 is the one genuinely AI-shaped step in the pipeline, and it is the one wrapped in
the tightest code gate: the model proposes a mapping, code validates it against the field
dictionary, and a human confirms it before anything downstream runs.

---

## 5. The decision, in code

Mid-pipeline, after mapping and row validation, before the expensive work:

```ts
if (unmappedMandatoryFields.length > 0) return "Rejected — cannot process";
if (failedRowPct > 20)                  return "Rejected — returned to coverholder";
if (breaches.critical > 0)              return "Accepted with exceptions — escalate";
if (findings.length > 0)                return "Accepted with queries";
return "Accepted clean";
```

This is UC5's analogue of UC4's appetite gate: the outcome is derived in code, stored on the
file row, and later agents consume it rather than re-deriving it.

---

## 6. Data model

**Built in Phase 2** — `supabase/migrations/20260806090000_init_uc5_bordereaux_schema.sql`,
applied. Gate: `npm run verify:uc5-schema`.

| Table | Holds |
|---|---|
| `dab_binders` | One row per binding authority agreement: programme, UMR, coverholder, period, source document |
| `dab_binder_terms` | One row per extracted term, with `clause_ref`, `clause_quote`, `page` and `verified` |
| `dab_files` | One row per bordereau file: coverholder, binder, period, type, **basis**, profile, acceptance decision, row counts, timeliness |
| `dab_rows` | Normalised rows (`data`, CRS-keyed) **and** the pre-normalisation strings (`raw`, keyed by source column) |
| `dab_findings` | One row per finding: severity, type, scope, `sheet/source_row/source_column/raw_value`, `binder_term_id`, guardrail verdict |
| `dab_column_mappings` | **Learned mapping per coverholder** — reused next period, and drift measured against it |
| `dab_audit_log` | One row per model call: agent, prompt, output, provider, duration, tokens, guardrail, `run_id`, `file_id` |
| `dab_chat_messages` | Copilot conversations |

Binder terms are their own table rather than JSON inside `dab_binders` because a breach
finding must **join** to the clause it alleges was breached, with that clause's own
verification flag — not look it up inside a blob.

Two non-negotiables from the method, present in the first migration rather than retrofitted:
**`run_id`** stamped per pipeline run and backfilled onto every audit row (agents run before
the file row exists), and a **`source`** column (`real` / `seed`) on anything later counted,
so seeded rows can never be read as measurement.

`dab_column_mappings` is where the compounding value lives: period 1 is a human-reviewed
mapping, period 2 auto-applies it, and any drift from it is itself a reportable finding. A
unique index enforces one remembered mapping per header per coverholder per bordereau type.

### Three design rules enforced by the database, not by convention

A rule that lives only in application code erodes. These are check constraints:

- **A cell-scoped finding cannot exist without its coordinates.** A citation in UC5 *is* the
  coordinate; a finding that lost it cannot be verified and must not be storable.
- **A `binder_breach` must name the term it breached.** A breach allegation against a
  coverholder with no clause behind it is precisely the fabrication the deterministic breach
  detector exists to prevent.
- **A `weak` finding must carry its reason.** "Weak" with no reason is unreadable to the
  person deciding whether to act on it.

The Phase 2 gate asserts each of these constraints actually rejects the row it exists to
reject. A constraint nobody has watched fire is a comment.

---

## 7. Config-driven binder programmes

One pipeline, many programmes — the UC3/UC4 pattern. A `BinderConfig`
(`lib/bordereaux-workbench/binders/types.ts`) supplies class of business, CRS field profile,
binder document, territory set, aggregate basis, expected column vocabulary, tax profile and
demo files. Adding a seventh programme is writing a config, not agent code.

| Programme | Status |
|---|---|
| UK Property SME | Fully wired (target) |
| UK Motor Fleet | Fully wired (target) |
| Travel | Config stub |
| Marine Cargo | Config stub |
| Professional Indemnity | Config stub |
| Pet | Config stub |

Stubs are labelled as stubs **on screen**, not just in this document.

---

## 8. Phases

| Phase | Deliverable | Gate before moving on |
|---|---|---|
| **1. Spec + namespace** ✅ | This document; folders claimed in all five places; `/bordereaux` reserved; code-vs-model split written into `lib/bordereaux-workbench/prompts/README.md` | Spec names every agent and states why each deterministic one is deterministic — **done** |
| **2. Schema + migration** ✅ | The eight tables above, with `run_id` and `source` from day one | A hand-inserted finding joins to its file, its row and its binder clause — **done**, 16/16 checks (`npm run verify:uc5-schema`) |
| **3. Reference data** ✅ | CRS v5.2 field dictionary parsed **from Lloyd's own User Guide**; authored validator overlay; UK Sanctions List loader (two tests: freshness and source of record); IPT rate table | Every mandatory field for both programmes resolves; a known OFSI name matches — **done**, 32/32 (`npm run verify:uc5-reference`) |
| **4. Ingestion + provider client** ✅ | xlsx reader (multi-sheet, merged group-label headers, serial dates, numbers-as-text, parenthesised negatives); binder PDF reader with quote location; synthetic fixtures incl. a **clean** file; `UC5_LLM_PROVIDER` switch | A deliberately ugly workbook reads to a clean row array; a specimen binder parses to text with page numbers — **done**, 33/33 (`npm run verify:uc5-ingest`) |
| **5. Agent runner** ✅ | zod enforcement, model-chain retry, timing/tokens, one audit row per call, the agent roster | Audit rows joinable; a forced 429 advances the chain at every call site — **done**, 25/25 (`npm run verify:uc5-runner`) |
| **6. Deterministic agents** ✅ | Agents 2, 4, 5, 6, 7, 8 — the whole spine, no model involved, plus a deterministic pre-mapper | End-to-end: breaches found with row coords and clause ids; the clean file silent — **done**, 37/37 (`npm run verify:uc5-agents`) |
| **7. LLM agents + orchestrator** ✅ | Agents 1, 3, 9, 10 + pipeline + acceptance gate + progress events | Binder terms all clause-verified; mapping decisions re-validated — **done**, 20/20 fakes + 2/2 live (`npm run verify:uc5-pipeline -- --live`) |
| **8. API + script verification** ✅ | `/process` (NDJSON), `/files/[id]/findings`, `/binders/[id]/terms`, plus persistence | Full pipeline over HTTP before any UI exists — **done**, 26/26 (`npm run verify:uc5-api`) |
| **9. UI** ✅ | Workbench with live NDJSON progress, findings with cell + clause evidence, per-agent working cards, not-assessed panel, audit trail and architecture pages | Click any finding, see the real cell and the real clause text — **done**, verified end to end against a live local model |
| **10. Guardrails + gold set** ✅ | Cell-citation verification; clause-support check with an isolated judge; authored gold set incl. the clean control; audit-trail API | Injected breaches found, clean file silent, precision/recall reported with the basis stated — **done**, 36/36 (`npm run gold-test:uc5`). The audit **page** moves to Phase 9 with the rest of the UI. |

Phases 1–6 alone give a demonstrable product: the deterministic spine finds real breaches
with zero model risk.

---

## 8a. Reference data as built (Phase 3)

**The CRS dictionary is extracted, not recalled.** `scripts/build-crs-dictionary.ts`
parses Appendix One of Lloyd's published v5.2 User Guide into
`data/bordereaux-workbench/crs/fields-v5.2.json` — **291 fields**, each with its ID, name,
requirement level per bordereau context, and the **page it is defined on**. Requirement
levels are our classification of Lloyd's prose and are deliberately conservative in one
direction: anything qualified by a condition becomes `conditional`, never `mandatory`,
because over-calling mandatory rejects files that are in fact compliant.

The full definition paragraphs are **not** extracted. They aren't needed to validate a file,
and the source page is stored instead. The PDF itself is not committed; the script takes its
path and the source URL is in the header.

**Types, patterns and header aliases are a separate, authored file**
(`crs/validators.json`), because the standard does not publish them machine-readably. Keeping
the two apart means it stays obvious which claims trace to Lloyd's and which are our
engineering — which matters the moment a coverholder disputes a validation failure.

**An alias resolves to a list, never to one field.** "Original Currency" is both CR0020
(premium) and CR0109 (claims); "Transaction Type" is both CR0022 and CR0056. Returning a
single best guess is the over-broad-matching bug, so `candidatesForHeader()` returns every
candidate and the mapping validator disambiguates using sample values and the file's context.
Matching is word-based, never substring: "Premiumship" resolves to nothing.

**A conditional pattern is never applied blind.** CR0049's UK postcode format applies only
when the risk country is GB, which a single cell cannot establish — so the value checker
declines to judge rather than rejecting a valid French postcode.

**The sanctions list is fetched, not committed — and guarded by two tests.** A frozen copy
would keep passing its own tests for years while going quietly out of date, and a screening agent
using a stale list produces a clean report that means nothing. `scripts/fetch-uk-sanctions-list.ts`
downloads the **UK Sanctions List** (the single list of UK designations since 28 January 2026,
published by the FCDO; it replaced the OFSI Consolidated List, which is reported as no longer
updated) and writes a small fetch record beside it. The loader then applies **two separate tests**:
(1) **freshness** — the copy was fetched within the limit (default 30 days, `SANCTIONS_MAX_AGE_DAYS`);
(2) **source of record** — the copy came from the authority's published URL *and* has the UK
Sanctions List's own columns. A recent copy of a retired list passes test 1 and fails test 2, which
is exactly what happened to the OFSI list. Entries designated after 28 January 2026 carry a
UK Sanctions List unique ID and no OFSI Group ID; earlier entries keep both. The control logic is
proven on fixtures in `scripts/verify-uc5-reference-data.ts` (no network); the live copy is a
separate gate. Name normalisation folds
case, accents and punctuation and nothing else — it does not strip company suffixes or
transliterate, because those change which entity a name refers to. Every widening of a match
happens in Agent 7 and must be recorded on the finding.

**Tax rates say what they cannot assess.** If a risk's territory is absent from
`ipt-rates.json`, the check returns "not assessable" and says so. Silence and a pass look
identical to a reader, and only one of them is honest.

## 8b. Ingestion as built (Phase 4)

**Both the parsed value and the displayed string survive ingestion.** Every cell carries
`value` and `text` — `"£7,500,000.00"` alongside `7500000`. A finding cites the text, so the
verification step compares against what the coverholder actually typed rather than against our
own normalisation.

**Dates never touch the local timezone.** SheetJS's `cellDates` builds JS `Date`s in local
time, which shifts every date in the file by a day west of UTC. Serial numbers go through
SheetJS's own SSF parser instead — calendar arithmetic with no timezone in it. `dd/mm` vs
`mm/dd` is resolved **per column, not per cell**: one value with a part above 12 decides the
format for the whole column, and where the column carries no evidence the default is stated in
the profile rather than assumed silently.

**The header row is found by scoring, not by assuming row 1.** Real files carry a letterhead,
a title, a period line and a blank row above the headers, and the count changes month to
month — which is why "skip 4 rows" breaks in period 2. Recognised CRS field names are the
strongest signal but are never *required*: an unrecognised bordereau still has a header row,
and refusing to find it would fail exactly the files that need the mapper most.

**Group labels are joined from the row above, not below.** This was wrong on the first
attempt: the detector looked downward, found the first data row, and concluded there was no
group row. Real two-row headers put a merged `Premium` above `Gross Written` / `Commission %`
/ `Taxes`. The label is spread across its merge span, and it is only prefixed when it adds
information — `Premium` + `Gross Written Premium` must not become a header that says premium
twice. Verified both ways: the joined header and the standalone header resolve to the same
CRS field, so a coverholder reformatting their template does not silently remap the file.

**One provider function, not three.** UC4 had the model-chain retry present in `callLlm` and
missing in `callLlmChat`, and one exhausted model took both copilots down. Here there is
exactly one function that talks to a provider and every variant routes through it, so the gap
cannot reopen.

**The fixtures include a clean file.** `clean-june-2026.xlsx` has nothing wrong with it and
the Phase 10 gold test asserts it produces zero findings. Without a false-positive control, a
validator that flags everything scores perfectly on recall.

## 8c. The runner as built (Phase 5)

**The provider is injectable, and that is a correctness decision, not a testing convenience.**
A retry path that can only be exercised by exhausting a real quota is a retry path that gets
tested once — in production, on the day it matters. `callStructured` and `callChat` both accept
an `invoke` override, so the gate proves a forced 429 advances the model index `0 → 1 → 2`
**through both entry points**, and proves a permanent 400 is *not* retried (retrying a bad
prompt four times spends four times the quota to fail identically).

**Failures are audited, not swallowed.** An audit row is written whether the call succeeded,
returned unparseable text, or failed schema validation — a trail that records only successes
is not a trail, and the failures are the rows a reviewer most needs. Failed rows carry
`guardrail_triggered` and the reason in `input_summary`, and the agent still throws rather than
returning a half-populated object.

**JSON is recovered, never invented.** Models wrap objects in prose and fences even when told
not to. `extractJson` unwraps fences and prefaces by counting braces while tracking string
state — a regex either stops at the first `}` inside a string or greedily swallows trailing
prose. When there is no object at all, the answer is `null` and the agent fails.

**The backfill counts what it linked.** `backfillAuditFileId` returns the number of rows it
connected so the caller can assert it matches the number of agents that ran. UC4's first
attempt linked 3 of 4 and nobody noticed, because nothing counted.

**The roster is data.** `agents/registry.ts` lists all eleven entries with their kind, where
their output is stored, and — for each of the six deterministic agents — **why it is not a
model call**. The gate asserts every deterministic agent has a real justification and that no
audit row ever names an agent outside the roster. Agent 8's justification was too thin on the
first pass and the gate rejected it.

## 8d. The deterministic spine as built (Phase 6)

Six agents, no model anywhere in the path. On the ugly fixture: **11 findings**, every one
citing a cell and every breach citing a verified clause. On the clean control: **zero**.

**The mapper resolves 19 of 21 columns without a model.** Agent 3 was specified as the one
AI-shaped step, and it is — but only for what the alias index cannot settle. Spending a model
call on "Certificate Reference" is spending quota to reproduce a lookup. Code resolves the
unambiguous majority and hands Agent 3 exactly what it could not: ambiguous headers, and
headers with no candidate. It also passes on *what code already ruled out*, so the model is
not asked to reconsider possibilities the validator has eliminated.

**A one-word alias is a bug waiting to happen.** `"insured"` was an alias for the insured-name
field, and it matched inside *"Total Sum Insured"*. Because a string-typed field accepts every
sample value, the validator could never eliminate it — so the sum insured column went
unmapped, and with it the per-risk limit check, the accumulation view and the claims
reconciliation. Two fixes: the alias is gone, and mapping now has a **specificity tiebreak** —
the longest alias that matched wins, so a three-word match beats a one-word one. This is the
over-broad-matching class from UC1–UC4 in its fourth costume.

**Context is a family, not a single value.** A combined risk-and-premium bordereau — what most
binders actually require — carries risk fields, core-risk fields and premium-paid fields side
by side. Narrowing column resolution to one context left "Original Currency" ambiguous between
the premium and claims fields. Mandatory-field checking still uses the single strictest
context; column resolution uses the family.

**A deferred mapping is not a missing column.** The gate first rejected the file outright
because a mandatory field was unresolved — but it was unresolved *because the mapper correctly
declined to guess*. Pending fields are now tracked separately, never become findings, and are
reported as a pipeline state. Without this, the design's own caution would have failed every
good file.

**Rejection and escalation are not alternatives.** The ugly file has 25% failed rows, so it
goes back to the coverholder — and it also contains five critical findings, which do not stop
being critical because the file is being returned. The critical count is appended to the
decision reasons whatever branch is taken.

**"Not assessed" is a first-class output.** Every agent distinguishes a clean result from one
it could not compute: a binder term with no column to test it against, a postcode that is not
UK-format and so cannot be placed on the accumulation view, a territory with no tax rate held,
and — loudest of all — a sanctions screen that could not run, which raises a **critical**
file-level finding. A report with no hits and a report that never looked are indistinguishable
to a reader, and only one of them means anything.

**Tax is assessed against the risk's own territory.** The Irish risk in the fixture is taxed at
Ireland's 3% levy, not the UK's 12%. The check's *silence* on that row is the assertion that
the rate table is applied per row rather than per file.

## 8e. The LLM agents as built (Phase 7)

**Agent 1 has two guardrails, and the second is the one that matters.** Guardrail 1 locates the
clause quote in the PDF; a quote that is not there blocks the term. Guardrail 2 checks that a
numeric term's **figure actually appears in the clause quoted for it** — the failure where a
model copies a real sentence perfectly and attaches the wrong limit to it. That passes a quote
check completely, and it is how a coverholder gets accused of breaching a limit that does not
exist. The gate proves both fire: a fabricated territory clause is blocked, and a real aggregate
clause carrying GBP 80,000,000 against text that says 40,000,000 is blocked too.

**Verified against a real model, not just fakes.** `--live` runs Agent 1 against the configured
provider. On local `llama3.2:3b`: **11 of 11 terms extracted and clause-verified**, each on the
correct page, one blocked as a duplicate. The prompts work on a small local model, which is the
honest bar — anything that needs a frontier model to produce verifiable output is not a
guardrail, it is a hope.

**Agent 3 is called for two columns, not twenty-one.** Code resolves what it can; the model sees
only genuinely ambiguous headers, their sample values, the candidate fields, and **what code
already rejected and why**. Its answer is then re-validated against the target field's own
format. Confidence is recorded and ignored.

**Agent 9 may only interpret.** Every figure is computed in code and handed over as fact, and
each observation's `metric` is checked against the metric names actually supplied — an
observation about a metric we never gave it is dropped and counted. Metrics carry their own
caveats ("this file only", "a first submission has no baseline to drift from"), and the Consumer
Duty proxy states outright that a bordereau carries no complaint counts, decline reasons or
settlement dates, so outcomes **cannot** be evidenced from it. That is the difference between
monitoring outcomes and attesting to them.

**Agent 10 cannot allege what nobody found.** Every finding id it cites is checked against the
real list; invented ones are stripped and counted. Findings the letter never mentions are
reported too — a letter that quietly omits half the findings is its own failure mode.

**Recomputing beats patching.** When Agent 3 resolves a column, the deterministic agents that
consume the table are re-run rather than patched. A finding derived from a half-updated table
would cite its cell correctly and mean something else. The finding-id sequence resets on
recompute, so ids start at F-00001 and mean the same thing on every run — they are cited in the
letter the coverholder receives.

## 8f. The API as built (Phase 8)

**Driven from a script before any UI exists.** Building the UI first is how a pipeline's
failures become hard to see — a broken stream looks like a slow page. `npm run verify:uc5-api`
posts to the real route, reads the NDJSON line by line as it arrives, and then checks that what
was **streamed** matches what was **stored**. The verified run went through the live local model
for Agents 3, 9 and 10.

**Three routes, not seven.** `/process` streams the run, `/files/[id]/findings` reads it back
with each finding joined to its row and its binder clause, and `/binders/[id]/terms` expands a
clause citation to its verbatim text. The copilot and the confirm-mapping route are deferred to
Phase 9: both exist to serve a screen, and writing them before the screen would be guessing at
their shape.

**Files are named, not uploaded.** Upload belongs with the mapping-review screen in Phase 9.
Naming a demo file is what makes this route verifiable from a script today, which is the whole
reason for doing it in this order.

**Persistence refuses a half-save.** `persistRun` writes binder → terms → file → rows →
findings → audit backfill, in that order, because a finding's `binder_term_id` is a foreign key
and its `row_id` points at a row that must already exist. A breach whose term did not persist is
**rejected and counted**, never written without its clause — the schema would refuse it anyway,
and the count means nobody has to notice a silent drop.

**The caveats travel with the findings.** `notAssessed` is returned at the top level of the
findings response, not buried in the file record, so a consumer cannot render a findings list
without the things the review could not check attached to it.

## 8g. The guardrails and the gold set (Phase 10)

**Guardrail 1 — is the cited value real?** Every finding's cited cell is re-read and its
displayed value compared, as displayed rather than as parsed. In normal operation this blocks
nothing, and that is exactly the point: it is the check that notices when normalisation or a
refactor starts rewriting values underneath the citations. It runs on the first pass **and**
after Agent 3 forces a recompute, because the recomputed findings are new objects citing new
cells, and carrying the old verdicts forward would mean the findings actually shown were never
checked.

**Guardrail 2 — does the cited clause impose what the finding alleges?** A breach can cite a
real clause, on the right page, verbatim, and still be wrong: the clause says GBP 5,000,000 and
the finding alleges GBP 2,000,000, or a sum-insured breach points at the deductible clause.
Guardrail 1 passes all of that. Two layers:

- **Code** sees the finding, the rule and the whole term. It checks the rule cites the right
  *kind* of term, that the term's figure appears in the message, that the clause contains the
  limit it is said to impose, and that direction agrees — a clause setting a *minimum* cannot
  support an "exceeded" allegation. It only **flags**: a heuristic that blocks a valid breach is
  the same class of error it exists to catch.
- **An isolated judge** sees only the (claim, clause) pair — no row, no rule, no term kind.
  Stripping the context is the point: during detection the claim can be justified from
  surrounding data, and here there is nothing to justify it with.

**Withholding requires corroboration.** Judge `not_supported` **and** a code flag blocks the
finding as invention. Judge `not_supported` with code finding nothing wrong downgrades it to
**weak** and never blocks — the judge is a model, and an uncorroborated verdict suppressing a
correct breach is just a new way to be wrong. A guardrail that could not run never deletes
evidence: the finding stands, marked "not re-checked".

**Weak findings do not carry a verified one's weight.** They are shown with their reason, and
the file decision is re-derived excluding them.

**The gold set states its own basis.** Precision and recall print alongside a sentence saying
every case is authored against synthetic fixtures, that the figures measure whether the engine
still does what it did yesterday, and that they are **not** evidence of accuracy on real
coverholder files. Currently 100% / 100% over 11 expected findings — a regression baseline, not
a claim.

The set also names what **must not** fire, and any rule that fires without being described is
surfaced as a note. An undescribed finding is one nobody has decided is correct.

**The audit trail names what did not call a model.** Six of ten agents write no audit row
because there is nothing to audit; the route lists them with the reason each is code, and names
LLM agents that did not run on this file. A trail listing only model calls leaves a reader
unable to tell a deterministic step from a skipped one.

## 8h. The UI (Phase 9)

Built last, deliberately, and after every agent was verified from the command line. The screens
render what already existed rather than discovering it.

**Live progress is real backend state.** Every line in the tracker is an event the pipeline
emitted as that agent actually started or finished, streamed as NDJSON — not an estimated
timer. Each step carries a badge saying whether a model was involved: **code**, **model**, or
**code + model**.

**Every deterministic agent says why it is code.** Not an "Explain" affordance with nothing
behind it — an expander headed *"Why this is code, not a model"* holding that agent's actual
justification, served from the same registry the audit page reads. Six of the eleven steps
carry one.

**Evidence is one click from every finding.** A finding expands to the cell it cites —
sheet, column, row and the value *as displayed before parsing* — and, for a breach, the binder
clause it alleges was breached: clause reference, page, and the clause's own words, verbatim
from the parsed binder. No bare codes anywhere.

**"Not assessed" gets the same visual weight as the findings.** It is a panel, not a footnote,
and it closes with a sentence telling the reader to treat the findings as complete only in
respect of everything not listed in it.

**A weak finding shows its reason inline** and is labelled *excluded from the decision*.

### What a live run on a 3B local model showed

Verified end to end against `llama3.2:3b`, and the honest result is that the guardrails carried
the weak model rather than the other way round:

- **Agent 9 had all 11 observations dropped** — the model invented metric names rather than
  quoting the ones it was given. The check caught every one, so nothing wrong reached the
  screen, but nothing useful did either.
- **The judge downgraded a correct territory breach to weak**, reading "No risk situated
  outside the United Kingdom may be bound" as not addressing a risk located outside the UK.
  Because code found nothing wrong, the corroboration rule downgraded rather than blocked, and
  the finding is still on screen with the judge's reasoning attached.
- **Agent 3 declined both ambiguous columns**, which is the correct behaviour when unsure.

None of that is a failure of the design — it is the design working at the bottom of the model
range. But the judge and Agent 9 should run on a capable model before their output is treated
as signal.

## 8i. Performance at the stated scale

The spec says 5,000–50,000 rows and every fixture is 12, so nothing here had been run at the
size it claims to handle. `npm run bench:uc5` builds a realistic 20-column file at 1k, 10k and
50k rows and times each deterministic stage separately.

**What the measurement showed, before any change** (50,000 rows, 1M cells):

| Stage | Share of time |
|---|---|
| Reading the workbook (SheetJS parse + grid) | ~80% |
| Normalising rows | ~9% |
| Validation, compliance, accumulation, screening, citations | ~11% together |

Cost per 1,000 rows was flat from 10k to 50k: the pipeline was already linear. The agents
people worry about — row validation, breach detection — are a rounding error next to opening
the file.

**Changes, each measured against a clean checkout of the previous commit, alternating runs:**

| Change | Before | After |
|---|---|---|
| Full pipeline when Agent 3 resolves a column (the workbook was parsed twice) | 13.0–19.4s | 5.5–7.9s |
| Workbook parse, isolated process, 6 runs (SheetJS `dense` mode) | 5.4–5.6s | 4.1–4.4s |
| Workbook retained while parsing | 186MB | 134MB |
| Row and finding inserts | one request, 34MB of JSON at 50k rows | batches of 1,000 |

The first row is the real win and it was a plain defect, not a tuning opportunity: the recompute
after Agent 3 re-read and re-parsed the file the first pass had already parsed.

**What made no measurable difference, and is recorded so nobody repeats it:** replacing
`cells.find(...)` with positional indexing. It was the leading suspect before measuring.
Normalisation took 460–740ms before and after; a linear scan over 20 cells is too cheap to
matter. The change is kept because it is simpler, not because it is faster.

**Functionality is unchanged, and that is asserted rather than assumed:** the ingestion gate
opens the same file in dense and sparse mode and compares the grids cell for cell; a full
pipeline run through the recompute path produces a byte-identical result hash before and after;
the gold set still finds 11 findings on the ugly file and none on the clean one.

**Not verified.** The batched inserts are covered by unit checks on the batching itself, but
have not been run against a database — the Supabase project was unreachable when this was done.
`npm run verify:uc5-api` exercises that path and should be run once it is back.

### Second pass — memory, truncated reads, and the findings list

**Peak memory, corrected.** The first pass quoted ~300MB of heap at 50k rows. Peak *process*
memory is the figure that decides whether a function survives, and it is higher: 683MB at 50k,
1.03GB at 100k, 1.74GB at 200k. Time stays linear to 200k (21s).

Peak RSS turned out to be the wrong test for a memory change, because Node collects garbage only
under pressure — RSS measures what was not yet collected, not what was needed. The honest capacity
test is the smallest heap limit the run survives:

| 100,000 rows | Smallest `--max-old-space-size` that completes |
|---|---|
| Before | between 500MB and 600MB |
| After releasing each workbook row as it is copied into the grid | between 400MB and 500MB |

SheetJS options (`cellHTML`, `cellNF`, `cellFormula`) were tested and made no difference
(732–759MB peak, within noise), so they are unchanged. The parse itself is the floor; going below
it needs a streaming reader, which would lose SheetJS's formatted cell text — and that text is
what every citation quotes. Not attempted.

**Findings reads are complete.** A Supabase select is capped server-side (1,000 rows by default)
and returns the first page with no error and no marker. The findings route now reads in explicit
pages until a short page returns, and treats hitting its row ceiling as an error rather than
returning a silently capped list. Verified against a fake source behaving like PostgREST —
including an exact multiple of the page size and a failure part-way through — but **not against
the real database**, which was unreachable.

**The findings list is windowed.** Rendering 5,000 findings, measured server-side:

| | Render time | Markup |
|---|---|---|
| Before (every finding drawn) | 637ms | 5.3MB |
| After (50 at a time, "Show more" / "Show all") | 11ms | 54KB |

The counts above the list always describe the whole set — nothing is hidden, only not yet drawn —
and the reader is told how many remain.

**Behaviour unchanged, asserted:** the same inputs run through the previous commit and this one
produce identical output hashes on the ugly file, the clean file, a 50,000-row file, and the full
pipeline through the recompute path.

**Still open:** the findings route still sends every finding in one response; past a few thousand
that payload, not the rendering, becomes the cost, and the answer is server-side paging through to
the UI.

## 9. Traps specific to this use case

Beyond the shared catalogue in `skills/insurance-ai-workbench/reference/pitfalls.md`:

- **Cumulative vs incremental bordereaux.** Claims bordereaux are usually *cumulative* —
  paid-to-date is a running total. Summing months double-counts catastrophically, and naive
  duplicate detection flags the entire file because the same risk reference legitimately
  recurs every month. Agent 2 detects the basis and the pipeline branches on it. **Never sum
  without knowing the basis.**
- **Over-broad column matching — the recurring bug class in new clothes.** `"Premium"`
  matches gross premium, net premium, premium tax and premium paid. `"Net"` means
  net-of-commission to one coverholder and net-of-tax to another. Require header **and**
  sample-value agreement — the same fix as requiring vendor *and* product in UC4's evidence
  matcher.
- **Excel dates.** Serial numbers, text dates, `dd/mm` vs `mm/dd`, and timezone conversion
  silently shifting every date by one day. Parse in UTC and cross-check against the binder
  period.
- **Mapping confidence is not mapping accuracy.** A model is confident about wrong mappings.
  The validator is the gate, not the score — and the human review step exists because a
  mismapped field corrupts an entire programme.
- **Don't use a real client binder.** Specimen schedules are written synthetically in MRC
  style. The CRS field list, UK Sanctions List and IPT rates are public; binder wordings are not.

---

## 10. What is real, what is not

| | |
|---|---|
| **Real** | CRS v5.2 field dictionary, UK Sanctions List, IPT rates, the ingestion path, all six deterministic agents, both guardrails |
| **Synthetic** | Binder schedules, bordereaux test files, coverholder history — all marked `source='seed'` |
| **Stub** | Four of six binder programmes, labelled on screen |
| **Not built** | Live DDM / DA SATS submission — no sandbox access |

---

## 11. Sources

- [Lloyd's — Reporting Standards](https://www.lloyds.com/market-resources/delegated-authorities/compliance-and-operations/reporting-standards)
- [Lloyd's — Coverholder Reporting Standards User Guide v5.2 (PDF)](https://assets.lloyds.com/assets/pdf-reporting-standards-lloyds-coverholder-reporting-standards-user-guide-v52/1/pdf-reporting-standards-lloyds-coverholder-reporting-standards-user-guide-V52.pdf)
- [Lloyd's — Delegated Data Manager](https://www.lloyds.com/market-resources/tools/delegated-data-manager)
- [Lloyd's — DDM Claims Bordereaux SOP (PDF)](https://assets.lloyds.com/media/e78c4ed7-e387-4a3e-a0ca-3f5fe008c661/Claims%20Bordereaux%20Standard%20Operating%20Procedure.pdf)
- [Intelligent Insurer — Lloyd's sunsets Blueprint Two, unveils five-year strategy](https://www.intelligentinsurer.com/lloyds-sunsets-blueprint-two-unveils-five-year-strategy)
- [Global Reinsurance — Blueprint Two shelved: what next for digital transformation at Lloyd's](https://www.globalreinsurance.com/home/blueprint-two-shelved-what-next-for-digital-transformation-at-lloyds/1457715.article)
- [Skadden — Lloyd's of London: new five-year strategy](https://www.skadden.com/insights/publications/2026/04/lloyds-of-london-new-five-year-strategy)
- [Velonetic — Delegated Contract and Oversight Manager (DCOM)](https://www.velonetic.co.uk/blueprint-two/progress/solutions/delegated-contract-and-oversight-manager-dcom)
- [MGAA — FCA regulatory priorities 2026 and the future of delegated underwriting](https://mgaa.co.uk/fca-regulatory-priorities-2026-what-they-mean-for-mgas-and-the-future-of-delegated-underwriting/)
- [Clifford Chance — The Consumer Duty at Three](https://www.cliffordchance.com/insights/resources/blogs/insurance-insights/2026/05/the-consumer-duty-at-three-evolving-expectations-for-consumer-protection-in-the-uk-insurance-sector.html)
- [MGAA — AI-powered virtual agents in delegated authority operations](https://mgaa.co.uk/unitary-how-ai-powered-virtual-agents-are-transforming-delegated-authority-operations/)
- [Regure — Bordereaux reporting guide for Lloyd's coverholders 2026](https://www.getregure.com/blog/bordereaux-reporting-guide-lloyds-coverholders/)
- [Vitesse — Delegated authority programs: fund oversight and reconciliation](https://www.vitesse.io/insights/delegated-authority-programs-fund-oversight-reconciliation)
- [DataFlowMapper — Automating bordereaux processing, including the mapping step](https://dataflowmapper.com/blog/automate-bordereaux-processing)
