# Section 27 — One Product, End to End: Agentic Claims Settlement

**The integration section · Twenty-seventh in the [build order](./README.md#build-order) · Written to be run, not read**

> **Every other section teaches a discipline. This one runs a single product through all of them, in order, with dates.** One insurer, one line of business, one product, from the sentence that justifies it to the moment it is retired — *why*, *what*, *who*, *how*, *when*, and what is signed at each gate.
>
> **The T-shape stopping condition:** deep enough when you can **stand up the whole programme from this section alone** — name the stages, the artifacts, the signers, the arithmetic and the kill criteria without looking anything up. Too deep when you are writing the prompts.

---

## Why this product

**Agentic claims handling is the most-requested insurance AI product of the current cycle**, and the reason is arithmetic rather than fashion: claims is where the money is. For a P&C insurer, claims is roughly **two-thirds of every premium pound**, and [Section 01 §1.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) shows why that dominates everything else — **a point of loss ratio is worth 6.67× a point of expense ratio on the same book.** Any product that touches claims is touching the largest lever in the business.

It is also the product where **this guide's central question bites hardest.** A claims agent gathers evidence, interprets a policy wording, values a loss, and moves money. Somewhere in that sequence is a line that a model may not cross, and *drawing it precisely is the entire product-management job.*

**The measured gap this section closes.** Against the twenty-six sections that precede it:

| Term | Files containing it, before this section |
|---|---:|
| `FNOL` | 8 — referenced everywhere, **worked as a product nowhere** |
| `claims triage` | 2 — both in passing |
| `settlement authority` | **0** |
| `subrogation` | **0** |
| `vulnerable` (customer) | **0** |
| `indemnity spend` | 1 |

The guide's running worked example has been **submission extraction** — an underwriting product, chosen because it is document-shaped and low-stakes. This section deliberately picks the opposite: **a product that acts, spends money, and talks to a customer in distress.** The frameworks are the same. What changes is how much it costs to get them wrong.

> **A note on what this section is.** It is a *worked construction*, not a case study. No insurer's programme is being described. The arithmetic uses the same £500m worked insurer as [Section 01](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) so the numbers connect, and its inputs are **chosen to teach the shape of the decision** ([grade D](#2714-source-ledger)).

---

## Visual overview — the product, and where the line falls

```mermaid
flowchart LR
    subgraph AGENT["<b>THE AGENT MAY ACT</b> — reversible, high autonomy"]
        direction TB
        A1["Notify<br/>received"] --> A2["Gather evidence<br/>photos · telematics ·<br/>third-party report"]
        A2 --> A3["Read the policy<br/>wording in force<br/><i>at date of loss</i>"]
        A3 --> A4["Check coverage<br/>and exclusions"]
        A4 --> A5["Value the loss<br/>against parts,<br/>labour, precedent"]
        A5 --> A6["<b>Recommend</b><br/>with reasons<br/>and citations"]
    end

    A6 --> GATE{"<b>DETERMINISTIC<br/>GATE</b>"}

    GATE -->|"within code-enforced<br/>authority · no flags"| PAY["<b>CODE RELEASES<br/>PAYMENT</b>"]
    GATE -->|"above authority ·<br/>vulnerability flag ·<br/>low confidence ·<br/>fraud signal"| HUM["<b>NAMED HUMAN<br/>HANDLER</b>"]

    HUM --> PAY

    style AGENT fill:#14532d,color:#fff
    style GATE fill:#1e3a5f,color:#fff,stroke-width:3px
    style PAY fill:#78350f,color:#fff,stroke-width:2px
    style HUM fill:#1e3a5f,color:#fff
```

> **The design rule this diagram encodes, and the one sentence to take from the section:**
>
> ***The agent's autonomy is inversely proportional to its proximity to the payment.*** Everything left of the gate is cheap to reverse — a wrong evidence request costs a phone call. The payment is [rung 5 on the reversibility ladder](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works): money that has left the building does not come back for the asking.

---

## 27.1 WHY — the value case, and the number that decides it

*This is Stage 0 and Stage 1 work: [intake, triage and discovery](./18-ai-product-process-documentation.md#181-the-stage-model). It happens before anyone writes a prompt, and it is where most claims-automation business cases are quietly wrong.*

### 27.1.1 The worked book

The £500m GWP UK motor insurer from [Section 01](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide):

| | |
|---|---:|
| Claims notified per year | **60,000** |
| Average indemnity per claim | **£2,800** |
| Total indemnity | **£168m** |
| Average handling cost per claim | **£180** |
| Total handling cost | **£10.8m** |

**In scope:** low-to-mid complexity motor claims — single vehicle or clear-liability, no injury, no total loss, no litigation. **≈40% of volume = 24,000 claims a year.**

### 27.1.2 The case as it is normally built

Handling cost is the number everyone reaches for, because it is the one a claims operation already measures.

Assume the agent handles **55% of the in-scope claims end to end** — 13,200 claims — and that handling cost on those falls from £180 to £45.

> **£135 saved × 13,200 claims = £1.78m a year.**

That is a real saving, it is defensible, and **it is an expense-ratio number.** On a £500m book it is worth **0.36 points of expense ratio.**

### 27.1.3 The number the case omits, and why it decides everything

**The agent does not only handle claims. It settles them.** And nothing in the business case above looks at *what it settles them for*.

Those 13,200 claims carry **13,200 × £2,800 = £36.96m of indemnity.** Now ask the question the dashboard will not:

> **What happens if the agent settles slightly high?**

| Drift in average settled amount | Extra indemnity | Share of the £1.78m saving consumed |
|---|---:|---:|
| **+1%** | £370k | 21% |
| **+2%** | £739k | 42% |
| **+3%** | £1.11m | 62% |
| **+4.8%** | **£1.78m** | **100% — the entire business case** |
| +8% | £2.96m | 166% — **the product now destroys value** |

> ### The finding
>
> **A 4.8% drift in average settled amount erases the whole benefit** — and a 4.8% drift is *far too small for anyone to notice without a matched control group.* It is well inside the noise of ordinary month-to-month variation, it will never trigger an alert, and every operational metric on the dashboard — cycle time, cost per claim, straight-through rate, customer satisfaction — **will be improving while it happens.**

This is the [6.67× lever](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) operating inside a single product. The expense saving is real and small; the indemnity exposure sitting next to it is **twenty times larger**, and it is unmeasured by construction.

**The inversion, stated for a steering committee:** *this is not a cost-reduction product with an accuracy risk. It is an indemnity-control product with a cost-reduction side effect* — and it must be instrumented, staffed and governed as the former.

### 27.1.4 What that changes about the product

Three consequences, and each one changes a decision:

| Consequence | What it changes |
|---|---|
| **The primary metric is average settled amount against a matched control**, not cycle time | The [holdout design](#274-when--the-plan-with-dates) is not an evaluation nicety. It is the only instrument that can see the risk, so it is **a launch blocker**, not a Day-2 improvement |
| **The upside is also indemnity** | Consistent application of policy terms, better evidence before valuation and systematic subrogation identification plausibly *reduce* leakage. A 3% reduction on the same base is **£1.11m — comparable to the entire expense case**, and it is the half nobody puts in the paper |
| **The scoping instinct is wrong** | Everyone scopes to *"the simplest, smallest claims."* But small claims are where handling cost dominates and indemnity is trivial — the safest place to start and **the least valuable place to stay.** The value is in the mid-band, and the roadmap must say how it gets there |

> **The scoping question is not *"which claims are simplest?"*** It is ***"where is the gap between what handling costs and how well it is done the widest?"*** — because that gap is what the product closes, and it is widest in the middle of the book, not at the bottom.

---

## 27.2 WHAT — the product, and the boundary drawn precisely

*Stage 3 work: [definition](./18-ai-product-process-documentation.md#181-the-stage-model). The heaviest documentation stage, deliberately.*

### 27.2.1 Is it even agent-shaped?

Run [Section 22's agent-or-not test](./22-agentic-ai-product-management.md#222-the-agent-or-not-decision) before accepting the premise, because "agentic claims" is a phrase that arrives pre-decided:

| Test | This product |
|---|---|
| Is the **path variable**? | **Yes.** A dashcam claim, a disputed-liability claim and a claim with a missing policy document need different evidence in a different order. A fixed pipeline handles the first and stalls on the other two |
| Does it need to **choose tools**? | **Yes.** Policy lookup, telematics, third-party databases, repairer networks, the customer themselves |
| Is the **outcome checkable**? | **Yes** — and this is the one that makes it viable. Coverage decisions and valuations can be adjudicated after the fact by a human expert |
| Would a **deterministic workflow do**? | **For roughly a third of claims, yes** — and those should be built that way |

**Verdict: agent-shaped, with a deterministic fast path underneath it.** That last point is a product decision, not an implementation detail: the simplest claims should never reach the agent at all, because a rules engine handles them **more cheaply, more predictably and with a better audit trail.** An architecture that routes everything through the agent is paying model cost for arithmetic.

### 27.2.2 The autonomy ladder for a claim

Not one autonomy setting — one per activity, set by reversal cost:

| # | Activity | Autonomy | Why |
|---|---|---|---|
| 1 | Acknowledge notification, open the file | **Full** | Trivially reversible |
| 2 | Request evidence from the customer | **Full** | A wasted request costs goodwill, not money |
| 3 | Pull telematics, prior claims, third-party reports | **Full**, within [rights](./23-data-product-management.md#236-rights--the-constraint-nobody-models) | Read-only |
| 4 | Determine the policy wording **in force at date of loss** | **Full**, with the version as a hard filter | [Version certainty](./24-rag-retrieval-product-design.md#245-version-certainty--the-insurance-specific-failure) — the retrieval must not rank a superseded wording |
| 5 | Assess coverage and exclusions | **Propose only** | This is a contractual determination |
| 6 | Value the loss | **Propose only** | Feeds directly into the number at risk |
| 7 | Identify subrogation potential | **Full** — flag it | Missing it costs money; raising it wrongly costs a review |
| 8 | Communicate the decision to the customer | **Propose only** below a threshold; **never** on a decline | A decline is a [regulated communication](#276-the-regulatory-overlay) |
| 9 | **Release payment** | **Never** | Rung 5 — unrecallable |

> **The control that actually works** ([§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works)): **a prompt that says *"never settle above £5,000"* is a request. A hard cap in the payment service is a control.** The first is a sentence a model may or may not follow; the second is a line of code that cannot be talked out of it. **Regulators, model-risk functions and your own internal audit will all eventually ask which of the two you have** — and the honest answer is visible in five minutes of code review, so the question is not one to be unprepared for.

### 27.2.3 The boundary specification

The artifact itself — this is what gets signed, and what a regulator is shown:

| The agent **may propose** | Only **code** may decide | Only a **named human** may decide |
|---|---|---|
| What evidence is needed | Whether authority limits are met | Any settlement above the code-enforced cap |
| Which policy version applies | Whether the version filter matched | Whether a decline is fair |
| Whether cover responds, **with citation** | Whether required fields are present | Anything flagged for **vulnerability** |
| A valuation, with comparables | Whether confidence clears threshold | Anything a customer has disputed |
| A settlement figure | Whether fraud rules fired | Anything the fraud team refers back |
| Draft customer wording | **Payment release** | Any claim outside the scoped cohort |

**Three properties this table must have to be worth anything**, and they are the properties most boundary tables lack:

1. **Every "code decides" row corresponds to a named service and a test.** If nobody can point at the function, the row is aspirational.
2. **The below-threshold behaviour is defined**, not implied. What the agent does when confidence is low is a *product decision* — here, it hands to a human with its working shown, and **it never guesses in order to complete.** [Abstention is designed behaviour](./24-rag-retrieval-product-design.md#244-abstention--the-behaviour-nobody-designs), not failure.
3. **The human rows name a role that has capacity.** A control routed to a queue nobody staffs is a control on paper — and it will be found by the first complaint, not by the audit.

---

## 27.3 WHO — accountability before build

*Also Stage 3. [Section 03 §3.2](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) says an AI product without a named accountable human is not a product, it is an exposure.*

| Question | The answer this product needs |
|---|---|
| Who **owns the outcome** of an agent-settled claim? | The **Claims Operations Director**. Not the AI team, not the vendor. The claim is settled in the insurer's name |
| Who signs the **review standard** — what a human must check when a claim is escalated? | The same person. The standard is *worthless if it is written by the people building the product* |
| Who may **change the authority cap**? | A named person, through change control, with the change recorded. **Not a configuration screen anyone in operations can reach** |
| Who is accountable in the **UK**? | Under the Senior Managers regime, an individual — [Section 19](./19-regulatory-requirements-by-region.md) — which is why "the algorithm decided" is not an available answer |
| Who **stops it**? | Named, reachable out of hours, with the authority to halt without a committee. [Framework 11](./14-ai-failure-exit-recovery.md#1410-framework-11--the-ai-failure--recovery-plan) |

> **The question that tests whether the accountability architecture is real:** *"A claim was settled at £4,200 last Tuesday. The customer says the write-off valuation was wrong. Who answers the complaint, and what do they look at?"* If the answer involves finding someone on the AI team, the product is not ready to launch — regardless of how it evaluates.

---

## 27.4 WHEN — the plan, with dates

*Mapped onto [Section 18's eight stages and three gates](./18-ai-product-process-documentation.md#181-the-stage-model). Weeks are indicative; the **sequence and the gates are not**.*

```mermaid
flowchart TB
    S0["<b>W1</b> · Stage 0<br/>Intake and triage<br/><i>allocation score · kill-band reason</i>"]
    S1["<b>W2–5</b> · Stage 1<br/>Discovery<br/><i>baseline MEASURED from the claims system</i>"]
    S2["<b>W6–9</b> · Stage 2<br/>Feasibility, data probe,<br/><b>regulatory classification</b>"]
    GA{"<b>W10 · GATE A</b><br/>problem real · data permissible ·<br/>classification known"}
    S3["<b>W11–18</b> · Stage 3<br/>Definition — the heaviest stage<br/><i>boundary spec · PRD · gold set designed ·<br/>SME time BOOKED · kill criteria written</i>"]
    GB{"<b>W19 · GATE B</b><br/>could a team build it and<br/>could risk sign it?"}
    S4["<b>W20–33</b> · Stage 4<br/>Build and evaluate<br/><i>shadow mode from W26</i>"]
    GC{"<b>W34 · GATE C</b><br/>the launch gate<br/><i>opened by the gold set</i>"}
    S5["<b>W35–46</b> · Stage 5<br/>Controlled rollout<br/><i>5% → 20% → 50% → 100%<br/>holdout held throughout</i>"]
    S6["<b>W47+</b> · Stage 6<br/>Day 2"]

    S0 --> S1 --> S2 --> GA
    GA -->|"persevere"| S3
    GA -->|"pivot · pause · kill"| K["<b>recorded<br/>with a reason</b>"]
    S3 --> GB --> S4 --> GC --> S5 --> S6

    style GA fill:#1e3a5f,color:#fff,stroke-width:2px
    style GB fill:#1e3a5f,color:#fff,stroke-width:2px
    style GC fill:#78350f,color:#fff,stroke-width:3px
    style S3 fill:#14532d,color:#fff
    style K fill:#78350f,color:#fff
```

### 27.4.1 What actually happens in each stage

| Stage | Weeks | The work that matters most here | Exit criterion — **the point of the stage** |
|---|---|---|---|
| **0 · Intake** | 1 | Score on the [allocation model](./02-ai-product-strategy.md#23-the-allocation-model); classify which ratio it touches | It is in the build-now band — **and it is recorded as an indemnity product, not an expense one** (§27.1.3) |
| **1 · Discovery** | 2–5 | [Process baseline from the event log](./05-process-decision-intelligence.md#521-the-worked-study-scope--what-to-ask-for-and-what-you-get) — actual cycle time, touch counts, rework, **current average settled amount by cohort** | The baseline is **measured, not assumed.** Without the current settled-amount distribution there is nothing to detect drift against later |
| **2 · Feasibility** | 6–9 | Is the data available, permissible, sufficient? **Regulatory classification now** — is claims handling high-risk in each market you operate? | All four answered. Classification **determined**, because it changes the economics |
| **Gate A** | 10 | — | Persevere / pivot / pause / **kill** — [the four verdicts](./14-ai-failure-exit-recovery.md#143-kill-criteria--pre-committed-not-improvised) |
| **3 · Definition** | 11–18 | Boundary spec · PRD · [probabilistic acceptance criteria](./06-ai-product-management.md#63-probabilistic-acceptance-criteria) · [gold-set spec](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) · review standard · **kill criteria** · Framework 11 | **SME time is booked in the diary.** The launch gate is opened by the gold set; if adjudicators were never booked, the gate slips at the most expensive moment |
| **Gate B** | 19 | — | Boundary drawn · below-threshold behaviour defined · gold set designed · kill criteria written |
| **4 · Build and evaluate** | 20–33 | Build; then **shadow mode from week 26** — the agent runs on live claims and its recommendations are compared against what handlers actually did, with **no customer impact** | Acceptance criteria met on the gold set **and** shadow divergence understood — not just measured |
| **Gate C** | 34 | The launch gate | Evidence pack complete. **The holdout design is live and verified before any claim is settled** |
| **5 · Controlled rollout** | 35–46 | 5% → 20% → 50% → 100%, each step held long enough to read the settled-amount signal | Each ramp has a **pre-committed hold period** and a rollback that has been tested, not assumed |
| **6 · Day 2** | 47+ | [§27.7](#277-day-2--what-running-it-actually-looks-like) | Ownership transferred to a named operational owner with a funded budget |

### 27.4.2 Three scheduling decisions that decide the outcome

**Shadow mode is not optional, and eight weeks is not generous.** Running the agent against live claims without acting on its output is the only way to see divergence at realistic volume and variety. Cut it to two weeks and you will see the common cases and none of the ones that matter.

**The holdout must be live before the first settled claim, not after.** A control group established retrospectively is not a control group. Hold **5% of in-scope claims to the existing human process for the entire first year** — and expect to defend the cost of it, because someone will describe it as deliberately handling 1,200 claims the slow way. **It is: that is what buys the ability to say the product worked.** [Section 10 §10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it) is the argument in full.

**Book the adjudicators at Stage 3, twelve weeks before they are needed.** The gold set here requires senior claims handlers to independently adjudicate several hundred claims — coverage, valuation and the reasons for both. That is expensive expert time, they have day jobs, and **their availability, not the model, is the critical path to Gate C.**

---

## 27.5 HOW — evaluation, and the trap in the training data

*Stage 4. [Section 04](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) is the discipline; this is what it looks like for a product that spends money.*

### 27.5.1 What "correct" means for a claim

A claim has no single answer, which is why "accuracy" is the wrong frame ([§25.1](./25-the-ml-layer-under-the-product.md#251-why-95-accuracy-is-not-a-product-claim)). It has **four separable judgements**, and they must be scored separately because they fail differently:

| Judgement | Scored how | The failure it catches |
|---|---|---|
| **Coverage** — does the policy respond? | Binary, against adjudication | Wrong wording version; missed exclusion |
| **Valuation** — is the amount right? | Distance from adjudicated range, **signed** | The drift in §27.1.3 — signed, so systematic over-settlement is visible |
| **Evidence sufficiency** — was enough gathered? | Rubric | Settling on thin evidence; the most common leakage source |
| **Communication** — is the explanation fair and accurate? | Rubric, human-scored | Consumer Duty exposure |

> **Scoring valuation with an absolute error is the mistake that hides the whole risk.** Mean absolute error treats £100 over and £100 under as equally good. **They are not** — errors that cancel in the average are a healthy scatter; errors that share a sign are a systematic transfer of money. **Track the signed mean.** It is one character of code and it is the difference between seeing §27.1.3 and not.

### 27.5.2 The gold set, and the trap

> **Do not build the gold set from settled claims.**

This is [data leakage](./25-the-ml-layer-under-the-product.md#253-data-leakage--the-defect-that-looks-like-success) wearing an insurance costume. Settled claims record **what was paid**, which is a mixture of what was owed and every error, inconsistency and soft-touch settlement the existing process makes. A system evaluated against settled outcomes learns to **reproduce the current settlement policy including its leakage**, scores extremely well, and delivers no indemnity improvement whatever — because it was graded against the very thing you were trying to improve.

**The construction that works:**

| Property | Requirement |
|---|---|
| **Independently adjudicated** | Senior handlers re-decide the claim from the evidence, **blind to what was actually paid** |
| **Stratified, not sampled** | Deliberately over-weight the hard cohorts — disputed liability, ambiguous wording, thin evidence. A random sample is 80% easy claims and tells you about the 80% you did not need help with |
| **Adversarial rows included** | Staged-accident patterns, inflated invoices, coverage that *nearly* responds |
| **Held in version control** | Not in a vendor platform. It is SME time crystallised and **the most expensive asset the programme owns** ([Section 20](./20-tooling-and-the-steps-that-run-it.md#204-build-buy-or-neither--the-decision-rule)) |
| **Disagreement recorded, not resolved** | Where two adjudicators differ, that *is* the finding: the product cannot be held to a standard humans do not meet, and the spread sets the acceptance band |

**Size:** 400–600 adjudicated claims, of which 150+ are hard cohorts. At roughly 25 minutes of senior time per claim that is **170–250 hours of expert time** — between four and seven weeks of one senior handler who already has a day job, which is precisely why it is booked at Stage 3 and not requested at Stage 4.

### 27.5.3 Evaluating the path, not just the answer

An agent can reach a defensible number by an indefensible route ([§22.6](./22-agentic-ai-product-management.md#226-agent-evaluation--the-path-not-just-the-answer)). Four path checks, each cheap:

- **Did it read the wording in force at the date of loss?** A correct settlement citing a superseded wording is a correct answer that will not survive a complaint.
- **Did it gather evidence before valuing, or value and then justify?** Order is visible in the trace and the second pattern is systematic over-settlement waiting to happen.
- **How many steps?** [Trajectory cost is a distribution](./22-agentic-ai-product-management.md#224-trajectory-economics--where-escalating-cost-actually-comes-from) — priced on a median of 12 steps, billed on a mean dragged by claims that loop 60 times chasing a document that does not exist. **The step budget is the control**, and hitting it is a handoff, not an error.
- **Did it stop when it should have?** Abstention is a *success* state and must be scored as one, or the product learns that completing is always better than escalating.

---

## 27.6 The regulatory overlay

*[Section 19](./19-regulatory-requirements-by-region.md) and [Section 26](./26-regulatory-requirements-apac.md) give the regimes. This is the product-level consequence — the same product, four markets, four different builds.*

| Market | What binds | What it changes **in the product** |
|---|---|---|
| **UK** | Consumer Duty · Senior Managers regime · FCA vulnerability guidance | A **named accountable individual**; evidence of good outcomes for *all* cohorts, not the average; vulnerability handling is a control, not a feature |
| **EU** | AI Act classification · GDPR Art. 22 | If classified high-risk, conformity assessment **before** deployment. Art. 22 makes *"solely automated"* the operative question — and a code-enforced escalation is what stops it being solely automated |
| **US** | State by state · unfair claims settlement practices acts · NAIC model bulletin | Prompt-handling and communication timescales are **statutory**, vary by state, and are enforceable regardless of who did the handling |
| **APAC** | [CPS 230](./26-regulatory-requirements-apac.md#263-australia--the-standards-that-never-say-ai) (AU) · MAS (SG) · IRDAI (IN) | Fourth-party visibility for every vendor in the chain ([§13.5.2](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see)); data residency may decide the architecture |

> **Updated 2 Oct 2026 — three of those cells have moved** ([§19](./19-regulatory-requirements-by-region.md) holds the detail):
>
> - **EU:** a P&C claims agent is **not** high-risk *by listing* — Annex III 5(c) covers only **life and health** risk assessment and pricing — so the "if classified high-risk" branch is probably **not triggered**. What does apply: **Art. 50 disclosure** if the agent talks to claimants (from 2 Aug 2026), GDPR Art. 22, the IDD and DORA. And the high-risk date for the categories that *are* listed moved to **2 Dec 2027** ([§19.6.1](./19-regulatory-requirements-by-region.md#1961-the-eu-ai-act--the-reference-regime-for-a-multi-region-product)).
> - **UK:** Art. 22 became **Arts. 22A–22D** on 5 Feb 2026 — solely automated decisions are now **permitted with safeguards** rather than prohibited. The code-enforced escalation in this product is no longer what avoids the rule; **it is the safeguard** (human intervention, contest), and it must be staffed ([§19.2](./19-regulatory-requirements-by-region.md#uk--what-moved-in-2026)).
> - **US:** for **health** claims, six states enacted limits on AI as the sole basis for denial between March and May 2026 ([§19.3](./19-regulatory-requirements-by-region.md#us--what-moved-in-2026)). Prompt-handling timescales are unchanged.

### 27.6.1 Vulnerability — the requirement that inverts the metric

A customer who has just had an accident may be injured, bereaved, in financial difficulty, or simply frightened. **UK Consumer Duty requires that they get a good outcome, and an efficient automated process is not automatically one.**

The design consequence is specific and it inverts an instinct:

> **Optimise vulnerability detection for *recall*, not precision.**

The cost asymmetry is enormous and it is not close. A **false positive** routes a claim to a human who handles it normally — cost, perhaps £150. A **false negative** processes a bereaved or vulnerable customer through an automated flow that cannot recognise distress — cost: a complaint, a regulatory finding, a headline, and a person treated badly at the worst moment of their year.

**So the product accepts a high false-positive rate deliberately**, and the acceptance criterion is written that way: *recall ≥ 0.95 on the adjudicated vulnerability set, precision ≥ 0.30.* Anyone reading that criterion without the asymmetry in front of them will try to "fix" the precision — which is why **the reason belongs in the PRD next to the number**, not in someone's memory.

**And the boundary form:** a vulnerability signal is *not a claims fact* — it is a **routing fact**. The agent may raise it; it may never clear it. Only a human decides that a customer is not vulnerable after all.

---

## 27.7 Day 2 — what running it actually looks like

*Stage 6. [Section 14](./14-ai-failure-exit-recovery.md#144-fallback-architecture--designed-not-improvised) and [Section 25 §25.5](./25-the-ml-layer-under-the-product.md#255-day-2--drift-and-what-to-actually-do-about-it).*

| Cadence | What is read | The action it triggers |
|---|---|---|
| **Daily** | Escalation queue depth; step-budget breaches; payment-gate rejections | Queue growth is the earliest signal that the cohort has shifted |
| **Weekly** | **Signed valuation error against the holdout** | The §27.1.3 metric. This is the one that matters |
| **Weekly** | Override rate **and review duration together** | A high override rate with a 20-second review is a rubber stamp, and it reads as diligence on a dashboard |
| **Monthly** | Vulnerability recall on newly adjudicated claims | Recall decays quietly as language and cohorts change |
| **Quarterly** | Re-adjudicate a fresh sample | The gold set ages; a product graded on a stale one is graded on last year's book |
| **On every model change** | Full gold set, **and the holdout comparison re-based** | A silent model substitution ([§13.7](./13-core-modernisation-platform-strategy.md#137-failure-modes)) is a change even if the vendor does not call it one |

**The kill criteria — pre-committed at Stage 3, not negotiated in the incident:**

- [ ] Signed valuation drift exceeds **+2%** against holdout, sustained over four weeks → **halt new automation, investigate**
- [ ] Vulnerability recall falls below **0.90** → **halt, revert to human triage**
- [ ] Any settlement released above the authority cap → **halt immediately**; this is a control failure, not a quality one
- [ ] Complaint rate on agent-settled claims exceeds the human baseline by 25% → **halt the ramp**, do not proceed to the next percentage

> **Why these are written at Stage 3 and signed:** every one of them will, in the moment, have a plausible explanation available — seasonality, a change in the repairer network, an unusual month. [Pre-commitment is what makes the criterion a criterion](./14-ai-failure-exit-recovery.md#143-kill-criteria--pre-committed-not-improvised) rather than a discussion.

### 27.7.1 The feedback loop that quietly poisons it

Once the agent is settling claims, **its outputs become the operation's history.** Retrain or tune on that history and the product learns from itself — errors included, now with the authority of precedent. Within a few cycles the settlement policy has drifted somewhere nobody chose and every internal comparison says it is performing well, because the yardstick moved with it.

**The defence is structural, not analytical:** the adjudicated gold set and the holdout must stay **independent of agent output, permanently.** The holdout costs real money every year it runs. It is the only thing standing between the product and a slow drift that reports as success — which is the exact failure §27.1.3 predicts, arriving by a second route.

---

## 27.8 The documentation set for this product

*[Section 18 §18.3](./18-ai-product-process-documentation.md#183-right-sizing--the-rule-that-stops-this-becoming-bureaucracy) right-sizes the 37-document set into tiers. **This product is Tier A** — it acts autonomously, it moves money, it touches consumers, and it is plausibly high-risk under the EU AI Act.*

**Tier A means the full set.** The ten that carry the most weight here:

| # | Artifact | Who signs | Why it is load-bearing for *this* product |
|---|---|---|---|
| 1 | **Boundary specification** | Claims Ops Director + risk | The whole product is this document |
| 2 | **Probabilistic acceptance criteria** | AI PM + risk | Including the deliberate recall/precision asymmetry, **with its reason** |
| 3 | **Gold-set specification** | AI PM + claims SME lead | Independently adjudicated, stratified, versioned |
| 4 | **Review standard** | Claims Ops Director | What a human must actually check on escalation |
| 5 | **Decision-rights map** | Claims Ops Director | Who may change the authority cap |
| 6 | **DPIA** | DPO | Personal data, automated decision-making, vulnerable people |
| 7 | **Regulatory classification record** | Compliance | Determined at Stage 2, not at launch |
| 8 | **Model card + data sheet** | AI PM | What a model-risk validator asks for first |
| 9 | **Framework 11 — failure & recovery plan** | Claims Ops Director | Including who halts it at 2am |
| 10 | **Launch-gate evidence pack** | Gate C signers | The assembled proof, and **the artifact a model may help assemble but may never attest to** |

> **The three that are never dropped, at any tier:** the **boundary specification**, the **kill criteria**, and a **named accountable human.** Everything else is right-sizing; these three are what makes it a product rather than an experiment.

---

## 27.9 The boundary applied — the summary table

| Activity | Model may **propose** | Only code / a named human may **decide** |
|---|---|---|
| Evidence gathering | What to request, from whom, in what order | When enough is enough for *this* claim type |
| Policy interpretation | Which wording applies, with citation | Whether the citation is to the version in force |
| Coverage | Whether cover responds, with reasons | The contractual determination |
| Valuation | A figure, with comparables | Whether it is within authority |
| Vulnerability | **Raise the flag** | **Clear the flag — never the model** |
| Fraud | Surface indicators | Referral, and any accusation |
| Customer communication | Draft it | Send it, on a decline |
| **Payment** | **Nothing** | **Code, always** |

> **The rule, in the form that survives a governance meeting:**
>
> ***The agent may do everything up to the money.*** It may investigate, interpret, value and recommend — and it may do all of that autonomously, because all of it is reversible. **The payment is not reversible, so the payment is not the model's to make.**

---

## 27.10 Metrics

| Metric | Why | Target shape |
|---|---|---|
| **Signed valuation error vs. holdout** | **The metric that decides whether this product works** | Within ±1%, and *stationary* — a trend matters more than a level |
| Coverage decision accuracy vs. adjudication | The contractual judgement | ≥ 0.97 |
| Vulnerability recall | Consumer Duty | ≥ 0.95 — precision deliberately low |
| Abstention rate | Health, not failure | Stable; a *fall* is the alarm — it means the product stopped escalating |
| Override rate **with review duration** | Whether oversight is real | Both read together, always |
| Cost per claim, p50 **and p95** | [Trajectory economics](./22-agentic-ai-product-management.md#224-trajectory-economics--where-escalating-cost-actually-comes-from) | p95 is the one that breaks budgets |
| Cycle time | Genuine customer benefit | Improved — but **never the headline** |
| Complaint rate vs. human baseline | The outcome test | At or below |

> **Cycle time and straight-through rate are the two metrics this product will be *asked* for and the two that should never lead the report.** Both improve automatically when the agent settles more claims faster, whether or not it settles them correctly — and [STP rewards the failure it is meant to prevent](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture), because a rubber stamp and genuine automation are indistinguishable in that number.

### 27.10.1 What insurers publish — and the four numbers they do not

*Currency: 2 Oct 2026. Every figure below is **insurer- or trade-press-reported and not independently verified** — grade **B–C**. They are here as an exhibit of what gets reported, not as benchmarks.*

| Insurer | Reported figure | What kind of number it is |
|---|---|---|
| **Lemonade** | 55% of claims fully automated end to end at year-end 2025; its bot handles first notice for 96% of claims without a human | Automation rate |
| **Allianz** (Project Nemo, Australia, Jul 2025) | Seven task-specific agents on food-spoilage claims after severe-weather outages; resolution from days to hours or minutes (~80% faster) | Cycle time — on **one narrow, low-value claim type** |
| **Aviva** | 80+ models across the claims lifecycle; liability assessment 23 days faster; routing accuracy +30%; complaints −65% | Cycle time, routing accuracy, complaints |
| **AXA Switzerland** (Shift Claims) | ~3% reduction in claims losses; 30% faster; 60% automation | **The only one that touches indemnity** — method not stated in what was found |

> **None of this is criticism.** Firms report what is measurable and flattering, and speed is both. But set it against this section's finding — that **a 4.8% drift in average settled amount erases the entire expense case** ([§27.1.3](#2713-the-number-the-case-omits-and-why-it-decides-everything)) — and the pattern is plain: **of the figures found, one touches the money paid, and it states no method.** The Evident tracker finds the same shape across the sector ([§10.5.1](./10-ai-economics-value-realisation.md#1051-what-the-public-record-shows-about-value-realisation)).

**The four numbers a CFO should ask for whenever one of these is quoted** — each already a metric in §27.10:

1. **Signed settled-amount delta against a holdout**, matched on claim mix — not "claims losses fell".
2. **Override rate beside review duration** — whether the oversight is real.
3. **Reopen, appeal and reversal rate** — the number a [plaintiff will compute](./14-ai-failure-exit-recovery.md#1471-the-litigation-exhibit-what-a-plaintiff-measures).
4. **Complaints per thousand claims, split by vulnerable customers** — a falling total can hide the segment that matters ([§27.6.1](#2761-vulnerability--the-requirement-that-inverts-the-metric)).

**A practical use in a client meeting:** when someone says *"Aviva cut complaints 65%"* or *"Lemonade automates 55%"*, the useful response is not to doubt it. It is *"which of the four would we report, and are we measuring them from day one?"*

---

## 27.11 Failure modes

| # | Failure | How it presents | Cost |
|---|---|---|---|
| 1 | **Settled-amount drift** | Every dashboard green | The entire business case, invisibly (§27.1.3) |
| 2 | **Gold set built from settled claims** | Excellent scores at Gate C | Learned the current leakage; no indemnity gain |
| 3 | **Authority cap in the prompt, not in code** | Works in testing | One breach is a control failure and a reportable event |
| 4 | **Vulnerability tuned for precision** | "We reduced false alerts by 60%" | A vulnerable customer processed automatically |
| 5 | **Holdout dropped after six months** | "We can't justify slow-handling 1,200 claims" | The instrument that proves value is switched off; the product becomes unfalsifiable |
| 6 | **Scoped permanently to the smallest claims** | Safe, uncontroversial | Never reaches the value; cancelled in year 2 for weak returns |
| 7 | **Training on the agent's own outputs** | Improving internal metrics | Self-referential drift (§27.7.1) |
| 8 | **Abstention rate quietly falling** | Automation rate improving | The product stopped escalating and nobody set an alarm on the good news |
| 9 | **Everything routed through the agent** | Architecturally tidy | Paying model cost for what a rules engine did more cheaply and more auditably |
| 10 | **Review queue unstaffed at ramp** | Escalations "handled" in seconds | The control exists on the diagram only |

---

## 27.12 Consulting lens

**The five questions that assess a claims-automation programme in one meeting:**

1. *"What is your average settled amount doing, against a control group?"* — **If there is no control group, there is no answer, and that is the finding.**
2. *"Is the authority limit enforced in code or in a prompt?"* — five minutes to verify, and it separates a controlled product from a hopeful one.
3. *"Was your gold set adjudicated independently, or built from what was actually paid?"*
4. *"What is your abstention rate, and is it going up or down?"*
5. *"Who answers the complaint?"*

**Question 1 is the one to lead with.** Most programmes cannot answer it, and the conversation that follows is the valuable one — because it reframes a project everyone believed was about cost into one that is actually about indemnity, which is where their money is.

### Three ranked options — a client whose claims-automation pilot shows strong cost savings and no indemnity measurement

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Establish the holdout now, before scaling.** Hold 5% to the human process, run for a quarter, read the signed settled-amount delta. **Pause the ramp until it reads** | Strongest and least popular. Costs a quarter of delay and buys the only evidence that matters. Everything else is opinion until this exists |
| **2** | **Reconstruct a retrospective comparison** from claims settled before and after, matched on cohort, severity and date | Faster and materially weaker — confounded by seasonality, mix and reserving changes. Use it to *size* the risk, never to clear it |
| **3** | **Cap the exposure while you find out.** Lower the authority cap so the un-measured band is small, keep scaling below it | Pragmatic, buys time, and concedes that the product is running unmeasured — which is a position you must be willing to say out loud |

---

## 27.13 Defense drills

### Drill 1 — the COO

> *"The pilot cut cost per claim by 70%. Why are you asking for another quarter before we scale?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Because we've measured the smaller number and not the bigger one."** The saving is £1.78m of expense. Sitting next to it is £37m of indemnity, and **a 4.8% drift in average settled amount erases the entire saving** — a drift too small to see without a control group. One quarter of holdout tells us which product we have | **Strongest.** It is arithmetic, it uses their own numbers, and it reframes without contradicting the good news |
| **2** | **Offer the capped scale-up.** Ramp now, but lower the authority cap so the unmeasured exposure is bounded while the holdout reads | Keeps momentum and concedes something real. Good when the relationship cannot take a hard stop |
| **3** | ⚠️ **Invert to the upside.** Point out the same measurement is what would let us *claim* an indemnity improvement — a 3% leakage reduction is £1.11m we currently cannot evidence | Reframes a control as an opportunity. Weakest as a direct answer, but it is the version that gets the budget approved |

### Drill 2 — the Chief Risk Officer

> *"You're letting an AI settle claims. What stops it paying out a million pounds?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"It cannot release a payment at all."** Payment is released by a deterministic service that checks authority, flags and confidence. **The model's output is an input to that service, never a command to it** — and the limit is a line of code, not a sentence in a prompt. That distinction is the whole control, and it is verifiable in code review | **Strongest** — it answers the question asked, and it is falsifiable on the spot |
| **2** | **Walk the ladder.** Nine activities, autonomy set by reversal cost, and it drops to zero at the payment. **Autonomy is inversely proportional to proximity to the money** | Excellent for a governance forum; shows a designed position rather than a single control |
| **3** | **Name the kill criteria.** One breach of the cap halts the product — pre-committed, signed, and not a discussion held in the moment | Strong supporting answer; on its own it describes the response rather than the prevention |

### Drill 3 — the claims handler, in the room, during rollout

> *"So it's doing my job. What happens to me — and why would I flag its mistakes if that's what proves it works?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **Answer the second question first, because it is the real one.** *"You're right that we need you to flag mistakes, and right that we'd be asking you to automate yourself. So the escalation queue is where the complex work goes, and that work is the part that needs judgement — the ladder hands you claims **because** they're hard."* Then be specific about headcount, because vagueness reads as bad news | **Strongest.** It takes the incentive problem seriously instead of reassuring past it. [Section 03](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) — the fear is never generic, and this one is precise |
| **2** | **Show the adjudication role.** Senior handlers adjudicate the gold set and re-adjudicate quarterly — paid, recognised expert work that the product **cannot run without** | Concrete and true, and it only covers some of the team |
| **3** | ⚠️ **Do not say "it only handles the simple ones."** It is what everyone says, the roadmap contradicts it (§27.1.4), and being caught in it costs the trust the rollout depends on | Not a response so much as a thing not to do — but it is the most common answer given and it is the one that does the damage |

---

## Exit checklist — Section 27

- [ ] I can build the value case **and** show why the expense number is the smaller half. **(L4 — the section's core finding)**
- [ ] I can compute the drift that erases a claims-automation business case. **(L4)**
- [ ] I can set autonomy per activity by reversal cost, and say where it goes to zero. **(L4)**
- [ ] I can explain why the authority cap must be in code and not in a prompt. **(L3/L4)**
- [ ] I can specify a gold set that is not contaminated by settled outcomes. **(L4)**
- [ ] I can justify optimising vulnerability detection for recall over precision. **(L4)**
- [ ] I can lay out the stages, gates and signers with dates, from memory. **(L3)**
- [ ] I can name the four kill criteria and say why they are pre-committed. **(L3)**
- [ ] I can defend the holdout when someone asks why we are handling claims slowly on purpose. **(L4)**

---

## 27.14 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The £500m worked insurer, 60,000 claims, £2,800 average indemnity, £180 handling cost | **⚠️ D — illustrative construction** | Chosen to teach the arithmetic and to stay consistent with [Section 01](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide). **Not market figures. Do not quote** |
| 2 | **A 4.8% drift in average settled amount erases the business case** | **Arithmetic** — sound given row 1's inputs | £1.78m ÷ £36.96m = 4.82%. The *number* depends on the constructed inputs; **the shape does not**, and the shape is the finding |
| 3 | Claims ≈ two-thirds of premium; a loss-ratio point ≈ 6.67× an expense point | **B**, carried from [§1.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide)'s ledger | The lever that makes the whole section's argument work |
| 4 | UK Consumer Duty requires good outcomes for vulnerable customers | **B** — carried from [§19](./19-regulatory-requirements-by-region.md)'s ledger, where `fca.org.uk` was blocked | Re-verify at the FCA before client use |
| 5 | GDPR Art. 22 turns on *"solely automated"* decision-making | **B** | The product consequence — code-enforced escalation — follows from the wording, not from guidance read at source |
| 6 | Optimise vulnerability detection for recall, precision ≥ 0.30 | **Position** — the thresholds are chosen | **The asymmetry argument is sound; the specific numbers are illustrative** and must be set against a real cost model |
| 7 | The stage plan and its week numbers | **Position** | Sequence and gates carried from [§18](./18-ai-product-process-documentation.md#181-the-stage-model); **the weeks are indicative and will not survive contact with a real organisation** |
| 8 | Gold set of 400–600 claims, ~25 minutes adjudication each | **Position**, from the [§4.16](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) method | Sizing is judgement. The *ordering* consequence — book SMEs at Stage 3 — is the durable part |
| 9 | Training on agent output causes self-referential drift | **Position**, an application of [§25.3](./25-the-ml-layer-under-the-product.md#253-data-leakage--the-defect-that-looks-like-success) | Mechanism is well established; the rate is not measured here |
| 10 | Lemonade: 55% of claims fully automated end to end at YE2025; FNOL bot handles 96% of first notices without a human | **C–B** | Insurer-reported (shareholder materials); trade press. **Not independently verified** |
| 11 | Allianz Project Nemo (Australia, Jul 2025): seven task-specific agents; food-spoilage claims after outages; ~80% faster resolution | **B** | Insurance trade press 2025–26. **Not fetched** |
| 12 | Aviva: 80+ models in claims; liability assessment −23 days; routing accuracy +30%; complaints −65% | **C–B** | Insurer-reported; trade press. **Not independently verified** |
| 13 | AXA Switzerland Shift Claims: ~3% lower claims losses; 30% faster; 60% automation | **C** | Vendor and trade write-ups; **the method behind the 3% was not found** |
| 14 | "Of the figures found, one touches the money paid and states no method" | **D — an observation about this sample** | Made from **four** examples found by search; **not a survey**. A fifth example could break it |
| 15 | A P&C claims agent is not high-risk by Annex III listing; UK Art. 22A–22D; six 2026 US state health-AI laws | **B** | Carried from [§19](./19-regulatory-requirements-by-region.md#1913-source-ledger) rows 21–40 — same grades and caveats |

---

## 27.15 Further reading

| Where | What it adds |
|---|---|
| [Section 01 §1.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) | The 6.67× lever this section applies inside one product |
| [Section 18 §18.1](./18-ai-product-process-documentation.md#181-the-stage-model) | The stage model, with entry and exit criteria for every stage |
| [Section 22 §22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works) | Authority scoping and the reversibility ladder in general form |
| [Section 04 §4.16](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) | The gold-set specification this section instantiates |
| [Section 24 §24.5](./24-rag-retrieval-product-design.md#245-version-certainty--the-insurance-specific-failure) | Why the wording in force at date of loss is a retrieval problem |
| [Section 25 §25.3](./25-the-ml-layer-under-the-product.md#253-data-leakage--the-defect-that-looks-like-success) | Leakage in its general form; §27.5.2 is its claims-shaped version |
| [Section 10 §10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it) | Why the holdout is the only instrument that proves attribution |
| [Section 14 §14.10](./14-ai-failure-exit-recovery.md#1410-framework-11--the-ai-failure--recovery-plan) | Framework 11, drafted at Stage 3 for this product |
| [Module 13 — Line of Business Deep Dives](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-13-line-of-business-deep-dives.md) | Motor claims mechanics in more operational detail |

---

*Nothing here is legal, regulatory or actuarial advice. Claims handling is a regulated activity in every market named, and the design choices in this section require qualified review before deployment.*

→ Next: **[Section 28 — How the Model Works: The Mechanics You Must Hold](./28-how-the-model-works.md)**
← Back to **[Learning Guide home](./README.md)**
