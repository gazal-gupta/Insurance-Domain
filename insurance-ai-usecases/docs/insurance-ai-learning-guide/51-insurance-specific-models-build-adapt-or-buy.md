# Section 51 — Insurance-Specific Models: Build, Adapt or Buy

**The model-sourcing decision · Fifty-first in the [build order](./README.md#build-order) · What "an insurance LLM" can mean, what has been built, and how to test the claim that it beats the general ones**

> **Three things were reported in the space of two years: an insurer announced a proprietary language model trained on millions of its own documents; a services firm launched a fine-tuned insurance model with a 30% accuracy claim; and a research group published an insurance model with a 0.6% hallucination rate. Every executive who read one of them will ask the same question: *"should we build our own?"***
>
> **The T-shape stopping condition:** deep enough to **say what each rung of "insurance-specific" means and costs, read a "beats the general models" claim critically, and give a defensible build-adapt-buy recommendation with the break-even stated.** Too deep when you are choosing a learning rate, a tokenizer or a GPU.

**The measured gap this closes.** Against the fifty sections before it (in written order):

| Term | Hits, before this section |
|---|---:|
| `insurance-specific` model · `domain-specific model` · `insurance LLM` | **0** |
| `continued pre-training` · `domain adaptation` | **0** |
| `open-weight` as a sourcing option | 3, all in [§40](./40-enterprise-deployment-constraints.md) |
| `fine-tun` | many — in [§28.7](./28-how-the-model-works.md#287-pre-training-fine-tuning-and-rlhf--and-the-diagnosis-table) and [§06.11](./06-ai-product-management.md#611-expansion--build-vs-buy-vs-fine-tune-vs-prompt), always as *prompt or RAG or fine-tune*, never as *what the industry has actually built* |
| `model inversion` · `membership inference` · `memorisation` | **0** |
| A named insurer-built or insurer-branded model | **0** |

**What existed was the right instinct and no evidence.** [§28.7](./28-how-the-model-works.md#287-pre-training-fine-tuning-and-rlhf--and-the-diagnosis-table) says *fine-tuning changes how the model says things; retrieval changes what it knows*, and [§06.11](./06-ai-product-management.md#611-expansion--build-vs-buy-vs-fine-tune-vs-prompt) says *train: almost never, for an insurer.* **Those positions stand. But they were argued before a large insurer reported training its own, and a guide that does not test its rule against the exception has not earned the rule.**

---

## Visual overview — five rungs, and the question that selects the rung

```mermaid
flowchart TD
    R0["<b>RUNG 0 · A general model, prompted</b><br/>buy · days · lowest cost"] --> R1["<b>RUNG 1 · + retrieval over your corpus</b><br/>build the pipeline · weeks · §24"]
    R1 --> R2["<b>RUNG 2 · + a fine-tuned adapter</b><br/>form, format, house style · LoRA · §28.7.1"]
    R2 --> R3["<b>RUNG 3 · continued pre-training</b><br/>domain language from your documents ·<br/>months · a platform team"]
    R3 --> R4["<b>RUNG 4 · trained from scratch</b><br/>a frontier-lab undertaking · not an insurer's"]

    Q{"<b>Why do you want to climb?</b>"} --> Q1["<b>It lacks facts or wordings</b><br/>→ stay at rung 1.<br/>Retrieval, not weights"]
    Q --> Q2["<b>Format, tone, shorthand</b><br/>→ rung 2"]
    Q --> Q3["<b>Volume, residency, or IP make<br/>a hosted general model untenable</b><br/>→ rung 2–3, with the arithmetic"]
    Q --> Q4["<b>It would be impressive</b><br/>→ stay where you are"]

    style R1 fill:#14532d,color:#fff,stroke-width:2px
    style R2 fill:#1e3a5f,color:#fff
    style R3 fill:#78350f,color:#fff
    style R4 fill:#7f1d1d,color:#fff
    style Q1 fill:#14532d,color:#fff
    style Q4 fill:#7f1d1d,color:#fff
```

> **The organising claim:**
>
> ***"Insurance-specific" is a ladder, not a product, and almost every real need is met on rungs 1 and 2. The reasons that justify rungs 3 and 4 are volume, residency and the protection of a proprietary corpus — and each can be written as arithmetic or as a constraint.*** A model is not made better for insurance by being trained on insurance text; it is made better *for a task* by being measured on that task against the fair alternative.

---

## 51.1 What "an insurance LLM" can mean

| Rung | What it is | What it buys | What it costs | Data it needs | Evidence in insurance |
|---|---|---|---|---|---|
| **0 · Prompted general model** | A hosted frontier or mid-tier model with a good prompt and structured output | Speed to value; the best available general capability | Per-call fees; vendor dependency | None beyond the task | Almost every deployment in [§49](./49-what-insurers-have-actually-deployed.md) |
| **1 · + Retrieval** | The same model, with current, cited, version-filtered context from your corpus | **Knowledge and citation** — the two things insurance needs most ([§24](./24-rag-retrieval-product-design.md)) | A retrieval pipeline and its evaluation | A governed corpus | The default answer in this guide |
| **2 · + Fine-tuned adapter** | A small trained add-on (LoRA) on a base model | **Form, format, house style, task shape**; reversible; swappable ([§28.7.1](./28-how-the-model-works.md#2871-fine-tuning-worked--what-it-actually-does-and-what-it-costs)) | Hundreds to thousands of high-quality examples; an evaluation set; a base-model plan | Consistent, rights-cleared examples | EXL's insurance LLM is reported as LoRA plus supervised fine-tuning |
| **3 · Continued pre-training** | Further training of a base model on a large proprietary corpus before task tuning | **Domain language and shorthand** at the model's core; the ability to run on your own infrastructure | A platform team; compute; months; a refresh programme | Millions of documents, cleaned and cleared | TravelersLLM is reported as trained on "millions of company documents"; the method is not stated |
| **4 · From scratch** | A new model | Total control | A frontier-lab budget and team | Internet-scale data | **No insurer** |

> **Rungs 0–2 are product decisions. Rung 3 is a platform decision. Rung 4 is not a decision an insurer faces.** The cases in §51.2 sit at rungs 2 and 3; **two of three do not say which**, and a proposal that says "we trained our own model" without naming the rung has not said what it did.

---

## 51.2 What has actually been built — and what each case does not say

*Grade **B** for what was announced, **C** where a single source; none read at primary source ([§51.10](#5110-source-ledger)). All performance figures are **reporter-defined**.*

### TravelersLLM — an insurer-built model (announced late June 2026)

| | |
|---|---|
| **What was announced** | *TravelersLLM*, a proprietary large language model **tailored to Travelers' property and casualty business**, built by its own engineers and data scientists |
| **How (as reported)** | **Trained on millions of company documents** |
| **Intended uses** | Enhancing **underwriting analysis**, accelerating research and model development, giving access to **decades of institutional knowledge**, and improving workflows; described as a **foundation for agentic applications** |
| **Performance claim** | In testing on **tens of thousands of insurance-related questions**, it **consistently outperformed commercially available AI models, with higher-quality results at lower cost and greater speed** |
| **Stated motive (trade coverage)** | Protecting underwriting data |
| **What is not stated** | The **base model**, its size, **the training method** (continued pre-training? fine-tuning? both?), the **benchmark**, **which commercial models were compared and on which dates**, the **cost**, and the **human-evaluation design** |
| **What it teaches** | *My reading, not the owner's:* an insurer with **decades of proprietary documents, a large internal user base (one trade headline puts its AI users at about 20,000 — grade C) and a platform engineering team** concluded that a domain model was worth building. **None of those three conditions is common.** And the *motive* is partly about where the data goes, which is a [§40](./40-enterprise-deployment-constraints.md) argument, not an accuracy one |

### EXL's Insurance LLM — a model sold to insurers (October 2024)

| | |
|---|---|
| **What it is** | An industry-specific model from a services and analytics firm, for **claims and underwriting tasks**: claims reconciliation, data extraction and interpretation, question answering, anomaly detection, chronology summarisation |
| **How (as reported)** | Developed on NVIDIA's AI platform; **LoRA and supervised fine-tuning** on a proprietary dataset of claims, policy and underwriting documents, with **thousands of question–answer pairs and tagged clauses** — *rung 2* |
| **Performance claim** | **About 30% improvement in accuracy** on insurance tasks **against OpenAI's GPT-4, Anthropic's Claude and Google's Gemini** *(as of the 2024 launch)* |
| **What is not stated** | Which tasks, which test set, who judged, which versions, whether the general models were given retrieval |
| **What it teaches** | *My reading:* a vendor-sold model is a **buy** decision wearing a build label. The comparison is to the **2024** versions of the general models; **general models improved materially in the following two years** ([§10.3.1](./10-ai-economics-value-realisation.md#1031-the-2026-cost-curve--capability-gets-cheap-while-the-frontier-gets-dearer)). A gap measured in 2024 is not a gap in 2026 until re-measured |

### INS-S1 and INSEva — a research model and its own benchmark (March 2026)

| | |
|---|---|
| **What it is** | A **research preprint** describing an insurance-specific model family (INS-S1) and a benchmark (INSEva) |
| **How (as reported)** | A **verifiable data-synthesis system** that builds hierarchical, checkable datasets for **actuarial and compliance reasoning**, and a **progressive supervised-then-reinforcement-learning curriculum** |
| **Benchmark** | **More than 39,000 samples across nine dimensions and over 50 task types**, scored by an **automated LLM-as-a-judge pipeline** |
| **Performance claim** | State-of-the-art on the domain benchmark, strong general scores, and a **record-low 0.6% hallucination rate** |
| **What is not established** | Peer review status; independent replication; how "hallucination" is defined and judged |
| **What it teaches** | *My reading:* the interesting point is the **method** — training on **verifiable** reasoning tasks so rewards can be checked by code, not by opinion — which is the guide's deterministic boundary ([§02.1](./02-ai-product-strategy.md)) applied to training. **And the caution:** a model, a benchmark and a judge all from the same authors is a closed loop. [§04.2.3.1](./04-ai-evaluation-quality-assurance.md#4231-the-calibration-protocol--and-what-a-906-pass-rate-actually-tells-you)'s point about judge calibration applies to the headline number |

### The public benchmarks — useful for orientation, not for selection

| Benchmark | What it measures | Note |
|---|---|---|
| **INS-MMBench** *(ICCV 2025)* | Vision-language models on insurance tasks — **12 meta-tasks, 22 tasks** across underwriting, risk monitoring and claims | An academic benchmark; images and forms, not your documents |
| **INS-ActBench** *(2026)* | Professional **actuarial capability** of language models, from public materials | Educational framing; not a validation of any pricing use |
| **InsureBench** | Document-grounded cases from underwriting, claims and actuarial work, each with a single verifiable answer, scored pass@1 | A commercial site; methodology stated, independence not established |

> **How to use them:** to see whether a model is plausibly competent on insurance-flavoured tasks. **Never to pick a model for your workflow** — the only benchmark that predicts your result is your gold set ([§04.1.6](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification)), run on your documents, by your assessors.

---

## 51.3 Build, adapt or buy — the decision

**Insurance changes the usual build/buy test in four ways**, and each is a reason to climb or not to climb.

| Factor | Pushes toward climbing | Pushes toward staying |
|---|---|---|
| **Citation and currency** | — | Wordings and guidelines change every renewal and answers must be traceable: **that is retrieval, and weights cannot do it** ([§28.7](./28-how-the-model-works.md#287-pre-training-fine-tuning-and-rlhf--and-the-diagnosis-table)) |
| **Data residency and confidentiality** | A regulator, a reinsurer or a client forbids sending submissions or claims to a third party; **in-country hosting is mandatory** ([§19.4](./19-regulatory-requirements-by-region.md), [§40](./40-enterprise-deployment-constraints.md)) | A hosted service with contractual no-training, regional processing and zero retention is available |
| **Volume** | Hundreds of millions of calls a year, where a small tuned model undercuts a hosted one | Anything below that (§51.3.1) |
| **Proprietary language** | Market shorthand, claims-note idiom, scheme-specific terminology a general model handles poorly — **and measured to** | The general model with a glossary in the prompt does as well |
| **Speed of change** | — | **A model you trained is a snapshot.** Base models are deprecated; your adapter or domain model must be re-trained ([§17.3](./17-ai-product-craft-what-changed.md#173-model-deprecation-as-a-scheduled-product-event)) |

### 51.3.1 The break-even, as arithmetic

> **Climbing pays when: volume × (cost per call on the general model − cost per call on yours) > the fixed cost of owning a model for a year.**

An illustration, **every input chosen (grade D)**:

| Input | Value |
|---|---|
| Cost per call, hosted general model | £0.012 |
| Cost per call, your tuned model on your own hardware | £0.003 |
| **Saving per call** | **£0.009** |
| Fixed annual cost of owning it — a small platform team, hosting, evaluation, refresh, validation | **£2.0m** |
| **Break-even volume** | £2.0m ÷ £0.009 = **about 222 million calls a year** |

**Read what that says:** below roughly *two hundred million calls a year* the build loses on cost alone, for any plausible inputs. A mid-sized insurer's total LLM call volume across all products is typically **a small fraction of that.** The sum changes if (a) the general model's price falls — [§10.3.1](./10-ai-economics-value-realisation.md#1031-the-2026-cost-curve--capability-gets-cheap-while-the-frontier-gets-dearer) reports it has, steeply, at fixed capability; (b) residency makes the hosted option unavailable, which turns a cost question into a constraint question; or (c) the quality gap is large enough to move a business metric.

> **The three honest reasons to climb, in order of how often they are real:** a **residency or confidentiality constraint** that removes the hosted option; **a measured quality gap on your own gold set that moves a business metric**; and **volume.** "Our data is special" and "it will be a differentiator" are not on the list until one of the three is attached.

### 51.3.2 The recommendation shape

| Rank | Option | When |
|---|---|---|
| **1** | **Rung 1, with a good general model, a gateway and your gold set — and measure.** Revisit when the gold set shows a gap retrieval and prompting cannot close | The default. The guide's rule: **fine-tuning changes how the model says things; retrieval changes what it knows** |
| 2 | **Rung 2 on an open-weight or hosted-adapter base**, for a stable, high-volume task with consistent examples (extraction, classification, house-style drafting), kept **swappable** | Where a measured style or format gap exists and examples are consistent and rights-cleared |
| 3 | **Rung 3, only with a constraint or the volume**, and only with a platform team that will still exist in three years | Residency mandates; Travelers-scale usage and platform capability. ⚠️ **The only rung where the fixed cost can exceed the project** |

---

## 51.4 How to test "it beats the general models"

**Every claim in §51.2 is a claim of this form, and it is easy to make true by the choice of test.** Ten questions, in the order to ask them:

| # | Ask | Why it decides |
|---|---|---|
| 1 | **Who built the test set, and could the model have seen it?** | A model, benchmark and judge from one team is a closed loop |
| 2 | **Is it your documents, or theirs?** | Performance on a benchmark does not transfer to your scans |
| 3 | **Who judged — humans, or a model?** | A model judge shares the generator's blind spots ([§04.2.3](./04-ai-evaluation-quality-assurance.md#423-llm-as-judge--where-it-works-and-where-it-silently-fails)) |
| 4 | **Which general models, which versions, which date?** | A 2024 comparison against 2024 models is stale by 2026 |
| 5 | **Was the general model given the same retrieval and prompt?** | **The fair opponent is general-model-plus-retrieval, not the bare general model** |
| 6 | **What was the metric — accuracy, or accuracy at an acceptable abstention rate?** | A model that always answers can outscore one that wisely refuses |
| 7 | **How was "hallucination" defined?** | 0.6% on a definition you cannot see is not a number |
| 8 | **What does the gain cost in latency, money and maintenance?** | "Higher quality at lower cost" needs both columns |
| 9 | **Does it hold by segment — line, document type, broker, language?** | The aggregate hides the stratum that matters ([§04.6.1](./04-ai-evaluation-quality-assurance.md#461-conditional-performance--for-whom-and-under-what-conditions)) |
| 10 | **Can it cite?** | A model that cannot point to the clause is unusable for coverage answers whatever its score |

> **The fair comparison, stated once:** ***your gold set, scored by your assessors, on the same day, against the best general model with the same retrieval and prompt — reported by segment, with abstention and cost beside accuracy.*** If a vendor or an internal team cannot run that, the claim is a marketing claim.

---

## 51.5 Training data — the part that is a legal and privacy decision first

*Rung 2 and above puts your data inside a model. A model is not a database you can delete a row from.*

| Concern | What it means for a domain model |
|---|---|
| **Rights and purpose** | Customer correspondence, claims notes and broker submissions were collected for a purpose; using them to train is a **new purpose** ([§23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models)). A DPIA before the first training run, not after |
| **Special-category data** | Health and similar data in claims notes and medical reports: the strongest case for excluding, minimising or de-identifying |
| **Memorisation and extraction** | Models can reproduce training text. **A model trained on claims notes can leak a claimant's details to a prompt that asks the right way** — *membership inference and extraction* are real attack classes, and an internal model that every employee can query widens the audience |
| **Erasure** | A data subject's right to erasure ([§17.2](./17-ai-product-craft-what-changed.md#172-memory-and-state--including-the-erasure-problem)) cannot be satisfied by deleting a row if the data is in the weights. Either exclude it, or retrain, or document why the model is outside scope |
| **Commercial confidentiality** | Reinsurer, client and broker terms may forbid use of their documents for training |
| **Poisoning and bias** | Training on overrides or past decisions reproduces their biases and gaps ([§42.4](./42-the-data-flywheel.md)); a poisoned document set changes behaviour silently |
| **Provenance** | Which documents, which version, which date — as a manifest ([§47](./47-the-insurance-data-model.md)) |

> **At least one regulator has already acted on this.** China's NFRA *Guiding Opinions* on the secure development and application of AI in banking and insurance (**18 June 2026**) are reported to name **underwriting and claims settlement as high-risk applications** needing risk-committee approval before deployment, to require human oversight at key decision points, and to **prohibit using sensitive personal data such as names and identification numbers to train or optimise generative models** ([§26.3.1](./26-regulatory-requirements-apac.md#2631-japan-and-china--two-regimes-the-sections-title-leaves-out)). *(Grade **B**; the text was not read at source.)* A group with a Chinese operation does not choose whether to de-identify its training data; it is told.

> **A training set is a regulated asset.** It needs an owner, a manifest, a rights decision and a retention rule, exactly as a gold set does ([§04.1.2](./04-ai-evaluation-quality-assurance.md#412-provenance--what-each-kind-of-test-set-can-and-cannot-prove)) — and, unlike a gold set, you cannot easily take it back.

---

## 51.6 Operating a model you own

| Duty | What it requires |
|---|---|
| **Inventory and tiering** | It is a model in the register ([§36.4](./36-model-risk-management.md#364-the-model-inventory-and-why-genai-breaks-it)); if it influences a customer or financial outcome it is **Tier 1** and needs independent validation ([§36.5](./36-model-risk-management.md#365-tiering-by-materiality)) |
| **Versioning** | Model, adapter, tokenizer and training manifest as one release, with a rollback |
| **Base-model deprecation** | The base your adapter sits on will be retired; the adapter does **not** transfer ([§28.7.1](./28-how-the-model-works.md#2871-fine-tuning-worked--what-it-actually-does-and-what-it-costs)). Budget a re-train as a recurring cost |
| **Evaluation on every change** | The gold set re-run, by segment, before any release |
| **Security** | The weights are intellectual property and an attack surface; access control, logging and extraction testing ([§16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment)) |
| **Supply chain** | The base model's licence terms and provenance are a dependency ([§13.5.2](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see)) |
| **Exit** | If the platform team leaves, can you still serve and re-train? A model with one maintainer is a key-person risk |

**Where it sits in the architecture.** A bespoke or tuned model belongs **behind the model gateway** ([§38](./38-reference-technology-architecture.md), [§20](./20-tooling-and-the-steps-that-run-it.md)) as one route among several: a small domain model for high-volume extraction and classification, a frontier model for hard reasoning, chosen by a **deterministic router** on task type ([§10.3](./10-ai-economics-value-realisation.md#103-compute-strategy-and-ai-finops)). **That is how an insurer captures a domain model's cost advantage without betting the portfolio on it.**

---

## 51.7 The boundary applied to insurance-specific models

| The model may | Only code or a named human may |
|---|---|
| Be trained to read, extract, summarise and draft with insurance fluency | **Decide that it is better** — on a gold set, by assessors, with the comparison of §51.4 |
| Suggest training examples or labels | **Admit data to training** — through a rights and privacy decision |
| Be fine-tuned on an insurer's house style | **Replace retrieval for facts or wordings** — it may not |
| Report its own confidence | **Set a release gate** — the gate is code and a signature |
| Be a route in the gateway | **Be the only route** — a single model is a single point of failure |

> **A domain-trained model can know insurance vocabulary and still produce a rate, a reserve or a coverage decision that no one is entitled to rely on.** Training moves fluency; it does not move the boundary ([§35.6](./35-model-families.md#356-when-genai-is-the-wrong-tool--and-the-regulatory-reason)).

---

## 51.8 Metrics, failure modes, and consulting lens

**Metrics**

| Metric | Reads |
|---|---|
| **Gap on your gold set** vs the best general model **with** retrieval, by segment | The only number that justifies climbing |
| **Cost per call, all-in** (training amortised, hosting, refresh, validation) vs hosted | The honest break-even |
| **Refresh cadence and cost** | Whether the model is a snapshot you cannot afford to renew |
| **Extraction/leak test pass rate** | Memorisation risk |
| **Share of volume on the domain model** | Whether the gateway routes to it or it sits idle |
| **Time to re-validate after a base change** | The deprecation tax |

**Failure modes**

| # | Failure | What it looks like | The tell |
|---|---|---|---|
| **1** | **Fine-tuning to teach facts** | A model trained on wordings that is wrong after the next renewal | No retrieval layer |
| **2** | **Comparing to the bare general model** | "Beats GPT" without retrieval | The opponent was handicapped |
| **3** | **A stale comparison** | A 2024 claim used in 2026 | No date on the benchmark |
| **4** | **Closed-loop benchmark** | Model, test set and judge from one team | No independent assessor |
| **5** | **Training on data you cannot use** | A model trained on claims notes without a DPIA | No rights decision on record |
| **6** | **Memorisation leak** | A prompt that reproduces a claimant's details | No extraction testing |
| **7** | **Single route** | All traffic on the bespoke model | No fallback in the gateway |
| **8** | **Key-person model** | One engineer can retrain it | No exit plan |
| **9** | **Prestige build** | "Our own LLM" with no volume, constraint or measured gap | The break-even was never computed |

**Consulting lens.** *This section lets you answer the question without being either a booster or a cynic.*

| Situation | The move |
|---|---|
| **"Travelers built one — we should too."** | *"Travelers has decades of documents, a large internal user base and a platform team. Which of the three do we have? And which of the three reasons — residency, a measured gap, volume — applies to us?"* |
| **A vendor's "insurance-trained model"** | Ask the ten questions. **The fifth — was the general model given retrieval — usually ends the conversation** |
| **A sovereignty-driven request** | This is the legitimate case. Rung 2–3 on an open-weight base, hosted in-country, **behind a gateway**, with the arithmetic and the refresh cost stated |
| **A CFO** | Offer the break-even (§51.3.1) with their own volumes. It is a half-page, and it usually settles the question |

> **The line that earns the follow-up:** ***"I'm not against building it. I'm against deciding it before we've measured what the general model with our retrieval actually gets wrong."***

---

## 51.9 Defense drills

### Drill 1 — the CEO

> ***"Travelers built its own LLM. Why aren't we building ours?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"Let me test three things before we decide."** *"Travelers has decades of proprietary documents, a large internal user base, and a platform engineering team — and part of their stated aim was keeping underwriting data inside. I'll measure where a general model with our retrieval falls short on our own gold set, price the break-even against our call volumes, and check whether a residency rule forces our hand. If any of the three says build, we build — behind a gateway, so it's one route among several."* | Takes the example seriously and turns it into a three-test decision |
| 2 | *"We're not large enough."* | May be right; unproven and sounds defensive |
| 3 | *"Their claims are marketing."* | ⚠️ Possibly partly true; unsupported, and it throws away a useful signal |

**What loses the room:** treating it as a status question. **A CEO is asking whether to be left behind; give them a test with a date.**

### Drill 2 — the CIO

> ***"The vendor says their insurance-specific model beats GPT-4, Claude and Gemini by 30%. Why would we pay for general models?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"Three questions first: which versions and when, was the general model given retrieval, and whose test set?"** *"A 2024 comparison against 2024 models doesn't describe 2026. Let's run it on our gold set against the current general models with the same retrieval, and look at cost and abstention beside accuracy. If it wins, we buy it — behind the gateway."* | Concedes the possibility and prescribes the fair test |
| 2 | *"General models have improved since."* | True, thin, and unverified without the test |
| 3 | *"We prefer to stay with the big providers."* | ⚠️ A preference, not a reason; vendors hear it as a closed door |

**What loses the room:** a blanket rejection. **Run the test; the answer either way is useful.**

### Drill 3 — the Data Protection Officer

> ***"We want to fine-tune on five years of claims notes. Any problem?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"Several, and they're solvable if we decide in this order."** *"Purpose and lawful basis for training on claims notes; the special-category data inside them; whether a data subject's erasure request can be honoured once it's in the weights; and a memorisation test before anyone can query it. I'd start with a de-identified sample and a DPIA, and I'd keep the facts out of the weights — wordings and policy terms stay in retrieval."* | Gives the DPO a sequence and a safer starting point |
| 2 | *"Let's anonymise everything."* | Helpful, but re-identification risk in narrative text is real and underestimated |
| 3 | *"It's our own data."* | ⚠️ The sentence a regulator quotes back |

**What loses the room:** treating training as a storage question. **It is a purpose question, and the answer cannot be undone.**

---

## Exit checklist — Section 51

- [ ] I can name the **five rungs** of "insurance-specific" and say which a given claim sits on
- [ ] I can state why **facts belong in retrieval and form in weights**
- [ ] I can summarise **TravelersLLM, EXL's model and INS-S1** — what each reports and what each does not say
- [ ] I can compute the **break-even volume** and name its three inputs
- [ ] I can state the **three honest reasons** to climb: constraint, measured gap, volume
- [ ] I can run the **ten-question test** on a "beats the general models" claim, including *was the general model given retrieval?*
- [ ] I can explain why a **2024 comparison is stale in 2026**
- [ ] I can list the **training-data concerns**: rights, special-category data, memorisation, erasure, confidentiality, poisoning
- [ ] I can explain why a bespoke model sits **behind a gateway as one route**
- [ ] I can list the **recurring costs** of owning a model, including the deprecation re-train
- [ ] I can answer *"Travelers built one — why aren't we?"* with three tests

---

## 51.10 Source ledger

*Nothing here was read at source. "Several outlets" means at least two independent search results agreed.*

| # | Claim | Grade | Basis |
|---|---|---|---|
| 1 | TravelersLLM: announced late June 2026; proprietary; P&C-tailored; trained on millions of company documents; uses (underwriting analysis, research and model development, institutional knowledge, workflows); foundation for agentic applications | **B** | Travelers' announcement (press release) as carried by several outlets |
| 2 | TravelersLLM tested on tens of thousands of insurance questions and "consistently outperformed" commercial models at lower cost and greater speed | **B/C — insurer-reported** | **No benchmark, comparator list or method published in what was found** |
| 3 | A stated motive of protecting underwriting data | **C** | A single trade headline |
| 4 | EXL Insurance LLM: October 2024; NVIDIA platform; LoRA and SFT; proprietary claims, policy and underwriting data; thousands of Q&A pairs and tagged clauses; ~30% accuracy gain over GPT-4, Claude, Gemini | **B** for the build; **C — vendor-reported** for the gain | Several outlets; EXL's own statements |
| 5 | INS-S1 and INSEva: March 2026 preprint; verifiable data synthesis; SFT-then-RL curriculum; 39,000+ samples, nine dimensions, 50+ task types, LLM-as-judge; 0.6% hallucination | **C** | A preprint as surfaced; **peer review and replication not established** |
| 6 | INS-MMBench (ICCV 2025; 12 meta-tasks, 22 tasks); INS-ActBench (2026); InsureBench (document-grounded, pass@1) | **B** (INS-MMBench) · **C** (the others) | Conference and preprint listings; InsureBench's own site |
| 7 | The five-rung ladder | **Position** — a classification | Arranged from [§28.7](./28-how-the-model-works.md#287-pre-training-fine-tuning-and-rlhf--and-the-diagnosis-table); rung 3's boundary with rung 2 is not sharp |
| 8 | The break-even arithmetic (£0.012, £0.003, £2.0m, ~222m calls) | **Arithmetic**, exact · inputs **⚠️ D** | 2,000,000 ÷ 0.009 = 222.2m. **Every input is chosen** |
| 9 | "No insurer trains from scratch" | **Position** | Absence of evidence in the sources found; **not a claim that none exists** |
| 10 | Memorisation, extraction and membership inference as risks of training on personal text | **B** — established ML-security literature | General; not insurance-specific |
| 11 | The ten-question test and the fair-comparison statement | **Position** — argued | The contribution of this section |
| 12 | The three honest reasons to climb | **Position** | Argued from the arithmetic and [§19](./19-regulatory-requirements-by-region.md), [§40](./40-enterprise-deployment-constraints.md) |

---

## 51.11 Further reading

| Where | What it adds |
|---|---|
| [Section 28 §28.7](./28-how-the-model-works.md#287-pre-training-fine-tuning-and-rlhf--and-the-diagnosis-table) | Retrieval for facts, fine-tuning for form — the rule this section tests |
| [Section 06 §6.11](./06-ai-product-management.md#611-expansion--build-vs-buy-vs-fine-tune-vs-prompt) | The technique-level decision table |
| [Section 10 §10.3.1](./10-ai-economics-value-realisation.md#1031-the-2026-cost-curve--capability-gets-cheap-while-the-frontier-gets-dearer) | The cost curve that moves the break-even |
| [Section 04](./04-ai-evaluation-quality-assurance.md) | The gold set and the judge, which decide the comparison |
| [Section 40](./40-enterprise-deployment-constraints.md) | Residency and hosting — the legitimate reason to build |
| [Section 13 §13.5](./13-core-modernisation-platform-strategy.md#135-ai-procurement--vendor-strategy) | Build, buy or partner for the platform |
| [Section 49](./49-what-insurers-have-actually-deployed.md) | Where TravelersLLM sits among the deployments |

---

→ Next: **[Section 52 — The Use-Case Atlas](./52-the-use-case-atlas.md)** — the use-case atlas
← Back to **[Learning Guide home](./README.md)**
