# Architecture — repo layout, stack, providers, schema

## Repo layout (Next.js multi-use-case app)

Reference implementation: `C:\Users\Gazal\OneDrive\Documents\InsureMO Training\InsuranceAI_UseCases`
(GitHub `gazal-gupta/InsuranceAI_UseCases`). Its own `README.md` is the authority — read it first.

Shared infra stays at the top level: `app/layout.tsx`, `app/globals.css`, `lib/gemini.ts`, `lib/supabase/`,
`lib/utils.ts`, `components/ui/`, root config, `docs/UC1-claims-fnol-spec.md`.

Everything for one use case is namespaced by the same folder name in five places:

| Use case | Route group | API prefix | Lib | Components | Data |
|---|---|---|---|---|---|
| UC1 Claims/FNOL | `app/(claim-workbench)/` → `/` | `/api/claim-workbench/*` | `lib/claim-workbench/` | `components/claim-workbench/panels/` | `data/claim-workbench/rules/` |
| UC3 Fraud | `app/(fraud-workbench)/` → `/fraud` | `/api/fraud-workbench/*` | `lib/fraud-workbench/` | `components/fraud-workbench/panels/` | `data/fraud-workbench/rules/` |
| UC4 Underwriting | `app/(underwriting-workbench)/` → `/underwriting` | `/api/underwriting-workbench/*` | `lib/underwriting-workbench/` | `components/underwriting-workbench/panels/` | `data/underwriting-workbench/rules/` |

**Route groups don't create URL segments.** Two route groups both defining `page.tsx` at their root collide on `/`.
Give every use case after the first a distinct URL segment.

A use case may leave this convention when the stack itself is the pitch — UC2 Policy Q&A is a self-contained
Python/FastAPI/ChromaDB subfolder (`uc2-policy-qa/`) because "no data leaves the laptop" is the point. Document
the exception in the root README.

## Standard lib folder

```
lib/<name>-workbench/
  lines/        types.ts (LineConfig contract), registry.ts, one file per product line
  agents/       run.ts (the runner), pipeline.ts (orchestrator), one file per agent
  prompts/      one prompt + zod schema per LLM agent, README.md explaining code-vs-model split
  survey/       document analysers (chunk.ts, verify-citation.ts, analyser.ts, categories.ts)
  utils/
  rules.ts      deterministic rule evaluation
  llm.ts        provider-switchable client
```

## Providers

One env var switches provider (`UC4_LLM_PROVIDER=ollama|gemini`, `LLM_PROVIDER=ollama|gemini|anthropic`).

**Ollama — the default for local/free iteration.** Installed at
`C:\Users\Gazal\AppData\Local\Programs\Ollama\`, server `http://localhost:11434`.
Models: `llama3.2:3b` (use this), `llama3.1:8b`, `llava` (vision), `nomic-embed-text`.

> `llama3.1:8b` is near-unusable on this hardware — only ~2.6 of 5.6GB fits in VRAM, so inference is mostly CPU.
> Measured: UC4 full pipeline ~700s on 8b vs ~150s on 3b vs ~75s on Gemini. Default to `llama3.2:3b`.

Local small models are fine for exercising plumbing but **misapply rules run to run**, and fail two-part
conditional clauses ("covers X, except Y") by dropping half. They are also unreliable at self-reporting which
passage they used. Never trust a model-reported source index — ground citations independently.

**Gemini — the demo path.** Free tier caps each model at ~20 requests/day, and one pipeline run is 4-8 calls.
Keep a model fallback chain (`GEMINI_MODEL_CHAIN` / `lib/gemini.ts`) and advance through it on 429/503, which
spreads load across per-model quota buckets. Gemini needs `responseJsonSchema` (zod via `z.toJSONSchema`) or it
invents JSON key names.

**Cert gotcha (corporate proxy).** Node needs `NODE_OPTIONS=--use-system-ca` — set it in the launch config, not
in code. Python needs `truststore.inject_into_ssl()` at startup, otherwise `google-genai`'s httpx client hits
`CERTIFICATE_VERIFY_FAILED`. In Python, also never call Chroma's `query_texts=` — it invokes the default ONNX
embedder, which tries to download a model and hits the same wall. Use `query_embeddings=` with your own
`embed_texts()`.

## Schema (Supabase / Postgres)

Three tables per use case, prefixed by the namespace:

- `<x>_submissions` / `<x>_claims` — one row per case, holding every deterministic output (decision, composite
  score, triggered rules, rates, routing, eligibility) so those are queryable without replaying the pipeline.
- `<x>_audit_log` — one row per model call: `agent_name`, `input_summary`, `prompt_sent`, `model_output`,
  `provider`, `duration_ms`, `tokens`, `guardrail_triggered`, **`run_id`**, `submission_id`.
- `<x>_chat_messages` — copilot conversations.

Migrations via `npx supabase db push`. RLS off for demos — say so out loud.

**`run_id` is not optional.** Agents necessarily run *before* the submission row exists, so `submission_id` is
null at write time. Stamp a `randomUUID()` per pipeline run, thread it into every `runAgent` call, and backfill
`submission_id` on the run's rows after insert. Without it the audit trail can never be joined to its decision.

## Streaming progress

Stream NDJSON over a chunked HTTP response — one JSON object per line, one per pipeline event. Simpler than SSE
and enough for a progress feed.

Guard every write with a `closed` flag set in the stream's `cancel()`. Without it, a user navigating away
mid-pipeline crashes the route with `ERR_INVALID_STATE` on enqueue-after-close.

## Document ingestion

- PDF: `pdf-parse` v2 — `PDFParse` class, `getText()` → `pages[]`, `getScreenshot()` for the vision path.
- DOCX: `mammoth`.
- Next 14 needs `experimental.serverComponentsExternalPackages: ["pdf-parse", "pdfjs-dist"]` in
  `next.config.mjs`, or webpack breaks pdfjs with `Object.defineProperty called on non-object`.
  (Next 15 renamed this to `serverExternalPackages`; 14.2 rejects that key.)

## Dev server

Run through the harness preview, not Bash — a Bash-started server orphans and holds the port.
In `.claude/launch.json`, prefer `"autoPort": true` over a hardcoded `"port"` unless the command itself
hardcodes one.
