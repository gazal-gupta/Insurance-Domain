# Section 18 — The AI Product Development Process & the Documentation Set

**Not in the master roadmap · Written from a gap analysis · Full treatment**

> **Why this section exists, stated honestly.** [Section 06 §6.7](./06-ai-product-management.md#67-expansion--the-ai-product-lifecycle--ai-product-ops) gives a nine-row lifecycle table saying **what the PM owns** at each stage. That is not a process. It has no entry criteria, no exit criteria, and no definition of what a gate actually checks — so it cannot be run, only agreed with.
>
> And the documentation is scattered. The PRD and the review standard are worked in full elsewhere; but across ~85,000 words the **model card, data sheet, DPIA, model-risk validation report, security threat model, fairness report and EU AI Act technical documentation appeared not at all.** Those are the documents a regulator, a model-risk function and an auditor actually ask for.
>
> **This section supplies both:** a stage model detailed enough to run, and the complete documentation set with an owner, a signer and a purpose for each.
>
> **The stopping condition:** deep enough when you can **stand up the process for a use case, name every artifact it must produce, and say which ones you are deliberately not producing and why.**

---

## Visual overview — the process, and where the documents fall out of it

```mermaid
flowchart TB
    S0["<b>0 · INTAKE</b><br/>from the portfolio"] --> S1["<b>1 · DISCOVERY</b>"]
    S1 --> S2["<b>2 · FEASIBILITY<br/>&amp; DATA PROBE</b>"]
    S2 --> G1{"<b>GATE A</b><br/>proceed to define?"}
    G1 --> S3["<b>3 · DEFINITION</b><br/>canvas · boundary · PRD ·<br/>acceptance criteria · gold-set design"]
    S3 --> G2{"<b>GATE B</b><br/>proceed to build?"}
    G2 --> S4["<b>4 · BUILD &amp; EVALUATE</b>"]
    S4 --> G3{"<b>GATE C</b><br/><b>THE LAUNCH GATE</b>"}
    G3 --> S5["<b>5 · CONTROLLED ROLLOUT</b><br/>shadow → limited → scale"]
    S5 --> S6["<b>6 · DAY 2</b><br/>the rest of the product's life"]
    S6 --> S7["<b>7 · CHANGE &amp;<br/>RE-BASELINE</b>"]
    S7 --> S6
    S6 --> S8["<b>8 · RETIREMENT</b>"]

    G1 -.->|no| K["<b>Kill or pause</b><br/>with a written reason"]
    G2 -.->|no| K
    G3 -.->|no| K

    style G3 fill:#78350f,color:#fff,stroke-width:3px
    style S6 fill:#0f172a,color:#fff
    style K fill:#7f1d1d,color:#fff
    style S8 fill:#7c2d12,color:#fff
```

> **Three gates, not one.** Most organisations have only the launch gate, which means the expensive decisions — *should this be defined at all*, *is it defined well enough to build* — are made by default rather than deliberately. **Gate A is the cheapest place to stop something, and almost nobody has one.**

---

## 18.1 The stage model

*Each stage below gives entry criteria, the work, exit criteria, the artifacts it produces, and who signs. **The exit criteria are the point** — a stage without them is a phase name.*

### Stage 0 — Intake and triage

| | |
|---|---|
| **Entry** | A candidate exists — from the portfolio, a sponsor, or discovery |
| **Work** | Score on the [Allocation Model](./02-ai-product-strategy.md#23-the-allocation-model); classify the ratio it touches; check it against the capacity constraint |
| **Exit** | It is in the **build-now** band, or it is recorded in the build-when or do-not-build band **with a reason** |
| **Artifacts** | Use-case entry record · allocation score · **kill-band reason if rejected** |
| **Signs** | Portfolio owner |

**The discipline:** entries that fail here are recorded, not forgotten. Per [Section 02](./02-ai-product-strategy.md#24-the-kill-list-as-a-deliverable), an unrecorded rejection returns next quarter with a new name.

### Stage 1 — Discovery

| | |
|---|---|
| **Entry** | Passed intake; a named business sponsor and a named user population exist |
| **Work** | The job to be done · persona and journey, marked **propose/decide** · [process baseline from the event log](./05-process-decision-intelligence.md#521-the-worked-study-scope--what-to-ask-for-and-what-you-get) · opportunity size · **which of the seven decisions this touches** |
| **Exit** | The problem is stated in the user's words, the baseline is **measured not assumed**, and the value is classified as loss / expense / growth / control |
| **Artifacts** | Problem charter · journey map with boundary marked · **process baseline** · opportunity sizing |
| **Signs** | Business sponsor + AI PM |

### Stage 2 — Feasibility and data probe

| | |
|---|---|
| **Entry** | Discovery complete |
| **Work** | Is the data **available**? Is it **permissible**? Is accuracy achievable *enough for this error profile*? Is this a data / model / product-framing problem? **Regulatory classification, done now rather than at launch** |
| **Exit** | All four answered. **Classification determined** — because it changes the economics enough to alter the ranking |
| **Artifacts** | Data feasibility & permissibility note · **DPIA trigger assessment** · regulatory classification record · technical spike findings |
| **Signs** | AI PM + data owner + (if triggered) DPO |

> **Classification at Stage 2 is the single most valuable sequencing change most organisations can make.** Discovering at the launch gate that a use case is high-risk under the EU AI Act is an expensive way to learn something a one-hour assessment would have told you before anyone wrote code.

### Gate A — proceed to definition?

**Checks:** the problem is real and measured · data is available and permissible · the classification is known and its cost is understood · it still fits the capacity constraint.
**Verdicts:** the [four](./14-ai-failure-exit-recovery.md#143-kill-criteria--pre-committed-not-improvised) — persevere, pivot, pause, kill.

### Stage 3 — Definition

**The heaviest documentation stage, and deliberately so — this is where cost is cheapest to avoid.**

| | |
|---|---|
| **Entry** | Gate A passed |
| **Work** | [Canvas](../insurance-ai-product-strategy-program/frameworks.md#framework-2--ai-product-canvas) (15 fields) → **boundary specification** → [PRD](./06-ai-product-management.md#631-the-worked-prd--submission-extraction-in-full) → [probabilistic acceptance criteria](./06-ai-product-management.md#63-probabilistic-acceptance-criteria) → [gold-set design](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) → [review standard](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) → decision-rights map → **[Framework 11](./14-ai-failure-exit-recovery.md#1410-framework-11--the-ai-failure--recovery-plan) drafted, not deferred** |
| **Exit** | Every acceptance criterion has **all three properties**; the gold set is **designed and SME time booked**; a **named person** has agreed the review standard; **kill criteria are written** |
| **Artifacts** | Canvas · boundary spec · PRD · acceptance criteria · gold-set spec · review standard · decision-rights record · **kill criteria** · Framework 11 draft · ADRs |
| **Signs** | AI PM (owner) · risk · the named signer of the review standard |

> **Booking SME time at Stage 3 is the scheduling decision that most often decides whether the launch gate slips.** The gate is opened by the gold set; if the gold set is waiting on experts who were never booked, the gate waits too — and it waits at the most expensive moment in the project.

### Gate B — proceed to build?

**Checks:** is it defined well enough that a team could build it and risk could sign it? Specifically — **is the boundary drawn, is the below-threshold behaviour defined, is the gold set designed, and are the kill criteria written?**

### Stage 4 — Build and evaluate

| | |
|---|---|
| **Entry** | Gate B passed |
| **Work** | Build; author the gold set; wire continuous evaluation into CI; build guardrails as **code**; instrument the audit trail, override log and feedback capture **as features, not afterthoughts** |
| **Exit** | Gold set authored and run; guardrails **proven to execute**; audit trail writing at decision time; the degradation ladder built **and its rungs tested** |
| **Artifacts** | Gold set (the asset) · evaluation results **with provenance** · model card · data sheet · **security threat model & red-team report** · fairness test report · runbook · Framework 11 completed |
| **Signs** | AI PM + engineering lead + security |

**Note what is *not* an exit criterion: a date.** Per [Section 06 §6.9](./06-ai-product-management.md#69-expansion--working-with-data-science-under-uncertainty), quality is the variable that flexes in AI delivery. A build stage exited on schedule with an unmet threshold has not exited; it has moved the problem to the gate.

### Gate C — the launch gate

**The [four conditions](./04-ai-evaluation-quality-assurance.md#431-continuous-evaluation-and-the-launch-gate), all of which must hold:**

1. **Threshold met on the gold set — with provenance stated**
2. **Guardrails live and proven to have run** (not merely configured)
3. **Escalation path staffed with real capacity**
4. **Rollback ready and tested**

**Plus, in a regulated setting:** classification documentation complete · model-risk validation performed **independently** · DPIA signed if triggered · fairness testing done and its metric choice recorded · **model inventory entry created** · **a named accountable person who has read the review standard**.

**Artifact: the launch-gate evidence pack** — the bundle, assembled once, that answers all of the above in one place. **Signs: risk + the accountable business owner.** Not the build team.

### Stage 5 — Controlled rollout

| | |
|---|---|
| **Entry** | Gate C passed |
| **Work** | **Shadow** (nobody acts on output; collect the adjudicated disagreement set) → **limited** (one team or segment) → **scale**. Each step advances **on evidence, not on schedule** |
| **Exit** | Adoption, override rate and escalation rate stable at each step before widening |
| **Artifacts** | Rollout plan · **adjudicated disagreement set** · training and enablement materials · comms |
| **Signs** | AI PM + business owner |

### Stage 6 — Day 2

| | |
|---|---|
| **Entry** | Scaled |
| **Work** | The [twelve Day-2 questions](./06-ai-product-management.md#68-expansion--day-2-the-post-go-live-operating-picture), on the cadence: **weekly** metric review · **monthly** value review · **quarterly** re-baseline and drift review · **annual** should-this-still-exist |
| **Exit** | *(None — this is the steady state)* |
| **Artifacts** | Monitoring spec & dashboard definition · **override log (living)** · incident reports & post-mortems · **benefits realisation review** |
| **Signs** | Named weekly owner; named benefit owner at twelve months |

### Stage 7 — Change and re-baseline

**Triggered by**, not scheduled: a provider model change · a guideline or appetite change · a new document format or broker · a regulatory change · an incident.

**Work:** run the gold set against the candidate · **diff at case level, not aggregate** · re-baseline deliberately and record it · update the model inventory.
**Artifacts:** change record · re-baseline record · updated gold set (**every incident becomes a permanent case**).

### Stage 8 — Retirement

*The stage nobody plans, and a Level-3 maturity signal.*

**Entry:** the annual review concludes it no longer earns its running cost, or it has been superseded.
**Work:** decommission · **archive the audit trail for the retention period** · preserve the gold set (it is a durable asset) · confirm the fallback path is now the primary path · notify anyone who depended on it.
**Artifacts:** retirement note with the evidence · archival record.

---

## 18.2 The documentation set

**Thirty-seven documents an insurance AI product can generate.** Not every product needs all of them — see the [right-sizing rule](#183-right-sizing--the-rule-that-stops-this-becoming-bureaucracy), which is what stops this being a bureaucracy manual.

### Product documents — what we are building and why

| # | Document | Stage | Owner | Signed by | What it is for |
|---|---|---|---|---|---|
| 1 | Use-case entry record | 0 | Portfolio owner | Portfolio owner | The audit trail of what entered and what was killed |
| 2 | Problem charter | 1 | AI PM | Sponsor | The problem in the user's words |
| 3 | Journey map, propose/decide marked | 1 | AI PM | SME | Where the boundary falls at journey level |
| 4 | Process baseline | 1 | Analyst | AI PM | **The before-state the business case needs** |
| 5 | **AI Product Canvas** | 3 | AI PM | Sponsor | Is this definable enough to build? |
| 6 | **Boundary specification** | 3 | AI PM | Risk + SME | Propose vs. decide, testable |
| 7 | **PRD** | 3 | AI PM | Sponsor + risk | The spec engineering builds from |
| 8 | Probabilistic acceptance criteria | 3 | AI PM | Risk | Threshold + citation + **below-threshold behaviour** |
| 9 | Rollout plan | 5 | AI PM | Business owner | Shadow → limited → scale, evidence-gated |
| 10 | Training & enablement materials | 5 | AI PM + L&D | Business owner | **Train on the override, not the happy path** |

### Evidence documents — how we know it works

| # | Document | Stage | Owner | Signed by | What it is for |
|---|---|---|---|---|---|
| 11 | **Gold-set specification** | 3 | SME | AI PM | What claim it supports, and **what it cannot detect** |
| 12 | The gold set itself | 4 | SME | — | **A durable asset**, not a test file |
| 13 | Evaluation plan | 3 | AI PM | Risk | What is measured, how, and what it gates |
| 14 | Evaluation results **with provenance** | 4 | Engineering | AI PM | The number *and its basis*, on the same page |
| 15 | **Model card** | 4 | Data science | AI PM | Purpose, training/config, performance by segment, **limitations and out-of-scope uses** |
| 16 | **Data sheet** | 4 | Data owner | DPO | Provenance, composition, collection basis, known gaps |
| 17 | Fairness test report | 4 | Data science | Risk | Metrics, **the metric choice and why**, results, mitigations |
| 18 | Security threat model & red-team report | 4 | Security | CISO | Injection, hijacking, exfiltration, tenant isolation |
| 19 | Adjudicated disagreement set | 5 | SME | AI PM | The shadow-mode artifact that **converts sceptics** |
| 20 | Benefits realisation review | 6 | Finance + AI PM | CFO delegate | Did the claimed value appear? |

### Governance documents — who is accountable and on what authority

| # | Document | Stage | Owner | Signed by | What it is for |
|---|---|---|---|---|---|
| 21 | Regulatory classification record | 2 | Compliance | Compliance | **Determined before build, not at the gate** |
| 22 | **DPIA** (where triggered) | 2–3 | DPO | DPO | Lawful basis, necessity, proportionality, safeguards |
| 23 | **Review standard** | 3 | AI PM | The named reviewer's function + legal | What the human checks, may rely on, must escalate — **and that a wrong reliance item is a system failure** |
| 24 | Decision-rights record (RACI / RAPID) | 3 | AI PM | Function heads | Who decides, who may override, who is informed |
| 25 | **Kill criteria** | 3 | AI PM | Named decision-maker | Written **before the numbers are known** |
| 26 | Architecture decision records | 3–4 | Architect | Review board | What was traded away, and why |
| 27 | Model-risk validation report | 4 | **Independent validator** | Model risk | The actuarial-function standard applied to AI |
| 28 | Technical documentation *(if classified high-risk)* | 4 | AI PM | Compliance | ⚠️ **Requirements are jurisdiction-specific and change — verify current obligations** |
| 29 | Model inventory entry | 4 | Model risk | Model risk | **You cannot govern what you have not listed** |
| 30 | **Launch-gate evidence pack** | Gate C | AI PM | Risk + business owner | Everything above, bundled once |

### Operational documents — running it and surviving it

| # | Document | Stage | Owner | Signed by | What it is for |
|---|---|---|---|---|---|
| 31 | **Framework 11 — Failure & Recovery Plan** | 3 draft, 4 complete | AI PM | CRO delegate | 12 sections, incl. **when each was last tested** |
| 32 | Runbook | 4 | Engineering | Ops | Degradation ladder, kill switch, rollback |
| 33 | Monitoring spec & dashboard definition | 4–6 | AI PM | Ops | Each metric with **a threshold, an owner, and what happens on breach** |
| 34 | Override log *(living)* | 6 | System | — | **The oversight evidence, and the next gold set** |
| 35 | Incident reports & post-mortems | 6 | AI PM | Risk | Blameless; **every incident becomes a gold-set case** |
| 36 | Change & re-baseline records | 7 | AI PM | Model risk | Why the reference moved |
| 37 | Retirement note | 8 | AI PM | Business owner | The evidence for switching it off |

### What each gate actually consumes

*The tables above say when each document is written. This says what it is written **for** — and a document that feeds no gate and prevents no failure should not exist.*

```mermaid
flowchart LR
    subgraph P["PRODUCT"]
      P1["Charter · journey<br/>baseline"]
      P2["Canvas · boundary spec<br/>PRD · acceptance criteria"]
    end
    subgraph E["EVIDENCE"]
      E1["Gold-set spec<br/>evaluation plan"]
      E2["Gold set · results + provenance<br/>model card · data sheet<br/>fairness · red team"]
    end
    subgraph G["GOVERNANCE"]
      G1["Classification · DPIA"]
      G2["Review standard · decision rights<br/>kill criteria"]
      G3["Independent validation<br/>model inventory"]
    end
    subgraph O["OPERATIONAL"]
      O1["Framework 11 · runbook<br/>monitoring spec"]
    end

    P1 --> GA{"GATE A<br/>define it?"}
    G1 --> GA
    GA --> P2 --> GB{"GATE B<br/>build it?"}
    E1 --> GB
    G2 --> GB
    GB --> E2 --> GC{"GATE C<br/>launch it?"}
    G3 --> GC
    O1 --> GC
    GC --> LIVE["<b>LIVE</b><br/>override log · incidents<br/>benefits review"]

    style GC fill:#78350f,color:#fff,stroke-width:3px
    style LIVE fill:#0f172a,color:#fff
```

> **Read the diagram for what is missing rather than what is present.** Classification and the DPIA sit at **Gate A**, not Gate C — a product defined for eighteen months and then classified is a product redesigned late. Kill criteria sit at **Gate B**, before any number is known. And independent validation is the one item on the page that the build team cannot produce for itself.

---

## 18.3 Right-sizing — the rule that stops this becoming bureaucracy

**Thirty-seven documents for a low-risk internal summariser would be absurd, and producing them would be exactly the over-engineering this guide argues against elsewhere.** The set scales with **blast radius and classification**, not with enthusiasm.

| Tier | When | Documents | Rule of thumb |
|---|---|---|---|
| **A — full** | Regulated decision affecting customers; high blast radius; likely high-risk classification. *Pricing, declinature, claims decisions* | **All applicable** | If it can harm a customer or move a balance-sheet number, produce everything |
| **B — standard** | Affects customers indirectly, or commercial counterparties; reviewable and reversible. *Submission extraction, bordereaux checking, claims triage* | 1–14, 19, 21, 23–26, 29–35 | **The boundary spec, review standard and Framework 11 are never dropped** |
| **C — light** | Internal, reversible, no customer impact. *Internal search, meeting summarisation* | 2, 5, 7, 11–14, 23, 32–34 | Still needs a gold set and a review standard — **quality and oversight are not tier-dependent** |

> **The three that are never dropped at any tier: the boundary specification, the review standard, and Framework 11.** Everything else is proportionate. Those three are what make a system signable, operable and survivable — and each is roughly one page.

**The anti-bureaucracy test to apply to your own process:** *for each document, name the decision it enables or the failure it prevents.* If you cannot, delete it. A document that exists because a template listed it is pure overhead, and it discredits the ones that matter.

---

## 18.4 The three documents that do the most work and are most often missing

| Document | Why it is missing | What it costs to skip |
|---|---|---|
| **The boundary specification** | It feels like a design detail, so it lives in someone's head | **The pilot cannot go live and nobody can say why.** The single most common stall ([Section 03](./03-trust-adoption-fear-barrier.md)) |
| **The review standard** | Nobody owns writing it — it sits between product, risk and legal | The reviewer has unbounded, unstated liability, so they either rubber-stamp or refuse |
| **Framework 11** | It is about failure, and it is drafted at the point when everyone is optimistic | The CRO's first question has no answer, and the business case is refused |

**Each is about one page.** Between them they answer *what may it decide*, *what am I accountable for*, and *what happens when it is wrong* — which are, in order, the three questions that actually stop insurance AI products from shipping.

### 18.4.1 User stories and acceptance criteria for an AI feature

**The standard story format breaks on a probabilistic system**, and teams discover this at the sprint review rather than at refinement.

> *"As a claims handler, I want the system to extract the policy number so that I don't have to type it."*

**That story cannot be accepted or rejected.** Extracted how often? Correctly how often? What happens on the 6% it gets wrong? A story with no answer to those is a story the team will argue about at demo, every time.

**The AI story format — three additions, and each one is a sentence:**

| Part | Deterministic feature | AI feature |
|---|---|---|
| **As a / I want / so that** | Unchanged | Unchanged — **the user need is not probabilistic** |
| **+ Confidence and volume** | — | *"…for at least 90% of broker-submitted PDFs"* |
| **+ The wrong-answer path** | — | ***"…and when the system is not confident, it shows the source region and asks me to confirm"*** |
| **+ The boundary** | — | *"…the system never writes the value to the policy record without my confirmation"* |

**Worked, with the same need:**

> **As a** claims handler processing broker submissions,
> **I want** the policy number extracted and shown beside the source text,
> **so that** I confirm rather than transcribe.
> **Given** a broker PDF of standard layout, **the system extracts the policy number with the source region highlighted** for at least 90% of documents;
> **when** confidence is below threshold **the field is blank and flagged**, never populated with a guess;
> **and** the extracted value is written to the policy record **only after I confirm it.**

**Three rules that make AI stories acceptable rather than arguable:**

1. **Never write "accurately".** It is unfalsifiable. Write the number, the population it applies to, and the measurement — which is [§6.3](./06-ai-product-management.md#63-probabilistic-acceptance-criteria)'s probabilistic acceptance criteria arriving at story level, and [§4.6.1](./04-ai-evaluation-quality-assurance.md#461-conditional-performance--for-whom-and-under-what-conditions)'s segment floor arriving at sprint level.
2. **The wrong-answer path is part of the story, not a separate one.** Split it out and it gets deprioritised, and then the feature ships with a confident guess where a blank field belonged. **The abstention behaviour is the feature.**
3. **A story whose acceptance criteria a QA engineer cannot run is not ready.** *"Extraction is good"* is not testable; *"≥90% on the 200-document broker-PDF slice of the gold set, no segment below 80%"* is — and it runs in CI.

> **The one-line refinement test, worth saying in the room:** ***"What does the system do when it is wrong, and who finds out?"*** A story that cannot answer both halves goes back to refinement. **It is the fastest quality gate in this section and it costs one question.**

---

## 18.5 Documentation as a control, not overhead

**The reframe, carried from [Section 16 §16.6](./16-reference-sections.md#166-domain-8--responsible-ai--regulation-compressed--45-at-target):** governance is a **design input at product-definition time**, not a compliance gate at launch.

Applied here: **the documents in [§18.2](#182-the-documentation-set) are not written *about* the product. Several of them are the product.**

| The document | Is actually |
|---|---|
| Review standard | The specification for the **review interface** |
| Boundary specification | The specification for **which components are deterministic** |
| Framework 11 | The specification for the **degradation ladder and kill switch** |
| Monitoring spec | The specification for the **dashboard and alerting** |
| Gold-set spec | The specification for **CI** |

> **The test that settles the overhead argument:** *if a regulator asked tomorrow, which of these could you produce — and how many would you have to write from memory?* Anything in the second category was never a control; it was a story you were planning to tell.

---

## Architecture — the document plane and the runtime plane

*Where do 37 artifacts actually live, and what writes them? The useful split is **not** by document type. It is by **who or what is the author**, because that determines whether an artifact can be trusted as evidence.*

```mermaid
flowchart TB
    subgraph HUM["✍️ AUTHORED BY PEOPLE — the document plane"]
        direction LR
        H1["Boundary spec ·<br/>review standard ·<br/>kill criteria · PRD"]
        H2["DPIA · classification ·<br/>decision rights · ADRs"]
        H3["<b>Version control</b><br/><i>diffed · reviewed · signed</i>"]
        H1 --> H3
        H2 --> H3
    end
    subgraph SYS["⚙️ EMITTED BY THE SYSTEM — the runtime plane"]
        direction LR
        S1["Eval results<br/>+ provenance"]
        S2["<b>Audit trail</b>"]
        S3["<b>Override log</b>"]
        S4["Monitoring<br/>&amp; incidents"]
        S1 --> S5["<b>Durable stores</b><br/><i>retention · access control</i>"]
        S2 --> S5
        S3 --> S5
        S4 --> S5
    end

    H3 --> PACK["<b>LAUNCH-GATE<br/>EVIDENCE PACK</b><br/><i>assembled from both,<br/>signed by a person</i>"]
    S5 --> PACK

    style HUM fill:#1e3a5f,color:#fff
    style SYS fill:#14532d,color:#fff
    style PACK fill:#78350f,color:#fff,stroke-width:3px
```

| | **Document plane** | **Runtime plane** |
|---|---|---|
| **Authored by** | People | **The system, at the moment of the event** |
| **Count** | ~32 of the 37 | ~5 |
| **Lives in** | Version control, next to the code | Durable stores you own |
| **Changes** | By pull request, reviewed | Continuously, append-only |
| **Trust comes from** | **Who signed it** | **That it could not have been written later** |
| **Failure** | Stale — signed once, never revisited | **Reconstructed** — which makes it a narrative |

### The property that makes runtime artifacts evidence

**A document is trustworthy because a named person signed it. A runtime artifact is trustworthy because it was written at the moment of the decision and cannot be edited afterwards.** Those are different guarantees, and confusing them is how an evidence pack ends up proving less than it appears to.

> **Which is why "we can generate the audit trail from the logs" is the sentence to listen for.** If it can be generated afterwards, it can be generated differently afterwards — and its value as evidence drops to roughly that of a memo. **Contemporaneity is the property, not completeness.**

### Three architectural rules that follow

| # | Rule | Because |
|---|---|---|
| **1** | **The document plane belongs in version control, not a GRC tool** | A boundary specification reviewed in a pull request gets more scrutiny than one filed in a form — and `git log` gives you provenance for free ([§20](./20-tooling-and-the-steps-that-run-it.md#201-the-reframe--tool-selection-is-downstream-of-the-artifact-question)) |
| **2** | **The runtime plane belongs in stores you own**, not in a vendor's platform | [Retention runs longer than vendors do](./20-tooling-and-the-steps-that-run-it.md#205-the-insurance-specific-constraints-on-tool-choice), and this is the evidence you will still need in year eight |
| **3** | **The evidence pack is assembled, never authored** | It is a *view* over both planes at a point in time. **The moment someone types a number into it that no system produced, it stops being evidence** |

> **Rule 3 is [§18.6](#186-the-boundary-applied-to-documentation) stated architecturally, and it is the reason the two planes are drawn separately at all.** The launch-gate pack is a join across them — every claim traceable to either a signature or a timestamp. **A field in the pack that traces to neither is the defect to look for**, and it is usually the most reassuring number on the page.

---

## 18.6 The boundary applied to documentation

*The through-line, applied to the artifacts themselves — and the distinction that matters here is **drafting** versus **attesting**.*

| Document | Model may **draft** | Only a human may **author or sign** |
|---|---|---|
| Problem charter, journey map | Yes, from interviews and process docs | The problem statement |
| PRD | Yes — structure, prose, edge cases, counter-examples | **Acceptance criteria and thresholds** |
| Gold set | Candidate cases; uncovered patterns | **The correct answers** — an SME |
| Model card, data sheet | Yes, from configuration and results | **The limitations and out-of-scope-uses sections** |
| Evaluation results | Narrate them | **The numbers** — deterministic |
| Fairness report | Compute and present metrics | **The metric choice** — a policy decision |
| **Model-risk validation report** | — | **Independent validator. Never the builder, never a model** |
| **Review standard** | Draft | **The accountable function and legal** |
| **DPIA** | Draft the description | **The DPO's assessment** |
| **Technical documentation** | Assemble | **Compliance attests** |
| **Launch-gate evidence pack** | Assemble the bundle | **Risk and the business owner attest** |
| Post-mortem | Draft the timeline | **The root cause and the actions** |

> **The rule: a model may assemble evidence; it may never attest to it.** An attestation is a statement by an accountable person that they have satisfied themselves — and there is nobody for a model to be accountable to. **A validation report drafted by the system it validates is not a validation report**, which is the same circularity [Section 04](./04-ai-evaluation-quality-assurance.md#45-the-boundary-applied-to-evaluation) rules out for self-certification and [Section 14](./14-ai-failure-exit-recovery.md#1411-the-boundary-applied-to-failure) rules out for health checks.

---

## 18.7 Metrics — process and documentation health

| Metric | Reads | Warning |
|---|---|---|
| **Gate A rejection rate** | Whether the cheap gate is real | 0% — you have a stage, not a gate |
| **Classification lead time** | Whether it happens at Stage 2 | Determined at Gate C = expensive rework |
| **SME time booked before build start** | The commonest cause of gate slippage | Not booked |
| **Documents produced from memory at audit** | Whether they were controls | Any |
| **Launch packs assembled in under a day** | Whether the artifacts existed already | Weeks |
| **Time from incident to gold-set case** | The learning loop | Never closed |
| **Tier-A products missing any of the three** | The critical omission | Any |
| **Retirement notes ever produced** | Lifecycle completeness | Zero |

---

## 18.8 Failure modes

| # | Failure | Shows up as | Cost |
|---|---|---|---|
| 1 | **Only one gate** | Everything discovered at launch | The expensive stop happens at the most expensive moment |
| 2 | **Classification at the gate, not Stage 2** | High-risk discovered after build | Rework, or a shipped system that should not have been |
| 3 | **Gold set designed after build** | The gate waits on its own precondition | Slippage at the worst time |
| 4 | **SME time never booked** | Gold set late; threshold unproven | The gate cannot open |
| 5 | **Boundary lives in someone's head** | Cannot go live; no one can say why | The classic stall |
| 6 | **Review standard unwritten** | Reviewer refuses, or rubber-stamps | No defensible middle position exists |
| 7 | **Framework 11 deferred to "after launch"** | CRO's first question unanswered | Business case refused |
| 8 | **Documents written for the audit, not the build** | Assembled from memory afterwards | They were never controls |
| 9 | **Full tier applied to everything** | Process discredited; teams route around it | Worse than no process |
| 10 | **Build exited on a date, not a threshold** | Problem moved to the gate | The gate becomes a negotiation |
| 11 | **Validation by the builder** | Circular assurance | It passes on the day it fails |
| 12 | **Retirement never happens** | Products accumulate | Run-rate cost, portfolio drag |

---

## 18.9 Consulting lens

**This is the most immediately usable section of the guide inside a delivery organisation**, because the deliverable is a process a client can adopt on Monday.

**The diagnostic questions:**

1. *"How many gates do you have?"* — one means the expensive decisions are made by default
2. *"When do you determine regulatory classification?"* — at the gate is the wrong answer
3. *"Show me a boundary specification and a review standard for a live product."*
4. *"If a regulator asked tomorrow, how much of the evidence pack would you write from memory?"*
5. *"Have you ever retired an AI product, and is there a note?"*

**Question 4 is the one that reframes the conversation**, because it converts documentation from an overhead argument into an evidence argument — and evidence is a language risk functions already speak.

### Three ranked options — a client with AI products and no defined process

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Install Gate A and Stage 2 classification.** Two changes, both cheap, both upstream of everything expensive | Highest value per unit of disruption. Does not fix products already built |
| **2** | **Produce the three never-dropped documents** for every live product — boundary spec, review standard, Framework 11 | Roughly a page each; retro-fits the controls that make existing systems signable and survivable |
| **3** | **Adopt the full stage model with tiering** | Most complete, slowest; **only worth it if tiering is enforced**, or teams will route around it |

---

## 18.10 Defense drills

### Drill 1 — the engineering lead

> *"Thirty-seven documents? We'll spend more time writing than building."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"You'd produce ten, and five of them are specifications you need anyway."** Walk the tiering, then show that the review standard *is* the review-interface spec and Framework 11 *is* the degradation-ladder spec. **They are not documents about the build; they are the build** | Strongest — concedes the objection's premise and dissolves it |
| **2** | **Start with the three that are never dropped.** One page each; everything else proportionate | Fast agreement, immediate value |
| **3** | **Invert it.** *"Which of these would you not want to exist the day the system is wrong?"* | Effective with an audience that has been through an incident |

### Drill 2 — the CRO

> *"Your team says the model is fine. What am I signing?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **Hand over the launch-gate evidence pack** and walk the four conditions plus the regulated additions — classification, independent validation, DPIA, fairness metric and its rationale, inventory entry, and **the named person who has read the review standard** | The answer a CRO wants: a bundle, not an assurance |
| **2** | **Be explicit about what you are *not* asking them to sign.** They attest to oversight adequacy; the builder attests to build quality; the validator attests independently. **Separating the three is what makes any of them meaningful** | Precise, and it protects them — which earns trust |
| **3** | **Show the gaps honestly.** *"Three items are outstanding; here they are and here is the date."* | Costs the gate today; buys credibility for every future gate |

### Drill 3 — the sponsor

> *"Can we skip the boundary spec and the review standard? We're two weeks from launch."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Those are the two weeks."** Without them there is no signer, and a system nobody will sign does not launch — it waits. **Skipping them does not save two weeks; it spends them at the gate instead, with an audience** | Strongest, and usually true |
| **2** | **Write them now, in a day, at Tier C depth**, and thicken later | Pragmatic; genuinely achievable; better than the argument |
| **3** | **Narrow the scope until the boundary is trivially obvious.** A smaller launch needs a smaller standard | Ships something; builds the precedent that unblocks the rest |

---

## Exit checklist — Section 18

- [ ] I can name the eight stages and give entry and exit criteria for each. **(L2/L3)**
- [ ] I can explain why three gates beat one, and what Gate A is for. **(L3/L4)**
- [ ] I can place regulatory classification at Stage 2 and justify it economically. **(L4)**
- [ ] I can list the documentation set by group and say who signs each. **(L2/L3)**
- [ ] I can right-size the set by blast radius without dropping the three. **(L3/L4)**
- [ ] I can argue that several of these documents *are* the product specification. **(L4)**
- [ ] I can distinguish drafting from attesting, and say why a model may never attest. **(L4)**
- [ ] I can spot a process whose documents are written for the audit rather than the build. **(L4)**
- [ ] **I can stand up the process for a use case, name every artifact, and say which I am deliberately not producing and why. (L4 — the stopping condition)**

---

## 18.11 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The eight-stage model with three gates | **Position** | Assembled from the register's lifecycle plus this guide's gate conditions. A proposed process, not an industry standard |
| 2 | The four launch-gate conditions | **Position**, carried from the register | Consistent across Sections 04, 06 and 14 |
| 3 | Model cards and data sheets as documentation practice | **B — established practice** | Widely adopted; **formats vary — do not present one as canonical** |
| 4 | DPIA triggers and content | **B — regulatory** | **Jurisdiction-specific. Verify with the DPO; nothing here is legal advice** |
| 5 | Technical documentation for high-risk classification | **❓ Verify current obligations** | Requirements and timelines have moved before and will again |
| 6 | Independent model-risk validation as the actuarial standard applied to AI | **Position**, grounded in existing practice | Actuarial functions have run validated models for decades; the extension is the argument |
| 7 | Audit trail, override log, citation re-read and guardrail reporting as built controls | **✅ Verified — repo** | This repository's CI output and UC1/UC4/UC5 |

---

## 18.12 Further reading

| Where | What it adds |
|---|---|
| [Section 06](./06-ai-product-management.md) | The PRD worked in full, and the Day-2 question set |
| [Section 04](./04-ai-evaluation-quality-assurance.md) | The gold-set spec and what the launch gate checks |
| [Section 03 §3.2](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) | The review standard, worked |
| [Section 14](./14-ai-failure-exit-recovery.md) | Framework 11 and the degradation ladder |
| [Section 16 §16.5](./16-reference-sections.md#165-fairness--bias-in-an-insurance-context--full-treatment) | What the fairness report must record |
| [Section 17](./17-ai-product-craft-what-changed.md) | Deprecation, memory and erasure — Stage 7 material |
| [Module 27 — Risk, Compliance & Deployment Governance](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-27-risk-compliance-deployment-governance.md) | The pre-deployment hard-gate checklist |
| [Appendix I — Deliverable Template Library](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-i-deliverable-template-library.md) | Fill-in-the-blank skeletons |

---

*Regulatory documentation obligations are jurisdiction-specific and change. Nothing here is legal, regulatory or data-protection advice — classification, DPIAs and technical documentation require qualified counsel and your own compliance function.*

→ Next: **[Section 19 — Regulatory Requirements by Region — UK, Middle East, US](./19-regulatory-requirements-by-region.md)**
← Back to **[Learning Guide home](./README.md)**
