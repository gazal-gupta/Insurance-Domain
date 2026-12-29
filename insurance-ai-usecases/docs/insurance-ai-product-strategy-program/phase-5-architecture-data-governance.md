# Phase 5 — Architecture, Data & Governance

**Weeks 16–18 · Domain 6 (target 4/5, current 4/5) and Domain 8 (target 4/5, current 4/5)**

> Both domains are already closed — you have built the stack the source plans draw on a whiteboard, and you have shipped citation guardrails, human-review gates and audit trails. Plan B allocates four weeks here; this program allocates three, and the objective is **production of presentable artifacts**, not acquisition of knowledge.
>
> Compress further if the Week 16 diagram comes easily. Do not skip Week 18 — governance is where enterprise insurance deals are won or lost, and it is the section of your case studies a CRO will read first.

---

## Week 16 — Reference architecture

**Objective.** Be able to draw the full stack from memory, defend every layer, and say what you would remove.

**Pull from library.** [M28 Enterprise Solution Architecture](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-28-enterprise-solution-architecture.md), [Appendix L Reference Architecture Patterns](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-l-reference-architecture-patterns.md), [M31 Integration Architecture](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-31-integration-architecture-apis-events.md).

**The stack.**

```mermaid
flowchart TD
    U["USERS<br/>underwriter · claims handler · broker · customer"]
    U --> X["AI EXPERIENCE LAYER<br/>copilot · workbench · agent UI · conversational"]
    X --> O["AI ORCHESTRATION LAYER<br/>routing · agent framework · tool calling ·<br/>prompt & version management · guardrails"]
    O --> G["MODEL GATEWAY<br/>provider abstraction · cost attribution ·<br/>rate limiting · fallback · observability"]
    G --> M1["LLMs"] & M2["Classical ML<br/>models"] & M3["<b>Deterministic<br/>engines</b>"]
    M1 --> R["RAG / KNOWLEDGE LAYER<br/>ingestion · chunking · embedding ·<br/>retrieval · re-ranking · grounding · citation"]
    R --> V["Vector DB"] & K["Knowledge graph"] & E["Enterprise data<br/>lakehouse · feature store"]
    M2 --> E
    M3 --> E
    V & K & E --> API["INSURANCE APIs / INTEGRATION<br/>REST · events · standards (ACORD, CRS)"]
    API --> PAS["PAS"] & CL["Claims"] & BI["Billing"] & DA["DA / bordereaux"] & EXT["External data<br/>CAT · sanctions · KEV · credit"]
    OB["OBSERVABILITY & EVALUATION<br/>traces · evals · drift · cost · override rate"] -.-> O
    OB -.-> G
    OB -.-> R
    GOV["GOVERNANCE<br/>model inventory · lineage ·<br/>audit trail · human gates"] -.-> O
    GOV -.-> M1
    style M3 fill:#e8f0ff,stroke:#369
    style OB fill:#ffe,stroke:#a80
    style GOV fill:#fee,stroke:#c00
```

**Three things in this diagram that most versions omit** — and each is a talking point:

1. **Deterministic engines as a first-class sibling of the LLM**, not an afterthought. This is the Phase 1 thesis in architectural form.
2. **The model gateway** — provider abstraction, cost attribution per use case, fallback. The layer that decides whether "swap the model" is a config change or a six-month project. UC4's provider switch (Ollama locally, Gemini on Vercel) is your lived example.
3. **Observability and evaluation drawn as cross-cutting**, not as a box at the side. Your eval layer is the proof, and almost no competitor architecture diagram includes evaluation at all.

**Also cover:** cloud · lakehouse · microservices · event-driven patterns · vector DB selection · agent frameworks · MCP/A2A ([M32](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-32-agentic-ai-infrastructure-ecosystem.md)) · NFRs (latency, availability, scalability, cost ceilings, data residency) · and where vendor platforms — core PAS, InsureMO-style product platforms, data platforms, AI platforms — actually sit.

**Consulting artifact.** The reference architecture, presentable, plus a one-page "where your existing platforms fit" overlay for a notional insurer.

**Defense drill.** *"We've already bought [major AI platform]. Why do we need this architecture?"* Three responses covering what the platform genuinely provides, the layers it does not (usually the deterministic engines, insurance-specific integration and domain evaluation), and lock-in cost at the gateway layer.

**Time.** 9.5 hrs.

---

## Week 17 — Data for AI

**Objective.** Be able to answer *"is our data ready?"* with something more useful than "no."

**Pull from library.** [M10 Data Strategy & Foundations](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-10-data-strategy-foundations.md), [M30 Data Infrastructure Engineering](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-30-data-infrastructure-engineering.md).

**Concepts.** Data quality · lineage · master data · metadata · data governance · **synthetic data** · unstructured data · data products · data mesh · feature stores · real-time data.

**The reframe that makes you useful.** *"AI transformation is a data transformation"* is true and unhelpful — it licenses a three-year data programme before any value is delivered, which is how programmes die. The consulting-grade version:

> **Data readiness is not a property of the enterprise; it is a property of a use case.** Ask which data, at what quality, for which use case, and the answer stops being "no" and becomes a scoped, sequenced list of preconditions.

**Your strongest counter-example, and it is unusually good.** In UC5, bordereau data quality is not a prerequisite — **it is the product**. The system exists precisely because coverholder data is bad. Any consultant claiming AI requires clean data first has to explain that case, and most cannot.

Generalise it: use cases divide into those that *require* data quality, those that *produce* data quality, and those that *tolerate* poor quality by design (via human review, citation and escalation). **Sequencing a portfolio so that the quality-producing use cases come first is a genuine strategy insight**, and it is the answer to "we can't do AI until the data programme finishes."

**Synthetic data** — worth real attention as both plans note: synthetic claims and policies for testing, rare-event and CAT scenario modelling, privacy-preserving development, model validation, and augmenting fraud training sets. Also the limits: synthetic data inherits the biases of its generator, and cannot evidence real-world performance to a regulator.

**Consulting artifact.** A data-readiness probe — 10 questions, scoped per use case rather than per enterprise, output being a precondition list with owners.

**Defense drill.** *"Our data is a mess. We need two years of data work before AI."* Three responses. The strongest inverts the premise using the UC5 case.

**Time.** 9.5 hrs.

---

## Week 17A — Core Modernisation 2.0, Data Products & AI Economics

**Inserted week — see [the addendum](./addendum-future-domains.md#week-17a--core-modernisation-20-data-products--ai-economics) for the full specification.**

Three topics, all sitting on your existing background:

- **Core Modernisation 2.0** — *does AI reduce the business case for replacing legacy systems, or can AI agents make legacy systems programmable?* The best fit to your CV in either source plan, and a question almost nobody asks well. Pull [M29](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-29-legacy-modernization-integration.md).
- **Data products & monetisation** — Week 17 covered data *for* AI; this covers data *as* the product, including the rights and cannibalisation questions that decide whether it is real.
- **AI economics & compute strategy** — model routing, small-vs-large selection, AI FinOps. *"Frontier model on every claim, or a small model on 90% with the frontier reserved for exceptions?"* is a product decision, not an engineering one.

**Time.** 9.5 hrs.

---

## Week 18 — Responsible AI, governance and the regulatory map

**Objective.** Build [Framework 6](./frameworks.md#framework-6--ai-governance-framework) and a regulatory map you can navigate in front of a CRO.

**Pull from library.** [M6 AI Risk, Ethics & the EU AI Act](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-6-ai-risk-ethics-eu-ai-act.md), [M17 Global AI Regulatory Landscape](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-17-global-ai-regulatory-landscape.md), [M27 Risk, Compliance & Deployment Governance](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-27-risk-compliance-deployment-governance.md), [M33 Responsible AI & Fairness Engineering](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-33-responsible-ai-fairness-explainability-engineering.md).

**Concepts.** Bias · fairness · explainability · transparency · privacy · security · human oversight · model governance · auditability · monitoring · **third-party and vendor model risk** · data lineage · AI risk management.

**The regulatory map.**

| Jurisdiction | Instruments | The question it forces on your design |
|---|---|---|
| **EU** | EU AI Act · GDPR · EIOPA expectations | Is this high-risk? What does that oblige at design time — not at audit time? |
| **UK** | FCA · PRA · ICO · the UK's regulator-led framework · Consumer Duty | Can we evidence fair customer outcomes from an AI-influenced decision? |
| **US** | NAIC model bulletin · state regulators | Do we maintain an AI systems programme proportionate to risk, covering underwriting, pricing, claims, service and fraud? |
| **Global** | NIST AI RMF · ISO/IEC 42001 · OECD principles | Can we map our controls to a recognised framework a regulator already knows? |

**The framing that matters commercially.** Your objective is not to be a lawyer. It is to answer:

> *"What does this regulation mean for the **design and operating model** of our AI product?"*

Governance treated as a compliance tax arrives late and blocks launches. Governance treated as a **design input** produces the human-review gate, the citation requirement, the audit trail and the override log as *product features* — which is exactly what UC1's review gate, UC4's clickable rule citations and UC5's cell-coordinate traceability already are. **You have been building governance-by-design for five projects; this week is where you learn to charge for it.**

**Third-party model risk deserves separate attention** — most insurers now depend on a handful of foundation model providers they do not control, cannot audit, and whose models change under them. This connects directly to [Phase 6, Week 21](./phase-6-frontier-agentic-ai-risk.md#week-21--systemic-ai-risk-and-accumulation) on concentration risk, and it is a question CROs are asking that few consultants answer well.

**Consulting artifact.** Framework 6 — governance as a design checklist applied at product-definition time, plus the regulatory map as a one-pager.

**Defense drill.** A CRO: *"The EU AI Act will make this illegal."* Three mitigations, always. Then the harder follow-up: *"Prove the human oversight is real and not a rubber stamp."* Your answer is the override rate from Week 6 — a nominal gate nobody ever uses is not oversight, and the metric shows it.

**Time.** 9.5 hrs.

---

## Phase 5 exit checklist

- [ ] Reference architecture drawn from memory, every layer defensible, including what you would remove
- [ ] You can explain the model gateway's role and why swapping providers is an architecture decision
- [ ] Data readiness reframed per use case; the UC5 inversion is fluent
- [ ] Framework 6 exists as a design-time checklist, not an audit checklist
- [ ] Regulatory map covers EU/UK/US/global with the design implication of each
- [ ] You can evidence that a human-oversight gate is real, using a metric

**→ Next: [Phase 6 — The Frontier](./phase-6-frontier-agentic-ai-risk.md)**
