# Section 42 — The Data Flywheel: Does More Usage Actually Improve the Product?

**The compounding layer · Forty-second in the [build order](./README.md#build-order) · Where advantage accumulates, and where it only appears to**

> **The claim is made in almost every AI business case and is almost never specified.** *"The more it is used, the better it gets."* It is stated as a property of AI systems. It is not one. It is a property of a **capture mechanism** that most products are never given, and the difference decides whether year three looks like year one with more invoices.
>
> **The T-shape stopping condition:** deep enough to **say whether a specific product has a flywheel, name the event that produces its labels, compute what that is worth, and refuse the claim when it is absent.** Too deep when you are designing the active-learning sampler or tuning the retraining schedule.

**The measured gap this closes.** Against the forty-one sections before it:

| Term | Hits, before this section |
|---|---:|
| `flywheel` · `network effect` · `virtuous` · `data advantage` | **0** |
| `implicit feedback` · `thumbs` · `production label` · `data network` | **0** |
| `cold start` | 1 |
| `usage data` | 2, both in passing |

[Section 11 §11.2](./11-ai-evolution-anticipation.md#112-where-durable-advantage-sits-when-models-commoditise) argues that durable advantage sits outside the commoditising model layer, and names proprietary data as one place it sits. [Section 23 §23.7](./23-data-product-management.md#237-ground-truth-and-the-economics-of-labelling) names user corrections as *"the compounding source"* in a single table row. **Neither says how the compounding actually happens, what it is worth, or why it usually does not start.** That is this section.

---

## Visual overview — the loop that is claimed, and the loop that exists

```mermaid
flowchart TB
    subgraph CLAIMED["<b>THE LOOP IN THE BUSINESS CASE</b>"]
        direction LR
        C1["More users"] --> C2["More data"] --> C3["Better model"] --> C4["Better product"] --> C1
    end

    subgraph REAL["<b>THE LOOP THAT ACTUALLY TURNS</b>"]
        direction LR
        R1["More users"] --> R2["More <b>unlabelled</b><br/>transactions"]
        R2 --> GATE{"<b>Is there a capture<br/>mechanism?</b><br/>an event that produces<br/>a label, recorded"}
        GATE -->|"no — the usual case"| DEAD["<b>Storage cost</b><br/>volume without signal.<br/>The loop does not turn"]
        GATE -->|yes| R3["Labelled examples<br/>at the rate the<br/>workflow generates them"]
        R3 --> R4["Candidate training set"]
        R4 --> R5["<b>Validated release</b><br/>· not automatic ·"]
        R5 --> R6["Better model"] --> R1
    end

    style CLAIMED fill:#78350f,color:#fff
    style GATE fill:#1e3a5f,color:#fff,stroke-width:2px
    style DEAD fill:#7f1d1d,color:#fff
    style R5 fill:#14532d,color:#fff,stroke-width:2px
```

> **The organising idea, and the sentence to carry out of this section:**
>
> ***Usage produces volume. Only a capture mechanism produces labels. And a flywheel is made of labels.***
>
> Insurance is unusually lucky here and almost never exploits it: **the label-generating event already exists inside the workflow.** The adjuster reassigns the claim. The underwriter overrides the referral. The handler retypes the policy number the extractor got wrong. Each of those is an expert producing ground truth as a by-product of work they were already being paid to do — and in most deployments **the interface throws it away**, because nobody specified that it be kept.

---

## 42.1 Four things called a flywheel, and which two are real

The word covers four different mechanisms with four different strengths. Separating them is most of the work, because a business case that claims all four usually has one.

| # | The mechanism | Does it turn? | The honest verdict in insurance |
|---|---|---|---|
| **1** | **More usage → more labels → better model** | **Only with capture.** Usage alone produces unlabelled volume | **Real, and the one worth building.** It requires a designed event, a place to put it, and rights to use it. All three are frequently absent |
| **2** | **More usage → better evaluation coverage** | **Yes, and almost free** | **Real, cheap, and routinely ignored.** Production traffic reveals the input distribution your [gold set](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) is missing. This improves the *product* even when the *model* is frozen |
| **3** | **More usage → better unit economics** | Yes — caching, batching, routing thresholds tuned on real traffic | **Real but not a moat.** Every competitor gets the same effect at the same scale. It lowers your cost; it does not raise their barrier ([§10.3](./10-ai-economics-value-realisation.md#103-compute-strategy-and-ai-finops)) |
| **4** | **More usage → network effects** | **Usually not** | **Mostly false in insurance.** One insurer's claims data does not improve another insurer's quote, and it is generally not permitted to try ([§23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models)). Genuine cross-party effects exist in **fraud consortia** and in **broker-platform matching** — and those are consortium products with consortium governance, not a property of your model |

**The diagnostic question to ask of any flywheel claim:** *"Name the event that produces the label, and tell me where it is stored."* If the answer is a volume figure rather than an event, mechanism 1 is not present and the claim is about storage.

> **Mechanism 2 deserves more attention than it gets.** It is the only one that pays in the first quarter, it needs no retraining, no rights negotiation and no model-risk submission, and it works on a bought model you cannot fine-tune at all. **A product whose gold set is refreshed quarterly from real production traffic improves measurably while its model stays exactly the same** — because the thing that improves is your knowledge of where it fails, and therefore where the guardrails and the routing thresholds should sit.

---

## 42.2 The label-generating event, and the latency that governs everything

**Every AI product in insurance has a moment at which the world reveals whether the model was right.** The distance to that moment — *label latency* — determines whether a flywheel is a quarterly instrument or a decade-long one, and it is the single most under-asked question in AI planning.

| Product | The label-generating event | Label latency | What destroys it in practice |
|---|---|---|---|
| **Document extraction** | The handler retypes a field the model got wrong | **Seconds** | The correction is written to the policy record and **not to a label store**. The keystroke exists; the label does not |
| **Claims triage / segmentation** | The claim is reassigned to a different track | **Minutes to hours** | Reassignment is logged as a workflow event with no reference to what the model proposed, so *proposed vs actual* cannot be reconstructed |
| **Conversational deflection** | The customer calls anyway within seven days | **Days** | The chat session and the call are in different systems with no shared key ([§34](./34-conversational-voice-cx-ai.md)) |
| **Fraud referral** | The SIU closes the investigation | **Weeks to months** | Only *referred* cases get an outcome. **The non-referred population is never labelled at all** — see §42.4 |
| **Underwriting / pricing** | Loss emerges against the policy | **Years** | Nothing destroys it; it is simply slow. A pricing model's flywheel turns on the reserving cycle, not the release cycle ([§1.4](./01-insurance-economics.md#14-reserving--and-the-trap-that-catches-ai-programmes)) |
| **Subrogation / recovery** | Recovery succeeds or fails | **Months** | The outcome sits with a third-party recoveries agent and never returns as data |

**Three consequences worth stating plainly.**

1. **Flywheel speed is bounded by label latency, not by traffic.** A pricing model with ten million quotes a year and a three-year label latency has a slower flywheel than a document extractor with two hundred thousand documents and a two-second one. *Volume is the wrong axis.*
2. **Short-latency products should be built first**, all else equal — they are where a capability actually compounds inside the horizon of the business case that funded it.
3. **The destroyer is almost always an integration omission, not a technical limit.** Five of the six rows above fail because two systems do not share a key or because a UI event is not persisted. **That is a two-sprint fix specified at [Stage 3](./18-ai-product-process-documentation.md#stage-3--definition) and a two-year regret when it is not.**

### 42.2.1 The instrument — the label capture specification

**One per AI product, written before build, owned by the PM.** It is short, and it is the difference between a flywheel and a claim.

| Field | What it must say |
|---|---|
| **The event** | The specific user action or world outcome that reveals the truth. *"Handler edits the extracted field"* — not *"user feedback"* |
| **The signal recorded** | Model output · corrected value · confidence · model and prompt version · timestamp · actor role |
| **Where it is written** | The label store, **not** the transaction record. A corrected policy number in the policy record is business data; the same correction paired with what the model said is a label |
| **Label latency** | Expected time from prediction to label, with the distribution — a median hides a long tail |
| **Coverage** | What fraction of predictions can ever receive a label this way, and **which population is structurally excluded** (§42.4) |
| **Rights** | May this data be used for model improvement? Under which basis? For a third-party model? Cross-references the [rights register](./23-data-product-management.md#236-rights--the-constraint-nobody-models) |
| **Retention** | How long labels are kept, and what happens on an erasure request ([§17](./17-ai-product-craft-what-changed.md)) |
| **The consumer** | Who retrains, on what trigger, through which gate (§42.5) |

> **The row people leave blank is *rights*, and it is the one that voids the asset.** A flywheel spinning on data you may not lawfully train on is a compliance finding wearing the costume of a competitive advantage. Ask it at specification time, when the answer is a paragraph, rather than at model-risk review, when it is a project.

---

## 42.3 What a flywheel is actually worth — the arithmetic

⚠️ **An illustrative construction.** The inputs are chosen to be plausible for a mid-sized UK personal-lines insurer; **they are not benchmarks.** Run it with your own volumes.

**The product:** document extraction on inbound claims correspondence. Eight fields per document.

| Input | Value |
|---|---|
| Documents per year | 200,000 |
| Fields per document | 8 |
| Field-level accuracy at launch | 94% |
| Fields corrected by handlers per year | 200,000 × 8 × 6% = **96,000** |
| Fraction of corrections a capture mechanism actually records | 100% (it is a UI event) |
| Cost of an equivalent SME-annotated label ([§23.7](./23-data-product-management.md#237-ground-truth-and-the-economics-of-labelling)) | £3–5; take **£4** |

**The gross figure, and why it is wrong.**

> 96,000 labels × £4 = **£384,000 per year of equivalent annotation** — produced free, by people already doing the work.

That number is what appears on the slide, and it is roughly four times too generous. Three deductions apply, and a PM who cannot name them will be corrected in the room.

| Deduction | Why | Effect |
|---|---|---|
| **Redundancy** | The corrections concentrate on a few field types and a few document layouts. The thousandth correction of the same insurer's header block teaches nothing | Typically **60–80%** of the volume is near-duplicate. Take 70% → **28,800 useful labels** |
| **Correction quality** | Handlers correct to *workflow sufficiency*, not to annotation standard. A date entered in the right box in the wrong format is a business success and a corrupt label | Assume **10%** unusable → **25,900** |
| **The bias, which is the important one** | See §42.4. These labels are drawn only from errors a human **noticed** | Not a percentage deduction — it changes *what the labels can be used for* |

**The honest figure:** ~25,900 usable, largely non-redundant labels a year, worth roughly **£104,000** of equivalent annotation — **against a capture mechanism that costs perhaps 15–25 engineering days to build once.**

> **That is a strong result, and it is a *different* strong result from the one on the slide.** The case for the capture mechanism does not need the £384k figure and is damaged by it: the first person to ask about redundancy takes the whole number down with it. **£104k, defended, beats £384k, withdrawn** — the same discipline as [§10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it).

### 42.3.1 What the labels buy — the accuracy path, and its ceiling

Compounding is the claim; the shape of the curve is the reality.

| Year | Labels available (cumulative, useful) | Field accuracy | Document all-correct rate (0.94ⁿ → new) |
|---|---|---|---|
| Launch | 0 | 94.0% | 0.94⁸ = **61%** |
| 1 | 25,900 | 96.5% | 0.965⁸ = **75%** |
| 2 | 51,800 | 97.6% | 0.976⁸ = **82%** |
| 3 | 77,700 | 98.0% | 0.98⁸ = **85%** |
| 4 | 103,600 | 98.2% | 0.982⁸ = **86%** |

**Two things this table is for.**

- **The compound effect at the document level is the product effect.** A 4.2-point field gain between launch and year 3 is a **24-point** gain in documents needing no human touch. This is the same arithmetic as [§33's quality ceiling](./33-document-and-multimodal-ai.md), pointed forwards in time instead of at a model choice.
- **It flattens, and it flattens early.** Most of the gain is in year 1. **Do not build a five-year business case on a curve whose third year is worth 0.4 points**, and do not let anyone else — the flywheel is a strong argument for years one and two and a weak one after that, because what remains is the residue of genuinely hard cases that corrections do not teach.

---

## 42.4 The bias that decides what a flywheel may be used for

**This is the section's principal finding, and it is not obvious.**

Production corrections are not a sample of the model's errors. They are a sample of **the model's errors that a human noticed and bothered to fix.** Those are different populations, and the gap between them has structure:

```mermaid
flowchart TB
    ALL["<b>All model errors</b>"] --> V{"Visible to<br/>the handler?"}
    V -->|"obviously wrong<br/>· malformed date<br/>· missing field"| SEEN["<b>Noticed</b>"]
    V -->|"plausibly wrong<br/>· <b>wrong but well-formed</b><br/>· a valid policy number<br/>that is not this one"| UNSEEN["<b>Not noticed</b><br/>· never corrected ·<br/>· never labelled ·"]
    SEEN --> W{"Worth the<br/>keystroke?"}
    W -->|"blocks the task"| FIXED["<b>Corrected → label</b>"]
    W -->|"cosmetic, or<br/>handler is behind"| SKIP["Left wrong"]

    FIXED --> TRAIN["<b>Training set</b>"]
    UNSEEN -.->|"structurally absent"| TRAIN

    style UNSEEN fill:#7f1d1d,color:#fff,stroke-width:2px
    style TRAIN fill:#14532d,color:#fff
    style FIXED fill:#1e3a5f,color:#fff
```

> **A model trained only on production corrections gets better at the errors humans catch, and no better at the errors humans miss.** Over enough cycles it gets *measurably* better and *dangerously* better at the same time: the visible error rate falls, the invisible one does not, and the ratio between them — which is what actually determines risk — silently worsens.

**Where this bites hardest, by product:**

| Product | The invisible population | Consequence of ignoring it |
|---|---|---|
| **Document extraction** | Well-formed wrong values — a valid date that is the wrong date ([§33](./33-document-and-multimodal-ai.md): *a hallucinated policy number looks exactly like a correct one*) | Extraction "improves" while the residual errors become exclusively the undetectable kind |
| **Fraud referral** | Fraud the model did not flag and nobody investigated | **The model learns the boundary of what it already catches.** Recall against true fraud can fall while precision on referrals rises, and the dashboard shows only the second |
| **Claims triage** | Claims routed to the standard track that should have been complex, and were absorbed by a handler quietly doing extra work | Absorption again ([§41](./41-operating-rhythm-and-sustainability.md)) — the failure is invisible because a person paid for it |
| **Conversational** | Customers who gave up rather than escalating | The containment metric improves for the worst possible reason ([§34](./34-conversational-voice-cx-ai.md)) |

**The three remedies, in order of cost:**

1. **Audit sampling.** A small random sample of *uncorrected* outputs, reviewed blind by an SME on a standing cadence. This is the only mechanism that measures the invisible population. It is cheap, it is boring, and it is the first thing cut.
2. **Keep the gold set independent of the flywheel.** If the gold set is topped up from corrections, it inherits the same blind spot and can no longer detect it. **The gold set must be constructed by sampling *inputs*, not by collecting *corrections*** — [§4.16](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification), and the same independence logic as [§36.2](./36-model-risk-management.md#362-what-independent-validation-actually-means).
3. **Design the interface to make the invisible visible** — surface the model's confidence and its source span so a well-formed wrong value is checkable, rather than presenting a bare field that looks equally authoritative whatever produced it.

> **State it in one line for a governance meeting:** ***"Our correction data makes the model better at the mistakes we can see. We fund a random audit sample because that is the only thing that tells us about the ones we cannot."***

---

## 42.5 The boundary applied to the flywheel

The guide's through-line applies here with unusual sharpness, because a flywheel is a mechanism for **changing a production model without anyone deciding to.**

| The flywheel may | Only a validated release may |
|---|---|
| Collect corrections continuously | **Change the model that decides** |
| Assemble and version a candidate training set | Promote that set into training |
| Propose that a threshold be moved, with evidence | **Move the threshold** |
| Report that performance on a segment has drifted | Retire or replace a model |
| Refresh the *evaluation* corpus (mechanism 2) | Refresh the **gold set** — that needs SME sign-off (§42.4) |

**Continuous learning is a model change without a release, and that is exactly what [§36.4](./36-model-risk-management.md#364-the-model-inventory-and-why-genai-breaks-it) says a conventional model inventory has no category for.** An automatically retrained model has no validation date, no approved version, and no way to answer *"which model made the decision the customer is complaining about?"* — the question [§13](./13-core-modernisation-platform-strategy.md) raises about fourth-party model changes, arriving this time from inside the house.

> **The defensible design:** the flywheel runs continuously and **terminates in a queue, not in production.** Retraining is a scheduled release with a gate, a validated candidate, a champion/challenger comparison on a frozen gold set, and a named signer — the same [Stage 6 gate](./18-ai-product-process-documentation.md) as any other model change. **The loop is automatic up to the gate and manual through it.**

**The one exception worth naming honestly:** thresholds and routing policy *can* legitimately be adapted more frequently than models, because they are deterministic, inspectable and instantly reversible — they live in the gateway, not the model ([§20](./20-tooling-and-the-steps-that-run-it.md), [§38](./38-reference-technology-architecture.md)). **Even then the change is a release with a record.** "Reversible" is a reason to move faster, never a reason to move silently.

---

## 42.6 Cold start — the first version has no flywheel

Every flywheel argument describes a steady state that does not exist on day one, and the gap between them kills products.

| Stage | What you have | What actually works |
|---|---|---|
| **Pre-launch** | No production data, no corrections | SME annotation ([§23.7](./23-data-product-management.md#237-ground-truth-and-the-economics-of-labelling)) · historical outcomes with their known process bias · synthetic data **for coverage, never for a claim** |
| **First 90 days** | Low volume, high error, low trust | **Assist mode, not automate** ([§34](./34-conversational-voice-cx-ai.md)). Every interaction is a labelling session that also delivers value. This is the phase where the capture mechanism must already exist — retrofitting it means the first 90 days produced nothing |
| **Scaling** | Corrections arriving; redundancy rising | Sample rather than consume everything; start the audit sample now, while the invisible population is still small enough to characterise |
| **Steady state** | Curve flattening (§42.3.1) | The remaining gain is in **hard-case acquisition**, which is SME time again. The flywheel does not remove the annotation budget; it defers and shrinks it |

> **The planning consequence, stated as a rule:** **a flywheel is never a reason to launch with worse quality.** It is a reason to expect the *second* year to cost less than the first. A business case that borrows year-three accuracy to justify a year-one launch gate has inverted [§6.3](./06-ai-product-management.md#63-probabilistic-acceptance-criteria) — the gate is about the decision being made today, on today's model.

---

## 42.7 Why the flywheel is a weaker moat than claimed, and where the real one is

[§11.2](./11-ai-evolution-anticipation.md#112-where-durable-advantage-sits-when-models-commoditise) argues that advantage sits outside the commoditising layer. The flywheel is usually offered as the proof. It is a weaker proof than it looks:

| The claim | The honest position |
|---|---|
| *"Our data is the moat"* | ⚠️ **Raw volume is not scarce.** A competitor with similar market share has similar volume. The scarce thing is **labelled** data with **rights**, and most insurers have neither more nor fewer of those than their peers |
| *"The model gets better with use"* | ⚠️ True and **flattening** (§42.3.1). A moat that is worth 0.4 points in year four is not defending much |
| *"Competitors can't replicate it"* | ⚠️ They can replicate the *mechanism* in a quarter. What they cannot replicate is **your accumulated labelled corpus and your rights to it** — and only if you actually kept both |

**What is genuinely defensible, ranked:**

1. **The capture mechanism embedded in a workflow you own.** Not the data — the *position*. A competitor selling into your account must persuade your handlers to change how they work, which is [§03](./03-trust-adoption-fear-barrier.md)'s problem and it is expensive.
2. **The rights.** A lawful basis to train on customer-derived data, documented, is a genuine asset because acquiring it retrospectively is often impossible ([§23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models)).
3. **The gold set and evaluation assets.** Named on §11.2's list, and the most under-valued item on it. **A rival can buy the same model and cannot buy your knowledge of where it fails on your book.**
4. **Regulatory permission and the deployment record** — the thing [§19](./19-regulatory-requirements-by-region.md) and [§36](./36-model-risk-management.md) produce as a by-product, which a new entrant must earn from zero.

> **The convergence worth noticing** — and it is the same one [§15.4](./15-lead-strategist-craft.md#154-the-commoditisation-question--applied-to-yourself) makes about a practitioner's own position: **the durable asset is not the artifact, it is the evaluation apparatus and the permission to operate.** That point now appears at three scales in this guide — the insurer's, the vendor's, and yours. Convergence across independent arguments is the strongest evidence the guide offers for anything.

---

## 42.8 Metrics

**Six, and the first two are the ones nobody instruments.**

| Metric | Definition | Why it and not the obvious alternative |
|---|---|---|
| **Label capture rate** | Labels written ÷ label-generating events that occurred | The events happen anyway. This measures **your plumbing**, and it starts near zero |
| **Label latency, p50 and p90** | Prediction → label available | The p90 is the planning number. A median of hours with a p90 of months is two different products |
| **Useful-label yield** | Non-redundant, quality-passing labels ÷ labels captured | Stops volume being reported as progress (§42.3) |
| **Invisible-error rate** | Errors found in the **random audit sample** ÷ sample size | The only measurement of §42.4's blind population. **Report it beside the correction rate, always** |
| **Correction-to-release lead time** | Label captured → in a deployed model | The flywheel's actual period. Often measured in quarters and assumed to be weeks |
| **Marginal accuracy per 10k labels** | Δ gold-set score per 10,000 new labels | Detects the flattening in §42.3.1 **while there is still time to redirect the budget to hard-case acquisition** |

> **The metric to refuse:** *"volume of training data collected."* It rewards storage, is uncorrelated with quality after redundancy, and reliably rises while the product stalls.

---

## 42.9 Failure modes

| # | Failure | What it looks like | The tell |
|---|---|---|---|
| **1** | **The mechanism was never built** | Business case claims compounding; the UI writes corrections only to the transaction record | Ask where a label from last Tuesday is stored. **A pause, then a name of a system, then "well, the corrected value is in there"** |
| **2** | **Volume mistaken for signal** | Dashboards report examples collected | Nobody can state the useful-label yield |
| **3** | **Blind-spot amplification** | Visible errors fall each release; complaints do not | No random audit sample exists (§42.4) |
| **4** | **The gold set eaten by the flywheel** | Evaluation corpus topped up from corrections | Gold-set scores improve faster than customer outcomes, and keep improving after the product stops improving |
| **5** | **Silent retraining** | A model changes without a release record | §36's inventory shows a validation date older than the model's actual behaviour ([§36.4](./36-model-risk-management.md#364-the-model-inventory-and-why-genai-breaks-it)) |
| **6** | **Rights discovered late** | A corpus assembled for two years cannot lawfully be used | The rights row of §42.2.1 was left blank at Stage 3 |
| **7** | **Flywheel used to justify a weak launch** | *"It will improve in production"* offered against a failed gate | The gate criteria reference future performance rather than the decision being made now |
| **8** | **Flattening unnoticed** | Annotation budget cut in year two on the strength of the flywheel; quality plateaus below target | Marginal accuracy per 10k labels not tracked |

---

## 42.10 Consulting lens

**Where this earns its fee.** Almost every AI business case in insurance contains the compounding claim, and almost none contains the capture specification. **That gap is diagnosable in one meeting and fixable in one sprint**, which makes it one of the highest-return observations in the guide.

| Situation | The move |
|---|---|
| **Business case review** | Ask the two questions: *"name the label-generating event"* and *"where is the label stored?"* Then price the capture mechanism (§42.3) as a line item, because it usually isn't one |
| **A client claiming a data moat** | Test it against §42.7's four rows. Redirect the conversation to rights and evaluation assets, which are the parts that are actually theirs |
| **A stalled second year** | Suspect flattening (§42.3.1) or blind-spot amplification (§42.4). Both look like *"the model stopped improving"* and have opposite remedies |
| **Vendor selection** | *"When we correct your model's output, who owns the label — and do we get it back if we leave?"* **This is an exit question ([§14](./14-ai-failure-exit-recovery.md)) disguised as a data question**, and vendors answer it very differently |

> **The sentence that reframes the room:** ***"You do not have a data flywheel. You have a data exhaust, and a design decision you have not made yet."***

---

## 42.11 Defense drills

### Drill 1 — the CFO

> ***"The business case says this gets better with use and pays back in year three. Is that real?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"Partly, and the honest version is stronger than the one in the paper."** Name the label event and the latency. Give the deducted figure — *"about £104,000 a year of equivalent annotation, not £384,000, because most corrections repeat"* — and show the curve flattening after year two. **Then say what the year-three payback should actually rest on**, which is usually volume growth, not model improvement | **Strongest.** It surrenders a number and gains the case. A CFO who finds the redundancy themselves discounts everything else on the page |
| 2 | *"Yes, provided we fund the capture mechanism, which is not currently in the budget."* Make it a costed line | Accurate and actionable; weaker because it accepts the compounding framing without bounding it |
| 3 | *"It improves, but we should not underwrite the case on it."* | Honest and unhelpful — it removes a number without replacing it |

**What loses the room:** repeating the £384k figure. **The first person who asks *"do the same corrections repeat?"* takes the entire business case down with that one number**, and they always ask.

### Drill 2 — the Chief Data Officer

> ***"We have eleven million claims records. Why do you need an annotation budget?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"Because you have eleven million transactions and almost no labels."** Draw the distinction: a claim record says what was paid; it does not say what the model *should* have proposed at notification, before anyone knew. **Then offer the cheap half** — the historical outcomes that *are* usable as weak labels, with their process bias stated | **Strongest.** It respects the asset, names precisely what is missing, and arrives with a partial answer rather than a request |
| 2 | *"Volume is not the constraint; inter-rater agreement is."* Cite [§23.7](./23-data-product-management.md#237-ground-truth-and-the-economics-of-labelling) — if experts disagree on 15%, no model beats 85% | Excellent with a technical CDO, too abrupt as an opener |
| 3 | *"The records lack the fields we need."* | True, sounds like a data-quality complaint, and invites a data-quality project instead of a labelling one |

**What loses the room:** accepting the premise and asking for the annotation budget anyway. **You will get a data-lake tour instead of a budget.**

### Drill 3 — the Chief Risk Officer

> ***"You are telling me the model retrains itself on live claims data. What is my exposure?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"It does not. The loop is automatic up to a gate and manual through it."** Walk §42.5's two columns, name the signer, and state the one thing that *is* continuous — evaluation, not training. **Then volunteer the blind spot before being asked**: corrections only cover errors humans noticed, which is why a random audit sample is funded | **Strongest.** Volunteering the limitation is what converts a validator from excavating to reviewing ([§36](./36-model-risk-management.md)) |
| 2 | *"Every retrain is a versioned release with a champion/challenger comparison on a frozen gold set."* | Correct and complete; slightly narrow — it answers the process question and not the exposure question |
| 3 | *"The training data is drawn from our own book, so there is no third-party exposure."* | Answers a question that was not asked and steps into the rights issue unprompted |

**What loses the room:** the word *"continuously"* applied to anything that changes a decision. In a risk meeting it means *"without a control"*, whatever you intended.

---

## Exit checklist — Section 42

- [ ] I can state the difference between usage volume and labels, and why only one of them compounds
- [ ] I can name the four mechanisms called "flywheel" and say which two are real in insurance
- [ ] For a given product, I can name the **label-generating event** and estimate its **latency**
- [ ] I can complete a **label capture specification**, including the rights row
- [ ] I can compute the value of a capture mechanism **with the redundancy and quality deductions applied**
- [ ] I can explain why correction data is a **biased sample of errors**, and what that does to fraud recall specifically
- [ ] I fund a **random audit sample**, and can defend it as the only measure of the invisible population
- [ ] I keep the **gold set independent of the flywheel**, and can say why
- [ ] I can draw the boundary: what the loop may propose, and what only a validated release may change
- [ ] I can say what to do at **cold start**, and refuse a flywheel used to justify a weak launch gate
- [ ] I can rank what is genuinely defensible, and say why raw volume is not on the list

---

## 42.12 Source ledger

| # | Claim | Grade | Basis |
|---|---|---|---|
| 1 | Usage produces volume; only a capture mechanism produces labels | **Position** — the section's organising claim | Argued, and consistent with [§23.7](./23-data-product-management.md#237-ground-truth-and-the-economics-of-labelling)'s treatment of production corrections. **Not measured** |
| 2 | The four-mechanism taxonomy | **Position** — a constructed classification | Built for this section. Its use is discrimination between claims, not completeness |
| 3 | The label-latency table | **Position**, from the product shapes described elsewhere in this guide | Latencies are **order-of-magnitude reasoning**, not survey data. Verify against your own operation |
| 4 | The £384k → £104k worked example | **⚠️ D — illustrative construction** | Every input is chosen: 200k documents, 94% accuracy, £4 per label, 70% redundancy, 10% unusable. **Teaches the deductions, not the values. Must not be quoted as a benchmark** |
| 5 | The accuracy path and its flattening | **⚠️ D — illustrative construction** | The year-on-year accuracies are chosen to show a realistic diminishing-returns shape. **The compound arithmetic (0.94⁸ = 61%, 0.98⁸ = 85%) is exact; the inputs are not measured** |
| 6 | Correction data is biased toward noticed errors | **Position**, argued — and the section's most important claim | Follows from the mechanism. Directly consistent with [§33](./33-document-and-multimodal-ai.md) on well-formed wrong values and [§34](./34-conversational-voice-cx-ai.md) on containment. **Argued, not demonstrated** |
| 7 | Fraud recall can fall while referral precision rises | **Position** | A structural consequence of the unlabelled non-referred population. **Plausible and unmeasured here; testable against your own SIU data** |
| 8 | Network effects are largely absent in insurance AI | **Position** | Argued from data rights and the absence of cross-party benefit. **Fraud consortia are named as the real exception** |
| 9 | Continuous retraining has no category in a conventional model inventory | **Position** | Restated from [§36.4](./36-model-risk-management.md#364-the-model-inventory-and-why-genai-breaks-it), which reached it from the vendor-update direction. **Same finding, different route** |

---

## 42.13 Further reading

| Where | What it adds |
|---|---|
| [Section 23 §23.7](./23-data-product-management.md#237-ground-truth-and-the-economics-of-labelling) | The labelling economics this section takes as its input, including inter-rater agreement |
| [Section 23 §23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models) | The rights register that decides whether the corpus is an asset or a finding |
| [Section 11 §11.2](./11-ai-evolution-anticipation.md#112-where-durable-advantage-sits-when-models-commoditise) | Where advantage sits when models commoditise — the argument this section stress-tests |
| [Section 04 §4.16](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) | The gold set, and why it must stay independent of the flywheel |
| [Section 36 §36.4](./36-model-risk-management.md#364-the-model-inventory-and-why-genai-breaks-it) | Why a model that changes without a release has no inventory row |
| [Section 33](./33-document-and-multimodal-ai.md) | The compound-accuracy arithmetic, and well-formed wrong values |
| [Section 34](./34-conversational-voice-cx-ai.md) | Containment — the same invisible-failure shape in another channel |
| [Section 10 §10.3](./10-ai-economics-value-realisation.md#103-compute-strategy-and-ai-finops) | Routing and caching — mechanism 3, and why it is not a moat |
| [Section 18](./18-ai-product-process-documentation.md) | The gate a retraining release passes through |

---

→ Next: **[Section 43 — The Practice Set](./43-the-practice-set.md)** — ten exercises that prove you can do it
← Back to **[Learning Guide home](./README.md)**
