# Underwriting workbench — architecture review

*October 2026. A review and a plan, not a refactor: nothing below has been changed
yet. Each item says what is wrong today, what it costs, the proposed change, and
its risk. Approve items individually.*

## Where it stands

Submission-to-Quote is about 11,000 lines in `lib/underwriting-workbench/stq/`,
with 40 verification suites and every reproducible decision in code. The design
rule ("a decision that must be reproducible does not go to a model") has held.
The weaknesses are not in the decisions; they are in how features were
attached one at a time, each correct, none consolidated.

## Findings, highest value first

| # | Today | Cost | Proposal | Risk |
|---|---|---|---|---|
| 1 | **Four routes write a run row by hand** (`process`, `reply`, `override`, plus `decision` for decisions), each listing ~25 columns. They have already drifted: `reply` omits `suggested_premium_expected` and does not store the original files, so a broker-loop re-run cannot be overridden. | Every new column must be added in four places; the one forgotten is found in production. | One `saveRun(result, { supersedes, synthetic })` in `stq/run-store.ts`, used by all three run routes, that also stores files and back-links audit rows. | Low. Covered by `verify:run-ledger`, `verify:db-schema`. |
| 2 | **`pipeline.ts` is 1,432 lines**: orchestration, tracing, progress events, degradation handling and a dozen derived views in one function. | Hard to read, review or test one step in isolation; the step list exists three times (code order, `STEP_CATALOGUE`, emit sites). | A **step registry**: each step is `{ key, kind, dependsOn, run(ctx) }`; the runner derives ordering, parallel waves, tracing, the live board and degradation from it. `STEP_CATALOGUE` becomes the registry. | Medium. Do it behind `verify:run-stream` and `verify:uw-stq`, which pin the observable behaviour. |
| 3 | **Derived views are appended at the end of the run** one by one (fields read, ontology, renewal change, financial summary, overrides). | Each new view edits the pipeline. | A `derivedViews` list: pure functions `(dossier, intake, config) → partial dossier`, run after assembly. Adding a view touches one file. | Low. |
| 4 | **Per-document text is recovered by splitting `narrativeText`** on `--- filename ---` markers (renewal reads the policy schedule this way). | A file name containing that marker, or a parser that stops adding it, breaks silently. | Intake keeps `textByDocument: Record<fileName, string>` alongside the narrative. | Low. |
| 5 | **The run page declares its own narrowed dossier type** and casts to `RiskDossier` in seven places (`as unknown as`). | The compiler cannot catch a renamed field on the screen users read most. | One `RiskDossier` type end to end; tabs as a registry `{ key, label, question, render(d) }`, so a tab is one entry. | Low–medium (UI only). |
| 6 | **Document-kind labels are defined twice** (`run-journey.tsx` and `stq/doc-kinds.ts`). | A new kind shows two different names. | One map in `doc-kinds.ts`. | Very low. |
| 7 | **Line-specific knowledge is spread out**: the ontology entities, renewal fields, pack generator and parsers assume commercial property. | Marine, and the London-market slip work now requested, each need edits across many files. | A **line pack**: `lines/<line>/{config.json, entities.ts, parsers/, scoring.ts}` registered once; the pipeline asks the line pack. Property becomes the first line pack. | Medium–high. Do before Marine and London market, not after. |
| 8 | **The live sample re-runs the full pipeline on every page load.** | Slow demo, and model quota spent on repeats. | Cache the sample run per pack and code version (in memory, keyed on a hash of pack files). | Low. |
| 9 | **CI re-runs the same packs through the pipeline in ~25 suites.** | CI time grows with every suite. | A shared fixture cache (run each pack once per CI job, write dossiers to a temp dir, suites read them). Keep suites that test the pipeline itself running it directly. | Low. |
| 10 | **Database access is inline in routes** (Supabase query builders in ~20 routes). | Column names are strings repeated across files; `verify:db-schema` exists because of it. | A thin repository per table (`runs`, `decisions`, `documents`, `overrides`, `config`), each column named once. | Medium. Mechanical but wide. |

## Proposed order

1. Items 1, 3, 4, 6 — small, safe, and they remove drift that has already happened.
2. Item 7 (line pack) — **before** Marine or London-market work, since both would otherwise copy property assumptions.
3. Item 2 (step registry) and item 5 (typed run page, tab registry).
4. Items 8–10 as performance and maintenance work.

Each step lands with every existing suite green and no behaviour change visible to a user.

## What not to change

- The deterministic core: validation, reconciliation, COPE, triage, scoring anchors, pricing arithmetic, quote sheet. They are correct and pinned.
- The append-only records (config versions, overrides, decisions, runs). They are the audit trail.
- Degradation without a model or database. It is why the workbench demonstrates anywhere.
