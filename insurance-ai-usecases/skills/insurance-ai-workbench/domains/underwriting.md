# Underwriting — assessment and Submission-to-Quote

Reference build: UC4, `lib/underwriting-workbench/` (assessment agents, `intake/`, `survey/`, `stq/`), pages
under `/underwriting`. Specs: `docs/UC4-submission-to-quote-spec.md`.

Two questions, two layers. The **assessment pipeline** answers *is this risk acceptable and what should it
cost*. **Submission-to-Quote** answers the question that eats the underwriting day: *is this submission even
decision-ready, and how long did it take to get there*. Build them as layers; the second must not change the
first.

## The split

| Code | Model |
|---|---|
| Intake: classify documents by header columns first, filename second; read SOV, loss run, ACORD by label | Extract company facts and risk factors from the broker narrative |
| Validation: declared vs computed totals, location counts, address sufficiency, duplicates, cross-document conflicts | Score a *qualitative* risk dimension, with reasons |
| Evidence retrieval against a corpus (vendor **and** product match) | Draft the broker query and the file memo |
| Appetite decision, composite score, pricing, rate tables, authority | Interpret statistics someone else computed |
| Triage band, routing target, ranked worklist | |
| Compliance: sanctions (real OFSI list), territory, authority, disclosure | |

In UC4, 5 of 8 assessment agents are wholly or partly code, and the whole of Submission-to-Quote is code.

## Patterns that belong to this domain

- **Config per line** (`LineConfig` for assessment, `data/underwriting-workbench/stq/<line>.json` for STQ):
  dimensions, weights, guidelines, evidence corpus, rate table, required documents, tolerances, baseline
  minutes. Two lines wired, the rest stubs that **throw** rather than improvise, and are named on screen.
- **Appetite guidelines are a parsed document**, not strings. Every rule a decision cites is shown with its full
  wording. Rule ids (`MC-4`, `AD-2`, `RF-1`, `LH-4`) are the vocabulary downstream workbenches reuse — the
  claims flow cites the same ids.
- **Keep the broker's declared figures beside your computed ones.** Validation is only possible where two
  independent numbers survive (summary sheet vs location rows). Read summary sheets as a raw grid, not a table.
- **Three-way present / absent / unknown** for controls. "Not mentioned" is not "absent".
- **Survey analyser**: chunk on topic boundaries, tag by keyword with word-prefix matching, one grounded pass
  per category, verbatim quotes verified, page numbers from your own metadata. First-hand survey evidence
  outweighs broker narrative.
- **Sanitise rule application in code** after a small model fires rules (`AD-5` fired on partial MFA; `AD-2`
  never checked `remediated === false`).
- **Explicit state machine** (RECEIVED → … → QUOTED/REFERRED), parallel deterministic analyses, NDJSON
  streaming, a dossier that degrades to `deterministic_only` without a model.
- **Closed broker loop**: outstanding items become an itemised request; a reply re-runs the assessment and a
  diff shows what the document changed. Automatic is safe because re-assessment is preparation, not decision.
- **Decision capture**: approve / amend / refer / decline; the override flag is computed in code, a reason is
  mandatory when it differs, and the dossier is snapshotted.
- **Cycle-time KPI with a labelled baseline** (`assumption` vs `observed`), review minutes counted in the
  "after", synthetic runs reported separately.
- **Ranked worklist** ordered lexicographically by named factors, so every row's position has a shown reason;
  watch that automatic staleness never displaces an explicit Urgent.

## Sample data

A deliberately messy pack with known seeded defects, each asserted by the verify script (`SUB-2026-0001`: 19
locations against a summary declaring 20, a reconciliation gap, conflicting revenue, a duplicated location, an
address-less row, an engineering report held back in `_late_arrival/`). A validation engine that finds nothing
scores the same as one that works unless the fixture has faults.

## Traps seen here

Over-broad matching (vendor-only CVE matching, `build`→`building`, recommendations tagged into every category);
numbered body lines parsed as headings; label synonyms matched shortest-first; digits stripped before label
normalisation; a summary sheet reduced to one row by header detection; declines owning the top of the worklist
because routing gave them High priority.
