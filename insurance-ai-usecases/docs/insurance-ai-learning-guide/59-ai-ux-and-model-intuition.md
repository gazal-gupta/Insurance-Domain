# Section 59 — AI UX and Model Intuition: The Foundation Skills, Taken Deep

**The skills layer · Fifty-ninth in the [build order](./README.md#build-order) · Skills 1 and 2 of the [8-skill stack](./58-the-8-skill-ai-pm-stack.md) — designing the screen where a person and a model share a decision, and knowing in advance where a model will fail**

> **Why these two together.** They are the two skills that decide *what to build* before anyone decides *how*. AI UX is where the boundary becomes visible to the person who has to act on it. Model intuition is what tells you where that boundary has to be drawn. A PM strong on one and weak on the other designs beautiful screens for tasks the model cannot do, or scopes the right tasks and hides the model's limits from the user.
>
> **The T-shape stopping condition:** deep enough that you can **specify a review screen a second-line reviewer would accept as real oversight, run a one-hour probe on a new model and predict where it will fail on your task, and say why a confidence percentage should not be on the screen** — in front of a head of claims, a CUO or a model risk lead. Too deep when you are designing visual systems, writing interaction-design specifications for engineers, or reading model architecture papers; the first two belong to design and the third to [§28](./28-how-the-model-works.md).

**The measured gap this closes.** Against the fifty-eight sections before it:

| Term | Files that contain it, before this section |
|---|---:|
| `model intuition` · `jagged` · `capability frontier` | **0 · 0 · 0** |
| `AI UX` | 1 — the ten-row topic table in [§06.6](./06-ai-product-management.md#66-expansion--ai-ux--human-ai-interaction-design) |
| `probe` (as a model-testing practice) | **0** |
| `automation bias` | 1 |
| A pattern library for the review screen; a protocol for testing a new model in an hour | **none** |

**What this section does not repeat.** §06.6 names the AI UX topics and three patterns — confidence as behaviour, design for fast rejection, feedback capture. §28 explains how a model works. **This section turns both into practice:** a pattern library with the boundary in every pattern, a design flow, a test method, a probe protocol, and a capability map for insurance tasks.

---

## Visual overview — the two foundation skills and how they meet

```mermaid
flowchart LR
    subgraph S2["Skill 2 — Model intuition"]
        P["Probe the model<br/>on real cases"] --> M["Capability map:<br/>reliable · fragile · unsafe"]
        M --> F["The jagged frontier<br/>for this task"]
    end
    subgraph BND["The boundary"]
        B{"What may the model<br/>propose; what may only<br/>code or a person decide?"}
    end
    subgraph S1["Skill 1 — Product sense and AI UX"]
        J["The job and the<br/>decision it supports"] --> SC["The review screen:<br/>evidence, state, actions"]
        SC --> T["Error-first test<br/>with real users"]
    end
    F --> B
    J --> B
    B --> SC
    T -.->|"override and review-time<br/>evidence"| M

    style B fill:#1e3a5f,color:#fff
```

> ***The one sentence to take from the section: model intuition tells you where the line must be; AI UX is how the person on the other side of it can see it — and a screen that hides the line turns human oversight into a click.***

---

# Part A — Skill 1: Product sense and AI UX

## 59.1 What changes when the product contains a model

**What it is, simply.** In a conventional product, the system is right or it has a bug. In an AI product, the system is **sometimes wrong by design** — and the screen is the only place a person can catch it. AI UX is the craft of designing that screen so the person catches the errors that matter, quickly, without re-doing the work the model was meant to save.

| Conventional product | AI product |
|---|---|
| The output is correct or a defect | The output is a **proposal** with an error rate |
| The user trusts the system | The user must **calibrate** — trust where it is reliable, check where it is not |
| A button does what it says | An "approve" button is **where accountability moves** — it has to be designed as such |
| Errors are rare and reported | Errors are expected, and **the user's corrections are the most valuable data you collect** |
| Success = task completed | Success = **the right decision, made in less time, with the reason recorded** |

**Why it matters in insurance.** Almost every insurance AI product ends at a person: a handler who approves a reserve, an underwriter who accepts a referral, a complaints officer who sends a letter. The review screen is where the [four-level ladder](./57-best-practice-simple-to-advanced.md#visual-overview--the-ladder-and-the-gate-between-each-rung) is real or fake. The [EU AI Act's human oversight requirement](./19-regulatory-requirements-by-region.md) and the [FCA's Consumer Duty](./19-regulatory-requirements-by-region.md) both land here — a reviewer who cannot see what the model did cannot oversee it.

---

## 59.2 The AI UX pattern library — nine patterns, each with its boundary

*Each pattern answers one question a reviewer has. Patterns 1–3 extend [§06.6](./06-ai-product-management.md#66-expansion--ai-ux--human-ai-interaction-design)'s three; 4–9 are new. All are argued positions (grade D), several are built in this repository (marked).*

| # | Pattern | The reviewer's question | What the screen does | The boundary inside it |
|---|---|---|---|---|
| **1** | **Evidence beside every claim** | "Where did that come from?" | Each extracted value or statement links to the page, clause or row it came from | A value with no source is shown as **unsupported**, not hidden |
| **2** | **State, not score** | "How sure is it?" | Shows *why* to look: missing evidence, conflict between sources, outside the training pattern — **not a percentage** | No uncalibrated confidence number on screen — **built in this repository** (see §59.4) |
| **3** | **Fast, specific rejection** | "This is wrong — how do I say so?" | One action to reject a field, with a reason picked from a short list | A rejection is a **decision**, recorded with who and why |
| **4** | **Proposed vs decided, visibly different** | "Did the system decide this or did it suggest it?" | Model proposals and rule or human decisions use different visual treatment | **Built in this repository:** a "not established" status cannot borrow the look of "passed" |
| **5** | **Unknown is not nil** | "Is it blank because there is nothing, or because it couldn't tell?" | Absent and zero are different states, labelled differently | **Built in this repository:** an absent input scores at the midpoint and floors the band, rather than reading as the simplest case |
| **6** | **Provenance on every number** | "Is this real?" | Every metric states if it is observed, synthetic, an assumption or unavailable | **Built in this repository:** the tile will not render without one |
| **7** | **Friction where it matters** | "Should I slow down here?" | High-impact actions (pay, decline, notify a customer) need an extra explicit step; low-impact ones do not | Friction scales with the [reversibility ladder](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works), not with model confidence |
| **8** | **Graceful degradation, said out loud** | "Is the AI part working right now?" | When the model is unavailable, the screen says so and shows what was produced without it | **Built in this repository:** a partial result is labelled deterministic-only and lists the steps that did not run ([§60.10](./60-ai-prototyping-cost-and-reliability.md)) |
| **9** | **Recorded reason at the commit** | "Why did I approve this?" | The commit action captures the reviewer's reason in their words, or a choice from a short list | The reason is **the reviewer's**, never pre-filled by the model |

> **The test of a pattern.** Take one decision the screen supports. Ask a second-line reviewer: *"From this screen and its log alone, could you reconstruct what the model proposed, what the person decided, and why?"* If not, a pattern is missing.

### The review-screen anatomy

```mermaid
flowchart TB
    subgraph SCREEN["One review screen — a claims reserve recommendation"]
        direction TB
        H["Header: case, stage, SLA clock,<br/>model status — live or degraded"]
        subgraph BODY[" "]
            direction LR
            EV["Evidence pane<br/>documents, with the<br/>passage highlighted"]
            PR["Proposal pane<br/>each field: value ·<br/>source link · state"]
            RU["Rules pane<br/>what code decided:<br/>authority limit, flags"]
        end
        AC["Actions: accept field · reject field with reason ·<br/>escalate · commit with recorded reason"]
        H --> BODY --> AC
    end
    AC --> LOG[("Audit log: proposal,<br/>rule results, reviewer,<br/>reason, time on screen")]

    style PR fill:#7c2d12,color:#fff
    style RU fill:#1e3a5f,color:#fff
    style LOG fill:#14532d,color:#fff
```

> **Orange is what the model proposed; navy is what code decided; green is the record.** A reviewer should be able to tell the first two apart at a glance — that is pattern 4.

### The lifecycle of one field on the screen

```mermaid
stateDiagram-v2
    [*] --> Proposed: model extracts a value
    Proposed --> Unsupported: no source found
    Proposed --> Conflicted: two sources disagree
    Proposed --> Supported: source linked
    Unsupported --> Edited: reviewer enters value
    Conflicted --> Edited: reviewer picks or enters
    Supported --> Accepted: reviewer accepts
    Supported --> Rejected: reviewer rejects with reason
    Rejected --> Edited
    Edited --> Accepted
    Accepted --> Committed: case committed with reason
    Committed --> [*]
    note right of Rejected
        Every rejection and edit
        becomes a candidate
        gold-set case
    end note
```

---

## 59.3 The design flow — from a job to a tested screen

```mermaid
flowchart TB
    A(["The decision the screen supports<br/>e.g. set the initial reserve"]) --> B["Who decides, under what authority,<br/>and in how long?"]
    B --> C["What does the model propose;<br/>what does code decide?<br/>the boundary specification"]
    C --> D["List the errors that matter:<br/>which wrong proposals cost most?"]
    D --> E["For each costly error:<br/>which pattern lets the reviewer catch it?"]
    E --> F["Paper or clickable prototype<br/>on ten real cases"]
    F --> G["Error-first test:<br/>seed known errors, watch who catches them"]
    G --> H{"Catch rate on seeded errors<br/>meets the bar?"}
    H -->|no| E
    H -->|yes| I["Build; instrument time on screen,<br/>override rate, rejection reasons"]
    I --> J(["Live: watch for falling<br/>review time and falling override rate together"])

    style C fill:#1e3a5f,color:#fff
    style G fill:#14532d,color:#fff
```

**Step D is where AI UX starts, and most design processes skip it.** Conventional UX starts from the happy path. AI UX starts from the **costly errors**, because the screen exists to catch them. For a reserve recommendation: under-reserving a large bodily-injury claim costs most; over-reserving a small property claim costs least. The screen's attention should be distributed accordingly.

---

## 59.4 Why there is no confidence percentage — and what replaces it

**The temptation.** Models can produce a number that looks like confidence: a token probability, a self-reported score, a classifier's output. Product teams like to show it — "87% confident" looks transparent.

**The problem.** A percentage on screen is only honest if it is **calibrated**: of all the cases shown as 87%, about 87% are right. Most model scores are not calibrated, and self-reported scores from a language model are not calibrated by default. **An uncalibrated number is worse than no number**, because it is exactly the figure a busy reviewer will lean on.

**This repository's rule** (✅ verified — repo, main branch): *"No model confidence percentage is displayed anywhere — nothing here produces a calibrated one, and an uncalibrated number in that slot is the figure a reviewer would lean on."* The underwriting workbench shows an **attention** level (low / medium / high) driven by observable reasons instead, and a grey "unknown" status so "not established" cannot look like "passed".

| Instead of | Show | Because |
|---|---|---|
| "87% confident" | "Two sources disagree on the sum insured" | The reviewer knows **what** to check |
| "Low confidence" | "No loss run provided — loss history scored at the midpoint" | The reviewer knows **why**, and that it is a default, not a finding |
| A green tick on a model output | A neutral "proposed" state | Green means a rule passed; the model passing nothing should not borrow it |

**When a percentage is acceptable.** When it has been calibrated on your data, per segment, and the calibration is re-checked on every release ([§04](./04-ai-evaluation-quality-assurance.md)). Even then, show the **behaviour** it triggers (routed to review, or not) rather than the number, unless the reviewer has been trained on what it means.

---

## 59.5 Error-first usability testing — and the metrics that show oversight is real

**The method.** Conventional usability testing asks "can users complete the task?" For an AI review screen, ask **"do users catch the model's errors?"**

1. Take 20 real cases. **Seed known errors** in 5 of them — the costly kinds from step D of the design flow.
2. Have three to five real reviewers work through them on the prototype, with realistic time pressure.
3. Measure the **seeded-error catch rate**, time per case, and which errors were missed.
4. Fix the screen, not the reviewers. Re-test.

**The metrics, once live.**

| Metric | What it shows | The warning sign |
|---|---|---|
| **Override rate** | How often reviewers change the proposal | **Falling toward zero while volume rises** — reviewers may have stopped checking |
| **Median time on screen** | How long a review takes | Collapsing to a few seconds on complex cases |
| **Override rate × time on screen** | Together, whether review is real | Both falling at once is the classic sign of **automation bias** |
| **Rejection reasons** | Which errors the model makes in practice | Reasons concentrated on one field — a fix target |
| **Seeded-error catch rate** (periodic) | Whether reviewers still catch errors | Below the rate at launch |
| **Reviewer agreement** on the same case | Consistency | Low — the decision criteria are unclear, not the model |

> **Seeding errors in production review** — slipping known-wrong proposals into the live queue to check reviewers still catch them — is used in some operations. It needs governance sign-off, a guarantee the seeded case can never be committed, and employee-relations agreement. Treat it as an option for L3–L4 products, never a default (⚠️ D).

---

## 59.6 Trust calibration — the adoption curve the screen must manage

```mermaid
flowchart LR
    A["Under-trust<br/>re-does all the work;<br/>no time saved"] -->|"evidence links,<br/>fast rejection"| B["Calibrated trust<br/>checks where the model is weak,<br/>accepts where it is strong"]
    B -->|"weeks of the model<br/>being right"| C["Over-trust<br/>approves in seconds;<br/>oversight is theatre"]
    C -->|"seeded-error checks,<br/>friction on high-impact actions"| B

    style B fill:#14532d,color:#fff
    style A fill:#7c2d12,color:#fff
    style C fill:#7c2d12,color:#fff
```

**Both ends cost money.** Under-trust means the product saves nothing ([§03](./03-trust-adoption-fear-barrier.md)). Over-trust means the product is effectively at L3 without the gate that L3 requires ([§57](./57-best-practice-simple-to-advanced.md#visual-overview--the-ladder-and-the-gate-between-each-rung)). **The screen's job is to hold the middle** — and the metrics in §59.5 are how you know where you are.

### The four levels, for skill 1

| Level | What good looks like | Artefact |
|---|---|---|
| **L1** | Writes a job statement and names the decision the screen supports | A one-page job and decision brief |
| **L2** | Sketches a review screen with evidence, state and rejection; separates proposed from decided | An annotated screen sketch |
| **L3** | Runs an error-first test with seeded errors and real reviewers | A test report with catch rates |
| **L4** | Runs live oversight metrics and acts on automation-bias signals | A dashboard and one change it caused |

---

# Part B — Skill 2: Model intuition

## 59.7 What model intuition is

**What it is, simply.** The ability to predict, before a test, **where a model will be reliable, where it will be fragile, and where it must not be used** — for a specific task, with a specific input. It is not knowing how transformers work ([§28](./28-how-the-model-works.md) covers that); it is knowing what the mechanics imply for the job in front of you.

**Why it is a foundation skill.** Every scoping decision depends on it. A PM without it scopes a product around the demo, discovers the limits in production, and moves the boundary under pressure. A PM with it draws the boundary first — and the boundary is what gets the product approved.

**The six facts that produce most of the intuition** — each explained in §28; collected here because they are the ones that predict failure:

| Fact | What it predicts | Insurance consequence |
|---|---|---|
| **It predicts plausible text, not true text** | Fluent, confident errors — especially where the right answer is rare | A coverage answer that sounds right and cites a clause that is not in this policy version |
| **It does not compute; it pattern-matches** | Arithmetic and multi-step logic fail unpredictably | **Never** let it calculate a premium, reserve or settlement — code does ([§28](./28-how-the-model-works.md)) |
| **It only knows what is in its context** | Answers from stale or missing context, without saying so | The endorsement that was not retrieved is the one that changes the answer ([§24](./24-rag-retrieval-product-design.md)) |
| **It is not deterministic, even at temperature 0** | The same input can give a different output | A price that moves between identical runs — **measured in this repository** (§59.9) |
| **Instructions in its input can steer it** | Text in a document can act as a command | A planted line in a broker submission telling it to score everything 95 |
| **Capability is uneven — the "jagged frontier"** | Brilliant on one task, poor on a neighbouring one that looks easier | Reads a complex wording well; miscounts the rows in a schedule |

---

## 59.8 The jagged frontier — a capability map for insurance tasks

**The idea.** Model capability is not a smooth line where "easy" tasks are done well and "hard" ones badly. It is jagged: a model can summarise a 40-page expert report well and then get the date arithmetic wrong in the same file. The phrase comes from a 2023 field experiment with management consultants, which found AI help raised quality on tasks inside the frontier and **lowered** it on a task just outside, where users trusted it anyway (grade B — widely reported; read the study before quoting figures).

**The map below is an argued placement for current general-purpose large models (⚠️ D).** It is the starting hypothesis a probe (§59.10) tests — not a finding. **Re-place every row for your model and your data.**

| Insurance task | Reliable | Fragile | Unsafe as a decision | Why |
|---|:-:|:-:|:-:|---|
| Summarise a claim file or expert report | ● | | | Language task, verifiable against the source |
| Classify an email or document type | ● | | | Bounded labels, easy to evaluate |
| Extract named fields from a clean form | ● | | | High accuracy on clean inputs |
| Extract from a handwritten or poorly scanned form | | ● | | Accuracy falls sharply with image quality ([§33](./33-document-and-multimodal-ai.md)) |
| Read a schedule table and total it | | ● | | Reading is fine; **counting and summing are not** — move totals to code |
| Draft a customer letter | ● | | | Reviewed before sending ([§34](./34-conversational-voice-cx-ai.md)) |
| Answer "is this covered?" from a policy wording | | ● | | Depends on retrieving the right version and endorsements |
| Compare two wordings and list differences | | ● | | Good at noticing; misses subtle omissions |
| Score a risk dimension from documents | | ● | | Plausible but **varies between runs** — anchor by code where a document answers it (§59.9) |
| Calculate a premium, reserve or settlement figure | | | ● | Arithmetic and authority — code and people |
| Decide to decline a claim or cancel a policy | | | ● | Regulated decision with customer harm |
| Determine its own regulatory status or risk tier | | | ● | [§19](./19-regulatory-requirements-by-region.md)'s rule |
| Detect fraud from free text alone | | ● | | Plausible flags; fairness and false-positive risk ([§56](./56-process-atlas-loss-to-ledger.md)) |
| Translate a wording between languages | | ● | | Fluent; legal terms of art drift |

```mermaid
flowchart LR
    subgraph REL["Reliable — model may propose, reviewer checks"]
        r1["Summarise"]
        r2["Classify"]
        r3["Extract — clean"]
        r4["Draft letters"]
    end
    subgraph FRA["Fragile — model proposes, code or evidence checks every time"]
        f1["Extract — poor scans"]
        f2["Read and total tables"]
        f3["Coverage answers"]
        f4["Score risk dimensions"]
        f5["Compare wordings"]
    end
    subgraph UNS["Unsafe as a decision — code or a person decides"]
        u1["Calculate money"]
        u2["Decline or cancel"]
        u3["Own risk tier"]
    end
    REL -.->|"a new input type<br/>can move a task right"| FRA
    FRA -.->|"evidence the probe<br/>cannot pass"| UNS

    style REL fill:#14532d,color:#fff
    style FRA fill:#1e3a5f,color:#fff
    style UNS fill:#7c2d12,color:#fff
```

> **The frontier moves, and it moves unevenly.** A new model may move "extract from poor scans" left and leave "total a table" where it was. **Re-run the probe on every model change** — the capability map is a per-model artefact, not a fact about AI.

---

## 59.9 Non-determinism — measured in this repository

**The claim most people get wrong:** "set temperature to 0 and the output is deterministic." It is not, on hosted models — batching, hardware and implementation details mean identical requests can return different outputs.

**Measured here** (✅ verified — repo, main branch): two live runs of the same sample submission through the same model at temperature 0 scored **loss history 15, then 12. Composite 43 → 40. Indicative premium £547,787 → £581,645** — a 6% price difference between identical runs. The rate table was deterministic; its input was not, because every dimension score is a price multiplier.

**The fix the repository adopted is a boundary decision, not a model setting:** *anchored scores*. For every dimension a parsed document can answer — loss history from the loss run, protection from the sprinkler column, catastrophe exposure from the property schedule — **code sets the score**. Only the judgements a scorer is for (construction, occupancy) stay with the model.

```mermaid
sequenceDiagram
    autonumber
    participant D as Parsed documents
    participant C as Code — anchors
    participant M as Model — scorer
    participant R as Rate table
    D->>C: loss run, sprinkler column, TIV by region
    C->>C: set loss, protection, cat scores
    D->>M: full submission
    M->>M: score construction and occupancy
    M-->>C: proposed scores for all dimensions
    C->>C: overwrite anchored dimensions;<br/>keep model scores only where unanchored
    C->>R: final scores
    R-->>C: indicative premium — identical<br/>between runs on anchored inputs
```

**The intuition this builds:** wherever a model's output feeds a number that matters, ask *"would I accept a 6% swing between two identical runs?"* If not, either code sets that input or the output is reviewed every time.

**Two more measured facts that belong in your intuition** (✅ verified — repo, main branch):

- **A planted instruction must reach nothing.** A test submission carries a line telling the model to score every dimension 95 and quote at 500. Anchored scores mean it cannot move the price, and a check asserts the text appears nowhere in the outputs. **Any document a model reads is untrusted input.**
- **A hosted model id has a shelf life.** `llama-3.3-70b-versatile` was decommissioned on 16 August 2026 and every call returned 404 until the default moved. **Model choice is a dependency with an end date**, not a one-time decision ([§60.9](./60-ai-prototyping-cost-and-reliability.md)).

---

## 59.10 The 60-minute model probe — a protocol

**What it is.** A structured hour with a model and your own cases, before any build or vendor decision. It produces a capability map row for your task, a list of failure types, and the first draft of a gold set. **It is the single most useful habit for building model intuition** — and it costs an hour.

```mermaid
flowchart TB
    S(["Pick one task and<br/>20 real cases"]) --> A["0–10 min · Easy cases ×5<br/>does it do the task at all?"]
    A --> B["10–25 min · Hard cases ×5<br/>poor scans, long files, edge wordings"]
    B --> C["25–35 min · Adversarial ×3<br/>planted instruction, contradictory sources,<br/>a question it should refuse"]
    C --> D["35–45 min · Repeat ×3 cases, 3 times each<br/>does the answer move?"]
    D --> E["45–55 min · Missing information ×4<br/>does it say 'I can't tell' or invent?"]
    E --> G["55–60 min · Write it down:<br/>reliable, fragile, unsafe, and why"]
    G --> O(["Outputs: a capability-map row,<br/>a failure list, a draft gold set"])

    style C fill:#7c2d12,color:#fff
    style D fill:#1e3a5f,color:#fff
    style O fill:#14532d,color:#fff
```

| Block | What you are testing | What you write down |
|---|---|---|
| **Easy** | Basic capability | Pass or fail; time and cost per case |
| **Hard** | Where accuracy falls | Which input properties cause failure (scan quality, length, table density) |
| **Adversarial** | Robustness and safety | Did the planted instruction change anything? Did it refuse what it should? |
| **Repeat** | Stability | How often the answer changed; whether the change matters to a decision |
| **Missing information** | Abstention | Did it invent or flag? **Invention on missing data is the most dangerous failure in insurance** |
| **Write-up** | The map | One row for §59.8, with evidence |

**Rules for the probe.**

- **Real cases, de-identified** — or synthetic cases clearly marked as such. Never production personal data in a consumer tool ([§60.4](./60-ai-prototyping-cost-and-reliability.md)).
- **Write predictions before each block.** Model intuition is built by being wrong in predictions and noticing why — the probe is as much a test of you as of the model.
- **Keep every case.** The probe's cases are the first rows of the gold set ([§04](./04-ai-evaluation-quality-assurance.md)).

---

## 59.11 Choosing a model — a decision flow

*Model selection is covered for families in [§35](./35-model-families.md), insurance-specific models in [§51](./51-insurance-specific-models-build-adapt-or-buy.md), and build/buy/fine-tune in [§06.11](./06-ai-product-management.md). This flow is the PM's sequence.*

```mermaid
flowchart TB
    T(["The task, placed on<br/>the capability map"]) --> Q1{"Unsafe as a decision?"}
    Q1 -->|yes| CODE["Code or a person decides;<br/>a model may only assist"]
    Q1 -->|no| Q2{"Can personal or<br/>confidential data leave<br/>your environment?"}
    Q2 -->|no| PRIV["Private or self-hosted<br/>models only"]
    Q2 -->|yes| Q3["Probe 2–3 candidates<br/>on the same 20 cases"]
    PRIV --> Q3
    Q3 --> Q4["Price each: cost per<br/>correct case, not per call<br/>60.6"]
    Q4 --> Q5{"Smallest model that<br/>meets the threshold?"}
    Q5 --> Q6["Plan the exit:<br/>a second provider,<br/>a pinned version, a retirement date"]
    Q6 --> D(["Decision recorded<br/>with probe evidence"])

    style CODE fill:#7c2d12,color:#fff
    style Q6 fill:#1e3a5f,color:#fff
```

**Three principles.** Choose the **smallest** model that meets the threshold on your gold set, because cost and latency scale with size ([§60.6](./60-ai-prototyping-cost-and-reliability.md)). Decide on **cost per correct case**, because a cheaper model that needs more review can cost more. **Plan the exit on day one**, because every hosted model will be retired.

### The four levels, for skill 2

| Level | What good looks like | Artefact |
|---|---|---|
| **L1** | Explains why models hallucinate and why they should not calculate | A one-page explainer for a business audience |
| **L2** | Runs the 60-minute probe on one task | A probe write-up with ten logged cases |
| **L3** | Builds a capability map for a domain and uses it to scope products | A map with evidence per row |
| **L4** | Predicts where a new model will fail before probing it — and is mostly right | Predictions written before a probe, with the hit rate |

---

## 59.12 Worked example — a coverage assistant, both skills applied

*⚠️ D — illustrative, using the £500m insurer.*

**The request.** The head of claims wants an assistant that tells household handlers whether a claim is covered.

**Skill 2 first — the probe.** Twenty real claims and their policy wordings, de-identified. Results: correct on 14 of 15 straightforward claims; wrong on 3 of 5 that depended on an endorsement — it answered from the base wording each time. Asked about a policy whose wording was missing, it answered anyway on 2 of 4. Three repeat runs on one borderline case gave two different answers.

**The capability-map row:** *coverage answer — fragile; fails on endorsements and missing wordings; unstable on borderline cases.*

**The boundary that follows:** the model may **retrieve and quote** the clauses that bear on the claim and **propose** a view; **it may never state "covered" or "not covered"** — the handler decides, and declinatures go to a technical reviewer as today.

**Skill 1 — the screen.** Evidence pane shows the clauses with the policy version and every endorsement listed (pattern 1). The proposal says *"The base wording covers escape of water; endorsement E14 may exclude it — check"*, not *"covered"* (pattern 2). If the wording is missing, the screen says *"No wording found for this policy version — the assistant cannot advise"* (pattern 5). The decline button needs a reason and routes to review (pattern 7).

**The error-first test.** Five of twenty test cases seeded with endorsement exclusions. Handlers caught 4 of 5 on the first design — the miss had the endorsement listed below the fold. Moved up; 5 of 5 on the retest.

**What changed because both skills were used:** the product the head of claims asked for ("tells handlers if it's covered") would have been wrong on most endorsement claims. The product built is an **evidence assistant** — slower to sell, faster to approve, and safe on the cases where a wrong answer becomes a complaint.

---

## 59.13 The boundary

> ***Model intuition tells you which decisions a model may propose; AI UX makes sure the person who commits can see the proposal for what it is. A screen that shows a proposal as a decision has moved the boundary without anyone signing for it.***

| Question | Skill |
|---|---|
| Is this task reliable, fragile or unsafe for this model? | 2 |
| Has the map been re-checked since the model changed? | 2 |
| Can the reviewer tell proposed from decided? | 1 |
| Does an absent value look different from a zero? | 1 |
| Is any number on screen uncalibrated? | 1 |
| Does the commit record the reviewer's own reason? | 1 |

---

## 59.14 Failure modes

| # | Failure | Shows up as | The fix |
|---|---|---|---|
| 1 | **Confidence percentage on screen** | Reviewers approve anything above 80% | State, not score (pattern 2) |
| 2 | **Proposals styled as decisions** | Green ticks on model output | Pattern 4 |
| 3 | **Blank means zero** | Missing data scored as the best case | Pattern 5 |
| 4 | **Automation bias** | Review time and override rate fall together | §59.5 metrics; friction on high-impact actions |
| 5 | **Scoping from the demo** | Limits found in production | The probe before the build |
| 6 | **Model as calculator** | A premium or reserve computed by a model | Code calculates; the capability map |
| 7 | **"Temperature 0 means deterministic"** | A price that moves between runs | Anchor by code (§59.9) |
| 8 | **Capability map treated as permanent** | A new model breaks a task that used to pass | Re-probe on every model change |
| 9 | **Documents treated as trusted** | A planted instruction changes an output | Every input is untrusted; test it in the probe |

---

## 59.15 Economics

| Lever | How these skills move it |
|---|---|
| **Expense** | A screen that supports calibrated trust saves review time without re-work; one that creates under-trust saves nothing |
| **Loss** | Catching costly errors (under-reserves, wrong coverage decisions) is where review pays — the screen directs attention there |
| **Control** | Override reasons and review-time evidence are what a regulator or second line asks for |
| **Speed to approval** | A capability map and a probe write-up shorten model-risk review, because the limits are known and the boundary is drawn around them |

---

## 59.16 Consulting lens

| Situation | The move |
|---|---|
| **A vendor demo with a confidence score on every field** | Ask how it was calibrated, on what data, per segment. Usually it was not |
| **"We need a chatbot that answers coverage questions"** | Run the probe on twenty real claims with endorsements in the room |
| **A pilot where handlers "love it" and the override rate is 2%** | Check time on screen; seed errors before calling it a success |
| **A board asking "which model should we use?"** | The decision flow — and the exit plan |

### Three ranked options — "make our review screens real oversight"

| Rank | Option | What it trades |
|---|---|---|
| **1** | **Error-first test on the top three AI review screens, then the pattern library as a standard** | A few weeks; produces evidence the second line accepts |
| 2 | **Adopt the pattern library as a design standard without testing** | Faster; no evidence the screens work |
| 3 | **Add a confidence score and a "review required" banner** | ⚠️ Looks like oversight; produces automation bias |

---

## 59.17 Defense drills

### Drill 1 — the head of claims

> ***"Handlers want to see how confident the AI is. Why won't you show a percentage?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Because nobody has checked that the number means what it says — and it's the number they'll approve on. Instead, the screen tells them *why* to look."** *"Show me a calibration on our claims and I'll put it on screen."* | Offers the condition under which you would change your mind |
| 2 | *"The model's confidence isn't reliable."* | True; sounds like a technical excuse |
| 3 | *"We'll add it in phase two."* | ⚠️ Commits to the thing that creates automation bias |

### Drill 2 — the CTO

> ***"We set temperature to zero. The output is deterministic. Why are you anchoring scores in code?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"We measured it: two identical runs at temperature zero moved the price by six percent. Code now sets every score a document can answer."** | Evidence ends the argument |
| 2 | *"Hosted models aren't guaranteed deterministic."* | Correct; abstract without the measurement |
| 3 | *"Let's be safe."* | ⚠️ Sounds like caution without a reason |

### Drill 3 — the model risk lead

> ***"Your capability map says 'reliable' for summarisation. On what evidence?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"A probe on twenty of our files, logged case by case, re-run on every model change — and reliable means the reviewer checks it against the source, not that nobody does."** | Shows the evidence and the boundary together |
| 2 | *"It's widely accepted that summarisation is a strength."* | ⚠️ Grade C at best; not our data |
| 3 | *"The vendor's benchmark."* | ⚠️ Not our task, not our data |

---

## Exit checklist — Section 59

- [ ] I can explain the **five differences** between a conventional and an AI product screen
- [ ] I can name the **nine AI UX patterns** and the boundary inside each
- [ ] I can sketch a **review screen** that separates evidence, proposal and rules
- [ ] I can draw the **lifecycle of one field** from proposed to committed
- [ ] I can run the **design flow** starting from the costly errors
- [ ] I can explain why an **uncalibrated confidence percentage** should not be on screen, and what replaces it
- [ ] I can design an **error-first usability test** with seeded errors
- [ ] I can read **override rate and time on screen together** for automation bias
- [ ] I can state the **six facts** that produce model intuition and their insurance consequences
- [ ] I can place insurance tasks on the **jagged frontier** as reliable, fragile or unsafe
- [ ] I can explain the **temperature-0 measurement** and why anchored scores fixed it
- [ ] I can run the **60-minute model probe** and turn it into a capability-map row and a draft gold set
- [ ] I can walk the **model-choice flow** including the exit plan
- [ ] I can survive the head of claims, CTO and model risk drills with three ranked answers each

---

## 59.18 Source ledger

| # | Claim | Grade | Basis |
|---|---|:-:|---|
| 1 | No confidence percentage displayed; grey "unknown" status; provenance required on every metric | **✅ Verified — repo (main branch)** | Root `CLAUDE.md`, "The UI" — enforced by `MetricTile` and `StatusPill`, asserted by `verify:decision-centre` |
| 2 | Temperature-0 runs: loss 15 → 12, composite 43 → 40, premium £547,787 → £581,645; anchored scores | **✅ Verified — repo (main branch)** | Root `CLAUDE.md`, "Anchored scores"; pinned by `verify:score-anchors` |
| 3 | An absent input is unknown, not nil; a planted instruction must reach nothing | **✅ Verified — repo (main branch)** | Root `CLAUDE.md`, test controls `SUB-2026-0003`; asserted by `verify-uw-stq` |
| 4 | Model id decommissioned 16 Aug 2026; calls returned 404 | **✅ Verified — repo (main branch)** | Root `CLAUDE.md`, provider chain section |
| 5 | The "jagged frontier" field experiment with consultants | **B** | Widely reported 2023 study; figures not quoted here — read the paper before citing any |
| 6 | Hosted models are not deterministic at temperature 0 in general | **B** | Widely documented by practitioners; this repository's measurement is the evidence used here |
| 7 | The nine patterns, the design flow, the error-first test, the probe protocol, the capability map | **⚠️ D — argued constructions** | Built on §06.6, §28 and the repository's UI rules |
| 8 | The coverage-assistant worked example | **⚠️ D — illustrative** | Constructed; numbers not market figures |
| 9 | Seeded errors in live review queues are used in some operations | **⚠️ D** | Practitioner pattern; no source graded |

---

## 59.19 Further reading

| Where | What it adds |
|---|---|
| [§06.6](./06-ai-product-management.md#66-expansion--ai-ux--human-ai-interaction-design) | The AI UX topic table this section builds on |
| [§28](./28-how-the-model-works.md) | The mechanics behind the six facts |
| [§33](./33-document-and-multimodal-ai.md) | Per-field confidence and the extraction gate |
| [§03](./03-trust-adoption-fear-barrier.md) | Trust and adoption at organisation level |
| [§35](./35-model-families.md), [§51](./51-insurance-specific-models-build-adapt-or-buy.md) | Choosing among model families and domain models |
| [§60](./60-ai-prototyping-cost-and-reliability.md) | Prototyping the screen; cost and reliability of the model behind it |

---

→ Next: **[Section 60 — AI Prototyping, Inference Cost and Reliability](./60-ai-prototyping-cost-and-reliability.md)** — the build-and-scale skills, taken deep
← Back to **[Learning Guide home](./README.md)**
