# Section 02 — AI Product Strategy

**Domain 3 · [Master roadmap §4.3](../insurance-ai-master-roadmap.md) · Second in the §18 build order**

> **Why this section is second, and why it is the longest.** Domain 3 is rated **2/5 current against a 5/5 target** — the largest gap in the capability model and, per the register, *the primary differentiator*. It is also a **vertical of the T with no ceiling**: there is no point at which you are "deep enough" at strategy.
>
> **The stopping condition, stated exactly as the register states it:**
>
> > **You are deep enough when you can kill a sponsored use case in front of its sponsor, with a reason that survives the room.**
>
> Everything in this section builds toward that single act. If you finish it able to recite the Allocation Model but unable to say *no* out loud to a Chief Underwriting Officer who has already told the board about their idea, you have learned the vocabulary and missed the discipline.

**All figures are illustrative unless graded in [§2.14](#214-source-ledger).**

---

## Visual overview — what strategy actually does

```mermaid
flowchart TB
    U["<b>The use-case universe</b><br/>everything anyone has proposed<br/><i>typically 30–60 at a real insurer</i>"]

    U --> E{"<b>ELIGIBILITY FILTER</b><br/>value + feasibility<br/><i>gates, not scores</i>"}
    E -->|fails| OUT["Out of scope<br/><i>said once, recorded, not re-litigated</i>"]
    E -->|passes| R["<b>RANK</b> on four discriminating dimensions<br/>boundary drawability · blast radius ·<br/>reversibility · time to verifiable value"]

    R --> C{"<b>THE CAPACITY CONSTRAINT</b><br/>how many can we actually run?<br/><i>the model is meaningless without this</i>"}

    C --> B1["<b>BUILD NOW</b><br/>fits inside capacity"]
    C --> B2["<b>BUILD WHEN</b><br/>a named precondition clears,<br/>with a named owner<br/>and a review date"]
    C --> B3["<b>DO NOT BUILD</b><br/><i>the mandatory kill band</i>"]

    B1 --> S["<b>SEQUENCE</b><br/>what does each move<br/>foreclose or open?"]
    B2 --> S
    B3 --> N["<b>THE DEFENDED NO</b><br/>the deliverable that makes<br/>every yes credible"]

    S --> NARR["<b>THE BOARD NARRATIVE</b><br/>SCQA · one page ·<br/>a decision on every slide"]
    N --> NARR

    style E fill:#1e3a5f,color:#fff
    style C fill:#78350f,color:#fff,stroke-width:3px
    style B3 fill:#7f1d1d,color:#fff,stroke-width:2px
    style N fill:#7f1d1d,color:#fff,stroke-width:3px
    style B1 fill:#14532d,color:#fff
```

*Note what is **not** in this diagram: a list of use cases ranked by value. That is the artifact strategy is usually confused with, and producing it is not strategy.*

---

## 2.1 What product strategy is — and how it differs from product management

The register draws the line in one sentence, and it is worth memorising verbatim because it is the cleanest available statement of the difference:

> **Product management asks *"how do we build this well?"* Product strategy asks *"why this and not the other thirty-nine?"***

They are different jobs, they use different evidence, and they fail in different ways. The AI PM who is promoted into strategy without noticing the change usually keeps optimising the thing in front of them.

| | **AI Product Management** (Section 06) | **AI Product Strategy** (this section) |
|---|---|---|
| **Unit of work** | One product | The portfolio |
| **Core question** | Will this work, and will people use it? | Should this exist at all, given what else we could do? |
| **Primary constraint** | Quality, time, data | **Capacity** — money, scarce people, sponsor attention, governance throughput |
| **Evidence** | Gold sets, adoption, override rate | Value pools, blast radius, sequencing, competitive position |
| **Defining act** | The launch gate | **The defended no** |
| **Failure mode** | A product nobody uses | A portfolio of products that each work and together change nothing |
| **Who you argue with** | Data science, engineering, risk, the frontline | The sponsor, the CFO, the board |

**The last row is the one people underestimate.** Product management arguments are mostly with people who want the same outcome as you. Strategy arguments are with people whose *career* is attached to the thing you are proposing not to build. That is why the stopping condition is social, not analytical.

### Strategy is allocation under constraint

Three things follow from that definition, and all three are routinely violated:

1. **A strategy without a stated constraint is a wish list.** "We should do all of these eventually" is not a strategy; it is an inventory with optimism applied.
2. **A prioritisation that produces no *no* has not prioritised.** If everything lands in P1/P2/P3 and nothing lands in "never," the ranking has sorted enthusiasm, not merit.
3. **The constraint is rarely money.** At most insurers the binding constraints are **scarce senior data-science time, governance throughput, sponsor attention, and the number of frontline change events the business can absorb in a year.** Budget is the constraint people state; attention is the constraint that actually binds. Ask "how many simultaneous changes can the claims floor absorb?" and watch the portfolio shrink.

### What a strategy is *not*

Four artifacts are routinely presented as AI strategy. None of them is one:

| Artifact | Why it isn't a strategy | What it actually is |
|---|---|---|
| **A use-case list** | It contains no choices. Every vendor has one | Inventory |
| **A roadmap** | It sequences decisions already made; it does not make them | A plan |
| **A vision statement** | *"We will be an AI-led insurer"* forecloses nothing and commits to nothing | A slogan |
| **A technology architecture** | It answers *how*, having assumed *what* and skipped *whether* | A design |

A strategy is a set of **choices under constraint, with the rejected options named**. If you cannot point at what you gave up, you have not chosen.

---

## 2.2 Why the standard prioritisation matrix fails

The register retains Plan A's original matrix for reference — *use case × value × feasibility × risk → P1/P2/P3* — and then replaces it. Understanding *why* is more valuable than memorising the replacement, because you will meet the original in almost every client's existing deck and you need to be able to dismantle it politely.

### Failure 1 — value and feasibility do not discriminate

**Every use case on the shortlist scores well on value and feasibility. That is why it is on the shortlist.** By the time a candidate reaches a prioritisation workshop it has already survived an informal filter: someone thought it was worth doing and thought it was possible. Scoring 30 survivors on the two criteria that got them there produces a cluster, not a ranking.

```mermaid
flowchart LR
    subgraph BEFORE["The conventional matrix"]
        direction TB
        A1["30 candidates"] --> A2["Score on<br/>value × feasibility × risk"] --> A3["Everything lands<br/>4–7 out of 10"] --> A4["<b>The ranking is<br/>decided by the<br/>0.5-point differences</b><br/><i>i.e. by whoever<br/>argued hardest</i>"]
    end
    subgraph AFTER["The Allocation Model"]
        direction TB
        B1["30 candidates"] --> B2["Value + feasibility<br/>as <b>gates</b>"] --> B3["Rank survivors on<br/>dimensions that<br/><b>genuinely spread</b>"] --> B4["<b>Against a stated<br/>capacity constraint</b>"]
    end
    style A4 fill:#7f1d1d,color:#fff
    style B4 fill:#14532d,color:#fff
```

When scores cluster, the ranking is decided by the residual variance — and residual variance in a workshop is **politics**. The matrix does not remove the politics; it launders it.

### Failure 2 — "risk" is one column doing four jobs

Conventional matrices carry a single risk score. But four genuinely different risks are being averaged into it, and they have opposite implications:

- **Delivery risk** (will we build it?) — a *project* concern
- **Regulatory risk** (will we be allowed to run it?) — a *permission* concern
- **Blast radius** (what happens when it is wrong?) — a *design* concern
- **Reversibility** (can we catch it before it lands?) — a *design* concern

Averaging them produces a number that means nothing. A use case with high delivery risk and tiny blast radius is a **great** first project. One with low delivery risk and enormous blast radius is the one that ends careers. The conventional matrix scores them identically.

### Failure 3 — it has no capacity term

A matrix ranks. It does not say **how far down the list you may go**, which is the only output a portfolio decision actually needs. Without a capacity constraint, P1 grows until it contains everything anyone cared about, and the organisation runs twelve pilots with two people each.

### Failure 4 — it cannot say never

P3 means "later." There is no band that means **"not this, not ever, and here is why."** So nothing is ever killed, and the portfolio accretes. This is the mechanism behind the zombie project ([§2.4](#24-the-kill-list-as-a-deliverable)).

> **How to dismantle it in a client room without insulting anyone.** Do not attack the matrix. Ask for their scores and plot them. When the cluster appears — and it always appears — say: *"These are all sevens. What is the ranking actually being decided by?"* The room answers the question for you, and you have not called anyone's work bad.

### The named frameworks, and why they are deliberately absent from this guide

*RICE, WSJF, MoSCoW, ICE, Kano and Cost of Delay appear on every AI product-management syllabus and **nowhere in these 23 sections**. That is a decision, not an oversight, and it is worth being able to defend — because an interviewer will ask.*

| Framework | What it is good at | Why it does not survive contact with an insurance AI portfolio |
|---|---|---|
| **RICE** | Consumer features with measurable reach | **Reach is the wrong numerator.** 200 underwriters using something that moves the loss ratio beats 50,000 customers using something that does not |
| **WSJF** | Flow-based delivery at team scale | Assumes comparable job sizes and a single queue. **An AI portfolio spans functions with different capacity pools** |
| **MoSCoW** | Scoping *within* one product | Has no capacity constraint, so "must" expands to fill the list |
| **ICE / Kano** | Fast triage; feature satisfaction | ⚠️ Confidence and delight are **not the discriminating variables** when the risk is a regulated wrong decision |
| **Cost of Delay** | Genuinely useful, and under-used | Requires a value curve over time most insurers cannot produce. **Borrow the thinking, not the arithmetic** |

**None of them is wrong.** They fail here for one shared reason: **they rank features inside a product, and an AI portfolio decision is an allocation of scarce capacity across products with unequal blast radius.** That needs [four discriminating dimensions and a stated constraint](#23-the-allocation-model), not a composite score.

> **The answer to give when asked "why not RICE?"** — and it is a stronger answer than a critique: ***"Because reach isn't the numerator in insurance and none of them can say never."*** Then offer the concession that makes it credible: **Cost of Delay is the one worth borrowing**, because *"what does a quarter's delay cost?"* is a genuinely good question that the Allocation Model does not ask.
>
> **Know them well enough to name what each is for.** A candidate who cannot discuss RICE looks unfamiliar; one who can explain precisely why it is the wrong instrument here looks like they have run a portfolio.

---

## 2.3 The Allocation Model

The signature instrument. Full specification in [Framework 1](../insurance-ai-product-strategy-program/frameworks.md#framework-1--the-insurance-ai-allocation-model); this is how to *think* with it.

### The move: value and feasibility become gates

They stop being scores and become binary filters, applied once and not revisited:

- **Value gate:** does it touch the loss ratio, the expense ratio, growth, or a named control? (The [Section 01 decision tree](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) is the instrument.) A use case that touches none of these fails the gate — and it fails *permanently*, not "for now."
- **Feasibility gate:** does the data exist, is it permissible to use, and is the accuracy achievable *enough* for this use? Note the last clause: feasibility is relative to the acceptable error profile, not absolute.

Everything that passes both gets ranked. Everything that fails is recorded with a one-line reason so it does not come back next quarter with a new name — **which it will, unless you write the reason down.**

### The four ranking dimensions, with scoring anchors

Score 1–5, out loud, in the room. Anchors matter more than precision — the goal is to *spread* the candidates, not to compute a number.

| Dimension | The question | **1 — worst** | **3 — middling** | **5 — best** |
|---|---|---|---|---|
| **Boundary drawability** | Can we state what the model proposes vs. what only code decides? | We cannot draw the line; the model would be making the decision | The line exists but is contested between functions | Drawn, testable, and written into the acceptance criteria |
| **Blast radius** | When wrong, who is harmed, how visibly, how recoverably? | Customer harm, regulated decision, public | Internal but crosses functions; commercial relationship exposure | One internal transaction, invisible outside the team |
| **Reversibility** | Can a bad output be caught before it reaches a customer or regulator? | Irreversible once issued | Catchable, but only by someone noticing | A gate catches it by construction, before it leaves the building |
| **Time to first *verifiable* value** | Time to a number defensible in an audit committee | >18 months | 6–12 months | <90 days |

**Three things to notice about this set, because they are the whole design:**

1. **They are properties of the *decision*, not of the technology.** None of them improves because a better model shipped. That is deliberate — it makes the ranking stable against a moving frontier ([Section 11](./README.md#build-order)).
2. **They correlate with signability, not with excitement.** A use case scoring 5-5-5-5 is one a named person can sign off this quarter. That is the actual bottleneck at most insurers ([Section 03](./README.md#build-order)).
3. **The fourth says *verifiable*, and the word is load-bearing.** Not time-to-demo. Not time-to-launch. Time to a number that survives a CFO reading it line by line. Most portfolios are ranked on time-to-demo and are then surprised that nothing can be proven.

### Time to *verifiable* value — the dimension people get wrong

```mermaid
flowchart LR
    D["<b>Demo</b><br/>2 weeks<br/><i>it works on my machine</i>"] --> L["<b>Launch</b><br/>4 months<br/><i>it is in production</i>"]
    L --> M["<b>Measured</b><br/>7 months<br/><i>we have numbers</i>"]
    M --> V["<b>VERIFIABLE</b><br/>11 months<br/><i>the numbers survive<br/>an audit committee</i>"]

    D -.->|"<b>what most portfolios<br/>are ranked on</b>"| D
    V -.->|"<b>what the<br/>dimension means</b>"| V

    style D fill:#7f1d1d,color:#fff
    style V fill:#14532d,color:#fff,stroke-width:3px
```

The gap between *measured* and *verifiable* is the baseline, the attribution method and the controlled comparison — all of which must be designed **before** the build, not reconstructed after. A use case that cannot be verified is not a use case with a measurement problem; per [Section 01](./01-insurance-economics.md), it is a use case whose value does not commercially exist.

### The capacity constraint

**The model is meaningless without one, and it is the step most often skipped.** State it explicitly, in the units that actually bind:

> *"We can run **three** AI initiatives to production this year. That is bounded by two senior data scientists, one model-risk reviewer, and the claims floor's tolerance for **two** process changes per year — not by budget."*

Then draw the line after the third-ranked item. Everything below it is not "later" — it is **not this year**, which is a different and much more useful statement.

**How to elicit it when nobody will state it.** Ask three questions in order: *How many models has model risk validated in the last twelve months?* *How many process changes did the claims floor absorb last year?* *How many people can supervise a build without stopping their day job?* The lowest number is your constraint. It is almost never budget, and it is usually between two and four.

### Worked example — six use cases at the £500m commercial insurer

Carrying the insurer from [Section 01](./01-insurance-economics.md#11-the-identity-that-governs-everything). Capacity: **three** initiatives.

| Use case | Gate | Boundary | Blast | Revers. | Time to verifiable | **Σ** | Band |
|---|---|---:|---:|---:|---:|---:|---|
| **Submission extraction & summarisation** | ✅ Expense + growth | 5 | 5 | 5 | 5 | **20** | **Build now** |
| **Bordereaux data-quality & breach checking** | ✅ Expense + loss (oversight) | 5 | 4 | 4 | 4 | **17** | **Build now** |
| **Early BI claim intervention** | ✅ **Loss** | 4 | 3 | 3 | 2 | **12** | **Build now** *(see note)* |
| **Claims correspondence drafting** | ✅ Expense | 4 | 3 | 4 | 5 | **16** | Build when |
| **Reserve recommendation** | ✅ Loss | 3 | **1** | **1** | 2 | **7** | **Do not build** |
| **Automated declinature** | ✅ Loss + expense | 2 | **1** | 2 | 3 | **8** | **Do not build** |

**The note on early BI intervention, which is the whole point of the exercise.** It scores **12** — fourth on raw total, below claims correspondence at 16. It is in the build-now band anyway, because of [Section 01](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide): correspondence drafting is an **expense** play worth fractions of a point, and early BI intervention is a **loss-ratio** play worth multiples of it. Its low score is driven entirely by *time to verifiable value* — it is slow to prove, not weak.

> **This is the judgement the model exists to surface, not to make.** The Allocation Model ranks on signability and risk. It does not know that one point of loss ratio is worth seven of expense. **You supply that, from Section 01, and the two together are the actual instrument.** A strategist who runs the model without the economics will systematically under-build the loss-ratio side of the portfolio — which, per the register, is exactly what the market does.

**And the two kills, with reasons a sponsor can hear:**

- **Reserve recommendation** — *"A model nudging case reserves moves a balance-sheet number systematically, in one direction, across the whole book. Blast radius 1, reversibility 1. This is not a maturity problem we grow out of; it is a use case that belongs behind a hard human gate permanently. We can build the **summarisation** that makes the reserving analyst faster, and that is a different project with a different risk profile."*
- **Automated declinature** — *"We cannot draw the boundary. If the model decides who we decline, the model is underwriting, and we cannot evidence the oversight a regulator will ask for. We can build **referral triage** — the model sorts and explains, a human declines — and capture most of the value with none of the exposure."*

Notice that **both kills come with a smaller adjacent thing you would build instead.** A kill that offers nothing is heard as obstruction. A kill that offers the 70%-of-the-value alternative is heard as expertise.

---

## 2.4 The kill list as a deliverable

The register names the kill list as a *deliverable*, not a by-product. It is the artifact that makes everything else credible.

> **The strategist's asymmetric credibility: the person who says "not this one, and here's why" is trusted on the ones they do recommend.**

### How to write a kill line

Four parts, in this order. Fewer than four and it reads as an opinion:

1. **The structural reason** — a property of the use case, not of today's technology. *"Blast radius is the whole book and the error is systematic"* survives; *"the models aren't good enough yet"* invites a rematch in six months.
2. **What would change the answer** — the precondition, or an honest *"nothing; this is permanent."* This is what separates a kill from a defer, and saying "nothing" out loud is the hardest and most valuable sentence in the room.
3. **The adjacent thing you would build instead** — the 70% of the value at 10% of the exposure.
4. **What it frees** — the capacity that now goes to a named alternative. Killing is only credible if the freed capacity is visibly redeployed.

### The four verdicts — never just continue/stop

At any gate, force a choice among **all four**. A binary choice produces "continue" by default, because "stop" requires someone to own a failure:

| Verdict | When | The trap it avoids |
|---|---|---|
| **Persevere** | Thesis intact, evidence trending right | — |
| **Pivot** | The problem is real, the approach is wrong | Killing a good problem because of a bad first attempt |
| **Pause** | Blocked by a precondition outside the team's control — **state the reopening condition** | The zombie: paused without a reopening condition is dead without admitting it |
| **Kill** | The thesis is disproven, or the value cannot be verified | Escalation of commitment |

### Five pathologies, and the counter to each

| Pathology | What it looks like | The counter |
|---|---|---|
| **Escalation of commitment** | More funding *because* of what was already spent | Pre-committed kill criteria, written at initiation ([Section 14](./README.md#build-order)) |
| **The zombie project** | Never delivering, never killed, quietly consuming budget and credibility | A review cadence with a **named decision-maker who has authority to kill** |
| **Success theatre** | Success redefined downward until the pilot "succeeded" | The threshold agreed **before** the number is known |
| **Pilot purgatory as a decision** | Refusing to kill *or* scale — and this is itself a choice, and the most expensive one | Force the four verdicts; "continue as is" is not on the list |
| **The unfalsifiable business case** | No stated condition would ever prove it wrong | Ask: *"what result would make us stop?"* No answer means no case |

> **A consultant who writes the kill criteria into the plan is trusted more, not less.** It is the clearest available signal that you are not selling hours.

---

## 2.5 Strategy craft — the general discipline

*The register flags this as an expansion: the source plans supplied insurance AI content and almost no strategy method, so the frameworks get filled in without judgement. This is the underlying craft.*

### 2.5.1 Where to play / how to win

The two questions any portfolio must answer, and they are answered at **three** levels in insurance AI — most decks answer only the second:

| Level | Where to play | How to win |
|---|---|---|
| **Market** | Which lines, segments, geographies, distribution channels? | On price, on speed, on appetite breadth, on service, on risk selection? |
| **Value chain** | Which links — distribution, underwriting, claims, operations? | By owning the step, or by being the best buyer of someone else's? |
| **Capability** | Which AI capabilities do we build ourselves vs. buy vs. partner? | On proprietary data, workflow integration, evaluation assets, or nothing? |

**The insurance-specific sharpener:** "how to win" in underwriting is almost always **either** speed-to-quote **or** risk selection, and they pull in opposite directions. Speed wins share in a broker market; selection improves the loss ratio by declining what speed would have bound. A strategy that claims both without naming the trade-off has not made a choice — and per [Section 01 §1.8](./01-insurance-economics.md#18-the-insurance-cycle--and-why-it-changes-your-pitch-not-your-technology), which one you should chase depends on where the market is in its cycle.

### 2.5.2 Value chain disaggregation

**The single most useful strategic lens in insurance AI**, because it explains *where* AI moves margin rather than *whether* it does.

The chain is disaggregating: each link is being unbundled and re-bundled by a different kind of player.

```mermaid
flowchart LR
    PD["Product<br/>development"] --> DI["<b>Distribution</b>"] --> UW["Underwriting"] --> PA["Policy<br/>admin"] --> CL["<b>Claims</b>"] --> RE["Reinsurance"] --> FI["Finance"]

    A1["<b>Aggregators<br/>+ agents</b><br/>friction ↓<br/><i>margin most exposed</i>"] -.-> DI
    A2["<b>MGAs</b><br/>take the pen"] -.-> UW
    A3["<b>TPAs +<br/>claims platforms</b>"] -.-> CL
    A4["<b>ILS +<br/>capital markets</b>"] -.-> RE
    A5["Core vendors<br/>+ BPO"] -.-> PA

    style DI fill:#7f1d1d,color:#fff
    style CL fill:#7c2d12,color:#fff
    style A1 fill:#78350f,color:#fff
```

**The mechanism to hold, from [Section 01 §1.6](./01-insurance-economics.md#16-the-value-chain-and-where-margin-actually-sits):** *margin concentrates where friction and expertise live; AI reduces both.* Therefore:

- **Distribution** is the most strategically exposed link and the least obviously so — its margin rests on search friction and customer inertia, and agents remove both.
- **Underwriting** is where expertise concentrates, so AI *augments* rather than disintermediates in the complex lines and disintermediates hard in the simple ones.
- **Claims** is where the loss ratio lives, which makes it the largest prize and the highest blast radius simultaneously.

**The strategist's question for a carrier:** *which links are we defending, which are we conceding, and which are we attacking?* A carrier that answers "all of them" has no strategy.

### 2.5.3 Competitive analysis in insurance AI

Six player types, each with a different logic. Analysing them as one undifferentiated "competition" is the standard error:

| Player | What they optimise | Where they beat you | Where they cannot follow |
|---|---|---|---|
| **Carriers** | Combined ratio, capital efficiency | Balance sheet, licences, distribution | Speed; they change slowly by construction |
| **MGAs / coverholders** | Fee income, volume, profit commission | Speed, niche appetite, focus | Capacity — they do not own the balance sheet |
| **InsurTechs** | Growth, then unit economics | UX, single-workflow depth | Breadth, regulatory scale, loss-ratio credibility |
| **Core platform vendors** | Seat expansion, renewal | Being *in the workflow* already | Cross-vendor data; insurer-specific judgement |
| **Consultancies** | Utilisation, follow-on | Framework breadth, board access | Shipping and owning Day 2 |
| **Hyperscalers / model providers** | Consumption | Capability, cost curve, distribution of compute | Insurance domain, regulatory accountability, the last mile |

**The read that matters:** as models commoditise, *nobody in this table wins on the model.* They win on proprietary data, workflow position, distribution, regulatory permission, and evaluation assets — see [Section 11](./README.md#build-order) and the register's §4.14.2.

### 2.5.4 Scenario planning — the honest alternative to prediction

Two to four futures, **indicators for each**, and **no-regrets moves** that pay off across all of them. The discipline is not the scenarios; it is the indicators, because they convert a slide into a monitoring system.

A worked set for a commercial insurer, 3-year horizon:

| Scenario | The world | Leading indicators to watch | What it implies |
|---|---|---|---|
| **A · Augmentation plateau** | Models improve; autonomy stalls on reliability and regulation | Agent reliability benchmarks flatten; regulators harden oversight; override rates stay >15% | Invest in copilots and document intelligence; do not build for autonomy |
| **B · Agentic breakthrough** | Long-horizon reliability arrives; work cells quote and bind simple risks | Provider SLAs on multi-step tasks; competitors publish autonomous bind rates; broker platforms expose agent APIs | Operating-model redesign becomes urgent; the autonomy ladder is the roadmap |
| **C · Two-sided automation** | Customers and brokers automate against insurers | Aggregator agent traffic; broker submission bots; switching rates rise | Distribution margin compresses; defend on speed and appetite, not on inertia |
| **D · Regulatory clampdown** | An industry AI incident triggers supervisory intervention | A mass-redress event anywhere in financial services; supervisory thematic reviews on AI oversight | Governance and evidence become the licence to operate; audit trails are the asset |

**The no-regrets moves** — those that pay in *all four*: document intelligence over unstructured input · a model gateway that keeps you provider-portable · evaluation assets and domain gold sets · audit trails and override logging · the deterministic path kept alive.

> **That list is not a coincidence.** Every no-regrets move is either a **data/evaluation asset** or an **optionality-preserving architecture choice**. Under genuine uncertainty, those are the only two things worth committing to early — everything else should be staged.

### 2.5.5 Real options thinking

The natural logic for AI portfolios, and the antidote to both over-commitment and paralysis.

**The frame:** an AI initiative is not a project with an NPV; it is a **sequence of options**, each bought with a small amount of capital and exercised only if the previous one paid.

| Stage | You are buying | Cost | Exercise condition |
|---|---|---|---|
| Discovery / process baseline | The right to have an informed opinion | Weeks | The value is where you thought |
| Shadow mode | The right to measure without exposure | Small | Quality clears the gold-set threshold |
| Limited rollout | The right to learn adoption behaviour | Medium | Override rate and adoption hold |
| Scale | The value | Large | Verified value in the earlier cohort |

**Two consequences worth saying out loud to a CFO:**

- **Pay for reversibility.** Under uncertainty, an option that can be abandoned cheaply is worth more than a marginally better one that cannot. This is the **reversibility premium**, and it justifies architecture spend that looks like overhead on a spreadsheet.
- **Staging is not slowness.** A staged commitment with explicit exercise conditions reaches scale *faster* than a big-bang programme, because it does not spend six months rebuilding trust after the first surprise.

### 2.5.6 Build vs. buy vs. partner, at enterprise scale

The capability-level version of the decision. The test is not cost — it is **whether the capability is differentiating**:

```mermaid
flowchart TD
    S(["A capability is needed"]) --> Q1{"Is it <b>differentiating</b>?<br/><i>does being better at this<br/>than a competitor change<br/>our combined ratio?</i>"}
    Q1 -->|No| Q2{"Is it <b>available</b><br/>as a commodity?"}
    Q2 -->|Yes| BUY["<b>BUY</b><br/>and negotiate hard on<br/>data rights and exit"]
    Q2 -->|No| PARTNER["<b>PARTNER</b><br/>someone else's core<br/>is your context"]
    Q1 -->|Yes| Q3{"Do we have the<br/><b>data and the people</b>?"}
    Q3 -->|Yes| BUILD["<b>BUILD</b><br/>and own it, including Day 2"]
    Q3 -->|No| Q4{"Can we <b>acquire</b><br/>the gap?"}
    Q4 -->|Yes| ACQ["<b>ACQUIRE / HIRE</b>"]
    Q4 -->|No| PART2["<b>PARTNER NOW,<br/>BUILD LATER</b><br/><i>and keep the data rights<br/>that make 'later' possible</i>"]

    style BUILD fill:#14532d,color:#fff
    style BUY fill:#1e3a5f,color:#fff
    style PART2 fill:#78350f,color:#fff
```

**The clause that decides the outcome five years out is data rights.** Buying a capability whose vendor keeps the data and the resulting model improvements means renting a commodity forever. The register's phrasing: *the option value of staying provider-agnostic.*

**The insurance-specific trap:** core platform vendors sell AI features bundled into a system you already run. It looks like the cheapest option because integration is free. It is the most expensive option if it forecloses cross-vendor data or makes the capability inseparable from the platform at renewal.

### 2.5.7 Strategic sequencing & path dependency

**The question: which move forecloses which later options?** Sequencing is where strategy stops being a ranking and becomes a plan.

Three sequencing rules with real teeth in insurance AI:

1. **Sequence quality-producing use cases first.** The register's reframe: *data readiness is a property of a use case, not of the enterprise.* Use cases divide into those that **require** data quality, those that **produce** it, and those that **tolerate** poor quality by design via human review and citation. **Bordereaux processing produces data quality as its output.** Sequencing a producer ahead of a requirer converts "clean your data first" — a three-year programme nobody funds — into a by-product of a project that pays for itself. *This is a genuine strategy insight and one of the few in this guide that is not widely known.*
2. **Sequence for the second use case, not the first.** The register's four causes of pilot purgatory begin with *no owner for use case two* and *no platform reuse*. The first project's job is partly to build the thing the second one reuses. A first project chosen purely on its own merits often leaves nothing behind.
3. **Sequence to build permission.** A small, reversible success in the same building is the strongest available answer to the fear barrier ([Section 03](./README.md#build-order)). Precedent is a strategic asset, and it can only be acquired in one order.

**Path dependency to watch for:** the first use case sets the governance precedent, the vendor, the integration pattern, and the organisation's belief about whether this works. All four are expensive to reverse. **Choose the first one as if it were setting policy, because it is.**

### 2.5.8 Board narrative construction

The strategy is not the deck, but the deck is where the strategy lives or dies. **SCQA / Pyramid Principle: answer first, then support.**

| | Element | Insurance AI example |
|---|---|---|
| **S** | Situation — agreed facts | *"We run a 95% combined ratio. We have eleven AI initiatives across four functions."* |
| **C** | Complication — what breaks | *"Ten of the eleven target the expense ratio. Together they move about 0.6 points. Our peers are targeting the loss ratio."* |
| **Q** | Question — the implied decision | *"Should we rebalance the portfolio toward risk selection and claims, knowing it proves slower?"* |
| **A** | **Answer — first, not last** | *"Yes. Kill two, pause four, and fund one loss-ratio initiative with controlled evaluation from day one."* |

**Construction rules:**
- **The one-page storyline before any slide is made.** If it does not hold as prose, slides will not rescue it.
- **No slide without a decision or a number.**
- **The kill list is a slide, not an appendix.**
- **One slide names what you would not do** — this is the slide people remember, and the one that makes the rest credible.

#### The worked board narrative

*The SCQA table above is a skeleton. Here is the finished one-pager for the [six-use-case portfolio in §2.3](#worked-example--six-use-cases-at-the-500m-commercial-insurer) — the artifact that turns the analysis into a decision.*

---

> **AI portfolio — recommendation to the Board**
>
> **We should stop two initiatives, fund one we have not started, and change how we measure the rest.**
>
> A point of combined ratio is worth **£5m** to us. Our eleven live AI initiatives, taken together, target about **0.6 of a point** — roughly £3m, and **all of it in the expense ratio.** That is not a bad portfolio; it is an incomplete one. The larger lever is the loss ratio, and nothing we are building points at it.
>
> **Two initiatives should stop.** *Reserve recommendation* moves a balance-sheet number systematically across the whole book, and we cannot catch a wrong output before it lands — this is not a maturity problem we grow out of. *Automated declinature* would make the model the underwriter, and we could not evidence the oversight a regulator will ask for. **In both cases we would build the smaller adjacent thing instead** — reserving *summarisation*, and referral *triage* — capturing most of the value with none of the exposure.
>
> **One initiative should start.** *Early intervention on bodily-injury claims* is the only candidate that touches the loss ratio. It is the slowest to prove — a full development period — and it is worth multiples of anything else on the list. **It needs a controlled comparison designed before the build, not after**, or we will have the value and be unable to demonstrate it.
>
> **And the measurement changes.** We currently track handling time. If this works, complexity per handled claim rises and handling time gets *worse* while the book gets better. **We should measure cost per claim and indemnity spend, and we should agree that now rather than in eighteen months.**
>
> **What we are trading away:** two sponsored initiatives, and the appearance of momentum on eleven fronts. **What we get:** three initiatives we can staff properly, one of which can move the number that matters.
>
> **The decision requested:** approve the two stops, fund the BI initiative with its evaluation design, and appoint an owner for the benefit at twelve months.

---

**Five things that make this land, and each is transferable:**

1. **It opens with the answer**, not the method. The analysis is available if asked for; it is not the pitch.
2. **It uses their number** — £5m a point, computed from their own GWP — so the scale is not contestable.
3. **It names what is being given up.** A recommendation with no cost reads as free, and boards distrust free.
4. **It pre-empts the second-order trap** ([§2.5.9](#259-second-order-consequences)) before anyone signs up to the wrong KPI.
5. **It ends in a decision**, with three specific approvals — not "next steps."

**What it deliberately does not do:** defend the two kills at length. **The reasoning goes in the appendix and comes out only if challenged** — leading with the defence signals you expect to lose the argument.


### 2.5.9 Second-order consequences

*"And then what happens?"* — asked three times. Full treatment in [Section 07](./README.md#build-order); in strategy it is a habit rather than a topic.

Worked, on a single decision:

> **We automate straightforward motor claims settlement.**
> → *And then?* Handler capacity shifts to complex claims.
> → *And then?* Average complexity per handled claim rises; handling time per claim rises; the productivity metric looks **worse** while the book is healthier.
> → *And then?* If the business case promised handling-time reduction, the successful programme reports failure against its own KPI.

**The strategic lesson: choose the metric that survives the second-order effect.** Here that is cost per claim or indemnity spend, never handling time. Most AI business cases fail this test and are written anyway.

---

## 2.6 Value pools — where the money moves

**Where to play, quantified.** A value pool is a place profit sits; the strategic question is whether AI moves it, grows it, or destroys it.

| Pool | Sits with | What AI does to it | Strategic implication |
|---|---|---|---|
| **Underwriting margin** | Carrier | **Grows** — better selection improves loss ratio | The largest defensible prize; slowest to prove |
| **Distribution commission** | Broker, agent, aggregator | **Compresses** — friction and inertia both fall | Most exposed; defend on appetite and speed |
| **Claims handling cost** | Carrier, TPA | **Shrinks** — the pool itself gets smaller | Cost pool, not profit pool. Don't confuse them |
| **Delegated-authority fee & profit commission** | MGA | **Grows then contests** — better oversight shifts leverage to the carrier | The wedge: oversight capability is a bargaining asset |
| **Float / investment return** | Carrier | Unaffected by AI; affected by rates | Do not claim it |
| **Data & risk intelligence** | Emerging — anyone | **Creates a new pool** | The one genuinely new pool; contested by everyone |
| **Prevention services** | Emerging | **Creates a pool while shrinking premium** | The paradox — see [Section 07](./README.md#build-order) |

**The two mistakes to avoid.** First, treating a **cost** pool as a **profit** pool — shrinking claims handling cost does not create margin unless someone removes the cost or writes more business ([Section 01](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide)). Second, assuming a pool you improve is a pool you **capture**: if AI lets every carrier price better, the gain competes away into rate and the customer captures it. **Ask of every value claim: who keeps this, once everyone has it?**

### 2.6.1 Product-market fit for an AI product — and why the usual test does not apply

**The consumer-tech PMF signals do not transfer to enterprise insurance AI**, and mistaking one for the other is how a well-liked pilot dies at the portfolio review.

| The usual signal | Why it misleads here |
|---|---|
| **Retention / usage growth** | The users are employees. **Usage can be mandated**, so it measures a manager's instruction, not fit |
| **"Very disappointed if it went away"** | Handlers say this about anything that removes typing. It measures relief, not value |
| **Willingness to pay** | The buyer is not the user. **The person who would pay never touches it** |
| **Virality / referral** | There is no referral loop inside a claims department |

> **The AI-product form of the question:** ***does the decision this touches get made better, faster or cheaper — and would the operation notice if it stopped?***

**The four-signal test, in the order they become available:**

| # | Signal | How you know | When it arrives |
|---|---|---|---|
| **1 · Boundary fit** | The decision the model may take is one the business **actually wants taken this way** | The [boundary](#27-the-boundary-applied-to-strategy) survives a conversation with the accountable owner **without being narrowed to nothing.** A boundary negotiated down to "it drafts, a human retypes it" is a *fit failure* wearing a governance costume | Week 2, in discovery |
| **2 · Override rate falling with review duration holding** | Handlers accept the output **and are still reading it** | [§27.10](./27-end-to-end-agentic-claims.md#2710-metrics)'s metric pair. **Override falling while review duration collapses is a rubber stamp, which is the false positive** | 4–8 weeks post-pilot |
| **3 · Unprompted scope pull** | Another team asks for it **before you offer** | An inbound request you did not solicit. **This is the strongest signal available in enterprise AI** and it cannot be manufactured | 8–16 weeks |
| **4 · Survives the budget cycle without you in the room** | Someone else defends it | The renewal happens when you are not presenting. **This is the only signal that is not partly your own advocacy** | 6–12 months |

**The insurance-specific inversion, and it is the one that catches people:** in this industry **a product can have complete fit and no business case.** A model that reads binders beautifully and saves twenty minutes per submission has fit; whether that is worth building depends on submission volume and on §01's arithmetic. **Fit and value are separate tests and both are required** — which is why the [Allocation Model](#23-the-allocation-model) sits upstream of this and not the other way round.

> **The kill signal, stated so it can be acted on:** ***a product that is used, liked, and cannot name the decision it changed has no fit.*** It has adoption. Those are different, and the difference shows up at the first budget cut.

---

## Architecture — the portfolio view, and why the second use case is cheap

*The template's architecture question is "where does it sit?" For strategy the answer is not a system diagram. It is **which components are shared**, because that is what decides whether a portfolio is affordable or whether you are funding the same build five times.*

```mermaid
flowchart TB
    subgraph UC["PER USE CASE — funded by the use case"]
        direction LR
        U1["Prompt &amp; context<br/>assembly"]
        U2["Domain rules<br/>&amp; boundary"]
        U3["Review UI"]
        U4["Gold set"]
    end
    subgraph SH["SHARED PLATFORM — funded once, centrally"]
        direction LR
        S1["<b>Model gateway</b><br/>routing · keys · fallback"]
        S2["<b>Retrieval &amp;<br/>document services</b>"]
        S3["<b>Eval harness<br/>&amp; CI</b>"]
        S4["<b>Audit trail ·<br/>override log</b>"]
        S5["<b>Guardrail<br/>library</b>"]
    end
    subgraph SYS["SYSTEMS OF RECORD — untouched"]
        direction LR
        R1["Policy · claims ·<br/>billing · core"]
    end

    UC --> SH --> SYS

    style SH fill:#14532d,color:#fff
    style SYS fill:#57534e,color:#fff
```

**The strategic content of that diagram is the dividing line, not the boxes.**

| | Belongs to the use case | Belongs to the platform |
|---|---|---|
| **Test** | Would it differ for the next use case? | Would it be **identical** for the next one? |
| **Examples** | The boundary, the review interface, the gold set, the domain rules | Gateway, retrieval, eval harness, audit trail, guardrail library |
| **Funded by** | The business case that justified it | **Central, amortised across the portfolio** |

### Why this decides the allocation model, not just the build

[§2.3's Allocation Model](#23-the-allocation-model) scores use cases against a **capacity constraint**. The architecture changes what that constraint costs:

| | First use case | Second, on a shared platform | Second, standalone |
|---|---:|---:|---:|
| Platform build | **60%** of effort | **0%** | 60% |
| Use-case build | 40% | **40%** | 40% |
| **Relative cost** | **1.0×** | **~0.4×** | **1.0×** |

> **This is the argument that turns a portfolio from a list into a strategy.** If the first use case builds the shared layer, the next four cost roughly 40% each — so **a portfolio of five costs about 2.6 builds, not 5.** If each team builds its own, five use cases cost five builds and you own five audit trails, five gateways and five sets of guardrails to keep current.
>
> **The corollary, and it is uncomfortable:** the first use case must be **over-invested relative to its own business case**, because it is paying for the platform. A portfolio owner who lets the first use case be scored purely on its own payback will pick the cheapest one, build nothing reusable, and discover in the second quarter that use case two costs as much as use case one did. **Score the first use case on what it leaves behind.**

### The three positions on shared platform, ranked

| | Position | Trade-off |
|---|---|---|
| **1** | **Build the platform *through* the first two use cases**, not before them. Extract shared components when the second use case needs them — the point at which you can see what "shared" actually means | **Strongest.** Avoids the speculative platform that gets built for requirements nobody had. Requires the first use case to be scoped with extraction in mind |
| **2** | **Platform first, use cases after.** A dedicated team builds the gateway, harness and audit layer | Fast for use cases 3–10, and it **routinely produces a platform that fits nothing** — the [pilot purgatory](./09-ai-transformation.md) failure with a different name |
| **3** | **Let each use case build its own**, consolidate later | Fastest to a first result, and the consolidation almost never happens. **Defensible only if you genuinely intend to build one thing** |

> **The boundary connection: the shared platform is where the deterministic components live.** The gateway, the guardrail library, the audit trail and the eval harness are all code, all central, and all things a model may never alter. **Centralising them is not an efficiency decision — it is how the boundary is enforced consistently across a portfolio instead of re-argued per team.**

---

## 2.7 The boundary applied to strategy

*The through-line: what may the model propose here, and what may only humans decide?*

This is the one domain where the question turns reflexive — you are deciding what a model may do, using a process that could itself be partly automated. Answering it honestly is a credibility test, because a strategist who exempts their own work from the discipline they sell has a problem.

| Strategy activity | Model may **propose** | Only humans may **decide** |
|---|---|---|
| **Use-case discovery** | Generate candidates from process documentation, tickets, complaint logs, interview transcripts | Which candidates enter the portfolio |
| **Scoring** | Draft first-pass scores with stated reasoning; flag inconsistency between similar use cases | **The scores.** They encode risk appetite, which is an accountable judgement |
| **The capacity constraint** | Surface historical throughput evidence — models validated, changes absorbed | The constraint. It is a management commitment |
| **The kill decision** | Assemble the evidence and draft the reasoning | **The kill. Always.** A named person must own it in the room |
| **Sequencing** | Propose orderings; identify dependencies and conflicts | The sequence, because it encodes path dependency |
| **Board narrative** | Draft the SCQA, tighten prose, generate the counter-arguments to steelman | The position, and the recommendation |
| **Competitive analysis** | Summarise public sources, structure the landscape | Which threats are real and what to do |

> **The rule:** the model may **widen the option set and pressure-test the reasoning**. It may not **allocate**, because allocation is the exercise of accountable judgement under constraint — and there is no one for a model to be accountable to.

**The genuinely useful application, and it is underused:** ask a model to **steelman every use case you killed**, then answer it. If you cannot answer, the kill was not sound. That is red-teaming your own allocation, it costs minutes, and it is the single highest-value use of a model in strategy work.

---

## 2.8 Metrics — how you know the strategy is working

Portfolio-level, not product-level. Most organisations have none of these, which is why nobody can tell whether their AI strategy is working.

| Metric | What it tells you | Healthy | Warning |
|---|---|---|---|
| **Kill rate** | Whether prioritisation is real | 20–40% of candidates entering review | **0% — the strongest single signal of a fake process** |
| **Time to first verifiable value** | Whether you can prove anything | <6 months on the first initiative | >12 months, or undefined |
| **Platform reuse rate** | Whether use case two was cheaper than use case one | Second initiative reuses ≥50% | Every initiative rebuilds |
| **Portfolio ratio balance** | Whether you are all-expense | ≥1 loss-ratio initiative funded | 100% expense — the market default |
| **Governance throughput** | The real constraint, measured | Models validated per year ≥ initiatives launched | Backlog growing |
| **Sponsor concentration** | Fragility | No single sponsor owns >50% | One sponsor's departure kills the programme |
| **Zombie count** | Portfolio hygiene | 0 initiatives >2 review cycles without a verdict | Any |

**Kill rate is the diagnostic to lead with.** An organisation that has never killed an AI initiative is not disciplined and lucky; it is not deciding. Asking *"what have you stopped?"* in the first meeting tells you more about a client's AI maturity than any capability assessment — and it is a much shorter conversation.

---

## 2.9 Failure modes

*Written before the success paths, per the §18 rule. These are the ways a strategy is wrong, as distinct from the ways a product breaks.*

| # | Failure | How it shows up | Detection | Cost |
|---|---|---|---|---|
| 1 | **The portfolio that is all expense** | Eleven initiatives, 0.6 points of combined ratio between them | Classify every initiative by ratio touched | The loss-ratio lever — multiples of what you built |
| 2 | **No capacity constraint** | Twelve concurrent pilots, two people each | Count initiatives against validated-models-per-year | Everything is slow; nothing reaches verifiable value |
| 3 | **Prioritisation that never says no** | P1/P2/P3, nothing in "never" | Ask for the kill list | Accretion, zombies, credibility |
| 4 | **Ranking by sponsorship** | The highest-ranked item belongs to the most senior sponsor | Check whether score spread exceeds 1.5 points | The best use cases lose to the best-connected ones |
| 5 | **Sequencing for the first use case only** | Use case two costs as much as use case one | Ask what the second will reuse | Pilot purgatory, cause #2 |
| 6 | **Strategy that assumes a static frontier** | Killed on today's cost or capability, with no re-review date | Check for cost-curve assumptions | *"Right idea, wrong year"* — indistinguishable from "bad idea" unless someone names the difference |
| 7 | **Value pool confusion** | A shrinking cost pool counted as profit | Ask who keeps the money once everyone has the capability | Benefit claimed twice or never realised |
| 8 | **The unfalsifiable strategy** | No stated condition would revise it | Ask what evidence would change the sequence | It cannot learn; it will be wrong slowly |
| 9 | **Second-order blindness** | The successful programme misses its own KPI | Ask "and then what?" three times per initiative | A working system reported as a failure |
| 10 | **Boundary undrawable, built anyway** | The pilot cannot go live and nobody can say why | Boundary drawability scored 1–2 and overridden | The classic stalled pilot — the wedge for offer ① |

**Failure 6 deserves its own note**, because it is the one a good strategist gets wrong in the *conservative* direction. Killing on today's inference cost is a category error when the cost curve is falling steeply: the honest verdict is **pause with a reopening condition and a date**, not kill. Write the condition down — *"revisit when cost per 1M tokens for a frontier-class model falls below £X, or when a small model clears our gold set"* — or the pause becomes a permanent no by neglect.

---

## 2.10 Economics — the link back to Section 01

Strategy consumes [Section 01](./01-insurance-economics.md) as its input. Three connections do most of the work:

1. **The ratio classification is the value gate.** Every use case must land on loss, expense, growth, or a named control. This is not a scoring dimension; it is an entry condition.
2. **The lever comparison sets the portfolio target.** If a point is £5m and your portfolio moves 0.6 of one, the strategy conversation is not "which use case next" but "why is nothing pointed at the loss ratio?"
3. **Time-to-verifiable-value is an economics constraint, not a delivery one.** It is set by the earned-premium lag and the development period — the reason a loss-ratio initiative takes 1–3 years to prove is accounting, not engineering, and no amount of delivery pressure changes it.

**The composite instrument:** Allocation Model for *signability and risk*, Section 01 economics for *size of prize*, and the strategist's judgement to reconcile them. Neither alone produces a defensible portfolio.

---

## 2.11 Governance — strategy as a governed activity

Strategy is where governance is cheapest to apply and most often skipped:

- **The portfolio needs an owner with kill authority.** Named, senior enough to overrule a sponsor, and explicitly not the person whose budget funds the initiative.
- **Stage gates appropriate to probabilistic systems.** Conventional gates ask "is it on plan?"; AI gates must ask "does the evidence still support the thesis?" — which permits a *pivot* verdict a conventional gate cannot express.
- **The register of what was killed and why.** Without it, killed use cases return renamed, and the organisation re-litigates settled decisions annually.
- **Regulatory classification at portfolio entry, not at launch.** An EU AI Act high-risk classification changes the economics enough to alter the ranking, so it belongs in the eligibility gate — discovering it at launch is a very expensive way to learn.

---

## 2.12 Consulting lens

**The engagement this section sells is the [AI Opportunity Strategy](../ai-product-strategy-consultant-strategy.md) (offer ②), 4–6 weeks, CIO/CDO.** Its deliverable is not a use-case map — every competitor delivers one. Its deliverable is **a portfolio with a kill band, a stated capacity constraint, and a sequence.**

### How to open

**The wrong opening:** *"Let's map your AI opportunities."* You will produce the thirty-first use-case list that client has seen.

**The right opening** — three questions, in this order, in the first meeting:

1. *"How many AI initiatives can you actually take to production this year — bounded by model-risk review and by what the frontline can absorb, not by budget?"*
2. *"What have you stopped?"*
3. *"Of the ones running, how many touch the loss ratio?"*

The three answers give you the constraint, the maturity, and the diagnosis — usually in under ten minutes, and usually before anyone has opened a deck.

### The engagement shape

| Week | Activity | Output |
|---|---|---|
| 1 | Inventory + the three questions + process-intelligence baseline where event logs exist | The real universe, and the real constraint |
| 2 | Eligibility gates; ratio classification per use case | The filtered set, with reasons recorded for the rest |
| 3 | Score the four dimensions **with the client in the room, out loud** | The ranking, owned by them, not by you |
| 4 | Sequence; identify path dependencies and the second-use-case reuse | The plan |
| 5 | Kill list with the four-part reasons; steelman each kill and answer it | **The deliverable that makes the rest credible** |
| 6 | Board narrative, SCQA, the one slide naming what you would not do | The decision |

**Score with the client in the room.** A ranking you produce offline is your opinion and they will negotiate it. A ranking they scored while you held the anchors is their decision and they will defend it to their own board. This is the single highest-leverage facilitation choice in the engagement.

### Three ranked options — the standing recommendation shape

For a client whose portfolio is eleven initiatives, all expense, none killed:

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Cut to three, fund one loss-ratio initiative, instrument it for controlled evaluation from day one** | Politically hardest; the only one that changes the combined ratio. Requires a sponsor willing to lose two initiatives |
| **2** | **Keep the portfolio, add the capacity constraint and the kill band, re-sequence for reuse** | Lower friction; fixes the process without fixing the composition. Buys a year and builds the discipline |
| **3** | **Instrument the growth arrow on what already exists** — measure whether faster quotes convert | Cheapest, fastest, least ambitious; converts an expense case into a growth case at near-zero marginal cost |

---

## 2.13 Defense drills

*Three ranked responses each. Passing is **L4** — survives the challenge and offers three alternatives.*

### Drill 1 — the hardest question in the register

> *"You've just told the Board my flagship initiative shouldn't be built. On what authority?"*

**The answer is not authority. It is method — and you should say that in the first sentence.**

| | Response | Trade-off |
|---|---|---|
| **1** | **"None — and that's the point."** I have no authority; I have a method, and you can check every step. Walk the eligibility gate it passed, the two dimensions it scored 1 on, the capacity constraint *they* stated, and what I would build instead to capture most of the value. **Then: "What would change my mind is X. Does X exist?"** | Strongest. Converts an authority contest into an evidence conversation, which you can win and they cannot lose face in |
| **2** | **Hand the scoring back.** "Score blast radius and reversibility yourself, now, in front of the board." A sponsor who scores their own initiative honestly reaches your conclusion; one who inflates it does so visibly | Higher risk, very high credibility when it lands. Use when the room is fair |
| **3** | **Reframe from kill to sequence.** "Not never — not first, and here is the precondition and who owns it." | Preserves the relationship and defers the fight. Legitimate when the precondition is real; **cowardice when it isn't**, and the room can usually tell |

**What loses the room:** citing your own experience as the warrant. The moment it becomes your judgement against theirs, seniority wins and it will not be yours.

### Drill 2 — the CIO

> *"Our data isn't ready. We need a two-year data programme before any of this."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Data readiness is a property of a use case, not of an enterprise."** Split the portfolio three ways: use cases that *require* quality, that *produce* it, that *tolerate* poor quality by design via human review and citation. Sequence a producer first — bordereaux and submission processing produce quality as output. The data programme then gets funded by a project that pays for itself | Strongest, and genuinely differentiated. Very few consultants have this answer |
| **2** | **Accept and scope it honestly.** If the priority use cases genuinely all require quality, the answer is a two-year programme — but scope it to the *specific* data those use cases need, not the enterprise | Concedes the point; earns trust; usually shrinks a two-year programme to six months |
| **3** | **Run the process-intelligence baseline first.** Event logs exist even when data quality is poor. Measure where the time goes, and you may find the biggest win needs no AI | Cheapest; often reframes the whole engagement |

### Drill 3 — the CEO

> *"Our competitor announced autonomous claims settlement last month. Why are we talking about copilots?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **Separate the announcement from the deployment.** Ask what "autonomous" covers — which segment, what value band, what share of volume, and what the human gate is. Almost always a narrow, low-severity, fully-reversible slice. Then: *"we can have that slice in two quarters; the question is whether we want the rest of it"* | Strongest. Deflates without dismissing, and ends on our decision rather than their announcement |
| **2** | **Score their initiative on our model.** Blast radius and reversibility on autonomous settlement are structurally poor. Either they have a narrow slice, or they have taken a risk we would not | Sharp; slightly adversarial; excellent with a board that likes evidence |
| **3** | **Take it as a signal, not a threat.** If scenario B is arriving, our indicators should have caught it. Re-check them; if it has moved, re-sequence toward the autonomy ladder | Most honest under genuine uncertainty; least satisfying in the moment |

**What loses the room:** matching the announcement. Committing to autonomous settlement because a competitor said the words is how a portfolio acquires its highest-blast-radius initiative for the worst possible reason.

---

## Exit checklist — Section 02

- [ ] I can state the difference between product management and product strategy in one sentence. **(L1)**
- [ ] I can explain why value × feasibility × risk fails, using a client's own scores. **(L2/L3)**
- [ ] I can run the Allocation Model live, with anchors, on use cases I have never seen. **(L3)**
- [ ] I can elicit a capacity constraint from a client who has never stated one. **(L3)**
- [ ] I can write a four-part kill line, including "nothing would change this." **(L4)**
- [ ] I can distinguish a kill from a pause with a reopening condition and a date. **(L4)**
- [ ] I can sequence a portfolio for the *second* use case, not the first. **(L3/L4)**
- [ ] I can build a scenario set with indicators and name the no-regrets moves. **(L3)**
- [ ] I can construct an SCQA board narrative with the kill list as a slide. **(L4)**
- [ ] **I can kill a sponsored use case in front of its sponsor, with a reason that survives the room. (L4 — the stopping condition)**

---

## 2.14 Source ledger

Grades per the [guide's source discipline](./README.md#source-discipline). Consulting-firm domains are blocked by the network egress proxy in the authoring environment, so **no claim below is grade A.**

| # | Claim | Grade | Source |
|---|---|---|---|
| 1 | Insurers stuck in "pilot purgatory" because they prioritise technology over business value | B/C | McKinsey, via trade coverage |
| 2 | Insurers that scale AI focus on **core domains, not isolated widgets** | B/C | BCG, via trade coverage |
| 3 | ~85% of insurers have initiated AI projects; ~10% have scaled across operations | **C** | Trade/vendor aggregation — **directionally consistent with multiple sources, but verify before client use** |
| 4 | The decisive gap is not model capability but validated business case, data, process and governance before build | C | Trade analysis |
| 5 | Firms extracting value "are not running better models, they are running better workflows" | C | Trade analysis — quotable, unattributed; **do not attribute to a named firm** |
| 6 | Bain: value chain fragmenting; integrated carriers cannot assume they retain the best profit pools | B | Bain Global Insurance Report 2026 |
| 7 | Bain: four levers — claims, distribution, operating expenses, capital | B | Bain Global Insurance Report 2026 |
| 8 | Lloyd's transitioned away from Blueprint Two (March 2026); Velonetic refocused; LMCP successor | B | Multiple independent trade sources |

**Claims 3 and 5 are the ones a client will quote at you.** Both are grade C. The correct move is [Drill 3 of Section 01](./01-insurance-economics.md#113-defense-drills) — interrogate the benchmark rather than match it.

---

## 2.15 Further reading

| Where | What it adds |
|---|---|
| [Master roadmap §4.3](../insurance-ai-master-roadmap.md) | The register entry this section expands |
| [Framework 1 — The Insurance AI Allocation Model](../insurance-ai-product-strategy-program/frameworks.md#framework-1--the-insurance-ai-allocation-model) | The runnable specification |
| [Strategy analysis](../ai-product-strategy-consultant-strategy.md) | The Deterministic Boundary, the wedge, the offer ladder |
| [Section 01 — Insurance Economics](./01-insurance-economics.md) | The size-of-prize input this section consumes |
| [Phase 2 of the program](../insurance-ai-product-strategy-program/phase-2-ai-product-management-strategy.md) | Week 7 — the Allocation Model as a working week |
| [Module 23 — Discovery Playbook](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-23-discovery-playbook.md) | The 12-step discovery that feeds the portfolio |
| [Appendix A — Consulting Toolkit](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-a-consulting-toolkit.md) | MECE, issue trees, Pyramid Principle, Three Horizons |

---

*All figures and regulatory references are indicative and must be verified against current primary sources before client use. Nothing here is legal, regulatory or actuarial advice.*

→ Next: **[Section 03 — Trust, Adoption & the Fear Barrier](./03-trust-adoption-fear-barrier.md)**
← Back to **[Learning Guide home](./README.md)**
