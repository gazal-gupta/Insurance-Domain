# InsuranceAI_UseCases
This repo consists of five use cases: UC1 Claims/FNOL, UC2 Policy Q&A, UC3 Fraud Detection, UC4 Underwriting, and UC5 Bordereaux / Delegated Authority.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app). All use cases live in a single Next.js app; each is namespaced by folder rather than split into separate apps.

## Project structure

Shared/common files stay at the top level: `app/layout.tsx`, `app/globals.css`, `app/fonts/`, `lib/gemini.ts`, `lib/supabase/`, `lib/utils.ts`, `components/ui/`, and root config (`package.json`, `tailwind.config.ts`, `tsconfig.json`, `docs/UC1-claims-fnol-spec.md`).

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

#### Submission-to-Quote accelerator — built

A layer above the assessment pipeline, specified in [`docs/UC4-submission-to-quote-spec.md`](./docs/UC4-submission-to-quote-spec.md). UC4's agents answer *is this risk acceptable and what should it cost*; Submission-to-Quote answers the question that consumes the underwriting day — *is this submission even decision-ready, and how long did it take to get there*. Nothing in the existing flow changed: `/underwriting` works as before, and the new track lives at `/underwriting/stq` with cycle-time reporting at `/underwriting/stq/kpi`.

- **What is code, and why.** Intake, validation, triage, exposure, loss, dossier and quote assembly involve no model at all (`lib/underwriting-workbench/stq/`). Reconciling a broker's declared total against the sum of their own location rows is arithmetic over figures already read from cells — a model asked the same question returns a fluent answer that is right often enough to be dangerous, and it is precisely the finding a broker disputes line by line. The same holds for the complexity band that decides how much scrutiny a submission gets: it must produce the same answer twice on the same pack.
- **Parallelism is the cycle-time story.** Validation, exposure analysis and loss analysis read the same parsed intake and none reads another's output, so they run together. Triage cannot — it consumes the validation verdict.
- **Validation** (V001–V008) reconciles the schedule against its own summary sheet, checks declared vs supplied location counts, address sufficiency, loss dates and arithmetic, cross-document figure conflicts and duplicate rows. The verdict distinguishes `Conflicting` from `Incomplete`, because a pack that contradicts itself is worse than one merely short of a document.
- **Triage** scores six weighted components to a GREEN/AMBER/RED band carrying its own thresholds, so a band stays reproducible after someone retunes the config. GREEN means "needs little human judgement", not "good risk".
- **Configuration per line.** `data/underwriting-workbench/stq/<line>.json` holds required documents, tolerances, triage weights and baseline minutes — retunable without a deploy. Property and Cyber are wired; Casualty, Lloyd's, Energy and Specialty are declared stubs whose `loadConfig()` throws rather than improvising, and the UI names them on screen.
- **Cycle-time honesty.** The AI-assisted figure includes underwriter review time, every baseline step is labelled `assumption` or `observed`, the dashboard carries a stopwatch for recording real manual times per line, and runs against the shipped sample pack are marked `is_synthetic` in the schema and reported **separately from real traffic, never combined**. A saving computed from authored data reads exactly as authoritative as a measured one.
- **Sample pack.** `data/underwriting-workbench/submissions/SUB-2026-0001/` is a synthetic, deliberately messy Commercial Property pack with seven seeded defects, each carrying an assertion in `npm run verify:uw-stq` (68 checks, no model calls). A validation engine that finds nothing scores identically to one that works unless the fixture has known faults. The engineering report is held back in `_late_arrival/` for the missing-information path.
- **Compliance** — four deterministic checks, including sanctions screening against the **real OFSI UK consolidated list** shared with UC5. An unrun check never reads as a pass: `NOT_RUN` outranks `PASS` and blocks the quote, so a fresh clone without the list says the submission has not been screened rather than showing a green tick. Every check carries what it does *not* cover, because a compliance pass invites more trust than anything else in the dossier.
- **The closed broker loop** — outstanding items become an itemised request (each recording the rule that raised it); when the broker replies the submission is **re-assessed automatically** and a diff shows what the document changed. Automatic is safe because re-assessment is preparation, not decision. The new run supersedes rather than overwrites, since "what did this document change" cannot be answered from one row. Each measure declares its own polarity — a falling complexity score is an improvement, a falling data-quality score is not — and a re-assessment that changed nothing says so.
- **Underwriter decision capture** — approve / amend / refer / decline, with the override flag computed in code by comparing the decision against the workbench's position (never accepted from the client), a mandatory reason when they differ, and a dossier snapshot so the decision can be reviewed against what was actually on screen.
- **Document depth.** PDF, DOCX, TXT, XLSX and CSV. Schedules and loss runs become rows; **risk survey reports and financial statements are parsed into fields** rather than flattened to prose — which is what lets the property appetite rules (MC-1..MC-10, AD-2, AD-6) be applied to read facts. Protection is tri-state: silence is not absence.
- **Enrichment names its source kind** — our own book, a document in the pack, a simulated file, or a live service. There is no live service here and the panel says so, because a simulated peril rating and a modelled one look identical on screen.
- **Verified per-fact provenance.** The extraction agent is asked for a verbatim quote per fact and every quote is checked against the submission; an unfindable one is dropped and the fact survives unsourced rather than carrying an invented citation.
- **Copilot over the dossier** — "why was this referred?" answered with the rule and document behind each point, refusing anything off-submission.
- **Known gaps, stated rather than implied:** scenarios C–E are not wired to one-click demo buttons, and broker replies arrive through the API or UI rather than a mail integration. See §10.5 of the spec.

- **`npm run check`** reports what is configured and what each gap costs — it reaches the model provider rather than just checking a variable is set, and prints the exact fix command for anything missing.
- **Runs with nothing configured.** `npm install && npm run dev`, then open `/underwriting/stq` and press Run. With no database and no model you still get every document parsed, every seeded defect found, the accumulation and loss analysis, the triage band and the cycle-time measurement — with a banner naming the steps that did not run. Adding a model (Ollama or Gemini) turns on appetite, pricing and the memo; adding Supabase keeps history. A partial dossier carries `completeness: "deterministic_only"` so it can never be mistaken for a risk that was assessed and found unremarkable.

Run `npm run make:stq-pack` to regenerate the pack.

For run history, the cycle-time dashboard and the audit trail, migrate the
database once: `npm run db:bundle`, then paste `supabase/bundle.sql` into the
Supabase SQL editor. Applying migrations one at a time by hand is how a
database ends up half migrated — every write is guarded, so nothing crashes;
the history simply never appears. `npm run check` says which tables are
missing and what each one costs. The bundle is idempotent, so re-run it after
pulling.

#### Email ingestion — built

Brokers can email a submission in and it lands in a review queue in the workbench. The app side is built and verified end-to-end; the only thing left is pointing a real mail provider at the webhook.

- **Webhook**: `POST /api/underwriting-workbench/inbound-email`. Provider-agnostic on purpose — it normalizes SendGrid Inbound Parse and Mailgun Routes multipart payloads *and* a plain JSON body (handy for local testing) into one shape, so the demo isn't committed to one vendor before you've picked one. Point a transactional provider's inbound-parse webhook at it rather than running raw SMTP or polling IMAP.
- **Attachments**: PDF/DOCX/TXT are extracted and appended to the email body, capped at 10MB each. Extraction is shared with the manual upload path via `lib/underwriting-workbench/utils/extract-text.ts` so the two intake routes can't drift on supported types. A single unreadable attachment is recorded per-file in `attachment_errors` and surfaced in the UI rather than failing the whole email — the submission is often *in* the attachment, so the underwriter needs to know it didn't parse.
- **Line detection**: deterministic keyword matching (`utils/guess-line.ts`), deliberately not an LLM call — it only pre-selects a dropdown the underwriter reviews and can override, so it isn't worth spending a model call (and free-tier quota) on every arriving email including spam.
- **Human-in-the-loop by default**: emails land in `uw_inbound_submissions` with `status='pending'` and are **never** auto-processed. The underwriter opens one from the Inbox tab, reviews the extracted text, confirms the product line, and clicks Process — mirroring the same "review before spend" choice made for document upload. Once processed, the queue row links to the `uw_submissions` row it produced.
- **Dedupe**: unique on the provider's RFC-5322 `Message-ID`; a redelivery is acked with `duplicate_ignored` so the provider stops retrying.
- **Auth**: set `UW_INBOUND_EMAIL_TOKEN` and the route requires it as an `x-webhook-token` header or `?token=` param. **Known gap:** this is a shared secret, not per-provider HMAC signature verification. Signature verification is stronger (it authenticates the payload, not just the caller) and is the right upgrade before exposing this publicly with real broker traffic.
- **Still to do for production**: rate-limiting on the webhook route, and optionally a sender-domain allowlist if this should only accept mail from known broker partners.

### UC1 Claims — Notification to Settlement (commercial property, UK specialty)

The claims counterpart of Submission-to-Quote, at `/notification-to-settlement`. A claim pack (notification, loss adjuster's report, itemised estimate, incident report, certificates) is measured against **the underwriting file the policy was bound from** — the same Statement of Values, application, loss run, engineering report and appetite rules the STQ sample uses, read through the underwriting workbench's own parsers so claims and underwriting share one reading of the schedule. The carrier is modelled as a London-market specialty insurer writing a US risk in USD under English law.

- **Flow** (`lib/claim-workbench/nts/pipeline.ts`): intake → facts → underwriting file → validation ∥ coverage ∥ quantum ∥ underwriting trigger points → controls → triage → assessment → dossier → **human gates**. State is an explicit, logged machine (`state.ts`); the pipeline stops at `ADJUSTER_REVIEW` and cannot enter a state only a person may reach.
- **Coverage** (`coverage.ts`): period, insured location (matched to the SOV row), peril, notification, and each term imposed at binding — shown with the underwriting rule it serves (`MC-4`, `RF-1`…) and where in the underwriting file it came from. A term not complied with is reported with an Insurance Act 2015 s.11 *indicator* (is the term connected with this loss?), never as a decline.
- **Underwriting trigger points** (`triggers.ts`): six questions where the claim tests what underwriting relied on — location on the schedule, loss arising from an outstanding survey recommendation, protection credited vs how it behaved, declared value vs value at risk, repeat loss against the loss run, and a declared control the documents do not bear out. Each carries evidence from both files and routes to claims technical, the underwriter, or both.
- **Quantum** (`quantum.ts`): each head of claim against the value declared for that section at that location, duplicates and unallocated lines held out, average applied, deductible taken — a recommended reserve and a ceiling, with the arithmetic shown.
- **Decisions in code, model checked**: everything above is deterministic. One model call drafts the adjuster's commentary; every issue must quote its source and the quote is looked for in that document (found elsewhere → marked; found nowhere → withheld and counted), and prose containing a figure not in the pack, or stating a coverage outcome, is withheld. With no model the dossier is still complete in every figure and says `deterministic_only`.
- **Human in the loop** (`workflow.ts`): five gates — coverage decision, reserve, payment, recovery, closure — plus the market, SIU and underwriting-feedback gates that hold payment or closure, as a pure function tested offline. Departing from the recommendation needs a reason; the proposer of a reserve or payment cannot approve it; authority is checked against the amount; the payee is sanctions-screened at the payment gate and an unscreenable payee is refused; repudiation needs two people; and the system never moves money — a payment ends at "approved, awaiting release" and "paid" is a person entering the bank reference.
- **Honest controls** (`controls.ts`): sanctions screening uses the real UK Sanctions List shared with UC5 and reports `NOT_RUN` when the list is missing or older than 120 days — run `npm run fetch:ofsi` to refresh it. Authority limits, the reinsurance threshold and handling service standards are example configuration in `data/claim-workbench/nts/property.json`.

**The workbench around the flow** — each of these is a module under `lib/claim-workbench/nts/`, deterministic unless it says otherwise:

- **Email intake** (`inbox.ts`, webhook `POST /api/claim-workbench/nts/inbound-email`): SendGrid, Mailgun or plain JSON, normalised the same way as the underwriting webhook. The policy reference is found in the subject, body or an attachment and checked against the binding records, and the computed pipeline is run on receipt — it calls no model — so the inbox shows a coverage position, reserve and band per email. No case exists until a person opens the item; an email that quotes no policy on file is queued, never guessed at. An acknowledgement is drafted against the two-working-day clock and nothing is sent. Set `CLAIMS_INBOUND_EMAIL_TOKEN`; production refuses every request without it. Dedupe is on `Message-ID`. The hub page can deliver a sample pack as a simulated email through the same code path.
- **Living case file** (`store.ts`, `case-service.ts`, `diff.ts`): a case is stored and versioned. When a document arrives the whole pack is re-read, the two dossiers are compared finding by finding, and the open case moves to the new version without undoing anything a person decided — an approved reserve the new documents no longer support is flagged for review, not changed. The store is JSON files under `.data/` (gitignored): no locking, no access control, and nothing persists on a read-only host. It is the one module to replace to move to Postgres.
- **Fraud indicators** (`fraud.ts`): eight indicators computed from findings already made (duplicate line, early loss, earlier open loss of the same cause at the same location, loss just after a compliance deadline, pressure for payment, under-declared values, conflicting accounts, no independent record). At or above the configured threshold a person must record an SIU decision before any payment. This is not the UC3 pipeline: that needs a model and its database for entity linking, so this step produces the narrative an investigator takes into it.
- **Loop back to underwriting** (`uw-feedback.ts`, page `/underwriting/claims-feedback`): when an adjuster releases them, the trigger-point findings are filed against the underwriting submission with the appetite rule, the evidence from both files, the loss as the next line of the loss run, and the renewal actions. A claim with findings cannot be closed until they are released.
- **Reserve history and benchmark** (`workflow.ts`, `benchmark.ts`): every reserve proposed, with proposer, approver, reason and what the documents supported at the time; and the insured's own prior losses of the same cause from the loss run as comparables — shown as a list, and labelled as too few to call a pattern when it is.
- **Policy wording Q&A** (`wording.ts`): the wording is split into numbered clauses and matched to the question in code; the clauses are always returned. A model may summarise them and is held to them — every citation must be a clause it was given and every quotation must be in that clause, or the answer is withheld. UC2 is a separate Python service, so this is a small in-process equivalent, not a call to it.
- **Portfolio and early warning** (`portfolio.ts`, `early-warning.ts`, page `/notification-to-settlement/portfolio`): open coverage queries, ageing against the coverage-position date, reserve / paid / outstanding on a 100% and own-share basis, who each case is waiting on, and leakage identified (duplicates, average, unallocated, limits). Early warning matches an event feed to the Statement of Values by exact city and state; **the feed is a simulated file** and is labelled so everywhere.
- **London market** (`market.ts`): the subscription split by line, the followers whose agreement is needed above the agreement threshold (recorded at a gate; payments are held until they are), the outward reinsurance recovery on the insurer's own share with a loss advice drafted for a person to send, and the claim as one claims-bordereau row (CSV) built from the approved reserve and confirmed payments.
- **Instruction packs** (`instruction-pack.ts`): Markdown bundles for coverage counsel, a forensic engineer or the loss adjuster. Each recipient gets what their question needs: the engineer's pack carries no reserve, no coverage analysis and no term dates, and every pack lists what was left out and why.

`npm run verify:claim-nts` runs two sample claims through every deterministic step, every gate and all of the above with no model and no database (205 assertions). `supabase/migrations/20261013100000_claim_nts_runs.sql` is kept for the hosted path but is not used by the file store. The policy record, wording, claim packs, underwriting file, market shares, reinsurance terms and event feed are synthetic; the legal and market references describe the regime the checks are designed around and are not legal advice.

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

The roadmap and its Learning Guide moved to [AI_Product_Manager_Guide](https://github.com/gazal-gupta/AI_Product_Manager_Guide/tree/main/ai-genai-insurance-roadmap) in December 2026.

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

> **Use [`DEPLOYMENT.md`](DEPLOYMENT.md)** — the step-by-step guide for this repo, including the demo password gate (`DEMO_PASSWORD`, enforced by `middleware.ts`), every required environment variable, and what to understand before sharing the link externally. The generic notes below predate it.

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
