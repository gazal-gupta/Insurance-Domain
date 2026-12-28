# `lib/bordereaux-workbench` — UC5 Delegated Authority / Bordereaux Intelligence

Spec: [`docs/UC5-bordereaux-spec.md`](../../docs/UC5-bordereaux-spec.md).
Method: [`skills/insurance-ai-workbench/`](../../skills/insurance-ai-workbench/SKILL.md).

**Phase 1 of 10.** The namespace is claimed and the code-vs-model split is on record
(`prompts/README.md`). No pipeline code yet.

## Folder map

```
lib/bordereaux-workbench/
  binders/      types.ts (BinderConfig contract), registry.ts, one file per binder programme
  agents/       run.ts (runner), pipeline.ts (orchestrator), one file per agent
  prompts/      one prompt + zod schema per LLM agent, README.md — the code-vs-model split
  ingest/       xlsx/csv readers, sheet + header-row profiling, binder PDF parsing
  crs/          CRS v5.2 field dictionary loader, per-field validators, mapping validation
  verify/       cell-citation verification, clause-support check
  utils/
  rules.ts      deterministic breach and validation rules
  llm.ts        provider-switchable client (UC5_LLM_PROVIDER=ollama|gemini)
```

## Build order

Phases 2–10 are listed in the spec. The short version: schema → reference data → ingestion →
runner → **the six deterministic agents** → the four LLM agents → API + script verification →
UI → guardrails and gold set. The deterministic spine is built and verified before a single
model call enters the pipeline.
