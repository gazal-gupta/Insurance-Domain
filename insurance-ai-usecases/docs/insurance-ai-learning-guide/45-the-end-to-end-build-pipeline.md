# Section 45 — The End-to-End Build Pipeline: What Actually Happens Between the Idea and Day 2

**The delivery layer · Forty-fifth in the [build order](./README.md#build-order) · Six lanes, one critical path, and the two things that must start in week one**

> **[Section 18](./18-ai-product-process-documentation.md) gives the stages and the gates. [Section 27](./27-end-to-end-agentic-claims.md) narrates one product through them. Neither says who is doing what, at the same time, in which lane — and that is the view a delivery plan is actually made of.**
>
> **The T-shape stopping condition:** deep enough to **draw the plan, name the critical path, staff the lanes and defend the sequence to a sponsor who wants it faster.** Too deep when you are estimating engineering tasks or running the stand-up.

**The measured gap this closes.** Against the forty-four sections before it:

| Term | Hits, before this section |
|---|---:|
| `end-to-end pipeline` · `build pipeline` · `delivery pipeline` | **0** |
| `swimlane` · `who does what` · `team shape` · `delivery model` | **0** |
| `RACI` | 13, all inside other topics |

**The guide could tell you the eight stages, the 37 documents and the three gates — and could not tell you that six workstreams run in parallel, which one is the critical path, or what happens to the schedule when the SME who owns the gold set goes on holiday.**

---

## Visual overview — the six lanes, and what actually gates go-live

```mermaid
flowchart LR
    subgraph W0["<b>WEEK 0</b>"]
        Z["<b>Four things start now</b><br/>· SME time booked ·<br/>· security questionnaire ·<br/>· data rights question ·<br/>· model-risk tiering ·"]
    end

    subgraph L["<b>SIX LANES, RUNNING IN PARALLEL</b>"]
        direction TB
        P["<b>1 · PRODUCT</b><br/>problem → boundary →<br/>stories → review standard"]
        D["<b>2 · DATA</b><br/>access → rights →<br/>gold set → label capture"]
        M["<b>3 · MODEL</b><br/>baseline → retrieval →<br/>prompts → tuning"]
        I["<b>4 · PLATFORM</b><br/>gateway → integration →<br/>guardrails → observability"]
        R["<b>5 · RISK</b><br/>tiering → validation →<br/>security → sign-off"]
        C["<b>6 · CHANGE</b><br/>users → review UI →<br/>training → capacity"]
    end

    Z --> L
    L --> G{"<b>LAUNCH GATE</b><br/>4 conditions,<br/>all must hold"}
    G -->|"pass"| SH["<b>SHADOW</b><br/>live inputs,<br/>nobody sees output"]
    SH --> PI["<b>CONTROLLED ROLLOUT</b>"]
    PI --> D2["<b>DAY 2</b><br/>the job that<br/>never ends"]
    G -->|"fail"| BACK["back to the<br/>failing lane"]

    D -.->|"<b>THE CRITICAL PATH</b><br/>SME attention"| G
    R -.->|"<b>THE OTHER ONE</b><br/>permission"| G

    style Z fill:#78350f,color:#fff,stroke-width:2px
    style G fill:#1e3a5f,color:#fff,stroke-width:2px
    style D fill:#14532d,color:#fff
    style R fill:#14532d,color:#fff
    style D2 fill:#7c2d12,color:#fff
```

> **The organising finding, and it is the reason this section exists:**
>
> ***The critical path of an insurance AI build is almost never the model. It is senior expert attention and the permission chain — and both are begun late because neither feels like building.***
>
> A team that starts the gold set in week six and the security questionnaire in month four has not saved time; it has moved its own dependencies behind a wall it will hit at go-live. **Both are startable in week one on almost no information, and starting them is free.**

---

## 45.1 The six lanes, and what each owes the others

*§18's stages run **down** the page. These lanes run **across** it. Every real plan is the grid of the two, and the failures live in the cells where a lane owes another lane something.*

| Lane | Owns | Its slowest item | Hands over |
|---|---|---|---|
| **1 · Product** | The problem, the boundary, the stories, the review standard | **The boundary conversation** — it needs the accountable owner's diary, not a document | The boundary → lanes 3, 4, 5 · the stories → lane 3 · **the review standard → lane 6** |
| **2 · Data** | Access, rights, the gold set, the label capture mechanism | **SME annotation.** ⚠️ The binding constraint of the whole programme | The gold set → lane 3 (and to lane 5 as evidence) |
| **3 · Model** | Baseline, retrieval, prompts, tuning, the eval harness | Nothing, once it has data. **This lane is rarely the constraint and is usually the only one staffed on time** | Measured performance → lanes 1 and 5 |
| **4 · Platform** | Gateway, integration, guardrails, observability, deployment topology | **Integration with the legacy system of record** | The enforcement points → lane 1's boundary · traces → lane 3 |
| **5 · Risk** | Tiering, independent validation, security review, sign-off | **The queue.** Second line is not yours and does not schedule around you | Conditions and sign-off → the gate |
| **6 · Change** | Users, the review interface, training, capacity | **Operational capacity** — the reviewers are doing another job today | Trained reviewers with a written standard → go-live |

### The four handoffs that fail

| # | Handoff | What goes wrong | The fix, and it is cheap |
|---|---|---|---|
| **1** | **Product → Platform: the boundary** | Delivered as prose. Engineering implements the *filter* and not the *action gate*, so the boundary is advisory | **Every "may not" row names its enforcement point** ([§43 ex. 3](./43-the-practice-set.md#exercise-3--draw-the-boundary)). One column, added at specification time |
| **2** | **Data → Model: the gold set** | Arrives late and sampled by convenience, so every segment number inherits an accidental mix | Specify before you collect ([§4.1.6](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification)); **stratify by input channel** |
| **3** | **Product → Change: the review standard** | ⚠️ **Nobody owns writing it.** It sits between product, risk and legal, so it is written the week before launch or not at all | **Name the owner at week 1.** It is one page and it is [§18.4](./18-ai-product-process-documentation.md#184-the-three-documents-that-do-the-most-work-and-are-most-often-missing)'s most-skipped document |
| **4** | **Everyone → Risk: the evidence pack** | Assembled retrospectively from memory, three weeks before the gate | **Produce it as a by-product**, per §18. Retrofitting an evidence trail is the single most expensive rework in the programme |

> **Handoff 3 is the one to watch.** It has no natural owner, no deadline that bites early, and its absence is invisible until the reviewers are asked to review — at which point they either rubber-stamp or refuse, and **both outcomes look like an adoption problem and are actually a documentation one.**

---

## 45.2 Week zero — the four things that start before you are ready

**Each has a lead time longer than the plan allows for, and each can be started on almost no information.**

| # | Start now | Why it cannot wait | What starting looks like on day one |
|---|---|---|---|
| **1** | **Book the SME time** | Senior claims and underwriting attention is the programme's binding constraint ([§23.7](./23-data-product-management.md#237-ground-truth-and-the-economics-of-labelling)). **It is booked at the diary level weeks out, not the intent level** | A recurring 3-hour weekly slot with a named person, in the calendar, before you know exactly what you will do in it |
| **2** | **Send the security questionnaire** | It is answered by an architecture, not a form. Starting it in month four means **redesigning**, not filling in ([§40](./40-enterprise-deployment-constraints.md)) | Ask the CISO's team for the questionnaire **before you have an architecture.** The questions shape the design, which is the point |
| **3** | **Ask the data-rights question** | *"May we train on this?"* is a paragraph now and a project at model-risk review ([§23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models)) | One email to the DPO naming the data, the purpose, and whether a third-party model is involved |
| **4** | **Get the model-risk tiering** | Tier decides how much validation you need, which decides the plan. **Discovering you are tier 1 in month five re-plans everything** ([§36.5](./36-model-risk-management.md#365-tiering-by-materiality)) | A 20-minute call with second line describing the decision and its materiality |

> **All four are conversations, not deliverables.** They cost roughly a day in total and they are the difference between a twelve-week plan and a nine-month one. **A programme that has not done these in week one does not have a schedule; it has a hope.**

> **Three 2026 additions to the list, if the product is customer-facing or agentic:** (a) **ask the voice or content vendor, in writing, whether the product was on the market before 2 Aug 2026** — it decides when the EU's synthetic-media marking duty applies to them ([§34.7.1](./34-conversational-voice-cx-ai.md#3471-what-moved-in-2026--and-what-has-not-as-of-2-october-2026)); (b) **draft the tool register** — each tool an agent may call, its scope and whose identity it carries — because the security questionnaire now asks ([§40.3.1](./40-enterprise-deployment-constraints.md#4031-what-a-2026-questionnaire-now-adds--the-agent-and-tool-layer-questions)); (c) **record the regulatory classification, with its date and its signer**, so a later change in the EU timetable is an edit to a field rather than a rediscovery ([§19.6.1](./19-regulatory-requirements-by-region.md)). Each is an email or an hour; none changes the twelve weeks.

---

## 45.3 The pipeline, worked — twelve weeks to shadow mode

*Meridian's use case A (claims document extraction), from [§43's scenario](./43-the-practice-set.md#the-standing-scenario). ⚠️ **An illustrative construction** — the durations are chosen to show the shape and the dependencies, not to be quoted as an estimate.*

| Wk | Product | Data | Model | Platform | Risk | Change |
|---|---|---|---|---|---|---|
| **0** | Problem charter | **Book SME slot** | — | — | **Tiering call** · **questionnaire requested** | Identify user population |
| **1–2** | Journey · **boundary draft** | Access · **rights question** · document-mix audit | Baseline on 50 samples | Gateway · environment | Tier confirmed | Shadow the work ([§5.2.1](./05-process-decision-intelligence.md#521-the-worked-study-scope--what-to-ask-for-and-what-you-get)) |
| **3–4** | **Boundary signed** · stories | **Gold-set spec** · sampling starts | Retrieval / extraction v1 | Integration spike on the 14-yr-old system | Security questionnaire drafted | **Review-standard owner named** |
| **5–6** | Acceptance criteria per field | ⏳ **SME annotation** (the long pole) | v2 · prompt layer versioned | **Enforcement points built** | Architecture review booked | Review UI wireframes |
| **7–8** | Review standard drafted | Gold set v1 complete · **label capture built** | Eval harness in CI · segment scores | Guardrails · observability | Validation pack assembled | Reviewer capacity agreed **with the COO** |
| **9–10** | Launch-gate criteria written | Gold set v2 — hard cases added | Tuning against segment floors | Rollback tested | **Independent validation** | Training built |
| **11** | Gate rehearsal | — | Final scores, by segment | Load and cost at 3× | Conditions issued | Reviewers trained |
| **12** | **LAUNCH GATE** | — | — | **Shadow mode on** | Sign-off | Standing capacity live |

**Three things this table is for.**

1. **Nothing in the model lane is on the critical path.** The two long poles are **SME annotation** (weeks 5–8) and **independent validation** (weeks 9–10), and both were started in week 0 by a conversation.
2. **The integration spike is in week 3, not week 9.** A 14-year-old claims system either can or cannot accept a write, and finding out in week 9 costs the plan. **Spike the riskiest integration before you need it** — this is the cheapest schedule insurance available.
3. **Shadow mode is the destination of week 12, not the pilot.** The gate is not go-live; it is permission to run silently on real traffic ([§4.3.5](./04-ai-evaluation-quality-assurance.md#435-offline-online-and-the-experiment-design-that-connects-them)). **A plan whose week 12 is a customer-facing launch has skipped the cheapest information it will ever get.**

> **What compresses this, honestly:** narrowing the boundary, narrowing the document mix, or accepting a lower tier by removing the decision from the system. **What does not compress it: more engineers.** Adding a second model engineer to a plan gated by SME attention and a validation queue changes nothing, and this is the answer to *"can we go faster if we add people?"*

---

## 45.4 Team shape — the minimum, and the two roles usually missing

| Role | FTE | What breaks without it |
|---|---|---|
| **AI Product Manager** | 1.0 | The boundary is never drawn, so nothing can go live |
| **ML / AI engineer** | 1.0–2.0 | Nothing gets built |
| **Data engineer** | 0.5–1.0 | The pipeline exists in a notebook |
| **Backend / integration engineer** | 1.0 | It never reaches the system of record |
| **Domain SME** — claims or UW | **0.3–0.5, protected** | ⚠️ **The gold set does not exist, so the launch gate has nothing to measure.** The most under-resourced role in insurance AI |
| **Designer** | 0.3 | The review interface makes rubber-stamping the path of least resistance |
| **⚠️ Evaluation owner** | 0.3 | **Usually missing.** Evaluation becomes "the engineer's spare time", and the harness stops being maintained the moment delivery pressure arrives |
| **⚠️ Review-standard owner** | 0.1 | **Usually missing and unassigned.** Handoff 3 above. It is one page and it never gets written |
| *Second-line validator* | *not yours* | Sign-off is late. **Budget the queue, not the person** |

> **The two roles marked ⚠️ total 0.4 FTE and are the difference between a system that launches and one that stalls at the gate.** They are cut first because neither produces something demonstrable — which is precisely why they need naming rather than assuming.

**The reporting line that matters:** the evaluation owner must be able to say *"this does not pass"* **without it being their own work they are failing.** If the person who builds the model also owns the gate, [§25](./25-the-ml-layer-under-the-product.md)'s finding applies — *a system that decides when its own evaluation ends will end it favourably* — and the smallest fix is to move the harness, not the person.

---

## 45.5 The boundary applied to the pipeline

| The pipeline may | Only a named human may |
|---|---|
| Run every automated check and report a result | **Pass the launch gate** |
| Deploy to shadow automatically on a green build | **Show an output to a customer or handler** |
| Flag that a threshold has breached | **Decide to keep running through a breach** |
| Assemble the evidence pack | **Attest that it is complete** ([§18](./18-ai-product-process-documentation.md), [§36](./36-model-risk-management.md)) |
| Roll back automatically on a hard failure | **Roll forward** |

> **The asymmetry is deliberate and worth stating in a design review:** ***automatic rollback, manual roll-forward.*** Reversing to a known-good state needs no judgement and should be instant; advancing to a new state always does.

---

## 45.6 Metrics — is the pipeline itself healthy?

| Metric | Definition | Reads |
|---|---|---|
| **Week-zero completion** | How many of the four started in week 1 | **The single best predictor of whether the date holds.** Below 3 of 4, re-plan now |
| **Gate-blocking lane** | Which lane the gate waits on, each time | If it is never Risk or Data, you are not gating honestly |
| **Handoff latency** | Artifact ready → the receiving lane starts on it | Idle artifacts mean the lanes are not actually parallel |
| **Spike-to-surprise** | Integration surprises found **after** week 4 | Each one is a spike you did not run |
| **Evidence-pack rework** | Hours reassembling evidence at the gate | Should be near zero. It is the by-product test |
| **SME hours delivered vs booked** | The long pole, tracked weekly | **Falls silently.** By the time it is visible, the date has already moved |

---

## 45.7 Failure modes

| # | Failure | What it looks like | The tell |
|---|---|---|---|
| **1** | **Sequential lanes** | Product finishes, then data starts, then model | The plan is a list of phases with one owner each. **Doubles or triples the duration** |
| **2** | **Late gold set** | Model work is "done" and cannot be scored | Weeks of prompt tuning against a handful of examples someone picked |
| **3** | **Late security questionnaire** | Architecture redesigned in month four | The questionnaire arrives after the design is committed |
| **4** | **Unowned review standard** | Reviewers rubber-stamp or refuse | Nobody can say who is writing it |
| **5** | **Retrofitted evidence** | Three weeks of archaeology before the gate | Slack searched for decisions |
| **6** | **The gate that cannot fail** | Every gate passes, on time, always | **Nothing has ever been sent back.** A gate with no failures is a milestone |
| **7** | **Adding engineers to a constrained path** | Cost rises, date does not move | The constraint was SME attention or a validation queue, and neither is engineering |
| **8** | **Week 12 is a customer launch** | Shadow mode skipped | The plan goes from CI green to live traffic with no silent stage |

---

## 45.8 Consulting lens

**This section is what turns a proposal into a plan a client's own delivery lead can defend.** Most AI proposals present §18's stages — which are correct and which no PMO can resource, because they say nothing about parallelism, roles or the critical path.

| Situation | The move |
|---|---|
| **Writing the proposal** | Present the **lane grid**, not the phase list. It is the artifact that gets you a delivery conversation rather than a methodology conversation |
| **"Can you do it in eight weeks?"** | *"Yes, if we narrow the boundary or the document mix. Not by adding people — the path runs through your SMEs and your second line."* **Name the trade, do not refuse** |
| **Inheriting a stalled programme** | Check week-zero completion retrospectively. **Three of the four are usually missing, and that diagnoses the stall in an hour** |
| **A client PMO asking for a RACI** | Give them §45.1's lane table with the four handoffs marked. **A RACI with no handoff failures marked is decoration** |

> **The line that reframes a delivery meeting:** ***"Your critical path is your senior claims handlers' calendar and your second line's queue. Nothing I add to the engineering team moves either."***

---

## 45.9 Defense drills

### Drill 1 — the sponsor

> ***"Twelve weeks is too long. What can we cut?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"Three real levers, and I'd take the second."** Narrow the boundary (fewer fields, fewer decisions), narrow the input mix (digital PDFs only, defer the 38% broker scans), or accept a lower model-risk tier by removing the decision. **"Each is a scope trade with a stated consequence — tell me which consequence you'll accept."** Then say what does *not* work: adding engineers | **Strongest.** It answers with options rather than resistance, prices each, and pre-empts the "add people" suggestion before it is made |
| 2 | *"We can reach shadow in eight if the SME time is protected and second line pre-books."* Make it conditional on **their** two constraints | Excellent when you have the relationship; risks sounding like blame if delivered flatly |
| 3 | *"Twelve is already compressed."* Walk the critical path | ⚠️ True and defensive. **Correct content, wrong posture** — it invites them to find the slack themselves |

**What loses the room:** agreeing to eight weeks without naming what changes. **You will hit week eight with the same critical path and no mandate for the trade you should have made in week one.**

### Drill 2 — the client's delivery lead

> ***"We already have an SDLC. Why do you need a different process?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"You don't need a different one — you need two additions to the one you have."** A gate that can fail on **evaluation evidence**, and a lane for **risk that isn't a sign-off at the end**. *"Everything else is your SDLC. I'd rather bolt these on than run a parallel process nobody owns."* | **Strongest.** It respects an existing investment, makes a small specific ask, and is genuinely the right answer — a parallel AI process is worse than an amended one |
| 2 | *"Because the acceptance criteria are probabilistic, so 'it passes the tests' doesn't mean what it means for deterministic code."* | Correct and technical. **Lands with an engineering-led delivery lead**, less so with a PMO one |
| 3 | *"AI products need AI-specific governance."* | ⚠️ Assertion, not argument. It invites the reply *"says who"* and you have spent the exchange |

**What loses the room:** proposing a new methodology. **Nobody wants a second SDLC**, and asking for one marks you as someone who has not delivered inside a large firm.

### Drill 3 — the COO, week 8

> ***"You booked 3 hours a week of my technical claims specialists. They've given you one. Is that a problem?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"Yes, and it moves the date by about three weeks — here's the arithmetic."** Hours booked vs delivered, cases annotated, the number needed for the smallest segment we intend to report on. **Then offer the trade:** *"Either we protect the slot, or we narrow the launch to the segments we can actually evidence. Both are fine; drifting isn't."* | **Strongest.** It converts a resourcing conversation into a scope decision with a number, which is the only form a COO can act on |
| 2 | *"It's the binding constraint on the whole programme."* Explain why annotation cannot be delegated | True; slightly lecturing, and it does not give them a decision to make |
| 3 | *"We'll work with what we have."* | ⚠️ **The most damaging available answer.** It moves the date silently, and the conversation happens anyway in week eleven with less goodwill |

**What loses the room:** absorbing it. **This is [§41](./41-operating-rhythm-and-sustainability.md)'s absorption loop appearing in a schedule** — the shortfall becomes invisible because you covered it, and it surfaces as your failure rather than a resourcing decision.

---

## Exit checklist — Section 45

- [ ] I can name the **six lanes** and say what each owes the others
- [ ] I can name the **four handoffs that fail**, and which one has no natural owner
- [ ] I start all **four week-zero items** in the first week, on incomplete information
- [ ] I can state why **the model lane is rarely the critical path**
- [ ] I spike the riskiest integration **before week four**
- [ ] My plan's week 12 is **shadow mode**, not a customer launch
- [ ] I staff the **evaluation owner** and the **review-standard owner**, and can defend 0.4 FTE
- [ ] I can answer *"can we go faster with more engineers?"* with the real constraint
- [ ] I can offer **three scope trades** when asked to compress, each with its consequence
- [ ] I track **SME hours delivered vs booked** weekly, and escalate the gap as a decision, not a status
- [ ] I can propose this as **two additions to an existing SDLC**, not a new process

---

## 45.10 Source ledger

| # | Claim | Grade | Basis |
|---|---|---|---|
| 1 | *The critical path is SME attention and permission, not the model* | **Position** — the section's organising claim, and the one I would defend hardest | Follows from [§23.7](./23-data-product-management.md#237-ground-truth-and-the-economics-of-labelling)'s constraint argument and [§40](./40-enterprise-deployment-constraints.md)'s questionnaire finding, both reached independently. **Argued, not measured** |
| 2 | The six-lane structure | **Position** — a constructed model | Built for this section. Its use is exposing handoffs; **other lane cuts are defensible** |
| 3 | The four week-zero items | **Position**, argued | Each derives from a lead-time argument made elsewhere in the guide. **The claim that they cost "about a day" is an estimate, not a measurement** |
| 4 | The twelve-week worked plan | **⚠️ D — illustrative construction** | Every duration is chosen to show dependency shape on the constructed Meridian scenario. **It is not an estimate and must not be quoted as one.** Real durations vary by an order of magnitude with system age and firm size |
| 5 | Team shape and FTE figures | **⚠️ D — chosen** | Constructed to show relative weight and to make the two missing roles visible. **The 0.3–0.5 protected SME figure is the one I would most want tested against your own experience** |
| 6 | *"Adding engineers does not compress a constrained path"* | **Position** | A standard constraint-theory argument applied here. **Not measured in this domain** |
| 7 | *Automatic rollback, manual roll-forward* | **Position**, argued | Follows from the asymmetry between returning to a known state and entering a new one. Consistent with [§42.5](./42-the-data-flywheel.md#425-the-boundary-applied-to-the-flywheel) |
| 8 | *Handoff 3 (the review standard) has no natural owner* | **Position**, and the section's most practically useful claim | Restated from [§18.4](./18-ai-product-process-documentation.md#184-the-three-documents-that-do-the-most-work-and-are-most-often-missing), which reached it from the documentation direction. **Same finding, different route** |
| 9 | The three 2026 week-zero additions | **Position**, derived | Each follows from a dated item graded in the cited section (§34, §40, §19). **They are additions to the list, not evidence that the twelve-week durations changed** |

---

## 45.11 Further reading

| Where | What it adds |
|---|---|
| [Section 18 §18.1](./18-ai-product-process-documentation.md#181-the-stage-model) | The stages this section runs across — entry, exit, artifacts, signers |
| [Section 27](./27-end-to-end-agentic-claims.md) | The same journey as narrative, for one product, with dates |
| [Section 43](./43-the-practice-set.md) | Where you build the artifacts each lane produces |
| [Section 30](./30-the-pm-build-stack.md) | The demo-to-production cliff this pipeline is designed around |
| [Section 40](./40-enterprise-deployment-constraints.md) | Why the security questionnaire is a week-zero item |
| [Section 36 §36.5](./36-model-risk-management.md#365-tiering-by-materiality) | The tiering call that shapes the whole plan |
| [Section 23 §23.7](./23-data-product-management.md#237-ground-truth-and-the-economics-of-labelling) | Why SME attention, not compute, is the binding constraint |
| [Section 44](./44-the-cxo-faq.md) | The questions this plan will be asked |

---

→ Next: **[Section 46 — Choosing the Pattern](./46-choosing-the-pattern.md)** — from a complaint to a pattern you can defend
← Back to **[Learning Guide home](./README.md)**
