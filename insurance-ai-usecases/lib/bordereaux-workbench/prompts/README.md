# Prompts — Bordereaux / Delegated Authority Workbench (UC5)

One file per agent, mirroring UC1/UC4. Each exports a versioned system prompt and/or a zod
schema for the agent's output.

**This file was written in Phase 1, before any agent code existed.** The split below is a
design decision on record, not a description of what got built. Spec:
[`docs/UC5-bordereaux-spec.md`](../../../docs/UC5-bordereaux-spec.md).

| File | Agent | Model call |
|---|---|---|
| `agent1_binder_terms.ts` | Binder Terms Extractor | LLM, text — output verified against the source clause |
| `agent2_profiler.ts` | File Profiler | **none** — structure detection, schema only |
| `agent3_column_mapper.ts` | Column Mapper | LLM — sees header row + ~5 sample values per column, never rows |
| `agent4_row_validator.ts` | Row Validator | **none** — CRS v5.2 field dictionary, schema only |
| `agent5_binder_compliance.ts` | Binder Compliance / Breach Detector | **none** — rule engine over parsed binder terms |
| `agent6_accumulation.ts` | Aggregate & Accumulation | **none** — arithmetic, schema only |
| `agent7_screening.ts` | Sanctions & Tax Screening | **none** — deterministic match against a reference corpus |
| `agent8_reconciliation.ts` | Claims↔Risk Reconciliation & Leakage | **none** — set reconciliation, schema only |
| `agent9_coverholder.ts` | Coverholder Performance & Outcomes | stats computed in code; **LLM interprets them only** |
| `agent10_audit_pack.ts` | Audit Pack Drafter | LLM |
| `copilot.ts` | Bordereaux Copilot | LLM — answers from the validated dataset, cites row coordinates |

`shared.ts` holds the ground rules injected into every prompt. CRS v5.2 field definitions
the agents validate against live in `/data/bordereaux-workbench/`.

## Why so few of these are LLM calls

The governing rule: **a decision that must be reproducible, or that a model could fabricate,
does not go to a model.** Applied here:

- **Agent 2** is structure detection — there is one right answer about where the header row
  is, and it is checkable.
- **Agent 4** validates against a published standard. A model that "mostly" applies a format
  rule produces a file that "mostly" passes DDM, which is the same as failing.
- **Agent 5 is the money agent.** A breach allegation against a coverholder must be
  reproducible, defensible at audit, identical on every re-run of the same file, and carries
  a contractual consequence. A model could invent a limit, a territory or a clause.
- **Agent 6** is arithmetic. Aggregate erosion against a binder cap is not a judgement.
- **Agent 7** never generates a sanctions entry or a tax rate — both come from a reference
  corpus, so a match cannot be invented. Same reasoning as UC4's evidence-retrieval agent.
- **Agent 8** is set reconciliation between two files.
- **Agent 9** computes loss ratio, timeliness and outcome metrics in code and hands the
  arithmetic to the model, which may only interpret it — so any claim it makes can be
  checked against the numbers displayed beside it.

## The two rules that shape every prompt here

**Rows never go to a model.** A bordereau is 5,000–50,000 rows. Agent 3 sees the header row
and about five sample values per column; nothing else in the pipeline sends row data to a
model at all. This follows from the governing rule, and it is also what makes one file cost
a handful of calls regardless of row count.

**Model proposes, code disposes.** Agent 3 is the one genuinely AI-shaped step, so it has
the tightest gate: every proposed mapping is run through the target field's own
type/format/domain validator over the sample values, and a mapping whose samples fail is
**rejected** — model confidence never overrides the validator. A human then confirms the
mapping before anything downstream runs, because a single mismapped field distorts premium,
aggregate exposure and loss reporting across the whole programme.

## Verification, where a model is used on something consequential

- **Agent 1** — every extracted binder term carries a verbatim clause quote, located in the
  source document by code. Terms that cannot be located are blocked, not caveated.
- **Findings** — a citation here is a cell coordinate, not a page quote. Code re-reads
  `{sheet, row, column}` and confirms the cited `raw_value` before the finding is shown.
- **Second guardrail** — a breach citing a real clause that does not impose the limit alleged
  is the tabular form of quoting perfectly and over-reading. Checked separately from
  guardrail 1, and per the method, **withholding requires corroboration**.
