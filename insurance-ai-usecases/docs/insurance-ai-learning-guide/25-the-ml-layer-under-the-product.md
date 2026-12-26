# Section 25 — The ML Layer Under the Product

**Not in the master roadmap · Written from a gap analysis · Full treatment**

> **Why this section exists, stated honestly.** The guide is strong on [probabilistic acceptance criteria](./06-ai-product-management.md#63-probabilistic-acceptance-criteria), [gold sets](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) and [provenance](./04-ai-evaluation-quality-assurance.md#412-provenance--what-each-kind-of-test-set-can-and-cannot-prove) — and it skips the measurement layer those sit on top of.
>
> | Term | Files, across 24 sections |
> |---|---:|
> | `confusion matrix` · `ROC` · `class imbalance` · `false negative` | **0** |
> | `false positive` · `AUC` | **1** each *(and the AUC is "lapse AUC" in §21)* |
> | `hypothesis` · `control group` / `holdout` | **2** each |
> | `retrain` | 2 · `MLOps` | 1 |
>
> **And one absence is a defect rather than a gap.** `leakage` appears five times and **every occurrence is the insurance meaning** — claims leakage, benefit leakage, cross-customer leakage. **Training-time data leakage does not appear anywhere**, and it is the single most common reason a model validates at 94% and collapses in production.
>
> **A guide this insistent on evaluation honesty cannot omit it.** [§21's drill](./21-life-health-economics.md#2112-defense-drills) already *offers a chief actuary a holdout* without any section explaining how to design one.
>
> **The stopping condition:** deep enough when you can **answer "why is 95% accuracy not necessarily a good product?" with arithmetic**, detect leakage before an actuary does, and say what happens to a model six months after launch.

---

## Visual overview — four questions the product layer assumes are answered

```mermaid
flowchart TB
    P["<b>THE PRODUCT LAYER</b><br/>acceptance criteria · gold sets ·<br/>launch gate · override rate"]
    P --> Q1["<b>1 · Is the number real?</b><br/>class imbalance ·<br/>confusion matrix ·<br/>FP/FN economics"]
    P --> Q2["<b>2 · Is it honestly earned?</b><br/><b>data leakage</b> ·<br/>train/test discipline"]
    P --> Q3["<b>3 · Did we cause it?</b><br/>hypothesis · baseline ·<br/>control · stopping rule"]
    P --> Q4["<b>4 · Does it stay true?</b><br/>drift response ·<br/>retraining authority"]

    Q1 --> B["<b>Without these four,<br/>the product layer is<br/>reporting numbers it<br/>cannot defend</b>"]
    Q2 --> B
    Q3 --> B
    Q4 --> B

    style Q2 fill:#7f1d1d,color:#fff,stroke-width:3px
    style B fill:#0f172a,color:#fff,stroke-width:3px
```

> **Question 2 is red because it is the one that ends careers rather than sprints.** A leaked model does not fail loudly in testing — **it succeeds spectacularly**, which is exactly why nobody investigates it until production. **The higher the validation score, the harder you should look.**

---

## 25.1 Why 95% accuracy is not a product claim

**The question every AI PM interview asks, and it is answered with arithmetic rather than principle.**

**A worked case: fraud detection on a motor book.** 100,000 claims a year, of which **2% are fraudulent** — 2,000 cases.

**A model that predicts "not fraud" for every single claim scores 98% accuracy.** It has found nothing. That is class imbalance, and it is why accuracy is close to meaningless on rare events.

### The confusion matrix, with the money attached

*Say a model flags 3,000 claims and catches 1,200 of the 2,000 frauds:*

| | **Actually fraud** | **Actually legitimate** |
|---|---|---|
| **Flagged** | **TP = 1,200** | **FP = 1,800** |
| **Not flagged** | **FN = 800** | TN = 96,200 |

| Metric | Formula | Value | Reads as |
|---|---|---:|---|
| **Accuracy** | (TP+TN)/all | **97.4%** | ⚠️ **Worse than predicting nothing** |
| **Precision** | TP/(TP+FP) | **40%** | 4 in 10 flags are real |
| **Recall** | TP/(TP+FN) | **60%** | 6 in 10 frauds caught |
| **F1** | harmonic mean | **48%** | The honest headline |

### Now put costs on it — because this is where the product decision lives

| | Cost per case | Count | Total |
|---|---:|---:|---:|
| **FN** — fraud paid out | **£4,000** | 800 | **£3.20m** |
| **FP** — investigation on a legitimate claim | **£150** | 1,800 | **£0.27m** |
| **TP** — fraud stopped | *saves £4,000, costs £150* | 1,200 | **−£4.62m** |
| | | | **Net: −£1.15m** |

*(Illustrative construction — grade D. The arithmetic is internally consistent; the unit costs are chosen.)*

> **The finding that changes the product: false negatives cost ~27× false positives here, so the threshold should be moved to catch more fraud even at the price of many more false flags.** A team optimising F1 — which weights precision and recall equally — is **optimising the wrong objective**, and it will tune toward a threshold that loses money.
>
> **The rule to carry: the threshold is a business decision, not a modelling one.** It is set where marginal FN cost equals marginal FP cost, and that requires someone to price both. **A data scientist cannot set it alone, and in most insurers nobody has ever been asked to.**

**Two more costs that belong in the table and are usually missing:**

- **The customer cost of a false positive.** A legitimate claimant investigated for fraud is a conduct issue, not a £150 line item — and under [Consumer Duty](./19-regulatory-requirements-by-region.md#192-united-kingdom) it is a foreseeable harm you were asked to consider.
- **Investigator capacity.** 1,800 false flags at 40% precision is a real workload. **If the capacity is not funded, the queue silently becomes a random sample** — see [§14's capacity atrophy](./14-ai-failure-exit-recovery.md).

---

## 25.2 Calibration — the property that makes a confidence score honest

**The guide uses "calibration" six times and never in this sense.** It means *calibrated trust* in [§03](./03-trust-adoption-fear-barrier.md#33-trust-engineering), *calibration within groups* in [§16.5](./16-reference-sections.md#165-fairness--bias-in-an-insurance-context--full-treatment), and *judge calibration* in §04. **Probability calibration is a different thing and it is a product requirement.**

> **A model is calibrated when, across all the cases where it says 80%, it is right about 80% of the time.** An uncalibrated model can rank perfectly and still lie about its confidence.

**Why this is a product problem rather than a modelling detail:**

| The moment | What calibration decides |
|---|---|
| **A confidence score is shown to an underwriter** | ⚠️ Whether the number means anything. **Displaying an uncalibrated score manufactures [automation bias](./03-trust-adoption-fear-barrier.md#33-trust-engineering)** — it teaches reliance the model has not earned |
| **A threshold routes to human review** | Whether "below 70% goes to a human" selects the cases that need one |
| **[Abstention](./24-rag-retrieval-product-design.md#244-abstention--the-behaviour-nobody-designs) fires** | Whether the system declines on the right cases |
| **Scores are aggregated** | Whether averaging confidences produces anything meaningful |

> **The failure worth naming, because it is invisible and common: a model that is well-ranked and badly calibrated passes every AUC-style check and still routes the wrong cases to review.** Ranking asks *"is A riskier than B?"*; calibration asks *"is 0.8 really 0.8?"* **A triage product needs both, and teams routinely measure only the first.**

**How to check it, cheaply:** bucket predictions by confidence — 0–10%, 10–20%, and so on — and plot the **observed** rate of the positive outcome in each bucket against the predicted rate. A calibrated model tracks the diagonal. **Systematic bulging above or below it is the diagnosis**, and the fix is a post-hoc calibration step rather than a better model.

**The rule for the product:** *if a confidence number reaches a human, it must be calibrated, or it must not be a number.* **A three-band label — high / medium / low, defined by measured accuracy in each band — is more honest than an uncalibrated percentage**, and underwriters read it correctly rather than over-trusting a spurious 87%.

---

## 25.3 Data leakage — the defect that looks like success

**Definition, stated plainly:** *leakage is when the model is trained on information that would not be available at the moment the prediction is actually made.*

**It does not produce errors. It produces excellence** — 96% where the business expected 70% — and it is discovered in production, where the information is genuinely absent.

### The forms that occur in insurance, and they are common

| Form | What happens | The insurance version |
|---|---|---|
| **Target leakage** | A feature encodes the outcome | ⚠️ **A fraud model using `investigation_opened`** — set *because* someone suspected fraud |
| **Temporal leakage** | Training uses data from after the prediction point | **Claim reserve at closure** used to predict severity at FNOL |
| **Train/test contamination** | The same entity appears in both sets | ⚠️ **The same claimant, or the same policy across renewals** |
| **Preprocessing leakage** | Scaling or imputation fitted on the whole dataset | Test-set statistics silently inform training |
| **Duplicate records** | Near-duplicates split across the sets | Reopened claims; multi-vehicle policies |
| **Proxy for the future** | A field routinely updated later | **Cause code, refined by the handler after resolution** |

> **The insurance-specific trap worth naming: operational fields are filled in at operationally convenient times, not at the time the event happened.** A claims system records the cause code when the handler is confident — which is often *after* the investigation the model is trying to predict. **The field looks like an input and is actually an output.**

### The four tests, in order of how often they find something

| # | Test | Finds |
|---|---|---|
| **1** | **The "would I have this?" audit** — for each feature, ask *at the moment of prediction, does this value exist yet?* | ⚠️ **Most leakage.** One afternoon per model, and it is the highest-yield hour in ML practice |
| **2** | **Split by time, never at random** | Temporal leakage. **Train on the past, test on the future — always** |
| **3** | **Split by entity** — policy, claimant, household | Contamination through renewals and reopens |
| **4** | **Suspect the good news** | A jump in performance with no design change is a leakage alarm, not a win |

> **Test 4 is a cultural instruction and it is the one that matters most.** In an organisation where a high score is celebrated, nobody audits a high score. **Make "that number is suspiciously good — what did we add?" a normal thing to say in a review**, and you will catch leakage months before an actuary does.
>
> **And connect it to [§04's honesty discipline](./04-ai-evaluation-quality-assurance.md#44-the-honesty-discipline): a model whose validation score is too good has not been validated. It has been flattered.**

---

## 25.4 Experimentation — designing the comparison before you need it

[§10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it) argues attribution matters and [§21](./21-life-health-economics.md#2112-defense-drills) offers a chief actuary a holdout. **This is how to design one.**

```mermaid
flowchart LR
    H["<b>1 · HYPOTHESIS</b><br/><i>stated before,<br/>falsifiable</i>"] --> B["<b>2 · BASELINE</b><br/><i>measured, not<br/>remembered</i>"]
    B --> D["<b>3 · DESIGN</b><br/>unit · split ·<br/>duration · power"]
    D --> S["<b>4 · STOPPING RULE</b><br/><i>set in advance</i>"]
    S --> R["<b>5 · READ OUT</b><br/>primary metric<br/><b>+ guardrail metrics</b>"]
    R --> DEC["<b>6 · DECIDE</b><br/>ship · iterate · kill"]

    style S fill:#78350f,color:#fff
    style DEC fill:#0f172a,color:#fff
```

| Step | The discipline | The failure it prevents |
|---|---|---|
| **1 · Hypothesis** | *"Extraction reduces submission handling time by ≥20% on clean submissions"* — a number and a segment | Vague success that gets claimed regardless |
| **2 · Baseline** | **Measured from the event log** ([§05](./05-process-decision-intelligence.md#521-the-worked-study-scope--what-to-ask-for-and-what-you-get)), never asked for in a workshop | A remembered baseline is always flattering |
| **3 · Design** | **Randomise by the right unit** — usually the *user*, not the case | ⚠️ Splitting by case lets one underwriter see both arms and contaminate them |
| **4 · Stopping rule** | Duration or sample size, **fixed before starting** | **Peeking until it looks good** — the most common analytical sin |
| **5 · Read out** | Primary metric **plus guardrails**: quality, override rate, escalations, cost | Winning on speed while quietly losing on accuracy |
| **6 · Decide** | Pre-committed thresholds ([§14](./14-ai-failure-exit-recovery.md#143-kill-criteria--pre-committed-not-improvised)) | Post-hoc rationalisation |

### The three designs available in insurance, ranked by strength

| | Design | When it works |
|---|---|---|
| **1** | **Randomised holdout** — a segment continues without the AI | **Strongest evidence.** Politically hard: someone must be denied the tool. Easiest to sell **before** launch, when nobody has it yet |
| **2** | **Staged rollout as a natural experiment** — teams onboard in waves, later waves are the control | ✅ **The pragmatic winner.** [§18's controlled rollout](./18-ai-product-process-documentation.md#stage-5--controlled-rollout) already does this — **you get the comparison free if you measure during it** |
| **3** | **Before/after with a trend adjustment** | Weakest — cannot separate the AI from everything else that changed. **Say so explicitly when you use it** |

> **The practical instruction that costs nothing: design 2 is already happening.** Every staged rollout is an experiment; most teams simply fail to record the comparison while the window is open. **Instrument it at Stage 5 and the attribution question answers itself at Stage 6** — which is far cheaper than reconstructing it under CFO pressure a year later.

**Shadow mode deserves a line of its own.** Running the model alongside the human without acting on it produces the [adjudicated disagreement set](./18-ai-product-process-documentation.md#182-the-documentation-set) — the artifact §18 identifies as the one that converts sceptics. **It is an experiment with zero blast radius, and it is under-used.**

---

## 25.5 Day 2 — drift, and what to actually do about it

**The guide diagnoses drift thoroughly and never prescribes.** `drift` appears in 15 files; `retrain` in two.

### Three drifts, three different responses

| Type | What moved | Detection | Response |
|---|---|---|---|
| **Data drift** | The input distribution | Feature distribution monitoring | Often **no action** — models tolerate some |
| **Concept drift** | The relationship between input and outcome | **Performance decay on fresh labels** | **Retrain** — the world changed |
| **Upstream drift** | A source system changed | **Data contract violation** ([§23.3](./23-data-product-management.md#233-data-contracts--what-turns-a-dataset-into-a-product)) | **Fix the pipeline.** Retraining here trains on a defect |

> **Distinguishing these is the entire skill, and the cost of confusing them is asymmetric.** Retraining on upstream drift **bakes a data defect into the model** and makes the problem permanent instead of temporary. **Always confirm the contract before concluding the world changed.**

### The retraining decision — and who is allowed to make it

| Trigger | Verdict |
|---|---|
| Scheduled calendar cadence | ⚠️ **Weakest.** Retrains when nothing has changed, and misses change between dates |
| **Performance breach on fresh labels** | ✅ **Strongest** — but requires labels, which is [§23.7's](./23-data-product-management.md#237-ground-truth-and-the-economics-of-labelling) problem |
| Data drift beyond a threshold | ⚠️ A **prompt to investigate**, not to retrain |
| Material upstream change | **Fix upstream first** |

> **The governance point that most teams miss entirely: a retrained model is a new model.** It needs the [gold set re-run](./04-ai-evaluation-quality-assurance.md), the fairness test repeated, the [model inventory entry updated](./18-ai-product-process-documentation.md#182-the-documentation-set) and — in a regulated deployment — **the validation refreshed.** A silent retrain that skips the gate has moved a governed system outside its governance, and the audit trail will not show it.
>
> **The champion/challenger discipline is the safe form:** run the new model in shadow against the live one, compare on the same gold set **and** on live traffic, promote only on evidence. **Never promote on the training metric alone** — that is the number most exposed to the leakage in [§25.2](#253-data-leakage--the-defect-that-looks-like-success).

---

## 25.6 The boundary applied to the ML layer

| Decision | May a model propose? | Who decides |
|---|---|---|
| The decision threshold | ⚠️ May show the trade-off curve | **The business** — it prices FP against FN |
| Which metric is primary | ❌ **Never** | **A named human.** Choosing F1 is a policy choice |
| **Whether to retrain** | ⚠️ May flag decay | **A named owner**, against a stated trigger |
| **Promoting a challenger** | ❌ **Never** | **Evidence + a signer.** Not the training metric |
| Whether a feature is leaky | ⚠️ May flag suspicious correlation | **A human runs the "would I have this?" audit** |
| When an experiment stops | ❌ **Never** | **The pre-committed stopping rule, in code** |
| Whether drift is concept or upstream | ⚠️ May propose | **Confirm the data contract first** |

> **The stopping-rule row is [§20's judge/gate rule](./20-tooling-and-the-steps-that-run-it.md#208-the-boundary-applied-to-tooling) in a new costume**, and it holds for the same reason: **a system that decides when its own evaluation ends will end it favourably.** The rule is set in advance and enforced by something that is not the thing being measured.

---

## 25.7 Metrics

| Metric | Why | Healthy |
|---|---|---|
| **Precision and recall reported separately** | Accuracy hides class imbalance | **Always** — never a bare accuracy figure |
| **FP and FN unit costs, stated** | The threshold cannot be set without them | **Both priced**, by the business |
| **Threshold owner named** | It is a business decision | **A person, not a team** |
| **Features passing the leakage audit** | The highest-yield check | **100%**, re-run on every feature added |
| **Time-based split used** | Temporal leakage prevention | **Always** for anything predicting the future |
| **Experiments with a pre-registered stopping rule** | Peeking prevention | **100%** of material tests |
| **Guardrail metrics on every experiment** | Winning on one metric, losing on another | **≥ 3**, incl. override rate |
| **Retrains that re-ran the full gate** | A retrained model is a new model | **100%** |

---

## 25.8 Failure modes

| # | Failure | Detection | Cost |
|---|---|---|---|
| 1 | **Accuracy quoted on an imbalanced problem** | 97% on a 2% base rate | The number is worse than predicting nothing |
| 2 | **F1 optimised where FN ≫ FP** | Equal weighting on unequal costs | **Tuned to a loss-making threshold** |
| 3 | **Threshold set by the data science team** | Nobody priced FP or FN | A business decision made by default |
| 4 | **Target leakage** | Suspiciously strong feature | **Model collapses at launch** |
| 5 | **Temporal leakage** | Random split on time-series data | Same, and harder to spot |
| 6 | **Entity contamination** | Same claimant in train and test | Inflated score, honest-looking |
| 7 | **High score never audited** | Nobody asked why it improved | Leakage survives to production |
| 8 | **Baseline recalled, not measured** | No event-log figure | Every later benefit claim is unfalsifiable |
| 9 | **Peeking until significance** | No pre-set stopping rule | **False positives, systematically** |
| 10 | **Rollout not instrumented as an experiment** | Staged launch, no comparison recorded | **Free attribution evidence thrown away** |
| 11 | **Retraining on upstream drift** | Contract not checked first | **A data defect baked into the model** |
| 12 | **Silent retrain, no gate** | Model changed, inventory unchanged | **A governed system outside its governance** |

---

## 25.9 Consulting lens

**Where this converts:** this is the layer that decides whether a client's *reported* AI performance is real. Auditing it is fast, unglamorous and disproportionately valuable — and it is the work that earns the right to be believed on everything else.

**Three ranked options — a client whose model "performs at 94%" but has not moved a business number**

| | Option | Trade-off |
|---|---|---|
| **1** | **Audit the number, then the attribution.** Ask for the confusion matrix, the base rate, the split method and the feature list. Run the *"would I have this?"* test. Then ask what the baseline was and how it was measured | **Strongest.** In most engagements one of those four turns something up, and it explains the gap between 94% and no business impact |
| **2** | **Price the errors.** Put FP and FN costs on the confusion matrix and re-derive the threshold | Immediately actionable and often worth real money. **Assumes the number is honest** — do option 1 first |
| **3** | **Instrument the next rollout wave as an experiment.** Cheap, and it produces the evidence that was missing | Slowest to a finding; **the right answer when the model is fine and the attribution was never built** |

> **The question that opens it, and it is disarming rather than accusatory:** *"What's the base rate, and how was the split done?"* Two questions, thirty seconds, and the answer tells you whether the 94% means anything at all.

---

## 25.10 Defense drills

### Drill 1 — the Chief Actuary

> *"Your model scores 96% in validation. Nothing I have ever built scores 96%. Convince me."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"You are right to be suspicious, and so was I."** Then present the leakage audit: the split was **by time and by policy**, here are the features considered and rejected because they would not exist at prediction time, and here is the score **after** removing them. *"It's 78% now, and that number I'll defend"* | **Strongest.** Treating their scepticism as correct is the fastest route to credibility — and a lowered, defended number is worth more than a high one |
| **2** | **Offer the out-of-time test.** *"Hold out the most recent quarter entirely — you choose it — and we report against that"* | Very strong, and it costs nothing but time |
| **3** | **Concede the audit is not done.** *"We haven't run the leakage audit. Give us a week"* | Uncomfortable, and **far better than defending a number you cannot explain** |

### Drill 2 — the Head of Claims

> *"Your fraud model flags 1,800 legitimate claims a year. My team can't absorb that."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Then the threshold is wrong, and it is your decision to move — here is the trade."** Show the curve: at the current point, 800 frauds get through at £4,000 each. Moving to reduce flags by 600 lets roughly 200 more through. **"Which trade do you want? I'll set the threshold to whatever you choose and record who chose it"** | **Strongest.** Hands the decision to the person who owns the capacity, with the arithmetic attached and the accountability recorded |
| **2** | **Fund the capacity from the saving.** The model prevents £4.8m gross; **1,800 investigations is a fraction of that** — treat it as a cost line rather than an imposition | Reframes the objection as a resourcing decision. **Needs the finance conversation to be available** |
| **3** | **Improve precision through reranking or a second-stage filter** before re-tuning the threshold | The engineering answer, and it is **slower than the two above** |

### Drill 3 — the sponsor

> *"Cycle time is down 22%. That's the AI, right?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Partly, and I can tell you how much."** Waves 1 and 2 had the tool, wave 3 did not until last month — **wave 3's cycle time moved 6% over the same period from the process change we made alongside.** So the AI contribution is roughly 16 points, not 22 | **Strongest.** A smaller, defensible number, and the fact that you volunteered the reduction is what makes the rest credible |
| **2** | **Name what else changed.** Volumes, staffing, seasonality — and adjust for the ones you can | Honest and usually enough; **weaker without a comparison group** |
| **3** | **"I can't separate them, and here is what we will instrument for the next wave."** | The correct answer when it is true. **Never claim attribution you have not built** |

---

## Exit checklist — Section 25

- [ ] I can answer *"why is 95% accuracy not a good product?"* with a **worked confusion matrix**. **(L4)**
- [ ] I can compute precision, recall and F1, and say when **F1 is the wrong objective**. **(L4)**
- [ ] I can price **FP against FN** and derive a threshold from it. **(L4)**
- [ ] I can name **six forms of data leakage** and their insurance versions. **(L4)**
- [ ] I run the **"would I have this?" audit** on every feature. **(L4)**
- [ ] I split **by time and by entity**, never at random on temporal data. **(L4)**
- [ ] I treat a **suspiciously high score as an alarm**, not a result. **(L3)**
- [ ] I set a **stopping rule before** an experiment starts. **(L4)**
- [ ] I instrument the **staged rollout as the experiment**. **(L3)**
- [ ] I can distinguish **concept drift from upstream drift**, and know why retraining on the latter is harmful. **(L4)**
- [ ] I know that **a retrained model is a new model** and must re-run the gate. **(L4)**

---

## 25.11 Source ledger

**Grades:** **A** = read at primary source · **B** = search-surfaced, corroborated · **C** = single secondary source · **D** = inference, assumption or reasoned position.

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | Confusion matrix, precision, recall, F1 and their formulas | **B** — standard, uncontested | Textbook definitions |
| 2 | Class imbalance makes accuracy misleading on rare events | **B** — arithmetic | Demonstrated in §25.1 rather than asserted |
| 3 | The fraud worked example — 2% base rate, £4,000 / £150 unit costs | **D** — **illustrative construction** | **Not measured.** The arithmetic is consistent; the inputs are chosen |
| 4 | The six forms of data leakage | **B** — established ML practice | **The insurance instances are mine** |
| 5 | Operational fields are completed at operationally convenient times | **D** — **reasoned observation** | Consistent with how claims systems are used; **not measured** |
| 6 | Time-based and entity-based splitting as leakage defences | **B** — standard practice | — |
| 7 | Data / concept / upstream drift distinction and responses | **B** — established | **The "retraining on upstream drift bakes in a defect" framing is mine** |
| 8 | Staged rollout as a natural experiment | **D** — **argued position** | Reasoning in §25.3; the design is standard, the recommendation is mine |
| 9 | A retrained model requires the full gate again | **D** — **argued position**, and consistent with model-risk practice | Follows from [§19's](./19-regulatory-requirements-by-region.md) validation expectations |

---

## 25.12 Further reading

- [Section 04](./04-ai-evaluation-quality-assurance.md) — gold sets and the honesty discipline this section sits under
- [Section 06 §6.3](./06-ai-product-management.md#63-probabilistic-acceptance-criteria) — probabilistic acceptance criteria, whose threshold this section prices
- [Section 10 §10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it) — attribution, which §25.3 supplies the method for
- [Section 23 §23.7](./23-data-product-management.md#237-ground-truth-and-the-economics-of-labelling) — labels, without which performance-triggered retraining is impossible
- [Section 24](./24-rag-retrieval-product-design.md) — the retrieval layer, evaluated on its own scale
- [Section 14](./14-ai-failure-exit-recovery.md) — what happens when the numbers stop being true

---

→ Next: **[Section 26 — Regulatory Requirements — APAC](./26-regulatory-requirements-apac.md)**
← Back to **[Learning Guide home](./README.md)**
