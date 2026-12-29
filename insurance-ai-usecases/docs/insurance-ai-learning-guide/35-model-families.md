# Section 35 — The Model Families, and What Each Is For

**The selection layer · Thirty-fifth in the [build order](./README.md#build-order) · Matching the problem shape to the machinery**

> **[Section 25](./25-the-ml-layer-under-the-product.md) teaches the *properties* of a model** — confusion matrices with costs attached, calibration, leakage, drift. It never says **which kind of model to reach for.** And in insurance the answer is very often not a language model at all: the highest-value predictive work is time series, graphs, survival curves and uplift, none of which appear anywhere in the preceding thirty-four sections.
>
> **The T-shape stopping condition:** deep enough when you can **hear a business problem, name the family it belongs to, and say what that family needs and what it cannot do.** Too deep when you are choosing a loss function.

**The measured gap this closes.** Against the thirty-four sections before it:

| Term | Files, before this section |
|---|---:|
| `time series` · `network analysis` · `anomaly detection` | **0** |
| `survival` · `churn` · `recommender` | **0** |
| `uplift` | 2 |
| `causal` | 3 |

The guide has spent thirty-four sections on GenAI, evaluation and governance. **A fraud ring is not a GenAI problem, and neither is lapse.**

---

## Visual overview — the question that picks the family

```mermaid
flowchart TB
    Q{"<b>What shape is the<br/>question?</b>"}

    Q -->|"which bucket?"| A["<b>CLASSIFICATION</b><br/>fraud referral · triage ·<br/>appetite screen"]
    Q -->|"how much?"| B["<b>REGRESSION</b><br/>severity · reserve ·<br/>repair cost"]
    Q -->|"how many, next period?"| C["<b>TIME SERIES</b><br/>exposure · frequency ·<br/>development"]
    Q -->|"when, and will it<br/>happen at all?"| D["<b>SURVIVAL</b><br/>lapse · time to settle ·<br/>time to report"]
    Q -->|"who is connected<br/>to whom?"| E["<b>GRAPH</b><br/>fraud rings · linkage ·<br/>broker networks"]
    Q -->|"what is unlike<br/>anything before?"| F["<b>ANOMALY</b><br/>new fraud patterns ·<br/>data quality"]
    Q -->|"who would change<br/>if I acted?"| G["<b>UPLIFT / CAUSAL</b><br/>retention · pricing ·<br/>intervention"]
    Q -->|"language, or<br/>a document?"| H["<b>GENAI</b><br/>everything in §24, §28, §33"]

    G -.->|"<b>the one most<br/>often got wrong</b>"| G2["<b>Propensity ≠ uplift.</b><br/>Targeting the likely<br/>is not targeting<br/>the persuadable."]

    style Q fill:#1e3a5f,color:#fff,stroke-width:2px
    style G fill:#14532d,color:#fff
    style G2 fill:#78350f,color:#fff,stroke-width:3px
    style H fill:#14532d,color:#fff
```

---

## 35.1 The mapping — problem shape to family

| Family | Answers | Insurance use | Needs | Fails at |
|---|---|---|---|---|
| **Classification** (GLM, GBM) | *Which bucket?* | Fraud referral, claims triage, appetite screening | Labelled outcomes, class balance handled | Explaining *why* at an individual level unless designed for it |
| **Regression** | *How much?* | Claim severity, initial reserve, repair cost | Outcome history with the target actually observed | Long-tail distributions — the mean is not the risk |
| **Time series** | *How many, next period?* | Exposure, claim frequency, development triangles | Long, stable history and a stationarity check | **Regime change.** A pandemic, a new peril, a rate change |
| **Survival / hazard** | *When, and will it happen at all?* | Lapse timing, time-to-report, time-to-settle | **Censored data handled properly** | Being modelled as classification, which is the usual error |
| **Graph / network** | *Who is connected to whom?* | Fraud rings, claim linkage, broker and repairer networks | Entity resolution first | Nothing, if entity resolution was wrong — then everything |
| **Anomaly / outlier** | *What is unlike anything before?* | Emerging fraud, data-quality breaks | A definition of "normal" that is maintained | Precision. It generates candidates, not conclusions |
| **Clustering** | *What natural groups exist?* | Portfolio segmentation, persona discovery | Nothing labelled — which is why it is reached for too early | Being treated as an answer rather than a hypothesis |
| **Uplift / causal** | *Who would change if I acted?* | Retention offers, price optimisation, intervention targeting | **A randomised holdout** ([§10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it)) | Being approximated by propensity — [§35.2](#352-propensity-is-not-uplift--the-most-expensive-substitution-in-insurance) |
| **Recommender** | *What next?* | Cross-sell, next best action | Interaction history | Cold start; and it will happily recommend an unsuitable product |
| **GenAI / LLM** | *What does this text or document say or mean?* | [§24](./24-rag-retrieval-product-design.md), [§28](./28-how-the-model-works.md), [§33](./33-document-and-multimodal-ai.md) | Documents, rights, retrieval | Arithmetic, determinism, and everything else in this table |

> **The single most useful sentence to carry out of this section:** ***if the question has a "when", it is survival; if it has a "who is connected", it is a graph; if it has a "would they have anyway", it is causal.*** Three phrases, and they redirect more insurance projects than any other test in the guide.

---

### 35.1.1 Optimisation — the family the map lacks

*Added in the October 2026 plan: the table above answers **"which bucket / how much / when / who is connected"**. It has no row for **"what is the best choice among options, given limits"** — the question reinsurance allocation, workload assignment and rate strategy actually ask.*

| | |
|---|---|
| **Answers** | *What is the best allocation under these constraints?* |
| **Three ingredients** | **Decision variables** (what can be chosen), an **objective** (what "best" means, as a formula) and **constraints** (what may not be violated) |
| **Insurance uses** | **Reinsurance programme allocation** (cessions under treaty limits and a risk appetite) · **adjuster and handler assignment** (workload, skill, SLA) · **repairer or supplier allocation** · **scheduling** (surveys, field visits) · **rate and price strategy** within floors · **portfolio steering** under accumulation limits |
| **Needs** | A written objective, constraints that are real and checkable, and the inputs (predictions from the families above) as numbers |
| **Fails at** | **Optimising the wrong objective precisely.** An optimiser delivers exactly what the formula says — including the loophole in it |
| **Relationship to the other families** | It *consumes* predictions (a severity estimate, a lapse probability) and *chooses*; a predictor does not choose |

> **The sentence to carry:** ***a prediction says what will probably happen; an optimisation says what to do about it — and it is only as wise as the objective someone wrote.*** The failure is rarely the solver. It is that the objective was inherited from a spreadsheet nobody questioned, or that a constraint lives in someone's head.

**Where this meets regulation — and why "researched first" mattered.** Optimisation applied to **price** is the one use where the objective itself can be unlawful or unfair:

- **UK.** In **January 2022** the FCA banned home and motor insurers from **price walking** — quoting an existing customer more at renewal than the equivalent new-business price. **It did not prohibit all optimisation**: uses that improve price efficiency or stimulate competition may be acceptable under safeguards.
- **US.** Since about 2015, roughly **twenty states** have prohibited or restricted **price optimisation** in personal lines through bans or bulletins, treating pricing on willingness to pay rather than risk as unfairly discriminatory. *(State lists change; verify the specific state.)*
- **The design consequence:** for a price-related objective the **objective function is a compliance artifact**. Classify it at Stage 2 ([§18](./18-ai-product-process-documentation.md#181-the-stage-model)), keep **floors, caps and the rate itself in the rating engine**, and record what the optimiser is and is not allowed to use as an input.

Operations optimisation (workload, scheduling, reinsurance allocation) carries no such restriction by itself, but **a Tier 1 model-risk treatment where it drives capital** ([§36.5](./36-model-risk-management.md#365-tiering-by-materiality)).

## 35.2 Propensity is not uplift — the most expensive substitution in insurance

**The setup.** A retention team wants to reduce lapse. The obvious approach: build a model that predicts who is most likely to lapse, and call them with an offer.

**That is a propensity model, and it targets the wrong people.**

Four groups exist, and only one is worth spending on:

| | **Would stay if contacted** | **Would leave if contacted** |
|---|---|---|
| **Would stay if not contacted** | **Sure things** — you paid for nothing | ⚠️ **Sleeping dogs** — *you caused the lapse* |
| **Would leave if not contacted** | ✅ **Persuadables** — the only group worth targeting | **Lost causes** — you paid for nothing |

**A propensity model ranks by *likelihood of lapsing*, which selects persuadables and lost causes together** — and lost causes are, by construction, the people most determined to leave. **An uplift model ranks by *change in behaviour caused by contact*, which selects persuadables and avoids sleeping dogs.**

**Worked, on a 100,000-policy personal lines book at renewal:**

| | Propensity targeting | Uplift targeting |
|---|---|---|
| Contacted | 20,000 (highest lapse risk) | **8,000 (highest predicted uplift)** |
| Offer cost at £40 | **£800,000** | **£320,000** |
| Retained who would otherwise have left | 15% → 3,000 | **35% → 2,800** |
| Margin retained at £250 each | £750,000 | £700,000 |
| **Net** | **−£50,000** | **+£380,000** |

**And the row neither model's dashboard shows.** Propensity targeting also contacts sleeping dogs — customers who were content until a renewal call reminded them to shop. If 2,000 of the 20,000 are sleeping dogs and 10% of them lapse as a result:

> **200 additional lapses × £250 = a further £50,000 destroyed, caused by the campaign** — and it is invisible, because those customers appear in the data as ordinary lapses.

> ### The finding
>
> **A retention campaign can be profitable, unprofitable, or actively harmful, and a propensity model cannot tell you which.** The distinction requires a **randomised control group** — the same instrument [§10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it) demands for value attribution and [§27.4.2](./27-end-to-end-agentic-claims.md#2742-three-scheduling-decisions-that-decide-the-outcome) demands for settled-amount drift. **This guide has now argued for a holdout three times from three different directions, and it is the same holdout.**

---

## 35.3 Graphs, and why a per-claim classifier structurally cannot find a ring

**A fraud ring is not a property of any claim in it.** Each claim is individually unremarkable: a plausible accident, a plausible injury, a plausible garage. **The signal is in the connections** — the same phone number across four claims, a repairer appearing with one medical practitioner far more often than chance, three "unrelated" parties sharing an address history.

**A classifier scoring one claim at a time cannot see this**, no matter how good it is, because the features it needs are not in the row. This is a **representation** limit, not an accuracy limit — and it is why fraud programmes that only tune the claim-level model plateau.

| Requirement | Why it comes first |
|---|---|
| **Entity resolution** | Are these two records the same person? **Get this wrong and every downstream conclusion is wrong** — either the ring dissolves or innocent parties are merged into one |
| **Edge definition** | What counts as a connection: shared address, phone, bank account, repairer, medical practitioner, IP, device |
| **Time** | Rings form and dissolve. A static graph finds last year's ring |
| **A referral path** | The output is **a candidate cluster for a human investigator**, never an accusation |

> **The boundary here is unusually strict, and it should be written into the specification:** **a graph model may surface a cluster and rank it. It may never label a person as fraudulent, and it may never be the sole basis of a repudiation.** An accusation of fraud is a legal act with consequences for a named individual — [§25's](./25-the-ml-layer-under-the-product.md#256-the-boundary-applied-to-the-ml-layer) rule, at its sharpest.

---

## 35.4 Survival, and the question classification cannot answer

**"Will this policy lapse?" is the wrong question.** The right one is *"when, and what is the probability it survives past renewal?"* — and that requires survival analysis, because of **censoring**: most policies in your data have not lapsed **yet**, and treating them as "did not lapse" is simply false. It confuses *has not happened* with *will not happen*.

| Treated as classification | Treated as survival |
|---|---|
| A recent policy that has not lapsed is a negative example | It is **censored** — informative about the period observed, silent about the future |
| Recent cohorts look loyal | The model learns tenure as loyalty, which is an artifact of when you pulled the data |
| One probability | A **curve** — and the shape is where the product decisions are |

**The curve is what makes it useful.** Lapse hazard in personal lines is not flat: it spikes at renewal, at a price change, at a claim outcome. **Knowing *when* risk concentrates decides when to intervene**, which a single probability cannot. The same machinery answers *time to report* (reserving, [§01.4](./01-insurance-economics.md#14-reserving--and-the-trap-that-catches-ai-programmes)) and *time to settle* (claims operations).

---

## 35.5 Time series, and the regime-change trap

Frequency, exposure and development triangles are time series, and they carry a specific danger: **the models assume the future resembles the past, and insurance periodically guarantees it will not.** Pandemics, a change in the rating structure, a new peril, a court decision on damages, a hard-market correction.

> **The rule: a time series model is a statement that nothing structural changed.** When something did, the model is not wrong — **it is answering a question about a world that no longer exists**, and it will do so confidently. A named human must decide whether the regime holds, and that decision belongs in the [§18](./18-ai-product-process-documentation.md#181-the-stage-model) Day-2 cadence, not in the model.

**And the reserving trap from [§01.4](./01-insurance-economics.md#14-reserving--and-the-trap-that-catches-ai-programmes) applies with full force here:** a model that improves claims *settlement speed* changes the development pattern the reserving triangles are built on. **The AI product moves the data the actuarial model depends on** — a second-order effect ([§07](./07-second-order-effects.md)) that surfaces as a reserving surprise two quarters later, and one the AI team will not be in the room for.

---

## 35.6 When GenAI is the wrong tool — and the regulatory reason

**Reach for a language model when the input is language or a document. Otherwise, don't.** For a tabular prediction problem a gradient-boosted model is typically faster, cheaper, more accurate, deterministic and explainable — five advantages, and the last two are not preferences.

| | GBM / GLM | LLM |
|---|---|---|
| Tabular accuracy | **Usually better** | Usually worse |
| Cost and latency | Milliseconds, fractions of a penny | Orders of magnitude more |
| Determinism | **Yes** | No ([§28.6](./28-how-the-model-works.md#286-sampling--why-the-same-question-gets-two-answers)) |
| Explainability | Coefficients; standard attribution methods | Post-hoc, and [the reasoning is generated prose](./28-how-the-model-works.md#2810-prompting-as-specification--the-four-techniques-and-what-each-costs) |
| Regulatory familiarity | **Decades of precedent** | Novel, and being written ([§19](./19-regulatory-requirements-by-region.md), [§26](./26-regulatory-requirements-apac.md)) |

> ### The finding
>
> **In pricing and underwriting, model choice is partly a regulatory choice.**
>
> A GLM can be shown to a regulator, an actuary and a validator in a form all three already understand. Its factors can be inspected for proxy discrimination ([§16.5](./16-reference-sections.md#165-fairness--bias-in-an-insurance-context--full-treatment)). **A model that is two points more accurate and cannot be explained to a regulator may be worth less than one that can** — and that is not conservatism, it is a correct reading of where the cost falls.

**The reverse error is just as common:** using a classical model where language is the input. Extracting appetite from a broker's email, or coverage from a wording, is not a tabular problem and no amount of feature engineering makes it one.

---

## 35.7 The realistic architecture is several families

Insurance problems rarely resolve to one family. [§27's](./27-end-to-end-agentic-claims.md) claims product is really four models and a rules engine:

| Layer | Family |
|---|---|
| Read the documents and photographs | **GenAI + vision** ([§33](./33-document-and-multimodal-ai.md)) |
| Retrieve the wording in force | **Retrieval** ([§24](./24-rag-retrieval-product-design.md)) |
| Score fraud risk on the claim | **Classification** |
| Surface a possible ring | **Graph** |
| Estimate severity for the reserve | **Regression** |
| Predict time to settle | **Survival** |
| Decide authority, apply limits, release payment | **Deterministic code** ([§27.2.3](./27-end-to-end-agentic-claims.md#2723-the-boundary-specification)) |

> **This is the shape the boundary was always describing.** *The model proposes, code disposes* is not one model and one gate — it is **a set of specialised proposers, each good at its own question, feeding a deterministic decision layer.** Section 35 is what that sentence looks like when you enumerate the proposers.

---

## 35.8 The boundary applied to model families

| Family | May **propose** | Only code / a named human may **decide** |
|---|---|---|
| Classification | A score and a band | The threshold, and what happens at it |
| Regression | An estimate with a range | **The booked reserve** |
| Time series | A forecast | **Whether the regime still holds** |
| Survival | A curve | When to intervene, and with what |
| **Graph** | **A candidate cluster, ranked** | **Investigation, and any allegation of fraud** |
| Anomaly | Candidates | That an anomaly is a problem |
| Clustering | Groups | That a group is a segment worth acting on |
| **Uplift** | Who is persuadable | **Whether the campaign runs, and the holdout is preserved** |
| Recommender | A next action | **Suitability** — a regulated judgement |

---

## 35.9 Metrics

| Family | The metric that actually matters | The one that misleads |
|---|---|---|
| Classification | **Cost-weighted confusion matrix** ([§25.1](./25-the-ml-layer-under-the-product.md#251-why-95-accuracy-is-not-a-product-claim)) | Accuracy |
| Regression | Error distribution, **signed** | Mean absolute error, which hides bias |
| Time series | Backtested error **across a regime change** | In-sample fit |
| Survival | Concordance, and calibration of the curve | A single-point lapse probability |
| Graph | **Precision at the top of the referral queue** | Global accuracy, which is meaningless on a sparse graph |
| Anomaly | Investigator hit rate | Alert count |
| **Uplift** | **Incremental outcome against a randomised control** | ⚠️ Response rate — the metric that produced the £50k loss above |
| Recommender | Downstream suitability and retention | Click-through |

---

## 35.10 Failure modes

| # | Failure | Cost |
|---|---|---|
| 1 | **Propensity used where uplift was needed** | Money spent on lost causes; sleeping dogs woken |
| 2 | **No randomised holdout on a targeting campaign** | Cannot tell profit from harm; the harm is invisible |
| 3 | **Lapse modelled as classification** | Censoring ignored; tenure learned as loyalty |
| 4 | **Fraud rings pursued with a claim-level classifier** | A structural limit mistaken for a tuning problem |
| 5 | **Entity resolution skipped before graph work** | Every conclusion wrong, confidently |
| 6 | **Graph output treated as an accusation** | A legal act, taken by a model |
| 7 | **Time series through a regime change** | A confident answer about a world that ended |
| 8 | **Settlement-speed AI breaks the reserving triangles** | A reserving surprise two quarters later ([§01.4](./01-insurance-economics.md#14-reserving--and-the-trap-that-catches-ai-programmes)) |
| 9 | **LLM used for a tabular problem** | Slower, costlier, less accurate, unexplainable |
| 10 | **Clustering presented as a finding** | A hypothesis acted on as a conclusion |

---

## 35.11 Consulting lens

**Five questions that locate the right family in one meeting:**

1. *"Does the question contain a **when**?"* — survival, not classification.
2. *"Would they have done it anyway?"* — uplift, and therefore a holdout.
3. *"Is the signal in the row, or between the rows?"* — graph.
4. *"What has to be true about next year for this to hold?"* — time series regime.
5. *"Would you be comfortable showing this model to a regulator?"* — the §35.6 trade.

**Question 2 is the highest-value one in this section**, because it converts a targeting programme from a response-rate exercise into a measured intervention — and it is the question that surfaces the £430,000 swing in §35.2.

### Three ranked options — a retention programme built on a lapse-propensity model, reporting a strong response rate

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Randomise a holdout at the next renewal cycle and measure incremental retention.** Do not rebuild the model yet — **first find out whether the current campaign is profitable at all**, because the answer changes what to build | **Strongest.** Cheap, fast, and it is the only thing that distinguishes profit from harm. Requires accepting that some at-risk customers go uncontacted |
| **2** | **Rebuild as an uplift model** using the holdout data once it exists | The right destination, and it **cannot come first** — uplift modelling needs the randomised data option 1 produces |
| **3** | ⚠️ **Suppress the likely sleeping dogs** — low-risk, long-tenure, price-insensitive — as an immediate partial fix while the holdout runs | Pragmatic and unmeasured. **Better than nothing, and do not mistake it for evidence** |

---

## 35.12 Defense drills

### Drill 1 — the Marketing Director

> *"Our retention model is 82% accurate and the campaign has a 15% response rate. Why would we change it?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Because neither number tells you whether the campaign made money."** Accuracy measures who leaves; the campaign is only worth anything for people **who would have left and stayed because you called.** On these volumes the difference between targeting the likely and targeting the persuadable is roughly £430,000 a year — **and there is a group you are actively contacting into lapsing.** One randomised holdout at the next cycle settles it | **Strongest.** It does not attack the model, it attacks the question, and it proposes a cheap decisive test |
| **2** | **Introduce sleeping dogs concretely.** Some contented customers shop *because* you called. **They appear in the data as ordinary lapses**, so the campaign's own harm is invisible to it | Vivid and memorable; on its own it sounds like a hypothesis until the holdout exists |
| **3** | **Reframe the metric.** Response rate measures who answered, not who changed. **Incremental retention against a control is the only number that means anything** | Correct and abstract; best as the closing line rather than the opener |

### Drill 2 — the Head of Counter-Fraud

> *"We've invested three years in the claim scoring model. You're saying it can't find organised fraud?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"It can't, and that isn't a criticism of the model."** A ring's signal lives in the connections between claims, and a model scoring one claim at a time does not have those features in the row. **It is a representation limit, not an accuracy limit — which is why more tuning has stopped paying.** The claim model stays; a graph layer sits beside it | **Strongest.** It defends their three years, explains the plateau they have almost certainly hit, and adds rather than replaces |
| **2** | **Start with entity resolution.** Before any graph work, can you tell whether two records are the same person? **That is usually the real project**, and it improves the existing model too | Practical and honest about sequencing; less satisfying as a direct answer |
| **3** | ⚠️ **Name the output boundary early.** A graph produces **candidate clusters for investigators**, never an accusation. Volunteering this before they ask is what makes the rest credible | Important, and best offered rather than extracted |

### Drill 3 — the Chief Actuary

> *"Your claims automation improved settlement speed by 20%. My development factors are now wrong."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"You're right, and it's a consequence of the product working."** Faster settlement changes the development pattern the triangles were built on, so the historical factors describe a process that no longer exists. **This should have been on the risk register at Stage 2 and it wasn't — that's ours.** The fix is a re-baseline with the speed change as a known regime break | **Strongest.** It concedes fully and specifically, and it hands them the framing — a regime break, not a data error — that they can actually act on |
| **2** | **Offer the operational data.** The product knows exactly which claims were accelerated and by how much, which makes the re-baseline a measurement rather than an estimate | Genuinely useful and specific; needs the tagging to exist |
| **3** | **Propose the standing control.** Any product that changes settlement or reporting timing notifies reserving **before** rollout — a Day-2 cadence item | The durable fix, and it does not address the quarter in front of them |

---

## Exit checklist — Section 35

- [ ] I can hear a business problem and name the family it belongs to. **(L3/L4 — the section's spine)**
- [ ] I can explain the difference between propensity and uplift, and quantify it. **(L4)**
- [ ] I can name the four quadrants, including sleeping dogs. **(L3)**
- [ ] I can explain why a claim-level classifier structurally cannot find a ring. **(L4)**
- [ ] I can state the boundary on graph output and why it is a legal one. **(L4)**
- [ ] I can explain censoring and why lapse is not classification. **(L3/L4)**
- [ ] I can say what a time series model is implicitly asserting. **(L4)**
- [ ] I can argue when a GLM beats a more accurate model, on regulatory grounds. **(L4)**
- [ ] I can enumerate the families inside a single insurance product. **(L3)**
- [ ] I can name the misleading metric for each family. **(L3)**

---

## 35.13 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The family-to-problem mapping | **Position** — a classification | Standard applied-ML practice, arranged for insurance. **Not a finding** |
| 2 | Propensity ≠ uplift; the four quadrants including sleeping dogs | **B** — well established in the uplift literature | The mechanism is not in dispute. **No source was read at primary here** |
| 3 | The retention worked example (100k policies, £40, £250, 15%/35%) | **⚠️ D — illustrative construction** | **Every input is chosen.** The −£50k / +£380k swing follows arithmetically. **Must not be quoted as a benchmark**; the *shape* is the teaching point |
| 4 | Sleeping-dog harm is invisible in campaign data | **Position**, structurally true | Those customers appear as ordinary lapses. **The 10% figure is invented** |
| 5 | A per-claim classifier cannot detect rings | **Position**, and a representation argument rather than an empirical one | Strong: the features are not in the row. Entity resolution as a precondition is standard practice |
| 6 | Censoring makes lapse a survival problem | **B** — standard statistics | Uncontested |
| 7 | Time series assume regime stability | **B** | Uncontested. The reserving second-order effect is carried from [§01.4](./01-insurance-economics.md#14-reserving--and-the-trap-that-catches-ai-programmes) |
| 8 | GBMs usually beat LLMs on tabular problems | **B** | Consistently reported across benchmarks; **not verified at source here**, and the gap narrows over time |
| 9 | Model choice in pricing is partly a regulatory choice | **Position** — and one of the section's most useful claims | Consistent with [§16.5](./16-reference-sections.md#165-fairness--bias-in-an-insurance-context--full-treatment) and [§19](./19-regulatory-requirements-by-region.md). **Argued, not measured** |
| 10 | Optimisation as a model family (variables, objective, constraints); its insurance uses; the objective as the failure point | **Position**, standard operations-research framing | Not measured here; applied to insurance by argument |
| 11 | FCA banned price walking for home and motor insurance in January 2022 but did not prohibit all optimisation | **B** | Several law-firm and trade summaries; `fca.org.uk` not read |
| 12 | Roughly twenty US states have banned or restricted price optimisation in personal lines since about 2015 | **B/C** | State legislative research and trade coverage; **the list changes — verify the state** |

---

## 35.14 Further reading

| Where | What it adds |
|---|---|
| [Section 25](./25-the-ml-layer-under-the-product.md) | The properties every family here shares — calibration, leakage, drift |
| [Section 10 §10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it) | The holdout, which §35.2 needs and §27 also needs |
| [Section 01 §1.4](./01-insurance-economics.md#14-reserving--and-the-trap-that-catches-ai-programmes) | The reserving trap §35.5 revisits |
| [Section 16 §16.5](./16-reference-sections.md#165-fairness--bias-in-an-insurance-context--full-treatment) | Proxy discrimination, and why inspectable factors matter |
| [Section 33](./33-document-and-multimodal-ai.md) · [Section 24](./24-rag-retrieval-product-design.md) | The GenAI row of §35.1, in full |
| [Module 16 — Actuarial Science × AI](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-16-actuarial-science-and-ai.md) | GLM→GBM pricing and ML reserving in depth |
| [Module 35 — Causal AI & Advanced Analytics](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-35-causal-ai-advanced-analytics.md) | Causal inference and uplift, technically |

---

*Nothing here is actuarial, legal or regulatory advice. Pricing, reserving and fraud repudiation are regulated activities; confirm model choice and its documentation with qualified advice.*

→ Next: **[Section 36 — Model Risk Management: The Function Between You and the Regulator](./36-model-risk-management.md)**
← Back to **[Learning Guide home](./README.md)**
