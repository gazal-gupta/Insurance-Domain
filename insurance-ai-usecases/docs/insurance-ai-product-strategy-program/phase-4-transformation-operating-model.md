# Phase 4 — Transformation & Operating Model

**Weeks 12–15 · Domain 5 (AI Transformation, target 5/5, current 3/5) and Domain 7 (AI Economics, target 5/5, current 3/5)**

> This is the phase that turns an AI product manager into a transformation consultant. The difference is scope of claim: a product manager says *"here is what we should build."* A transformation consultant says *"here is how the firm must change to be able to build things like this repeatedly."*
>
> Everything in this phase is an **instrument** — something you can run in a client room in under two hours and that produces a decision. Documents get filed; instruments get bought.

```mermaid
flowchart LR
    W12["W12 Maturity model<br/><i>Framework 3</i>"] --> W13["W13 Operating model<br/>CoE · federated ·<br/>hub-spoke · squads"]
    W13 --> W14["W14 Transformation roadmap<br/><i>Framework 4</i>"]
    W14 --> W15["W15 Business case calculator<br/><i>Framework 5</i>"]
    W15 --> OUT["Four instruments.<br/>Domains 5 & 7 closed."]
    style OUT fill:#efe,stroke:#0a0
```

---

## Week 12 — The AI Maturity Model

**Objective.** Build [Framework 3](./frameworks.md#framework-3--ai-maturity-model) — and make it something better than the commodity version.

**Pull from library.** [M15 Transformation & Consulting Playbook](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-15-transformation-and-consulting-playbook.md), [M11 Scaling AI & LLMOps](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-11-scaling-ai-platforms-llmops.md).

**The structure both plans propose.** Eight dimensions — strategy · data · technology · people · process · governance · operating model · culture — across five levels: **1 Experimenting → 2 Piloting → 3 Scaling → 4 AI-enabled → 5 AI-native**.

**Why most maturity models are worthless, and how to fix yours.** A maturity model scored by self-assessment measures optimism, not maturity. Every client rates itself Level 3. **Define each level by observable evidence you can ask to see** — this is the single change that makes the instrument credible:

| Dimension | Level 3 "Scaling" is proven by… |
|---|---|
| Strategy | A written AI portfolio with an explicit *kill* list, not just a priority list |
| Data | A data product with a named owner and an SLA that someone is measured against |
| Technology | A shared model gateway with cost attribution per use case |
| People | An AI product manager role that exists on an org chart, with a named holder |
| Process | An AI use case that has been *retired* deliberately — proof of lifecycle, not just launch |
| Governance | A model inventory that is complete, and an override log that someone reads |
| Operating model | A second business unit reusing the first one's platform without rebuilding it |
| Culture | A documented AI failure that was published internally rather than buried |

Notice how many of these ask for evidence of *stopping* something. Firms find launching easy; the maturity signal is in retiring, killing and admitting.

**The build.** Draft the model, then **self-assess this repository against it**. It is the most honest calibration available to you, and it produces genuine talking points: you have gold sets and drift detection (unusually strong on evaluation), and no production users (Level 1 on adoption). A consultant who can score their own work honestly is trusted faster.

**Consulting artifact.** Framework 3, evidence-based, plus one completed self-assessment.

**Defense drill.** *"We were assessed as Level 4 by another firm last year."* Three responses. Lead with curiosity, not contradiction — ask what evidence supported it. The evidence-based redefinition does the work for you without requiring you to attack a competitor.

**Time.** 9.5 hrs.

---

## Week 13 — AI operating model design

**Objective.** Be able to design the org that delivers AI repeatedly, and to recommend one of four archetypes for a specific insurer with reasons.

**Pull from library.** [M15](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-15-transformation-and-consulting-playbook.md), [M11](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-11-scaling-ai-platforms-llmops.md), [M36 AI for the Insurer's Enterprise](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-36-ai-for-the-insurer-enterprise.md).

**The four archetypes.**

| Archetype | Shape | Works when | Fails when |
|---|---|---|---|
| **Centralised CoE** | One central AI team owns everything | Early, scarce talent, high governance need | The queue becomes the bottleneck; business units disengage |
| **Federated** | Business units own AI, light central standards | Strong local data teams, diverse LOBs | Five incompatible stacks; governance gaps; nothing reused |
| **Hub & spoke** | Central platform + embedded business teams | Most mid-to-large insurers, most of the time | The hub becomes a gatekeeper rather than an enabler |
| **Product-centric squads** | Durable cross-functional AI product teams | Scaling stage, real product discipline exists | Prematurely — squads without product management become expensive pilots |

**The roles to be able to name and distinguish** (executives conflate these constantly, and being precise is a credibility signal): AI product manager · product owner · data scientist · ML engineer · AI engineer · data engineer · AI architect · MLOps/LLMOps · plus the *non-technical* seats without which nothing ships — risk, legal, compliance, and the business SME with real decision rights.

**The workforce and accountability layer** ([addendum](./addendum-future-domains.md#the-five-in-place-extensions)). An operating model is not only a shape — it is a set of decision rights. Cover: human-in-the-loop vs **human-on-the-loop**, digital workers as headcount that appears on no org chart, decision rights, accountability models, and workforce redesign.

The sharpest available articulation of the target state comes from McKinsey's June 2026 framing of commercial and specialty underwriting moving from manual case-by-case work to a **"machine-first, human-governed"** model ([verified](./sources.md)). Note what kind of claim that is: *human-governed* is an accountability statement, not a technology one. The question it forces — **who is accountable for a decision a machine made first?** — is an operating-model question, and it is the one executives are least prepared for.

**The recommendation discipline.** Never recommend an archetype without naming (a) the failure mode it introduces, and (b) the transition trigger to the next one. Operating models are stages, not destinations. Most insurers should be moving CoE → hub & spoke, and most are told to jump to squads too early.

**Consulting artifact.** A one-page operating model recommendation template: current state → recommended archetype → the three roles that must be filled first → the failure mode being accepted → the transition trigger.

**Defense drill.** *"Our AI CoE has 40 people and delivers nothing. Should we disband it?"* Three responses, at least one of which is *not* a reorganisation — reorganisations are the reflexive answer and frequently the wrong one when the real constraint is decision rights or data access.

**Time.** 9.5 hrs.

---

## Week 14 — The transformation roadmap

**Objective.** Build [Framework 4](./frameworks.md#framework-4--ai-transformation-roadmap) — the multi-horizon roadmap that is the classic consulting output.

**Pull from library.** [M15](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-15-transformation-and-consulting-playbook.md), [M22 Program Lifecycle](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-22-program-lifecycle-value-realization.md), [Appendix I](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-i-deliverable-template-library.md).

**The four horizons.**

| Horizon | Theme | The test of a good plan at this horizon |
|---|---|---|
| **0–6 months** | Foundation | At least one use case in production with measured value — not a platform with no users |
| **6–18 months** | Scale | A second use case reusing the first's platform *without rebuilding it* |
| **18–36 months** | Transformation | A process redesigned around AI rather than AI inserted into the old process |
| **3–5 years** | AI-native operating model | Capacity redeployed, not just released |

**The discipline that separates a real roadmap from a Gantt chart.** Each horizon must carry four things: the **capability** built, the **value** realised (a number from the Week 6 metric tree), the **precondition** cleared for the next horizon, and the **decision point** at which the plan would legitimately change. Roadmaps without decision points are predictions, and predictions age badly in front of the client who commissioned them.

**The failure mode to design against, explicitly.** Most insurer AI programmes stall between horizon 1 and 2 — the "pilot purgatory" pattern in [Appendix G](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-g-failure-case-library.md). The cause is almost never model quality. It is usually one of: no owner for the second use case, no platform reuse (each pilot rebuilt its own stack), no governance path to production, or no measured value from the first, so nobody will fund the second. **Your roadmap should name which of these four it is designed to prevent.**

**Consulting artifact.** Framework 4 + a worked 3-year roadmap for a notional £5bn UK P&C insurer — the spine of [Portfolio 5](./portfolio.md#portfolio-5--insurance-ai-transformation-strategy).

**Defense drill.** *"Your roadmap says 36 months. Our CEO wants results this financial year."* Three responses, none of which is capitulation or lecture. (What genuinely lands in-year and what does not; sequencing the visible win first without mortgaging horizon 2; and the honest cost of compressing — which is usually reuse, and therefore the entire horizon-2 thesis.)

**Time.** 9.5 hrs.

---

## Week 15 — The business case calculator

**Objective.** Build [Framework 5](./frameworks.md#framework-5--ai-business-case-calculator). Domain 7, and the place where most AI consultants are weakest — which makes it an efficient place to be strong.

**Pull from library.** [M26 Business Case & Value Engineering](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-26-business-case-value-engineering.md), [M7 GenAI Economics](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-7-genai-economics-roi.md), [M22](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-22-program-lifecycle-value-realization.md), [Appendix H](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-h-numbers-every-expert-knows.md).

**The worked example both plans use, and what is wrong with it.**

```
100 underwriters × 30% administrative time × £100K loaded cost = £3M addressable
AI reduces administrative effort 50% → £1.5M annual productivity benefit
```

The arithmetic is fine. **The claim is not**, and knowing why is the difference between a consultant a CFO trusts and one they do not:

1. **Capacity released ≠ cost removed.** 15 FTE-equivalents of freed time is not £1.5M unless 15 people leave or 15 people's worth of new business is written. That is a management decision, not a technology outcome. Present *both* paths and let the client choose which one they are actually committing to.
2. **Adoption is not 100%.** Apply a realistic adoption curve. Your own human-override metric from Week 6 is the honest input here.
3. **The benefit is not instantaneous.** Ramp it.
4. **Administrative time is not uniformly compressible.** The 30% contains work AI handles well and work it does not; segment before applying a percentage.

**The cost side, in full** — the part that separates a business case from a benefits slide: AI platform and licences · **LLM inference cost at production volume** (model it per transaction, not per month, and stress it at 3× volume) · integration and implementation · data remediation (routinely the largest and most under-estimated line) · change management and training · governance and model risk overhead · ongoing monitoring, evaluation and drift response · re-work when a model or vendor is replaced.

**Then compute:** ROI · NPV · payback · TCO over 3 and 5 years · cost per transaction · sensitivity on the three assumptions that move the answer most.

**The advantage you have and should exploit.** You own real inference costs, real latency and real accuracy from the eval layer across UC3/UC4/UC5. Almost every competing business case is built on vendor-supplied benchmarks. **Build yours on measured numbers and label every remaining assumption as an assumption** — that combination is rare enough to be a differentiator on its own.

**Consulting artifact.** Framework 5 as a working calculator (spreadsheet or script) with sensitivity analysis, plus a completed business case for the Underwriting Copilot.

**Defense drill.** The CFO: *"Every AI business case I've seen promises 300% ROI. None have delivered. Why is yours different?"* Three responses. The strongest concedes the premise, then moves to measurement design — pre-agreed baseline, attribution method, and a value-realisation review scheduled *before* the build starts (Framework 10 territory, and the foot in the door for the retainer offer in [Phase 7](./phase-7-consolidation-gtm.md)).

**Time.** 11 hrs.

---

## Phase 4 exit checklist

- [ ] Maturity model defined by observable evidence, not self-assessment — and self-assessed against this repo honestly
- [ ] You can recommend one of four operating-model archetypes and name the failure mode you are accepting
- [ ] Transformation roadmap carries capability, value, precondition and decision point per horizon
- [ ] Business case calculator runs, with real eval-layer inputs and sensitivity analysis
- [ ] You can explain capacity release vs. cost release without being pushed to it
- [ ] Four instruments exist, each runnable in a room in under two hours

**→ Next: [Phase 5 — Architecture, Data & Governance](./phase-5-architecture-data-governance.md)**
