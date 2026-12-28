# Module 34 — AI Evaluation & QA Engineering

**Part VIII · Advanced Practitioner Modules · Field reference**

> **Evaluation is the discipline that separates a demo from a deployable, regulator-defensible system — and it's the thread running through the whole roadmap ([M2](./module-2-how-llms-work.md), [M3](./module-3-prompt-engineering.md), [M4](./module-4-rag-vector-databases.md), [M11](./module-11-scaling-ai-platforms-llmops.md), [M24](./module-24-hypothesis-experiment-design.md), [M25](./module-25-solution-architecture-build-playbook.md)). This module consolidates it into one rigorous practice.** In insurance, "how do you *know* it works?" is asked by every risk committee, every regulator, and every CFO. The answer is an evaluation system — golden sets, automated scoring, regression gates, adversarial and safety testing, and production monitoring — not a vibe check. Owning this makes you trustworthy with production AI.
>
> **The governing truth:** *you cannot manage, ship, or defend what you cannot measure. The eval set is the specification of "correct" — build it before you build the system.*

---

## Visual overview — the evaluation pyramid

```mermaid
flowchart TD
    PROD["Production monitoring<br/>drift · quality · cost · incidents (live)"] 
    OFF["Offline eval suite<br/>golden set · adversarial · safety · regression (pre-deploy gate)"]
    UNIT["Component tests<br/>prompt / retrieval / tool / schema (per change)"]
    UNIT --> OFF --> PROD
    PROD -.->|"failures feed back"| GOLD["Grow the golden set"]
    GOLD -.-> OFF
```

*Component tests catch unit regressions; the offline suite is the pre-deploy gate; production monitoring catches what offline can't — and every production failure becomes a new golden case.*

---

## Module goal

Command AI evaluation as an engineering practice: golden-dataset construction, the metric taxonomy (task, faithfulness, safety, fairness, cost/latency), automated scoring (incl. LLM-as-judge and its pitfalls), regression gates in CI, adversarial and red-team testing, statistical rigor, and production monitoring — producing the evidence pack that unblocks go-live and satisfies model risk management.

---

## 1. The golden dataset (the specification of "correct")

- **What it is:** curated input → expected-output pairs that *define* success for your task ([M25 C3](./module-25-solution-architecture-build-playbook.md) has the schema).
- **Construction:** domain-expert validated; stratified across scenario types (coverage/exclusion/endorsement/edge/adversarial); **include the hardest and most ambiguous cases** — they break systems in production.
- **Sizing** ([M24 C6](./module-24-hypothesis-experiment-design.md)): min 50 for a claim, 100 to publish, **200 for regulatory-grade**. Rule: one more error should move the metric <2pp.
- **Maintenance:** every production failure becomes a new golden case (the pyramid feedback loop). The golden set is a living asset, versioned like code.

---

## 2. The metric taxonomy

Measure across all the dimensions a regulator/CFO cares about — not just accuracy:

| Dimension | Metrics | Notes |
|---|---|---|
| **Task quality** | Accuracy, precision/recall/F1, extraction field-accuracy | Per-field for extraction; per-class for classification ([M1](./module-1-ai-ml-dl-genai.md)) |
| **Faithfulness / grounding** | Groundedness, citation accuracy, context precision/recall | The RAG triad ([M4 W25](./module-4-rag-vector-databases.md)); the metric that matters most for coverage answers |
| **Safety** | Hallucination rate, abstention correctness, refusal appropriateness, injection resistance | Guardrail thresholds ([M3 W17](./module-3-prompt-engineering.md), [M24 C3](./module-24-hypothesis-experiment-design.md)) |
| **Fairness** | Disparity by protected group | ([M33](./module-33-responsible-ai-fairness-explainability-engineering.md)) |
| **Robustness** | Performance on perturbed/adversarial inputs, distribution shift | Does it hold on messy real inputs? |
| **Operational** | Latency (p50/p95/p99), cost/transaction, throughput | ([M7](./module-7-genai-economics-roi.md), [M11 W70](./module-11-scaling-ai-platforms-llmops.md)) |
| **Business** | The downstream KPI (TAT, STP, leakage) | Always measure the business metric, not just the proxy ([M24 C6](./module-24-hypothesis-experiment-design.md), [M26 E](./module-26-business-case-value-engineering.md)) |

---

## 3. Scoring methods (and their pitfalls)

| Method | When | Pitfall |
|---|---|---|
| **Exact / structured match** | Deterministic outputs (fields, enums, JSON) | Too strict for free text |
| **Rule-based / heuristic** | Format, presence of citations, schema validity | Misses semantic quality |
| **Semantic similarity** | Free-text closeness to reference | Approximate |
| **LLM-as-judge** | Nuanced quality, faithfulness, rubric scoring at scale | **Bias, self-preference, position bias, inconsistency** — must be *calibrated* against human labels and prompted with a strict rubric |
| **Human evaluation** | Ground truth, high-stakes, calibrating the judge | Expensive, slow — reserve for gold-set creation and audits |

**LLM-as-judge discipline:** validate the judge against human labels on a sample; use a detailed rubric; control for position/verbosity bias; don't let a model judge its own outputs unchecked. A miscalibrated judge produces confident, wrong eval numbers.

---

## 4. Regression testing & CI eval gates

- **Regression suite:** every prompt/model/config/RAG-index change re-runs the golden set; **deployment blocks if quality regresses** ([M11 W69](./module-11-scaling-ai-platforms-llmops.md)). This is the mechanism behind PromptOps and Lloyd's change-control ([M3 W18](./module-3-prompt-engineering.md), [M27 G2](./module-27-risk-compliance-deployment-governance.md)).
- **Model-version change management:** a provider silently updating a model = an uncontrolled change → re-run evals, pin versions, shadow-test the new model before switching ([M11 W69](./module-11-scaling-ai-platforms-llmops.md)).
- **Frameworks:** RAGAS/TruLens/DeepEval for RAG; promptfoo/hand-rolled harnesses; this repo's `gold-test:*` scripts as a working example.

---

## 5. Adversarial, safety & red-team evaluation

Beyond "does it work on good inputs?" — *how does it fail on hostile ones?* ([M3 W17](./module-3-prompt-engineering.md), [M18](./module-18-ai-security-mlsecops.md)):
- **Prompt-injection / jailbreak** test suites (direct + indirect via retrieved docs).
- **Adversarial inputs** (perturbed documents, ambiguous claims, edge cases).
- **Abstention testing** — does it say "not in your policy" instead of fabricating? (Safety-critical for coverage.)
- **Bias probes** ([M33](./module-33-responsible-ai-fairness-explainability-engineering.md)).
- **Automated + human red-teaming** on a cadence, not once. Track a red-team pass rate as a KPI ([M26 E](./module-26-business-case-value-engineering.md)).

---

## 6. Statistical rigor & the evidence pack

- **Sample size & confidence** ([M24 C6](./module-24-hypothesis-experiment-design.md)): report enough cases; don't claim 90% from 10 samples.
- **Slice analysis:** report by scenario type, difficulty, and group — a good average can hide a broken slice (hard cases, a demographic).
- **The evidence pack:** the go-live artifact and MRM input — golden-set methodology, metrics with slices, adversarial/abstention results, fairness results, the judge calibration, and the monitoring plan ([M4 W25](./module-4-rag-vector-databases.md), [M6 W41](./module-6-ai-risk-ethics-eu-ai-act.md), [M27 G2](./module-27-risk-compliance-deployment-governance.md)).

---

## Worked example — the evaluation system for UC2 (Policy Q&A)

- **Golden set:** 200 questions (coverage/exclusion/endorsement/definition) + 30 adversarial (things the wording doesn't cover), each tagged to a source clause and difficulty.
- **Metrics:** faithfulness + citation accuracy (primary), correct-abstention on out-of-scope (safety-critical — a wrong "you're covered" is a conduct breach), latency, cost/query.
- **Scoring:** structured match on cited clause + calibrated LLM-as-judge for answer faithfulness.
- **Gate:** faithfulness ≥95% AND 100% correct abstention on adversarial before any prompt/model change ships.
- **Production:** monitor faithfulness on a live sample, capture thumbs-down as new golden cases, alert on drift.
- **Evidence pack:** the exact artifact that unblocks the compliance officer ([M4 W25](./module-4-rag-vector-databases.md)).

---

## Practice drill

Build a mini evaluation system for one repo use case: a 30-case golden set (with 5 adversarial), automated scoring (structured + an LLM-judge with a rubric), a regression gate, and a one-page evidence pack. Then change a prompt and prove via regression whether it improved or regressed — with slice analysis.

## Defense drill

*"We tested it on a few examples and it looked great — ship it."* Present the evaluation pyramid, the golden-set sizing/stratification, the metric taxonomy (esp. faithfulness + abstention + fairness, not just accuracy), the LLM-judge calibration requirement, and the CI regression gate — then give three things you'd measure that "a few examples" missed.

---

## Module 34 exit checklist

- [ ] I can construct a stratified, expert-validated, correctly-sized golden set. **(L4)**
- [ ] I measure the full taxonomy (task, faithfulness, safety, fairness, operational, business). **(L4)**
- [ ] I can use LLM-as-judge responsibly (calibrated, rubric-driven, bias-controlled). **(L4)**
- [ ] I gate deployments with regression tests and manage model-version change. **(L4)**
- [ ] I run adversarial/abstention/red-team evals and produce a go-live evidence pack. **(L4)**

→ Next: **[Module 35 — Causal AI & Advanced Analytics for Insurance](./module-35-causal-ai-advanced-analytics.md)**
