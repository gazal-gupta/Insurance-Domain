# UI — explainability-first

The workbench is for a professional who has to justify the decision to a regulator, a broker or a client.
Every screen answers "why?".

## Navigation

A tabbed header grouped by purpose, not a flat list. UC4's eight tabs in four groups:

```
Workbench · Inbox | Survey · Appetite | Portfolio · Compare · Feedback | Architecture
```

Group dividers are a `<span className="mx-1 h-4 w-px shrink-0 bg-white/20" />`. The nav scrolls horizontally
with hidden scrollbars (`overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`) so it survives
narrow viewports. Pass the active tab explicitly and set `aria-current="page"`.

Detail pages that aren't tabs (e.g. `/audit/[id]`) highlight nothing — that's correct, not a bug.

**Add nav links as you add pages.** A page with no route into it is invisible; UC4 shipped five orphaned pages
for a while because the header was contended by a concurrent session.

## The flow

1. **Intake** — three paths into the same pipeline: paste text, upload a document (PDF/DOCX/TXT, extracted
   server-side), or inbound email webhook → inbox. No path auto-runs the pipeline; every route lands in the
   workbench for a human to review first. Processing is slow and metered, and an intake record is a durable
   artefact.
2. **Pre-analysis gate** — run only the cheap extraction agent (~5s, ~1k tokens) and show the user what was
   understood: applicant, region, risk type, risk value, confidence. They then press "Run agents". Reuse the
   reviewed extraction so it's never paid for twice.
3. **Live pipeline** — as each agent runs, describe *what is happening in the business*, not the function name:
   "Matching declared controls against the CISA known-exploited catalogue". Badge each step **LLM**,
   **Deterministic code**, or **Code decides · LLM drafts**.
4. **Results** — panels below.
5. **Your decision** — the user agrees or overrides, with a category and free text. This is the feedback loop's
   only real input.

## Panels

- **Decision** — outcome, composite score, and the arithmetic that produced it: each dimension, its raw score,
  its weight, its contribution. Not a single number.
- **Rules** — never a bare code. `RuleExplained` / `RuleExplainedList` / `RationaleWithRules` take a rule ID,
  look up the guideline text, and render the full sentence. `extractRuleIds` pulls codes out of model prose so
  they can be expanded inline.
- **Evidence** — each finding with its verbatim quote, document, and page, from your own metadata.
- **Pricing** — base rate → each loading → indicative premium, as a visible chain.
- **Straight-through quote** — eligible, or every failed criterion with the fact that failed it.
- **Routing** — target, priority, reasons.
- **Copilots** — two, and keep them separate:
  - *Appetite Copilot*: standalone, pre-submission, scoped to one line's guidelines. Checks its own rule IDs
    against the document and flags invented ones.
  - *Submission Copilot*: post-result, scoped to **one processed submission** — its extraction, evidence,
    decision and guidelines. Refuses anything outside that scope.

## Audit trace page (`/audit/[id]`)

The page that wins technical audiences. For one submission, in order:

- Every model call: agent name, provider, duration, tokens, guardrail flag.
- Three collapsibles per call — **prompt sent**, **input received**, **schema-validated output** — with the
  real values, char counts shown, JSON monospaced.
- The `run_id`.
- A separate emerald block: **deterministic steps — no model call, no audit row**, each with where its output
  is stored, followed by the actual values (appetite decision + triggered rules, pricing chain, STQ result,
  routing).
- If no rows join, say so explicitly: runs from before audit correlation exist in the table but cannot be
  joined to this decision.

## Architecture page

A tab that renders the end-to-end flow as hand-written inline SVG — intake paths, the pre-analysis gate, each
agent in order with what it checks and *why it is a model or code*, the decision point, and supporting systems
down the side. Legend at the top: LLM / Deterministic code / Code decides · LLM drafts. This is what the user
presents from.

## Standalone HTML deliverable

Client-facing versions live on `G:\Gen AI Insurance\<Name> Workbench\<name>-workbench.html` as self-contained
single-file HTML. Match the existing design system exactly — see the `itc-workbench-html-deliverables` memory
for the full token list (paper `#f8f5f0`, grid overlay, Georgia body, `Courier New` labels, blue→teal gradient
header, sticky `.nb` tab nav toggling `.pnl.on`, `.db` diagram blocks with inline SVG, `.card` variants,
`.alert-*` callouts, `.mrow`/`.met` tiles). Sections run `01 ·` to `08 ·`.

These are pitch documents, so the temptation is to inflate. Keep measured figures separate from targets and
label which is which. Carry an explicit "Build Status — what is real, what is not" section. Do not invent ROI
numbers.
