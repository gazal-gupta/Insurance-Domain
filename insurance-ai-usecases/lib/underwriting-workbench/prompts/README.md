# Prompts — Underwriting Workbench (UC4)

One file per agent, mirroring UC1's structure. Each exports a versioned system
prompt and/or a zod schema for the agent's output.

Unlike UC1, prompts here are **built per product line** rather than hardcoded:
`generic.ts` composes the extraction and scoring prompts from the active
`LineConfig` (dimensions, weights, line-specific extraction guidance), so the
same agent serves Cyber, Property, and every stub line.

| File | Agent | Model call |
|---|---|---|
| generic.ts | Submission Extraction (Agent 1) | LLM, text — prompt built from LineConfig |
| agent2_threat_intel.ts | Evidence Retrieval (Agent 2) | **none** — deterministic match, schema only |
| generic.ts | Risk Scoring (Agent 3) | LLM — dimensions/weights from LineConfig |
| agent4_pricing.ts | Pricing Indicator (Agent 4) | **none** — deterministic, schema only |
| generic.ts | Broker Query Drafter (Agent 5) | LLM |
| agent6_stq.ts | Straight-Through-Quote Decision (Agent 6) | **none** — rule engine, criteria + schema only |
| agent7_routing.ts | Referral Routing (Agent 7) | target decided in code; **LLM drafts the briefing only** |
| ../agents/feedback-loop.ts | Underwriting Feedback Loop (Agent 8) | stats computed in code; **LLM interprets them only** |

`shared.ts` holds the ground rules injected into every prompt. Appetite
guidelines the agents cite live in `/data/underwriting-workbench/rules/<line>/`.

## Why so many agents aren't LLM calls

Each "none" above is deliberate, and follows one rule: **a decision that must
be reproducible, or that a model could fabricate, does not go to a model.**

- **Agent 2** never generates an evidence ID, so it cannot invent a CVE or a
  hazard zone that does not exist in the reference corpus.
- **Agent 4** never invents a base rate — it comes from the line's rate table.
- **Agent 6** decides auto-quote eligibility, which is a significant-effect
  automated decision; identical inputs must always give an identical answer.
- **Agent 7** decides the authority level a risk is routed to. Routing below
  the level a risk warrants is a control failure, so the target is rule-derived
  and only the handover briefing is drafted by a model.
- **Agent 8** computes override statistics in code and hands the arithmetic to
  the model, which may only interpret it. A calibration claim can therefore
  always be checked against the numbers displayed beside it.

Where a model *is* used on something consequential, its output is verified:
survey findings are blocked unless the quote is located in the source document
(`survey/verify-citation.ts`), and appetite-copilot rule citations are checked
against the parsed guidelines before display.
