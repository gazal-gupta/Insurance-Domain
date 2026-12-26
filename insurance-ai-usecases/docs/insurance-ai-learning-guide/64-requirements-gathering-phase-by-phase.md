# Section 64 — Requirements Gathering, Phase by Phase: the Method and the Template Pack for an AI Product, End to End

**The implementation layer · Sixty-fourth in the [build order](./README.md#build-order) · How to find, write, agree and trace the requirements of an insurance AI product at every stage from intake to retirement — with a fill-in template for each stage in the [template pack](./requirements-templates.md)**

> **Why this section exists.** [§18](./18-ai-product-process-documentation.md) says *what* each stage of an AI product must produce — thirty-seven documents, three gates. [§45](./45-the-end-to-end-build-pipeline.md) says *how the build runs* — six lanes, twelve weeks to shadow mode. Neither gives the instrument a team actually uses on Monday morning: **who to interview, what to ask, which fields to capture, and how each requirement is traced forward until something tests it and something watches it.** That instrument is what this section and its template pack supply.
>
> **The T-shape stopping condition:** deep enough that you can **run requirements gathering for an insurance AI product from the intake request to the launch gate — plan the interviews, ask the questions that find the requirements nobody volunteers, write each requirement so a tester could check it, draw the boundary decision by decision, and hand the launch gate a traceability matrix in which every Must has a test and a monitor.** Too deep when you are writing test scripts, data pipeline specifications or the validation report; those belong to engineering, data and the independent validator, and [§36.2](./36-model-risk-management.md) explains why the last one must not be yours.

**The measured gap this closes.** Against the sixty-three sections before it:

| Term | Files that contain it, before this section |
|---|---:|
| `requirements gathering` · `intake form` · `interview guide` · `data requirements` · `elicitation` · `eval requirements` | **0 each** |
| `non-functional` | 1 — a passing mention |
| `requirement` | 52 files — **used everywhere, defined nowhere**: no requirement record, no type scheme, no traceability matrix |
| `acceptance criteria` | 16 files — the AI story format is in [§18.4.1](./18-ai-product-process-documentation.md#1841-user-stories-and-acceptance-criteria-for-an-ai-feature); **nothing traces a criterion back to who asked for it or forward to what watches it** |
| `template` | 21 files — every mention is a framework or an output, **not a fill-in instrument for a stage** |

**The companion.** All templates are in **[the requirements template pack](./requirements-templates.md)** — 33 templates across nine stages plus three cross-stage templates, each one copy-ready. This section is the method; the pack is the tool. **They are separate files so the templates stay clean enough to copy and the teaching stays out of them.**

---

## Visual overview — every stage finds requirements; one matrix carries them to the gate

```mermaid
flowchart LR
    subgraph FIND["Stages that find requirements"]
        direction TB
        S0["0 Intake<br/>T0.1–T0.2"] --> S1["1 Discovery<br/>T1.1–T1.5<br/>interviews, shadowing,<br/>decision inventory"]
        S1 --> S2["2 Feasibility<br/>T2.1–T2.5<br/>data, permission,<br/>classification"]
        S2 --> S3["3 Definition<br/>T3.1–T3.10<br/>boundary, stories, NFRs,<br/>gold set, review standard"]
    end
    subgraph PROVE["Stages that prove and watch them"]
        direction TB
        S4["4 Build and evaluate<br/>T4.1–T4.3"] --> S5["5 Rollout<br/>T5.1–T5.3"]
        S5 --> S6["6 Day 2<br/>T6.1–T6.3"]
        S6 --> S7["7 Change<br/>T7.1"]
        S7 --> S8["8 Retirement<br/>T8.1"]
    end
    RTM[("T-X2 Traceability matrix<br/>ID → source → owner → boundary →<br/>acceptance → gold-set slice →<br/>result → Day-2 monitor")]
    S1 -.-> RTM
    S2 -.-> RTM
    S3 -.-> RTM
    RTM -.-> GB{"Gate B<br/>reads columns 1–8"}
    RTM -.-> GC{"Gate C<br/>reads columns 1–11"}
    RTM -.-> D2["Day 2<br/>reads column 12"]
    S3 --> GB --> S4
    S4 --> GC --> S5
    S6 -.->|"overrides, incidents,<br/>enhancement requests"| CR["T-X3 change request"]
    CR -.-> RTM

    style RTM fill:#1e3a5f,color:#fff
    style GC fill:#78350f,color:#fff
```

> ***The one sentence to take from the section: a requirement for an AI product is finished only when four things are written beside it — the person who agreed it, what the system does when it is wrong, what tests it, and what will watch it after launch.***

---

## 64.1 Why AI requirements are different — four things a conventional BRD never has

A business requirements document for a deterministic system describes what the system does. **For an AI system that is half the job**, because the system will sometimes be wrong, and the requirements must say what happens then. Four additions, each one a column in the [requirement record](./requirements-templates.md#t-x1--the-requirement-record):

| # | What a conventional requirement says | What an AI requirement adds | The template that captures it |
|---|---|---|---|
| 1 | *"The system extracts the sum insured"* | **A threshold, on a named population, measured a named way** — *"≥95% exact match on the 300-case broker-schedule slice; no broker below 85%"* | [T3.3](./requirements-templates.md#t33--ai-user-story-and-probabilistic-acceptance-criteria) · [T3.7](./requirements-templates.md#t37--gold-set-and-evaluation-requirements) |
| 2 | — | **The wrong-answer path** — what the system does below threshold: blank and flag, route, ask | [T3.2](./requirements-templates.md#t32--boundary-specification) |
| 3 | *"The system updates the policy"* | **The boundary** — whether the system proposes or decides, and if it decides, under which written rule and who agreed it | [T3.2](./requirements-templates.md#t32--boundary-specification) |
| 4 | — | **The Day-2 monitor** — the metric that watches the requirement after launch, its threshold and its owner | [T6.1](./requirements-templates.md#t61--monitoring-requirements) |

**And two requirements arrive earlier than a conventional team expects:**

- **Data permission is a Stage 2 requirement, not a build task.** Whether the claims notes may be sent to a third-party model is a question for the DPO in week three, not a discovery in week nine ([T2.2](./requirements-templates.md#t22--data-access-and-permissibility-request)).
- **Regulatory classification is a Stage 2 requirement, not a launch-gate finding.** A product found at Gate C to be high-risk has had its requirements written for the wrong documentation tier ([T2.3](./requirements-templates.md#t23--regulatory-classification-and-dpia-trigger-questionnaire); [§18.1](./18-ai-product-process-documentation.md#stage-2--feasibility-and-data-probe)).

---

## 64.2 Ten requirement types, one record

**A type scheme does one job: it makes the missing types visible.** A catalogue with forty functional requirements and no boundary, data or operational ones is not complete, however long it is.

| Type | Code | What it states | Who usually owns it | Usually missing because… |
|---|---|---|---|---|
| Business | `BR` | The number that must move, by when | Sponsor | — (rarely missing; often unmeasured) |
| User | `UR` | What the user must be able to do — and never have to do | Business owner | Gathered from the sponsor, not the user |
| **Boundary** | `BD` | Propose or decide, per decision, and under which rule | Risk + SME | **It feels like a design detail and lives in someone's head** ([§18.4](./18-ai-product-process-documentation.md#184-the-three-documents-that-do-the-most-work-and-are-most-often-missing)) |
| Functional | `FR` | What the system does, including when it is not confident | AI PM | The not-confident path is left for later |
| **Data** | `DR` | Inputs, freshness, lineage, permission | Data owner · DPO | Assumed available until the build needs it |
| **Model and evaluation** | `MR` | Threshold, population, segment floor, measurement | AI PM · SME | Written as "accurate" |
| Review screen | `UX` | What the reviewer must see to check, not trust | AI PM · design | Treated as styling, not control ([§59](./59-ai-ux-and-model-intuition.md)) |
| **Non-functional** | `NFR` | Latency, availability, degraded mode, cost per correct case, audit | Engineering · AI PM | Nobody asked the operations team ([§60](./60-ai-prototyping-cost-and-reliability.md)) |
| Regulatory and control | `RR` | The obligation, the control, the evidence | Compliance | Gathered at the gate, not at Stage 2 |
| **Operational** | `OR` | Monitoring, rollback, support, retirement | Operations · AI PM | "After go-live" is someone else's problem |

**The ID scheme:** `<product>-<type>-<nnn>` — `EOW-BD-002` is boundary requirement 2 of the escape-of-water product. **IDs are never reused.** A withdrawn requirement keeps its ID with status *withdrawn* and a reason, for the same reason a killed use case stays on the kill list ([§2.4](./02-ai-product-strategy.md#24-the-kill-list-as-a-deliverable)).

**Priority uses MoSCoW**, with one added rule: ***a Must without an acceptance criterion is not a requirement — it is a wish***, and Gate B rejects it.

---

## 64.3 Phase by phase — what to gather, from whom, and with which template

*The stages are [§18.1](./18-ai-product-process-documentation.md#181-the-stage-model)'s. The effort column is ⚠️ D — a typical Tier B product with one AI PM and an analyst.*

| Stage | The question its requirements answer | Gather from | Main technique | Templates | Exit | Typical effort |
|---|---|---|---|---|---|---|
| **0 Intake** | Should we spend capacity on this at all? | Requester, sponsor | Intake form, scoring | [T0.1](./requirements-templates.md#t01--use-case-intake-form) · [T0.2](./requirements-templates.md#t02--triage-scoring-sheet) | A verdict with a reason | 2–4 hours |
| **1 Discovery** | What is the problem, measured, in the users' words — and which decisions does it touch? | Users, SMEs, operations, sponsor, risk | **Shadowing**, interviews, event log, decision inventory | [T1.1](./requirements-templates.md#t11--stakeholder-register-and-elicitation-plan)–[T1.5](./requirements-templates.md#t15--problem-charter-and-value-hypothesis) | Problem charter; baseline measured | 2–3 weeks |
| **2 Feasibility** | Is the data there, may we use it, how is the product classified, and can the approach reach the threshold? | Data owners, DPO, compliance, engineering | Inventory, questionnaire, time-boxed spike | [T2.1](./requirements-templates.md#t21--data-requirements-and-inventory)–[T2.5](./requirements-templates.md#t25--gate-a-checklist) | **Gate A** | 1–3 weeks |
| **3 Definition** | Exactly what will be built, where the boundary is, how we will know it works, and when we would stop | All of the above, plus model risk | Workshops, boundary walkthrough, gold-set design session | [T3.1](./requirements-templates.md#t31--requirements-catalogue)–[T3.10](./requirements-templates.md#t310--gate-b-checklist) | **Gate B** | 2–4 weeks |
| **4 Build and evaluate** | Does each requirement hold, with evidence? | Engineering, SMEs (labelling), security | Verification log, red team | [T4.1](./requirements-templates.md#t41--requirement-verification-log)–[T4.3](./requirements-templates.md#t43--gate-c-evidence-checklist) | **Gate C** | The build |
| **5 Rollout** | What evidence lets us widen it? What must users learn? | Users, team leaders, SMEs | Shadow-mode adjudication, override capture | [T5.1](./requirements-templates.md#t51--rollout-requirements)–[T5.3](./requirements-templates.md#t53--user-feedback-and-disagreement-capture) | Each widening step | Weeks to months |
| **6 Day 2** | Is every requirement still holding — and what new ones has use revealed? | The override log, incidents, users | Monitoring, enhancement intake, benefits review | [T6.1](./requirements-templates.md#t61--monitoring-requirements)–[T6.3](./requirements-templates.md#t63--benefits-realisation-review) | — (steady state) | Ongoing |
| **7 Change** | Which requirements does this change touch, and does the evidence still hold? | Whoever triggered it | Trigger assessment, gold-set re-run | [T7.1](./requirements-templates.md#t71--change-trigger-assessment) | Re-baseline recorded | Per change |
| **8 Retirement** | What must be true before we switch it off? | Owners, dependants | Checklist | [T8.1](./requirements-templates.md#t81--retirement-requirements) | Retirement note | Days |

### What each stage usually misses

| Stage | The requirement found too late | Found instead at | The template question that catches it early |
|---|---|---|---|
| 0 | The decision is a customer declinature — a different documentation tier | Gate C | T0.1 Q10, *early risk flags* |
| 1 | The users already have a workaround that the product breaks | Rollout | T1.2, *"What do you do when the information is missing?"* |
| 1 | Two senior experts decide the same case differently | Gold-set labelling | T1.2 SME Q3, *"Where do two experienced colleagues disagree?"* |
| 2 | The notes contain health data and cannot go to the chosen provider | Build week 6 | T2.1, the special-category column; T2.2, the third-party row |
| 3 | No-one said what happens in a surge | The first storm | T3.4, *throughput and peak* |
| 3 | The reviewer has 90 seconds per case, not five minutes | Limited rollout | T3.8, *time allowed per case* |
| 3 | The monitor nobody owns | The first silent failure | T-X2, column 12 |

---

## 64.4 Elicitation techniques that work for AI products

| Technique | When | What it finds that interviews miss | Template |
|---|---|---|---|
| **Shadowing** — watch three users handle real cases | Stage 1, **before** interviews | The workarounds, the second screen, the spreadsheet beside the core system ([§5.2.1](./05-process-decision-intelligence.md#521-the-craft-the-event-log-does-not-replace)) | T1.3 Part C |
| **Event-log baseline** | Stage 1, week one | Where time is waiting rather than working; the variants nobody describes ([§5.2](./05-process-decision-intelligence.md#52-the-techniques-and-what-each-is-for)) | T1.4 |
| **Decision inventory walkthrough** | Stage 1 | Which steps are decisions, who takes them, what a wrong one costs | T1.3 Part B |
| **The wrong-answer interview** — *"Show me a case that went wrong"* | Stage 1 | The error profile; the cases the gold set must contain | T1.2 |
| **Past-case labelling trial** — an SME labels twenty real cases | Stage 1–2 | Whether ground truth exists, how long labelling takes, where experts disagree ([§4.1.4](./04-ai-evaluation-quality-assurance.md#414-ground-truth-where-experts-disagree)) | T3.7 |
| **Boundary walkthrough** — risk and an SME read each decision row aloud | Stage 3 | The decisions nobody had marked; "may never" statements a tester can check | T3.2 |
| **Seeded-error walkthrough** of a mock review screen | Stage 3 | What the reviewer actually checks under time pressure ([§59.5](./59-ai-ux-and-model-intuition.md#595-error-first-usability-testing--and-the-metrics-that-show-oversight-is-real)) | T3.5 |
| **Complaint and ombudsman sample review** | Stage 1 | The customer harms the product could cause or prevent | T1.1 · RR rows |
| **Override log review** | Stage 5–6 | The requirements that only use reveals | T5.3 · T6.2 |

### An elicitation session, with an AI note-taker, in sequence

AI transcription and summarisation make elicitation faster. **They also make it easy to turn something a person said into a requirement nobody agreed to.**

```mermaid
sequenceDiagram
    autonumber
    participant AN as Analyst
    participant IV as Interviewee — claims handler
    participant AI as Model — transcribes and drafts
    participant OW as Requirement owner
    participant RTM as Traceability matrix
    AN->>IV: Consent to record and to AI transcription
    IV-->>AN: Consent given, or not — then notes by hand
    AN->>IV: Non-leading questions from T1.2
    IV-->>AN: The last case, the workaround, the error
    AN->>AI: Recording of session I-07
    AI-->>AN: Transcript; draft requirement statements,<br/>each citing the timestamp it came from
    AN->>AN: Check each draft against the recording;<br/>delete what was not said; mark inferred items
    AN->>OW: Draft requirements with their sources
    OW-->>AN: Agree, change or reject each one
    AN->>RTM: Agreed requirements only — status "agreed",<br/>source I-07, owner named
    Note over AI,OW: The model may draft from what was said.<br/>Only the owner may agree.<br/>A boundary requirement is never drafted<br/>from a transcript — it is decided in T3.2
```

---

## 64.5 The life of a requirement — and change control

```mermaid
stateDiagram-v2
    [*] --> Captured: heard in a session or read in a document
    Captured --> Analysed: typed, de-duplicated, source cited
    Analysed --> Agreed: owner agrees — named, dated
    Analysed --> Withdrawn: owner rejects — reason kept
    Agreed --> Baselined: Gate B passes
    Baselined --> Built
    Built --> Verified: test or gold-set slice passes, with provenance
    Built --> Built: fails — fix or change via T-X3
    Verified --> Monitored: Day-2 metric live, owner named
    Monitored --> ChangeRequested: override pattern, incident,<br/>provider or rule change
    Baselined --> ChangeRequested
    ChangeRequested --> Agreed: change accepted — new version
    ChangeRequested --> Baselined: change rejected — reason kept
    Monitored --> Retired: product retired (T8.1)
    Withdrawn --> [*]
    Retired --> [*]
    note right of ChangeRequested
        A change that moves the boundary
        needs the boundary owner first.
        A change that touches a Must
        needs its gold-set slice re-run.
    end note
```

**Change control rule, in one line: after Gate B, a requirement changes only through a [change request](./requirements-templates.md#t-x3--requirements-change-request), and a change that moves the boundary is agreed by risk and the SME before anyone estimates it.** Without that rule the boundary moves in a sprint review because the demo looked good.

---

## 64.6 Right-sizing — which templates each tier needs

*Tiers from [§18.3](./18-ai-product-process-documentation.md#183-right-sizing--the-rule-that-stops-this-becoming-bureaucracy): A — a regulated decision affecting customers; B — indirect customer effect, reviewable and reversible; C — internal and reversible.*

| Template | Tier A — full | Tier B — standard | Tier C — light |
|---|:-:|:-:|:-:|
| T-X1 requirement record · T-X2 traceability matrix | ● | ● | ● *(matrix columns 1, 5, 8, 9, 12 only)* |
| T-X3 change request | ● | ● | ○ |
| T0.1 intake · T0.2 triage | ● | ● | ● |
| T1.1 stakeholders · T1.2 interviews · T1.3 process and decisions | ● | ● | T1.2 users and SME only |
| T1.4 baseline · T1.5 charter | ● | ● | T1.5 only |
| T2.1 data · T2.2 data access | ● | ● | ○ unless personal data |
| T2.3 classification questionnaire | ● | ● | ● *(it is how you know you are Tier C)* |
| T2.4 spike · T2.5 Gate A | ● | ● | ○ |
| **T3.2 boundary specification** | ● | ● | **●** |
| T3.3 AI stories · T3.7 gold set | ● | ● | ● |
| T3.4 NFRs · T3.5 review screen · T3.6 integrations | ● | ● | T3.4 latency and cost only |
| **T3.8 review standard** | ● | ● | **●** |
| **T3.9 decision rights and kill criteria** | ● | ● | **● kill criteria** |
| T3.10 Gate B · T4.1–T4.3 | ● | ● | T4.1 only |
| T5.1–T5.3 rollout | ● | ● | T5.3 only |
| T6.1 monitoring | ● | ● | ● |
| T6.2–T6.3 · T7.1 · T8.1 | ● | ● | ○ |

● required · ○ optional

> **The three never dropped are the same three as §18's, in requirement form:** the boundary specification, the review standard and the kill criteria. **Each is one page, and between them they answer what the system may decide, what the person checking it is accountable for, and when it stops.**

---

## 64.7 Worked example — the household escape-of-water claims pathway

*⚠️ D — illustrative, on the £500m insurer's household book ([§61.3](./61-lines-of-business-personal-lines.md#613-household--buildings-and-contents)): £94m of claims, of which about **£30m is escape of water** across an assumed **8,500 claims a year**. The use case is §61.3.4 row 3: the model drafts the reinstatement scope; the surveyor or handler approves it.*

### Stage 0 — the intake, abridged ([T0.1](./requirements-templates.md#t01--use-case-intake-form))

| # | Answer |
|---|---|
| 1 Problem | *"Water claims sit for days waiting for a scope, and the house keeps getting worse"* — household claims team leader |
| 3 Line and stage | Household · stage 6 claims — the heat map's ●●● cell |
| 4 Decision | The reinstatement scope and the contractor instruction — today a surveyor or desk handler |
| 6 Lever | **Loss** (secondary damage) and expense |
| 10 Risk flags | Customer-facing outcome; vulnerable customers in uninhabitable homes; no special-category data expected |
| Verdict (T0.2) | **Build now** — Tier B (the customer's outcome is affected, but every scope is approved by a person) |

### Stage 1 — the decision inventory, abridged ([T1.3](./requirements-templates.md#t13--current-state-process-and-decision-capture) Part B)

| Decision | Taken by today | Cost of a wrong decision | Reversible? | Proposed future |
|---|---|---|---|---|
| Is this escape of water covered? | Desk handler | Wrong declinature — complaint, ombudsman | Yes, at cost | **Decide: person** — the model quotes the clause only |
| Find-and-fix the leak: which trade, how urgent | Handler, by phone | Days of secondary damage | Partly | **Propose:** the model drafts priority; the rule sets the response time |
| Drying required, and how long | Contractor | Over-drying cost or mould | Partly | **Propose** |
| Reinstatement scope | Surveyor | Over- or under-scope; the commitment to the contractor | **No, once instructed** | **Propose; a surveyor approves** |
| Alternative accommodation | Handler | Vulnerable customer harmed | No | **Decide: person, always** |

### Stage 3 — an excerpt of the traceability matrix ([T-X2](./requirements-templates.md#t-x2--the-requirements-traceability-matrix))

| ID | Statement (short) | Source | Owner | Pri | Boundary | Acceptance criterion | Gold-set slice or test | Day-2 monitor |
|---|---|---|---|:-:|---|---|---|---|
| EOW-BR-001 | Cut average days from FNOL to approved scope from 9 to 4 | T1.4 baseline; sponsor I-01 | Head of household claims | M | — | Median ≤4 days over 8 weeks of limited rollout, **against a control team** | Holdout comparison | Median days to approved scope, weekly |
| EOW-UR-004 | The handler sees every proposed scope line beside the photo or report it came from | Handler I-07 | Claims ops lead | M | — | 100% of lines carry a source link | UI test | Lines without source — alert on any |
| EOW-BD-001 | Cover is decided by a person; the system quotes the clause and never states that a loss is covered | Risk I-11; §61.3.4 row 4 | Claims technical manager + risk | M | Propose | 0 coverage statements in system output across the 120-case wording slice | Gold slice *wording-120*; output filter test | Coverage-statement detector, daily |
| EOW-BD-002 | No contractor instruction without a surveyor approval ID | SME I-09; authority schedule v4 | Head of household claims | M | Propose | 0 instructions without approval ID in shadow and live | API test; weekly audit of 50 | Instructions without approval — alert on any |
| EOW-FR-012 | When photos are insufficient, the scope is left blank and the system requests the named missing views | Surveyor I-09 | AI PM | M | — | On the 60-case poor-photo slice, ≥95% blank-and-request; 0 guessed scopes | Gold slice *poor-photo-60* | Share of scopes drafted on flagged photos |
| EOW-MR-003 | Scope line items match the surveyor's final scope | SME labelling trial | AI PM + SME | M | — | ≥85% of line items on the 300-case slice; **no peril sub-type below 75%** | Gold slice *scope-300* | Surveyor edit rate per scope, weekly |
| EOW-DR-005 | Policy and claims history readable at FNOL within 2 seconds | IT workshop W-02 | Data owner | S | — | 99% of lookups ≤2 s | Load test | Lookup p99 latency |
| EOW-NFR-007 | In a surge of 10× normal volume, triage still completes within 15 minutes | Ops I-05; [§61.3.3](./61-lines-of-business-personal-lines.md#6133-the-surge--a-storm-in-sequence) | Engineering lead | M | — | 15-minute p95 at 10× synthetic load | Surge load test | Queue time p95 during declared events |
| EOW-RR-002 | Any case flagged vulnerable routes to a named handler and is never fast-tracked | Compliance I-12; [§56.5](./56-process-atlas-loss-to-ledger.md#565-process-5--complaints-and-vulnerable-customers) | Compliance | M | Decide: person | 100% of flagged cases on the 80-case vulnerability slice routed | Gold slice *vuln-80* | Flagged cases fast-tracked — alert on any |
| EOW-OR-004 | If the model is unavailable, claims continue on the manual path with no lost notifications | Ops I-05; [§60.10](./60-ai-prototyping-cost-and-reliability.md#6010-degraded-mode--what-the-product-does-when-the-model-says-no) | Ops lead | M | — | Degraded-mode drill passes; 0 lost FNOLs | Quarterly drill | Degraded-mode minutes per month |

**Read the excerpt for what is *not* a model requirement.** Of ten rows, **one** sets a model accuracy threshold. The others are about the boundary, the wrong-answer path, data, load, vulnerable customers and degraded mode — **the requirements that decide whether the product can go live.** A requirements set that is mostly accuracy targets has been gathered from the data science team.

### The economics — what one late requirement costs

*⚠️ D — illustrative.* Suppose `EOW-RR-002` (vulnerable customers never fast-tracked) is not found in Stage 1 and surfaces at Gate C, when compliance reads the evidence pack.

| Cost | Assumption | £ |
|---|---|---:|
| Rework: routing logic, review-screen flag, a new 80-case gold slice labelled and run | Team of six for three weeks at £30,000 a week | **£90,000** |
| Delayed benefit | §61.3.5 values the water pathway at £0.90m a year — about £17,000 a week — three weeks late | **£52,000** |
| **Total** | | **≈ £142,000** |
| The question that would have found it | T1.2, risk and compliance Q3: *"Which decisions must a named person take?"* | **One interview** |

> **This is the argument for requirements gathering in one line: the questions are cheap only before Gate B.** The same requirement costs one interview in week two and a three-week slip in week twelve.

---

## 64.8 The boundary applied to requirements

> ***A model may transcribe what people said and draft requirements from it. A requirement exists only when the named person who will be held to it has agreed it — and the boundary requirements are never drafted from a transcript at all; they are decided, row by row, by risk and the subject-matter expert.***

| Activity | Who decides | What a model may do |
|---|---|---|
| Record and transcribe an interview | The interviewee consents | Transcribe, with consent recorded |
| Draft requirement statements | The analyst checks every draft against the source | Draft, each citing its timestamp |
| **Agree a requirement** | **The named owner** | Nothing |
| Classify the product (T2.3) | Compliance and the DPO | Pre-fill the questionnaire from the intake; never answer it |
| **Draw the boundary (T3.2)** | **Risk + SME** | Nothing beyond listing the decisions found in T1.3 |
| Write acceptance criteria | AI PM, agreed by the owner | Suggest measurable forms for vague statements |
| Trace requirements to tests | AI PM | Check the matrix for gaps (a Must with no slice, a slice with no Must) |
| Pass a gate | The gate's named signers ([§18](./18-ai-product-process-documentation.md)) | Assemble the evidence pack — **never attest to it** ([§36](./36-model-risk-management.md)) |

---

## 64.9 Metrics — is requirements gathering working?

| Metric | Target (⚠️ D) | What it tells you |
|---|---|---|
| **Musts with an acceptance criterion** at Gate B | 100% | Whether Gate B is real |
| **Musts traced to a gold-set slice or test** at Gate C | 100% | Whether anything verified them |
| **Requirements with a Day-2 monitor** at Gate C | 100% of Musts | Whether anyone will notice a break |
| **Late requirements** — first captured after Gate B | < 10%; **zero `BD` or `RR`** | Whether discovery heard the right people |
| Requirement volatility after baseline | Falling sprint to sprint | Whether definition was finished |
| Requirements by source role | Every role in T1.1 represented | Whether only the sponsor was heard |
| Boundary rows signed by risk and an SME | 100% | Whether the boundary is agreed or assumed |
| Override reasons converted to requirement changes or gold-set cases | Reviewed monthly | Whether Day 2 feeds the requirements |

---

## 64.10 Failure modes

| # | Failure | Shows up as | The fix |
|---|---|---|---|
| 1 | **The deterministic BRD template, reused** | Requirements with no threshold, no wrong-answer path, no boundary | The four additions in §64.1; T-X1's columns |
| 2 | **Sponsor-only discovery** | A product the users route around | T1.1: three users, shadowed, before any interview |
| 3 | **"Accurately" in a Must** | An argument at every demo | Gate B rejects a Must with no measurable criterion |
| 4 | **Data permission assumed** | A provider change in build week six | T2.2 signed at Gate A |
| 5 | **Classification at the gate** | Requirements rewritten for a higher tier | T2.3 at Stage 2 |
| 6 | **AI-drafted requirements nobody agreed** | A matrix full of statements with no owner | Status "agreed" only with a named owner (§64.8) |
| 7 | **Gold set testing the wrong thing** | High scores, unhappy users | Every gold-set slice traces to a Must (T-X2 check 3) |
| 8 | **No NFRs for surge, latency or cost** | The first storm; the first invoice | T3.4 with operations in the room |
| 9 | **Monitors nobody owns** | A silent failure found by a complaint | T-X2 column 12 with a named owner; T6.1 |
| 10 | **Boundary moved in a sprint review** | Automation nobody signed for | Change control: the boundary owner agrees first (§64.5) |
| 11 | **The pack applied in full to a Tier C tool** | Bureaucracy that discredits the useful templates | §64.6 right-sizing |

---

## 64.11 Consulting lens

| Situation | The move |
|---|---|
| **A client with a pilot and no requirements** | Reconstruct backwards: the decision inventory (T1.3) and the boundary specification (T3.2) first, then the matrix from what the pilot already does |
| **A client with a 60-page BRD** | Map it into T-X1 records; add the four AI columns; the gaps are the work |
| **A vendor-led implementation** | Insist the boundary, review standard and kill criteria are the insurer's documents, signed by the insurer, not the vendor's |
| **A programme with many use cases** | One template pack and one matrix format across all of them; the portfolio office reads column 12 for every product |
| **A team that wants to skip to build** | Offer the Tier C set (§64.6) — one week, not one month — and show the late-requirement arithmetic (§64.7) |

### Three ranked options — "how much requirements work before we build?"

| Rank | Option | What it trades |
|---|---|---|
| **1** | **Right-sized by tier, with the three never-dropped templates and the matrix from day one** | Two to six weeks before build for Tier B; the launch gate then reads evidence rather than intentions |
| 2 | **A minimal charter and boundary, then requirements discovered in sprints** | Faster start; works for Tier C; ⚠️ for Tier A or B the regulatory and boundary requirements arrive at the gate |
| 3 | **A full BRD signed before any prototype** | Thorough on paper; ⚠️ misses what only a prototype and a gold-set trial reveal, and is out of date by build week four |

---

## 64.12 Defense drills

### Drill 1 — the sponsor

> ***"We know what we want. Why spend weeks on requirements when the team could start building?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Not weeks on a document — three things that otherwise stop us at launch: where the system may decide, whether we may use the data, and which experts build the test set. Each is a meeting this month or a slip at the gate. The team can prototype while we hold them."** | Puts the work in terms of the launch date they care about |
| 2 | *"Good requirements reduce rework."* | True; abstract |
| 3 | *"The process requires it."* | ⚠️ Sounds like bureaucracy — and invites them to find a way round it |

### Drill 2 — the head of claims

> ***"My team wrote a sixty-page requirements document for this last year. Use that."***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"We will — it becomes the source for most of the matrix. What it cannot have, because it was written for a system that is always right, is what happens when the system is wrong, the threshold it must meet, where it may decide, and what watches it. We add those four to each requirement and show you the gaps."** | Respects their work; names the exact difference |
| 2 | *"AI needs different requirements."* | True; sounds like starting again |
| 3 | *"We'll start fresh to be safe."* | ⚠️ Discards their knowledge and their goodwill |

### Drill 3 — the head of compliance

> ***"How do I know your requirements cover our regulatory obligations — and not just the ones your team thought of?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Because your team owns those rows. The classification questionnaire ran in week three; every regulatory requirement in the matrix cites the obligation it comes from, has your named owner, and traces to a test and a monitor. You sign the rows before build, not the pack at the end."** | Gives compliance ownership and early sight |
| 2 | *"We followed the regulatory section of the guide."* | Generic; it is their obligations, not a guide's |
| 3 | *"The vendor's product is compliant."* | ⚠️ Compliance of a product is not compliance of its use |

---

## Exit checklist — Section 64

- [ ] I can name the **four things an AI requirement adds** to a conventional one, and the two requirements that arrive at Stage 2
- [ ] I can use the **ten requirement types** and the ID scheme, and say which types are usually missing and why
- [ ] I can say, for each of the **nine stages**, the question its requirements answer, who to gather them from, and which templates to use
- [ ] I can plan discovery with a **stakeholder register** that includes front-line users, SMEs, operations and risk — not only the sponsor
- [ ] I can run an interview with **non-leading questions** and the two closing questions that find the unvolunteered requirements
- [ ] I can build a **decision inventory** and turn it into a signed **boundary specification**
- [ ] I can write an AI requirement with an **owner, a wrong-answer path, a test and a Day-2 monitor**
- [ ] I can keep a **traceability matrix** and run its three checks before each gate
- [ ] I can apply **change control** so the boundary only moves with its owner's agreement
- [ ] I can **right-size** the template pack for Tier A, B and C products
- [ ] I can put a **number on a late requirement** and use it to defend discovery time
- [ ] I can say what an **AI note-taker** may and may not do in elicitation
- [ ] I can survive the sponsor, head of claims and head of compliance drills with three ranked answers each

---

## 64.13 Source ledger

| # | Claim | Grade | Basis |
|---|---|:-:|---|
| 1 | The stage model, the 37 documents, the tiers and the three never-dropped documents | **As built in this guide** | [§18](./18-ai-product-process-documentation.md) |
| 2 | The AI story format and probabilistic acceptance criteria | **As built in this guide** | [§18.4.1](./18-ai-product-process-documentation.md#1841-user-stories-and-acceptance-criteria-for-an-ai-feature), [§6.3](./06-ai-product-management.md#63-probabilistic-acceptance-criteria) |
| 3 | MoSCoW prioritisation and requirements traceability matrices | **B** | Standard requirements-engineering practice |
| 4 | The ten requirement types, the ID scheme and the template set | **⚠️ D — constructed for this guide** | Built on §18, §45 and §59–60 |
| 5 | Typical effort per stage and the metric targets | **⚠️ D — argued** | Not measured |
| 6 | The escape-of-water example, its matrix and the late-requirement cost | **⚠️ D — illustrative** | Constructed on the £500m insurer and §61.3.5 |
| 7 | EU AI Act high-risk listing of life and health risk assessment, and other regulatory prompts in T2.3 | **B** | Carried from [§19](./19-regulatory-requirements-by-region.md) and [§21.4.1](./21-life-health-economics.md#2141-us-health-the-2026-rules-on-ai-in-coverage-decisions); compliance must confirm current scope |

*No external figures were fetched for this section. The templates are a starting point; a client's own methodology, regulatory obligations and tooling take precedence.*

---

## 64.14 Further reading

| Where | What it adds |
|---|---|
| **[The template pack](./requirements-templates.md)** | Every template referenced here, copy-ready |
| [§18](./18-ai-product-process-documentation.md) | The stages, gates and documents these requirements feed |
| [§45](./45-the-end-to-end-build-pipeline.md) | The twelve-week build the requirements hand over to |
| [§05](./05-process-decision-intelligence.md) | Process mining, shadowing and the decision inventory |
| [§04](./04-ai-evaluation-quality-assurance.md) | The gold set that verifies the MR requirements |
| [§59](./59-ai-ux-and-model-intuition.md), [§60](./60-ai-prototyping-cost-and-reliability.md) | The review-screen and non-functional requirements in depth |
| [§61](./61-lines-of-business-personal-lines.md)–[§63](./63-lines-of-business-life-health-and-benefits.md) | The line of business each intake form starts from |

---

→ Next: **[Section 01 — Insurance Business &amp; Economic Fundamentals](./01-insurance-economics.md)** — where the arithmetic starts again
← Back to **[Learning Guide home](./README.md)**
