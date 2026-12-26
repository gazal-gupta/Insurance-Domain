# Section 58 — The 8-Skill AI PM Stack, Audited and Refined for Insurance

**The skills layer · Fifty-eighth in the [build order](./README.md#build-order) · A widely shared roadmap of eight AI PM skills, checked against this guide, refined where it is thin for an insurance AI leader, and given a process flow for each skill**

> **The roadmap.** An infographic titled *"How to become an AI PM in 2027 — the 8-skill AI PM stack"* (branded *The Product Compass*, attributed on the image to Rohan Varma) stacks eight skills in three tiers. **Foundation:** 1 product sense and AI UX, 2 model intuition. **Build:** 3 prompting, context engineering and RAG, 4 AI prototyping, 5 agentic thinking. **Prove and scale:** 6 AI evals, 7 inference cost and reliability, 8 AI product strategy. It is a good map. It was written for AI product managers in general, and **an insurance AI leader needs three things it leaves out and two things it puts in the wrong place.**
>
> **The T-shape stopping condition:** deep enough that you can **place yourself on all eight skills from evidence you can show, explain where the stack under-weights insurance, and run the process flow for any skill on a real insurance problem** — in front of a hiring manager or a CXO. Too deep when you are re-deriving a skill this guide already teaches in full; follow the link instead.

**The measured gap this closes.** Against the fifty-seven sections before it:

| Term | Files that contain it, before this section |
|---|---:|
| `model intuition` · `jagged` frontier · `capability frontier` | **0 · 0 · 0** |
| `AI UX` | 1 — a ten-row topic table in §06.6 |
| `vibe coding` · `prototyp…` | **0** · 5 (§30 covers building with coding agents, not prototyping as a discovery instrument) |
| `error budget` · `p99` · `fallback model` · `semantic cach…` | **0 each** |
| `prompt caching` · `timeout` · `uptime` | 1 · 2 · 1 |
| A skills framework that maps an AI PM's development onto the guide | **none** — the curriculum schedules *sections*, not *skills* |

**Where the depth lands.** Four of the eight skills are already taught in depth and get a **process flow and a skill card** here, with links. Four are thin, and get new depth: **product sense and AI UX** and **model intuition** in [§59](./59-ai-ux-and-model-intuition.md); **AI prototyping** and **inference cost and reliability** in [§60](./60-ai-prototyping-cost-and-reliability.md).

---

## Visual overview — the stack as shared, and the stack refined for insurance

```mermaid
flowchart BT
    subgraph ORIG["As shared"]
        direction BT
        O1["1 Product sense and AI UX"] --> O2["2 Model intuition"]
        O2 --> O3["3 Prompting, context, RAG"]
        O3 --> O4["4 AI prototyping"]
        O4 --> O5["5 Agentic thinking"]
        O5 --> O6["6 AI evals"]
        O6 --> O7["7 Inference cost and reliability"]
        O7 --> O8["8 AI product strategy"]
    end
    subgraph REF["Refined for an insurance AI leader"]
        direction BT
        R0["0 Insurance economics and data<br/><i>added</i>"] --> R1["1 Product sense and AI UX"]
        R1 --> R2["2 Model intuition"]
        R2 --> R3["3 Context engineering and RAG"]
        R3 --> R4["4 AI prototyping"]
        R4 --> R5["5 Agentic and workflow thinking"]
        R5 --> R7["7 Cost and reliability<br/><i>a design input, not a late skill</i>"]
        R7 --> R9["9 Boundary, governance and adoption<br/><i>added</i>"]
        R9 --> R8["8 Strategy and value<br/><i>with the kill list and holdouts</i>"]
        R6["6 Evals<br/><i>moved: the spine from day one</i>"] -.-> R1
        R6 -.-> R3
        R6 -.-> R4
        R6 -.-> R5
        R6 -.-> R8
    end

    style R0 fill:#7c2d12,color:#fff
    style R9 fill:#7c2d12,color:#fff
    style R6 fill:#14532d,color:#fff
    style R7 fill:#1e3a5f,color:#fff
```

> **Orange: added. Green: moved from a late tier to a spine that runs through every other skill. Navy: kept, but moved earlier as a design input.**
>
> ***The one sentence to take from the section: in insurance, the skill that decides whether any of the other eight reach production is the one the stack does not name — drawing and defending the line between what the model may propose and what only code or a person may decide.***

---

## 58.1 What the roadmap gets right

| What it does | Why it is right | Where this guide agrees |
|---|---|---|
| **Puts product sense first** | Most AI product failures are "built the wrong thing", not "built it badly" | [§06.1](./06-ai-product-management.md#61-discovery--starting-from-the-job-not-the-technology), [§46](./46-choosing-the-pattern.md) |
| **Names model intuition as a foundation** | A PM who cannot predict where a model will fail cannot scope, price or test | [§28](./28-how-the-model-works.md), [§59](./59-ai-ux-and-model-intuition.md) |
| **Treats context engineering as a build skill, not prompt tricks** | "Why did the AI give the wrong answer?" is usually a context problem | [§17.1](./17-ai-product-craft-what-changed.md#171-context-engineering--what-replaced-prompt-engineering), [§24](./24-rag-retrieval-product-design.md) |
| **Makes prototyping a PM skill** | Coding agents moved the cost of a working prototype from weeks to days | [§30](./30-the-pm-build-stack.md), [§60](./60-ai-prototyping-cost-and-reliability.md) |
| **Puts evals, cost and reliability in "prove and scale"** | Most AI demos fail on exactly these three | [§04](./04-ai-evaluation-quality-assurance.md), [§10](./10-ai-economics-value-realisation.md) |
| **Ends at strategy** | Technical choices only matter through business outcomes | [§02](./02-ai-product-strategy.md) |

---

## 58.2 Seven refinements for an insurance AI leader

*Each refinement is an argued position (grade D), offered with the reason and the evidence the guide holds for it.*

| # | Refinement | Why, in insurance | The cost of not making it |
|---|---|---|---|
| **R1** | **Add skill 0 — insurance economics and data** | A loss-ratio point is worth several expense-ratio points ([§01.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide)); the data model decides what any AI can read ([§47](./47-the-insurance-data-model.md)) | Products that save hours and leave indemnity untouched — the [§27](./27-end-to-end-agentic-claims.md) 4.8% drift |
| **R2** | **Move evals from tier 3 to a spine that starts on day one** | The gold set is written **before** the prototype, from the decision the product supports; it is how prototyping, context and agents are judged | A prototype that "works" in a demo and has no evidence it works on the 30% that matters ([§30.7](./30-the-pm-build-stack.md#307-the-demo-to-production-cliff--quantified)) |
| **R3** | **Make cost and reliability a design input** | Context length, model choice and number of calls are set in skills 3–5; changing them later is a rebuild | A product that passes evaluation and fails the CFO or the storm-day surge |
| **R4** | **Add skill 9 — the boundary, governance and adoption** | Insurance decisions are audited, disputed and regulated; most stalled pilots are blocked on accountability, not accuracy ([§03](./03-trust-adoption-fear-barrier.md), [§36](./36-model-risk-management.md)) | Products that work and never go live |
| **R5** | **Rename skill 5 "agentic and workflow thinking"** | The first question is whether it should be an agent at all ([§22.2](./22-agentic-ai-product-management.md#222-the-agent-or-not-decision)); most insurance flows are workflows with a model at named steps | An agent where a rules engine would have been cheaper, safer and auditable |
| **R6** | **Put the kill list and the holdout inside strategy** | Strategy that only adds is a backlog; value without a control group is a claim ([§02.4](./02-ai-product-strategy.md#24-the-kill-list-as-a-deliverable), [§10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it)) | A portfolio nobody can defend to the CFO |
| **R7** | **Read "AI UX" as "making the boundary visible"** | The review screen is where oversight is real or theatre ([§06.6](./06-ai-product-management.md#66-expansion--ai-ux--human-ai-interaction-design)) | Eight-second approvals presented as human oversight |

> **What the refinements are not.** They do not say the roadmap is wrong; they say it is general. The eight skills remain the spine of an AI PM's development. An insurance AI leader needs them **plus** the economics underneath and the governance around them — the two layers where insurance differs most from software.

---

## 58.3 The skill map — where each skill is taught, and how deep

*Depth measured as the guide stood before §58–60. "Deep" means a full section with an instrument, drills and an exit checklist.*

| Skill | Depth in the guide | Where | New depth added |
|---|:-:|---|---|
| **0 · Insurance economics and data** *(added)* | Deep | [§01](./01-insurance-economics.md), [§21](./21-life-health-economics.md), [§47](./47-the-insurance-data-model.md), [§48](./48-ontology-knowledge-graphs-and-data-standards.md) | — |
| **1 · Product sense and AI UX** | Product sense deep; **AI UX thin** (one table) | [§06](./06-ai-product-management.md), [§46](./46-choosing-the-pattern.md), [§03](./03-trust-adoption-fear-barrier.md) | **[§59.1–59.4](./59-ai-ux-and-model-intuition.md)** — the AI UX pattern library, the design flow, error-first testing, trust calibration |
| **2 · Model intuition** | Mechanics deep; **intuition as a practice absent** | [§28](./28-how-the-model-works.md), [§35](./35-model-families.md), [§51](./51-insurance-specific-models-build-adapt-or-buy.md) | **[§59.5–59.8](./59-ai-ux-and-model-intuition.md)** — the capability map, the jagged frontier, the 60-minute model probe |
| **3 · Prompting, context engineering and RAG** | Deep | [§17](./17-ai-product-craft-what-changed.md), [§24](./24-rag-retrieval-product-design.md), [§28.10](./28-how-the-model-works.md#2810-prompting-as-specification--the-four-techniques-and-what-each-costs) | Process flow below (§58.4) |
| **4 · AI prototyping** | Building with agents deep; **prototyping as discovery thin** | [§30](./30-the-pm-build-stack.md), [§43 ex. 11](./43-the-practice-set.md#432-the-exercise-map) | **[§60.1–60.5](./60-ai-prototyping-cost-and-reliability.md)** — the prototype ladder, the question each prototype answers, the insurance data rules |
| **5 · Agentic and workflow thinking** | Deep | [§22](./22-agentic-ai-product-management.md), [§29](./29-tools-mcp-integration-layer.md), [§27](./27-end-to-end-agentic-claims.md) | Process flow below (§58.5) |
| **6 · AI evals** | Deep | [§04](./04-ai-evaluation-quality-assurance.md), [§57.4](./57-best-practice-simple-to-advanced.md#574-group-c--assurance) | Process flow below (§58.6) |
| **7 · Inference cost and reliability** | **Cost** deep; **reliability absent** | [§10.3](./10-ai-economics-value-realisation.md#103-compute-strategy-and-ai-finops), [§22.4](./22-agentic-ai-product-management.md#224-trajectory-economics--where-escalating-cost-actually-comes-from) | **[§60.6–60.12](./60-ai-prototyping-cost-and-reliability.md)** — the unit cost model, SLOs and error budgets, retries, fallback chains, degradation — with evidence from this repository |
| **8 · AI product strategy** | Deep | [§02](./02-ai-product-strategy.md), [§13](./13-core-modernisation-platform-strategy.md), [§57](./57-best-practice-simple-to-advanced.md) | Process flow below (§58.7) |
| **9 · Boundary, governance and adoption** *(added)* | Deep | [§19](./19-regulatory-requirements-by-region.md), [§36](./36-model-risk-management.md), [§03](./03-trust-adoption-fear-barrier.md), [§09](./09-ai-transformation.md) | — |

---

## 58.4 Skill 3 — Prompting, context engineering and RAG: *"why the AI gives the wrong answer"*

**What it is, simply.** A model answers from what it was given. *Prompting* is how you ask; *context engineering* is deciding what the model sees — instructions, retrieved documents, the case record, examples, tool results; *RAG* is fetching the right passages from a corpus at the moment of the question.

**The process flow — diagnose a wrong answer before changing anything.** The single most valuable habit in this skill is refusing to "fix the prompt" until you know which layer failed.

```mermaid
flowchart TB
    W(["A wrong answer"]) --> Q1{"Was the right<br/>passage retrieved?<br/>check recall@k"}
    Q1 -->|no| F1["Retrieval failure:<br/>chunking, metadata,<br/>hybrid search, version filter<br/>24.2–24.5"]
    Q1 -->|yes| Q2{"Did it reach<br/>the model's context?<br/>check the trace"}
    Q2 -->|no| F2["Context assembly failure:<br/>truncation, ordering,<br/>too much context<br/>17.1"]
    Q2 -->|yes| Q3{"Was the instruction<br/>clear and testable?"}
    Q3 -->|no| F3["Specification failure:<br/>rewrite as a spec<br/>with examples<br/>28.10"]
    Q3 -->|yes| Q4{"Should the model<br/>have abstained?"}
    Q4 -->|yes| F4["Abstention failure:<br/>design the 'I can't tell'<br/>path<br/>24.4"]
    Q4 -->|no| F5["Model limit:<br/>change model, add a step,<br/>or move it to code<br/>59.5"]
    F1 --> T["Add the case to the<br/>gold set, then fix"]
    F2 --> T
    F3 --> T
    F4 --> T
    F5 --> T

    style T fill:#14532d,color:#fff
```

| Level | What good looks like |
|---|---|
| **L1** | Writes clear prompts; knows a prompt is a specification |
| **L2** | Builds context deliberately — instructions, case record, retrieved clauses — and reads traces |
| **L3** | Designs retrieval with metadata and version filters; measures recall separately from answer quality ([§24.7](./24-rag-retrieval-product-design.md#247-evaluating-retrieval-separately-from-generation)) |
| **L4** | Runs the diagnostic above on any failure; owns the context budget as a cost and a quality lever |

**Insurance example.** A coverage assistant says escape-of-water damage is covered. The clause is in the corpus — retrieval succeeded — but the endorsement excluding it was a separate document with no link to the policy version (Q1 fails on the *version*, not the text). The fix is metadata, not a prompt ([§24.5](./24-rag-retrieval-product-design.md#245-version-certainty--the-insurance-specific-failure)).

**Artefact to show:** a failure log of ten wrong answers, each with the layer that failed and the fix. **Exercise:** run the diagnostic on three wrong answers from any assistant you use ([§43 ex. 12](./43-the-practice-set.md#432-the-exercise-map)).

---

## 58.5 Skill 5 — Agentic and workflow thinking: *design workflows and agents*

**What it is, simply.** Deciding how work moves through steps, tools and people — and, separately, whether any step needs a model that chooses its own path. **Most insurance work is a workflow with a model at named steps; an agent is the exception that has to earn its place.**

**The process flow — from a job to a governed design.**

```mermaid
flowchart LR
    J(["A job to be done"]) --> S{"Are the steps<br/>knowable in advance?"}
    S -->|yes| WF["Workflow:<br/>fixed steps, a model<br/>at named steps"]
    S -->|no| AG["Agent:<br/>model chooses the path"]
    WF --> T["List the tools;<br/>class each READ,<br/>WRITE or TRANSACT"]
    AG --> T
    T --> R{"Highest rung<br/>it may reach?<br/>maximum damage"}
    R --> G["Gate every TRANSACT;<br/>a person or a written<br/>guard commits"]
    G --> E["Evaluate the trajectory,<br/>not only the answer"]
    E --> B["Budget: steps, cost,<br/>time per case"]
    B --> L(["Ship in shadow,<br/>then canary"])

    style WF fill:#14532d,color:#fff
    style G fill:#1e3a5f,color:#fff
```

| Level | What good looks like |
|---|---|
| **L1** | Can explain the difference between a chatbot, a workflow and an agent |
| **L2** | Draws the workflow with the model's steps marked; classes every tool |
| **L3** | Scopes authority with the reversibility ladder; designs the trajectory evaluation ([§22.6](./22-agentic-ai-product-management.md#226-agent-evaluation--the-path-not-just-the-answer)) |
| **L4** | Can argue an agent *out* of a design; prices compound error and trajectory cost ([§22.2.2](./22-agentic-ai-product-management.md#2222-compound-error--why-95-per-step-is-not-95)) |

**Insurance example.** "An agent to handle broker submissions" becomes, after the flow: a workflow (intake, extract, appetite rules, rating, summary), with one agent-shaped step — chasing the broker for missing information — that drafts and never sends ([§50.2](./50-specialty-submission-to-quote-end-to-end.md#502-what--the-product-and-the-boundary-drawn-precisely)).

**Artefact:** an [Agent Design Canvas](../insurance-ai-product-strategy-program/frameworks.md#framework-13--the-agent-design-canvas) for one process. **Exercise:** take any "agent" pitch and run the flow; most become workflows at the first diamond.

---

## 58.6 Skill 6 — AI evals: *measure whether it actually works*

**What it is, simply.** A fixed set of cases with known right answers, run every time anything changes, with thresholds agreed before the results are seen. **The refinement (R2): evals are not a late skill — they are how every other skill is judged, and the gold set is written first.**

**The process flow — eval-driven development.**

```mermaid
flowchart LR
    D(["The decision the<br/>product supports"]) --> GS["Write the gold set first:<br/>six classes of case,<br/>negative controls"]
    GS --> TH["Agree thresholds<br/>before any result"]
    TH --> BU["Build or change<br/>the product"]
    BU --> RUN["Run offline:<br/>per class, per segment"]
    RUN --> PASS{"All thresholds<br/>met?"}
    PASS -->|no| BU
    PASS -->|yes| SH["Shadow and canary<br/>with online checks"]
    SH --> PROD["Live: every production<br/>failure becomes a<br/>new case"]
    PROD -.-> GS

    style GS fill:#14532d,color:#fff
    style TH fill:#14532d,color:#fff
```

| Level | What good looks like |
|---|---|
| **L1** | Knows a demo is not an evaluation; asks "on what set?" |
| **L2** | Writes a gold set with the [six classes of case](./04-ai-evaluation-quality-assurance.md#417-six-classes-of-case--what-a-gold-set-must-contain-before-its-size-matters) and negative controls |
| **L3** | Sets pre-agreed thresholds on the [POC scorecard](./04-ai-evaluation-quality-assurance.md#462-the-ten-layer-evaluation-map-and-the-standard-poc-scorecard); calibrates any LLM judge against human labels |
| **L4** | Runs offline and online evaluation, trajectory scoring for agents, and turns every incident into a test ([§57.4](./57-best-practice-simple-to-advanced.md#574-group-c--assurance)) |

**Insurance example.** A claims-triage model is "94% accurate". Per class it is 98% on normal claims and 61% on injury claims — the class where a wrong route costs most ([§04.6.1](./04-ai-evaluation-quality-assurance.md#461-conditional-performance--for-whom-and-under-what-conditions)).

**Artefact:** a gold-set specification and a scorecard with thresholds set first. **Exercise:** [§43 exercises 4 and 5](./43-the-practice-set.md#432-the-exercise-map).

---

## 58.7 Skill 8 — AI product strategy: *connect technical decisions to business outcomes*

**What it is, simply.** Choosing which AI products should exist, in what order, and which should be stopped — and showing how each technical choice changes a number the business cares about.

**The process flow — from a technical decision to a business outcome.** Every technical decision in skills 2–7 should be traceable along this chain; a link you cannot fill is where the case is weakest.

```mermaid
flowchart LR
    TD["Technical decision<br/><i>model, context,<br/>autonomy, cost</i>"] --> PB["Product behaviour<br/><i>what the user<br/>now experiences</i>"]
    PB --> OM["Operational metric<br/><i>lead time, first-time-right,<br/>referral rate</i>"]
    OM --> LV["Lever<br/><i>loss, expense,<br/>growth, control</i>"]
    LV --> PL["P&amp;L line<br/><i>loss ratio, expense ratio,<br/>premium, capital</i>"]
    PL --> PR["Proof<br/><i>holdout or<br/>controlled comparison</i>"]

    style LV fill:#1e3a5f,color:#fff
    style PR fill:#14532d,color:#fff
```

| Level | What good looks like |
|---|---|
| **L1** | Can state which lever a use case moves |
| **L2** | Scores a portfolio on the [Allocation Model](./02-ai-product-strategy.md#23-the-allocation-model) and writes a kill list |
| **L3** | Builds a value case with value per AI-assisted transaction and a holdout plan ([§10.3.2](./10-ai-economics-value-realisation.md#1032-value-per-ai-assisted-transaction--the-unit-that-survives-a-change-of-model)) |
| **L4** | Places the firm on the capability ladders ([§57](./57-best-practice-simple-to-advanced.md)) and argues build, buy or partner on nine criteria ([§13.5.5](./13-core-modernisation-platform-strategy.md#1355-build-buy-or-partner--nine-criteria-and-a-three-option-worked-case)) |

**Insurance example.** "Use a larger model for claims summaries" → summaries handlers trust more → fewer re-reads of the file → handle time → **expense** → about £0.3m on the £500m insurer's household book → *only if* touch rate holds, measured against a team that does not have it. The chain shows the decision is an expense play of modest size — and that the bigger lever on the same claims is indemnity accuracy, which this decision does not touch.

**Artefact:** a one-page chain for each use case in a portfolio. **Exercise:** [§43 exercises 1 and 2](./43-the-practice-set.md#432-the-exercise-map).

---

## 58.8 Self-assessment — place yourself on the refined stack

*Score each skill 0–4 on the evidence you can show, not on what you have read. A level without its artefact is the level below.*

| Skill | L1 · evidence | L2 · evidence | L3 · evidence | L4 · evidence |
|---|---|---|---|---|
| 0 Economics and data | Explain the combined ratio | Classify any use case by lever | Build a lever-level value case | Defend a loss-ratio claim to an actuary |
| 1 Product sense and AI UX | Write a job statement | A review-screen sketch with evidence and rejection | Error-first usability test run | Override and review-time evidence from real users |
| 2 Model intuition | Explain why models hallucinate | A model probe on ten cases | A capability map for your domain | Predict where a new model will fail before testing it |
| 3 Context and RAG | Write a spec-style prompt | Read a trace | Retrieval measured separately | The wrong-answer diagnostic on a live product |
| 4 Prototyping | A prompt notebook on real cases | A clickable thin slice | A shadow pilot on live flow | A prototype that killed a bad idea in a week |
| 5 Agentic and workflow | Workflow vs agent explained | A canvas with classed tools | Trajectory evaluation designed | An agent argued out of a design |
| 6 Evals | "On what set?" | A gold set with six classes | Thresholds set first; judge calibrated | Online evaluation and incident-to-test loop |
| 7 Cost and reliability | Cost per call | Cost per correct case | SLOs and an error budget | A rehearsed provider-outage drill |
| 8 Strategy and value | Name the lever | Allocation Model and kill list | Holdout-backed value case | Portfolio on the capability ladders |
| 9 Boundary, governance, adoption | State the boundary | A boundary specification | Tier, validation and review standard agreed | A second-line signature on an L3 guard |

> **How to read your profile.** The weakest of skills 0, 6 and 9 is your real level for insurance work, whatever the others say — because those three decide whether a product is worth building, can be shown to work, and is allowed to run.

---

## 58.9 The boundary applied to the skill stack

> ***Every skill in the stack makes a model more useful. Only skill 9 says where it must stop — and in insurance, a product without that line does not reach production, however strong the other eight are.***

| Skill | The boundary question inside it |
|---|---|
| 1 AI UX | Can the user see what the model proposed and what the system decided? |
| 2 Model intuition | Is this a task a model may do, or one only code may do? |
| 3 Context and RAG | May the model answer, or must it abstain? |
| 4 Prototyping | Is this demo being mistaken for a product? |
| 5 Agentic | Which tools may it call without a person? |
| 6 Evals | Who set the threshold, and before which result? |
| 7 Cost and reliability | What does the product do when the model is unavailable? |
| 8 Strategy | Which value claims are proven, and which are positions? |

---

## 58.10 Metrics — for your own development

| Metric | What it shows |
|---|---|
| **Artefacts per skill** | Evidence, not reading |
| **Weakest of skills 0, 6, 9** | Your effective level in insurance |
| **Failures diagnosed by layer** (skill 3) | Whether you fix causes or symptoms |
| **Ideas killed by a prototype** (skill 4) | Whether prototypes are discovery or theatre |
| **Designs argued down from agent to workflow** (skill 5) | Judgement over fashion |

---

## 58.11 Failure modes — of AI PMs, not of products

| # | Failure | Shows up as | The fix |
|---|---|---|---|
| 1 | **Skills 3–5 without 6** | Impressive demos, no evidence | Write the gold set first |
| 2 | **Prototype mistaken for product** | "Live next month" | [§30.7](./30-the-pm-build-stack.md#307-the-demo-to-production-cliff--quantified)'s cliff, said early |
| 3 | **Agent as the default** | Agents where workflows fit | The flow in §58.5 |
| 4 | **Cost and reliability discovered at scale** | A CFO or a storm surprises the team | Skill 7 as a design input |
| 5 | **Strategy without economics** | Hours saved, indemnity ignored | Skill 0 |
| 6 | **Governance left to compliance** | Products that work and never launch | Skill 9 owned by the PM |
| 7 | **Learning without artefacts** | Confident, untested opinions | §58.8's evidence column |

---

## 58.12 Consulting lens

| Situation | The move |
|---|---|
| **A hiring manager asks "what makes a good AI PM?"** | The eight skills, plus economics and the boundary — and the artefact for each |
| **A CXO building an AI product team** | Hire for skills 0 and 9 inside the domain; skills 3–5 can be taught in months, insurance judgement takes years |
| **A PM moving into insurance from tech** | Strong on 2–7, usually weak on 0 and 9: start with [§01](./01-insurance-economics.md) and [§36](./36-model-risk-management.md) |
| **An insurance PM moving into AI** | Strong on 0, 8 and 9: start with [§59](./59-ai-ux-and-model-intuition.md) and [§60](./60-ai-prototyping-cost-and-reliability.md) |

### Three ranked options — "build our AI PM capability in a year"

| Rank | Option | What it trades |
|---|---|---|
| **1** | **Run the curriculum ([curriculum.md](./curriculum.md)) with this skill map as the scorecard;** each PM produces one artefact per skill on a live use case | Slower than a course; produces evidence the second line and the CFO recognise |
| 2 | **Short course on skills 3–6, then pilots** | Fast fluency; skills 0 and 9 left to chance |
| 3 | **Hire AI PMs from tech** | ⚠️ Strong on the stack, weak on the domain — and the domain is what decides whether anything ships |

---

## 58.13 Defense drills

### Drill 1 — the hiring manager

> ***"You can't build a prototype without an engineer. Why should I believe you're an AI PM?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Here is one I built, the gold set I wrote before building it, and the idea it killed."** *"The prototype took days with a coding agent; the gold set is what made it evidence rather than a demo."* | Needs the artefact ([§43 ex. 11](./43-the-practice-set.md#432-the-exercise-map)) |
| 2 | *"I work closely with engineers."* | True of every PM; says nothing |
| 3 | *"I've done courses in all eight skills."* | ⚠️ Reading is not evidence |

### Drill 2 — the Chief Underwriting Officer

> ***"Your stack has eight AI skills and none of them is underwriting. Why would I trust it with my book?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"You're right — so we add two: the economics of your book underneath, and the line between what the model proposes and what you decide around it."** *"The eight make the model useful. Those two decide whether it is worth building and whether you'd sign it."* | Concedes the gap first; makes the refinement the answer |
| 2 | *"The skills are general; the domain comes from you."* | Partly true; puts all the risk on the CUO |
| 3 | *"AI will learn underwriting."* | ⚠️ The answer that ends the meeting |

### Drill 3 — the CTO

> ***"Inference cost and reliability is an engineering problem. Why is it a PM skill?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Because the product decides how many calls, how much context and what happens when the model is down — engineering decides how to deliver it."** *"A product that needs ten calls a case and has no degraded mode is a product decision that engineering cannot fix later."* | Shares ownership rather than claiming it |
| 2 | *"Because it affects the business case."* | True; sounds like finance, not product |
| 3 | *"It isn't — I'll leave it to you."* | ⚠️ The CFO will come to the PM anyway |

---

## Exit checklist — Section 58

- [ ] I can name the **eight skills** in their three tiers and say what each is for
- [ ] I can state the **seven refinements** for insurance and the reason for each
- [ ] I can explain why **evals are a spine**, not a late skill
- [ ] I can explain why **cost and reliability are design inputs**
- [ ] I can map each skill to **where this guide teaches it** and where it was thin
- [ ] I can run the **wrong-answer diagnostic** (skill 3) on a real failure
- [ ] I can run the **workflow-or-agent flow** (skill 5) on a real pitch
- [ ] I can draw the **eval-driven development loop** (skill 6)
- [ ] I can trace a **technical decision to a P&L line** (skill 8)
- [ ] I can **score myself** on the refined stack from evidence, and name my weakest of skills 0, 6 and 9
- [ ] I can survive the hiring manager, CUO and CTO drills with three ranked answers each

---

## 58.14 Source ledger

| # | Claim | Grade | Basis |
|---|---|:-:|---|
| 1 | The eight skills, their tiers and one-line descriptions | **As shared** | Read from the infographic the reader supplied (branded The Product Compass; attributed on the image to Rohan Varma, "Cursor's first PM · ex-OpenAI Codex"). A web search did **not** find the framework published under that attribution; treat the attribution as the image's, not verified |
| 2 | The seven refinements | **⚠️ D — argued positions** | Reasoned from the guide's own evidence, cited per row |
| 3 | The skill map's depth ratings | **Measured** | grep counts and section structure as the guide stood before §58 |
| 4 | The coverage-assistant, triage and summary examples | **⚠️ D — illustrative** | Constructed; numbers reuse the £500m insurer |
| 5 | The self-assessment evidence ladder | **⚠️ D — argued construction** | Aligned with §57's four levels |

---

## 58.15 Further reading

| Where | What it adds |
|---|---|
| [Section 59](./59-ai-ux-and-model-intuition.md) | Skills 1 and 2 in depth |
| [Section 60](./60-ai-prototyping-cost-and-reliability.md) | Skills 4 and 7 in depth |
| [Section 57](./57-best-practice-simple-to-advanced.md) | The same four levels applied to capabilities rather than people |
| [curriculum.md](./curriculum.md) | When to learn each skill, at what pace |
| [Section 43](./43-the-practice-set.md) | The exercises that produce the artefacts |

---

→ Next: **[Section 59 — AI UX and Model Intuition](./59-ai-ux-and-model-intuition.md)** — the foundation skills, taken deep
← Back to **[Learning Guide home](./README.md)**
