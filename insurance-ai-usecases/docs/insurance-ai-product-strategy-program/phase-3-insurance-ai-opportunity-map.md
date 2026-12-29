# Phase 3 — The Insurance AI Opportunity Map

**Weeks 9–11 · Domain 4 (Insurance AI Use Cases, target 5/5, current 5/5)**

> Plan B allocates four weeks to an "Insurance AI Masterclass." You do not need a masterclass in the thing you have done for fourteen years and built five systems around. This phase is therefore **reframed from learning to harvesting**: three weeks converting knowledge you already hold into an asset you can sell.
>
> The output is a map that goes one layer further than every vendor deck in the market — it separates **current-generation** use cases (which every competitor also lists) from **next-generation** ones (which are where the strategy conversation actually happens), and prices each against the [Allocation Model](./phase-2-ai-product-management-strategy.md#week-7--the-allocation-model-the-highest-value-week-in-the-program) from Week 7.

```mermaid
flowchart TD
    A["Appendix B<br/>50+ use cases"] --> B["Week 9<br/>Opportunity Map<br/>6 domains × current/next-gen"]
    B --> C["Week 10<br/>Agentic operating models<br/><i>Framework 7</i>"]
    C --> D["Week 11<br/>AI Product Factory<br/><i>Framework 9</i> · Portfolio 3"]
    B -.->|scored by| E["Allocation Model<br/>from Week 7"]
    style D fill:#e8f0ff,stroke:#369
```

---

## Week 9 — Build the Opportunity Map

**Objective.** One artifact covering the whole value chain, in two generations, scored.

**Pull from library.** [Appendix B](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-b-insurance-value-chain-case-library.md) (50+ use cases — the raw material), [M13 Line-of-Business Deep Dives](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-13-line-of-business-deep-dives.md), [Appendix F](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-f-line-of-business-cheat-sheets.md).

**The six domains and their two generations.** Consolidated from both plans:

| Domain | Current generation | Next generation |
|---|---|---|
| **Underwriting** | submission ingestion · document intelligence · risk summarisation · exposure extraction · appetite checking · risk scoring · pricing assistance · referral management · UW copilots · portfolio analytics | autonomous submission triage · AI risk engineer · AI exposure analyst · agentic underwriting · **continuous underwriting** · dynamic risk monitoring · AI-generated risk narratives |
| **Claims** | FNOL · triage · coverage validation · summarisation · fraud detection · damage assessment · reserve recommendation · litigation prediction · correspondence | autonomous FNOL · AI claims adjuster · computer-vision claims · predictive settlement · real-time orchestration · agentic claims · **proactive claims prevention** |
| **Pricing** | predictive pricing · risk scoring · rating factor discovery | behavioural and alternative data · dynamic pricing · usage-based · **explainable pricing as a regulatory requirement** |
| **Distribution** | broker/agent assistant · customer assistant · product recommendation · quote comparison · cross-sell | next-best-action · conversational sales · embedded insurance · **agentic commerce / invisible insurance** |
| **Product** | document generation · rules configuration | **AI Product Factory** — AI-assisted product definition, coverages, rules, rating, workflow, API config |
| **Operations** | policy servicing · endorsements · renewals · compliance · regulatory reporting · knowledge management · **bordereaux processing** | agentic operations · autonomous reconciliation · continuous compliance monitoring |

**Specialty / London Market** gets its own layer, because it is your wedge: submission processing · MRC and MRC v3 · CDR · delegated authority · MGA workflows · **bordereaux** · broker workflows · placement · underwriting workbench · exposure management. Covered in depth in [Phase 6, Week 23](./phase-6-frontier-agentic-ai-risk.md#week-23--the-ai-native-london-market).

**The scoring pass.** Run every entry through the Week 7 Allocation Model. The output is not a list — it is a **map with a frontier line** on it: what is buildable now, what is blocked and on what, and what should not be built at all.

**Consulting artifact.** The Insurance AI Opportunity Map ([Framework 1's](./frameworks.md#framework-1--the-insurance-ai-allocation-model) primary input surface) — one page per domain, scored, with the kill list explicit.

**Defense drill.** *"Every consultancy shows me this map. What's different about yours?"* Three responses. (Two generations rather than one; scored against a stated capacity constraint rather than presented as a menu; and an explicit kill list — no vendor deck contains one, because vendors are not paid to say no.)

**Time.** 9.5 hrs.

---

## Week 10 — Agentic insurance operating models

**Objective.** Build [Framework 7](./frameworks.md#framework-7--agentic-insurance-operating-model). Understand the shift from AI that *informs* to AI that *acts*, and where that changes the operating model rather than just the tooling.

**Pull from library.** [M5 Agents & Agentic Workflows](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-5-ai-agents-agentic-workflows.md), [M32 Agentic AI Infrastructure](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-32-agentic-ai-infrastructure-ecosystem.md).

**The conceptual shift, stated precisely.**

> GenAI generates information. Agentic AI takes action. Everything difficult about the second follows from that one word.

Traditional underwriting: `submission → underwriter → systems → decision`.

Agentic underwriting: `submission → submission agent → extract → check appetite → retrieve loss history → check external data → analyse exposure → recommend price → flag exceptions → underwriter approval → quote`.

**But apply the Phase 1 decision tree honestly.** In that chain, *check appetite*, *retrieve loss history* and *recommend price* are decision/arithmetic/retrieval steps — in UC4 they are deterministic code, for reasons that have not changed. **An "agentic" operating model is not one where agents do everything; it is one where orchestration is autonomous and the decisions inside it remain bounded.** That distinction is your contribution to a conversation currently full of hand-waving.

**The autonomy ladder** — the instrument that makes this concrete (developed further in [Phase 6](./phase-6-frontier-agentic-ai-risk.md)):

| Stage | What it is | Human role | Where it is defensible today |
|---|---|---|---|
| 1 | Assistant — answers questions | Does the work | Everywhere |
| 2 | Copilot — drafts the work | Reviews and edits | Most of underwriting and claims |
| 3 | Orchestrator — runs the workflow, proposes the outcome | Approves the outcome | Where the boundary is drawable |
| 4 | Agentic — acts within bounds, escalates outside them | Sets the bounds, handles exceptions | Low blast radius, reversible, well-instrumented |
| 5 | Autonomous — acts and settles | Audits after the fact | Narrow, high-volume, low-value, fully reversible |

**The strategist's question at every rung: *where should humans remain in the loop, and why that rung and not the next?*** The answer is never "because the technology isn't ready" alone — it is blast radius, reversibility, regulatory exposure and the cost of being wrong.

**Also cover:** agent-to-agent interaction (customer agent ↔ broker agent ↔ carrier agent ↔ underwriting agent), agent identity and permissions, observability, and agent evaluation. These become load-bearing in Phase 6.

**Consulting artifact.** Framework 7 — the agentic operating model, with the autonomy ladder and a worked current-vs-future model for underwriting.

**Defense drill.** *"If the agents talk to each other, who is accountable when the quote is wrong?"* Three responses covering agent identity and audit trail, the contractual/regulatory locus of accountability (which does not move just because the workflow did), and the argument for bounded autonomy with human-owned limits.

**Time.** 9.5 hrs.

---

## Week 11 — The AI Product Factory *(net-new build)*

**Objective.** Build [Framework 9](./frameworks.md#framework-9--ai-product-factory) and [Portfolio 3](./portfolio.md#portfolio-3--ai-product-factory). This is one of only two net-new prototypes in the program, and it exists because it sits exactly on your InsureMO and product-platform experience — which, notably, the 39-module library mentions **nowhere**. That is a genuine hole in your own asset base.

**Pull from library.** [M9](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-9-insurance-innovation-value-creation.md), [M31 Integration Architecture](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-31-integration-architecture-apis-events.md), and the [build-method skill](../../skills/insurance-ai-workbench/SKILL.md).

**The concept.** A business user says:

> *"Create a cyber insurance product for UK SMEs."*

And the system assists with: product structure · coverages · limits · deductibles · eligibility rules · underwriting questions · rating factors · workflow · documentation · API configuration.

**Where the boundary falls** — apply Phase 1 rigorously, because this use case is unusually tempting to over-automate:

| Step | Propose or decide | Why |
|---|---|---|
| Coverage structure, wordings, question sets | **Model proposes** | Language generation over a well-precedented corpus |
| Limits, deductibles, rating factors | **Code decides** (from actuarial tables) | A model must never invent a rate — the UC4 rule, unchanged |
| Eligibility and appetite rules | Model drafts, **code validates**, human approves | Same pattern as UC5 column mapping: confidence never overrides the validator |
| Regulatory wording compliance | **Human, with retrieval support** | Non-negotiable |
| API/product config emission | **Code** | Deterministic transform of an approved spec |

**Build scope.** Deliberately narrow — one line (cyber), one market (UK SME), one output artifact (a structured product definition that could feed a product-configuration platform). The point is to demonstrate the *pattern*, not to build a product factory.

**Why this matters commercially.** It is the clearest bridge between your existing platform work and AI strategy, and it generalises into an accelerator concept rather than a one-off demo.

**Consulting artifact.** Working prototype + Framework 9 + Portfolio 3 case study.

**Defense drill.** *"Our product team takes nine months to launch a product. You're claiming AI makes it nine days?"* Three responses — and the honest one leads: most of those nine months is not authoring, it is approvals, regulatory review, system configuration and testing. Name what AI compresses and what it does not. **Over-claiming here is the fastest way to lose a product director.**

**Time.** 11 hrs.

---

## Phase 3 exit checklist

- [ ] Opportunity Map complete: six domains + London Market layer, two generations, scored, with an explicit kill list
- [ ] Framework 7 (agentic operating model) built, with the autonomy ladder
- [ ] You can explain why an agentic operating model still contains deterministic decisions
- [ ] AI Product Factory prototype working, boundary explicitly drawn
- [ ] Portfolio 3 complete
- [ ] You have a defensible answer to "what does AI *not* compress in product launch?"

**→ Next: [Phase 4 — Transformation & Operating Model](./phase-4-transformation-operating-model.md)**
