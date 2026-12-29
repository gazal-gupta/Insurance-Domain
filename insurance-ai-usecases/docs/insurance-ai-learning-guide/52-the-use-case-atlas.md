# Section 52 — The Use-Case Atlas: Finding the Pattern for the Problem You Were Just Handed

**The index layer · Fifty-second in the [build order](./README.md#build-order) · Forty rows now, grown only by evidence — an index you query, not a section you read**

> **A client says *"we have a leakage problem"* and the senior reflex is to name five to ten candidate patterns before the meeting ends. That reflex is a memory of use cases, organised by problem rather than by technique. The guide taught techniques section by section; it never gave you the problems in the order a client says them.**
>
> **The T-shape stopping condition:** deep enough to **take any problem sentence, find its row, read the pattern chain, the rung, the lever and the main risk, and know which section holds the depth.** Too deep when you are memorising rows. **The atlas is something you look things up in, and the discipline is in how it is kept honest.**

**The measured gap this closes.** Against the fifty-one sections before it (in written order):

| Term | Hits, before this section |
|---|---:|
| `use-case library` · `use-case catalogue` · `use-case taxonomy` | **0** |
| `broker assistant` · `lead scoring` · `next-best-product` | 2, in two sections |
| `product filing` · `product ideation` | 3 |
| `premium reconciliation` · `commission` (as a process) · `cash application` | 1 |
| AI for **actuarial** work (experience analysis, reserving early-warning) | **0** |
| `provider fraud` · `synthetic identity` · `application fraud` | 3 |
| `portfolio optimisation` | **0** |
| Reinsurance as an AI use case (not as economics) | none developed (37 mentions, all economic) |

**The guide went deep where it chose to — claims ([§27](./27-end-to-end-agentic-claims.md)), underwriting ([§50](./50-specialty-submission-to-quote-end-to-end.md)), documents ([§33](./33-document-and-multimodal-ai.md)), conversation ([§34](./34-conversational-voice-cx-ai.md)) — and said almost nothing about the rest of the value chain.** The atlas starts there: the **measured-zero areas**, forty rows, with the deep areas indexed by pointer.

---

## Visual overview — the value chain, and where the depth already is

```mermaid
flowchart LR
    DI["<b>DISTRIBUTION</b><br/>atlas rows D1–D6"] --> PR["<b>PRODUCT</b><br/>atlas rows P1–P5"]
    PR --> UW["<b>UNDERWRITING</b><br/>§50 · §06 · §16.2<br/><i>deep</i>"]
    UW --> PS["<b>POLICY SERVICING</b><br/>atlas rows S1–S5"]
    PS --> CL["<b>CLAIMS</b><br/>§27 · §25 · §33 · §34<br/><i>deep</i>"]
    CL --> FR["<b>FRAUD</b><br/>atlas rows FR1–FR4<br/>and §35"]
    PS --> FI["<b>FINANCE</b><br/>atlas rows F1–F5"]
    UW --> RE["<b>REINSURANCE</b><br/>atlas rows R1–R6"]
    CL --> RE
    FI --> AC["<b>ACTUARIAL</b><br/>atlas rows A1–A5"]
    RE --> AC
    UW --> LH["<b>LIFE AND HEALTH</b><br/>atlas rows L1–L4 and §21"]

    style UW fill:#14532d,color:#fff
    style CL fill:#14532d,color:#fff
    style DI fill:#78350f,color:#fff
    style PR fill:#78350f,color:#fff
    style PS fill:#78350f,color:#fff
    style FI fill:#78350f,color:#fff
    style AC fill:#78350f,color:#fff
    style RE fill:#78350f,color:#fff
    style FR fill:#78350f,color:#fff
    style LH fill:#78350f,color:#fff
```

> **The organising claim:**
>
> ***The skill is recognising the underlying problem pattern, not remembering a hundred use cases.*** An atlas is useful only if you can find the row from the way a client says it, and only if you can trust what the row says about maturity. So it is built to two rules: **a row never claims a grade it cannot cite**, and **no row carries a number.**

---

## 52.1 How to use it

Three ways in, all ending at [§46](./46-choosing-the-pattern.md)'s test — *what would show this row is wrong for this client?*

| You have… | Go to… | Then |
|---|---|---|
| **A sentence** — *"reconciling premium takes the team three days"* | The **Problem → decision** column, by area | Read the pattern chain; run the data and process gates of [§46.3](./46-choosing-the-pattern.md#463-the-ai-or-automation-test--and-why-the-two-gates-people-skip-come-first) |
| **A lever** — *"the CFO wants expense out"* | Filter the **Lever** column | Look at which rows are *mostly not AI-shaped* (the rule-and-workflow ones): they are the cheap wins and the ones a vendor will overpay for |
| **A pattern** — *"where could we use a graph?"* | The **Pattern chain** column | Check the **regulatory flag** and the **rung** before the enthusiasm |

**The columns that matter most are the ones people skip:** *Stays deterministic* (what must remain code), *Rung* (how far the AI side goes), and *Main risk · regulatory flag* (what you will be asked). A row read without them is a technology list.

---

## 52.2 The fifteen-field record

*Every row in the CSV carries these. The table renders eleven; the rest live in `use-cases.csv` and are available to the filter in the published page.*

| Field | What it holds | Instrument it comes from |
|---|---|---|
| **Problem** | The actual business pain, in the client's words | [§05](./05-process-decision-intelligence.md) |
| **Decision** | What must improve — a decision, not a department | [§05.3](./05-process-decision-intelligence.md#53-decision-intelligence--and-the-question-that-reframes-an-entire-programme) |
| **User** | Who makes or owns it | [§03.2](./03-trust-adoption-fear-barrier.md) |
| **Pattern chain** | The patterns, in order, with `>` between links | [§46.4](./46-choosing-the-pattern.md#464-the-pattern-catalogue) |
| **Stays deterministic** | What code, not a model, must own | [§02.1](./02-ai-product-strategy.md), the boundary |
| **Human role** | Who decides, and what they do | [§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works) |
| **Max rung** | The highest rung the AI side takes (1–6) | The reversibility ladder |
| **Lever** | Loss · Expense · Growth · Control | [§01.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) |
| **Risk** | What can go wrong, specifically | [§46.10](./46-choosing-the-pattern.md#4610-failure-modes) |
| **Regulatory flag** | A prompt to classify, not a classification | [§19](./19-regulatory-requirements-by-region.md), [§26](./26-regulatory-requirements-apac.md) |
| **Value shape** | Which lever, which sign, which timescale — **never a number** | [§10](./10-ai-economics-value-realisation.md) |
| **Complexity** | Low · Medium · High — for building and adopting, not for the model | [§45](./45-the-end-to-end-build-pipeline.md) |
| **Maturity** | scaled · proven · emerging · **not assessed** | [§49](./49-what-insurers-have-actually-deployed.md) |
| **Evidence** | The case or build that supports the maturity — **required if maturity is not "not assessed"** | [§49](./49-what-insurers-have-actually-deployed.md), or the repository |
| **Taught in** | Where the depth is | This guide |

> **Why "value shape" and not "value".** A number in this table would be unsourced, would date quickly and would be quoted. A shape — *expense: hours of re-keying; an option until redeployed* — tells you what to measure and what the case rests on. The numbers belong in a business case with inputs the client owns ([§10](./10-ai-economics-value-realisation.md)).

---

## 52.3 The atlas — stage 1

*Forty rows across the eight areas the guide had not indexed. **Every row is a position (grade D) about the usual fit**; the maturity column is the only place evidence enters, and it says **not assessed** wherever none was found. Source of truth: `use-cases.csv`; this block is generated by `build-atlas.py`.*

[//]: # (atlas:start)

### Distribution — 6 rows

| ID | Problem → decision | Pattern chain | Stays deterministic | Rung | Lever | Main risk · regulatory flag | Cx | Maturity | Taught in |
|---|---|---|---|:-:|---|---|---|---|---|
| **D1** | Brokers call to ask what we will look at, where their submission is and what is missing → *answer an appetite or status question* | RAG > GenAI | Appetite rules; status lookup | 2 | Growth | Appetite stated as fact when it is a guide · EU Art. 50 if it talks to a customer; data protection otherwise | L | not assessed | [§24](./24-rag-retrieval-product-design.md), [§46](./46-choosing-the-pattern.md) |
| **D2** | Broker and agent opportunities are not ranked, so service is uneven → *which opportunity or broker to work first* | ML ranking > Rules | Priority rules; concentration limits | 2 | Growth | Reinforces existing concentration · None specific | M | not assessed | [§35](./35-model-families.md), [§10](./10-ai-economics-value-realisation.md) |
| **D3** | Existing customers are offered products that do not fit them → *which product to offer next* | Recommender > Rules | Suitability rules | 3 | Growth | Unsuitable recommendation · Conduct and suitability rules; Consumer Duty for UK retail | M | not assessed | [§35](./35-model-families.md), [§19](./19-regulatory-requirements-by-region.md) |
| **D4** | Incomplete submissions cause chase cycles that delay quotes → *is the pack complete enough to review* | DocAI > Rules > GenAI | Completeness checklist per class | 3 | Expense | Over-chasing brokers; false 'incomplete' · None specific | L | not assessed | [§33](./33-document-and-multimodal-ai.md), [§50](./50-specialty-submission-to-quote-end-to-end.md) |
| **D5** | Price position on aggregators and in broker markets is set by hand → *what price to show to hold position within floors* | Optimisation > Rules | Rating engine; price floors | 2 | Growth | Optimising the wrong objective precisely · Pricing-practice rules differ by jurisdiction: verify before use | H | not assessed | [§35](./35-model-families.md), [§46](./46-choosing-the-pattern.md) |
| **D6** | Onboarding a broker or coverholder involves slow document and sanctions checks → *admit, refer or reject a distribution partner* | DocAI > Rules | Sanctions screening and its data freshness | 2 | Control | Stale screening data passing silently · Sanctions and financial-crime rules | M | not assessed | [§50](./50-specialty-submission-to-quote-end-to-end.md), [§19](./19-regulatory-requirements-by-region.md) |

### Product — 5 rows

| ID | Problem → decision | Pattern chain | Stays deterministic | Rung | Lever | Main risk · regulatory flag | Cx | Maturity | Taught in |
|---|---|---|---|:-:|---|---|---|---|---|
| **P1** | Our wording is not compared systematically with the market's → *where are we narrower or broader than competitors* | RAG > GenAI | Clause library structure | 2 | Growth | Misreading an exclusion · None specific | M | not assessed | [§24](./24-rag-retrieval-product-design.md), [§47](./47-the-insurance-data-model.md) |
| **P2** | Preparing rate and form filings is slow and error-prone → *assemble a filing for submission* | GenAI > Rules | Rates and form content come from approved sources | 3 | Expense | Invented references in a regulatory document · US state filing rules | M | not assessed | [§19](./19-regulatory-requirements-by-region.md), [§46](./46-choosing-the-pattern.md) |
| **P3** | Competitor and market product changes are tracked by hand → *what changed in the market this month* | Agent, propose-only > GenAI | Source allow-list | 3 | Growth | Unverified or injected web content · None specific | M | not assessed | [§22](./22-agentic-ai-product-management.md), [§16](./16-reference-sections.md) |
| **P4** | Drafting new wording starts from a blank page → *draft wording from approved clauses* | GenAI > Rules (clause library) | Only approved clauses may appear | 3 | Control | Inventing a clause · Wording-approval governance | M | not assessed | [§47](./47-the-insurance-data-model.md), [§24](./24-rag-retrieval-product-design.md) |
| **P5** | Product configuration errors reach production → *is this configuration consistent with the product rules* | Rules > Workflow | All of it | 4 | Control | False assurance from incomplete rules · None specific | L | not assessed | [§46](./46-choosing-the-pattern.md) |

### Policy servicing — 5 rows

| ID | Problem → decision | Pattern chain | Stays deterministic | Rung | Lever | Main risk · regulatory flag | Cx | Maturity | Taught in |
|---|---|---|---|:-:|---|---|---|---|---|
| **S1** | Endorsement requests arrive by email in many forms → *apply a change to a policy* | DocAI > Rules > Workflow | State changes in code | 4 | Expense | A mis-keyed change · Audit trail and records rules | M | not assessed | [§33](./33-document-and-multimodal-ai.md), [§47](./47-the-insurance-data-model.md) |
| **S2** | Renewal packs take hours to assemble and check → *prepare renewal terms and a summary of change* | GenAI > Rules | Rating and terms from the engine | 3 | Growth | Stale terms in the pack · Renewal-notice rules for retail lines | M | not assessed | [§50](./50-specialty-submission-to-quote-end-to-end.md), [§47](./47-the-insurance-data-model.md) |
| **S3** | The effect of a mid-term change on premium and cover is not checked → *is this change within terms and what does it cost* | Rules > Workflow | All of it | 4 | Control | Rules incomplete for edge cases · None specific | L | not assessed | [§47](./47-the-insurance-data-model.md) |
| **S4** | Customers ask billing and policy questions that staff answer from the same sources → *answer a policy or billing question* | RAG > GenAI + account lookup | Amounts from the system of record | 3 | Expense | A wrong amount stated confidently · EU Art. 50; complaint-handling clocks; US TCPA for outbound voice | M | not assessed | [§34](./34-conversational-voice-cx-ai.md), [§24](./24-rag-retrieval-product-design.md) |
| **S5** | Cancellations and reinstatements are mishandled against policy conditions → *may this policy be cancelled or reinstated* | Rules > Workflow | All of it | 6 | Control | Wrongful cancellation · Cancellation and notice rules by line | L | not assessed | [§47](./47-the-insurance-data-model.md), [§22](./22-agentic-ai-product-management.md) |

### Finance — 5 rows

| ID | Problem → decision | Pattern chain | Stays deterministic | Rung | Lever | Main risk · regulatory flag | Cx | Maturity | Taught in |
|---|---|---|---|:-:|---|---|---|---|---|
| **F1** | Premium bank and ledger do not reconcile without manual matching → *match a receipt to a policy* | Rules > ML fuzzy match | Posting is code | 4 | Expense | Misposting · Financial-reporting controls | M | not assessed | [§10](./10-ai-economics-value-realisation.md), [§47](./47-the-insurance-data-model.md) |
| **F2** | Commission calculations are checked after the fact → *is this commission correct* | Rules > Anomaly | Calculation rules | 2 | Control | False alarms · None specific | L | not assessed | [§35](./35-model-families.md) |
| **F3** | Cash application depends on references that are missing or wrong → *which invoice does this payment settle* | Rules > ML fuzzy match | Posting is code | 4 | Expense | Misapplied cash · Financial-reporting controls | M | not assessed | [§35](./35-model-families.md), [§47](./47-the-insurance-data-model.md) |
| **F4** | Collections effort is not targeted → *whom to contact first* | ML ranking | Contact rules; vulnerability exceptions | 2 | Expense | Treating vulnerable customers as targets · Fair-treatment and vulnerability rules | M | not assessed | [§27](./27-end-to-end-agentic-claims.md), [§35](./35-model-families.md) |
| **F5** | Management-reporting commentary is written by hand each close → *draft the commentary* | GenAI > semantic layer | Every number comes from the semantic layer | 3 | Expense | Invented figures in commentary · Financial-reporting controls | L | not assessed | [§38](./38-reference-technology-architecture.md), [§47](./47-the-insurance-data-model.md) |

### Actuarial — 5 rows

| ID | Problem → decision | Pattern chain | Stays deterministic | Rung | Lever | Main risk · regulatory flag | Cx | Maturity | Taught in |
|---|---|---|---|:-:|---|---|---|---|---|
| **A1** | Experience analysis exhibits and narrative take weeks → *draft the analysis for actuarial review* | GenAI > semantic layer | All figures and models | 3 | Expense | Plausible but wrong narrative · Actuarial standards and sign-off | M | not assessed | [§35](./35-model-families.md), [§38](./38-reference-technology-architecture.md) |
| **A2** | Data issues are found late in assumption setting → *are these data fit for use* | Anomaly > Rules | Tolerance rules | 2 | Loss | False comfort from no alerts · Actuarial standards | M | not assessed | [§23](./23-data-product-management.md), [§35](./35-model-families.md) |
| **A3** | Adverse reserve development is noticed after it has happened → *is development drifting from expectation* | Time series > Anomaly | Reserving method | 2 | Loss | Regime change defeats the model · Reserving governance | H | not assessed | [§35](./35-model-families.md), [§01](./01-insurance-economics.md) |
| **A4** | Actuarial code and documentation are slow to produce and review → *draft code or documentation* | GenAI > tests | Tests and review | 3 | Expense | Silent errors in generated code · Model-governance documentation | M | not assessed | [§30](./30-the-pm-build-stack.md), [§36](./36-model-risk-management.md) |
| **A5** | Scenario and stress-test assembly is manual → *assemble the scenario set* | Optimisation / simulation > Rules | Scenario definitions | 2 | Control | Mis-specified scenarios · Capital and ORSA requirements | H | not assessed | [§36](./36-model-risk-management.md), [§39](./39-emerging-tech-and-sustainability.md) |

### Reinsurance — 6 rows

| ID | Problem → decision | Pattern chain | Stays deterministic | Rung | Lever | Main risk · regulatory flag | Cx | Maturity | Taught in |
|---|---|---|---|:-:|---|---|---|---|---|
| **R1** | Treaty and facultative submissions are assembled by hand → *prepare the pack for placement* | DocAI > GenAI > Rules | Figures from the system of record | 3 | Expense | Inconsistent figures in a pack · None specific | M | not assessed | [§33](./33-document-and-multimodal-ai.md), [§48](./48-ontology-knowledge-graphs-and-data-standards.md), [§53](./53-reinsurance-and-ai.md), [§54](./54-reinsurance-end-to-end.md) |
| **R2** | Treaty wordings and endorsements are interpreted slowly → *what does this clause cover* | RAG > GenAI | Clause structure and versions | 2 | Control | Misreading an exclusion · None specific | M | not assessed | [§24](./24-rag-retrieval-product-design.md), [§47](./47-the-insurance-data-model.md), [§53](./53-reinsurance-and-ai.md), [§54](./54-reinsurance-end-to-end.md) |
| **R3** | Accumulation is checked after quotes are issued → *how much is exposed in this zone and peril* | Graph or geospatial > Rules | Limits are enforced by rules | 2 | Loss | Late detection; geocoding quality · Capital and solvency reporting | H | not assessed | [§39](./39-emerging-tech-and-sustainability.md), [§50](./50-specialty-submission-to-quote-end-to-end.md), [§53](./53-reinsurance-and-ai.md), [§54](./54-reinsurance-end-to-end.md) |
| **R4** | Programme allocation uses spreadsheets and judgement → *how to allocate cessions under constraints* | Optimisation > Rules | Constraints are treaty terms | 3 | Loss | Precisely optimising the wrong objective · Model risk Tier 1 where it drives capital | H | not assessed | [§35](./35-model-families.md), [§36](./36-model-risk-management.md), [§53](./53-reinsurance-and-ai.md), [§54](./54-reinsurance-end-to-end.md) |
| **R5** | Coverholder bordereaux arrive in different shapes and are checked by hand → *does this bordereau comply with the binder* | DocAI mapping > Rules | Every row-level judgement is code | 2 | Control | A breach allegation that cannot be reproduced · Lloyd's coverholder reporting standard | M | **emerging** — Built in this repository as UC5 (verified-repo) | [§48](./48-ontology-knowledge-graphs-and-data-standards.md), [§50](./50-specialty-submission-to-quote-end-to-end.md), [§53](./53-reinsurance-and-ai.md), [§54](./54-reinsurance-end-to-end.md) |
| **R6** | Recoverable losses across claims are missed → *is this loss recoverable under a treaty* | Rules > ML | Treaty triggers | 2 | Loss | Missed or wrongly claimed recovery · None specific | M | not assessed | [§27](./27-end-to-end-agentic-claims.md), [§47](./47-the-insurance-data-model.md), [§53](./53-reinsurance-and-ai.md), [§54](./54-reinsurance-end-to-end.md) |

### Fraud — 4 rows

| ID | Problem → decision | Pattern chain | Stays deterministic | Rung | Lever | Main risk · regulatory flag | Cx | Maturity | Taught in |
|---|---|---|---|:-:|---|---|---|---|---|
| **FR1** | Provider and billing abuse in health claims is hard to see claim by claim → *refer a provider for investigation* | Graph > Anomaly > ML | Investigation threshold set by capacity | 2 | Loss | Wrongful accusation of a provider · Fair-process and data-protection rules | H | **proven** — Vendor-reported at scale; Tawuniya with SAS (section 49) | [§35](./35-model-families.md), [§49](./49-what-insurers-have-actually-deployed.md) |
| **FR2** | Application fraud and synthetic identities pass onboarding → *refer an application for identity checks* | Identity resolution > ML > Rules | Identity checks | 2 | Loss | False positives; proxies for protected traits · KYC and anti-money-laundering rules; fairness testing | H | not assessed | [§25](./25-the-ml-layer-under-the-product.md), [§35](./35-model-families.md) |
| **FR3** | Images and documents in claims are now easily manipulated → *is this evidence authentic* | Vision > Rules (provenance) | Provenance checks at capture | 2 | Loss | Detectors lag generators · Evidence and fair-process rules | H | **emerging** — Survey statistics are vendor-sponsored (section 39) | [§39](./39-emerging-tech-and-sustainability.md), [§11](./11-ai-evolution-anticipation.md) |
| **FR4** | Organised rings span many claims and parties → *refer a network for investigation* | Graph (after entity resolution) | Referral decision | 2 | Loss | Wrongly linking innocents · Data-protection and fair-process rules | H | **proven** — Vendor-reported; Ping An scale (section 49) | [§35](./35-model-families.md), [§49](./49-what-insurers-have-actually-deployed.md) |

### Life and health — 4 rows

| ID | Problem → decision | Pattern chain | Stays deterministic | Rung | Lever | Main risk · regulatory flag | Cx | Maturity | Taught in |
|---|---|---|---|:-:|---|---|---|---|---|
| **L1** | Underwriting a life application takes days for most applicants → *accept, refer or request evidence* | Rules > ML | Decline and offer terms by a human | 3 | Growth | Discrimination by proxy; EU high-risk · EU Annex III 5(c) for life and health risk assessment and pricing; US state rules | H | not assessed | [§21](./21-life-health-economics.md), [§19](./19-regulatory-requirements-by-region.md) |
| **L2** | GP medical reports exceed 90 pages and underwriters hunt for the relevant lines → *summarise the report for the underwriter* | DocAI > GenAI | The decision stays with the underwriter | 3 | Expense | Missing a material fact; special-category data · Classification question under EU Annex III 5(c) | M | **proven** — Aviva (section 49) | [§49](./49-what-insurers-have-actually-deployed.md), [§21](./21-life-health-economics.md) |
| **L3** | Prior authorisation requests wait for review → *support a utilisation decision* | DocAI > Rules > ML | Denial is by a clinician | 3 | Control | Adverse-decision litigation; algorithmic denial · CMS-0057-F timelines; 2026 state health-AI laws | H | **emerging** — Tawuniya AI-assisted pre-authorisation (section 49) | [§21](./21-life-health-economics.md), [§19](./19-regulatory-requirements-by-region.md) |
| **L4** | Medical bills and claim documents are reviewed by hand → *check a bill against policy and tariff* | DocAI > Rules | Tariff and policy rules | 3 | Loss | Missed overbilling; wrong denial · Fair-process and data-protection rules | M | not assessed | [§33](./33-document-and-multimodal-ai.md), [§21](./21-life-health-economics.md) |

[//]: # (atlas:end)

### 52.3.1 Where the deep areas are taught

*Not repeated here, because duplicating them would create two places to be wrong.*

| Area | The rows are in… |
|---|---|
| **Underwriting** — intake, extraction, appetite, pricing, referral, quote | [§50](./50-specialty-submission-to-quote-end-to-end.md), [§06.3.1](./06-ai-product-management.md#631-the-worked-prd--submission-extraction-in-full), [§16.2](./16-reference-sections.md) |
| **Claims** — FNOL, triage, coverage, settlement, subrogation, leakage | [§27](./27-end-to-end-agentic-claims.md), [§25](./25-the-ml-layer-under-the-product.md), [§35](./35-model-families.md) |
| **Documents and images** | [§33](./33-document-and-multimodal-ai.md) |
| **Customer conversation, voice and chat** | [§34](./34-conversational-voice-cx-ai.md) |
| **Life and health economics and the MLR** | [§21](./21-life-health-economics.md) |
| **Security, safety and fairness** | [§16](./16-reference-sections.md) |
| **Agents and tools** | [§22](./22-agentic-ai-product-management.md), [§29](./29-tools-mcp-integration-layer.md) |

---

## 52.4 Reading across the atlas

[//]: # (atlas-summary:start)

**40 rows, read across.**

| By KPI lever | Rows | | By highest rung the AI side takes | Rows |
|---|---:|---|---|---:|
| Loss | 10 | | Rung 1 | 0 |
| Expense | 12 | | Rung 2 | 18 |
| Growth | 8 | | Rung 3 | 16 |
| Control | 10 | | Rung 4 | 5 |
|  |  | | Rung 5 | 0 |
|  |  | | Rung 6 | 1 |

**Patterns that appear, most frequent first:** Rules (27) · GenAI (14) · ML (9) · DocAI (8) · RAG (4) · Workflow (4) · Anomaly (4) · Optimisation (3) · Graph (3) · Recommender (1) · Agent (1) · Time series (1) · Identity resolution (1) · Vision (1).

**Maturity assessed on evidence for 6 of 40 rows** (3 proven, 3 emerging, 0 scaled); the rest are marked *not assessed* and stay that way until a case in [§49](./49-what-insurers-have-actually-deployed.md) or a build in this repository supports a grade.

[//]: # (atlas-summary:end)

**What stage 1 says, with the caveat that it is forty hand-picked rows, not a sample *(commentary as of stage 1; regenerate it when the table changes)*:**

1. **Rules are the commonest link in the chains — more than the language model.** Most of the problems here are better described as *rules plus one AI step* than as an AI product. That is the honest shape of the value chain beyond claims and underwriting, and it is the reason [§46](./46-choosing-the-pattern.md) puts the rules gate before any pattern.
2. **Almost nothing sits above rung 3.** The AI side proposes, drafts, scores and checks; where a row reaches rung 4 (write to record) it is a workflow with validation, and the single rung-6 row (cancellation and reinstatement) is **a human decision with code support**. This matches [§49.8](./49-what-insurers-have-actually-deployed.md#498-what-the-cases-teach--nine-findings-to-test-against-any-new-example)'s finding that the commit stays with a person.
3. **Agents are nearly absent.** One row in forty needs the loop; the rest are fixed sequences. [§22.2](./22-agentic-ai-product-management.md#222-the-agent-or-not-decision)'s default — *workflow, usually* — is what the value chain looks like when you walk it.
4. **Expense is the most numerous lever and Growth the least evidenced.** Expense rows describe hours that are an *option until redeployed*; Growth rows (distribution, renewals) are the ones that need a holdout before anyone believes the uplift. **The levers that are easiest to claim are the hardest to prove.**
5. **Maturity is assessed for six rows out of forty.** That is the finding about the *state of public evidence*, not about the use cases: outside claims and underwriting, **there is little published about what is in production and what it delivered.** The gap to close first is not more rows; it is more evidence.

---

## 52.5 Growing it — the rules for admitting a row

**Stage 1 is forty rows. Stage 2 grows toward a hundred or more — but only as fast as the rules below allow, because a long table is the guide's own "read, not run" failure.**

| Rule | Why |
|---|---|
| **Every row is validated by the checker** | Vocabulary, rungs, section pointers, uniqueness. `python3 build-atlas.py --check` fails the build on a bad row |
| **A maturity above "not assessed" must cite evidence** | No row is called *proven* on a hunch. Evidence is a [§49](./49-what-insurers-have-actually-deployed.md) case or a repository build |
| **No numbers in the value shape** | Numbers dated and were quoted in the wrong rooms |
| **A row needs an owner who can say what stays deterministic** | A row with no deterministic part is usually missing a gate |
| **Rows enter in clusters, from a client conversation or a measured gap** | Not from a brainstorm. The atlas records problems that were handed to someone |
| **Retire rows, say so, and keep the reason** | A row superseded or disproved is information |

**Stage 2 candidates, by measured gap:** commercial claims (large-loss, litigation management), cyber and specialty-line underwriting variants, embedded insurance, parametric triggers, customer retention and renewal pricing, regulatory-change monitoring, HR and workforce planning, IT operations and code modernisation, procurement and vendor risk, sustainability reporting.

> **The target is ~100 rows, not because a hundred is a good number but because by then the *shapes* repeat** — a new row is usually a new instance of a pattern chain already in the table. **When most new rows are variations, the atlas is complete enough to stop adding and start testing** ([§52.7](#527-the-boundary-applied-to-the-atlas)).

---

## 52.6 Failure modes

| # | Failure | What it looks like | The tell |
|---|---|---|---|
| **1** | **Atlas as a menu** | A client picks rows like dishes | The decision, rung and risk columns were not read |
| **2** | **Value in the table** | A number from a row quoted in a business case | A "value shape" with digits in it |
| **3** | **Maturity by hope** | "Proven" with no cited case | Evidence cell empty |
| **4** | **Rows without a deterministic part** | Everything delegated to a model | "Stays deterministic" says *none* |
| **5** | **Brainstormed rows** | Fashionable ideas, no client behind them | No problem sentence in the client's voice |
| **6** | **The long table** | 150 rows no one opens | It is read, not queried |
| **7** | **Duplicated depth** | The same use case taught in two places | Two answers to the same question |
| **8** | **Stale rows** | A regulatory flag from last year | No date on the flag |

---

## 52.7 The boundary applied to the atlas

| The model may | Only a named human may |
|---|---|
| Propose candidate rows from a client's problem list | **Admit a row** — with a problem sentence and an owner |
| Suggest a pattern chain for a row | **Confirm that the deterministic part is deterministic** |
| Draft the value shape | **Remove any number from it** |
| Search for evidence of maturity | **Decide it is evidence** — with the source in hand and graded |

> **A language model will generate a hundred plausible use cases on request, every one with an upbeat value statement. That is exactly what the atlas exists not to be.** The rows are admitted by people who have been handed the problem.

---

## 52.8 Metrics

| Metric | Definition | Reads |
|---|---|---|
| **Row-to-engagement hit rate** | Real problem sentences that find a row | The atlas's usefulness |
| **Maturity coverage** | Share of rows with graded evidence | The state of the evidence |
| **Value-shape purity** | Rows with no digits in the value shape | Target 100% |
| **Variation share** | New rows that vary an existing pattern chain | When high, stop adding |
| **Staleness** | Rows with a regulatory flag older than a year | Re-check |

---

## 52.9 Consulting lens

**The atlas is what lets you open a discovery meeting with a structured guess instead of a blank page.** The guess is a row; the meeting is its falsification.

| Situation | The move |
|---|---|
| **"We have a ___ problem."** | Find the row. State the usual chain, the rung and the risk. *"Here is how it usually goes. Tell me where yours differs."* **A confident guess that invites correction beats a neutral question** |
| **A vendor pitch on a row** | Read the row's **stays deterministic** and **main risk** aloud. The vendor's deck usually omits both |
| **A portfolio workshop** | Print the area strip; mark the client's current projects. The empty areas are the conversation |
| **A CFO asking "what's it worth"** | Read the **value shape**, then say: *"the number comes from your volumes and a holdout, and I'd rather build that with you than quote one"* |

> **The line that makes it a method:** ***"Most rows in this value chain are a rule with one AI step. I'd like to find the step."***

---

## 52.10 Defense drills

### Drill 1 — the Chief Operating Officer

> ***"You've given me forty things AI could do. Which do we do first?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"None of the forty by default — here's the three-step filter."** *"Keep the rows where we have a lever the CFO owns, a data position that passes the gate, and a rung we can defend. I'd expect five or six to survive; most of those will turn out to be a rule with one AI step, which is cheaper and faster than the pitch suggests."* Then run it live on their list | Converts a long list into a short, defensible one |
| 2 | *"Start with the lowest complexity."* | Reasonable, and ignores value |
| 3 | *"Let's score them all."* | ⚠️ A scoring exercise on forty items is a month; and the scoring is where the politics hide |

**What loses the room:** handing over the list as the deliverable. **The deliverable is the shortlist and the reasoning.**

### Drill 2 — the Chief Actuary

> ***"Your atlas has 'actuarial' rows. Do you imagine AI is doing the actuary's job?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"No — look at the rung and the deterministic column."** *"Every actuarial row stops at rung 3 or lower and keeps the figures, the models and the sign-off with you. The value is drafting, data checks and early warning; the judgement is yours. If any row suggests otherwise, it's a mistake in the row and I'd like you to find it."* | Meets the concern directly and invites the audit |
| 2 | *"It just saves time."* | Under-claims, and a sceptic hears evasion |
| 3 | *"AI will transform actuarial work."* | ⚠️ A claim the table does not make |

**What loses the room:** enthusiasm. **The Chief Actuary will check whether the row keeps the figures in code.**

### Drill 3 — the Head of Strategy

> ***"Are these rows what insurers are doing, or what you think they should do?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"The second — and the maturity column shows the difference."** *"Six of forty carry evidence from a deployment or a build; the other thirty-four are the usual fit for the problem, marked 'not assessed'. I'd rather show you that than imply a market that isn't documented."* | Honest and builds trust in the rest |
| 2 | *"Most of them, based on what I've seen."* | Unsourced; fails the first follow-up |
| 3 | *"They're all in production somewhere."* | ⚠️ Unprovable, and the kind of claim the table is built to avoid |

**What loses the room:** blurring problem-fit with market evidence. **The maturity column exists to keep them apart.**

---

## Exit checklist — Section 52

- [ ] I can take a problem sentence and **find its row** and read the chain, rung, lever and risk
- [ ] I read **"stays deterministic"** and **"main risk"** before the pattern
- [ ] I can state the **fifteen fields** and which instrument each comes from
- [ ] I can say why the value shape **carries no number**
- [ ] I can say why **maturity requires cited evidence**, and what "not assessed" is for
- [ ] I can run `build-atlas.py --check` and know what it rejects
- [ ] I can give the **three-step filter** that cuts forty rows to five
- [ ] I can say which areas are **deep elsewhere** and where
- [ ] I can state what stage 1 says about **rules, rung and agents**
- [ ] I can explain when to **stop adding rows**
- [ ] I can answer *"is this what insurers do, or what you think they should?"*

---

## 52.11 Source ledger

| # | Claim | Grade | Basis |
|---|---|---|---|
| 1 | Every row's problem, decision, pattern chain, deterministic part, rung, lever, risk, value shape, complexity | **⚠️ D — a position** | The usual fit for the problem as argued in the sections the row points to; **offered as a hypothesis to falsify** |
| 2 | Regulatory flags | **B / prompts** | Prompts to classify, drawn from [§19](./19-regulatory-requirements-by-region.md) and [§26](./26-regulatory-requirements-apac.md); **not classifications**; several jurisdictional items flagged *verify* |
| 3 | Maturity on R5 | **Verified — repo** | UC5 is built in this repository |
| 4 | Maturity on L2 (Aviva), FR1, FR4, L3, FR3 | **B / C** | As graded in [§49](./49-what-insurers-have-actually-deployed.md); vendor-reported where marked |
| 5 | The 34 other rows' maturity | **Not assessed** | No evidence searched or found for them in this pass |
| 6 | The stage-1 commentary in §52.4 | **Position**, dated | Read off the generated counts at stage 1; **will go stale when rows are added** |
| 7 | The rules for admitting a row | **Position** | The contribution of this section; enforced in part by `build-atlas.py` |
| 8 | The measured-gap counts in the banner | **Verified** | Re-runnable greps over the fifty-one prior sections |

---

## 52.12 Further reading

| Where | What it adds |
|---|---|
| [Section 46](./46-choosing-the-pattern.md) | The pattern catalogue and the problem-to-pattern table this indexes |
| [Section 16 §16.2](./16-reference-sections.md) | The seven questions and the value-density principle |
| [Section 49](./49-what-insurers-have-actually-deployed.md) | The evidence that grades maturity |
| [Section 50](./50-specialty-submission-to-quote-end-to-end.md) · [Section 27](./27-end-to-end-agentic-claims.md) | The two deep areas |
| [`use-cases.csv`](./use-cases.csv) · [`build-atlas.py`](./build-atlas.py) | The source of truth and its renderer |
| [39-module library, Appendix B](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-b-insurance-value-chain-case-library.md) | The long-form case library to link rather than repeat |

---

→ Next: **[Section 53 — Reinsurance and AI](./53-reinsurance-and-ai.md)** — reinsurance and AI: the contract, the market and where a model belongs
← Back to **[Learning Guide home](./README.md)**
