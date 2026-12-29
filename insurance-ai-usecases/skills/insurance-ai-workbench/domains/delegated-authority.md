# Delegated authority — bordereaux and binder oversight

Reference build: UC5, `lib/bordereaux-workbench/`, route `/bordereaux`. Spec (the authority — read it first):
`docs/UC5-bordereaux-spec.md`. Design rules recorded before any code in
`lib/bordereaux-workbench/prompts/README.md`.

A coverholder sends a bordereau (xlsx/csv, 5,000–50,000 rows) under a binding authority agreement. The
workbench maps it to Lloyd's Coverholder Reporting Standards v5.2 and checks every row against the binder:
data quality, binder breaches, aggregate erosion, sanctions and premium-tax screening, and claims-to-risk
reconciliation — each finding traceable to a source **cell** and a binder **clause**.

## Three rules that differ from the other workbenches

1. **Rows never go to a model.** The model sees the header row and about five sample values per column. Every
   row-level judgement is code. 6 of 10 agents are fully deterministic, breach detection included — a breach
   allegation against a coverholder must be reproducible, clause-cited and identical on every re-run.
2. **A citation is a cell coordinate.** Findings carry `{sheet, row, column, raw_value}` and code re-reads the
   cell before the finding is shown — the quote guardrail in tabular form.
3. **Model proposes, code disposes.** Column mapping is the one AI-shaped step: every proposed mapping is run
   through the target field's own validator over the sample values, and a person confirms the map before
   anything downstream runs. Confidence never overrides the validator.

## Patterns that belong to this domain

- **Reference standards are parsed, not recalled.** The CRS v5.2 dictionary is extracted from the published
  guide with page provenance (291 fields); types, patterns and aliases are a separate authored overlay.
- **Binder terms are extracted and verified twice**: the clause quote is real, *and* a numeric term's figure
  appears in the clause quoted for it. A model can copy a real sentence and attach the wrong limit — that is
  how a coverholder gets accused of breaching a limit that does not exist.
- **Claims bordereaux are usually cumulative.** Paid-to-date is a running total: summing months double-counts
  and naive dedupe condemns the whole file. Make the basis a type (`BordereauBasis`).
- **Sanctions**: the real OFSI consolidated list, fetched not committed, refused when older than 120 days;
  `NOT_RUN` outranks `PASS`. Inject the loader (`loadRegister`) so tests can simulate missing and stale lists.
- **A clean control file must produce zero findings**, alongside the ugly one with seeded defects.
- **Regulatory context to keep current**: delegated authority is a large share of Lloyd's premium, v5.2 has been
  frozen since 2019, Blueprint Two was sunset in March 2026, and the FCA is extending oversight to delegated
  authority models. The market thesis has a shelf life — date it in the spec.
- **Downstream link**: the claims workbench emits a claims-bordereau row per claim in the same column style; a
  future step is feeding those rows into this workbench.

## Mechanics

SheetJS from the vendor CDN (not npm's deprecated 0.18.5). Dates via `XLSX.SSF.parse_date_code`, never
`cellDates` (shifts by a day). dd/mm vs mm/dd decided per column. Merged group labels join from the row
**above** the field names.

## Traps seen here

A one-word alias (`insured`) matched inside "Total Sum Insured", and a string field accepts any sample, so the
validator could not eliminate it → longest matching alias wins, and the alias was deleted. A *deferred* mapping
treated as a missing column rejected every good file. On a 3B local model the guardrails carried the weak
model: run the judge and the narrative agent on a capable model before treating their output as signal.
