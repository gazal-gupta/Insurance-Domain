# Section 31 — The Engagement: Qualifying, Scoping, Delivering and Leaving

**The field layer · Thirty-first in the [build order](./README.md#build-order) · What happens between "they're interested" and "we're done"**

> **[Section 12](./12-consulting-gtm-executive-craft.md) covers the craft of the room — the storyline, the pricing, the executive conversation. This covers the shape of the work around it:** which accounts to take, how to scope something probabilistic into a contract, how to refuse a paying customer, how to run four deployments at once, and how to leave without the thing collapsing behind you.
>
> **The T-shape stopping condition:** deep enough when you can **qualify an account, write a defensible scope, hold the line on it, and hand it over** — end to end, without a commercial lead in the room. Too deep when you are negotiating indemnity clauses.

**The measured gap this closes.** Against the thirty sections before it:

| Term | Files, before this section |
|---|---:|
| `ICP` · `ideal customer` · `account plan` | **0** |
| `capability transfer` · `handover` | **0** |
| `architecture review` · `VPC` · `on-prem` | **0** |
| `SOW` · `statement of work` | 1 — a passing mention in §12 |

---

## Visual overview — the engagement, and the two places it is actually won or lost

```mermaid
flowchart LR
    Q["<b>QUALIFY</b><br/>ICP · anti-ICP ·<br/>deployment capacity"] --> S["<b>SCOPE</b><br/>shippable units ·<br/>acceptance ·<br/>change control"]
    S --> D["<b>DELIVER</b><br/>triage · blockers ·<br/>recovery"]
    D --> A["<b>ADOPT</b><br/>usage · value ·<br/>expansion"]
    A --> X["<b>TRANSFER</b><br/>capability handover ·<br/>clean exit"]

    Q -.->|"<b>lost here</b>"| L1["Took an account that<br/>could not succeed"]
    S -.->|"<b>lost here</b>"| L2["Acceptance defined as<br/>satisfaction, not a threshold"]

    style Q fill:#1e3a5f,color:#fff,stroke-width:2px
    style S fill:#1e3a5f,color:#fff,stroke-width:2px
    style L1 fill:#78350f,color:#fff
    style L2 fill:#78350f,color:#fff
    style X fill:#14532d,color:#fff
```

> **Both failures are committed before any work is done, and neither is recoverable by working harder.** An account that could never have succeeded and a contract whose acceptance criterion is a feeling are the two ways an engagement is lost at signature.

---

## 31.1 The function, and the economics under it

**The same job carries four names** — *forward-deployed product manager*, *forward-deployed engineer*, *deployment strategist*, *solutions product manager*. The differences are organisational placement, not craft: who you report to, and whether the role is counted as revenue or as cost. **What is constant is the accountability: you own whether the thing works in the customer's building**, which is a different question from whether it works.

**The economics that shape every decision in this section:**

| Stage | What is true |
|---|---|
| **Land** | **One operational problem, narrow, with a measurable baseline.** A broad first engagement is a slow first engagement, and slow is how sponsors change |
| **Prove** | Working software in front of real users early. The [prototype](./30-the-pm-build-stack.md#306-the-client-site-play--and-the-governance-line-that-comes-first) buys belief; the [holdout](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it) buys the renewal |
| **Adopt** | Services labour drives adoption. **This is the expensive, necessary, unglamorous middle** |
| **Generalise** | Repeated work becomes product ([Section 32](./32-generalization-field-to-product.md)) — **or the practice never scales beyond its headcount** |

> **The structural tension to hold in mind from day one:** *services revenue is linear in people; product revenue is not.* An engagement that bills well and produces nothing reusable is **a good quarter and a bad business** — and the discipline that fixes it is [Section 32](./32-generalization-field-to-product.md), which has to start during delivery rather than after it.

---

## 31.2 Qualification — and the anti-ICP that matters more

Standard qualification asks *"will they buy?"* **For AI deployment that is the wrong question.** The scarce resource is not pipeline; it is **the small number of people who can make a deployment succeed.** So the question is:

> ***Where will a deployment actually work — and what will it cost us in the scarce resource to get there?***

**The five signals, in the order they predict outcomes:**

| # | Signal | Test |
|---|---:|---|
| **1** | **A named accountable executive** — not a sponsor, an owner | *"Who is accountable if this makes a wrong decision?"* No name is a no ([Section 03](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture)) |
| **2** | **SME time is available and booked** | The [gold set](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) needs senior underwriters or handlers for weeks. **Unbooked SME time is the most reliable predictor of a slipped launch gate** |
| **3** | **A measurable baseline exists** | If nobody knows the current cycle time, error rate or settled amount, no value can be proven ([Section 10](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it)) |
| **4** | **The data is reachable and permissible** | Not "we have the data" — *may we use it, this way, and can we get to it this quarter?* ([§23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models)) |
| **5** | **A route to production exists** | Someone has deployed something to real users in the last year. If not, you are also buying an org-change project |

### 31.2.1 The insurance anti-ICP

*The disqualifiers are more useful than the qualifiers, because they are specific and checkable. Any two of these together should stop the engagement.*

| Disqualifier | Why it is fatal |
|---|---|
| **Core replacement in flight** | Every integration decision is deferred behind a programme that will slip. [§13.1](./13-core-modernisation-platform-strategy.md#131-the-three-positions-and-how-to-recommend-among-them) — **unless the use case is document-intelligence and provably independent of the core**, which is the reframe that rescues it |
| **The data belongs to someone else** | Delegated authority, bordereaux and broker-supplied data carry **rights that vary per coverholder**. You cannot fix that inside an engagement |
| **A regulator-imposed remediation is running** | All discretionary change freezes, and AI is discretionary |
| **No SME capacity** | You will build to assumption, and discover it at the launch gate |
| **"We want to see what AI can do"** | No problem, no baseline, no owner. **This is a demonstration procured as a deployment** — and it renews only if someone finds a problem afterwards |
| **Success defined as satisfaction** | See [§31.3.2](#3132-acceptance-on-a-probabilistic-system--the-clause-that-decides-margin) |

> **The most valuable sentence in qualification is the one nobody wants to say:** *"You will get more from six months of putting the baseline and the data rights in place than from six months of us building against neither."* **It loses the quarter and wins the account** — and if it loses the account, it was going to fail.

### 31.2.1a Scoring an account — the three signal layers

*§31.2's five signals say whether a deployment can succeed. This says how to find the accounts worth asking in the first place, and it is the layer a pipeline is actually built on.*

| Layer | What it measures | Insurance-specific signals |
|---|---|---|
| **Firmographic** | What the company *is* | GWP band · lines written · carrier / MGA / broker / coverholder · markets · **whether they own their own core system** |
| **Technographic** | What they *run* | Core platform and its age · cloud posture · whether they have a data platform at all · existing AI vendors · **whether anything has been deployed to production in the last year** |
| **Behavioural** | What they are *doing right now* | Hiring an AI lead · a public AI statement · a regulatory remediation · a core replacement started or finished · **a new CIO or Chief Claims Officer** |

**Behavioural signals outrank the other two**, and by a distance. A mid-size insurer with an old core and a new Chief Claims Officer is a better prospect than a large modern one where nothing has changed — **because AI programmes are bought by people with a mandate, and mandates arrive with people.**

**Five trigger events worth watching**, each of which opens a window measured in months:

| Trigger | Why it opens a window |
|---|---|
| **A new CIO, CDO or Chief Claims Officer** | A mandate, a budget, and 18 months to show something |
| **A core replacement completing** | The data becomes reachable — and the [§13.1](./13-core-modernisation-platform-strategy.md#131-the-three-positions-and-how-to-recommend-among-them) blocker disappears |
| **A regulatory remediation closing** | The change freeze lifts |
| **A poor combined ratio in a named line** | A specific, funded problem with an owner ([§01](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide)) |
| **A competitor announcing an AI product** | Rarely a good reason to buy, and reliably a reason a budget appears |

> **The scoring discipline that keeps this honest:** ***score on capacity cost, not just on attractiveness.*** A large attractive account that will consume your two best people for nine months may be worth less than two mid-size accounts that generalise ([§32](./32-generalization-field-to-product.md)). **Divide the value by the deployment cost in scarce people, and rank on that** — it changes the order more often than it doesn't.

**And the trigger that is a disqualifier wearing an opportunity's clothes:** *a competitor announced something and we need an answer by Q3.* That is [§31.2.1's](#3121-the-insurance-anti-icp) *"we want to see what AI can do"*, with a deadline attached.

### 31.2.2 Stakeholder mapping — four roles, and the one that stops you

| Role | Cares about | Get from them |
|---|---|---|
| **Operator** — does the work | Whether it makes their day worse | Truth about the workflow, and the [drill-3 objection](./27-end-to-end-agentic-claims.md#2713-defense-drills) early |
| **Champion** — wants it to happen | Being right | Access, air cover, internal narrative |
| **Buyer** — owns the budget | Value, and not being embarrassed | The baseline and the value definition |
| **Blocker** — security, legal, procurement, IT | **Not being the reason it went wrong** | **Their constraints, in week one** |

> **The blocker is not an obstacle; they are an unscheduled dependency.** Security review, data-protection assessment and architecture review are **weeks of elapsed time that happen either at the start or at the end** — and at the end they happen while a sponsor watches. Ask in week one: *SSO or federated identity? Cloud, private cloud, or on-premises? Which regions? Who chairs the architecture review board and when does it sit?* Four questions, one meeting, and they routinely move a go-live by a quarter.

---

## 31.3 Scoping — turning an ambiguous problem into a contract

### 31.3.1 Problem → shippable units

**The unit is not a feature. It is a thing that could go live on its own and be worth something.** For an insurance deployment the decomposition that works:

| Unit | Ships | Value on its own |
|---|---|---|
| 1 | Ingest and normalise one document type | The backlog becomes searchable |
| 2 | Extract the ten fields that matter, with confidence and citation | Manual keying falls; **verifiable** |
| 3 | Route by confidence — clean through, or to review | The review queue exists and is measured |
| 4 | The decision support layer | The judgement the product was bought for |
| 5 | Write-back to the system of record | The workflow closes |

**Two rules that keep this honest.** Every unit must be **independently valuable** — if unit 3 only pays off when unit 4 lands, they are one unit and the plan is pretending. And **units 1–3 are where most of the value is**, which is uncomfortable because unit 4 is what was sold.

### 31.3.2 Acceptance on a probabilistic system — the clause that decides margin

> **This is the most important paragraph in the section.**

A conventional statement of work accepts on **specified behaviour**: the software does what the spec says, and either it does or it doesn't. **A probabilistic system has no such state**, so an acceptance clause written the conventional way becomes, in practice, *"accepted when the customer is satisfied"* — an unbounded obligation with your margin behind it.

**The clause that works:**

> *Accepted when the system achieves **≥ 92% field-level accuracy** on the **agreed evaluation set** of 400 documents, adjudicated by the customer's nominated experts, **with the evaluation set fixed and signed by both parties before development begins**.*

**Four things that clause does:**

| It | Because |
|---|---|
| Names a **number** | Satisfaction is not a threshold |
| Names a **fixed set** | Otherwise the target moves as new cases are added — the most common margin leak in AI delivery |
| Names **who adjudicates** | Their experts, not yours. It also **commits their SME time contractually** — see signal 2 above |
| Fixes the set **before** development | An evaluation set assembled after the build is a negotiation, not a test |

**And the reciprocal obligations belong in the same clause**, dated: documents supplied by *date*, SMEs available for *N days*, environment provisioned by *date*, security review scheduled by *date*. **A customer dependency without a date is a risk you have absorbed silently.**

### 31.3.3 Change control — on scope *and* on data

Everyone writes change control for scope. **In AI delivery the data changes more often than the scope does**, and it changes the result:

| Change | Why it is a change order |
|---|---|
| A new document type or format | New extraction behaviour, new gold-set rows, new evaluation |
| A new line of business | Different vocabulary, different wordings, **different accuracy** on the same code |
| A new jurisdiction | [Regulatory classification](./19-regulatory-requirements-by-region.md) may differ; documentation deltas |
| Volume up an order of magnitude | An architecture change wearing a usage costume |
| **A model version change forced by the provider** | [§17.3](./17-ai-product-craft-what-changed.md#173-model-deprecation-as-a-scheduled-product-event). **Whose cost is the re-baseline?** Answer it in the contract, not afterwards |

> **The last row is the one that is always missing and always arrives.** Deprecation is not hypothetical; it is scheduled by someone who is not you.

---

## 31.4 Refusal — saying no to a paying customer

**Three refusals, and each has a form that keeps the relationship:**

| The ask | Why refuse | The form that works |
|---|---|---|
| **Out of appetite** — *"can it also do X?"* where X is a different product | Scope creep dressed as enthusiasm | *"Yes, and it's a different engagement. Let me scope it properly rather than absorb it badly."* |
| **Not ready** — no baseline, no SME time, no data rights | It will fail, and the failure will be attributed to AI rather than to readiness | *"We can start, and here is what will happen in week nine. I'd rather spend three weeks fixing that first."* |
| **Wrong shape** — they want autonomy where the [boundary](./02-ai-product-strategy.md) forbids it | It is not a preference; it is the thing that makes the product defensible | *"That decision can't sit with the model. Here's what it can do, and here's who has to sign."* |

**The mechanics of a refusal that holds:**

1. **Refuse the specific thing, not the ambition.** *"Not that, this"* is a redirection; *"no"* is a wall.
2. **Say it early.** A refusal in week two is judgement. The same refusal in week ten is a failure to deliver.
3. **Put it in writing the same day**, in their words, with what you *are* doing instead. Verbal refusals are un-refused by the next meeting.
4. **Name what it would take.** Sometimes they will actually do it — and if they will, that is the best outcome available.

> **The refusal you will regret is never the one you made.** It is the one you softened into a maybe, delivered badly, and were judged on.

---

## 31.5 Delivery — triage across accounts, and diagnosing what is actually stuck

**Multi-account triage.** Two accounts need you today. The rubric, in priority order:

| Rank | Condition |
|---|---|
| **1** | **Something is live and wrong.** A production failure outranks everything ([Section 14](./14-ai-failure-exit-recovery.md#146-recovery-mode--the-incident-lifecycle)) |
| **2** | **A dated gate is at risk** — a launch gate, a security review, a board date. Elapsed time cannot be recovered |
| **3** | **A blocker only you can clear**, and someone is idle behind it |
| **4** | **Trust is degrading** — the champion has gone quiet. **The cheapest intervention in this table, and the one always deferred** |
| **5** | Everything else |

**Say which you chose and why.** *"I'm with the other account today because they have a production issue; you have me tomorrow and here is what I'll do before then"* preserves a relationship. **Silent absence is what damages it** — the offence is almost never the choice, it is not being told.

**Blocker diagnosis.** *"It's stuck"* is a symptom. Six causes, each with a different owner:

| Cause | Tell | Owner |
|---|---|---|
| **Product** | The capability genuinely isn't there | You, and the roadmap |
| **Execution** | Capacity or sequencing | You |
| **Integration** | Waiting on an environment, credential or API | Their IT — **escalate early; this is the most common and the most silently absorbed** |
| **Data** | Quality, access or rights | Their data owner |
| **Security / legal** | An unscheduled review | Their blocker, week-one question |
| **Change** | It works and nobody uses it | The sponsor ([§9.6](./09-ai-transformation.md#96-expansion--change-management-the-method)) |

> **Misdiagnosing a change problem as a product problem is the most expensive error here**, because it sends you to build features for a system whose actual defect is that nobody was asked to use it. The tell is simple: **usage is low and the complaints are vague.**

---

## 31.6 Adoption, value and expansion

Everything in [Section 10](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it) applies. Three field-specific points:

**Adoption is a number you own, not a hope.** Below roughly **36% adoption** a product never covers its run rate whatever it scores ([§10.4.1](./10-ai-economics-value-realisation.md#1041-the-worked-business-case--submission-extraction-three-years)). **So adoption is a delivery metric, tracked weekly from the first user** — not a change-management concern raised at the end.

**Measure the baseline before you change anything, or you will not get another chance.** The week-one baseline capture is the single highest-return hour of the engagement, and it is skipped more often than any other step because nothing appears to depend on it yet.

**Expansion follows demonstrated outcomes, not demonstrated capability.** The expansion conversation that lands is *"this saved 4,200 handler hours in claims — the same shape exists in complaints"*, not *"we could also do complaints."* **The first is evidence; the second is a proposal**, and the difference is whether the holdout was run.

---

## 31.7 Pricing, margin, and the number that decides whether the practice scales

| Model | Margin shape | Use when |
|---|---|---|
| **Time and materials** | 40–60%, linear in people | Genuine discovery; unbounded ambiguity |
| **Fixed-price deliverable** | Higher **if** scope holds — which is what [§31.3.2](#3132-acceptance-on-a-probabilistic-system--the-clause-that-decides-margin) is for | Well-understood work |
| **Outcome-linked** | Highest, and highest risk | **Only with a holdout.** Without controlled attribution you are betting on someone else's measurement |
| **Product / subscription** | 70–85%, **not linear in people** | Where the practice is trying to get to |

**The worked number that matters, and it is not the margin percentage.**

An engagement takes **120 days** at £1,200/day — £144k, ~60% gross margin, ~£86k contribution. Now run the same shape at a second insurer:

| Engagement | Days to the same outcome | Fee | Effective margin |
|---:|---:|---:|---:|
| 1st | 120 | £144k | 60% |
| 2nd — reusing evaluation harness, boundary spec, document templates | **90** | £144k | **70%** |
| 3rd — reusing the extraction pipeline and gold-set methodology | **70** | £144k | **~77%** |

> **The instrument is *days-to-same-outcome, engagement over engagement*.** It is the one number that tells you whether you are building a practice or repeatedly building the same thing. **If engagement three costs what engagement one cost, nothing generalised** — and that is a [Section 32](./32-generalization-field-to-product.md) failure showing up as a margin problem, one quarter later than it should have.

---

## 31.8 Capability transfer and the clean exit

**The engagement is not finished when the system works. It is finished when it keeps working without you** — and this is the stage that is planned last and therefore not planned.

**What must transfer:**

| Asset | Why it is not optional |
|---|---|
| **The gold set, and how to extend it** | Without it they cannot evaluate a change. **The most valuable thing you leave** |
| **The evaluation harness, runnable by them** | A test only you can run is not a test they have |
| **The boundary specification** | The next person to change it must know what may not move |
| **[Framework 11](./14-ai-failure-exit-recovery.md#1410-framework-11--the-ai-failure--recovery-plan)** — failure and recovery | Including who halts it, named, at 2am |
| **The Day-2 runbook and its metrics** | What to read weekly, and what each reading triggers |
| **A named owner on their side, with budget** | An unfunded owner is a volunteer |

**The exit test, and it is a real test:** *for two weeks, they run it and you only observe.* Something will break; that is the point. **An exit where nothing broke has proven nothing** — and the transfer is complete when they diagnose and fix one thing without you.

> **The commercial reality worth naming out loud:** a clean exit feels like ending the revenue. **It is the thing that produces the reference, the expansion and the second insurer** — and a deployment that collapses three months after you leave costs more in reputation than the extension was worth.

---

## 31.9 The boundary applied to the engagement

| Activity | AI may **propose** | Only a named human may **decide** |
|---|---|---|
| Qualification | Score an account against the rubric | Whether to take it |
| Scoping | Draft units, dependencies, a plan | The commitment, and the price |
| Acceptance | Compute the score against the set | **Whether it is accepted** |
| Refusal | Draft the wording | **Saying it** |
| Triage | Rank by the rubric | Who gets today |
| Value claims | Assemble the evidence | **Signing the benefit statement** ([§18](./18-ai-product-process-documentation.md#182-the-documentation-set) — a model may assemble evidence; it may never attest to it) |

---

## 31.10 Metrics

| Metric | Why |
|---|---|
| **Days-to-same-outcome across engagements** | §31.7 — whether the practice is compounding |
| **Time from kickoff to first user** | The clock the sponsor is actually watching |
| Adoption at week 4, 8, 12 | Leading indicator of the value case |
| **Elapsed days lost to unscheduled reviews** | The cost of not asking the week-one blocker questions |
| Change orders raised vs absorbed | **Absorbed changes are margin you gave away without deciding to** |
| **Reusable assets produced per engagement** | The [Section 32](./32-generalization-field-to-product.md) input |
| Post-exit incident rate, 90 days | Whether the transfer was real |

---

## 31.11 Failure modes

| # | Failure | Cost |
|---|---|---|
| 1 | **Took an account with no SME capacity** | Built to assumption; discovered at the launch gate |
| 2 | **Acceptance defined as satisfaction** | Unbounded obligation; margin gone |
| 3 | **Evaluation set assembled after the build** | Every disagreement becomes a negotiation |
| 4 | **Customer dependencies with no dates** | Their slippage becomes your overrun |
| 5 | **Security and architecture review discovered in month three** | A quarter, in front of a sponsor |
| 6 | **Refusal softened into a maybe** | Delivered badly and judged on it |
| 7 | **Silent triage** | The relationship, not the schedule |
| 8 | **Change problem diagnosed as a product problem** | Features built for a system nobody was asked to use |
| 9 | **Baseline never captured** | No value can be proven; renewal argued on anecdote |
| 10 | **Exit with no transfer** | It degrades in ninety days and the reference is lost |
| 11 | **Nothing generalised** | Engagement three costs what engagement one cost |

---

## 31.12 Consulting lens

**Five questions that qualify an AI deployment in one meeting:**

1. *"Who is accountable if this makes a wrong decision?"*
2. *"Which named experts will adjudicate the evaluation set, and are those days booked?"*
3. *"What is the current number we are trying to move, and who measures it today?"*
4. *"Who chairs the architecture review board, and when does it next sit?"*
5. *"What has this organisation deployed to real users in the last twelve months?"*

**Question 5 is the most predictive and the least asked.** An organisation with no recent deployment is not buying an AI product; it is buying an AI product *and* a route to production, and only one of those is in the scope.

### Three ranked options — a customer who wants to start Monday with no baseline and no booked SMEs

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Start with a two-week readiness sprint** — capture the baseline, agree and fix the evaluation set, book the SME days, run the blocker questions. **Then** the build clock starts | **Strongest.** It is billable, it de-risks everything downstream, and it converts a refusal into a first deliverable. Requires saying Monday is not the build |
| **2** | **Start the build, with acceptance explicitly deferred** and the readiness work running in parallel as a dated customer dependency | Keeps momentum, and the risk is real: if the dependency slips, the build is complete against nothing |
| **3** | ⚠️ **Start as asked, and record what is being accepted** — no baseline means no provable value, and acceptance will be a judgement call. In writing, signed | Sometimes the only available option. **The written record is the entire value of this answer** |

---

## 31.13 Defense drills

### Drill 1 — the procurement lead

> *"We need a fixed price and a fixed acceptance criterion. Your proposal says 'target accuracy'. That's not acceptable."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Agreed — and here is a fixed criterion you can hold us to."** 92% field-level accuracy on a 400-document set, adjudicated by your experts, **fixed and signed before we start**. It is more testable than most software acceptance clauses, because it is a measurement rather than an opinion. **Then name the reciprocal: those experts, for twelve days, by date** | **Strongest.** It gives procurement exactly what they asked for, in the only form that is meaningful, and it converts their demand into your SME commitment |
| **2** | **Split acceptance by unit.** Units 1–3 accept on deterministic criteria — ingested, parsed, routed. Only the judgement layer carries a threshold | Reduces the surface of the argument to the part that is genuinely probabilistic; more clauses to negotiate |
| **3** | ⚠️ **Explain the alternative honestly.** A criterion of "correct" is unachievable for any system of this class, including the humans doing it today — **whose accuracy we can also measure, and should, as the comparison** | Devastating when true and worth preparing; risks sounding evasive if it leads |

### Drill 2 — the sponsor, in month three

> *"You said no to the underwriting extension. We're paying you. Why are you choosing what we get?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"I'm not refusing the work — I'm refusing to absorb it into a scope that would then miss both dates."** Underwriting is a different document set, a different accuracy profile and a different evaluation set. **Scope it properly and I'll start it in parallel; fold it in silently and you get two half-products in December** | **Strongest.** It reframes from refusal to sequencing and offers the thing they actually want |
| **2** | **Show the dependency.** The claims launch gate needs their SMEs for twelve days; those same people are the underwriting experts. **The constraint is their capacity, not our willingness** | Concrete and unarguable when true — check first |
| **3** | **Take it, and re-plan openly** with a new date and a change order | Sometimes right, particularly if claims is de-risked. **Never take it without moving the date** — that is the version that fails |

### Drill 3 — the customer's CIO, at handover

> *"Your team knows how this works. Ours doesn't. We'd like you to stay another year."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"That's the outcome I want to avoid, and here's the two-week test that tells us where we actually are."** They run it, we observe only. Something breaks; they diagnose it; we watch. **Then we know precisely what is missing rather than buying another year of insurance against not knowing** | **Strongest.** It takes the concern seriously, is cheap, produces evidence, and often reveals the gap is one runbook rather than a year |
| **2** | **Name the gap concretely.** Usually it is not knowledge but **capacity and ownership** — nobody is funded to own it. That is an org decision, and extending the contract postpones it | Goes to the real cause; can sound like a lecture if it leads |
| **3** | **Agree a tapered retainer** — two days a month for six months, explicitly for escalation and re-baselining, with an end date | Commercially attractive and genuinely useful. **The end date is what stops it becoming permanent dependency** |

---

## Exit checklist — Section 31

- [ ] I can qualify an AI deployment on the five signals and name the anti-ICP. **(L3/L4)**
- [ ] I can explain why deployment capacity, not pipeline, is the scarce resource. **(L4)**
- [ ] I can ask the four week-one blocker questions. **(L2/L3)**
- [ ] I can decompose an ambiguous problem into independently valuable units. **(L3)**
- [ ] I can write an acceptance clause for a probabilistic system, with reciprocal obligations. **(L4 — the section's core)**
- [ ] I can name the five things that trigger a change order in AI delivery, including model deprecation. **(L3)**
- [ ] I can refuse a paying customer in three forms without damaging the relationship. **(L4)**
- [ ] I can triage across accounts and defend the choice. **(L3)**
- [ ] I can diagnose a blocker into one of six causes. **(L3)**
- [ ] I can explain days-to-same-outcome and why it decides whether the practice scales. **(L4)**
- [ ] I can run a capability transfer and the two-week exit test. **(L3/L4)**

---

## 31.14 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The four role names describe one function differing by placement | **Position**, from observed job definitions | **No job descriptions were read at source** — the hiring pages were egress-blocked. Treat as orientation |
| 2 | Land-small / prove / adopt / generalise economics | **Position** | Consistent with [§12](./12-consulting-gtm-executive-craft.md) and with the services-vs-product margin structure. Not a measured model |
| 3 | The five qualification signals and the anti-ICP list | **Position** — a constructed rubric | Each item is checkable at a client; the **selection and ordering are judgement** |
| 4 | The acceptance clause and its four properties | **Position**, and the section's most useful artifact | ⚠️ **Not legal drafting.** The 92% / 400-document figures are illustrative. Contract wording requires counsel |
| 5 | Services 40–60% margin; product 70–85% | **⚠️ D — illustrative** | Ranges are **conventional rather than sourced**. Do not quote as benchmarks |
| 6 | The days-to-same-outcome table (120 → 90 → 70) | **⚠️ D — illustrative construction** | Invented to show the shape. **The instrument is the durable part; the numbers are not** |
| 7 | Below ~36% adoption a product does not cover its run rate | **B/D**, carried from [§10.4.1](./10-ai-economics-value-realisation.md#1041-the-worked-business-case--submission-extraction-three-years) | Arithmetic is sound on that section's constructed inputs |
| 8 | The two-week observe-only exit test | **Position** | An argued practice, not a measured one |

---

## 31.15 Further reading

| Where | What it adds |
|---|---|
| [Section 12](./12-consulting-gtm-executive-craft.md) | The craft of the room — storyline, pricing, executive conversation |
| [Section 10 §10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it) | Controlled attribution, which outcome-linked pricing depends on |
| [Section 18 §18.1](./18-ai-product-process-documentation.md#181-the-stage-model) | The stages a scope should be built on |
| [Section 32](./32-generalization-field-to-product.md) | Where days-to-same-outcome is actually reduced |
| [Section 14 §14.6](./14-ai-failure-exit-recovery.md#146-recovery-mode--the-incident-lifecycle) | The incident lifecycle that outranks everything in triage |
| [Section 30 §30.6](./30-the-pm-build-stack.md#306-the-client-site-play--and-the-governance-line-that-comes-first) | The day-one prototype, and the data rule before it |
| [Section 09 §9.6](./09-ai-transformation.md#96-expansion--change-management-the-method) | Change management, for when the blocker is adoption |
| [Module 15 — Transformation & Consulting Playbook](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-15-transformation-and-consulting-playbook.md) | The diagnose → design → deliver engagement lifecycle |

---

*Nothing here is legal or contractual advice. Acceptance clauses, change control and exit provisions require qualified counsel before use.*

→ Next: **[Section 32 — Generalization: Turning Field Work into Product](./32-generalization-field-to-product.md)**
← Back to **[Learning Guide home](./README.md)**
