# Section 12 — Consulting, GTM & Executive Craft

**Domain 10 · [Master roadmap §4.10](../insurance-ai-master-roadmap.md) · Twelfth in the §18 build order**

> **The conversion layer.** Everything in Sections 01–11 is knowledge and judgement. This is the craft that turns it into influence, engagements and a position — and per the register it is *"the skill that converts everything else into influence, and the one most often assumed rather than taught."*
>
> **The T-shape stopping condition — vertical, no ceiling:** deep enough when you can **diagnose, scope, price, pitch, deliver and defend an engagement.**
>
> Rated **2/5 against 5/5** — one of the four largest gaps, and the one that decides whether any of the others get used.

---

## Visual overview — the arc a buyer actually walks

```mermaid
flowchart LR
    A["<b>Business problem</b>"] --> B["Why AI"] --> C["Where to apply"] --> D["When"] --> E["What to build"] --> F["How"] --> G["Target operating model"] --> H["Architecture"] --> I["MVP"] --> J["Business case"] --> K["Governance"] --> L["Scale"] --> M["Value realisation"] --> N["<b>What happens<br/>when it fails</b>"]

    style A fill:#1e3a5f,color:#fff
    style N fill:#7c2d12,color:#fff,stroke-width:3px
```

> **You must be able to enter at any point on this arc unaided.** A client never starts at the beginning — they start wherever their last meeting ended. **And note where it terminates:** the last box is the one most consultants cannot answer, which is why it is [offer ⑥](#123-the-offer-ladder).

---

## 12.1 The engagement lifecycle

**Diagnose → design → deliver.** The failure is almost always skipping the first.

| Phase | The work | The failure mode |
|---|---|---|
| **Diagnose** | Establish the actual problem, the constraint, and what has already been tried | Accepting the client's framing of their own problem |
| **Design** | Options with trade-offs, a recommendation, and what you would *not* do | One option, presented as the answer |
| **Deliver** | The artifact, and the decision it produces | A document that produces no decision |

**The diagnostic discipline:** the presenting problem is rarely the real one. *"We need an AI strategy"* is usually *"we have eleven initiatives and no way to choose."* *"Our accuracy isn't good enough"* is usually *"nobody will sign it off"* ([Section 03](./03-trust-adoption-fear-barrier.md#31-the-diagnosis--fear-is-never-generic)). **Reframing accurately in the first meeting is the single highest-value act in an engagement**, and it is what a client remembers when deciding whether to call you back.

---

## 12.2 Communication & executive craft

*Per the register, the expansion that converts everything else.*

| Skill | The rule |
|---|---|
| **Pyramid Principle / SCQA** | **Answer first, then support.** Executives read the first line and decide whether to read the second |
| **The one-page storyline before any slide** | If it does not hold as prose, slides will not rescue it |
| **Executive writing** | Brevity; the lead sentence carries the message; no build-up |
| **Slide craft** | One message per slide, **and the message is the title** — not "Portfolio Analysis" but "Ten of your eleven initiatives target the expense ratio" |
| **Data visualisation** | The chart that makes the decision obvious, not the one that shows the most data |
| **The hostile question** | **Acknowledge → reframe → answer → offer alternatives** |
| **Whiteboard fluency** | Drawing the architecture live is worth more than any deck |
| **Running a workshop** | It must produce a **decision**, not notes |
| **Written deliverables** | The memo, the POV, the board paper — different forms, different lengths |
| **Saying "I don't know" credibly** | And what to say next |

### The hostile-question pattern, worked

Every defense drill in this guide uses the same four-beat structure. Learn it as a reflex:

```mermaid
flowchart LR
    A["<b>ACKNOWLEDGE</b><br/><i>'That's the right<br/>question, and it's the<br/>one I'd ask.'</i>"] --> B["<b>REFRAME</b><br/><i>'The underlying issue<br/>is X, not Y.'</i>"]
    B --> C["<b>ANSWER</b><br/><i>directly, with a<br/>number if one exists</i>"]
    C --> D["<b>OFFER ALTERNATIVES</b><br/><i>three, ranked,<br/>with trade-offs</i>"]

    style A fill:#1e3a5f,color:#fff
    style D fill:#14532d,color:#fff
```

**Why acknowledging first matters:** it removes the adversarial frame before you answer. A challenger who has been told their question is good listens to the answer; one who has been contradicted prepares the next challenge.

### Saying "I don't know" credibly

**The sentence that follows it is what determines whether it cost you anything.**

> *"I don't know. Here's how I'd find out, here's what I'd expect the answer to look like, and here's what I'd do differently depending on which way it goes."*

Per the register: **intellectual honesty is a competitive advantage — being the person whose caveats are trusted.** A consultant who never says "I don't know" is not more knowledgeable; they are less checkable, and experienced buyers know it.

### 12.2.1 The one-page storyline — worked

*"Write the storyline before any slide" is advice everyone gives and almost nobody demonstrates. Here is the artifact, for the engagement in [§12.3](#123-the-offer-ladder) offer ①.*

> **Storyline — Deterministic Boundary Audit, findings**
>
> **The pilot works. It cannot go live because nobody can state what they would be accountable for.**
>
> 1. Extraction quality clears the threshold on a 180-case set. **Quality is not the blocker.**
> 2. Three functions each believe another owns the sign-off. **Nobody has been told what they are accountable for.**
> 3. The boundary is undrawn in two places — appetite flagging and referral routing — so the model appears to be deciding.
> 4. **Draw the boundary, write the review standard, name the signer.** Three weeks.
> 5. **What I would not do:** widen scope to pricing. Blast radius and reversibility both score 1.

**Six sentences.** If it does not hold as prose it will not hold as slides, and the test is whether someone who was not in the engagement can act on it. **Write this before the deck, show it to the sponsor before building the deck, and the deck takes a third as long.**

### 12.2.2 The workshop that produces a decision

*Per [§12.7](#127-failure-modes), a deliverable that produces no decision is the register's own named failure mode. Workshops are where that failure is manufactured, so design against it.*

| Design choice | Produces notes | **Produces a decision** |
|---|---|---|
| **Opening** | "Let's explore the opportunities" | **"By the end we will have agreed which three of these we run this year"** |
| **Pre-read** | The deck | **The decision, drafted, so they arrive disagreeing with something specific** |
| **Who is there** | Everyone interested | **The person who can say yes, and the people whose objection would block it** |
| **The scoring** | You present your ranking | **They score, live, out loud, with your anchors** ([Section 02 §2.12](./02-ai-product-strategy.md#212-consulting-lens)) |
| **The hard part** | Deferred to "next steps" | **Done in the room** — the kill band populated before anyone leaves |
| **The close** | "We'll circulate the notes" | **"Here is what we decided, here is who owns each, here is the date"** — read aloud, corrected live |

> **The single highest-leverage facilitation choice: make them score.** A ranking you produce offline is your opinion, and they will negotiate it. A ranking they produced with your anchors is their decision, and they will defend it to their own board.

**The two failure signals to watch for in the room:** nobody disagrees (you have consensus theatre — the objections will surface after you leave), and the kill band stays empty (they have not chosen; go back to the capacity constraint and ask the question again).

### 12.2.3 Executive writing — the same finding, three lengths

The skill is not brevity; it is **knowing what survives compression**. The same finding at three lengths:

| Length | The finding |
|---|---|
| **One line** *(email subject, board slide title)* | *"The pilot is blocked on accountability, not accuracy."* |
| **One paragraph** *(exec summary)* | *"Extraction quality clears the threshold; the blocker is that no named person has been told what they would be accountable for if the system is wrong. Three functions each believe another owns the sign-off. Drawing the boundary and writing a review standard would make it signable in about three weeks."* |
| **One page** | The [storyline above](#1221-the-one-page-storyline--worked), plus the evidence for each of the five points |

**Notice what compresses out first:** the evidence, then the method, then the timeline. **What must never compress out is the finding and the recommendation** — if your one-liner is *"we reviewed the pilot,"* you have compressed away the only part that matters.


---

## 12.3 The offer ladder

**Themes attract; rungs transact.** The four signature offerings are positioning; these six are what a client buys.

| # | Offer | Duration | Buyer | The question it answers |
|---|---|---|---|---|
| ① | **Deterministic Boundary Audit** of a stalled pilot | 2 weeks | CDO / Head of AI | *Why can't this go live, and what would make it signable?* |
| ② | **AI Opportunity Strategy** | 4–6 weeks | CIO / CDO | *Where should we apply AI — and where should we not?* |
| ③ | **AI Product Definition & Build** | 8–12 weeks | CUO / COO | *What exactly do we build, to what spec?* |
| ④ | **AI Value Assurance** | Ongoing | CFO / CDO | *Is it still working, and can we prove it?* |
| ⑤ | **AI Risk & Insurability Assessment** | 3–4 weeks | CRO / product team | *What is our AI exposure — as user and as underwriter?* |
| ⑥ | **AI Resilience & Exit Review** | 2–3 weeks | CRO / COO | *If our provider withdrew in thirty days, what happens?* |

### Why ① and ⑥ are the wedges

Both **require no belief in your broader thesis**, both address **a fear the buyer already holds** ([Section 03](./03-trust-adoption-fear-barrier.md)), and both are falsifiable in weeks.

- **①** tells a named person exactly what they are and are not accountable for. It is a *fear instrument* dressed as a technical audit, which is why it sells.
- **⑥** answers a question operational-resilience obligations mean somebody has to answer eventually, and that most insurers currently cannot.

**The ladder's logic:** a wedge engagement that succeeds creates the relationship and the evidence for the next rung up. **Do not lead with ②** — an opportunity strategy is a large commitment to an unproven advisor.

---

## 12.4 Commercial & engagement management

Proposal and RFP construction · scoping and estimating AI work · **pricing an engagement** (fixed, T&M, outcome-based) · statements of work and acceptance criteria for advisory work · managing scope change · risk sharing and liability · client relationship and account growth · **the ethics of selling AI you would not build** · partner and subcontractor management.

**Three judgements that matter more than the mechanics:**

1. **Scoping AI work is different** because quality is a variable ([Section 06 §6.9](./06-ai-product-management.md#69-expansion--working-with-data-science-under-uncertainty)). A fixed-price build with a fixed quality threshold transfers a risk you cannot control. Either the threshold flexes, or the price does, and the SOW must say which.
2. **Outcome-based pricing shifts risk to you**, and you should only accept it where you own the evidence base — which means [Section 04](./04-ai-evaluation-quality-assurance.md) capability and a pre-agreed baseline ([Section 10 §10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it)). Without those, you have accepted attribution risk on a number someone else will compute.
3. **The ethics of selling AI you would not build.** The register names it, and it is the line that defines the practice. **The kill list is the commercial expression of it:** a consultant who will not say no is selling hours, and buyers who have been burned once can tell.


### 12.4.1 The SOW shape for AI advisory work

*Scoping AI work differs because **quality is the variable that flexes**. A statement of work that fixes price, scope and a quality threshold has transferred a risk you cannot control. The shape that works:*

| Clause | Conventional advisory | **AI advisory** |
|---|---|---|
| **Deliverable** | A document | **A decision, and the artifact that carries it** |
| **Acceptance** | Delivered on date | **Produces the decision it was scoped to produce** — the [two-hour framework test](../insurance-ai-product-strategy-program/frameworks.md) |
| **Quality threshold** | n/a | **Named, with its provenance** — and if it is a build, it flexes or the price does. **Say which** |
| **Data dependency** | Assumed | **Stated as a precondition with a date** — most AI slippage is data access, not analysis |
| **Findings you may not like** | Unaddressed | **Explicitly in scope.** The kill list is a deliverable, not a surprise |
| **Change control** | Scope creep | **Evidence change** — a discovery finding that invalidates the thesis triggers a re-scope, not a silent continuation |

**The clause worth insisting on**, because it protects both sides and almost nobody writes it:

> *"If discovery establishes that the initiative should not proceed, that finding is a completed deliverable, not a failed engagement."*

**Why it matters commercially rather than only ethically:** without it, you are paid to find value, which is a structural incentive to find it. With it, you are paid to find the *answer*. Clients who have been oversold before recognise the difference immediately — and it is the contractual expression of [§12.4's](#124-commercial--engagement-management) ethics point about selling AI you would not build.

### 12.4.2 Pricing an engagement — the worked decision

*The register lists fixed / T&M / outcome-based. The decision rule is what is missing, and it follows from one question: **who controls the variable that decides the outcome?***

| Model | Price it this way when | The trap |
|---|---|---|
| **Fixed price** | Scope is genuinely bounded and **you control delivery** — a boundary audit, a maturity assessment, a business case | Fixing price *and* a quality threshold on a build. Quality is the flexing variable; you have sold a risk you cannot control |
| **Time & materials** | Discovery, where what you find changes what you do | Reads as open-ended. **Cap it and name the decision point** |
| **Retainer** | Ongoing assurance — offer ④, where the value is continuity | Becomes availability rather than outcome unless the deliverable is named per period |
| **Outcome-based** | You own the evidence base **and** the baseline was pre-agreed | Without both, you have taken attribution risk on a number someone else computes ([Section 10 §10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it)) |

**The worked decision, for the six offers:**

| Offer | Price as | Because |
|---|---|---|
| ① Boundary Audit | **Fixed** | Bounded, two weeks, you control it. Fixed price is also the *credibility* signal — it says you know how long this takes |
| ② Opportunity Strategy | **Fixed, with a data precondition** | The precondition protects you against the real slippage risk, which is data access rather than analysis |
| ③ Product Definition & Build | **Fixed on definition, T&M on build** | Definition is bounded; build has quality as a variable. **Splitting the two is the whole answer** |
| ④ Value Assurance | **Retainer, with a named deliverable per quarter** | Continuity is the value; the named deliverable stops it decaying into availability |
| ⑤ Risk & Insurability | **Fixed** | Bounded scope, defined artifact |
| ⑥ Resilience & Exit Review | **Fixed** | Same shape as ① |

> **The rule in one line: fix the price where you control the variable; flex where the client or the evidence does.** A consultant who fixed-prices a build with a fixed quality bar is not being confident — they are absorbing a risk they cannot manage, and it will surface as either a quality compromise or a dispute.

### 12.2.4 Whiteboard fluency

**Drawing the architecture live is worth more than any deck**, and it is the one craft skill that cannot be faked — which is exactly why it converts.

**What to be able to draw cold, in under three minutes each:** the [layered stack](./16-reference-sections.md#163-domain-6--data--ai-architecture-compressed--45-at-target) with the model gateway and deterministic engines in it · the [propose/decide boundary](./02-ai-product-strategy.md) on the underwriter journey · the [degradation ladder](./14-ai-failure-exit-recovery.md#144-fallback-architecture--designed-not-improvised) · the [metric tree](./01-insurance-economics.md#110-metrics--connecting-ai-output-to-the-combined-ratio) from model metric to combined ratio.

**Why it converts:** a deck says you prepared. A whiteboard says you understand — and it lets the client interrupt and redirect, which turns a presentation into a working session. **The four diagrams above are the ones worth rehearsing until they are automatic**, because between them they answer most of what a technical audience will ask.

---

## 12.5 Practice building and go-to-market

**The five content themes:** AI in P&C · agentic insurance · AI product management · AI-native insurance · future of insurance risk.

**The POV publication order** — deliberately sequenced from most immediately useful to most positioning:

1. **"The Deterministic Boundary: Why Your GenAI Pilot Can't Go Live"** — sells offer ①
2. **"Who Underwrites the AI Agent?"** — sells offer ⑤ and establishes the frontier position
3. **"The AI-Native London Market After Blueprint Two"** — the wedge, timed to a live market event

**Profile positioning:** assert the wedge, not the category. *"Insurance AI Product Strategy & Transformation — P&C, Specialty & London Market"* beats *"AI Product Manager."* A category label puts you in a comparison; a wedge puts you in a shortlist of one.

**The executive deck:** 12–15 slides on the buyer arc · **no slide without a decision or a number** · **the kill list is a slide, not an appendix** · one slide names what you would *not* do.

---

## 12.6 The boundary applied to consulting work

| Activity | Model may **propose** | Only humans may **decide** |
|---|---|---|
| Research and synthesis | Digest sources, structure the landscape | What is true and what matters |
| Deliverable drafting | Draft prose, tighten, generate counter-arguments | The recommendation |
| Slide construction | Draft titles-as-messages | The storyline |
| Proposal writing | Draft scope and structure | Price, scope commitments, and liability |
| Client communication | Draft | **Anything sent in your name** |
| The kill recommendation | Assemble the evidence | **The kill.** You own it in the room |

> **The professional rule:** a model may help you prepare; it may not be the source of a judgement you present as yours. **If you cannot defend a line without the model, do not include the line** — because the defense drill happens in a room where you cannot consult it.

---

## 12.7 Failure modes

| # | Failure | Shows up as | Cost |
|---|---|---|---|
| 1 | **Accepting the presenting problem** | Solving the stated problem, not the real one | The engagement produces the wrong artifact competently |
| 2 | **One option, no alternatives** | A recommendation with no trade-offs | Reads as a sales pitch; loses the room on the first challenge |
| 3 | **Deliverable with no decision** | 200 slides, nothing changed | The register's own named failure mode |
| 4 | **Leading with the big engagement** | Proposing ② to a first-time buyer | No relationship to justify the commitment |
| 5 | **Fixed price on flexing quality** | Threshold and price both fixed | You have absorbed a risk you cannot control |
| 6 | **Outcome pricing without the evidence base** | Fee at risk on a number you cannot compute | Attribution risk you cannot manage |
| 7 | **Selling what you would not build** | The kill list is empty | Short-term revenue, permanent credibility cost |
| 8 | **Answering the hostile question defensively** | Skipping acknowledge and reframe | Adversarial frame persists; every later answer is discounted |
| 9 | **Category positioning** | "AI consultant" | You are compared on price against generalists |

---

## 12.8 Metrics

| Metric | Reads |
|---|---|
| **Wedge conversion rate** | Do ① and ⑥ lead to larger engagements? |
| **Callback rate** | Did the deliverable produce a decision they acted on? |
| **Kill-list acceptance** | Did the client actually stop something? The truest measure of influence |
| **Citation rate** | Is your POV argued with by people you did not brief? *(The lead-strategist test)* |
| **Proposal-to-win** | Scoping accuracy and positioning fit |
| **Scope-change frequency** | Diagnosis quality — frequent change means poor diagnosis |

---

## 12.9 Defense drills

### Drill 1 — the procurement lead

> *"Three firms have proposed. Why you, and why at that price?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Ask all three what they'd tell you not to build."** The one who has a kill list has done the analysis. Then name the specific thing in *their* portfolio you would question, before they buy anything | Strongest — differentiates on the one dimension competitors avoid, and demonstrates it rather than claims it |
| **2** | **Offer the wedge instead.** Two weeks, fixed price, falsifiable. If it does not produce a decision, do not proceed | De-risks the buy; lowers first-engagement revenue and usually raises lifetime value |
| **3** | **Compete on evidence, not credentials.** Built systems, evaluation assets, the scar tissue from them | Strong where the buyer is technical; less so in a pure procurement process |

### Drill 2 — the CEO, mid-presentation

> *"This is all very interesting, but what do you actually want me to do?"*

**You have lost the pyramid.** Recover by inverting immediately:

| | Response | Trade-off |
|---|---|---|
| **1** | **Give the answer, then the support.** *"Three things: kill these two, fund this one with controlled evaluation, and name an owner for the benefit at twelve months. Everything before this slide was why."* | Correct recovery; costs nothing if done immediately |
| **2** | **Go to the one-page storyline.** If you have it, read it | Requires having written it — which is the discipline |
| **3** | **Ask what decision they are trying to make.** Then answer that | Honest; slightly concedes the deck was mis-aimed |

### Drill 3 — the client, after the kill recommendation

> *"We're paying you, and you've told us to do less. What exactly are we buying?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"You're buying the capacity back."** Two initiatives stopped free up the constraint you told me binds you, and here is what it now funds. **The recommendation is not less — it is the same capacity pointed at the loss ratio** | Strongest — reframes subtraction as reallocation, using their own constraint |
| **2** | **Price the avoided cost.** What those two would have consumed before being abandoned anyway | Concrete; slightly negative in framing |
| **3** | **Point at the asymmetry.** *"The reason you can trust the one I'm recommending is that I was willing to kill the other two."* | The register's own argument; works best with buyers who have been oversold before |

---

## Exit checklist — Section 12

- [ ] I can reframe a presenting problem into the real one in the first meeting. **(L3/L4)**
- [ ] I can write a one-page SCQA storyline before making any slide. **(L3)**
- [ ] I can title a slide with its message rather than its topic. **(L2)**
- [ ] I can run acknowledge → reframe → answer → alternatives as a reflex. **(L4)**
- [ ] I can say "I don't know" and follow it with the sentence that costs me nothing. **(L4)**
- [ ] I can scope and price all six offers, and say which two are wedges and why. **(L3/L4)**
- [ ] I can explain why fixed price on flexing quality transfers the wrong risk. **(L4)**
- [ ] I can defend a kill recommendation commercially, not just analytically. **(L4)**
- [ ] **I can diagnose, scope, price, pitch, deliver and defend an engagement. (L4 — the stopping condition)**

---

## 12.10 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The six-rung offer ladder, and ①/⑥ as wedges | **Position** — the register's | Argued from buyer fears; not market-tested data |
| 2 | Pyramid Principle / SCQA | B — established consulting method | Widely documented; attribute to the method, not to a firm |
| 3 | "Consultants produced 200 slides and nothing changed" | **Position** — the register's own named failure mode | A framing, not a statistic |
| 4 | Lloyd's Blueprint Two transition (March 2026) as POV timing | **✅ Verified** | Per the program's [verification record](../insurance-ai-product-strategy-program/sources.md) |

---

## 12.11 Further reading

| Where | What it adds |
|---|---|
| [Master roadmap §4.10](../insurance-ai-master-roadmap.md) | The register entry and both expansions |
| [Strategy analysis](../ai-product-strategy-consultant-strategy.md) | The offer ladder and the five hostile objections |
| [Job readiness](../insurance-ai-product-strategy-program/job-readiness.md) | The questions, rubric and answer skeletons |
| [Section 02 — AI Product Strategy](./02-ai-product-strategy.md) | The kill list, which is the commercial asset here |
| [Section 03 — Trust & the Fear Barrier](./03-trust-adoption-fear-barrier.md) | Why ① and ⑥ sell |
| [Module 15 — Transformation & the Consulting Playbook](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-15-transformation-and-consulting-playbook.md) | The full engagement lifecycle |
| [Appendix A — Consulting Toolkit](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-a-consulting-toolkit.md) | MECE, issue trees, Pyramid Principle, 2×2s |

---

*Nothing here is legal or commercial advice. Contractual terms, liability and pricing structures require qualified counsel.*

→ Next: **[Section 13 — Core Modernisation & Platform Strategy](./13-core-modernisation-platform-strategy.md)**
← Back to **[Learning Guide home](./README.md)**
