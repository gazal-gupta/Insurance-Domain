# Section 43 — The Practice Set: Twenty Exercises That Prove You Can Do It

**The proving layer · Forty-third in the [build order](./README.md#build-order) · Where reading stops and evidence starts**

> **Every other section teaches. This one makes you produce something.** Twenty exercises, each with the materials to start, a rubric to score yourself against, and a worked solution to compare with **after** you have written your own. They map onto instruments that already exist in this guide — this section adds no new theory, only the obligation to use it.
>
> **The T-shape stopping condition:** deep enough to **produce the artifact a real engagement needs, defend it, and know when yours is worse than the model answer and why.** Too deep when you are polishing an exercise past the point where the rubric stops discriminating.

**The measured gap this closes.** Against the forty-two sections before it:

| Term | Hits, before this section |
|---|---:|
| `hands-on` · `your turn` · `lab` | **0** |
| `walkthrough` | 1 |
| `exercise` | 30 — **all of them the ordinary English word** (*"a re-baselining exercise"*) |
| `try this` | 11 — **all false positives**, matching inside *"regis**try this** expands"* |

**The guide had 404 exit checkpoints, 127 defense drills and 87 instruments, and not one exercise.** A checkpoint asks *"can you explain this?"*; a drill rehearses *"can you answer this?"* **Neither asks you to build the thing** — and a reader can clear every checkpoint in this guide without ever having written a gold set, scored a use case, or filled a boundary specification.

---

## Visual overview — the three kinds of knowing, and which one this section adds

```mermaid
flowchart LR
    R["<b>READ</b><br/>the section"] --> K1["<i>I recognise this</i>"]
    K1 --> C["<b>CHECK</b><br/>exit checklist"] --> K2["<i>I can explain this</i>"]
    K2 --> D["<b>DRILL</b><br/>defense drills"] --> K3["<i>I can defend this</i>"]
    K3 --> P["<b>PRODUCE</b><br/>· this section ·"] --> K4["<b><i>I have done this,<br/>and it survived a rubric</i></b>"]

    K4 -.->|"the only one that<br/>transfers to Monday"| OUT["<b>An artifact you can<br/>put in front of a client</b>"]

    style P fill:#14532d,color:#fff,stroke-width:2px
    style K4 fill:#1e3a5f,color:#fff,stroke-width:2px
    style OUT fill:#78350f,color:#fff
```

> **The organising idea:** ***the gap between "I could explain the Allocation Model" and "here is a scored portfolio I built with it" is the whole difference between a candidate and a practitioner*** — and it is exactly one afternoon per exercise.

---

## 43.1 How to run these

| Rule | Why |
|---|---|
| **Write your answer before reading the worked solution.** | The solutions are calibrated to be *better than a first attempt*. Reading first replaces your judgement with recognition, and recognition does not transfer |
| **Timebox it.** Each exercise states one | The constraint is the point. An unbounded exercise becomes a research project, which is [§41](./41-operating-rhythm-and-sustainability.md)'s failure in miniature |
| **Score yourself honestly against the rubric, then find the one row you scored lowest and redo only that row** | Redoing the whole thing teaches less than fixing the weakest part |
| **Use your own book if you have one.** | Every exercise ships with a scenario; **substituting your real portfolio makes the artifact usable rather than practice** |
| **Keep the outputs.** | Nine of the first twelve are portfolio artifacts. This is [§31](./31-the-engagement-scoping-to-exit.md)'s credibility problem, solved by having done the work |

**The rubric shape used throughout — four levels, and level 3 is the bar:**

| Level | Means |
|---|---|
| **1 · Absent** | The artifact does not answer the question |
| **2 · Generic** | Correct in form, could be about any industry or any product |
| **3 · Specific — the bar** | **Insurance-specific, numerically grounded, and it names what it excludes** |
| **4 · Defensible** | Level 3, **plus it survives the hostile question in the matching defense drill** |

---

## 43.2 The exercise map

| # | Exercise | Instrument used | Time | Section |
|---|---|---|---|---|
| **1** | Score four use cases and produce a kill list | Allocation Model | 90 min | [02](./02-ai-product-strategy.md#23-the-allocation-model) |
| **2** | Write the business case for one of them | The cost table + contribution per user | 2 hr | [10](./10-ai-economics-value-realisation.md#102-the-cost-side-in-full) |
| **3** | Draw the boundary for a claims decision | Boundary specification | 45 min | [27](./27-end-to-end-agentic-claims.md#272-what--the-product-and-the-boundary-drawn-precisely) |
| **4** | Specify a gold set | Gold-set specification | 90 min | [04](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) |
| **5** | Write conditional acceptance criteria and a launch gate | Conditional performance table | 60 min | [04](./04-ai-evaluation-quality-assurance.md#461-conditional-performance--for-whom-and-under-what-conditions) |
| **6** | Fill a label capture specification | Label capture spec | 45 min | [42](./42-the-data-flywheel.md#4221-the-instrument--the-label-capture-specification) |
| **7** | Run a build / buy / neither decision | The decision rule | 60 min | [20](./20-tooling-and-the-steps-that-run-it.md#204-build-buy-or-neither--the-decision-rule) |
| **8** | Write three AI user stories an engineer can build | The AI story format | 45 min | [18](./18-ai-product-process-documentation.md#1841-user-stories-and-acceptance-criteria-for-an-ai-feature) |
| **9** | Design the experiment that proves it worked | The A/B minimum design | 60 min | [04](./04-ai-evaluation-quality-assurance.md#435-offline-online-and-the-experiment-design-that-connects-them) |
| **10** | Produce the Stage 3 pack and defend it | The three documents that do the most work | 3 hr | [18](./18-ai-product-process-documentation.md#184-the-three-documents-that-do-the-most-work-and-are-most-often-missing) |
| **11** | **Ship one small thing that actually runs** | The build stack, and everything above | **1 weekend** | [30](./30-the-pm-build-stack.md) |
| **12** | Tear down an AI product you use | The PMF test + the boundary | 60 min, **monthly** | [02](./02-ai-product-strategy.md#261-product-market-fit-for-an-ai-product--and-why-the-usual-test-does-not-apply) |
| **13** | US auto claims: photo-based damage triage | Diagnostic card + state variation | 75 min | [46](./46-choosing-the-pattern.md#462-the-diagnostic-card--twelve-questions-in-order) |
| **14** | UK specialty submission triage | Submission model + break-even | 75 min | [50](./50-specialty-submission-to-quote-end-to-end.md) |
| **15** | Lloyd's bordereaux and the standard boundary | Standard-at-the-boundary rule | 75 min | [48](./48-ontology-knowledge-graphs-and-data-standards.md) |
| **16** | UAE motor bilingual FNOL | Segment floors + disclosure | 75 min | [34](./34-conversational-voice-cx-ai.md) |
| **17** | Saudi sector data and the partner option | Nine-criteria build/buy/partner | 75 min | [13.5.5](./13-core-modernisation-platform-strategy.md#1355-build-buy-or-partner--nine-criteria-and-a-three-option-worked-case) |
| **18** | Singapore accelerated health underwriting | Fairness + calibration at the threshold | 75 min | [26.2](./26-regulatory-requirements-apac.md#262-singapore--the-most-telegraphed-regime-in-the-world) |
| **19** | Australia autonomous claims under CPS 230 | Autonomy ladder + tolerance levels | 75 min | [26.3](./26-regulatory-requirements-apac.md#263-australia--the-standards-that-never-say-ai) |
| **20** | India life vernacular assistant | Suitability boundary | 75 min | [26.1](./26-regulatory-requirements-apac.md#261-india--building-while-the-rules-are-being-written) |

**Exercises 13 → 20 are a separate gym** — eight markets, eight patterns, the same fifteen-and-sixty-minute format; run them after 1–12, in any order. **Exercises 1 → 10 form a single thread on one product.** Run them in order and you have taken a use case from portfolio scoring to a defensible Stage 3 pack — which is [§27](./27-end-to-end-agentic-claims.md) done by you rather than read.

**11 and 12 are different in kind, and both are habits rather than exercises.** 11 is the only one that produces something that *runs*, and it is the one that most changes what you can claim about yourself. **12 is repeatable monthly**, and twelve of them are what "AI product intuition" actually consists of.

---

## The standing scenario

*Used by every exercise unless stated. ⚠️ **An illustrative construction** — the figures are chosen to make the arithmetic work, not to describe any real insurer.*

> **Meridian Insurance** — UK personal lines, **£420m GWP**, motor and household, 62% direct / 38% broker.
>
> | | |
> |---|---|
> | Combined ratio | **101.4%** (loss 68.2%, expense 33.2%) |
> | Claims volume | 88,000 per year · motor 61,000, household 27,000 |
> | Average settled claim | motor **£2,150** · household **£3,480** |
> | Claims FTE | 210 handlers, 14 team leaders, 6 technical claims specialists |
> | FNOL channels | web form 44%, phone 38%, broker email 18% |
> | Inbound documents | ~200,000 per year, of which **38% are broker PDFs of non-standard layout** |
> | Core system | Policy admin migrated 2 years ago; **claims system is 14 years old**, no modern API |
> | Data | Claims data complete since migration; **pre-migration history has 30% field sparsity** |
> | Regulator | FCA. Consumer Duty in force. No AI-specific supervisory statement received |
> | Appetite | Board has approved *"an AI programme"* with **£1.8m over 18 months** and no defined use case |

**The four candidate use cases on the table:**

| | Use case | Sponsor | The pitch as given to you |
|---|---|---|---|
| **A** | **Claims document extraction** — pull 8 fields from inbound correspondence | COO | *"Handlers spend all day typing. Save 20 minutes a claim."* |
| **B** | **FNOL triage** — route claims to fast-track / standard / complex at notification | Claims Director | *"We put simple claims through the same process as complex ones."* |
| **C** | **Renewal retention model** — predict who will lapse and call them | CMO | *"We lose 14% of the book a year. Call the ones who'll leave."* |
| **D** | **Underwriting referral assistant** — draft the referral summary for the underwriter | CUO | *"Referrals sit in a queue for three days."* |

---

## Exercise 1 — Score the portfolio and produce a kill list

**⏱ 90 minutes · Instrument: [the Allocation Model](./02-ai-product-strategy.md#23-the-allocation-model) · Output: a scored table and a one-page kill list**

**The task.** Score A, B, C and D. Produce a ranked table, then **write the kill list** — [§2.4](./02-ai-product-strategy.md#24-the-kill-list-as-a-deliverable) says the kill list is the deliverable, not the ranking. State for each killed item **what would have to change** for it to come back.

**What you are given beyond the scenario:** nothing. **The missing information is part of the exercise** — list what you would need and how you would get it inside a week.

### Rubric

| Row | Level 2 | Level 3 — the bar | Level 4 |
|---|---|---|---|
| **Value** | "High" / "Medium" | **A number traced to the combined ratio**, with the lever named ([§1.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide)) | The number is stressed at 3× volume, and the **indemnity** effect is separated from the expense effect |
| **Feasibility** | "We have the data" | Names **which** data, its completeness, and the 30% sparsity problem | Says which use case the sparsity actually blocks, and which it doesn't |
| **Permission** | Not scored | Scored explicitly — **who must say yes, and have they?** | Identifies the one that needs FCA-facing evidence and prices that |
| **The kill list** | Absent, or "deprioritised" | **Named, with the reopening condition** | The reopening condition has a **number and a review date** |
| **Sequencing** | Ranked by score | Ranked by score **and** by what the second use case makes cheaper ([§2 Architecture](./02-ai-product-strategy.md#architecture--the-portfolio-view-and-why-the-second-use-case-is-cheap)) | States the capability the first build leaves behind |

### Worked solution — the shape, not the only answer

> **Read after you have written yours.**

**The finding that should fall out:** **A and B are the same programme.** Extraction (A) is the input to triage (B) — routing a claim requires the fields extraction produces. Scoring them as independent competitors is the most common error in this exercise, and it produces a portfolio that funds A, kills B, and then discovers B was the value.

| | Value | Feasibility | Permission | Verdict |
|---|---|---|---|---|
| **A · Extraction** | ⚠️ **Expense only.** 200k docs, say 6 min saved each = 20,000 hours ≈ 11 FTE. **But an FTE saved is not a cost removed** ([§1.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide)) | High — documents exist, labels come free from corrections ([§42](./42-the-data-flywheel.md)) | Low bar — no customer-facing decision | **Build first**, as the enabler, and **do not claim the FTE saving as margin** |
| **B · FNOL triage** | **The real prize.** Touches indemnity through leakage and cycle time on 88,000 claims. **A 1% movement in settled amount is ~£2.3m** — larger than the whole extraction case | Medium — needs A, and needs the 14-year-old claims system to accept a routing decision | **Higher** — it is a decision about a customer's claim | **Build second**, on A's capability |
| **C · Retention** | ⚠️ **The trap.** 14% of £420m is £59m of premium, and the pitch assumes calling lapsers helps. [§35.2](./35-model-families.md#352-propensity-is-not-uplift--the-most-expensive-substitution-in-insurance): **propensity is not uplift, and sleeping dogs mean the campaign can cost money while its own dashboard improves** | High — the data exists | Low technically; **marketing consent is the real constraint** | **Reframe or kill.** Rebuild as an uplift model with a holdout, or kill it |
| **D · Referral assistant** | Small and real — 3 days of queue on a bounded population | High — text in, text out, human always reviews | Lowest of the four | **Keep as the credibility build** if the programme needs a fast visible win |

**The kill list entry that scores level 4:**

> **C — Renewal retention (killed, reopens on evidence).** Killed **not** on feasibility but on measurement: the proposed design cannot distinguish customers who stayed *because* of the call from those who would have stayed anyway, and it can actively harm through sleeping dogs. **Reopens when:** (1) a randomised holdout of ≥5,000 renewals is agreed with the CMO, and (2) the campaign is specified as **uplift**, not propensity. **Review: next planning cycle.** Estimated cost of the reframe: 6 weeks and no new data.

**What loses marks:** ranking by feasibility (everything easy wins and nothing valuable ships) · scoring A's FTE saving as margin · killing C on "low value" when the value is real and the *design* is wrong.

---

## Exercise 2 — The business case

**⏱ 2 hours · Instrument: [the cost side in full](./10-ai-economics-value-realisation.md#102-the-cost-side-in-full) + [contribution per user](./10-ai-economics-value-realisation.md#1021-contribution-per-user--the-decomposition-that-answers-can-this-scale-to-10-million) · Output: a costed case with a stated break-even**

**The task.** Build the 3-year case for **use case B (FNOL triage)**, assuming A is already built. Include **every line** in §10.2's table, including the two that are usually missing. State the break-even, and state **the single assumption that, if wrong, breaks the case.**

### Rubric

| Row | Level 3 — the bar | Level 4 |
|---|---|---|
| **Benefit** | Separates **expense** from **indemnity**, and does not add them without saying so | Puts a **holdout** on the indemnity claim and prices the holdout's cost |
| **Cost** | All 10 lines of §10.2, including governance overhead and **funded fallback capacity** | Inference stressed at 3× volume, with the retry multiplier stated |
| **The risk line** | Names the settled-amount drift risk | **Quantifies it**: at 88,000 claims × £2,150, a **1.5% drift is £2.8m** — larger than the entire benefit |
| **Break-even** | Stated, with a date | Stated as a **range across the sensitivity**, not a point |
| **The fatal assumption** | Named | Named, with **how you would test it in the first 6 weeks** |

**The answer this exercise exists to produce:** the case is **dominated by an unmeasured risk**, not by its benefit. Any triage business case whose downside line is blank has not been built — and this is [§27](./27-end-to-end-agentic-claims.md)'s 4.8% finding, rediscovered on your own numbers.

---

## Exercise 3 — Draw the boundary

**⏱ 45 minutes · Instrument: [the boundary specification](./27-end-to-end-agentic-claims.md#272-what--the-product-and-the-boundary-drawn-precisely) · Output: one page**

**The task.** For use case B, write the boundary specification. Two columns — *the model may propose* / *only code or a human may decide* — plus the **enforcement point for each row** (which is the part that makes it a control rather than a statement).

**The hard cases, deliberately included:** a claim where the customer mentions a bereavement in free text · a claim from a customer with three claims in eighteen months · a claim where the policy lapsed four days before the incident date.

### Rubric

| Level 3 — the bar | Level 4 |
|---|---|
| Two columns, populated, insurance-specific | **Every "may not" row names where it is enforced** — gateway, workflow, or a person, and it is not the prompt ([§17.1.1](./17-ai-product-craft-what-changed.md#1711-what-did-not-dissolve--the-prompt-as-product-logic)) |
| The three hard cases are addressed | The **bereavement case routes on disclosure and never prices on it** ([§17.2.2](./17-ai-product-craft-what-changed.md#1722-the-vulnerability-exception--the-one-case-where-remembering-is-the-obligation)) |
| The boundary is one you could defend | It **survives being narrowed** — you can say which narrowings destroy the value case and which don't ([§2.6.1](./02-ai-product-strategy.md#261-product-market-fit-for-an-ai-product--and-why-the-usual-test-does-not-apply)) |

> **The trap in this exercise:** the lapsed-policy case is not a boundary question about *AI*. It is a coverage decision, and the correct answer is that the model may **flag the date discrepancy** and may never **decide coverage** — the same shape as [§34](./34-conversational-voice-cx-ai.md)'s *explain, never commit*.

---

## Exercise 4 — Specify the gold set

**⏱ 90 minutes · Instrument: [§4.1.6](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) · Output: a specification, not a dataset**

**The task.** Specify the gold set for **use case A (extraction)**. Size it, source it, segment it, and say who signs it off. Then answer: **how much senior claims-handler time does this require, in hours, and who is booking it?**

### Rubric

| Row | Level 3 — the bar | Level 4 |
|---|---|---|
| **Size** | Justified, not asserted | Justified against the **smallest segment you intend to report on** ([§4.6.1](./04-ai-evaluation-quality-assurance.md#461-conditional-performance--for-whom-and-under-what-conditions)'s minimum cell size) |
| **Sampling** | Random from production | **Stratified by input channel** — the 38% broker PDFs must be represented deliberately, not incidentally |
| **Ground truth** | Named source | **Inter-rater agreement measured first.** If two handlers disagree on 12%, the ceiling is 88% and the specification says so |
| **Independence** | — | States that the set is **not** topped up from production corrections, and why ([§42.4](./42-the-data-flywheel.md#424-the-bias-that-decides-what-a-flywheel-may-be-used-for)) |
| **The cost** | Acknowledged | **Hours, named person, and the date it is booked** — this is the line that slips launches |

---

## Exercise 5 — Conditional acceptance criteria and the launch gate

**⏱ 60 minutes · Instruments: [§4.6.1](./04-ai-evaluation-quality-assurance.md#461-conditional-performance--for-whom-and-under-what-conditions) + [§4.3.1](./04-ai-evaluation-quality-assurance.md#431-continuous-evaluation-and-the-launch-gate) · Output: a gate a QA engineer can run**

**The task.** Write the launch gate for use case A. It must be **executable** — a build engineer should be able to implement it without asking you a question.

**Deliberate difficulty:** one segment (household escape-of-water broker PDFs) is 4% of volume and your gold set has 22 examples of it.

### Rubric

| Level 3 — the bar | Level 4 |
|---|---|
| An overall threshold **and** a per-segment floor | The 22-example segment is declared **"insufficient coverage" with a named plan**, not given a number that looks precise |
| All four launch-gate conditions present | Guardrails are specified as **proven to have run**, not merely configured |
| Per-field, not per-document, thresholds | Fields are **tiered by consequence** ([§33.4](./33-document-and-multimodal-ai.md#334-confidence-and-the-gate-that-has-to-be-per-field)) — a wrong postcode and a wrong sort code are not the same failure |
| Rollback mentioned | Rollback **tested**, with the test named |

---

## Exercise 6 — The label capture specification

**⏱ 45 minutes · Instrument: [§42.2.1](./42-the-data-flywheel.md#4221-the-instrument--the-label-capture-specification) · Output: eight fields, filled**

**The task.** Fill the specification for use case A. Then compute what the mechanism is worth **with the deductions applied**, and state the engineering cost you would put in the plan.

**Then answer the question that decides it:** *the handler corrects the extracted value in the claims screen. Meridian's claims system is 14 years old with no modern API.* **Where does the label go, and what does that cost?**

### Rubric

| Level 3 — the bar | Level 4 |
|---|---|
| Eight fields filled, event named specifically | The **rights row is filled**, not left blank |
| Deductions applied — redundancy and quality | The **coverage row** names the population that can never be labelled this way |
| The legacy-system problem is confronted | Priced as a **specific integration**, with the alternative (capture at the UI layer, not the system layer) considered |

> **The point of the legacy twist:** the answer is almost always **capture at the interface, not at the system of record.** Teams that wait for the core system to expose an API wait years; a thin capture layer in the UI is weeks. **This is the single most reusable finding in this exercise.**

---

## Exercise 7 — Build, buy, or neither

**⏱ 60 minutes · Instrument: [§20.4](./20-tooling-and-the-steps-that-run-it.md#204-build-buy-or-neither--the-decision-rule) · Output: a recommendation with a stated reversal condition**

**The task.** A vendor offers Meridian a claims-extraction product at **£340k/year**, live in 10 weeks, *"pre-trained on UK insurance documents."* Your build estimate is 5 months and ~£400k of internal cost, then ~£90k/year to run.

Make the recommendation. Include the **three questions you must ask the vendor before deciding**, and state what would make you reverse.

### Rubric

| Level 3 — the bar | Level 4 |
|---|---|
| A recommendation, with the cost comparison over 3+ years | The comparison includes the lines vendors don't quote — **integration, evaluation, the exit** |
| Vendor questions are substantive | One of them is ***"when our handlers correct your model, who owns the label — and do we get it back if we leave?"*** ([§42.10](./42-the-data-flywheel.md#4210-consulting-lens)) |
| The reversal condition is stated | The reversal condition is **dated and numeric** |
| — | Identifies that *"pre-trained on UK insurance documents"* is **unverifiable as stated**, and says how you would test it — on **your** broker PDFs, in a bake-off, before signature |

---

## Exercise 8 — Three user stories an engineer can build

**⏱ 45 minutes · Instrument: [§18.4.1](./18-ai-product-process-documentation.md#1841-user-stories-and-acceptance-criteria-for-an-ai-feature) · Output: three stories**

**The task.** Write three stories for use case A: the happy path, the low-confidence path, and the path where the document is a type the system has never seen. Each must carry confidence, volume, the wrong-answer path and the boundary.

### Rubric

| Level 3 — the bar | Level 4 |
|---|---|
| Three stories in the AI format | The word **"accurately" appears nowhere** |
| Acceptance criteria are numeric and testable | They name the **gold-set slice** they run against, and can execute in CI |
| The wrong-answer path is inside the story | The unseen-document story ends in **abstention and a route**, not a best guess |

---

## Exercise 9 — Design the experiment

**⏱ 60 minutes · Instrument: [§4.3.5](./04-ai-evaluation-quality-assurance.md#435-offline-online-and-the-experiment-design-that-connects-them) · Output: a one-page pre-registration**

**The task.** Design the test that proves use case B (triage) worked. Meridian has 210 handlers across 6 teams and 88,000 claims a year.

**Answer explicitly:** what is the unit of randomisation, and why is it **not** the claim?

### Rubric

| Level 3 — the bar | Level 4 |
|---|---|
| Unit, primary metric, guardrails, duration, read date | Randomises the **team**, and states the power cost of doing so |
| Guardrail metrics include a harm metric | Guardrails include **average settled amount**, and it is on the slow clock |
| Duration passes the novelty window | The metric is reported **split by week**, and the read date is pre-registered |
| — | Identifies which comparison **should not be randomised at all** — vulnerable-customer handling — and proposes staged rollout instead |

---

## Exercise 10 — The Stage 3 pack, and the defence

**⏱ 3 hours · Instrument: [§18.4](./18-ai-product-process-documentation.md#184-the-three-documents-that-do-the-most-work-and-are-most-often-missing) · Output: three one-page documents, then a live defence**

**The task.** Assemble the Stage 3 pack for use case B: **the boundary specification** (exercise 3), **the review standard**, and **Framework 11** — what happens when it fails, who is told, and in what order.

**Then defend it.** Have someone ask you these four, in this order, without preparation:

1. *(CRO)* **"What is the worst thing this can do on a day when it is working correctly?"**
2. *(Chief Actuary)* **"How will you know if this is quietly settling claims for more than we would have?"**
3. *(COO)* **"You want six handlers to review output. I am cutting six handlers. Which is it?"**
4. *(CISO)* **"Broker emails are untrusted input. What stops a document instructing your system?"**

### Rubric

| Row | Level 3 — the bar | Level 4 |
|---|---|---|
| **The review standard** | States what the reviewer is accountable for and what they are **not** | Bounds the reviewer's liability explicitly — the thing that stops rubber-stamping and refusal alike |
| **Framework 11** | Failure modes, detection, response | **Three communication clocks** ([§14.6.1](./14-ai-failure-exit-recovery.md)), and the redress position |
| **Q1** | Answers with a safety harm, not a security one | Names the population, and says how you would **detect** it — a sample, not a complaint |
| **Q2** | Names the holdout | Prices it, and states the drift threshold that triggers a pause |
| **Q3** | Does not pretend both are possible | **Names the trade explicitly** and gives the COO the decision with its consequences — this is the answer that earns the next engagement |
| **Q4** | Names indirect prompt injection | Says the control is **the agent's credentials, not the filter** ([§16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment)) |

> **If you can complete exercise 10 and hold all four questions, you have done — on paper, on your own — what [§27](./27-end-to-end-agentic-claims.md) narrates.** That is the point at which the guide has finished its job.

---

## Exercise 11 — Ship one small thing that actually runs

**⏱ One weekend, hard-stopped · Instruments: [§30](./30-the-pm-build-stack.md) + everything above · Output: a working thing, a PRD, a decision log, an eval harness, and an honest write-up**

> **Exercises 1–10 produce documents. This one produces something that runs**, and it is the exercise that most changes what you can say about yourself. Everything above can be written by someone who has read carefully. **This one cannot.**

**The task.** Build and run one small AI feature end to end. **It does not need to be impressive. It needs to be real, and it needs a decision trail.**

**The five deliverables — the fifth is the one that matters:**

| # | Deliverable | The bar |
|---|---|---|
| **1** | **The thing** | It runs. Someone other than you can execute it and get output |
| **2** | **A one-page PRD** | Problem · user · the boundary · acceptance criteria in [§18.4.1](./18-ai-product-process-documentation.md#1841-user-stories-and-acceptance-criteria-for-an-ai-feature)'s format · what it will not do |
| **3** | **An eval harness** | ≥20 cases with known answers, a score, and **a command that re-runs it.** Twenty is enough; two hundred is procrastination |
| **4** | **A decision log** | Every non-obvious choice, one line each: *what I chose · what I rejected · why · what would change my mind* |
| **5** | **The honest write-up** | ⚠️ **What did not work, what surprised you, and what you would do differently.** See below |

### Choosing the thing — the constraint is the point

| Rule | Why |
|---|---|
| **One decision, not a system** | *"Classify these 40 emails into three routing buckets"* beats *"an insurance assistant"* by a distance |
| **You must be able to say what "right" means** | If you cannot write 20 cases with known answers, **you have chosen a task you cannot evaluate**, and the exercise collapses into a demo |
| **Use your own data or public data you may use** | ⚠️ **Never client data, never real customer data**, and no exceptions for a side project ([§23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models)) |
| **Weekend-sized, and stop at the weekend** | The value is in finishing something small. **An unfinished ambitious build teaches less than a finished trivial one** |

**Five that work, in ascending order of effort:**

1. **Classify** 40 items into 3–4 buckets, with an abstain option — the abstention is the whole lesson
2. **Extract** 5 fields from 30 documents you have the right to use, with per-field confidence
3. **Retrieve and cite** over ~50 documents, where **the citation must be verifiable by re-reading the source** ([§4.2.2](./04-ai-evaluation-quality-assurance.md#422-citation-verification--the-pattern-to-teach-above-all-others))
4. **Summarise to a fixed schema**, where the schema is the acceptance criterion ([§29.2.2](./29-tools-mcp-integration-layer.md))
5. **A two-tool agent** with one irreversible-looking action that is **gated in code, not in the prompt** ([§17.1.1](./17-ai-product-craft-what-changed.md#1711-what-did-not-dissolve--the-prompt-as-product-logic))

### Rubric

| Row | Level 2 | Level 3 — the bar | Level 4 |
|---|---|---|---|
| **It runs** | A notebook you can drive | **Someone else can run it from your README** | It has a failure path that is also exercised |
| **Scope** | "An assistant" | **One decision, stated in one sentence** | The scope excludes something you were tempted to add, and you say why |
| **Eval** | You eyeballed the outputs | **≥20 cases, a score, and a re-runnable command** | The set is **segmented**, and one segment scores worse — and you can say which and why ([§4.6.1](./04-ai-evaluation-quality-assurance.md#461-conditional-performance--for-whom-and-under-what-conditions)) |
| **Boundary** | Mentioned | **Enforced in code**, and you can point at the line | You tried to break it and recorded what happened |
| **Abstention** | Absent | **The system declines below a threshold** rather than guessing | The threshold was chosen from eval data, not picked |
| **Decision log** | A list of what you built | **What you rejected, and why** | At least one entry names what would change your mind |
| **The write-up** | "It works well" | **Names at least two things that did not work** | Names one thing you got **wrong** and had to undo |

### The write-up is the deliverable that gets you hired

**Deliverable 5 is not documentation. It is the evidence that you were doing product work rather than following a tutorial**, and it is the part almost nobody produces.

> **Four questions the write-up must answer, each in a paragraph:**
>
> 1. **What did you try that failed, and how did you find out?** *"I assumed retrieval was the problem and spent three hours on chunking; the eval showed the retrieval was fine and the prompt was dropping the constraint."*
> 2. **What did the eval tell you that your intuition did not?** If the answer is nothing, **your eval is too easy or too small.**
> 3. **Where did you stop, and why is stopping there defensible?** This is the T-shape, applied to your own build.
> 4. **What would you need to take this to production?** Name the three biggest gaps — usually evidence trail, failure paths and someone accountable for the output.

**Why this beats a polished demo, stated plainly:** a demo says *"I can make a model do something."* **A decision log and an honest failure list say "I can be trusted with a decision"** — and the second is what the [§43.6 hiring lens](#436-consulting-lens) is actually looking for.

> ⚠️ **The trap this exercise exists to expose.** Most people who ship a weekend AI project ship the [demo-to-production cliff](./30-the-pm-build-stack.md) without noticing it: the happy path works, nothing handles the wrong answer, and there is no way to tell whether a change made it better. **If your build has no eval harness, you have not done this exercise** — you have made a demo, which is the thing §30 says is roughly 20% of the work.

---

## Exercise 12 — Tear down an AI product you actually use

**⏱ 60 minutes · Instrument: [§2.6.1](./02-ai-product-strategy.md#261-product-market-fit-for-an-ai-product--and-why-the-usual-test-does-not-apply) + the boundary · Output: one page, repeatable monthly**

**The task.** Pick an AI feature you use — in your email client, your IDE, a bank app, a support chat, anything. **Use it as a PM for twenty minutes, deliberately trying to break it.** Then answer eight questions on one page.

**The eight questions:**

| # | Question | What you are looking for |
|---|---|---|
| **1** | **What decision does this change?** | If you cannot name one, it is a feature in search of a job |
| **2** | **What does it do when it is wrong?** | Silently wrong · visibly uncertain · declines. **This single answer tells you most of what you need to know about the team that built it** |
| **3** | **Can I tell *whether* it was wrong?** | If not, no user can — so no correction reaches them ([§42.4](./42-the-data-flywheel.md#424-the-bias-that-decides-what-a-flywheel-may-be-used-for)) |
| **4** | **Where is the boundary?** | What does it propose vs decide? Try to make it commit to something it should not |
| **5** | **How does my correction get used?** | Is there a capture mechanism, or does my edit vanish? ([§42](./42-the-data-flywheel.md)) |
| **6** | **What would this cost at my scale?** | Rough per-use inference and lookup cost × your volume |
| **7** | **Gimmick or value?** | **The test: would I miss it if it were removed, or only notice?** |
| **8** | **What would I have cut to ship this sooner?** | The PM question. It forces you to reconstruct their scope decisions |

**How to actually break it, in twenty minutes:** feed it something outside its obvious domain · feed it something ambiguous where two answers are defensible · feed it something where the right answer is *"I don't know"* · ask it for something it should refuse · **and check whether a low-confidence answer looks any different from a high-confidence one.** That last one is the most diagnostic and the fastest.

### Rubric

| Level 2 | Level 3 — the bar | Level 4 |
|---|---|---|
| A review — what you liked and didn't | **All eight answered, with evidence from your twenty minutes** | You found the failure mode **before** the product told you about it |
| "It seems accurate" | Q2 answered precisely: *"silently wrong — it produced a plausible date with no uncertainty signal"* | You can say what the team **chose** to accept, and infer why |
| Gimmick judged on impression | Q7 answered with the removal test | You name the one change that would most improve it, and what it would cost |

> **Do this monthly and it compounds into the thing the pointer calls "AI product intuition."** Intuition is not a personality trait — **it is a stack of specific observations about how products behave when they are wrong**, and twelve teardowns is a stack. **Keep them in one file; the pattern across them is worth more than any single one.**
>
> **The observation that usually lands first:** most shipped AI features answer Q2 with *"silently wrong."* **Once you have seen that four or five times, abstention stops being a design nicety and starts being the first thing you look for** — which is exactly the intuition the guide has been arguing for since §04.

---

## Exercises 13–20 — the regional case gym

*Exercises 1–12 run on one UK personal-lines insurer. These eight change the market, the line, the regulator and the pattern — because a leader is asked about the client in front of them, and a client in Riyadh is not Meridian. Every scenario is **⚠️ an illustrative construction (grade D)**; the regulatory frames are the ones taught in [§19](./19-regulatory-requirements-by-region.md) and [§26](./26-regulatory-requirements-apac.md) and are **dated 2 October 2026** — check the date before you use one in a room.*

*Each is run the same way: **fifteen minutes to a written hypothesis, sixty minutes to a recommendation**, three ranked options, with the pattern chosen through [§46](./46-choosing-the-pattern.md), the data through [§47](./47-the-insurance-data-model.md), and the evidence for the claims through [§49](./49-what-insurers-have-actually-deployed.md).*

---

## Exercise 13 — US auto claims: photo-based damage triage

**⏱ 75 min · Instrument: [§46.2 diagnostic card](./46-choosing-the-pattern.md#462-the-diagnostic-card--twelve-questions-in-order) + [§19.3](./19-regulatory-requirements-by-region.md#193-united-states) · Output: a one-page recommendation, scored against the rubric below**

**The scenario.** A US regional auto carrier writing in fourteen states, 400,000 claims a year, wants computer-vision damage estimation at first notice to cut cycle time. Its claims leaders want straight-through payment below $2,500. The state mix includes states with their own AI or unfair-claims-practice expectations.

**The task.** Decide the pattern, the autonomy rung and the state-by-state variance. Specify what may be paid without a human and what may only be suggested. Write the state-variation table you would hand to compliance.

**The format.** *Fifteen minutes to a written hypothesis, sixty to a recommendation.* Write the hypothesis first and do not edit it afterwards; the recommendation is then scored partly on whether it changed the hypothesis, and why.

### Rubric

| Level 2 | Level 3 — the bar | Level 4 |
|---|---|---|
| Names a pattern and a regulator | Pattern named through the card; rung justified by a **maximum-damage figure**; the state variation listed as *what changes in the product*, not as a legal summary; the deterministic payment limit sits in code; a gold set with a regulatory class of case ([4.1.7](./04-ai-evaluation-quality-assurance.md#417-six-classes-of-case--what-a-gold-set-must-contain-before-its-size-matters)) | You show where the model's estimate *stops* being the number and an adjuster's or a rule's number takes over, and price the leakage of each side |

> **The trap in this one:** straight-through payment is a rung-6 action. "Under $2,500" is a business rule; whether the model may initiate it is a rung decision, and the two get merged in the first meeting.

---

## Exercise 14 — UK specialty: submission triage for a delegated-authority book

**⏱ 75 min · Instrument: [§50](./50-specialty-submission-to-quote-end-to-end.md) + [§47.4](./47-the-insurance-data-model.md) · Output: a one-page recommendation, scored against the rubric below**

**The scenario.** A UK specialty MGA receives 600 broker submissions a week as emails, PDFs and spreadsheets. Underwriters read each in full before declining roughly 70%. The capacity partner (a Lloyd's syndicate) requires evidence of control over the binder's authority limits.

**The task.** Design the triage: what the system extracts, ranks, and never decides. State the capacity partner's questions and the evidence that answers each. Choose one number that would justify releasing capacity as premium rather than headcount.

**The format.** *Fifteen minutes to a written hypothesis, sixty to a recommendation.* Write the hypothesis first and do not edit it afterwards; the recommendation is then scored partly on whether it changed the hypothesis, and why.

### Rubric

| Level 2 | Level 3 — the bar | Level 4 |
|---|---|---|
| Names a pattern and a regulator | Extraction schema grounded in the submission data model; ranking presented as **order of attention, never decline**; the binder authority limits enforced in code; the capacity-to-premium argument done with the [§50 break-even loss ratio](./50-specialty-submission-to-quote-end-to-end.md) arithmetic, not an assertion | You predict the partner's first audit question and show the artefact that answers it before it is asked |

> **The trap in this one:** "The system declines 70% for free" — it does not. It can reorder attention; a declination is a decision with a named owner and a record.

---

## Exercise 15 — Lloyd's bordereaux: reconcile, detect breach, stay on the standard

**⏱ 75 min · Instrument: [§48](./48-ontology-knowledge-graphs-and-data-standards.md) + the UC5 workbench ([§50.5](./50-specialty-submission-to-quote-end-to-end.md#505-how--evaluation-and-the-trap-in-the-training-data)) · Output: a one-page recommendation, scored against the rubric below**

**The scenario.** A coverholder sends monthly risk and claims bordereaux in a mix of templates to three syndicates. The managing agent wants binder-limit breaches, premium reconciliation and data-quality failures flagged before month-end. The market's reporting standard has been stable for years; its successor programme was wound down in 2026.

**The task.** Decide what the product adopts **from the standard** and what it keeps in its own overlay. Specify the breach detector as rules, the data-quality check as a model-or-rules choice, and the exception report a human signs.

**The format.** *Fifteen minutes to a written hypothesis, sixty to a recommendation.* Write the hypothesis first and do not edit it afterwards; the recommendation is then scored partly on whether it changed the hypothesis, and why.

### Rubric

| Level 2 | Level 3 — the bar | Level 4 |
|---|---|---|
| Names a pattern and a regulator | Standard adopted **at the boundary** and mapped once into the canonical model; breach logic deterministic; the model used only where rules cannot reach (free-text risk descriptions); one negative-control file that must produce zero findings | You say what you would do if the standard changed again and show that only the mapping, not the product, moves |

> **The trap in this one:** teaching the programme instead of the standard: the exercise is graded on whether your design survives a change to the successor programme.

---

## Exercise 16 — UAE motor: bilingual FNOL by voice and photo

**⏱ 75 min · Instrument: [§34](./34-conversational-voice-cx-ai.md) + [§19.4](./19-regulatory-requirements-by-region.md#194-middle-east) · Output: a one-page recommendation, scored against the rubric below**

**The scenario.** A UAE motor insurer takes 70% of claims by phone and chat in Arabic and English, often code-switching mid-sentence. It wants a voice agent for FNOL that also accepts photos and a police-report image.

**The task.** Define what the agent may collect, explain and never commit. Write the language-quality gate that must be passed before launch, the disclosure it must make, and the escalation rule for a distressed caller.

**The format.** *Fifteen minutes to a written hypothesis, sixty to a recommendation.* Write the hypothesis first and do not edit it afterwards; the recommendation is then scored partly on whether it changed the hypothesis, and why.

### Rubric

| Level 2 | Level 3 — the bar | Level 4 |
|---|---|---|
| Names a pattern and a regulator | Dialect and code-switching treated as a **segment** with its own floor ([4.6.1](./04-ai-evaluation-quality-assurance.md#461-conditional-performance--for-whom-and-under-what-conditions)); disclosure and recording consent addressed; commits (acceptance of liability, settlement) excluded; photo and report extraction graded per field | You show a gold set built from real call audio with an explicit dialect split and say what happens when the speech recogniser's confidence is low |

> **The trap in this one:** an average word-error rate hides the dialect that matters. Report the worst segment, not the mean.

---

## Exercise 17 — Saudi Arabia: sector data, residency and a national partner

**⏱ 75 min · Instrument: [§19.4](./19-regulatory-requirements-by-region.md#194-middle-east) + [§51](./51-insurance-specific-models-build-adapt-or-buy.md) · Output: a one-page recommendation, scored against the rubric below**

**The scenario.** A Saudi insurer wants to use a hosted foundation model for claims summarisation and customer service. The sector regulator's expectations on data location and outsourcing apply, and a national AI company has been named as the insurance regulator's technology partner.

**The task.** Recommend build, buy or partner using the nine criteria in [§13.5.5](./13-core-modernisation-platform-strategy.md#1355-build-buy-or-partner--nine-criteria-and-a-three-option-worked-case). Specify where each data class may be processed and what you would put in the contract.

**The format.** *Fifteen minutes to a written hypothesis, sixty to a recommendation.* Write the hypothesis first and do not edit it afterwards; the recommendation is then scored partly on whether it changed the hypothesis, and why.

### Rubric

| Level 2 | Level 3 — the bar | Level 4 |
|---|---|---|
| Names a pattern and a regulator | Data classes separated (personal, health, claims text) with a processing location for each; the partner option evaluated rather than assumed; **accountability stays with the insurer** in the recommendation; exit tested | You identify what you cannot verify from this guide's sources and mark it for confirmation with local counsel before client use |

> **The trap in this one:** treating a regulator's technology partner as the answer to the vendor question. It is a fact about the market, not a procurement decision.

---

## Exercise 18 — Singapore health underwriting: accelerated underwriting with explanations

**⏱ 75 min · Instrument: [§26.2](./26-regulatory-requirements-apac.md#262-singapore--the-most-telegraphed-regime-in-the-world) + [§21.4](./21-life-health-economics.md#214-health--and-the-mlr-trap-that-inverts-the-pc-argument) · Output: a one-page recommendation, scored against the rubric below**

**The scenario.** A Singapore health insurer wants accelerated underwriting: auto-accept the lower-risk applications from a questionnaire, pharmacy data and a wearable feed, and refer the rest.

**The task.** Set the fairness and explainability design, the consent model for the wearable data, and the referral rule. State the one thing the model must never do (decline) and how you prove it.

**The format.** *Fifteen minutes to a written hypothesis, sixty to a recommendation.* Write the hypothesis first and do not edit it afterwards; the recommendation is then scored partly on whether it changed the hypothesis, and why.

### Rubric

| Level 2 | Level 3 — the bar | Level 4 |
|---|---|---|
| Names a pattern and a regulator | FEAT-style fairness reasoning applied to the specific proxies in the data; consent separated from underwriting use; **the model accepts or refers, never declines**; calibration shown at the acceptance threshold | You quantify the adverse-selection risk of the auto-accept rule and the monitoring that would catch it |

> **The trap in this one:** wearable data is a proxy for wealth and health literacy. The fairness finding is hidden in the feature, not the model.

---

## Exercise 19 — Australia: autonomous low-value claims under CPS 230

**⏱ 75 min · Instrument: [§26.3](./26-regulatory-requirements-apac.md#263-australia--the-standards-that-never-say-ai) + [§27](./27-end-to-end-agentic-claims.md) · Output: a one-page recommendation, scored against the rubric below**

**The scenario.** An Australian general insurer wants an agent to settle household claims under A$3,000 end to end. The prudential standard on operational risk and material service providers applies to the model vendor and the cloud host.

**The task.** Place the agent on the autonomy ladder, define the stop conditions, and map the vendor chain to the standard's concepts: critical operations, tolerance levels, service-provider register, exit.

**The format.** *Fifteen minutes to a written hypothesis, sixty to a recommendation.* Write the hypothesis first and do not edit it afterwards; the recommendation is then scored partly on whether it changed the hypothesis, and why.

### Rubric

| Level 2 | Level 3 — the bar | Level 4 |
|---|---|---|
| Names a pattern and a regulator | Rung and stop conditions stated; the **tolerance level** for the claims process defined in time and error terms; vendor chain mapped to the register; a tested fallback to manual handling | You show the failure that the standard is written for — the vendor outage during a catastrophe — and the rehearsed response |

> **The trap in this one:** an autonomous agent is proposed for a catastrophe event, when volume spikes and fraud pressure rises together. Autonomy should *fall*, not rise, in the surge.

---

## Exercise 20 — India life: vernacular sales and protection-gap products

**⏱ 75 min · Instrument: [§26.1](./26-regulatory-requirements-apac.md#261-india--building-while-the-rules-are-being-written) + [§21](./21-life-health-economics.md) · Output: a one-page recommendation, scored against the rubric below**

**The scenario.** An Indian life insurer wants a multilingual assistant for agents and customers selling term and savings products across eight languages, with a goal of lifting persistency, not just sales.

**The task.** Decide where the assistant may explain a product and where it must stop (suitability, illustration, claims promise). Specify the mis-selling controls and the measure that proves persistency improved.

**The format.** *Fifteen minutes to a written hypothesis, sixty to a recommendation.* Write the hypothesis first and do not edit it afterwards; the recommendation is then scored partly on whether it changed the hypothesis, and why.

### Rubric

| Level 2 | Level 3 — the bar | Level 4 |
|---|---|---|
| Names a pattern and a regulator | Suitability and illustrations produced by **deterministic systems**, not the model; the assistant explains and escalates; language-wise accuracy floors; persistency measured against a holdout over a long enough window (the [§21.5 timing problem](./21-life-health-economics.md#215-the-timing-problem--and-how-to-build-a-case-around-it)) | You show how the sales incentive interacts with the assistant's behaviour, and design against it |

> **The trap in this one:** a sales assistant is optimised for conversion; the regulator and the customer care about persistency three years later. The metrics point in opposite directions on day one.

---

## What to do with the artifacts

**Nine of the first twelve are portfolio pieces, and they are worth more assembled than scattered.** Where each goes:

| Artifact | Where it belongs |
|---|---|
| Exercises 1–2 — scored portfolio, business case | The **strategy** evidence. Maps to [`portfolio.md`](../insurance-ai-product-strategy-program/portfolio.md)'s case-study 5 |
| Exercises 3–6 — boundary, gold set, gate, label capture | The **craft** evidence. These are the four that most reliably surprise an interviewer, because almost nobody brings them |
| Exercises 8–10 — stories, experiment, Stage 3 pack | The **delivery** evidence |
| **Exercise 11 — the shipped thing and its write-up** | ⚠️ **The one to lead with.** It is the only artifact that proves you did something rather than analysed something |
| Exercise 12 — the teardown file | Not a portfolio piece. **It is the raw material for a [POV](./15-lead-strategist-craft.md#1511-the-pov-that-gets-argued-with--the-outline)** — twelve teardowns contain at least one argument worth publishing |

**Making them visible** — the guide covers this as *market shaping*, not as job-seeking: [§15.1](./15-lead-strategist-craft.md#151-market-shaping) on shaping a market you operate in, [§15.1.1](./15-lead-strategist-craft.md#1511-the-pov-that-gets-argued-with--the-outline) on the POV that gets argued with rather than agreed with, and [§12](./12-consulting-gtm-executive-craft.md) on executive communication. The programme's [`job-readiness.md`](../insurance-ai-product-strategy-program/job-readiness.md) carries ten assessment questions, a rubric and five hostile objections.

> **What is deliberately *not* here, stated so it is a decision:** **CV writing, interview tactics, application strategy and platform-specific posting advice.** They are below this guide's stopping condition and they change faster than anything else in it. **The guide's position is that the artifact is the differentiator and the packaging is not** — an exercise-11 write-up with an honest failure list does more than any framing of it, and if that is wrong, it is wrong in a direction you can correct in an afternoon.

---

## 43.3 The boundary applied to practice

| You may | You may not |
|---|---|
| Use these artifacts as the **starting shape** for a client engagement | Present a worked solution from this section as **your analysis of their business** |
| Reuse the rubrics to assess your own team | Treat a level-4 score as evidence of anything beyond this exercise |
| Substitute your real portfolio for Meridian | Use Meridian's figures as **benchmarks** — they are constructed |

> **The honest limit of this section:** an exercise scored by its own rubric is a **self-assessment**, and self-assessment is generous. **The only real test is the one in exercise 10 — a person you did not brief, asking a question you did not choose.** Everything before it is preparation for that.

---

## 43.4 Metrics — how you know the practice worked

| Signal | Reads |
|---|---|
| **Time to produce, second attempt** | Fluency. Exercise 3 should take 45 minutes the first time and 15 the second |
| **Rows scored below level 3** | Where your depth is thinner than you think. **Cluster them by section, not by exercise** |
| **Artifacts reused in real work within 90 days** | The only external validation available here |
| **Questions you could not answer in exercise 10** | The drill list to run against [§27.13](./27-end-to-end-agentic-claims.md#2713-defense-drills) and [§36](./36-model-risk-management.md) |

---

## 43.5 Failure modes

| # | Failure | The tell |
|---|---|---|
| **1** | **Reading the solution first** | Your answer has the solution's structure and none of its reasoning. Unfixable — the exercise is spent |
| **2** | **Polishing exercise 1 for a week** | The portfolio scoring is a 90-minute artifact; treating it as a deliverable is the [§41](./41-operating-rhythm-and-sustainability.md) failure |
| **3** | **Scoring yourself level 4 throughout** | Nobody scores level 4 on first attempt on all ten rows. **If you did, you scored the rubric rather than the work** |
| **4** | **Skipping exercise 10** | It is the only one with an external check, and it is the only one that counts |
| **5** | **Using Meridian's numbers with a client** | They are constructed. This is a source-discipline failure, and it is the one that ends credibility permanently |

---

## 43.6 Consulting lens

**These exercises are also a hiring and development instrument.** Exercise 1 discriminates strategic judgement in ninety minutes better than an hour of interview, because a candidate who scores A and B as competitors has told you something specific about how they think.

| Use | How |
|---|---|
| **Assessing a candidate** | Exercise 1 plus exercise 3. Ninety minutes, and the kill list reveals more than the ranking |
| **Onboarding a new PM onto an account** | Exercises 3, 4 and 8 **on the real product** — they produce artifacts the team needs anyway |
| **A capability-transfer close** ([§31.6](./31-the-engagement-scoping-to-exit.md)) | Have the client's PM run 3, 5 and 10 on their own product. **If they can, the transfer happened.** If they cannot, you know what to teach in the remaining weeks |

> **The line for a client sponsor:** ***"Capability transfer isn't a workshop. It's your PM producing the boundary specification without me in the room, and me scoring it."***

---

## 43.7 Defense drills

### Drill 1 — your practice lead

> ***"We don't have time for exercises. Put them on a real account and they'll learn."***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"They will — and the client pays the tuition."** Name the specific first-attempt errors this section is built from: scoring the enabler and the value case as competitors, claiming FTE savings as margin, a business case with a blank downside line. **Then offer the compressed version** — exercises 1, 3 and 10 are five hours total and catch all three | **Strongest.** It accepts the constraint, prices the alternative in client damage, and arrives with a smaller ask |
| 2 | *"Exercise 10 doubles as the Stage 3 pack they'd have to write anyway."* Reframe as work, not training | Good and practical; slightly undersells the diagnostic value |
| 3 | *"Learning on live accounts is how we got the last two escalations."* | ⚠️ True and accusatory. **Only if you have the standing, and never in front of the team** |

**What loses the room:** defending it as professional development. **Nobody has budget for development; everybody has budget for not repeating last quarter's mistake.**

### Drill 2 — a sceptical senior engineer

> ***"These are PM exercises. None of them involve writing code, so what do they prove?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"They prove the specification is buildable — which is the thing you complain we don't do."** Point at exercise 8: acceptance criteria that name a gold-set slice and run in CI, and a wrong-answer path inside the story. **"If I get this wrong, you find out at demo. That's what these prevent."** | **Strongest.** It reframes the exercises as an engineering benefit, which is true, and it is the framing that gets an engineer to help you review them |
| 2 | *"Correct — the stopping condition is deliberate. §43 stops where engineering starts, and the rubric doesn't score anything you'd build."* | Honest and slightly defensive |
| 3 | *"Exercise 5 produces a gate you'd implement."* | Narrow — answers with one example and concedes the general point |

**What loses the room:** claiming they make you technical. **They do not, they are not meant to, and the guide says so in twenty stopping conditions.**

### Drill 3 — yourself, at exercise 4

> ***"I already know how to spec a gold set. I'll skip to exercise 10."***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **Do exercise 4 and time it.** If it takes under 30 minutes and scores level 3 on all five rows, skip — you were right, and now you have evidence. **The claim and the test cost the same twenty minutes** | **Strongest.** It converts a self-assessment into a measurement, which is rule 1 of this guide applied to yourself |
| 2 | *"Do only the inter-rater agreement row."* It is the row most often skipped by people who know the rest | Efficient; risks missing the independence row, which is newer |
| 3 | *"Skip it."* | ⚠️ Sometimes correct. **The cost of being wrong is that you build exercise 10 on a weak foundation and never learn which part failed** |

**What loses the room — your own:** skipping and then scoring exercise 10 badly without knowing why. **The exercises are sequenced so that a failure downstream is diagnosable upstream.**

---

## Exit checklist — Section 43

- [ ] I have completed exercises **1, 3 and 10** at minimum, in writing
- [ ] I scored myself against each rubric **before** reading the worked solutions
- [ ] I can state which rows I scored below level 3, and which sections they point at
- [ ] I found the **A-and-B-are-the-same-programme** finding in exercise 1, or understand why I missed it
- [ ] My exercise 2 business case has a **quantified downside line**
- [ ] My exercise 3 boundary names an **enforcement point** for every "may not" row
- [ ] My exercise 6 specification has the **rights row filled**
- [ ] I have defended exercise 10 to a real person who did not read this section
- [ ] I can name the question from that defence I answered worst
- [ ] I have **not** used Meridian's figures with a client
- [ ] **Exercise 11: I have shipped one small thing that runs**, with a PRD, a decision log and an eval harness someone else can re-run
- [ ] My exercise 11 write-up names **at least two things that did not work**, and one I got wrong and undid
- [ ] I can say where I stopped on the build, and why stopping there is defensible
- [ ] **Exercise 12: I have torn down at least three AI products**, and I can state what each does when it is wrong
- [ ] I keep the teardowns in one file, and I can name the pattern across them
- [ ] **Exercises 13–20: I have run at least three of the regional cases** in the fifteen-minute / sixty-minute format, and wrote my hypothesis down before my recommendation
- [ ] For one regional case I can state **what changed in the product** because the market changed, as distinct from what changed in the paperwork

---

## 43.8 Source ledger

| # | Claim | Grade | Basis |
|---|---|---|---|
| 1 | Meridian Insurance and all its figures | **⚠️ D — illustrative construction** | Every number is chosen to make the exercises work: £420m GWP, 101.4% combined ratio, 88,000 claims, £2,150 average motor settlement, 38% broker PDFs. **Internally consistent, externally unverified, and not a benchmark.** Do not quote any of it |
| 2 | The four-level rubric | **Position** — a constructed instrument | Built for this section. Level 3 is set at *"insurance-specific, numerically grounded, names its exclusions"* because that is the guide's own standard for a section |
| 3 | *"A and B are the same programme"* — the exercise-1 finding | **Position**, argued | Follows from triage requiring extracted fields. **Constructed to be discoverable**; it is a teaching device, not a claim about any real portfolio |
| 4 | The £2.3m-per-1%-of-settled-amount figure | **Arithmetic on constructed inputs** | 88,000 × £2,150 × 1% ≈ £1.89m for motor alone; ~£2.3m blended with household. **The arithmetic is exact; the inputs are chosen** |
| 5 | Vendor pricing (£340k/yr vs £400k build) in exercise 7 | **⚠️ D — chosen** | Set to make the decision genuinely close. **Real vendor pricing varies by an order of magnitude** and this must not be used as a reference point |
| 6 | Timeboxes (45 min – 3 hr) | **Position** | Estimated from the artifact's length and the instrument's field count. **Untested against a cohort** — treat as a starting calibration |
| 7 | *"Self-assessment is generous"* | **Position**, and the reason exercise 10 exists | Widely held; **not measured here.** Stated so the section's own limits are on the record |
| 8 | Exercise 11's five deliverables, and *the write-up is the one that gets you hired* | **Position**, argued — and the section's most opinionated claim | Argued from what a decision log evidences that a demo does not. **Not measured, and hiring practice varies.** Offered as a bet worth taking because the artifact is useful regardless of who reads it |
| 9 | *"≥20 eval cases is enough"* | **Position** — a deliberately low bar | Chosen so the harness gets built at all. **It is far below [§4.1.3](./04-ai-evaluation-quality-assurance.md#413-sizing--how-big-does-the-set-need-to-be)'s sizing guidance for a real product**, and it is a practice threshold, not a launch one. Do not carry this number into a client conversation |
| 10 | *"Most shipped AI features are silently wrong"* (exercise 12) | **Position** — an observation offered to be tested | Stated as a prediction about what your own teardowns will find, **not as a survey result.** If your twelve teardowns disagree, the observation is wrong and yours is the evidence |
| 11 | Exercises 13–20: eight regional scenarios | **D** — illustrative constructions | Regulatory frames are those of §19 and §26 as dated 2 Oct 2026; none is a description of a real insurer |

---

## 43.9 Further reading

| Where | What it adds |
|---|---|
| [Section 02 §2.3](./02-ai-product-strategy.md#23-the-allocation-model) | The instrument exercise 1 runs |
| [Section 10 §10.2](./10-ai-economics-value-realisation.md#102-the-cost-side-in-full) | The cost lines exercise 2 must not omit |
| [Section 27](./27-end-to-end-agentic-claims.md) | The same journey, narrated rather than practised — **read it after exercise 10, not before** |
| [Section 18](./18-ai-product-process-documentation.md) | The stage model exercise 10 produces a pack for |
| [Section 04 §4.1.6](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) | The specification exercise 4 fills |
| [Section 42 §42.2.1](./42-the-data-flywheel.md#4221-the-instrument--the-label-capture-specification) | The specification exercise 6 fills |
| [Section 44](./44-the-cxo-faq.md) | The questions behind exercise 10's defence, for every section |
| [Section 30](./30-the-pm-build-stack.md) | The build stack exercise 11 runs on, and the demo-to-production cliff it is designed to expose |
| [Section 04 §4.1.3](./04-ai-evaluation-quality-assurance.md#413-sizing--how-big-does-the-set-need-to-be) | Real gold-set sizing — exercise 11's 20 cases is a practice floor, not this |
| [Section 31 §31.6](./31-the-engagement-scoping-to-exit.md) | Capability transfer, which these exercises are the test of |

---

→ Next: **[Section 44 — The CXO FAQ](./44-the-cxo-faq.md)** — the questions you will actually be asked, section by section
← Back to **[Learning Guide home](./README.md)**
