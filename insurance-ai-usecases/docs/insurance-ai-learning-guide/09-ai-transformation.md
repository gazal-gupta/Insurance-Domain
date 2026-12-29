# Section 09 — AI Transformation

**Domain 5 · [Master roadmap §4.4](../insurance-ai-master-roadmap.md) · Ninth in the §18 build order**

> **The other half of the stated goal.** The register notes that its expansions cluster in *"product management and transformation — the two halves of the stated goal,"* because the source plans were strong on what to know about AI and thin on **how to run AI change**, which is the actual job. Four of the seventeen expansions live here.
>
> **The T-shape stopping condition — vertical:** deep enough when you can **design a target operating model *and its transition states*, and name the failure mode you are accepting.** Too deep when you are writing the change-comms calendar.
>
> Rated **3/5 against 5/5.** Note the stopping condition's two unusual clauses: *transition states* (not just a destination) and *the failure mode you are accepting* (every operating model has one, and pretending otherwise is how they fail).

---

## Visual overview — why transformations stall

```mermaid
flowchart TB
    P["<b>Five successful pilots</b>"] --> Q{"Why isn't this<br/>an enterprise capability?"}

    Q --> C1["<b>No owner for<br/>use case two</b>"]
    Q --> C2["<b>No platform reuse</b><br/><i>every build starts over</i>"]
    Q --> C3["<b>No governance path<br/>to production</b>"]
    Q --> C4["<b>No measured value<br/>from the first</b>"]

    C1 --> PP["<b>PILOT PURGATORY</b><br/><i>refusing to kill or scale<br/>is itself a decision —<br/>and the most expensive one</i>"]
    C2 --> PP
    C3 --> PP
    C4 --> PP

    PP --> DX["<b>Diagnose which one</b><br/>before prescribing.<br/>The fix differs entirely<br/>by cause"]

    style PP fill:#7f1d1d,color:#fff,stroke-width:3px
    style DX fill:#14532d,color:#fff
```

> **The four causes are the most useful diagnostic in this section.** "Build a CoE" is the reflexive answer and is frequently wrong — it addresses cause 1 only, and does nothing for 2, 3 or 4. **Diagnose before prescribing.**

---

## 9.1 Maturity assessment — and the evidence upgrade

**Eight dimensions:** strategy · data · technology · people · process · governance · operating model · **culture**.

**Five levels:** 1 Experimenting → 2 Piloting → 3 Scaling → 4 AI-enabled → 5 AI-native.

### The upgrade that makes it an instrument rather than a survey

> **Define each level by *observable evidence*, not self-assessment.** Every insurer self-reports Level 3. Almost none can produce the artifacts.

**The Level-3 evidence checklist — ask for these by name:**

- [ ] A portfolio with an explicit **kill list**
- [ ] A data product with a **named owner and an SLA**
- [ ] A **model gateway with cost attribution**
- [ ] An **AI PM role on the org chart with a named holder**
- [ ] A use case deliberately **retired**
- [ ] A complete **model inventory** and a **readable override log**
- [ ] A **second business unit reusing the platform** without rebuilding
- [ ] A **documented failure published internally**

**Why this list works.** Each item is binary, cheap to verify, and impossible to fake in a meeting. A firm that produces six of eight is genuinely scaling. A firm that produces one is piloting, whatever its self-assessment says — and the conversation about *which two artifacts would move them up* is far more useful than a radar chart.

**The two most diagnostic items:** *a use case deliberately retired* and *a documented failure published internally*. Both require the organisation to have survived admitting something did not work, which is the real maturity threshold.

### 9.1.1 The scaling gap — and why the value drivers are a system, not a checklist

**The consulting consensus has converged on a single diagnosis: the constraint is no longer whether AI works, it is the distance between experimentation and scaled business value.** McKinsey frames the interconnected value drivers as **strategy, talent, operating model, technology, data, and adoption/scaling**; Deloitte's enterprise work frames the same shift as moving from experimentation toward **measurable productivity and business outcomes**. *(Grade B — search-surfaced; consulting-firm domains are blocked from this environment, so treat the framing as directional and the attribution as unverified.)*

**The word doing the work in that list is *interconnected*, and it is usually the word that gets dropped.**

```mermaid
flowchart TB
    subgraph SYS["THE SIX, AS A SYSTEM"]
        direction LR
        D1["<b>Strategy</b>"]
        D2["<b>Talent</b>"]
        D3["<b>Operating model</b>"]
        D4["<b>Technology</b>"]
        D5["<b>Data</b>"]
        D6["<b>Adoption &amp; scaling</b>"]
    end
    SYS --> MIN["<b>THE BINDING CONSTRAINT</b><br/>capability = the weakest driver,<br/>not the average"]
    MIN --> OUT["<b>Scaled value</b>"]
    MIN -.->|"invest in a<br/>non-binding driver"| NULL["<b>No movement</b><br/><i>and a plausible-looking<br/>programme to show for it</i>"]

    style MIN fill:#78350f,color:#fff,stroke-width:3px
    style OUT fill:#14532d,color:#fff
    style NULL fill:#7f1d1d,color:#fff
```

> **Read them as a *minimum* function, not a sum.** A firm scoring 5/5 on technology and 2/5 on adoption does not have an average programme — **it has an adoption problem, and every further pound spent on technology buys nothing.** This is the same arithmetic as [§10's break-even finding](./10-ai-economics-value-realisation.md#1041-the-worked-business-case--submission-extraction-three-years): below roughly 36% adoption the product never covers its run rate *regardless of model quality*, so quality spend against an adoption constraint is spend against the wrong variable.

**The diagnostic that follows, and it takes an afternoon:**

| Driver | The evidence question — not the opinion question | Where this guide answers it |
|---|---|---|
| **Strategy** | Is there a **kill list**? A portfolio without one is a wish list | [§02](./02-ai-product-strategy.md#24-the-kill-list-as-a-deliverable) |
| **Talent** | Is there a **named AI PM**, and is SME labelling time **booked**? | [§9.7](#97-expansion--talent-and-the-ai-workforce) · [§23.7](./23-data-product-management.md#237-ground-truth-and-the-economics-of-labelling) |
| **Operating model** | Can a **second business unit reuse the platform** without rebuilding? | [§9.2](#92-operating-model-archetypes) · [§02 architecture](./02-ai-product-strategy.md#architecture--the-portfolio-view-and-why-the-second-use-case-is-cheap) |
| **Technology** | Does the **eval harness run in CI**? | [§20.3](./20-tooling-and-the-steps-that-run-it.md#203-the-two-that-matter-more-than-the-rest) |
| **Data** | Is there a **rights register**, and are contracts signed? | [§23.3](./23-data-product-management.md#233-data-contracts--what-turns-a-dataset-into-a-product) · [§23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models) |
| **Adoption & scaling** | What is the **override rate**, and who is on call? | [§03](./03-trust-adoption-fear-barrier.md#33-trust-engineering) · [§14](./14-ai-failure-exit-recovery.md) |

> **The strategist's move is to score the six and then spend only on the lowest.** It is unglamorous advice and it is almost always right — and it is the opposite of what a transformation programme naturally does, which is to advance all six in parallel because each has a sponsor. **Parallel advancement across six drivers is how a programme spends three years and moves the binding constraint by nothing.**
>
> **And note which driver is most often lowest in insurance: adoption.** Not data, despite what the steering pack says. [§03](./03-trust-adoption-fear-barrier.md) is the longest-standing argument in this guide for exactly that reason.

---

## 9.2 Operating model archetypes

**Every archetype has a failure mode. Naming it is the deliverable** — an operating-model recommendation that does not say what it is trading away has not made a choice.

| Archetype | Works when | **Fails when** | Transition trigger |
|---|---|---|---|
| **Centralised CoE** | Early stage, scarce talent, high governance need | **The queue becomes the bottleneck** | Demand exceeds CoE throughput; BUs start shadow-building |
| **Federated** | Strong local data teams, diverse LOBs | **Incompatible stacks, nothing reused** | Two BUs solve the same problem twice |
| **Hub & spoke** | Most mid-to-large insurers | **The hub becomes a gatekeeper** | Spokes route around the hub |
| **Product-centric squads** | Scaling stage, real product discipline | **Applied prematurely** — squads without platform or PM capability | Platform reuse is proven and AI PMs exist |

**The insurance-specific read:** hub & spoke fits most mid-to-large insurers, and its failure mode — the hub as gatekeeper — is the same shape as the fear-barrier problem in [Section 03](./03-trust-adoption-fear-barrier.md). A hub that owns governance *and* delivery will always be a bottleneck; a hub that owns the **platform, the standards and the evaluation capability** while delivery sits in the spokes will not.

### The roles that must exist

AI product manager · product owner · data scientist · ML engineer · AI engineer · data engineer · AI architect · MLOps/LLMOps · risk · legal · compliance · business SME.

**The one to check for first:** *is there an AI PM on the org chart with a named holder?* If the answer is no, the operating model has no owner for the thing [Section 06](./06-ai-product-management.md) describes, and Day 2 will be unowned by construction.

---

## 9.3 The AI-native operating model

The target-state framing, and the shift it describes:

```mermaid
flowchart LR
    subgraph OLD["Today"]
        H1["Human"] --> S1["System"] --> D1["Decision"]
    end
    subgraph NEW["AI-native"]
        A2["AI"] --> G2["<b>Human governance</b>"] --> D2["Decision"]
    end
    OLD --> NEW
    style G2 fill:#1e3a5f,color:#fff,stroke-width:3px
```

**Machine-first, human-governed.**

> **The clause that carries the weight: *human-governed is an accountability claim, not a technology one.*** It is an operating-model question, not a tooling one — and it is unbacked unless the [accountability architecture](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) exists. A firm claiming machine-first, human-governed without a written review standard per use case is claiming something it cannot evidence.

**Related concepts:** AI-enabled decisioning · AI workforce design · **digital workers as headcount that appears on no org chart** · AI CoE → AI product organisation · human-in-the-loop **vs. human-on-the-loop** · decision rights · accountability models · workforce redesign.

**The "digital workers" point deserves a flag.** If agents perform work that used to be established headcount, they are capacity that no workforce plan tracks, no manager owns, and no succession plan covers — and when they fail, the [capacity atrophy trap](../insurance-ai-master-roadmap.md) applies to work nobody recorded as being done.

---

## 9.4 The transformation roadmap — four horizons

**Each horizon carries four things:** capability built · value realised · precondition cleared · **decision point**.

| Horizon | Theme | **The test** |
|---|---|---|
| 0–6 months | Foundation | **One use case in production with *measured* value** |
| 6–18 months | Scale | **A second use case reusing the platform *without rebuilding*** |
| 18–36 months | Transformation | **A process *redesigned around* AI, not AI inserted into the old one** |
| 3–5 years | AI-native operating model | **Capacity *redeployed*, not just released** |

**Read the tests, not the themes.** Each is a binary, evidenced condition, and each maps to a failure this guide has already named: measured value ([Section 04](./04-ai-evaluation-quality-assurance.md)), reuse (pilot purgatory cause 2), redesign rather than insertion ([Section 05](./05-process-decision-intelligence.md#54-intelligent-process-re-engineering)), and redeployment rather than release ([Section 01](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide)'s capacity correction).

**The horizon-3 test is the one most firms fail.** Inserting AI into an existing process captures the extraction value and leaves the process shape untouched. Redesigning around AI means the workflow, the roles and the handoffs change — which is why it takes eighteen months and why it needs the change method below rather than a delivery plan.

---

## 9.5 Expansion — target operating model design, the method

*Plans name the archetypes but not how to get from as-is to to-be. Per the register, **this is the core transformation-leader skill.***

```mermaid
flowchart LR
    A1["<b>As-is capture</b><br/>process · people · technology ·<br/>data · governance · decision rights"] --> A2["<b>Capability model</b><br/>what the org must be<br/>able to do"]
    A2 --> A3["<b>To-be design</b>"]
    A3 --> A4["<b>Gap analysis</b>"]
    A4 --> A5["<b>TRANSITION STATES</b><br/><i>not one leap</i>"]
    A5 --> A6["Org design &amp;<br/>role definition"]
    A6 --> A7["<b>Decision-rights mapping</b><br/>RACI / RAPID"]
    A7 --> A8["Sequencing &amp;<br/>dependency mapping"]
    A8 --> A9["Transition plan"]
    A9 --> A10["Cutover &amp;<br/>stabilisation"]

    style A5 fill:#78350f,color:#fff,stroke-width:3px
    style A7 fill:#1e3a5f,color:#fff
```

> ### The rule
> **Design the *transition states*, not just the destination. A to-be model with no viable intermediate state is a slide, not a plan.**

**What a transition state must satisfy:** the organisation can *operate* in it for six to eighteen months without breaking; it has its own decision rights and accountabilities; and there is a named condition that triggers the move to the next one. A "transition" that is merely a Gantt bar between two org charts is not a state.

**Decision-rights mapping is where this section meets [Section 03](./03-trust-adoption-fear-barrier.md).** RACI or RAPID over the seven insurance decisions from [Section 05](./05-process-decision-intelligence.md#53-decision-intelligence--and-the-question-that-reframes-an-entire-programme) is the input to the accountability architecture. **Map decision rights before designing the system, and the review standard becomes writable afterwards. Do it in the other order and you are retrofitting accountability onto a built thing** — which is the single most common cause of a pilot that cannot go live.

---

## 9.6 Expansion — change management, the method

*Named in every plan, methodised in none. Per the register, **it is where transformations actually fail.***

| Topic | The insurance-specific note |
|---|---|
| **Change models — ADKAR, Kotter, and their limits** | Both assume the change is understood and the resistance is informational. Neither handles *"I might be personally liable"* |
| **Stakeholder mapping & influence analysis** | Include risk, legal, security, works councils as designers ([Section 03 §3.6](./03-trust-adoption-fear-barrier.md#36-organisational-antibodies)) |
| **Resistance diagnosis** | Fear of replacement vs. workload vs. distrust of output vs. **loss of status** — four different problems, four different fixes |
| **Communications strategy & narrative** | Ambiguity breeds worse rumours than bad news |
| **Sponsor management** | The visible-sponsor requirement is not ceremonial; absence is read as ambivalence |
| **Champion networks** | Peer evidence beats management assertion |
| **Training & enablement design** | Train on the *override*, not just the happy path |
| **Workforce impact, consultation, works councils** | Jurisdiction-specific and non-negotiable where it applies |
| **Incentive alignment** | **People optimise what they are measured on.** If handling time is the KPI, nobody will route complex claims properly |
| **Adoption measurement** | **The override rate as leading indicator** |
| **Psychological safety** | If failure is punished, failure is hidden, and hidden failure is the expensive kind |

### The insurance-specific resistance to prepare for

> **Underwriters and claims handlers whose professional identity *is* their judgement.** An AI that proposes decisions is experienced as a challenge to expertise, not as a productivity tool.
>
> **The framing that works is augmentation with the human retaining the consequential call — and it must be true, not just said.**

That last clause is the whole thing. A programme that says "augmentation" while building toward automation will be found out, usually within one quarter, and the credibility does not come back. If the intent *is* automation on a segment, say so and manage it as a workforce change ([§9.7](#97-expansion--talent-and-the-ai-workforce)) — the honest version is survivable and the dishonest one is not.

**Incentive alignment deserves more weight than it usually gets.** It is the mechanism behind [Section 07's](./07-second-order-effects.md) second-order metric problem: if AI shifts easy work to the machine and hard work to the human, and the human is measured on average handling time, the incentive now opposes the strategy. **Fix the measure before the rollout, not after the first quarter's numbers.**

---

## 9.7 Expansion — talent and the AI workforce

Skills taxonomy and gap analysis · build vs. buy vs. borrow for talent · upskilling and reskilling · **AI literacy for non-technical staff** · retention of scarce talent · career paths for AI roles inside an insurer · the AI PM role definition · **digital workers as headcount on no org chart** · sourcing and offshore/nearshore models · partner and vendor staff integration.

**Three judgements that matter more than the list:**

1. **AI literacy for non-technical staff is the highest-return training spend**, and it is not "how to write prompts." It is: what these systems can and cannot do, why they fail, what your review standard is, and what you are accountable for. That curriculum reduces both over-trust and under-trust ([Section 03](./03-trust-adoption-fear-barrier.md#33-trust-engineering)).
2. **Career paths, not just hiring.** An insurer that hires AI talent without a path for it loses that talent in eighteen months to firms that have one — and the second hire is more expensive and knows less about the business.
3. **Fallback capacity is a workforce decision.** Per the register, *phase capacity reduction behind demonstrated **resilience**, not behind demonstrated **accuracy***. Those are different thresholds, and confusing them is how a firm ends up with 100% of the work and 20% of the capacity on the day the AI fails.

> **2026 evidence for judgements 1 and 2.** The Evident AI Index for insurance (2026) found AI-specialist roles at the 30 largest North American and European insurers up about a third year on year and already roughly one employee in fifty — talent is being bought at scale, so the retention argument in judgement 2 is now a *cost* argument. Evident's use-case tracker for Q1 2026 found that **only about 18% of newly announced use cases reported any outcome at all, and four in five of those were productivity gains** — no revenue, customer-satisfaction or risk figure. Read that as the workforce question restated: the sector is hiring faster than it is learning to *measure* what the hires deliver. On literacy, note the EU's 2026 omnibus softened Art. 4 from a duty to *ensure* AI literacy to a duty to *support* it ([§19.6.1](./19-regulatory-requirements-by-region.md)) — **the legal floor dropped, the operational need did not**, and "we met the minimum" is a weak answer to an examiner who asks who reviews the output.

---

## 9.8 Expansion — program governance and the value realisation office

Portfolio and program governance for AI · **stage gates appropriate to probabilistic systems** · funding models (project vs. product vs. venture) · the benefits realisation office · steering committee design and cadence · risk and issue management · dependency management across use cases · reporting to the board.

> **The standing question this function exists to answer: *who is accountable for the benefit twelve months after launch?***

**Why AI stage gates must differ from conventional ones.** A conventional gate asks *"is it on plan?"* — a question that admits only continue or stop. An AI gate must ask *"does the evidence still support the thesis?"*, which admits the four verdicts from [Section 02 §2.4](./02-ai-product-strategy.md#24-the-kill-list-as-a-deliverable): persevere, pivot, pause, kill. **A gate that cannot express *pivot* will kill good problems because of bad first attempts, and a gate that cannot express *pause* manufactures zombies.**

**Funding model has a real effect on behaviour:**

| Model | Consequence |
|---|---|
| **Project funding** | Ends at go-live — which is exactly where [Day 2](./06-ai-product-management.md#68-expansion--day-2-the-post-go-live-operating-picture) begins. **The structural cause of unowned Day 2** |
| **Product funding** | Persistent team and budget; matches the lifecycle |
| **Venture funding** | Staged against evidence; matches the real-options logic of [Section 02 §2.5.5](./02-ai-product-strategy.md#255-real-options-thinking) |

**The recommendation: fund AI initiatives as products, gate them as ventures.** Project funding is the wrong shape for something that is never done.

---

## 9.9 The ten-component transformation framework, across five archetypes

**Components:** AI strategy · opportunity portfolio · data readiness · technology architecture · **AI product factory** · operating model · governance · talent · business case · transformation roadmap.

**Applied to five insurance archetypes — where the emphasis genuinely differs:**

| Archetype | Where the weight goes | The characteristic trap |
|---|---|---|
| **P&C insurer** | Volume use cases; claims and pricing; operating-model scale | An all-expense portfolio ([Section 01](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide)) |
| **Specialty insurer** | **Document intelligence**; augmentation not automation | Attempting decision automation where the line does not support it |
| **London Market insurer** | Market interoperability; delegated-authority oversight | Waiting for a central programme that is not coming on a timetable ([Section 08 §8.7](./08-frontier-future-agenda.md#87-the-ai-native-london-market)) |
| **MGA** | Speed, niche appetite, binder compliance | No balance sheet — capacity providers' requirements bind the design |
| **Reinsurer** | Portfolio analytics, cedant data quality, accumulation | Distance from the primary data that makes most use cases work |

---

## 9.10 The boundary applied to transformation

| Activity | Model may **propose** | Only humans may **decide** |
|---|---|---|
| Maturity assessment | Draft against the evidence checklist; summarise artifacts | The level, and which artifacts count |
| Operating-model design | Propose archetypes and name their failure modes | The archetype and the failure mode being accepted |
| Decision-rights mapping | Draft the RACI from documentation | **Decision rights.** They are authority, and authority is granted, not inferred |
| Change narrative | Draft comms; generate the objections to steelman | What is promised about jobs |
| Workforce impact | Model scenarios | **The workforce decision.** Never delegable |
| Stage-gate verdict | Assemble the evidence | Persevere / pivot / pause / kill |

> **The rule:** a model may **design the org on paper**; only accountable humans may **grant authority within it**. Decision rights are the one artifact in this section that is pure accountability, and a model has none to give.

---

## 9.11 Metrics

| Metric | Reads | Warning |
|---|---|---|
| **Platform reuse rate** | Whether cause 2 is fixed | Second initiative rebuilds from scratch |
| **Time from idea to production** | Governance throughput | Static across successive use cases |
| **Models validated per year** | The real capacity constraint ([Section 02](./02-ai-product-strategy.md#the-capacity-constraint)) | Backlog growing |
| **Level-3 artifact count** | Genuine maturity | Self-assessed level exceeds artifact count by 2+ |
| **Override rate trend across the portfolio** | Adoption depth | Diverging by business unit — a change problem, not a model one |
| **Benefit ownership** | Whether anyone owns the number at 12 months | No named owner |
| **Capacity redeployed vs. released** | Horizon-4 test | Released and unaccounted for |

---

## 9.12 Failure modes

| # | Failure | Shows up as | Cost |
|---|---|---|---|
| 1 | **Reorganising instead of diagnosing** | "Build a CoE" as the answer to every stall | Addresses one of four causes; buys a year |
| 2 | **A to-be with no transition states** | An org chart with a date | The plan is unexecutable and everyone knows it |
| 3 | **Decision rights retrofitted after build** | The pilot cannot go live and nobody can say why | The classic stalled pilot |
| 4 | **"Augmentation" that is actually automation** | Said in comms, contradicted by the roadmap | Trust, permanently — professional-identity resistance hardens |
| 5 | **Incentives unchanged** | The KPI now opposes the strategy | Adoption fails for rational reasons |
| 6 | **Project funding for a product** | Team disbanded at go-live | **Day 2 unowned — the most common way value evaporates** |
| 7 | **Gates that cannot express pivot or pause** | Zombies and premature kills | Portfolio quality |
| 8 | **Capacity cut on accuracy evidence** | 100% of the work, 20% of the capacity on the day it fails | Business interruption |
| 9 | **Maturity self-assessed** | Level 3 claimed, one artifact produced | Strategy built on a false baseline |

---

## 9.13 Consulting lens

**The diagnostic sequence for any "we have pilots but no scale" conversation** — and it takes fifteen minutes:

1. *"Which of the four causes is yours?"* — no owner for use case two, no reuse, no governance path, no measured value
2. *"Show me two Level-3 artifacts."*
3. *"How many models did model risk validate last year?"* — the real constraint
4. *"Who owns the benefit twelve months after launch?"*
5. *"Is the first team still on it?"* — the funding-model tell

### Three ranked options — a client with five stalled pilots

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Diagnose the cause, fix that one.** Usually cause 3 or 4 — a governance path, or measured value on the first | Cheapest and most likely to work. Unsatisfying to a sponsor who wants a transformation programme |
| **2** | **Redesign the operating model with transition states and decision rights**, naming the failure mode accepted | The real answer when the constraint is structural; 3–6 months before anything visibly changes |
| **3** | **Kill four, scale one properly** — all the way through the launch gate, Day 2 ownership and measured value | Fastest route to a Level-3 artifact and to precedent. Politically hardest |

---

## 9.14 Defense drills

### Drill 1 — the COO

> *"We need an AI Centre of Excellence."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Possibly — which of the four causes is it fixing?"** A CoE addresses no-owner-for-use-case-two. It does nothing for reuse, the governance path or measured value, and its own failure mode is that the queue becomes the bottleneck | Strongest — reframes from structure to diagnosis without dismissing the idea |
| **2** | **Accept it and design the failure mode out.** A hub owning platform, standards and evaluation while delivery sits in the spokes | Pragmatic when the decision is already made politically |
| **3** | **Name the transition trigger now.** *"CoE for eighteen months, moving to hub-and-spoke when two BUs are delivering independently."* | Makes it a transition state rather than a destination — the §9.5 rule applied |

### Drill 2 — the CEO

> *"How long until we're AI-native?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **Answer with the four tests, not a date.** *"AI-native means capacity redeployed, not released. You'll know you're at horizon 2 when a second use case reuses the platform without rebuilding. Today, can it?"* | Strongest — converts a timeline question into an evidence question they can act on |
| **2** | **Give the honest range with its precondition.** 3–5 years, gated on governance throughput and platform reuse, not on model capability | Direct; risks the number being repeated without the conditions |
| **3** | **Invert it.** *"What would you want to be true in three years that isn't now?"* Work back to horizons | Best when the ambition is undefined, which it usually is |

### Drill 3 — the underwriting director

> *"My team think this is the first step to replacing them. What do I tell them?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Tell them the truth, whatever it is."** If it is augmentation, show the accountability architecture proving the consequential call stays theirs. If headcount will change, say so — **ambiguity breeds worse rumours than bad news** | Only durable answer. Requires the organisation to have decided, which it often has not |
| **2** | **Make the boundary visible in the product.** The interface shows what the model proposed and what the human decided; the review standard is written | Turns a comms problem into a design one — usually the better fix |
| **3** | **Fix the incentives first.** If they are measured on handling time and AI takes the easy work, their numbers get worse for doing the right thing | Addresses the rational core of the resistance, which reassurance cannot |

---

## Exit checklist — Section 09

- [ ] I can diagnose which of the four pilot-purgatory causes applies. **(L3)**
- [ ] I can run an evidence-based maturity assessment and ask for the eight artifacts. **(L3)**
- [ ] I can recommend an operating-model archetype **and name the failure mode I am accepting**. **(L4)**
- [ ] I can design transition states that the organisation can actually operate in. **(L4)**
- [ ] I can map decision rights *before* the system is designed. **(L3/L4)**
- [ ] I can diagnose resistance into its four kinds and match the intervention. **(L3/L4)**
- [ ] I can explain why project funding structurally causes unowned Day 2. **(L4)**
- [ ] I can design a stage gate that expresses all four verdicts. **(L3/L4)**
- [ ] I can phase capacity reduction behind demonstrated *resilience*, not accuracy. **(L4)**
- [ ] **I can design a target operating model and its transition states, and name the failure mode I am accepting. (L4 — the stopping condition)**

---

## 9.15 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | McKinsey: commercial and specialty underwriting moving to **"machine-first, human-governed"**, 8 June 2026 | **✅ Verified** | Per the program's [verification record](../insurance-ai-product-strategy-program/sources.md). Used for the target-state framing; *human-governed is an accountability claim, not a technology one* |
| 2 | The four causes of pilot purgatory | **Position** — the register's | Diagnostic, not statistic |
| 3 | Level-3 evidence checklist | **Position**, drawn from the register's evidence upgrade | Each item is verifiable at a client; the *list* is a judgement |
| 4 | ADKAR / Kotter and their limits | B — general change literature | Do not cite a named study unread |
| 5 | Insurers stuck in pilot purgatory prioritise technology over business value | B/C | McKinsey via trade coverage |
| 6 | Evident AI Index for Insurance 2026: AI-specialist roles up ~32% YoY, ~1 in 50 employees; only ~18% of Q1-2026 new use cases reported any outcome, four in five of them productivity | **B/C** — Evident publications as reported in trade coverage | Evident's own pages not read. Insurer-reported and self-selected; **a disclosure rate, not an outcome rate** |
| 7 | EU AI Act Art. 4 AI-literacy duty softened to "support" by the 2026 omnibus | **B/C** | See [§19's ledger](./19-regulatory-requirements-by-region.md); EUR-Lex not read |

---

## 9.16 Further reading

| Where | What it adds |
|---|---|
| [Master roadmap §4.4](../insurance-ai-master-roadmap.md) | The register entry and all four expansions |
| [Framework 3 — AI Maturity Model](../insurance-ai-product-strategy-program/frameworks.md#framework-3--ai-maturity-model) | The evidence-defined diagnostic |
| [Framework 4 — AI Transformation Roadmap](../insurance-ai-product-strategy-program/frameworks.md#framework-4--ai-transformation-roadmap) | The four horizons as an instrument |
| [Program Phase 4](../insurance-ai-product-strategy-program/phase-4-transformation-operating-model.md) | Maturity, operating model, roadmap, business case as working weeks |
| [Section 03 — Trust & the Fear Barrier](./03-trust-adoption-fear-barrier.md) | The accountability architecture decision rights feed |
| [Section 06 — AI Product Management](./06-ai-product-management.md) | Day 2, and why funding model decides who owns it |
| [Module 15 — Transformation & the Consulting Playbook](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-15-transformation-and-consulting-playbook.md) | The delivery craft |
| [Module 22 — Program Lifecycle & Value Realization](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-22-program-lifecycle-value-realization.md) | Gated lifecycle and benefits realisation |

---

*Nothing here is legal, employment or actuarial advice. Workforce change and works-council consultation carry jurisdiction-specific obligations requiring qualified counsel.*

→ Next: **[Section 10 — AI Economics & Value Realisation](./10-ai-economics-value-realisation.md)**
← Back to **[Learning Guide home](./README.md)**
