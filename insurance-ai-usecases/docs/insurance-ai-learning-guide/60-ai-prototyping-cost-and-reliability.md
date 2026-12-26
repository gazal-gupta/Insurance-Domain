# Section 60 — AI Prototyping, Inference Cost and Reliability: The Build-and-Scale Skills, Taken Deep

**The skills layer · Sixtieth in the [build order](./README.md#build-order) · Skills 4 and 7 of the [8-skill stack](./58-the-8-skill-ai-pm-stack.md) — using prototypes to answer questions cheaply, and designing an AI product that stays affordable and keeps working when the model does not**

> **Why these two together.** A prototype is where cost and reliability are first set, usually without anyone noticing: how many model calls a case needs, how much context each carries, what happens when the provider says "try later". Teams discover those numbers at scale, when changing them is a rebuild. **This section puts them at the start.** It also uses the strongest evidence this guide holds: the reliability rules below were learned by running a real multi-agent underwriting pipeline in this repository, and every one is pinned by a check that runs in CI.
>
> **The T-shape stopping condition:** deep enough that you can **pick the cheapest prototype that answers a question, write a unit cost model a CFO accepts, set an SLO and error budget for an AI feature, and specify what the product does when the model is unavailable** — in front of a CFO, a head of operations or an engineering lead. Too deep when you are writing retry code, tuning a serving stack or configuring a cache; those are engineering's, and [§30](./30-the-pm-build-stack.md) covers the PM's own building.

**The measured gap this closes.** Against the fifty-nine sections before it:

| Term | Files that contain it, before this section |
|---|---:|
| `error budget` · `p99` · `fallback model` · `semantic cach…` | **0 · 0 · 0 · 0** |
| `SLO` (as a service-level objective for an AI feature) | **0** |
| `timeout` · `uptime` · `prompt caching` | 2 · 1 · 1 |
| `vibe coding` | **0** |
| `prototyp…` | 5 — §30 teaches building with coding agents and the demo-to-production cliff; **none treats the prototype as a discovery instrument with a ladder of fidelity** |
| `cost per correct` | **0** — cost per call and per transaction exist ([§10.3](./10-ai-economics-value-realisation.md#103-compute-strategy-and-ai-finops)); cost per *correct* case does not |

---

## Visual overview — the prototype sets the numbers that scale

```mermaid
flowchart LR
    subgraph P4["Skill 4 — AI prototyping"]
        Q["A question<br/>worth answering"] --> R["The cheapest rung<br/>that answers it"]
        R --> EV["Evidence:<br/>keep, change or kill"]
    end
    subgraph SET["Set during the prototype, usually by accident"]
        N["Calls per case"]
        C["Context per call"]
        M["Model size"]
        D["What happens<br/>when the model fails"]
    end
    subgraph P7["Skill 7 — Cost and reliability"]
        U["Cost per<br/>correct case"]
        S["SLOs and an<br/>error budget"]
        F["Fallback and<br/>degraded mode"]
    end
    R --> N
    R --> C
    R --> M
    R --> D
    N --> U
    C --> U
    M --> U
    D --> S
    D --> F
    U -->|"design inputs for<br/>the next prototype"| Q
    S --> Q
    F --> Q

    style SET fill:#7c2d12,color:#fff
    style U fill:#1e3a5f,color:#fff
    style F fill:#14532d,color:#fff
```

> ***The one sentence to take from the section: a prototype answers one question and sets four numbers — make the four numbers deliberate, and decide what the product does when the model says no before anyone asks.***

---

# Part A — Skill 4: AI prototyping

## 60.1 What a prototype is for

**What it is, simply.** A prototype is **the cheapest thing that answers a specific question**. Coding agents and AI app builders have cut the cost of a working prototype from weeks of engineering to days or hours of a PM's time ([§30.1](./30-the-pm-build-stack.md#301-what-actually-changed-and-why-it-belongs-in-this-guide)). That makes the prototype a **discovery instrument** — a way of getting evidence before committing a team — rather than an early version of the product.

**The two mistakes it invites.**

| Mistake | What happens | The fix |
|---|---|---|
| **Prototype as product** | It works on Thursday; someone wants it live next month | [§30.7](./30-the-pm-build-stack.md#307-the-demo-to-production-cliff--quantified)'s cliff: a prototype completes part of one stage of eight and none of the three gates. Say so early and in writing |
| **Prototype without a question** | A demo that impresses and decides nothing | Write the question and the kill criterion **before** building |

**"Vibe coding"** — building by describing what you want to a coding agent and accepting what works — is fine for a prototype whose question is *"can this be done at all?"* It is not fine for anything that will touch real customer data or a real decision. The difference is the brief ([§30.3](./30-the-pm-build-stack.md#303-the-brief-an-agent-cannot-misread--the-instrument)) and the gold set.

---

## 60.2 The prototype ladder — five rungs, each answering a different question

*⚠️ D — argued construction. The cost and time columns are typical orders of magnitude for a PM working with a coding agent, not measurements.*

| Rung | What it is | The question it answers | Typical time | Data allowed | What it **cannot** prove |
|---|---|---|---|---|---|
| **0 · Probe** | A prompt notebook or chat on 20 cases ([§59.10](./59-ai-ux-and-model-intuition.md)) | *Can a model do this task at all, and where does it fail?* | An hour | De-identified or synthetic | That users want it; that it works at volume |
| **1 · Mock** | A clickable screen with canned or hand-made outputs ("Wizard of Oz") | *Does the workflow and screen make sense to the people who will use it?* | A day | Synthetic | That the model can produce those outputs |
| **2 · Thin slice** | A working end-to-end path on one case type, real model calls | *Does it work end to end on real inputs, and what does a case cost?* | Days | De-identified, in an approved environment | Accuracy at scale; reliability; edge cases |
| **3 · Shadow** | Runs on live flow; outputs logged, **never shown to customers or used to decide** | *How accurate is it on real traffic, by segment, against what people actually decided?* | Weeks | Production, under governance | Behaviour when people rely on it |
| **4 · Canary** | A small share of real cases, with the gate in place | *Does it hold up when people act on it?* | Weeks–months | Production | — this is no longer a prototype; it is [§18](./18-ai-product-process-documentation.md#181-the-stage-model)'s controlled rollout |

```mermaid
flowchart LR
    Q(["The question"]) --> R0["0 · Probe<br/>an hour"]
    R0 -->|"model can do it"| R1["1 · Mock<br/>a day"]
    R1 -->|"users get it"| R2["2 · Thin slice<br/>days"]
    R2 -->|"works and<br/>costs what we thought"| G{{"Gates A and B<br/>18.1"}}
    G --> R3["3 · Shadow<br/>weeks"]
    R3 -->|"accurate by segment"| R4["4 · Canary<br/>the product"]
    R0 -.->|"kill"| K(["Stopped — evidence kept"])
    R1 -.->|"kill"| K
    R2 -.->|"kill"| K
    R3 -.->|"kill"| K

    style G fill:#1e3a5f,color:#fff
    style K fill:#7c2d12,color:#fff
```

> **The rule of the ladder: climb only as high as the question needs.** Most questions are answered at rung 0 or 1. **Rung 3 needs Gates A and B behind it** — production data, a boundary specification and a gold set — which is why the ladder has a gate drawn across it. A team that jumps from rung 2 to rung 4 has skipped the year §30.7 describes.

---

## 60.3 The question-to-evidence flow

```mermaid
flowchart TB
    A(["An idea"]) --> B["Write the riskiest assumption<br/>as a question"]
    B --> C["Write the kill criterion first:<br/>'we stop if…'"]
    C --> D["Pick the lowest rung<br/>that answers it"]
    D --> E["Write the gold set or<br/>test script before building"]
    E --> F["Build — time-boxed"]
    F --> G["Run against the gold set;<br/>log cost, time, failures"]
    G --> H{"Kill criterion met?"}
    H -->|yes| K["Stop; write up what was learned"]
    H -->|no| I{"Riskiest assumption<br/>answered?"}
    I -->|yes| N["Next riskiest assumption"]
    I -->|no| D
    N --> B

    style C fill:#7c2d12,color:#fff
    style E fill:#14532d,color:#fff
```

**What the riskiest assumption usually is, in insurance.**

| Idea | The riskiest assumption | The rung that answers it |
|---|---|---|
| Extract data from broker submissions | That extraction is accurate on *your* brokers' formats | 0 then 2 |
| An assistant for claims handlers | That handlers will use it on live cases rather than ignore it | 1 |
| Automated subrogation identification | That recoverable claims can be identified from the data you hold | 0 on historical claims |
| A customer-facing claims chat | That it can handle what customers actually ask without harm | 0 with real transcripts, then 3 |
| Reserve recommendations | That the model's recommendation beats the current reserving rule on development | 3 — and only after A and B |

---

## 60.4 The insurance data rules for prototypes

| Rule | Why |
|---|---|
| **Decide the data before the laptop opens** ([§30.6](./30-the-pm-build-stack.md#306-the-client-site-play--and-the-governance-line-that-comes-first)) | Time pressure is when data leaks happen |
| **Rungs 0–1: synthetic or de-identified only** | No personal data in a consumer AI tool, ever |
| **Rung 2: an approved environment** with the insurer's data agreement for the provider | Personal and special-category data (health, criminal records) have strict rules |
| **Mark synthetic data in the data itself** and count it separately | ✅ Verified — repo: synthetic runs are flagged in the schema and reported separately, never combined, so a demo cannot inflate a metric |
| **Rung 3: a DPIA and the governance in [§36](./36-model-risk-management.md)** | Production data on a model is a data-processing activity with legal requirements |

---

## 60.5 Prototype metrics, levels and the artefact

| Metric | What it shows |
|---|---|
| **Questions answered per prototype** | One is right; zero is a demo |
| **Ideas killed** | A prototype practice that kills nothing is not running experiments |
| **Rung reached vs rung needed** | Over-building is wasted time; under-building is a false answer |
| **Cost per case measured at rung 2** | The first real number for the business case |

### The four levels, for skill 4

| Level | What good looks like | Artefact |
|---|---|---|
| **L1** | Runs a probe on real (de-identified) cases | A probe write-up |
| **L2** | Builds a mock or thin slice with a coding agent from a written brief | A working slice and its brief ([§43 ex. 11](./43-the-practice-set.md#exercise-11--ship-one-small-thing-that-actually-runs)) |
| **L3** | Runs the question-to-evidence flow with a kill criterion set first, and measures cost per case | A decision log showing an idea killed or changed |
| **L4** | Runs a portfolio of prototypes as experiments and can explain the cliff to a sponsor in a way that keeps them on side | A quarter's prototypes, their questions and outcomes |

---

# Part B — Skill 7: Inference cost and reliability

## 60.6 The unit cost model — from tokens to cost per correct case

**What it is, simply.** The cost of a model call is mostly tokens: the text sent in (prompt) and the text returned (completion), each priced per million tokens. A product's cost per case is the sum over every call the case needs. **But the cost a CFO cares about is not cost per call — it is cost per correctly handled case, including the people who check and fix the model's output.**

**The cost stack, from a call to a case.**

```mermaid
flowchart LR
    T["Tokens per call<br/>prompt + completion"] --> CL["× price per token<br/>= cost per call"]
    CL --> CA["× calls per case<br/>+ retries and fallbacks<br/>= model cost per case"]
    CA --> RV["+ review time<br/>× people cost"]
    RV --> ER["+ fixing errors<br/>caught and missed"]
    ER --> CC(["= cost per<br/>correct case"])

    style CC fill:#14532d,color:#fff
```

**Measured in this repository** (✅ verified — repo, main branch): one underwriting submission costs **about 8,000–10,000 prompt tokens across five model calls** (smallest pack 7,900, largest 10,200). **Most of that is derived context** — the scoring input and the memo input built from the parsed documents — not the documents themselves. *"Shrinking a pack does not meaningfully cut the bill. The lever is how many runs, not how big they are."* The figures are re-measured in CI against a stated tolerance: *"a budget nobody re-measures is a number somebody once guessed."*

### Worked example — the bigger model is cheaper

*⚠️ D — illustrative. Token prices are round assumptions for teaching, not any provider's price list; the £500m insurer's household book, 60,000 claims a year, a claims summary and extraction on each.*

| | Model A — larger | Model B — smaller |
|---|---:|---:|
| Model cost per case (≈10,000 prompt + 1,500 completion tokens, all calls, retries included) | £0.05 | £0.005 |
| Cases needing no correction (gold-set measured) | 92% | 85% |
| Review time — correct case (4 min at £30/hour) | £2.00 | £2.00 |
| Review and fix time — incorrect case (15 min) | £7.50 | £7.50 |
| **Cost per case** = model + 0.92 or 0.85 × £2 + 0.08 or 0.15 × £7.50 | **£2.49** | **£2.83** |
| **Annual, 60,000 cases** | **£149,400** | **£169,800** |
| Of which model cost | £3,000 | £300 |

> **The lesson.** Model B saves £2,700 a year in model cost and costs £20,400 more in people. **Model cost was 2% of the total.** Decide on cost per correct case from a gold set, not on price per token. The exception is very high-volume, low-review work (classification of every inbound email, say), where model cost does dominate — so do the arithmetic, every time.

### The cost levers, in the order to pull them

| # | Lever | What it does | Its risk |
|---|---|---|---|
| 1 | **Fewer calls per case** | Merge steps; do deterministic work in code | Merged steps are harder to evaluate separately |
| 2 | **Less context per call** | Send the relevant passages, not the file ([§24](./24-rag-retrieval-product-design.md)) | Missing context produces confident wrong answers |
| 3 | **Smaller model where the probe allows** | Route easy cases to a small model, hard ones to a large one | Routing errors; two models to evaluate |
| 4 | **Prompt caching** | Providers can reuse a repeated prompt prefix (instructions, policy wording) at a lower price | Only works if the shared part comes first and is stable |
| 5 | **Batch processing** | Non-urgent work sent in bulk at a discount, where offered | Hours of latency — fine for overnight bordereau checks, not for FNOL |
| 6 | **Semantic caching** | Re-use an answer for a near-identical question | ⚠️ In insurance, two "similar" questions on different policies have different answers — use only for generic content |
| 7 | **Cap trajectory length** for agents | Stop runaway loops ([§22.4](./22-agentic-ai-product-management.md#224-trajectory-economics--where-escalating-cost-actually-comes-from)) | A capped agent must hand over cleanly |

---

## 60.7 Service levels for an AI feature — SLOs and the error budget

**What it is, simply.** A **service-level objective (SLO)** is a target the team commits to — "the claims summary is available 99.5% of the time and returns within 30 seconds for 95% of claims". The **error budget** is the gap between that target and 100%: the amount of failure you have agreed to accept. When the budget is spent, reliability work comes before new features.

**An AI feature needs four SLOs, not one.** Conventional services track availability and latency. An AI feature also has to track whether it is **right** and whether its inputs are **current**.

| SLO | Example target | Measured how | When the budget is spent |
|---|---|---|---|
| **Availability** | 99.5% of requests get a model-produced result each month | Requests served by a model ÷ all requests | Invest in fallback; review provider choice |
| **Latency** | 95% of claim summaries within 30 s; 99% within 90 s | p95 and p99 of time to result | Fewer calls, smaller context, async design |
| **Correctness** | Gold-set pass rate ≥ the launch threshold on every release; online sample agreement ≥ target | Offline gold set and sampled online review ([§04](./04-ai-evaluation-quality-assurance.md)) | Freeze releases; investigate drift |
| **Freshness** | Reference data (sanctions list, rate tables, wordings) within its stated age | Age of the reference data at decision time | Block the dependent decision — see [§53.8](./53-reinsurance-and-ai.md) on why a freshness check cannot catch a retired list |

**The arithmetic of a budget.** 99.5% availability over a 30-day month allows **3.6 hours** of unavailability (720 hours × 0.5%). 99.9% allows **43 minutes**. A free or low tier of a hosted model can exhaust a 3.6-hour budget in one busy afternoon — **which is why the SLO decides whether the product needs a paid tier, a second provider, or a degraded mode.**

**Latency percentiles, simply.** The **p95** is the time within which 95% of requests finish; **p99**, 99%. Averages hide the slow tail, and in a customer-facing flow the slow tail is the complaint. For an AI feature, the p99 is often set by retries: one request that waits for a rate limit can take a minute.

```mermaid
flowchart TB
    A(["Pick the user-facing promise"]) --> B{"Is a person waiting<br/>on the result?"}
    B -->|"yes — FNOL call,<br/>quote screen"| S["Synchronous:<br/>tight latency SLO,<br/>degraded mode essential"]
    B -->|"no — overnight check,<br/>file summary for tomorrow"| AS["Asynchronous:<br/>relaxed latency,<br/>queue and retry freely"]
    S --> C["Set the four SLOs"]
    AS --> C
    C --> D["Error budget per month"]
    D --> E{"Budget being spent<br/>faster than planned?"}
    E -->|yes| F["Reliability before features:<br/>fallback, capacity, fewer calls"]
    E -->|no| G["Spend it on change:<br/>model upgrades, new steps"]

    style S fill:#7c2d12,color:#fff
    style AS fill:#14532d,color:#fff
```

> **The PM decision hidden in this flow:** whether the product is synchronous or asynchronous. Making a claims summary *ready by the time the handler opens the file* rather than *generated when they click* removes most latency risk. It is a product decision, not an engineering one.

---

## 60.8 Retries, rate limits and the call that should not be retried

**What happens in practice.** Hosted models refuse requests for ordinary reasons: a per-minute token limit (429), the service is overloaded (503), the request is larger than the allowance (413), the key is wrong (401), the output does not match the required schema. **Each needs a different response, and retrying the wrong one wastes time and money.**

**The rules this repository learned** (✅ verified — repo, main branch, each pinned by a check):

| The refusal | The right response | Why |
|---|---|---|
| **429 — rate limited, with a stated delay** | Wait the stated delay, up to a cap (`MAX_RETRY_WAIT_MS` = 75 s), then retry | *"A rate limit says when to come back."* A fixed 1.5 s retry ignores it and fails again |
| **429 — with a delay longer than the cap** (e.g. a daily quota, "try again in 6m21s") | **Do not wait. Give up at once** and degrade | A measured run spent **377 seconds** retrying inside the cap before degrading anyway — the same outcome, six minutes later |
| **429 — with no stated delay** | Treat the delay as **unknown (null)**, not a guess | A guessed delay is a number somebody invented |
| **413 — request larger than the allowance** | **Never retry.** The request must be made smaller | *"413 is not something pacing fixes — waiting does not make an oversized request smaller."* The screen keeps the distinction, because the provider's 413 body says `rate_limit_exceeded` and would otherwise read as "wait" |
| **503 or unreachable** | Fall back to the next provider in the chain | Something another provider can fix |
| **Schema violation or bad key** | **Never fall back** | *"Fails identically on the backup, and retrying there spends real money to reach the same error more slowly"* |

```mermaid
sequenceDiagram
    autonumber
    participant S as Pipeline step
    participant P1 as Provider 1
    participant P2 as Provider 2
    participant A as Audit log
    S->>P1: request
    P1-->>S: 429 — try again in 43s
    Note over S: 43s is under the 75s cap — wait
    S->>P1: retry
    P1-->>S: 429 — try again in 6m21s
    Note over S: over the cap — do not wait
    S->>P2: fall back — 429 is something<br/>another provider can fix
    P2-->>S: result
    S->>A: record provider that SERVED: P2
    Note over S,A: If P2 had returned a schema<br/>violation: fail, no further fallback
```

---

## 60.9 Fallback chains — and what the audit must say

**What it is, simply.** A fallback chain is an ordered list of model providers: if the first cannot serve, try the next. **It raises availability — and creates three governance questions the PM must answer before it ships.**

**This repository's chain** (✅ verified — repo, main branch): by default, a local model, then Groq, then Gemini — **each only when its key is present**. Groq sits ahead of Gemini on **availability, not preference** (a book run back to back exhausted Gemini's per-minute free tier and not Groq's). Every provider's output is validated against the same schema, so a non-conforming answer fails whichever model gave it.

**The three governance rules it enforces:**

1. **The audit records who *served*, not who was configured.** *"A chain that fails over while the trail names the provider that did not answer does not merely lose information — it asserts something untrue about which model saw the submission."* When nothing answered, the field is **null**, not the configured name.
2. **An explicit choice is never silently substituted.** If someone chooses one provider (to compare it, or because only it is approved for this data), it gets no backup.
3. **A setting naming no real provider is reported, never corrected.** A misspelt provider once fell back silently to the local model; the run was slow and the setting looked honoured.

| Question the PM must answer | Why it matters in insurance |
|---|---|
| **Is every provider in the chain approved for this data?** | A fallback to a provider without a data agreement is a data breach that happens automatically, on the worst day |
| **Has every model in the chain passed the gold set?** | A fallback model that was never evaluated is an unvalidated model making proposals — a [§36](./36-model-risk-management.md) finding |
| **Does the audit show which model served each case?** | A disputed decision must be reconstructable, including which model proposed |
| **When does each model id retire?** | A retired id answers 404 — `llama-3.3-70b-versatile` was decommissioned on 16 August 2026 and every call failed until the default moved (✅ verified — repo). **Keep a retirement calendar** |

---

## 60.10 Degraded mode — what the product does when the model says no

**What it is, simply.** Every AI product will sometimes run without its model: rate limits, outages, a retired id, a budget cap. **The product decision is what it does then** — stop, queue, or complete what it can without the model and say so.

**The rule this repository learned** (✅ verified — repo, main branch): *"Degradation catches the outcome, not the cause."* The pipeline once caught only one error type, so a missing key, an exhausted tier or a 429 past its retries **aborted the whole run — discarding the parsing, validation, exposure, loss and triage that had already succeeded.** One block that called a model had no guard, and a tier with quota for the first call but not the eight after it lost the run at step nine. Now every model-calling block is guarded, and a run that loses its model **finishes the deterministic work and labels itself**: `completeness: "deterministic_only"`, with `stepsNotRun` listing what did not happen.

```mermaid
stateDiagram-v2
    [*] --> Running
    Running --> Full: every step served
    Running --> DeterministicOnly: a model step refused<br/>after retries and fallback
    Running --> Failed: a deterministic step failed
    DeterministicOnly --> Full: re-run when the model is back
    Full --> [*]
    DeterministicOnly --> [*]: shown with its label and<br/>the steps not run
    Failed --> [*]
    note right of DeterministicOnly
        Parsing, validation, exposure,
        loss analysis and triage kept.
        The screen says what is missing.
    end note
```

**Designing the degraded mode — by product.**

| Product | Without the model, it should… | Never… |
|---|---|---|
| **Submission triage** | Parse, validate, run rules; route to a human with "AI summary unavailable" | Route to the accelerated path, as if the absent score were a good one |
| **Claims summary** | Show the file as it was before the AI existed | Show a stale summary from a previous version of the file without saying so |
| **FNOL voice agent** | Hand to a person, or take a callback, within seconds | Keep the customer on hold while it retries |
| **Bordereau checks overnight** | Queue and retry later; report how many waited | Mark unchecked rows as passed |
| **Sanctions screening** | **Block the dependent decision** | Pass the name because screening "could not run" |

> **The rule across all of them:** absence of the model must never look like a positive result. This is [§59.2](./59-ai-ux-and-model-intuition.md)'s pattern 5 — unknown is not nil — applied to the whole run.

---

## 60.11 The reliability design flow

```mermaid
flowchart TB
    A(["A feature that calls a model"]) --> B["Sync or async?<br/>60.7"]
    B --> C["Set the four SLOs<br/>and the error budget"]
    C --> D["Classify every refusal:<br/>retry · wait · fall back · never retry"]
    D --> E["Build the chain: only approved,<br/>evaluated providers; audit who served"]
    E --> F["Design degraded mode:<br/>keep the deterministic work,<br/>label the gap"]
    F --> G["Rehearse it: block the model,<br/>run a real case, read the screen"]
    G --> H(["Ship with a retirement calendar<br/>and a cost re-measurement in CI"])

    style F fill:#14532d,color:#fff
    style G fill:#1e3a5f,color:#fff
```

**Step G is the one most teams skip.** A degraded mode nobody has seen is a degraded mode that does not work. **Block the provider in a test environment, run a real case, and read the screen a handler would see.** This repository does it with an in-process server that refuses with a stated delay, then serves.

### The four levels, for skill 7

| Level | What good looks like | Artefact |
|---|---|---|
| **L1** | Can estimate cost per call from tokens and price | A one-line cost estimate |
| **L2** | Builds cost per correct case including review | A cost model like §60.6's worked example |
| **L3** | Sets the four SLOs and an error budget; specifies degraded mode | An SLO sheet and a degraded-mode specification |
| **L4** | Has run a provider-outage rehearsal and a cost re-measurement, and acted on both | The rehearsal write-up and the change it caused |

---

## 60.12 The boundary

> ***A prototype may show what a model can do; only the gates may decide it goes live. A fallback chain may change which model answers; it may never change which model the record says answered — and the absence of a model may never be recorded as a pass.***

| Question | Skill |
|---|---|
| What question does this prototype answer, and what would kill it? | 4 |
| Is this prototype being mistaken for a product? | 4 |
| Is every provider in the chain approved and evaluated? | 7 |
| Does the audit record who served? | 7 |
| Can a missing model ever look like a positive result? | 7 |

---

## 60.13 Failure modes

| # | Failure | Shows up as | The fix |
|---|---|---|---|
| 1 | **Prototype promoted to product** | A demo in production with no gold set | The ladder's gate; §30.7 said early |
| 2 | **No kill criterion** | Every prototype "shows promise" | Write it first |
| 3 | **Cheapest model by token price** | Higher total cost from review and rework | Cost per correct case |
| 4 | **Cost discovered at volume** | A bill ten times the business case | Measure at rung 2; re-measure in CI |
| 5 | **Retrying the unretryable** | Long waits on 413s, schema errors and daily quotas | Classify every refusal |
| 6 | **Unapproved fallback** | Customer data sent to a provider with no agreement | Only approved, evaluated providers in the chain |
| 7 | **Audit names the configured model** | Disputes cannot be reconstructed | Record who served; null if none |
| 8 | **All-or-nothing run** | A model refusal discards completed deterministic work | Guard every model call; deterministic-only mode |
| 9 | **Silent degradation** | Missing AI output looks like a clean result | Label the gap; unknown is not nil |
| 10 | **Model retirement surprise** | Every call fails one morning | A retirement calendar |

---

## 60.14 Economics

| Lever | How these skills move it |
|---|---|
| **Expense** | Cost per correct case is the honest expense number; prototypes that are killed early are the cheapest savings a portfolio makes |
| **Loss** | Degraded modes that block rather than pass (sanctions, triage) prevent the losses that silent failure causes |
| **Control** | Audit of the served model and labelled degraded runs are what make an AI decision defensible |
| **Capital and continuity** | Provider concentration is an operational resilience question ([§40](./40-enterprise-deployment-constraints.md)) — a second provider is insurance, priced like any other cover |

---

## 60.15 Consulting lens

| Situation | The move |
|---|---|
| **A sponsor after a great demo** | The ladder and the cliff — "this was rung 2; here is what rungs 3 and 4 need" |
| **A CFO asking "what will the AI cost?"** | Cost per correct case, with review time — not the provider invoice |
| **"We'll use the cheapest model"** | The worked example in §60.6 on their own volumes |
| **An operations lead worried about storm-day surges** | SLOs, the error budget and the degraded mode, rehearsed |
| **A CRO asking about provider dependency** | The chain, its approvals, and the retirement calendar |

### Three ranked options — "make our AI products production-reliable"

| Rank | Option | What it trades |
|---|---|---|
| **1** | **For each live AI feature: the four SLOs, a classified refusal list, a degraded mode rehearsed with the model blocked, and the served model in the audit** | Weeks per feature; evidence an operational-resilience review accepts |
| 2 | **Add a second provider to every feature** | Raises availability quickly; ⚠️ without approval and evaluation it adds a data and model-risk exposure |
| 3 | **Buy a higher tier from the current provider** | Simple; leaves one point of failure and no degraded mode |

---

## 60.16 Defense drills

### Drill 1 — the CFO

> ***"Model B is ten times cheaper per call. Why are you recommending Model A?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Because model cost is two percent of the total. Model B is wrong on almost twice as many cases, and fixing them costs twenty thousand a year more in handler time."** *"Here is the arithmetic on our volumes."* | Needs the gold-set accuracy for both models |
| 2 | *"Model A is better quality."* | True; does not speak the CFO's language |
| 3 | *"We can switch later."* | ⚠️ Later means a re-evaluation and a re-approval |

### Drill 2 — the sponsor

> ***"The prototype works. Why can't it go live next month?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"It answered the question it was built for — the model can do the task. It hasn't answered whether it's right often enough on live claims, or what it does when the model is down. That's the shadow run, and it needs the gold set first."** | Credits the prototype; names the next rung |
| 2 | *"Prototypes aren't production-grade."* | True; sounds like engineering caution |
| 3 | *"We'll harden it as we go."* | ⚠️ Promotes the prototype |

### Drill 3 — the CRO

> ***"You've added a backup AI provider. Has anyone approved it for customer data?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Every provider in the chain has a data agreement and has passed the same gold set, and the audit records which one served each case. A provider that hasn't is not in the chain."** | Only true if done — do it before the question |
| 2 | *"Only for outages."* | ⚠️ Outages are exactly when it sends data |
| 3 | *"It's the same kind of model."* | ⚠️ Not an approval |

---

## Exit checklist — Section 60

- [ ] I can explain why a prototype is a **discovery instrument**, and the two mistakes it invites
- [ ] I can name the **five rungs of the prototype ladder** and the question each answers
- [ ] I can run the **question-to-evidence flow** with a kill criterion written first
- [ ] I can state the **data rules** for each rung in insurance
- [ ] I can build a **cost per correct case** model including review and rework
- [ ] I can explain why the **larger model can be cheaper** using the worked example
- [ ] I can rank the **seven cost levers** and the risk of each, including semantic caching in insurance
- [ ] I can set the **four SLOs** for an AI feature and compute an **error budget**
- [ ] I can explain **p95 and p99** and why sync vs async is a product decision
- [ ] I can classify refusals: **wait, fall back, never retry** — including 413 and daily quotas
- [ ] I can state the **three governance rules** for a fallback chain and what the audit must record
- [ ] I can design a **degraded mode** that keeps deterministic work and labels the gap
- [ ] I can explain why the degraded mode must be **rehearsed with the model blocked**
- [ ] I can survive the CFO, sponsor and CRO drills with three ranked answers each

---

## 60.17 Source ledger

| # | Claim | Grade | Basis |
|---|---|:-:|---|
| 1 | 8,000–10,000 prompt tokens across five calls per submission (7,900–10,200); most is derived context; cost re-measured in CI | **✅ Verified — repo (main branch)** | Root `CLAUDE.md`, "What a demo costs"; pinned by `verify:demo-cost` |
| 2 | Groq free tier 8,000 tokens a minute and 200,000 a day | **✅ Verified — repo (main branch)**, as recorded there | Root `CLAUDE.md`; provider limits change — re-check before quoting |
| 3 | 413 is not a 429; the provider's 413 body carries `rate_limit_exceeded` | **✅ Verified — repo (main branch)** | Root `CLAUDE.md`; `plain-reason.ts` |
| 4 | Retry on stated delay, capped at 75 s; no delay → null; daily-quota windows not waited; 377 s measured | **✅ Verified — repo (main branch)** | Root `CLAUDE.md`, provider chain; `llm.ts` `MAX_RETRY_WAIT_MS`, `retryAfterMs()`; pinned by `verify:provider-chain` |
| 5 | The chain, its order on availability, and the four rules (audit who served; explicit choice not substituted; fall back only for fixable failures; unknown setting reported) | **✅ Verified — repo (main branch)** | Root `CLAUDE.md`, "The model chain"; `resolveProviderChain()` |
| 6 | Model id decommissioned 16 Aug 2026 | **✅ Verified — repo (main branch)** | Root `CLAUDE.md` |
| 7 | Degradation catches the outcome; `deterministic_only` and `stepsNotRun`; the step-nine loss | **✅ Verified — repo (main branch)** | Root `CLAUDE.md`; pinned by `verify:uw-stq` |
| 8 | Synthetic runs flagged and reported separately | **✅ Verified — repo (main branch)** | Root `CLAUDE.md`, `is_synthetic` |
| 9 | Prompt caching and batch discounts are offered by major providers | **B** | Widely documented; terms differ by provider |
| 10 | The prototype ladder, the question-to-evidence flow, the four SLOs, the degraded-mode table | **⚠️ D — argued constructions** | |
| 11 | The Model A / Model B worked example | **⚠️ D — illustrative** | Token prices and review times are round assumptions |
| 12 | Error-budget arithmetic (3.6 hours at 99.5% over 30 days) | **Arithmetic** | 720 × 0.005 |

---

## 60.18 Further reading

| Where | What it adds |
|---|---|
| [§30](./30-the-pm-build-stack.md) | Building with coding agents; the brief; the demo-to-production cliff |
| [§10.3](./10-ai-economics-value-realisation.md#103-compute-strategy-and-ai-finops) | Compute strategy and AI FinOps at portfolio level |
| [§22.4](./22-agentic-ai-product-management.md#224-trajectory-economics--where-escalating-cost-actually-comes-from) | Why agent cost escalates |
| [§40](./40-enterprise-deployment-constraints.md) | Deployment constraints, including resilience |
| [§45](./45-the-end-to-end-build-pipeline.md) | The release pipeline that SLOs and cost checks belong in |
| [§58](./58-the-8-skill-ai-pm-stack.md) | The full skill stack these two belong to |

---

→ Next: **[Section 61 — Lines of Business I: Personal Lines](./61-lines-of-business-personal-lines.md)** — the value chain walked line by line, starting with motor and home
← Back to **[Learning Guide home](./README.md)**
