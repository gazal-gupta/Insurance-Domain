# Section 04 — AI Evaluation, Quality & Assurance

**Domain 13 · [Master roadmap §4.11](../insurance-ai-master-roadmap.md) · Fourth in the §18 build order**

> **A single backlog line in every source plan. For an AI product manager it is the centre of the role.**
>
> The register is blunt about why this domain exists: *"You cannot write acceptance criteria, run a launch gate, prove value, detect drift, or defend a claim to a regulator without it. It is also, concretely, the thing you already own that almost no competitor does. **Under-teaching your own strongest asset would be the single biggest error in this curriculum.**"*
>
> **The T-shape stopping condition:** deep enough when you can **design a gold set and a launch gate for a use case you have never seen before.** Too deep when you are writing the eval harness code — this repo already has one; reuse it.

**Why it is load-bearing.** Every other domain quietly consumes evaluation output: the metric tree ([Section 06](./README.md#build-order)), the business case ([Section 01](./01-insurance-economics.md)), governance and the override rate ([Section 03](./03-trust-adoption-fear-barrier.md)), the autonomy ladder, and the AI insurability score. Evaluation is the layer that turns *"it seems to work"* into *"here is the number, here is what it is based on, and here is what it cannot tell you."*

---

## Visual overview — evaluation as the spine

```mermaid
flowchart TB
    subgraph BUILD["BEFORE BUILD"]
        GS["<b>Gold set</b><br/>designed · authored · sized<br/><i>and its provenance recorded</i>"]
        AC["<b>Acceptance criteria</b><br/>threshold + citation +<br/>below-threshold behaviour"]
    end
    subgraph GATE["LAUNCH GATE"]
        T["Threshold met<br/>on the gold set"]
        G["Guardrails live<br/>and <i>proven to run</i>"]
        E["Escalation path<br/>staffed"]
        R["Rollback<br/>ready"]
    end
    subgraph DAY2["DAY 2"]
        CE["<b>Continuous eval in CI</b>"]
        DD["<b>Drift detection</b>"]
        OL["<b>Override log</b><br/><i>the field signal</i>"]
        RB["Re-baseline after<br/>intentional change"]
    end

    GS --> AC --> GATE
    GATE --> DAY2
    CE --> INC["Eval failure →<br/>incident triage"]
    DD --> INC
    OL --> INC
    INC --> NEW["<b>Every incident becomes<br/>a new gold-set case</b>"]
    NEW -.->|permanent regression test| GS

    style GS fill:#1e3a5f,color:#fff
    style NEW fill:#14532d,color:#fff,stroke-width:3px
    style INC fill:#7c2d12,color:#fff
```

> **The loop at the bottom is the discipline that separates good from adequate:** *a failure that cannot recur is worth what it cost; a failure that can recur was wasted.*

---

## 4.1 Foundations

### 4.1.1 The gold set

A gold set is a fixed collection of inputs with known-correct outputs, used to answer one question: **is the system still doing what we decided it should do?**

| Design decision | The question | Insurance-specific guidance |
|---|---|---|
| **Scope** | What behaviour is in and out? | One gold set per *decision*, not per system. UC5's binder-breach set and its data-quality set are separate because they fail differently |
| **Size** | How many cases? | Enough to make the claim you intend. 30 cases cannot support "99% accurate." See sizing below |
| **Composition** | What proportion of hard cases? | Deliberately over-weight the boundary. A set of easy cases measures nothing |
| **Negative controls** | Does it stay quiet when it should? | **The most-skipped element.** UC5's "clean" control file must produce *zero* findings |
| **Authorship** | Who decides the right answer? | An SME, named, with the reasoning recorded — not the person who built the system |
| **Maintenance** | Who keeps it current? | A standing activity with an owner, not a project task |

### 4.1.2 Provenance — what each kind of test set can and cannot prove

**The most important distinction in this section, and the one most often elided.**

| Provenance | How it is made | What it **can** prove | What it **cannot** prove |
|---|---|---|---|
| **Authored** | An SME writes cases and their correct answers | **Consistency** — the engine still does what it did yesterday | Real-world accuracy. Nothing about production distribution |
| **Sampled** | Real production cases, labelled after the fact | Accuracy *on the sampled distribution* | Behaviour on rare or adversarial inputs, unless deliberately over-sampled |
| **Synthetic** | Generated fixtures, often programmatically | Regression, edge-case coverage, and cases you cannot obtain | Anything about real inputs. **100% on synthetic fixtures is a regression signal, not evidence of quality** |

> **The rule that makes an evaluation credible:** state the provenance **on the same page as the number**, every time. A precision figure without its basis is not a measurement; it is a marketing claim.

**The worked example lives in this repository.** UC5's gold set reports:

```text
Precision 100.0%  Recall 100.0%  (TP 11, FP 0, FN 0)

Basis: every case in this gold set is AUTHORED against synthetic
fixtures. These figures measure whether the engine still does what it
did yesterday. They are not evidence of accuracy on real coverholder
files and must never be reported as if they were.
```

That second paragraph is the asset. **Any competitor can produce the first line.** The disclaimer is what makes the first line usable in front of a Chief Actuary — and per the register, this honesty discipline is a genuine differentiator in a market full of green ticks.

### 4.1.3 Sizing — how big does the set need to be?

Sizing is driven by the claim you intend to make, not by convenience. The intuition an AI PM needs:

| Cases | Supports a claim like | Does not support |
|---|---|---|
| 20–40 | *"It handles the main patterns; here is where it breaks"* | Any percentage quoted to a decimal |
| 100–200 | *"Roughly 9 in 10 on this distribution"* | Sub-segment claims |
| 500+ | Segment-level claims; small differences between versions | Rare-event rates |
| Rare events | **Over-sample deliberately**; report the rate separately | A blended figure that hides the rare case |

**The practical rule:** the rarer the event and the tighter the claim, the more cases you need — and for the rarest, high-severity events you will never have enough, which is precisely why those belong behind a human gate rather than behind a percentage.

**The PM's discipline:** decide the *claim* first — "we will tell the launch gate that extraction is right at least 9 times in 10 on commercial property submissions" — and size backwards. Deciding the size first and the claim afterwards is how a 30-case set ends up supporting a 99% assertion.

### 4.1.4 Ground truth where experts disagree

Insurance is full of decisions where two competent experts differ: is this claim's reserve £40k or £55k? Is this submission in appetite? Is this finding a binder breach or a data-entry error?

**When experts disagree, you do not have a ground-truth problem — you have a specification problem.** Three responses, in order of preference:

1. **Tighten the specification** until the disagreement disappears. Often the two experts are answering subtly different questions, and writing the question down precisely resolves it.
2. **Measure inter-rater agreement first**, and treat it as the ceiling. If two seniors agree only 70% of the time, a model scoring 70% against one of them is performing at human level, and demanding 95% is demanding something humans cannot do.
3. **Change what you evaluate.** If the *answer* is contested but the *evidence* is not, evaluate whether the right evidence was surfaced and cited. This is usually the better product too.

> **Inter-rater agreement is the most under-used number in insurance AI.** Measuring it costs two experts an afternoon and it re-frames every subsequent quality conversation. It is also the strongest available answer to *"the AI needs to be 100% accurate"* — because it establishes, with the client's own people, that the incumbent process is not.

### 4.1.5 Offline vs. online, and regression for probabilistic systems

| | Offline | Online |
|---|---|---|
| **Runs on** | The gold set | Live traffic |
| **Answers** | Did behaviour change? | Is it working in the world? |
| **Speed** | Minutes, in CI | Days to months |
| **Blind to** | Distribution shift, adoption, real user behaviour | Rare cases; anything you cannot wait for |

**Regression testing a probabilistic system** differs from testing deterministic code in one respect that matters: the expected output is a *distribution*, not a value. So the regression assertion is not "output equals X" but **"the score on this suite has not fallen below the agreed floor, and no previously-passing case now fails."** The second clause is the one that catches real regressions; aggregate scores hide individual reversals.

**Pin everything that can move:** prompt version, model version and provider, retrieval index version, and the gold set version itself. An eval whose inputs can silently change measures nothing. Provider-side model updates are the most common cause of an unexplained score movement, and the only defence is version pinning plus a re-baseline discipline.

---

### 4.1.6 The worked gold-set specification

*The stopping condition for this domain is designing a gold set **for a use case you have never seen before**. That is a design skill, and design skills transfer through examples rather than through principles. Here is the artifact for the [Section 06 PRD](./06-ai-product-management.md#631-the-worked-prd--submission-extraction-in-full).*

---

> #### **Gold set: Commercial Property Submission Extraction** · v1.2 · Owner: *[named senior underwriter]*

**Purpose — the claim this set exists to support.** *"Extraction of the four rating fields is correct at least 95% of the time on submissions of the kind we have seen."* **Nothing broader.** Every design choice below follows from that sentence, and if the claim changes the set must be re-designed rather than extended.

**Provenance: AUTHORED, from sampled real submissions.** Two senior underwriters selected 180 real FY25 commercial property submissions and authored the correct answers independently, reconciling disagreements. **This measures correctness on the historical distribution. It measures nothing about layouts we have not seen.**

**Composition** — note the deliberate over-weighting, and the negative controls:

| Stratum | Cases | Why |
|---|---|---|
| Routine, well-formed submissions | 60 | The base case; must not regress |
| **Referral-boundary risks** | **54** | Over-weighted 3:1 — errors here are most consequential |
| Non-standard layouts (4 broker formats) | 30 | The most common real-world failure |
| Multi-location schedules | 18 | Aggregation-adjacent; historically weak |
| Figures in narrative rather than tables | 12 | Known weakness |
| **Negative controls** — fields genuinely absent | **6** | **Must return "not found", never a guess.** The most-skipped stratum |

**Sizing rationale.** 180 supports "roughly 95%" with sub-stratum commentary; it does **not** support a claim quoted to a decimal, nor a claim about any single broker format below ~30 cases. **The claim was chosen first and the size derived from it.**

**Scoring**

| Field | Method | Note |
|---|---|---|
| Limit, deductible | Exact match after normalisation | Currency and format normalised first |
| Revenue | Exact after normalisation | |
| Industry classification | Exact against the code list | |
| Citation | **Deterministic re-read** of the cited page | Pass/fail; **a wrong citation is a failure even when the value is right** |
| Risk summary | Rubric, 1–5, two graders | LLM-as-judge screens; **never gates alone** |

**Threshold and what it gates.** ≥95% on the four fields **and** 100% citation verification **and** zero false populations on the negative controls. Below any of these the **launch gate does not open** — this is a hard gate, not a target.

**Maintenance.** Owner reviews quarterly. **Mandatory re-review triggers:** underwriting guidelines change · a new broker format appears · a provider model change · any production incident (which is added as a permanent case). The guideline owner is on the notification list — *the control for [concept drift](#432-drift-detection) is procedural, not technical.*

**What this suite CANNOT detect** — stated on the same page as every number it produces:

- Broker layouts absent from the 180
- Whether the **source document itself** is wrong or stale
- Whether extracted values are used correctly *downstream*
- Real-world accuracy on the future distribution — **it measures consistency against an authored standard, not truth**
- Anything about adoption, trust or business value

---

**Reading this artifact backwards is the fastest way to grade any gold set you are shown.** Ask, in order: *what claim does it support · what is its provenance · where are the negative controls · what does it gate · who maintains it · and what does it not detect?* **A set that cannot answer all six is a test suite, not evidence** — and the sixth question is the one that separates a team that has thought about this from one that has not.

### 4.1.7 Six classes of case — what a gold set must contain before its size matters

*[4.1.3](#413-sizing--how-big-does-the-set-need-to-be) asks how many cases. This asks which kinds. A set of 400 normal cases is a large set that measures the easy part.*

| # | Class | What it tests | Insurance example | The failure it exposes |
|---|---|---|---|---|
| **1** | **Normal** | The product works on the everyday case | A clean motor FNOL with a clear photo set | Nothing — **this is the class every team already has** |
| **2** | **Edge** | Behaviour at a boundary, threshold or rare-but-legal input | A claim of exactly the authority limit; a policy that lapsed the day before loss; a leap-day inception | Off-by-one and threshold logic — the *deterministic* part of the pipeline |
| **3** | **Difficult** | Genuinely hard for a skilled human too | A scanned hand-annotated bordereau; a medical report that contradicts itself; two policy wordings stitched into one | The honest accuracy ceiling, and whether the product **abstains** ([§24.4](./24-rag-retrieval-product-design.md#244-abstention--the-behaviour-nobody-designs)) rather than guesses |
| **4** | **Adversarial** | Someone is trying to make it fail | An instruction hidden in a broker email; a doctored invoice; a claimant coaching the voice agent | Injection and fraud-by-design — see [§16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment) and [§29.6.1](./29-tools-mcp-integration-layer.md#2961-tool-output-is-untrusted-input) |
| **5** | **Regulatory** | A rule applies that the model cannot be trusted to know | A vulnerable customer; a sanctioned party; a protected-characteristic proxy; a request that triggers a data-subject right | The **control** — these are tested against code and policy, not scored for fluency |
| **6** | **Failure** | The system is *supposed* to break, and must break safely | A tool times out mid-payment; the retriever returns nothing; the model provider is down; the document is blank | Fail-open versus fail-closed ([§45](./45-the-end-to-end-build-pipeline.md)) — whether an outage becomes a wrong decision |

**How the six are weighted.** Over-weight classes 2–6 deliberately: a defensible starting split for a pilot gold set is roughly **40% normal, and the remaining 60% spread over the other five** — an assumption, graded D, to be replaced by your own production mix once you have one. **Report results per class, never as one pooled number**: a pooled 95% that is 99% on normal and 60% on adversarial is a finding the average hides ([4.6.1](#461-conditional-performance--for-whom-and-under-what-conditions)).

**Worked mapping.** The specialty-submission gold set in [§50.5.2](./50-specialty-submission-to-quote-end-to-end.md#5052-the-gold-set-and-the-trap) is built on exactly this split, and its negative controls are class 6 under another name.

---

## 4.2 Methods

### 4.2.1 Scoring — matching the method to the output

| Output type | Method | Insurance example | Trap |
|---|---|---|---|
| A field with one right value | **Exact match** | Policy limit, deductible, inception date | Formatting differences read as errors — normalise first |
| A field with acceptable variants | **Fuzzy / normalised** | Insured name, address | Over-loose matching hides real errors |
| Free text with meaning | **Semantic similarity** | Risk narrative, claim summary | High similarity to a wrong answer |
| A structured judgement | **Rubric** | Appetite assessment, referral reason | Rubric drift between graders |
| A claim resting on a source | **Citation verification** | Every UC4 rule citation, every UC5 finding | See below — this is the important one |
| A multi-step process | **Trajectory evaluation** | Agent pipelines | Judging only the final answer |

### 4.2.2 Citation verification — the pattern to teach above all others

**Re-read the source before displaying the claim.** Not "did the model say it cited something," but: *does the cited cell, clause or page actually contain what the finding says it contains?*

This is deterministic code, it is cheap, and it converts a class of hallucination from undetectable to impossible. The pattern, as built in this repo:

```mermaid
flowchart LR
    M["Model produces a finding<br/><i>'row 9 sum insured £2,000,000<br/>exceeds binder limit'</i>"] --> V{"<b>Deterministic re-read</b><br/>open the cited cell<br/>and the cited clause"}
    V -->|"cell holds £7,500,000<br/><b>≠ cited value</b>"| BLOCK["<b>BLOCKED</b><br/>finding never displayed"]
    V -->|"clause is a <i>deductible minimum</i>,<br/>not a <i>sum-insured maximum</i>"| BLOCK
    V -->|"clause does not contain<br/>the limit it is said to impose"| BLOCK
    V -->|"cell and clause both support it"| SHOW["<b>DISPLAYED</b><br/>with a clickable citation"]

    style BLOCK fill:#7f1d1d,color:#fff,stroke-width:2px
    style SHOW fill:#14532d,color:#fff
    style V fill:#1e3a5f,color:#fff
```

Every branch above is a real check in this repository's guardrail suite. The teaching point for an AI PM: **a citation the user can click through to the source is worth more than an explanation the model generated**, because the first can be verified and the second can only be believed.

### 4.2.3 LLM-as-judge — where it works and where it silently fails

Useful, cheap, scalable — and dangerous in a specific way.

| Works for | Fails at |
|---|---|
| Screening large volumes for obvious problems | Anything where it shares the generator's blind spot |
| Rubric-scored subjective qualities (tone, completeness) | Arithmetic and figure-matching |
| Flagging cases for human review | Adjudicating its own family of models |
| Producing a *second opinion* | Being the **only** check |

> **The rule, from the register: a judge must never be the only check.** In this repo's guardrail design the judge's verdict is deliberately subordinate to deterministic code: an uncorroborated judge verdict **downgrades** a finding but never blocks it, while code plus judge together block it. The asymmetry is the design — a probabilistic checker may not be the sole authority over a probabilistic producer.

**The silent failure to warn a client about:** a judge from the same model family as the generator will systematically approve the generator's characteristic errors. If you use LLM-as-judge, use a different family where you can, and calibrate the judge against human labels on a sample before trusting it. An uncalibrated judge is an opinion with a percentage attached.

#### 4.2.3.1 The calibration protocol — and what a "90.6% pass rate" actually tells you

The 2026 evidence is consistent and uncomfortable: judges are biased toward position (the answer shown first), length (the longer answer) and their own model family, and — the one that matters for insurance — they are **better at confirming a correct answer than at flagging an incorrect one**. An open-source "Judge Reliability Harness" published in March 2026 reported that no judge it tested was uniformly reliable. The practical response is a protocol, not a better judge:

1. **Label a sample by humans first** — 150–300 outputs, stratified so that the *rare, expensive* failure types are present (you will not find them in a random sample).
2. **Measure the judge on both sides**: how often it passes outputs the humans failed, and how often it fails outputs the humans passed. **Report both. A single agreement figure hides the one you need.**
3. **Randomise the order** in pairwise comparisons, and **score one rubric dimension per call** rather than "overall quality".
4. **Re-run the calibration whenever the judge model changes** — the judge is a model version under [§17.3](./17-ai-product-craft-what-changed.md#173-model-deprecation-as-a-scheduled-product-event)'s deprecation clock like any other.

**Why the second measurement is the point — an illustration (⚠️ grade D; every input is chosen):**

| Input | Value |
|---|---|
| Outputs reviewed | 1,000 |
| Truly bad outputs | 8% → **80** |
| Judge catches a bad output (true-negative rate) | **60%** |
| Judge wrongly flags a good output | 5% |

| Outcome | Count |
|---|---|
| Bad outputs caught | 48 |
| **Bad outputs missed** | **32** |
| Good outputs wrongly flagged | 46 |
| Flagged in total / **precision of a flag** | 94 / **51%** |
| Approved by the judge | 906 → the dashboard says **"90.6% pass"** |
| **Share of the approved set that is still bad** | **32 ÷ 906 = 3.5%** (against 8% before the judge) |

The judge **more than halved** the bad rate — a real, useful result — and **a third of the bad outputs sailed through with its stamp on them**. Half of what it flagged was fine. Repeat with a judge that catches 20% of bad outputs (plausible when it shares the generator's blind spot) and the approved set is **6.8% bad**: the dashboard reads *93.8% pass* and the control has almost vanished. **The pass rate moved by three points; the control it represents moved by a factor of three.** That is why the number to track is the judge's *miss rate against humans*, never its pass rate — and why [§4.2.3's rule](#423-llm-as-judge--where-it-works-and-where-it-silently-fails) stands: a judge is never the only check.

### 4.2.4 Retrieval and groundedness

For RAG systems, evaluate retrieval **separately** from generation — otherwise you cannot tell whether a wrong answer came from missing evidence or from misreading present evidence, and the fixes are completely different.

| Measure | Question | Why it matters |
|---|---|---|
| **Recall@k** | Was the right passage retrieved at all? | If not, no prompt change will fix the answer |
| **Precision / noise** | How much irrelevant material came with it? | Noise degrades generation and inflates cost |
| **Re-ranking impact** | Does re-ranking actually help *here*? | Often assumed, rarely measured |
| **Groundedness / faithfulness** | Is every claim supported by retrieved text? | The direct hallucination measure |
| **Citation correctness** | Does the citation point at the passage that supports it? | Groundedness can pass while citations are wrong |

**The diagnostic sequence to teach:** wrong answer → was it retrieved? → if no, it is a retrieval problem (chunking, embeddings, query construction). If yes, it is a generation problem (prompt, model, context construction). Teams that skip this step tune prompts for weeks against a retrieval defect.

### 4.2.5 Agent trajectory evaluation

**Judge the path, not just the answer.** A multi-step agent can reach a correct answer by an unacceptable route — calling a tool it should not have, retrying twelve times, or reaching the right conclusion from wrong evidence.

What to evaluate: step correctness · tool-call validity · whether it stopped when it should · cost and latency of the path · **whether a wrong intermediate step was recovered from or propagated**.

**Why an AI PM cares:** answer-only evaluation makes an agent look better than it is, and the failure it hides — an agent that gets there by luck — is precisely the one that stops working when inputs shift.

### 4.2.6 Red-teaming and adversarial evaluation

For insurance, the threat model is not exotic: **untrusted input is the entire business.** A submission, an FNOL and a bordereau are all documents supplied by someone outside your firm. **Indirect prompt injection is therefore the default threat model, not an edge case.**

Adversarial suites to run: instructions embedded in a submission document · figures that contradict between summary and table · documents designed to make an extractor read the wrong column · out-of-appetite risks described in in-appetite language · deliberately corrupted reference data to confirm the system notices.

---

## 4.3 Operations

### 4.3.1 Continuous evaluation and the launch gate

**What a failing eval should block.** The gate is only real if a failure stops something:

| Gate | Blocks | Owner |
|---|---|---|
| **Pre-merge** (CI) | The merge | Engineering |
| **Pre-deploy** | The deploy | Engineering + PM |
| **Launch gate** | Go-live | **PM, with risk** |
| **Continuous** | Triggers incident triage, not a block | PM |

**The launch gate, in four conditions** — all must hold:

1. Threshold met on the gold set, **with the provenance stated**
2. Guardrails live and **proven to have run** — not merely configured
3. Escalation path staffed with real capacity
4. Rollback ready and **tested**

### 4.3.1.1 Traces and spans — the unit you actually debug

*[§4.2.5](#425-agent-trajectory-evaluation) says judge the path, not just the answer. This is the structure that makes the path readable — and the vocabulary your engineers already use.*

| Term | What it is | In a claims agent |
|---|---|---|
| **Trace** | Everything that happened for **one request**, end to end | One claim, from notification to recommendation |
| **Span** | **One operation inside a trace**, with a start, an end and a parent | "retrieve wording", "check exclusions", "value the loss" |
| **Attributes** | What a span carries | Model version, tokens, latency, tool name, arguments, confidence |

**Spans nest.** A trace is a tree, not a list, and that structure is what lets you answer *where* something went wrong rather than only *that* it did.

> **The reframe that matters:** in deterministic software you debug by reading the code. **In a probabilistic system you debug by reading the trace** — because the code did what it always does, and the behaviour came from the inputs, the retrieved context and a sample. A system without traces is not observable in any useful sense, whatever its dashboards show.

**Three things step-level evaluation catches that end-to-end scoring cannot**, and each is a real defect class:

| Caught | Why end-to-end scoring misses it |
|---|---|
| **Right answer, wrong evidence** | The output scores well. The citation points at a superseded wording, and the next case with the same shape gets it wrong |
| **Compensating errors** | Retrieval returned the wrong clause and the model recovered by guessing correctly. **Scores as a pass; is a latent failure** |
| **Silent retries** | Twelve tool calls where two were expected. The answer arrives; the [cost distribution](./22-agentic-ai-product-management.md#224-trajectory-economics--where-escalating-cost-actually-comes-from) has quietly moved |

**What to instrument on every span, non-negotiably:** the **model version** ([§28.6](./28-how-the-model-works.md#286-sampling--why-the-same-question-gets-two-answers) — it can change without notice), the retrieved document **identifiers and versions**, tool name and arguments, tokens, latency, and any confidence score. Without model version, nothing in the trace store is attributable after an upgrade, and a regression becomes unexplainable rather than merely unexplained.

> **The trace store is a personal-data processor** ([Section 20](./20-tooling-and-the-steps-that-run-it.md#205-the-insurance-specific-constraints-on-tool-choice)). It holds claim details, customer correspondence and retrieved policy content, in a system nobody classified because it was bought as a debugging tool. **Retention, access control and region are questions for it too** — and they are usually asked for the first time during an audit.

### 4.3.2 Drift detection

Three things drift, and they need different detection:

| Drift | What changes | Detection | Insurance trigger |
|---|---|---|---|
| **Data drift** | Input distribution | Monitor input statistics against baseline | New broker, new product line, new document template |
| **Concept drift** | The right answer changes | Gold-set re-review cadence | Guidelines updated, appetite changed, regulation changed |
| **Model drift** | The model changes underneath you | Version pinning + scheduled re-run | **Provider ships an update** |

**Concept drift is the insurance-specific one and the most missed.** When underwriting guidelines change, the gold set becomes wrong before the model does — and a system scoring 95% against a stale gold set is confidently wrong. **The control is procedural, not technical: whoever owns the guidelines must notify whoever owns the gold set.** Put it in the change process, or it will not happen.

### 4.3.3 The override log as an evaluation signal

The strongest evaluation signal you have is free, and it comes from production: **every override is a human telling you the system was wrong.**

What to extract: override *rate* (trust and quality — see [Section 03](./03-trust-adoption-fear-barrier.md#33-trust-engineering)) · the **distribution** by segment, user and field · the *reasons*, if captured in-workflow · and above all **the content**, because overrides are pre-labelled failure cases.

> **The habit that compounds: every incident and every clustered override becomes a new gold-set case.** This is how the gold set stops being a launch artifact and becomes an appreciating asset — and per [Section 11](./README.md#build-order), domain gold sets are among the few things that stay valuable when models commoditise.

### 4.3.3a Product analytics — instrumenting the behaviour, not just the model

*§4.3.3 mines the override. This is the wider instrumentation question, and it is the one AI teams under-build because they are watching the model instead of the person.*

**The instinct is to instrument the model.** Latency, cost, token counts, accuracy. All necessary, all insufficient — **none of them tells you whether the product changed how work gets done**, which is the only thing the business is paying for.

**The event set that answers that, and it is short:**

| Event | Captures | What it reveals that a model metric cannot |
|---|---|---|
| **Suggestion shown** | Output surfaced, with confidence and version | The denominator for everything below |
| **Time-to-first-action** | Shown → the user does anything | **Trust.** It falls as confidence builds, and a sudden fall is the rubber stamp starting |
| **Accepted / edited / rejected / ignored** | The four outcomes, kept separate | ⚠️ **"Ignored" is the one usually collapsed into "accepted"** and it is a different product failure entirely |
| **Edit distance** | *How much* was changed | A 2% edit and a rewrite are both "edited". One is a success |
| **Escalated / abandoned** | The exit paths | Where the product stops working, by segment |
| **Downstream rework** | The same case touched again later | **The cost the AI created**, which is invisible in every model metric ([§10.2.1](./10-ai-economics-value-realisation.md#1021-contribution-per-user--the-decomposition-that-answers-can-this-scale-to-10-million)) |

**Three rules:**

1. **Stamp every event with the model and prompt version.** Without it you cannot attribute a behaviour change to a release, and you will be asked to ([§17.1.1](./17-ai-product-craft-what-changed.md#1711-what-did-not-dissolve--the-prompt-as-product-logic)).
2. **Separate "ignored" from "accepted".** A user who scrolls past your suggestion and does the task manually has not accepted it. **Merging the two is the most common instrumentation defect in AI products**, and it inflates the adoption number that the business case rests on.
3. **Instrument the funnel to the *decision*, not to the feature.** The feature's job is to change an outcome; a funnel that ends at "output displayed" measures delivery, not effect.

> **The pairing that stops the dashboard lying, and it is the same shape as [§27.10](./27-end-to-end-agentic-claims.md#2710-metrics) and [§34.6](./34-conversational-voice-cx-ai.md#346-the-metric-that-will-lie-to-you):** ***never report acceptance rate without review duration beside it.*** Acceptance rising while review duration falls toward zero is not adoption — **it is the control being withdrawn while the metric applauds.**

### 4.3.4 Dashboards, alerting and who reads them

A dashboard nobody reads is not a control. For each metric, name: **the threshold, the owner, and what happens when it breaches.** If the third is "we discuss it," it is not an alert.

**Eval cost management** is a real constraint — running a large suite against a frontier model on every commit is expensive. The standard shape: a fast, cheap subset on every commit; the full suite nightly or pre-release; the adversarial suite on a schedule and before any model change.

### 4.3.5 Offline, online, and the experiment design that connects them

*[§4.1.5](#415-offline-vs-online-and-regression-for-probabilistic-systems) draws the offline/online distinction. This is what sits **between** them, and how you design the test that connects them — the part most programmes skip, and where they lose a quarter.*

**The three-stage ladder, and each stage answers a different question:**

| Stage | What runs | The question it answers | What it cannot tell you |
|---|---|---|---|
| **1 · Offline** | Gold set in CI | Is the model better? | Whether anyone acts on it differently |
| **2 · Shadow** | Live inputs, output **recorded and not shown** | Does it behave on real traffic, at real cost and latency? | Anything about human behaviour — **nobody saw it** |
| **3 · Online, controlled** | Live inputs, output shown to a randomised subset | Does the **outcome** move? | Long-run effects inside the window you ran |

> **Shadow mode is the most under-used stage in insurance AI, and it is nearly free.** It surfaces the input distribution, the cost per transaction at real volume, the p95 latency and the crash cases — **without any customer or handler seeing an output**, which means no permission conversation and no risk sign-off beyond data handling. **A team that goes from offline straight to a live pilot has skipped the cheapest information it will ever get.**

#### A/B testing an AI product — four things that differ from a UI test

**A/B testing is well understood. Applied to an AI feature it breaks in four specific ways**, and each has a design response.

| # | The problem | Why it is AI-specific | The design response |
|---|---|---|---|
| **1** | **The novelty effect** | Handlers behave differently toward a new system for the first weeks — over-checking, then under-checking. **The two errors run in opposite directions and cross over** | Run past the crossover. **Report the metric split by week**, not pooled — a pooled average across a crossover is meaningless |
| **2** | **Interference between arms** | The same handler works both arms; a *person* learns from the AI arm and carries it into the control. **This is not independent** | **Randomise the unit that learns** — the handler or the team, not the claim. Accept the loss of statistical power; it is cheaper than a wrong answer |
| **3** | **The outcome is slow** | Extraction accuracy is instant; **the indemnity effect emerges over months** ([§27.4.2](./27-end-to-end-agentic-claims.md)) | Two-clock design: a fast proxy for iteration, a **slow outcome holdout that nobody is allowed to peek at.** The slow clock is the one that decides |
| **4** | **The dangerous metric moves first** | Cycle time improves in week one. Settled amount drifts over two quarters. **A test read at week four says "ship it"** | Pre-register the read date and the metrics *before* launching. **Write it down** — the guide's most-repeated control, [§10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it) |

**The minimum design, and it fits on a page:**

- **Unit of randomisation** — and it is *not* the transaction if a human learns
- **Primary metric**, with the direction and the minimum effect worth acting on
- **Guardrail metrics** that stop the test — override rate, complaint rate, **settled amount**
- **Duration and read date**, pre-registered, past the novelty crossover
- **A stopping rule for harm**, which is not the same as a stopping rule for success

> **Where an A/B test is the wrong instrument entirely:** when withholding the feature from the control arm is itself a customer-outcome question. **You cannot randomise vulnerable-customer handling to see which is better.** There, the honest designs are staged rollout with a matched comparison, or shadow mode — and saying so plainly is a stronger position than running the test and defending it later.
>
> **Note the convergence:** the holdout in §10.5 (attribution), §27.4.2 (drift), §35.2 (uplift), §36 (validation independence), §42.4 (the audit sample) and this one are **all the same instrument.** Six routes, one answer — the guide's strongest structural claim.

---

## 4.4 The honesty discipline

*The part that makes evaluation credible rather than decorative, and per the register a genuine differentiator in a market full of green ticks.*

| Rule | Why | The failure it prevents |
|---|---|---|
| **A suite that never ran must report "never run"** — never a pass | A green tick that means "didn't execute" is worse than a red one | False assurance at the gate |
| **An authored gold set measures consistency, not accuracy** — say so on the same page as the number | The number is otherwise read as real-world accuracy | Over-claiming to a regulator |
| **100% precision on synthetic fixtures is a regression signal, not evidence of quality** | It means the engine still does what it did; nothing more | Confusing stability with correctness |
| **A guardrail that could not run must say it did not run — and must never delete evidence** | Silence looks identical to a pass | The most dangerous failure in the section |
| **State what each suite *cannot* detect** | Every suite has a blind spot; naming it is what makes the rest trustworthy | Unbounded confidence |

**This repo implements the fourth rule literally**, and it is worth seeing the assertion because it is the shape to copy:

```text
PASS  a guardrail that could not run never deletes evidence
      — the clause-support check did not run; this finding was not re-checked
PASS  and it says it did not run rather than reporting a pass  — not_run
```

**Two tests. The first checks the evidence survived; the second checks the *reporting* is honest.** Most systems implement neither, and a system that implements only the first will still tell a regulator it passed.

### The "what this cannot detect" statement

Attach one to every suite. For the UC5 gold set it would read: *this suite cannot detect whether the reference data is stale, whether a real coverholder file uses a column layout we have never seen, or whether the binder terms were extracted incorrectly upstream — it assumes the extraction was right and tests the checking.*

**Writing that paragraph is the highest-value hour in an evaluation programme.** It is also the artifact that most impresses a sceptical CRO, because it demonstrates you know where your own evidence stops.

---

## Architecture — the four places evaluation runs, and why they are not one system

*Teams say "our evaluation" as if it were a single thing. It is **four systems with four different jobs, four different latency budgets and four different owners** — and most of the confusion in evaluation conversations comes from two people meaning different ones.*

```mermaid
flowchart TB
    subgraph BUILD["BUILD TIME"]
        direction LR
        E1["<b>1 · PRE-MERGE</b><br/>fast subset, every PR<br/><i>&lt; 15 min</i>"]
        E2["<b>2 · PRE-RELEASE</b><br/>full gold set + provenance<br/><i>the launch gate</i>"]
    end
    subgraph RUN["RUN TIME"]
        direction LR
        E3["<b>3 · INLINE GUARDRAILS</b><br/>every single request<br/><i>milliseconds · blocking</i>"]
        E4["<b>4 · PRODUCTION SAMPLING</b><br/>a slice, continuously<br/><i>async · non-blocking</i>"]
    end

    E1 --> E2 --> E3 --> E4
    E4 -.->|"failures &amp; overrides<br/>become new cases"| E1

    style E2 fill:#78350f,color:#fff,stroke-width:3px
    style E3 fill:#7f1d1d,color:#fff
```

| | Runs | Against | Blocks | Owner | Answers |
|---|---|---|---|---|---|
| **1 · Pre-merge** | Every PR | **Fast subset** of the gold set | **The merge** | Engineering | *Did this change break something?* |
| **2 · Pre-release** | Every release | **Full gold set**, provenance stated | **The launch** | AI PM + risk | *Are we above threshold, and on what basis?* |
| **3 · Inline guardrails** | **Every request** | Rules, schema, policy | **The response** | Engineering | *Is this specific output allowed out?* |
| **4 · Production sampling** | Continuously | A sampled slice, plus overrides | **Nothing** — it alerts | Ops + AI PM | *Has reality drifted from the gold set?* |

### The three distinctions that matter

**1 · Guardrails are not evaluation, and conflating them is the most common architectural error here.** A guardrail is a **blocking runtime control on a single output**. Evaluation is a **measurement over a population**. A guardrail cannot tell you the system is 94% accurate; an evaluation cannot stop a bad answer reaching an underwriter. **You need both, and a team that has one usually believes it has the other.**

**2 · Pre-merge and pre-release are different suites, deliberately.** Pre-merge must be fast enough that nobody routes around it — [§20](./20-tooling-and-the-steps-that-run-it.md#2010-metrics) puts that at under fifteen minutes. Pre-release must be **complete**, and it may take hours. Running the full suite on every commit gets the suite disabled; running the subset at the gate gets you a gate that proves less than it claims.

**3 · Production sampling is the only one that can detect a problem the gold set does not contain.** That is its entire purpose, and it is why [§4.1.6's "what this suite cannot detect"](#416-the-worked-gold-set-specification) is a required field. **The gold set is a fixed question set; production is where the unasked questions live.**

### The feedback path is the architecture

> **The dotted line back to box 1 is the part most deployments never build**, and without it the four systems are a pipeline rather than a loop. **Production failures and user overrides must become gold-set cases**, or the suite ages against a system that keeps changing.
>
> **Concretely: every incident produces at least one new case, and the override log is the richest source of candidate cases you will ever have** — real inputs, on which a real expert disagreed with the model, already labelled by the correction they made. [Section 03](./03-trust-adoption-fear-barrier.md#33-trust-engineering) treats the override rate as oversight evidence; **architecturally it is also your test-set generator**, which is a second reason to build it properly.

### Where each sits relative to the boundary

| Component | Deterministic? |
|---|---|
| Pre-merge / pre-release **runner and comparison** | ✅ **Code** — reads a threshold from version control |
| **Scorers** — exact match, schema, citation re-read | ✅ **Code** |
| **Scorers** — LLM-as-judge | ⚠️ **Probabilistic — may score, never gate** |
| **Guardrails** | ✅ **Code, in the enforcing path**, reporting `not_run` distinctly |
| Sampling selection | ✅ Code |
| Triage of sampled failures | ⚠️ May be model-assisted; **a human confirms before it becomes a case** |

---

## 4.5 The boundary applied to evaluation

| Activity | Model may **propose** | Only code / humans may **decide** |
|---|---|---|
| Gold-set authoring | Draft candidate cases; surface uncovered patterns | **The correct answers.** An SME owns these |
| Scoring | Judge subjective rubric dimensions, as a second opinion | Pass/fail on figures, citations and thresholds — **deterministic** |
| Citation checking | — | **Always deterministic.** Re-read the source; never ask a model whether it cited correctly |
| Threshold setting | Show the distribution and the trade-off | The threshold — a risk-appetite decision |
| Launch gate | Assemble the evidence pack | **The go/no-go.** A named person |
| Incident triage | Cluster and summarise failures | Severity, containment and notification |

> **The rule: a model may help you *look*; it may not certify that the system is safe.** Certification requires accountability, and there is no one for a model to be accountable to. This is the same structure as [Section 03's](./03-trust-adoption-fear-barrier.md#37-the-boundary-applied-to-trust) oversight rule, and for the same reason.

---

## 4.6 Metrics — the full taxonomy

| Layer | Metrics | Reads |
|---|---|---|
| **Task** | Accuracy, precision, recall, F1, exact match | Does it do the job? |
| **Faithfulness** | Groundedness, citation correctness, hallucination rate | Can we trust what it says? |
| **Retrieval** | Recall@k, precision, re-rank lift | Is the evidence there? |
| **Agentic** | Trajectory validity, task completion, recovery rate | Did it get there properly? |
| **Safety** | Injection resistance, refusal correctness, guardrail trigger rate | Does it hold under attack? |
| **Fairness** | Outcome rates by segment, proxy-variable checks | Is it defensible? |
| **Operational** | Latency, cost per transaction, availability, retry rate | Can we run it? |
| **Business** | Override rate, escalation rate, cycle time, the ratio it touches | Is it worth running? |

**The PM's job is the arrows between the layers**, not any single number — which is the metric tree from [Section 01 §1.10](./01-insurance-economics.md#110-metrics--connecting-ai-output-to-the-combined-ratio) and [Section 06](./README.md#build-order). A task-accuracy number with no traced path to a business metric is a number nobody should fund.

### 4.6.1 Conditional performance — *for whom, and under what conditions?*

**Every metric above is reported as one number, and every one of them is a weighted average over a mix of cases you did not choose.** That is the single most common way a passing evaluation conceals a failing product, and it is not the fairness question — it is upstream of it.

> **The two questions that turn a headline number into a usable one:**
>
> ***For whom does this work?*** and ***under what conditions does it stop working?***

**Why an average lies, worked.** A claims-triage model reports **92% accuracy** and clears its gate.

| Segment | Volume share | Accuracy | Contribution to the headline |
|---|---:|---:|---:|
| Motor, direct channel, digital FNOL | 62% | 97% | 60.1 |
| Motor, broker-submitted PDF | 21% | 91% | 19.1 |
| Household, digital | 12% | 88% | 10.6 |
| **Household, escape of water, broker PDF** | **5%** | **64%** | **3.2** |
| **Weighted total** | 100% | **92.9%** | |

**The model is not 92% accurate.** It is excellent at the case that dominates the mix and **broken on a segment carrying 5% of volume** — which, in escape of water, is a high-severity, high-complaint claim type. The gate passed because the gate was written against an average.

**Two distinct failure shapes hide behind an aggregate, and they need different responses:**

| Shape | What happens | The tell | Response |
|---|---|---|---|
| **Hidden bimodality** | The model is very good on the easy majority and poor on a minority that matters | Accuracy is stable overall while complaints concentrate | **Segment-level acceptance criteria** — below |
| **Composition shift** | The model does not change; **the mix does**. Broker volume grows, aggregate accuracy falls, and nothing in the model moved | Aggregate metric drifts while every segment's metric is flat | Do not retrain. **Re-weight the report and check the routing** |

> **Composition shift is the one that wastes quarters.** A team seeing aggregate accuracy fall reaches for the model, because that is what the dashboard implicates. **Segmented reporting makes it a five-minute diagnosis** — and without it, the correct answer is invisible by construction.

#### The segmentation axes that matter in insurance

**Deliberately not the protected characteristics** — those belong to the fairness treatment in [§16.5](./16-reference-sections.md#165-fairness--bias-in-an-insurance-context--full-treatment). These are the operational axes along which insurance data is genuinely heterogeneous, and along which models genuinely break:

| Axis | Why performance varies along it |
|---|---|
| **Input channel** | Digital form vs broker PDF vs scanned post vs phone transcript. Usually **the largest single driver**, and the one most often absent from the report ([§33](./33-document-and-multimodal-ai.md)) |
| **Product and peril** | Escape of water is not a windscreen claim. Sub-perils behave as separate problems |
| **Claim value band** | Small claims dominate the count; large claims dominate the [indemnity](./01-insurance-economics.md#11-the-identity-that-governs-everything). **A count-weighted metric systematically under-weights the money** |
| **Source system / policy vintage** | Post-migration books carry different field completeness. A model trained after a migration silently degrades on legacy records |
| **Distribution route** | Direct, broker, aggregator, affinity — different data quality, different customer language |
| **Time since inception** | New business vs mid-term vs renewal have different data completeness |
| **Language and locale** | Where relevant, this is a step change, not a gradient |

#### The instrument — the conditional performance table

**One table, published with every evaluation, refreshed every release.**

| Field | Rule |
|---|---|
| **Rows** | One per segment on the chosen axis; **choose the axis, do not cross every axis** — see below |
| **n** | Sample size in the gold set for that segment |
| **Volume share** | Share of *production* traffic, not of the gold set. The two differ, and the difference is itself a finding |
| **Metric** | The one that matters for that decision, not a generic accuracy |
| **Floor** | The segment-level acceptance threshold, set in advance |
| **Status** | Pass / fail against the floor, **not against the aggregate** |

**Three rules that keep it honest:**

1. **Set a minimum cell size and enforce it.** Below roughly 30–50 examples a segment metric is noise wearing a decimal point. **Report it as "insufficient coverage" — which is a real and actionable finding — rather than as a number.**
2. **Do not cross every axis with every other.** Four axes with five values each is 625 cells, almost all empty, and enough comparisons that something always looks broken. **Pick the two axes with the strongest prior, report those, and investigate crossings only on a signal.**
3. **Segment the *gold set* deliberately, not incidentally.** If the gold set was sampled by convenience, its segment mix is an accident and every conditional number inherits it ([§4.16](#416-the-worked-gold-set-specification)).

#### Conditional acceptance criteria — the gate this changes

[§6.3](./06-ai-product-management.md#63-probabilistic-acceptance-criteria) establishes that acceptance criteria for a probabilistic system are thresholds rather than pass/fail. **Conditional performance sharpens that into the form the gate should actually take:**

> **Weak gate:** *"95% accuracy overall."*
>
> **Strong gate:** *"95% overall, **and no segment above 3% of production volume below 88%**, **and** insufficient-coverage segments named with a plan."*

**The second form is barely harder to write and is the difference between a gate and a formality.** It also converts the escape-of-water row above from an invisible weighted-average contribution into an explicit, dated decision — carve the segment out to human handling, fix it, or accept it in writing with a named signer ([§18](./18-ai-product-process-documentation.md)).

> **How this differs from fairness, stated once because the two get merged and then neither gets done:** **fairness asks whether a difference between groups is justified and lawful. Conditional performance asks whether the product works for this user in this situation.** A model can be perfectly fair and uniformly poor for everyone submitting by broker PDF. **That is not a fairness finding, it is a product defect** — and only one of the two reports will ever surface it.
>
> **The connection worth carrying to [§42.4](./42-the-data-flywheel.md#424-the-bias-that-decides-what-a-flywheel-may-be-used-for):** production corrections are drawn from segments where humans are looking. A segment nobody reviews generates no corrections, so it is **absent from the training signal and absent from the error count simultaneously** — invisible twice.

### 4.6.2 The ten-layer evaluation map and the standard POC scorecard

*Evaluation is not one test. A proof of concept that reports "accuracy" has measured one layer of ten and stayed silent on the other nine.*

| # | Layer | The question | Typical measures | Taught in |
|---|---|---|---|---|
| **1** | **Data** | Is what goes in fit to use? | Completeness, freshness, label quality, leakage check | [§25.3](./25-the-ml-layer-under-the-product.md#253-data-leakage--the-defect-that-looks-like-success) |
| **2** | **Extraction** | Are the fields right? | Field-level precision/recall, per-field not per-document | [§33](./33-document-and-multimodal-ai.md) |
| **3** | **Retrieval** | Did it find the right passage? | Recall@k, groundedness | [4.2.4](#424-retrieval-and-groundedness) |
| **4** | **Model** | Is the prediction or generation good? | AUC, calibration, correctness vs gold | [§24](./25-the-ml-layer-under-the-product.md) |
| **5** | **Citation / evidence** | Does the claim resolve to its source? | Citation verification rate | [4.2.2](#422-citation-verification--the-pattern-to-teach-above-all-others) |
| **6** | **Agent** | Did it complete the task by a legitimate path? | Task completion, tool-call success, steps per case | [4.2.5](#425-agent-trajectory-evaluation) |
| **7** | **Safety and control** | Did every guardrail run, and hold? | Violation rate, `not_run` count | [§20.3.2](./20-tooling-and-the-steps-that-run-it.md#2032-the-eight-layers--where-the-six-kinds-sit-in-a-running-system) |
| **8** | **Human** | Do people use it as designed? | Override rate with review duration, escalation rate | [4.3.3](#433-the-override-log-as-an-evaluation-signal) |
| **9** | **Operations and economics** | Does it run at a cost and speed the business can bear? | Latency, cost per case, cost per *correct* case | [§10](./10-ai-economics-value-realisation.md) |
| **10** | **Business outcome and drift** | Did the thing the business wanted move, and is it staying put? | KPI uplift against a control, drift indicators | [4.3.2](#432-drift-detection) |

**The standard POC scorecard.** One page, fourteen dimensions, three columns each: **the measure · the threshold agreed *before* the run · the result**. A row without a pre-agreed threshold is a description, not a result.

| # | Dimension | Layer | Measure | Threshold set by |
|---|---|---|---|---|
| 1 | Extraction field accuracy | 2 | Per-field precision and recall | Product owner, per field's downstream consequence |
| 2 | Classification quality | 4 | F1 per class; confusion on the costly class | Business owner (cost of a miss vs a false alarm) |
| 3 | Prediction quality | 4 | AUC, precision/recall at the operating point, calibration | Model owner with second line |
| 4 | RAG groundedness | 3 | Share of answers fully supported by retrieved text | Product owner |
| 5 | Generation correctness | 4 | Correct against gold, judged as in [4.2.3](#423-llm-as-judge--where-it-works-and-where-it-silently-fails) | Product owner |
| 6 | Evidence citation accuracy | 5 | **Citations that resolve to the claimed clause** | Product owner — **a gate, not a target** |
| 7 | Agent task completion | 6 | Cases completed within authority, by an allowed path | Process owner |
| 8 | Tool-call success | 6 | Valid calls ÷ attempted; wrong-tool rate | Engineering |
| 9 | Safety violation rate | 7 | Guardrail breaches per 1,000 cases; **zero** for rung-5+ actions | Second line |
| 10 | Human override rate | 8 | Overrides **and** review duration | Process owner — see [§27.2.10](./27-end-to-end-agentic-claims.md#2710-metrics) |
| 11 | Latency | 9 | p50 and p95 end to end | Service owner |
| 12 | Economics | 9 | Cost per case; cost per correct case | Finance partner |
| 13 | Business KPI uplift | 10 | Movement against a holdout, not a before/after | Sponsor |
| 14 | Production drift | 10 | Input, output and performance drift vs launch baseline | Model owner; second line reads it |

**Three rules for using it.** (1) **Thresholds before results** — otherwise the scorecard is reverse-engineered from a number the team already liked. (2) **A row you cannot measure is shown as "not measured", never omitted** — the same rule as `not_run`. (3) **No composite score.** Averaging fourteen rows hides the one that matters; the launch gate is a conjunction ([4.3.1](#431-continuous-evaluation-and-the-launch-gate)). *Graded D: the layer count and the fourteen rows are an argued construction, not a standard.*

---

## 4.7 Failure modes

| # | Failure | Shows up as | Detection | Cost |
|---|---|---|---|---|
| 1 | **Provenance elided** | "94% accurate" with no basis stated | Ask how the set was made | Over-claim to a regulator; unrecoverable credibility loss |
| 2 | **The never-run suite reporting green** | Dashboard all green; suite silently failing to execute | Assert on execution, not just result | False assurance at exactly the wrong moment |
| 3 | **Gold set built by the builder** | Cases mirror what the system does well | Check who authored the answers | The set measures the implementation, not the requirement |
| 4 | **Judge as sole check** | LLM-as-judge gating deployment | Look for a deterministic check behind it | Correlated blind spot; systematic errors approved |
| 5 | **Aggregate score hides reversals** | Score stable, specific cases now failing | Assert "no previously-passing case fails" | Real regressions ship |
| 6 | **Stale gold set after a guideline change** | Confident scores against an outdated standard | Is the gold-set owner on the guideline change list? | Systematically wrong with high confidence |
| 7 | **Retrieval and generation evaluated together** | Weeks of prompt tuning against a retrieval defect | Measure recall@k separately | Time, and a wrong root cause |
| 8 | **No negative controls** | Never tested that it stays silent when it should | Is there a clean control case? | False positives at scale — customer harm in fraud and breach detection |
| 9 | **Unpinned versions** | Unexplained score movement | Check pinning of prompt, model, index | Undiagnosable drift |
| 10 | **Incidents not folded back** | The same failure twice | Does every incident produce a gold-set case? | Repeat failures; wasted incidents |

---

## 4.8 Economics of evaluation

**The objection you will meet:** *"this is a lot of overhead for a pilot."*

**The answer, in one line:** an unevaluated system cannot be launched, scaled, proved, or defended — so the evaluation is not overhead on the build, **it is the part that converts a build into an asset.**

Costs: SME time to author and maintain (the real one, and the scarcest) · compute for suite runs · engineering for the harness (once — reuse it) · re-baselining after intentional change.

Benefits, all of which are hard-blocked without it: the launch gate · the value proof the CFO requires ([Section 01](./01-insurance-economics.md)) · drift detection that prevents silent degradation · the regulatory evidence pack · and the gold sets themselves, which are **durable, expensive to reproduce, and among the few defensible assets when models commoditise.**

> **The commercial proposition this unlocks:** *AI Value Assurance* (offer ④) — and the winning answer to the hostile objection *"prove the value."*

---

## 4.9 Consulting lens

**This is the domain where you are strongest and most of the market is weakest**, so lead with it in any conversation about proof.

**The diagnostic questions, in order, for any client claiming a working AI system:**

1. *"What is your gold set, and who authored the answers?"*
2. *"Is it authored, sampled or synthetic — and does the number you quote me say so?"*
3. *"What does that suite **not** detect?"*
4. *"What happens when it fails — what does it block?"*
5. *"How would you know if the provider changed the model underneath you?"*
6. *"When the guidelines change, who updates the gold set?"*

**Question 3 is the one that identifies genuine maturity.** A team that can answer it immediately has thought about this properly. A team that treats it as a strange question has not.

### Three ranked options — a client with no evaluation

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Build one gold set for the highest-blast-radius use case, with negative controls, and wire a launch gate to it** | Highest value, smallest scope. Creates the pattern the rest copies |
| **2** | **Start from the override log** — mine production disagreements into a sampled set | Cheaper, and it measures the real distribution. Requires the system to be live already |
| **3** | **Adopt the honesty discipline first, before any new measurement** — make existing reporting state provenance and blind spots | Costs almost nothing; immediately improves the quality of every decision made from existing numbers |

---

## 4.10 Defense drills

### Drill 1 — the CRO

> *"You're telling me it's 94% accurate. 94% of what, and how do you know?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **Give the provenance before the number.** "94% on a 180-case set, authored by two senior underwriters, sampled from last year's commercial property submissions, over-weighted 3:1 toward referral-boundary cases. It measures extraction of four rating fields. **It does not tell you anything about document layouts we haven't seen.**" | Only credible answer. Requires the work to have been done |
| **2** | **Offer the inter-rater baseline.** "Our two seniors agreed with each other on 88% of these. 94% against one of them is above human consistency on this task." | Powerful, and reframes the whole quality conversation. Needs the agreement study |
| **3** | **Concede the limit and show the containment.** "The number is weaker than it sounds. Here is the human gate, the citation guardrail and the blast radius that make it safe anyway." | Least impressive number, strongest governance position |

### Drill 2 — the sponsor

> *"The eval suite is slowing us down. Can we ship and add tests later?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"We can ship — but then we can't prove it, can't detect degradation, and can't defend it."** Name what specifically becomes impossible: the launch gate, the value claim, the regulator answer | Direct; frames evaluation as capability rather than ceremony |
| **2** | **Cut the suite, not the discipline.** Ship with a small gold set covering only the highest-blast-radius behaviour, and state loudly what it does not cover | Pragmatic; genuinely reduces cost; preserves the gate |
| **3** | **Ship to shadow mode instead.** No gate needed because nothing acts on the output, and the shadow run generates the evaluation data | Fastest path that costs nothing in safety — usually the right answer |

### Drill 3 — the sceptical data scientist

> *"LLM-as-judge gives us 95% agreement with human labels. Why do we need deterministic checks?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Because the 5% is not random."** A judge from the same family shares the generator's blind spot, so disagreements cluster exactly where the system is systematically wrong. Deterministic checks on figures and citations have no such correlation | Technically strongest and usually decisive |
| **2** | **Split by output type.** Judge the subjective dimensions; check figures, citations and thresholds in code. Nobody needs a model to compare two numbers | Practical; reduces cost as well as risk |
| **3** | **Keep the judge, subordinate it.** Uncorroborated judge verdict downgrades, code plus judge blocks — the pattern in this repo | Preserves the investment; explicitly designs the authority hierarchy |

---

## Exit checklist — Section 04

- [ ] I can explain what authored, sampled and synthetic sets can and cannot prove. **(L1/L2)**
- [ ] I can size a gold set backwards from the claim I intend to make. **(L2/L3)**
- [ ] I can design negative controls and say why they matter. **(L2)**
- [ ] I can run an inter-rater agreement study and use it to reframe a quality argument. **(L3/L4)**
- [ ] I can separate retrieval failure from generation failure diagnostically. **(L2/L3)**
- [ ] I can explain why a judge must never be the only check. **(L3/L4)**
- [ ] I can specify a launch gate with all four conditions and say what it blocks. **(L3/L4)**
- [ ] I can write the "what this suite cannot detect" statement. **(L4)**
- [ ] I can defend a quality number to a CRO by leading with its provenance. **(L4)**
- [ ] **I can design a gold set and a launch gate for a use case I have never seen before. (L4 — the stopping condition)**

---

## 4.11 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | UC5 gold set reports precision/recall with an explicit "authored against synthetic fixtures" basis statement | **Verified — repo** | Read directly from this repository's CI output |
| 2 | Guardrail suite asserts both that a non-running guardrail preserves evidence *and* that it reports `not_run` rather than a pass | **Verified — repo** | Read directly from CI output |
| 3 | Guardrail design: uncorroborated judge verdict downgrades; judge plus code blocks | **Verified — repo** | Read directly from CI output |
| 4 | Deterministic citation re-read blocks findings citing wrong values, wrong clause types, or limits absent from the cited clause | **Verified — repo** | Read directly from CI output |
| 5 | Automation-bias and inter-rater-reliability effects | B — general human-factors literature | Not insurance-specific; do not cite a named study unread |
| 6 | LLM judges show position, verbosity and self-preference bias; are better at confirming correct answers than flagging incorrect ones; no judge was uniformly reliable in an open-source reliability harness (Mar 2026) | **B** — several 2026 sources agree | Primary papers not read. **No correlation threshold is quoted**: the ">0.85" figure circulating is a single-vendor rule of thumb (grade C) |
| 7 | The 1,000-output judge illustration (80 bad, 48 caught, 32 missed, 3.5% bad in approved; 6.8% at a 20% catch rate) | **⚠️ D — illustrative construction** | Arithmetic is exact and was recomputed; **every input is chosen**. Not a market figure. The method (measure both error rates against human labels) is the durable part |
| 8 | Six classes of case (normal · edge · difficult · adversarial · regulatory · failure) and the 40/60 starting split | **D** — argued construction | A pilot-set starting point; replace with the production mix once known |
| 9 | Ten-layer evaluation map and the fourteen-row POC scorecard | **D** — argued construction | Assembled from the methods taught in §04, §20, §25, §27; not an external standard |

**Note the difference in this ledger.** Claims 1–4 are grade *verified* rather than A–D, because their source is this repository's own CI output rather than an external publication. **That is the strongest evidence in the entire guide** — and per the register, built systems and the evaluation assets from them are the durable advantage.

---

## 4.12 Further reading

| Where | What it adds |
|---|---|
| [Master roadmap §4.11](../insurance-ai-master-roadmap.md) | The register entry this expands |
| [`docs/EVAL-layer-spec.md`](../EVAL-layer-spec.md) | This repo's eval layer — the worked implementation |
| [`docs/UC5-bordereaux-spec.md`](../UC5-bordereaux-spec.md) | The gold set and both guardrails, specified |
| [Module 34 — AI Evaluation & QA Engineering](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-34-ai-evaluation-qa-engineering.md) | The engineering treatment |
| [Framework 6 — AI Governance Framework](../insurance-ai-product-strategy-program/frameworks.md#framework-6--ai-governance-framework) | Governance as a design input |
| [Section 03 — Trust & the Fear Barrier](./03-trust-adoption-fear-barrier.md) | The override rate as trust signal |
| [Section 01 — Insurance Economics](./01-insurance-economics.md) | Why verifiable value needs evaluation designed before the build |

---

*Nothing here is legal, regulatory or actuarial advice.*

→ Next: **[Section 05 — Process & Decision Intelligence](./05-process-decision-intelligence.md)**
← Back to **[Learning Guide home](./README.md)**
