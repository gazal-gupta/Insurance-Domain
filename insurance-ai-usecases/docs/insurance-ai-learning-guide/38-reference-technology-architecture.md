# Section 38 — The Reference Technology Architecture for an Insurance AI Product

**The blueprint layer · Thirty-eighth in the [build order](./README.md#build-order) · One diagram, three request paths, and the layer everyone builds last**

> **The guide has now specified every component separately** — retrieval in [§24](./24-rag-retrieval-product-design.md), tools in [§29](./29-tools-mcp-integration-layer.md), models in [§28](./28-how-the-model-works.md) and [§35](./35-model-families.md), evaluation in [§04](./04-ai-evaluation-quality-assurance.md), pipelines in [§37](./37-ai-ready-data-pipelines.md), governance in [§36](./36-model-risk-management.md). **This assembles them into one architecture and draws the boundary through it.**
>
> **The T-shape stopping condition:** deep enough when you can **draw the stack on a whiteboard, trace a request through it, and say which layer to build first and why.** Too deep when you are choosing between two vector databases.

**The measured gap this closes.** Against the thirty-seven sections before it:

| Term | Files, before this section |
|---|---:|
| `tech stack` · `technology stack` | **0** |
| `control plane` · `data plane` · `semantic layer` | **0** |
| `feature pipeline` · `embedding pipeline` | **0** |
| `reference architecture` | 1 — a pointer, in §13 |

[§13.4](./13-core-modernisation-platform-strategy.md#134-ai-platform-strategy) lists platform *components* and names the three most reference architectures omit. [§20.9](./20-tooling-and-the-steps-that-run-it.md#209-the-minimum-viable-stack) lists a nine-item minimum *tool* stack. **Neither draws the architecture, and neither traces a request through it.**

---

## Visual overview — the nine layers

```mermaid
flowchart TB
    subgraph CP["<b>CONTROL PLANE</b> — governs, does not serve"]
        direction LR
        G1["Model inventory<br/>&amp; tiering<br/><i>§36</i>"] --- G2["Boundary specs ·<br/>gold sets ·<br/>kill criteria<br/><i>§18</i>"] --- G3["Rights &amp;<br/>purpose register<br/><i>§23 · §37</i>"]
    end

    subgraph DP["<b>DATA PLANE</b> — serves every request"]
        direction TB
        L1["<b>1 · SOURCES &amp; INGEST</b><br/>PAS · claims · bordereaux · submissions · telematics"]
        L2["<b>2 · LANDING &amp; PLATFORM</b><br/>raw immutable · as-at · partitioned<br/><i>§37</i>"]
        L3["<b>3 · TRANSFORM &amp; SEMANTIC LAYER</b><br/>conformed · reconciled · defined once"]
        L4["<b>4 · FEATURE &amp; INDEX LAYER</b><br/>feature store · vector index · versioned"]
        L5["<b>5 · MODEL LAYER</b><br/>gateway → foundation models · registry → classical models<br/><i>§28 · §35</i>"]
        L6["<b>6 · ORCHESTRATION &amp; TOOLS</b><br/>workflows · agents · tool contracts · MCP<br/><i>§22 · §29</i>"]
        L7["<b>7 · DETERMINISTIC DECISION SERVICE</b><br/>authority · limits · eligibility · arithmetic · payment"]
        L8["<b>8 · EXPERIENCE</b><br/>workbench · assist · conversation · API"]
        L1 --> L2 --> L3 --> L4 --> L5 --> L6 --> L7 --> L8
    end

    OBS["<b>9 · EVALUATION &amp; OBSERVABILITY</b><br/>gold sets · harness in CI · traces · spans · drift<br/><i>cross-cutting — touches every layer</i>"]

    CP -.->|"constrains"| DP
    OBS -.->|"measures"| DP

    style CP fill:#1e3a5f,color:#fff,stroke-width:2px
    style L7 fill:#78350f,color:#fff,stroke-width:3px
    style OBS fill:#14532d,color:#fff,stroke-width:2px
```

> **Two things about this diagram are the whole point.**
>
> **Layer 7 is a peer of the model layer, not a wrapper around it.** The deterministic decision service is where authority, limits, eligibility and arithmetic live, and **it is the single component most reference architectures omit** — which is how a diagram ends up implying the model decides.
>
> **Layer 9 is drawn across everything, not at the bottom.** Evaluation and observability are not a stage; they touch ingest, retrieval, model, agent and decision. Drawing them as a layer at the bottom of a stack is the visual form of building them last.

---

## 38.1 The nine layers, and what breaks without each

| # | Layer | What it does | What breaks without it |
|---|---|---|---|
| **1** | **Sources &amp; ingest** | Batch, CDC, event, file drop | Nothing arrives. Freshness is bounded here ([§37.2](./37-ai-ready-data-pipelines.md#372-pipeline-shapes-and-the-cadence-you-do-not-control)) |
| **2** | **Landing &amp; platform** | Raw, immutable, as-at, partitioned | **No replay.** Decisions cannot be reproduced; the validator has no answer |
| **3** | **Transform &amp; semantic layer** | Conform, reconcile, **define each term once** | Three teams compute "gross written premium" three ways and defend all three |
| **4** | **Feature &amp; index layer** | Feature store; vector index with effective dates | Training/serving skew; and [version certainty](./24-rag-retrieval-product-design.md#245-version-certainty--the-insurance-specific-failure) becomes impossible |
| **5** | **Model layer** | **Gateway** to foundation models; **registry** for classical models | Provider lock-in, no cost attribution, no fallback, and no idea which version decided what |
| **6** | **Orchestration &amp; tools** | Workflows, agents, tool contracts | Logic scattered across prompts; no trace to debug ([§22.2.1](./22-agentic-ai-product-management.md#2221-the-five-patterns-below-agent-and-the-loop-inside-it)) |
| **7** | **Deterministic decision service** | Authority, limits, eligibility, arithmetic, payment | **The boundary has nowhere to live.** Rules end up in prompts, which are requests |
| **8** | **Experience** | Workbench, assist, conversation, API | It works and nobody uses it ([§03](./03-trust-adoption-fear-barrier.md)) |
| **9** | **Evaluation &amp; observability** | Gold sets, harness in CI, traces, drift | You cannot change anything safely, and you cannot prove anything |

### 38.1.1 The semantic layer, and why insurance needs it more than most

Layer 3 carries an unglamorous component that saves more arguments than any other: **one definition per business term, computed in one place.**

Insurance is unusually exposed here because its core terms are genuinely ambiguous. *Written premium* — gross or net, of what? *Claim count* — notifications, or claims with payments, or open claims? *Exposure* — bound, or incepted, or as-reported ([§37.2](./37-ai-ready-data-pipelines.md#372-pipeline-shapes-and-the-cadence-you-do-not-control))? **Each has two or three legitimate answers, and a model asked to compute one will pick whichever the prompt implies.**

> **So the semantic layer is a boundary control, not a convenience.** If *loss ratio* is defined once in code and served from there, the model cannot compute a different one. **If it is not, the arithmetic is being done somewhere the boundary does not reach** — and [§28.2](./28-how-the-model-works.md#282-tokens--the-unit-you-are-billed-in-and-the-unit-that-breaks-your-document) says that place must never be the model.

---

## 38.2 The two planes

| | **Control plane** | **Data plane** |
|---|---|---|
| Answers | *What is permitted, and what is on record?* | *What happens when a request arrives?* |
| Holds | Model inventory and tiering · boundary specs · gold sets · kill criteria · rights and purpose register · access grants | Pipelines, indexes, models, agents, decision services, interfaces |
| Changes | Through governance | Through deployment |
| Read by | Validators, auditors, the DPO, the board | Every transaction |

**They must be connected, not merely adjacent.** The control plane is worthless if it is a set of documents nobody's runtime consults. Three connections make it real:

| Connection | What it means in practice |
|---|---|
| **Tier drives controls** | A Tier 1 model ([§36.5](./36-model-risk-management.md#365-tiering-by-materiality)) cannot deploy without a passing gold-set run — enforced in the pipeline, not remembered |
| **Purpose drives access** | Access is granted against a registered purpose ([§37.6](./37-ai-ready-data-pipelines.md#376-accessibility--and-the-tension-it-has-with-375)), checked at query time |
| **Kill criteria drive alerts** | The thresholds in the recovery plan are the thresholds in monitoring — **the same numbers, in one place** |

> **This is [§18's document plane and runtime plane](./18-ai-product-process-documentation.md#181-the-stage-model), promoted to architecture.** The test of whether your control plane is real: *change a kill threshold in the document and see whether an alert changes.* If it does not, you have two systems and one of them is fiction.

---

## 38.3 Three request paths through one architecture

**The same stack serves three very different flows.** Being able to trace each is what makes the diagram useful rather than decorative.

### Path A — classical prediction *(fraud score at notification)*

```text
1 event → 3 conformed → 4 features → 5 registry model → 7 decision service → 8 queue
```
**No model layer LLM, no orchestration, no retrieval.** Milliseconds, deterministic given the features, and fully explainable. **Layer 7 turns a score into a referral** — the model never routes anything itself.

### Path B — retrieval *(coverage question on a wording)*

```text
8 question → 6 orchestrator → 4 index (effective-date filtered) → 5 gateway → LLM
          → 7 confidence gate → 8 answer with citation
```
**Two things carry the risk.** The **effective-date filter at layer 4** is what makes the citation trustworthy ([§24.5](./24-rag-retrieval-product-design.md#245-version-certainty--the-insurance-specific-failure)). The **confidence gate at layer 7** is what produces abstention instead of a confident wrong answer.

### Path C — agentic *(claims settlement, [§27](./27-end-to-end-agentic-claims.md))*

```text
8 notification → 6 agent loop {5 model ↔ 6 tools → 3/4 data, 29 external systems}
              → 7 authority check · limits · arithmetic
              → 7 PAYMENT (code only) | 8 human queue
```
**The loop lives entirely in layer 6**, and every hop is traced at layer 9. **Layer 7 appears twice and the second appearance is the one that matters** — the payment. The agent proposes a settlement; **code releases the money** ([§27.2.2](./27-end-to-end-agentic-claims.md#2722-the-autonomy-ladder-for-a-claim)).

> ### The finding
>
> **All three paths converge on layer 7 before anything leaves the building** — and that is the architecture drawing of *the model proposes, code disposes.*
>
> An architecture where any path reaches layer 8 without passing through layer 7 **has no boundary**, whatever the governance documents say. **This is a five-minute architecture review**: trace every path to the exit and check what it passes through on the way.

---

## 38.4 What most reference architectures omit

Four components, all insurance-relevant, all routinely absent from vendor diagrams:

| Missing | Why it matters |
|---|---|
| **The deterministic decision service (layer 7)** | Without it the boundary is a prompt. **Its absence is the single most common architectural defect in this domain** |
| **The effective-date filter** | Retrieval that ranks by similarity will return a superseded wording with a real citation ([§24.5](./24-rag-retrieval-product-design.md#245-version-certainty--the-insurance-specific-failure)) |
| **The trace store as a classified data asset** | It holds claim details and correspondence. It is a personal-data processor bought as a debugging tool ([§37.5](./37-ai-ready-data-pipelines.md#375-security--and-the-property-nobody-applies-to-embeddings)) |
| **The supply-chain register** | Which fourth parties sit behind layer 5, and which can change without notice ([§13.5.2](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see)) |

**And two components that are present but drawn in the wrong place:**

- **Evaluation drawn as a layer at the bottom** rather than across everything. It touches ingest quality, retrieval, generation, agent trajectory and decision outcome — five different places, one discipline.
- **The gateway drawn as a proxy** rather than as a control point. It is where provider abstraction, cost attribution, rate-limit handling, fallback **and the model-version stamp** all live — and that last one is what makes [§36's](./36-model-risk-management.md#364-the-model-inventory-and-why-genai-breaks-it) inventory honest.

---

## 38.5 Build, buy or neither, by layer

*Applying [§20.4's](./20-tooling-and-the-steps-that-run-it.md#204-build-buy-or-neither--the-decision-rule) rule layer by layer. The pattern: **buy the commodity, build the boundary.***

| Layer | Default | Why |
|---|---|---|
| 1 Ingest | **Buy** | Connectors are commodity |
| 2 Platform | **Buy** | Storage and compute are commodity |
| 3 Transform &amp; semantic | **Build the definitions**, buy the tooling | The definitions *are* your business language |
| 4 Feature &amp; index | **Buy** the store, **build** the effective-date model | The insurance-specific part is the versioning |
| 5 Model | **Buy** models, **build or buy the gateway** | Never let the gateway be the model vendor's — that is the abstraction |
| 6 Orchestration | **Buy** the framework, **build** the tool contracts | Contracts encode your entitlement and authority |
| **7 Decision service** | **BUILD. Always.** | It is the boundary, it is your regulatory position, and **it is the one thing a vendor cannot own for you** |
| 8 Experience | Buy the shell, build the workflow | The workflow fit decides adoption |
| 9 Evaluation | **Build the gold set**, buy the harness | The gold set is SME time crystallised ([§20.3](./20-tooling-and-the-steps-that-run-it.md#203-the-two-that-matter-more-than-the-rest)) |

> **Two rows are non-negotiable and both are about ownership rather than capability.** **Layer 7** because a bought decision service is a bought regulatory position, and **layer 9's gold set** because a gold set inside a vendor's platform is your most expensive asset in someone else's format.

---

## 38.6 The minimum viable architecture

**You do not need nine layers to ship a first product.** For a document-shaped product with a human reviewer:

| Layer | Minimum |
|---|---|
| 1–2 | A folder of documents, versioned, with an effective date in the filename or metadata |
| 3 | Skip — no conformed warehouse needed |
| 4 | One index, with the effective date as a filter field |
| 5 | One provider **behind a thin gateway you wrote** — under 200 lines, and it stamps the model version |
| 6 | A script. **Not an agent** ([§22.2](./22-agentic-ai-product-management.md#222-the-agent-or-not-decision)) |
| 7 | **A validation module.** Schema, ranges, thresholds, and the confidence gate — this is not optional at any scale |
| 8 | A review queue |
| 9 | **A gold set in the repo and a harness in CI** ([§20.9](./20-tooling-and-the-steps-that-run-it.md#209-the-minimum-viable-stack)) |

**Layers 7 and 9 survive the cut. Everything else is negotiable.** That is the same conclusion §20 reached from the tooling direction and §18 reached from the documentation direction — **the boundary and the evidence are the two things that are never right-sized away.**

---

## 38.7 The build sequence, and why most teams invert it

**Observed order:** model layer → experience → orchestration → data → decision service → evaluation.

**The order that works:**

| Order | Layer | Why here |
|---|---|---|
| **1** | **9 — Evaluation** | ⚠️ **First, not last.** It is what lets you change every other layer safely |
| **2** | **7 — Decision service** | Establishes the boundary before anything can leak past it |
| **3** | 4 — Index or features | The narrow slice the first product needs |
| **4** | 5 — Model, behind a gateway | The gateway on day one, or it never gets retrofitted |
| **5** | 8 — Experience | Adoption is a delivery metric ([§31.6](./31-the-engagement-scoping-to-exit.md#316-adoption-value-and-expansion)) |
| **6** | 2–3 — Platform and semantic layer | Build when the second product needs the same data |
| **7** | 6 — Orchestration | When the path genuinely varies, and not before |

> ### The finding
>
> **Building the evaluation layer last means every earlier change was unmeasured, and the product arrives at its launch gate with no evidence** — which is [§27.4.2's](./27-end-to-end-agentic-claims.md#2742-three-scheduling-decisions-that-decide-the-outcome) slipped gate, arriving through the architecture instead of the plan.
>
> **The inversion is not ignorance. It is incentive:** the model layer demos and the evaluation layer does not. **A stakeholder who has seen a demo funds a demo**, and the first thing built is whatever gets funded — which is why the sequencing argument has to be made in week one, before the first demo sets the expectation.

---

## 38.8 The boundary drawn through the architecture

| Layer | May **propose** | Only code / a named human may **decide** |
|---|---|---|
| 3 Semantic | Suggest a definition | **The definition, computed once in code** |
| 4 Index | Return candidates | **Which version is in force — a filter, not a ranking** |
| 5 Model | Extract, summarise, reason, draft | Nothing that leaves the building |
| 6 Orchestration | Choose the path, choose among available tools | **Which tools exist, and their scope** ([§29.8](./29-tools-mcp-integration-layer.md#298-the-boundary-applied-to-tools)) |
| **7 Decision** | **Nothing** | **Authority · limits · eligibility · arithmetic · payment** |
| 8 Experience | Draft what a user sees | Whether it is sent, on anything consequential |
| 9 Evaluation | Score, judge, cluster failures | **The threshold, and whether the gate opens** |

> **The rule, in architecture form:** ***every path to the outside passes through layer 7.*** If one does not, the boundary is documentation.

---

## 38.9 Metrics

| Metric | Why |
|---|---|
| **Paths reaching layer 8 without traversing layer 7** | Should be zero. **The architecture's single most important number** |
| **Transactions with a model version stamped** | Should be 100%, and it is a gateway property |
| Second-business-unit test ([§13.4](./13-core-modernisation-platform-strategy.md#134-ai-platform-strategy)) | Can another team build on this without rebuilding? |
| **Terms defined in the semantic layer vs computed ad hoc** | Predicts how many definition arguments you will have |
| Gold-set coverage by layer | Which layers are actually evaluated, not just the last one |
| **Provider concentration behind layer 5** | The [fourth-party](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see) exposure §36's board sentence needs |
| Replay capability, exercised | [§37.10](./37-ai-ready-data-pipelines.md#3710-metrics) — belief until tested |

---

## 38.10 Failure modes

| # | Failure | Cost |
|---|---|---|
| 1 | **No layer 7** | The boundary lives in prompts, which are requests |
| 2 | **A path from 6 straight to 8** | Something consequential left the building unchecked |
| 3 | **Evaluation built last** | Every prior change unmeasured; no evidence at the gate |
| 4 | **Gateway is the model vendor's** | The abstraction is owned by the thing it abstracts |
| 5 | **No semantic layer** | Arithmetic happens where the boundary does not reach |
| 6 | **Similarity used instead of an effective-date filter** | A real citation to a superseded wording |
| 7 | **Trace store unclassified** | Personal data in infrastructure bought as a debugging tool |
| 8 | **Orchestration built before the path varies** | An agent where a script would have been auditable and cheaper |
| 9 | **Control plane is documents only** | Governance that no runtime consults |
| 10 | **Nine layers built before one product ships** | 18 months, no value, and a new sponsor |

---

## 38.11 Consulting lens

**Five questions that assess an AI architecture in one meeting:**

1. *"Trace a request from arrival to the customer, and tell me what it passes through."* — **lead with this.** It finds a missing layer 7 in about four minutes.
2. *"Where is the authority limit enforced — code or prompt?"*
3. *"Which layer did you build first?"* — the answer predicts whether evidence exists.
4. *"Who owns the gateway?"*
5. *"How many places compute loss ratio?"*

### Three ranked options — an insurer with a working pilot and no layer 7

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Insert the decision service before scaling.** Move every threshold, limit and arithmetic step out of prompts into a validation module the pilot calls. **Usually days, not weeks**, because the rules already exist — they are just in the wrong place | **Strongest.** Cheap, fast, and it converts a demo into something a validator can look at. Requires pausing the ramp briefly |
| **2** | **Cap the exposure while you build it.** Lower the automated scope so the unguarded band is small, then insert layer 7 behind it | Keeps momentum and concedes the product is running without the control it needs |
| **3** | ⚠️ **Ship and record what is accepted** — the boundary is in prompts, and prompts are requests. In writing, signed by the sponsor | Sometimes the only available option. **The written acceptance is the entire value of this answer** |

---

## 38.12 Defense drills

### Drill 1 — the enterprise architect

> *"Our vendor's reference architecture has six layers and yours has nine. Why the extra complexity?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Two of the three extras aren't complexity, they're the regulatory position."** The deterministic decision service is where authority and arithmetic live — **a vendor diagram omits it because a vendor cannot sell it to you.** And evaluation is drawn across everything rather than at the bottom, because it touches five layers. **Then trace a request through their six and ask what it passes through before it reaches the customer** | **Strongest.** It explains the difference structurally, and the trace exercise makes the point better than the argument does |
| **2** | **Name the omission list.** Decision service, effective-date filter, classified trace store, supply-chain register — **all four insurance-relevant, all four absent from most vendor diagrams** | Concrete and checkable against their actual diagram |
| **3** | **Concede the count.** Nine layers is not a build plan — [§38.6](#386-the-minimum-viable-architecture) ships on four. **The diagram is a checklist, not a shopping list** | Defuses the complexity objection honestly; loses the chance to make the boundary point |

### Drill 2 — the delivery lead

> *"You want us to build the evaluation harness before the product? That's backwards."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"It's the layer that lets you change every other one safely."** Without it, every model swap, prompt change and index rebuild is unmeasured, and the launch gate arrives with no evidence — **which is where the schedule actually slips.** It is a gold set and one command in CI; days, not a quarter | **Strongest.** It reframes from sequencing preference to schedule risk, and it makes the ask small |
| **2** | **Name the incentive honestly.** The model layer demos and evaluation does not, so evaluation gets funded last. **Saying that out loud is usually what changes the order** | Effective and slightly confrontational; works with a lead who is candid |
| **3** | **Split it.** Build the gold set now — it needs SME time booked anyway ([§27.4](./27-end-to-end-agentic-claims.md#274-when--the-plan-with-dates)) — and wire the harness during build | Pragmatic compromise that captures most of the benefit, because the SME booking is the real critical path |

### Drill 3 — the CFO

> *"How much of this stack do we actually have to own?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Two layers, and they're cheap."** The decision service, because a bought one is a bought regulatory position — and the gold set, because it is your SME time crystallised and **you will not get it back out of a vendor's platform.** Buy storage, compute, models and frameworks; they are commodity and getting cheaper | **Strongest.** It answers in the CFO's terms, it is a short list, and both items are defensible on ownership rather than on cost |
| **2** | **Give the layer-by-layer table** ([§38.5](#385-build-buy-or-neither-by-layer)) with the pattern named: *buy the commodity, build the boundary* | Complete and more than was asked for; good as a follow-up document |
| **3** | ⚠️ **Price the alternative.** What it costs to change providers with, and without, a gateway you own — the [§13.5.3](./13-core-modernisation-platform-strategy.md#1353-bundled-or-best-of-breed--the-comparison-as-normally-run-and-the-three-lines-it-omits) comparison at architecture level | Lands well with a CFO who has been through a renewal; needs real numbers to be credible |

---

## Exit checklist — Section 38

- [ ] I can draw the nine layers from memory and say what breaks without each. **(L1/L3)**
- [ ] I can explain why layer 7 is a peer of the model layer, not a wrapper. **(L4 — the section's core)**
- [ ] I can trace all three request paths and show they converge on layer 7. **(L4)**
- [ ] I can name the four components most reference architectures omit. **(L3/L4)**
- [ ] I can explain why the semantic layer is a boundary control. **(L4)**
- [ ] I can distinguish control plane from data plane, and name the three connections that make the control plane real. **(L3/L4)**
- [ ] I can say which two layers must be built and why it is about ownership. **(L4)**
- [ ] I can give the minimum viable architecture and say which layers survive the cut. **(L3)**
- [ ] I can argue the build sequence and name the incentive that inverts it. **(L4)**
- [ ] I can run the five-minute review: does every path to the outside pass through layer 7? **(L4)**

---

## 38.13 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The nine-layer decomposition | **Position** — a constructed architecture | Assembled from this guide's own sections. **Layer counts differ across published architectures; the decomposition is a teaching structure, not a standard** |
| 2 | **The deterministic decision service is the most commonly omitted component** | **Position**, and the section's central claim | Consistent with [§13.4's](./13-core-modernisation-platform-strategy.md#134-ai-platform-strategy) finding that deterministic engines are treated as legacy. **Vendor architectures were not read at source** — egress-blocked — so this is argued from the pattern, not from a survey |
| 3 | Control plane / data plane split | **Position** | A borrowed infrastructure distinction applied to AI governance; consistent with [§18's](./18-ai-product-process-documentation.md#181-the-stage-model) document/runtime planes |
| 4 | The three request paths | **Position** — worked from the guide's own products | Path C is [§27](./27-end-to-end-agentic-claims.md) traced through the stack. Internally consistent rather than externally sourced |
| 5 | Build/buy defaults per layer | **Position** | Follows [§20.4's](./20-tooling-and-the-steps-that-run-it.md#204-build-buy-or-neither--the-decision-rule) rule. **The two non-negotiables are argued on ownership, which is a judgement** |
| 6 | The minimum viable architecture | **Position** | Consistent with [§20.9](./20-tooling-and-the-steps-that-run-it.md#209-the-minimum-viable-stack). "Under 200 lines" for a gateway is **illustrative** |
| 7 | The build sequence, and evaluation-last as the common inversion | **Position**, and the most useful claim here | **Prevalence not measured.** The incentive explanation — demos get funded — is an argument |
| 8 | Insurance terms having multiple legitimate definitions | **B/Position** | Written premium, claim count and exposure genuinely admit several correct readings; the *consequence* for the boundary is the argued part |

---

## 38.14 Further reading

| Where | What it adds |
|---|---|
| [Section 37](./37-ai-ready-data-pipelines.md) | Layers 1–4, in operational detail |
| [Section 13 §13.4](./13-core-modernisation-platform-strategy.md#134-ai-platform-strategy) | Platform components and the three omissions |
| [Section 20 §20.9](./20-tooling-and-the-steps-that-run-it.md#209-the-minimum-viable-stack) | The nine-item tool stack this architecture runs on |
| [Section 29](./29-tools-mcp-integration-layer.md) | Layer 6's tool contracts and the protocol question |
| [Section 27](./27-end-to-end-agentic-claims.md) | Path C, worked as a whole product |
| [Section 36](./36-model-risk-management.md) | What the control plane exists to satisfy |
| [Section 04](./04-ai-evaluation-quality-assurance.md) | Layer 9, in full |
| [Module 28 — Enterprise &amp; Solution Architecture](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-28-enterprise-solution-architecture.md) | NFRs and the architecture discipline |
| [Appendix L — Reference Architecture Patterns](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-l-reference-architecture-patterns.md) | Seven reusable patterns, with a selection guide |

---

*Nothing here is architecture, security or regulatory advice. Layer choices carry compliance consequences; confirm against your own control framework before building.*

→ Next: **[Section 39 — Emerging Technology Convergence &amp; the Sustainability Line](./39-emerging-tech-and-sustainability.md)**
← Back to **[Learning Guide home](./README.md)**
