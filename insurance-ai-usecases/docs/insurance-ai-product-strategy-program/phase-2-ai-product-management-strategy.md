# Phase 2 — AI Product Management & Product Strategy

**Weeks 3–8 · Domain 2 (target 5/5, current 3/5) and Domain 3 (target 5/5, current 2/5)**

> The longest phase, because it closes the largest gap. You have done product management *work* — scoping, phasing, MVP calls, trade-offs — across five builds. What you lack is the **vocabulary, the artifacts, and above all the strategy layer**: the ability to walk into a room with forty candidate use cases and walk out having killed thirty of them with reasons that survive.
>
> The distinction that governs this phase: **product management answers "how do we build this well?" Product strategy answers "why this and not the other thirty-nine?"** Weeks 3–6 build the first. Week 7 builds the second, and it is the single highest-value week in the program.

```mermaid
flowchart LR
    W3["W3 Discovery<br/>7 personas · JTBD"] --> W4["W4 AI Product Canvas<br/><i>Framework 2</i>"]
    W4 --> W5["W5 AI PRD<br/>backlog · roadmap"]
    W5 --> W6["W6 Metric tree<br/>business/AI/product KPIs"]
    W6 --> W7["W7 <b>The Allocation Model</b><br/><i>Framework 1</i>"]
    W7 --> W8["W8 Portfolio 1<br/>UW Copilot case study"]
    style W7 fill:#fee,stroke:#c00
```

---

## Week 3 — Product discovery, applied to seven insurance personas

**Objective.** Acquire the discovery vocabulary and immediately apply it to personas you already know better than any consultant you will compete with.

**Pull from library.** [M23 Discovery Playbook](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-23-discovery-playbook.md) (the 12-step framework), [M9](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-9-insurance-innovation-value-creation.md) (JTBD), [M20](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-20-ai-product-management.md).

**Concepts.** Problem discovery · user research · personas · jobs-to-be-done · user journey mapping · pain-point analysis · opportunity sizing · design thinking · problem statements.

**The build.** Map the journey for all seven personas both plans name: **underwriter, claims handler, broker, customer, actuary, product manager, risk manager**. For each, produce a journey with pain points scored on frequency × time cost × error cost.

Work the underwriter journey first, in full, because you have a working system to check yourself against:

```
receives submission → reads documents → extracts risk information →
assesses exposure → checks appetite → prices → requests further information →
refers → quotes/binds
```

Then mark each step with the boundary from Phase 1 — *propose* or *decide* — and compare against what UC4 actually does. Where your instinct and your build disagree, the build is usually right and the reason is worth writing down.

**Consulting artifact.** Seven journey maps with scored pain points. This becomes the raw input to Week 7's allocation model and to [Portfolio 5](./portfolio.md#portfolio-5--insurance-ai-transformation-strategy).

**Defense drill.** A COO says: *"We've done journey mapping. Consultants produced 200 slides and nothing changed."* Three responses. (Journey maps as an input to an allocation decision rather than a deliverable in themselves; scoring pain by measurable cost rather than workshop sentiment; and committing up front to the kill list the map produces.)

**Time.** 9.5 hrs.

---

## Week 3A — Process Mining & Decision Intelligence

**Inserted week — see [the addendum](./addendum-future-domains.md#week-3a--process-mining--decision-intelligence) for the full specification.**

It belongs here because it fixes a weakness in Week 3. The pain scores above come from interviews and workshops — that is opinion, and it is exactly what Week 3's own defense drill mocks. **Process mining replaces it with evidence from the client's own event log**, which gives the [Allocation Model](./frameworks.md#framework-1--the-insurance-ai-allocation-model) an empirical denominator and the [business case](./frameworks.md#framework-5--ai-business-case-calculator) a real before-state measured with the same instrument you will use for the after.

Decision intelligence pairs with it: process mining asks *what actually happens*, decision intelligence asks *what decision is being made, by whom, on what evidence, and how well*. Insurance is a decision business, and the Deterministic Boundary is already a decision-intelligence thesis.

**Time.** 9.5 hrs.

---

## Week 4 — The AI Product Canvas

**Objective.** Build [Framework 2](./frameworks.md#framework-2--ai-product-canvas) — a one-page instrument that takes an AI idea from problem to scale decision. Both plans call for this; neither specifies it. The specification is the value.

**Pull from library.** [M20](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-20-ai-product-management.md), [Appendix I](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-i-deliverable-template-library.md).

**Concepts.** The canvas spine both plans propose — user → problem → business outcome → AI opportunity → data → AI capability → human interaction → MVP → KPIs → risk → economics → scale.

**What to add that neither plan has.** Three fields, each drawn from something that actually bit you in UC1–UC5:

| Added field | The question | Why |
|---|---|---|
| **Boundary** | What may the model propose? What may only code decide? | Phase 1's thesis, made operational at the product level |
| **Failure mode & blast radius** | When it is wrong, who is harmed, how visibly, how reversibly? | The field that kills bad ideas early |
| **Evidence of value** | What measurement proves this worked, and does that instrumentation exist yet? | Prevents products whose value can be asserted but never proven |

**The build.** Draft the canvas, then **validate it by running it backwards over UC4 and UC5**. A canvas that cannot reconstruct a system you actually shipped is not ready. Expect two or three fields to change during this exercise — that is the exercise working.

**Consulting artifact.** The AI Product Canvas v1 + two completed instances (UC4, UC5).

**Defense drill.** *"Why do I need another canvas? We use the Business Model Canvas."* Three responses, one of which must concede the point where it is fair.

**Time.** 9.5 hrs.

---

## Week 5 — The AI PRD, backlog and roadmap

**Objective.** Learn to specify an AI product in a form an engineering team can build and a steering committee can approve.

**Pull from library.** [M20](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-20-ai-product-management.md), [M25 Solution Architecture & Build](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-25-solution-architecture-build-playbook.md).

**Concepts.** MVP definition · epics and user stories · acceptance criteria under uncertainty · prioritisation (MoSCoW, RICE, value vs effort) · roadmap horizons · product-market fit.

**The AI-specific difference — this is the part generic PM training misses.** A conventional backlog item has a definition of done. An AI backlog item often has a *distribution* of done. Your backlog must therefore carry items that do not exist in normal products:

- model selection and re-selection · prompt optimisation and versioning · retrieval quality · **evaluation datasets and gold sets** · guardrails · human escalation paths · model monitoring and drift response · cost per inference optimisation · fallback behaviour when the model is unavailable

You have shipped every one of these. UC5's ten agents, prompt versioning in the eval layer, UC4's human-in-the-loop queue — these are the worked examples.

**How to write acceptance criteria for a probabilistic component** (the technique worth owning):

> Not: *"the model extracts the insured's revenue."*
> Instead: *"on the 50-case gold set, revenue is extracted with ≥95% exact match; every extraction carries a source citation that re-reads to the source document; below 95%, the item routes to human review rather than proceeding."*

Three properties: a measured threshold, a verifiable citation, and a defined behaviour below threshold. Every AI acceptance criterion you write should have all three.

**Consulting artifact.** A complete AI PRD for the Underwriting Copilot — the seed of [Portfolio 1](./portfolio.md#portfolio-1--ai-underwriting-copilot).

**Defense drill.** *"Your acceptance criteria say 95%. What happens at 94%? Do we not ship?"* Three responses covering threshold negotiation, graceful degradation, and the difference between a launch gate and a monitoring alarm.

**Time.** 9.5 hrs.

---

## Week 6 — The AI product metric tree

**Objective.** Build the three-layer metric structure and — critically — connect the layers, which is what almost nobody does.

**Pull from library.** [M22 Program Lifecycle & Value Realization](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-22-program-lifecycle-value-realization.md), [M34 AI Evaluation & QA](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-34-ai-evaluation-qa-engineering.md), [Appendix H](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-h-numbers-every-expert-knows.md).

**The three layers** (both plans list these; the value is in the arrows *between* them):

| Layer | Metrics |
|---|---|
| **Business** | loss ratio · expense ratio · combined ratio · GWP · retention · conversion · turnaround time · cost per transaction · underwriter capacity |
| **AI** | accuracy · precision/recall · groundedness · hallucination rate · task completion · escalation rate · human override rate · latency · cost per inference |
| **Product** | adoption · DAU/MAU · feature usage · workflow completion · user satisfaction · time saved per task |

**The technique.** Build a *tree*, not three lists. Every AI metric must trace to a product metric, which must trace to a business metric, with the arithmetic written down:

```
hallucination rate ↓ 4% → human override rate ↓ 12pp → underwriter time per submission ↓ 8 min
  → submissions per underwriter per day ↑ 2.1 → quote capacity ↑ 14% → GWP impact £X
```

Every arrow is a claim that can be attacked, and each needs either a measurement or an explicitly flagged assumption. **This tree is what makes a business case defensible rather than aspirational** — and it is the artifact that leads directly to Week 15.

**The advantage you have.** The eval layer already emits the AI layer for UC3/UC4/UC5. Harvest real numbers rather than benchmark hand-waving. Where a number is illustrative, label it — the honesty is the credibility.

**Human override rate deserves special attention.** It is the most under-used metric in insurance AI and arguably the most informative: it measures whether the human actually trusts the output, it is the leading indicator of adoption collapse, and it is the number a regulator will ask for when testing whether "human oversight" is real or nominal.

**Consulting artifact.** A metric tree for the Underwriting Copilot with real eval-layer numbers where available, assumptions flagged where not.

**Defense drill.** A CFO says: *"You've shown me a 14% capacity increase. I don't see it in my expense ratio."* Three responses. (Capacity release vs. cost release — the distinction that sinks most AI business cases; the redeployment decision being the client's, not the technology's; and controlled measurement design per M22.)

**Time.** 9.5 hrs.

---

## Week 7 — The Allocation Model *(the highest-value week in the program)*

**Objective.** Build [Framework 1](./frameworks.md#framework-1--the-insurance-ai-allocation-model) — the replacement for the value/feasibility/risk priority matrix. This is Domain 3, the one genuine capability gap.

**Pull from library.** [M24 Hypothesis & Experiment Design](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-24-hypothesis-experiment-design.md), [M26 Business Case](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-26-business-case-value-engineering.md), [Appendix B](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-b-insurance-value-chain-case-library.md).

**Why the standard matrix fails.** Both plans propose a table scoring value, feasibility and risk to produce P1/P2/P3. Three defects:

1. **No denominator.** Strategy is allocation under constraint. A ranking with no budget and no capacity limit is a wishlist in priority order.
2. **Non-independent axes.** Feasibility contains data readiness, which drives risk, which caps value confidence. Scoring them separately triple-counts one underlying fact.
3. **It cannot say no.** P3 reads as "later," never "never." **The defining act of a strategy consultant is killing a sponsored use case in front of its sponsor, with a reason that survives the room.**

**The four dimensions that replace them** — each learned the hard way in UC1–UC5:

| Dimension | The question | What it kills that the old matrix waves through |
|---|---|---|
| **Boundary drawability** | Can we state precisely what the model proposes and what only code decides? | If undrawable, it never leaves pilot. Deprioritises autonomous settlement *with a reason*, not a low score. |
| **Blast radius** | When wrong, who is harmed, how visibly? | A wrong claims summary is an inconvenience; a wrong breach allegation against a coverholder is a commercial relationship. Both scored "medium risk" before. |
| **Reversibility** | Can a bad output be caught before it reaches a customer or regulator? | Reversible + high value beats irreversible + higher value, always, in a regulated firm. |
| **Time to first *verifiable* value** | Not time-to-demo — time to a number defensible in an audit committee. | Use cases whose value can be asserted but never proven. |

**The constraint layer — what makes it a strategy.** Score against a stated capacity: *"one delivery squad, three quarters, £X."* Output has three bands, and the third is mandatory:

- **Build now** — fits the constraint, boundary drawable, verifiable inside two quarters
- **Build when a precondition clears** — with the precondition named and owned (usually a data or governance dependency, not a technology one)
- **Do not build** — with the reason, in one sentence, that survives the sponsor

**The build.** Run the model over the 50+ use cases in [Appendix B](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-b-insurance-value-chain-case-library.md) for a notional mid-size UK commercial insurer. Force at least eight into "do not build." If you cannot bring yourself to kill eight, the model is not yet working — that reluctance is exactly the muscle this week exists to build.

**Consulting artifact.** The Allocation Model, specified in [frameworks.md](./frameworks.md#framework-1--the-insurance-ai-allocation-model), plus one worked portfolio with explicit kills.

**Defense drill.** The sponsor of a killed use case is in the room: *"You've just told the Board my flagship initiative shouldn't be built. On what authority?"* Three responses — and this drill is the one to repeat until it is comfortable, because it is the actual job.

**Time.** 11 hrs (the one week worth exceeding the cadence).

---

## Week 8 — Portfolio 1: the Underwriting Copilot case study

**Objective.** Convert UC4 from a working system into a boardroom-quality case study. First test of the translation from engineer form to buyer form.

**Pull from library.** [Appendix J](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-j-end-to-end-case-studies.md) (structure), [Appendix I](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-i-deliverable-template-library.md) (templates).

**The build.** Assemble [Portfolio 1](./portfolio.md#portfolio-1--ai-underwriting-copilot): problem · persona · journey · AI opportunity · product vision · canvas · MVP · architecture · data · boundary · KPIs (the Week 6 tree) · business case · governance · roadmap · risks.

**The rule that makes it credible.** Include a *"what broke"* section. UC4's real history — the citation guardrail, the deterministic pricing decision, the choice not to spend a model call on line detection, the email attachments that failed to parse — is worth more than a clean success narrative. Every experienced buyer knows AI projects break; the ones who tell you *how* are the ones who have shipped.

**Consulting artifact.** Portfolio 1 complete, in a form a CIO could read without seeing code.

**Defense drill.** *"Show me where this failed and what it cost you."* If you cannot answer in specifics, the case study is marketing rather than evidence.

**Time.** 9.5 hrs.

---

## Phase 2 exit checklist

- [ ] Seven persona journeys mapped with scored pain points
- [ ] AI Product Canvas built and validated backwards against UC4 and UC5
- [ ] A complete AI PRD exists, with probabilistic acceptance criteria (threshold + citation + below-threshold behaviour)
- [ ] Metric tree connects AI → product → business with the arithmetic written and assumptions flagged
- [ ] **The Allocation Model exists and you have killed eight use cases with defensible reasons**
- [ ] Portfolio 1 complete, including the "what broke" section
- [ ] You can state the difference between product management and product strategy in one sentence, and demonstrate both

**→ Next: [Phase 3 — Insurance AI Opportunity Map](./phase-3-insurance-ai-opportunity-map.md)**
