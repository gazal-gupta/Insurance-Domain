# Section 06 — AI Product Management

**Domain 2 · [Master roadmap §4.2](../insurance-ai-master-roadmap.md) · Sixth in the §18 build order**

> **This is one of the two halves of the stated goal**, and the register notes where its expansions cluster: *"product management and transformation — the two halves of the stated goal. That is not a coincidence. The source plans were strong on **what to know about AI** and comparatively thin on **how to run AI products and AI change**, which is the actual job."*
>
> **The defining challenge, stated exactly:** you are building a **probabilistic** product on **data you may not have**, whose behaviour **changes over time**, in a **regulated** setting. Classic product management does not fully transfer, and this section is about what is different.
>
> **The T-shape stopping condition — vertical, no ceiling:** deep enough when you can **take an AI product from problem to production: canvas, PRD, probabilistic acceptance criteria, gold set, launch gate, adoption plan.**

Rated **3/5 against a 5/5 target.** Six of the register's seventeen expansions live in this domain — more than any other — and all six are below.

---

## Visual overview — the AI product lifecycle, weighted honestly

```mermaid
flowchart LR
    subgraph PRE["BEFORE THE BUILD"]
        D["<b>Discovery</b><br/>problem · persona ·<br/>journey · data reality"]
        DF["<b>Definition</b><br/>canvas · PRD · <b>boundary</b> ·<br/>acceptance criteria ·<br/><b>gold set design</b>"]
    end
    subgraph B["BUILD"]
        BU["<b>Build</b><br/>scope flexes on<br/><i>quality</i>, not just time"]
    end
    subgraph L["LAUNCH"]
        LG["<b>LAUNCH GATE</b><br/>threshold met · guardrails live ·<br/>escalation staffed · rollback ready"]
    end
    subgraph D2["DAY 2 — where the product actually lives"]
        AD["Adoption"] --> MON["Monitoring<br/><i>drift · cost · override ·<br/>silent failure</i>"]
        MON --> RET["Retraining /<br/>re-prompting"]
        RET --> CH["Provider<br/>change control"]
        CH --> R["<b>Retirement</b><br/><i>the stage nobody plans</i>"]
    end

    D --> DF --> BU --> LG --> D2
    MON -.->|feedback| DF

    style DF fill:#1e3a5f,color:#fff
    style LG fill:#78350f,color:#fff,stroke-width:3px
    style D2 fill:#0f172a,color:#fff
    style R fill:#7c2d12,color:#fff
```

> **Note the visual weight.** Launch is a moment; Day 2 is the rest of the product's life — and per the register it is *"where AI products actually live and die."*

---

## 6.1 Discovery — starting from the job, not the technology

**The anti-pattern to name out loud: "AI looking for a problem."** It arrives as *"the business wants an AI assistant."* The PM's first job is to convert that into a problem statement, a persona and a measurable outcome — or to establish that AI is not the right tool at all.

### The seven insurance personas

Map all seven; you will design for at least three on any product.

| Persona | The job they are hired to do | What they fear ([Section 03](./03-trust-adoption-fear-barrier.md)) |
|---|---|---|
| **Underwriter** | Select and price risk within authority | Personal liability; professional identity |
| **Claims handler** | Resolve claims fairly at the right cost | Liability; replacement |
| **Broker** | Place the risk, fast, on the best terms | Disintermediation |
| **Customer** | Be covered, and be treated fairly when it goes wrong | Opacity; unfair automated decisions |
| **Actuary** | Price and reserve defensibly | Model risk without governance |
| **Product manager** | Launch and maintain products | Complexity nobody owns |
| **Risk manager** | Evidence control | Un-auditable systems |

### The underwriter journey — the canonical worked example

Mark every step **propose** or **decide**. This is the boundary drawn at journey level, and it is the single most useful hour in discovery:

```text
receives submission   ██████████  PROPOSE — extraction, high value, low judgement
reads documents       ██████████  PROPOSE — summarisation, high value
extracts risk info    █████████   PROPOSE — structuring, high value
assesses exposure     ████        PROPOSE (augment) + deterministic aggregation
checks appetite       ██          DECIDE — deterministic rules, code not model
prices                ██          DECIDE — deterministic, never a model
requests information  ███████     PROPOSE — drafting + gap detection, high value
refers                ███         DECIDE — routing, deterministic
quotes / binds        █           DECIDE — human and code
```

> **The lesson: the first three steps carry most of the value and almost none of the risk. The last three carry almost none of the value and all of the risk.** Portfolios that start at the wrong end of this diagram are why so many pilots stall.

### Feasibility × desirability × viability, for AI

| Lens | The AI-specific question | Where the answer lives |
|---|---|---|
| **Feasible** | Is the data available *and permissible*? Is accuracy achievable *enough for this use*? | Data reality; [Section 04](./04-ai-evaluation-quality-assurance.md) |
| **Desirable** | Will people adopt it — and will they trust it correctly? | [Section 03](./03-trust-adoption-fear-barrier.md) |
| **Viable** | Does the unit economics work at real volume? | [Section 01](./01-insurance-economics.md) |

**"Accuracy achievable enough" is the clause that distinguishes AI feasibility from software feasibility.** Feasibility here is relative to an acceptable error profile, which must be defined before it can be assessed — which is why definition and feasibility are not sequential steps but one conversation.

---

## 6.2 The AI Product Canvas — 15 fields

Full specification in [Framework 2](../insurance-ai-product-strategy-program/frameworks.md#framework-2--ai-product-canvas). The three fields marked **new** are the additions that came from building real systems, and they are the ones that decide whether a canvas is a plan or a wish.

| # | Field | What "good" looks like |
|---|---|---|
| 1 | User | A named role, not "the business" |
| 2 | Problem | The job to be done, in the user's words |
| 3 | Business outcome | **Which ratio it touches** — loss, expense, growth, or a named control |
| 4 | AI opportunity | The specific *step*, not the process |
| 5 | AI capability | Extraction / summarisation / classification / retrieval / generation / agentic |
| 6 | **BOUNDARY — propose vs. decide** ⟵ *new* | The line, written, testable |
| 7 | Data | Available, permissible, quality — **for this use case** |
| 8 | Human interaction | Where the human sits, what they see, how they override |
| 9 | MVP | The smallest thing that proves the thesis |
| 10 | KPIs | The metric **tree**, not three lists |
| 11 | **FAILURE MODE & BLAST RADIUS** ⟵ *new* | Specifically — not "inaccuracy" |
| 12 | **EVIDENCE OF VALUE** ⟵ *new* | How we would prove it, and whether that instrumentation exists **today** |
| 13 | Economics | Cost per transaction × volume vs. value per transaction |
| 14 | Risk & governance | Classification, controls, oversight evidence |
| 15 | Scale | What must be true for the second business unit to reuse it |

**Field 12 is the one that most often fails on inspection.** "We'll measure cycle time" is not evidence of value if cycle time is not currently instrumented — see [Section 05](./05-process-decision-intelligence.md). A canvas that passes field 12 by assuming instrumentation that does not exist has deferred the hardest problem to the moment it is most expensive to solve.

---

## 6.3 Probabilistic acceptance criteria

**The single most transferable technique in this section**, and the thing that most distinguishes an AI PM from a software PM.

You cannot write *"the system shall extract the policy limit correctly."* It will not, always. So every AI acceptance criterion needs **three** properties:

| Property | Meaning | Bad | Good |
|---|---|---|---|
| **A measured threshold** | A number, on a named gold set, with provenance | "High accuracy" | "≥95% exact match on the 180-case authored set" |
| **A verifiable citation** | The output points at its source, re-read before display | "Explains its reasoning" | "Every extracted field links to the source page; the value is re-read from the document before display" |
| **A defined below-threshold behaviour** | What happens when confidence is low | *(unstated)* | "Below 0.8 the field is blanked, flagged, and routed to review — never silently guessed" |

**Worked, for submission extraction:**

> **AC-1.** For the four rating fields (limit, deductible, revenue, industry class), the system achieves **≥95% exact match** on the 180-case authored gold set (provenance: authored by two senior underwriters from FY25 commercial property submissions, over-weighted 3:1 toward referral-boundary cases).
> **AC-2.** Every extracted value displays a citation resolving to the source page, and the value is **re-read from the source** before display; a mismatch blocks display rather than showing the value.
> **AC-3.** Where extraction confidence is below threshold, the field is **left empty and flagged**, never populated with a guess. The submission remains processable with the field blank.
> **AC-4.** The gold set states what it cannot detect: unseen document layouts, and upstream extraction of binder terms.

**Why AC-3 matters more than AC-1.** A system that is 95% accurate and silently wrong 5% of the time is far more dangerous than one that is 90% accurate and *says so* on the other 10%. **The below-threshold behaviour is the safety property; the threshold is only the performance one** — and reviewers, regulators and CROs care about the first.

---

### 6.3.1 The worked PRD — submission extraction, in full

*The register names **a full AI PRD** as this domain's capstone deliverable. Describing its components teaches less than showing one, so here is a complete spec for a real use case at the [Section 01 insurer](./01-insurance-economics.md#the-worked-example-used-throughout-this-guide) — condensed to what a team could actually build and risk could actually sign.*

---

> #### **PRD: Submission Intake Extraction & Summarisation** · v1.0 · Owner: *[named AI PM]*

**1 · Problem and user.** Commercial property underwriters spend a large share of their day reading broker submissions — PDFs, emails and spreadsheets of inconsistent structure — to locate the handful of facts that drive rating. The job to be done: *"get me to a position where I can judge this risk, without re-typing it."*

**2 · Business outcome.** **Expense ratio** (submission handling time) and **growth** (speed-to-quote in a broker market where the first credible quote wins disproportionately). **It does not touch the loss ratio, and the case does not claim it does.**

**3 · The boundary.**

| The model may **propose** | Only code / the underwriter may **decide** |
|---|---|
| Extract the rating fields · summarise the risk · draft the information-gap request · flag anomalies | **Appetite rules · base rates · aggregation · sanctions screening · referral routing · the quote** |

**4 · Success metrics — the tree, not three lists.**

| Layer | Metric | Target | Status |
|---|---|---|---|
| AI | Exact match, 4 rating fields | ≥95% on gold set | Gates launch |
| AI | Human override rate | 10–25% | Monitored; **ambiguous below 5%** |
| AI | Cost per submission | <£0.60 at 3× volume | Gates launch |
| Product | Adoption (weekly active underwriters) | ≥70% by week 12 | Ramp |
| Product | Time per submission | 48 → ≤35 min | Primary |
| Business | Submissions quoted per UW per week | +15% | **Assumption — instrumented** |
| Business | Quote turnaround | 4 → ≤2 days | Primary |
| Business | Hit ratio | **Unproven arrow** | Instrumented, not claimed |

**Guardrails (any breach halts rollout):** citation-verification failure rate >0.5% · cost per submission >£1.00 · escalation rate >30% · any extraction error reaching a bound quote.

**5 · Acceptance criteria.** As specified in [§6.3](#63-probabilistic-acceptance-criteria) — AC-1 threshold with provenance, AC-2 citation re-read before display, AC-3 below-threshold blanking and flagging, AC-4 the stated blind spots.

**6 · Gold set.** 180 authored cases (see [Section 04 §4.1.6](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification)). **Two senior underwriters author; the build team does not.** SME time booked before build start: 6 days.

**7 · Human–AI interaction.** Confidence expressed as *behaviour*, not a percentage: high → pre-filled; medium → pre-filled and highlighted; low → **left blank and flagged**. Every field carries a one-click citation to the source page. **Rejection is one click, identical in cost to acceptance.** Override captures a reason from a short list plus free text — this is the next gold set, not administrative overhead.

**8 · Data.** Source: broker submissions already received by email and portal. **Permissible** — existing processing basis; no new collection. **Quality: poor and inconsistent, and that is tolerable by design** — this is a *tolerates* use case ([Section 16 §16.3](./16-reference-sections.md#163-domain-6--data--ai-architecture-compressed--45-at-target)), protected by human review and citation.

**9 · Model approach.** Small model on the routine majority; frontier model on low-confidence and high-value submissions ([Section 10 §10.3](./10-ai-economics-value-realisation.md#103-compute-strategy-and-ai-finops)). Routing threshold is a **product decision, reviewed quarterly against the cost curve.** Retrieval used for citation, not for fit.

**10 · Eval and launch gate.** All four conditions: threshold met with provenance stated · citation guardrail live **and proven to run** · escalation path staffed with real capacity · rollback tested.

**11 · Rollout.** Shadow (6 weeks, producing the adjudicated disagreement set) → one team → one line → all commercial property. **No stage advances on schedule; each advances on evidence.**

**12 · Day 2 — named before launch, not after.** Weekly metric review: *[named PM]*. Monthly value review against the case: *[named finance partner]*. Quarterly re-baseline and drift review. Annual *"should this still exist?"*. **Funded as a product, not a project** ([Section 09 §9.8](./09-ai-transformation.md#98-expansion--program-governance-and-the-value-realisation-office)).

**13 · Governance.** Classification completed at definition, not at launch. Audit trail written at decision time. Override log readable. Model inventory entry created. **Review standard** written and agreed with risk ([Section 03 §3.2](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture)) — including the line that a wrong *reliance* item is a system failure remediated centrally and does not attach to the reviewer.

**14 · Failure and recovery.** [Framework 11](./14-ai-failure-exit-recovery.md#1410-framework-11--the-ai-failure--recovery-plan) attached. Headline failure mode: **silently extracting the wrong limit or deductible.** Detection: daily sampled re-check against source, plus override clustering. **Target time-to-detection: <48 hours.** Degradation ladder tested to the manual-procedure rung.

**15 · Economics.** Benefit after all four corrections: **£0.6–0.9m year one** ([Section 01 §1.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide)). Cost side carries all ten lines including inference at 3× and **funded fallback capacity**. Capacity release presented as *redeploy or remove* — the client's decision, not ours.

**16 · Kill criteria — agreed now, in writing.** Override >40% after eight weeks live · adoption <40% at week 12 · gold-set score below threshold at any regression · cost per submission >£1.00 sustained. **Named decision-maker with authority to kill:** *[named sponsor]*. Review cadence: fortnightly to week 12.

---

**What makes this a PRD rather than a wish**, and the four things to check in any you are handed: fields 3, 5, 12 and 16. **The boundary, the below-threshold behaviour, the named Day-2 owner, and the pre-agreed kill criteria.** A spec missing any of those will produce a system that either cannot be signed off, fails silently, is abandoned at go-live, or cannot be stopped.

---

## 6.4 The AI-specific backlog

Items that do not exist in conventional software products, and that a PM must budget for or watch appear as surprises:

| Item | Why it is AI-specific |
|---|---|
| **Model selection** | A product decision (cost, latency, quality), not an infrastructure one |
| **Prompt optimisation and versioning** | Prompts are product logic; they need version control and review |
| **RAG quality** | Retrieval and generation are separately ownable and separately broken |
| **Evaluation datasets and gold sets** | Standing SME cost, not a one-off |
| **Guardrails** | Deterministic checks around a probabilistic core |
| **Human escalation** | A staffed path, with real capacity |
| **Model monitoring** | Drift, quality, fairness, cost |
| **Cost optimisation** | Inference is a variable cost that scales with success |
| **Fallback when the model is unavailable** | The path down, tested |

**The budgeting rule:** SME time for gold-set authoring and maintenance is the scarcest resource in the list and the most under-planned. Book it before the build starts, or the launch gate slips waiting for the thing that was supposed to open it.

---

## 6.5 Metrics — the three layers and the tree

| Layer | Metrics |
|---|---|
| **Business** | Revenue · loss ratio · expense ratio · combined ratio · retention · conversion · TAT · cost per transaction · productivity · underwriter capacity |
| **AI** | Accuracy · precision · recall · hallucination rate · groundedness · task completion · escalation rate · **human override rate** · latency · cost per inference |
| **Product** | Adoption · DAU/MAU · feature usage · satisfaction · workflow completion · time saved |

> **The register's correction, and it is the core PM skill: build a *tree*, not three lists.** Every AI metric traces to a product metric traces to a business metric, **with the arithmetic written down and every arrow either measured or explicitly flagged as an assumption.**

The worked tree is in [Section 01 §1.10](./01-insurance-economics.md#110-metrics--connecting-ai-output-to-the-combined-ratio). The habit to build: when a data scientist reports a model metric, the PM's next sentence is *"and which product metric does that move, and by how much?"* If nobody can answer, the model metric is not yet a product metric — and improving it may change nothing.

---

## 6.6 Expansion — AI UX & human-AI interaction design

*No source plan expanded this beyond the words "AI UX." Per the register it is **where AI products actually die — not in the model, in the interface between the model and the person who has to trust it.***

| Topic | The design question |
|---|---|
| **Confidence & uncertainty communication** | How do you show 78% confidence without either false comfort or paralysis? |
| **Explanation UI** | Explanation as a **link to source**, not a generated rationale |
| **Citation & provenance display** | The user reaches the underlying document in **one click** |
| **Review & correction interfaces** | The human's job is now reviewing — **design for fast rejection, not just approval** |
| **Escalation & handoff UX** | What the user sees when the system declines to answer |
| **Automation bias & trust calibration** | Over-trust is as dangerous as under-trust; **a rubber-stamp gate is a governance failure created by UX** |
| **Progressive disclosure of reasoning** | Streaming agent-by-agent progress beats an estimated timer |
| **Failure and fallback states** | What the screen shows when the model is unavailable |
| **Feedback capture in-workflow** | The mechanism that produces your next gold set |
| **Onboarding & expectation setting** | Most adoption failure is mis-set expectations in week one |

> ### The design principle
> **The interface must make the boundary visible.** If the user cannot tell which parts the model proposed and which the system decided, **they cannot exercise the oversight the governance framework claims they have.**

**Three concrete patterns worth copying:**

1. **Confidence as behaviour, not as a number.** Rather than displaying "78%," change what the interface *does*: high confidence pre-fills, medium confidence pre-fills and highlights, low confidence leaves blank and flags. Users act on affordances far more reliably than on percentages.
2. **Design for fast rejection.** If approving takes one click and rejecting takes six, you have designed a rubber stamp — and you will see it in the override rate. Make disagreement at least as cheap as agreement.
3. **Feedback capture as a first-class feature.** The override reason box is not administrative overhead; it is the labelled-data pipeline that produces your next gold set ([Section 04](./04-ai-evaluation-quality-assurance.md#433-the-override-log-as-an-evaluation-signal)). Design it in, or you will be paying SMEs to re-create data your users were already giving you.

---

## 6.7 Expansion — the AI product lifecycle & AI product ops

| Stage | What the PM owns |
|---|---|
| **Discovery** | Problem, persona, journey, opportunity size, data feasibility |
| **Definition** | Canvas, PRD, boundary, acceptance criteria, **gold-set design** |
| **Build** | Working with data science under uncertainty; scope that flexes on *quality*, not just time |
| **Launch gate** | Threshold met; guardrails live; escalation staffed; rollback ready |
| **Adoption** | Training, expectation setting, override monitoring, champion identification |
| **Monitoring** | Drift, cost, latency, override rate, escalation rate, **silent failure detection** |
| **Retraining / re-prompting** | Trigger conditions defined **in advance**, not improvised |
| **Change management** | What happens when the provider updates the model beneath you |
| **Retirement** | **The stage nobody plans** — and a maturity signal |

**AI product ops** — the standing activities: prompt and model version control · gold-set curation as a continuing activity · **SME time as a scarce, budgeted resource** · annotation and labelling operations · AI incident management and postmortems · runbooks for model outage · cost monitoring and alerting.

**On retirement:** the maturity model treats *a use case deliberately retired* as Level-3 evidence. Retiring a product is not failure; refusing to is. A PM who can say *"this no longer earns its running cost and here is the evidence"* is demonstrating the same discipline as [Section 02's](./02-ai-product-strategy.md#24-the-kill-list-as-a-deliverable) defended no.

---

## 6.8 Expansion — Day 2, the post-go-live operating picture

*The register consolidates this because the material is otherwise spread across five domains, and **Day 2 is where AI products actually live and die.***

### The twelve Day-2 questions

A competent AI PM can answer all twelve at any point after go-live:

| # | Question | Where the method lives |
|---|---|---|
| 1 | Is it still as good as it was at launch? | [Section 04](./04-ai-evaluation-quality-assurance.md) — gold-set regression, drift |
| 2 | Would we know if it silently degraded, **and how fast**? | Time-to-detection |
| 3 | Are people actually using it? | Adoption, workflow completion |
| 4 | Do they **trust** it — or rubber-stamp it? | [Section 03](./03-trust-adoption-fear-barrier.md) — override rate |
| 5 | Is it still delivering the value we claimed? | [Section 01](./01-insurance-economics.md) — metric tree |
| 6 | What is it costing now, at real volume? | Cost per transaction |
| 7 | Has the model changed underneath us? | Version pinning, provider change control |
| 8 | Has the world changed underneath us? | Data drift, guideline changes, new products, regulation |
| 9 | Can we still evidence oversight to a regulator? | Audit trail, override log, model inventory |
| 10 | If it broke now, what happens? | Degradation ladder, fallback capacity |
| 11 | Who owns the number twelve months on? | Benefits realisation |
| 12 | When do we retire it? | Lifecycle end |

### The four signals worth watching above all others

| Signal | Rising means | Falling means |
|---|---|---|
| **Override rate** | Trust eroding, or quality degrading — *investigate immediately* | Genuine improvement **or** rubber-stamping. **Ambiguous, and therefore never read alone** |
| **Escalation rate** | The model is meeting inputs it was not designed for | Coverage improving — or escalation paths being avoided |
| **Cost per transaction** | Volume, prompt bloat, retry storms, or a model change | Optimisation working |
| **Time-to-detection** | ***The meta-signal.*** If you cannot measure it, you are not running Day 2 — **you are hoping** |

### The cadence — established at launch, not after the first incident

Continuous automated eval in CI · a **weekly** metric review with a named owner · a **monthly** value review against the business case · a **quarterly** re-baseline and drift review · an **annual** *"should this still exist?"* decision.

> **The failure this section exists to prevent:** the product that launched successfully, was declared a win, and quietly stopped working four months later — with nobody watching, because the launch team had moved on and no one owned Day 2. **This is the single most common way insurance AI value evaporates, and it is entirely preventable by assigning ownership before launch rather than after.**

---

## 6.9 Expansion — working with data science under uncertainty

*The interpersonal core of the role, and absent from every source plan.*

| Situation | The move |
|---|---|
| **Writing requirements when the outcome is a distribution** | Specify the acceptable error profile and the below-threshold behaviour, not the accuracy |
| **Timeboxing research spikes** | Agree in advance what result would end the spike — in either direction |
| **Deciding when to stop tuning** | Tie quality to a **business threshold**, not a leaderboard. The question is "is this good enough for the decision it feeds?" not "can it be better?" |
| **Diagnosing the real problem** | Is it a **data** problem, a **model** problem, or a **product-framing** problem? Most "model problems" are one of the other two |
| **Negotiating scope** | In AI delivery, **quality is the variable that flexes**, not just time and scope. Say so explicitly at the start |
| **Translating metrics** | The metric tree is the tool; the PM owns the arrows |
| **Knowing when to stop** | The honest answer is sometimes *"this should not be an AI feature"* |

**The diagnostic that saves the most time:**

```mermaid
flowchart TD
    P["The output is wrong"] --> Q1{"Was the right<br/><b>evidence available</b><br/>to the model?"}
    Q1 -->|No| DATA["<b>DATA problem</b><br/>retrieval, source coverage,<br/>document quality"]
    Q1 -->|Yes| Q2{"Would a careful<br/><b>human</b> given the same<br/>inputs get it right?"}
    Q2 -->|No| FRAME["<b>PRODUCT-FRAMING problem</b><br/>the task is under-specified<br/>or genuinely ambiguous<br/><i>— tune nothing, respecify</i>"]
    Q2 -->|Yes| MODEL["<b>MODEL problem</b><br/>prompt, model choice,<br/>context construction"]

    style DATA fill:#1e3a5f,color:#fff
    style FRAME fill:#7c2d12,color:#fff
    style MODEL fill:#14532d,color:#fff
```

**Question 2 is the one PMs skip.** If a careful human with the same inputs could not reliably get it right, no amount of model work will — the task is ambiguous, and the fix is specification, not tuning. This is the same finding as [Section 04's](./04-ai-evaluation-quality-assurance.md#414-ground-truth-where-experts-disagree) inter-rater agreement study, reached from the delivery side.

---

## 6.10 Expansion — pricing, packaging & commercial design

Relevant whether you build internally or productise for a market.

| Topic | The AI-specific twist |
|---|---|
| **Pricing models** | Seat, usage, per-transaction, outcome-based |
| **Cost-to-serve** | **Inference is a variable cost** — margin does not automatically improve with scale |
| **Packaging** | Feature vs. product vs. platform capability |
| **Internal chargeback** | Cost attribution per use case — needs the model gateway |
| **The usage-pricing trap** | **Usage-based pricing on a variable-cost service can invert margin at scale.** The classic error: price per seat, incur cost per token, and watch your best customer become your least profitable |
| **Free tiers and pilots** | Pilot economics rarely resemble production economics |
| **Outcome-based pricing** | Shifts risk to you — and requires the evidence base from [Section 04](./04-ai-evaluation-quality-assurance.md) before you can safely accept it |

**The internal-product version of the same discipline:** if the AI product's cost scales with usage and its benefit accrues to a different budget line, adoption will be resisted by whoever holds the cost. Chargeback design is an adoption lever, not an accounting detail.

---

## 6.11 Expansion — build vs. buy vs. fine-tune vs. prompt

Two decisions that get conflated. **Separate them.**

### Decision A — build, buy or partner *(capability level)*

Covered in [Section 02 §2.5.6](./02-ai-product-strategy.md#256-build-vs-buy-vs-partner-at-enterprise-scale). The test is whether the capability is differentiating; the clause that decides the outcome five years out is **data rights**.

### Decision B — prompt, RAG, fine-tune or train *(technique level)*

| Approach | Use when | Cost | The trap |
|---|---|---|---|
| **Prompt** | The model already knows how; you need format and instruction | Lowest | Prompt sprawl without versioning |
| **RAG** | The knowledge is in documents that **change**, and answers must be **cited** | Medium | Tuning generation against a retrieval defect |
| **Fine-tune** | Format/tone/behaviour is stable and high-volume | Higher | Re-training on every knowledge change; **you cannot cite a fine-tune** |
| **Train** | Almost never, for an insurer | Highest | Confusing "our data is special" with "we need our own model" |

> **The insurance-decisive factor is usually citation, not accuracy.** Underwriting guidelines and policy wordings change, and an answer must be traceable to the clause it rests on. That is a RAG requirement, and it is why the RAG-vs-fine-tune question has a default answer in this industry — with fine-tuning reserved for stable *behaviour* rather than knowledge.

---

## Architecture — the reference product, with the boundary drawn through it

*An AI PM does not need to design this. **You need to be able to draw it on a whiteboard and point at the line**, because the line is what every governance conversation is actually about — and because a PM who cannot name the layers cannot tell whether a proposed change moves a decision across it.*

```mermaid
flowchart TB
    IN["<b>INPUT</b><br/>submission · FNOL · query<br/><i>document · form · call</i>"]

    subgraph PROB["⚠️ PROBABILISTIC — the model may propose"]
        direction TB
        C["<b>Context assembly</b><br/>retrieval · what goes in the window"]
        M["<b>Model call(s)</b><br/>extraction · summary · classification"]
        C --> M
    end

    subgraph DET["✅ DETERMINISTIC — only code decides"]
        direction TB
        V["<b>Schema validation</b><br/>+ repair or reject"]
        G["<b>Guardrails</b><br/>policy · PII · scope"]
        R["<b>Business rules</b><br/>appetite · limits · referral"]
        CIT["<b>Citation re-read</b><br/>source verified, not asserted"]
        V --> G --> R --> CIT
    end

    HU["<b>HUMAN REVIEW</b><br/>per the review standard:<br/>check · rely · escalate"]
    DEC["<b>THE DECISION</b><br/>written to the system of record"]

    subgraph EV["ALWAYS-ON"]
        direction LR
        AU["<b>Audit trail</b><br/><i>written at decision time</i>"]
        OV["<b>Override log</b>"]
        MO["<b>Monitoring</b>"]
    end

    IN --> PROB --> DET --> HU --> DEC
    DET -.->|"below threshold or<br/>out of appetite"| ESC["<b>Escalate</b><br/><i>staffed capacity</i>"]
    DEC --> EV

    style PROB fill:#78350f,color:#fff
    style DET fill:#14532d,color:#fff
    style DEC fill:#0f172a,color:#fff,stroke-width:3px
    style ESC fill:#7f1d1d,color:#fff
```

### The five things a PM should be able to say about this diagram

| # | The point | Why it matters in a room |
|---|---|---|
| **1** | **Everything after the model call is code.** The model's output is a *proposal* entering a deterministic pipeline | This is the sentence that answers *"what if it hallucinates?"* without hand-waving |
| **2** | **Business rules sit after guardrails, not inside the prompt.** Appetite and limits are not instructions to a model — they are conditions in code | An underwriting rule in a prompt is a rule that can be argued out of. In code it cannot |
| **3** | **Citation re-read is deterministic** — the source is fetched and checked, not attested to by the model | Catches the [compaction failure](./17-ai-product-craft-what-changed.md) regardless of cause |
| **4** | **The audit trail is written at decision time, not reconstructed** | A reconstructed trail is a narrative. Only a contemporaneous one is evidence |
| **5** | **The escalation path is a staffed capacity, not a queue** | [Gate C](./18-ai-product-process-documentation.md#gate-c--the-launch-gate) checks this specifically, and it is where launches actually fail |

### The three architectural choices a PM genuinely owns

**Not the frameworks or the model — these three, and they are product decisions wearing technical clothes:**

| Choice | The product question behind it | Gets it wrong by |
|---|---|---|
| **Where the boundary falls** | Which decisions does the human still make? | Drawing it to maximise automation rather than to match blast radius |
| **What the human sees** | Output alone, or output **with its evidence and confidence**? | Showing a confident answer with no way to check it — which manufactures [automation bias](./03-trust-adoption-fear-barrier.md#33-trust-engineering) |
| **What happens below threshold** | Escalate? Degrade? Return nothing? | Leaving it undefined — which is why [probabilistic acceptance criteria](#63-probabilistic-acceptance-criteria) require it as a third property |

> **The one-line version to carry into a governance meeting: *the model proposes, code disposes, and a named human is accountable for what leaves the building.*** Everything in the diagram is an elaboration of that sentence — and if a proposed change cannot be described in those terms, it is moving a decision across the line and needs the [boundary specification](./18-ai-product-process-documentation.md#182-the-documentation-set) updated and re-signed, not a ticket.

---

## 6.12 The boundary applied to product management

| Activity | Model may **propose** | Only humans may **decide** |
|---|---|---|
| Discovery synthesis | Cluster interview notes; surface themes | Which problem to solve |
| PRD drafting | Draft sections; generate edge cases and counter-examples | The acceptance criteria and thresholds |
| Gold-set design | Propose candidate cases; find uncovered patterns | **The correct answers** — an SME owns these |
| Prioritisation | Draft a first-pass ranking with reasoning | The ranking, and the kill |
| Launch gate | Assemble the evidence pack | **Go / no-go** |
| Incident response | Cluster, summarise, draft the notice | Severity, containment, notification |

**Generating edge cases and counter-examples is the highest-value model use in PM work**, and it is under-used. Ask for fifty ways the product could fail, then triage. It costs minutes and it consistently surfaces two or three you had not considered.

---

## 6.13 Failure modes

| # | Failure | Shows up as | Detection | Cost |
|---|---|---|---|---|
| 1 | **Accuracy without below-threshold behaviour** | Silently wrong on the residual | Read AC-3 — does it exist? | The safety property is absent; a confident wrong answer reaches a customer |
| 2 | **Metric lists, not a metric tree** | Model metric improves, nothing else moves | Ask which product metric it moves | Effort spent on a number nobody consumes |
| 3 | **Gold set deferred to "after MVP"** | Nothing to gate on at launch | Was SME time booked before the build? | The launch gate slips waiting for its own precondition |
| 4 | **Evidence-of-value field assumed** | "We'll measure cycle time" — untracked | Is it instrumented **today**? | Value unprovable at exactly the wrong moment |
| 5 | **Day 2 unowned** | Launched, declared a win, degraded in month four | Is there a named weekly owner? | **The most common way insurance AI value evaporates** |
| 6 | **UX creating the rubber stamp** | Approve is one click, reject is six | Compare the interaction cost of each | Governance failure caused by design |
| 7 | **Model problem that is a framing problem** | Months of tuning, no movement | Would a careful human get it right? | The whole tuning budget |
| 8 | **Scope negotiated on time only** | Quality quietly drops to hit a date | Was quality named as the flexing variable up front? | A launch gate that cannot be passed honestly |
| 9 | **Retirement unplanned** | Products accumulate; nobody switches anything off | Has anything ever been retired? | Running cost, and portfolio drag |

---

## 6.14 Consulting lens

**The engagement is [AI Product Definition & Build](../ai-product-strategy-consultant-strategy.md) (offer ③), 8–12 weeks, CUO/COO.** The deliverable is a PRD an engineering and data-science team can build from **and risk can sign off** — the second half is what makes it valuable.

**Diagnostic questions for an existing AI product team:**

1. *"Show me an acceptance criterion."* — does it have all three properties?
2. *"What happens below threshold?"* — the safety property
3. *"Who owns this on a Tuesday in eight months?"* — Day 2 ownership
4. *"How would you know if it silently degraded, and how fast?"* — time-to-detection
5. *"What would make you retire it?"*

### Three ranked options — a team with a working pilot and no path to production

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Write the PRD backwards from the launch gate** — define the four gate conditions, then the acceptance criteria, then the gold set, then the build | Reframes the work around what actually blocks go-live. Feels like going backwards; it is the shortest path |
| **2** | **Ship to shadow mode now**, and use the run to build the gold set and the evidence | Fastest to production-adjacent; costs nothing in safety; generates the data the gate needs |
| **3** | **Narrow scope until the blast radius is trivial**, ship, build precedent | Smallest value, fastest learning, strongest answer to the *being-wrong-in-a-new-way* fear |

---

## 6.15 Defense drills

### Drill 1 — the business sponsor

> *"The AI needs to be 100% accurate or we can't use it."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Your current process isn't, and we can measure that."** Run the inter-rater study: two seniors on the same 50 cases. Then design to the acceptable error profile with a below-threshold behaviour, so the residual is *flagged* rather than silent | Strongest — replaces an impossible standard with a measurable one, using their own people |
| **2** | **Move the boundary.** If this decision genuinely tolerates no error, the model does not make it — it prepares it, and a human decides. Most of the value survives | Concedes the frame, keeps the product; often the right answer for high-severity decisions |
| **3** | **Narrow to where 100% *is* achievable** — deterministic checks on figures and citations, model only on the reading | Smallest scope, highest certainty; a good first release |

### Drill 2 — the data scientist

> *"Give me two more weeks and I'll get accuracy from 91 to 94."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"What does 94 unlock that 91 doesn't?"** If no product metric or gate condition changes at 94, the tuning has no business case. If the launch gate is 93, that is a different conversation and the answer is yes | Correct in almost every case; makes the threshold, not the leaderboard, the arbiter |
| **2** | **Spend the two weeks on the below-threshold behaviour instead.** Better handling of the wrong 9% usually beats shrinking it to 6% | Frequently the higher-value trade, and rarely proposed |
| **3** | **Timebox it with a stated stopping rule** agreed in advance, in both directions | Preserves goodwill; prevents open-ended tuning |

### Drill 3 — the CRO at the launch gate

> *"What happens when it's wrong?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **Walk the four gate conditions and the degradation ladder.** Name the blast radius, the detection time, and who is accountable ([Section 03](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture)). **Lead with time-to-detection, not accuracy** | The answer a CRO is actually asking for |
| **2** | **Show the below-threshold behaviour.** It doesn't fail silently — it declines, flags and routes, and here is the evidence that the decline path works | Concrete and demonstrable |
| **3** | **Show the incident-to-gold-set loop.** Every failure becomes a permanent regression test, so this class of error cannot recur | Demonstrates the system improves under failure — the strongest possible governance story |

---

## Exit checklist — Section 06

- [ ] I can map the seven personas and mark a journey propose/decide. **(L2/L3)**
- [ ] I can complete all 15 canvas fields, including evidence-of-value with real instrumentation. **(L3)**
- [ ] I can write acceptance criteria with all three properties. **(L3/L4)**
- [ ] I can explain why below-threshold behaviour matters more than the threshold. **(L4)**
- [ ] I can build a metric tree and flag every unmeasured arrow. **(L3/L4)**
- [ ] I can design a review interface where rejection is as cheap as approval. **(L3)**
- [ ] I can answer all twelve Day-2 questions for a product I own. **(L4)**
- [ ] I can distinguish a data problem from a model problem from a framing problem. **(L3/L4)**
- [ ] I can choose between prompt, RAG and fine-tune on citation grounds. **(L3)**
- [ ] **I can take an AI product from problem to production: canvas, PRD, probabilistic acceptance criteria, gold set, launch gate, adoption plan. (L4 — the stopping condition)**

---

## 6.16 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | Probabilistic acceptance criteria need threshold + citation + below-threshold behaviour | Practice, from this repo's built systems | Evidenced by UC4 rule citations and UC5 guardrails, not by an external source |
| 2 | Streaming agent-by-agent progress vs. an estimated timer | **Verified — repo** | UC4's workbench streams real backend state |
| 3 | Citation re-read from source before display | **Verified — repo** | UC4 rule citations parse the real guidelines; UC5 re-reads cited cells |
| 4 | Day-2 ownership gap as the most common way value evaporates | **Position** — the register's, and this guide's | Argue as a position, not a statistic |
| 5 | Automation bias; interface-created rubber-stamping | B — general human-factors literature | Not insurance-specific |

---

## 6.17 Further reading

| Where | What it adds |
|---|---|
| [Master roadmap §4.2](../insurance-ai-master-roadmap.md) | The register entry, including all six expansions |
| [Framework 2 — AI Product Canvas](../insurance-ai-product-strategy-program/frameworks.md#framework-2--ai-product-canvas) | The runnable canvas |
| [Section 04 — Evaluation](./04-ai-evaluation-quality-assurance.md) | Gold sets and the launch gate |
| [Section 03 — Trust & the Fear Barrier](./03-trust-adoption-fear-barrier.md) | Adoption, override rate, the accountability architecture |
| [Section 05 — Process & Decision Intelligence](./05-process-decision-intelligence.md) | The instrumentation the canvas assumes |
| [Module 20 — AI Product Management](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-20-ai-product-management.md) | The reference-library treatment |
| [`skills/insurance-ai-workbench/`](../../skills/insurance-ai-workbench/SKILL.md) | The build method: build order, deterministic/LLM split, citation patterns |

---

*Nothing here is legal, regulatory or actuarial advice.*

→ Next: **[Section 07 — Second-Order Effects & Contrarian Strategy](./07-second-order-effects.md)**
← Back to **[Learning Guide home](./README.md)**
