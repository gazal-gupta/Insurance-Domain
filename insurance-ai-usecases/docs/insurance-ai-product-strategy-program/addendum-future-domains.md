# Addendum — The 20 Future Domains, Assessed

**A third source plan proposed 20 future-oriented domains and a 30-topic tier ranking. This file records what was accepted, what was already covered, what was rejected, and why.**

> **Verdict in one line: right about the direction, wrong about the dosage.** The plan's central claim — that the industry is moving toward AI-rewired *operating models* rather than AI automation, and that building expertise around today's GenAI use cases is the biggest available mistake — is correct and well-supported. Its prescription (20 more domains on top of the existing 10, plus a 30-topic ranked list) would make you a technology generalist, which is the exact outcome its own closing section warns against.
>
> **Six domains are genuinely additive and are now integrated. Eight were already covered. Six are horizon-scanning that should stay horizon-scanning.**

---

## The scoring

| # | Domain | Verdict | Where it lands |
|---|---|---|---|
| 1 | AI-Native Operating Model | **Partly new** | Extends [W13](./phase-4-transformation-operating-model.md#week-13--ai-operating-model-design) — workforce/accountability layer added |
| 2 | Agentic Process Re-engineering | Covered | [W10](./phase-3-insurance-ai-opportunity-map.md#week-10--agentic-insurance-operating-models), [W19](./phase-6-frontier-agentic-ai-risk.md#week-19--agentic-insurance), [Portfolio 2](./portfolio.md#portfolio-2--agentic-claims) |
| 3 | **Process Mining & Process Intelligence** | **ACCEPTED — the best idea in the plan** | New **Week 3A** |
| 4 | **Decision Intelligence** | **ACCEPTED** | New **Week 3A** |
| 5 | Real-Time / Continuous Risk | Covered | [W22](./phase-6-frontier-agentic-ai-risk.md#week-22--ai-native-products-and-the-new-risk-landscape) |
| 6 | Prevention Economy | Covered | [W22](./phase-6-frontier-agentic-ai-risk.md#week-22--ai-native-products-and-the-new-risk-landscape) |
| 7 | Digital Twins & Spatial Intelligence | Covered | [W22](./phase-6-frontier-agentic-ai-risk.md#week-22--ai-native-products-and-the-new-risk-landscape) |
| 8 | **Data Products & Monetisation** | **ACCEPTED** | New **Week 17A** |
| 9 | API Economy → Agent Economy | Partly covered | [W19](./phase-6-frontier-agentic-ai-risk.md#week-19--agentic-insurance) — extended below |
| 10 | **Digital Identity & Trust Infrastructure** | **ACCEPTED** | Extends [W19](./phase-6-frontier-agentic-ai-risk.md#week-19--agentic-insurance) |
| 11 | Cyber + AI Cyber Risk | Covered | [W20](./phase-6-frontier-agentic-ai-risk.md#week-20--insuring-ai-the-strongest-thought-leadership-position-available-to-you) risk taxonomy |
| 12 | AI Risk, Accumulation & Systemic | Covered | [W21](./phase-6-frontier-agentic-ai-risk.md#week-21--systemic-ai-risk-and-accumulation) |
| 13 | **Insurance Core Modernisation 2.0** | **ACCEPTED — best fit to your CV** | New **Week 17A** |
| 14 | Autonomous SWE / AI for IT Modernisation | Rejected as a domain | Folded into Week 17A as one section |
| 15 | AI Economics & Compute Strategy | Partly covered | Extends [W15](./phase-4-transformation-operating-model.md#week-15--the-business-case-calculator) — routing and FinOps added |
| 16 | **AI Procurement & Vendor Strategy** | **ACCEPTED** | Extends [W25](./phase-7-consolidation-gtm.md#week-25--go-to-market-the-offer-ladder-the-deck-the-povs) |
| 17 | AI Platform Strategy | Covered | [W16](./phase-5-architecture-data-governance.md#week-16--reference-architecture) model gateway + reference architecture |
| 18 | **New Insurance Business Models** | **ACCEPTED** | Extends [W22](./phase-6-frontier-agentic-ai-risk.md#week-22--ai-native-products-and-the-new-risk-landscape) |
| 19 | New Products from Emerging Tech | Partly covered | [W22](./phase-6-frontier-agentic-ai-risk.md#week-22--ai-native-products-and-the-new-risk-landscape); the exotic tail rejected |
| 20 | Ecosystem & Platform Strategy | Merged | Into domain 18 — they are one topic |

**Net effect: 26 weeks → 28 weeks.** Two inserted weeks, five in-place extensions. That is the whole cost of absorbing this plan, because most of it was already there.

---

## Two structural criticisms of the source plan

**1. Its Tier 1 drops AI Product Management entirely.** The ten "must master" topics include AI Product *Strategy* but not product management — yet that domain sits at 3/5 against a 5/5 target and is the second-largest gap in the [capability model](./README.md#2-the-capability-architecture--10-domains). Consulting/GTM is likewise absent from Tier 1 while sitting at 2/5. Following that ranking would leave both open.

**2. Its effort allocation is a generalist's allocation.** 30% AI/product/agents · 25% insurance transformation · 15% technology & architecture · 10% data · 10% business model · 5% risk/regulation · 5% emerging tech. Two problems: it spends 15% on architecture, a domain already at target, and it spends 5% on risk/regulation — which is where [Framework 8](./frameworks.md#framework-8--ai-risk--insurability-framework), the most differentiated asset in the entire program, lives. **Optimise for scarcity, not for breadth.** The program's own allocation stands.

**On the exotic tail** — quantum computing, synthetic biology, space insurance, autonomous factories. These are real topics and they are not your topics. Reading two good articles a quarter is the correct investment. A consultant who volunteers a view on synthetic biology insurance in a CIO meeting sounds unfocused, not visionary. Keep them in the quarterly horizon scan the plan itself proposes, and nowhere else.

---

## Week 3A — Process Mining & Decision Intelligence

**Inserted into [Phase 2](./phase-2-ai-product-management-strategy.md), immediately after Week 3 (discovery).** Numbered 3A rather than renumbering weeks 4–26, so every existing cross-reference stays valid.

### Why this is the best idea in the source plan

It fixes a genuine weakness in what this program already shipped. Week 3 maps seven persona journeys and scores pain points by "frequency × time cost × error cost" — and those scores come from interviews and workshops. That is *opinion*, and Week 3's own defense drill mocks exactly this failure mode: *"consultants produced 200 slides and nothing changed."*

**Process mining replaces the opinion with evidence from the event log.** The claim stops being "underwriters say submission intake is painful" and becomes:

```
10,000 submissions, from the system's own event log:
  37% required manual rework
  22% stalled awaiting missing information
  14% involved duplicate data entry
   8% passed through an approval loop that changed nothing
```

That is a measured baseline, and it upgrades three things downstream:

1. **The [Allocation Model](./frameworks.md#framework-1--the-insurance-ai-allocation-model) gets an empirical denominator.** Its weakest input was always "value," estimated. Now it is measured.
2. **The [business case](./frameworks.md#framework-5--ai-business-case-calculator) gets a real before-state.** The Week 15 problem — *"capacity released is not cost removed"* — is much easier to argue when the baseline came from the client's own systems rather than your assumption.
3. **[Value realisation](./phase-4-transformation-operating-model.md#week-14--the-transformation-roadmap) gets an after-measurement that uses the same instrument as the before.** Same event log, same query, run twice. That is the strongest attribution argument available to a consultant, and it is exactly what a CFO asks for.

**The sharper strategic point:** process mining routinely shows the biggest win is not AI at all. Removing the approval loop that changes nothing is free and instant. **A consultant who opens by finding value that needs no AI is trusted with the AI decisions that follow** — and is immediately distinguishable from every vendor in the room.

### Concepts

Process mining · task mining · process discovery · conformance checking · bottleneck and rework analysis · process simulation · process digital twins · process orchestration · event log extraction from core systems.

### Decision intelligence — the natural sibling

The same week, because they answer adjacent questions. Process mining asks *what actually happens*; decision intelligence asks *what decision is being made, by whom, on what evidence, and how well*.

Insurance is a decision business: should we underwrite · at what price · with what coverage · should we refer · should we investigate · should we pay · should we renew. **Your [Deterministic Boundary](./phase-1-foundation-articulation.md#week-2--the-deterministic-boundary-written-down) is already a decision-intelligence thesis** — it asks which decisions a model may make. Decision intelligence supplies the discipline for modelling those decisions explicitly before deciding who makes them.

Concepts: decision modelling · decision automation vs augmentation · decision engines · prescriptive analytics · next-best-action · explainable decisioning · decision governance and decision rights.

**The framing that lands with an executive:** *"GenAI improved how fast we produce information. It did not improve the decisions the information was for. Which decisions in this process actually got better, and how would you know?"*

### Deliverable & drill

**Artifact.** A process-intelligence baseline for one insurance process, and a decision inventory for it — every decision point, its owner, its evidence, its current quality, and its boundary classification.

**Defense drill.** *"We don't have clean event logs, so process mining is impossible."* Three responses. The strongest reuses the [UC5 inversion](./phase-5-architecture-data-governance.md#week-17--data-for-ai): partial logs still expose rework and loops, and the gaps in the log are themselves a finding about the process.

**Time.** 9.5 hrs.

---

## Week 17A — Core Modernisation 2.0, Data Products & AI Economics

**Inserted into [Phase 5](./phase-5-architecture-data-governance.md), after Week 17 (data).**

### Core Modernisation 2.0 — the best fit to your actual CV

You already know PAS modernisation. The AI-era version asks a question almost nobody is asking well, and it is a genuinely good one:

> **Does AI reduce the business case for replacing legacy systems? Or can AI agents make legacy systems programmable?**

This matters commercially because core replacement is the largest, riskiest, most-often-failed programme in insurance IT. If AI changes that calculus even partially, it changes where a great deal of money goes. Positions to be able to argue, with three options and trade-offs:

| Position | The argument | Where it breaks |
|---|---|---|
| AI **weakens** the replacement case | Agents and APIs wrap the legacy core; you buy the capability without the migration risk | The data model underneath is still wrong; you have added a layer, not fixed a foundation |
| AI **strengthens** it | AI value depends on clean, accessible, event-emitting data the legacy core cannot provide | Overstates the dependency — plenty of AI value comes from documents the core never held |
| AI **changes its shape** | Not replace-or-keep, but strangle progressively, with AI generating the understanding, documentation, tests and mappings that made strangling too expensive before | Requires discipline most programmes lack; risk of an indefinite half-migrated state |

The third is usually right, and it is the one that connects to **AI for IT modernisation** (the plan's domain 14, folded in here rather than given its own domain): AI reading twenty-year-old code, generating documentation, extracting business rules, generating tests and supporting migration. Not your sale, but a capability that changes transformation economics — and you must be able to speak to it, because it is increasingly what determines whether a modernisation business case closes.

Pull [M29 Legacy Modernization & Integration](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-29-legacy-modernization-integration.md) — in the library, previously unpulled by this program.

### Data products & monetisation

[Week 17](./phase-5-architecture-data-governance.md#week-17--data-for-ai) covers data *for* AI. This covers data *as* the product — a business-model topic that most AI curricula miss entirely.

Concepts: data products with owners and SLAs · data monetisation · marketplaces · external and alternative data · partnerships and licensing · data-as-a-service · embedded analytics · ecosystems.

The worked example: an insurer's claims and property data, refined into **Commercial Property Risk Intelligence** and sold to brokers, banks, real-estate firms, investors and government. The strategic questions that make it real rather than a slide: who owns the data rights, what does the customer contract permit, does selling it compete with your own underwriting edge, and what happens to your loss ratio if competitors buy it too.

### AI economics & compute strategy

Extends [Week 15](./phase-4-transformation-operating-model.md#week-15--the-business-case-calculator) from cost accounting into architecture-shaping decisions: token economics · small vs. large model selection · **model routing** · GPU and cloud economics · AI FinOps · cost per transaction at scale.

The decision that makes it a product-strategy topic rather than an engineering one:

> *"A frontier model on every claim, or a small model on 90% with the frontier model reserved for exceptions?"*

That is a product decision — it sets accuracy, latency, cost and the escalation path simultaneously — and it belongs to you, not to the platform team.

### Deliverable & drill

**Artifact.** A core-modernisation position paper (three options, trade-offs, recommendation) plus a data-product concept with its rights and cannibalisation analysis.

**Defense drill.** *"We're three years into a £200m core replacement. Are you telling us to stop?"* Three responses. None of them is "yes" or "no" — the answer is what the AI layer changes about the remaining scope, and what it does not.

**Time.** 9.5 hrs.

---

## The five in-place extensions

| Host week | Extension |
|---|---|
| **[W13](./phase-4-transformation-operating-model.md#week-13--ai-operating-model-design)** Operating model | Add the **workforce and accountability layer**: human-in-the-loop vs human-on-the-loop, digital workers, decision rights, accountability models, workforce redesign. McKinsey's June 2026 framing of commercial and specialty underwriting moving to a **"machine-first, human-governed"** model belongs here — it is the sharpest available articulation of the target state, and it is an *accountability* claim, not a technology one. Verified; see [sources.md](./sources.md). |
| **[W15](./phase-4-transformation-operating-model.md#week-15--the-business-case-calculator)** Business case | Add model routing, small-vs-large selection and AI FinOps as levers that change the cost side, not just line items in it. |
| **[W19](./phase-6-frontier-agentic-ai-risk.md#week-19--agentic-insurance)** Agentic insurance | Add **digital identity and trust infrastructure** — verifiable credentials, consent management, zero-trust, machine and agent identity. The question that makes it concrete: *if an AI agent buys insurance for a customer, how does the insurer know the agent was authorised to act, and what happens to the contract if it was not?* That is a genuine unsolved problem sitting at the intersection of identity, security, regulation and contract law, and it is a strong POV seed. |
| **[W22](./phase-6-frontier-agentic-ai-risk.md#week-22--ai-native-products-and-the-new-risk-landscape)** AI-native products | Add **new business models and value pools** — insurance-as-a-service, risk-as-a-service, prevention-as-a-service, MGA-as-a-service, capacity-as-a-service, marketplaces, platform economics and network effects. The board-level question: **where do insurance value pools move, and which end are we on?** Ecosystem strategy (domain 20) merges here; it is the same topic. |
| **[W25](./phase-7-consolidation-gtm.md#week-25--go-to-market-the-offer-ladder-the-deck-the-povs)** GTM | Add an **AI vendor evaluation framework** — hyperscalers, foundation models, AI platforms, insurance platforms, InsurTechs; build vs. buy vs. partner. Criteria: capability, data rights, security, integration, cost, model flexibility, regulatory posture, scalability, **lock-in**, and insurance-specific IP. Immediately useful in RFPs. Pull [M19](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-19-insurtech-vendor-ecosystem.md) and [M38](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-38-ai-contracting-procurement-commercial.md). |

---

## What this does to the positioning

The source plan's closing insight is the most valuable thing in it, and it is right:

> *"I know AI" — millions will. "I know AI + insurance" — increasingly common. The target is: I understand how emerging technology changes the economics, products, processes, operating model and risk architecture of insurance, and I can translate that into an executable transformation.*

The additions that most serve that sentence are **process mining** (evidence about processes), **decision intelligence** (how decisions actually improve), **core modernisation 2.0** (the economics of the largest programme in insurance IT), and **business models** (where value pools move). Those four are why this addendum exists.

They also sharpen rather than dilute the existing thesis. The [Deterministic Boundary](./phase-1-foundation-articulation.md#week-2--the-deterministic-boundary-written-down) asks which decisions a model may make; decision intelligence asks how well those decisions are being made at all; process mining measures what actually happens around them. **Same argument, three altitudes** — and none of it requires a view on synthetic biology.

**← [Program home](./README.md)**
