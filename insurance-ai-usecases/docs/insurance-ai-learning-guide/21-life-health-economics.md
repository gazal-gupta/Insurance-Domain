# Section 21 — Life & Health Economics: Where the Combined Ratio Does Not Apply

**Not in the master roadmap · Written from a gap analysis · Full treatment**

> **Why this section exists, stated honestly.** A search across the guide's 104,000 words for *"life insurance"* and *"health insurance"* returned **zero matches.**
>
> That is not a coverage gap. It is a **correctness** problem. [Section 01](./01-insurance-economics.md) builds the entire economic spine of this guide on **the combined ratio**, and the combined ratio does not govern a life insurer's result. Everything downstream that resolves to *"one point = £5m"* — the [lever comparison](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide), the [metric tree](./01-insurance-economics.md#110-metrics--connecting-ai-output-to-the-combined-ratio), the [worked business case](./10-ai-economics-value-realisation.md#1041-the-worked-business-case--submission-extraction-three-years) — silently assumes general insurance.
>
> **A life or health reader reaches §1.1 and the guide stops being about their industry.** This section is the counterpart that makes the rest of it usable, and §01 now carries a scope note pointing here.
>
> **The stopping condition:** deep enough when you can **take an AI use case, say which margin it moves in a life or health insurer, say which financial statement it appears in and when, and explain why the answer differs from the P&C answer.**

---

## Visual overview — three different economic engines

```mermaid
flowchart TB
    subgraph PC["🏢 P&amp;C / GENERAL — §01"]
        direction TB
        P1["Premium earned"] --> P2["− claims<br/>− expenses"]
        P2 --> P3["<b>COMBINED RATIO</b>"]
        P3 --> P4["Result lands<br/><b>this year</b>"]
    end
    subgraph LI["❤️ LIFE / PROTECTION"]
        direction TB
        L1["Premium, over<br/><b>decades</b>"] --> L2["Profit by source:<br/>mortality · expense ·<br/><b>persistency</b> · spread"]
        L2 --> L3["<b>EMBEDDED VALUE<br/>&amp; CSM</b>"]
        L3 --> L4["Result lands<br/><b>over a decade</b>"]
    end
    subgraph HI["🏥 HEALTH — fully insured, US"]
        direction TB
        H1["Premium, annual"] --> H2["Claims<br/><b>≥ 80% / 85%</b>"]
        H2 --> H3["<b>MEDICAL LOSS RATIO</b><br/><i>a floor, not a target</i>"]
        H3 --> H4["Claims saving below<br/>the floor is <b>rebated</b>"]
    end

    PC --> Q["<b>The question that changes by engine</b><br/>if this AI works, whose number moves,<br/>in which statement, in which year?"]
    LI --> Q
    HI --> Q

    style P3 fill:#1e3a5f,color:#fff
    style L3 fill:#14532d,color:#fff
    style H4 fill:#7f1d1d,color:#fff
    style Q fill:#0f172a,color:#fff,stroke-width:3px
```

> **Read the red box first, because it is the one that reverses a habit.** In P&C, cutting claims is [the 6.67× lever](./01-insurance-economics.md#the-comparison) — the strongest value argument available. In US fully-insured health, **cutting claims below the MLR floor is rebated back to customers and never becomes margin.** The same AI capability, pitched identically, is worth a great deal in one engine and nothing in the other. [§21.4](#214-health--and-the-mlr-trap-that-inverts-the-pc-argument) works the arithmetic.

---

## 21.1 Why the combined ratio does not transfer

Four structural differences, each of which breaks something §01 assumes.

| | **P&C** | **Life / protection** | What breaks |
|---|---|---|---|
| **Contract duration** | ~12 months | **Decades** | "This year's result" stops being the unit of account |
| **Where profit is recognised** | In the year earned | **Spread across the contract**, via CSM under IFRS 17 | An AI benefit may not appear in this year's P&L at all |
| **The dominant uncertainty** | Claims frequency and severity **now** | **Assumptions** — mortality, morbidity, lapse, expense inflation — **over decades** | AI that changes an assumption changes the balance sheet, not the P&L |
| **What a customer leaving costs** | One year's premium | **Every future year's margin** | **Persistency becomes a first-class economic lever, with no P&C equivalent** |

**The last row is the one to internalise.** In P&C, a customer who does not renew costs you next year's premium and you compete to win them back. In life, a policyholder who lapses in year three of a thirty-year term policy takes **twenty-seven years of expected margin** with them — and, because of new business strain, you may not yet have recovered what it cost to acquire them.

### New business strain — the thing that surprises everyone from P&C

Writing a life policy **loses money on day one.** Commission, underwriting and set-up costs are incurred immediately; the margin that repays them arrives over years.

```mermaid
flowchart LR
    A["<b>Year 0</b><br/>commission ·<br/>underwriting ·<br/>set-up"] -->|"<b>negative</b>"| B["<b>Years 1–4</b><br/>margin accrues,<br/>strain repaid"]
    B --> C["<b>Year 5+</b><br/><b>profit</b>"]
    B -.->|"lapse here"| D["<b>Loss crystallises</b><br/>acquisition cost<br/><b>never recovered</b>"]

    style A fill:#7f1d1d,color:#fff
    style C fill:#14532d,color:#fff
    style D fill:#7f1d1d,color:#fff
```

> **The strategic consequence for an AI product manager: in life, early-duration lapse is not a retention metric. It is a loss event.** A model that improves persistency in years 1–4 is preventing crystallised losses, which is a materially stronger argument than "improving retention" — and it is the argument a life CFO will recognise immediately.

---

## 21.2 The life identity — profit by source

P&C has one identity. **Life has a decomposition**, and it is the thing to learn in its place:

```text
        Expected claims  − actual claims        → MORTALITY / MORBIDITY MARGIN
      + Expense allowance − actual expenses      → EXPENSE MARGIN
      + Expected lapses  − actual lapses         → PERSISTENCY / LAPSE MARGIN
      + Investment return − guaranteed/credited  → INVESTMENT SPREAD
      ──────────────────────────────────────────
      = Operating profit from the in-force book
      + Value of new business written             → NEW BUSINESS CONTRIBUTION
```

**This is called *profit by source* or *analysis of surplus*, and it is the single most useful thing to be fluent in.** Every AI use case in life maps to exactly one of those four margins, and naming which one is the equivalent of §01's "which ratio does this touch?"

### The worked example used throughout this section

**A £3bn in-force UK protection and savings insurer.** Every figure below refers back to it.

| Line | Value |
|---|---:|
| In-force annual premium | **£600m** |
| New business APE *(annual premium equivalent)* | £120m |
| New business margin | 4% |
| **Value of new business** | **£4.8m** |
| Annual lapse rate | **8.0%** |
| Average remaining term on the book | ~9 years |
| Average profit margin on premium | 12% |

**Profit by source for the year:**

| Source | Expected | Actual | Margin |
|---|---:|---:|---:|
| Mortality / morbidity | £250m claims | £235m | **+£15m** |
| Expenses | £70m allowance | £78m | **−£8m** |
| Persistency | 8.0% lapse | 8.0% | **£0m** |
| Investment spread | — | — | **+£6m** |
| **Operating profit, in-force** | | | **+£13m** |
| Value of new business | | | **+£4.8m** |

> **Two things to notice, and both change how you pitch.** First, **the expense margin is negative** — this insurer is spending more to run the book than it priced for, which is extremely common and makes administrative AI an *unusually* easy sell in life. Second, **the persistency margin is zero because experience matched assumption** — which means it is invisible in the accounts precisely when it is behaving as expected, and it is the largest lever on the page.

---

## 21.3 The levers in life — and the one that wins for the wrong reason

*Mirroring [§1.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide), because the comparison is the point.*

### Initiative A — administrative automation

New business processing, servicing correspondence and claims admin. **Saves £4m of the £78m expense base.**

- Lands in the **expense margin**, immediately
- Moves operating profit from £13m to **£17m** — a **31% increase**
- Appears in **this year's P&L**, in full

### Initiative B — lapse prediction and targeted retention

Reduces the annual lapse rate from **8.0% to 7.5%** — half a percentage point.

**Working it through, with assumptions stated:**

| Step | Figure | Assumption |
|---|---:|---|
| Annual premium retained in year 1 | **£3m** | 0.5% of £600m in-force |
| Steady-state increase in the in-force book | **~6.25%** | 0.5 ÷ 8.0 — the book runs off more slowly |
| Additional in-force premium at steady state | **~£37m** | 6.25% of £600m |
| **Recurring profit at steady state** | **~£4.5m p.a.** | at the 12% margin |
| **Value recognised now, in EV/CSM terms** | **~£30–40m** | the discounted margin on retained business |

### The comparison — and why it is not the P&C answer

| | Initiative A · expenses | Initiative B · persistency |
|---|---|---|
| **This year's operating profit** | **+£4m** | **+£0.4m** |
| **Steady-state annual profit** | +£4m | **+£4.5m** |
| **Embedded value / CSM impact** | modest | **+£30–40m** |
| **When the CFO sees it** | **This quarter** | **Immediately in EV — and in ~a decade in operating profit** |

> **The teaching point, and it is the opposite in shape to §01's.** In P&C, the loss-ratio lever beat the expense lever **6.67×** and both landed in the same year, so the ranking was unambiguous. **In life, the two levers are comparable in steady state but land in different financial statements on different timescales.**
>
> **So the ranking is not an economic question. It is a question about which number your CFO is measured on.** An insurer managed on IFRS operating profit will fund Initiative A. One managed on embedded value or new business value will fund Initiative B. **Ask which, before you build the business case** — this is the life-specific version of §01's *"which ratio does this touch?"*, and getting it wrong means a correct analysis presented to the wrong scoreboard.

### The third lever — new business volume and margin

Underwriting acceleration — **fluidless or accelerated underwriting**, deciding more cases without medical evidence — moves two things at once: conversion (fewer applicants abandon a slow process) and acquisition cost.

**On the worked insurer:** a 10% improvement in new business APE is £12m of APE, at 4% margin = **+£0.5m of value of new business**. Modest. But the same capability that accelerates underwriting also **reduces the underwriting expense per policy**, which lands in the expense margin where the money actually is.

> ⚠️ **And accelerated underwriting is the most regulated AI application in life.** Replacing medical evidence with model-inferred risk is exactly the use case US regulators built the [ECDIS and proxy-discrimination rules](./19-regulatory-requirements-by-region.md#the-four-states-that-go-their-own-way) around. Treat it as Tier A under [§18's right-sizing](./18-ai-product-process-documentation.md#183-right-sizing--the-rule-that-stops-this-becoming-bureaucracy) without discussion.

---

## 21.4 Health — and the MLR trap that inverts the P&C argument

**This is the finding in this section most likely to change what someone builds.**

### The arithmetic

Under the ACA, US insurers must spend a minimum share of premium on claims and quality improvement, and **rebate the shortfall if they spend less**:

| Market | Minimum MLR |
|---|---|
| Individual and small group | **80%** |
| Large group | **85%** |

*Rebates are calculated on a **three-year average**, and **self-funded** employer plans — around two-thirds of employer coverage — are **not subject to the rule at all**. (Grade B.)*

### Why this inverts the standard insurance AI pitch

**A worked case. A fully-insured individual-market plan, $1bn premium, currently at an 82% MLR.**

| | Now | After an AI that cuts medical claims 3% |
|---|---:|---:|
| Premium | $1,000m | $1,000m |
| Claims | $820m | **$795m** |
| MLR | **82%** | **79.5%** |
| **Below the 80% floor by** | — | **0.5pp = $5m** |
| **Rebate owed** | $0 | **$5m** |
| **Claims saving retained** | — | **$20m of the $25m** |

Push further — an AI that cuts claims **8%** — and the picture degrades sharply:

| | Result |
|---|---:|
| Claims | $754m → **MLR 75.4%** |
| Below floor by | **4.6pp = $46m** |
| Claims saving | $66m |
| **Rebated** | **$46m** |
| **Retained** | **$20m — the same $20m** |

> **The claims-reduction lever in fully-insured health saturates.** Beyond the point that takes you to the MLR floor, **every additional dollar of claims saving is rebated.** An AI programme pitched on "we will reduce medical spend by 8%" is pitching $66m of value of which **$46m goes back to customers by law.**
>
> **This is not a reason to avoid reducing medical costs** — it is good for members, it is the policy's explicit intent, and it wins on price competitiveness in the following year. **But it is a reason never to put it in the business case as retained margin**, which is exactly how a P&C-trained strategist will write it.

### Where value actually lands in fully-insured health

| Lever | Why it works here |
|---|---|
| **Administrative cost** | It sits in the **15–20% bucket the MLR floor does not touch.** A dollar of admin saved is a dollar of margin, with no rebate mechanic. **The mirror image of P&C** |
| **Quality improvement activities** | QI spend counts in the **MLR numerator** — so AI classified as quality improvement is protected rather than penalised. ⚠️ *What qualifies is a definitional question with real money attached — verify, do not assume* |
| **Fraud, waste and abuse** | Recoveries and prevention, with treatment in the MLR calculation that is worth confirming case by case |
| **Risk adjustment accuracy** | Correct coding and documentation moves revenue, not claims — **outside the MLR mechanic entirely** |
| **Member acquisition and retention** | Volume, not ratio |

> **The one-line reframe for a health client: in P&C you sell claims reduction; in fully-insured health you sell administrative efficiency and revenue accuracy, because those are the parts you are allowed to keep.**

### And check the funding model before any of this

**Self-funded plans are not subject to MLR**, and the payer is the employer, not the insurer. For an administrative-services-only arrangement, **the insurer's economics are a fee, and medical-cost reduction is a competitive differentiator rather than margin** — a third value logic again.

> **So the first question on any US health AI engagement is not "what does it do?" It is "fully insured or self-funded, and which market segment?"** Three answers, three different business cases, from the same capability. **Nobody asks this, and it determines the entire value argument.**

### 21.4.1 US health: the 2026 rules on AI in coverage decisions

*Currency: 2 Oct 2026. Grade **B**; the WISeR scope is explicitly unresolved. Not legal advice.*

Three things changed the US picture this year, and they point the same way.

**1 · CMS-0057-F put clocks and reasons on prior authorisation (from 1 January 2026).** Payers in scope must decide **standard** requests within **7 calendar days** and **expedited** requests within **72 hours**, and **denials must carry a specific, structured reason** — the vague "not medically necessary" no longer suffices. *(Grade B; reported as covering Medicare Advantage, Medicaid, CHIP and ACA exchange plans — **confirm which of your lines are in scope.**)* Two product consequences: the decision clock is a **latency requirement on the human review step**, not only on the model, so an AI triage that saves ten minutes but feeds a queue that misses 72 hours is a net loss; and the structured reason is a **field your system must populate from criteria** — a fluent free-text rationale that does not map to one is a defect.

**2 · CMS launched WISeR,** a model testing technology-assisted prior-authorisation review, from January 2026. *(Grade B on its existence, from Jones Day's note; **its scope was reported inconsistently across the results and is not established here** — verify before relying on it.)*

**3 · The states legislated the boundary.** Between March and May 2026 six states enacted limits on health insurers' use of AI in coverage decisions — **Indiana, Washington, Utah, Alabama, Georgia and Maryland** — with others reported. The shared principle: **AI may assist; it may not be the sole basis for a denial.** Utah additionally requires disclosure that AI is used in prior authorisation, and requires adverse determinations to rest on a clinician's **independent** judgement, *separate from and not dictated by* the AI recommendation. ([§19.3](./19-regulatory-requirements-by-region.md#us--what-moved-in-2026) has the detail and the ledger.)

**What this does to the economics — the §21.4 argument, one step further.** §21.4 showed that in fully-insured health at the MLR floor, a claims saving is **rebated**: a 3% reduction and an 8% reduction retain the same $20m. Now add the other side of the ledger:

| | Upside of denying more | Downside of denying wrongly |
|---|---|---|
| **At or near the MLR floor** | **Capped or rebated** | **Retained in full** — litigation ([§14.7.1](./14-ai-failure-exit-recovery.md#1471-the-litigation-exhibit-what-a-plaintiff-measures)), regulatory action, now statute |

> **The asymmetry argues for one design: assist, do not deny.** *(Argued position — grade D.)* Use AI to **speed approvals, surface missing documentation and prepare the clinician's file**; let clear, low-risk cases through automatically; and keep every *adverse* determination as a clinician's documented, independent decision. That is not a compliance concession — **where the savings are rebated and the risks are not, it is the higher-value design.**

**Four specifics to build in:**

1. **Auto-approve, never auto-deny.** The approval path can be automated at high precision; the denial path cannot be sole-AI in a growing list of states.
2. **Record the clinician's rationale separately from the AI recommendation** — the structure Utah's wording asks for, and the one a discovery order would.
3. **Disclose AI use in prior authorisation** where the state requires it; build the disclosure as a configurable, jurisdictional field ([§32.3](./32-generalization-field-to-product.md#323-real-differences-and-habit-differences--the-inversion-that-kills-platforms): regulatory jurisdiction is a *real* difference, so it is not hard-coded).
4. **Measure approval turnaround and reversal-on-appeal against the human-only baseline** from day one.

---

## 21.5 The timing problem — and how to build a case around it

In P&C, [the earned-premium lag](./01-insurance-economics.md#the-earned-premium-lag--the-timing-trap-in-every-ai-business-case) delays benefits by months. **In life it can be a decade**, which breaks the [three-year business case](./10-ai-economics-value-realisation.md#1041-the-worked-business-case--submission-extraction-three-years) shape §10 uses.

**Three honest ways to handle it, ranked:**

| | Approach | Trade-off |
|---|---|---|
| **1** | **Present the value in the currency the company is managed in** — EV or CSM movement, not P&L. A persistency model creates **£30–40m of value recognised now**, and saying so converts a decade-long payback into an immediate one | **Strongest, and it is not a trick** — it is the correct accounting. Requires you to be fluent enough to be challenged on it |
| **2** | **Split the case**: administrative benefits carry the three-year payback; assumption-improving benefits are stated separately in EV terms | Honest, and it lets a sceptical CFO fund the near-term half first |
| **3** | **Use experience-variance as a leading indicator** — report actual-vs-expected lapse monthly against the model's target segments, and let the evidence accumulate | Slowest, and it is what makes years 2–3 defensible rather than assumed |

> **Whatever you do, do not annualise a decade of value into a three-year case to make the IRR work.** A life actuary will find it in one question, and [§01's four benefit corrections](./01-insurance-economics.md#the-four-corrections-that-make-a-benefit-number-defensible) apply here with more force, not less.

---

## 21.6 Lines of business — what makes a life or health line AI-friendly

| Line | Duration | Dominant margin | AI-friendliness |
|---|---|---|---|
| **Term protection** | 10–40 yrs | Mortality + persistency | **High** — high volume, structured underwriting, clear lapse signal |
| **Critical illness / income protection** | Long | **Morbidity** + claims management | **High** — claims assessment is document-heavy; morbidity is harder to price |
| **Whole of life / with-profits** | Lifetime | Spread + expense | Medium — legacy books, poor data, high admin cost = **admin AI target** |
| **Annuities** | Lifetime | **Longevity** + spread | Low-medium — small numbers of large decisions; longevity moves slowly |
| **Group life & health** | 1–3 yrs | Loss ratio *(closest to P&C)* | **High** — annual repricing means feedback arrives fast |
| **Individual health (US)** | 1 yr | **MLR-constrained** | **High for admin**, constrained for claims |
| **Legacy / closed books** | Run-off | **Expense** | **Very high** — expense is the only lever left, and it is the whole game |

> **Closed books deserve a line of their own.** A closed book has no new business, so **the only lever is expense**, and the systems are the oldest in the estate. That combination — one clear objective, no growth distraction, terrible legacy tooling — makes run-off the **most under-rated AI opportunity in life insurance**, and it is almost never where the AI budget goes.

---

## 21.7 What changes in the product, versus §01

| Section | P&C answer | Life / health answer |
|---|---|---|
| [§1.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) levers | Loss > expense, **6.67×** | **Depends on the scoreboard** — EV vs operating profit |
| [§1.10](./01-insurance-economics.md#110-metrics--connecting-ai-output-to-the-combined-ratio) metric tree | Model metric → combined ratio | Model metric → **the margin in profit-by-source** → EV/CSM |
| [§10](./10-ai-economics-value-realisation.md) business case | 3 years, NPV | **Split**: 3-year for expense; **EV movement** for assumptions |
| [§1.4](./01-insurance-economics.md#14-reserving--and-the-trap-that-catches-ai-programmes) reserving trap | Pattern-break in triangles | **Assumption-change discipline** — see below |
| [§18](./18-ai-product-process-documentation.md) documentation | Same 37 | **Add**: actuarial sign-off on any assumption change |

### The life-specific version of §01's reserving trap

§01 warns that an AI programme changing claims-handling speed **breaks the development pattern** the reserves are projected from. **The life equivalent is subtler and larger.**

If an AI improves persistency, the **lapse assumption** underlying reserves and CSM is now wrong — conservatively wrong, which sounds harmless. But:

- Changing an assumption to recognise the improvement is **an actuarial judgement with an audited process**, not a product decision
- The change **flows into CSM and therefore into reported profit** — potentially materially
- **Doing it too early, on a model's promise rather than on experience, is the failure mode.** Assumptions move on evidence, over a credible period, signed by the actuarial function

> **State this before it is asked: "we are not proposing an assumption change. We are proposing to generate the experience evidence that would eventually support one, and the actuarial function owns that decision."** That single sentence is the difference between a product manager who has understood life insurance and one who has not.

---

## 21.8 The boundary applied to life and health

| Decision | May a model propose? | Who decides |
|---|---|---|
| Mortality / morbidity **assumption change** | ⚠️ May surface evidence | **The actuarial function.** Never the product |
| Accelerated underwriting **accept** | ✅ Within a defined envelope | **Deterministic rules** set the envelope; referral outside it |
| Accelerated underwriting **decline** | ❌ **Never** | **A human underwriter.** A model-driven decline on inferred health data is the highest-risk decision in this section |
| Requesting further medical evidence | ✅ May propose | Rules decide; **the request itself must be explainable** |
| Lapse risk score → retention outreach | ✅ Yes | **A low-blast-radius, high-value use case** — the best entry point in life |
| Claims decision on critical illness | ⚠️ May assemble and summarise evidence | **A claims assessor.** Medical causation is not a model's call |
| **Medical necessity / prior authorisation** | ⚠️ May propose approval only | ⚠️ **Denial must be a clinician.** Automated denial is the most litigated AI decision in US health |
| Risk-adjustment coding | ✅ May propose codes | **Deterministic validation + human audit** — an over-coding model is a fraud exposure |

> **Two asymmetries define this table, and both are sharper than anything in P&C.**
>
> **1 · Accept and decline are not symmetric.** An automated accept that should have been referred costs you a mispriced policy. An automated decline on inferred health information is a **discrimination and conduct exposure**, and it is unwinnable in public. Build the envelope so the model can only ever say yes or *refer*.
>
> **2 · Approval and denial are not symmetric in health.** An AI that approves a prior authorisation faster is uncontroversial and genuinely good for patients. **An AI that denies one is the single most litigated application of AI in insurance.** [Section 07's when-NOT-to-use-AI signals](./07-second-order-effects.md#75-when-not-to-use-ai--a-formal-negative-framework) apply directly, and the defensible design is **AI approves within limits; humans deny, always.**

---

## 21.9 Metrics — connecting AI output to a life or health result

```mermaid
flowchart LR
    M["<b>Model metric</b><br/>lapse AUC ·<br/>extraction accuracy"] --> P["<b>Product metric</b><br/>retained policies ·<br/>cases auto-decided"]
    P --> S["<b>Margin in<br/>profit-by-source</b><br/>persistency · expense ·<br/>morbidity"]
    S --> F["<b>Financial</b><br/>operating profit<br/><b>· EV / CSM ·</b><br/>new business value"]

    style S fill:#14532d,color:#fff
    style F fill:#0f172a,color:#fff
```

| Layer | P&C | **Life / health** | Assumption to mark |
|---|---|---|---|
| Model | AUC, accuracy | Same | — |
| Product | Cases handled | **Policies retained; cases auto-decided** | That retention was *caused*, not correlated |
| **Margin** | Loss / expense ratio | **Which of the four sources** | ⚠️ **Name it explicitly — this is the step that gets skipped** |
| Financial | Combined ratio | **Operating profit *and* EV/CSM** | Which scoreboard the company runs on |
| Health-specific | — | **MLR position vs the floor** | ⚠️ **Whether the saving is retainable at all** |

> **The MLR row is a metric no P&C practitioner would think to track, and in fully-insured health it determines whether the whole business case is real.** Put current MLR and distance-to-floor on the dashboard next to the model metric.

---

## 21.10 Failure modes

| # | Failure | Detection | Cost |
|---|---|---|---|
| 1 | **Combined-ratio thinking applied to a life book** | Someone says "one point of combined ratio" in a life meeting | Immediate credibility loss with the actuarial function |
| 2 | **Claims-reduction value claimed in fully-insured health** | No MLR position in the case | **Value is rebated by law**; the case is overstated by the rebate amount |
| 3 | **Funding model not established** | Nobody asked fully-insured vs self-funded | Three different value logics; probably the wrong one |
| 4 | **Decade-long value annualised into a 3-year case** | IRR looks suspiciously clean | An actuary finds it in one question |
| 5 | **Value presented on the wrong scoreboard** | EV benefits pitched to an operating-profit CFO | Correct analysis, unfunded |
| 6 | **Assumption change proposed by the product team** | A slide showing lapse-assumption uplift | **Crosses the actuarial boundary** — recoverable only slowly |
| 7 | **Early-duration lapse treated as retention, not loss** | Persistency reported as a single blended rate | Understates the value **and** hides where it is concentrated |
| 8 | **Automated decline in accelerated underwriting** | The envelope permits a "no" | **Discrimination and conduct exposure** |
| 9 | **Automated denial in prior authorisation** | Denial path includes a model decision | **The most litigated AI decision in insurance** |
| 10 | **Closed books ignored** | AI roadmap is all new business | The **highest-ratio expense opportunity** left unworked |
| 11 | **Risk-adjustment model optimised for revenue** | Coding uplift is the headline metric | **Over-coding is a fraud exposure**, not an efficiency win |
| 12 | **Group and individual treated as one book** | One business case for both | Different durations, different repricing cycles, different levers |

---

## 21.11 Consulting lens

**Where this converts:** life and health insurers are **behind P&C on AI adoption and know it**, and the advisers in front of them are mostly carrying P&C mental models. Demonstrating in the first meeting that you know the combined ratio does not apply is a fast and cheap differentiator.

**Three ranked options — a life insurer asking "where should we start with AI?"**

| | Option | Trade-off |
|---|---|---|
| **1** | **Establish the scoreboard, then pick the lever.** Ask what the executive team is measured on — operating profit, EV, or new business value — and select against that. Usually lands on **persistency for an EV-managed insurer, expense for an IFRS-managed one** | **Strongest.** It is a twenty-minute conversation that reorders the roadmap, and it is the question nobody asks |
| **2** | **Start with the expense margin, because it is usually negative.** Administrative AI in a book already spending more than it priced for is the easiest business case in insurance — **and in health it is the only unrebatable one** | Fast, defensible, works on any scoreboard. **Under-serves an insurer whose real problem is persistency** |
| **3** | **Lapse prediction as the entry use case.** High value, low blast radius, an outbound retention call is reversible, and it produces **experience evidence** that supports later assumption work | Excellent product choice; **slower to show financial value** unless option 1 established the EV framing first |

> **The line that lands in a life meeting:** *"Most AI advice you have been given was written for general insurance. Your biggest lever is persistency, it does not appear in this year's operating profit, and whether it gets funded depends on whether you are managed on EV or IFRS. Which is it?"*

---

## 21.12 Defense drills

### Drill 1 — the Chief Actuary

> *"Your model says lapses will improve. Are you asking me to change the lapse assumption?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"No — and I would push back if anyone did."** We are proposing to generate experience evidence against a defined cohort. **The assumption moves on your evidence standard, on your timetable, signed by you.** Here is the actual-vs-expected reporting we will produce | **Strongest.** Concedes the boundary completely and correctly, and it is what a chief actuary needs to hear before anything else |
| **2** | **Offer the control group.** *"Hold out a randomised segment so the effect is measurable rather than asserted"* — the [attribution problem](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it) solved properly | Strong, and it makes the eventual assumption change defensible. Costs some benefit in the holdout |
| **3** | **Separate the two numbers explicitly.** Operating benefit now; assumption implications later and not by us | Clean, and slightly weaker — it defers a question worth engaging with |

### Drill 2 — the health plan CFO

> *"Your business case says $66m of medical-cost savings. My CFO says we'd rebate most of it."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Your CFO is right, and the case should be rewritten."** Show the MLR arithmetic: at the floor, further claims savings are rebated. **Then re-pitch on the admin bucket and revenue accuracy, which are not rebatable** — smaller headline, and it is money you keep | **Strongest by a distance.** Conceding a number you brought is the most credible thing available, and the revised case survives scrutiny |
| **2** | **Reframe to competitive position.** Lower claims cost supports lower premium next cycle, which wins share — **real value, in a different account** | True and useful, but it is a growth argument and should be labelled as one |
| **3** | **Segment it.** *"For your self-funded block, the mechanic does not apply at all"* — often a large part of the business | Frequently the highest-value answer; **needs the funding-model split established first** |

### Drill 3 — the Group CFO

> *"Our P&C division says AI is worth 2 points of combined ratio. What's the life equivalent?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"There isn't one, and the comparison will mislead your board."** Life value shows up as **EV or CSM movement and in profit-by-source**, not as a ratio. Give the equivalent sentence — *"X million of embedded value, driven mainly by persistency"* — and explain why the timing differs | **Strongest.** Refuses a false equivalence and immediately supplies the true one |
| **2** | **Translate into a common currency**: value created per pound invested, stated with **the year it lands** attached to each | Comparable without being false; **works well for a portfolio conversation** |
| **3** | **Show profit-by-source directly** and let the divisions be different | Most accurate, and it needs a CFO willing to hold two mental models |

---

## Exit checklist — Section 21

- [ ] I can explain **why the combined ratio does not govern a life insurer's result**. **(L4)**
- [ ] I can recite **profit by source** and map any use case to one of the four margins. **(L4)**
- [ ] I can explain **new business strain** and why early-duration lapse is a loss event. **(L3)**
- [ ] I can work the **MLR arithmetic** and say when a claims saving is rebated. **(L4)**
- [ ] I ask **fully-insured or self-funded** before building any US health case. **(L3)**
- [ ] I know why the life lever ranking depends on **which scoreboard the CFO is on**. **(L4)**
- [ ] I can state the **assumption-change boundary** in one sentence to a chief actuary. **(L4)**
- [ ] I know why **accept and decline**, and **approve and deny**, are not symmetric. **(L4)**
- [ ] I can name why **closed books** are the most under-rated opportunity in life. **(L3)**
- [ ] I never present a **decade of value inside a three-year case**. **(L2)**

---

## 21.13 Source ledger

**Grades:** **A** = read at primary source · **B** = search-surfaced, corroborated · **C** = single secondary source · **D** = inference, assumption or reasoned position.

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | ACA MLR minimums — **80%** individual/small group, **85%** large group; shortfall rebated | **B** | `cms.gov` and KFF; **CMS not reachable from this environment** |
| 2 | Rebates calculated on a **three-year average** | **B** | KFF |
| 3 | **Self-funded plans are not subject to MLR**; ~two-thirds of employer coverage is self-funded | **B** | KFF |
| 4 | Quality improvement activities count in the MLR numerator | **B** ⚠️ | **What qualifies is definitional and disputed — verify per case** |
| 5 | IFRS 17 recognises life profit over the contract via the CSM | **B** — structural | Standard is stable; **confirm current transition status per insurer** |
| 6 | Profit-by-source decomposition into mortality/morbidity, expense, persistency, spread | **B** — standard actuarial practice | Terminology varies by market |
| 7 | New business strain — acquisition costs precede margin | **B** — structural | — |
| 8 | The worked £3bn insurer and every figure derived from it | **D** — **illustrative construction** | **Not a real company.** The arithmetic is internally consistent; the inputs are chosen |
| 9 | The $1bn health plan MLR worked case | **D** — **illustrative**, on grade-B rules | The rule is sourced; the plan is constructed |
| 10 | "Closed books are the most under-rated AI opportunity in life" | **D** — **argued position** | The reasoning is in §21.6; disagree with it on the reasoning |
| 11 | Accelerated underwriting attracts ECDIS/proxy-discrimination scrutiny | **B** | Follows from [§19](./19-regulatory-requirements-by-region.md#the-four-states-that-go-their-own-way) |
| 12 | Automated denial in prior authorisation is heavily litigated | **C** ⚠️ | Widely reported; **no case law reviewed here — do not cite specifics** |
| +1 | CMS-0057-F: from 1 Jan 2026, standard PA decisions in 7 calendar days, expedited 72 hours; denials must carry specific reasons | **B** | CMS final rule summaries (several); `cms.gov` not fetched. **Confirm line-of-business scope** |
| +2 | CMS WISeR model — technology-assisted PA review pilot from Jan 2026 | **B on existence, scope unresolved** ⚠️ | Jones Day note (Aug 2025). Reports conflict on whether it covers traditional Medicare or Medicare Advantage plans — **do not rely on a scope statement** |
| +3 | Six states enacted AI-in-coverage-decision limits 4 Mar–5 May 2026 (IN, WA, UT, AL, GA, MD); Utah disclosure + independent-judgement wording | **B** | Holland & Knight (May 2026), Becker's Payer Issues; state texts not read |
| +4 | "Assist, do not deny" follows from the MLR asymmetry | **D — argued position** | Combines §21.4's arithmetic with §14.7.1's litigation exposure; **a plan well above the floor changes the first column** |

> **Rows 8–10 are grade D and marked deliberately.** The worked examples are **illustrative constructions**, exactly as §01's £500m insurer is. They teach the arithmetic; they are not benchmarks, and they must not be quoted as market figures.

---

## 21.14 Further reading

- [Section 01](./01-insurance-economics.md) — the P&C counterpart this section exists alongside; read both to hold the contrast
- [Section 10](./10-ai-economics-value-realisation.md) — the business-case method, with §21.5's timing amendment applied
- [Section 19](./19-regulatory-requirements-by-region.md) — the US state regimes that bite hardest on accelerated underwriting
- [Section 07 §7.5](./07-second-order-effects.md#75-when-not-to-use-ai--a-formal-negative-framework) — the negative framework, which the denial boundary depends on
- [Section 18](./18-ai-product-process-documentation.md) — the documentation set, plus actuarial sign-off on assumption changes

---

→ Next: **[Section 22 — Agentic AI Product Management](./22-agentic-ai-product-management.md)**
← Back to **[Learning Guide home](./README.md)**
