# InsuranceAI_UseCases
This repo consists of five use cases: UC1 Claims/FNOL, UC2 Policy Q&A, UC3 Fraud Detection, UC4 Underwriting, and UC5 Bordereaux / Delegated Authority.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app). All use cases live in a single Next.js app; each is namespaced by folder rather than split into separate apps.

## Project structure

Shared/common files stay at the top level: `app/layout.tsx`, `app/globals.css`, `app/fonts/`, `lib/gemini.ts`, `lib/supabase/`, `lib/utils.ts`, `components/ui/`, and root config (`package.json`, `tailwind.config.ts`, `tsconfig.json`, `Claude.md`).

Everything specific to one use case lives under a folder named for that use case, consistently across `app/`, `lib/`, `components/`, and `data/`:

| Use case | Route group | API prefix | Lib folder | Components | Data |
|---|---|---|---|---|---|
| UC1 Claims/FNOL | `app/(claim-workbench)/` | `/api/claim-workbench/*` | `lib/claim-workbench/` | `components/claim-workbench/panels/` | `data/claim-workbench/rules/` |
| UC3 Fraud Detection | `app/(fraud-workbench)/` (route `/fraud`) | `/api/fraud-workbench/*` | `lib/fraud-workbench/` | `components/fraud-workbench/panels/` | `data/fraud-workbench/rules/` |
| UC4 Underwriting | `app/(underwriting-workbench)/` (route `/underwriting`) | `/api/underwriting-workbench/*` | `lib/underwriting-workbench/` | `components/underwriting-workbench/panels/` | `data/underwriting-workbench/rules/` |
| UC5 Bordereaux / Delegated Authority | `app/(bordereaux-workbench)/` (route `/bordereaux`) | `/api/bordereaux-workbench/*` | `lib/bordereaux-workbench/` | `components/bordereaux-workbench/panels/` | `data/bordereaux-workbench/` |

Note: Next.js route groups (parenthesized folders) organize code without changing the URL, so each use case's UI route group must also claim a distinct URL segment (e.g. UC1 at `/`, UC3 at `/fraud`, UC4 at `/underwriting`, UC5 at `/bordereaux`) to avoid colliding on the same path.

New use cases should follow the same pattern: pick a folder name, mirror it across `app/(name)/`, `app/api/name/`, `lib/name/`, `components/name/panels/`, and `data/name/`.

### UC2 Policy Q&A — the one exception to the Next.js convention

UC2 lives at [`uc2-policy-qa/`](uc2-policy-qa/) as a **self-contained Python subfolder**, not namespaced across `app/lib/components/data` like the other three. This is deliberate: UC2 stays on its own local-first stack (Python 3.11 + FastAPI + ChromaDB + Ollama/Claude API) because "no data leaves the laptop" is itself the pitch for a privacy-safe RAG workbench over policy wordings — see `uc2-policy-qa/CLAUDE.md` (the UC2 spec) and `uc2-policy-qa/DESIGN.md` (multi-line architecture) for details. It shares this repo for discoverability only; it does not share `node_modules`, Supabase, or any Next.js code with UC1/UC3/UC4.

### UC4 Underwriting Workbench — multi-line architecture

UC4 is a config-driven engine, not a Cyber-only pipeline: one set of agents (`lib/underwriting-workbench/agents/{run,pipeline,pricing}.ts`) runs against any product line's `LineConfig` (`lib/underwriting-workbench/lines/types.ts`). Each line supplies its own appetite guidelines doc, risk dimensions/weights, evidence-retrieval corpus + matcher, base-rate table, and demo scenarios — the pipeline, zod schemas, and UI adapt to whatever the config says, so adding a line is writing a config file, not new agent code.

| Line | File | Status |
|---|---|---|
| Cyber | `lib/underwriting-workbench/lines/cyber.ts` | Fully wired (CISA KEV evidence match) |
| Commercial Property | `lib/underwriting-workbench/lines/property.ts` | Fully wired (CAT/hazard-zone evidence match) |
| General Casualty | `lib/underwriting-workbench/lines/casualty.ts` | Config stub — illustrative guidelines only |
| Lloyd's Syndicate | `lib/underwriting-workbench/lines/lloyds_syndicate.ts` | Config stub — illustrative guidelines only |
| Energy & Power | `lib/underwriting-workbench/lines/energy.ts` | Config stub — illustrative guidelines only |
| Specialty Lines | `lib/underwriting-workbench/lines/specialty.ts` | Config stub — illustrative guidelines only |

Lines are registered in `lib/underwriting-workbench/lines/registry.ts`. Reference data lives under `data/underwriting-workbench/rules/<line>/`. Agents 2 (evidence retrieval) and 4 (pricing) are deterministic code, never LLM calls, per the appetite guidelines' own rule against a model inventing an evidence ID or a base rate.

UC4's workbench streams live agent-by-agent progress (NDJSON over a chunked response from `/api/underwriting-workbench/process-submission`, consumed by `app/(underwriting-workbench)/underwriting/page.tsx`) so the underwriter sees real backend state — "Agent 3: scoring 6 risk dimensions…" — rather than an estimated timer. Every cited rule ID is clickable and expands to the exact guideline wording it refers to (`components/underwriting-workbench/panels/rule-citation.tsx`, sourced via `/api/underwriting-workbench/lines/[id]/guidelines`, which parses the real appetite guidelines doc — never model-generated text). Submissions can be typed/pasted or uploaded as PDF/DOCX/TXT (`/api/underwriting-workbench/extract-document`, extracted text populates the textarea for review before processing, never auto-triggers the pipeline).

#### Email ingestion — built

Brokers can email a submission in and it lands in a review queue in the workbench. The app side is built and verified end-to-end; the only thing left is pointing a real mail provider at the webhook.

- **Webhook**: `POST /api/underwriting-workbench/inbound-email`. Provider-agnostic on purpose — it normalizes SendGrid Inbound Parse and Mailgun Routes multipart payloads *and* a plain JSON body (handy for local testing) into one shape, so the demo isn't committed to one vendor before you've picked one. Point a transactional provider's inbound-parse webhook at it rather than running raw SMTP or polling IMAP.
- **Attachments**: PDF/DOCX/TXT are extracted and appended to the email body, capped at 10MB each. Extraction is shared with the manual upload path via `lib/underwriting-workbench/utils/extract-text.ts` so the two intake routes can't drift on supported types. A single unreadable attachment is recorded per-file in `attachment_errors` and surfaced in the UI rather than failing the whole email — the submission is often *in* the attachment, so the underwriter needs to know it didn't parse.
- **Line detection**: deterministic keyword matching (`utils/guess-line.ts`), deliberately not an LLM call — it only pre-selects a dropdown the underwriter reviews and can override, so it isn't worth spending a model call (and free-tier quota) on every arriving email including spam.
- **Human-in-the-loop by default**: emails land in `uw_inbound_submissions` with `status='pending'` and are **never** auto-processed. The underwriter opens one from the Inbox tab, reviews the extracted text, confirms the product line, and clicks Process — mirroring the same "review before spend" choice made for document upload. Once processed, the queue row links to the `uw_submissions` row it produced.
- **Dedupe**: unique on the provider's RFC-5322 `Message-ID`; a redelivery is acked with `duplicate_ignored` so the provider stops retrying.
- **Auth**: set `UW_INBOUND_EMAIL_TOKEN` and the route requires it as an `x-webhook-token` header or `?token=` param. **Known gap:** this is a shared secret, not per-provider HMAC signature verification. Signature verification is stronger (it authenticates the payload, not just the caller) and is the right upgrade before exposing this publicly with real broker traffic.
- **Still to do for production**: rate-limiting on the webhook route, and optionally a sender-domain allowlist if this should only accept mail from known broker partners.

### UC3 Fraud Detection Workbench — multi-line architecture

UC3 uses the same config-driven pattern as UC4: one 5-agent fraud pipeline (`lib/fraud-workbench/agents/{run,pipeline}.ts`) runs against any line's `FraudLineConfig` (`lib/fraud-workbench/lines/types.ts`). Each line supplies its own entity types, 6 fraud-dimension weights, fraud archetype/scenario library, gold test set, and demo scenarios — adding a line is writing a config file, not new agent code.

| Line | File | Status |
|---|---|---|
| Motor | `lib/fraud-workbench/lines/motor.ts` | Fully wired |
| Property | `lib/fraud-workbench/lines/property.ts` | Fully wired |
| Liability/Commercial | `lib/fraud-workbench/lines/liability.ts` | Fully wired |

Lines are registered in `lib/fraud-workbench/lines/registry.ts`. Reference data lives under `data/fraud-workbench/rules/<line>/`. Agent 3 (entity link) and Agent 4 (scenario matcher) are deterministic code, never LLM calls — a model can never invent a fraud-ring connection or a scenario match. Every UC3 table is prefixed `fraud_` (`fraud_claims`, `fraud_entity_connections`, `fraud_gold_test_cases`, `fraud_backtest_runs`, `fraud_chat_messages`, `fraud_audit_log`) to avoid colliding with UC1's plain `chat_messages`/`audit_log` tables in the same schema.

### UC5 Bordereaux / Delegated Authority Workbench

UC5 takes a coverholder bordereau (xlsx/csv) plus the binding authority agreement that governs it, maps the file to Lloyd's **Coverholder Reporting Standards v5.2**, and checks every row against the binder — data quality, binder breaches, aggregate erosion, sanctions and premium-tax screening, and claims-to-risk reconciliation — with each finding traceable to a source cell **and** a binder clause. The full design, market rationale and phase plan are in [`docs/UC5-bordereaux-spec.md`](./docs/UC5-bordereaux-spec.md).

Why now: delegated authority is over 40% of Lloyd's premium, the v5.2 standard has been frozen since 2019, and in March 2026 Lloyd's sunset Blueprint Two — so the central fix the market waited six years for is not coming, while the FCA extends its oversight review to delegated authority models from Q2 2026.

Three design decisions distinguish it from UC1–UC4, and all three are recorded in [`lib/bordereaux-workbench/prompts/README.md`](./lib/bordereaux-workbench/prompts/README.md) **before** any agent code was written:

- **Rows never go to a model.** A bordereau is 5,000–50,000 rows; the LLM sees the header row and ~5 sample values per column, nothing more. Every row-level judgement is code.
- **A citation is a cell coordinate, not a page quote.** Findings carry `{sheet, row, column, raw_value}` and code re-reads the cell before the finding is shown — the UC4 citation guardrail in tabular form.
- **Model proposes, code disposes.** Column mapping is the one genuinely AI-shaped step, so every proposed mapping is run through the target CRS field's own validator over the sample values, and a human confirms the map before anything downstream runs. Confidence never overrides the validator.

6 of the 10 agents are fully deterministic — including the breach detector, since a breach allegation against a coverholder must be reproducible, clause-cited and identical on every re-run.

**Status: complete.** Ten agents, two guardrails, an authored gold set, the API and the UI. `npm run verify:uc5` runs seven gates; `npm run verify:uc5-api` runs the eighth against a dev server — 255 checks in total. The workbench is at [`/bordereaux`](./app/(bordereaux-workbench)/bordereaux/page.tsx), with an architecture page explaining every agent and an audit trail per processed file.

### Reusable build method — `skills/`

The method these four workbenches share — build order, the deterministic-vs-LLM split, the explainability and citation-verification patterns, and the bug catalogue — is packaged as a Claude Code skill in [`skills/insurance-ai-workbench/`](skills/insurance-ai-workbench/SKILL.md). Start there when adding a fifth use case rather than re-deriving it from the existing code. See [`skills/README.md`](skills/README.md) for how to install and keep it in sync.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learning: AI & GenAI in Insurance — 12-Month Mastery Roadmap

A structured, weekly, McKinsey/BCG-grade learning roadmap that uses this repo's four use cases as a living lab lives under [`docs/ai-genai-insurance-roadmap/`](./docs/ai-genai-insurance-roadmap/README.md). **27 modules across six tiers** (plus 9 reference appendices, and a Mermaid visual overview in every module): Part I core (AI/ML foundations → LLMs → prompting → RAG → agents → AI risk & the EU AI Act → GenAI economics), Part II advanced (innovation & new value, data strategy, scaling/LLMOps, the frontier), Part III domain depth & transformation (line-of-business deep dives, emerging-tech convergence, the transformation + consulting playbook), Part IV specialist electives (actuarial×AI, global regulation, AI security, the vendor ecosystem, AI product management, conversational/voice CX), Part V program leadership (the end-to-end program lifecycle with impact evaluation & value realization), Part VI applied consulting playbooks (12-step discovery, hypothesis & experiment design, solution architecture & build, business-case & value engineering, and risk/compliance/deployment governance), Part VII enterprise architecture & solution engineering (architecture & NFRs, legacy modernization & integration, data infrastructure, API/microservices/event integration & insurance standards, and agentic-AI infrastructure & the emerging ecosystem), and Part VIII advanced practitioner modules (responsible-AI/fairness engineering, evaluation & QA, causal AI, AI for the insurer's own enterprise, sustainability/green AI, AI contracting & commercials, and human-AI interaction & trust design). Every week ends with a defense drill. Start at the [roadmap README](./docs/ai-genai-insurance-roadmap/README.md).

## Career: Insurance AI Product Strategy & Transformation Consultant

Two linked documents, both written *against the assets in this repo* rather than from a blank page.

**[The strategy analysis](./docs/ai-product-strategy-consultant-strategy.md)** — the diagnosis. Inventories what UC1–UC5, the eval layer and the build-method skill already prove; maps a capability model against that evidence (four pillars already closed, three needing artifacts rather than study, one — AI Product Strategy — genuinely missing); proposes the **Deterministic Boundary** as the signature point of view; replaces the standard value/feasibility/risk priority matrix with an allocation model that can explicitly kill a use case; and identifies delegated authority as the sharpest market wedge.

**[The master roadmap](./docs/insurance-ai-master-roadmap.md)** — the complete collation, and the intended source document for writing a detailed learning guide. Every topic from every input, structured into **14 capability domains** with a master topic register, the full insurance AI use case library (current and next-generation), a 26-theme frontier agenda, the frameworks, portfolio, priority tiers, cadence, assessment and source-verification status. Includes sixteen expansions written for it — AI UX, AI product ops, strategy craft, target-operating-model design, change-management method, AI security, fairness, communication craft — plus two whole domains no source plan covered: **AI evaluation & assurance** and **insurance business economics**. Ends with a per-topic template and a build order for writing the guide itself.

**[The learning guide](./docs/insurance-ai-learning-guide/README.md)** — the teaching layer, written from the master roadmap's own §18 spec. Where the roadmap is a register of ~400 topics and the program says what to do in week N, the guide says what you need to *understand* to do it: each domain expanded into mechanism, worked insurance arithmetic, architecture, the propose-vs-decide boundary, metrics, failure modes and a defense drill, with diagrams throughout. First section written: **[Insurance Business & Economic Fundamentals](./docs/insurance-ai-learning-guide/01-insurance-economics.md)** — the combined-ratio identity, the loss-vs-expense lever comparison that reprices an entire AI portfolio, the reserving trap that gets successful claims-AI programmes blamed for deteriorations they did not cause, and where the boundary falls in economics. Consulting-firm research is carried with explicit confidence grades rather than asserted.

**[The 28-week program](./docs/insurance-ai-product-strategy-program/README.md)** — the execution plan. Consolidates two source plans (8 pillars/4 stages and 10 domains/6 months) with the strategy analysis and this repo's five workbenches into one schedule across seven phases: foundation & articulation → AI product management **and product strategy** → the insurance AI opportunity map → transformation & operating model → architecture, data & governance → **the frontier** (agentic insurance, insuring AI, systemic AI accumulation risk, the post-Blueprint-Two London Market) → consolidation & go-to-market. Ships with [10 framework specifications](./docs/insurance-ai-product-strategy-program/frameworks.md), [5 portfolio case studies](./docs/insurance-ai-product-strategy-program/portfolio.md) (four of them harvests of UC1–UC5 rather than new builds), a [10-question job-readiness assessment](./docs/insurance-ai-product-strategy-program/job-readiness.md), and a [verification record](./docs/insurance-ai-product-strategy-program/sources.md) that records what was checked and what was not.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

### UC4 on Vercel: Ollama does not work there

UC4 defaults to a local Ollama instance (`http://localhost:11434`) for zero-cost local testing. Vercel's
serverless functions cannot reach a service on your machine, so **on Vercel you must switch UC4 to
Gemini** or the pipeline will fail with a connection error on every request.

Steps to connect this repo and deploy:

1. Push this repo to GitHub (if not already) and import it at [vercel.com/new](https://vercel.com/new) —
   pick this repository, framework preset "Next.js" (auto-detected), root directory `/` (this is the repo
   root, not a subfolder, since all use cases share one Next.js app).
2. In the Vercel project's **Settings → Environment Variables**, add:
   | Key | Value | Notes |
   |---|---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | your Supabase project URL | same as `.env.local` |
   | `SUPABASE_SERVICE_ROLE_KEY` | your Supabase service role key | same as `.env.local`; keep this server-only, never `NEXT_PUBLIC_*` |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your Supabase anon key | same as `.env.local` |
   | `GEMINI_API_KEY` | your Gemini API key | required — Ollama isn't reachable from Vercel |
   | `UC4_LLM_PROVIDER` | `gemini` | **must** be set explicitly; without it UC4 defaults to `ollama` and will fail on Vercel |
3. Trigger a deploy (push to the connected branch, or click Deploy in the Vercel dashboard).
4. Once live, run `npm run gold-test:uw -- cyber` locally against the deployed Supabase project (same
   database, different LLM provider) to confirm the Gemini path still reaches the expected decisions —
   Gemini's free-tier quota is much lower than local Ollama (~20 requests/day per model per
   `lib/gemini.ts`), so don't run the full gold-test suite against it repeatedly in one day.

Everything else (UC1 Claims Workbench, shared Supabase tables, static data files) deploys unchanged.
