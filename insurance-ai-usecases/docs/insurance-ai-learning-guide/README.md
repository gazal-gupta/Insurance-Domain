# The Insurance AI Product & Strategy Learning Guide

> **▶ Start here: [the curriculum](./curriculum.md#0-start-here--and-how-to-keep-going).** One map, two paces (18 months or 28 weeks), a day-by-day first five weeks, a log to copy, and what to do when you fall behind. Everything below is reference for it.

**The expansion layer of the [Insurance AI Product Strategy & Transformation Master Roadmap](../insurance-ai-master-roadmap.md).**

> **What this is.** The master roadmap is a *register* — ~400 topics across 19 domains, collated so nothing was lost. It is deliberately not a curriculum. **This guide is the curriculum.** Each section takes one domain from the register and expands it into a teaching section with mechanism, insurance context, worked arithmetic, architecture, boundary, metrics, failure modes, economics, governance, consulting framing and a defense drill.
>
> **Who it is for.** One reader, two roles: **AI Product Manager** (can take an AI product from problem to production and own it on Day 2) and **AI Strategic Leader** (can decide which products should exist at all, and defend the ones that shouldn't). Every section serves both — the PM half asks *"how do we build this well?"*, the strategist half asks *"why this and not the other thirty-nine?"*

---

## This is not the 39-module library

There are now two learning assets in this repo and they do different jobs. Confusing them wastes months.

| | [39-module library](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/README.md) | **This guide** |
|---|---|---|
| **Question it answers** | *What do I need to know about AI in insurance?* | *How do I run AI products and AI change, and decide what to build?* |
| **Shape** | 8 tiers, 39 modules, weekly cadence, 52+ weeks | 19 domains, expanded on demand in a stated build order |
| **Use** | **Reference layer — pull on demand, do not read linearly** | Teaching layer — read the section, then run the instrument |
| **Centre of gravity** | AI technology, breadth, foundations | Product management, strategy, economics, failure, permission |
| **Origin** | Built as a mastery roadmap for insurance AI consulting | Built from the master register's §18 spec, for the AI PM / strategist end state |

The master roadmap's §15 maps every domain here onto the modules there. Where a module already covers a topic well, this guide **links rather than repeats**. Where the library has no coverage — Domains 11, 17, and most of 14, 15, 16, 18, 19 — this guide is the only treatment.

---

## The section template

Every topic that earns full treatment gets these fourteen sections, from the master roadmap §18. The order is fixed so the guide reads as one argument across ~400 topics rather than as separate essays.

```mermaid
flowchart TB
    subgraph UNDERSTAND["Understand"]
        direction LR
        A1["1 · What it is<br/><i>plain definition</i>"] --> A2["2 · How it works<br/><i>mechanism + diagram</i>"] --> A3["3 · Why it matters<br/>in insurance"]
    end
    subgraph APPLY["Apply"]
        direction LR
        B1["4 · Insurance<br/>use cases"] --> B2["5 · Worked example<br/><i>real numbers</i>"] --> B3["6 · Architecture<br/><i>where it sits</i>"] --> B4["7 · THE BOUNDARY<br/><i>propose vs decide</i>"]
    end
    subgraph OPERATE["Operate"]
        direction LR
        C1["8 · Metrics<br/><i>AI · product · business</i>"] --> C2["9 · Failure modes<br/><i>detect · cost</i>"] --> C3["10 · Economics"] --> C4["11 · Governance<br/>&amp; regulation"]
    end
    subgraph ADVISE["Advise"]
        direction LR
        D1["12 · Consulting lens"] --> D2["13 · Defense drill<br/><i>3 ranked responses</i>"] --> D3["14 · Further reading"]
    end
    UNDERSTAND --> APPLY --> OPERATE --> ADVISE
```

> **Where the template is deliberately not applied in full.** Section 6 — *architecture* — is written where a topic has one: [02](./02-ai-product-strategy.md) (the shared-platform view), [04](./04-ai-evaluation-quality-assurance.md) (the four places evaluation runs), [06](./06-ai-product-management.md) (the reference product with the boundary drawn through it), [18](./18-ai-product-process-documentation.md) (the document and runtime planes), plus 03, 14, 16, 17 and 20. It is **not** written for the craft domains — 07, 12, 15 — where there is no system to draw and inventing one would be padding. Section 10's *economics* row is the section itself. **Where a template row is missing, it is missing on purpose.**

**Section 7 is the through-line.** *What may the model propose here, and what may only code decide?* Running that one question through all nineteen domains is what makes this a single argument rather than nineteen essays. It is the **Deterministic Boundary**, the roadmap's signature position.

### The four rules (master roadmap §18)

1. **Every claim is either measured, sourced, or labelled an assumption.** No exceptions.
2. **Three options, ranked, with trade-offs** — anywhere a recommendation appears.
3. **Insurance-specific always.** A generic AI explanation with an insurance sentence appended is not the standard; the insurance context should be doing the explaining.
4. **Include what breaks.** The failure modes are the part that establishes you have shipped something.

---

## Depth tiering — the amendment that makes this finishable

The register holds ~400 topics. Applied literally, fourteen sections each would produce roughly half a million words, and the guide's own most likely failure mode is that **it gets read rather than run** (master roadmap §4.17.12). So depth is rationed by priority band and by gap size:

| Tier | Applies to | Treatment | Budget |
|---|---|---|---|
| **Full** | **M**-priority topics in gap domains (3, 11, 13, 15, 17, 19) and the two written-from-scratch domains (13, 14) | All 14 sections, diagrams, worked arithmetic, defense drill | 4,000–9,000 words per domain |
| **Compressed** | Domains at or near target (1, 4, 6, 8) | 6 sections: what it is · why insurance · boundary · metrics · failure modes · further reading | 1,500–3,000 words |
| **Entry** | **H**-priority horizon items (§6 horizon-scan list) | One paragraph: what it is · what new risk it creates · who owns it · can it be priced | ~100 words |
| **Link-only** | Topics the 39-module library already covers well | A pointer, with the boundary question answered inline | 1–2 lines |

Two exceptions, both from §18: **§4.7.1 AI security** and **§4.7.2 fairness** sit inside an at-target domain but are genuine gaps, so they get full treatment.

---

## Build order

From the master roadmap §18, highest value first — sequenced by gap size and differentiation rather than by ease. **All sixteen are written, plus twenty-five more: twenty-three from gap analyses, one integration section, and one extension — against the register, against the guide itself, and against five further capability documents including a 12-week field-deployment curriculum — and one integration section that runs a single product through all of them.**

| # | Section | Domain | Why here | Status |
|---|---|---|---|---|
| **01** | **[Insurance Business & Economic Fundamentals](./01-insurance-economics.md)** | 14 | Write first — every later economics, pricing and business-case argument resolves to this arithmetic | ✅ **Written** |
| **02** | **[AI Product Strategy](./02-ai-product-strategy.md)** | 3 | The largest gap and the primary differentiator | ✅ **Written** |
| **03** | **[Trust, Adoption & the Fear Barrier](./03-trust-adoption-fear-barrier.md)** | 15 | The binding constraint at most insurers; least contested market position | ✅ **Written** |
| **04** | **[AI Evaluation, Quality & Assurance](./04-ai-evaluation-quality-assurance.md)** | 13 | Underpins product management, economics and governance; the strongest existing asset | ✅ **Written** |
| **05** | **[Process & Decision Intelligence](./05-process-decision-intelligence.md)** | 11 | Zero existing coverage; supplies the evidence base for everything else | ✅ **Written** |
| **06** | **[AI Product Management](./06-ai-product-management.md)** | 2 | Including all six expansions — the AI PM half of the goal | ✅ **Written** |
| **07** | **[Second-Order Effects & Contrarian Strategy](./07-second-order-effects.md)** | 17 | Where lead-strategist credibility is earned; write as argued positions | ✅ **Written** |
| **08** | **[The Frontier & Future Agenda](./08-frontier-future-agenda.md)** | 9 | The scarcity play | ✅ **Written** |
| **09** | **[AI Transformation](./09-ai-transformation.md)** | 5 | Including TOM design, change method, talent, program governance | ✅ **Written** |
| **10** | **[AI Economics & Value Realisation](./10-ai-economics-value-realisation.md)** | 7 | Depends on 01 and 04 being written | ✅ **Written** |
| **11** | **[AI Evolution & Strategic Anticipation](./11-ai-evolution-anticipation.md)** | 16 | Shorter; a method plus a watch list | ✅ **Written** |
| **12** | **[Consulting, GTM & Executive Craft](./12-consulting-gtm-executive-craft.md)** | 10 | The conversion layer | ✅ **Written** |
| **13** | **[Core Modernisation & Platform Strategy](./13-core-modernisation-platform-strategy.md)** | 12 | Smallest gap — medium depth, tighter treatment | ✅ **Written** |
| **14** | **[AI Failure, Exit, Fallback & Recovery](./14-ai-failure-exit-recovery.md)** | 19 | Write alongside 04 — the same discipline seen before and after the event | ✅ **Written** *(taken ahead of 13, per §18)* |
| **15** | **[Lead Strategist Craft](./15-lead-strategist-craft.md)** | 18 | Write last — what to do with everything above | ✅ **Written** |
| **16** | **[Reference Sections](./16-reference-sections.md)** | 1, 4, 6, 8 | Compressed, **except** AI security and fairness which get full treatment | ✅ **Written** |
| **17** | **[AI Product Craft: What Changed](./17-ai-product-craft-what-changed.md)** | *(none — gap analysis)* | **Not in the register.** Five PM disciplines that consolidated after it was compiled | ✅ **Written** |
| **18** | **[The AI Product Development Process & the Documentation Set](./18-ai-product-process-documentation.md)** | *(none — gap analysis)* | **Not in the register.** §6.7 named the lifecycle stages but gave no entry/exit criteria, and seven documents a regulator asks for appeared nowhere | ✅ **Written** |
| **19** | **[Regulatory Requirements by Region — UK, Middle East, US](./19-regulatory-requirements-by-region.md)** | 8 | **Not in the register.** §16.6 carried the whole treatment in five rows; the Middle East appeared in none of them | ✅ **Written** |
| **20** | **[The Tool Stack, and the Steps That Run It](./20-tooling-and-the-steps-that-run-it.md)** | *(none — gap analysis)* | **Not in the register.** The guide named 37 artifacts and almost no tools — zero mentions of an eval harness | ✅ **Written** |
| **21** | **[Life & Health Economics — Where the Combined Ratio Does Not Apply](./21-life-health-economics.md)** | 14 | **A correctness gap, not a coverage one.** "life insurance" and "health insurance" appeared **zero** times; §01's spine is P&C-only | ✅ **Written** |
| **22** | **[Agentic AI Product Management](./22-agentic-ai-product-management.md)** | *(none — gap analysis)* | "Agentic" appeared in 14 sections and was **the subject of none**. One of two weak links in the capability chain | ✅ **Written** |
| **23** | **[Data Product Management for AI](./23-data-product-management.md)** | 6 | `data contract`, `lineage`, `data mesh` and `master data` each returned **zero**. The other weak link | ✅ **Written** |
| **24** | **[RAG & Retrieval Product Design](./24-rag-retrieval-product-design.md)** | 1 | The guide argued *"citation, not accuracy"* from §16.1 onward and **never showed the machinery**. `abstention` returned zero | ✅ **Written** |
| **25** | **[The ML Layer Under the Product](./25-the-ml-layer-under-the-product.md)** | 1 | `confusion matrix`, `class imbalance` and **training-time data leakage** each returned **zero** — the last is a defect, not a gap | ✅ **Written** |
| **26** | **[Regulatory Requirements — APAC](./26-regulatory-requirements-apac.md)** | 8 | `IRDAI`, `DPDP`, `India`, `Singapore`, `APRA` and `APAC` each returned **zero**, against a profile framed for APAC | ✅ **Written** |
| **27** | **[One Product, End to End: Agentic Claims Settlement](./27-end-to-end-agentic-claims.md)** | all | **The integration section.** Every discipline is taught separately and none was ever run through one product start to finish. `settlement authority`, `subrogation` and `vulnerable` each returned **zero** | ✅ **Written** |
| **28** | **[How the Model Works: The Mechanics You Must Hold](./28-how-the-model-works.md)** | 1 | Twenty-seven sections argued *"the model proposes, code disposes"* without explaining **why**. `chain-of-thought`, `few-shot`, `scaling law` and `non-determinis` each returned **zero** | ✅ **Written** |
| **29** | **[Tools, MCP &amp; the Integration Layer](./29-tools-mcp-integration-layer.md)** | 6 | §13.3 argued agent protocols gate the agent economy and never named one. `Model Context Protocol` returned **zero** — the four `MCP` hits were all `LMCP`, a different thing | ✅ **Written** |
| **30** | **[Building It Yourself: The PM's Build Stack](./30-the-pm-build-stack.md)** | 2 | §20 covers the *product's* stack; nothing covered the *PM's*. `Claude Code`, `Cursor`, `n8n` and `vibe cod` each returned **zero** | ✅ **Written** |
| **31** | **[The Engagement: Qualifying, Scoping, Delivering and Leaving](./31-the-engagement-scoping-to-exit.md)** | 18 | §12 covers the room; nothing covered the shape of the work around it. `ICP`, `capability transfer` and `architecture review` each returned **zero** | ✅ **Written** |
| **32** | **[Generalization: Turning Field Work into Product](./32-generalization-field-to-product.md)** | 18 | §13 answers *build or buy*; nothing answered *you already built it — should it exist for everyone?* `reusable asset` and `product feedback` returned **zero** | ✅ **Written** |
| **33** | **[Document &amp; Multimodal AI: Getting the Text Out](./33-document-and-multimodal-ai.md)** | 4/6 | The layer beneath §24. `document AI`, `handwriting`, `table extraction` each returned **zero**; `OCR` and `multimodal` in passing only | ✅ **Written** |
| **34** | **[Conversational, Voice &amp; CX AI](./34-conversational-voice-cx-ai.md)** | 21 | One of the largest AI spends in insurance had one passing mention. `chatbot`, `speech`, `conversational` each a single hit | ✅ **Written** |
| **35** | **[The Model Families, and What Each Is For](./35-model-families.md)** | 16/6 | §25 teaches model *properties*, never *families*. `time series`, `network analysis`, `anomaly detection`, `survival`, `churn`, `recommender` each returned **zero** | ✅ **Written** |
| **36** | **[Model Risk Management: The Function Between You and the Regulator](./36-model-risk-management.md)** | 18/19 | `SR 11-7`, `board report`, `ORSA` each returned **zero**; `model risk` referenced 11 times as a concept, never as a function with people in it | ✅ **Written** |
| **37** | **[AI-Ready Data Pipelines: Integrity, Security, Accessibility](./37-ai-ready-data-pipelines.md)** | 6 | §23 names data contracts and lineage as *decisions* and never says how either is implemented or secured. `Airflow`, `dbt`, `Kafka`, `CDC`, `encryption`, `RBAC`, `least privilege`, `idempot` each returned **zero** | ✅ **Written** |
| **38** | **[The Reference Technology Architecture](./38-reference-technology-architecture.md)** | 6 | Every component was specified separately and never assembled. `tech stack`, `control plane`, `data plane`, `semantic layer`, `embedding pipeline` each returned **zero** | ✅ **Written** |
| **39** | **[Emerging Technology Convergence &amp; the Sustainability Line](./39-emerging-tech-and-sustainability.md)** | 17 | §08 covers the AI frontier; nothing covered what AI converges *with*. `blockchain`, `wearable`, `ESG`, `green AI`, `carbon` each returned **zero** | ✅ **Written** |
| **40** | **[Enterprise Deployment Constraints](./40-enterprise-deployment-constraints.md)** | 6/18 | §38 draws the architecture; nothing said where an insurer will let it run. `air-gapped`, `pen test`, `webhook` each returned **zero** | ✅ **Written** |
| **41** | **[The Operating Rhythm: Sustaining the Person Who Runs This](./41-operating-rhythm-and-sustainability.md)** | 18 | **The extension.** Forty sections instruct a person to hold a boundary, refuse a customer, run four accounts and answer at 2am; none asked what that costs. `burnout`, `context switching`, `boundary setting` each returned **zero** | ✅ **Written** |
| **42** | **[The Data Flywheel: Does More Usage Actually Improve the Product?](./42-the-data-flywheel.md)** | 2/11 | Forty-one sections claimed compounding and none specified it. `flywheel`, `network effect`, `virtuous`, `data advantage`, `implicit feedback` each returned **zero** | ✅ **Written** |
| **43** | **[The Practice Set: Twenty Exercises That Prove You Can Do It](./43-the-practice-set.md)** | *(all)* | 404 checkpoints, 127 drills, 87 instruments — and **not one exercise.** `hands-on`, `your turn`, `lab` each **zero**; all 30 `exercise` hits were the ordinary English word. **Exercises 11–12 added against a career-path audit**: `side project`, `teardown`, `gimmick` each **zero** | ✅ **Written** |
| **44** | **[The CXO FAQ: The Questions You Will Actually Be Asked](./44-the-cxo-faq.md)** | *(all)* | The drills carry the **hostile** register. `FAQ`, `frequently asked`, `board question` each returned **zero** — nothing carried the routine one | ✅ **Written** |
| **45** | **[The End-to-End Build Pipeline](./45-the-end-to-end-build-pipeline.md)** | 18 | §18 gives stages, §27 gives one narrative. `swimlane`, `who does what`, `team shape`, `delivery model`, `build pipeline` each returned **zero** — nothing gave the lanes, the parallelism or the critical path | ✅ **Written** |
| **46** | **[Choosing the Pattern: Is This an AI Problem, and Which Kind?](./46-choosing-the-pattern.md)** | *(front-end)* | Selection guidance lived in four partial instruments (§16.1, §16.2, §22.2, §35.1) that were never joined, with no data or process gate and no place for optimisation, vision or retrieval. `AI pattern`, `pattern selection`, `AI or not AI`, `diagnostic engine` each returned **zero** | ✅ **Written** |
| **49** | **[What Insurers Have Actually Deployed](./49-what-insurers-have-actually-deployed.md)** | *(evidence)* | The guide argued method for forty-eight sections and could not point to one real deployment. `AIG`, `Travelers`, `Zurich`, `Ping An`, `ICICI`, `Tawuniya`, `Emirates Insurance`, `Tokio Marine` each returned **zero**; the few named insurers were one-line exhibits | ✅ **Written** |
| **47** | **[The Insurance Data Model: The Entities an AI Product Reads, Decides On and Leaves Behind](./47-the-insurance-data-model.md)** | *(data)* | §23.9 was an eight-row table and §38.1.1 a paragraph. `ontology` and `schedule of values` each returned **zero**, `ACORD` four one-line mentions, `canonical data model` one. No section said what a policy, a submission or a claim is made of | ✅ **Written** |
| **48** | **[Ontology, Knowledge Graphs and Data Standards: Where Meaning Lives, and What Crosses the Boundary](./48-ontology-knowledge-graphs-and-data-standards.md)** | *(data)* | §24 taught retrieval and §38.1.1 a semantic layer in a paragraph; nothing covered the layer between them or the standards at the edge. `ontology`, `GRLC`, `Core Data Record` and `data standard` each returned **zero**; `knowledge graph` one clause | ✅ **Written** |
| **50** | **[One Product, End to End: Specialty Submission-to-Quote](./50-specialty-submission-to-quote-end-to-end.md)** | *(integration)* | §27 ran claims end to end; underwriting had a PRD fragment and a gold set. `claims copilot` returned **zero**, a worked underwriting product **none**, and no case included the loss ratio of the business that speed attracted | ✅ **Written** |
| **51** | **[Insurance-Specific Models: Build, Adapt or Buy](./51-insurance-specific-models-build-adapt-or-buy.md)** | *(models)* | §28.7 and §06.11 argued retrieval for facts and 'train: almost never' with no evidence of what the industry had built. `insurance-specific` model, `domain adaptation` and `membership inference` each returned **zero**; a large insurer then announced its own | ✅ **Written** |
| **52** | **[The Use-Case Atlas: Finding the Pattern for the Problem You Were Just Handed](./52-the-use-case-atlas.md)** | *(index)* | `use-case library` returned **zero**; distribution, product filing, finance operations, actuarial AI and portfolio optimisation each returned 0–3. The guide went deep on claims and underwriting and indexed nothing else. Data-driven: `use-cases.csv` is checked on every commit | ✅ **Written** |
| **53** | **[Reinsurance and AI: The Contract, the Market, and Where a Model Belongs](./53-reinsurance-and-ai.md)** | *(reinsurance)* | `reinsurance` appeared in 12 files, one substantive; `retrocession`, `quota share`, `excess of loss` and `cat bond` in one each; `reinsurance broker` and a worked layer recovery in none. The knowledge-base crosswalk marked folder 09 a gap | ✅ **Written** |
| **54** | **[One Product, End to End: Reinsurance Placement-to-Recovery](./54-reinsurance-end-to-end.md)** | *(integration)* | §27 and §50 ran claims and underwriting end to end; reinsurance had cases only on the delegated-authority side. `late notice`, `hours clause` and a worked reinsurance case returned **zero** | ✅ **Written** |
| **55** | **[The Process Atlas I: From Prospect to Policy, Mapped As-Is and AI-Enabled](./55-process-atlas-prospect-to-policy.md)** | *(process)* | The guide argued for fifty-four sections that AI attaches to decisions inside processes and never drew a process. `SIPOC`, `value stream`, `touch time`, `wait time`, `BPMN` and `MTA` each returned **zero**; `swimlane` appeared once, for the build pipeline | ✅ **Written** |
| **56** | **[The Process Atlas II: From Loss to Ledger, Mapped As-Is and AI-Enabled](./56-process-atlas-loss-to-ledger.md)** | *(process)* | `sequenceDiagram`, `credit control` and a claim drawn as a state machine returned **zero**; `subrogation` appeared in seven files and `complaint` in twenty-eight, and none drew the process | ✅ **Written** |
| **57** | **[Best Practice, Simple to Advanced: The Four-Level Ladder for Every AI Capability](./57-best-practice-simple-to-advanced.md)** | *(practice)* | `level 1` as a capability level and `online eval` returned **zero**; `best practice` appeared twice in passing; no ladder compared capabilities on the same rungs, and no 2026 scaling survey was cited | ✅ **Written** |
| **58** | **[The 8-Skill AI PM Stack, Audited and Refined for Insurance](./58-the-8-skill-ai-pm-stack.md)** | *(skills)* | A widely shared eight-skill roadmap checked against the guide: `model intuition`, `jagged` frontier, `error budget`, `p99`, `fallback model` and `vibe coding` each returned **zero**; `AI UX` one table. No skills framework mapped a PM's development onto the guide | ✅ **Written** |
| **59** | **[AI UX and Model Intuition: The Foundation Skills, Taken Deep](./59-ai-ux-and-model-intuition.md)** | *(skills)* | `AI UX` was one ten-row table in §06.6; `model intuition`, `capability frontier` and a model-probe protocol returned **zero** | ✅ **Written** |
| **60** | **[AI Prototyping, Inference Cost and Reliability: The Build-and-Scale Skills, Taken Deep](./60-ai-prototyping-cost-and-reliability.md)** | *(skills)* | `error budget`, `p99`, `SLO`, `fallback model`, `semantic caching` and `cost per correct` each returned **zero**; prototyping appeared only as building with agents. The repository's own provider chain held the evidence | ✅ **Written** |
| **61** | **[Lines of Business I: Personal Lines — Motor, Home, Travel and Pet, End to End](./61-lines-of-business-personal-lines.md)** | *(lines)* | `whiplash`, `home insurance`, `pet insurance` and `employers' liability` each returned **zero**; `motor` appeared in 22 files but never more than eight times in one. The use-case atlas and the process maps are organised by function, and no row was tied to a P&amp;C line | ✅ **Written** |
| **62** | **[Lines of Business II: Commercial and Specialty — From the SME Package to Cyber, End to End](./62-lines-of-business-commercial-and-specialty.md)** | *(lines)* | `hull`, `trade credit`, `directors and officers`, `general average` and `claims-made` each returned **zero**; `cyber` appeared mostly as a threat to the insurer, not as a line it writes | ✅ **Written** |
| **63** | **[Lines of Business III: Life, Health and Benefits — Protection, Retirement, Group and Health, End to End](./63-lines-of-business-life-health-and-benefits.md)** | *(lines)* | `term life`, `group risk`, `private medical`, `bulk annuity` and `free cover limit` each returned **zero**; §21 had the economics but no process drawn | ✅ **Written** |
| **64** | **[Requirements Gathering, Phase by Phase — the Method and the Template Pack for an AI Product, End to End](./64-requirements-gathering-phase-by-phase.md)** | *(product)* | `requirements gathering`, `intake form`, `interview guide`, `data requirements` and `elicitation` each returned **zero**; `requirement` appeared in 52 files and was defined in none | ✅ **Written** — with a [36-template companion pack](./requirements-templates.md) |
| **65** | **[Field Lessons from AI Product Practitioners](./65-practitioner-field-lessons.md)** | *(evidence)* | `LinkedIn`, `error analysis`, `reference answer` and `time-travel` each returned **zero** | ✅ **Written** |

**Two structural rules carried from §18:** lead every domain with its boundary question, and **write the failure modes before the success paths** — they are harder, more useful, and the section an experienced reader checks first to decide whether the author has shipped anything.

---

## How to use this — reading paths

**About three hundred and fifteen thousand words across sixty-five sections is not a document you read front to back.** The register's own predicted failure is that a plan gets *read rather than run*, and this guide is now longer than the register. So pick a path.

### Path A — the AI Product Manager

*You own a product, or you are about to. The question is "how do we build this well, and own it on Day 2?"*

```mermaid
flowchart LR
    S06["<b>06</b><br/>AI Product<br/>Management"] --> S18["<b>18</b><br/>Process &amp;<br/>Documentation"] --> S20["<b>20</b><br/>Tooling"] --> S04["<b>04</b><br/>Evaluation"] --> S01["<b>01</b><br/>Economics"] --> S03["<b>03</b><br/>Trust &amp;<br/>Permission"] --> S14["<b>14</b><br/>Failure &amp;<br/>Recovery"]
    style S06 fill:#1e3a5f,color:#fff
    style S18 fill:#1e3a5f,color:#fff
    style S14 fill:#7c2d12,color:#fff
```

| Read | For |
|---|---|
| **06** — start here | Canvas, PRD, probabilistic acceptance criteria, Day 2, the six expansions |
| **18** | The stage model with entry and exit criteria, and the full documentation set — **what 06 names, 18 makes runnable** |
| **[64](./64-requirements-gathering-phase-by-phase.md)** | Who to interview and what to ask at each stage, the traceability matrix, and **[the template pack](./requirements-templates.md)** you copy on day one |
| **20** | What you actually use at each stage — and the two things to build in week one before buying anything |
| **04** | Gold sets and the launch gate — you cannot ship without this |
| **01** §1.3 and §1.10 | The lever comparison and the metric tree — what your product is worth. **Life or health? [21](./21-life-health-economics.md) instead** |
| **03** | Why it will not go live even when it works |
| **14** | What you will be asked at the gate, and what happens after |

**Then:** 05 (where your baseline comes from), 10 (defending the number), 16 §16.4 (security review), 17 (context, memory, deprecation, output SLA), and [55](./55-process-atlas-prospect-to-policy.md)–[56](./56-process-atlas-loss-to-ledger.md) to place your product on the process it lives in, and [61](./61-lines-of-business-personal-lines.md)–[63](./63-lines-of-business-life-health-and-benefits.md) for the line of business it serves. **To place yourself** on the eight AI PM skills and find your weakest, use [58](./58-the-8-skill-ai-pm-stack.md); for the review screen and model limits, [59](./59-ai-ux-and-model-intuition.md); for prototypes, unit cost and what happens when the model is down, [60](./60-ai-prototyping-cost-and-reliability.md).

> **Then run [27](./27-end-to-end-agentic-claims.md).** It takes one product — an agentic claims settlement service — through every stage of this path in order, with dates, signers and arithmetic. **If you only have time for two sections, read 06 and 27.**

### Path B — the AI Strategic Leader

*You decide what gets built. The question is "why this and not the other thirty-nine?"*

```mermaid
flowchart LR
    T01["<b>01</b><br/>Economics"] --> T02["<b>02</b><br/>Product<br/>Strategy"] --> T05["<b>05</b><br/>Process &amp;<br/>Decision Intel"] --> T09["<b>09</b><br/>Transformation"] --> T07["<b>07</b><br/>Second-Order"] --> T15["<b>15</b><br/>Lead<br/>Strategist"]
    style T02 fill:#1e3a5f,color:#fff
    style T15 fill:#14532d,color:#fff
```

| Read | For |
|---|---|
| **01** — start here | Size of prize. Everything downstream resolves to this arithmetic. **Life or health? [21](./21-life-health-economics.md) is the counterpart** |
| **02** | The Allocation Model, the kill list, the board narrative |
| **05** | The evidence base that replaces workshop opinion |
| **09** | Operating model, transition states, the four causes of pilot purgatory |
| **07 · 08 · 11** | The positions that get you invited back |
| **15** | What to do with all of it |

**Then:** [61 §61.1](./61-lines-of-business-personal-lines.md#611-how-to-read-a-line-of-business--the-lens-used-in-all-three-sections) (the value-chain heat map: which stage holds each line's lever), 12 (converting it), 03 (why nothing moves), 13 (the legacy argument), 19 (which rules apply, by region), [20 §20.7](./20-tooling-and-the-steps-that-run-it.md#journey-b--the-ai-strategic-leader) (six questions that assess maturity in twenty minutes). For the board's question *"how good are we, compared with good?"*, use [57](./57-best-practice-simple-to-advanced.md).

> **And [27 §27.1](./27-end-to-end-agentic-claims.md#271-why--the-value-case-and-the-number-that-decides-it)** for the value case that most claims-automation programmes get structurally wrong — it is the cleanest worked example in the guide of an expense number hiding an indemnity risk twenty times its size.

### Path C — "I have a meeting tomorrow"

| The meeting | Read, in this order |
|---|---|
| **CFO — business case** | [01 §1.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) · [10](./10-ai-economics-value-realisation.md) · drill 01-1, 10-1 |
| **Life / protection insurer** | [21 §21.2](./21-life-health-economics.md#212-the-life-identity--profit-by-source) · [21 §21.3](./21-life-health-economics.md#213-the-levers-in-life--and-the-one-that-wins-for-the-wrong-reason) · drill 21-1, 21-3 |
| **US health plan** | [21 §21.4](./21-life-health-economics.md#214-health--and-the-mlr-trap-that-inverts-the-pc-argument) · drill 21-2 |
| **CRO — risk and oversight** | [03 §3.2](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) · [14 §14.1](./14-ai-failure-exit-recovery.md#141-why-ai-failure-is-structurally-different) · [04 §4.1.2](./04-ai-evaluation-quality-assurance.md#412-provenance--what-each-kind-of-test-set-can-and-cannot-prove) |
| **Chief Actuary** | [01 §1.4](./01-insurance-economics.md#14-reserving--and-the-trap-that-catches-ai-programmes) · [16 §16.2](./16-reference-sections.md#162-domain-4--insurance-ai-use-cases-compressed--55-held) pricing row · [10 §10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it) |
| **CIO — "our data isn't ready"** | [16 §16.3](./16-reference-sections.md#163-domain-6--data--ai-architecture-compressed--45-at-target) · [13](./13-core-modernisation-platform-strategy.md) · drill 02-2, 13-1 |
| **Board — portfolio review** | [02 §2.5.8](./02-ai-product-strategy.md#258-board-narrative-construction) · [08 §8.9](./08-frontier-future-agenda.md#89-taking-a-position--the-2030-ranking) · [15 §15.5](./15-lead-strategist-craft.md#155-the-board-level-and-non-executive-track) |
| **Underwriters / claims floor** | [03 §3.1](./03-trust-adoption-fear-barrier.md#31-the-diagnosis--fear-is-never-generic) · [09 §9.6](./09-ai-transformation.md#96-expansion--change-management-the-method) · [06 §6.6](./06-ai-product-management.md#66-expansion--ai-ux--human-ai-interaction-design) |
| **Security review** | [16 §16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment) |
| **Compliance / General Counsel — "which rules apply?"** | [19 §19.1](./19-regulatory-requirements-by-region.md#191-the-structural-difference-that-explains-everything-else) · [19 §19.5](./19-regulatory-requirements-by-region.md#195-the-comparison--eight-questions-three-regions) · drill 19-1 |
| **"We want an agentic strategy"** | [22 §22.2](./22-agentic-ai-product-management.md#222-the-agent-or-not-decision) · [22 §22.8](./22-agentic-ai-product-management.md#228-what-is-actually-agent-shaped-in-insurance) · drill 22-3 |
| **RAG pilot that "doesn't work well enough"** | [24 §24.6](./24-rag-retrieval-product-design.md#246-the-seven-failure-modes-and-how-to-tell-them-apart) · [24 §24.7](./24-rag-retrieval-product-design.md#247-evaluating-retrieval-separately-from-generation) · drill 24-3 |
| **"The model scores 94% but nothing moved"** | [25 §25.1](./25-the-ml-layer-under-the-product.md#251-why-95-accuracy-is-not-a-product-claim) · [25 §25.3](./25-the-ml-layer-under-the-product.md#253-data-leakage--the-defect-that-looks-like-success) · drill 25-1 |
| **CDO / "our data isn't ready"** | [23 §23.1](./23-data-product-management.md#231-what-each-kind-of-ai-product-actually-needs) · [23 §23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models) · drill 23-1 |
| **Vendor / platform selection** | [20 §20.6](./20-tooling-and-the-steps-that-run-it.md#206-the-tool-selection-runbook) · [20 §20.7](./20-tooling-and-the-steps-that-run-it.md#journey-c--the-meeting-tomorrow) · drill 20-2 |
| **APAC entry — India · Singapore · Australia** | [26 §26.4](./26-regulatory-requirements-apac.md#264-the-comparison--the-same-eight-questions-as-19) · [26 §26.3](./26-regulatory-requirements-apac.md#263-australia--the-standards-that-never-say-ai) · drill 26-2 |
| **Regional expansion — UK · US · Gulf** | [19 §19.6](./19-regulatory-requirements-by-region.md#196-the-multi-region-product--what-actually-varies) · [19 §19.8](./19-regulatory-requirements-by-region.md#198-documentation-deltas-by-region) · [13 §13.5](./13-core-modernisation-platform-strategy.md#135-ai-procurement--vendor-strategy) · drill 19-3 |
| **Launch gate / "what am I signing?"** | [18 §18.1 Gate C](./18-ai-product-process-documentation.md#gate-c--the-launch-gate) · [18 §18.4](./18-ai-product-process-documentation.md#184-the-three-documents-that-do-the-most-work-and-are-most-often-missing) · [04 §4.3.1](./04-ai-evaluation-quality-assurance.md#431-continuous-evaluation-and-the-launch-gate) · drill 18-2 |
| **Audit / model risk / "show me the file"** | [18 §18.2](./18-ai-product-process-documentation.md#182-the-documentation-set) · [18 §18.3](./18-ai-product-process-documentation.md#183-right-sizing--the-rule-that-stops-this-becoming-bureaucracy) · [14 §14.10](./14-ai-failure-exit-recovery.md#1410-framework-11--the-ai-failure--recovery-plan) |
| **Procurement / vendor** | [13 §13.5](./13-core-modernisation-platform-strategy.md#135-ai-procurement--vendor-strategy) · [13 §13.4.1](./13-core-modernisation-platform-strategy.md#1341-the-landscape-by-archetype) · [12 §12.4](./12-consulting-gtm-executive-craft.md#124-commercial--engagement-management) |
| **"Our vendor is certified — diligence is done"** | [13 §13.5.2](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see) · [26 §26.3](./26-regulatory-requirements-apac.md#263-australia--the-standards-that-never-say-ai) · drill 13-4 |
| **Claims automation — "the pilot saved 70%"** | [27 §27.1](./27-end-to-end-agentic-claims.md#271-why--the-value-case-and-the-number-that-decides-it) · [27 §27.12](./27-end-to-end-agentic-claims.md#2712-consulting-lens) · drill 27-1 |
| **"Can AI settle a claim?"** | [27 §27.2](./27-end-to-end-agentic-claims.md#272-what--the-product-and-the-boundary-drawn-precisely) · [27 §27.9](./27-end-to-end-agentic-claims.md#279-the-boundary-applied--the-summary-table) · drill 27-2 |
| **Standing up a programme from scratch** | [27 §27.4](./27-end-to-end-agentic-claims.md#274-when--the-plan-with-dates) · [18 §18.1](./18-ai-product-process-documentation.md#181-the-stage-model) · [27 §27.8](./27-end-to-end-agentic-claims.md#278-the-documentation-set-for-this-product) |

---

## The instrument index

**The indexed artifacts here are the ones meant to be *used*, not read.** Each is worked in full — copy the shape, change the content.

| Instrument | Where | Use it to |
|---|---|---|
| **The worked AI PRD** — 16 fields | [06 §6.3.1](./06-ai-product-management.md#631-the-worked-prd--submission-extraction-in-full) | Specify a product engineering can build and risk can sign |
| **The gold-set specification** | [04 §4.1.6](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) | Design a gold set — and grade one you are shown |
| **The board narrative** — SCQA, one page | [02 §2.5.8](./02-ai-product-strategy.md#258-board-narrative-construction) | Turn a portfolio analysis into three approvals |
| **The Allocation Model, worked** — 6 use cases, scored, 2 kills | [02 §2.3](./02-ai-product-strategy.md#23-the-allocation-model) | Rank a portfolio against a capacity constraint |
| **The review standard** — check / rely / assume / escalate | [03 §3.2](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) | Make a stalled pilot signable |
| **The which-ratio decision tree** | [01 §1.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) | Classify any use case in under a minute |
| **Profit by source** — the life counterpart to the combined ratio | [21 §21.2](./21-life-health-economics.md#212-the-life-identity--profit-by-source) | Map any life use case to the margin it actually moves |
| **The agent-or-not decision tree** | [22 §22.2](./22-agentic-ai-product-management.md#222-the-agent-or-not-decision) | Reclassify most "agents" as workflows, with a reason |
| **The reversibility ladder** — six rungs of agent authority | [22 §22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works) | Answer *"what is the worst thing it can do?"* from the tool list |
| **Trajectory economics** — P50 / P90 / P95 | [22 §22.4](./22-agentic-ai-product-management.md#224-trajectory-economics--where-escalating-cost-actually-comes-from) | Price an agent before the 4× overrun, not after |
| **The data contract** — eight fields | [23 §23.3](./23-data-product-management.md#233-data-contracts--what-turns-a-dataset-into-a-product) | Stop silent upstream changes degrading a live product |
| **The data rights register** | [23 §23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models) | Answer the DPO before build, not at the gate |
| **The six value drivers, scored as a minimum** | [09 §9.1.1](./09-ai-transformation.md#911-the-scaling-gap--and-why-the-value-drivers-are-a-system-not-a-checklist) | Spend on the binding constraint instead of all six |
| **The seven-layer RAG diagnostic** | [24 §24.6](./24-rag-retrieval-product-design.md#246-the-seven-failure-modes-and-how-to-tell-them-apart) | Name which layer broke, instead of rewriting prompts |
| **The abstention design** | [24 §24.4](./24-rag-retrieval-product-design.md#244-abstention--the-behaviour-nobody-designs) | Make "I don't know" a designed, measured behaviour |
| **The worked confusion matrix, with costs** | [25 §25.1](./25-the-ml-layer-under-the-product.md#251-why-95-accuracy-is-not-a-product-claim) | Set a threshold from FP/FN economics, not from F1 |
| **The leakage audit** — four tests | [25 §25.3](./25-the-ml-layer-under-the-product.md#253-data-leakage--the-defect-that-looks-like-success) | Catch the 94% that will collapse, before an actuary does |
| **The experiment design** — six steps | [25 §25.4](./25-the-ml-layer-under-the-product.md#254-experimentation--designing-the-comparison-before-you-need-it) | Get attribution free from the staged rollout |
| **The MLR arithmetic** — when a claims saving is rebated | [21 §21.4](./21-life-health-economics.md#214-health--and-the-mlr-trap-that-inverts-the-pc-argument) | Stop overstating a US health business case by the rebate |
| **The metric tree, with assumptions marked** | [01 §1.10](./01-insurance-economics.md#110-metrics--connecting-ai-output-to-the-combined-ratio) | Connect a model metric to the combined ratio |
| **The decision inventory** — 7 insurance decisions | [05 §5.3](./05-process-decision-intelligence.md#53-decision-intelligence--and-the-question-that-reframes-an-entire-programme) | Find out which decisions are measured (usually none) |
| **The autonomy ladder + gates** | [08 §8.2](./08-frontier-future-agenda.md#82-agentic-insurance-and-the-autonomy-ladder) | Place a deployment honestly, and name the next gate |
| **The degradation ladder + 5 rules** | [14 §14.4](./14-ai-failure-exit-recovery.md#144-fallback-architecture--designed-not-improvised) | Design a tested path down |
| **Framework 11 — failure & recovery, 12 sections** | [14 §14.10](./14-ai-failure-exit-recovery.md#1410-framework-11--the-ai-failure--recovery-plan) | Answer the CRO's first question |
| **The Level-3 evidence checklist** — 8 artifacts | [09 §9.1](./09-ai-transformation.md#91-maturity-assessment--and-the-evidence-upgrade) | Assess maturity on evidence, not self-report |
| **The 2030 ranking, with 2 over-hyped calls** | [08 §8.9](./08-frontier-future-agenda.md#89-taking-a-position--the-2030-ranking) | Hold a defensible frontier view |
| **The when-NOT-to-use-AI framework** — 8 signals | [07 §7.5](./07-second-order-effects.md#75-when-not-to-use-ai--a-formal-negative-framework) | Earn the asymmetric credibility of a defended no |
| **The offer ladder** — 6 rungs, scoped | [12 §12.3](./12-consulting-gtm-executive-craft.md#123-the-offer-ladder) | Sell the wedge, not the category |
| **The worked business case** — 3 years, audited line by line | [10 §10.4.1](./10-ai-economics-value-realisation.md#1041-the-worked-business-case--submission-extraction-three-years) | Survive a CFO, and find the adoption break-even |
| **The one-page storyline** | [12 §12.2.1](./12-consulting-gtm-executive-craft.md#1221-the-one-page-storyline--worked) | Write this before the deck; the deck takes a third as long |
| **The workshop that produces a decision** | [12 §12.2.2](./12-consulting-gtm-executive-craft.md#1222-the-workshop-that-produces-a-decision) | Stop manufacturing notes |
| **The AI advisory SOW shape** | [12 §12.4.1](./12-consulting-gtm-executive-craft.md#1241-the-sow-shape-for-ai-advisory-work) | Scope work where *quality* is the flexing variable |
| **The mining study scope** — four fields, one table | [05 §5.2.1](./05-process-decision-intelligence.md#521-the-worked-study-scope--what-to-ask-for-and-what-you-get) | Get the data request approved in one meeting |
| **The decision journal** — four lines | [15 §15.3.1](./15-lead-strategist-craft.md#1531-the-decision-journal--the-template) | Make your own judgement checkable |
| **The POV outline** — with falsifier and concession | [15 §15.1.1](./15-lead-strategist-craft.md#1511-the-pov-that-gets-argued-with--the-outline) | Publish something people argue with |
| **The board paper** — five headings | [15 §15.5.1](./15-lead-strategist-craft.md#1551-the-board-paper--worked) | Give a board what it needs to discharge its duty |
| **The stage model** — entry / work / exit / artifacts / signer | [18 §18.1](./18-ai-product-process-documentation.md#181-the-stage-model) | Run a process rather than agree with a diagram |
| **The documentation set** — 37 documents, owner and signer each | [18 §18.2](./18-ai-product-process-documentation.md#182-the-documentation-set) | Name every artifact — and which you are deliberately not producing |
| **The right-sizing tiers** — A / B / C, three never dropped | [18 §18.3](./18-ai-product-process-documentation.md#183-right-sizing--the-rule-that-stops-this-becoming-bureaucracy) | Scale the set to blast radius instead of enthusiasm |
| **The launch-gate evidence pack** — what Gate C consumes | [18 §18.1](./18-ai-product-process-documentation.md#gate-c--the-launch-gate) | Answer "what am I signing?" with a bundle, not an assurance |
| **The eight regional questions** — UK / US / Middle East on one page | [19 §19.5](./19-regulatory-requirements-by-region.md#195-the-comparison--eight-questions-three-regions) | Place a use case in three regions on a whiteboard |
| **The regional documentation delta** | [19 §19.8](./19-regulatory-requirements-by-region.md#198-documentation-deltas-by-region) | Price a region: what is reusable, what forks |
| **The regime-maturity posture** — written · telegraphed · already applying | [26](./26-regulatory-requirements-apac.md#261-india--building-while-the-rules-are-being-written) | Act correctly in a market whose rules are still being drafted |
| **The file / system test** — which artifacts need a tool at all | [20 §20.1](./20-tooling-and-the-steps-that-run-it.md#201-the-reframe--tool-selection-is-downstream-of-the-artifact-question) | Cut a tooling budget by an order of magnitude, defensibly |
| **The tool selection runbook** — 7 steps, with the exit test | [20 §20.6](./20-tooling-and-the-steps-that-run-it.md#206-the-tool-selection-runbook) | Buy without discovering the lock-in at renewal |
| **The six diagnostic questions** — read a tool estate | [20 §20.7](./20-tooling-and-the-steps-that-run-it.md#journey-b--the-ai-strategic-leader) | Assess AI maturity in twenty minutes, on artifacts |
| **The minimum viable stack** — 9 items | [20 §20.9](./20-tooling-and-the-steps-that-run-it.md#209-the-minimum-viable-stack) | Ship a regulated AI product without a platform purchase |
| **The platform archetype map** — 5 archetypes, 5 traps | [13 §13.4.1](./13-core-modernisation-platform-strategy.md#1341-the-landscape-by-archetype) | Place a vendor name before comparing it to anything |
| **The AI supply chain register** — third **and** fourth party | [13 §13.5.2](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see) | Answer CPS 230 and DORA, and find the concentration nobody priced |
| **The five-year bundled-vs-best-of-breed comparison** | [13 §13.5.3](./13-core-modernisation-platform-strategy.md#1353-bundled-or-best-of-breed--the-comparison-as-normally-run-and-the-three-lines-it-omits) | Show that the AI module is a decision about the core contract |
| **The settled-amount drift table** — the 4.8% finding | [27 §27.1.3](./27-end-to-end-agentic-claims.md#2713-the-number-the-case-omits-and-why-it-decides-everything) | Stop a claims-automation business case being built on the smaller half |
| **The claims autonomy ladder** — 9 activities by reversal cost | [27 §27.2.2](./27-end-to-end-agentic-claims.md#2722-the-autonomy-ladder-for-a-claim) | Set autonomy per activity instead of per product |
| **The worked boundary specification** — propose · code · human | [27 §27.2.3](./27-end-to-end-agentic-claims.md#2723-the-boundary-specification) | The artifact that gets signed, and shown to a regulator |
| **The stage plan with dates** — 8 stages, 3 gates, 47 weeks | [27 §27.4](./27-end-to-end-agentic-claims.md#274-when--the-plan-with-dates) | Stand up a programme, with the critical path named |
| **The uncontaminated gold set** — adjudicated, not settled | [27 §27.5.2](./27-end-to-end-agentic-claims.md#2752-the-gold-set-and-the-trap) | Avoid grading a product against the leakage it was meant to fix |
| **The Day-2 cadence and kill criteria** | [27 §27.7](./27-end-to-end-agentic-claims.md#277-day-2--what-running-it-actually-looks-like) | Run it after launch, and know in advance what stops it |
| **The Tier-A documentation set, for one product** | [27 §27.8](./27-end-to-end-agentic-claims.md#278-the-documentation-set-for-this-product) | Turn §18's 37 documents into the ten that carry the weight |
| **The lever diagnosis** — prompting · retrieval · fine-tuning · framing | [28 §28.7](./28-how-the-model-works.md#287-pre-training-fine-tuning-and-rlhf--and-the-diagnosis-table) | Reframe a six-month fine-tuning programme into a six-week retrieval one |
| **The tool contract** — 10 fields, read/write split | [29 §29.2](./29-tools-mcp-integration-layer.md#292-the-tool-contract--the-instrument) | Specify a tool an engineer can build and an agent can use |
| **The conditional performance table** — segment, n, volume share, floor | [04 §4.6.1](./04-ai-evaluation-quality-assurance.md#461-conditional-performance--for-whom-and-under-what-conditions) | Stop a weighted average hiding a broken segment |
| **Contribution per user** — the six-line decomposition | [10 §10.2.1](./10-ai-economics-value-realisation.md#1021-contribution-per-user--the-decomposition-that-answers-can-this-scale-to-10-million) | Answer "can this scale to 10 million users?" with the line everyone forgets |
| **The four prompt layers**, and the change-control table | [17 §17.1.1](./17-ai-product-craft-what-changed.md#1711-what-did-not-dissolve--the-prompt-as-product-logic) | Put the system prompt under the same control as any behaviour change |
| **The personalisation value ladder** — 5 rungs | [17 §17.2.1](./17-ai-product-craft-what-changed.md#1721-personalisation--deciding-what-the-ai-should-remember-about-a-person) | Decide what to remember before it becomes rating |
| **The label capture specification** — 8 fields | [42 §42.2.1](./42-the-data-flywheel.md#4221-the-instrument--the-label-capture-specification) | Turn a compounding claim into a buildable mechanism |
| **The four-signal PMF test** for an AI product | [02 §2.6.1](./02-ai-product-strategy.md#261-product-market-fit-for-an-ai-product--and-why-the-usual-test-does-not-apply) | Tell fit from mandated adoption |
| **The A/B minimum design** — 5 fields, pre-registered | [04 §4.3.5](./04-ai-evaluation-quality-assurance.md#435-offline-online-and-the-experiment-design-that-connects-them) | Design a test that survives novelty, interference and a slow outcome |
| **The behaviour event set** — 6 events | [04 §4.3.3a](./04-ai-evaluation-quality-assurance.md#433a-product-analytics--instrumenting-the-behaviour-not-just-the-model) | Measure whether work changed, not whether the model ran |
| **The four safety questions** | [16 §16.4.0](./16-reference-sections.md#1640-safety-is-not-security--and-confusing-them-leaves-one-of-them-unowned) | Find the harm that a security review will never look for |
| **The AI user-story format** — 3 additions | [18 §18.4.1](./18-ai-product-process-documentation.md#1841-user-stories-and-acceptance-criteria-for-an-ai-feature) | Write a probabilistic story an engineer can build and QA can run |
| **Twenty graded exercises + rubrics** | [43](./43-the-practice-set.md#432-the-exercise-map) | Produce the artifacts, then score them |
| **The five deliverables of a shipped thing** | [43 ex. 11](./43-the-practice-set.md#exercise-11--ship-one-small-thing-that-actually-runs) | Turn a weekend build into evidence rather than a demo |
| **The eight-question product teardown** | [43 ex. 12](./43-the-practice-set.md#exercise-12--tear-down-an-ai-product-you-actually-use) | Build AI product intuition from specific observations, monthly |
| **The nine-asker map** | [44 §44.1](./44-the-cxo-faq.md#441-the-nine-askers-and-what-they-are-really-asking) | Answer the question they are actually asking |
| **The six-lane grid** and its four failing handoffs | [45 §45.1](./45-the-end-to-end-build-pipeline.md#451-the-six-lanes-and-what-each-owes-the-others) | Turn a stage list into a resourced plan |
| **The week-zero four** | [45 §45.2](./45-the-end-to-end-build-pipeline.md#452-week-zero--the-four-things-that-start-before-you-are-ready) | Start the long-lead items before you are ready |
| **The protocol-vs-wrapper test** — 4 questions | [29 §29.4.2](./29-tools-mcp-integration-layer.md#2942-the-test-that-separates-a-protocol-from-a-wrapper) | Check a vendor's "MCP-ready" claim in thirty seconds |
| **The brief an agent cannot misread** — 7 fields | [30 §30.3](./30-the-pm-build-stack.md#303-the-brief-an-agent-cannot-misread--the-instrument) | Direct a build without writing the code |
| **The demo-to-production map** — against the 8 stages | [30 §30.7](./30-the-pm-build-stack.md#307-the-demo-to-production-cliff--quantified) | Tell a sponsor why it is a year, with evidence |
| **The five qualification signals and the anti-ICP** | [31 §31.2](./31-the-engagement-scoping-to-exit.md#312-qualification--and-the-anti-icp-that-matters-more) | Decline an account that could not have succeeded |
| **The probabilistic acceptance clause** | [31 §31.3.2](./31-the-engagement-scoping-to-exit.md#3132-acceptance-on-a-probabilistic-system--the-clause-that-decides-margin) | Contract for a system that has no "correct" state |
| **Days-to-same-outcome** | [31 §31.7](./31-the-engagement-scoping-to-exit.md#317-pricing-margin-and-the-number-that-decides-whether-the-practice-scales) | Prove whether a practice compounds or repeats |
| **The generalization ledger** | [32 §32.2](./32-generalization-field-to-product.md#322-the-generalization-test--four-inputs-one-decision) | Decide what becomes product, on evidence rather than recollection |
| **Real vs habit differences** — the one-question test | [32 §32.3](./32-generalization-field-to-product.md#323-real-differences-and-habit-differences--the-inversion-that-kills-platforms) | Stop configuring habits and hard-coding regulation |
| **The asset ladder** — 5 rungs, each with an owner | [32 §32.5](./32-generalization-field-to-product.md#325-the-asset-ladder--and-the-rung-everyone-claims-to-be-on) | Say what "we have a platform" actually means |
| **The field criticality table** — per-field confidence and consequence | [33 §33.4](./33-document-and-multimodal-ai.md#334-confidence-and-the-gate-that-has-to-be-per-field) | Route extracted fields by what breaks if they're wrong |
| **The quality-ceiling table** — compound field accuracy | [33 §33.7](./33-document-and-multimodal-ai.md#337-the-quality-ceiling--the-arithmetic-that-governs-everything) | Turn a 96% field score into the true document-level rate |
| **The deflect/assist/automate router** | [34 §34.1](./34-conversational-voice-cx-ai.md#341-deflect-assist-automate) | Pick the right posture per conversation, not one for the whole channel |
| **The honest deflection metric pair** — resolution + 7-day repeat | [34 §34.6](./34-conversational-voice-cx-ai.md#346-the-metric-that-will-lie-to-you) | Stop containment rate from overstating a saving |
| **The family-selection test** — three phrases | [35 §35.1](./35-model-families.md#351-the-mapping--problem-shape-to-family) | Route a business problem to classification, survival, graph or uplift in one hearing |
| **The uplift quadrant** — persuadables, sleeping dogs, lost causes | [35 §35.2](./35-model-families.md#352-propensity-is-not-uplift--the-most-expensive-substitution-in-insurance) | Stop a retention campaign from paying to cause lapses |
| **The twelve validator questions** | [36 §36.3](./36-model-risk-management.md#363-the-twelve-questions-a-validator-asks) | Prepare a model file so validation is an exchange, not an excavation |
| **The model inventory's three missing fields** | [36 §36.4](./36-model-risk-management.md#364-the-model-inventory-and-why-genai-breaks-it) | Register a GenAI system whose behaviour can change without a release |
| **The three meanings of "AI-ready"** | [37 §37.1](./37-ai-ready-data-pipelines.md#371-ai-ready-is-not-one-standard) | Split a blocked portfolio by which readiness it actually needs |
| **The derived-data test** | [37 §37.5](./37-ai-ready-data-pipelines.md#375-security--and-the-property-nobody-applies-to-embeddings) | Classify an index, feature store and trace store correctly |
| **The purpose-limited catalog entry** | [37 §37.6](./37-ai-ready-data-pipelines.md#376-accessibility--and-the-tension-it-has-with-375) | Stop misuse by people who already have legitimate access |
| **The nine-layer architecture** | [38 §38.1](./38-reference-technology-architecture.md#381-the-nine-layers-and-what-breaks-without-each) | Draw the stack, and name what breaks without each layer |
| **The three request paths** | [38 §38.3](./38-reference-technology-architecture.md#383-three-request-paths-through-one-architecture) | Prove in five minutes that every path passes through the boundary |
| **The build sequence** — evaluation first | [38 §38.7](./38-reference-technology-architecture.md#387-the-build-sequence-and-why-most-teams-invert-it) | Stop the layer that proves everything being built last |
| **The judge calibration protocol** — label, measure both error rates, re-run on model change | [04 §4.2.3.1](./04-ai-evaluation-quality-assurance.md#4231-the-calibration-protocol--and-what-a-906-pass-rate-actually-tells-you) | Find out what an LLM judge's pass rate is hiding |
| **The guide's own dated positions** — 8 rows, each with a falsifier | [11 §11.4.2](./11-ai-evolution-anticipation.md#1142-this-guides-own-dated-positions--as-of-2-october-2026) | See §11.4.1's instrument used on live positions; copy the shape |
| **The diagnostic card — twelve questions, in order** | [46 §46.2](./46-choosing-the-pattern.md#462-the-diagnostic-card--twelve-questions-in-order) | Run any CXO problem from outcome to fallback in fifteen minutes |
| **The AI-or-automation test — the two gates people skip** | [46 §46.3](./46-choosing-the-pattern.md#463-the-ai-or-automation-test--and-why-the-two-gates-people-skip-come-first) | Stop an AI proposal that is a process or data problem |
| **The pattern catalogue — thirteen cards** | [46 §46.4](./46-choosing-the-pattern.md#464-the-pattern-catalogue) | Recite a pattern's limits as fluently as its uses |
| **The maximum-damage question — sets the rung** | [46 §46.6.1](./46-choosing-the-pattern.md#4661-the-question-that-sets-the-rung-what-is-the-maximum-damage-if-this-is-wrong) | Choose how much autonomy a pattern may have |
| **The twelve questions for reading a case** | [49 §49.1](./49-what-insurers-have-actually-deployed.md#491-how-to-read-a-case--the-twelve-questions-and-the-evidence-rule) | Read any deployment claim without being sold to |
| **The ten-question test of "beats the general models"** | [51 §51.4](./51-insurance-specific-models-build-adapt-or-buy.md#514-how-to-test-it-beats-the-general-models) | Test an insurance-specific model claim |
| **Six classes of case in a gold set** | [04 §4.1.7](./04-ai-evaluation-quality-assurance.md#417-six-classes-of-case--what-a-gold-set-must-contain-before-its-size-matters) | Make a gold set that measures more than the easy part |
| **The ten-layer evaluation map and the 14-row POC scorecard** | [04 §4.6.2](./04-ai-evaluation-quality-assurance.md#462-the-ten-layer-evaluation-map-and-the-standard-poc-scorecard) | Report a proof of concept on one page with thresholds set first |
| **The eight guardrail layers** | [20 §20.3.2](./20-tooling-and-the-steps-that-run-it.md#2032-the-eight-layers--where-the-six-kinds-sit-in-a-running-system) | Find which layer a stack is missing |
| **The nine-dimension risk matrix** | [36 §36.5.1](./36-model-risk-management.md#3651-a-nine-dimension-risk-matrix--scoring-a-use-case-before-tiering-it) | Reach a tier without arguing from adjectives |
| **The AI Control Tower field specification** | [36 §36.6.1](./36-model-risk-management.md#3661-the-ai-control-tower--what-the-portfolio-view-has-to-carry) | Specify the portfolio view the second line and board read |
| **The thirty-mode AI failure library** | [16 §16.6.1](./16-reference-sections.md#1661-the-ai-failure-mode-library--thirty-modes-where-each-is-taught-how-it-is-caught) | Turn each failure into a regression test |
| **Build, buy or partner — nine criteria** | [13 §13.5.5](./13-core-modernisation-platform-strategy.md#1355-build-buy-or-partner--nine-criteria-and-a-three-option-worked-case) | Decide a sourcing question with a three-option case |
| **Value per AI-assisted transaction** | [10 §10.3.2](./10-ai-economics-value-realisation.md#1032-value-per-ai-assisted-transaction--the-unit-that-survives-a-change-of-model) | Compare use cases on one economic axis, with the touch rate |
| **The claims-leakage decomposition — ten buckets** | [05 §5.3.1](./05-process-decision-intelligence.md#531-we-have-a-claims-leakage-problem--the-decomposition-that-comes-before-any-ai) | Turn "we have a leakage problem" into where it leaks |
| **The problem-statement matrix — 42 statements, 12 piloted** | [problem-statements.md](./problem-statements.md) | Test yourself on a CXO sentence, and see where the guide runs out |
| **The two chairs — cedant and reinsurer** | [53 §53.1](./53-reinsurance-and-ai.md#531-which-chair-is-the-client-in) | Pick the right first use case for a reinsurance brief |
| **A layer recovery and reinstatement premium, worked** | [53 §53.2.3](./53-reinsurance-and-ai.md#5323-a-layer-recovery-worked) | Do the arithmetic a model must never be trusted with |
| **The reinsurance data model — nine entities** | [53 §53.3](./53-reinsurance-and-ai.md#533-the-data-model--the-reinsurance-layer-on-top-of-47) | Draw the programme before building anything |
| **The stale-versus-retired test for reference data** | [53 §53.8](./53-reinsurance-and-ai.md#538-regulation-counterparties-and-the-reference-data-that-goes-stale) | Add the source-of-record test a freshness check lacks |
| **The event-window table** | [54 §54.1.3](./54-reinsurance-end-to-end.md#5413-the-number-the-case-omits-and-why-it-decides-everything) | Show a Head of Reinsurance what the last event could have recovered |
| **The treaty record with a hash and a confirmation log** | [54 §54.11 / §54.13](./54-reinsurance-end-to-end.md#5411-failure-modes) | Make a misread clause impossible to compute from |
| **The four process levels (L0–L3) and the notation** | [55 §55.1](./55-process-atlas-prospect-to-policy.md#551-how-to-read-and-draw-a-process-map--simple-to-advanced) | Draw any insurance process at the level its audience needs |
| **SIPOC and the value-stream measures (lead, touch, wait, efficiency)** | [55 §55.1.3–55.1.4](./55-process-atlas-prospect-to-policy.md#5514-the-value-stream-numbers--what-to-measure-on-the-map) | Find the waits before choosing what to build |
| **The four-level AI ladder on a process (assist · augment · automate within a guard · orchestrate)** | [55 §55.1.6](./55-process-atlas-prospect-to-policy.md#5516-the-four-level-ai-ladder-used-on-every-process) | Say what AI may do in a process, level by level |
| **Front-office process maps, as-is and AI-enabled** | [55 §55.2–55.5](./55-process-atlas-prospect-to-policy.md#552-process-1--personal-lines-quote-to-bind-direct-and-price-comparison) | Quote-to-bind, commercial new business, servicing and renewal on one page each |
| **The claim as a state machine** | [56 overview](./56-process-atlas-loss-to-ledger.md#visual-overview--the-claim-as-a-state-machine) | Mark which transitions a model may propose and which commit money |
| **The FNOL sequence with an AI assistant** | [56 §56.1](./56-process-atlas-loss-to-ledger.md#561-process-1--claims-first-notification-to-settlement) | Place a notification agent in the conversation, with what it must never say |
| **The fraud threshold set at SIU capacity** | [56 §56.2](./56-process-atlas-loss-to-ledger.md#562-process-2--fraud-detection-and-siu-referral) | Turn a model's accuracy into a referral rate the team can work |
| **Back-office process maps: recoveries, credit control, complaints** | [56 §56.3–56.5](./56-process-atlas-loss-to-ledger.md#563-process-3--recoveries-subrogation-salvage-and-reinsurance) | Find the money that appears on no report |
| **The twelve-capability ladder with gates** | [57 §57.2–57.5](./57-best-practice-simple-to-advanced.md#572-group-a--reading-and-answering) | Place a firm in an hour, from the artefacts it can show |
| **The gated agent sequence (READ · WRITE · TRANSACT)** | [57 §57.3](./57-best-practice-simple-to-advanced.md#573-group-b--deciding-and-acting) | Show where the commit sits when an agent acts |
| **The release pipeline: offline gate, shadow, canary, rollback** | [57 §57.4](./57-best-practice-simple-to-advanced.md#574-group-c--assurance) | Ship weekly without betting the book |
| **How to climb a level — the decision flow** | [57 §57.7](./57-best-practice-simple-to-advanced.md#577-how-to-climb-a-level--the-decision-as-a-flow) | Decide whether the next level is earned |
| **The refined AI PM skill stack and self-assessment** | [58 §58.2–58.8](./58-the-8-skill-ai-pm-stack.md#582-seven-refinements-for-an-insurance-ai-leader) | Place yourself on ten skills from evidence; the weakest of 0, 6 and 9 is your level |
| **The wrong-answer diagnostic** | [58 §58.4](./58-the-8-skill-ai-pm-stack.md#584-skill-3--prompting-context-engineering-and-rag-why-the-ai-gives-the-wrong-answer) | Find which layer failed — retrieval, context, specification, abstention or model — before changing a prompt |
| **Technical decision to P&amp;L chain** | [58 §58.7](./58-the-8-skill-ai-pm-stack.md#587-skill-8--ai-product-strategy-connect-technical-decisions-to-business-outcomes) | Trace a model choice to a lever, a P&amp;L line and its proof |
| **The AI UX pattern library (nine patterns)** | [59 §59.2](./59-ai-ux-and-model-intuition.md#592-the-ai-ux-pattern-library--nine-patterns-each-with-its-boundary) | Specify a review screen that is oversight, not a click |
| **Error-first usability test** | [59 §59.5](./59-ai-ux-and-model-intuition.md#595-error-first-usability-testing--and-the-metrics-that-show-oversight-is-real) | Seed known errors; measure who catches them |
| **The jagged-frontier capability map** | [59 §59.8](./59-ai-ux-and-model-intuition.md#598-the-jagged-frontier--a-capability-map-for-insurance-tasks) | Place a task as reliable, fragile or unsafe before building |
| **The 60-minute model probe** | [59 §59.10](./59-ai-ux-and-model-intuition.md#5910-the-60-minute-model-probe--a-protocol) | Test a new model in an hour; leave with a draft gold set |
| **The prototype ladder** | [60 §60.2](./60-ai-prototyping-cost-and-reliability.md#602-the-prototype-ladder--five-rungs-each-answering-a-different-question) | Pick the cheapest prototype that answers the question |
| **Cost per correct case** | [60 §60.6](./60-ai-prototyping-cost-and-reliability.md#606-the-unit-cost-model--from-tokens-to-cost-per-correct-case) | Compare models on total cost including review, not price per token |
| **Four SLOs and the error budget for an AI feature** | [60 §60.7](./60-ai-prototyping-cost-and-reliability.md#607-service-levels-for-an-ai-feature--slos-and-the-error-budget) | Set availability, latency, correctness and freshness targets |
| **The refusal classification and fallback rules** | [60 §60.8–60.9](./60-ai-prototyping-cost-and-reliability.md#608-retries-rate-limits-and-the-call-that-should-not-be-retried) | Decide wait, fall back or never retry; audit who served |
| **Degraded-mode design** | [60 §60.10](./60-ai-prototyping-cost-and-reliability.md#6010-degraded-mode--what-the-product-does-when-the-model-says-no) | Keep the deterministic work when the model fails, and label the gap |
| **The seven questions that describe a line of business** | [61 §61.1.1](./61-lines-of-business-personal-lines.md#6111-seven-questions-that-describe-any-line) | Read any line in ten minutes: trigger, frequency and severity, tail, channel, price, claim cost, regulator |
| **The value chain × line-of-business heat map** | [61 §61.1.3](./61-lines-of-business-personal-lines.md#6113-the-heat-map--where-ai-value-concentrates-line-by-line) | Find the stage where each line's lever sits before choosing a use case |
| **The worked insurer, by line** | [61 §61.1.2](./61-lines-of-business-personal-lines.md#6112-the-worked-insurer-by-line) | Split a P&amp;C book into lines so every case connects to one combined ratio |
| **The motor claim triage decision** | [61 §61.2.3](./61-lines-of-business-personal-lines.md#6123-the-claim-triage-decision-in-detail) | Route liability, damage, injury and fraud on day one; say what the engineer and handler decide |
| **The storm surge sequence and the surge rule** | [61 §61.3.3](./61-lines-of-business-personal-lines.md#6133-the-surge--a-storm-in-sequence) | Set fast-track authority before the event; sample after |
| **The personal-lines boundary table** | [61 §61.7](./61-lines-of-business-personal-lines.md#617-the-boundary-across-personal-lines) | Who decides price, liability, total loss, exclusions, pre-existing conditions and fraud |
| **The commercial underwriting state machine** | [62 §62.1](./62-lines-of-business-commercial-and-specialty.md#621-the-commercial-value-chain--what-is-common-to-every-line-here) | Map a submission from clearance to bind, with appetite as a rule and the quote as the underwriter's |
| **The liability evidence rule** | [62 §62.4](./62-lines-of-business-commercial-and-specialty.md#624-liability--employers-public-products-and-general-liability) | Promise reserve accuracy and expense now; indemnity from a holdout read in year three |
| **The commercial and specialty comparison** | [62 §62.10](./62-lines-of-business-commercial-and-specialty.md#6210-commercial-and-specialty-compared) | Each line's lever, the decision AI must never take, its first move and when the evidence arrives |
| **The life, health and benefits comparison** | [63 §63.5](./63-lines-of-business-life-health-and-benefits.md#635-life-health-and-benefits-compared) | Each line's profit source, first AI move and the statement where the result shows |
| **The approval-only authorisation design** | [63 §63.4.2](./63-lines-of-business-life-health-and-benefits.md#6342-the-authorisation-in-sequence) | Automate clear approvals; route every possible denial to a clinician within the clock |
| **The annuity existence-check flow** | [63 §63.2.3](./63-lines-of-business-life-health-and-benefits.md#6323-the-payment-that-must-not-stop-wrongly) | Never stop a payment on a probable match |
| **The requirement record — ten types, four AI columns** | [64 §64.2](./64-requirements-gathering-phase-by-phase.md#642-ten-requirement-types-one-record) · [T-X1](./requirements-templates.md#t-x1--the-requirement-record) | Write a requirement a tester can check, with an owner, a wrong-answer path and a Day-2 monitor |
| **The requirements traceability matrix** | [T-X2](./requirements-templates.md#t-x2--the-requirements-traceability-matrix) | Carry every requirement from source to test to monitor; three checks before each gate |
| **The phase-by-phase requirements map** | [64 §64.3](./64-requirements-gathering-phase-by-phase.md#643-phase-by-phase--what-to-gather-from-whom-and-with-which-template) | Know what each stage must find, from whom, and what it usually misses |
| **The use-case intake form and triage sheet** | [T0.1](./requirements-templates.md#t01--use-case-intake-form) · [T0.2](./requirements-templates.md#t02--triage-scoring-sheet) | Turn a request into build now, build when or kill — with a reason |
| **Interview guides by role** | [T1.2](./requirements-templates.md#t12--interview-guides-by-role) | Non-leading questions for sponsor, user, SME, operations, risk and IT |
| **The regulatory classification questionnaire** | [T2.3](./requirements-templates.md#t23--regulatory-classification-and-dpia-trigger-questionnaire) | Know the documentation tier in week three, not at the launch gate |
| **The boundary specification template** | [T3.2](./requirements-templates.md#t32--boundary-specification) | One row per decision: may, may never, below threshold, who decides |
| **The AI non-functional requirements checklist** | [T3.4](./requirements-templates.md#t34--non-functional-requirements) | Latency, error budget, degraded mode, surge, cost per correct case, audit |
| **Gate A, B and C checklists** | [T2.5](./requirements-templates.md#t25--gate-a-checklist) · [T3.10](./requirements-templates.md#t310--gate-b-checklist) · [T4.3](./requirements-templates.md#t43--gate-c-evidence-checklist) | Pass a gate on evidence, with the template that holds each item |
| **The late-requirement cost** | [64 §64.7](./64-requirements-gathering-phase-by-phase.md#647-worked-example--the-household-escape-of-water-claims-pathway) | Put a number on discovery time: one interview in week two or a three-week slip in week twelve |
---

## The drill index — every hostile question, by asker

**Every section ends in defense drills: one hostile question, three ranked responses, and a note on what loses the room.** Use this before a meeting, not after.

| Who is asking | The question | Section |
|---|---|---|
| CFO | *"I'll still have 100 underwriters. Where does the £1.5m appear?"* | [01](./01-insurance-economics.md#113-defense-drills) |
| Chief Actuary | *"Loss ratio deteriorated two points since your AI went live. Explain."* | [01](./01-insurance-economics.md#113-defense-drills) |
| CEO | *"Everyone says 3–5 points. You're telling me half a point."* | [01](./01-insurance-economics.md#113-defense-drills) |
| **Board** | ***"You've told the Board my flagship shouldn't be built. On what authority?"*** | [02](./02-ai-product-strategy.md#213-defense-drills) |
| CIO | *"Our data isn't ready. We need two years first."* | [02](./02-ai-product-strategy.md#213-defense-drills) |
| Underwriter | *"If I accept it and it's wrong, is that on me?"* | [03](./03-trust-adoption-fear-barrier.md#311-defense-drills) |
| CRO | *"How do I know your human review isn't a rubber stamp?"* | [03](./03-trust-adoption-fear-barrier.md#311-defense-drills) |
| CRO | *"94% of what, and how do you know?"* | [04](./04-ai-evaluation-quality-assurance.md#410-defense-drills) |
| Sponsor | *"Can we ship and add tests later?"* | [04](./04-ai-evaluation-quality-assurance.md#410-defense-drills) |
| COO | *"We know our processes. We don't need a mining study."* | [05](./05-process-decision-intelligence.md#59-defense-drills) |
| Sponsor | *"The AI needs to be 100% accurate."* | [06](./06-ai-product-management.md#615-defense-drills) |
| CRO, at the gate | *"What happens when it's wrong?"* | [06](./06-ai-product-management.md#615-defense-drills) |
| CEO | *"If prevention works, we lose revenue. Should we not do it?"* | [07](./07-second-order-effects.md#711-defense-drills) |
| CRO | *"We have no AI exposure — we don't write AI risk."* | [08](./08-frontier-future-agenda.md#813-defense-drills) |
| COO | *"We need an AI Centre of Excellence."* | [09](./09-ai-transformation.md#914-defense-drills) |
| UW director | *"My team think this replaces them. What do I tell them?"* | [09](./09-ai-transformation.md#914-defense-drills) |
| **CFO** | ***"Walk me through this line by line."*** | [10](./10-ai-economics-value-realisation.md#109-defense-drills) |
| CIO | *"Why build retrieval when context windows make it obsolete?"* | [11](./11-ai-evolution-anticipation.md#118-defense-drills) |
| Procurement | *"Three firms proposed. Why you, at that price?"* | [12](./12-consulting-gtm-executive-craft.md#129-defense-drills) |
| CIO | *"We can't do AI until the core replacement finishes in 2029."* | [13](./13-core-modernisation-platform-strategy.md#139-defense-drills) |
| **CRO** | ***"What happens when it's wrong, how long before we know, who is affected?"*** | [14](./14-ai-failure-exit-recovery.md#1415-defense-drills) |
| Board, post-incident | *"How did this run for four months without anyone noticing?"* | [14](./14-ai-failure-exit-recovery.md#1415-defense-drills) |
| Yourself, in 3 years | *"AI strategy is a crowded category now. What is your position?"* | [15](./15-lead-strategist-craft.md#159-defense-drills) |
| DPO | *"We've had an erasure request. Your AI has remembered this customer for eight months."* | [17](./17-ai-product-craft-what-changed.md#1710-defense-drills) |
| **Engineering lead** | ***"Thirty-seven documents? We'll spend more time writing than building."*** | [18](./18-ai-product-process-documentation.md#1810-defense-drills) |
| Sponsor | *"Can we skip the boundary spec and review standard? We're two weeks from launch."* | [18](./18-ai-product-process-documentation.md#1810-defense-drills) |
| General Counsel | *"You are not lawyers. Why are you advising us on regulation?"* | [19](./19-regulatory-requirements-by-region.md#1912-defense-drills) |
| CRO | *"Our consultant said SS1/23 applies to us. You say it doesn't. Which is it?"* | [19](./19-regulatory-requirements-by-region.md#1912-defense-drills) |
| COO | *"We're live in the UK. How long to launch the same product in Dubai?"* | [19](./19-regulatory-requirements-by-region.md#1912-defense-drills) |
| India country head | *"There's no IRDAI AI regulation. Why are we spending on governance for it?"* | [26](./26-regulatory-requirements-apac.md#269-defense-drills) |
| **Australian CRO** | ***"CPS 230 doesn't mention AI anywhere. Are you sure it applies?"*** | [26](./26-regulatory-requirements-apac.md#269-defense-drills) |
| Group CIO | *"Can we run one AI governance framework across UK, Gulf and APAC?"* | [26](./26-regulatory-requirements-apac.md#269-defense-drills) |
| CIO | *"We're buying an AI governance platform. Six figures. It covers everything."* | [20](./20-tooling-and-the-steps-that-run-it.md#2013-defense-drills) |
| **DPO** | ***"You've been sending claim narratives to a US SaaS for eight months. Was that in the DPIA?"*** | [20](./20-tooling-and-the-steps-that-run-it.md#2013-defense-drills) |
| **Chief Actuary** | ***"Your model says lapses will improve. Are you asking me to change the lapse assumption?"*** | [21](./21-life-health-economics.md#2112-defense-drills) |
| Health plan CFO | *"Your case says $66m of medical savings. My CFO says we'd rebate most of it."* | [21](./21-life-health-economics.md#2112-defense-drills) |
| Group CFO | *"P&C says AI is worth 2 points of combined ratio. What's the life equivalent?"* | [21](./21-life-health-economics.md#2112-defense-drills) |
| **Board** | ***"Gartner says 40% of these projects get cancelled. Why is ours different?"*** | [22](./22-agentic-ai-product-management.md#2213-defense-drills) |
| CFO | *"Your pilot cost £4,000 a year. The production bill is £17,000. Explain."* | [22](./22-agentic-ai-product-management.md#2213-defense-drills) |
| CRO | *"What is the worst thing this agent can do?"* | [22](./22-agentic-ai-product-management.md#2213-defense-drills) |
| CDO | *"You're proposing to bypass our data platform. We spent four years building it."* | [23](./23-data-product-management.md#2314-defense-drills) |
| DPO | *"Which of this training data were we actually permitted to use?"* | [23](./23-data-product-management.md#2314-defense-drills) |
| Underwriter | *"It missed that we'd endorsed that exclusion out. How do I trust anything it says?"* | [24](./24-rag-retrieval-product-design.md#2412-defense-drills) |
| Sponsor | *"Your accuracy is 76%. The vendor demo was 94%. Why the gap?"* | [24](./24-rag-retrieval-product-design.md#2412-defense-drills) |
| **Chief Actuary** | ***"Your model scores 96% in validation. Nothing I've built scores 96%. Convince me."*** | [25](./25-the-ml-layer-under-the-product.md#2510-defense-drills) |
| Head of Claims | *"Your fraud model flags 1,800 legitimate claims a year. My team can't absorb that."* | [25](./25-the-ml-layer-under-the-product.md#2510-defense-drills) |
| **CISO** | ***"Your agent reads broker documents and calls internal systems. What stops a document instructing it?"*** | [16](./16-reference-sections.md#167-defense-drills) |
| Chief Actuary | *"We don't use protected characteristics, so we can't be discriminating — correct?"* | [16](./16-reference-sections.md#167-defense-drills) |
| COO | *"If AI can read and write to our legacy system, why are we spending £40m replacing it?"* | [13](./13-core-modernisation-platform-strategy.md#139-defense-drills) |
| **COO** | ***"The pilot cut cost per claim by 70%. Why are you asking for another quarter before we scale?"*** | [27](./27-end-to-end-agentic-claims.md#2713-defense-drills) |
| **CRO** | ***"You're letting an AI settle claims. What stops it paying out a million pounds?"*** | [27](./27-end-to-end-agentic-claims.md#2713-defense-drills) |
| Claims handler | *"So it's doing my job — and why would I flag its mistakes if that's what proves it works?"* | [27](./27-end-to-end-agentic-claims.md#2713-defense-drills) |
| CRO | *"Our vendor is ISO 27001 certified and we hold their SOC 2. Due diligence is done."* | [13](./13-core-modernisation-platform-strategy.md#139-defense-drills) |
| **CTO** | ***"Our engineers say we need to fine-tune on ten years of claims files. Sign off the GPU budget."*** | [28](./28-how-the-model-works.md#2816-defense-drills) |
| Head of Compliance | *"Show me that this system gives the same answer to the same question every time."* | [28](./28-how-the-model-works.md#2816-defense-drills) |
| Enterprise architect | *"We already have REST APIs for all of this. MCP is a fashion."* | [29](./29-tools-mcp-integration-layer.md#2911-defense-drills) |
| Vendor | *"Yes, our platform is MCP-compatible."* | [29](./29-tools-mcp-integration-layer.md#2911-defense-drills) |
| Sponsor | *"It worked in the demo. Why is this a year?"* | [30](./30-the-pm-build-stack.md#3012-defense-drills) |
| **Procurement** | ***"We need a fixed price and a fixed acceptance criterion. Your proposal says 'target accuracy'."*** | [31](./31-the-engagement-scoping-to-exit.md#3113-defense-drills) |
| Customer CIO | *"Your team knows how this works. Ours doesn't. Stay another year."* | [31](./31-the-engagement-scoping-to-exit.md#3113-defense-drills) |
| Customer | *"Our process is different. We need it configured our way."* | [32](./32-generalization-field-to-product.md#3211-defense-drills) |
| **COO** | ***"You told us 94% accuracy. Operations say a third of documents come back wrong."*** | [33](./33-document-and-multimodal-ai.md#3313-defense-drills) |
| Head of Claims | *"The vision model can assess damage from photos. Why are we still paying engineers?"* | [33](./33-document-and-multimodal-ai.md#3313-defense-drills) |
| **Customer Services Director** | ***"We're containing 35% of contacts. That's £1.9m. Why is the business case wrong?"*** | [34](./34-conversational-voice-cx-ai.md#3411-defense-drills) |
| CRO | *"An AI is talking to claimants unsupervised. What stops it telling someone they're covered?"* | [34](./34-conversational-voice-cx-ai.md#3411-defense-drills) |
| **Marketing Director** | ***"Our retention model is 82% accurate and the campaign has a 15% response rate."*** | [35](./35-model-families.md#3512-defense-drills) |
| Head of Counter-Fraud | *"We've invested three years in the claim scoring model — it can't find organised fraud?"* | [35](./35-model-families.md#3512-defense-drills) |
| **Model risk validator** | ***"Your model card says accuracy is 94%. On what population, and how do you know it still is?"*** | [36](./36-model-risk-management.md#3613-defense-drills) |
| Board risk committee | *"Should we be worried about AI? Give us one number."* | [36](./36-model-risk-management.md#3613-defense-drills) |
| **Chief Data Officer** | ***"We've invested three years in the data platform. Why is your first question about a landing zone?"*** | [37](./37-ai-ready-data-pipelines.md#3713-defense-drills) |
| Head of Underwriting | *"The exposure dashboard says we're at 72% of aggregate. Is that right?"* | [37](./37-ai-ready-data-pipelines.md#3713-defense-drills) |
| **Enterprise architect** | ***"Our vendor's reference architecture has six layers and yours has nine. Why the complexity?"*** | [38](./38-reference-technology-architecture.md#3812-defense-drills) |
| Delivery lead | *"You want us to build the evaluation harness before the product? That's backwards."* | [38](./38-reference-technology-architecture.md#3812-defense-drills) |
| Chief Underwriting Officer | *"Everyone's selling us parametric. What's the catch?"* | [39](./39-emerging-tech-and-sustainability.md#3911-defense-drills) |
| **CRO** | ***"Our fraud team says claim photos can't be trusted any more. Is that true?"*** | [39](./39-emerging-tech-and-sustainability.md#3911-defense-drills) |
| **Head of Infrastructure** | ***"Everything runs on-premises here. Your architecture assumes a cloud API."*** | [40](./40-enterprise-deployment-constraints.md#4011-defense-drills) |
| Your own sponsor | *"Why is a security questionnaire on the critical path? Just fill it in."* | [40](./40-enterprise-deployment-constraints.md#4011-defense-drills) |
| **Your practice lead** | ***"You're the only one who knows insurance AI. Can you pick up a fourth account?"*** | [41](./41-operating-rhythm-and-sustainability.md#4111-defense-drills) |
| Yourself, 6pm Thursday | *"I'll just approve these escalations — there's nobody else."* | [41](./41-operating-rhythm-and-sustainability.md#4111-defense-drills) |
| **CFO** | ***"The business case says this gets better with use and pays back in year three. Is that real?"*** | [42](./42-the-data-flywheel.md#4211-defense-drills) |
| **CDO** | ***"We have eleven million claims records. Why do you need an annotation budget?"*** | [42](./42-the-data-flywheel.md#4211-defense-drills) |
| CRO | *"You are telling me the model retrains itself on live claims data. What is my exposure?"* | [42](./42-the-data-flywheel.md#4211-defense-drills) |
| **Your practice lead** | ***"We don't have time for exercises. Put them on a real account and they'll learn."*** | [43](./43-the-practice-set.md#437-defense-drills) |
| Senior engineer | *"These are PM exercises. None involve writing code, so what do they prove?"* | [43](./43-the-practice-set.md#437-defense-drills) |
| **CEO, in a corridor** | ***"Give me one sentence. Is this working?"*** | [44](./44-the-cxo-faq.md#448-defense-drills) |
| **CFO** | ***"Last quarter you said £1.8m. This quarter £1.1m. Which is it?"*** | [44](./44-the-cxo-faq.md#448-defense-drills) |
| **CRO** | ***"Tell me what you're most worried about."*** | [44](./44-the-cxo-faq.md#448-defense-drills) |
| CIO | *"Why AI? We already have RPA and a rules engine, and they're paid for."* | [46](./46-choosing-the-pattern.md#4613-defense-drills) |
| CEO | *"A competitor says they've deployed GenAI underwriting. We need it by Q2."* | [46](./46-choosing-the-pattern.md#4613-defense-drills) |
| Chief Actuary | *"Why isn't this just a GLM?"* | [46](./46-choosing-the-pattern.md#4613-defense-drills) |
| Chief Data Officer | *"Do we need a canonical data model before we start any AI?"* | [47](./47-the-insurance-data-model.md#4716-defense-drills) |
| Head of Underwriting | *"Why do we need all this structure? The AI reads the submission — that's the point."* | [47](./47-the-insurance-data-model.md#4716-defense-drills) |
| CIO | *"Our policy admin vendor has a data model. Can we just use it?"* | [47](./47-the-insurance-data-model.md#4716-defense-drills) |
| Chief Data Officer | *"AIG has built an ontology and says it's the foundation of their AI. Do we need a knowledge graph?"* | [48](./48-ontology-knowledge-graphs-and-data-standards.md#4810-consulting-lens-drills-and-checklist) |
| CIO | *"Why not just put everything in a vector database?"* | [48](./48-ontology-knowledge-graphs-and-data-standards.md#4810-consulting-lens-drills-and-checklist) |
| Head of Delegated Authority | *"Blueprint Two is dead. Should we wait for whatever replaces it before we touch our bordereaux data?"* | [48](./48-ontology-knowledge-graphs-and-data-standards.md#4810-consulting-lens-drills-and-checklist) |
| CEO | *"Ping An underwrites 94% of its life policies in seconds. Why can't we?"* | [49](./49-what-insurers-have-actually-deployed.md#4914-defense-drills) |
| CFO | *"AIG says submit-to-bind improved 35%. Where is that in our plan?"* | [49](./49-what-insurers-have-actually-deployed.md#4914-defense-drills) |
| Chief Underwriting Officer | *"Hiscox went from three days to three minutes. Can you do that for us?"* | [49](./49-what-insurers-have-actually-deployed.md#4914-defense-drills) |
| Chief Underwriting Officer | *"If we review 3,000 more submissions a year, that's £5m of premium. Why isn't that the business case?"* | [50](./50-specialty-submission-to-quote-end-to-end.md#5013-defense-drills) |
| Active Underwriter | *"I'm accountable for what this syndicate writes. Why should I let a machine quote?"* | [50](./50-specialty-submission-to-quote-end-to-end.md#5013-defense-drills) |
| Broker relationship lead | *"If brokers learn the system gives a fast quote when the pack looks a certain way, they'll build packs that look that way. Then what?"* | [50](./50-specialty-submission-to-quote-end-to-end.md#5013-defense-drills) |
| CEO | *"Travelers built its own LLM. Why aren't we building ours?"* | [51](./51-insurance-specific-models-build-adapt-or-buy.md#519-defense-drills) |
| CIO | *"The vendor says their insurance-specific model beats GPT-4, Claude and Gemini by 30%. Why would we pay for general models?"* | [51](./51-insurance-specific-models-build-adapt-or-buy.md#519-defense-drills) |
| Data Protection Officer | *"We want to fine-tune on five years of claims notes. Any problem?"* | [51](./51-insurance-specific-models-build-adapt-or-buy.md#519-defense-drills) |
| Chief Operating Officer | *"You've given me forty things AI could do. Which do we do first?"* | [52](./52-the-use-case-atlas.md#5210-defense-drills) |
| Chief Actuary | *"Your atlas has 'actuarial' rows. Do you imagine AI is doing the actuary's job?"* | [52](./52-the-use-case-atlas.md#5210-defense-drills) |
| Head of Strategy | *"Are these rows what insurers are doing, or what you think they should do?"* | [52](./52-the-use-case-atlas.md#5210-defense-drills) |
| CFO | *"We spend £20m a year on reinsurance. If AI is so good, why can't it get us a better price?"* | [53](./53-reinsurance-and-ai.md#5313-defense-drills) |
| Head of Reinsurance | *"You want a model to read our treaties and work out what we're owed. And if it gets the clause wrong?"* | [53](./53-reinsurance-and-ai.md#5313-defense-drills) |
| Reinsurer's Chief Risk Officer | *"Our AI refreshes the cat model monthly now. Why should I treat that as a model change?"* | [53](./53-reinsurance-and-ai.md#5313-defense-drills) |
| CFO | *"The expected value of your window thing is £300k a year. Why would I fund a £600k build for it?"* | [54](./54-reinsurance-end-to-end.md#5413-defense-drills) |
| Head of Reinsurance | *"I've been choosing the window for twenty years. Why do I need a system to enumerate it?"* | [54](./54-reinsurance-end-to-end.md#5413-defense-drills) |
| Chief Risk Officer | *"A model reads our treaties. What stops it reading one wrong and nobody noticing?"* | [54](./54-reinsurance-end-to-end.md#5413-defense-drills) |
| COO | *"Our servicing team already hits its handle-time target. Why would AI help?"* | [55](./55-process-atlas-prospect-to-policy.md#5511-defense-drills) |
| Chief Underwriting Officer | *"Straight-through renewal sounds like renewing risks nobody looked at."* | [55](./55-process-atlas-prospect-to-policy.md#5511-defense-drills) |
| Chief Customer Officer | *"Can the AI agent handle cancellations? They're our biggest call driver."* | [55](./55-process-atlas-prospect-to-policy.md#5511-defense-drills) |
| Claims Director | *"We had a storm last month and the backlog hit 9,000 claims. Why shouldn't the AI just settle the small ones?"* | [56](./56-process-atlas-loss-to-ledger.md#5611-defense-drills) |
| Head of Fraud | *"The vendor model catches 85% of fraud in their benchmark."* | [56](./56-process-atlas-loss-to-ledger.md#5611-defense-drills) |
| CFO | *"Recoveries is a small team. Why would that be where AI starts?"* | [56](./56-process-atlas-loss-to-ledger.md#5611-defense-drills) |
| CEO | *"A survey says only 10% of insurers have scaled AI. Are we in the 10%?"* | [57](./57-best-practice-simple-to-advanced.md#5713-defense-drills) |
| CRO | *"Why should evaluation and governance be ahead of the capabilities? That just slows us down."* | [57](./57-best-practice-simple-to-advanced.md#5713-defense-drills) |
| CIO | *"Our core-system vendor now ships agents. Why build any of this ourselves?"* | [57](./57-best-practice-simple-to-advanced.md#5713-defense-drills) |
| Hiring manager | *"You can't build a prototype without an engineer. Why should I believe you're an AI PM?"* | [58](./58-the-8-skill-ai-pm-stack.md#5813-defense-drills) |
| Chief Underwriting Officer | *"Your stack has eight AI skills and none of them is underwriting."* | [58](./58-the-8-skill-ai-pm-stack.md#5813-defense-drills) |
| CTO | *"Inference cost and reliability is an engineering problem. Why is it a PM skill?"* | [58](./58-the-8-skill-ai-pm-stack.md#5813-defense-drills) |
| Head of Claims | *"Handlers want to see how confident the AI is. Why won't you show a percentage?"* | [59](./59-ai-ux-and-model-intuition.md#5917-defense-drills) |
| CTO | *"We set temperature to zero. The output is deterministic."* | [59](./59-ai-ux-and-model-intuition.md#5917-defense-drills) |
| Model risk lead | *"Your capability map says 'reliable' for summarisation. On what evidence?"* | [59](./59-ai-ux-and-model-intuition.md#5917-defense-drills) |
| CFO | *"Model B is ten times cheaper per call. Why are you recommending Model A?"* | [60](./60-ai-prototyping-cost-and-reliability.md#6016-defense-drills) |
| Sponsor | *"The prototype works. Why can't it go live next month?"* | [60](./60-ai-prototyping-cost-and-reliability.md#6016-defense-drills) |
| CRO | *"You've added a backup AI provider. Has anyone approved it for customer data?"* | [60](./60-ai-prototyping-cost-and-reliability.md#6016-defense-drills) |
| Head of motor claims | *"We already have a photo-estimating tool. What else would AI do for us?"* | [61](./61-lines-of-business-personal-lines.md#6112-defense-drills) |
| Head of household claims | *"After the last storm our backlog hit thousands. Why not let the AI settle the small ones automatically?"* | [61](./61-lines-of-business-personal-lines.md#6112-defense-drills) |
| Pricing director | *"Our pricing models are the most advanced in the market. Where is the AI opportunity in pricing?"* | [61](./61-lines-of-business-personal-lines.md#6112-defense-drills) |
| **Chief Underwriting Officer** | ***"My underwriters are my competitive advantage. Why would I let a model triage their submissions?"*** | [62](./62-lines-of-business-commercial-and-specialty.md#6215-defense-drills) |
| **Head of liability claims** | ***"You want to show me savings on liability claims in the first year. My claims take five years to settle. How?"*** | [62](./62-lines-of-business-commercial-and-specialty.md#6215-defense-drills) |
| Cyber underwriter | *"The proposal form says the client has multi-factor authentication everywhere. Why would I trust a scan over the client?"* | [62](./62-lines-of-business-commercial-and-specialty.md#6215-defense-drills) |
| Chief underwriter (life) | *"If the model can read a GP report, why can't it make the underwriting decision?"* | [63](./63-lines-of-business-life-health-and-benefits.md#6310-defense-drills) |
| Head of protection claims | *"Half our declined critical illness claims are for non-disclosure. Can AI find those faster?"* | [63](./63-lines-of-business-life-health-and-benefits.md#6310-defense-drills) |
| **Health plan medical director** | ***"The vendor says their model can approve and deny authorisations. Why would we only let it approve?"*** | [63](./63-lines-of-business-life-health-and-benefits.md#6310-defense-drills) |
| **Sponsor** | ***"We know what we want. Why spend weeks on requirements when the team could start building?"*** | [64](./64-requirements-gathering-phase-by-phase.md#6412-defense-drills) |
| Head of claims | *"My team wrote a sixty-page requirements document for this last year. Use that."* | [64](./64-requirements-gathering-phase-by-phase.md#6412-defense-drills) |
| Head of compliance | *"How do I know your requirements cover our regulatory obligations?"* | [64](./64-requirements-gathering-phase-by-phase.md#6412-defense-drills) |
| **Sponsor** | ***"Twelve weeks is too long. What can we cut?"*** | [45](./45-the-end-to-end-build-pipeline.md#459-defense-drills) |
| Client delivery lead | *"We already have an SDLC. Why do you need a different process?"* | [45](./45-the-end-to-end-build-pipeline.md#459-defense-drills) |
| **COO, week 8** | ***"You booked 3 hours a week of my specialists. They've given you one. Is that a problem?"*** | [45](./45-the-end-to-end-build-pipeline.md#459-defense-drills) |

*147 of the 194 drills are indexed above; the remaining forty-seven sit in the sections. The bolded thirty-five are the ones that most often decide an engagement.*


---

## Currency — what is as of when

**As of 2 October 2026.** This guide's regulatory and market content decays; the refresh below is a *dated record*, not a promise that anything is current today. Every addition carries its grade and sits beside the claim it qualifies, and [§11.4.2](./11-ai-evolution-anticipation.md#1142-this-guides-own-dated-positions--as-of-2-october-2026) holds the guide's own dated positions, each with a falsifier — **review a row when its falsifier is observed.**

**How the refresh was done, and its limits.** Web search summaries only: regulator, law-firm, standards-body and vendor domains were blocked by the environment's egress proxy, so nearly every external claim is **grade B at best** (the MCP release notes in §29.4.3 are the exception — read at the protocol's own blog through a summarising fetch tool). Corrections made during the pass are recorded in the ledgers rather than silently fixed — for example, the EU AI Act's fraud-detection carve-out sits in the *creditworthiness* head only, not the insurance head ([§19.6.1](./19-regulatory-requirements-by-region.md)).

| Status | Sections | What changed |
|---|---|---|
| **Refreshed — regulation** | [19](./19-regulatory-requirements-by-region.md) · [26](./26-regulatory-requirements-apac.md) · [36](./36-model-risk-management.md) · [40](./40-enterprise-deployment-constraints.md) · [16](./16-reference-sections.md) | EU AI Act omnibus timetable (Annex III → Dec 2027, Annex I → Aug 2028, Art. 50 from Aug 2026), UK DUAA and the Mills Review, US executive order and NAIC tools, six state health-AI laws, MAS toolkit, examiner expectations, the AI-specific security-questionnaire items |
| **Refreshed — technology** | [20](./20-tooling-and-the-steps-that-run-it.md) · [22](./22-agentic-ai-product-management.md) · [29](./29-tools-mcp-integration-layer.md) · [33](./33-document-and-multimodal-ai.md) · [34](./34-conversational-voice-cx-ai.md) · [04](./04-ai-evaluation-quality-assurance.md) | MCP 2026-07-28, A2A/AP2, the lethal trifecta and Rule of Two, the tool gateway, benchmark-versus-production caution for document AI, voice disclosure and TCPA, a judge-calibration protocol with a worked illustration |
| **Refreshed — market and economics** | [01](./01-insurance-economics.md) · [08](./08-frontier-future-agenda.md) · [09](./09-ai-transformation.md) · [10](./10-ai-economics-value-realisation.md) · [13](./13-core-modernisation-platform-strategy.md) · [14](./14-ai-failure-exit-recovery.md) · [21](./21-life-health-economics.md) · [27](./27-end-to-end-agentic-claims.md) · [39](./39-emerging-tech-and-sustainability.md) | Underwriting-cycle turn, the 2026 cost curve (price falls at fixed capability; frontier cost rises), the insuring-AI market (exclusions and affirmative cover), litigation over claims algorithms (allegations only), CMS prior-authorisation rule, adoption evidence, platform consolidation |
| **Refreshed — second pass (3 Oct 2026)** | [19](./19-regulatory-requirements-by-region.md) · [26](./26-regulatory-requirements-apac.md) · [33](./33-document-and-multimodal-ai.md) · [34](./34-conversational-voice-cx-ai.md) · [35](./35-model-families.md) · [51](./51-insurance-specific-models-build-adapt-or-buy.md) | Saudi IA–HUMAIN arrangement (31 Aug 2026), China NFRA AI guidance (18 Jun 2026), Japan FSA discussion paper (v1.1, Mar 2026), the FCA price-walking ban and US price-optimisation limits, Arabic document and voice handling. All **grade B/C**: regulator domains were blocked |
| **New sections (25 Dec 2026)** | [64](./64-requirements-gathering-phase-by-phase.md) · [the template pack](./requirements-templates.md) | §18's stage model, §45's pipeline and §59–60's UX and reliability requirements, turned into instruments. No external figures fetched; the method and templates are graded D (constructed) and B where they restate standard requirements practice |
| **New sections (29 Dec 2026)** | [65](./65-practitioner-field-lessons.md) | Practitioners' public reports of what broke after launch, graded C |
| **New sections (24 Dec 2026)** | [61](./61-lines-of-business-personal-lines.md) · [62](./62-lines-of-business-commercial-and-specialty.md) · [63](./63-lines-of-business-life-health-and-benefits.md) | UK whiplash reforms and the injury portal (31 May 2021), the FCA home and motor pricing rules (1 Jan 2022), Flood Re, employers' liability compulsion and tracing, Institute Cargo Clauses and the York-Antwerp Rules, Lloyd's state-backed cyber exclusions, D&amp;O sides, the UK disclosure and medical-report laws, moratorium underwriting, US prior-authorisation rules carried from §21. **Grade B/C**, from standing knowledge; **no market figures were fetched**, and every book split and £ figure is **⚠️ D** on the shared worked insurers |
| **New sections (18 Nov 2026)** | [58](./58-the-8-skill-ai-pm-stack.md) · [59](./59-ai-ux-and-model-intuition.md) · [60](./60-ai-prototyping-cost-and-reliability.md) | The eight-skill roadmap (structure as shared; attribution not verified), the jagged-frontier study (grade B), provider prompt caching and batch discounts (grade B). **The reliability and cost evidence is ✅ verified — repo (main branch)**: token cost per submission, the provider chain, retry and degradation rules, a model-id retirement on 16 Aug 2026, and a temperature-0 price swing |
| **New sections (12 Nov 2026)** | [55](./55-process-atlas-prospect-to-policy.md) · [56](./56-process-atlas-loss-to-ledger.md) · [57](./57-best-practice-simple-to-advanced.md) | 2026 scaling surveys (EXL, Capgemini, KPMG, Moody's, Datos — each grade C and not comparable), agent-evaluation practice, the EU omnibus status (Council adoption not confirmed), NAIC vendor framework (outcome not confirmed), FCA AI Live Testing, core-platform agentic releases. **Grade B/C** throughout |
| **New sections (3 Oct 2026)** | [53](./53-reinsurance-and-ai.md) · [54](./54-reinsurance-end-to-end.md) | Reinsurance market state (Guy Carpenter ROL index −12% at 1 Jan, −16% mid-year 2026), reinsurer and broker AI reports (Munich Re, Swiss Re, SCOR, Aon), the UK single sanctions list (28 Jan 2026). All **grade B/C**; regulator, insurer and broker pages were blocked |
| **Refreshed — positions and questions** | [11](./11-ai-evolution-anticipation.md) · [44](./44-the-cxo-faq.md) · [45](./45-the-end-to-end-build-pipeline.md) | Eight dated positions with falsifiers; eleven new CXO questions; three week-zero additions |
| **Not reviewed in this pass** | 02 · 03 · 05 · 06 · 07 · 12 · 15 · 17 · 18 · 23 · 24 · 25 · 28 · 30 · 31 · 32 · 35 · 37 · 38 · 41 · 42 · 43 | A search for explicit dates found none (or only illustrative ones, such as "the 2024 wording"). **That is not the same as current**: undated claims about model capability, tool names and vendor categories still age. **§28, §30 and §35 are the likeliest to need the next pass.** |

**The instruments that keep it current:** the dated position ([§11.4.1](./11-ai-evolution-anticipation.md#1141-the-dated-position--the-instrument-that-stops-a-watch-list-becoming-a-news-feed)), the source ledger in every section, and `python3 check-guide.py`, which fails on a broken link or anchor and on a count that disagrees with `canonical_stats()`.

---

## Source discipline

The master roadmap's standing rules apply to every section, and one of them constrains this guide specifically:

> **Never attribute a position to a named firm without the source in hand.**

**A material limitation of the environment this guide is being written in:** outbound fetches to consulting-firm domains (mckinsey.com, bcg.com, deloitte.com and others) are blocked by a network egress proxy. Firm research has therefore been located by **search**, and the resulting claims are recorded with their URL and an explicit confidence grade — **not** presented as primary-verified.

| Grade | Meaning |
|---|---|
| **A — primary** | The firm's own page or PDF was opened and the wording read |
| **B — search-surfaced** | The claim and URL came from search against the firm's own domain; the page was not opened |
| **C — secondary** | The claim is attributed to a firm by a third party (trade press, vendor blog); the firm's own source was not located |
| **D — unverified** | Asserted in a source document with no URL; retained but flagged |

**Grade C and D claims must not be used in a client room without opening the source first.** Every guide section carries its own ledger — see [Section 01 §1.14](./01-insurance-economics.md#114-source-ledger) for the pattern. **The two ledgers are now reconciled.** The program's [verification record](../insurance-ai-product-strategy-program/sources.md) uses a ✅/⚠️/❓ key and carries a key-mapping table plus every claim the guide added, so there is a single place to look. What remains is upgrading grade B to verified from a network that can reach the primary sources — **no claim added by the guide is grade A**, and that is the single highest-value thing to fix.

All figures, benchmark ranges and regulatory dates are indicative and must be verified against current primary sources before client use. Nothing here is legal, regulatory or actuarial advice.

---

## How this grew — the change log

**The guide started at sixteen sections from the register's §18 build order. It is now sixty-five.** Every addition after the sixteenth was driven by a **measured gap**, not by an opinion that something was missing — and the measurement is recorded at the top of each section it produced. This is the audit trail.

| Wave | What drove it | What it produced |
|---|---|---|
| **1 · The build order** | The master roadmap §18 | **Sections 01–16** — the sixteen planned domains |
| **2 · Against the register** | Five PM disciplines consolidated after the register was written | **17** — context engineering, memory and Article 17 erasure, deprecation, output SLA, mid-trajectory handoff |
| **3 · Against the guide itself** | §6.7 gave a nine-row lifecycle with **no entry or exit criteria** — agreeable, not runnable | **18** — eight stages, three gates, 37 documents with owner and signer |
| **4 · A stated need** | The regulatory treatment was **a five-row table**; the Middle East appeared in none of it | **19** — UK, Gulf and US by *unit of obligation* |
| **5 · A grep** | `evaluation harness` returned **zero** across 104,000 words | **20** — the stack by capability, build/buy/neither, the minimum viable stack |
| **6 · A correctness failure** | `life insurance` returned **zero**, while §01's spine is the combined ratio | **21** — profit by source, and the MLR floor that *inverts* the P&C argument |
| **7 · Two capability roadmaps** | "Agentic" appeared in 14 sections and was the subject of none; `data contract`, `lineage`, `data mesh` each zero | **22, 23** — agentic PM, and data product management |
| **8 · A third roadmap** | The guide argued *"citation, not accuracy"* and never showed the machinery; `confusion matrix` and `class imbalance` zero, and all five `leakage` hits were the *insurance* meaning | **24, 25** — RAG design, and the ML layer |
| **9 · A practitioner cheat sheet** | `IRDAI`, `MAS`, `APRA`, `CPS 230` each **zero**, against a profile framed for APAC | **26** — India, Singapore and Australia by *regime maturity* |
| **10 · Nothing had been run end to end** | Every discipline taught separately; `settlement authority`, `subrogation`, `vulnerable` each zero | **27** — one product, notification to payment, with dates and signers |
| **11 · A 7-phase FDPM curriculum** | `chain-of-thought`, `ReAct`, `scaling law`, `non-determinis` zero; `Model Context Protocol` zero — the four `MCP` hits were all **`LMCP`**, a different thing | **28, 29, 30** — model mechanics, tools and MCP, the PM's build stack |
| **12 · A 12-week FDPM curriculum** | `ICP`, `capability transfer`, `reusable asset`, `product feedback` each zero | **31, 32** — the engagement end to end, and generalization |
| **13 · A broad self-audit** | `document AI`, `handwriting`, `time series`, `network analysis`, `SR 11-7`, `ORSA` each zero; `conversational` a single passing hit | **33, 34, 35, 36** — document AI, conversational, model families, model risk |
| **14 · Architecture never assembled** | Components specified separately; `tech stack`, `control plane`, `data plane` zero | **37, 38** — AI-ready pipelines, and the reference architecture |
| **15 · "Have you omitted anything?"** | An honest audit: nine things previously recommended-and-skipped, confirmed at zero | **39, 40** — emerging tech and sustainability, enterprise deployment constraints |
| **16 · The extension** | The one item I argued *against* writing, then was asked for | **41** — the operating rhythm, written to the same evidence standard as the rest |
| **17 · A 20-topics AI-PM card** | Audited against a widely-shared "20 hardest topics in AI + PM" list. Sixteen were covered at or beyond its depth; `flywheel`, `network effect`, `virtuous`, `implicit feedback` were **zero** | **42** — the data flywheel, plus four in-place additions below |
| **18 · A 54-concept AI-PM deck** | Audited against a *"50+ must-know AI PM concepts"* deck across four dimensions — concepts, examples, **hands-on practice**, diagrams. 45 of 54 concepts solid, diagrams and worked examples strong, and **practice exercises at zero** | **43, 44, 45** — the practice set, the CXO FAQ, and the build pipeline, plus five in-place additions below |
| **19 · A career-path list** | Audited against a six-step *"zero to AI PM"* post. Four of six covered; `side project`, `teardown`, `gimmick` each **zero** — the guide made you produce *documents* and never a thing that **runs** | **43 exercises 11–12** — ship one small thing, and the monthly product teardown |
| **20 · "Today's latest updates for each section"** | A date. A density map of dated claims found only **§01, §19 and §26** carrying them; 22 of 45 sections carried none that a search could find. Refreshing by rewriting would have been wrong, so each addition is **dated, graded, and placed beside the claim it qualifies** | **Content added to 23 sections** (see [Currency](#currency--what-is-as-of-when)), a **strict consistency checker** (`check-guide.py`), a canonical definition of every count, and an **embedded reader** so the published page works without repository access |
| **21 · Two strategist roadmaps** | Two pasted roadmaps (a pattern-selection and transformation-leader plan, then a master roadmap adding a data model, an evaluation-science layer, guardrails and case studies) analysed against the guide. `ontology`, `schedule of values`, `scorecard`, `AIG`, `Travelers`, `Zurich`, `HUMAIN` each **zero**; selection lived in four partial instruments; no paced curriculum, asset index or problem-statement test. The decision: **teach the standard, not the programme** (ACORD stays the data standard at the boundary) | **46–52** — pattern selection, the insurance data model, ontology and standards, what insurers have deployed, the specialty end-to-end, insurance-specific models, the use-case atlas — plus in-place additions to §04, §05, §10, §13, §16, §19, §20, §26, §33–36, §43, §44, a **curriculum** (18 phases, two tracks), an **asset index**, a **problem-statement matrix**, **POV outlines**, and two new checkers (`build-atlas.py`, `build-problems.py`). The gap tracker is [`roadmap-gap-plan.md`](./roadmap-gap-plan.md) |
| **22 · "Add reinsurance sections"** | A direct request after the knowledge-base crosswalk and the problem matrix both marked reinsurance a gap. `retrocession`, `quota share`, `excess of loss`, `catastrophe model` and `cat bond` each appeared in **one** file; `reinsurance broker`, `late notice`, `hours clause` and a worked layer recovery in **none** | **53, 54** — reinsurance and AI (the two chairs, the treaty as parameters and clauses, accumulation, graded evidence from reinsurers and brokers, the soft-market effect) and a cedant's placement-to-recovery product (the event window, the treaty record, the calendar). Also records a **reference-data lesson**: a freshness check does not detect a retired list |
| **23 · "More in-depth knowledge and current best practice, simple to advanced, with process maps and flow diagrams"** | The guide argued for fifty-four sections that AI attaches to decisions inside processes and never drew a process: `SIPOC`, `value stream`, `touch time`, `wait time`, `BPMN`, `MTA`, `credit control` and `sequenceDiagram` each returned **zero**; twenty-six sections carried only their one mandatory diagram; `level 1` as a capability level and `online eval` returned zero | **55, 56** — the process atlas: eight core processes drawn as swimlanes, as-is and AI-enabled, with SIPOC, the value stream and a four-level ladder; the claim as a state machine; the notification as a sequence. **57** — twelve capabilities on one simple-to-advanced ladder with the gate between rungs and the November 2026 frame. **Eight flow, sequence and state diagrams** added in place to §28, §29, §33, §34, §36, §37, §40 and §44. The drill index now covers §46–57 |
| **24 · "How to become an AI PM in 2027 — the 8-skill AI PM stack"** | An infographic of eight skills in three tiers, audited against the guide. Four were deep (context and RAG, agentic, evals, strategy); four were thin: `AI UX` one table, `model intuition` and `jagged` **zero**, prototyping only as building with agents, `error budget`, `p99`, `fallback model` and `semantic caching` **zero**. The stack also omitted insurance economics and the boundary | **58** — the stack audited and refined (seven refinements, skills 0 and 9 added, evals as a spine), a skill map with measured depth, process flows for skills 3, 5, 6 and 8, and an evidence-based self-assessment. **59** — the AI UX pattern library, error-first testing, the jagged-frontier capability map and the 60-minute model probe. **60** — the prototype ladder, cost per correct case, four SLOs and an error budget, retry and fallback rules, and degraded mode, on evidence from this repository |
| **25 · "Go deep on lines of business use cases and the process flows in the insurance value chain"** | The guide was organised by function — underwriting, claims, servicing, finance — and the atlas had no row tied to a P&amp;C line. `whiplash`, `home insurance`, `pet insurance`, `employers' liability`, `hull`, `trade credit`, `term life`, `group risk` and `private medical` each returned **zero** | **61, 62, 63** — the value-chain heat map and the £500m insurer split by line; motor, household, travel and pet; SME, property, liability, marine, cyber, financial lines, construction and trade credit; protection, retirement, group and health. Each line with its loss shape, a value-chain flow, ranked use cases, the decision a model may never take, a worked number and the year in which its evidence arrives. **The finding: in personal lines the lever is in claims; in commercial and specialty it moves to underwriting; in life and health it is persistency, data and admin — and the result shows on three different timescales** |
| **26 · "Create templates for gathering requirements for each phase, for implementation end to end"** | §18 named thirty-seven documents and three gates, but `requirements gathering`, `intake form`, `interview guide`, `data requirements` and `elicitation` each returned **zero**; `requirement` appeared in 52 files with no record format, type scheme or traceability | **64** and **[the template pack](./requirements-templates.md)** — ten requirement types, a requirement record with four AI columns, a traceability matrix from source to Day-2 monitor, and 36 templates from intake to retirement, right-sized by tier. **The finding: a requirement for an AI product is finished only when it has an owner, a wrong-answer path, a test and a monitor — and the boundary rows are decided, never drafted from a transcript** |
| **27 · "Add points from LinkedIn AI PMs' real experience"** | The guide argued from method and carried no practitioner reports: `error analysis` returned zero | **65** — twelve lessons, each linked, graded and turned into an action |

### Depth added to existing sections

Not every gap needed a section. These were closed in place:

| Section | What was added |
|---|---|
| **04** | Traces and spans as the debugging unit; the three defect classes step-level evaluation catches |
| **05** | **§5.2.1** — shadowing, contextual inquiry and non-leading questions: the craft the event log does not replace |
| **11** | **§11.4.1** — the dated position, which stops a watch list becoming a news feed. §11 was 470 words below the guide's own floor and now clears it |
| **13** | Five platform archetypes · the **fourth-party supply chain register** · a five-year bundled-vs-best-of-breed comparison · **§13.5.4** vendor management after signature |
| **14** | **§14.6.1** — incident severity classified by *what left the building*, the three communication clocks, and the two questions that make an RCA worth writing |
| **16** | **§16.1, §16.3, §16.6 converted from thin summaries into routing tables.** They were compressed because the 39-module library held the depth; that depth now lives here, and they say so |
| **17** | Memory mechanics — core vs archival tiers, compaction, and self-editing memory as an agent setting its own retention policy |
| **20** | The **six-kind guardrail taxonomy**, and the observation that most stacks are missing the one that gates the *action* rather than the text |
| **22** | The five workflow patterns beneath "agent", the ReAct loop, and **compound-error arithmetic** (0.95²⁰ = 36%) |
| **24** | **§24.7.1** — computing recall@k, the ceiling it sets, and the recall@5-vs-recall@20 diagnosis. *A re-ranker converts recall@20 into precision@5* |
| **28** | **§28.7.1** — fine-tuning worked: what LoRA does, what it needs, and why a detachable adapter makes it a **reversible** decision |
| **29** | **§29.2.2** — structured output as the seam where the model meets the workflow, and why a schema constrains shape but only code constrains meaning |
| **31** | **§31.2.1a** — account scoring across firmographic, technographic and behavioural layers, with five trigger events |
| **04** | **§4.6.1 conditional performance** — *for whom, and under what conditions?* The worked 92%-that-is-64%-on-a-segment table, composition shift vs hidden bimodality, the seven insurance segmentation axes, and **conditional acceptance criteria** that turn a gate into more than a formality |
| **10** | **§10.2.1 contribution per user** — the six-line decomposition, and the support-cost line that inverts consumer-facing cases at scale |
| **17** | **§17.1.1 the prompt as product logic** — the four layers, the system prompt as an unreviewed regulated document, prompt change control, and why few-shot examples are training data that evades the leakage audit |
| **17** | **§17.2.1–17.2.2 personalisation** — the five-rung value ladder, the declared-vs-inferred asymmetry, the point where personalisation becomes rating, and the vulnerability exception where remembering is the obligation |
| **33** | **§33.5.1 video** — what the extra dimension actually buys, frame sampling as the cost decision, and why the §33.5 boundary is unchanged by it |
| **16** | **§16.1 routing corrected** — it advertised *"model routing, small vs. large"* and pointed at §25/§35, neither of which contains it. The treatment is in §10.3, and three new rows now route correctly |
| **02** | **§2.6.1 product-market fit for an AI product** — why retention, usage and willingness-to-pay all mislead in enterprise insurance, and the four signals that don't, in the order they arrive |
| **04** | **§4.3.5 experiment design** — the offline → shadow → controlled ladder, and the four ways A/B testing breaks on an AI product: novelty crossover, interference, slow outcomes, and the dangerous metric moving last |
| **04** | **§4.3.3a product analytics** — the six events that measure behaviour rather than the model, and why "ignored" must never be merged into "accepted" |
| **16** | **§16.4.0 safety is not security** — different question, different owner, different controls, and the observation that in most programmes one of the two has nobody assigned to it |
| **18** | **§18.4.1 user stories for AI** — the three additions that make a probabilistic story acceptable, and the one-line refinement test |
| **04** | **§4.1.7** six classes of case · **§4.6.2** the ten-layer evaluation map and the 14-row POC scorecard |
| **05** | **§5.3.1** the ten-bucket claims-leakage decomposition, with the AI pattern (or none) for each |
| **10** | **§10.3.2** value per AI-assisted transaction, with the touch rate that sponsors forget |
| **13** | **§13.5.5** build, buy or partner — nine criteria and a three-option worked case |
| **16** | **§16.6.1** the thirty-mode AI failure library, each mode with its section, detector and test |
| **19** | Saudi Arabia: the Insurance Authority–HUMAIN arrangement and the sector-data ecosystem, with a design consequence |
| **20** | **§20.3.2** the eight guardrail layers, mapped to the six kinds, and the READ → WRITE → TRANSACT tool ladder |
| **26** | **§26.3.1** Japan and China — two regimes the section title left out |
| **33** | **§33.6.1** Arabic documents — right-to-left, mixed-script and the field-level consequences |
| **34** | Arabic and code-switching as a segment with its own floor |
| **35** | **§35.1.1** optimisation as a model family, with the regulatory limits on price optimisation |
| **36** | **§36.5.1** the nine-dimension risk matrix · **§36.6.1** the AI Control Tower field specification |
| **43** | **Exercises 13–20** — the regional case gym (US, UK specialty, Lloyd's, UAE, Saudi, Singapore, Australia, India) |
| **44** | The four executive-first questions (*why not ChatGPT · one LLM or several · do we need agents · will it replace underwriters*) |
| **28** | The request end to end as a **sequence**: prompt assembly, tokens, one-token-at-a-time generation, the sampler, and validation as the only step that decides |
| **29** | A tool call through the gateway as a **sequence**: delegated identity, READ vs TRANSACT, untrusted tool output, a mid-call confirmation before a payment |
| **33** | The extraction pipeline with the **per-field gate** drawn in, and the four levels on one diagram |
| **34** | A voice notification as a **sequence**, with disclosure and a warm handoff on a vulnerability cue |
| **36** | The model lifecycle as a **state machine**, including provider change → watch and the kill decision |
| **37** | The data contract enforced in the pipeline: **quarantine**, owner's signed waiver, lineage |
| **40** | The path to production as most insurers run it — the critical path through the impact assessment and the vendor contract |
| **44** | The flow behind every answer: who is asking, grade the number, name the boundary, three options, point to the depth |

### What is deliberately *not* here

**Recorded so it is a decision rather than an omission:**

- **Depth beyond "decide and defend."** Every section states where it stops — *"too deep when you are choosing a loss function"*, *"reading attention-head visualisations"*, *"tuning acoustic models"*. **Those twenty stopping conditions are the T-shape.** This guide does not teach you to build the model, tune the retriever, or write the validation report — and §36.2 explains why you must not write that last one.
- **Generic product craft** — design systems, mobile, user research, accessibility as a discipline. Below the stopping condition, and covered better elsewhere.
- **Engineering literacy below the specification layer** — SQL, webhooks, index types. §29 covers the tool *contract*, which is the product-management layer of the same question.
- **Anything clinical.** §41 is an operating-model section with a practical checklist. **It is explicitly not a diagnostic instrument**, and it says so in its own ledger.

---

## Errata against the master roadmap

Defects found in the register on reading it end to end. The register is committed **verbatim** — it is the source document and preserving it matters — so corrections live here instead.

| # | Location | Defect | Correct reading |
|---|---|---|---|
| 1 | §3 lead sentence | "merged into **12 domains**" | **19 domains.** The table beneath it has 19 rows; Domains 13–19 were appended without updating the sentence |
| 2 | §7.1 exit criterion 1, §9.3 | "**Ten** frameworks" | **Eleven.** §8 is titled "The eleven frameworks" and lists 11; Framework 11 (AI Failure & Recovery Plan) was added later |
| 3 | §3 expansion principle | "**Sixteen** subsections in §4 are expansions" | **Seventeen** by the table beneath it; the §contents line enumerates 22 expansion anchors including Domains 15–19 |
| 4 | §12.1 heading | "The twelve job-readiness questions" over a list of 10 | Correct in total — questions 11–12 follow in a separate block. Presentation only |
| 5 | §4.12.2 / §5.0 | "roughly seven times" / "~7× the lever" | Arithmetically 6.67× (£10m ÷ £1.5m). "Roughly seven times" is fair; the precise ratio is stated in [Section 01](./01-insurance-economics.md) |

---

## The files in this directory

Several things here are not sections, and it matters which of them you may edit.

| File | What it is | Edit it? |
|---|---|---|
| `01-*.md` … `65-*.md` | **The guide.** The source of truth | **Yes** — this is where all content changes happen |
| `README.md` | Build order, reading paths, instrument index, drill index, change log, errata | **Yes** — but re-derive the counts, don't estimate them |
| `guide.html` | The public-facing single-page build: section-by-section navigation, per-section contents, and the exit checklists wired into a progress tracker | **No — generated.** Run `python3 build-guide-html.py` |
| `build-guide-html.py` | The generator. It reads the `## NN.N` headings and `- [ ]` checklist rows straight out of the markdown, so the tracker cannot drift from the sections | Yes, when the section set or grouping changes |
| `CLAUDE.md` | The memory file: the through-line, the section template, the measured-gap convention, source grades, the verification pass, and the housekeeping checklist | Yes, when a convention changes |
| `check-guide.py` | The strict checker: links, GitHub-slug anchors, fences, mermaid `&`, the `→ Next:` chain, and whether `CLAUDE.md`'s counts match `canonical_stats()` | Yes — **run it before every commit** |
| `sync-snapshot.py` | Re-syncs the standalone snapshot repository (copy, rewrite links, re-apply banner and numbers) | Yes, when the snapshot layout changes |
| `embed/` | CSS, JS and markup for the in-page reader that `build-guide-html.py --embed` writes into the published page | Yes |
| `curriculum.md` | **A plan, not a section:** the 18-phase curriculum on two tracks (18 months at 9 h/week; 28 weeks at 18 h/week), the weekly model and the first 90 days. The checker enforces every section and exercise exactly once | Yes — keep the phase table's `[§NN]` and `[Ex N]` links; the checker reads them |
| `asset-index.md` | The 25 signature assets, the 25-folder knowledge-base crosswalk with honest coverage, and the five flagship demos mapped to UC1–UC5 | Yes |
| `problem-statements.csv` → `problem-statements.md` | The mastery test: 42 CXO statements with a ranked three-option answer each; 12 piloted. `.md` is **generated** by `build-problems.py` | Edit the **CSV**, then run the builder |
| `use-cases.csv` → `52-*.md` (generated blocks) | The use-case atlas rows. The atlas tables between the markers in §52 are generated by `build-atlas.py` | Edit the **CSV**, then run the builder |
| `build-atlas.py` · `build-problems.py` | Renderers and validators for the two data files; both are also run by `check-guide.py` | Yes |
| `pov-outlines.md` | Ten executive POV outlines in the seven-part structure, each with a falsifier and a concession | Yes |
| `roadmap-gap-plan.md` | A **plan**, not a section: the gaps found against the "Insurance AI Product Strategy & Transformation Leader" roadmap, ranked work packages, and the decisions needed | Yes — it now carries the tracker of every gap, including the ones found after the packages landed |
| `requirements-templates.md` | The **requirements template pack** — 36 copy-ready templates, intake to retirement, plus the requirement record and traceability matrix. Taught in §64 | Yes |

**Two downstream artifacts go stale silently.** The published HTML artifact is a copy of `guide.html` at the moment it was last pushed, and the Word export in [`../exports/`](../exports/) is **several revisions behind — it predates Section 27**. Neither regenerates itself. The housekeeping checklist in `CLAUDE.md` lists both.

---

## Where the rest of the system lives

This guide is the **teaching layer**. It sits on top of a register and an execution program, both of which live alongside it:

| File | Layer | What it holds |
|---|---|---|
| [insurance-ai-master-roadmap.md](../insurance-ai-master-roadmap.md) | **Register** | 19 domains, ~400 topics, the source this guide expands |
| [ai-product-strategy-consultant-strategy.md](../ai-product-strategy-consultant-strategy.md) | Analysis | Gap diagnosis, the Deterministic Boundary, the Allocation Model, the offer ladder, the hostile objections |
| [insurance-ai-product-strategy-program/](../insurance-ai-product-strategy-program/README.md) | **Execution** | The 28-week program, phase by phase |
| [.../frameworks.md](../insurance-ai-product-strategy-program/frameworks.md) | Instruments | The framework specifications |
| [.../portfolio.md](../insurance-ai-product-strategy-program/portfolio.md) | Artifacts | Case studies, prototypes, the recorded distribution gap |
| [.../job-readiness.md](../insurance-ai-product-strategy-program/job-readiness.md) | Assessment | The questions, rubric and answer skeletons |
| [.../sources.md](../insurance-ai-product-strategy-program/sources.md) | Verification | The program-level source record |
| [.../addendum-future-domains.md](../insurance-ai-product-strategy-program/addendum-future-domains.md) | Horizon | Plan C's twenty future domains, assessed |

**A note on the division of labour.** The program answers *what to do in week N*; this guide answers *what you need to understand to do it*. Read a guide section before the phase that uses it — [Section 01](./01-insurance-economics.md) underpins every business-case and prioritisation activity in the program, which is why it was written first.

---

→ **New here?** Pick a [reading path](#how-to-use-this--reading-paths). → **Have a meeting?** Use [Path C](#path-c--i-have-a-meeting-tomorrow) and the [drill index](#the-drill-index--every-hostile-question-by-asker). → **Reading it through?** Begin at **[Section 01](./01-insurance-economics.md)**.
