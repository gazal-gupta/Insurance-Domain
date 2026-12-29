# Section 03 — Trust, Adoption & the Fear Barrier

**Domain 15 · [Master roadmap §4.13](../insurance-ai-master-roadmap.md) · Third in the §18 build order**

> **The register's own assessment, and it is unusually emphatic:** *"The highest-leverage domain in this document, and the one no source plan treated as strategy. Every plan treats fear as a change-management footnote. It is the actual binding constraint."*
>
> **The reframe that the whole section rests on:**
>
> > Most AI consulting sells **capability** — *here is what you could build*. At most insurers capability is not what is missing. What is missing is **permission**: no individual is willing to personally own the downside of an AI-influenced decision that goes wrong. **A programme stalls not because the model underperforms but because the person who must sign has no cover.**
>
> ### Sell permission, not capability.
> The deliverable is not *"here is what AI can do."* It is *"here is the structure under which a named person can safely say yes."*
>
> **The T-shape stopping condition:** you are deep enough when you can **diagnose which fear is blocking a specific programme and design the permission structure that unblocks it.** You are too deep when you are practising amateur psychology instead of changing incentives.

Rated **2/5 current against 5/5 target**, and per the register *"the least contested position in the market."* For the AI PM this is the difference between a launched product and a used one; for the strategist it is the difference between a portfolio and a programme.

---

## Visual overview — why programmes actually stall

```mermaid
flowchart TB
    M["<b>The model works.</b><br/>Gold set cleared. Guardrails live.<br/>Business case signed."] --> Q{"So why is it<br/>not in production?"}

    Q --> CAP["<b>Capability gap?</b><br/><i>the answer everyone<br/>reaches for</i>"]
    Q --> PERM["<b>Permission gap</b><br/><i>the answer that is<br/>usually true</i>"]

    CAP --> CAPX["More models · more data ·<br/>more pilots · another vendor<br/><br/><b>None of this unblocks it</b>"]

    PERM --> WHO["<b>Nobody will personally own<br/>the downside</b>"]
    WHO --> F1["The underwriter:<br/><i>'if I accept it and<br/>it's wrong, is that on me?'</i>"]
    WHO --> F2["The CRO:<br/><i>'this will get us fined'</i>"]
    WHO --> F3["The board:<br/><i>'one bad decision<br/>in the press'</i>"]

    F1 --> A["<b>THE ACCOUNTABILITY<br/>ARCHITECTURE</b><br/>who is accountable · for what ·<br/>what evidence discharges it ·<br/>what happens to them if it's wrong<br/><b>— stated in advance, in writing</b>"]
    F2 --> A
    F3 --> A

    A --> GO["<b>A named person<br/>can say yes</b>"]

    style CAPX fill:#7f1d1d,color:#fff
    style PERM fill:#78350f,color:#fff,stroke-width:3px
    style A fill:#1e3a5f,color:#fff,stroke-width:3px
    style GO fill:#14532d,color:#fff
```

---

## 3.1 The diagnosis — fear is never generic

**Different fears need different interventions, and misdiagnosis is why adoption programmes fail.** A training programme aimed at a liability fear will fail. A liability memo aimed at an identity fear will fail. The first job is always to find out *which one you have*.

| # | Fear | Who holds it | What it sounds like | What actually resolves it | What fails |
|---|---|---|---|---|---|
| 1 | **Personal liability** | Underwriter, claims handler, any signer | *"If I accept its recommendation and it's wrong, is that on me?"* | **Explicit accountability architecture** and a written decision-rights model | Training. More training. Reassurance |
| 2 | **Professional identity** | Underwriters, actuaries, senior handlers | *"My judgement is what I'm paid for"* | Genuine augmentation with the consequential call retained — **and it must be true, not just said** | Calling it "augmentation" while building automation |
| 3 | **Replacement** | Operational staff | *"Am I training my replacement?"* | An honest workforce answer. **Ambiguity breeds worse rumours than bad news** | Silence; "no decisions have been made" |
| 4 | **Regulatory** | CRO, compliance, legal | *"This will get us fined"* | Classification, three named mitigations, a documented oversight mechanism | Assertions that it's low-risk |
| 5 | **Reputational** | Board, CEO, comms | *"One bad decision in the press"* | Blast-radius analysis and **reversibility design** | Accuracy statistics |
| 6 | **Competence exposure** | Executives | *"I don't understand it and can't ask"* | A private, jargon-free briefing. **Never expose it in a group setting** | Explaining it in the steering committee |
| 7 | **Data leakage** | CISO, DPO | *"Where does our data go?"* | Architecture, residency, contractual data rights | Vendor assurances alone |
| 8 | **Lock-in** | CIO, procurement | *"We'll be captive"* | Model gateway, exit plan, **tested** portability evidence | Multi-vendor intentions |
| 9 | **Being wrong in a new way** | Everyone | *(unspoken)* | **Precedent** — a small, reversible success in the same building | Case studies from other companies |

### How to run the diagnosis

The fear is rarely stated. It arrives disguised as a technical objection, because technical objections are socially safe and fears are not. **Learn the translations:**

| What you hear | What it often means | The diagnostic question |
|---|---|---|
| *"The accuracy isn't there yet"* | Fear 1 or 5 — nobody will own being wrong | *"If it were 95%, who would sign it off?"* — if there is no name, accuracy was never the issue |
| *"We need more data"* | Fear 4 or 7, or genuine | *"What would you do with it that you can't do now?"* |
| *"Let's do another pilot"* | Fear 9 — nobody wants to be first | *"What did the last pilot not tell us?"* |
| *"Legal needs to review it"* | Fear 4, or Fear 1 wearing Legal's badge | *"Has Legal seen it, or are we anticipating Legal?"* |
| *"The underwriters won't use it"* | Fear 2, reported second-hand | *"Have we asked them, or are we predicting them?"* |
| *"It's not a priority this year"* | Fear 3 or 6, or an honest capacity constraint | *"If capacity appeared tomorrow, would this be first?"* |

> **The single most useful question in this section**, and it works on almost every stalled programme:
> ### *"Who has to sign this, and what happens to them if it's wrong?"*
> If nobody can answer the second half, you have found the blockage — and it is not technical.

---

## 3.2 The accountability architecture

*The core instrument of this domain, and per the register a genuine gap in the market. Almost nobody sells one, and every insurer needs one.*

It answers eight questions, in writing, **before** deployment:

| # | Question | Why it is load-bearing |
|---|---|---|
| 1 | **Who is accountable** for an AI-influenced decision? | If the answer is "the system," you have no answer. Systems are not accountable |
| 2 | **What is the human accountable *for*** — the decision, or the review of the decision? | These are genuinely different, and almost nobody has decided which. It determines what evidence discharges the duty |
| 3 | **What evidence discharges that accountability?** | "I reviewed it" is not evidence. A logged override with a reason is |
| 4 | **What happens to the person if it goes wrong** — stated in advance, in writing? | The unasked question that blocks more programmes than any technical issue |
| 5 | **What are the escalation and dissent paths?** | A reviewer who disagrees with the model needs somewhere to go that isn't "approve anyway" |
| 6 | **What is the difference between sign-off and oversight** here? | Sign-off is an event; oversight is a continuing duty. Regulators mean the second |
| 7 | **Can authority be delegated to a system at all** — and is that permissible? | In some regulated decisions it simply is not, and this must be established before design, not after |
| 8 | **Would this documentation satisfy a regulator, an auditor, *and* an employment tribunal?** | Three different audiences; most firms design for one |

### Question 2 is the one that unlocks programmes

> **Is the underwriter accountable for the decision, or for the review of the decision?**

The distinction is not pedantry — it changes what "doing your job properly" means, and therefore what protects the individual:

- **Accountable for the decision.** The model is an input like any other. The underwriter must be able to reach the same conclusion independently — which caps the throughput benefit, because genuine independent judgement takes the time it always took.
- **Accountable for the review.** The underwriter is accountable for applying a defined review standard competently. If they applied it and the model was wrong in a way the standard could not catch, **the failure is the system's, not theirs**.

The second is what makes AI-assisted throughput possible, and it is only defensible if the **review standard is written down**: what the reviewer must check, what they may rely on, and what they are entitled to assume. Without a written standard there is no defensible position between "check everything" (no benefit) and "rubber-stamp" (no oversight).

**This is the deliverable.** A one-page review standard per use case, agreed with risk and legal, that a reviewer can point to and say *"I did this."* It is cheap to write, it is almost never written, and it converts an unsignable system into a signable one.

### Worked — the review standard for submission extraction

> **What the underwriter must check:** the four fields that drive rating (limit, deductible, revenue, industry classification) against the source document, using the one-click citation.
> **What they may rely on:** the narrative summary, the loss-history table, and the appetite flag, without independent verification.
> **What they are entitled to assume:** that citations link to the correct source page; that the pricing engine has not been influenced by the model.
> **What they must escalate:** any case where the citation does not support the extracted value — **which is a system defect, not a judgement call, and is logged as such.**
> **What happens if a reliance item is wrong:** it is a system failure. It is remediated centrally and it does not attach to the reviewer.

That last line is the permission. Everything above it is the structure that makes the line credible.

---

## 3.3 Trust engineering

**Trust as a designed property, not a hoped-for outcome.** And the goal is not maximum trust — it is *calibrated* trust.

```mermaid
flowchart LR
    U["<b>UNDER-TRUST</b><br/>ignores good output ·<br/>re-does the work ·<br/>shadow spreadsheets<br/><br/><i>no value captured</i>"]
    C["<b>CALIBRATED TRUST</b><br/>trusts it where it is<br/>reliable, checks it where<br/>it is not<br/><br/><i>the design target</i>"]
    O["<b>OVER-TRUST</b><br/>automation bias ·<br/>rubber-stamping ·<br/>oversight in name only<br/><br/><i>a governance failure<br/>created by UX</i>"]

    U -->|"evidence of<br/>reliability"| C
    O -->|"visible, honest<br/>failure"| C

    style C fill:#14532d,color:#fff,stroke-width:3px
    style U fill:#78350f,color:#fff
    style O fill:#7f1d1d,color:#fff
```

**Both failure modes cost you, and they cost you differently:**

- **Under-trust** destroys the business case silently. The system runs, adoption looks fine, and everyone quietly re-does the work. Detect it by asking whether anyone keeps a parallel spreadsheet — someone always does, and they will tell you if you ask without judgement.
- **Over-trust** destroys the governance claim. A review gate nobody genuinely uses is worse than no gate, because you have told the regulator you have oversight. **Detect it with the override rate**: if it is near zero, you do not have a gate.

### The override rate is the single most informative number in AI adoption

It is the proof metric for governance ([Section 04](./README.md#build-order)), the honest input to the business case ([Section 01](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide)), *and* the trust diagnostic — which is why it appears in three different sections of this guide.

| Override rate | Likely meaning | What to do |
|---|---|---|
| **>40%** | The model is not good enough, **or** it is solving the wrong problem | Investigate content of overrides before touching the model |
| **15–40%** | Healthy engagement on a genuinely uncertain task | Monitor the *distribution* — are overrides clustered in one segment? |
| **5–15%** | Either good quality or narrowing scrutiny | Sample-audit the approvals, not the overrides |
| **<5%** | **Ambiguous, and never read alone.** Genuine quality — or rubber-stamping | Compare review *time* against pre-AI baseline. Review time collapsing while override collapses is the signature of automation bias |

> **The rule the register states and that every dashboard violates: a falling override rate is ambiguous and must never be read alone.** Pair it with review duration, with sampled re-review by a second expert, and with error rates found downstream.

### The trust-building mechanisms that actually work

| Mechanism | Why it works | Insurance form |
|---|---|---|
| **Show the work** | Trust attaches to verifiable reasoning, not to confidence scores | Clickable citations that open the *source clause*, not a generated rationale |
| **Visible, honest failure** | A system that admits uncertainty is trusted more than one that never does | "I could not find this in the document" as a first-class output, not an error |
| **Earned autonomy** | Start narrow, expand as evidence accumulates | The autonomy ladder with gating tests |
| **Precedent in the same building** | Fear 9 is answered by proximity, not by case studies | Sequence a small reversible win first ([Section 02 §2.5.7](./02-ai-product-strategy.md#257-strategic-sequencing--path-dependency)) |
| **Fast correction** | The cost of trusting is bounded if fixing is easy | Design for fast *rejection*, not just approval |
| **Trust recovery plan** | Trust compounds slowly and can be destroyed in one event | Rehearsed incident response with a communications path to users, not just to regulators |

**The design principle that ties them together, from the register:** *the interface must make the boundary visible.* **If the user cannot tell which parts the model proposed and which the system decided, they cannot exercise the oversight your governance framework claims they have.** That is a UX failure with regulatory consequences.

---

## 3.4 The economics of inaction

*Almost nobody quantifies this, and it is the other half of every business case.*

### Fear asymmetry — the mechanism

> **The cost of a visible AI error is vivid, personal and attributable. The cost of not adopting is invisible, diffuse and attributable to nobody.**
>
> **That asymmetry is rational for the individual and irrational for the firm** — which is precisely why it must be addressed structurally rather than by exhortation.

| | Adopting and being wrong | Not adopting |
|---|---|---|
| **Visibility** | Immediate, specific, nameable | Slow, aggregate, unattributable |
| **Who carries it** | The person who signed | Nobody |
| **Career effect** | Potentially severe | None |
| **Firm effect** | Bounded if reversibility was designed | Compounding: cost base, competitive position, data disadvantage, talent |

Telling people to be braver does not change this payoff matrix. **Changing who carries the downside does.** That is the whole argument for the accountability architecture, and it is why this domain is strategy rather than change management.

### Quantifying inaction

Four costs, and the fourth is the one that compounds:

1. **Competitive position** — if speed-to-quote wins share in a broker market, the cost of not improving it is measurable in hit ratio. Quantify with [Section 01's](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) growth lever.
2. **Cost base** — the expense ratio you do not improve while peers do. Over three years at a softening market, this is a rate-competitiveness problem, not just a margin one.
3. **Talent** — the people who want to work on this leave, and the ones who replace them cost more and know less about your business.
4. **The compounding data disadvantage** — the deepest one. Every quarter a competitor runs a system with feedback capture, they accumulate labelled data and evaluation assets you cannot buy later. **Per [Section 11](./README.md#build-order), evaluation assets and domain gold sets are among the few durable advantages when models commoditise.** Not starting is not neutral; it is falling behind at an accelerating rate.

**The way to present it to a board without sounding like a vendor:** put a number on the delay, not on the technology. *"Deciding in twelve months rather than now costs approximately £X in foregone conversion and one year of feedback data we cannot retrospectively acquire. That is the price of the option to wait, and it may be worth paying — but it should be paid deliberately."* That framing respects the board's right to wait while making the cost visible, which is the only honest position available.

---

## 3.5 Safe-to-fail design

**The engineering answer to the fear.** You cannot argue someone into confidence; you can build a system in which being wrong is survivable, and then point at it.

| Principle | What it means in practice |
|---|---|
| **Reversibility as the primary design goal** | Above accuracy. A reversible 85% system ships; an irreversible 95% one does not |
| **Small blast radius by construction** | Segment-limited rollout; value-band caps; volume caps per day |
| **Shadow mode and parallel running** | The model runs, nobody acts on it, everyone can see what it would have said. **The cheapest trust-building instrument that exists** |
| **Progressive rollout by segment** | Simple risks first, not a random sample — you want the early failures to be low-severity |
| **Kill switches per use case, not global** | A global switch is never pulled because pulling it is too expensive |
| **Pre-mortems** | *"It is a year from now and this failed. What happened?"* Run before launch, with risk in the room |
| **Pre-agreed failure thresholds and a named puller** | Decided before the numbers are known, by someone with authority to act |
| **Blameless post-incident review** | If failure is punished, failure is hidden, and hidden failure is the expensive kind |
| **Publishing internal failures** | A maturity signal, and Level-3 evidence in the maturity model |

### Shadow mode deserves special emphasis

It is the highest-value, lowest-cost move available to an AI PM facing a permission blockage, and it is under-used because it feels like delay.

**What it buys:**
- A **real** quality measurement on production data, not on a gold set
- A visible track record the sceptic can inspect *before* being asked to trust it
- The disagreement set — cases where model and human differ — which is the most valuable training and evaluation material you will ever get
- Time for the accountability architecture to be written while something is running

**What to instrument during shadow:** agreement rate, the *distribution* of disagreements by segment, and — most valuable — **who was right when they disagreed**. That last one, adjudicated by a senior expert on a sample, is the single most persuasive artifact you can bring to a permission conversation. Nothing else converts a sceptic like *"on the 140 cases where you and the model disagreed, an independent senior reviewer sided with the model 61 times."*

---

## 3.6 Organisational antibodies

**Risk, compliance, legal, procurement, IT security and works councils are stakeholders to design *with*, not obstacles to route around.** Routing around them is the most expensive mistake available, because they have absolute veto and long memories.

| Function | What they actually need | The mistake | The move |
|---|---|---|---|
| **Risk / model risk** | Evidence of validation, monitoring and an owner | Presenting a finished system | Bring them the *design*, not the build. Ask what evidence they need |
| **Compliance** | Classification, controls, oversight that is real | Assurances | Give the override rate and the audit trail |
| **Legal** | Clear accountability and defensible documentation | Asking for approval | Ask what would make them comfortable, then build it |
| **Procurement** | Data rights, exit, liability | Vendor enthusiasm | The exit plan, before the contract |
| **IT security** | Data flow, tenancy, secrets, tool permissions | "It's just an API call" | Threat-model it, including indirect prompt injection |
| **Works councils / unions** | Honest workforce impact, consultation | Discovering them late | Engage before design is fixed; ambiguity is worse than bad news |

**Three tactical rules:**

1. **Early engagement is speed, not delay.** Every week spent with risk during design saves a month at the gate. This is counter-intuitive to sponsors and true in almost every case.
2. **Find the one control that unblocks ten objections.** Usually the audit trail, or the override log. Build it first and a whole class of objections dissolves at once.
3. **A "no" is often an unanswered question wearing a refusal.** Ask *"what would you need to see?"* — the answer is frequently smaller and more concrete than the refusal implied.

---

## 3.7 The boundary applied to trust

*The through-line: what may the model propose, and what may only humans decide?*

| Activity | Model may **propose** | Only humans may **decide** |
|---|---|---|
| Assessing user trust | Surface override patterns, adoption data, disagreement clusters | Whether trust is calibrated or the gate is a rubber stamp |
| Explanation | Generate an explanation *and cite the source it rests on* | Whether the explanation is faithful enough to rely on |
| Escalation | Route, and flag low confidence | The escalation *thresholds* — a risk-appetite judgement |
| Accountability | Draft the review standard | **Who is accountable and what happens to them.** Never delegable |
| Incident communication | Draft the notice | Whether, when and to whom to notify |

> **The rule with teeth:** a model may **show** a human what to look at. It may never **certify** that a human looked. Oversight evidence must come from system telemetry — override logs, review durations, sampled re-reviews — never from a model's assessment of whether review occurred. A model attesting to its own oversight is a circularity a regulator will find immediately.

---

## 3.8 Metrics

| Metric | Reads | Healthy | Warning |
|---|---|---|---|
| **Override rate** | Trust calibration | 5–20%, stable, with a readable distribution | <5% with collapsed review time (rubber-stamp) or >40% (wrong problem) |
| **Review duration** | Whether review is real | Stable or slowly falling | Falls faster than override rate |
| **Shadow-mode agreement** | Pre-launch quality | Rising, with adjudicated disagreements | Not measured |
| **Adoption depth** | Genuine use vs. login | Feature usage in the workflow | Logins only |
| **Parallel-process count** | Under-trust | Zero shadow spreadsheets | Anyone maintaining one |
| **Escalation rate** | Coverage fit | Stable | Rising = out-of-design inputs; falling = paths being avoided |
| **Time-to-signature** | The permission bottleneck, measured | Falling across successive use cases | Static — the architecture is not transferring |
| **Named-signer existence** | The binary that matters | A name exists per use case | It does not |

**Time-to-signature is the domain's own KPI** and almost nobody tracks it. If the second use case takes as long to get signed as the first, the accountability architecture did not generalise — you solved one case rather than building a capability.

---

## 3.9 Failure modes

| # | Failure | Shows up as | Detection | Cost |
|---|---|---|---|---|
| 1 | **Misdiagnosed fear** | Training programme aimed at a liability fear | Ask "who signs, and what happens to them?" | Months, and the credibility of the next attempt |
| 2 | **The rubber-stamp gate** | Override near zero, review time collapsed | Pair the two metrics; sample-audit approvals | The governance claim is false — the worst exposure in this section |
| 3 | **Augmentation in name only** | Called augmentation, designed as automation | Ask whether the human can realistically disagree and be supported | Fear 2 hardens permanently; you do not get a second chance |
| 4 | **Ambiguity about jobs** | "No decisions have been made" | Rumour content in the frontline | Worse than bad news; rumours are always worse than the truth |
| 5 | **Routing around risk** | Risk sees the finished build | Check when risk was first engaged | Gate failure at the most expensive moment |
| 6 | **Executive briefed in a group** | Fear 6 unaddressed and now unaddressable | Nobody asks any questions in the steering committee | Silent veto |
| 7 | **Trust destroyed by one incident, no recovery plan** | Adoption collapses after a public error | Is there a rehearsed user-facing communication path? | Trust compounds slowly; this resets it to zero |
| 8 | **Under-trust invisible in the metrics** | Adoption fine, benefit absent | Ask about parallel spreadsheets | The business case, silently |
| 9 | **Permission solved once, not built** | Use case two takes as long as use case one | Time-to-signature across use cases | The capability never compounds |

---

## 3.10 Consulting lens

**This domain is the real content of the [Deterministic Boundary Audit](../ai-product-strategy-consultant-strategy.md) (offer ①).** The register is explicit: *the Boundary Audit is really a fear instrument — it tells a named person exactly what they are and are not accountable for. That is why it sells.*

**The pitch, to a Head of AI with a stalled pilot:**

> *"Your pilot works. It isn't live. In my experience that's almost never a model problem — it's that nobody can state what they'd be accountable for if they said yes. In two weeks I'll give you the boundary in writing, the review standard, and the accountability architecture, and I'll tell you the name of the person who can then sign it. If it turns out the model genuinely isn't good enough, you'll know that in week one and I'll tell you."*

**Why it converts:** it addresses a fear the buyer already holds, it requires no belief in your broader thesis, and it is falsifiable in a fortnight.

### Three ranked options — a stalled pilot

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Build the accountability architecture and the written review standard**, then re-present to the same signer | Addresses the actual blockage. Requires legal and risk time, which sponsors resist until they see it work once |
| **2** | **Run shadow mode for six weeks and bring the adjudicated disagreement set** | Cheapest, and creates evidence rather than argument. Does not solve accountability — but makes solving it easy |
| **3** | **Narrow the scope until the blast radius is trivially small**, ship, and build precedent | Fastest to production, smallest value. Legitimate when Fear 9 dominates and nothing else will move |

---

## 3.11 Defense drills

### Drill 1 — the underwriter

> *"If I accept its recommendation and it turns out wrong, is that on me?"*

**This is the most important question in the section and it deserves a real answer, not reassurance.**

| | Response | Trade-off |
|---|---|---|
| **1** | **"Here is exactly what you're accountable for, in writing."** Walk the review standard: what you must check, what you may rely on, what you must escalate, and the line stating that a wrong reliance item is a system failure remediated centrally | Only durable answer. Requires the standard to exist — which is the work |
| **2** | **"Nothing changes — you're accountable exactly as you are today, and the model is an input."** Honest and safe | Caps the throughput benefit, because genuine independent judgement takes the time it always took. Sometimes the right answer for high-severity decisions |
| **3** | **"Let's find out in shadow mode."** Nobody is accountable for anything yet; we measure agreement first | Defers rather than answers — but converts an argument into evidence, and often the evidence answers it |

**What loses the room:** *"the model is very accurate."* They did not ask about accuracy.

### Drill 2 — the CRO

> *"How do I know your human review isn't a rubber stamp?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"The override rate — read alongside review duration."** Show both; explain that a falling override rate with collapsing review time is the signature of automation bias, and that we monitor for exactly that and treat it as an incident | Strongest. It concedes the risk is real, which is what earns the answer credibility |
| **2** | **Sampled independent re-review.** A second expert re-reviews a sample blind; disagreement rate between reviewer and re-reviewer is the direct measure | More rigorous, costs expert time. The answer for high-risk classifications |
| **3** | **Design the gate so rubber-stamping is hard** — force an explicit reason on approval, not just on override | Adds friction, and friction is why people bypass systems. Use selectively on the highest-severity band |

### Drill 3 — the CEO

> *"Everyone's talking about AI. Why is nothing live?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Because nobody in this building has been told what they'd be accountable for."** Name the fear, name the signer, and offer the architecture and a date | Direct; makes the problem solvable and locates it in governance rather than in people |
| **2** | **Show the fear asymmetry.** The individual calculus is rational; the firm's is not. Fix it structurally — change who carries the downside | Intellectually strongest; needs a CEO willing to act on incentives |
| **3** | **Quantify inaction.** Put a number on twelve months of delay, including the feedback data that cannot be acquired retrospectively | Reframes waiting as a priced choice rather than a neutral one |

**What loses the room:** blaming the culture. "Our people are risk-averse" describes insurance correctly and explains nothing — risk aversion is the industry's core competence, and a strategy that requires it to disappear is not a strategy.

---

## Exit checklist — Section 03

- [ ] I can name the nine fears and the intervention each requires. **(L1/L2)**
- [ ] I can translate a technical objection into the fear underneath it, live. **(L3)**
- [ ] I can ask "who signs, and what happens to them if it's wrong?" and act on the answer. **(L3)**
- [ ] I can write a review standard: check / rely on / assume / escalate / system-failure. **(L3/L4)**
- [ ] I can explain why a falling override rate is ambiguous, and what to pair it with. **(L4)**
- [ ] I can design a shadow-mode programme and use the adjudicated disagreement set. **(L3)**
- [ ] I can quantify the economics of inaction without sounding like a vendor. **(L4)**
- [ ] I can engage risk, legal and security as designers rather than approvers. **(L3/L4)**
- [ ] **I can diagnose which fear is blocking a specific programme and design the permission structure that unblocks it. (L4 — the stopping condition)**

---

## 3.12 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | Permission, not capability, is the binding constraint at most insurers | **Position, not fact** — the register's thesis, and this guide's | Argued from the failure pattern; state it as a position |
| 2 | Automation bias and the rubber-stamp failure are well-established in human-factors research | B — general literature | Not insurance-specific; do not cite a named study you have not read |
| 3 | McKinsey: "machine-first, **human-governed**" commercial & specialty underwriting, 8 June 2026 | B | *Human-governed is an accountability claim, not a technology one* — the sharpest available external support for this section |
| 4 | Override rate as the proof of real oversight | Practice, from this repo's built systems | Evidenced by UC1's review gate and audit log, not by an external source |

**No claim here is grade A.** Consulting-firm domains are blocked by the network egress proxy in the authoring environment.

---

## 3.13 Further reading

| Where | What it adds |
|---|---|
| [Master roadmap §4.13](../insurance-ai-master-roadmap.md) | The register entry this expands |
| [Master roadmap §4.4.2](../insurance-ai-master-roadmap.md) | Change management method — resistance diagnosis |
| [Section 02 — AI Product Strategy](./02-ai-product-strategy.md) | Sequencing to build permission; precedent as a strategic asset |
| [Framework 6 — AI Governance Framework](../insurance-ai-product-strategy-program/frameworks.md#framework-6--ai-governance-framework) | Governance as a design input |
| [Module 39 — Human-AI Interaction, Trust & UX](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-39-human-ai-interaction-trust-ux.md) | Calibrated trust, automation bias, the UX of uncertainty |
| [Module 15 — Transformation & Consulting Playbook](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-15-transformation-and-consulting-playbook.md) | The organisational change craft |
| [Appendix G — Failure Case Library](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-g-failure-case-library.md) | Real disasters, root causes, controls |

---

*Nothing here is legal, regulatory, employment or actuarial advice. Accountability structures must be reviewed by qualified legal counsel in the relevant jurisdiction before adoption.*

→ Next: **[Section 04 — AI Evaluation, Quality & Assurance](./04-ai-evaluation-quality-assurance.md)**
← Back to **[Learning Guide home](./README.md)**
