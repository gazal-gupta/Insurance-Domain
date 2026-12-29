# Insurance AI Product Strategy & Transformation — Master Roadmap

**The complete collation. Every topic from every plan, structured into one document.**

> **Purpose of this file.** This is the **source document for writing a detailed learning guide.** It is deliberately a *register*, not a curriculum narrative: it collates every topic, framework, use case, deliverable and question raised across all inputs, organised so that each entry can be expanded into a full teaching section with concepts, architecture, insurance use cases and worked examples.
>
> **Nothing has been dropped.** Where earlier documents in this repo *rejected* or *deprioritised* a topic, it is still listed here, with the recommendation recorded in the **Priority** column rather than removed. Curation guidance is preserved as metadata; the topic itself is retained.

---

## Contents

| § | Section |
|---|---|
| [1](#1-provenance--the-five-inputs) | Provenance — the five inputs |
| [2](#2-target-positioning--end-state) | Target positioning & end state |
| [3](#3-the-consolidated-capability-model) | The consolidated capability model · **[3.1 The T-shape: depth calibration & stopping rules](#31-the-t-shape-depth-calibration-and-stopping-rules)** |
| [4](#4-master-topic-register) | **Master topic register** — every topic, by domain (incl. ⊕ expansions: [AI UX](#421-ai-ux--humanai-interaction-design) · [product lifecycle & ops](#422-the-ai-product-lifecycle--ai-product-ops) · [Day 2 / post-go-live](#423-day-2--the-post-go-live-operating-picture) · [working with DS](#424-working-with-data-science-and-engineering-under-uncertainty) · [pricing](#425-ai-product-pricing-packaging--commercial-design) · [build/buy](#426-build-vs-buy-vs-fine-tune-vs-prompt) · [strategy craft](#431-strategy-craft--the-general-discipline) · [TOM design](#441-target-operating-model-design--the-method) · [change management](#442-change-management--adoption--the-method) · [talent](#443-talent-capability-building--the-ai-workforce) · [program governance](#444-program-governance--the-value-realisation-office) · [AI security](#471-ai-security--adversarial-robustness) · [fairness](#472-fairness--bias-in-an-insurance-context) · [communication craft](#4101-communication--executive-craft) · [commercial](#4102-commercial--engagement-management) · **[evaluation](#411-domain-13--ai-evaluation-quality--assurance)** · **[insurance economics](#412-domain-14--insurance-business--economic-fundamentals)** · **[trust & the fear barrier](#413-domain-15--trust-adoption--the-fear-barrier)** · **[AI evolution & anticipation](#414-domain-16--ai-evolution--strategic-anticipation)** · **[second-order & contrarian strategy](#415-domain-17--second-order-effects--contrarian-strategy)** · **[lead strategist craft](#416-domain-18--lead-strategist-craft)** · **[failure, exit, fallback & recovery](#417-domain-19--ai-failure-exit-fallback--recovery)**) |
| [5](#5-the-insurance-ai-use-case-library) | The Insurance AI use case library |
| [6](#6-the-frontier--future-agenda) | The frontier & future agenda |
| [7](#7-the-execution-schedule-28-weeks) | The execution schedule (28 weeks) |
| [8](#8-the-eleven-frameworks) | The eleven frameworks |
| [9](#9-portfolio-prototypes--deliverables) | Portfolio, prototypes & deliverables |
| [10](#10-priority-tiers--effort-allocation) | Priority tiers & effort allocation |
| [11](#11-learning-cadence--operating-habits) | Learning cadence & operating habits |
| [12](#12-assessment-defense-drills--objections) | Assessment, defense drills & objections |
| [13](#13-certification-strategy) | Certification strategy |
| [14](#14-go-to-market--personal-brand) | Go-to-market & personal brand |
| [15](#15-mapping-to-the-39-module-reference-library) | Mapping to the 39-module reference library |
| [16](#16-existing-asset-inventory) | Existing asset inventory |
| [17](#17-sources--verification-status) | Sources & verification status |
| [18](#18-how-to-write-the-learning-guide-from-this) | **How to write the learning guide from this** |

---

## 1. Provenance — the five inputs

| Tag | Input | What it contributed |
|---|---|---|
| **A** | Plan A — 8 capability pillars, 4 stages | Pillar model, T-shaped framing, AI/GenAI/agentic topic lists, product discovery, the original AI Product Canvas, the insurance use-case taxonomy, maturity levels, the architecture stack, the economics worked example, responsible AI, 4 prototypes, certification hierarchy, 4 signature offerings |
| **B** | Plan B — 10 domains, 6 months, 13 future topics | The 10-domain model, month-by-month syllabus, RAG/agentic depth, product metrics in 3 layers, the insurance AI masterclass with current vs next-generation, operating-model archetypes, the full future agenda, 5 portfolio projects, 10 frameworks, weekly cadence, 10-question job-readiness test, content themes and POV titles |
| **C** | Plan C — 20 future domains + 30-topic tiering | Process mining, decision intelligence, AI-native operating model and workforce redesign, data monetisation, API→agent economy, digital identity, core modernisation 2.0, autonomous software engineering, compute strategy, vendor strategy, AI platform strategy, new business models, ecosystem strategy, the tier ranking and effort allocation |
| **D** | [Strategy analysis](./ai-product-strategy-consultant-strategy.md) | Gap diagnosis, the **Deterministic Boundary** thesis, the **Allocation Model**, blast radius / reversibility / verifiable value, the delegated-authority wedge, the offer ladder, the five hostile objections |
| **E** | [28-week program](./insurance-ai-product-strategy-program/README.md) + [39-module library](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/README.md) + UC1–UC5 | The phased schedule, framework specifications, autonomy ladder, probabilistic acceptance criteria, metric tree, evidence-based maturity, governance-as-design, verification discipline, and five working systems as the living lab |

Topics below carry these tags so you can trace any item to its origin.

---

## 2. Target positioning & end state

**Primary positioning:**

> ### Insurance AI Product Strategy & Transformation Consultant
> *Helping insurers identify, design, industrialise and scale AI-powered products, processes and operating models.*

**18–36 month end state:** Insurance AI Strategy & Product Leader.

**The buyer arc you must be able to lead unaided** (A, B):

```
Business problem → Why AI → Where to apply AI → When to build it →
What to build → How to build it → Target operating model → Architecture →
MVP → Business case → Governance → Scale → Value realisation →
What happens when it fails
```

**The seven product questions, and where each is answered.** Every client conversation is one of these; a strategist must be able to enter at any point.

| Question | Meaning | Answered in |
|---|---|---|
| **WHY** | Why apply AI at all, rather than process change, hiring, or nothing? | [§4.12.2 the lever comparison](#4122-the-lever-comparison--the-most-important-arithmetic-in-this-document) · [§4.13.4 the economics of inaction](#413-domain-15--trust-adoption--the-fear-barrier) |
| **WHERE** | Which parts of the value chain, and which not? | [§5 use case library](#5-the-insurance-ai-use-case-library) · [§5.0 value density](#50-how-to-read-a-use-case--the-method-that-matters-more-than-the-list) · [Framework 1](#8-the-eleven-frameworks) |
| **WHEN** | Now, later, or never — and what changes the answer? | [§4.14.1 the cost curve](#414-domain-16--ai-evolution--strategic-anticipation) · [§4.4 roadmap horizons](#44-domain-5--ai-transformation) · [§4.12.7 the cycle](#4127-the-insurance-cycle) |
| **WHAT** | What exactly do we build, to what specification? | [§4.2 AI product management](#42-domain-2--ai-product-management) · the canvas and PRD |
| **HOW** | Architecture, boundary, delivery, operating model | [§4.5 architecture](#45-domain-6--data--ai-architecture) · [§4.1 the boundary](#41-domain-1--ai--genai-technology) · [§4.4 transformation](#44-domain-5--ai-transformation) |
| **HOW MUCH / WORTH IT** | Business case, ROI, and proof | [§4.6 economics](#46-domain-7--ai-economics--value-realisation) · [§4.11 evaluation](#411-domain-13--ai-evaluation-quality--assurance) |
| **WHAT IF IT FAILS** | Kill criteria, fallback, recovery, exit | [§4.17](#417-domain-19--ai-failure-exit-fallback--recovery) |

**"WHEN" deserves particular attention** because it is the question least often asked and most often got wrong in both directions. The three inputs to it: the **cost curve** (what becomes economic in 12–24 months), the **precondition** (what must clear first — usually data or governance, rarely technology), and the **market cycle** (§4.12.7 — hard markets fund growth, soft markets fund expense). *"Right idea, wrong year"* is a real and common failure, and it looks identical to "bad idea" unless someone names the difference.

**The end-state specialisation stack** (B, C, D):

| Layer | Position |
|---|---|
| Primary capability | AI Product Strategy & Transformation |
| Industry specialisation | P&C / Specialty / **London Market & delegated authority** |
| Technology specialisation | GenAI + agentic AI + orchestration, with a defensible deterministic boundary |
| Strategic specialisation | AI-native operating models **+ AI risk and insurability** |
| Commercial capability | Business cases, offer design, GTM, executive advisory |

**The career flywheel / progression** (B): 14 years insurance expertise → AI technology fluency → AI product management → AI product strategy → insurance AI use cases → AI transformation → AI economics → AI governance → agentic AI → AI risk & insurability → **Insurance AI Strategy Leader**.

**The ultimate skill stack** (A) — preserved as drawn:

```text
                    AI STRATEGY
                        ▲
                        │
             AI PRODUCT MANAGEMENT
                        ▲
                        │
          AI TRANSFORMATION CONSULTING
                        ▲
          ┌─────────────┴─────────────┐
          │                           │
     INSURANCE DOMAIN            AI TECHNOLOGY
          │                           │
       P&C / Specialty          GenAI / LLM / Agents
       London Market            RAG / AI Architecture
       Claims / UW              Data / ML
          │                           │
          └─────────────┬─────────────┘
                        │
                 BUSINESS VALUE
                        │
                  ROI / SCALE
```

**The restructured master curriculum** (C) — preserved as drawn:

```text
                    FUTURE INSURANCE STRATEGY
                              │
            ┌─────────────────┼─────────────────┐
            │                 │                 │
       BUSINESS MODEL    OPERATING MODEL       RISK
            │                 │                 │
       Platform          AI Workforce        AI Risk
       Ecosystems        Agentic Ops         Cyber
       Embedded          Prevention          Accumulation
       Data Products     Decision AI         Climate
            │                 │                 │
            └─────────────────┼─────────────────┘
                              │
                       AI PRODUCT STRATEGY
                              │
            ┌─────────────────┼─────────────────┐
            │                 │                 │
         GenAI             Agents            Decision
         RAG               Multi-agent       Intelligence
         LLM               Orchestration     Automation
            │                 │                 │
            └─────────────────┼─────────────────┘
                              │
                        TECHNOLOGY
                              │
            Data • Cloud • APIs • Core Modernisation
            Identity • Cyber • Architecture • AI Platform
```

**The differentiating sentence** (C) — the target capability in one line:

> *"I understand how emerging technology changes the economics, products, processes, operating model and risk architecture of insurance — and I can translate that into an executable transformation."*

**The four signature offerings** (A, D) — these are the *positioning themes*, i.e. what you are known for. They are distinct from the [six-rung offer ladder](#410-domain-10--consulting-gtm--executive-advisory), which is what a client actually buys. Themes attract; rungs transact.

| # | Offering | The question it answers |
|---|---|---|
| ① | AI Opportunity Strategy | Where should insurers apply AI? |
| ② | AI Product Strategy | What should we build? |
| ③ | AI Transformation | How do we industrialise and scale it? |
| ④ | AI Value Realisation | How do we prove the business value? |

---

## 3. The consolidated capability model

Plan A's 8 pillars, Plan B's 10 domains and Plan C's additions, merged into **12 domains**. Ratings: target from the source plans; current from the evidence-based [gap analysis](./ai-product-strategy-consultant-strategy.md).

| # | Domain | Target | Current | Source |
|---|---|---:|---:|---|
| 1 | AI & GenAI Technology | 4/5 | 4/5 | A, B |
| 2 | AI Product Management | 5/5 | 3/5 | A, B |
| 3 | AI Product Strategy | 5/5 | 2/5 | A, B, D |
| 4 | Insurance AI Use Cases | 5/5 | 5/5 | A, B |
| 5 | AI Transformation | 5/5 | 3/5 | A, B |
| 6 | Data & AI Architecture | 4/5 | 4/5 | A, B |
| 7 | AI Economics & Value Realisation | 5/5 | 3/5 | A, B |
| 8 | Responsible AI & Regulation | 4/5 | 4/5 | A, B |
| 9 | Future of Insurance & Emerging AI | 5/5 | 2/5 | B, C |
| 10 | Consulting / GTM / Executive Advisory | 5/5 | 2/5 | B, D |
| 11 | **Process & Decision Intelligence** | 5/5 | 1/5 | C |
| 12 | **Core Modernisation & Platform Strategy** | 4/5 | 3/5 | C |
| 13 | **AI Evaluation, Quality & Assurance** | 5/5 | 4/5 | **F** |
| 14 | **Insurance Business & Economic Fundamentals** | 5/5 | 5/5 | **F** |
| 15 | **Trust, Adoption & the Fear Barrier** | 5/5 | 2/5 | **G** |
| 16 | **AI Evolution & Strategic Anticipation** | 5/5 | 2/5 | **G** |
| 17 | **Second-Order Effects & Contrarian Strategy** | 5/5 | 1/5 | **G** |
| 18 | **Lead Strategist Craft** | 5/5 | 1/5 | **G** |
| 19 | **AI Failure, Exit, Fallback & Recovery** | 5/5 | 2/5 | **H** |

Domains 11 and 12 were added from Plan C. Domains 13 and 14 are tagged **F** — *added here because the master goal (AI product manager **and** AI strategist/transformation leader) requires them and no source plan covered them adequately.*

**Why 13 exists.** Every plan mentions "evaluation datasets" as a single backlog line. For an AI product manager it is not a line item — it is the core of the job. You cannot write acceptance criteria, run a launch gate, prove value, detect drift, or defend a claim to a regulator without it. It is also, concretely, the thing you already own that almost no competitor does (gold sets, drift detection, a `/eval` dashboard, CI). **Under-teaching your own strongest asset would be the single biggest error in this curriculum.**

**Why 14 exists.** You hold this by experience, which is exactly why it is easy to leave out of a written guide — and then the guide cannot explain why a two-point loss-ratio move outranks a 30% productivity gain. Every economics, pricing and business-case section depends on it. Rated 5/5 current: **write it as a reference section, not a teaching section.**

### Domain → section index

*Domains are numbered in the order they entered the roadmap; sections are ordered for reading. This table reconciles the two — **use it to find any domain.*** Note that Domains 4 and 9 live outside §4 because they are large enough to be their own sections.

| Domain | Lives in | Domain | Lives in |
|---|---|---|---|
| 1 AI & GenAI Technology | [§4.1](#41-domain-1--ai--genai-technology) | 11 Process & Decision Intelligence | [§4.8](#48-domain-11--process--decision-intelligence-new-from-c) |
| 2 AI Product Management | [§4.2](#42-domain-2--ai-product-management) | 12 Core Modernisation & Platform | [§4.9](#49-domain-12--core-modernisation--platform-strategy-new-from-c) |
| 3 AI Product Strategy | [§4.3](#43-domain-3--ai-product-strategy) | 13 AI Evaluation & Assurance | [§4.11](#411-domain-13--ai-evaluation-quality--assurance) |
| **4 Insurance AI Use Cases** | **[§5](#5-the-insurance-ai-use-case-library)** *(own section)* | 14 Insurance Economics | [§4.12](#412-domain-14--insurance-business--economic-fundamentals) |
| 5 AI Transformation | [§4.4](#44-domain-5--ai-transformation) | 15 Trust, Adoption & Fear | [§4.13](#413-domain-15--trust-adoption--the-fear-barrier) |
| 6 Data & AI Architecture | [§4.5](#45-domain-6--data--ai-architecture) | 16 AI Evolution & Anticipation | [§4.14](#414-domain-16--ai-evolution--strategic-anticipation) |
| 7 AI Economics | [§4.6](#46-domain-7--ai-economics--value-realisation) | 17 Second-Order Effects | [§4.15](#415-domain-17--second-order-effects--contrarian-strategy) |
| 8 Responsible AI & Regulation | [§4.7](#47-domain-8--responsible-ai--regulation) | 18 Lead Strategist Craft | [§4.16](#416-domain-18--lead-strategist-craft) |
| **9 Future & Emerging AI** | **[§6](#6-the-frontier--future-agenda)** *(own section)* | 19 Failure, Exit & Recovery | [§4.17](#417-domain-19--ai-failure-exit-fallback--recovery) |
| 10 Consulting, GTM & Advisory | [§4.10](#410-domain-10--consulting-gtm--executive-advisory) | | |

### Expansion principle

Sixteen subsections in §4 are **expansions written for this master document** — concepts critical to the AI PM / AI strategist goal that no source plan covered, or covered only as a bare phrase. They are listed under §4 in the [contents](#contents) and are the sections most likely to need the **deepest treatment in the learning guide**, precisely because no existing input supplies the material:

| Domain | Expansions added |
|---|---|
| 2 — AI Product Management | AI UX & human–AI interaction · product lifecycle & AI product ops · **Day 2 / post-go-live operating picture** · working with data science under uncertainty · pricing & packaging · build vs. buy vs. fine-tune |
| 3 — AI Product Strategy | Strategy craft (scenario planning, real options, value-chain disaggregation, board narrative) |
| 5 — AI Transformation | Target operating model design method · change management method · talent & capability building · program governance & the value realisation office |
| 8 — Responsible AI | AI security & adversarial robustness · fairness & bias in an insurance context |
| 10 — Consulting & GTM | Communication & executive craft · commercial & engagement management |
| **13 — AI Evaluation** | The whole domain |
| **14 — Insurance economics** | The whole domain |

Note where they cluster: **product management and transformation** — the two halves of the stated goal. That is not a coincidence. The source plans were strong on *what to know about AI* and comparatively thin on *how to run AI products and AI change*, which is the actual job.

Domains **15–18** are tagged **G** — *added for the **future lead strategist** goal.* They answer a different question from everything above. Domains 1–14 make you able to do the work. Domains 15–18 address why the work does not happen, what the work becomes as AI changes, what happens after the work succeeds, and what separates a lead strategist from a very good consultant.

**The single most important of these is 15.** Most AI consulting sells *capability*. At most insurers, capability is not the binding constraint — **permission is**. Nobody is willing to personally own the downside of an AI decision. A consultant who can sell permission rather than capability is operating on the actual bottleneck.

---

## 3.1 The T-shape: depth calibration and stopping rules

*The T-shape fails far more often from **going too deep in the wrong place** than from being too shallow. Depth without a stopping rule is how a strategist quietly becomes a mediocre engineer.*

**The governing rule:**

> **You are deep enough when you can make the decision the role requires — not when you understand the topic completely.** Every domain below has an explicit stopping condition. Learn to the stopping condition, then stop and go wide.

The horizontal bar of the T has its own job: **it must be wide enough to know when to call someone else.** Recognising that a question needs an actuary, a security architect or a lawyer — and framing it well for them — is a horizontal-bar skill, not a vertical-bar one.

| # | Domain | T-position | **Deep enough when you can…** | **Too deep if you're…** |
|---|---|---|---|---|
| 1 | AI & GenAI Technology | Horizontal | Challenge an architect's design choice; explain RAG vs fine-tune with cost figures; spot an implausible technical claim | Tuning retrieval parameters, reading model papers for their own sake, benchmarking models |
| 2 | AI Product Management | **Vertical** | Take an AI product from problem to production: canvas, PRD, probabilistic acceptance criteria, gold set, launch gate, adoption plan | *No ceiling — this is a bar of the T* |
| 3 | AI Product Strategy | **Vertical** | Kill a sponsored use case in front of its sponsor, with a reason that survives the room | *No ceiling* |
| 4 | Insurance AI Use Cases | **Vertical** | Name where value is created in any insurance process, cold, without preparation | Memorising vendor feature lists |
| 5 | AI Transformation | **Vertical** | Design a target operating model *and its transition states*, and name the failure mode you are accepting | Writing the change-comms calendar |
| 6 | Data & AI Architecture | Horizontal | Draw the full stack from memory, defend every layer, and say what you would remove | Choosing vector-DB index types, writing pipeline code, tuning infrastructure |
| 7 | AI Economics | **Vertical** | Survive a CFO auditing your numbers line by line | Building the actuarial model yourself |
| 8 | Responsible AI & Regulation | Horizontal+ | Classify a use case, name three mitigations, and evidence that oversight is real | Drafting legal opinions or interpreting statute unaided |
| 9 | Future & Emerging AI | **Vertical** | Give a ranked, reasoned view of what is real by 2030 — including what you think is over-hyped | Chasing every launch; becoming a news feed |
| 10 | Consulting, GTM & Advisory | **Vertical** | Diagnose, scope, price, pitch, deliver and defend an engagement | — |
| 11 | Process & Decision Intelligence | Medium | Scope a process-mining study, read its output, and turn it into a portfolio decision | Operating the mining tool yourself; building the event-log pipeline |
| 12 | Core Modernisation & Platform | Medium | Argue all three positions on the legacy question and recommend one with trade-offs | Doing the code archaeology yourself |
| 13 | AI Evaluation & Assurance | **Vertical** | Design a gold set and a launch gate for a use case you have never seen before | Writing the eval harness code (you already have one — reuse it) |
| 14 | Insurance Economics | **Vertical** (held) | Connect any AI intervention to combined ratio, in one step, out loud | Re-deriving reserving methods |
| 15 | Trust, Adoption & Fear | **Vertical** | Diagnose *which* fear is blocking a specific programme and design the permission structure that unblocks it | Practising amateur psychology instead of changing incentives |
| 16 | AI Evolution & Anticipation | Medium–deep | Say what becomes economic in 18 months that is not economic today, and sequence accordingly | Predicting model releases; forecasting benchmarks |
| 17 | Second-Order Effects | **Vertical** | Answer "and then what happens?" three times without hand-waving | Speculating past the point where evidence exists |
| 18 | Lead Strategist Craft | **Vertical** | Shape a market position others cite, not just deliver work others commissioned | — |

**Eleven verticals is too many for one person, and that is deliberate.** The T is built over years, and the honest sequencing is: 3, 13, 15 first (largest gaps, highest differentiation), then 2, 9, 17, then 5, 7, 10, then the rest. Domains 4 and 14 are already vertical — protect them, don't rebuild them.

**The re-calibration habit.** Depth decays. Every quarter, ask of each vertical: *can I still meet the stopping condition cold?* If not, that is where the next month goes — not into a new domain.

---

## 4. Master topic register

Every topic from every plan. **Priority** column: **M** = must master · **S** = strong expertise · **H** = horizon scan only. Where a source document recommended deprioritising, that judgement appears as **H** — the topic is retained regardless.

### 4.1 Domain 1 — AI & GenAI Technology

**Classical AI/ML foundations** (A, B)

| Topic | Priority | Notes for the guide |
|---|---|---|
| AI vs ML vs Deep Learning vs GenAI | M | The executive-explanation version matters more than the technical one |
| Supervised / unsupervised / reinforcement learning | M | |
| Classification / regression / clustering | M | |
| NLP | M | |
| Computer vision | M | Ties to damage assessment, spatial AI |
| Predictive analytics | M | |
| Features & feature engineering | M | |
| Model training vs inference | M | |
| Precision / recall / F1 | M | The insurance framing: which error is more expensive? |
| Model drift | M | |
| Explainability | M | |
| Model selection | M | Traditional ML vs GenAI vs agent vs deterministic code |

**Generative AI** (A, B)

| Topic | Priority |
|---|---|
| LLM architecture · transformers · attention | M |
| Tokens · tokenisation | M |
| Context windows | M |
| Embeddings | M |
| Vector databases | M |
| Prompt engineering | M |
| Structured outputs | M |
| Function / tool calling | M |
| Fine-tuning (vs RAG — the decision) | M |
| Multimodal models | M |
| Synthetic data | S |
| Model routing · small vs large models (C) | S |

**RAG & knowledge** (A, B)

| Topic | Priority |
|---|---|
| Document ingestion · chunking | M |
| Embedding & retrieval | M |
| Re-ranking | M |
| Context construction | M |
| Generation & grounding | M |
| Citation | M |
| Hallucination mitigation | M |
| Knowledge graphs · Graph RAG | S |
| Hybrid search · enterprise search | S |

**Agentic AI** (A, B, C)

| Topic | Priority |
|---|---|
| AI agents vs deterministic workflows | M |
| Agent workflows & orchestration | M |
| Planning | M |
| Tool use | M |
| Memory | M |
| Multi-agent systems | M |
| Agent-to-agent communication | M |
| Human-in-the-loop **vs human-on-the-loop** (C) | M |
| Guardrails | M |
| Agent evaluation | M |
| Agent permissions & authority | M |
| Agent observability | M |
| Agent identity | M |
| Agent economics | S |
| Agent failure management | M |
| Agent governance | M |
| MCP / A2A protocols (E) | S |

**The three questions this domain must answer** (A):
1. *Why RAG instead of fine-tuning?*
2. *When should this be an agent versus a deterministic workflow?*
3. *How do we evaluate whether the LLM is actually improving the business process?*

**The signature position** (D, E) — **the Deterministic Boundary**:

> The question is not "where can we apply AI?" but "where does the line fall between what the model may **propose** and what only code may **decide**?"

Evidence base: UC3 entity-link and scenario matching in code · UC4 evidence retrieval and pricing in code · UC5 six of ten agents deterministic including breach detection · citations re-read from source before display · consequential actions behind human review.

**The model-selection decision tree** (E): decision/number/connection → deterministic code · labelled history + stable target → classical ML · unstructured language, single transform → GenAI call · multi-step goal with detectable, reversible failure → agent. **Agentic is a claim you earn by being able to detect and reverse failure.**

---

### 4.2 Domain 2 — AI Product Management

**Product discovery** (A, B)

| Topic | Priority |
|---|---|
| Customer discovery · user interviews | M |
| Personas | M |
| Jobs-to-be-done | M |
| User journey mapping | M |
| Pain-point analysis | M |
| Problem statements | M |
| Opportunity identification & **opportunity sizing** | M |
| Design thinking | S |

**The seven insurance personas to map** (B): underwriter · claims handler · broker · customer · actuary · product manager · risk manager.

**The underwriter journey** (A) — the canonical worked example:
```
receives submission → reads documents → extracts risk information →
assesses exposure → checks appetite → prices → requests further information →
refers → quotes/binds
```
Mark each step *propose* or *decide*.

**AI Product Canvas** — the merged field set (A 11 fields, B 12 fields, E +3 fields = **15**):

| # | Field | Source |
|---|---|---|
| 1 | User | A, B |
| 2 | Problem | A, B |
| 3 | Business outcome | B |
| 4 | AI opportunity | A, B |
| 5 | AI capability | A, B |
| 6 | **Boundary** — propose vs decide | E |
| 7 | Data | A, B |
| 8 | Human interaction | A, B |
| 9 | MVP | A, B |
| 10 | KPIs | A, B |
| 11 | **Failure mode & blast radius** | E |
| 12 | **Evidence of value** | E |
| 13 | Economics | A, B |
| 14 | Risk & governance | A, B |
| 15 | Scale | A, B |

**Product delivery** (A, B)

| Topic | Priority |
|---|---|
| MVP definition | M |
| Product backlog · epics · user stories | M |
| Acceptance criteria **for probabilistic components** (E) | M |
| Product roadmap | M |
| Prioritisation: MoSCoW, RICE, value vs effort | M |
| Experimentation | M |
| Product-market fit | S |
| AI UX (A) | S |
| AI product lifecycle | M |
| AI product operating model | M |

**The AI-specific backlog** (B) — items that do not exist in conventional products: model selection · prompt optimisation and versioning · RAG quality · **evaluation datasets and gold sets** · guardrails · human escalation · model monitoring · cost optimisation · fallback when the model is unavailable.

**Probabilistic acceptance criteria** (E) — every AI criterion needs three properties: a **measured threshold**, a **verifiable citation**, and a **defined below-threshold behaviour**.

**Product metrics — the three layers** (B) plus the connecting discipline (E):

| Layer | Metrics |
|---|---|
| **Business** | revenue · loss ratio · expense ratio · combined ratio · retention · conversion · TAT · cost per transaction · productivity · underwriter capacity |
| **AI** | accuracy · precision · recall · hallucination rate · groundedness · task completion · escalation rate · **human override rate** · model latency · cost per inference |
| **Product** | adoption · DAU/MAU · feature usage · user satisfaction · workflow completion · time saved |

**The metric tree** (E): build a tree, not three lists — every AI metric traces to a product metric traces to a business metric, with the arithmetic written down and every arrow either measured or flagged as an assumption.

#### 4.2.1 AI UX & human–AI interaction design

*No source plan expanded this beyond the words "AI UX." It is where AI products actually die — not in the model, in the interface between the model and the person who has to trust it.*

| Topic | Priority | Why it matters |
|---|---|---|
| Confidence & uncertainty communication | M | How do you show a 78% confidence to an underwriter without either false comfort or paralysis? |
| Explanation UI | M | UC4's clickable rule citations are the pattern: explanation as a *link to source*, not a generated rationale |
| Citation & provenance display | M | The user must be able to reach the underlying document in one click |
| Review & correction interfaces | M | The human's job becomes reviewing; design for fast rejection, not just approval |
| Escalation & handoff UX | M | What the user sees when the system declines to answer |
| **Automation bias & trust calibration** | M | Over-trust is as dangerous as under-trust; a rubber-stamp gate is a governance failure created by UX |
| Progressive disclosure of AI reasoning | S | UC4's streaming agent-by-agent progress vs. an estimated timer |
| Failure and fallback states | M | What the screen shows when the model is unavailable |
| Feedback capture in-workflow | M | The mechanism that produces your next gold set |
| Onboarding & expectation setting | S | Most adoption failure is mis-set expectations in week one |

**The design principle to teach:** *the interface must make the boundary visible.* If the user cannot tell which parts the model proposed and which the system decided, they cannot exercise the oversight the governance framework claims they have.

#### 4.2.2 The AI product lifecycle & AI product ops

*Plan A lists "AI product lifecycle" as a phrase. Expanded here because the post-launch half is where AI products differ most from conventional software.*

| Stage | What the PM owns |
|---|---|
| Discovery | Problem, persona, journey, opportunity size, data feasibility |
| Definition | Canvas, PRD, boundary, acceptance criteria, gold set design |
| Build | Working with data science under uncertainty; scope that flexes on quality, not just time |
| **Launch gate** | Threshold met on the gold set; guardrails live; escalation path staffed; rollback ready |
| Adoption | Training, expectation setting, override monitoring, champion identification |
| **Monitoring** | Drift, cost, latency, override rate, escalation rate, silent failure detection |
| **Retraining / re-prompting** | Trigger conditions defined *in advance*, not improvised |
| Change management | What happens when the provider updates the model beneath you |
| **Retirement** | The stage nobody plans; a maturity signal (see §4.4) |

**Additional ops topics:** prompt and model version control · gold-set curation as a standing activity · SME time as a scarce, budgeted resource · annotation and labelling operations · **AI incident management and postmortems** · runbooks for model outage · cost monitoring and alerting.

#### 4.2.3 Day 2 — the post-go-live operating picture

*Consolidated here because this material is otherwise spread across five domains, and **Day 2 is where AI products actually live and die.** Launch is a moment; this is the rest of the product's life. Treat this as the index to it.*

**The Day-2 question set** — what a competent AI PM must be able to answer at any point after go-live:

| # | Question | Where the method lives |
|---|---|---|
| 1 | Is it still as good as it was at launch? | Continuous eval, gold-set regression, **drift detection** — [§4.11.3](#411-domain-13--ai-evaluation-quality--assurance) |
| 2 | Would we know if it silently degraded, and **how fast**? | Time-to-detection — [§4.17.1](#4171-why-ai-failure-is-structurally-different) |
| 3 | Are people actually using it? | Adoption, DAU/MAU, workflow completion — [§4.2](#42-domain-2--ai-product-management) |
| 4 | Do they **trust** it — or rubber-stamp it? | **Override rate**, automation bias — [§4.13.3](#413-domain-15--trust-adoption--the-fear-barrier) |
| 5 | Is it still delivering the business value we claimed? | Metric tree, benefits realisation — [§4.6](#46-domain-7--ai-economics--value-realisation) |
| 6 | What is it costing now, at real volume? | Cost per transaction, FinOps — [§4.6](#46-domain-7--ai-economics--value-realisation) |
| 7 | Has the model changed underneath us? | Version pinning, provider change control — [§4.7](#47-domain-8--responsible-ai--regulation) |
| 8 | Has the world changed underneath us? | Data drift, guideline changes, new products, regulation |
| 9 | Can we still evidence oversight to a regulator? | Audit trail, override log, model inventory — [§4.7](#47-domain-8--responsible-ai--regulation) |
| 10 | If it broke now, what happens? | Degradation ladder, fallback capacity — [§4.17.4–5](#4174-fallback-architecture--designed-not-improvised) |
| 11 | Who owns the number twelve months on? | Benefits realisation office — [§4.4.4](#444-program-governance--the-value-realisation-office) |
| 12 | When do we retire it? | Lifecycle end — [§4.2.2](#422-the-ai-product-lifecycle--ai-product-ops) |

**The four Day-2 signals worth watching above all others**, and what each means:

| Signal | Rising means | Falling means |
|---|---|---|
| **Override rate** | Trust eroding, or quality degrading — *investigate immediately* | Either genuine improvement **or** rubber-stamping. Ambiguous, and therefore never read alone |
| **Escalation rate** | The model is meeting inputs it was not designed for | Coverage improving — or escalation paths being avoided |
| **Cost per transaction** | Volume, prompt bloat, retry storms, or model change | Optimisation working |
| **Time-to-detection** | *The meta-signal.* If you cannot measure it, you are not running Day 2 — you are hoping |

**The Day-2 cadence** to establish at launch, not after the first incident: continuous automated eval in CI · a weekly metric review with a named owner · a monthly value review against the business case · a quarterly re-baseline and drift review · an annual "should this still exist?" decision.

**The failure this section exists to prevent:** the product that launched successfully, was declared a win, and quietly stopped working four months later — with nobody watching, because the launch team had moved on and no one owned Day 2. **This is the single most common way insurance AI value evaporates**, and it is entirely preventable by assigning ownership before launch rather than after.

#### 4.2.4 Working with data science and engineering under uncertainty

*The interpersonal core of the AI PM role, and absent from every plan.*

- Writing requirements when the outcome is a distribution, not a spec
- Timeboxing research spikes; deciding when to stop tuning
- The "good enough" conversation — tying model quality to a business threshold rather than a leaderboard
- Distinguishing a data problem from a model problem from a product-framing problem
- Negotiating scope when quality is the variable that flexes
- Translating between the data scientist's metric and the executive's metric (the metric tree is the tool)
- Knowing when the honest answer is *"this should not be an AI feature."*

#### 4.2.5 AI product pricing, packaging & commercial design

*Relevant whether you build for an insurer or productise for a market.*

Pricing models for AI features (seat, usage, per-transaction, outcome-based) · cost-to-serve and margin when inference is a variable cost · packaging AI as a feature vs. a product vs. a platform capability · internal chargeback and cost attribution · **the trap of usage-based pricing on a variable-cost service** · free-tier and pilot economics · how outcome-based pricing shifts risk to you and what evidence you need before accepting it.

#### 4.2.6 Build vs. buy vs. fine-tune vs. prompt

The decision an AI PM makes repeatedly, and a defensible framework for it: what is genuinely differentiating vs. commodity · total cost including integration and change · time to value · lock-in and switching cost · data rights and where your data ends up · who owns the quality problem when it degrades · the option value of staying provider-agnostic (the model gateway argument, §4.5).

---

### 4.3 Domain 3 — AI Product Strategy

**Opportunity identification criteria** (A): business value · feasibility · data readiness · AI maturity · regulatory risk · implementation complexity.

**The original prioritisation matrix** (A) — retained for reference: use case × value × feasibility × risk → P1/P2/P3.

**The Allocation Model** (D, E) — the recommended replacement. Value and feasibility become *eligibility filters*; ranking happens on four dimensions:

| Dimension | The question |
|---|---|
| **Boundary drawability** | Can we state what the model proposes vs what only code decides? |
| **Blast radius** | When wrong, who is harmed, how visibly, how recoverably? |
| **Reversibility** | Can a bad output be caught before it reaches a customer or regulator? |
| **Time to first *verifiable* value** | Time to a number defensible in an audit committee |

Scored against a **stated capacity constraint**, producing three bands: build now · build when a precondition clears · **do not build**.

**Also covered:** portfolio strategy · sequencing · value pools · where to play / how to win · the kill list as a deliverable.

#### 4.3.1 Strategy craft — the general discipline

*The plans supply insurance AI content but almost no strategy method. A strategist needs the underlying craft, or the frameworks become templates filled in without judgement.*

| Topic | Priority | Application |
|---|---|---|
| Where to play / how to win | M | The two questions any portfolio must answer |
| **Value chain disaggregation** | M | Which links of the insurance value chain are being unbundled, and by whom |
| Competitive analysis in insurance AI | M | Carriers, MGAs, InsurTechs, platforms, consultancies, hyperscalers |
| **Scenario planning** | M | 2–4 futures, indicators for each, no-regrets moves; the honest alternative to prediction |
| **Real options thinking** | M | Staged investment under uncertainty — the natural logic for AI portfolios |
| Capability building vs. acquisition vs. partnership | M | The make/buy question at enterprise scale |
| Business model innovation | M | Value pools, §6 #25 |
| Strategic sequencing & path dependency | M | Which move forecloses which later options |
| **Board narrative construction** | M | SCQA / pyramid principle; the one-page storyline |
| Second-order consequences | M | *"And then what happens?"* — asked three times |

**The distinction to teach explicitly:** *product management asks "how do we build this well?" Product strategy asks "why this and not the other thirty-nine?"* Strategy is allocation under constraint, and its defining act is a defended **no**.

---

### 4.4 Domain 5 — AI Transformation

**AI maturity assessment** (A, B, E)

Dimensions: strategy · data · technology · people · process · governance · operating model · **culture**.

Levels: **1 Experimenting → 2 Piloting → 3 Scaling → 4 AI-enabled → 5 AI-native**.

**The evidence upgrade** (E): define each level by observable evidence, not self-assessment. Level 3 examples — a portfolio with an explicit kill list · a data product with a named owner and SLA · a model gateway with cost attribution · an AI PM role on the org chart with a named holder · a use case deliberately **retired** · a complete model inventory and a read override log · a second BU reusing the platform without rebuilding · a documented failure published internally.

**AI operating model** (B, C, E)

| Archetype | Works when | Fails when |
|---|---|---|
| Centralised CoE | Early, scarce talent, high governance need | The queue becomes the bottleneck |
| Federated | Strong local data teams, diverse LOBs | Incompatible stacks, nothing reused |
| Hub & spoke | Most mid-to-large insurers | The hub becomes a gatekeeper |
| Product-centric squads | Scaling stage, real product discipline | Applied prematurely |

**Roles:** AI product manager · product owner · data scientist · ML engineer · AI engineer · data engineer · AI architect · MLOps/LLMOps · risk · legal · compliance · business SME.

**AI-native operating model & workforce** (C) — Domain 11 overlap:
AI-native enterprise · human + AI workforce · machine-first processes · AI-enabled decisioning · AI workforce design · **digital workers** · AI CoE → AI product organisation · AI product squads · human-in-the-loop vs human-on-the-loop · **decision rights** · accountability models · workforce redesign.

The target-state framing (C, verified): commercial and specialty underwriting moving from manual case-by-case work to a **"machine-first, human-governed"** model. *Human-governed is an accountability claim, not a technology one.*

The shift: `Human → System → Decision` becomes `AI → Human governance → Decision`.

**Transformation roadmap horizons** (A, B, E)

| Horizon | Theme | The test |
|---|---|---|
| 0–6 months | Foundation | One use case in production with measured value |
| 6–18 months | Scale | A second use case reusing the platform without rebuilding |
| 18–36 months | Transformation | A process redesigned around AI, not AI inserted into the old one |
| 3–5 years | AI-native operating model | Capacity redeployed, not just released |

Each horizon carries: capability built · value realised · precondition cleared · **decision point**.

**The four causes of pilot purgatory** (E): no owner for use case two · no platform reuse · no governance path to production · no measured value from the first.

**Change & adoption** (B): change management · culture · talent · communications · training · adoption curves · resistance.

**The Insurance AI Transformation Framework — 10 components** (A): AI strategy · opportunity portfolio · data readiness · technology architecture · **AI product factory** · operating model · governance · talent · business case · transformation roadmap.

**Apply it to five archetypes** (A): P&C insurer · specialty insurer · London Market insurer · MGA · reinsurer.

#### 4.4.1 Target operating model design — the method

*Plans name the archetypes but not how to get from as-is to to-be. This is the core transformation-leader skill.*

As-is operating model capture (process, people, technology, data, governance, decision rights) → capability model → **to-be design** → gap analysis → transition states (not one leap) → org design and role definition → decision-rights mapping (RACI/RAPID) → **sequencing and dependency mapping** → the transition plan → the cutover and stabilisation plan.

**The rule:** design the *transition states*, not just the destination. A to-be model with no viable intermediate state is a slide, not a plan.

#### 4.4.2 Change management & adoption — the method

*Named in every plan, methodised in none. It is where transformations actually fail.*

| Topic | Priority |
|---|---|
| Change models — ADKAR, Kotter, and their limits | M |
| Stakeholder mapping & influence analysis | M |
| **Resistance diagnosis** — fear of replacement vs. workload vs. distrust of output vs. loss of status | M |
| Communications strategy & narrative | M |
| Sponsor management and the visible-sponsor requirement | M |
| Champion networks | M |
| Training & enablement design | M |
| **Workforce impact, consultation and works councils** | S |
| Incentive alignment — people optimise what they are measured on | M |
| Adoption measurement & the override rate as leading indicator | M |
| Psychological safety and the reporting of AI failures | M |

**The insurance-specific resistance to prepare for:** underwriters and claims handlers whose professional identity *is* their judgement. An AI that proposes decisions is experienced as a challenge to expertise, not a productivity tool. The framing that works is augmentation with the human retaining the consequential call — and it must be true, not just said.

#### 4.4.3 Talent, capability building & the AI workforce

Skills taxonomy and gap analysis · build vs. buy vs. borrow for talent · upskilling and reskilling programmes · AI literacy for non-technical staff · retention of scarce AI talent · career paths for AI roles inside an insurer · the AI product manager role definition · **digital workers as headcount that appears on no org chart** · sourcing and offshore/nearshore models · partner and vendor staff integration.

#### 4.4.4 Program governance & the value realisation office

Portfolio and program governance for AI · stage gates appropriate to probabilistic systems · funding models (project vs. product vs. venture) · **the benefits realisation office** — who owns the number after go-live · steering committee design and cadence · risk and issue management · dependency management across use cases · reporting to the board · **the standing question: who is accountable for the benefit twelve months after launch?**

---

### 4.5 Domain 6 — Data & AI Architecture

**The architecture stack** (A, B, E) — layered:

```
USERS
  ↓
AI EXPERIENCE LAYER — copilot · workbench · agent UI · conversational
  ↓
AI ORCHESTRATION LAYER — routing · agent framework · tool calling ·
                          prompt & version management · guardrails
  ↓
MODEL GATEWAY — provider abstraction · cost attribution · rate limiting ·
                fallback · observability
  ↓
LLMs  |  Classical ML models  |  DETERMINISTIC ENGINES
  ↓
RAG / KNOWLEDGE LAYER — ingestion · chunking · embedding · retrieval ·
                        re-ranking · grounding · citation
  ↓
Vector DB  |  Knowledge graph  |  Enterprise data (lakehouse, feature store)
  ↓
INSURANCE APIs / INTEGRATION — REST · events · standards (ACORD, CRS)
  ↓
PAS  |  Claims  |  Billing  |  DA/bordereaux  |  External data

Cross-cutting: OBSERVABILITY & EVALUATION · GOVERNANCE
```

**Three elements most versions omit** (E): deterministic engines as a first-class sibling of the LLM · the model gateway · observability and evaluation drawn as cross-cutting.

**Infrastructure topics** (B, C)

| Topic | Priority |
|---|---|
| Cloud · data lakehouse | M |
| APIs · microservices | M |
| Event-driven architecture | M |
| AI orchestration · model gateway | M |
| Vector DB selection | M |
| Agent frameworks | M |
| Observability | M |
| NFRs — latency, availability, scalability, cost ceilings, data residency | M |
| Where InsureMO / core PAS / data platforms / AI platforms fit | M |

**AI platform strategy** (C): enterprise AI platform components — model gateway · RAG platform · agent platform · prompt management · evaluation · guardrails · observability · security · identity · data · AI marketplace · reusable components. Consulting proposition: **the Insurance AI Orchestration Layer**.

**Data for AI** (A, B, C)

| Topic | Priority |
|---|---|
| Data quality | M |
| Data lineage | M |
| Master data · metadata | M |
| Data governance | M |
| Synthetic data | S |
| Unstructured data | M |
| Data products | M |
| Data mesh | S |
| Feature stores | S |
| Real-time / streaming data | S |

**The reframe** (E): *data readiness is a property of a use case, not of the enterprise.* Use cases divide into those that **require** data quality, those that **produce** it (UC5 bordereaux), and those that **tolerate** poor quality by design via human review, citation and escalation. **Sequencing quality-producing use cases first is a genuine strategy insight.**

**Data monetisation & data products as revenue** (C)

Data products · data monetisation · data marketplaces · external data · alternative data · data partnerships · data licensing · data-as-a-service · embedded analytics · data ecosystems.

Worked example: **Commercial Property Risk Intelligence** sold to brokers, banks, real-estate firms, government, investors. The questions that make it real: who owns the data rights · what the customer contract permits · whether selling it erodes your own underwriting edge · what happens to loss ratio if competitors buy it too.

---

### 4.6 Domain 7 — AI Economics & Value Realisation

**The worked example** (A, B):
```
100 underwriters × 30% administrative time × £100K loaded cost = £3M addressable
AI reduces administrative effort by 50% → £1.5M potential annual benefit
                                        → ~15 FTE-equivalent capacity release
```

**The four corrections** (E) — what makes it defensible:
1. **Capacity released ≠ cost removed.** Present both paths; the choice is the client's.
2. **Adoption is not 100%.** Use the override rate as the honest input.
3. **Benefits ramp**, they do not switch on.
4. **Administrative time is not uniformly compressible.** Segment before applying a percentage.

**The cost side in full** (A, B, E): AI platform and licences · **inference cost modelled per transaction, stressed at 3× volume** · integration · implementation · **data remediation** · change management · training · governance and model-risk overhead · monitoring, evaluation and drift response · re-work on model or vendor change.

**Outputs:** ROI · NPV · payback · TCO (3yr, 5yr) · cost per transaction · net benefit · sensitivity analysis.

**Benefit categories** (B): productivity · revenue uplift · cost avoidance · capacity release · risk reduction · loss-ratio improvement.

**Compute strategy & AI FinOps** (C): token economics · inference cost · model selection · small vs large models · **model routing** · GPU economics · cloud economics · AI FinOps · cost per transaction · AI TCO.

The decision that makes it product strategy: *"a frontier model on every claim, or a small model on 90% with the frontier model reserved for exceptions?"*

**Value realisation** (B, E): pre-agreed baseline · attribution method · controlled impact evaluation · causal attribution · outcome-based commercial models · benefits realisation review scheduled **before** the build starts.

---

### 4.7 Domain 8 — Responsible AI & Regulation

**Responsible AI topics** (A, B)

AI governance · model governance · explainability · transparency · bias · fairness · privacy · security · human oversight · auditability · model monitoring · AI risk management · regulatory compliance · data lineage · **third-party and vendor model risk** · incident response · model inventory · retirement plans.

**The reframe** (E): governance as a **design input at product-definition time**, not a compliance gate at launch. It produces human-review gates, citation requirements, audit trails and override logs as *product features* — which is what UC1's review gate, UC4's rule citations and UC5's cell-coordinate traceability already are.

**The proof question:** *"prove your human oversight is real and not a rubber stamp."* Answer: the **override rate**.

**The regulatory map** (A, B)

| Jurisdiction | Instruments |
|---|---|
| **EU** | EU AI Act · GDPR · EIOPA guidance and expectations |
| **UK** | FCA · PRA · ICO · UK AI regulatory framework · Consumer Duty |
| **US** | NAIC model bulletin · state regulators · AI model governance |
| **Global** | NIST AI RMF · ISO/IEC 42001 · OECD principles |
| **Insurance-specific** | Underwriting, pricing, claims, customer service, fraud expectations |

**The objective** (B): not to become a lawyer, but to answer — *"what does this regulation mean for the design and operating model of our AI product?"*

#### 4.7.1 AI security & adversarial robustness

*Plan C lists these as risks to insure (§6 #2). They are also risks to defend against in anything you build — and an AI PM who cannot discuss them loses the security review.*

| Topic | Priority |
|---|---|
| Prompt injection — direct and **indirect** (via retrieved documents) | M |
| Jailbreaking & guardrail evasion | M |
| Data exfiltration through prompts and outputs | M |
| Training-data poisoning | S |
| Model theft & extraction | S |
| Adversarial inputs | S |
| **Agent hijacking and confused-deputy problems** | M |
| Supply-chain risk in models, weights and libraries | M |
| Secrets handling and tool-call permissions | M |
| Tenant isolation and data residency | M |
| Red-teaming AI systems | M |
| MLSecOps and the secure AI SDLC | S |

**The insurance-specific case that makes it concrete:** a submission document arrives by email containing text crafted to manipulate the extraction agent. **Untrusted input is the entire business** — that is what a submission, an FNOL and a bordereau all are. Indirect prompt injection is therefore not an edge case in insurance AI; it is the default threat model.

#### 4.7.2 Fairness & bias in an insurance context

*Deserves separate treatment because insurance fairness is a legal and actuarial question, not only a technical one.*

Protected characteristics and proxy discrimination · the difference between **actuarial fairness and social/regulatory fairness** — risk-based differentiation is the business, which makes "bias" definitionally harder here than in most industries · disparate impact testing · fairness metrics and their mutual incompatibility · pricing fairness and price walking · **explainability obligations for adverse decisions** (declines, referrals, cancellations, claim denials) · proxy variables in alternative data · monitoring for emergent bias post-deployment · documentation and evidence a regulator would accept.

---

### 4.8 Domain 11 — Process & Decision Intelligence *(new, from C)*

**Process mining & process intelligence**

| Topic | Priority |
|---|---|
| Process mining | M |
| Task mining | M |
| Process discovery | M |
| Process conformance checking | M |
| Bottleneck & rework analysis | M |
| Process simulation | S |
| Digital twins of processes | S |
| AI-powered process intelligence | M |
| Process orchestration | M |
| Event log extraction from core systems | M |

**The worked example** (C):
```
10,000 submissions — from the system's own event log:
  37% required manual rework
  22% stalled awaiting missing information
  14% involved duplicate data entry
   8% passed an approval loop that changed nothing
```

**Why it matters strategically** (C, E): it replaces workshop opinion with measured evidence; it gives the Allocation Model an empirical denominator, the business case a real before-state, and value realisation an after-measurement using the same instrument. **It also routinely shows the biggest win needs no AI at all** — and a consultant who opens by finding value that needs no AI is trusted with the AI decisions that follow.

The combination: **Process Mining + GenAI + Agents = Intelligent Process Re-engineering.**

**Decision intelligence**

| Topic | Priority |
|---|---|
| Decision intelligence | M |
| Decision modelling | M |
| Decision automation vs augmentation | M |
| Prescriptive analytics | M |
| Next-best-action | M |
| Decision engines | M |
| Explainable decisioning | M |
| Human decision governance & decision rights | M |

**Insurance is a decision business** (C): should we underwrite · at what price · with what coverage · should we refer · should we investigate · should we pay · should we renew.

**The framing that lands:** *"GenAI improved how fast we produce information. It did not improve the decisions the information was for. Which decisions actually got better, and how would you know?"*

**Agentic process re-engineering** (C): redesigning an entire insurance process around agents — agentic workflows · multi-agent architecture · agent orchestration · permissions · memory · agent-to-agent communication · governance · observability · economics · failure management.

---

### 4.9 Domain 12 — Core Modernisation & Platform Strategy *(new, from C)*

**Insurance core modernisation 2.0**

The central question: **does AI reduce the business case for replacing legacy systems — or can AI agents make legacy systems programmable?**

| Position | Argument | Where it breaks |
|---|---|---|
| AI **weakens** the replacement case | Agents and APIs wrap the legacy core; capability without migration risk | The data model underneath is still wrong |
| AI **strengthens** it | AI value depends on clean, accessible, event-emitting data | Overstates it — much AI value comes from documents the core never held |
| AI **changes its shape** | Progressive strangling, with AI generating the understanding, documentation, tests and mappings that made strangling too expensive | Requires discipline; risk of indefinite half-migration |

Progression: `Legacy PAS → Modern PAS` · `Legacy PAS → API/orchestration → AI` · `Legacy → AI agents → APIs → decision services → modular insurance capabilities`.

**Autonomous software engineering / AI for IT modernisation** (C)

AI coding agents · legacy code understanding · automated testing · test generation · code migration · documentation generation · data migration · reconciliation · cutover automation · application modernization.

The flow: legacy PAS → AI understands 20-year-old code → creates documentation → maps business rules → generates APIs → generates tests → supports migration → human validates.

**API economy → agent economy** (C)

Yesterday system-to-system APIs → today business ecosystem APIs → tomorrow **agent-to-agent interaction**.

Topics: API economy · event-driven architecture · open APIs · ecosystems · **agent protocols** · agent identity · agent permissions · **machine-readable products** · agent-to-agent transactions.

The chain: Customer Agent ↔ Insurance Agent ↔ Broker Agent ↔ Carrier Agent ↔ Reinsurance Agent.

**Digital identity & trust infrastructure** (C)

Digital identity · verifiable credentials · digital signatures · zero-trust architecture · consent management · customer identity · business identity · **agent identity** · machine identity.

The question: *if an AI agent buys insurance on behalf of a customer, how does the insurer know the agent was authorised to act — and what happens to the contract if it was not?*

**AI procurement & vendor strategy** (C)

Evaluate: hyperscalers · foundation models · AI platforms · insurance platforms · InsurTechs · AI startups · SaaS · build vs buy · partner vs acquire.

Criteria: capability · data rights · security · integration · cost · model flexibility · regulatory posture · scalability · **vendor lock-in** · insurance-specific IP.

**Ecosystem & platform strategy** (C)

Carrier ↔ MGA ↔ broker ↔ InsurTech ↔ platform ↔ data provider ↔ reinsurer ↔ AI provider. Platform economics · network effects · ecosystem strategy · partner strategy · API ecosystems · embedded distribution · marketplace models.

---

### 4.10 Domain 10 — Consulting, GTM & Executive Advisory

**Consulting craft** (B, D)

| Topic | Priority |
|---|---|
| The engagement lifecycle: diagnose → design → deliver | M |
| 12-step hypothesis-driven discovery | M |
| Hypothesis & experiment design | M |
| Stakeholder management | M |
| Executive storytelling & presence | M |
| The Three-Solutions rule | M |
| Trusted-advisor skills | M |
| Practice building: POV, reputation, GTM | M |
| Proposal and RFP work | S |
| Outcome-based commercial models | S |

**The offer ladder** (D)

| # | Offer | Duration | Buyer |
|---|---|---|---|
| ① | Deterministic Boundary Audit of a stalled pilot | 2 weeks | CDO / Head of AI |
| ② | AI Opportunity Strategy | 4–6 weeks | CIO / CDO |
| ③ | AI Product Definition & Build | 8–12 weeks | CUO / COO |
| ④ | AI Value Assurance | ongoing | CFO / CDO |
| ⑤ | AI Risk & Insurability Assessment | 3–4 weeks | CRO / product team |
| ⑥ | **AI Resilience & Exit Review** ([Framework 11](#41711-framework-11--the-ai-failure--recovery-plan)) | 2–3 weeks | CRO / COO |

**Why ⑥ is a strong wedge alongside ①.** It requires no belief in your broader thesis, it addresses a fear the buyer already holds (Domain 15), and operational-resilience obligations mean somebody has to answer it eventually. *"If your model provider withdrew this service in thirty days, what happens to this process?"* is a question most insurers cannot currently answer.

#### 4.10.1 Communication & executive craft

*The skill that converts everything else into influence, and the one most often assumed rather than taught.*

| Topic | Priority |
|---|---|
| **Pyramid principle / SCQA** — answer first, then support | M |
| The one-page storyline before any slide is made | M |
| Executive writing — brevity, the lead sentence, no build-up | M |
| Slide craft — one message per slide, the message as the title | M |
| **Data visualisation for executives** — the chart that makes the decision obvious | M |
| Handling the hostile question — acknowledge, reframe, answer, offer alternatives | M |
| Whiteboard fluency — drawing the architecture live | M |
| Running a workshop that produces a decision, not notes | M |
| Written deliverables — the memo, the POV, the board paper | M |
| Saying "I don't know" credibly, and what to say next | M |

#### 4.10.2 Commercial & engagement management

Proposal and RFP construction · scoping and estimating AI work · **pricing an engagement** (fixed, T&M, outcome-based) · statements of work and acceptance criteria for advisory work · managing scope change · risk sharing and liability in AI engagements · client relationship and account growth · **the ethics of selling AI you would not build** · partner and subcontractor management.

---

### 4.11 Domain 13 — AI Evaluation, Quality & Assurance

*A single backlog line in every source plan. For an AI product manager it is the centre of the role, and it is the capability you already have that competitors do not.*

**Why it is load-bearing.** You cannot write acceptance criteria, hold a launch gate, prove value to a CFO, detect degradation, or evidence oversight to a regulator without evaluation. Every other domain quietly depends on it: the metric tree (§4.2), the business case (§4.6), governance (§4.7), the autonomy ladder (§6 #1), and the AI insurability score (Framework 8) all consume evaluation output.

**4.11.1 Foundations**

| Topic | Priority |
|---|---|
| Gold sets — design, authoring, sizing, maintenance | M |
| **Provenance of a test set** — authored vs. sampled vs. synthetic, and what each can and cannot prove | M |
| Ground truth in domains where experts disagree | M |
| Offline vs. online evaluation | M |
| Regression testing for probabilistic systems | M |
| Benchmark vs. bespoke evaluation | M |
| Inter-rater agreement among SMEs | S |

**4.11.2 Methods**

| Topic | Priority |
|---|---|
| Exact-match, fuzzy and semantic scoring | M |
| **LLM-as-judge** — where it works, where it silently fails, and why a judge must never be the only check | M |
| Rubric design for subjective outputs | M |
| **Citation verification** — re-reading the source before displaying a claim (UC4/UC5 pattern) | M |
| Groundedness & faithfulness measurement | M |
| Hallucination detection | M |
| Retrieval evaluation — recall@k, precision, re-ranking impact | M |
| **Agent trajectory evaluation** — judging the path, not just the answer | M |
| Task completion and multi-step success | M |
| Red-teaming and adversarial evaluation | M |
| A/B testing and controlled experiments in production | M |
| Counterfactual and causal evaluation of business impact | S |

**4.11.3 Operations**

Continuous evaluation in CI · **drift detection** · prompt and model version pinning · evaluation cost management · alerting thresholds · dashboards and who reads them · the **override log** as an evaluation signal · incident triage from an eval failure · **what a failing eval should block** (the launch gate) · re-baselining after an intentional change.

**4.11.4 The honesty discipline**

*This is the part that makes evaluation credible rather than decorative, and it is a genuine differentiator in a market full of green ticks.*

- A suite that never ran must report **"never run,"** never a pass
- An authored gold set measures **consistency**, not real-world accuracy — say so on the same page as the number
- 100% precision on synthetic fixtures is a regression signal, not evidence of quality
- A guardrail that could not run must say it did not run, and must never delete evidence
- State what each suite **cannot** detect

**The consulting proposition this unlocks:** *AI Value Assurance* (offer ④) — and the winning answer to the hostile objection *"prove the value."*

---

### 4.12 Domain 14 — Insurance Business & Economic Fundamentals

*Full teaching section. Held by experience, which is exactly why it must be written down: every economics, pricing and business-case argument in this roadmap resolves to the arithmetic below, and a guide that assumes it cannot explain why one AI use case is worth ten times another.*

**All figures below are illustrative and chosen for arithmetic clarity, not benchmarks.**

#### 4.12.1 How an insurer makes money — the identity that governs everything

An insurer's operating result reduces to one identity:

```text
        Premium earned
      − Claims incurred            → LOSS RATIO      (claims ÷ premium)
      − Expenses + commission      → EXPENSE RATIO   (expenses ÷ premium)
      ─────────────────────────────
      = Underwriting result        → COMBINED RATIO  (loss % + expense %)
      + Investment return on float
      ─────────────────────────────
      = Operating profit
```

**The combined ratio is the number.** Below 100% the insurer makes an underwriting profit; above 100% it is paying for the privilege of holding premium and relying on investment income to rescue the result.

**Worked example — a £500m GWP commercial insurer:**

| Line | % | £m |
|---|---:|---:|
| Premium earned | 100% | 500 |
| Claims incurred | 62% | 310 |
| Acquisition/commission | 18% | 90 |
| Operating expenses | 15% | 75 |
| **Combined ratio** | **95%** | |
| **Underwriting profit** | **5%** | **25** |

**Vocabulary to hold precisely:** GWP (gross written) · NWP (net of reinsurance) · written vs. **earned** (a 12-month policy written in December earns mostly next year — which is why value from an underwriting change appears with a lag) · gross vs. net · attritional vs. large vs. catastrophe losses · **loss ratio on an accident year vs. underwriting year basis** · the float (premium held before claims are paid).

#### 4.12.2 The lever comparison — the most important arithmetic in this document

*This is what converts a technology conversation into a CFO conversation. Teach it with the numbers on the page.*

Take the insurer above. Compare two AI initiatives:

**Initiative A — an underwriting copilot that saves administrative time.**
100 underwriters × 30% admin time × £100k loaded cost = £3m addressable. Halve it → **£1.5m**. That is 0.3 points of expense ratio. And per §4.6, it is *capacity released*, not cost removed, unless someone acts on it.

**Initiative B — better risk selection that improves the loss ratio by 2 points.**
2% × £500m = **£10m**, straight to underwriting profit.

> **£10m vs £1.5m — from the same insurer, in the same year.** Initiative B is worth roughly seven times Initiative A, and it does not require anyone to leave.

**The teaching point:** most insurance AI portfolios are built almost entirely of Initiative A — productivity in operations. **The loss ratio is the larger lever and the harder one**, which is precisely why it is under-served and where a strategist should look first. Ask of any use case: *does this touch the loss ratio, the expense ratio, or neither?*

**The honest counterweight**, which must be taught alongside it: expense-ratio gains are **measurable, attributable and quick**; loss-ratio gains are **slow, noisy and contested** — you may wait a full development period to know whether risk selection improved, and the actuary will reasonably argue it was the market, not your model. That is a *measurement* problem, not a value problem, and it is exactly what §4.11 (evaluation) and controlled impact evaluation exist to solve.

**The third lever nobody lists:** **growth**. Faster quoting wins business. A 5% increase in bound premium at a 95% combined ratio adds £1.25m of underwriting profit *and* £25m of premium — often the easiest AI value to prove, because conversion is measurable in weeks.

#### 4.12.3 Reserving — and why AI touches it more than people expect

**Case reserves** are set per known claim. **IBNR** (incurred but not reported) covers claims that have happened but not yet surfaced. Together they are the insurer's largest balance-sheet liability, and they are estimates.

**Reserve development** is the movement of those estimates over time. Favourable development releases profit; adverse development destroys it — and is the classic cause of a sudden loss for an insurer that looked profitable.

**Why an AI strategist must care** — three specific connections most technologists miss:

1. **Changing claims handling changes the data the actuary reserves on.** If AI accelerates settlement, historic development patterns no longer hold; the chain-ladder assumption of a stable pattern breaks. **Tell the actuary before you deploy, not after.**
2. **Reserve recommendation is a high-blast-radius use case.** A model nudging case reserves systematically moves a balance-sheet number, which is exactly why it belongs behind a hard human gate and never in an autonomous rung.
3. **Faster, better claims triage can genuinely reduce ultimate cost** — early intervention on claims that would otherwise develop badly (particularly bodily injury and liability). This is one of the few AI use cases that hits the loss ratio directly, which by §4.12.2 makes it disproportionately valuable.

**Also cover:** the actuarial control cycle · chain ladder and Bornhuetter–Ferguson conceptually (enough to follow the conversation, not to perform it) · **Solvency II** and risk-based capital · the SCR and why capital efficiency is a strategic goal · **IFRS 17** at the level of knowing when it constrains a design · rating agency perspective · regulatory reporting obligations.

#### 4.12.4 Reinsurance — the vocabulary for the AI accumulation argument

| Concept | Meaning |
|---|---|
| **Treaty vs. facultative** | Automatic cover for a class vs. individually negotiated for one risk |
| **Proportional** (quota share, surplus) | Reinsurer takes a share of premium and losses |
| **Non-proportional** (excess of loss, stop loss) | Reinsurer pays above a retention |
| **Retention / attachment / limit** | What the insurer keeps, where cover starts, where it ends |
| **Aggregation** | Multiple losses from one event treated as one |
| **Retrocession** | Reinsurance of reinsurers |

**Why it matters for AI, and why your background converts here:** §6 #3 (systemic AI accumulation) is a *reinsurance* argument, not a technology one. The question "how much correlated AI exposure sits in this portfolio?" is structurally the same question as hurricane aggregation — with no event definition, no historical loss data, and a correlation that changes each time a provider updates a model. **Being able to say that in reinsurance vocabulary is what makes the AI risk position credible to the people who buy it.**

Also: the reinsurer's view of a cedant's **data quality** is a live commercial issue — and it is the bridge from UC5 (bordereaux quality) to a reinsurance conversation.

#### 4.12.5 The value chain and where margin actually sits

```text
Product development → Distribution → Underwriting → Policy admin →
Claims → Reinsurance → Finance & reporting
```

**Distribution models and their economics** — the part that determines what AI does to whom:

| Model | Who owns the customer | Margin structure | What AI changes |
|---|---|---|---|
| Direct | Insurer | No commission; high acquisition cost | Acquisition efficiency, conversion |
| Broker | Broker | 10–30% commission | Submission quality, speed-to-quote wins share |
| Agent/tied | Shared | Commission + overrides | Advice quality, next-best-action |
| **MGA / delegated authority** | MGA | Fee + profit commission; insurer delegates underwriting | **Oversight and bordereaux — the UC5 wedge** |
| Affinity/embedded | Partner | Revenue share | Contextual offer, agentic commerce |
| Comparison | Aggregator | Per-lead/per-sale | Price transparency compresses margin |

**The strategic read to teach:** margin concentrates where *friction* and *expertise* live. AI reduces both. That is the mechanism behind §4.15.2 (search friction and the agent economy) — and it is why distribution is the most strategically exposed part of the chain, not the most obviously automatable one.

#### 4.12.6 Lines of business — and what makes a line AI-friendly

| Line | Frequency | Severity | Data | Decision complexity | AI readiness |
|---|---|---|---|---|---|
| Personal motor | High | Low | Rich, structured | Low | **Highest** — volume + data + simple decisions |
| Household | High | Low–med | Good | Low | High |
| SME commercial | Medium | Medium | Mixed | Medium | High — the growth area |
| Commercial property | Low | High | Documents + CAT models | High | Medium |
| Casualty/liability | Low | High, long-tail | Sparse, narrative | **Very high** | Lower — and this is where judgement stays |
| Cyber | Growing | Volatile | Fast-changing, external | High | Medium — evidence-rich |
| Marine/aviation/energy | Very low | Very high | Bespoke documents | Very high | Document intelligence only |
| Financial lines (D&O, PI) | Low | High | Narrative | Very high | Lower |

**The rule this table teaches:** AI applicability rises with **volume × data quality × decision simplicity**, and falls with **severity × tail length × narrative dependence**. High-frequency/low-severity lines automate; low-frequency/high-severity lines get *augmented* and keep the human. It is also why **specialty is a document-intelligence problem, not a decision-automation problem** — which is exactly the shape of UC4 and UC5.

#### 4.12.7 The insurance cycle

Hard market (rates rising, capacity scarce, underwriting discipline) vs. soft market (rates falling, capacity abundant, terms loosening). Rate adequacy · capacity · reserve releases masking soft-market results.

**Why a strategist tracks it:** appetite for AI investment is **counter-cyclical to comfort**. In a hard market insurers are profitable and disinclined to disrupt what is working; in a soft market they need the expense ratio and cannot fund the change. The pitch must be tuned accordingly — **growth and speed-to-quote in a hard market, expense and loss-ratio defence in a soft one.** Same technology, different argument.

---

### 4.13 Domain 15 — Trust, Adoption & the Fear Barrier

*The highest-leverage domain in this document, and the one no source plan treated as strategy. Every plan treats fear as a change-management footnote. It is the actual binding constraint.*

**The reframe.** Most AI consulting sells **capability** — here is what you could build. At most insurers capability is not what is missing. What is missing is **permission**: no individual is willing to personally own the downside of an AI-influenced decision that goes wrong. A programme stalls not because the model underperforms but because **the person who must sign has no cover.**

> **Sell permission, not capability.** The deliverable is not "here is what AI can do." It is "here is the structure under which a named person can safely say yes."

**4.13.1 Diagnosing the fear — it is never generic**

Different fears need different interventions. Misdiagnosis is why adoption programmes fail.

| Fear | Who holds it | What it sounds like | What actually resolves it |
|---|---|---|---|
| **Personal liability** | Underwriter, claims handler, signer | *"If I accept its recommendation and it's wrong, is that on me?"* | Explicit accountability architecture and a written decision-rights model — not training |
| **Professional identity** | Underwriters, actuaries, senior handlers | *"My judgement is what I'm paid for"* | Genuine augmentation with the consequential call retained — and it must be true |
| **Replacement** | Operational staff | *"Am I training my replacement?"* | Honest workforce answer; ambiguity breeds worse rumours than bad news |
| **Regulatory** | CRO, compliance, legal | *"This will get us fined"* | Classification, three mitigations, and a documented oversight mechanism |
| **Reputational** | Board, CEO, comms | *"One bad decision in the press"* | Blast-radius analysis and reversibility design |
| **Competence exposure** | Executives | *"I don't understand it and can't ask"* | Private, jargon-free briefing; never expose it in a group setting |
| **Data leakage** | CISO, DPO | *"Where does our data go?"* | Architecture, residency, contractual data rights — UC2's local-first stack is a live answer |
| **Lock-in** | CIO, procurement | *"We'll be captive"* | Model gateway, exit plan, portability evidence |
| **Being wrong in a new way** | Everyone | *(unspoken)* | Precedent — a small, reversible success in the same building |

**4.13.2 The accountability architecture**

*The core instrument of this domain, and a genuine gap in the market.*

Who is accountable for an AI-influenced decision · what the human is accountable **for** (the decision, or the review of the decision?) · what evidence discharges that accountability · **what happens to the person if it goes wrong** — stated in advance, in writing · escalation and dissent paths · the difference between *sign-off* and *oversight* · delegation of authority to a system, and whether that is even permissible · documentation that would satisfy a regulator, an auditor and an employment tribunal.

**The question that unblocks more programmes than any technical fix:** *"When this is wrong — and it will be — who is accountable, what happens to them, and have we told them?"*

**4.13.3 Trust engineering**

Trust as a designed property, not a hoped-for outcome: calibrated trust (the goal is *accurate* trust, not maximum trust) · **automation bias** and the rubber-stamp failure · under-trust and shadow workarounds · confidence display · showing the work · the value of visible, honest failure · **earned autonomy** — systems that start narrow and expand as evidence accumulates · trust recovery after an incident · trust as an asset that compounds and an asset that can be destroyed in one event.

**4.13.4 The economics of inaction**

*Almost nobody quantifies this, and it is the other half of every business case.*

The cost of **not** adopting: competitive position, cost base, talent attraction, the compounding data disadvantage. **Fear asymmetry** — the cost of a visible AI error is vivid, personal and attributable; the cost of not adopting is invisible, diffuse and attributable to nobody. **That asymmetry is rational for the individual and irrational for the firm**, which is precisely why it must be addressed structurally rather than by exhortation. Option value of moving early. The cost of delay expressed as a number.

**4.13.5 Safe-to-fail design**

Reversibility as the primary design goal · small blast radius by construction · shadow mode and parallel running · progressive rollout by segment · kill switches and rollback · **pre-mortems** · pre-agreed failure thresholds and who pulls the plug · blameless post-incident review · publishing internal failures as a maturity signal.

**4.13.6 Organisational antibodies**

Risk, compliance, legal, procurement, IT security and works councils as **stakeholders to design with, not obstacles to route around**. Early engagement as speed, not delay · finding the one control that unblocks ten objections · the "no" that is really an unanswered question · building an internal coalition · the sponsor's real role.

**The consulting proposition this unlocks:** the Deterministic Boundary Audit (offer ①) is really a *fear* instrument — it tells a named person exactly what they are and are not accountable for. That is why it sells.

---

### 4.14 Domain 16 — AI Evolution & Strategic Anticipation

*A strategist advises on a moving target. Advice calibrated to today's capability and today's prices is wrong within a year — in both directions.*

**4.14.1 The curves that matter**

| Curve | Strategic implication |
|---|---|
| **Inference cost per unit of capability** — falling steeply and repeatedly | **Build for the cost curve, not today's cost.** Use cases that fail the business case today pass in 12–24 months. Sequencing must anticipate this, or you kill things that were merely early |
| **Capability** — and whether scaling continues, plateaus, or shifts to test-time compute | Determines whether "wait for the model to improve" is a strategy or an excuse |
| **Context windows** — growing | Weakens retrieval-for-fit; does **not** weaken retrieval-for-citation. Know the difference |
| **Small & on-device models** — improving fast | Unlocks data-residency and privacy-constrained use cases that are currently blocked |
| **Open-weight vs frontier** | Sovereignty, control, cost, and the EU/UK residency conversation |
| **Reasoning / test-time compute** | Changes unit economics: pay more per query for a better answer. A product decision, not an infrastructure one |
| **Agent reliability over long horizons** | The gating factor for autonomy rungs 4–5 |

**4.14.2 Where durable advantage sits when models commoditise**

*The most important strategic question in this domain.*

If model capability converges and cost collapses, the model is not the moat. Durable advantage sits in: **proprietary data** and the rights to use it · **distribution** and customer access · **workflow integration** — being in the system of record · **trust and brand** · **regulatory permission and licences** · **evaluation and domain gold sets** (rare, expensive, defensible) · talent and operating capability.

**The consequence to tell clients plainly:** an insurer investing heavily in *models* is investing in the layer that is commoditising. Investment belongs in the layers that are not.

**4.14.3 Anticipation as a method**

Signposts and indicators rather than predictions · scenario sets with trigger conditions · **no-regrets moves** that pay off across all scenarios · option-preserving decisions vs option-foreclosing ones · **the reversibility premium** — under uncertainty, pay for the ability to change your mind · time-boxing bets · knowing which decisions to defer and which to make now.

**4.14.4 The technology watch list**

Multi-agent systems · long-horizon autonomy · memory and continual learning · multimodal and document-native models · world models and simulation · synthetic media and **the verification crisis** (deepfaked FNOL evidence, fabricated documentation — a direct claims-fraud consequence) · AI-generated software and what it does to IT cost structures · compute geopolitics, export controls and sovereign AI · energy constraints on compute.

**4.14.5 Reading the market, not the hype**

Distinguishing a demo from a deployment · reading vendor claims critically · **what "in production" actually means** · adoption statistics and their methodology · separating capability announcements from availability · knowing which analysts and sources are worth time.

---

### 4.15 Domain 17 — Second-Order Effects & Contrarian Strategy

*"And then what happens?" asked three times. This is where a lead strategist separates from a good consultant, because these questions have no settled answers and executives are not being asked them by anyone else.*

**4.15.1 What if AI actually works?**

The question almost nobody in insurance asks out loud:

> **If AI genuinely reduces loss frequency and severity, premium pools shrink.** Insurance revenue is a function of risk. Reduce the risk and you reduce the revenue base.

Every insurer's prevention strategy contains an unexamined assumption: that they can prevent the losses *and* keep the premium. Sub-questions a lead strategist must have a view on: who captures the value of a prevented loss — insurer, customer, or a third party? · does prevention become a service line with its own pricing? · what happens to a business model built on float when claims fall? · does the industry shrink, or does it move into new risk pools (AI risk, cyber, climate, intangibles)? · **is prevention a growth strategy or a managed decline?**

**4.15.2 Two-sided AI and the inversion of information asymmetry**

Insurance economics assume the insurer knows more, or at least can price the gap. When **every customer has an agent optimising against the insurer's agent**: adverse selection intensifies · disclosure and fair-presentation duties strain when the discloser is a model · price discovery becomes instantaneous and costless, compressing margin · underwriting arbitrage is found and exploited at machine speed · loyalty and inertia — a large hidden profit pool — disappear.

**Game-theoretic framing:** what is the equilibrium when both sides automate? Who benefits from transparency, and who has been quietly benefiting from friction?

**4.15.3 Moral hazard and behaviour under continuous monitoring**

Continuous monitoring changes the insured's behaviour, not just the insurer's knowledge · the surveillance/consent boundary · who owns the behavioural data · what happens when the insurer knows a loss is likely and does not intervene — **a new liability surface** · fairness when monitoring capability is unevenly distributed.

**4.15.4 Systemic and concentration effects**

If most insurers use the same three foundation models: **correlated underwriting error at industry scale** · herd behaviour in pricing · the same blind spots everywhere at once · what a regulator does about model concentration · systemic risk in the *supply* of AI, not just its use. Connects to §6 #3.

**4.15.5 When not to use AI — a formal negative framework**

*A named artifact worth building, because nobody sells one.*

Signals that the answer is no: the decision is not reversible and not verifiable · the volume does not justify the lifecycle cost · the process is broken and AI would industrialise the breakage · the data would have to be created to train on · the regulatory burden exceeds the value · a deterministic rule already works · the real problem is organisational, not informational · **you cannot state what "wrong" looks like.**

**The strategist's asymmetric credibility:** the person who says "not this one, and here's why" is trusted on the ones they do recommend.

**4.15.6 Reversibility, exit and un-adoption**

How do you *stop* using AI? Vendor exit and model migration · repatriating a capability · what happens to skills that atrophied · contractual exit rights · data portability and retrieval on exit · **the dependency you are creating on purpose, and whether it is priced.**

**4.15.7 Insurance as an enabler of the AI economy**

The inversion worth holding as a POV: insurance has historically **unlocked** economic activity by pricing and absorbing risk — shipping, aviation, construction, satellites. If AI adoption is currently gated by unquantified liability, then **insurance is a precondition for the AI economy, not merely a market within it.** That reframes the industry's role from spectator to enabler, and it is a genuinely strong keynote thesis.

---

### 4.16 Domain 18 — Lead Strategist Craft

*What separates a lead strategist from a very good consultant: shaping the market rather than responding to it, and building capability in others rather than only exercising your own.*

**4.16.1 Market shaping**

Participating in standards and industry bodies (ACORD, Lloyd's market groups, trade associations) · responding to regulatory consultations · **defining vocabulary others adopt** — the highest form of influence · publishing research rather than opinion · speaking at the events that matter rather than all of them · building the reference position: being cited, not just read.

**4.16.2 Practice and capability building**

Building a team and a method rather than personal delivery · productising expertise into repeatable assets (this repo's `skills/` folder is the pattern) · training and mentoring · quality control across engagements you do not personally run · knowledge management · **the transition from being the expert to building experts** — and the identity shift it demands.

**4.16.3 Judgement under uncertainty**

*Rarely taught, highly teachable, and unusually rare.*

Calibrated forecasting and probabilistic thinking · base rates · **decision journals** — recording the decision and its reasoning at the time, so calibration can be checked later · distinguishing a bad outcome from a bad decision · pre-mortems · steelmanning the opposing view before arguing yours · **intellectual honesty as a competitive advantage** — being the person whose caveats are trusted.

**4.16.4 The commoditisation question — applied to yourself**

*The most uncomfortable and most important item in this document.*

Every framework in this roadmap can be copied. Within a few years, "AI strategy for insurance" will be a crowded category with commoditised frameworks. **What is your position then?**

Candidate answers, in ascending durability: frameworks (weakest — copyable) → case studies → **built systems and the scar tissue from them** → proprietary evaluation data and domain gold sets → **a named point of view others argue with** → relationships and track record → the ability to be right early, repeatedly.

**The strategic implication for how you spend the next three years:** invest disproportionately in the bottom four. The Deterministic Boundary is a named POV; UC1–UC5 are built systems; the eval layer is proprietary evaluation capability. **Those are the durable assets. The frameworks are the entry ticket, not the moat.**

**4.16.5 Board-level and non-executive track**

Fiduciary duty and AI oversight · what a board actually needs to know vs. what it is usually shown · AI in the risk register · disclosure obligations · advising a board rather than a function · the NED path as a long-term destination.

---

### 4.17 Domain 19 — AI Failure, Exit, Fallback & Recovery

*Every plan in this document describes how AI succeeds. None describes what happens when it does not. That omission is not a detail — **it is the question a CRO, a COO and a regulator will each ask first**, and the inability to answer it is a common reason a business case is refused.*

**A terminology correction carried through this document.** "Exit criteria" is used in two different senses and they must not be confused:

| Term | Meaning | Where |
|---|---|---|
| **Program exit criteria** | How you know the *learning program* is complete | [§7.1](#71-exit-criteria--how-you-know-the-program-is-finished) |
| **Initiative kill criteria** | The pre-agreed conditions under which an *AI initiative is stopped* | §4.17.3 below |

#### 4.17.1 Why AI failure is structurally different

*The single most important idea in this domain, and the reason fallback deserves more attention for AI than for conventional automation.*

> **Human errors are random, varied and self-limiting. AI errors are correlated, systematic and unbounded.**

An underwriter having a bad day misprices a handful of risks, differently each time, and a colleague notices. A model with a subtly wrong prompt misprices **every** risk it touches, **identically**, until someone detects it. The same property that makes AI valuable — consistency at scale — is exactly what makes its failures scale too.

Four consequences that should shape every design:

1. **Silent systematic failure is the dominant risk, not loud failure.** Loud failures get fixed within hours. A model quietly extracting the wrong field on 3% of submissions can run for a year.
2. **Detection matters more than prevention.** You cannot prevent all failure; you can decide how long it runs before you notice. **Time-to-detection is the metric to design against.**
3. **The blast radius is the whole population**, not one transaction — which is why §4.3's allocation model scores blast radius and reversibility as first-class dimensions.
4. **Remediation cost scales with undetected duration**, and it is superlinear once redress, interest, complaints handling and regulatory attention are included.

#### 4.17.2 The failure taxonomy — eleven levels, each with a different fallback

*Failure is not one event. Teaching it as one is why fallback plans are usually inadequate.*

| # | Level | Example | Fallback that applies |
|---|---|---|---|
| 1 | **Request** | Timeout, malformed output, refusal | Retry with backoff · schema validation · repair prompt |
| 2 | **Transaction** | One submission extracted wrongly | Confidence threshold → human review queue |
| 3 | **User/session** | The user cannot complete their work | Manual path always reachable; never a dead end |
| 4 | **Model** | Drift, degradation, silent provider update | Version pinning · continuous eval · rollback to last-good |
| 5 | **Component** | Vector index corrupt, retrieval returning nothing | Component health checks · degrade to no-retrieval with a warning, never to silent no-citation |
| 6 | **System** | The workbench is down | Deterministic/legacy path · documented manual procedure |
| 7 | **Provider** | Outage, rate limit, deprecation, price change, T&C change | Model gateway · multi-provider failover · cached responses |
| 8 | **Product** | It works but nobody uses it | Adoption diagnosis (Domain 15) → pivot or kill |
| 9 | **Program** | Pilots never scale | Turnaround (§4.17.9) |
| 10 | **Strategic** | The vendor is acquired; the regulation changes; the bet was wrong | Exit plan · reversibility · un-adoption (§4.15.6) |
| 11 | **Reputational / regulatory** | An incident becomes public or supervised | Crisis response · redress · remediation programme |

**The teaching point:** most "AI resilience" conversations only address levels 1–2. Levels 8–11 are where the money and the careers are lost.

#### 4.17.3 Kill criteria — pre-committed, not improvised

*Judgement in flight is unreliable because sunk cost, sponsor ego and career exposure all push one way. The only reliable moment to define failure is **before you start**.*

**Define at initiation and put in writing:**

- **Value tripwires** — the metric levels below which the initiative stops (e.g. *"if human override exceeds 40% after eight weeks of live use, we stop"*)
- **Time and budget boxes** — with a hard review, not a soft one
- **Technical floors** — the gold-set threshold below which it does not ship, agreed *before* the number is known
- **Adoption floors** — usage below which value cannot be realised regardless of quality
- **The named decision-maker** — who has authority to kill, and who explicitly does not
- **The review cadence** and what evidence is presented at it

**The four verdicts** at any gate — force a choice among all four, never just "continue/stop":

| Verdict | When |
|---|---|
| **Persevere** | Thesis intact, evidence trending right |
| **Pivot** | The problem is real, the approach is wrong |
| **Pause** | Blocked by a precondition outside the team's control; state the reopening condition |
| **Kill** | The thesis is disproven, or the value cannot be verified |

**Pathologies to name explicitly and teach the counter to:**

- **Escalation of commitment** — more funding *because* of what was already spent
- **The zombie project** — never delivering, never killed, quietly consuming budget and credibility
- **Success theatre** — redefining success downward until the pilot "succeeded"
- **Pilot purgatory as a decision** — refusing to kill *or* scale is itself a choice, and the most expensive one
- **The unfalsifiable business case** — no stated condition would ever prove it wrong

> **A consultant who writes the kill criteria into the plan is trusted more, not less.** It is the clearest possible signal that you are not selling hours.

#### 4.17.4 Fallback architecture — designed, not improvised

**The degradation ladder** — every AI-touched process should have an explicit, tested path down:

```text
        FULL AI PATH
             │  (confidence below threshold, or component unhealthy)
             ▼
     AI + MANDATORY HUMAN REVIEW
             │  (model or provider unavailable)
             ▼
   DETERMINISTIC RULES / LEGACY ENGINE
             │  (system unavailable)
             ▼
      DOCUMENTED MANUAL PROCEDURE
             │
             ▼
   EXPLICIT SERVICE SUSPENSION + COMMS
```

**The design rules:**

- **Every rung must be tested, not assumed.** An untested fallback is a hope.
- **Degrade loudly, never silently.** A system that quietly stops citing sources is more dangerous than one that stops working.
- **Never degrade into a dead end** — the user must always have a path to complete the work.
- **Keep the deterministic path alive.** The rules engine the AI replaced is your fallback; decommissioning it converts a degradation into an outage.
- **Fail closed on consequential actions, fail open on advisory ones.** A pricing engine that cannot verify itself must stop; a summarisation aid can degrade to "unavailable."

**Mechanisms:** circuit breakers · feature flags and kill switches (per use case, not global) · confidence thresholds and routing · human review queues with real capacity · **multi-provider failover via the model gateway** · cached and stale-but-labelled responses · queueing and backpressure · rate-limit handling · timeout budgets · schema validation on every model output.

#### 4.17.5 The capacity atrophy trap — the insurance-specific one

*The failure mode that no business case in this document, or any I have seen, funds.*

> **You cannot fall back to humans you have made redundant, or to skills that have decayed.**

If AI handles 80% of submissions and the team is cut accordingly, then the day the AI fails you have 100% of the work and 20% of the capacity. The fallback exists on paper and not in the building. Worse, it degrades quietly:

- **Headcount atrophy** — the capacity is gone and cannot be rehired at short notice
- **Skill atrophy** — underwriters who only review AI output for two years lose the ability to originate the judgement
- **Knowledge atrophy** — the manual procedure is undocumented because everyone knew it
- **Automation bias compounding it** — reviewers who have never seen the system be wrong stop genuinely reviewing

**What to teach as the answer:**

- Fallback capacity is a **funded line item**, not an assumption — and it belongs in the [business case](./insurance-ai-product-strategy-program/frameworks.md#framework-5--ai-business-case-calculator) cost side, where no plan currently puts it
- **Deliberate practice**: route a sample to full manual handling to keep skills live — treat it as a training cost, not waste
- **Documented procedures kept current** and periodically exercised
- Retain judgement on the hardest segment rather than automating top-down
- **Phase capacity reduction behind demonstrated resilience**, not behind demonstrated accuracy

**The line that lands with a COO:** *"Your AI business case assumes the AI works. Your operating model should assume it sometimes doesn't. Right now those are the same document, and that is the problem."*

#### 4.17.6 Recovery mode — the incident lifecycle

**Detect → Triage → Contain → Remediate → Recover → Learn.**

| Stage | Content |
|---|---|
| **Detect** | Monitoring and alerting thresholds · drift signals · **override-rate spikes as an early warning** · complaint and escalation patterns · the deliberately hard question: *what would this look like if it were failing right now?* |
| **Triage** | Severity classification · **is it wrong, or just degraded?** · scope: how many transactions, over what period · is it still running? |
| **Contain** | Kill switch · feature flag off · route to fallback rung · **stop the bleeding before diagnosing** |
| **Remediate** | Rollback model/prompt/index version · fix forward only when the fix is verifiable · re-run the gold set before restoring |
| **Recover** | Backlog reprocessing · queue drain · **decisions already made** (§4.17.7) · restore service in stages |
| **Learn** | Blameless post-mortem · root cause · add the failure to the gold set as a permanent regression test · re-baseline · update the risk register |

**The discipline that separates good from adequate:** every incident produces a **new gold-set case**. A failure that cannot recur is worth what it cost; a failure that can recur was wasted.

#### 4.17.7 Remediation & redress — the forgotten cost

*The tail risk that turns an incident into a balance-sheet event, and the part nobody models.*

When an AI has been wrong for a period, the wrong decisions have already reached customers. In insurance that means:

- **Wrongly declined submissions** — lost business, and potentially unfair-treatment exposure
- **Wrongly priced policies** — refunds, re-rating, and a reserving question
- **Wrongly denied or underpaid claims** — redress, interest, complaints, Financial Ombudsman referrals
- **Wrongly flagged fraud** — customer harm, and discrimination exposure if the error is patterned
- **Wrong breach allegations against a coverholder** (the UC5 case) — commercial relationship damage that no refund repairs
- **Wrong regulatory returns** — reporting failures compounding the original error

**The work this triggers:** identifying every affected case (which requires the audit trail to have existed *in advance*) · quantifying detriment · a redress methodology · customer and regulator notification · complaints capacity · provisioning · and a public explanation.

**The systemic scenario to teach:** because AI errors are correlated (§4.17.1), insurance has a plausible path to a **mass-redress event** — one model, one wrong assumption, applied uniformly across a book for months. That is a materially different risk shape from the same error made by a hundred humans, and it is the single strongest argument for the audit trail, the citation guardrail and the human gate being **design requirements rather than nice-to-haves**.

#### 4.17.8 Operational resilience, third-party risk & regulatory exit

Important business services and **impact tolerances** · mapping AI into critical business services · **model providers as critical third parties** · concentration risk when the market depends on a handful of providers · substitutability — can you actually switch, and have you proved it? · **regulator-expected exit plans for material outsourcing** · contractual rights: notice of model change, audit, data return, continuity of service · BCP and DR for AI components · scenario testing and severe-but-plausible scenarios.

**The question a supervisor will ask, and most insurers cannot answer:** *"If your model provider withdrew this service in thirty days, what would happen to this business process?"*

#### 4.17.9 Program-level turnaround

Diagnosing *why* an AI program stalled — capability, data, adoption, sponsorship, governance, or value that was never real · the four causes of pilot purgatory (§4.4) · restart vs. recover vs. terminate · **salvaging value from a failed program** (data assets, evaluation sets, reusable components, and genuine learning) · communicating failure upward without either minimising or catastrophising · protecting the credibility of the *next* initiative, which is usually the real casualty.

#### 4.17.10 Testing your failure paths

*A fallback that has never been exercised is a belief, not a control.*

Failure injection and chaos testing for AI components · provider-outage drills · **tabletop exercises with the business, not just IT** · red-team exercises on the model itself · testing the human fallback at realistic volume · rehearsing the kill switch · verifying rollback actually restores prior behaviour · periodically running the manual procedure end to end.

#### 4.17.11 Framework 11 — the AI Failure & Recovery Plan

**A one-page artifact attached to every AI product canvas**, and a strong standalone consulting offer because almost nobody has one.

| Section | Content |
|---|---|
| 1. Failure modes | What can go wrong, at which of the eleven levels |
| 2. Detection | How we would know, and **how long it would take** |
| 3. Blast radius | Who is affected, how visibly, how reversibly |
| 4. Degradation ladder | The tested path down, rung by rung |
| 5. Fallback capacity | Who does the work, and is that capacity funded and current? |
| 6. Kill switch | What turns it off, who may pull it, how fast |
| 7. Rollback | To what version, verified how |
| 8. Remediation | How affected decisions are found and fixed |
| 9. Notification | Customers, regulators, partners — thresholds and owners |
| 10. Kill criteria | The pre-agreed conditions for stopping altogether |
| 11. Exit plan | Provider substitutability and un-adoption path |
| 12. Test schedule | When each of the above was last exercised |

**The commercial framing:** this converts naturally into offer ⑥ — an **AI Resilience & Exit Review**, sold to a CRO or COO. It needs no belief in your broader thesis, it addresses a fear they already hold (Domain 15), and it is the natural companion to the Deterministic Boundary Audit.

#### 4.17.12 The career plan's own fallback

*The same discipline, applied to this roadmap — because "any AI plan" includes yours.*

**Kill/pivot criteria for the program itself:** if after two phases no framework has been used with a real client or colleague, the problem is not the content — it is that this is being studied rather than applied, and the response is to sell offer ① immediately rather than to keep reading.

**Concentration risk:** the delegated-authority wedge is deliberately narrow (§2). If that market moves — a central platform finally lands, or a vendor commoditises bordereaux processing — the fallback is the broader P&C positioning, which is why the general frameworks are kept general.

**Skill decay:** the depth calibration in [§3.1](#31-the-t-shape-depth-calibration-and-stopping-rules) requires quarterly re-checking against the stopping conditions.

**The honest failure mode of this document:** ~17,000 words of plan and 39 unstarted modules already exist. **The most likely failure is not that the plan is wrong — it is that it is read rather than run.** The tripwire: if no client-facing artifact exists eight weeks from starting, stop planning and ship one.

---

## 5. The Insurance AI use case library

**Domain 4 — full teaching section.** The full taxonomy in two generations, plus the analysis that turns a list into a judgement. Sources A, B.

### 5.0 How to read a use case — the method that matters more than the list

*Every vendor has the list below. What almost nobody has is a consistent way to evaluate an entry on it. Teach this first; the taxonomy is then just inventory.*

**The seven questions to ask of any use case:**

| # | Question | Why it decides |
|---|---|---|
| 1 | **Which ratio does it touch?** | Loss, expense, growth, or none. Per §4.12.2 the loss ratio is ~7× the lever — most portfolios are all expense |
| 2 | **Where is the value density?** | Value concentrates in a few steps, not evenly across a process |
| 3 | **Where does the boundary fall?** | What may the model propose; what may only code decide |
| 4 | **What is the blast radius when wrong?** | And is it reversible before it reaches a customer or regulator? |
| 5 | **What is the unit economics?** | Cost per transaction × volume vs. value per transaction |
| 6 | **How would we prove it worked?** | And does that instrumentation exist today? |
| 7 | **What is the failure mode?** | Specifically — not "inaccuracy" |

**The value-density principle** — the single most useful analytical habit in this domain:

> Within any insurance process, AI value is **not** spread evenly. It concentrates where a human is doing **low-judgement work on high-volume unstructured input** — reading, extracting, summarising, searching, cross-checking. It is *scarce* where the human is exercising the judgement they are actually paid for.

Applied to the underwriter journey, the pattern is consistent across almost every insurer:

```text
receives submission   ██████████  extraction — high value, low judgement
reads documents       ██████████  summarisation — high value
extracts risk info    █████████   structuring — high value
assesses exposure     ████        augmentation; deterministic aggregation
checks appetite       ██          deterministic rules — code, not model
prices                ██          deterministic; never a model
requests information  ███████     drafting + gap detection — high value
refers                ███         routing; deterministic
quotes / binds        █           the decision — human and code
```

**The lesson to teach:** the first three steps carry most of the value and almost none of the risk. **The last three carry almost none of the value and all of the risk.** Portfolios that start at the wrong end of this diagram are why so many pilots stall.

### 5.1 Underwriting

**Current:** submission ingestion · document intelligence / extraction · risk summarisation · exposure extraction · appetite checking · risk scoring · pricing assistance · referral management · underwriting copilots · portfolio analytics · quote recommendation.

**Next generation:** autonomous submission triage · AI risk engineer · AI exposure analyst · agentic underwriting · **continuous underwriting** · dynamic risk monitoring · AI-generated risk narratives.

**The agentic underwriting flow** (B):
```
Submission → Submission Agent → extract data → check appetite →
retrieve loss history → check external data → analyse exposure →
recommend price → flag exceptions → underwriter approval → quote
```
*Note: check appetite, retrieve loss history and recommend price are decision/retrieval/arithmetic steps — deterministic in UC4, for reasons that have not changed.*

**Teaching analysis — underwriting**

| | |
|---|---|
| **Ratio touched** | **All three.** Expense (submission handling), loss (better selection and declining what should be declined), growth (speed-to-quote wins business in a broker market) — which makes underwriting the richest domain in the library |
| **Value density** | Intake, extraction, summarisation, information-gap detection |
| **Boundary** | Model: extract, summarise, draft, flag, narrate. Code: appetite rules, base rates, aggregation, referral routing, sanctions |
| **Blast radius** | Low on extraction (reviewed); **high on pricing and appetite** — a systematically wrong rate applies to every risk bound |
| **Unit economics** | High value per transaction (a submission is worth £000s of premium), so inference cost is rarely the constraint |
| **Proof** | Quote turnaround, submissions per underwriter, hit/bind ratio, declination accuracy, loss ratio by cohort (slow) |
| **Failure modes** | Silently extracting the wrong limit or deductible · plausible-looking hallucinated exposure figures · **quoting on a misread submission** · appetite drift when guidelines change but the config does not |
| **The strategic point** | Speed-to-quote is a *growth* lever, and in a broker market the first credible quote wins disproportionately. This is often the fastest-proving value in the entire library |

### 5.2 Claims

**Current:** FNOL · claims triage · coverage validation · document processing · claims summarisation · fraud detection · damage assessment · reserve recommendation · litigation prediction · claims settlement · claims correspondence · coverage assistance.

**Next generation:** autonomous FNOL · AI claims adjuster · computer-vision claims · predictive settlement · real-time claims orchestration · agentic claims management · **proactive claims prevention**.

**The claims autonomy progression** (B): claims chatbot → claims assistant → AI claims handler → agentic claims → autonomous claims settlement. *The strategist's question at every rung: where should humans remain in the loop?*

**Teaching analysis — claims**

| | |
|---|---|
| **Ratio touched** | **Loss ratio and expense ratio both** — which makes claims the highest-value domain in the library by §4.12.2. Claims *is* the loss ratio |
| **Value density** | FNOL capture, triage/segmentation, document and medical summarisation, correspondence drafting, coverage lookup |
| **Boundary** | Model: summarise, extract, draft, classify, surface. Code: coverage determination, reserve figures, payment authority, fraud-ring connections, settlement calculations |
| **Blast radius** | **The highest in insurance.** A wrong claims decision harms a customer at their worst moment, and is directly regulated under fair-treatment rules |
| **Unit economics** | Very high volume, low value per transaction in personal lines — **the one domain where inference cost genuinely constrains design** and where small-model routing (§4.6) earns its place |
| **Proof** | Cycle time, touch count, leakage, indemnity spend per claim, reopen rate, complaint rate, customer satisfaction |
| **Failure modes** | **Claims leakage** — overpaying through missed recovery or wrong coverage reading · under-reserving that surfaces months later · wrongly denied claims creating redress exposure (§4.17.7) · fraud false positives harming innocent customers |
| **The strategic point** | **Early intervention is the loss-ratio lever.** Identifying at FNOL the claims that will develop badly — particularly bodily injury — and routing them to experienced handlers reduces *ultimate* cost, not just handling cost. That is worth multiples of triage efficiency, and it is measurable only over a development period, which is why it needs controlled evaluation from day one |

### 5.3 Pricing

Predictive pricing · behavioural data · dynamic pricing · real-time risk scoring · alternative data · usage-based insurance · **explainable pricing** · rating factor discovery · regulatory and fairness implications.

**Teaching analysis — pricing**

| | |
|---|---|
| **Ratio touched** | Loss ratio directly, and growth via competitiveness |
| **Value density** | Rating-factor *discovery* and portfolio analysis — **not** the pricing calculation itself |
| **Boundary** | **The strictest in the library.** A model may surface candidate factors, detect segment drift and analyse portfolio performance. **A generative model must never produce a rate.** Rates come from an actuarially governed, versioned, testable engine |
| **Blast radius** | Very high and systematic — a wrong rate applies to every policy bound until detected, and reaches the balance sheet through reserves |
| **Regulatory intensity** | The highest. Pricing is where fairness, proxy discrimination and price-walking rules bite (§4.7.2), and where you must explain an adverse outcome to a regulator |
| **Failure modes** | Proxy discrimination through correlated variables · overfitting to a soft-market period · **feedback loops** — you never observe the loss experience of risks you declined or priced out, so the model's world narrows |
| **The strategic point** | Pricing is where AI meets the actuarial function, and the relationship is the deliverable. **Model risk management (validation, documentation, independent review) is not optional here** — actuaries have run governed models for decades and will judge an AI programme by whether it respects that discipline. Arriving with "the model says" is how a programme loses the actuary permanently |

### 5.4 Distribution

**Current:** broker assistant · agent assistant · customer assistant · product recommendation · quote comparison · cross-sell · embedded insurance · conversational sales · personalisation.

**Next generation:** next-best-action · AI brokers · AI agents as customers · **agentic commerce** · invisible insurance · embedded insurance 2.0.

**Teaching analysis — distribution**

| | |
|---|---|
| **Ratio touched** | Growth and expense (acquisition cost); retention protects earned premium |
| **Value density** | Quote comparison, product matching, submission-quality feedback to brokers, renewal and cross-sell prioritisation |
| **Boundary** | Model: explain, compare, recommend, draft. Code: eligibility, price, coverage terms, regulatory disclosures |
| **Blast radius** | Medium operationally, **high on advice** — a recommendation can constitute regulated advice, which changes the obligations entirely |
| **Failure modes** | Recommending a product the customer is ineligible for · mis-describing coverage (a coverage statement is close to a contractual representation) · **optimising conversion at the expense of suitability** — the fair-treatment trap |
| **The strategic point** | This is the **most strategically exposed** part of the value chain and the least obviously so. Distribution margin rests substantially on search friction and inertia; agents remove both (§4.15.2). The defensive question for any carrier: *what is our position when the customer's agent can compare every market in seconds and never forgets to switch?* |
| **Portfolio gap** | The [Broker AI Assistant](#9-portfolio-prototypes--deliverables) is the one Plan A case not covered by the five portfolios — and this analysis is why it is worth building |

### 5.5 Product management — the AI Product Factory

Business user asks: *"create a cyber insurance product for UK SMEs."* AI assists with: product definition · product structure · coverages · limits · deductibles · eligibility · underwriting questions · rules · rating factors · workflow · documentation · API configuration · testing.

**Ties directly to InsureMO / product-factory experience.**

### 5.6 Operations

Policy servicing · endorsements · renewals · billing · reconciliation · document generation · compliance · regulatory reporting · knowledge management · **bordereaux processing** · agentic operations · autonomous reconciliation · continuous compliance monitoring.

### 5.7 Specialty & London Market *(the wedge)*

Submission processing · **MRC** · **MRC v3** · **CDR** · **delegated authority** · MGA workflows · **bordereaux** (risk, premium, claims) · broker workflows · placement · digital placement · underwriting workbench · exposure management · marketplace interoperability · structured data · **Coverholder Reporting Standards v5.2** · binding authority agreements · coverholder oversight.

**Market context (verified, 2026):** Lloyd's transitioned away from **Blueprint Two** as a named initiative in March 2026, retaining focus on common data standards, process simplification and technology modernisation; Velonetic refocused on incremental modernisation and operational resilience; the **London Market Core Platform (LMCP)** is the successor vehicle discussed for premiums, claims and settlements.

**The strategic implication:** with no market-level fix arriving on a fixed timetable, firm-level AI capability becomes the *substitute* for a central programme, not merely an efficiency play.

**Teaching analysis — specialty & London Market**

| | |
|---|---|
| **Ratio touched** | Expense heavily; loss ratio via better oversight of delegated business; growth via capacity to quote more |
| **Value density** | **Document intelligence, everywhere.** The market runs on slips, wordings, schedules, binders and spreadsheets — this is a reading problem, not a decisioning problem |
| **Boundary** | Model: read, extract, map, summarise, compare. Code: breach detection, aggregate erosion, tax and sanctions screening, reconciliation. Per UC5, **the breach detector is deterministic because an allegation against a coverholder must be reproducible and clause-cited** |
| **Blast radius** | Commercial rather than consumer — a wrong breach allegation damages a coverholder relationship that no refund repairs |
| **Data reality** | Poor, inconsistent, spreadsheet-native, and **that is the product, not the prerequisite** (§4.5). The market is the strongest counter-example to "clean your data first" |
| **Failure modes** | Column mapping that looks right and is wrong · silent aggregate mis-summation · sanctions screening that stops running without anyone noticing · a stale reference list passing its own tests |
| **The strategic point** | Specialty is where **low volume meets high complexity** — the exact inverse of personal lines. Automation of *decisions* is inappropriate; augmentation of *reading* is transformative. It is also the least contested AI market in insurance, because generic AI consultants cannot hold the vocabulary |

---

## 6. The frontier & future agenda

All 13 future topics from Plan B and all 20 domains from Plan C, deduplicated and consolidated. Priority per §10.

| # | Theme | Priority | Core content |
|---|---|---|---|
| 1 | **Agentic insurance** | M | Agentic underwriting, claims, distribution, operations · AI broker · AI customer · AI risk engineer · agent-to-agent insurance · the **autonomy ladder** |
| 2 | **Insurance of AI** | M | AI liability · hallucination · model failure · bias · AI cyberattack · prompt injection · model theft · deepfake · autonomous action · AI-caused property damage · AI professional liability · AI E&O · AI D&O · AI cyber · **silent AI exposure** · affirmative coverage design |
| 3 | **AI CAT / systemic AI risk** | M | AI accumulation · systemic risk · model concentration · cloud concentration · foundation-model dependency · correlated failure · reinsurance for AI · **catastrophe (CAT) modelling** applied to AI · scenario analysis · stress testing · capital implications · parametric structures |
| 4 | **Continuous underwriting** | S | IoT · telematics · satellite · geospatial · financial data · cyber telemetry · streaming analytics · event-driven architecture · real-time risk score · dynamic and continuous pricing · behavioural data |
| 5 | **Preventive insurance / prevention economy** | S | Risk → prediction → intervention → prevention. Property (pipe failure), cyber (vulnerability remediation), fleet (driver behaviour), workplace (accident prediction), supply chain (disruption). Insurer as **risk prevention partner**, not risk payer |
| 6 | **Autonomous claims** | M | The five stages, and where humans stay |
| 7 | **AI-native insurance products** | M | AI liability · AI performance insurance · AI model warranty · autonomous vehicles · drones · robotics · digital assets · AI business interruption |
| 8 | **Synthetic data** | S | Synthetic claims, policies, customer data, CAT scenarios · privacy-preserving data · model training and validation · rare-event modelling · testing · limits and regulator acceptance |
| 9 | **Digital twins** | S | Twins of buildings, fleets, industrial facilities, supply chains, cities · twin + real-time data + AI = dynamic risk model |
| 10 | **Spatial AI** | S | Satellite imagery · geospatial AI · computer vision · remote sensing · property intelligence · disaster monitoring · 3D modelling |
| 11 | **Climate × AI** | S | Flood · wildfire · storm · heat · drought · climate migration · physical risk · scenario modelling · insurability itself as the question |
| 12 | **Embedded insurance 2.0** | M | API → orchestration → AI personalisation → agentic commerce → **invisible insurance** |
| 13 | **AI-native London Market** | M | See §5.7 |
| 14 | **AI-native operating model** | M | See §4.4 |
| 15 | **Agentic process re-engineering** | M | See §4.8 |
| 16 | **Process mining / decision intelligence** | M | See §4.8 |
| 17 | **Data monetisation** | M | See §4.5 |
| 18 | **API → agent economy** | M | See §4.9 |
| 19 | **Digital identity & trust** | S | See §4.9 |
| 20 | **Core modernisation 2.0** | M | See §4.9 |
| 21 | **Autonomous software engineering** | S | See §4.9 |
| 22 | **AI compute strategy & FinOps** | S | See §4.6 |
| 23 | **AI procurement & vendor strategy** | M | See §4.9 |
| 24 | **AI platform strategy** | M | See §4.5 |
| 25 | **New insurance business models** | M | Insurance-as-a-service · insurance-as-a-platform · risk-as-a-service · prevention-as-a-service · embedded insurance · insurance APIs · data-as-a-service · AI-as-a-service · marketplace · capacity-as-a-service · MGA-as-a-service · **where do value pools move?** |
| 26 | **Ecosystem & platform strategy** | M | See §4.9 |

**Horizon-scan only** (retained, deliberately not studied in depth): quantum computing + insurance · autonomous vehicles as a specialism · robotics insurance · synthetic biology · space insurance · digital assets · smart cities and infrastructure · autonomous enterprises · new forms of parametric insurance · industrial IoT · new energy systems.

**The question set that makes horizon scanning productive** (C) — for any emerging technology: *what new risk does this create? who owns that risk? can it be priced? can it be insured? can it be prevented?*

---

## 7. The execution schedule (28 weeks)

From the [program](./insurance-ai-product-strategy-program/README.md). Full week-by-week detail lives in the phase files; this is the spine.

| Phase | Weeks | Theme | Key outputs |
|---|---|---|---|
| **1** | 1–2 | Foundation & articulation | Articulation audit · **Deterministic Boundary POV** · model-selection decision tree |
| **2** | 3, **3A**, 4–8 | AI product management & product strategy | 7 persona journeys · **process-intelligence baseline & decision inventory** · AI Product Canvas · AI PRD · metric tree · **Allocation Model** · Portfolio 1 |
| **3** | 9–11 | Insurance AI opportunity map | Opportunity Map (2 generations, scored, with kills) · agentic operating model & autonomy ladder · **AI Product Factory** (Portfolio 3) |
| **4** | 12–15 | Transformation & operating model | Maturity model (evidence-based) · operating-model archetypes + workforce/accountability · transformation roadmap · business case calculator |
| **5** | 16–18, **17A** | Architecture, data & governance | Reference architecture · data-readiness probe · **core modernisation 2.0 · data products · compute strategy** · governance framework · regulatory map |
| **6** | 19–23 | **The frontier** | Autonomy ladder + digital identity · **AI Risk & Insurability** (Portfolio 4) · accumulation scenarios · AI-native products + **value pools** · AI-native London Market POV |
| **7** | 24–26 | Consolidation & GTM | Portfolio 5 flagship · offer ladder · **vendor evaluation framework** · executive deck · POVs · job-readiness assessment |

**Alternative pacing** (A): the original four-stage framing — Stage 1 AI foundation (6–8 weeks) · Stage 2 AI product management (8–10 weeks) · Stage 3 insurance AI strategy (10–12 weeks) · Stage 4 build. Retained for reference; the 28-week phased version supersedes it because Stage 4 is already complete.

**Alternative pacing** (B): the six-month month-by-month structure — **Month 1** AI foundation for a consultant (W1 AI fundamentals · W2 GenAI · W3 RAG & enterprise GenAI · W4 agentic AI) · **Month 2** AI product management (W5 discovery · W6 AI product design/canvas · W7 roadmap · W8 metrics) · **Month 3** insurance AI masterclass (underwriting · claims · pricing · distribution · product · operations) · **Month 4** AI transformation consulting (W13 maturity · W14 operating model · W15 roadmap · W16 business case) · **Month 5** enterprise AI architecture + governance (W17 architecture · W18 data · W19 responsible AI · W20 regulation) · **Month 6** future insurance + AI strategy (the 13 future topics). Retained for reference.

### 7.1 Exit criteria — how you know the program is finished

Completion is defined by evidence, not elapsed weeks. From the [program](./insurance-ai-product-strategy-program/README.md#7-exit-criteria):

1. **Ten frameworks exist as runnable instruments** — each usable in a client room in under two hours, each producing a decision
2. **Portfolio case studies exist in buyer language** — a CIO could read one without seeing code
3. **All ten job-readiness questions answered cold**, three ranked options with trade-offs each, scored ≥4/5
4. **Three POV pieces published**, at least one on the frontier agenda
5. **The offer ladder written and priced** — each offer with a scope, duration, buyer and deliverable

**Added for the lead-strategist horizon** (§4.16): 6. **A named point of view others argue with** — the test being whether anyone cites it back to you.

---

## 8. The eleven frameworks

The consulting IP. Full specifications in [frameworks.md](./insurance-ai-product-strategy-program/frameworks.md).

| # | Framework | Type | Core content |
|---|---|---|---|
| 1 | **Insurance AI Allocation Model** (Opportunity Matrix) | Signature | 4 dimensions, capacity constraint, mandatory kill band |
| 2 | **AI Product Canvas** | Core | 15 fields (§4.2) |
| 3 | **AI Maturity Model** | Diagnostic | 8 dimensions × 5 levels, evidence-defined |
| 4 | **AI Transformation Roadmap** | Core | 4 horizons with capability, value, precondition, decision point |
| 5 | **AI Business Case Calculator** | Core | Benefit corrections + full cost side + sensitivity |
| 6 | **AI Governance Framework** | Core | Design-time checklist, not audit checklist |
| 7 | **Agentic Insurance Operating Model** | Frontier | Autonomy ladder with gating tests |
| 8 | **AI Risk & Insurability Framework** | Signature | 8 underwriting dimensions → AI insurability score |
| 9 | **AI Product Factory** | Domain | Model proposes / code decides, applied to product creation |
| 10 | **AI-Native Insurance 2030** | POV | 5+ themes with a position on each, including one over-hyped |
| **11** | **AI Failure & Recovery Plan** | **Signature** | 12 sections: failure modes, detection time, blast radius, degradation ladder, fallback capacity, kill switch, rollback, remediation, notification, kill criteria, exit plan, test schedule ([§4.17.11](#41711-framework-11--the-ai-failure--recovery-plan)) |

**Additional instruments** (D): Deterministic Boundary Audit · Data Readiness Probe · Value Realisation Tracker · AI Vendor Evaluation Framework · Process Intelligence Baseline.

**The test every framework must pass:** *can it be run in a client room, in under two hours, producing a decision the client did not have when they walked in?*

---

## 9. Portfolio, prototypes & deliverables

### 9.1 The five portfolio case studies (B, E)

| # | Case study | Source system | Net-new? |
|---|---|---|---|
| 1 | **AI Underwriting Copilot** | UC4 | No — harvest |
| 2 | **Agentic Claims** | UC1 + UC3 | Partial — design |
| 3 | **AI Product Factory** | — | **Yes** |
| 4 | **AI Risk & Insurability** | — | **Yes** (framework) |
| 5 | **Insurance AI Transformation Strategy** (£5bn UK P&C insurer) | All | No — synthesis |

**Every case study contains** (A): problem · persona · journey · AI opportunity · product vision · MVP · architecture · data · AI model · boundary · KPIs · business case · governance · roadmap · risks · **what broke**.

**Plan A's original three product cases** — retained, because they are not fully superseded:

| # | Plan A case | Covered by |
|---|---|---|
| 1 | **Underwriting Copilot** | Portfolio 1 ✅ |
| 2 | **Claims Copilot** | Portfolio 2 ✅ |
| 3 | **Broker AI Assistant** | ⚠️ **Not covered by any of the five** |

**Recorded gap.** The five-portfolio structure has **no distribution case**. That is a genuine coverage hole, not a deliberate cut: distribution is one of the six value-chain domains (§5.4), and it is where two of the strongest frontier themes land — agentic commerce and the search-friction argument (§6 #12, §4.15.2). Options, in order of cost:

- **Cheapest:** extend Portfolio 1 with a broker-facing view of the same submission flow.
- **Better:** add a sixth portfolio — **Broker AI Assistant** (quote comparison, product recommendation, next-best-action, submission quality feedback to the broker). Pairs naturally with Plan A's Prototype 2 (policy comparison), which is already the cheapest unbuilt prototype.
- **Strongest positioning:** frame it as the **agentic distribution** case — the broker assistant today, the broker *agent* tomorrow — which turns a routine portfolio piece into a frontier one.

**Portfolio 5's full arc** (B): current state → AI maturity → opportunity map → prioritisation → target architecture → operating model → product portfolio → business case → governance → 3-year roadmap → **AI risk exposure as user and as underwriter**.

### 9.2 The five prototypes (A, B)

| # | Prototype | Status |
|---|---|---|
| 1 | **Insurance Submission AI** — PDF in; insured, revenue, locations, limits, deductibles, industry, claims history out; underwriter summary | ✅ Built (UC4) |
| 2 | **Policy Comparison AI** — Policy A + B in; coverage differences, limits, exclusions, conditions, gaps out | ⬜ To build |
| 3 | **Claims AI Assistant** — FNOL → coverage → triage → next best action → claim summary | ✅ Built (UC1 + UC3) |
| 4 | **Insurance Product Copilot** — "create a cyber product for UK SMEs" → structure, coverages, limits, deductibles, rules, questions, workflow | ⬜ To build (Portfolio 3) |
| 5 | **Insurance Knowledge Assistant** (B) — policy wordings, UW guidelines, product manuals, claims manuals → *"is flood covered?"* with evidence | ✅ Built (UC2) |

### 9.3 Deliverable inventory

POVs · executive deck · offer ladder · frameworks ×10 · case studies ×5 · prototypes ×5 · maturity self-assessment · regulatory map · accumulation scenarios · vendor evaluation · process-intelligence baseline.

---

## 10. Priority tiers & effort allocation

### 10.1 Plan C's tier ranking (retained as given)

**Tier 1 — must master:** AI product strategy · agentic AI · AI-native operating models · insurance AI · decision intelligence · AI transformation · AI economics · AI governance · insurance core modernisation · process mining / intelligent process re-engineering.

**Tier 2 — build strong expertise:** continuous/real-time insurance · prevention & risk mitigation · data products & monetisation · AI platform strategy · API → agent economy · digital identity · cyber + AI risk · ecosystem/platform strategy · AI-enabled IT modernisation · spatial AI / digital twins.

**Tier 3 — strategic horizon scanning:** quantum computing · autonomous vehicles · robotics insurance · AI-native insurance products · synthetic biology · space insurance · digital assets · smart cities/infrastructure · autonomous enterprises · new parametric insurance.

**Recorded amendment** (E): Tier 1 omits **AI product management** (3/5 vs 5/5 target) and **consulting/GTM** (2/5). Both should be added to Tier 1.

### 10.2 Effort allocation

| Source | Allocation |
|---|---|
| **Plan C** | 30% AI/product/agents · 25% insurance transformation · 15% technology & architecture · 10% data · 10% business model/economics · 5% risk/regulation · 5% emerging tech |
| **Recommended amendment** (E) | Reduce architecture (already at target); increase risk/regulation, where the most differentiated asset — Framework 8 — lives. **Optimise for scarcity, not breadth.** |

---

## 11. Learning cadence & operating habits

**Weekly cadence** (B, ~9–10 hrs):

| Block | Hrs | What |
|---|---:|---|
| Learn | 2.0 | AI / product / technology |
| Insurance research | 2.0 | Industry reports, insurers, regulators |
| Build | 2.0 | Prototype / use case |
| Consulting | 2.0 | Framework / POV / business case |
| Market | 1.0 | Track AI + insurance developments |
| Communicate | 1.0 | Executive POV / post / presentation |

**Program variant** (E): Learn 1.5 · Market intelligence 1.5 · Build/harvest 2.5 · Consulting asset 2.5 · Communicate 1.5 = 9.5 hrs.

**Non-negotiable habits** (E, from the 39-module library): Feynman technique · spaced repetition (Anki, 10 min daily) · build-to-learn · **weekly defense drill** · **the Three-Solutions rule** · red-team vs blue-team · post-mortem discipline · steelman the alternatives · label illustrative numbers as illustrative.

**The four mastery levels:** **L1 Explain** (whiteboard, 3 min, no jargon) → **L2 Apply** (build it, show it running) → **L3 Advise** (frame as client problem, size the value) → **L4 Defend** (survive hostile challenge, offer 3 alternatives).

---

## 12. Assessment, defense drills & objections

### 12.1 The twelve job-readiness questions (B, F)

1. **Strategy** — "Where should an insurer invest in AI?"
2. **Product** — "How would you design an AI underwriting product?"
3. **Technology** — "Why RAG rather than fine-tuning?"
4. **Agents** — "When should an insurer deploy an AI agent?"
5. **Transformation** — "How do we scale 5 pilots into an enterprise AI capability?"
6. **Economics** — "What's the ROI?"
7. **Governance** — "How do we make AI compliant and auditable?"
8. **Insurance** — "How will AI change underwriting?"
9. **Future** — "What happens when AI agents become insurance customers?"
10. **Executive** — "If you were our Chief Strategy Officer, what would your 3-year AI strategy be?"

**Added for Domain 19** — the two questions a CRO and a COO ask first, and which the original ten do not cover:

11. **Failure** — *"What happens when this is wrong, how long before we know, and who is affected in the meantime?"*
12. **Exit** — *"If we stop this — or our model provider does — what happens to the business process, and what does it cost to unwind?"*

A strong answer to 11 leads with **time-to-detection**, not accuracy, and covers the degradation ladder, the remediation of decisions already made, and the notification threshold. A strong answer to 12 covers substitutability, the deterministic path still being alive, funded fallback capacity, and the honest statement of what has actually been *tested* versus assumed.

Rubric and answer skeletons: [job-readiness.md](./insurance-ai-product-strategy-program/job-readiness.md).

### 12.2 The five hostile objections (D)

1. *"We tried GenAI in claims. Accuracy was 80%. Useless."*
2. *"Our data isn't ready."*
3. *"How is this different from what our core vendor already sells?"*
4. *"The regulator will block it."*
5. *"Prove the value."*

**Plus the hardest:** *"You've just told the Board my flagship initiative shouldn't be built. On what authority?"*

### 12.3 Additional drills by topic

Blueprint Two / market modernisation · capacity vs cost release · autonomous settlement claims by competitors · legacy replacement mid-programme · maturity assessed by another firm · event logs unavailable · no loss data for AI accumulation pricing · which frontier themes are real by 2030.

---

## 13. Certification strategy

**Plan A's three layers** (retained as given):

| Layer | Certification |
|---|---|
| 1 — AI | One credible AI/GenAI certification |
| 2 — Product | One globally recognised product management certification |
| 3 — Insurance | Existing insurance expertise + **CII London Market** where relevant |

**The stated hierarchy** (A): **Projects > Case studies > Experience > Certification.**

**Recorded amendment** (D): this is the lowest-ROI item available. Do at most one, and only to clear HR keyword filters for permanent roles. If targeting consulting engagements rather than employment, do zero.

---

## 14. Go-to-market & personal brand

**The five content themes** (B): AI in P&C · agentic insurance · AI product management · AI-native insurance · future of insurance risk.

**POV titles to write** (B, D):

- *"From Underwriting Copilot to Autonomous Underwriter: The 5 Stages of AI in Commercial Insurance"*
- *"Who Underwrites the AI Agent?"*
- *"The AI-Native Insurer: What Changes Beyond GenAI Productivity?"*
- *"Insurance Product Factory 2.0: From Configuration to AI-Generated Products"*
- *"AI Accumulation Risk: The Next Challenge for Reinsurers"*
- *"The Deterministic Boundary: Why Your GenAI Pilot Can't Go Live"* (D)
- *"The AI-Native London Market After Blueprint Two"* (D)

**Publication order** (D): Deterministic Boundary → Who Underwrites the AI Agent → AI-Native London Market.

**Profile positioning** (D): assert the wedge, not the category. *"Insurance AI Product Strategy & Transformation — P&C, Specialty & London Market"* beats *"AI Product Manager."*

**The executive deck** (D): 12–15 slides on the buyer arc; no slide without a decision or a number; the kill list is a slide, not an appendix; one slide names what you would *not* do.

---

## 15. Mapping to the 39-module reference library

The [39-module library](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/README.md) is the **reference layer** — pull on demand, do not read linearly.

| Domain | Modules |
|---|---|
| 1 AI/GenAI | M1 M2 M3 M4 M5 |
| 2 AI Product Management | **M20** M23 M24 |
| 3 AI Product Strategy | M23 M24 (+ the Allocation Model, new) |
| 4 Insurance AI | M9 **M13** Appendix B Appendix F |
| 5 AI Transformation | **M15** M22 M11 M36 |
| 6 Data & Architecture | **M28** M29 M30 M31 M32 M10 M11 Appendix L |
| 7 AI Economics | **M26** M7 M22 Appendix H |
| 8 Responsible AI | M6 **M17** M27 M33 M18 |
| 9 Future & Emerging | M12 M14 M32 M16 M21 M35 M37 M39 |
| 10 Consulting & GTM | M15 M8 M19 M38 Appendix A Appendix I |
| 11 Process & Decision Intelligence | *(no coverage — write new)* |
| 12 Core Modernisation | **M29** M31 M19 M38 |
| 13 AI Evaluation & Assurance | **M34** M11 · plus the repo's own eval layer as the worked example |
| 14 Insurance Business Fundamentals | M16 Appendix F Appendix H · *(largely write new — the library assumes this knowledge; §4.12 is now a full teaching section)* |
| 15 Trust, Adoption & Fear | M39 M15 Appendix G · *(mostly write new — no source treats fear as strategy)* |
| 16 AI Evolution & Anticipation | M12 M32 · *(the curves and the commoditisation argument are new)* |
| 17 Second-Order Effects | *(no coverage anywhere — write entirely new)* |
| 18 Lead Strategist Craft | M8 M15 Appendix A · *(judgement, market shaping and the commoditisation question are new)* |
| 19 Failure, Exit & Recovery | **Appendix G** M27 M11 M34 · *(the taxonomy, kill criteria, capacity atrophy and remediation are new)* |

**The twelve load-bearing modules:** M20 · M23 · M24 · M9 · M13 · M15 · M22 · M26 · M28 · M17 · M32 · M12.

**Appendices:** A consulting toolkit · B value-chain case library (50+ use cases) · C reading & resources · D defense drills · E glossary · F LOB cheat sheets · G failure case library · H benchmark numbers · I deliverable templates · J end-to-end case studies · K prompt & agent library · L reference architecture patterns.

---

## 16. Existing asset inventory

What already exists and can be harvested rather than built.

| Asset | What it proves |
|---|---|
| **UC1 Claims/FNOL Workbench** | FNOL, triage, human-review gate, audit log |
| **UC2 Policy Q&A** | Local-first RAG over policy wordings; privacy-safe architecture |
| **UC3 Fraud Workbench** | 5-agent pipeline, 3 lines, deterministic entity-link and scenario matching, gold set |
| **UC4 Underwriting Workbench** | 6 lines via config, streaming agents, rule citations from real guidelines, email intake with HITL queue |
| **UC5 Bordereaux / Delegated Authority** | CRS v5.2 mapping, binder breach detection, cell-coordinate citations, 10 agents, 255 checks |
| **Eval layer** | One runner across UC3/4/5, drift detection, prompt versioning, `/eval` dashboard, CI |
| **`skills/insurance-ai-workbench/`** | The build method itself — build order, deterministic/LLM split, citation patterns, bug catalogue |
| **39-module library** | ~104,000 words of reference material |

---

## 17. Sources & verification status

Full record: [sources.md](./insurance-ai-product-strategy-program/sources.md).

| Claim | Status |
|---|---|
| *Insurance of Agentic AI* — arXiv:2606.05449 | ✅ Verified |
| *Underwriting the Agent Economy: Blueprint for an AI Insurance Stack* — arXiv:2607.11999 | ✅ Verified |
| Lloyd's transition away from Blueprint Two, March 2026; Velonetic refocus; LMCP | ✅ Verified, multiple sources |
| McKinsey "machine-first, human-governed" commercial/specialty underwriting, June 2026 | ✅ Verified |
| Deloitte 2035 outlook (prevention, resilience, financial security) | ⚠️ Unverified — no URL supplied |
| EY workforce/accountability redesign framing | ⚠️ Unverified — no URL supplied |
| McKinsey agentic AI as core-modernisation catalyst; data monetisation in 2026 agenda | ⚠️ Unverified — no URL supplied |
| NAIC AI topics & model bulletin | ❓ Verify at primary source |
| EU AI Act, FCA/PRA/ICO, NIST AI RMF, ISO/IEC 42001 | ❓ Verify current versions |
| DA >40% of Lloyd's premium; CRS v5.2 frozen since 2019; FCA DA oversight from Q2 2026 | ⚠️ Verify before client use |

**Standing rules:** never cite a paper you have not opened · regulatory claims decay · label illustrative numbers as illustrative · AI-assisted citations require verification · never attribute a position to a named firm without the source in hand.

---

## 18. How to write the learning guide from this

This document is the register. The learning guide is the expansion. **Suggested template for every topic entry**, so the guide stays consistent across ~400 topics:

| Section | Content |
|---|---|
| **1. What it is** | Plain definition. The version you would say to a claims director, not the textbook one. |
| **2. How it works** | Mechanism. Diagram where a diagram is clearer than prose. |
| **3. Why it matters in insurance** | The specific insurance reason this exists, not a generic benefit. |
| **4. Insurance use cases** | 2–4 concrete cases, named by line and process. |
| **5. Worked example** | Real numbers, real documents, real workflow. Label illustrative figures. |
| **6. Architecture** | Where it sits in the stack (§4.5). What it depends on. What depends on it. |
| **7. The boundary** | What may the model propose here? What may only code decide? *(Apply to every applicable topic — it is the through-line.)* |
| **8. Metrics** | How you would know it is working — AI, product and business layers. |
| **9. Failure modes** | What breaks, how you detect it, what it costs. |
| **10. Economics** | Cost drivers, benefit mechanism, what a business case for it looks like. |
| **11. Governance & regulation** | Classification, controls, oversight, evidence. |
| **12. Consulting lens** | How to frame it for a client; what to recommend; what to warn against. |
| **13. Defense drill** | One hostile question + three ranked responses with trade-offs. |
| **14. Further reading** | Which of the 39 modules, which appendix, which external source. |

**Four rules for the guide** — carried from the discipline that makes the existing material credible:

1. **Every claim is either measured, sourced, or labelled an assumption.** No exceptions.
2. **Three options, ranked, with trade-offs** — anywhere a recommendation appears.
3. **Insurance-specific always.** A generic AI explanation with an insurance sentence appended is not the standard; the insurance context should be doing the explaining.
4. **Include what breaks.** The failure modes are the part that establishes you have shipped something.

**Suggested build order for the guide** — highest value first, matching the gap analysis and the two-part goal:

| Order | Domain | Why here |
|---|---|---|
| 1 | **14 — Insurance economics** (§4.12) | Write first. Every later economics, pricing and business-case section refers back to loss ratio, combined ratio and reserving. Reference section, written fast. |
| 2 | **3 — AI Product Strategy** (§4.3) | The largest gap and the primary differentiator |
| 3 | **15 — Trust, Adoption & the Fear Barrier** (§4.13) | The binding constraint at most insurers, and the least contested position in the market |
| 4 | **13 — Evaluation** (§4.11) | Underpins product management, economics and governance; your strongest existing asset |
| 5 | **11 — Process & Decision Intelligence** (§4.8) | Zero existing coverage; supplies the evidence base for everything else |
| 6 | **2 — AI Product Management** (§4.2) | Including the five expansions — the AI PM half of the goal |
| 7 | **17 — Second-Order Effects** (§4.15) | Where lead-strategist credibility is earned; no settled answers, so write it as argued positions |
| 8 | **9 — Frontier & emerging** (§6) | The scarcity play |
| 9 | **5 — AI Transformation** (§4.4) | Including TOM design, change method, talent, program governance |
| 10 | **7 — AI Economics** (§4.6) | Depends on 14 and 13 being written |
| 11 | **16 — AI Evolution & Anticipation** (§4.14) | Shorter; largely a method plus a watch list |
| 12 | **10 — Consulting, GTM & communication** (§4.10) | The conversion layer |
| 13 | **12 — Core modernisation & platform** (§4.9) | |
| 14 | **19 — Failure, Exit & Recovery** (§4.17) | Write alongside 13; the two are the same discipline seen before and after the event |
| 15 | **18 — Lead Strategist Craft** (§4.16) | Write last — it is about what to do with everything above |
| 16 | **1, 4, 6, 8 — already at/near target** | Write as *reference* sections, not teaching sections — except §4.7.1 AI security and §4.7.2 fairness, which are genuine gaps and need full treatment |

**Two structural suggestions for the guide itself:**

- **Lead every domain with its "boundary" question.** *What may the model propose here, and what may only code decide?* Running that through all fourteen domains is what will make the guide feel like one argument rather than fourteen essays.
- **Write the failure modes before the success paths.** They are harder, more useful, and the section every experienced reader checks first to decide whether the author has actually shipped anything.

---

*All figures, benchmark ranges and regulatory dates in this document are indicative and must be verified against current primary sources before client use. Nothing here is legal, regulatory or actuarial advice.*

**Related:** [Strategy analysis](./ai-product-strategy-consultant-strategy.md) · [28-week program](./insurance-ai-product-strategy-program/README.md) · [Frameworks](./insurance-ai-product-strategy-program/frameworks.md) · [Portfolio](./insurance-ai-product-strategy-program/portfolio.md) · [Job readiness](./insurance-ai-product-strategy-program/job-readiness.md) · [Addendum: 20 future domains](./insurance-ai-product-strategy-program/addendum-future-domains.md) · [39-module library](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/README.md)
