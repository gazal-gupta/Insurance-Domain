---
name: insurance-ai-workbench
version: 1.0.0
description: Build an agentic insurance AI workbench — a multi-agent pipeline over an insurance document/case with an explainable UI. Distilled from the UC1 Claims/FNOL, UC2 Policy Q&A, UC3 Fraud Detection and UC4 Underwriting workbenches. Use when starting a new insurance use case (claims, underwriting, fraud, policy Q&A, servicing, subrogation, renewals, complaints), adding a product line or agent to an existing workbench, or when asked how these workbenches are structured.
---

# Insurance AI Workbench

A repeatable method for building an agentic insurance workbench: documents or a case narrative go in, a pipeline of agents processes them, and an underwriter/handler sees a decision they can defend line by line.

Four have been built this way (UC1 Claims/FNOL, UC2 Policy Q&A, UC3 Fraud, UC4 Underwriting). This skill is what transferred between them.

## The one rule that shapes everything

> **A decision that must be reproducible, or that a model could fabricate, does not go to a model.**

Insurance decisions get audited, disputed and re-run. So split every use case in two:

| Goes to code (deterministic) | Goes to an LLM |
|---|---|
| Scores, weights, thresholds, composite arithmetic | Extracting structured facts from free text |
| Rule/appetite/eligibility decisions | Scoring a *qualitative* dimension with reasons |
| Rates, premiums, reserves, limits | Drafting prose for a human (broker emails, briefings) |
| Evidence/corpus retrieval and matching | Interpreting statistics someone else computed |
| Routing targets, authority limits | Summarising, classifying, rephrasing |
| Statistics over past decisions | |

In UC4, 5 of 8 agents ended up wholly or partly deterministic. This is not a performance optimisation — it is what makes the workbench defensible, and it repeatedly absorbed small-model mistakes without changing the outcome. **Never "simplify" a deterministic step into an LLM call.** Record in the code why each one is code.

## Build order

Do not build the UI first. Each phase must be verifiable before the next.

1. **Spec + folder namespace** — claim the route group, API prefix, lib/, components/, data/ folders. See `reference/architecture.md`.
2. **Schema + migration** — submissions/cases table, `audit_log`, `chat_messages`. Include a `run_id` from day one (see pitfalls).
3. **Reference data** — the guidelines/rules/corpus the agents cite. Real files, parsed at runtime, not hardcoded strings.
4. **Provider-switchable LLM client** — Ollama for local/free, Gemini or Anthropic for demos, one env var. See `reference/architecture.md`.
5. **Agent runner** — one function handling schema enforcement, retry across the model chain, timing, token count, and one audit row per call.
6. **Agents, deterministic ones first** — the code layers give you a working spine before any model is involved.
7. **Pipeline orchestrator** — explicit order, decision made in code between agents, progress streamed.
8. **API route + verify end-to-end from a script** before any UI exists.
9. **UI** — explainability-first. See `reference/ui-explainability.md`.
10. **Guardrails, gold set, audit page** — see `reference/agent-design.md`.

## Config-driven product lines

Do not build the pipeline for one product line. Define a `LineConfig` contract (dimensions, weights, guidelines doc, evidence corpus + matcher, rate table, demo scenarios) and make the agents, schemas and UI read from it. Adding a line then means writing a config file, not new agent code — proven across UC2 (10 lines), UC3 and UC4 (6 lines).

Ship two lines fully wired and label the rest as stubs **on screen**. A stub presented as real is the fastest way to lose a demo.

## Explainability is the product

The differentiator in every one of these is not the decision, it's the defence of it:

- Never show a bare rule code. `MC-4` means nothing; show the rule's full text next to it.
- Every model finding on something consequential carries a **verbatim quote verified against the source in code**. Unverifiable → *block* the finding, don't caveat it.
- Then check the opposite failure: a **real** quote attached to a claim it does not make. Two guardrails, not one — see `reference/agent-design.md`.
- Data that was seeded to exercise the code must be **marked in the schema** and excluded from every statistic computed from it. A metric drawn from authored data reads exactly as authoritative as a real one.
- Page numbers, chunk IDs and document names come from your own metadata, never the model.
- Show what ran, in what order, which steps were code and which were a model, with inputs and outputs at real values (the audit trace page).
- Show the pipeline live while it runs, in the underwriter's language, not `agent_3_running`.

## Reference files

Read these when you reach the relevant phase — don't read all of them up front.

- `reference/architecture.md` — repo layout, stack, providers, schema, streaming.
- `reference/agent-design.md` — agent contract, schema enforcement, citation verification, guardrails, gold sets.
- `reference/ui-explainability.md` — the panel set, pre-analysis gate, copilots, audit page, architecture page, HTML deliverable.
- `reference/pitfalls.md` — the concrete bugs that cost real time. **Read this before writing any matcher, chunker or audit write.**

## Before declaring anything done

- Run it end to end against a real document, not a fixture.
- Check the audit rows actually join to the decision.
- Confirm every claimed citation resolves to real text on the stated page.
- State plainly which lines/paths are stubs or untested. Carry an explicit "what is real, what is not" list.
