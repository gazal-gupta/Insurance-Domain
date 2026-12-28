# Section 57 — Best Practice, Simple to Advanced: The Four-Level Ladder for Every AI Capability

**The practice layer · Fifty-seventh in the [build order](./README.md#build-order) · Twelve capabilities, each at four levels from simple to advanced — what good looks like, what it does to the business, the trap at each level, and the evidence that you are there · As of 12 November 2026**

> **A CXO's real question is rarely "what is RAG?" It is "how good are we at this, compared with good — and what would the next step cost and earn?"** The guide teaches each capability in depth somewhere; nothing put them side by side on one ladder with the same four rungs, so that a leader can place a firm in an hour and argue the next step in business terms.
>
> **The T-shape stopping condition:** deep enough that you can **place a firm on all twelve ladders from the evidence it can show, name the next level for the two capabilities that matter most to its P&L, state what moving up costs, earns and risks, and say what current practice (November 2026) looks like at the top of each** — without a vendor in the room. Too deep when you are choosing an evaluation framework, a vector database or an orchestration library.

**The measured gap this closes.** Against the fifty-six sections before it:

| Term | Files that contain it, before this section |
|---|---:|
| `level 1` as a capability level · `simple to advanced` | **0** · 0 |
| `best practice` | 2 — in passing (§26, §47) |
| `online eval` · binary pass/fail evaluation on live traffic | **0** |
| 2026 industry scaling surveys (`Capgemini` scaling, `KPMG`, `EXL`, `Moody's` adoption) | **0** for any of them as a scaling measure |
| A single ladder that compares capabilities on the same rungs | **none** — maturity appears per topic (§34's deflection ladder, Framework 3's eight dimensions), never across AI capabilities |

**How this differs from [Framework 3](../insurance-ai-product-strategy-program/frameworks.md#framework-3--ai-maturity-model).** Framework 3 rates the *firm* on eight organisational dimensions. This section rates *capabilities* — the specific things an insurer does with AI — on the same four rungs as the process atlas ([§55.1.6](./55-process-atlas-prospect-to-policy.md#5516-the-four-level-ai-ladder-used-on-every-process)). Use Framework 3 to talk to the board about the organisation; use this to plan the next twelve months of work.

---

## Visual overview — the ladder, and the gate between each rung

```mermaid
flowchart LR
    L1["<b>L1 · ASSIST</b><br/>answers, searches,<br/>summarises<br/><i>a person does the work</i>"]
    G1{"Gate 1<br/>used and accurate?<br/>adoption + citation<br/>accuracy measured"}
    L2["<b>L2 · AUGMENT</b><br/>extracts, drafts,<br/>ranks, flags<br/><i>a person confirms</i>"]
    G2{"Gate 2<br/>override rate with<br/>review time, gold set,<br/>audit sample"}
    L3["<b>L3 · AUTOMATE<br/>WITHIN A GUARD</b><br/>a narrow class end to end<br/><i>a written guard commits</i>"]
    G3{"Gate 3<br/>guard error below<br/>threshold, rollback<br/>rehearsed, second line<br/>signed"}
    L4["<b>L4 · ORCHESTRATE</b><br/>moves work across steps<br/>and systems<br/><i>commit stays gated</i>"]

    L1 --> G1 --> L2 --> G2 --> L3 --> G3 --> L4

    style L1 fill:#1e3a5f,color:#fff
    style L2 fill:#1e3a5f,color:#fff
    style L3 fill:#14532d,color:#fff
    style L4 fill:#7c2d12,color:#fff
    style G1 fill:#fff,stroke:#999
    style G2 fill:#fff,stroke:#999
    style G3 fill:#fff,stroke:#999
```

> **Three rules carry the whole section.**
> 1. **A level is earned from the evidence of the level below, never skipped.** An L3 guard designed without L2 override data is a guess about where the errors are.
> 2. **Higher is not better everywhere.** L2 is the right *destination* for many capabilities in insurance — anything near a decline, a payment outside a band, or a vulnerable customer.
> 3. **The commit never moves to a probabilistic component, at any level.** L4 orchestrates; it does not decide.
>
> ***The one sentence: best practice in 2026 is less about the model and more about the gate — the firms that are scaling AI are the ones that can show, for each capability, the evidence that earned its current level.***

---

## 57.1 Where the industry actually is — November 2026

*Grade B/C throughout: each figure is from a single survey, reported through trade press; the surveys define "production" and "scaled" differently and **cannot be compared with one another**. Read them as a pattern, not as numbers.*

| Source (2026) | What it reports | Grade |
|---|---|:-:|
| EXL Enterprise AI study | About **62% of insurer pilots reach production** — the highest of the industries it measured; scaling is a high priority for almost all | C |
| Capgemini World P&C Insurance Report | Only about **10% of P&C insurers have scaled AI** successfully | C |
| KPMG | About **11% of insurers** say they have the data foundations and governance to scale beyond pilots | C |
| Moody's | About **two thirds** of North American insurers and brokers have AI in production in core operations; **most do not consistently track returns** | C |
| Datos Insights | Most carriers have AI in production; **fewer than a quarter can measure what it returns** | C |
| BCG AI Radar (via a secondary source) | About **38%** report value at scale in core workflows | C ⚠️ not confirmed at source |
| Evident AI tracker (Q4 2025) | 68% of disclosed deployments generative or agentic; agentic 21%, **56% of agentic in claims** | B — carried from [§49.8](./49-what-insurers-have-actually-deployed.md#498-what-the-cases-teach--nine-findings-to-test-against-any-new-example) |

> **The pattern, which is the only safe thing to quote:** *getting to production is now common; proving value is not.* Every survey that asks about measurement finds a minority can measure returns. **That makes Gate 2 and Gate 3 — the evidence gates — the scarce capability**, and it is why this section puts "the artefact that proves the level" beside every rung.

---

## 57.2 Group A — Reading and answering

### The ladder

| Capability | **L1 · Simple** | **L2** | **L3** | **L4 · Advanced** |
|---|---|---|---|---|
| **1 · Document AI** ([§33](./33-document-and-multimodal-ai.md)) | Summarise a document on request | Extract named fields with page evidence; a person confirms each | Fields above a per-field confidence and consequence threshold flow straight to the record; the rest are queued | A document pipeline that classifies every inbound pack, routes by type and fills the case without being asked |
| **2 · Knowledge and retrieval** ([§24](./24-rag-retrieval-product-design.md)) | Search over a shared drive | Answers with **resolving citations** and designed abstention, over a versioned corpus | Answers released to customers for a named question class, with citation verification as a gate | Retrieval that knows policy *versions* and effective dates per customer, and an answer that changes when the wording does |
| **3 · Staff copilots** | A general assistant used individually | A copilot embedded in the workflow with the case open, grounded in the firm's procedures | The copilot completes routine steps (letters, notes) that the handler approves in one action | The copilot prepares the next action for every case in the queue overnight |
| **4 · Customer conversation** ([§34](./34-conversational-voice-cx-ai.md)) | FAQ bot that deflects | Assistant that answers with citations and hands off with context | Completes named transactions (address change, document request) within a guard | A voice and chat agent that runs notification and servicing end to end; **commits stay gated** |

### What each level does to the business — and its trap

| Capability | What moves | The trap | The artefact that proves the level |
|---|---|---|---|
| Document AI | Touch time at L2; **lead time** at L3–L4 | Document-level accuracy hiding field-level errors on the critical fields | Per-field accuracy table with consequence ([§33.4](./33-document-and-multimodal-ai.md#334-confidence-and-the-gate-that-has-to-be-per-field)) |
| Knowledge | Consistency; handle time; at L3 contact volume | An answer that reads as a cover promise | Citation-verification rate and abstention rate on a gold set |
| Staff copilots | Handle time; onboarding time | Counting minutes saved as cash ([§10.2](./10-ai-economics-value-realisation.md#102-the-cost-side-in-full)) | Usage with **touch rate**; quality sampled |
| Customer conversation | Contact cost; out-of-hours service | Containment that counts a refusal as success ([§34.6](./34-conversational-voice-cx-ai.md#346-the-metric-that-will-lie-to-you)) | Resolution with 7-day repeat contact; vulnerable-customer handoff rate |

---

## 57.3 Group B — Deciding and acting

### The ladder

| Capability | **L1 · Simple** | **L2** | **L3** | **L4 · Advanced** |
|---|---|---|---|---|
| **5 · Predictive models** ([§25](./25-the-ml-layer-under-the-product.md), [§35](./35-model-families.md)) | Reports and descriptive analytics | A score that ranks work for a person (triage, fraud referral, lapse) with reasons | A score inside a **written** decision rule — for example, clear the low-risk band from a referral queue | A portfolio of models chosen by problem shape (classification, survival, graph, uplift, optimisation) under one model-risk regime |
| **6 · Agents and tools** ([§22](./22-agentic-ai-product-management.md), [§29](./29-tools-mcp-integration-layer.md)) | A model that calls one read-only tool | A workflow with a model at named steps; every tool classed **READ / WRITE / TRANSACT** | An agent that completes a narrow case type, with TRANSACT behind an approval it cannot satisfy itself | Several agents under enterprise identity, with authorization managed centrally, budgets per session, and trajectory evaluation |

### What each level does to the business — and its trap

| Capability | What moves | The trap | The artefact that proves the level |
|---|---|---|---|
| Predictive models | **Loss ratio** through selection and fraud; conversion through targeting | Propensity used where uplift is needed; a threshold set at the model's best score instead of team capacity ([§56.2](./56-process-atlas-loss-to-ledger.md#562-process-2--fraud-detection-and-siu-referral)) | Validation report; calibration at the operating threshold; fairness test |
| Agents and tools | Lead time — the waits between steps | An agent holding private data, reading untrusted content and able to act outwards at once | Tool register with classes; trajectory test results; incident log |

### Current best practice for agents — the pattern, as a sequence

```mermaid
sequenceDiagram
    autonumber
    participant U as Handler
    participant AG as Agent (model)
    participant GW as Tool gateway (code)
    participant ID as Enterprise identity (code)
    participant T as Policy and claims systems
    participant AP as Approval (person)
    participant LG as Audit log
    U->>AG: "Prepare the settlement for claim 4471"
    AG->>GW: read_claim(4471)
    GW->>ID: Is this agent, acting for this user, allowed READ on this claim?
    ID-->>GW: Allowed
    GW->>T: READ
    T-->>AG: Claim, cover, reserve
    AG->>GW: update_reserve(4471, proposed) [WRITE]
    GW->>ID: WRITE within the user's authority?
    ID-->>GW: Allowed, logged, reversible
    GW->>T: WRITE
    AG->>GW: pay(4471, amount) [TRANSACT]
    GW-->>AG: Held: TRANSACT needs an approval the agent cannot give
    GW->>AP: Approval request with evidence pack
    AP-->>GW: Approved by a named person, within authority
    GW->>T: TRANSACT
    GW->>LG: Every call: who, on whose behalf, what, result
```

> **What is current here (grade B):** the 2026-07-28 revision of the Model Context Protocol made the protocol core stateless and added an **enterprise-managed authorization** model in which the organisation's own identity system is the source of access decisions for tool servers ([§29](./29-tools-mcp-integration-layer.md)). **That is the protocol catching up with the design rule this guide has argued since §22: an agent chooses its path, never its powers** — and the powers now live in the firm's identity system, not in the agent's prompt.

---

## 57.4 Group C — Assurance

### The ladder

| Capability | **L1 · Simple** | **L2** | **L3** | **L4 · Advanced** |
|---|---|---|---|---|
| **7 · Evaluation** ([§04](./04-ai-evaluation-quality-assurance.md)) | A demo and someone's judgement | A **gold set** with the six classes of case and negative controls; results per class ([§04.1.7](./04-ai-evaluation-quality-assurance.md#417-six-classes-of-case--what-a-gold-set-must-contain-before-its-size-matters)) | The gold set gates every release in CI; thresholds set **before** results; judge calibrated against human labels | **Offline and online**: trajectory evaluation of agents, binary checks on live traffic without ground truth, every production failure added to the gold set |
| **8 · Guardrails and security** ([§20.3.2](./20-tooling-and-the-steps-that-run-it.md#2032-the-eight-layers--where-the-six-kinds-sit-in-a-running-system), [§16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment)) | A content filter from the provider | Input and output guardrails; PII handling; `not_run` reported as a failure | All eight layers present; tool risk classes; red-team suite in CI | Guardrails tested like code, with injection fixtures in documents, cost and step limits per session that fail fast, and incident drills |
| **9 · Governance and model risk** ([§36](./36-model-risk-management.md)) | A policy document | An inventory and a tiering rule in use | Independent validation for Tier 1; monitoring read by the second line; Control Tower fields populated from systems of record ([§36.6.1](./36-model-risk-management.md#3661-the-ai-control-tower--what-the-portfolio-view-has-to-carry)) | Retirement and kill decisions on evidence; third-party models governed like internal ones; regulator-ready evidence on request |

### What each level does to the business — and its trap

| Capability | What moves | The trap | The artefact that proves the level |
|---|---|---|---|
| Evaluation | **Speed of change** — a release with a gate ships weekly; one without ships when someone dares | A pooled score hiding the worst class; an LLM judge nobody calibrated | POC scorecard with pre-agreed thresholds ([§04.6.2](./04-ai-evaluation-quality-assurance.md#462-the-ten-layer-evaluation-map-and-the-standard-poc-scorecard)) |
| Guardrails | Incident rate; the cost of the incident that did not happen | A guardrail that silently did not run, reported as a pass | `not_run` count per release; red-team results |
| Governance | **Permission** — the second line's signature is what lets L3 exist | Paperwork generated from a questionnaire rather than read from CI | Inventory coverage; Tier 1 validated; last rollback rehearsal date |

### Current best practice for evaluation — November 2026 (grade B/C)

- **Grade the path, not only the answer.** Agent evaluation now scores the trajectory — which tools, in what order, with what arguments — with credit for correct intermediate steps and a penalty for needless length ([§04.2.5](./04-ai-evaluation-quality-assurance.md#425-agent-trajectory-evaluation)).
- **Two kinds of evaluation, kept separate.** *Supervised, offline*: the gold set, run before release. *Unsupervised, online*: checks that run on live traffic using only what is in the agent's own context — no ground truth needed (did it cite? did it stay in scope? did it call a TRANSACT tool without an approval?).
- **Prefer binary checks to scores.** "Did the answer cite a clause that exists?" is testable; "rate helpfulness 1–10" drifts.
- **Every production failure becomes a test case.** The gold set grows from incidents, which is how it stays representative.
- **Adoption is still thin:** one 2026 practitioner report, cited second-hand, puts teams running offline evaluation at about half and online evaluation at about a third (grade C). **An insurer that runs both is already ahead of most of the market, not merely compliant.**

### The release pipeline that encodes it

```mermaid
flowchart LR
    CH(["Change:<br/>prompt, model,<br/>tool, data"]) --> OF{"Offline gate<br/>gold set, six classes,<br/>thresholds set first"}
    OF -->|fail| BK(["Back to build"])
    OF -->|pass| SH["Shadow:<br/>runs beside today's<br/>process, acts on nothing"]
    SH --> CN{"Canary: small share<br/>with online checks<br/>and step budgets"}
    CN -->|"breach"| RB["Automatic<br/>rollback"]
    CN -->|"holds"| SIGN{"Named person<br/>signs roll-forward"}
    SIGN --> LIVE(["Live, monitored;<br/>failures become<br/>new test cases"])
    LIVE -.-> OF

    style OF fill:#14532d,color:#fff
    style CN fill:#14532d,color:#fff
    style RB fill:#14532d,color:#fff
    style SIGN fill:#1e3a5f,color:#fff
```

> **Automatic rollback, manual roll-forward** ([§45](./45-the-end-to-end-build-pipeline.md)): code may undo a release on a breach; only a person may widen one.

---

## 57.5 Group D — Foundations and value

### The ladder

| Capability | **L1 · Simple** | **L2** | **L3** | **L4 · Advanced** |
|---|---|---|---|---|
| **10 · Data foundation** ([§23](./23-data-product-management.md), [§37](./37-ai-ready-data-pipelines.md), [§47](./47-the-insurance-data-model.md)) | Extracts copied for each project | Data products with owners and contracts for the domains AI touches | A canonical model for one line; standards mapped at the boundary ([§48](./48-ontology-knowledge-graphs-and-data-standards.md)); lineage to the decision record | Every AI decision joins to its inputs, its model version and the human decision, and can be replayed |
| **11 · Operations (LLMOps and MLOps)** ([§38](./38-reference-technology-architecture.md), [§40](./40-enterprise-deployment-constraints.md)) | Each team runs its own model calls | A shared gateway: routing, logging, cost per call, pinned versions | Monitoring for drift and cost per correct case; provider-change regression on the gold set | Model routing by difficulty; budgets per tenant and session that fail fast; an exit from any provider rehearsed |
| **12 · Value and adoption** ([§10](./10-ai-economics-value-realisation.md), [§03](./03-trust-adoption-fear-barrier.md)) | Anecdotes and time-saved estimates | A benefit owner per use case; touch rate measured | **Holdout or controlled comparison** for every Tier 1 claim of value; value per AI-assisted transaction | Portfolio view: value, cost and risk per use case on one page; capacity decisions taken deliberately; kill list acted on |

### What each level does to the business — and its trap

| Capability | What moves | The trap | The artefact that proves the level |
|---|---|---|---|
| Data foundation | Time to the next use case; auditability | A platform programme that never reaches a decision | A decision record that joins to inputs and outcome |
| Operations | Cost per case; resilience | A falling price per token read as a falling cost per transaction ([§10.3.1](./10-ai-economics-value-realisation.md#1031-the-2026-cost-curve--capability-gets-cheap-while-the-frontier-gets-dearer)) | Cost per correct case, trended |
| Value and adoption | **Permission to continue** — the CFO's signature on the next budget | Value reported from a before-and-after with no control | Holdout results; benefit register signed by finance |

---

## 57.6 What moved in 2026 that changes "good" — the regulatory and market frame

*As of 12 November 2026. Grade B unless marked; regulator, law-firm and insurer sites were not readable from this environment, so each item rests on search-surfaced summaries. **Re-check every date before using it in a room.***

| Item | Status as reported | What it changes in practice |
|---|---|---|
| **EU AI Act — digital omnibus** | Provisional agreement 7 May 2026; Parliament vote 16 June 2026; Annex III high-risk obligations reported moved to **2 December 2027**, Annex I to **2 August 2028**. **Council adoption and Official Journal publication were not confirmed in the sources read** | Use the time to build the evidence (inventory, classification, validation), not to pause it — the obligations moved, the expectations did not ([§19.6.1](./19-regulatory-requirements-by-region.md#1961-the-eu-ai-act--the-reference-regime-for-a-multi-region-product)) |
| **NAIC — third-party data and model vendors** | A risk-based framework, including a possible multistate **vendor registry**, was targeted for consideration at the Fall 2026 National Meeting; **outcome not confirmed** | Vendor models are your model risk; keep an evidence file per vendor model now |
| **NAIC — AI evaluation tool** | Reported piloting across about 12 states, March–September 2026 (C) | Examiners will ask for the inventory and tiering first ([§36.7.1](./36-model-risk-management.md#3671-what-examiners-are-being-equipped-to-ask--2026)) |
| **FCA — AI Live Testing** | Second cohort began testing in April 2026; evaluation report expected Q1 2027; a good-and-poor-practice report on AI in financial services was expected in 2026 | A supervisor that tests with firms will publish what "good" looks like — design for it to be shown |
| **Core platforms** | Duck Creek (agentic platform, April 2026), Guidewire (agentic framework, August 2026) reported; CFC's "Lane Assist" underwriting pilot with its cyber team (April 2026) (B/C) | Agentic capability arrives inside core systems — the build/buy/partner question ([§13.5.5](./13-core-modernisation-platform-strategy.md#1355-build-buy-or-partner--nine-criteria-and-a-three-option-worked-case)) moves from "build an agent" to "govern the vendor's" |
| **Agentic governance** | One consultancy survey, cited second-hand, finds about 80% of organisations lack mature governance for agentic AI (C) | Governance at L3+ is a differentiator, not a formality |

---

## 57.7 How to climb a level — the decision, as a flow

```mermaid
flowchart TB
    S(["A capability at level N"]) --> Q1{"Is level N used?<br/>touch rate, not logins"}
    Q1 -->|no| A1["Fix adoption first:<br/>workflow, trust,<br/>review standard"]
    Q1 -->|yes| Q2{"Is level N measured?<br/>gold set, override rate<br/>with review time"}
    Q2 -->|no| A2["Build the evidence<br/>before the next level"]
    Q2 -->|yes| Q3{"Does the next level<br/>touch a commit, a decline<br/>or a vulnerable customer?"}
    Q3 -->|yes| A3["Stay at N, or design<br/>a guard with a human<br/>on the commit"]
    Q3 -->|no| Q4{"Is there a named owner,<br/>a written guard and a<br/>rehearsed rollback?"}
    Q4 -->|no| A4["Write them;<br/>get second-line sign-off"]
    Q4 -->|yes| Q5{"Does the value case<br/>survive a holdout?"}
    Q5 -->|no| A5["Pause: the level costs<br/>more than it earns"]
    Q5 -->|yes| UP(["Move to N+1<br/>in shadow, then canary"])

    style UP fill:#14532d,color:#fff
    style A3 fill:#1e3a5f,color:#fff
```

---

## 57.8 Worked example — placing the £500m insurer, and the next twelve months

*Grade D: constructed to show the method.*

| Capability | Today | Target in 12 months | Why that target | Indicative cost to climb |
|---|:-:|:-:|---|---|
| Document AI | L1 | **L3** for submissions and claims documents | Lead-time waits in §55.3 and §56.1 | Medium |
| Knowledge | L1 | **L2** | Citation discipline before any customer-facing answer | Low |
| Staff copilots | L1 | L2 | Adoption is the constraint, not technology | Low |
| Customer conversation | L1 | **L2**, L3 for servicing types only | §55.4's guard; cancellations stay human | Medium |
| Predictive models | L2 | L2 (fraud at capacity; uplift for retention) | The lever is threshold and method, not a new level | Low |
| Agents and tools | L0 | **L2** (workflows with classed tools) | No L3 until evaluation and governance reach L3 | Medium |
| Evaluation | L1 | **L3** | The gate everything else depends on | Medium |
| Guardrails | L1 | **L3** | Required before any L3 elsewhere | Medium |
| Governance | L2 | **L3** | The second line must sign every L3 | Medium |
| Data foundation | L1 | L2–L3 for the lines in scope | Decision records for anything at L3 | High |
| Operations | L1 | **L2** | Gateway, logging and cost per case | Low–medium |
| Value and adoption | L1 | **L3** | Holdouts for every Tier 1 value claim | Low — it is discipline, not spend |

> **The rule this table shows:** the assurance and value rows (evaluation, guardrails, governance, value) must be **one level ahead** of the capability rows they protect. A firm at L3 on document AI and L1 on evaluation has automated something it cannot measure — which is the shape of most of the stalled programmes in §57.1's surveys.
>
> **The skip-a-level penalty, in money.** A straight-through claims guard (L3) launched without L2 override data cannot know whether it pays slightly more on each claim. On the £500m insurer's household book a 1% indemnity drift on £94m of claims is **£0.94m a year** — the same size as the expense saving the guard was built for ([§27.1.3](./27-end-to-end-agentic-claims.md#2713-the-number-the-case-omits-and-why-it-decides-everything)).

---

## 57.9 The boundary applied to maturity

> ***A capability may climb to orchestrate the work; the commit never climbs with it. Code may promote a release on evidence and roll it back on a breach; only a named person may widen a guard.***

| Level | Model may | Code must | A person must |
|---|---|---|---|
| L1 | Answer, search, summarise | Log and cite | Do the work |
| L2 | Extract, draft, rank | Validate and record evidence | Confirm and act |
| L3 | Complete a narrow class | **Apply the written guard** | Own the guard; review samples |
| L4 | Move work across steps | **Gate every TRANSACT; enforce budgets** | Commit what the guard does not cover |

---

## 57.10 Metrics — reading the ladder

| Metric | What it shows | Watch for |
|---|---|---|
| **Capabilities with evidence for their level ÷ capabilities claimed at that level** | Honesty of the maturity claim | A firm that claims L3 with no gold set |
| **Assurance lead** — evaluation, guardrail and governance level minus the highest capability level | Whether assurance is ahead | Negative numbers |
| **Value-proven share** | Tier 1 use cases with holdout-backed value | Before-and-after reported as proof |
| **Time from L2 to L3** | Speed of evidence | Fast climbs with thin evidence |

---

## 57.11 Failure modes

| # | Failure | Shows up as | Detection | Cost |
|---|---|---|---|---|
| 1 | **Climbing on enthusiasm** | L3 without L2 evidence | Gate artefacts missing | Unmeasured error at volume |
| 2 | **Assurance behind capability** | Releases that nobody can sign | Assurance lead below zero | Stalled programme, or incidents |
| 3 | **Self-assessed maturity** | Every capability rated L3 | Ask for the artefact per rung | Wrong next step |
| 4 | **L4 as the goal** | Agents built where L2 was the right destination | Q3 of §57.7 | Conduct risk near commits |
| 5 | **Survey figures quoted as benchmarks** | A board paper citing "only 10% scaled" as a fact about the client's peers | Ledger grade C | Credibility |
| 6 | **Regulatory pause** | "The EU delayed it, so we can wait" | §57.6 | A rushed 2027 |

---

## 57.12 Consulting lens

| Situation | The move |
|---|---|
| **"Where are we compared to the market?"** | Place them on the twelve ladders from the artefacts they can show; quote the survey *pattern*, not its numbers |
| **"What should we do next?"** | Raise the assurance rows one level ahead first; then pick the two capabilities with the largest loss-ratio lever |
| **A vendor demo of an agent** | Ask which rung each capability is on in their product, and where the commit sits |
| **A board asking for an AI maturity score** | Give two: Framework 3 for the organisation, this ladder for capabilities — and the evidence for each |

### Three ranked options — "make us best in class in two years"

| Rank | Option | What it trades |
|---|---|---|
| **1** | **Assurance first:** evaluation, guardrails, governance and value measurement to L3 in year one; two loss-ratio capabilities (document AI on submissions and claims; fraud at capacity) to L3 behind them; agents at L2 | Fewer visible launches in year one; every later level is then signable |
| 2 | **Capability first, assurance catching up** | Faster headlines; each L3 launch then waits on validation, or ships without it |
| 3 | **An agentic platform from a core vendor, adopted wholesale** | ⚠️ Capability arrives at L4 while the firm's assurance is at L1 — the vendor's governance becomes yours by default |

---

## 57.13 Defense drills

### Drill 1 — the CEO

> ***"A survey says only 10% of insurers have scaled AI. Are we in the 10%?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"That survey's definition isn't ours, so I wouldn't set our target against it. Here is what I can show: for each capability, the level we are at and the evidence that earned it."** *"The surveys agree on one thing — production is common and proven value is rare. We'll know we're ahead when every value claim we make has a control group behind it."* | Declines the vanity comparison; needs the ladder ready |
| 2 | *"We're above average."* | ⚠️ Unprovable, and the next question is "how do you know?" |
| 3 | *"Nobody really has."* | True-ish; sounds like an excuse |

### Drill 2 — the CRO

> ***"Why should evaluation and governance be ahead of the capabilities? That just slows us down."***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Because your signature is what lets any capability reach L3, and you can't sign what nobody can measure."** *"Assurance ahead is the fast path: a release with a gate ships weekly; one without waits for courage."* | Puts the CRO's own role at the centre |
| 2 | *"Regulators expect it."* | True; makes it compliance rather than speed |
| 3 | *"It's best practice."* | ⚠️ An appeal to fashion |

### Drill 3 — the CIO

> ***"Our core-system vendor now ships agents. Why build any of this ourselves?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Use their agents — and own the gates: the tool classes, the approvals, the evaluation and the evidence."** *"The vendor ships capability at L4; the firm's governance has to be at L3 to use it safely. That part is never in the box."* | Keeps build where it differentiates ([§20.4](./20-tooling-and-the-steps-that-run-it.md#204-build-buy-or-neither--the-decision-rule)) |
| 2 | *"Their agents aren't insurance-specific enough."* | Sometimes true; reads as not-invented-here |
| 3 | *"We should build our own."* | ⚠️ The cost case rarely survives ([§51](./51-insurance-specific-models-build-adapt-or-buy.md)) |

---

## Exit checklist — Section 57

- [ ] I can name the **four levels** and the **gate** between each, with its evidence
- [ ] I can place a firm on all **twelve capability ladders** from the artefacts it can show
- [ ] I can state the **business implication and the trap** at each level for document AI, knowledge, predictive models and agents
- [ ] I can draw the **gated agent sequence** and say where the commit sits
- [ ] I can describe **current evaluation practice** — trajectory, offline and online, binary checks, failures as test cases
- [ ] I can draw the **release pipeline** with automatic rollback and manual roll-forward
- [ ] I can explain why **assurance must be one level ahead** and price the skip-a-level penalty
- [ ] I can state the **November 2026 regulatory frame** and which items were not confirmed
- [ ] I can quote the 2026 **survey pattern** without quoting the surveys as benchmarks
- [ ] I can survive the CEO, CRO and CIO drills with three ranked answers each

---

## 57.14 Source ledger

| # | Claim | Grade | Basis |
|---|---|:-:|---|
| 1 | The four-level ladder and its gates | **⚠️ D — argued construction** | Aligned to §22.5's reversibility ladder and §45's pipeline |
| 2 | EXL 2026: ~62% of insurer pilots reach production | **C** | Single source via trade summary; definition of production not checked |
| 3 | Capgemini World P&C Insurance Report 2026: ~10% have scaled AI | **C** | Single source via trade summary |
| 4 | KPMG 2026: ~11% have the data foundations and governance to scale | **C** | Single source via trade summary |
| 5 | Moody's 2026: about two thirds in production; most do not track returns | **C** | Single source via trade summary |
| 6 | Datos Insights 2026: fewer than a quarter can measure returns | **C** | Single source |
| 7 | BCG: ~38% value at scale | **C ⚠️** | Secondary source only; **not confirmed against BCG** — do not quote |
| 8 | Agent evaluation practice: trajectory scoring, offline and online evaluation, binary checks, failures added as tests, per-session cost limits | **B** — several 2026 practitioner sources agree | Vendor-adjacent sources; the practices, not the products, are the point |
| 9 | ~52% offline and ~37% online evaluation adoption | **C** | A practitioner report cited second-hand |
| 10 | MCP 2026-07-28: stateless core; enterprise-managed authorization; Client ID Metadata Documents | **B** | Specification changelog and commentary, as in [§29](./29-tools-mcp-integration-layer.md) |
| 11 | EU omnibus: provisional deal 7 May, Parliament vote 16 June, dates 2 Dec 2027 and 2 Aug 2028; Council adoption not confirmed | **B** | Several law-firm summaries; EUR-Lex not read |
| 12 | NAIC third-party data and model framework targeted for the Fall 2026 meeting; AI evaluation tool pilot in ~12 states | **B / C** | Law-firm and trade summaries; outcome not confirmed |
| 13 | FCA AI Live Testing second cohort from April 2026; report Q1 2027 | **B** | Trade coverage; FCA site not read |
| 14 | Duck Creek (April 2026), Guidewire (August 2026), CFC Lane Assist (April 2026) | **B / C** | Trade and vendor-adjacent summaries |
| 15 | ~80% lack mature agentic governance | **C** | Consultancy survey cited second-hand |
| 16 | The £500m insurer placement and 12-month targets | **⚠️ D — illustrative** | Constructed |

---

## 57.15 Further reading

| Where | What it adds |
|---|---|
| [Section 55](./55-process-atlas-prospect-to-policy.md) and [Section 56](./56-process-atlas-loss-to-ledger.md) | The same four levels on each business process |
| [Section 04](./04-ai-evaluation-quality-assurance.md) | Evaluation in depth |
| [Section 22](./22-agentic-ai-product-management.md) and [Section 29](./29-tools-mcp-integration-layer.md) | Agents, tools and the protocol |
| [Section 36](./36-model-risk-management.md) | Governance and the second line |
| [Section 10](./10-ai-economics-value-realisation.md) | Value and holdouts |
| [Framework 3](../insurance-ai-product-strategy-program/frameworks.md#framework-3--ai-maturity-model) | The organisational maturity model this complements |

---

→ Next: **[Section 58 — The 8-Skill AI PM Stack](./58-the-8-skill-ai-pm-stack.md)** — the same four levels, applied to the person rather than the capability
← Back to **[Learning Guide home](./README.md)**
