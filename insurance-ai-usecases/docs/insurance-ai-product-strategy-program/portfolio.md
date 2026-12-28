# The Five Portfolio Case Studies

**Boardroom-quality case studies — the assets that do the actual persuading.**

The critical distinction, and the reason this file exists separately from the phase plan:

> **You already own the systems. What you do not own is the case studies.** Four of the five are harvests of things already built and running in this repository. Only two components are net-new builds. The work is translation from engineer form to buyer form, not construction.

| # | Case study | Source | Net-new build? | Built in |
|---|---|---|---|---|
| [1](#portfolio-1--ai-underwriting-copilot) | AI Underwriting Copilot | **UC4** (6 lines, streaming agents, rule citations, email intake) | No — harvest | Week 8 |
| [2](#portfolio-2--agentic-claims) | Agentic Claims | **UC1 + UC3** (FNOL/triage + 5-agent fraud pipeline) | Partial — design work | Weeks 10, 19 |
| [3](#portfolio-3--ai-product-factory) | AI Product Factory | — | **Yes** | Week 11 |
| [4](#portfolio-4--ai-risk--insurability) | AI Risk & Insurability | — | **Yes** (framework, not code) | Week 20 |
| [5](#portfolio-5--insurance-ai-transformation-strategy) | Insurance AI Transformation Strategy | All of the above | No — synthesis | Week 24 |

**The standard every case study must meet:** a CIO can read it end to end without seeing code, and finishes knowing what you would do, what you would not do, and what it would cost.

**The section that makes them credible — mandatory in all five: "What broke."** Every experienced buyer knows AI projects break. The ones who tell you *how* are the ones who have shipped. This is the single highest-trust element available to you, and your commit history is full of it.

---

## Portfolio 1 — AI Underwriting Copilot

**Source system:** UC4 Underwriting Workbench — six product lines via config-driven `LineConfig`, streaming agent-by-agent progress, clickable rule citations parsed from real appetite guidelines, PDF/DOCX submission upload, and an inbound-email queue with human-in-the-loop review.

**The narrative.** Submission processing is the underwriter's largest addressable time cost. Follow the journey — receive → read → extract → assess exposure → check appetite → price → request information → refer → quote — and show precisely where AI creates value and where it must not.

**Sections.** Problem · underwriter persona · journey · AI opportunity · product vision · [Canvas](./frameworks.md#framework-2--ai-product-canvas) · MVP · architecture · data · **the boundary** · [metric tree](./phase-2-ai-product-management-strategy.md#week-6--the-ai-product-metric-tree) · business case · governance · roadmap · risks · **what broke**.

**The boundary story — the spine of this case study.** Agents 2 (evidence retrieval) and 4 (pricing) are deterministic code, never LLM calls, because the appetite guidelines' own rule forbids a model inventing an evidence ID or a base rate. Every cited rule ID is clickable and expands to the exact guideline wording, sourced from the parsed real document — never model-generated text.

**What broke — real material to use.** The citation guardrail and why it was necessary · the decision not to spend a model call on email line-detection (deterministic keyword matching instead, because spam should not consume quota) · attachment extraction failures surfaced per-file rather than failing the whole email, because the submission is often *in* the attachment · and the honest known gap: the inbound webhook uses a shared secret rather than per-provider HMAC signature verification.

That last one is worth including precisely because it is unresolved. **A case study that names its own outstanding security gap is more persuasive than one that claims none.**

---

## Portfolio 2 — Agentic Claims

**Source systems:** UC1 Claims/FNOL Workbench + UC3 Fraud Workbench (5-agent pipeline, three lines, deterministic entity-link and scenario matching, gold test set).

**The narrative.** The agent chain both plans describe — FNOL agent → coverage agent → triage agent → fraud agent → settlement agent → human approval — presented as a **current vs. future operating model**, which is the framing that makes it a transformation case rather than a tool demo.

**The contribution that makes it credible.** Apply the [autonomy ladder](./phase-6-frontier-agentic-ai-risk.md#week-19--agentic-insurance) honestly rather than pitching full autonomy:

| Claim segment | Defensible rung | Why |
|---|---|---|
| Low-value, high-volume, documented (e.g. simple travel) | 4–5 | Bounded blast radius, reversible, auditable |
| Standard motor, no injury | 3–4 | Verifiable steps, human approves outcome |
| Property with damage assessment | 3 | Valuation is a decision; evidence is model-assisted |
| Liability, injury, or in litigation | 2 | Blast radius and irreversibility forbid more |

**Segment before you sequence.** A single "autonomous claims" claim across all segments is the error this case study is designed to correct.

**The deterministic content.** UC3's entity-link and scenario matching are code, never LLM — a model must never invent a fraud-ring connection. Fraud accusation, like breach allegation in UC5, is a place where reproducibility is non-negotiable.

**What broke.** Draw from the eval layer's history — the commit *"three defects the first full run exposed"* is exactly the kind of evidence that converts skeptics.

---

## Portfolio 3 — AI Product Factory

**Net-new build.** **Built in:** Week 11. **Framework:** [9](./frameworks.md#framework-9--ai-product-factory).

**The narrative.** A business user says *"create a cyber insurance product for UK SMEs"* and the system assists with product structure, coverages, limits, deductibles, eligibility, underwriting questions, rating factors, workflow, documentation and API configuration.

**Why this one is worth building from scratch.** It is the clearest bridge between your existing product-platform experience and AI strategy — and that experience appears nowhere in the 39-module library, which makes it a genuine hole in your own asset base. It also generalises into an accelerator concept rather than remaining a one-off demo.

**Scope deliberately narrow.** One line (cyber), one market (UK SME), one output artifact. The point is to demonstrate the *pattern*.

**The boundary.** Model proposes structures, wordings and question sets; code decides limits, deductibles and rating factors from actuarial tables; eligibility rules are model-drafted, code-validated, human-approved; regulatory wording review stays human.

**What breaks — anticipate it.** Model-generated wordings that read plausibly but carry unintended coverage; rating factors that look reasonable and are actuarially unsupported. Both are the reason for the boundary, and both belong in the case study.

**The claim to avoid.** Do not say this turns nine months into nine days. Most of nine months is approvals, regulatory review, configuration and testing.

---

## Portfolio 4 — AI Risk & Insurability

**Net-new build** (a framework, not code). **Built in:** Week 20. **Framework:** [8](./frameworks.md#framework-8--ai-risk--insurability-framework).

**The narrative.** An AI Risk Assessment Framework for commercial insurers — assessing a company's AI usage, model dependency, data, governance, cyber exposure, vendor concentration and autonomous actions, producing an **AI insurability score** and a proposed coverage approach.

**Why this is the differentiating portfolio piece.** Every other case study demonstrates that you can apply AI to insurance. This one demonstrates that you understand **the other side of AI** — that it is itself a risk to be underwritten. It inverts the competitive dynamic: here your fourteen years of P&C and specialty experience is the scarce qualification and AI knowledge is the add-on.

**Include.** The risk taxonomy · the eight underwriting dimensions · the silent-exposure argument and the cyber precedent · the accumulation scenarios from Week 21 · and a view on affirmative coverage design.

**Cite honestly.** Both key papers are verified in [sources.md](./sources.md). Being early is the position; overstating market maturity would undermine it.

**The strongest single line to build this around:**

> *"How much AI accumulation exposure is sitting in your portfolio right now — and could you tell me if I asked?"*

For most insurers the honest answer is no. That answer is the engagement.

---

## Portfolio 5 — Insurance AI Transformation Strategy

**Built in:** Week 24. **The flagship.** If a prospective client or employer reads one thing, this is it.

**The subject.** A notional **£5bn GWP UK P&C insurer** with a specialty book and a delegated-authority portfolio — chosen because it exercises every asset you have.

**The arc, with the instrument used at each step.**

| Section | Instrument |
|---|---|
| Current state | Interviews, evidence gathering |
| AI maturity assessment | [Framework 3](./frameworks.md#framework-3--ai-maturity-model) |
| Opportunity map | [Phase 3 map](./phase-3-insurance-ai-opportunity-map.md) |
| **Prioritisation with explicit kills** | **[Framework 1](./frameworks.md#framework-1--the-insurance-ai-allocation-model)** |
| Target architecture | [Phase 5 reference architecture](./phase-5-architecture-data-governance.md#week-16--reference-architecture) |
| Operating model | [Phase 4 archetypes](./phase-4-transformation-operating-model.md#week-13--ai-operating-model-design) |
| Product portfolio | [Framework 2](./frameworks.md#framework-2--ai-product-canvas) ×3 |
| Business case | [Framework 5](./frameworks.md#framework-5--ai-business-case-calculator) |
| Governance | [Framework 6](./frameworks.md#framework-6--ai-governance-framework) |
| 3-year roadmap | [Framework 4](./frameworks.md#framework-4--ai-transformation-roadmap) |
| **AI risk exposure — as user and as underwriter** | **[Framework 8](./frameworks.md#framework-8--ai-risk--insurability-framework)** |

**What makes it different from every transformation strategy in the market.** That last row. A strategy addressing both AI adoption *and* the firm's AI risk exposure on both sides of the balance sheet is two-sided in a way almost nobody produces.

**The four credibility rules.** Three explicit kills with reasons · every number traceable to a measurement or a flagged assumption · at least one recommendation the client will not want to hear · three ranked options at every major decision point.

**The delegated-authority section is where you win.** Given UC5 and the post-Blueprint-Two landscape, the DA portfolio deserves its own treatment: bordereaux processing, CRS v5.2 mapping, binder breach detection, and the argument that with no market-level fix arriving on a fixed timetable, firm-level capability becomes the substitute rather than an efficiency play.

---

## Portfolio audit — apply before declaring any of these done

For each case study:

- [ ] A CIO could read it end to end without seeing code
- [ ] Contains a **"what broke"** section with specifics, not platitudes
- [ ] Contains at least one thing you would **not** do, and why
- [ ] Every number is either measured or labelled as an assumption
- [ ] Three ranked options appear at every significant decision
- [ ] The boundary — propose vs. decide — is explicit
- [ ] It ends with a decision, not a summary

**← [Program home](./README.md)**
