# Section 22 — Agentic AI Product Management

**Not in the master roadmap · Written from a gap analysis · Full treatment**

> **Why this section exists, stated honestly.** The word *"agentic"* appears in **14 of the guide's 21 sections** — and in none of them is it the subject. Agents are treated in [§8.2](./08-frontier-future-agenda.md#82-agentic-insurance-and-the-autonomy-ladder) as a horizon item, in [§4.2.5](./04-ai-evaluation-quality-assurance.md#425-agent-trajectory-evaluation) as an evaluation problem, in [§13.3](./13-core-modernisation-platform-strategy.md#133-api-economy--agent-economy) as a market structure, in [§16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment) as a security risk, and in [§17](./17-ai-product-craft-what-changed.md) as a handoff problem.
>
> **That is five partial views and no product discipline.** A reader can assemble it, and a reader should not have to.
>
> **Testing the guide against the capability chain** — *Insurance Domain → Consulting → Product Strategy → AI/Data → GenAI/RAG → **Agents** → Product Build → Evaluation → Governance → Transformation → Executive Value* — agents are one of exactly **two weak links**. ([§23](./23-data-product-management.md) is the other.)
>
> **The stopping condition:** deep enough when you can **decide whether something should be an agent at all, price a trajectory, scope its authority, evaluate its path rather than its answer, and say what happens when it is halfway through and wrong.**

---

## Visual overview — the three reasons agent projects get cancelled

```mermaid
flowchart TB
    G["<b>Gartner: over 40% of agentic AI projects<br/>cancelled by end of 2027</b><br/><i>escalating costs · unclear business value ·<br/>inadequate risk controls</i>"]

    G --> C1["<b>UNCLEAR VALUE</b><br/>built because agentic,<br/>not because it pays"]
    G --> C2["<b>ESCALATING COST</b><br/>priced per request,<br/>billed per trajectory"]
    G --> C3["<b>INADEQUATE CONTROL</b><br/>authority scoped by<br/>convenience"]

    C1 --> A1["<b>§2.3 Allocation Model</b><br/><i>+ a mandatory kill band</i>"]
    C2 --> A2["<b>§22.4 trajectory economics</b><br/><i>price the P95, not the mean</i>"]
    C3 --> A3["<b>§22.5 authority scoping</b><br/><i>+ §14 Framework 11</i>"]

    A1 --> R["<b>None of these are agentic problems.</b><br/>They are product-management problems<br/>wearing an agentic costume."]
    A2 --> R
    A3 --> R

    style G fill:#7f1d1d,color:#fff,stroke-width:3px
    style R fill:#0f172a,color:#fff,stroke-width:3px
    style A1 fill:#14532d,color:#fff
    style A2 fill:#14532d,color:#fff
    style A3 fill:#14532d,color:#fff
```

> **The reframe that makes this section worth reading, and the one to open a client conversation with.** Gartner's three cancellation causes are **value, cost and control** — and reporting on the finding is consistent that the failures are *management* problems rather than model-capability ones. *(Grade B.)*
>
> **So the antidote to an agent problem is almost never a better agent.** It is the [Allocation Model](./02-ai-product-strategy.md#23-the-allocation-model), unit economics, and a review standard — **all of which this guide already had before agents were the topic.** An organisation that cannot run a normal AI product will not be rescued by an agentic one; it will fail faster and more expensively, because agents multiply both the cost and the blast radius of the same underlying gap.

---

## 22.1 What an agent is, precisely enough to make a product decision

Definitions in this space are marketing. **The one that matters commercially:**

> **An agent is a system that decides its own next step.** Everything else — tools, memory, planning, multi-step — follows from that, and none of it makes something an agent on its own.

**The distinction that survives a room full of engineers:**

| | The system decides | You decide |
|---|---|---|
| **Workflow with LLM steps** | *What each step outputs* | **The sequence** |
| **Agent** | **The sequence, and when to stop** | The boundary it operates inside |

A pipeline that calls a model five times in a fixed order is **not an agent**, however sophisticated each call is. It is a workflow — and that is usually good news, because a workflow is testable, priceable and explainable in ways an agent is not.

> **The single most valuable question an AI PM can ask in an agent design review: *"who decides the order of operations?"*** If the answer is "we do, in code", you have a workflow and you should stop calling it an agent. **The number of "agents" in production that are actually workflows is large, and the mislabelling costs real money** — in governance overhead, in evaluation complexity, and in a CRO's attention that could have been spent elsewhere.

### The vocabulary, mapped to what it changes

| Term | What it is | What it changes for the PM |
|---|---|---|
| **Tool / function calling** | The model emits a structured request; **code executes it** | The tool list **is** the authority scope. See [§22.5](#225-authority-scoping--the-control-that-actually-works) |
| **Trajectory** | The full sequence of steps taken on one task | **The unit of cost, the unit of evaluation, and the unit of audit** |
| **Planning** | Deciding steps before or during execution | Longer plans = more variance = a wider cost distribution |
| **Memory / state** | What persists across steps or sessions | A [privacy surface](./17-ai-product-craft-what-changed.md), and a correctness risk |
| **Agent loop** | Observe → decide → act → observe | **Needs a step budget and a stop condition, both in code** |
| **Multi-agent** | Several agents with distinct roles | Usually premature. See [§22.7](#227-multi-agent--and-the-org-chart-mistake) |
| **Agent identity** | The credential the agent acts under | **Not the user's.** The thing an auditor will ask about first |
| **Escalation** | Handing an incomplete task to a human | **A staffed capacity, not a queue** ([§18](./18-ai-product-process-documentation.md#gate-c--the-launch-gate)) |

### 22.1.1 As of October 2026 — the evidence so far, and the protocol map

*Grade B unless stated.*

**The Gartner prediction is still a prediction.** Over 40% of agentic AI projects cancelled by end-2027 was published in June 2025 from a poll of more than 3,400 organisations. **As of 2 October 2026 it has resolved neither way** — and this section should not be read as saying it has come true. What 2026 does show is the *causes* holding: value, cost and control. The public record on outcomes is thin — see [§10.5.1](./10-ai-economics-value-realisation.md#1051-what-the-public-record-shows-about-value-realisation).

**"Agent washing" is the same finding from the supplier side.** Gartner estimates only about **130** of the thousands of vendors describing themselves as agentic offer genuinely agentic capability — the rest are chatbots and automation rebranded. **The test is already in this section:** run the vendor demo through [§22.2's five patterns](#2221-the-five-patterns-below-agent-and-the-loop-inside-it). If there is no loop in which the system chooses its next step, it is a workflow, and it should be bought and priced as one.

**Three protocols now cover three different connections — and none of them answers "who is accountable".**

| Connection | Standard | Status, Oct 2026 | Insurance relevance |
|---|---|---|---|
| **Agent ↔ tools and data** | **MCP** | Final spec **2026-07-28**; governed by the **Agentic AI Foundation** under the Linux Foundation since Dec 2025 | The integration layer — [§29.4.3](./29-tools-mcp-integration-layer.md#2943-the-2026-07-28-specification--what-changed-and-what-it-means-for-an-insurer) |
| **Agent ↔ agent** | **A2A** (Agent2Agent) | Launched by Google Apr 2025, donated to the Linux Foundation; reported at **150+ organisations** within its first year | **Cross-organisation** workflows — a broker's agent talking to a carrier's. This turns [§22.7's](#227-multi-agent--and-the-org-chart-mistake) org-chart critique into a **contract** question: who is the accountable principal when two firms' agents agree something? |
| **Agent ↔ payment** | **AP2** (Agent Payments Protocol) | 60+ supporting organisations *(Grade B–C)* | Premium collection and claims payout by agents. **Payment sits at the top of the [reversibility ladder](#the-reversibility-ladder-for-agent-actions); a payments protocol is a reason to be more careful about that rung, not less** |

> **What the protocols do not settle is [agent identity](#agent-identity--the-question-an-auditor-asks-first) and accountability.** A standard way for agents to talk, call tools and pay is a standard way for an unaccountable action to propagate faster. **The named human in [the boundary](#229-the-boundary-applied-to-agents) is not replaced by interoperability.**

**A three-question test for any vendor using the word "agentic":** *Which of the three connections does it make — and over which protocol? What is the loop, and where does it stop? Which named human is accountable for what leaves the building?* A vendor who answers the first two and not the third has sold you capability without an owner.

---

## 22.2 The agent-or-not decision

*[Section 16.1's model-selection tree](./16-reference-sections.md#the-boundary--the-model-selection-decision-tree) ends at "agent" as one leaf. This is what happens after you land on it.*

```mermaid
flowchart TD
    S(["A candidate for an agent"]) --> Q1{"Is the <b>sequence of steps</b><br/>knowable in advance?"}
    Q1 -->|"Yes"| WF["<b>WORKFLOW</b><br/>cheaper · testable ·<br/>explainable · <b>usually correct</b>"]
    Q1 -->|"No — genuinely varies<br/>by case"| Q2{"Can failure be<br/><b>detected</b> before it<br/>reaches a customer?"}
    Q2 -->|"No"| STOP["<b>NOT YET</b><br/>build detection first"]
    Q2 -->|"Yes"| Q3{"Is failure<br/><b>reversible</b>?"}
    Q3 -->|"No"| BOUND["<b>AGENT, PROPOSE-ONLY</b><br/>it drafts; a human commits"]
    Q3 -->|"Yes"| Q4{"Does the value exceed<br/><b>P95 trajectory cost</b>,<br/>not mean?"}
    Q4 -->|"No"| KILL["<b>KILL</b><br/>the economics do not work<br/><i>and they get worse at scale</i>"]
    Q4 -->|"Yes"| Q5{"Can authority be scoped<br/>so the <b>worst case is<br/>tolerable</b>?"}
    Q5 -->|"No"| BOUND
    Q5 -->|"Yes"| AG["<b>AGENT</b><br/>with a step budget,<br/>stop condition and<br/>escalation path"]

    style WF fill:#1e3a5f,color:#fff
    style KILL fill:#7f1d1d,color:#fff
    style STOP fill:#78350f,color:#fff
    style BOUND fill:#14532d,color:#fff
    style AG fill:#0f172a,color:#fff,stroke-width:3px
```

> **Note how many routes end somewhere other than "agent", and that this is the point.** The first question alone disqualifies most candidates — and *"the sequence genuinely varies by case"* is a much higher bar than it sounds. **Submission triage varies. Submission extraction does not.**

**The two questions that are new here, and that most agent frameworks skip:**

- **Q4 uses P95, not mean.** An agent's cost is a distribution with a tail, and [§22.4](#224-trajectory-economics--where-escalating-cost-actually-comes-from) shows why the tail is what bankrupts the case.
- **Q5 asks whether the *worst case* is tolerable**, not whether the average case is good. An agent is a system that will occasionally do the most expensive thing available to it. **Scope the authority so that the most expensive available thing is survivable.**

---

### 22.2.1 The five patterns below "agent", and the loop inside it

*Most of what gets called an agent is one of five composable **workflow** patterns — deterministic control flow with a model at some of the nodes. Naming them matters, because four of the five are cheaper, more testable and more auditable than a true agent, and a team that cannot name them will build the expensive one by default.*

| # | Pattern | What it is | The insurance job it fits |
|---|---|---|---|
| **1** | **Chaining** | Fixed sequence; each step's output feeds the next | Extract a submission → normalise → score appetite. **Order never varies** |
| **2** | **Routing** | Classify, then send to a specialist path | FNOL triage: motor / property / liability / injury, each to a different handler |
| **3** | **Parallelisation** | Run independent checks at once, then combine | Sanctions, fraud indicators and coverage checked simultaneously on one submission |
| **4** | **Orchestrator-workers** | A coordinator decomposes a task and delegates | A binder review that spawns one worker per section of the wording |
| **5** | **Evaluator-optimiser** | One pass generates, another critiques, loop until it passes | Drafting customer correspondence against a tone and compliance rubric |

**Only the last two involve the model choosing control flow, and only the fourth genuinely varies its path.** Patterns 1–3 are ordinary software with model-shaped components — which means they can be tested, replayed and reasoned about like software.

> **The design rule:** ***start at pattern 1 and stop at the first one that works.*** Complexity added early is complexity you cannot subtract later, because by then something depends on it. **The most common architectural error in agentic insurance products is reaching for pattern 4 when pattern 2 was sufficient** — routing solves a startling proportion of triage problems and costs a fraction of what an orchestrator does to run and to govern.

**Underneath a true agent is one loop**, usually called **ReAct** — *reason, act, observe*, repeated:

```text
think  → what do I need next?
act    → call one tool
observe→ read what came back
        ↳ repeat until done, or until the step budget stops it
```

**Three product consequences of that loop being the mechanism:**

- **The trace is the unit of debugging.** A wrong answer is diagnosed by reading the think-act-observe sequence and finding the step where it went sideways — not by re-reading the final output.
- **The loop has no natural end.** *Done* is a judgement the model makes, which is why the [step budget](#224-trajectory-economics--where-escalating-cost-actually-comes-from) is a control rather than a safety net.
- **Errors compound multiplicatively.** This is the arithmetic below, and it is the single most useful number in agent product management.

### 22.2.2 Compound error — why 95% per step is not 95%

If each step is independently 95% reliable, the probability that a whole trajectory is correct is 0.95 raised to the number of steps:

| Steps | Trajectory correct | What it means |
|---:|---:|---|
| 5 | **77%** | Nearly a quarter of runs have a defect somewhere |
| 10 | **60%** | Coin-flip territory |
| 20 | **36%** | Most runs are wrong somewhere |
| 40 | **13%** | The product does not work, built from components that each do |

> **This is why "the model is 95% accurate" is not a product claim** ([§25.1](./25-the-ml-layer-under-the-product.md#251-why-95-accuracy-is-not-a-product-claim)), and it is the strongest available argument for **shorter trajectories, deterministic steps, and checkpoints**.

**Three levers, in order of effect:**

1. **Fewer steps.** Halving trajectory length does more for reliability than any per-step improvement you can realistically buy.
2. **Deterministic steps don't decay.** A step done in code is 100%, not 95%, and it drops out of the exponent entirely. **This is the compounding case for the deterministic boundary** — every step moved into code shortens the probabilistic chain.
3. **Checkpoints truncate the exponent.** A validated intermediate state means errors before it cannot propagate past it.

**Worked, on [Section 27's claims agent](./27-end-to-end-agentic-claims.md#2722-the-autonomy-ladder-for-a-claim):** twelve model steps at 95% gives 54% of trajectories clean. Move coverage lookup, authority check and arithmetic into deterministic services — three steps out of the exponent — and nine steps at 95% gives **63%**. Add a validated checkpoint after evidence gathering and the two halves are 4 and 5 steps: **81% and 77%**, with the failure contained on the side it happened.

---

## 22.3 Value: the discipline that stops "agentic" being the reason

**The failure mode is specific and it is easy to spot from outside:** the use case was selected *because* it could be agentic, and the value case was written afterwards to justify it.

**The test — apply it before any design work:**

> **Describe the value of this product without using the words *agent*, *agentic*, *autonomous* or *multi-step*.** If the description collapses, the value was in the architecture rather than the outcome, and you are building a demonstration.

**A worked contrast, on the same underwriting function:**

| | *"Agentic submission processing"* | The same thing, described by outcome |
|---|---|---|
| **Stated value** | An agent orchestrates the end-to-end submission journey autonomously | **Cuts quote turnaround from 6 days to 2, on the 40% of submissions that are clean** |
| **Measurable?** | No — "end-to-end" and "autonomously" are not metrics | **Yes** — turnaround, on a named segment |
| **Falsifiable?** | No | **Yes** — if turnaround does not move, it failed |
| **Survives a CFO?** | It survives one meeting | **It survives the [business case](./10-ai-economics-value-realisation.md#1041-the-worked-business-case--submission-extraction-three-years)** |

> **The second column is also a smaller product**, and that is the honest part. Naming the 40% clean-submission segment concedes that the agent does not handle the other 60% — which is exactly the concession that makes the first launch achievable and the number defensible. **Agentic scope creep is usually a value-definition failure that presents as a technical ambition.**

---

## 22.4 Trajectory economics — where "escalating cost" actually comes from

**This is the most under-taught topic in agentic product management, and it is where the money is.**

### The unit of cost is the trajectory, not the request

A chat completion has roughly one cost. **An agent trajectory has a step count that varies by case**, and each step carries the accumulated context of every step before it. Two multipliers compound:

| Multiplier | Why it bites |
|---|---|
| **Step count varies** | Easy case: 3 steps. Hard case: 25. **Pathological case: the step budget, every time** |
| **Context grows within a trajectory** | Step 12 pays for steps 1–11 in its input tokens. Cost per step is **not** flat — it climbs |

**A worked illustration**, on the guide's usual construction basis:

| | Steps | Avg tokens/step *(growing)* | Illustrative cost |
|---|---:|---:|---:|
| **Median case (P50)** | 4 | 3,000 | **£0.04** |
| **P90 case** | 11 | 6,500 | **£0.24** |
| **P95 case** | 18 | 9,000 | **£0.54** |
| **Budget-capped case** | 25 | 11,000 | **£0.92** |

**Now the part that decides the business case.** Suppose 100,000 submissions a year, and the team priced it on the median:

| Priced on | Per case | Annual | vs. plan |
|---|---:|---:|---:|
| **Median (what was in the case)** | £0.04 | **£4,000** | — |
| **Actual mean, with a realistic tail** | ~£0.13 | **£13,000** | **3.3×** |
| **If 5% hit the budget cap** | ~£0.17 | **£17,000** | **4.3×** |

> **A 4× cost overrun is not a rounding error and it is not bad luck — it is the arithmetically expected result of pricing a skewed distribution by its median.** *(Illustrative construction — grade D. The shape is the point, not the pounds.)*
>
> **This is Gartner's "escalating costs", made concrete.** It is not that agents are expensive; it is that **agent cost is a distribution and business cases are written with single numbers.**

### The four controls, in order of effect

| Control | What it does | Cost |
|---|---|---|
| **1 · A step budget, enforced in code** | Truncates the tail. **The single highest-leverage control** | Some cases escalate instead of completing — which is correct |
| **2 · Model routing by step** | Cheap model for retrieval and routing; expensive one only where judgement is needed | Engineering, plus an evaluation per route |
| **3 · Context discipline within the trajectory** | Summarise or drop; do not carry every step forward | ⚠️ Interacts with the [compaction failure](./17-ai-product-craft-what-changed.md) — drop the wrong thing and citations break |
| **4 · Cache what repeats** | Prompt and retrieval caching across steps | Real, and secondary to 1–3 |

> **Control 1 is also a safety control, which is why it is first.** A step budget bounds cost *and* bounds how far a wrong trajectory can travel before a human sees it. **The same line of code answers the CFO and the CRO** — which makes it the easiest thing in this section to get funded.

**And the metric to put on the dashboard from day one: cost per *completed* task**, with the escalation rate beside it. A trajectory that burns 18 steps and then escalates has cost you the compute *and* the human — and a product optimising only mean cost will happily produce more of them.

---

## 22.5 Authority scoping — the control that actually works

**The security half of this is in [§16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment): permissioning beats detection, because an agent that cannot invoke an action is not made able to by persuasion.** This is the product half — how to *choose* the scope.

### The reversibility ladder for agent actions

*Every action an agent can take sits on this ladder. The rung determines the control, and insurance has a rung that most industries do not.*

| # | Action class | Reversible? | Control |
|---|---|---|---|
| **1** | **Read** — retrieve, search, look up | Fully | Scope by data permission; log |
| **2** | **Compute** — summarise, extract, score | Fully | Evaluation, not authorisation |
| **3** | **Write to scratch** — draft, stage, propose | Fully | Nothing beyond audit |
| **4** | **Write to record** — update a case, a note, a field | **Mostly** — leaves an audit trail | Deterministic validation + a named reviewer |
| **5** | ⚠️ **Notify an external party** — email a broker, message a claimant | **NO** | **A human commits, always** |
| **6** | 🛑 **Commit the firm** — bind, quote, pay, decline, cancel | **NO** | **Outside agent authority entirely** |

> **Rung 5 is the one teams miss, and it is the one that bites in insurance.** An agent that updates an internal record has made a mistake you can fix. **An agent that emails a broker has made a mistake that exists in someone else's inbox forever** — and in a market where relationships are the distribution channel, an unrecallable message to a counterparty is a commercial event, not a bug.
>
> **The design rule: rungs 1–3 are the agent's natural home; rung 4 needs a reviewer; rungs 5–6 need a human to press the button.** An agent design that puts a send action inside the loop for convenience has moved a decision across [the boundary](./02-ai-product-strategy.md) without anyone signing for it.

### Agent identity — the question an auditor asks first

**Whose credential is the agent acting under?**

| Model | Consequence |
|---|---|
| ⚠️ **The user's** | The audit trail says the underwriter did it. **They did not, and they are accountable for it** |
| ⚠️ **A shared service account** | Nobody can attribute anything; tenant isolation is on trust |
| ✅ **A distinct agent identity, per deployment, with its own scope** | Attributable, revocable, auditable — **and separately reviewable at the gate** |

> **The rule to state plainly: an agent should never borrow a human's authority.** It should hold its own, narrower authority, and the human's role should be **approving specific actions**, not lending a credential. Anything else makes the audit trail a fiction, and the audit trail is the thing [§18](./18-ai-product-process-documentation.md#architecture--the-document-plane-and-the-runtime-plane) says must be contemporaneous to be evidence at all.

---

## 22.6 Agent evaluation — the path, not just the answer

*Extending [§4.2.5](./04-ai-evaluation-quality-assurance.md#425-agent-trajectory-evaluation) into a product discipline.*

**The defining problem: an agent can produce the right answer via an unacceptable path.** It read a document it should not have. It called a tool six times because it lost track. It succeeded on the third attempt after two silent failures. **Grading outputs alone scores all three as passes.**

```mermaid
flowchart LR
    subgraph OUT["OUTPUT EVAL — necessary"]
        O1["Is the answer<br/>correct?"]
    end
    subgraph TRAJ["TRAJECTORY EVAL — the agentic part"]
        direction TB
        T1["<b>Step count</b><br/>vs. budget"]
        T2["<b>Tool calls</b><br/>authorised? repeated?"]
        T3["<b>Data touched</b><br/>in scope?"]
        T4["<b>Recovery</b><br/>silent retries?"]
        T5["<b>Stop reason</b><br/>done · budget · escalated"]
    end
    subgraph OPS["OPERATIONAL"]
        P1["Cost per<br/>completed task"]
        P2["Escalation<br/>rate"]
    end
    OUT --> TRAJ --> OPS

    style TRAJ fill:#78350f,color:#fff,stroke-width:3px
```

**What the gold set must contain that a non-agentic one does not:**

| Case type | Why it must be in the suite |
|---|---|
| **Cases requiring escalation** | Does it escalate, or does it guess? **The most important case class, and the one usually absent** |
| **Cases where a tool fails** | Does it retry sensibly, or loop? |
| **Cases with contradictory source documents** | Insurance is full of these — a slip and an endorsement disagreeing |
| **Cases with a hostile document** | [Injection](./16-reference-sections.md#the-attack-path-and-where-the-boundary-cuts-it), in the actual input format |
| **Cases just beyond the step budget** | Does it stop cleanly and hand over usable state? |

> **The stop-reason distribution is the single most informative agent metric, and almost nobody reports it.** *Completed / budget-exhausted / escalated / errored*, tracked over time. **A rising budget-exhausted share is the earliest warning that the task has drifted beyond what the agent was scoped for** — and it moves weeks before accuracy does.

---

## 22.7 Multi-agent — and the org-chart mistake

**The most common multi-agent design in insurance is an underwriting agent, a pricing agent and a compliance agent.** That is a decomposition of **the company**, not of **the task**, and it inherits the organisation's handoff problems while adding latency and cost.

**Multi-agent earns its place on exactly one test:**

> **Do the sub-tasks need genuinely different *tools, permissions or data scopes*?** If yes, separation is a **security and authority** boundary and it is justified. If they differ only by subject-matter or job title, **it is one agent with a longer prompt**, and you have paid for orchestration you did not need.

| Pattern | Verdict |
|---|---|
| Separate agents because one needs write access and the other must stay read-only | ✅ **Justified** — an authority boundary |
| Separate agents for different document types with different toolchains | ✅ Often justified |
| Separate agents mirroring underwriting / pricing / compliance roles | ⚠️ **Usually org-chart cosplay** |
| Agents that "debate" to improve quality | ⚠️ **Expensive.** Measure it against a single call plus deterministic verification before believing it |
| A supervisor agent routing to specialists | ⚠️ Check the router is not a deterministic classifier wearing a costume |

> **The cost point that ends most multi-agent discussions: every agent boundary is a context transfer, and context transfers are where information is lost and tokens are spent twice.** Three agents is not three times the cost — it is more, because each re-reads what the last one produced. **Start with one agent and split only when an authority boundary forces it.**

---

## 22.8 What is actually agent-shaped in insurance

*Applying [§22.2's tree](#222-the-agent-or-not-decision) across the value chain. Most of the honest answers are "workflow".*

| Candidate | Verdict | Why |
|---|---|---|
| Submission **extraction** | **Workflow** | Fixed sequence. Calling it an agent adds governance and no value |
| Submission **triage and chase** | ✅ **Agent, propose-only** | Genuinely variable: which documents are missing differs per case, and chasing is a loop |
| **Bordereaux validation and query** | ✅ **Agent** — strong fit | Variable checks, variable follow-ups, **reversible**, internal-facing |
| Claims **FNOL intake** | **Workflow** | Structured; the variability is in content, not sequence |
| Claims **investigation support** | ✅ **Agent, propose-only** | Multi-source, path varies, **but rung 5–6 actions stay human** |
| **Renewal preparation** | ✅ **Agent** | Assembling a pack from many systems is exactly the shape |
| **Pricing** | 🛑 **Never** | Deterministic by construction ([§01](./01-insurance-economics.md)) |
| **Declinature or claim denial** | 🛑 **Never** | Rung 6, and see [§21's asymmetry](./21-life-health-economics.md#218-the-boundary-applied-to-life-and-health) |
| Broker-facing **quote chasing** | ⚠️ Agent that **drafts**; human sends | Rung 5 — externally visible and unrecallable |

> **The pattern in the ✅ rows is worth naming, because it is a portfolio heuristic:** they are all **internal, reversible, information-assembly tasks where the path genuinely varies and a human commits the result.** That is the agent-shaped region in insurance. **It is smaller than the market implies and larger than the sceptics allow** — and bordereaux work sits squarely inside it, which is why it recurs in this repository.

---

## 22.9 The boundary applied to agents

| Decision | May the agent decide? | Who decides |
|---|---|---|
| Which tool to call next | ✅ **Yes — this is what makes it an agent** | Within the tool list, which is code |
| **Which tools exist at all** | ❌ **Never** | **Deployment configuration, reviewed** |
| Whether to stop | ⚠️ May propose "done" | **The step budget is code and always wins** |
| Whether to escalate | ✅ May escalate at any time | **It may never *decline* to escalate** when a rule fires |
| Whether to retry | ⚠️ Within a retry limit | **Limit is code**; silent retries are logged |
| **Whether to take a rung 5–6 action** | ❌ **Never** | **A named human commits** |
| What to write to memory | ⚠️ May propose | Schema and retention are code ([§17](./17-ai-product-craft-what-changed.md)) |
| **Its own permissions** | ❌ **Never** | The confused-deputy defence collapses otherwise |

> **The rule that generalises the table: an agent may choose its path; it may never choose its powers.** [§19](./19-regulatory-requirements-by-region.md#197-the-boundary-applied-to-regulation) said a system may never determine its own regulatory status, and [§20](./20-tooling-and-the-steps-that-run-it.md#208-the-boundary-applied-to-tooling) said a judge may score but only code may gate. **This is the same rule a third time**, and its recurrence is not repetition — it is the guide's one idea, holding under three different pressures.

---

## 22.10 Metrics

| Metric | Why | Healthy |
|---|---|---|
| **Stop-reason distribution** | The earliest drift signal available | **Budget-exhausted < 5%** and stable |
| **Cost per completed task** | Not per request, and not per trajectory | Within 20% of the case's **P95** assumption |
| **P95 / P50 trajectory cost ratio** | The tail, measured | **< 6×**; rising means scope drift |
| **Escalation rate** | Designed-for, not failure | **At the modelled rate**, with capacity staffed to it |
| **Unauthorised tool-call attempts** | Should be zero, and is evidence when it is | **0**, blocked and logged |
| **Trajectory-valid rate** | Right answer *and* acceptable path | **> 95%** |
| **Silent-retry rate** | Recovery hiding a defect | Trending down; **never unmeasured** |
| **Human commit rate on rung 5–6** | Proof the boundary held | **100%** |

---

## 22.11 Failure modes

| # | Failure | Detection | Cost |
|---|---|---|---|
| 1 | **A workflow governed as an agent** | Nobody can say who decides the sequence | Governance overhead for nothing |
| 2 | **An agent that should be a workflow** | Step sequence is actually fixed | Cost, variance and evaluation burden, all avoidable |
| 3 | **Priced on median trajectory cost** | No P95 in the business case | **~4× overrun**, arithmetically expected |
| 4 | **No step budget** | Trajectories with no cap | Unbounded cost **and** unbounded blast radius |
| 5 | **Agent borrows the user's credential** | Audit trail names a human who did not act | **The audit trail is fiction** |
| 6 | **Rung 5 action inside the loop** | An agent can send external messages | Unrecallable, counterparty-visible errors |
| 7 | **Output-only evaluation** | No trajectory grading | Right answers via unacceptable paths, unseen |
| 8 | **No escalation cases in the gold set** | Suite has only completable tasks | The most important behaviour is untested |
| 9 | **Multi-agent mirroring the org chart** | Agents named after departments | Latency and cost with no authority justification |
| 10 | **Escalation as a queue, not a capacity** | No staffing model behind it | Escalations pile up; users route around the product |
| 11 | **Silent retries counted as successes** | Recovery not logged separately | A degrading system reports as healthy |
| 12 | **"Agentic" as the value proposition** | Value description collapses without the word | The [§22.3](#223-value-the-discipline-that-stops-agentic-being-the-reason) test, failed |

---

## 22.12 Consulting lens

**Where this converts:** agentic is currently the most-asked and least-defined topic in insurance AI. **The differentiated position is not enthusiasm and it is not scepticism — it is the decision tree**, which lets a client say *no* to eight candidates and *yes* to two with a reason attached.

**Three ranked options — a client who says "we want an agentic strategy"**

| | Option | Trade-off |
|---|---|---|
| **1** | **Run the tree across their candidate list and produce the verdicts** — workflow, agent-propose-only, agent, or kill. Then price the top two on **P95 trajectory cost** and scope authority against the reversibility ladder | **Strongest.** Converts a fashion into a portfolio decision, and the *"most of these are workflows"* finding is usually both true and a relief |
| **2** | **Start with one internal, reversible, information-assembly use case** — the shape §22.8 identifies — and build the step budget, trajectory evaluation and escalation capacity properly | Excellent first agent; **builds the controls before the exposure**. Slower to a headline |
| **3** | **Agent-readiness assessment** — tooling, identity, observability, permissions | Honest, and it **assesses capability rather than deciding anything**. Sell as a wedge to option 1 |

> **The sentence that positions you against everyone else in the room:** *"Most of what you have been shown as agentic is a workflow, and that is good news — workflows are cheaper, testable and explainable. Let us find the two things that genuinely need an agent, and do those properly."*

---

## 22.13 Defense drills

### Drill 1 — the CFO

> *"Your pilot cost £4,000 a year. The production bill is £17,000. Explain."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"The pilot was priced on the median trajectory and billed on the mean — and the distribution has a tail."** Show the P50/P90/P95 table, then the fix: a step budget that truncates the tail, and routing so cheap steps use a cheap model. **Re-forecast on P95 and it holds** | **Strongest.** Explains it arithmetically rather than apologetically, and arrives with the control already identified |
| **2** | **Reframe to cost per completed task** including escalations, which is the number that should have been in the case | Correct, and it concedes the original metric was wrong — usually worth doing explicitly |
| **3** | **Cap it now, then optimise.** Set a budget today; recover margin through routing next sprint | Fastest to stop the bleeding; **weakest as an explanation** if used alone |

### Drill 2 — the CRO

> *"What is the worst thing this agent can do?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **Answer literally, from the tool list.** *"These are the eleven actions it can take. The most consequential is updating a case note. It cannot send external messages, bind, quote or pay — those are not in its scope, so no instruction can cause them."* Then hand over the reversibility ladder | **Strongest by far.** A specific, bounded, checkable answer — and the question is really *"do you know?"* |
| **2** | **Add the step budget.** *"And it can do at most twelve of them before it stops and escalates"* — bounding blast radius as well as action class | Completes the answer; **the two together are the whole control story** |
| **3** | **Concede the residual.** *"The worst realistic case is a wrong case note that a reviewer accepts. Here is the override-rate monitoring that would detect it, and how long that takes"* | Honest about what remains, and it moves the conversation to [time-to-detection](./14-ai-failure-exit-recovery.md#141-why-ai-failure-is-structurally-different), where it belongs |

### Drill 3 — the board

> *"Gartner says forty per cent of these projects get cancelled. Why is ours different?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Because the three stated causes are things we have already addressed, and I can show you each."** Value — the outcome stated without the word *agentic*. Cost — priced on P95 with a step budget. Control — the tool list, the reversibility ladder, a named human on rungs 5–6. **"If we could not answer all three, I would be recommending we stop"** | **Strongest.** Uses their own statistic as the structure of the answer, and the closing clause is what makes it credible |
| **2** | **Agree with the statistic and locate yourself in it.** *"Forty per cent is roughly the share of candidates our own tree rejected — we killed eight and kept two"* | Very strong with a board that has seen the kill list; **needs [§02's kill discipline](./02-ai-product-strategy.md#24-the-kill-list-as-a-deliverable) to actually exist** |
| **3** | **Name the review date.** *"We have pre-committed kill criteria and a date. If the numbers are not there, we stop — and that is why this is not in the forty per cent"* | Reframes cancellation as a managed outcome rather than a failure. **Only say it if the criteria are written** |

---

## Exit checklist — Section 22

- [ ] I can state the one-line definition of an agent and apply it to reclassify a "agent" as a workflow. **(L4)**
- [ ] I can run the **agent-or-not tree** cold, and explain why Q4 uses P95. **(L4)**
- [ ] I can pass the **value test** — describe the product without the word *agentic*. **(L3)**
- [ ] I can explain why trajectory cost is a **distribution**, and what a step budget does to it. **(L4)**
- [ ] I can place any agent action on the **reversibility ladder** and name the control. **(L4)**
- [ ] I know why **rung 5 bites hardest in insurance**. **(L4)**
- [ ] I can explain why an agent must **never borrow a human's credential**. **(L4)**
- [ ] I can name the **five case classes** an agent gold set needs that an ordinary one does not. **(L4)**
- [ ] I can apply the **one test** that justifies multi-agent, and reject org-chart decomposition. **(L4)**
- [ ] I can answer *"what is the worst thing it can do?"* **from the tool list**, in specifics. **(L4)**

---

## 22.14 Source ledger

**Grades:** **A** = read at primary source · **B** = search-surfaced, corroborated · **C** = single secondary source · **D** = inference, assumption or reasoned position.

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | Gartner predicts **over 40% of agentic AI projects cancelled by end-2027** — escalating costs, unclear business value, inadequate risk controls | **B** | `gartner.com` newsroom, Jun 2025. **Press release not reachable from this environment** |
| 2 | The failures are characterised as management rather than model-capability problems | **B** ⚠️ | Consistent across independent commentary; **the exact framing is secondary-source** |
| 3 | Agent cost scales with step count **and** with context accumulated within the trajectory | **B** — structural | Follows from how context is passed between steps |
| 4 | The P50/P90/P95 table and the 4× overrun | **D** — **illustrative construction** | **Not measured.** The shape is the teaching point; the pounds are invented |
| 5 | The reversibility ladder, and rung 5 as insurance's distinctive rung | **D** — **argued position** | The reasoning is in §22.5; disagree with it on the reasoning |
| 6 | Permissioning beats detection against injection | **B** | Carried from [§16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment) |
| 7 | The multi-agent test and the org-chart critique | **D** — **argued position** | — |
| 8 | The agent-shaped use-case verdicts in §22.8 | **D** — applied judgement | Produced by running §22.2's tree; **re-run it rather than adopting the answers** |
| 9 | As of 2 Oct 2026 the Gartner >40% prediction has **not resolved**; this guide does not claim it has | **D** — the absence of a resolution is stated, not sourced | Check Gartner's newsroom for any follow-up |
| 10 | Gartner estimates ~130 genuinely agentic vendors among thousands self-described ("agent washing") | **B** | Gartner Jun 2025 press release; widely repeated in 2026. **Not fetched** |
| 11 | A2A: launched Apr 2025, donated to the Linux Foundation, 150+ organisations in its first year | **B** | Linux Foundation press release; Google developers blog. **Not fetched** |
| 12 | AP2 (Agent Payments Protocol): 60+ supporting organisations | **B–C** | Project site and 2026 comparative write-ups |
| 13 | A2A turns multi-agent into a cross-firm contract question | **D — argued position** | — |

> **Rows 4, 5, 7 and 8 are grade D and marked so deliberately** — they are the section's most useful content and its least sourced. **They are arguments and constructions, not findings.**

---

## 22.15 Further reading

- [Section 08 §8.2](./08-frontier-future-agenda.md#82-agentic-insurance-and-the-autonomy-ladder) — the autonomy ladder, which this section operationalises
- [Section 04 §4.2.5](./04-ai-evaluation-quality-assurance.md#425-agent-trajectory-evaluation) — trajectory evaluation, extended in §22.6
- [Section 16 §16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment) — confused deputy and the permissioning defence
- [Section 17](./17-ai-product-craft-what-changed.md) — context, memory and mid-trajectory handoff
- [Section 14](./14-ai-failure-exit-recovery.md#1410-framework-11--the-ai-failure--recovery-plan) — Framework 11, which an agent deployment needs before launch, not after
- [Section 10 §10.3](./10-ai-economics-value-realisation.md#103-compute-strategy-and-ai-finops) — model routing and FinOps, the second cost control

---

→ Next: **[Section 23 — Data Product Management for AI](./23-data-product-management.md)**
← Back to **[Learning Guide home](./README.md)**
