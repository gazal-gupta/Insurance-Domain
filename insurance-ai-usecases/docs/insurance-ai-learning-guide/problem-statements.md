# The Problem-Statement Matrix — Forty-Two Things a CXO Will Actually Say

**The mastery test · Companion to [§46](./46-choosing-the-pattern.md) and the [curriculum](./curriculum.md) · Generated from `problem-statements.csv` — do not edit this page**

> **The test of this guide is not whether you can explain a section. It is whether you can hear a CXO say one sentence and answer it.** Each statement below is in a CXO's words; each is answered with the first moves of the diagnostic card, a pattern, the highest rung, the boundary, evidence, a KPI, the controls, the regulatory flag and **three ranked options** — using the guide alone.

> **Run it:** pick a statement at random, give yourself fifteen minutes, answer it aloud, then read the card. The first twelve (**PS01–PS12**) are the *piloted* set: they were answered from the guide alone, and each place the guide ran out is recorded below.

---

## The result of the adversarial pass

**12 piloted statements. 12 of 12 were answered** — with a pattern, a boundary, evidence, controls and three ranked options — **but 7 of 12 needed something the guide does not hold.** That is the finding that matters: the guide answers the *method* every time, and runs out on *external facts and whole domains* (a benchmark, a reserving case, a fraud section, a retention deployment).

| ID | Role | Statement | Answered | What the guide did not hold |
|---|---|---|---|---|
| PS01 | CEO | Every competitor is announcing AI. What is our AI strategy, and where do we start? | yes | — |
| PS02 | CFO | We have spent £1.8m on pilots. Where is the return? | **partly** | No insurer in section 49 discloses a holdout (finding 7), so the guide teaches the method but holds no external benchmark of realised return. |
| PS03 | Claims Director | Claims leakage is rising. Can AI cut it? | yes | — |
| PS04 | CUO | Underwriters read 600 submissions a week and decline 70 percent. Fix it without losing quality. | yes | — |
| PS05 | Claims Director | Fraud is rising and our SIU is saturated. | **partly** | There is no dedicated fraud section: fraud is spread over sections 25, 35, 47 and UC3 (the asset index records it as a gap). |
| PS06 | CRO | The regulator is asking how we control AI. We have thirty pilots and no inventory. | yes | — |
| PS07 | CIO | Our claims system is fourteen years old with no API. Do we modernise first or put AI on top? | yes | — |
| PS08 | CDO | Our data is in silos. Do we need a knowledge graph before we can do AI? | **partly** | The guide holds no cost benchmark for an ontology programme; section 48 gives the decision rule, not a price. |
| PS09 | Chief Actuary | Can we use an LLM for reserving or pricing? | **partly** | The ML families are taught, but there is no dedicated actuarial section and no insurer reserving case in section 49. |
| PS10 | CMO | Customers lapse at renewal. Can AI retain them? | **partly** | No insurer retention case appears in section 49; the claim rests on method, not on a deployment. |
| PS11 | CEO | Government wants a national AI push. Should we build our own insurance LLM? | **partly** | Gulf case evidence is thin (section 49.5), and the guide cannot verify the regional ecosystem facts to grade A. |
| PS12 | COO | Life underwriting takes 21 days. Can we accelerate it? | **partly** | The mortality-experience window is longer than any pilot (section 21.5); the guide cannot supply an external benchmark. |

**Across all 42 statements:** 28 answered fully from the guide, 14 partly. The residual column is the guide's **next gap table**: every entry names why a section, a case or a benchmark might be added. **None is added speculatively:** the guide's rule is that a gap is measured with a grep before it becomes a section.

**What the residuals have in common:**


- **Most are missing real-world evidence** — the guide has the method and no verified insurer case (retention, reserving, bodily injury, SME, life claims, an AI-native product). This is §49 finding 7 seen from the other side: speed is reported, money paid is not.
- **Some are missing a domain section** — fraud (no dedicated section), reinsurance and accumulation (no section), actuarial practice (taught as model families only). Each is a candidate; none is added until a grep measures the gap.
- **One is a legal-currency problem** — the guide records positions on liability and cover wording, gives no legal advice, and ages quickly.

---

## The matrix, read across

**42 statements · 18 roles · 7 lines of business.** Levers: Loss 7 · Expense 9 · Growth 7 · Control 19. Patterns most often reached for: Rules (20) · RAG (12) · Workflow (11) · DocAI (7) · ML (6) · Anomaly (4) · GenAI (4) · Graph (4).

| ID | Role | Line | The statement | First pattern | Rung | Taught in | Piloted | Full answer |
|---|---|---|---|---|:-:|---|:-:|:-:|
| [PS01](#ps01--ceo--cross-line) | CEO | Cross-line | Every competitor is announcing AI. What is our AI strategy, and where do we start? | Rules | 3 | [§02](./02-ai-product-strategy.md), [§46](./46-choosing-the-pattern.md), [§09](./09-ai-transformation.md), [§49](./49-what-insurers-have-actually-deployed.md), [§10](./10-ai-economics-value-realisation.md) | ● | ✔ |
| [PS02](#ps02--cfo--cross-line) | CFO | Cross-line | We have spent £1.8m on pilots. Where is the return? | Rules | 1 | [§10](./10-ai-economics-value-realisation.md), [§01](./01-insurance-economics.md), [§42](./42-the-data-flywheel.md), [§49](./49-what-insurers-have-actually-deployed.md) | ● | ◐ |
| [PS03](#ps03--claims-director--personal-lines) | Claims Director | Personal lines | Claims leakage is rising. Can AI cut it? | Rules | 3 | [§05](./05-process-decision-intelligence.md), [§27](./27-end-to-end-agentic-claims.md), [§49](./49-what-insurers-have-actually-deployed.md), [§04](./04-ai-evaluation-quality-assurance.md), [§16](./16-reference-sections.md) | ● | ✔ |
| [PS04](#ps04--cuo--specialty) | CUO | Specialty | Underwriters read 600 submissions a week and decline 70 percent. Fix it without losing quality. | DocAI | 3 | [§50](./50-specialty-submission-to-quote-end-to-end.md), [§33](./33-document-and-multimodal-ai.md), [§24](./24-rag-retrieval-product-design.md), [§49](./49-what-insurers-have-actually-deployed.md), [§46](./46-choosing-the-pattern.md) | ● | ✔ |
| [PS05](#ps05--claims-director--personal-lines) | Claims Director | Personal lines | Fraud is rising and our SIU is saturated. | Rules | 2 | [§35](./35-model-families.md), [§25](./25-the-ml-layer-under-the-product.md), [§47](./47-the-insurance-data-model.md), [§49](./49-what-insurers-have-actually-deployed.md), [§16](./16-reference-sections.md) | ● | ◐ |
| [PS06](#ps06--cro--cross-line) | CRO | Cross-line | The regulator is asking how we control AI. We have thirty pilots and no inventory. | Rules | 1 | [§36](./36-model-risk-management.md), [§19](./19-regulatory-requirements-by-region.md), [§26](./26-regulatory-requirements-apac.md), [§20](./20-tooling-and-the-steps-that-run-it.md), [§16](./16-reference-sections.md) | ● | ✔ |
| [PS07](#ps07--cio--cross-line) | CIO | Cross-line | Our claims system is fourteen years old with no API. Do we modernise first or put AI on top? | DocAI | 2 | [§13](./13-core-modernisation-platform-strategy.md), [§38](./38-reference-technology-architecture.md), [§40](./40-enterprise-deployment-constraints.md), [§29](./29-tools-mcp-integration-layer.md) | ● | ✔ |
| [PS08](#ps08--cdo--cross-line) | CDO | Cross-line | Our data is in silos. Do we need a knowledge graph before we can do AI? | Graph | 1 | [§47](./47-the-insurance-data-model.md), [§48](./48-ontology-knowledge-graphs-and-data-standards.md), [§23](./23-data-product-management.md), [§37](./37-ai-ready-data-pipelines.md) | ● | ◐ |
| [PS09](#ps09--chief-actuary--cross-line) | Chief Actuary | Cross-line | Can we use an LLM for reserving or pricing? | ML | 2 | [§25](./25-the-ml-layer-under-the-product.md), [§35](./35-model-families.md), [§19](./19-regulatory-requirements-by-region.md), [§36](./36-model-risk-management.md), [§51](./51-insurance-specific-models-build-adapt-or-buy.md) | ● | ◐ |
| [PS10](#ps10--cmo--personal-lines) | CMO | Personal lines | Customers lapse at renewal. Can AI retain them? | Causal | 3 | [§35](./35-model-families.md), [§10](./10-ai-economics-value-realisation.md), [§19](./19-regulatory-requirements-by-region.md), [§04](./04-ai-evaluation-quality-assurance.md) | ● | ◐ |
| [PS11](#ps11--ceo--cross-line) | CEO | Cross-line | Government wants a national AI push. Should we build our own insurance LLM? | GenAI | 2 | [§51](./51-insurance-specific-models-build-adapt-or-buy.md), [§19](./19-regulatory-requirements-by-region.md), [§35](./35-model-families.md), [§13](./13-core-modernisation-platform-strategy.md), [§49](./49-what-insurers-have-actually-deployed.md) | ● | ◐ |
| [PS12](#ps12--coo--life) | COO | Life | Life underwriting takes 21 days. Can we accelerate it? | ML | 3 | [§21](./21-life-health-economics.md), [§33](./33-document-and-multimodal-ai.md), [§19](./19-regulatory-requirements-by-region.md), [§49](./49-what-insurers-have-actually-deployed.md), [§16](./16-reference-sections.md) | ● | ◐ |
| [PS13](#ps13--ceo--cross-line) | CEO | Cross-line | Will AI replace our underwriters and claims handlers? | Workflow | 3 | [§10](./10-ai-economics-value-realisation.md), [§41](./41-operating-rhythm-and-sustainability.md), [§09](./09-ai-transformation.md), [§03](./03-trust-adoption-fear-barrier.md) |  | ✔ |
| [PS14](#ps14--chro--cross-line) | CHRO | Cross-line | How do we reskill claims handlers for an AI-assisted job? | Workflow | 1 | [§09](./09-ai-transformation.md), [§03](./03-trust-adoption-fear-barrier.md), [§41](./41-operating-rhythm-and-sustainability.md) |  | ✔ |
| [PS15](#ps15--cfo--cross-line) | CFO | Cross-line | Our AI bill is growing faster than usage. | Optimisation | 2 | [§10](./10-ai-economics-value-realisation.md), [§35](./35-model-families.md), [§44](./44-the-cxo-faq.md), [§22](./22-agentic-ai-product-management.md) |  | ✔ |
| [PS16](#ps16--cio--cross-line) | CIO | Cross-line | Which model or cloud vendor should we standardise on? | Workflow | 2 | [§13](./13-core-modernisation-platform-strategy.md), [§38](./38-reference-technology-architecture.md), [§40](./40-enterprise-deployment-constraints.md), [§20](./20-tooling-and-the-steps-that-run-it.md) |  | ✔ |
| [PS17](#ps17--cro--cross-line) | CRO | Cross-line | Are agents safe to connect to our systems? | Agent | 3 | [§22](./22-agentic-ai-product-management.md), [§29](./29-tools-mcp-integration-layer.md), [§16](./16-reference-sections.md), [§20](./20-tooling-and-the-steps-that-run-it.md) |  | ✔ |
| [PS18](#ps18--general-counsel--cross-line) | General Counsel | Cross-line | Who is liable if the AI is wrong? | Rules | 1 | [§13](./13-core-modernisation-platform-strategy.md), [§19](./19-regulatory-requirements-by-region.md), [§36](./36-model-risk-management.md), [§44](./44-the-cxo-faq.md) |  | ◐ |
| [PS19](#ps19--general-counsel--cross-line) | General Counsel | Cross-line | Do we have to tell customers they are talking to an AI? | RAG | 2 | [§19](./19-regulatory-requirements-by-region.md), [§34](./34-conversational-voice-cx-ai.md), [§44](./44-the-cxo-faq.md) |  | ✔ |
| [PS20](#ps20--coo--personal-lines) | COO | Personal lines | Our call centre is overwhelmed during a storm. Can AI absorb the surge? | RAG | 2 | [§34](./34-conversational-voice-cx-ai.md), [§27](./27-end-to-end-agentic-claims.md), [§40](./40-enterprise-deployment-constraints.md) |  | ✔ |
| [PS21](#ps21--claims-director--personal-lines) | Claims Director | Personal lines | Motor claims take eighteen days and customers complain. | Vision | 3 | [§05](./05-process-decision-intelligence.md), [§27](./27-end-to-end-agentic-claims.md), [§33](./33-document-and-multimodal-ai.md), [§49](./49-what-insurers-have-actually-deployed.md) |  | ✔ |
| [PS22](#ps22--claims-director--commercial) | Claims Director | Commercial | Bodily-injury claims settle late and high. Can we do better? | ML | 2 | [§27](./27-end-to-end-agentic-claims.md), [§25](./25-the-ml-layer-under-the-product.md), [§33](./33-document-and-multimodal-ai.md) |  | ◐ |
| [PS23](#ps23--cuo--commercial) | CUO | Commercial | Our appetite is applied inconsistently between underwriters. | Rules | 2 | [§24](./24-rag-retrieval-product-design.md), [§50](./50-specialty-submission-to-quote-end-to-end.md), [§03](./03-trust-adoption-fear-barrier.md), [§46](./46-choosing-the-pattern.md) |  | ✔ |
| [PS24](#ps24--cuo--commercial) | CUO | Commercial | We cannot see our accumulation by peril and location. | Graph | 2 | [§53](./53-reinsurance-and-ai.md), [§47](./47-the-insurance-data-model.md), [§48](./48-ontology-knowledge-graphs-and-data-standards.md), [§35](./35-model-families.md), [§39](./39-emerging-tech-and-sustainability.md) |  | ◐ |
| [PS25](#ps25--head-of-reinsurance--reinsurance) | Head of Reinsurance | Reinsurance | Reinsurance placement and bordereaux are manual and slow. | DocAI | 3 | [§53](./53-reinsurance-and-ai.md), [§54](./54-reinsurance-end-to-end.md), [§48](./48-ontology-knowledge-graphs-and-data-standards.md), [§50](./50-specialty-submission-to-quote-end-to-end.md), [§35](./35-model-families.md) |  | ✔ |
| [PS26](#ps26--chief-actuary--commercial) | Chief Actuary | Commercial | Loss ratio is drifting in one segment. Why? | Anomaly | 2 | [§25](./25-the-ml-layer-under-the-product.md), [§35](./35-model-families.md), [§04](./04-ai-evaluation-quality-assurance.md) |  | ✔ |
| [PS27](#ps27--cdo--cross-line) | CDO | Cross-line | The same customer exists in five systems. Can AI give us one view? | Identity resolution | 1 | [§47](./47-the-insurance-data-model.md), [§48](./48-ontology-knowledge-graphs-and-data-standards.md), [§23](./23-data-product-management.md), [§37](./37-ai-ready-data-pipelines.md) |  | ✔ |
| [PS28](#ps28--cdo--cross-line) | CDO | Cross-line | How do we know our data is ready for AI? | Rules | 1 | [§37](./37-ai-ready-data-pipelines.md), [§23](./23-data-product-management.md), [§47](./47-the-insurance-data-model.md) |  | ✔ |
| [PS29](#ps29--cto--cross-line) | CTO | Cross-line | How will we know if the vendor's model changed under us? | Rules | 2 | [§04](./04-ai-evaluation-quality-assurance.md), [§36](./36-model-risk-management.md), [§45](./45-the-end-to-end-build-pipeline.md), [§13](./13-core-modernisation-platform-strategy.md) |  | ✔ |
| [PS30](#ps30--cro--personal-lines) | CRO | Personal lines | Is our fraud model high-risk under the EU AI Act? | Anomaly | 2 | [§19](./19-regulatory-requirements-by-region.md), [§36](./36-model-risk-management.md), [§44](./44-the-cxo-faq.md) |  | ✔ |
| [PS31](#ps31--cmo--specialty) | CMO | Specialty | Brokers say we are slow to quote. | DocAI | 3 | [§50](./50-specialty-submission-to-quote-end-to-end.md), [§49](./49-what-insurers-have-actually-deployed.md), [§01](./01-insurance-economics.md) |  | ✔ |
| [PS32](#ps32--ceo--commercial) | CEO | Commercial | Can we write small-business risks digitally with AI underwriting? | ML | 3 | [§02](./02-ai-product-strategy.md), [§01](./01-insurance-economics.md), [§46](./46-choosing-the-pattern.md), [§21](./21-life-health-economics.md) |  | ◐ |
| [PS33](#ps33--chief-product-officer--cross-line) | Chief Product Officer | Cross-line | Should we launch an AI-native product? | Recommender | 3 | [§02](./02-ai-product-strategy.md), [§39](./39-emerging-tech-and-sustainability.md), [§08](./08-frontier-future-agenda.md), [§11](./11-ai-evolution-anticipation.md) |  | ◐ |
| [PS34](#ps34--ceo--cross-line) | CEO | Cross-line | Can we insure AI risk ourselves? | Rules | 2 | [§08](./08-frontier-future-agenda.md), [§07](./07-second-order-effects.md), [§39](./39-emerging-tech-and-sustainability.md), [§44](./44-the-cxo-faq.md) |  | ◐ |
| [PS35](#ps35--cfo--cross-line) | CFO | Cross-line | Should released capacity become headcount reduction or premium? | Rules | 2 | [§10](./10-ai-economics-value-realisation.md), [§50](./50-specialty-submission-to-quote-end-to-end.md), [§41](./41-operating-rhythm-and-sustainability.md) |  | ✔ |
| [PS36](#ps36--coo--life) | COO | Life | Death claims are slow and families complain. | DocAI | 3 | [§21](./21-life-health-economics.md), [§27](./27-end-to-end-agentic-claims.md), [§33](./33-document-and-multimodal-ai.md) |  | ◐ |
| [PS37](#ps37--ceo--health) | CEO | Health | Can AI help with prior authorisation without becoming a denial machine? | Rules | 2 | [§21](./21-life-health-economics.md), [§19](./19-regulatory-requirements-by-region.md), [§36](./36-model-risk-management.md) |  | ✔ |
| [PS38](#ps38--chief-compliance-officer--personal-lines) | Chief Compliance Officer | Personal lines | Consumer Duty and an AI chat on claims: what do we need? | RAG | 2 | [§19](./19-regulatory-requirements-by-region.md), [§34](./34-conversational-voice-cx-ai.md), [§27](./27-end-to-end-agentic-claims.md) |  | ✔ |
| [PS39](#ps39--ceo--life) | CEO | Life | Can AI improve persistency in a multilingual agent network? | Causal | 3 | [§26](./26-regulatory-requirements-apac.md), [§34](./34-conversational-voice-cx-ai.md), [§21](./21-life-health-economics.md) |  | ✔ |
| [PS40](#ps40--coo--personal-lines) | COO | Personal lines | CPS 230 and our AI vendors: what must we do? | Workflow | 2 | [§26](./26-regulatory-requirements-apac.md), [§13](./13-core-modernisation-platform-strategy.md), [§14](./14-ai-failure-exit-recovery.md) |  | ✔ |
| [PS41](#ps41--managing-director--specialty) | Managing Director | Specialty | How do we detect binder breaches across coverholders? | Rules | 2 | [§48](./48-ontology-knowledge-graphs-and-data-standards.md), [§50](./50-specialty-submission-to-quote-end-to-end.md), [§47](./47-the-insurance-data-model.md) |  | ✔ |
| [PS42](#ps42--board--cross-line) | Board | Cross-line | What would make us stop an AI programme? | Rules | 1 | [§14](./14-ai-failure-exit-recovery.md), [§09](./09-ai-transformation.md), [§10](./10-ai-economics-value-realisation.md), [§42](./42-the-data-flywheel.md) |  | ✔ |

*● = in the piloted set. ✔ = answered fully from the guide. ◐ = answered, with a named residual.*

---

## The twelve piloted statements, answered

### PS01 · CEO · Cross-line

> *“Every competitor is announcing AI. What is our AI strategy, and where do we start?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Not a use-case question yet. Size the three levers; score candidates on the Allocation Model; run the diagnostic card on the top three; refuse a platform-first answer. |
| **Pattern chain · highest rung** | Rules > Workflow > RAG · rung 3 |
| **The boundary** | Strategy proposes a ranked portfolio; the board allocates; each use case carries its own boundary and kill criterion. |
| **Evidence** | [Zurich](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) · [AIG](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) · [Travelers](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) |
| **KPI · lever** | Combined-ratio points by lever, after the four corrections · Control |
| **Controls** | Inventory and tier before the second pilot goes live |
| **Regulatory** | Inventory and tiering expectations; see sections 19 and 36 |

| Rank | Answer |
|:-:|---|
| **1** | A portfolio of three use cases scored on the Allocation Model, one per lever, with a 12-month plan, owners and kill criteria (Strongest) |
| **2** | Foundation first: data and governance programme before choosing use cases |
| **3** | Vendor-led pilots chosen by whoever pitched first |

**Taught in:** [§02](./02-ai-product-strategy.md), [§46](./46-choosing-the-pattern.md), [§09](./09-ai-transformation.md), [§49](./49-what-insurers-have-actually-deployed.md), [§10](./10-ai-economics-value-realisation.md). **Answered from the guide alone: yes.**

### PS02 · CFO · Cross-line

> *“We have spent £1.8m on pilots. Where is the return?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Ask for the holdout. Apply the four corrections to every claimed benefit. Separate capacity released from cash saved. Find the one use case with a measurable indemnity or conversion effect. |
| **Pattern chain · highest rung** | Rules · rung 1 |
| **The boundary** | AI proposes nothing here: the value claim is made by Finance, against a holdout, with a named benefit owner. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Net benefit per AI-assisted transaction; touch rate; benefit realised vs case · Control |
| **Controls** | Benefit register owned by Finance; no value claimed without a control group |
| **Regulatory** | None specific |

| Rank | Answer |
|:-:|---|
| **1** | Re-baseline: freeze scope, add a holdout to the best two pilots, report value per AI-assisted transaction (Strongest) |
| **2** | Stop-loss: close any pilot without a named benefit owner within 90 days |
| **3** | Defend the pilots as option value and report capacity released |

**Taught in:** [§10](./10-ai-economics-value-realisation.md), [§01](./01-insurance-economics.md), [§42](./42-the-data-flywheel.md), [§49](./49-what-insurers-have-actually-deployed.md). **Answered from the guide alone: partly.** *What is missing:* No insurer in section 49 discloses a holdout (finding 7), so the guide teaches the method but holds no external benchmark of realised return.

### PS03 · Claims Director · Personal lines

> *“Claims leakage is rising. Can AI cut it?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Decompose the leakage before naming a tool: ten buckets, two of them deterministic controls. Size each from a 200-claim senior re-read. |
| **Pattern chain · highest rung** | Rules > Anomaly > RAG · rung 3 |
| **The boundary** | The model flags and cites; the handler decides; payment limits and duplicate checks are code. |
| **Evidence** | [Allianz Nemo](./49-what-insurers-have-actually-deployed.md#494-claims-in-production) · [ICICI Lombard](./49-what-insurers-have-actually-deployed.md#494-claims-in-production) · UC1 (this repository) |
| **KPI · lever** | Indemnity per claim like-for-like against a holdout · Loss |
| **Controls** | Two-key release above the limit; idempotency; sampled re-read |
| **Regulatory** | Consumer Duty and fair claims handling (UK retail) |

| Rank | Answer |
|:-:|---|
| **1** | Fix the controls first (payment accuracy, authority), then aim a copilot at the largest measured bucket (Strongest) |
| **2** | Deploy a fraud model across every claim |
| **3** | Buy an end-to-end claims AI platform |

**Taught in:** [§05](./05-process-decision-intelligence.md), [§27](./27-end-to-end-agentic-claims.md), [§49](./49-what-insurers-have-actually-deployed.md), [§04](./04-ai-evaluation-quality-assurance.md), [§16](./16-reference-sections.md). **Answered from the guide alone: yes.**

### PS04 · CUO · Specialty

> *“Underwriters read 600 submissions a week and decline 70 percent. Fix it without losing quality.”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Where does reading time go (process mining)? What does a decline cost? Release capacity as an option, not a saving. |
| **Pattern chain · highest rung** | DocAI > Rules > RAG > GenAI · rung 3 |
| **The boundary** | Extract, rank and draft; never decline or bind; authority limits enforced in code. |
| **Evidence** | [AIG](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) · [Travelers](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) · [Hiscox](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) |
| **KPI · lever** | Hours per submission; quote hit ratio; capacity released as an option · Growth |
| **Controls** | Authority limits; citation verification; abstention rule |
| **Regulatory** | Delegated authority; EU Art. 50 only if customer-facing |

| Rank | Answer |
|:-:|---|
| **1** | Triage and extraction with ranking as order of attention, built as in section 50 (Strongest) |
| **2** | An underwriter copilot for question answering only |
| **3** | Autonomous quote and bind |

**Taught in:** [§50](./50-specialty-submission-to-quote-end-to-end.md), [§33](./33-document-and-multimodal-ai.md), [§24](./24-rag-retrieval-product-design.md), [§49](./49-what-insurers-have-actually-deployed.md), [§46](./46-choosing-the-pattern.md). **Answered from the guide alone: yes.**

### PS05 · Claims Director · Personal lines

> *“Fraud is rising and our SIU is saturated.”*

| | |
|---|---|
| **First moves** (the diagnostic card) | What is the SIU's real weekly capacity? Precision at that capacity beats AUC. Graph or anomaly before supervised ML if labels are thin. |
| **Pattern chain · highest rung** | Rules > Anomaly > Graph > ML · rung 2 |
| **The boundary** | The model ranks referrals; SIU investigates; no claim is denied on a score. |
| **Evidence** | [Ping An](./49-what-insurers-have-actually-deployed.md#494-claims-in-production) · [vendor cases](./49-what-insurers-have-actually-deployed.md#496-vendor-solutions-in-production--and-how-to-read-their-numbers) · UC3 (this repository) |
| **KPI · lever** | Confirmed fraud per referral; precision at SIU capacity; cost of false positives to honest customers · Loss |
| **Controls** | Referral review; adverse-outcome monitoring; deterministic sanctions screen |
| **Regulatory** | Fair treatment; profiling and data protection rules |

| Rank | Answer |
|:-:|---|
| **1** | Rules and network graph first, tuned to SIU capacity, then ML where labels allow (Strongest) |
| **2** | Buy a vendor scoring product and measure it on your own held-out cases |
| **3** | Build a deep model in-house |

**Taught in:** [§35](./35-model-families.md), [§25](./25-the-ml-layer-under-the-product.md), [§47](./47-the-insurance-data-model.md), [§49](./49-what-insurers-have-actually-deployed.md), [§16](./16-reference-sections.md). **Answered from the guide alone: partly.** *What is missing:* There is no dedicated fraud section: fraud is spread over sections 25, 35, 47 and UC3 (the asset index records it as a gap).

### PS06 · CRO · Cross-line

> *“The regulator is asking how we control AI. We have thirty pilots and no inventory.”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Inventory first, tier second, validate third. Tier by the nine-dimension matrix; read the controls in the eight layers. |
| **Pattern chain · highest rung** | Rules · rung 1 |
| **The boundary** | The second line sets the tier; the first line owns the evidence; nothing goes live untiered. |
| **Evidence** | [Zurich](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) |
| **KPI · lever** | Inventory coverage; Tier 1 validated; open findings; time since last rollback rehearsal · Control |
| **Controls** | Model inventory; Control Tower fields; independent validation for Tier 1 |
| **Regulatory** | Examiner expectations differ by jurisdiction; section 36.7.1 is dated |

| Rank | Answer |
|:-:|---|
| **1** | Inventory, tiering rule and Control Tower fields within 60 days, then validate Tier 1 (Strongest) |
| **2** | Freeze new pilots until the inventory exists |
| **3** | Buy a governance platform and populate it from forms |

**Taught in:** [§36](./36-model-risk-management.md), [§19](./19-regulatory-requirements-by-region.md), [§26](./26-regulatory-requirements-apac.md), [§20](./20-tooling-and-the-steps-that-run-it.md), [§16](./16-reference-sections.md). **Answered from the guide alone: yes.**

### PS07 · CIO · Cross-line

> *“Our claims system is fourteen years old with no API. Do we modernise first or put AI on top?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Which AI value needs the core to change, and which needs only its documents and data? Wrap and extract is usually available. |
| **Pattern chain · highest rung** | DocAI > Workflow · rung 2 |
| **The boundary** | AI reads and drafts at the edge; the core of record changes only through an API or a human. |
| **Evidence** | [Travelers](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) · [AIG](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) |
| **KPI · lever** | Value delivered per quarter independent of the core programme · Expense |
| **Controls** | Read-only data layer; no AI write path to the core |
| **Regulatory** | Operational resilience on critical systems |

| Rank | Answer |
|:-:|---|
| **1** | Wrap and extract: AI at the document edge on a read-only data layer; modernise on its own business case (Strongest) |
| **2** | Modernise the core first, then add AI |
| **3** | Replace the core with an AI-native platform |

**Taught in:** [§13](./13-core-modernisation-platform-strategy.md), [§38](./38-reference-technology-architecture.md), [§40](./40-enterprise-deployment-constraints.md), [§29](./29-tools-mcp-integration-layer.md). **Answered from the guide alone: yes.**

### PS08 · CDO · Cross-line

> *“Our data is in silos. Do we need a knowledge graph before we can do AI?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Which questions are relationship questions? A canonical model for one line usually comes before any graph. |
| **Pattern chain · highest rung** | Graph > RAG · rung 1 |
| **The boundary** | The ontology defines meaning; a model never redefines an entity. |
| **Evidence** | [AIG](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) |
| **KPI · lever** | Time to onboard a new use case; share of use cases on the canonical model · Control |
| **Controls** | Data contracts; entity-resolution quality gates |
| **Regulatory** | Data protection |

| Rank | Answer |
|:-:|---|
| **1** | Canonical model for one line, market standard mapped at the boundary, graph only where relationship queries justify it (Strongest) |
| **2** | An enterprise knowledge graph first |
| **3** | Federated per-use-case data marts |

**Taught in:** [§47](./47-the-insurance-data-model.md), [§48](./48-ontology-knowledge-graphs-and-data-standards.md), [§23](./23-data-product-management.md), [§37](./37-ai-ready-data-pipelines.md). **Answered from the guide alone: partly.** *What is missing:* The guide holds no cost benchmark for an ontology programme; section 48 gives the decision rule, not a price.

### PS09 · Chief Actuary · Cross-line

> *“Can we use an LLM for reserving or pricing?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Which part: the number, or the work around the number? Pricing and reserving are models with sign-off; the LLM is for the surrounding work. |
| **Pattern chain · highest rung** | ML > Time series · rung 2 |
| **The boundary** | The LLM may summarise, draft documentation and challenge; the rate and the reserve come from actuarial models and an accountable signature. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Reserve accuracy; time spent on documentation; challenge findings · Loss |
| **Controls** | Model validation; actuarial sign-off; rate-filing consistency |
| **Regulatory** | Price-optimisation limits; FCA price-walking ban; EU Annex III for life and health pricing |

| Rank | Answer |
|:-:|---|
| **1** | LLM around the model (data preparation, documentation, challenge) while GLM or GBM sets the number (Strongest) |
| **2** | LLM as a challenger to the reserving team, never the source |
| **3** | Let the LLM set the reserve or rate |

**Taught in:** [§25](./25-the-ml-layer-under-the-product.md), [§35](./35-model-families.md), [§19](./19-regulatory-requirements-by-region.md), [§36](./36-model-risk-management.md), [§51](./51-insurance-specific-models-build-adapt-or-buy.md). **Answered from the guide alone: partly.** *What is missing:* The ML families are taught, but there is no dedicated actuarial section and no insurer reserving case in section 49.

### PS10 · CMO · Personal lines

> *“Customers lapse at renewal. Can AI retain them?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Propensity is not uplift: who would stay because we acted? What does the offer cost net of margin? What does the price rule allow? |
| **Pattern chain · highest rung** | Causal > Recommender > Rules · rung 3 |
| **The boundary** | The model estimates who is persuadable; offers sit inside pricing rules and cannot discriminate. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Retention uplift against a holdout; margin net of discount · Growth |
| **Controls** | Pricing guardrails; holdout design; fairness test on offers |
| **Regulatory** | FCA price-walking ban (Jan 2022); Consumer Duty |

| Rank | Answer |
|:-:|---|
| **1** | Uplift model with a randomised holdout and pricing guardrails (Strongest) |
| **2** | Lapse-propensity scoring and call the top decile |
| **3** | Blanket renewal discount |

**Taught in:** [§35](./35-model-families.md), [§10](./10-ai-economics-value-realisation.md), [§19](./19-regulatory-requirements-by-region.md), [§04](./04-ai-evaluation-quality-assurance.md). **Answered from the guide alone: partly.** *What is missing:* No insurer retention case appears in section 49; the claim rests on method, not on a deployment.

### PS11 · CEO · Cross-line

> *“Government wants a national AI push. Should we build our own insurance LLM?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Which task, at what volume, with what data you are allowed to train on? Walk the ladder from prompted to from-scratch and stop at the first rung that works. |
| **Pattern chain · highest rung** | GenAI > RAG · rung 2 |
| **The boundary** | The model produces language; coverage and payment remain rules and named humans. |
| **Evidence** | [Travelers](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) · [vendor cases](./49-what-insurers-have-actually-deployed.md#496-vendor-solutions-in-production--and-how-to-read-their-numbers) |
| **KPI · lever** | Cost per task against the general-model baseline; accuracy gain on your own gold set · Control |
| **Controls** | Training data rights; version pinning; exit plan |
| **Regulatory** | Saudi IA and HUMAIN arrangement; data-residency rules; China NFRA note |

| Rank | Answer |
|:-:|---|
| **1** | Adapt: prompted and retrieval-grounded frontier model with the context built in-house (Strongest) |
| **2** | Fine-tune a small open model for one bounded, high-volume task |
| **3** | Pretrain a model from scratch |

**Taught in:** [§51](./51-insurance-specific-models-build-adapt-or-buy.md), [§19](./19-regulatory-requirements-by-region.md), [§35](./35-model-families.md), [§13](./13-core-modernisation-platform-strategy.md), [§49](./49-what-insurers-have-actually-deployed.md). **Answered from the guide alone: partly.** *What is missing:* Gulf case evidence is thin (section 49.5), and the guide cannot verify the regional ecosystem facts to grade A.

### PS12 · COO · Life

> *“Life underwriting takes 21 days. Can we accelerate it?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Which risk band can be accepted without full evidence? Which documents slow it? Mortality experience takes years to show. |
| **Pattern chain · highest rung** | ML > Rules > GenAI · rung 3 |
| **The boundary** | The model accepts or refers, never declines; medical judgement stays with an underwriter. |
| **Evidence** | [Aviva](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) |
| **KPI · lever** | Turnaround time; accept-rate by risk band; early mortality experience · Expense |
| **Controls** | Accept-or-refer threshold; calibration at the threshold; fairness review |
| **Regulatory** | Health data is special-category; EU Annex III for life and health pricing |

| Rank | Answer |
|:-:|---|
| **1** | GenAI summariser for medical reports with a human decision, plus accept-or-refer rules on the lowest-risk band (Strongest) |
| **2** | Full accelerated underwriting from questionnaire and external data |
| **3** | Add underwriters |

**Taught in:** [§21](./21-life-health-economics.md), [§33](./33-document-and-multimodal-ai.md), [§19](./19-regulatory-requirements-by-region.md), [§49](./49-what-insurers-have-actually-deployed.md), [§16](./16-reference-sections.md). **Answered from the guide alone: partly.** *What is missing:* The mortality-experience window is longer than any pilot (section 21.5); the guide cannot supply an external benchmark.

---

## The further thirty

### PS13 · CEO · Cross-line

> *“Will AI replace our underwriters and claims handlers?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Replace rework or decisions? Who owns the capacity released, and what is the decision about it? |
| **Pattern chain · highest rung** | Workflow · rung 3 |
| **The boundary** | AI absorbs work; it never absorbs a control or an authority. |
| **Evidence** | [Aviva](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) · [Allianz Nemo](./49-what-insurers-have-actually-deployed.md#494-claims-in-production) |
| **KPI · lever** | Capacity released and what it was spent on · Expense |
| **Controls** | Named owner of every released hour |
| **Regulatory** | Employment consultation rules where applicable |

| Rank | Answer |
|:-:|---|
| **1** | Redeploy deliberately: state the capacity decision before the build (Strongest) |
| **2** | Freeze headcount for 12 months |
| **3** | Declare savings in the case and take them |

**Taught in:** [§10](./10-ai-economics-value-realisation.md), [§41](./41-operating-rhythm-and-sustainability.md), [§09](./09-ai-transformation.md), [§03](./03-trust-adoption-fear-barrier.md). **Answered from the guide alone: yes.**

### PS14 · CHRO · Cross-line

> *“How do we reskill claims handlers for an AI-assisted job?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Which tasks go away, which change, which are new (review, exception handling, labelling)? |
| **Pattern chain · highest rung** | Workflow · rung 1 |
| **The boundary** | AI changes the task mix; the role keeps the accountability. |
| **Evidence** | [Allianz Nemo](./49-what-insurers-have-actually-deployed.md#494-claims-in-production) |
| **KPI · lever** | Override quality; handler time on judgement work · Control |
| **Controls** | Training before launch; override log read weekly |
| **Regulatory** | Employment and works-council rules where applicable |

| Rank | Answer |
|:-:|---|
| **1** | Role redesign before tooling, with exceptions and review as a paid skill (Strongest) |
| **2** | Generic AI literacy course |
| **3** | Hire new talent and let attrition do the rest |

**Taught in:** [§09](./09-ai-transformation.md), [§03](./03-trust-adoption-fear-barrier.md), [§41](./41-operating-rhythm-and-sustainability.md). **Answered from the guide alone: yes.**

### PS15 · CFO · Cross-line

> *“Our AI bill is growing faster than usage.”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Which tier are we buying for which task? Cost per correct case, not per token. Routing and caching before negotiation. |
| **Pattern chain · highest rung** | Optimisation > GenAI · rung 2 |
| **The boundary** | Routing rules decide which model handles which case; humans set the quality floor. |
| **Evidence** | [vendor cases](./49-what-insurers-have-actually-deployed.md#496-vendor-solutions-in-production--and-how-to-read-their-numbers) |
| **KPI · lever** | Cost per correct case; share on the cheapest adequate tier · Expense |
| **Controls** | Budget and step limits per agent run |
| **Regulatory** | None specific |

| Rank | Answer |
|:-:|---|
| **1** | Route by difficulty, cache, and test the cheaper tier first (Strongest) |
| **2** | Renegotiate volume pricing |
| **3** | Cap usage |

**Taught in:** [§10](./10-ai-economics-value-realisation.md), [§35](./35-model-families.md), [§44](./44-the-cxo-faq.md), [§22](./22-agentic-ai-product-management.md). **Answered from the guide alone: yes.**

### PS16 · CIO · Cross-line

> *“Which model or cloud vendor should we standardise on?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Standardise the interface and the evaluation, not the vendor. What would exit take? |
| **Pattern chain · highest rung** | Workflow · rung 2 |
| **The boundary** | The architecture, gold set and gateway belong to the insurer; the engine is replaceable. |
| **Evidence** | [Travelers](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) · [vendor cases](./49-what-insurers-have-actually-deployed.md#496-vendor-solutions-in-production--and-how-to-read-their-numbers) |
| **KPI · lever** | Time to switch a model; evaluation parity across vendors · Control |
| **Controls** | Model gateway; pinned versions; export test |
| **Regulatory** | Outsourcing and operational-resilience rules |

| Rank | Answer |
|:-:|---|
| **1** | Two engines behind one gateway, with the gold set as the switching test (Strongest) |
| **2** | Single strategic vendor with a rehearsed exit |
| **3** | Best-of-breed per team |

**Taught in:** [§13](./13-core-modernisation-platform-strategy.md), [§38](./38-reference-technology-architecture.md), [§40](./40-enterprise-deployment-constraints.md), [§20](./20-tooling-and-the-steps-that-run-it.md). **Answered from the guide alone: yes.**

### PS17 · CRO · Cross-line

> *“Are agents safe to connect to our systems?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Does the agent hold private data, read untrusted content and act outwards? Remove one of the three. |
| **Pattern chain · highest rung** | Agent · rung 3 |
| **The boundary** | An agent chooses its path, never its powers; transactions sit behind a gate it cannot satisfy. |
| **Evidence** | [Allianz Nemo](./49-what-insurers-have-actually-deployed.md#494-claims-in-production) |
| **KPI · lever** | Tool-call success; gate bypass attempts; incidents · Control |
| **Controls** | Tool classes READ, WRITE, TRANSACT; per-call authority check |
| **Regulatory** | Operational risk; model risk |

| Rank | Answer |
|:-:|---|
| **1** | Hold at most two of the three, and put a human or code gate before any TRANSACT (Strongest) |
| **2** | Read-only agents first |
| **3** | Wait for the market to settle |

**Taught in:** [§22](./22-agentic-ai-product-management.md), [§29](./29-tools-mcp-integration-layer.md), [§16](./16-reference-sections.md), [§20](./20-tooling-and-the-steps-that-run-it.md). **Answered from the guide alone: yes.**

### PS18 · General Counsel · Cross-line

> *“Who is liable if the AI is wrong?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | The insurer, always. What does the vendor contract move, and what does cover exclude? |
| **Pattern chain · highest rung** | Rules · rung 1 |
| **The boundary** | Accountability is never delegated to a model or a vendor. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Contract clauses tested; incidents attributed · Control |
| **Controls** | Indemnity clauses; sub-processor notice; liability cover review |
| **Regulatory** | Generative-AI exclusions in liability forms |

| Rank | Answer |
|:-:|---|
| **1** | Contract and cover review before go-live, accountability stated per use case (Strongest) |
| **2** | Rely on vendor indemnity |
| **3** | Self-insure the risk |

**Taught in:** [§13](./13-core-modernisation-platform-strategy.md), [§19](./19-regulatory-requirements-by-region.md), [§36](./36-model-risk-management.md), [§44](./44-the-cxo-faq.md). **Answered from the guide alone: partly.** *What is missing:* Case law and policy-form wording change quickly; the guide records positions, not legal advice.

### PS19 · General Counsel · Cross-line

> *“Do we have to tell customers they are talking to an AI?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Which jurisdictions? Is the interaction obvious? Is the voice human-sounding? |
| **Pattern chain · highest rung** | RAG > Workflow · rung 2 |
| **The boundary** | The channel discloses; the model does not decide whether to. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Disclosure present on 100 percent of automated interactions · Control |
| **Controls** | Disclosure test in CI |
| **Regulatory** | EU Art. 50 from August 2026; local conduct rules |

| Rank | Answer |
|:-:|---|
| **1** | Disclose by default in every channel (Strongest) |
| **2** | Disclose only where required |
| **3** | Rely on obviousness |

**Taught in:** [§19](./19-regulatory-requirements-by-region.md), [§34](./34-conversational-voice-cx-ai.md), [§44](./44-the-cxo-faq.md). **Answered from the guide alone: yes.**

### PS20 · COO · Personal lines

> *“Our call centre is overwhelmed during a storm. Can AI absorb the surge?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | What can be answered, what must be collected, what must reach a person? Autonomy should fall in a surge, not rise. |
| **Pattern chain · highest rung** | RAG > Workflow · rung 2 |
| **The boundary** | The agent explains and collects; it never commits or promises cover. |
| **Evidence** | UC1 (this repository) |
| **KPI · lever** | Containment rate with satisfaction held; time to first contact · Expense |
| **Controls** | Escalation rules; vulnerable-customer routing |
| **Regulatory** | Consumer Duty; vulnerable customers |

| Rank | Answer |
|:-:|---|
| **1** | FNOL collection and status answers with scripted escalation (Strongest) |
| **2** | Overflow to an outsourced centre |
| **3** | Autonomous settlement during the event |

**Taught in:** [§34](./34-conversational-voice-cx-ai.md), [§27](./27-end-to-end-agentic-claims.md), [§40](./40-enterprise-deployment-constraints.md). **Answered from the guide alone: yes.**

### PS21 · Claims Director · Personal lines

> *“Motor claims take eighteen days and customers complain.”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Where does the time go (process mining)? Waiting is usually the cost, not handling. |
| **Pattern chain · highest rung** | Vision > DocAI > Workflow · rung 3 |
| **The boundary** | Estimates and extracts; a person or a rule decides within authority. |
| **Evidence** | [Travelers](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) · [Tokio Marine UAE](./49-what-insurers-have-actually-deployed.md#494-claims-in-production) · UC1 (this repository) |
| **KPI · lever** | Cycle time; reopen rate; customer effort · Expense |
| **Controls** | Authority limits; sampled re-read |
| **Regulatory** | Consumer Duty |

| Rank | Answer |
|:-:|---|
| **1** | Mine the process, then remove the longest wait with the cheapest tool (Strongest) |
| **2** | Computer-vision estimating at FNOL |
| **3** | Full automation of the low-value tier |

**Taught in:** [§05](./05-process-decision-intelligence.md), [§27](./27-end-to-end-agentic-claims.md), [§33](./33-document-and-multimodal-ai.md), [§49](./49-what-insurers-have-actually-deployed.md). **Answered from the guide alone: yes.**

### PS22 · Claims Director · Commercial

> *“Bodily-injury claims settle late and high. Can we do better?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Which decision matters: reserve, early settlement, or representation? Long tail, thin labels. |
| **Pattern chain · highest rung** | ML > RAG · rung 2 |
| **The boundary** | The model prioritises and summarises; the adjuster values and settles. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Settled amount delta against a holdout; days to settlement · Loss |
| **Controls** | Reserve review; no autonomous settlement |
| **Regulatory** | Fair claims handling |

| Rank | Answer |
|:-:|---|
| **1** | Early triage and file summarisation with the adjuster on every number (Strongest) |
| **2** | Severity model as a second opinion |
| **3** | Autonomous negotiation |

**Taught in:** [§27](./27-end-to-end-agentic-claims.md), [§25](./25-the-ml-layer-under-the-product.md), [§33](./33-document-and-multimodal-ai.md). **Answered from the guide alone: partly.** *What is missing:* No bodily-injury deployment appears in section 49; the answer rests on the claims method.

### PS23 · CUO · Commercial

> *“Our appetite is applied inconsistently between underwriters.”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Is appetite written down? Written rules go in code; unwritten ones need a conversation first. |
| **Pattern chain · highest rung** | Rules > RAG · rung 2 |
| **The boundary** | Rules screen; retrieval answers with citation; the underwriter decides. |
| **Evidence** | [AIG](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) · [Hiscox](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) |
| **KPI · lever** | Referral rate consistency across underwriters; out-of-appetite quotes · Loss |
| **Controls** | Versioned appetite; citation check |
| **Regulatory** | None specific |

| Rank | Answer |
|:-:|---|
| **1** | Codify the written rules, retrieve the rest with citations (Strongest) |
| **2** | Underwriter training and peer review |
| **3** | Model learns appetite from history |

**Taught in:** [§24](./24-rag-retrieval-product-design.md), [§50](./50-specialty-submission-to-quote-end-to-end.md), [§03](./03-trust-adoption-fear-barrier.md), [§46](./46-choosing-the-pattern.md). **Answered from the guide alone: yes.**

### PS24 · CUO · Commercial

> *“We cannot see our accumulation by peril and location.”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Is the problem data (locations, geocodes) or models? Accumulation is arithmetic on clean exposure. |
| **Pattern chain · highest rung** | Graph > Optimisation · rung 2 |
| **The boundary** | The model cleans and links exposure; accumulation limits are code. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Share of exposure geocoded; limit breaches caught · Loss |
| **Controls** | Accumulation limits in code; data-quality gates |
| **Regulatory** | Capital and reinsurance reporting |

| Rank | Answer |
|:-:|---|
| **1** | Fix exposure data and entity resolution first, then run accumulation as rules (Strongest) |
| **2** | Vendor catastrophe platform |
| **3** | Ad-hoc spreadsheets |

**Taught in:** [§53](./53-reinsurance-and-ai.md), [§47](./47-the-insurance-data-model.md), [§48](./48-ontology-knowledge-graphs-and-data-standards.md), [§35](./35-model-families.md), [§39](./39-emerging-tech-and-sustainability.md). **Answered from the guide alone: partly.** *What is missing:* Accumulation is now taught (section 53.5), but the evidence that AI improves catastrophe modelling is vendor- or modeller-reported only; no validated result is in section 49.

### PS25 · Head of Reinsurance · Reinsurance

> *“Reinsurance placement and bordereaux are manual and slow.”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Which step: submission build, quote comparison, bordereau reconciliation? The standards exist; use them at the boundary. |
| **Pattern chain · highest rung** | DocAI > Optimisation · rung 3 |
| **The boundary** | Models read, reconcile and propose allocation; treaty terms and signing stay human and rule-based. |
| **Evidence** | UC5 (this repository) |
| **KPI · lever** | Cycle time; reconciliation breaks found · Expense |
| **Controls** | Treaty limits in code; sign-off |
| **Regulatory** | Reinsurance reporting standards |

| Rank | Answer |
|:-:|---|
| **1** | Reconciliation and breach detection first (UC5 pattern) (Strongest) |
| **2** | Placement-submission assembly |
| **3** | Optimisation of the whole programme |

**Taught in:** [§53](./53-reinsurance-and-ai.md), [§54](./54-reinsurance-end-to-end.md), [§48](./48-ontology-knowledge-graphs-and-data-standards.md), [§50](./50-specialty-submission-to-quote-end-to-end.md), [§35](./35-model-families.md). **Answered from the guide alone: yes.**

### PS26 · Chief Actuary · Commercial

> *“Loss ratio is drifting in one segment. Why?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Mix, frequency, severity, or data? Decompose before modelling. Causal methods only with an identification strategy. |
| **Pattern chain · highest rung** | Anomaly > Causal · rung 2 |
| **The boundary** | Models surface candidates; actuaries conclude. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Time to root cause; share of drift explained · Loss |
| **Controls** | Peer review; change log |
| **Regulatory** | None specific |

| Rank | Answer |
|:-:|---|
| **1** | Decompose by mix, frequency and severity first, then anomaly search (Strongest) |
| **2** | Causal analysis of a rule change |
| **3** | Generative narrative from dashboards |

**Taught in:** [§25](./25-the-ml-layer-under-the-product.md), [§35](./35-model-families.md), [§04](./04-ai-evaluation-quality-assurance.md). **Answered from the guide alone: yes.**

### PS27 · CDO · Cross-line

> *“The same customer exists in five systems. Can AI give us one view?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Is the need a golden record or a resolved view for a use case? Identity resolution carries error rates that matter. |
| **Pattern chain · highest rung** | Identity resolution > Graph · rung 1 |
| **The boundary** | Matching proposes; thresholds and merges are governed by rules and a named steward. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Match precision and recall; false-merge rate · Control |
| **Controls** | Merge audit trail; unmerge path |
| **Regulatory** | Data protection; purpose limitation |

| Rank | Answer |
|:-:|---|
| **1** | Resolve for one use case with measured precision before enterprise MDM (Strongest) |
| **2** | Master data programme |
| **3** | Probabilistic matching without review |

**Taught in:** [§47](./47-the-insurance-data-model.md), [§48](./48-ontology-knowledge-graphs-and-data-standards.md), [§23](./23-data-product-management.md), [§37](./37-ai-ready-data-pipelines.md). **Answered from the guide alone: yes.**

### PS28 · CDO · Cross-line

> *“How do we know our data is ready for AI?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Ready for which use case? Six quality dimensions, not one score. |
| **Pattern chain · highest rung** | Rules · rung 1 |
| **The boundary** | Readiness is measured by checks, not asserted. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Fitness checks passed per use case · Control |
| **Controls** | Data contracts; lineage; rights |
| **Regulatory** | Data protection |

| Rank | Answer |
|:-:|---|
| **1** | Per-use-case readiness check on the six dimensions (Strongest) |
| **2** | Enterprise data-quality score |
| **3** | Declare readiness from a survey |

**Taught in:** [§37](./37-ai-ready-data-pipelines.md), [§23](./23-data-product-management.md), [§47](./47-the-insurance-data-model.md). **Answered from the guide alone: yes.**

### PS29 · CTO · Cross-line

> *“How will we know if the vendor's model changed under us?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Is the version pinned? Is the gold set re-run on every provider change? |
| **Pattern chain · highest rung** | Rules · rung 2 |
| **The boundary** | Version pinning and regression gates decide what ships. |
| **Evidence** | [vendor cases](./49-what-insurers-have-actually-deployed.md#496-vendor-solutions-in-production--and-how-to-read-their-numbers) |
| **KPI · lever** | Regression pass rate on provider change; time to detect · Control |
| **Controls** | Pinned versions; gold-set regression in CI |
| **Regulatory** | Third-party risk |

| Rank | Answer |
|:-:|---|
| **1** | Pin versions and rerun the gold set on every change notice (Strongest) |
| **2** | Contractual change notice only |
| **3** | Trust the vendor |

**Taught in:** [§04](./04-ai-evaluation-quality-assurance.md), [§36](./36-model-risk-management.md), [§45](./45-the-end-to-end-build-pipeline.md), [§13](./13-core-modernisation-platform-strategy.md). **Answered from the guide alone: yes.**

### PS30 · CRO · Personal lines

> *“Is our fraud model high-risk under the EU AI Act?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Which use: pricing, underwriting, or detection? Annex III covers risk assessment and pricing for life and health; classification is a decision, not an assumption. |
| **Pattern chain · highest rung** | Anomaly > ML · rung 2 |
| **The boundary** | A system never decides its own regulatory status. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Classification record per system · Control |
| **Controls** | Classification review by second line |
| **Regulatory** | EU AI Act Annex III; dates moved in 2026 |

| Rank | Answer |
|:-:|---|
| **1** | Classify on the use, record the reasoning, review annually (Strongest) |
| **2** | Treat everything as high-risk |
| **3** | Assume out of scope |

**Taught in:** [§19](./19-regulatory-requirements-by-region.md), [§36](./36-model-risk-management.md), [§44](./44-the-cxo-faq.md). **Answered from the guide alone: yes.**

### PS31 · CMO · Specialty

> *“Brokers say we are slow to quote.”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Where is the delay: intake, referral, pricing, or approval? |
| **Pattern chain · highest rung** | DocAI > Workflow · rung 3 |
| **The boundary** | Intake and chase are automated; the quote remains the underwriter's. |
| **Evidence** | [Travelers](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) · [Hiscox](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) |
| **KPI · lever** | Time to first response; quote turnaround · Growth |
| **Controls** | Completeness check; chase approval |
| **Regulatory** | Delegated authority |

| Rank | Answer |
|:-:|---|
| **1** | Automate intake and completeness before pricing (Strongest) |
| **2** | Broker portal improvements |
| **3** | More underwriters |

**Taught in:** [§50](./50-specialty-submission-to-quote-end-to-end.md), [§49](./49-what-insurers-have-actually-deployed.md), [§01](./01-insurance-economics.md). **Answered from the guide alone: yes.**

### PS32 · CEO · Commercial

> *“Can we write small-business risks digitally with AI underwriting?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Is the economics a premium floor problem? Which data replaces a questionnaire? |
| **Pattern chain · highest rung** | ML > Rules · rung 3 |
| **The boundary** | Rules accept within appetite; the model refers the rest. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Expense ratio on the digital book; loss ratio vs broker book · Growth |
| **Controls** | Appetite rules; referral thresholds; monitoring |
| **Regulatory** | Conduct rules |

| Rank | Answer |
|:-:|---|
| **1** | Straight-through accept for a narrow class, refer everything else (Strongest) |
| **2** | Broker-assisted digital quotes |
| **3** | Fully automated across the SME range |

**Taught in:** [§02](./02-ai-product-strategy.md), [§01](./01-insurance-economics.md), [§46](./46-choosing-the-pattern.md), [§21](./21-life-health-economics.md). **Answered from the guide alone: partly.** *What is missing:* No SME digital-underwriting case appears in section 49.

### PS33 · Chief Product Officer · Cross-line

> *“Should we launch an AI-native product?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | What customer outcome changes? Is it pricing, prevention, or distribution? |
| **Pattern chain · highest rung** | Recommender > Rules · rung 3 |
| **The boundary** | Product terms and prices are filed; models inform, rules bind. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Customer outcome measured; loss ratio of the product · Growth |
| **Controls** | Product governance; filing |
| **Regulatory** | Product approval and conduct rules |

| Rank | Answer |
|:-:|---|
| **1** | Test one narrow product with a controlled launch (Strongest) |
| **2** | Embed in a partner's flow |
| **3** | Launch broadly |

**Taught in:** [§02](./02-ai-product-strategy.md), [§39](./39-emerging-tech-and-sustainability.md), [§08](./08-frontier-future-agenda.md), [§11](./11-ai-evolution-anticipation.md). **Answered from the guide alone: partly.** *What is missing:* The guide has positions and a watch list, not a case of an AI-native product in market.

### PS34 · CEO · Cross-line

> *“Can we insure AI risk ourselves?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | What loss is being insured? Silent AI exposure first, affirmative cover second. |
| **Pattern chain · highest rung** | Rules · rung 2 |
| **The boundary** | Underwriting decisions stay human; exclusions and wordings are drafted by specialists. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Silent-exposure inventory; affirmative limit offered · Growth |
| **Controls** | Wording review; aggregation limits |
| **Regulatory** | Product regulation |

| Rank | Answer |
|:-:|---|
| **1** | Inventory silent AI exposure in existing lines first (Strongest) |
| **2** | Affirmative cover with low limits |
| **3** | Wait for the market |

**Taught in:** [§08](./08-frontier-future-agenda.md), [§07](./07-second-order-effects.md), [§39](./39-emerging-tech-and-sustainability.md), [§44](./44-the-cxo-faq.md). **Answered from the guide alone: partly.** *What is missing:* Section 8 gives the Risk and Insurability Framework; no insurer case of affirmative AI cover is verified.

### PS35 · CFO · Cross-line

> *“Should released capacity become headcount reduction or premium?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Is demand available? What is the break-even loss ratio? |
| **Pattern chain · highest rung** | Rules · rung 2 |
| **The boundary** | Finance decides; AI never claims the saving. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Premium written on released capacity at target loss ratio · Expense |
| **Controls** | Capacity ledger; holdout |
| **Regulatory** | None specific |

| Rank | Answer |
|:-:|---|
| **1** | Treat capacity as an option: deploy to growth with a break-even test (Strongest) |
| **2** | Take headcount savings |
| **3** | Hold as slack |

**Taught in:** [§10](./10-ai-economics-value-realisation.md), [§50](./50-specialty-submission-to-quote-end-to-end.md), [§41](./41-operating-rhythm-and-sustainability.md). **Answered from the guide alone: yes.**

### PS36 · COO · Life

> *“Death claims are slow and families complain.”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Where does time go: documents, verification, or authorisation? |
| **Pattern chain · highest rung** | DocAI > Rules · rung 3 |
| **The boundary** | Extract and verify; approve within authority. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Days to payment; complaints · Expense |
| **Controls** | Authority limits; sensitive-case routing |
| **Regulatory** | Fair treatment; bereaved customers |

| Rank | Answer |
|:-:|---|
| **1** | Remove document chase and verification waits (Strongest) |
| **2** | Dedicated bereavement team with tooling |
| **3** | Full automation of simple claims |

**Taught in:** [§21](./21-life-health-economics.md), [§27](./27-end-to-end-agentic-claims.md), [§33](./33-document-and-multimodal-ai.md). **Answered from the guide alone: partly.** *What is missing:* No life-claims deployment is verified in section 49.

### PS37 · CEO · Health

> *“Can AI help with prior authorisation without becoming a denial machine?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Who is entitled to a reason? What rules govern coverage decisions by AI in US health? |
| **Pattern chain · highest rung** | Rules > RAG · rung 2 |
| **The boundary** | AI may approve and route; denials are made by clinicians. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Time to decision; overturn rate on appeal · Control |
| **Controls** | Clinician on every adverse decision |
| **Regulatory** | US health rules on AI in coverage decisions (section 21.4.1) |

| Rank | Answer |
|:-:|---|
| **1** | Approve-and-route automation with clinician review of every adverse decision (Strongest) |
| **2** | Decision-support for clinicians only |
| **3** | Automated denials |

**Taught in:** [§21](./21-life-health-economics.md), [§19](./19-regulatory-requirements-by-region.md), [§36](./36-model-risk-management.md). **Answered from the guide alone: yes.**

### PS38 · Chief Compliance Officer · Personal lines

> *“Consumer Duty and an AI chat on claims: what do we need?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | What outcomes must be evidenced? Vulnerable customers, understanding, fair value. |
| **Pattern chain · highest rung** | RAG > Workflow · rung 2 |
| **The boundary** | The chat explains and never commits. |
| **Evidence** | UC1 (this repository) |
| **KPI · lever** | Customer-understanding tests; vulnerable-customer handling · Control |
| **Controls** | Monitoring; escalation to a person |
| **Regulatory** | Consumer Duty |

| Rank | Answer |
|:-:|---|
| **1** | Outcome testing with vulnerable-customer routing (Strongest) |
| **2** | Restrict to status questions |
| **3** | No chat |

**Taught in:** [§19](./19-regulatory-requirements-by-region.md), [§34](./34-conversational-voice-cx-ai.md), [§27](./27-end-to-end-agentic-claims.md). **Answered from the guide alone: yes.**

### PS39 · CEO · Life

> *“Can AI improve persistency in a multilingual agent network?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Which moment predicts lapse? Sales incentive can work against persistency. |
| **Pattern chain · highest rung** | Causal > RAG · rung 3 |
| **The boundary** | Suitability and illustrations are deterministic; the assistant explains. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Persistency against holdout over a long window · Growth |
| **Controls** | Suitability controls; language accuracy floors |
| **Regulatory** | IRDAI conduct and sales rules |

| Rank | Answer |
|:-:|---|
| **1** | Assistant for explanation plus a persistency nudge tested on a holdout (Strongest) |
| **2** | Agent-incentive redesign |
| **3** | Sales conversion assistant |

**Taught in:** [§26](./26-regulatory-requirements-apac.md), [§34](./34-conversational-voice-cx-ai.md), [§21](./21-life-health-economics.md). **Answered from the guide alone: yes.**

### PS40 · COO · Personal lines

> *“CPS 230 and our AI vendors: what must we do?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | What are critical operations and tolerance levels? Vendor register and exit. |
| **Pattern chain · highest rung** | Workflow · rung 2 |
| **The boundary** | Operational resilience is evidenced by tests. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Tolerance levels defined; exit tested · Control |
| **Controls** | Service-provider register; rehearsed fallback |
| **Regulatory** | APRA CPS 230 |

| Rank | Answer |
|:-:|---|
| **1** | Map the vendor chain to critical operations and rehearse fallback (Strongest) |
| **2** | Restrict vendors to non-critical processes |
| **3** | Contractual assurance only |

**Taught in:** [§26](./26-regulatory-requirements-apac.md), [§13](./13-core-modernisation-platform-strategy.md), [§14](./14-ai-failure-exit-recovery.md). **Answered from the guide alone: yes.**

### PS41 · Managing Director · Specialty

> *“How do we detect binder breaches across coverholders?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Standard at the boundary; rules for breaches; model only for free text. |
| **Pattern chain · highest rung** | Rules > DocAI · rung 2 |
| **The boundary** | Breach logic is deterministic; humans sign the exceptions. |
| **Evidence** | UC5 (this repository) |
| **KPI · lever** | Breaches detected; false positives; time to detect · Control |
| **Controls** | Negative-control file; mapping tests |
| **Regulatory** | Coverholder reporting standards |

| Rank | Answer |
|:-:|---|
| **1** | Adopt the standard at the boundary, rules for breaches, model for free text (Strongest) |
| **2** | Template enforcement at coverholders |
| **3** | Manual sampling |

**Taught in:** [§48](./48-ontology-knowledge-graphs-and-data-standards.md), [§50](./50-specialty-submission-to-quote-end-to-end.md), [§47](./47-the-insurance-data-model.md). **Answered from the guide alone: yes.**

### PS42 · Board · Cross-line

> *“What would make us stop an AI programme?”*

| | |
|---|---|
| **First moves** (the diagnostic card) | Kill criteria stated in advance; evidence of value; incident record. |
| **Pattern chain · highest rung** | Rules · rung 1 |
| **The boundary** | The board decides; evidence is produced by the second line. |
| **Evidence** | *no insurer case* |
| **KPI · lever** | Kill criteria hit; value realised vs case · Control |
| **Controls** | Quarterly review; Control Tower |
| **Regulatory** | Board oversight expectations |

| Rank | Answer |
|:-:|---|
| **1** | Pre-agreed kill criteria per use case and a portfolio review (Strongest) |
| **2** | Annual review only |
| **3** | Sponsor discretion |

**Taught in:** [§14](./14-ai-failure-exit-recovery.md), [§09](./09-ai-transformation.md), [§10](./10-ai-economics-value-realisation.md), [§42](./42-the-data-flywheel.md). **Answered from the guide alone: yes.**

---

## How to extend this page

1. **Add a row to `problem-statements.csv`** — the statement in the CXO's own words first.
2. **Answer it from the guide alone before you look anything up.** If you had to leave the guide, set `answered` to `partial` and write the residual. That is the point of the exercise.
3. Run `python3 build-problems.py`, then `python3 check-guide.py`. The checker refuses an evidence name the guide does not hold, a section that does not exist, a `partial` with no residual, and a first option not marked *Strongest*.

**What this page is not:** it is not a library of answers to recite. Every card is a worked example of the *shape* of an answer; a client's statement will differ in the one detail that changes the pattern. The cards are graded **D** — constructed positions, offered to be argued with.

**← [Guide home](./README.md)**
