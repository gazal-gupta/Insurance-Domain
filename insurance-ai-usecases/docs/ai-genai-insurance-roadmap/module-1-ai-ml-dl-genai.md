# Module 1 — What is AI, ML, DL, GenAI

**Weeks 1–6 · Months 1–2 · The Foundations**

> **Prerequisite:** Brief/intermediate AI familiarity (you know roughly what a model is). This module is a **fast consolidation, not a from-scratch crawl** — much of the concept material will be revision, so move quickly through it and spend your time on the *labs*, the *consulting lens*, and the *Defense Drills*, which are new even for strong intermediates. By the end of Week 6 you will be able to draw the entire AI landscape from memory and place any insurance use case onto it correctly — the single most important consulting skill there is: *classification before recommendation.*
>
> **Intermediate fast-track:** If a week's concepts are already solid for you, compress the 3h "Concept acquisition" block to ~1h of gap-filling and reinvest the time in the Defense Drill and the weekly deliverable. Target: finish Module 1 in ~4 weeks of effort if you're strong, banking the extra fortnight for the deeper GenAI modules.

---

## Visual overview — the "do you even need AI?" decision

```mermaid
flowchart TD
    P["Business problem"] --> Q1{"Is the rule stable<br/>and knowable?"}
    Q1 -->|yes| R["Rules engine<br/>deterministic, auditable"]
    Q1 -->|no| Q2{"Is the answer buried in<br/>messy data / patterns?"}
    Q2 -->|no| R
    Q2 -->|yes| Q3{"Do you need to produce<br/>language / content?"}
    Q3 -->|no| ML["Classic ML / DL<br/>predict or classify"]
    Q3 -->|yes| GEN["GenAI / LLM<br/>generate or extract"]
```

*Classification before recommendation: most value-destroying AI projects reach for GenAI when a rules engine or classic ML was the right tool.*

## Module goal

The #1 mistake non-experts make is using "AI", "machine learning", "deep learning", and "GenAI" as synonyms. They are nested, not equal. A consultant who confuses them loses credibility in the first 90 seconds. This module makes the distinctions *permanent* and teaches you to map any business problem to the right technique — and, crucially, to recognize when the answer is **"you don't need AI for this at all."**

**The mental model you will own by the end (memorize this):**

```
┌─────────────────────────────────────────────────────────┐
│ ARTIFICIAL INTELLIGENCE (any technique that mimics       │
│ human-like reasoning — includes rules & search)          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ MACHINE LEARNING (systems that learn from data      │ │
│  │ instead of being explicitly programmed)             │ │
│  │   ┌─────────────────────────────────────────────┐  │ │
│  │   │ DEEP LEARNING (ML using many-layered          │  │ │
│  │   │ neural networks)                              │  │ │
│  │   │   ┌──────────────────────────────────────┐   │  │ │
│  │   │   │ GENERATIVE AI (deep learning that     │   │  │ │
│  │   │   │ *creates* new content: text, images,  │   │  │ │
│  │   │   │ code — LLMs live here)                │   │  │ │
│  │   │   └──────────────────────────────────────┘   │  │ │
│  │   └─────────────────────────────────────────────┘  │ │
│  └────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

---

## Weekly plan

### Week 1 — Orientation, the AI landscape, and "do you even need AI?"

**Theme:** Build the master map and the healthy skepticism that separates a consultant from a hype-merchant.

**Objectives (by end of week you can):**
- Draw the AI → ML → DL → GenAI nesting diagram from memory and explain each ring.
- State, in plain English, the difference between a *rules-based system* and a *learned system*.
- Apply the "Do you even need AI?" test to five insurance problems.

**Concepts to master:**
- Definitions: intelligence, automation, AI, the three "waves" (symbolic/rules → statistical/ML → generative).
- Narrow AI vs. General AI (AGI) — and why 99% of insurance value today is narrow AI.
- Deterministic vs. probabilistic systems (a rules engine always gives the same answer; a model gives a *likely* answer). This distinction governs everything in insurance regulation later.
- The "prediction vs. generation" split: most classic ML *predicts a number or category*; GenAI *produces content*.

**Technical deep-dive:**
- What "learning from data" actually means: fitting a function that maps inputs → outputs by minimizing error on examples.
- The anatomy of any ML problem: **features (X) → model → target (y)**. Learn to spot X and y in any business problem.

**Insurance application:**
- Map these to the value chain: pricing a motor policy (prediction), detecting a staged accident (prediction/classification), drafting a claim acknowledgement letter (generation), extracting fields from a First Notice of Loss (a hybrid — generation used for extraction).
- Study this repo's UC1 `Claude.md`: note that Agent 7 (STP Decision) is a **rule engine, not an LLM**. Ask *why the architects made that choice.* (Answer you should be able to defend: regulatory determinism and auditability.)

**Consulting lens (McKinsey/BCG):**
- The **"Do you even need AI?"** decision tree: Is the rule stable and knowable? → use a rules engine. Is the answer buried in messy data/patterns? → ML. Do you need to *produce language/content*? → GenAI. Consultants who reach for GenAI first destroy value.
- Introduce **MECE** (Mutually Exclusive, Collectively Exhaustive) — your first framework. The nesting diagram is MECE by design.

**Lab / build:**
- No code yet. Build a physical or digital **AI landscape poster** with 15 real insurance examples pinned to the correct ring (AI/ML/DL/GenAI/none).

**Weekly deliverable (artifact):**
- A one-page "AI vs. ML vs. DL vs. GenAI — for insurance executives" explainer. Written for a claims director who failed maths.

**Defense drill:**
- *A CTO says: "Let's use GenAI to set our motor premiums."* Give three reasons this is likely the wrong tool, and three alternatives (GLM/actuarial model, gradient-boosted trees, a rules+ML hybrid), each with a trade-off.

**Resources:** *The Hundred-Page Machine Learning Book* (ch. 1); Google "Introduction to Machine Learning Problem Framing"; this repo's `README.md` + `Claude.md`.

**Time budget:** Concept 3h · Lab 2h · Synthesis 2h · Artifact 2h.

---

### Week 2 — Machine Learning core: supervised, unsupervised, reinforcement

**Theme:** The three ways machines learn, and where each one earns its keep in insurance.

**Objectives:**
- Classify any problem as supervised / unsupervised / reinforcement.
- Explain "labels" and why labelled data is the scarcest, most expensive asset in insurance AI.

**Concepts to master:**
- **Supervised learning** — learn from labelled examples (input + known answer). Sub-types: *classification* (fraud/not-fraud) and *regression* (predict claim cost £).
- **Unsupervised learning** — find structure with no labels: *clustering* (segment customers), *anomaly detection* (flag weird claims), *dimensionality reduction*.
- **Reinforcement learning** — learn by trial-and-error against a reward (rare in core insurance today; relevant to pricing optimization and, later, to how LLMs are aligned via RLHF).
- Semi-supervised & self-supervised (the trick that makes LLMs possible — foreshadow Module 2).

**Technical deep-dive:**
- The train/validation/test split and *why* you never judge a model on data it trained on (foreshadows overfitting, Week 4).
- Where labels come from in insurance: adjuster decisions, SIU outcomes, loss-run history — and how *label leakage* and *label lag* (fraud confirmed years later) quietly wreck models.

**Insurance application:**
- Fraud detection (UC3) = supervised classification *and* unsupervised anomaly detection working together. Read `lib/fraud-workbench/lines/` and note the "6 fraud-dimension weights" — discuss whether those weights are *learned* or *hand-set*, and the governance implication of each.
- Customer segmentation for distribution = unsupervised clustering.

**Consulting lens:**
- **Value driver tree** (Appendix A): connect "reduce loss ratio" → "detect more fraud" → "supervised model on labelled SIU outcomes" → "data readiness". This top-down decomposition is how BCG scopes an AI engagement.

**Lab / build:**
- Using a no-code tool or a hosted notebook, train a toy classifier on a public dataset (e.g., Titanic or a claims dataset). Goal is *feeling* the workflow, not the maths.

**Weekly deliverable:**
- A 2×2 you design: *"Insurance problem type (predict vs. group vs. optimize) × Data availability (labelled vs. unlabelled)"* with a use case in each cell.

**Defense drill:**
- *"We have 10 years of claims data, so we can build a fraud model."* Attack this: labelled how? confirmed fraud vs. suspected? class imbalance? label lag? Give three data-readiness conditions that must hold first.

**Resources:** Google ML Crash Course (framing + first steps); StatQuest YouTube (supervised vs. unsupervised).

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 3 — How a model actually learns: features, training, loss, evaluation

**Theme:** Open the black box one level. Understand the training loop without the calculus.

**Objectives:**
- Explain features, weights, loss, and gradient descent as a "hot/cold" search — no equations required.
- Read a confusion matrix and compute precision, recall, and F1 by hand.

**Concepts to master:**
- **Features/feature engineering** — turning raw insurance data (postcode, vehicle age, claim narrative) into numbers a model can use. Often 80% of the real work.
- **The training loop:** guess → measure error (loss) → adjust weights a little → repeat. Gradient descent is just "roll downhill on the error surface."
- **Evaluation metrics that matter in insurance:** accuracy (and why it lies on rare events), precision, recall, F1, ROC-AUC, and the business meaning of a false positive (annoyed honest customer) vs. false negative (paid-out fraud).

**Technical deep-dive:**
- **Class imbalance** — fraud is ~1% of claims; a model that says "never fraud" is 99% accurate and useless. Techniques: resampling, class weights, threshold tuning.
- The **precision/recall trade-off** and the *decision threshold* as a business lever, not a technical detail. This is a recurring consulting insight: *the threshold is a policy choice, owned by the business, not the data scientist.*

**Insurance application:**
- For UC3 fraud: what does the "gold test set" in `lib/fraud-workbench` do? Connect it to precision/recall. A high-recall fraud model floods SIU with false alarms; a high-precision one misses rings. The *right* point depends on SIU capacity — a cost-to-serve argument.

**Consulting lens:**
- Translate a confusion matrix into a **money statement**: (false negatives × avg fraud loss) + (false positives × investigation cost + churn). This "metric → money" translation is the single most valuable skill in AI consulting.

**Lab / build:**
- Build a fraud-ish classifier on an imbalanced public dataset. Deliberately over-fit it, then observe test-set collapse. *Feel* the failure.

**Weekly deliverable:**
- A "confusion matrix → P&L" calculator (spreadsheet). Inputs: volumes, avg fraud loss, investigation cost. Output: the profit-maximizing threshold.

**Defense drill:**
- *"Our fraud model is 96% accurate."* Dismantle this in three moves (base rate, wrong metric, missing cost asymmetry) and propose three better ways to report performance to a board.

**Resources:** StatQuest (gradient descent, ROC/AUC, confusion matrix); *Hundred-Page ML Book* ch. 2–5.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 4 — Overfitting, generalization, and the classic ML toolbox

**Theme:** Why models that look great in the lab fail in production — and the workhorse algorithms that run most of insurance today.

**Objectives:**
- Explain overfitting, underfitting, and the bias–variance trade-off with a whiteboard sketch.
- Name the right classic algorithm for a given insurance task and justify it.

**Concepts to master:**
- **Overfitting vs. underfitting**; the **bias–variance trade-off**; **regularization** and **cross-validation** as defenses.
- The classic toolbox: **linear/logistic regression**, **GLMs** (the actuary's workhorse — pricing lives here), **decision trees**, **random forests**, **gradient-boosted trees (XGBoost/LightGBM)** — still state-of-the-art for tabular insurance data.
- **Interpretability vs. accuracy** trade-off, and **SHAP** values as the modern bridge (a regulator can demand "why did the model decline this applicant?").

**Technical deep-dive:**
- Why **tree ensembles beat deep learning on tabular data** — a critical, counter-hype fact. Deep learning wins on text/images/audio; trees win on rows and columns. Insurance is mostly rows and columns *plus* a growing pile of text/images.
- **Data drift & concept drift** — a model trained pre-pandemic mis-prices post-pandemic risk. Monitoring is not optional.

**Insurance application:**
- Pricing/actuarial: GLMs are regulator-friendly (transparent coefficients); GBMs are more accurate but need SHAP to explain. This tension *is* the modern pricing-transformation engagement.
- Reserving, propensity-to-lapse, cross-sell — all classic-ML territory.

**Consulting lens:**
- The **interpretability–accuracy 2×2** as a client-facing artifact. In regulated lines, the axis that matters is often *defensibility*, not raw accuracy. Frame it that way.

**Lab / build:**
- Train logistic regression vs. a gradient-boosted tree on the same dataset. Compare accuracy AND explainability (generate SHAP plots). Write down which you'd deploy in a regulated pricing context and why.

**Weekly deliverable:**
- A one-pager: *"When to use classic ML vs. deep learning vs. GenAI — a decision guide for insurance leaders,"* with the tabular-data insight front and centre.

**Defense drill:**
- *"Deep learning is the future, let's use a neural net for pricing."* Counter with three reasons tree ensembles are the better default for tabular pricing data, and name the one condition under which deep learning *would* win.

**Resources:** *Hundred-Page ML Book* ch. 3–7; SHAP docs intro; a StatQuest XGBoost series.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 5 — Deep Learning: neural networks demystified

**Theme:** What a neural network *is*, why "deep" matters, and where DL genuinely beats the classic toolbox.

**Objectives:**
- Explain a neuron, a layer, weights, activation, and backpropagation with a diagram and zero calculus.
- State the three data types where deep learning dominates (images, text, audio/sequence) and why.

**Concepts to master:**
- The **artificial neuron** (weighted sum → activation), **layers**, **"deep" = many layers**, and what each layer learns (edges → shapes → objects for vision; characters → words → meaning for language).
- **Backpropagation** as "assign blame for the error backwards and nudge every weight." Conceptual only.
- Model families: **CNNs** (images — think damage photos in UC1's vision agent), **RNN/LSTM** (sequences — legacy), **Transformers** (the architecture behind all modern GenAI — full deep-dive in Module 2).
- **Why deep learning needs lots of data and compute** — the pre-condition that shapes build-vs-buy decisions later.

**Technical deep-dive:**
- **Representation learning / embeddings** — DL's superpower is *learning its own features* instead of hand-engineering them. This is the bridge to Module 4 (vector databases) — an embedding is a learned numeric fingerprint of meaning.
- Transfer learning & pre-training: why you rarely train from scratch, and why this changed the economics of AI (foreshadows foundation models in Week 6).

**Insurance application:**
- Computer vision on damage photos (UC1's `Damage Vision Assessment` agent), telematics/sequence data for motor, document understanding for underwriting submissions (UC4). Explain why these are DL problems and pricing is (mostly) not.

**Consulting lens:**
- **Three Horizons** (Appendix A): classic ML = Horizon 1 (running the business), DL vision/NLP = Horizon 2 (extending it), GenAI-native operating models = Horizon 3 (reinventing it). Use this to structure any "AI strategy" conversation.

**Lab / build:**
- Run a pre-trained image classifier on a few photos (including a car-damage image). Then run a pre-trained sentiment model on claim narratives. You're feeling *transfer learning* without training anything.

**Weekly deliverable:**
- A labelled diagram, "How a neural network sees a damaged car," annotated layer by layer.

**Defense drill:**
- *"Neural networks are black boxes, so we can never use them in insurance."* Give three counters (post-hoc explainability, human-in-the-loop design, use-case gating) and three cases where the black-box objection *is* decisive.

**Resources:** 3Blue1Brown "Neural Networks" series (visual, essential); StatQuest neural network basics.

**Time budget:** Concept 4h · Lab 2h · Synthesis 2h · Artifact 1h.

---

### Week 6 — Generative AI & Foundation Models: the paradigm shift + Module 1 capstone

**Theme:** What makes GenAI *generative*, what a foundation model is, and why it broke the old build economics. Then consolidate everything into a capstone.

**Objectives:**
- Explain the shift from *discriminative* (classify/predict) to *generative* (produce) models.
- Define foundation models, and explain build-vs-buy in the foundation-model era.
- Deliver the Module 1 capstone: an "AI landscape for [an insurer]" point-of-view.

**Concepts to master:**
- **Discriminative vs. generative** models — the cleanest way to explain GenAI's novelty.
- **Foundation models** — huge models pre-trained on internet-scale data, adaptable to many tasks (GPT, Claude, Gemini, Llama). The "pre-train once, adapt many times" economics.
- **Modalities:** text (LLMs), image (diffusion models), code, multimodal (text+image+audio in one model — e.g., Claude reading a damage photo *and* the FNOL text).
- The four ways to adapt a foundation model, in increasing cost/complexity: **prompting → RAG → fine-tuning → pre-training**. This ladder is the spine of Modules 3–4 and a core consulting decision framework.

**Technical deep-dive:**
- Why "generative" ≠ "understands": next-token prediction produces fluent, plausible text that can be confidently wrong (hallucination) — the defining risk you'll manage all year.
- The capability/reliability gap: GenAI is astonishing at *drafting* and *extracting*, unreliable at *deciding* and *calculating*. Insurance architecture must exploit the first and fence off the second (exactly why UC1's STP decision and UC4's pricing are deterministic code, not LLMs).

**Insurance application:**
- Re-read all four repo use cases through the new lens: where is GenAI used for *generation/extraction* (safe) vs. fenced off from *decisions/arithmetic* (correctly delegated to rules)? This is the single most important architectural pattern in insurance GenAI.

**Consulting lens:**
- The **adaptation ladder as a cost curve**: prompting is cheap and fast; pre-training is a moonshot almost no insurer should attempt. 95% of insurance value is prompting + RAG. Being the person who says this saves clients millions and builds instant credibility.

**Lab / build (capstone):**
- Use a hosted LLM (Claude) to run the *same* task three ways: (1) zero-shot prompt, (2) prompt with a pasted policy excerpt (proto-RAG), (3) note where you'd need fine-tuning. Document the quality/cost difference.

**Weekly deliverable (MODULE 1 CAPSTONE):**
- **"The AI Landscape for a Mid-Size Insurer"** — a 6–8 slide POV: the nesting diagram, the value-chain map, 8 prioritized use cases placed on the right ring, the adaptation ladder, and a "what NOT to do with AI" slide. This is your first portfolio piece.

**Defense drill (module-level):**
- Full mock: a skeptical exec panel fires five questions ("Isn't this all hype?", "Why not just use ChatGPT for everything?", "Where will it hallucinate and hurt us?", "Build or buy?", "What's the one place AI must never decide alone?"). Answer each in 90 seconds with a three-option structure. Record yourself. Grade against the [Appendix D](./appendix-d-defense-drills-and-assessment.md) rubric.

**Resources:** Anthropic/OpenAI "intro to LLMs" explainers; *A Jargon-Free Explanation of How LLMs Work* (Ars Technica); recap 3Blue1Brown.

**Time budget:** Concept 3h · Capstone lab 4h · Synthesis 2h.

---

## Module 1 exit checklist (grade yourself L1–L4)

- [ ] I can draw AI → ML → DL → GenAI from memory and give an insurance example in each ring. **(L1)**
- [ ] I can classify any problem as supervised/unsupervised/reinforcement and spot the labels. **(L2)**
- [ ] I can translate a confusion matrix into a P&L statement. **(L3)**
- [ ] I can explain why tree ensembles beat deep learning on tabular pricing data. **(L2/L3)**
- [ ] I can defend "don't use GenAI for pricing" with three alternatives. **(L4)**
- [ ] I delivered the AI-landscape capstone and survived the exec-panel defense drill. **(L4)**

**Do not proceed to Module 2 until every box is checked.**

→ Next: **[Module 2 — How LLMs Work (conceptual)](./module-2-how-llms-work.md)**
