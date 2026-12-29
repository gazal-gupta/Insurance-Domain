# The Insurance AI Product Strategy & Transformation Program

**A consolidated 26-week program to a market-facing capability — not another AI course.**

> **End state:** you can independently lead an insurer conversation from
> **business problem → AI opportunity → product strategy → target operating model → architecture → MVP → business case → governance → scale** —
> and then answer the two questions almost nobody in the market can: *"what happens when the agents become the customers?"* and *"who underwrites the AI?"*

---

## 0. What this document is, and what it replaces

This program consolidates four inputs into one executable plan:

| Input | What it contributed | What was changed |
|---|---|---|
| **Plan A** — 8 capability pillars, 4 stages | The pillar model, the T-shaped framing, the prototype set, the certification hierarchy | Stage 1 compressed 4× (foundations already proven); Stage 4 removed as *work* (already built); certification demoted |
| **Plan B** — 10 domains, 6 months, 13 future topics | Domains 9 & 10, the entire frontier agenda, the 5 portfolio projects, the 10 frameworks, the job-readiness test, the weekly cadence | Month 1 compressed 4 weeks → 2; Month 3 reframed from "learn" to "harvest"; frontier expanded 4 → 5 weeks |
| **[Strategy analysis](../ai-product-strategy-consultant-strategy.md)** | The gap diagnosis, the Deterministic Boundary thesis, the allocation model, the DA wedge, the offer ladder | Its 12-week/3-track plan is absorbed here as Phases 2, 4 and 7 |
| **Plan C** — 20 future-oriented domains | Process mining, decision intelligence, core modernisation 2.0, data products, digital identity, new business models | 6 of 20 accepted as additive; 8 already covered; 6 rejected as horizon-scanning. Its generalist effort allocation and its Tier 1 (which omits AI product management) were both rejected — see the [addendum](./addendum-future-domains.md) |
| **This repository** | Five shipped workbenches, an eval layer, a packaged build method, a 39-module reference library | Becomes the *substrate*: most weeks harvest an existing asset rather than build from scratch |

**The single most important design decision:** this program assumes you have already built five production-shaped insurance AI systems, because you have. It therefore spends almost no time on AI foundations and disproportionate time on the three things you cannot yet do — **product strategy as allocation, the frontier agenda, and going to market**.

**What it explicitly is not:** a replacement for the [39-module library](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/README.md). That library is now the **reference layer**; this program is the **execution layer** on top of it. Each week names which module(s) to pull. You will read perhaps twelve of the thirty-nine. That is the intended usage, not a shortfall.

---

## 1. Target positioning

**Primary:**

> ### Insurance AI Product Strategy & Transformation Consultant
> *Helping insurers identify, design, industrialise and scale AI-powered products, processes and operating models.*

**18–36 month end state:** Insurance AI Strategy & Product Leader.

**The differentiated wedge** (lead with this, expand from it):

| Layer | Position |
|---|---|
| Primary capability | AI Product Strategy & Transformation |
| Industry specialisation | P&C / Specialty / **London Market & delegated authority** |
| Technology specialisation | GenAI + agentic AI + orchestration, with a proven deterministic boundary |
| Strategic specialisation | AI-native operating models **+ AI risk and insurability** |
| Commercial capability | Business cases, offer design, executive advisory |

The two bolded items are the moat. Almost no AI strategy consultant can hold a real conversation about bordereaux and coverholder reporting; almost none can hold one about insuring agentic AI. You will be able to do both, with working systems behind the first.

---

## 2. The capability architecture — 10 domains

Plan B's ten domains, rated against evidence in this repo (see the [gap analysis](../ai-product-strategy-consultant-strategy.md#4-the-8-pillar-gap-map--honest-ratings) for the reasoning).

| # | Domain | Target | Current | Program response |
|---|---|---:|---:|---|
| 1 | AI / GenAI Technology | 4/5 | **4/5** | Phase 1 — *articulate*, don't relearn (2 weeks) |
| 2 | AI Product Management | 5/5 | **3/5** | Phase 2 — heavy investment (6 weeks) |
| 3 | AI Product Strategy | 5/5 | **2/5** | Phase 2 — **the real gap**; the allocation model |
| 4 | Insurance AI Use Cases | 5/5 | **5/5** | Phase 3 — harvest into an artifact (3 weeks) |
| 5 | AI Transformation | 5/5 | **3/5** | Phase 4 — instruments, not study (4 weeks) |
| 6 | Data & AI Architecture | 4/5 | **4/5** | Phase 5 — produce reference diagrams (3 weeks) |
| 7 | AI Economics & Value Realisation | 5/5 | **3/5** | Phase 4 — using your own eval data |
| 8 | Responsible AI & Regulation | 4/5 | **4/5** | Phase 5 — one framework, one regulatory map |
| 9 | Future of Insurance & Emerging AI | 5/5 | **2/5** | Phase 6 — **the differentiator** (5 weeks) |
| 10 | Consulting / GTM / Executive Advisory | 5/5 | **2/5** | Phase 7 — the translation layer (3 weeks) |

**Read the shape:** domains 1, 4, 6, 8 are closed. Domains 3, 9, 10 are near-empty and are where the program spends 10 of its 26 weeks. Domains 2, 5, 7 need artifacts rather than education.

```mermaid
flowchart TD
    subgraph CLOSED["Already closed — do not re-study"]
        D1["1 · AI/GenAI Technology"]
        D4["4 · Insurance AI Use Cases"]
        D6["6 · Data & AI Architecture"]
        D8["8 · Responsible AI & Regulation"]
    end
    subgraph ARTIFACT["Need artifacts, not education"]
        D2["2 · AI Product Management"]
        D5["5 · AI Transformation"]
        D7["7 · AI Economics"]
    end
    subgraph GAP["Genuine gaps — 10 of 26 weeks"]
        D3["3 · AI Product Strategy"]
        D9["9 · Future & Emerging AI"]
        D10["10 · Consulting / GTM"]
    end
    CLOSED --> ARTIFACT --> GAP --> OUT["Insurance AI Product<br/>Strategy & Transformation<br/>Consultant"]
    style GAP fill:#fee,stroke:#c00
    style CLOSED fill:#efe,stroke:#0a0
    style ARTIFACT fill:#ffe,stroke:#a80
```

---

## 3. The 28-week schedule

| Phase | Weeks | Theme | Primary output |
|---|---|---|---|
| **[1](./phase-1-foundation-articulation.md)** | 1–2 | Foundation & articulation | The Deterministic Boundary POV · the model-selection decision tree |
| **[2](./phase-2-ai-product-management-strategy.md)** | 3–8 **+3A** | AI product management **and product strategy** | AI Product Canvas · AI PRD · metric tree · **the Allocation Model** · process-intelligence baseline · Portfolio 1 |
| **[3](./phase-3-insurance-ai-opportunity-map.md)** | 9–11 | Insurance AI opportunity map | The Opportunity Map · agentic operating models · AI Product Factory (Portfolio 3) |
| **[4](./phase-4-transformation-operating-model.md)** | 12–15 | Transformation & operating model | Maturity model · operating-model designs · transformation roadmap · business case calculator |
| **[5](./phase-5-architecture-data-governance.md)** | 16–18 **+17A** | Architecture, data & governance | Reference architecture · core-modernisation position · data products · governance framework · regulatory map |
| **[6](./phase-6-frontier-agentic-ai-risk.md)** | 19–23 | **The frontier** — agentic, AI risk, AI-native | Autonomy ladder · **AI Risk & Insurability Framework** (Portfolio 4) · value-pool view · AI-native London Market POV |
| **[7](./phase-7-consolidation-gtm.md)** | 24–26 | Consolidation, GTM & market position | Portfolio 5 (flagship strategy) · the offer ladder · vendor evaluation framework · the CIO deck · job-readiness assessment |

**Weeks 3A and 17A** are inserted rather than renumbered, so every cross-reference in this program stays valid. They come from a third source plan proposing 20 future-oriented domains — of which six were genuinely additive, eight were already covered, and six were horizon-scanning best left as horizon-scanning. The full assessment, including what was rejected and why, is in **[addendum-future-domains.md](./addendum-future-domains.md)**.

Supporting assets, built progressively across the phases:

- **[frameworks.md](./frameworks.md)** — the 10 consulting IP assets, specified properly (purpose, inputs, structure, output, how to run it in a room)
- **[portfolio.md](./portfolio.md)** — the 5 boardroom-quality case studies, each mapped to what already exists vs. what is net-new
- **[job-readiness.md](./job-readiness.md)** — the 10-question assessment, answer skeletons and a scoring rubric
- **[sources.md](./sources.md)** — verified citations, with verification status recorded honestly

---

## 4. Weekly cadence

Plan B's cadence, adopted with one change — the "learn" block shrinks and the "communicate" block grows, because output is the constraint, not input.

| Block | Hrs | What |
|---|---:|---|
| **Learn** | 1.5 | Pull the named module(s). Only what the week needs. |
| **Market intelligence** | 1.5 | Insurers, regulators, vendors, arXiv. Log one item to `sources.md`. |
| **Build / harvest** | 2.5 | Extend a workbench, or extract an artifact from one already built. |
| **Consulting asset** | 2.5 | The framework, canvas, model or case study. **This is the week's deliverable.** |
| **Communicate** | 1.5 | One executive-form output: POV paragraph, diagram, slide, or post. |
| **Total** | **9.5** | |

**Non-negotiables carried over from the existing library:** the Three-Solutions rule (never one recommendation — always three, ranked, with trade-offs), the weekly defense drill, and honest flagging of illustrative numbers.

---

## 5. How this maps to the 39-module library

Twelve modules are load-bearing. Read these properly:

| Module | Pulled in | Why |
|---|---|---|
| [M20 AI Product Management](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-20-ai-product-management.md) | Phase 2 | Thinnest five-star pillar — expand it as you go |
| [M23 Discovery Playbook](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-23-discovery-playbook.md) | Phase 2 | The 12-step framework |
| [M24 Hypothesis & Experiment Design](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-24-hypothesis-experiment-design.md) | Phase 2 | Turns opinions into tests |
| [M9 Innovation & Value Creation](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-9-insurance-innovation-value-creation.md) | Phase 3 | JTBD, new value |
| [M13 Line-of-Business Deep Dives](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-13-line-of-business-deep-dives.md) | Phase 3 | LOB specifics |
| [M15 Transformation & Consulting Playbook](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-15-transformation-and-consulting-playbook.md) | Phases 4, 7 | Engagement lifecycle, practice building |
| [M22 Program Lifecycle & Value Realization](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-22-program-lifecycle-value-realization.md) | Phase 4 | Attribution, outcome-based models |
| [M26 Business Case & Value Engineering](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-26-business-case-value-engineering.md) | Phase 4 | ROI/NPV/TCO mechanics |
| [M28 Enterprise Solution Architecture](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-28-enterprise-solution-architecture.md) | Phase 5 | NFRs, reference patterns |
| [M17 Global AI Regulatory Landscape](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-17-global-ai-regulatory-landscape.md) | Phase 5 | EU/UK/US/global map |
| [M32 Agentic AI Infrastructure](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-32-agentic-ai-infrastructure-ecosystem.md) | Phase 6 | MCP/A2A, agent ecosystem |
| [M12 The Frontier](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-12-frontier-future-of-ai.md) | Phase 6 | Forward view |

Appendices used throughout: **[B](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-b-insurance-value-chain-case-library.md)** (50+ use cases — the raw material for Phase 3), **[D](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-d-defense-drills-and-assessment.md)** (drills), **[H](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-h-numbers-every-expert-knows.md)** (benchmarks), **[I](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-i-deliverable-template-library.md)** (templates), **[J](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-j-end-to-end-case-studies.md)** (worked cases), **[L](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-l-reference-architecture-patterns.md)** (architecture patterns).

The remaining 27 modules are a handbook. Pull them when a live piece of work demands them — not on a schedule.

---

## 6. What this program deliberately does not do

Stated explicitly, because omissions in a plan this size are decisions, not oversights:

- **No four-week AI foundations block.** You built RAG, five agent pipelines, an eval harness and drift detection. Two weeks of *articulation* replaces it. If the Week 1 audit exposes a real hole, fix that hole — don't redo the syllabus.
- **No certification track.** At most one, purely to clear HR keyword filters, and only if targeting permanent roles. It is the lowest-ROI item available to you and both source plans concede that projects outrank certificates.
- **No new greenfield prototypes beyond two.** Plan A's Prototype 2 (policy comparison) and Plan B's Portfolio 3 (product factory) are the only net-new builds. Everything else is a harvest of UC1–UC5.
- **No linear march through the 39 modules.** See §5.
- **No "Blueprint Two" narrative.** Lloyd's transitioned away from it in March 2026; the live story is common data standards, process simplification and the London Market Core Platform. See [sources.md](./sources.md) and Phase 6, Week 23.

---

## 7. Exit criteria

You are done when all five are true — not when 26 weeks have elapsed:

1. **Ten frameworks exist as runnable instruments**, not descriptions. Test: each can be run in a client room in under two hours and produces a decision.
2. **Five portfolio case studies exist in buyer language** — a CIO could read one without seeing any code.
3. **You can answer all ten [job-readiness questions](./job-readiness.md) cold**, each with three ranked options and trade-offs.
4. **Three POV pieces are published** under your name, at least one on the frontier agenda (agentic insurance or insuring AI).
5. **The offer ladder is priced and written** — four offers, each with a scope, a duration, a buyer and a deliverable.

Progress is tracked in the existing [progress tracker](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/progress-tracker.md) or a private copy of it.

---

**→ Start: [Phase 1 — Foundation & Articulation](./phase-1-foundation-articulation.md)**

*All figures, benchmark ranges and regulatory dates in this program are indicative and must be verified against current primary sources before client use. Nothing here is legal, regulatory or actuarial advice.*
