# Section 05 — Process & Decision Intelligence

**Domain 11 · [Master roadmap §4.8](../insurance-ai-master-roadmap.md) · Fifth in the §18 build order**

> **Rated 1/5 current against 5/5 target — the largest raw gap in the capability model, and the only domain with *zero* coverage in the 39-module library.** It is fifth in the build order for a reason the register states plainly: it *supplies the evidence base for everything else.*
>
> Sections 01–04 give you the arithmetic, the allocation discipline, the permission structure and the proof mechanism. All four consume a number that has to come from somewhere. **This is where that number comes from — and the alternative is a workshop.**
>
> **The T-shape stopping condition, and note it is *medium* depth, not vertical:** deep enough when you can **scope a process-mining study, read its output, and turn it into a portfolio decision.** Too deep when you are operating the mining tool yourself or building the event-log pipeline.

---

## Visual overview — opinion vs. evidence

```mermaid
flowchart TB
    subgraph OP["THE WORKSHOP ROUTE — what most engagements do"]
        direction TB
        W1["Interview 12 people"] --> W2["Score pain points<br/>frequency × time × error cost"] --> W3["<b>A ranked list<br/>of opinions</b>"]
        W3 --> W4["Business case built on<br/>an <b>assumed</b> before-state"]
        W4 --> W5["<b>Value realisation<br/>unprovable</b><br/><i>no baseline to compare to</i>"]
    end
    subgraph EV["THE EVIDENCE ROUTE"]
        direction TB
        E1["Extract the event log<br/>from the core system"] --> E2["Measure what<br/>actually happened"] --> E3["<b>A measured baseline</b>"]
        E3 --> E4["Business case on a<br/><b>real</b> before-state"]
        E4 --> E5["<b>After-measurement using<br/>the same instrument</b><br/><i>same log, same query, run twice</i>"]
    end

    OP -.->|"the upgrade"| EV

    style W3 fill:#78350f,color:#fff
    style W5 fill:#7f1d1d,color:#fff
    style E3 fill:#1e3a5f,color:#fff
    style E5 fill:#14532d,color:#fff,stroke-width:3px
```

---

## 5.1 What process mining is, and why it changes the conversation

**Process mining reconstructs how a process actually ran, from the timestamps your systems already record.** Every policy admin system, claims system and workflow tool writes events: *submission received, assigned, information requested, re-assigned, quoted, bound.* Each has a case ID, an activity name and a timestamp. That triple is all you need.

From it you can derive, without asking anyone:

- **The real process map**, including the paths nobody documented
- **How many variants** exist — often hundreds where the SOP describes one
- **Where time goes** — waiting vs. working, and they are wildly different numbers
- **Rework loops** — steps that repeat
- **Conformance** — where reality departs from the documented process
- **Bottlenecks** — where queues build

### The worked example the register preserves

```text
10,000 submissions — from the system's own event log:
  37% required manual rework
  22% stalled awaiting missing information
  14% involved duplicate data entry
   8% passed an approval loop that changed nothing
```

**Read those four lines as a strategist, because each implies a different intervention:**

| Finding | The AI reading | The *better* reading |
|---|---|---|
| **37% rework** | Automate the rework | *Why* is it reworked? If inputs are incomplete, fix intake — the rework is a symptom |
| **22% stalled awaiting information** | Draft the chaser email automatically | **Detect the gap at intake instead**, before the submission is queued. This is the highest-value AI intervention in the list and it is invisible without the log |
| **14% duplicate data entry** | Extraction | Often a genuine integration problem. AI may be the expensive fix for a missing API |
| **8% approval loop that changed nothing** | — | **Delete the loop. Free, instant, needs no AI.** |

> **The last row is the most commercially valuable line in this section.**
>
> Process mining routinely shows the biggest available win needs no AI at all. **And a consultant who opens by finding value that needs no AI is trusted with the AI decisions that follow** — which is a positioning asset no amount of technical credibility buys.

### What it upgrades downstream

Three specific upgrades, and they map onto the three preceding sections:

1. **[The Allocation Model](./02-ai-product-strategy.md#23-the-allocation-model) gets an empirical denominator.** Its weakest input was always "value," estimated. Now it is measured, and the estimate stops being negotiable.
2. **[The business case](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) gets a real before-state.** The four benefit corrections are much easier to argue when the baseline came from the client's own systems rather than your assumption — particularly the fourth, *administrative time is not uniformly compressible*, which the log lets you segment properly instead of applying a flat percentage.
3. **Value realisation gets an after-measurement using the same instrument.** Same event log, same query, run twice. **That is the strongest attribution argument available to a consultant**, and it is exactly what a CFO asks for and rarely receives.

---

## 5.2 The techniques, and what each is for

| Technique | What it does | When to use it | Stopping point |
|---|---|---|---|
| **Process discovery** | Builds the map from the log | Always, first | You read the map; you do not build the algorithm |
| **Conformance checking** | Compares reality to the documented process | Compliance, delegated authority oversight | Know that it exists and what it proves |
| **Bottleneck / waiting-time analysis** | Separates working time from waiting time | Cycle-time cases | Read it; act on it |
| **Rework / loop analysis** | Finds repeated steps | Quality and intake problems | Read it |
| **Variant analysis** | How many distinct paths exist | Standardisation, automation feasibility | Read it — **the variant count decides automatability** |
| **Task mining** | Desktop-level capture of what people do between systems | When the work happens in Excel and email, i.e. specialty | Know the privacy implications |
| **Process simulation** | Models the effect of a change before making it | Capacity planning | Horizon awareness only |
| **Digital twin of a process** | Live simulated mirror | Rarely justified | Horizon only |

### Variant count is the number to ask for

If a process has **6 variants covering 90% of volume**, it is automatable. If it has **340 variants with no path above 4%**, it is not — and any automation business case built on the "standard" path is fiction. **This single number kills more bad automation cases than any other piece of evidence**, and it takes one query to produce.

### The insurance-specific obstacle: event logs are often absent

**This is the objection you will meet, and it has a real answer.** Legacy policy admin systems frequently do not emit clean events; specialty and London Market work happens in email and spreadsheets that no workflow tool observes.

| Situation | Route |
|---|---|
| Modern PAS / claims system | Event log exists — extract it |
| Legacy core, no event stream | Reconstruct from **audit tables, status-change history and document timestamps**. Cruder, usually sufficient |
| Work happens in email/Excel | **Task mining**, or instrument the workflow you are about to build |
| Nothing usable | **Instrument first, measure second.** Build the baseline capture *into* the pilot — and say plainly that the first release exists partly to create the measurement |

> **The move that saves the engagement when logs do not exist:** make instrumentation a deliverable of the first build. It costs little, it is invisible to the user, and it converts the second use case's business case from an argument into a query. This is also [Section 02's](./02-ai-product-strategy.md#257-strategic-sequencing--path-dependency) sequencing rule applied — the first project's job is partly to leave something behind.

### 5.2.1 The worked study scope — what to ask for, and what you get

*A mining study fails at the data-request stage more often than at the analysis stage. Here is the scope, sized so a client can say yes to it in one meeting.*

> #### **Process intelligence baseline: commercial property submission intake** · 3 weeks
>
> **The question:** where does the time actually go between a submission arriving and a quote leaving, and which of it needs no AI?
>
> **The data request — four fields, one table.** This is the whole ask, and stating it this small is what gets it approved:
>
> | Field | Example | Why |
> |---|---|---|
> | **Case ID** | Submission reference | Ties events into one journey |
> | **Activity** | `received` · `assigned` · `info_requested` · `quoted` | The step |
> | **Timestamp** | ISO datetime | Ordering and duration |
> | **Resource** *(optional)* | Team or role — **not individual name** | Handoffs, without surveillance |
>
> *Twelve months, all outcomes including declined and lapsed. **Declined submissions are where the interesting variants live**, and they are the ones most often filtered out of an extract.*
>
> **What comes back, in this order:** the real process map with its variant count · waiting time vs. working time · rework loops · the top five variants by volume and by duration · **the steps that change no outcome**.
>
> **What it costs the client:** roughly a day of data-engineering time. **What it must produce:** a portfolio decision, not a map.

**Three requests to make explicitly, because their absence is what makes a study unusable:**

1. **Include the failures.** Declined, lapsed and withdrawn cases carry the rework and the stalls. An extract of successful quotes only will show you a process that works.
2. **Ask for role, not name.** It answers every handoff question and it removes the [surveillance objection](#57-failure-modes) before anyone raises it.
3. **Ask for the *first* and *last* timestamp per case separately from the events** — it is the cheapest cross-check that your extract is complete.

### 5.2.2 Reading the output — three numbers, in this order

| Read | Number | What it decides |
|---|---|---|
| **1st** | **Variant concentration** — how many paths cover 80% of volume | Automatability. Six paths is a candidate; three hundred is not, and no business case built on "the standard path" survives |
| **2nd** | **Waiting vs. working** | Usually 80/20 waiting. **Waiting is rarely fixed by a model** — it is fixed by removing a queue, a handoff, or an approval |
| **3rd** | **Rework rate and its trigger** | If rework follows incomplete intake, the intervention is *gap detection at intake*, not faster rework |

> **Read them in that order and the third finding usually reframes the first two.** Teams that lead with rework rate end up automating rework; teams that lead with variants and waiting find the intake defect that caused it.

---

## 5.2.1 The craft the event log does not replace

*This section argues evidence over opinion, and it is right. But **an event log tells you what happened and never why**, and the gap between those two is where most product mistakes live. Three techniques close it, and none of them is "run a workshop".*

| Technique | What it is | What it gets you that the log cannot |
|---|---|---|
| **Shadowing** | Sit beside the handler for a full day and watch, without interrupting | **The workarounds.** The spreadsheet beside the system, the sticky note, the colleague they always ask. None of it is in the event log, and it is usually where the real process lives |
| **Contextual inquiry** | Watch them work, and ask *"why did you just do that?"* at the moment they do it | The reasoning behind a step, captured **while it is still available**. Asked in a meeting a week later, the same question gets a rationalisation |
| **The retrospective walkthrough** | Take one real, completed case and walk it end to end with the person who handled it | Sequence, exceptions and the decision points — **anchored to a real artifact rather than to a remembered average** |

> **The finding that makes this worth the day it costs:** ***the process people describe is the process as designed; the process you observe is the process as run.*** In insurance the gap is consistently largest at handoffs — between underwriting and operations, between claims and the supply chain — and **the handoff is exactly where AI products are usually inserted.**

### Non-leading questions — the discipline that stops discovery confirming what you brought

A leading question returns your own hypothesis with a customer's name on it. Four substitutions, and the difference is not cosmetic:

| ❌ Leading | ✅ Non-leading |
|---|---|
| *"Would AI help with the submission backlog?"* | *"Walk me through what happened to the last submission you handled."* |
| *"Is the manual re-keying frustrating?"* | *"What did you do between receiving that and quoting it?"* |
| *"Would you trust an AI recommendation?"* | *"Tell me about a time you overrode a system recommendation. What did you check?"* |
| *"How much time would this save?"* | *"How long did that one take, start to finish?"* |

**Three rules that carry most of the value:**

1. **Ask about the last time, not the usual time.** *"What usually happens"* returns an idealised average. *"What happened last Tuesday"* returns a real case with its exceptions intact.
2. **Ask for the artifact.** *"Can you show me that email?"* Documents are evidence; recollections are testimony.
3. **Follow the frustration, not the feature.** When someone sighs, stop and ask what just happened. **That reaction is the most reliable signal in the room**, and it is almost never what they said they wanted when the meeting opened.

> **How this fits the section's argument rather than contradicting it:** **the event log sizes the problem; the observation explains it.** Use mining to find where time and rework concentrate, then go and watch *that* step. **Observation without the log picks the loudest process; the log without observation optimises a step nobody minded.**

**And the honest limit:** none of this is a substitute for the [measured baseline](#521-the-worked-study-scope--what-to-ask-for-and-what-you-get). Interviews cannot produce a number you can defend at [Gate C](./18-ai-product-process-documentation.md#181-the-stage-model), and a business case built on what people said takes them is the [§10](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it) failure in its purest form.

---

## 5.3 Decision intelligence — and the question that reframes an entire programme

**Insurance is a decision business.** Strip away the documents and the systems and the industry is seven recurring decisions:

```mermaid
flowchart LR
    D1["Should we<br/><b>underwrite</b> it?"] --> D2["At what<br/><b>price</b>?"] --> D3["With what<br/><b>coverage</b>?"]
    D3 --> D4["Should we<br/><b>refer</b> it?"] --> D5["Should we<br/><b>investigate</b> it?"] --> D6["Should we<br/><b>pay</b> it?"] --> D7["Should we<br/><b>renew</b> it?"]

    style D1 fill:#1e3a5f,color:#fff
    style D6 fill:#7c2d12,color:#fff
```

Everything else — extraction, summarisation, search, drafting — exists to serve one of these seven. That observation produces the question that lands hardest in an executive conversation:

> ### *"GenAI improved how fast we produce information. It did not improve the decisions the information was for. Which decisions actually got better, and how would you know?"*

**Why it lands:** most GenAI portfolios are information-production portfolios. They make the inputs to decisions faster and cheaper. Whether the *decisions* improved is usually unmeasured and often unconsidered — and per [Section 01](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide), decision quality is where the loss ratio lives while information production is where the expense ratio lives. **The question is the bridge between the two sections**, and it is the single most useful sentence in this domain.

### The decision inventory

The deliverable that operationalises it. For each recurring decision:

| Field | Example — *should we refer this submission?* |
|---|---|
| **The decision** | Refer to a senior underwriter, or handle at this authority |
| **Who makes it** | Underwriter, within a written authority limit |
| **What it rests on** | Appetite guidelines, limit, industry, loss history, aggregation position |
| **How often** | ~4,000/year |
| **Current quality** | Unmeasured — *the usual answer, and the finding* |
| **What "better" means** | Fewer unnecessary referrals without more missed ones |
| **How we would know** | Referral rate by segment, and outcome of referred vs. non-referred cases |
| **Decision rights** | Underwriter decides; the system may sort and explain |
| **Automate or augment?** | **Augment** — blast radius on a wrongly-unreferred risk is high |

**Running this across the seven decisions takes a week and it consistently produces two findings:** most decisions have no quality measurement at all, and the decisions with the largest financial consequence are the ones with the least instrumentation. Both are useful, and neither requires a model.

### Automation vs. augmentation — a decision-level judgement

| | Automate the decision | Augment the decision |
|---|---|---|
| **Volume** | High | Low to medium |
| **Severity** | Low | High |
| **Variant count** | Few | Many |
| **Reversibility** | Reversible before it lands | Consequential once made |
| **Insurance examples** | Straightforward motor FNOL triage; low-value settlement within a band | Casualty reserving; specialty pricing; declinature; SIU escalation |

**This is [Section 01's](./01-insurance-economics.md#17-lines-of-business--and-what-makes-a-line-ai-friendly) line-of-business rule applied one level down** — at the level of the individual decision rather than the line. A single line contains both kinds, which is why "automate claims" is never a coherent strategy and "automate the triage decision for motor claims under £2,000 with no injury" is.

### Explainable decisioning and decision rights

Two things a regulated decision needs beyond a correct answer:

- **An explanation faithful enough to act on.** Per [Section 04](./04-ai-evaluation-quality-assurance.md#422-citation-verification--the-pattern-to-teach-above-all-others), a citation that resolves to a source clause beats a generated rationale, because one can be verified and the other can only be believed.
- **Decision rights, mapped.** Who decides, who may override, who is consulted, who is merely informed. This is where this section meets [Section 03's](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) accountability architecture — **decision rights are the input to it.** Mapping decision rights before designing the system is what makes the review standard writable afterwards.

### 5.3.1 "We have a claims leakage problem" — the decomposition that comes before any AI

*A CXO who says this has named a symptom. The first job is to ask **where** the money leaves, because each place has a different owner, a different measure and a different kind of tool — and half of them are not AI problems at all.*

```mermaid
flowchart LR
    L["Claims leakage:<br/>paid more than the policy and facts support"] --> A["Coverage<br/>interpretation"]
    L --> B["Fraud and<br/>opportunism"]
    L --> C["Reserve<br/>accuracy"]
    L --> D["Payment<br/>accuracy"]
    L --> E["Supplier and<br/>repair cost"]
    L --> F["Subrogation and<br/>recovery"]
    L --> G["Human error<br/>and inconsistency"]
    L --> H["Process delay<br/>cost"]
    L --> I["Data quality"]
    L --> J["Weak controls"]
```

| # | Where it leaks | How to measure it | Typical first tool | AI pattern, if any ([§46.4](./46-choosing-the-pattern.md#464-the-pattern-catalogue)) | Taught in |
|---|---|---|---|---|---|
| 1 | **Coverage interpretation** — paying what the policy excludes, or refusing what it covers | Sample audit against the wording | Wording-aware checklist; coverage review | RAG with citation, human decides | [§24](./24-rag-retrieval-product-design.md) · [§27](./27-end-to-end-agentic-claims.md) |
| 2 | **Fraud and opportunism** | Referral hit-rate; confirmed-fraud rate | Rules, then network/graph and anomaly | Anomaly · Graph · ML | [§35](./35-model-families.md) · [§49.4](./49-what-insurers-have-actually-deployed.md#494-claims-in-production) |
| 3 | **Reserve accuracy** | Reserve movement vs final settled | Reserving rules and actuarial review | ML on development patterns (assist, never sets) | [§25](./25-the-ml-layer-under-the-product.md) |
| 4 | **Payment accuracy** | Duplicate and overpayment audit | **Deterministic controls** — idempotency, limits, two-key release | Rules; not AI | [§16.6.1](./16-reference-sections.md#1661-the-ai-failure-mode-library--thirty-modes-where-each-is-taught-how-it-is-caught) |
| 5 | **Supplier and repair cost** | Cost vs network benchmark | Panel management and estimating | Vision estimating · Optimisation | [§35](./35-model-families.md) |
| 6 | **Subrogation and recovery** | Recoveries identified ÷ recoverable | Recovery triage | Classification · RAG on liability facts | [§49.4](./49-what-insurers-have-actually-deployed.md#494-claims-in-production) |
| 7 | **Human error and inconsistency** | Spread of outcomes across handlers on like claims | Guidance, peer review, decision support | Copilot with a human on the commit | [§27](./27-end-to-end-agentic-claims.md) |
| 8 | **Process delay cost** | Time-to-first-contact; storage and rental cost of delay | Process mining | [Process mining](#51-what-process-mining-is-and-why-it-changes-the-conversation) · Workflow | [§05](#52-the-techniques-and-what-each-is-for) |
| 9 | **Data quality** | Missing/incorrect fields on settled claims | Validation at capture | Rules · Extraction | [§23](./23-data-product-management.md) · [§33](./33-document-and-multimodal-ai.md) |
| 10 | **Weak controls** | Authority-limit breaches; audit exceptions | Control redesign | Rules; Anomaly on exceptions | [§36](./36-model-risk-management.md) |

**The three habits that keep the exercise honest.** (1) **Size each bucket from the file**, not from the vendor deck — a sample of 200 settled claims, re-read by a senior handler, gives each row a number with an interval. (2) **Do not let AI claim the buckets that controls own** — rows 4 and 10 are deterministic and are cheaper to fix without a model. (3) **Leakage reduction is indemnity**, which is 5–7× the expense base ([§01](./01-insurance-economics.md)); it is measured against a holdout or it is not claimed ([§10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it)).

*Graded D: the ten-bucket tree is a construction for organising the first conversation; the categories are common in claims practice but no single published taxonomy is claimed.*

---

## 5.4 Intelligent process re-engineering

The register's formula:

> **Process Mining + GenAI + Agents = Intelligent Process Re-engineering**

Read as a sequence rather than a slogan, it is a method:

```mermaid
flowchart LR
    A["<b>1 · MINE</b><br/>measure what<br/>actually happens"] --> B["<b>2 · REMOVE</b><br/>delete the loop that<br/>changes nothing<br/><i>free, no AI</i>"]
    B --> C["<b>3 · REDESIGN</b><br/>fix intake so the<br/>rework stops<br/><i>process, not model</i>"]
    C --> D["<b>4 · AUGMENT</b><br/>GenAI on the<br/>reading-heavy steps"]
    D --> E["<b>5 · ORCHESTRATE</b><br/>agents across steps,<br/>where failure is<br/>detectable and reversible"]
    E --> F["<b>6 · RE-MEASURE</b><br/>same log · same query<br/><i>the attribution argument</i>"]

    style B fill:#14532d,color:#fff
    style C fill:#14532d,color:#fff
    style E fill:#78350f,color:#fff
    style F fill:#1e3a5f,color:#fff,stroke-width:3px
```

**Steps 2 and 3 come before any AI, and that ordering is the whole point.** Applying AI to a broken process industrialises the breakage — the register's own signal that the answer should be *no* ([§4.15.5](../insurance-ai-master-roadmap.md)). A programme that starts at step 4 automates the 8% approval loop that changed nothing, and reports it as a productivity win.

**Step 5 carries the agentic caveat unchanged:** *agentic is a claim you earn by being able to detect and reverse failure.* Process re-engineering does not relax that test; it only tells you where the multi-step work is.

---

## 5.5 The boundary applied to process & decision intelligence

| Activity | Model may **propose** | Only code / humans may **decide** |
|---|---|---|
| Event-log extraction | — | **Deterministic.** A model must never infer events that were not logged |
| Process map construction | Summarise the map in plain language for an executive | The map itself — it is arithmetic over timestamps |
| Variant / bottleneck statistics | Explain and narrate | **Every figure.** These become baselines in a business case |
| Root-cause hypotheses | **Propose candidates** — a genuinely good use | Which cause is real, and what to do about it |
| Decision inventory | Draft it from documentation and interviews | Decision rights and authority limits |
| The recommendation | Draft the narrative | Automate vs. augment — a risk-appetite judgement |

> **The rule:** the model may **narrate and hypothesise over the measurement**. It may not **produce the measurement**, because the measurement is about to become the baseline in a business case a CFO will audit — and per [Section 01](./01-insurance-economics.md#19-the-boundary-applied-to-economics), nothing that lands in a financial argument may be model-generated.

---

## 5.6 Metrics

| Metric | Reads | Watch for |
|---|---|---|
| **Variant count / concentration** | Automatability | No path above 5% → automation case is fiction |
| **Rework rate** | Upstream quality | Falling rework after an *intake* change is the cleanest AI attribution available |
| **Waiting vs. working time** | Where the cycle time really is | Usually 80/20 waiting — and waiting is rarely fixed by a model |
| **Conformance rate** | Control effectiveness | Delegated authority oversight lives here |
| **Touch count per case** | Handoff cost | The metric that survives the second-order effect better than handling time |
| **Decisions with a quality measure** | Decision-intelligence maturity | Usually near zero — the finding itself |
| **Straight-through rate by segment** | Automation reach | Blended STP rates hide everything; always segment |

---

## 5.7 Failure modes

| # | Failure | Shows up as | Detection | Cost |
|---|---|---|---|---|
| 1 | **Mining a process you then don't change** | A beautiful map, no decision | Was a decision made in the readout? | The study cost, and credibility |
| 2 | **AI applied to a broken process** | Automating the loop that changed nothing | Did steps 2–3 run before step 4? | Industrialised waste, reported as a win |
| 3 | **Blended metrics hiding the truth** | "Average cycle time 6 days" | Segment by variant | The averages are meaningless; decisions built on them are wrong |
| 4 | **Log absent, study abandoned** | "We can't do this, no event data" | Were audit tables and status history checked? | Falls back to workshop opinion |
| 5 | **Log present but incomplete** | Map missing the email-and-Excel middle | Compare log volume against known case volume | A map that is confidently wrong |
| 6 | **Information production mistaken for decision improvement** | Faster summaries, unchanged decisions | Ask which of the seven decisions got better | Expense-ratio work sold as loss-ratio value |
| 7 | **Task mining without consent** | Desktop capture deployed to unaware staff | Was it consulted? | Works-council escalation, trust destroyed permanently |
| 8 | **Baseline not re-run after** | No after-measurement | Was the same query scheduled for month 6? | The attribution argument, lost |

**Failure 7 deserves emphasis.** Task mining observes individuals at their desks. In several European jurisdictions it triggers works-council consultation and data-protection obligations, and deploying it without consultation is the fastest available way to convert an efficiency programme into an industrial-relations incident — and to hand [Section 03's](./03-trust-adoption-fear-barrier.md#31-the-diagnosis--fear-is-never-generic) *replacement* fear a concrete grievance.

---

## 5.8 Consulting lens

**This is the strongest possible opening move in an insurance AI engagement**, for a reason that is commercial rather than analytical: it produces evidence in week two, and some of that evidence is value the client can capture without buying anything from you.

**The pitch:**

> *"Before we decide where AI goes, let's measure where the time actually goes. Two weeks, your own event log, no assumptions. I'll tell you what your process really does — and I'll tell you which of the wins need no AI at all. Then we'll allocate the AI budget against a number instead of a workshop."*

### Three ranked options

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Full process-intelligence baseline on one high-volume process**, feeding the Allocation Model and the business case | 2–4 weeks; needs data access; produces the empirical denominator everything else consumes |
| **2** | **Decision inventory only** — the seven decisions, their instrumentation and their decision rights | One week, no data extraction, works even with no usable log. Consistently finds that decision quality is unmeasured |
| **3** | **Instrument forward** — build baseline capture into the first release | No upfront cost, no immediate evidence; makes the *second* business case trivial |

**Option 2 is under-rated.** It requires no data engineering, it can be run in a week, and its central finding — *nobody measures whether these decisions are any good* — reframes the entire programme from information production toward decision quality, which is where the money is.

---

## 5.9 Defense drills

### Drill 1 — the COO

> *"We know our processes. We don't need a mining study to tell us where the pain is."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"You know the process you designed. The log shows the one you have."** Offer the variant count as the test: *"how many distinct paths do you think there are? Let's both write a number down."* The documented answer is usually single digits and the measured answer is usually hundreds | Strongest and slightly playful; the bet is one they lose gracefully and remember |
| **2** | **Concede and narrow.** Accept their diagnosis and use mining only to *size* it, not to find it | Faster, cheaper, keeps the relationship; forfeits the surprise findings |
| **3** | **Run the decision inventory instead.** Different question — not "where is the pain" but "which decisions are measured" | Sidesteps the disagreement and usually finds something more valuable |

### Drill 2 — the CIO

> *"Our core system doesn't emit event logs. This isn't possible."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Then we reconstruct."** Audit tables, status-change history and document timestamps give a cruder map that is almost always sufficient for allocation decisions | Usually works; needs a day of data-engineering time to confirm |
| **2** | **Task mining for the email-and-Excel middle** — where specialty work actually happens | Gets the invisible work; **triggers consultation obligations, so raise them yourself first** |
| **3** | **Instrument forward.** Baseline capture built into the first release | No evidence now; makes everything after it easy |

### Drill 3 — the sponsor

> *"You've spent two weeks and your headline finding is that we should delete an approval step. I hired you for AI."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"I know — and that finding is free, which is why I led with it."** Then move immediately to the AI findings the same log produced: the 22% stalling on missing information is an intake-gap-detection use case worth £X, and we now know its size rather than guessing it | Strongest. Reframes the free win as evidence of rigour rather than of scope drift |
| **2** | **Quantify what the free win funds.** The removed loop pays for the first AI build | Converts an awkward finding into a funding argument |
| **3** | **Own the framing error.** *"I should have set that expectation in week one — a good baseline always finds non-AI value, and if it doesn't, I'd distrust it."* | Costs a little face; buys durable trust |

---

## Exit checklist — Section 05

- [ ] I can explain what an event log is and what can be derived from it. **(L1)**
- [ ] I can scope a mining study: process, data source, questions, duration. **(L3)**
- [ ] I can read variant count, rework rate and waiting-vs-working time and act on them. **(L2/L3)**
- [ ] I can reconstruct a baseline where no clean event log exists. **(L3)**
- [ ] I can run a decision inventory across the seven insurance decisions. **(L3)**
- [ ] I can ask *"which decisions actually got better, and how would you know?"* and follow the answer. **(L4)**
- [ ] I can sequence remove → redesign → augment → orchestrate, and refuse to start at step 4. **(L4)**
- [ ] I can raise task-mining consultation obligations before a client does. **(L3/L4)**
- [ ] **I can scope a process-mining study, read its output, and turn it into a portfolio decision. (L3/L4 — the stopping condition)**

---

## 5.10 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The 10,000-submission figures (37/22/14/8%) | **Illustrative** | From the register's source plan; a worked illustration, **not a benchmark**. Never present as an industry figure |
| 2 | Process mining routinely surfaces non-AI wins | Practice observation | Argue as a position and as a reason to run the study, not as a statistic |
| 3 | Task mining triggers works-council consultation in several European jurisdictions | B — general | **Verify with employment counsel in the specific jurisdiction before deploying** |
| 4 | Insurers stuck in pilot purgatory prioritise technology over business value | B/C | McKinsey, via trade coverage |
| 5 | The ten-bucket claims-leakage decomposition | **D** — argued construction | An organising structure for the first conversation, not a published taxonomy |

---

## 5.11 Further reading

| Where | What it adds |
|---|---|
| [Master roadmap §4.8](../insurance-ai-master-roadmap.md) | The register entry this expands |
| [Section 02 — AI Product Strategy](./02-ai-product-strategy.md) | The Allocation Model this supplies the denominator for |
| [Section 01 — Insurance Economics](./01-insurance-economics.md) | The before-state the business case needs |
| [Program Week 3A](../insurance-ai-product-strategy-program/phase-2-ai-product-management-strategy.md) | Process intelligence as a working week |
| [Addendum — future domains](../insurance-ai-product-strategy-program/addendum-future-domains.md) | Why this was the best idea in Plan C |
| [Module 23 — Discovery Playbook](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-23-discovery-playbook.md) | The 12-step discovery this evidences |
| [Module 35 — Causal AI](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-35-causal-ai-advanced-analytics.md) | Attribution beyond before/after |

---

*Nothing here is legal, employment or data-protection advice. Task mining and desktop monitoring carry jurisdiction-specific obligations that must be checked with qualified counsel.*

→ Next: **[Section 06 — AI Product Management](./06-ai-product-management.md)**
← Back to **[Learning Guide home](./README.md)**
