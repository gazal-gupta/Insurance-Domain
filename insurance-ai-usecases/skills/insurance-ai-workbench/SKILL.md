---
name: insurance-ai-workbench
version: 1.1.0
description: Build an agentic insurance AI workbench — a multi-agent pipeline over an insurance document/case with an explainable UI and human-in-the-loop decision gates. Covers underwriting (risk assessment, Submission-to-Quote), claims (FNOL triage, notification-to-settlement, reserving, payment, recovery), delegated authority (bordereaux, binder oversight, Lloyd's CRS), fraud detection and SIU, and policy wording Q&A, with London market and UK regulatory patterns. Distilled from the UC1-UC5 workbenches. Use when starting any insurance use case (also servicing, subrogation, renewals, complaints, reinsurance), adding a product line, agent or gate to an existing workbench, or when asked how these workbenches are structured.
---

# Insurance AI Workbench

A repeatable method for building an agentic insurance workbench: documents or a case narrative go in, a pipeline of agents processes them, and an underwriter/handler sees a decision they can defend line by line.

Seven have been built this way: UC1 Claims triage and Notification-to-Settlement, UC2 Policy Q&A, UC3 Fraud, UC4 Underwriting and Submission-to-Quote, UC5 Delegated Authority. This skill is what transferred between them. **The method below is shared; each domain has its own playbook** in `domains/` — read the one for the domain you are building, before you design the agents.

| Domain | Playbook | Reference build |
|---|---|---|
| Underwriting — assessment, Submission-to-Quote | `domains/underwriting.md` | `lib/underwriting-workbench/` |
| Claims — FNOL triage to settlement | `domains/claims.md` | `lib/claim-workbench/nts/` |
| Delegated authority — bordereaux, binders | `domains/delegated-authority.md` | `lib/bordereaux-workbench/` |
| Fraud detection and SIU | `domains/fraud.md` | `lib/fraud-workbench/` |
| Policy wording Q&A | `domains/policy-qa.md` | `uc2-policy-qa/` |

A new domain (servicing, subrogation, renewals, complaints, reinsurance) starts from the closest playbook and gets its own file once built.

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

## Keep the source's own figures separate from yours

A submission states totals, and it also contains the detail those totals claim to
summarise. Parse both, and keep them apart.

Every parser in these workbenches computes a total from detail rows — the right
thing for pricing, the wrong thing for validation. You cannot catch a schedule
that disagrees with its own summary sheet if the only figure you kept is the one
you calculated. UC4's Submission-to-Quote layer needed a second reader for
declared values before rule V001 could exist at all, and the seeded 1.4%
discrepancy it catches is the defect an underwriter would otherwise price on.

The same shape recurs: a bordereau's control totals, an ACORD's declared revenue
against a financial statement's, a loss run's stated incurred against paid plus
outstanding. **Reconciliation is only possible where two independent numbers
survive.**

## A KPI's "before" number needs a source label

If the workbench claims a cycle-time or effort saving, the baseline is the number
the business will actually act on — and a baseline nobody measured is a number
somebody chose. In a board pack it reads exactly as authoritative as a real one.

So: carry `source: "assumption" | "observed"` on every baseline step, show it on
screen, and give the user a way to overwrite the assumption with their own timing.
Count human review time in the "after" figure, because the target operating model
keeps a person accountable and their minutes are real. And mark demo runs in the
schema so a run against your own authored fixture can never lift the average
saving reported for live traffic.

This is the same discipline as marking seeded data, applied to the one metric an
executive will repeat in a meeting.

## Human in the loop is a gate engine, not a button

The pipeline recommends; it never takes the decision. Make that structural, not a UI convention. Reference:
`lib/claim-workbench/nts/{state,workflow}.ts`.

- **Explicit state machine with person-only states.** The states that *are* decisions (settled, referred,
  information requested, repudiated) throw if a `system` transition tries to enter them. The pipeline's last
  state is "awaiting review".
- **One pure function** `applyAction(case, dossier, config, action) → case`, every rule inside it, refusing with
  a reason written for the person who tried. No I/O, no model — so every gate is tested offline, and the screen
  disabling a button is a courtesy rather than the control.
- **Override is computed, not declared.** Compare the decision to the recommendation in code; a departure needs
  a written reason, and the flag goes on the log.
- **Four eyes and authority.** The proposer of a reserve or payment cannot approve it; the approver's level is
  checked against the amount from the authority table. Irreversible acts (repudiation) need two people.
- **The system never moves money.** A payment ends at "approved, awaiting release"; "paid" is a person typing
  the bank's reference. Screen the payee *at the payment gate*, on the name being paid, and refuse when the
  screen could not run.
- **Side gates hold the main one.** SIU decisions, co-insurers' agreements, reinsurer notification, feedback to
  another team — each is its own gate, and payment or closure lists exactly which are still open.

## Downstream work reads the upstream file

A claim is where an underwriting assumption gets tested, so the claims workbench opens the underwriting
submission the policy was bound from — through the **underwriting parsers**, not a second reader — and each
"trigger point" names the appetite rule it relates to with evidence from both files side by side. Then close the
loop: a person releases the findings back to the underwriting record. The pattern generalises to any pair of
workbenches over the same risk (renewal ← claims, bordereaux ← binder, servicing ← policy).

## Cases are living, versioned documents

Real cases change as documents arrive. Store each run as a **version**; on a new document re-read the whole
pack, diff the two outputs finding by finding, and move the open case onto the new version **without undoing
anything a person decided**. If a decision no longer matches the new evidence (an approved reserve the documents
no longer support), flag it for review — never change it silently. Keep storage behind one module so a file
store can stand in when the database is unavailable.

## Outputs are scoped to their recipient

The same dossier feeds several audiences, and what each must *not* see is as important as what it gets. A
letter to the insured carries no reserve or coverage view; an independent expert's instruction carries no
reserve, no coverage analysis and nothing that frames the answer; counsel gets everything, marked privileged.
Build these in code from the dossier, and have every output list what it deliberately left out.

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

- `domains/<domain>.md` — the domain playbook: the code/model split, domain rules and regulation, sample-data design, traps. **Read first.**

- `reference/architecture.md` — repo layout, stack, providers, schema, streaming.
- `reference/agent-design.md` — agent contract, schema enforcement, citation verification, guardrails, gold sets.
- `reference/ui-explainability.md` — the panel set, pre-analysis gate, copilots, audit page, architecture page, HTML deliverable.
- `reference/pitfalls.md` — the concrete bugs that cost real time. **Read this before writing any matcher, chunker or audit write.**

## Before declaring anything done

- Run it end to end against a real document, not a fixture.
- Check the audit rows actually join to the decision.
- Confirm every claimed citation resolves to real text on the stated page.
- State plainly which lines/paths are stubs or untested. Carry an explicit "what is real, what is not" list.
- Run it once against a model that is **reachable and unhelpful** — a retired
  model id, an exhausted free tier, a five-minute pause. A suite with no model
  configured proves the no-model path and nothing else, and every defect that
  survived to a live demo here lived in that gap.
- Read every string the screens can show. A provider's error message is
  recorded verbatim for the audit trail and must not reach a dossier.

## Handing it to someone else

The workbench is only as good as the first ten minutes somebody else spends
with it, and that is where the avoidable cost is.

- **Fix the distribution, not the instructions.** "Download, extract, copy these
  files" fails on the second update and every failure looks like a product bug.
  A clone updates with one command; installing a missing prerequisite is the
  fast path, not the detour.
- **Name the route that needs no install.** The migration bundle is one
  committed `.sql` file precisely so it can be pasted into a web SQL editor by
  somebody with no Postgres client.
- **A setup check earns its place by naming what each gap costs**, and by
  saying when a setting was ignored. A value that matches nothing and silently
  falls back produces a system that merely behaves oddly.
