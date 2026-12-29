# Section 36 — Model Risk Management: The Function Between You and the Regulator

**The assurance layer · Thirty-sixth in the [build order](./README.md#build-order) · The function that can stop you, and the one you meet last**

> **[Section 18](./18-ai-product-process-documentation.md) tells you which documents to produce. [Section 19](./19-regulatory-requirements-by-region.md) and [Section 26](./26-regulatory-requirements-apac.md) tell you which rules apply.** Between them sits a function neither describes: **model risk management** — the second line that independently validates what you built, decides its materiality, and can refuse it. In a UK or EU insurer it has a reporting line to the board and the standing to stop a launch.
>
> **The T-shape stopping condition:** deep enough when you can **pass an independent validation without a surprise**, and explain to a validator why a GenAI system does not fit the inventory they already have. Too deep when you are writing the validation report yourself — **which you must not do, and §36.2 explains why.**

**The measured gap this closes.** Against the thirty-five sections before it:

| Term | Files, before this section |
|---|---:|
| `SR 11-7` · `board report` · `ORSA` | **0** |
| `three lines` | 2 — both in passing |
| `internal audit` | 1 |
| `model risk` | 11 — always as a risk *to be managed*, never as **a function with people in it** |

That last row is the gap. The guide has referenced model risk thirty times as a concept and never once as **the department that will read your file.**

---

## Visual overview — three lines, and where an AI product sits

```mermaid
flowchart TB
    subgraph L1["<b>FIRST LINE</b> — owns and runs it"]
        A["Product · engineering ·<br/>the business function<br/><b>You are here</b>"]
    end
    subgraph L2["<b>SECOND LINE</b> — independently challenges it"]
        B["Model risk · risk ·<br/>compliance · the DPO<br/><b>Can refuse</b>"]
    end
    subgraph L3["<b>THIRD LINE</b> — assures the first two"]
        C["Internal audit<br/><b>Reports to the audit committee</b>"]
    end

    L1 -->|"submits for validation"| L2
    L2 -->|"opinion + conditions"| L1
    L2 -->|"aggregate model risk"| D["<b>BOARD · RISK COMMITTEE · ORSA</b>"]
    L3 -->|"tests whether<br/>1 and 2 actually work"| D

    style L1 fill:#14532d,color:#fff
    style L2 fill:#1e3a5f,color:#fff,stroke-width:3px
    style L3 fill:#78350f,color:#fff
    style D fill:#1e3a5f,color:#fff,stroke-width:2px
```

> **The structural point most product managers miss:** *the second line does not report to you, and its budget does not depend on your launch.* **That independence is the entire point of it** — and it is why "our data science lead reviewed the model" is not validation, however senior the lead.

---

## 36.1 The three lines, and what each actually does to an AI product

| Line | Who | What they do to your product | What they cannot do |
|---|---|---|---|
| **First** | Product, engineering, the business owner | **Own the outcome.** Build it, evidence it, run it, monitor it | Validate it. You cannot independently challenge your own work |
| **Second** | Model risk, risk, compliance, DPO | **Independently validate.** Form an opinion, set conditions, tier it, refuse it | Build it, or fix it for you |
| **Third** | Internal audit | Test whether lines one and two **did what they say they do** | Anything about the model itself — they audit the *process* |

**The most common first-line mistake is treating validation as a review to be passed rather than a challenge to be answered.** A validator who finds nothing has usually not been given enough to find something, and the file that comes back with no conditions is not a good sign — it is an incomplete engagement, and it will be re-opened by the third line eighteen months later.

> **The practical consequence for a product manager:** ***engage the second line at Stage 2, not at Gate C.*** [§18's](./18-ai-product-process-documentation.md#181-the-stage-model) regulatory classification already happens at Stage 2; the validation conversation belongs in the same meeting. **A validator who first sees the product at the launch gate has every incentive to be conservative**, because they are being asked to form an opinion under time pressure on something they had no part in shaping.

---

## 36.2 What independent validation actually means

Three properties, and all three must hold:

| Property | Test |
|---|---|
| **Separate reporting line** | Does the validator's appraisal depend on your launch happening? If yes, they are not independent |
| **Separate incentive** | Is their objective *"models are sound"* or *"products ship"*? |
| **Access to everything, including the failures** | A validator shown only the good results has validated a presentation |

> **"Our data science team peer-reviewed it" is not validation.** It may be excellent engineering practice and it fails all three tests. **The distinction is not pedantry** — it is the thing internal audit and a regulator will both check, and it is checked by looking at an org chart, which takes one minute.

**The corollary, and it is uncomfortable:** *you must not help write the validation report.* Supplying evidence, answering questions and correcting factual errors is correct and expected. **Drafting the conclusion is not**, and a validator who asks you to is creating a finding for both of you. This is the [§18 rule](./18-ai-product-process-documentation.md#182-the-documentation-set) — *a model may assemble evidence; it may never attest to it* — with the word "model" replaced by "you".

---

## 36.3 The twelve questions a validator asks

*The instrument. Have the answer to each before you submit, and the validation becomes an exchange rather than an excavation.*

| # | Question | What a good answer looks like |
|---|---|---|
| **1** | **What decision does this model support, and what is its materiality?** | The decision, the volume, the financial exposure — §36.4's tiering |
| **2** | **Is the approach conceptually sound for the problem?** | Why this [family](./35-model-families.md#351-the-mapping--problem-shape-to-family), and what was rejected |
| **3** | **What data was it built on, and is that data representative of use?** | Provenance, coverage, the [input mix](./33-document-and-multimodal-ai.md#331-the-document-zoo--and-why-the-input-mix-is-the-specification) |
| **4** | **Is the data permissible for this purpose?** | [§23.6's rights register](./23-data-product-management.md#236-rights--the-constraint-nobody-models), and the DPIA |
| **5** | **How was it tested, and against what?** | The [gold set](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification), its provenance, and **who adjudicated it** |
| **6** | **What is the outcomes analysis?** | Live performance against expectation — not the test-set score |
| **7** | **What did you benchmark it against?** | The status quo, a simple baseline, or a challenger. **"Nothing" is a finding** |
| **8** | **What are its known limitations?** | ⚠️ **The question that separates good files from bad ones.** See below |
| **9** | **How is it monitored, and who acts on the monitoring?** | [Day-2 cadence](./27-end-to-end-agentic-claims.md#277-day-2--what-running-it-actually-looks-like), named owner, thresholds |
| **10** | **What are the controls around it, and are they in code?** | The [boundary specification](./27-end-to-end-agentic-claims.md#2723-the-boundary-specification); prompt-level rules will be challenged |
| **11** | **Who is accountable, by name?** | [§03.2](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) |
| **12** | **What happens when it fails, and who stops it?** | [Framework 11](./14-ai-failure-exit-recovery.md#1410-framework-11--the-ai-failure--recovery-plan), pre-committed kill criteria |

> **Question 8 is the one that decides how the rest of the validation goes.** A file that volunteers its limitations — *"accuracy on handwritten documents is materially lower and those are routed to humans"*, *"the model has not been tested on the Gulf book"* — reads as a team that understands its product. **A file that claims no material limitations reads as a team that has not looked**, and the validator's job then becomes finding what you missed, which is a slower and more adversarial process with a worse outcome.

---

## 36.4 The model inventory, and why GenAI breaks it

**Every regulated insurer maintains a model inventory** — a register of models with an owner, a tier, a validation date and a review cycle. **It was built for actuarial and pricing models**, and those have a shape GenAI does not:

| The inventory assumes | GenAI reality |
|---|---|
| A model is a **versioned artifact** | The weights are a vendor's, and **they can change without a release of yours** ([§13.5.2](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see)) |
| Behaviour changes when the model changes | Behaviour also changes when **a prompt, a retrieval index or a document corpus** changes |
| One model, one decision | One model, **many decisions**, some not anticipated at registration |
| Validation has a **shelf life in years** | The system is materially different in **months** |
| The model is **inside the perimeter** | It is an API call to a third party, with a [fourth party](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see) behind it |

> ### The finding
>
> **Most model inventories have no category for a system whose behaviour changes without anyone releasing anything** — and that is not a documentation problem, it is a **control** problem. If the register records a model that was validated in March, and the provider silently upgraded in April, **the inventory now describes something that no longer exists.**
>
> **The fix is not a new inventory. It is three added fields:** the **model and version identifier recorded on every transaction** ([§4.3.1.1](./04-ai-evaluation-quality-assurance.md#4311-traces-and-spans--the-unit-you-actually-debug)), the **prompt and index version**, and a **change trigger** — the list of events that force re-validation. Provider upgrade is one of them.

**And the registration question you will be asked, which has no settled answer:** *is a prompt a model?* The defensible position is **materiality, not mechanism**: register the **system that makes or materially influences the decision**, whatever it is built from. A prompt that routes a claim to a human is part of a registered system. A prompt that formats a summary is not. **Argue it on what the thing decides**, and write the reasoning down, because you will be asked again.

---

## 36.5 Tiering by materiality

Not every model gets the same treatment, and the [right-sizing rule from §18.3](./18-ai-product-process-documentation.md#183-right-sizing--the-rule-that-stops-this-becoming-bureaucracy) applies here in the second line's own language:

| Tier | Criteria | Validation | Review cycle |
|---|---|---|---|
| **1 — High** | Affects a customer outcome, pricing, reserving, capital, or an automated decision at volume | **Full independent validation**, with outcomes analysis | Annual, plus on every change trigger |
| **2 — Medium** | Influences a human decision at volume; material operational reliance | Independent review, lighter | Every 1–2 years |
| **3 — Low** | Internal productivity, no customer or financial decision | Registered, self-assessed | On material change |

**Two placements worth arguing carefully**, because they are contested and consequential:

- **A "human-in-the-loop" system is not automatically Tier 2.** If the human approves 99% of outputs in eight seconds, the system is making the decision — and [§27's](./27-end-to-end-agentic-claims.md#2710-metrics) override-rate-with-review-duration metric is the evidence a validator will ask for. **Claiming human oversight without measuring it is the fastest way to have your tier raised for you.**
- **A retrieval system that answers coverage questions is Tier 1**, even though it "only provides information", because the information determines a customer outcome. Arguing it down is a losing position and it costs credibility on the rest of the file.

### 36.5.1 A nine-dimension risk matrix — scoring a use case before tiering it

*[The tier table](#365-tiering-by-materiality) tells you what a tier gets. This is how a use case arrives at a tier without anyone arguing from adjectives.*

Score each dimension **Low / Medium / High**. The tier is set by the **highest** score on dimensions 1–4 (consequence) and **raised one step** if three or more of dimensions 5–9 (exposure) are High.

| # | Dimension | High means |
|---|---|---|
| 1 | **Customer harm** | A customer outcome, price or claim decision changes |
| 2 | **Regulatory exposure** | A high-risk or conduct-regulated use ([§19](./19-regulatory-requirements-by-region.md)) |
| 3 | **Financial exposure** | Material reserve, premium or payment effect; capital implications |
| 4 | **Autonomy** | Acts without a named human before it takes effect (rung 4+) |
| 5 | **Data sensitivity** | Health, financial-vulnerability or other special-category data |
| 6 | **Explainability need** | The customer or regulator is entitled to a reason |
| 7 | **Third-party dependency** | Model, data or hosting sits with a vendor |
| 8 | **Reversibility** | A wrong output cannot be undone cheaply |
| 9 | **Scale** | Volume makes a small error rate a large absolute number |

**Seven illustrative placements** *(graded D — the reasoning, not the verdicts, is the lesson):*

| Use case | Highest consequence | Exposure Highs | Tier |
|---|---|---|---|
| Internal meeting summariser | Low | 0 | **3** |
| Claims-handler copilot (suggests, human sends) | Medium | 2 (data, scale) | **2** |
| Customer coverage Q&A | High (1) | 3 (explainability, data, scale) | **1**, raised to the top of it |
| Fraud referral scoring | High (1, 2) | 4 | **1** |
| Underwriting triage (rank, never decline) | Medium | 3 | **2 → 1** by the raise rule |
| Straight-through low-value claim payment | High (3, 4) | 3 | **1** |
| Pricing model | High (1, 2, 3) | 5 | **1**, full independent validation |

**Rule that stops gaming.** A use case cannot be moved *down* a tier by redefining its autonomy in the same document that scores it — the second line scores what the system *can* do, not what the pitch deck says it will do.

---

## 36.6 Monitoring is a second-line obligation, not a first-line courtesy

**The first line monitors to run the product. The second line requires monitoring as a condition of the model remaining valid.** The distinction matters because it changes who can switch it off:

| | First line monitors | Second line requires |
|---|---|---|
| Purpose | Operate, improve | **Confirm the validation still holds** |
| If it stops | A blind spot | **The validation lapses.** The model is no longer approved |
| Reported to | The product owner | **The risk committee** |

> **So the monitoring you designed in [§27.7](./27-end-to-end-agentic-claims.md#277-day-2--what-running-it-actually-looks-like) is doing two jobs**, and the second one is the reason it cannot be quietly de-scoped when the team is busy. **A dropped holdout is not only a lost measurement — it is a validation condition breached**, and that is a reportable item rather than a backlog decision.

### 36.6.1 The AI Control Tower — what the portfolio view has to carry

*"AI Control Tower" is the term some vendors and several CIOs use for one place that shows every AI use case the firm runs. It is the [model inventory](#364-the-model-inventory-and-why-genai-breaks-it) joined to monitoring. The specification matters more than the product name — **any tool is a Control Tower if its rows have these fields, and none is if they are free text.***

| Group | Fields (one row per use case in production) |
|---|---|
| **Identity** | Use-case ID · owner (named) · business line · pattern ([§46.4](./46-choosing-the-pattern.md#464-the-pattern-catalogue)) · model(s) and versions · vendor · date live |
| **Risk** | Tier ([36.5](#365-tiering-by-materiality)) · nine-dimension scores ([36.5.1](#3651-a-nine-dimension-risk-matrix--scoring-a-use-case-before-tiering-it)) · regulatory class (e.g. EU high-risk yes/no/under review) · autonomy rung · maximum-damage figure |
| **Evidence** | Last validation date · scorecard result vs agreed thresholds · gold-set version · last red-team · open findings · **last time the rollback was rehearsed** |
| **Performance** | Accuracy / groundedness · override rate with review time · drift status · incident count (90 days) |
| **Economics** | Cost per transaction · value per AI-assisted transaction ([§10.3.2](./10-ai-economics-value-realisation.md#1032-value-per-ai-assisted-transaction--the-unit-that-survives-a-change-of-model)) · touch rate · benefit realised vs case |
| **Controls** | Guardrail layers present ([§20.3.2](./20-tooling-and-the-steps-that-run-it.md#2032-the-eight-layers--where-the-six-kinds-sit-in-a-running-system)) · `not_run` count · kill-switch owner · exit plan tested |
| **Status** | Proposed → pilot → live → watch → retiring; **the retired and killed rows stay visible** |

**Three rules.** (1) **A row with an empty field shows red, not blank** — silence must not read as health. (2) **Fields come from the systems of record (CI, the trace store, the override log), not from a form** — the same documents-versus-evidence test as [§20.4](./20-tooling-and-the-steps-that-run-it.md#the-buy-trap--documents-versus-evidence). (3) **It is read by the second line and the board, so it is built to the second line's field list, not the product team's.** *Graded D: a specification argued from the inventory and monitoring requirements above; no vendor's actual schema is claimed.*

### The model lifecycle, as the second line sees it

```mermaid
stateDiagram-v2
    [*] --> Proposed
    Proposed --> Inventoried: registered with owner and purpose
    Inventoried --> Tiered: materiality scored
    Tiered --> Built
    Built --> Validated: independent validation for Tier 1, lighter review below
    Validated --> Approved: signed by the second line
    Approved --> Live: released through the gate
    Live --> Watch: drift, breach, incident or provider change
    Watch --> Live: cleared
    Watch --> Revalidation: material change
    Revalidation --> Validated
    Live --> Retired: replaced or no longer needed
    Watch --> Retired: kill decision
    Retired --> [*]
```

> **Two transitions most firms do not have:** *Live → Watch* on a **provider change** (a vendor model updated under you is a material change until a regression run says otherwise — [§36.4](#364-the-model-inventory-and-why-genai-breaks-it)), and *Watch → Retired* as a **decision on evidence**, not abandonment. A lifecycle with no exit is an inventory that only grows.

---

## 36.7 The board, the risk appetite statement, and the ORSA

AI reaches the board through three doors, and a product manager should know which one their product goes through:

| Door | What it says | What it needs from you |
|---|---|---|
| **The risk appetite statement** | How much model risk the firm is willing to run, and where | Your product's tier and exposure, aggregated with everything else |
| **The ORSA** *(Own Risk and Solvency Assessment)* | The firm's own view of its risks and whether it holds enough capital | **AI as an operational risk**, with a scenario: *what does a systematic model failure cost?* |
| **Board / risk committee reporting** | Aggregate model risk, material findings, overdue validations | Your validation status, your open conditions, your incidents |

> **The ORSA connection is the one strategists miss, and it is the one that makes AI a board topic rather than a technology topic.** [§14.1](./14-ai-failure-exit-recovery.md#141-why-ai-failure-is-structurally-different) establishes that AI failures are **correlated and systematic** — a mispricing model does not misprice one risk, it misprices a quarter of them the same way. **Correlated, systematic, and unbounded is precisely the profile an ORSA scenario exists to capture**, and an AI portfolio that has never been scenario-tested in the ORSA is an operational risk the firm has not sized.

**The one-line version for a board paper:** *"our AI exposure is concentrated in three Tier 1 systems, all dependent on two external providers; a systematic failure in any one affects between 4% and 11% of decisions in its line, and the scenario is modelled in the ORSA at £Xm."* **If you cannot produce that sentence, the aggregate view does not exist** — and aggregate is the only view the board has.

### 36.7.1 What examiners are being equipped to ask — 2026

The board door is the one you choose; the supervisor's door is the one that opens whether you chose it or not. Three 2025–26 developments are worth knowing because each converts a *principle* into a *question that will be put to a named person*:

| Development | What it signals | The question to be able to answer |
|---|---|---|
| **NAIC, US states** — the AI Systems Evaluation Tool, now the **AI Risk Evaluation Supplement**, piloted by a group of states from March 2026 (a further draft and comment round ran into late September) | Market-conduct examiners are being given a standard way to ask an insurer *where* AI is used and *what governs it* | *"Show me your inventory of AI systems, and for each one the governance that applies."* The inventory in [§36.4](./36-model-risk-management.md) is the answer; a spreadsheet nobody maintains is not |
| **NAIC — third-party data and model vendors** | Regulators are working on how to oversee models the insurer did not build | *"Which of your models are vendor-supplied, and what could you show us about them?"* [§13.5.2](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see)'s register |
| **NY DFS** — told the Assembly insurance committees (16 Dec 2025) that the core obligations "are the same for manual processes as for AI models", and that review of new AI systems and datasets is being built into examinations | The regulator is *not* waiting for an AI statute | *"What changed in your underwriting or claims data in the last year, and who approved it?"* |
| **EIOPA, EU** — Opinion on AI governance and risk management (6 Aug 2025) | No new rules: it explains how Solvency II, the IDD, DORA and GDPR apply alongside the AI Act, proportionately to data scale, sensitivity and autonomy | *"Which of these is high-risk, and how do you know?"* — [§19.6.1](./19-regulatory-requirements-by-region.md) |

> **The pattern across all four: supervisors are asking for an *inventory* and an *owner* before they ask for a *metric*.** A firm that can produce the list, the tier, the named validator and the date of last review is in a different conversation from one that must first go and find out what it runs. **That is what makes the inventory the cheapest piece of governance and the most-skipped.** Note also what is *not* on the list: bank model-risk guidance such as the UK's SS1/23 binds banks, not insurers — borrow its structure, do not cite it as an insurer obligation ([ledger row 9](#3614-source-ledger)).

---

## 36.8 What the validator actually reads from §18's set

Of [the 37 documents](./18-ai-product-process-documentation.md#182-the-documentation-set), a validator reads a predictable subset first. Have these in a state you would submit today:

| Read first | Why |
|---|---|
| **The boundary specification** | It answers question 10 and half of question 2 |
| **The gold set specification and its provenance** | Question 5 — and **provenance is where files fail**, because a gold set built from settled outcomes ([§27.5.2](./27-end-to-end-agentic-claims.md#2752-the-gold-set-and-the-trap)) proves nothing |
| **Probabilistic acceptance criteria** | The stated bar, and whether it was met |
| **Model card and data sheet** | Questions 2, 3 and 8 |
| **DPIA and regulatory classification** | Question 4 |
| **Framework 11 and the kill criteria** | Question 12 |
| **The Day-2 monitoring plan with named owners** | Question 9 |
| **The decision-rights record** | Question 11 |

**The rest of the set exists and is rarely opened unless something above is weak** — which is the honest, useful version of [§18.3's](./18-ai-product-process-documentation.md#183-right-sizing--the-rule-that-stops-this-becoming-bureaucracy) right-sizing rule: **these eight are never dropped at any tier.**

---

## 36.9 The boundary applied to validation

| Activity | The first line may **propose** | Only the second line / a named human may **decide** |
|---|---|---|
| Materiality tier | Suggest one, with reasoning | **The tier** |
| Whether the approach is sound | Argue it | **The validation opinion** |
| Limitations | **Declare them** | Whether they are acceptable |
| Conditions on approval | Propose mitigations | **The conditions** |
| Whether monitoring may pause | — | **The second line.** It is a validation condition |
| Whether a change triggers re-validation | Notify the change | **The trigger list, agreed in advance** |
| The validation report | Supply evidence, correct facts | ⚠️ **Write it. Never you** |

> **The rule, and it is this guide's own through-line pointed at its author:** ***you may assemble the evidence; you may never attest to it.*** [§18](./18-ai-product-process-documentation.md#182-the-documentation-set) applies that to a model. **§36 applies it to you**, and the reason is identical: the party with an interest in the outcome cannot be the party that certifies it.

---

## 36.10 Metrics

| Metric | Read by |
|---|---|
| **Models registered vs models in production** | The gap is the finding. **It is rarely zero, and GenAI systems are where it hides** |
| Validations overdue, by tier | The risk committee |
| **Open validation conditions, and their age** | An ageing condition is an unmanaged one |
| Change triggers fired vs re-validations completed | Whether the trigger list is real |
| **Transactions with a recorded model version** | Should be 100%. Below that, outcomes analysis is not possible |
| Findings raised by internal audit on models | Whether lines one and two work as described |
| **Aggregate exposure by provider** | The concentration §36.7 needs for the board sentence |

---

## 36.11 Failure modes

| # | Failure | Cost |
|---|---|---|
| 1 | **Second line first engaged at Gate C** | Conservative opinion under time pressure; launch slips |
| 2 | **"Our data science team reviewed it"** | Not independent; a finding on an org chart |
| 3 | **File claims no material limitations** | The validation becomes an excavation |
| 4 | **GenAI system not in the inventory** | Unregistered model in production — a straightforward audit finding |
| 5 | **Model version not recorded per transaction** | Outcomes analysis impossible after a silent upgrade |
| 6 | **Human-in-the-loop asserted, never measured** | Tier raised by the validator, on your own missing evidence |
| 7 | **Monitoring de-scoped when the team got busy** | A validation condition breached, reportable |
| 8 | **No change trigger for provider upgrades** | The registered model is not the running model |
| 9 | **No aggregate view for the board** | AI exposure unsized in the ORSA |
| 10 | **Product manager drafts the validation conclusion** | A finding for both parties |

---

## 36.12 Consulting lens

**Five questions that assess an insurer's AI model risk position in one meeting:**

1. *"How many AI systems are in production, and how many are in the model inventory?"* — **lead with this.** The gap is almost never zero and it is checkable in an afternoon.
2. *"Who validates them, and who do they report to?"*
3. *"What triggers a re-validation, and is a provider model upgrade on that list?"*
4. *"Can you tell me which model version made a given decision last March?"*
5. *"What does your ORSA say about AI?"*

### Three ranked options — an insurer with eleven AI systems live and three in the model inventory

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Register all eleven now, tier them honestly, and validate in tier order.** Registration is cheap and it converts an undisclosed gap into a managed backlog **before** internal audit finds it | **Strongest.** Self-identifying is materially better than being found, and tiering means eight of them will need very little. Requires admitting the gap upward |
| **2** | **Fix the inventory's shape first** — add version, prompt and index identifiers and a change-trigger list — **then** register | The right long answer; it delays the disclosure, which is the risk |
| **3** | ⚠️ **Register the material ones only**, and document the reasoning for excluding the rest | Defensible **if** the reasoning is written and applied consistently. **Undocumented, it is the same gap with extra confidence** |

---

## 36.13 Defense drills

### Drill 1 — the model risk validator

> *"Your model card says accuracy is 94%. On what population, and how do I know it still is?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"On a stratified gold set of 400 documents adjudicated by the claims team, and you know it still is because the model version is on every transaction and we re-run the set on every change."** Then hand over the drift chart and the two known limitations before being asked — **handwritten inputs and the Gulf book, both routed to humans** | **Strongest.** It answers both halves, and volunteering the limitations is what turns a validation into a conversation rather than a search |
| **2** | **Show the outcomes analysis.** Test-set accuracy is a claim about the past; live performance against expectation is the answer to "still" | Precisely what question 6 asks for; requires it to exist |
| **3** | ⚠️ **Concede the weaker half.** If the population is not representative, say so and propose the re-baseline. **A validator who catches it costs far more than one who is told** | The right answer when it is true, and it is only credible if said first |

### Drill 2 — the Chief Risk Officer

> *"Is our GenAI assistant a model? Because it isn't in the inventory."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Judge it on what it decides, not on what it's built from."** It determines which claims go straight through, so it materially influences a customer outcome and it should be registered as Tier 1. **And the inventory needs three fields it doesn't have** — model version, prompt and index version, and a change-trigger list — because otherwise the register will describe something the provider has already replaced | **Strongest.** It answers the question, concedes the gap, and supplies the structural fix in the same breath |
| **2** | **Draw the line explicitly.** Register systems that make or materially influence decisions; exclude formatting and productivity uses, **with the reasoning written down** | Practical and consistent; needs the line to be applied evenly or it becomes a loophole |
| **3** | **Start with the count.** How many AI systems are in production versus registered? **Answer that first**, because the policy question is easier once the size of the gap is known | Sequencing rather than an answer; useful when the CRO is asking in good faith and does not yet know the scale |

### Drill 3 — the board risk committee

> *"Should we be worried about AI? Give us one number."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Three Tier 1 systems, two external providers, and a systematic failure in the largest affects roughly a tenth of claims decisions in motor — which is modelled in the ORSA."** Then the second sentence that matters: **AI failures are correlated rather than independent, so the right scenario is systematic, not a sample of individual errors** | **Strongest.** It gives them the number they asked for, the concentration behind it, and the one property that makes AI risk different from the risks they already understand |
| **2** | **Answer with the control, not the exposure.** Every one of them has pre-committed kill criteria and a named person who can halt it — **and the halt has been tested** | Reassuring and concrete; incomplete on its own, because a board asked about exposure |
| **3** | ⚠️ **Be honest if the aggregate does not exist.** *"I can give you it per product; we do not yet have the portfolio view, and that is the gap I would fix first"* | The right answer when true. **It buys more credibility than a confident partial number**, and it names your own next action |

---

## Exit checklist — Section 36

- [ ] I can describe the three lines and say what each can and cannot do to my product. **(L1/L3)**
- [ ] I can state the three properties of independent validation and why peer review fails them. **(L4)**
- [ ] I can answer all twelve validator questions without preparation. **(L4 — the section's core)**
- [ ] I can explain why volunteering limitations improves the outcome. **(L4)**
- [ ] I can explain why a GenAI system breaks a conventional model inventory, and name the three fields that fix it. **(L4)**
- [ ] I can tier a system by materiality and defend a contested placement. **(L3/L4)**
- [ ] I can explain why monitoring is a validation condition, not a courtesy. **(L4)**
- [ ] I can produce the one-sentence aggregate AI exposure statement for a board. **(L4)**
- [ ] I can name the eight documents a validator reads first. **(L2/L3)**
- [ ] I can say why I must not draft the validation conclusion. **(L4)**

---

## 36.14 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The three lines of defence model | **B** — a long-established governance structure | Universal in regulated financial services. **No primary source read here**; the structure is not in dispute |
| 2 | Independent validation requires separate reporting line and incentive | **B** | Standard model-risk practice, reflected in supervisory expectations across regimes |
| 3 | The twelve validator questions | **Position** — a constructed checklist | Assembled from the conventional validation dimensions — conceptual soundness, data, implementation, outcomes analysis, monitoring, governance. **The list is a preparation aid, not a standard** |
| 4 | Conventional model inventories do not accommodate silently-changing systems | **Position**, and mechanically clear | Follows from [§13.5.2](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see) and [§17.3](./17-ai-product-craft-what-changed.md#173-model-deprecation-as-a-scheduled-product-event). **Prevalence not measured** |
| 5 | Tiering criteria and review cycles | **Position** — illustrative | ⚠️ Firms' tiering schemes differ materially. **Use as a shape; adopt the firm's own scheme** |
| 6 | "Human-in-the-loop" claimed without measurement raises the tier | **Position**, argued | Consistent with [§27's](./27-end-to-end-agentic-claims.md#2710-metrics) override-rate argument and with [§03.2](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) |
| 7 | AI as an ORSA-relevant operational risk | **B/Position** | Follows from [§14.1's](./14-ai-failure-exit-recovery.md#141-why-ai-failure-is-structurally-different) correlated-failure argument. **Whether a given firm's ORSA covers it is a question, not a claim** |
| 8 | The board sentence and its figures | **⚠️ D — illustrative** | The percentages are invented. **The structure of the sentence is the durable part** |
| 9 | `SR 11-7` and equivalent supervisory guidance | **C** — named from general knowledge, **not read** | US banking guidance frequently cited as the reference model-risk framework. **Do not cite it to a client without reading it**; insurance supervisors differ |
| 10 | NAIC AI Systems Evaluation Tool → AI Risk Evaluation Supplement; 12-state pilot from 2 Mar 2026; further draft exposed 31 Aug 2026 with comments to 29 Sep | **B** — several trade and law-firm summaries agree | `naic.org` egress-blocked, **not read at source**. Draft status: **re-check before citing** |
| 11 | NY DFS testimony of 16 Dec 2025 ("same for manual processes as for AI models"; AI review integrated into examinations) | **B** | Reported from the hearing coverage and DFS-related summaries; quoted phrase is as reported. Circular Letter 7 (2024) remains the instrument for underwriting and pricing |
| 12 | EIOPA Opinion on AI governance and risk management, 6 Aug 2025: interprets existing sectoral law, adds no new rules, proportionate | **B** | `eiopa.europa.eu` not read at source |
| 13 | Nine-dimension risk matrix and the seven placements | **D** — argued construction | Illustrative scoring rule; each firm's model-risk policy governs |
| 14 | AI Control Tower field specification | **D** — argued construction | Derived from the inventory and monitoring requirements; not a vendor schema |

---

## 36.15 Further reading

| Where | What it adds |
|---|---|
| [Section 18 §18.2](./18-ai-product-process-documentation.md#182-the-documentation-set) | The document set §36.8 selects from |
| [Section 04 §4.1.2](./04-ai-evaluation-quality-assurance.md#412-provenance--what-each-kind-of-test-set-can-and-cannot-prove) | Provenance, where validation files most often fail |
| [Section 19](./19-regulatory-requirements-by-region.md) · [Section 26](./26-regulatory-requirements-apac.md) | The regimes the second line is interpreting |
| [Section 14 §14.1](./14-ai-failure-exit-recovery.md#141-why-ai-failure-is-structurally-different) | Why AI failure is correlated, which is the ORSA argument |
| [Section 27 §27.7](./27-end-to-end-agentic-claims.md#277-day-2--what-running-it-actually-looks-like) | The monitoring that is also a validation condition |
| [Section 13 §13.5.2](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see) | Why the registered model may not be the running model |
| [Module 33 — Responsible AI &amp; Fairness Engineering](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-33-responsible-ai-fairness-explainability-engineering.md) | Explainability evidence a validator will ask for |
| [Module 34 — AI Evaluation &amp; QA Engineering](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-34-ai-evaluation-qa-engineering.md) | The testing depth behind question 5 |

---

*Nothing here is legal, regulatory or actuarial advice. Model risk frameworks, tiering schemes and supervisory expectations differ by firm and jurisdiction; confirm against your own framework and supervisor before relying on any of it.*

→ Next: **[Section 37 — AI-Ready Data Pipelines: Integrity, Security, Accessibility](./37-ai-ready-data-pipelines.md)**
← Back to **[Learning Guide home](./README.md)**
