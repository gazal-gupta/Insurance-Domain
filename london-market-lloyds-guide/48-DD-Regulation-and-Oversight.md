# Deep Dive 3.4 – Regulation and Oversight: PRA, FCA and Lloyd's

| | |
|---|---|
| **Roadmap reference** | Level 3, topic 3.4 |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 5 hours |
| **Related modules** | 07 Advanced, 47 DD Capital, 51 DD AI governance |
| **Tags** | [certain] / [likely] / [guessing] |

---

## 1. Basic: three layers of oversight

| Layer | Who | Focus |
|---|---|---|
| **Prudential** | **PRA** (Prudential Regulation Authority, part of the Bank of England) | Safety and soundness: capital, solvency, governance, operational resilience [certain] |
| **Conduct** | **FCA** (Financial Conduct Authority) | Fair treatment of customers, market integrity, financial crime, consumer outcomes [certain] |
| **Market** | **Lloyd's (Council and Corporation)** | Standards and performance oversight of managing agents and syndicates, under powers from the Lloyd's Acts and the byelaws [certain] |

Managing agents are **dual-regulated** by the PRA and FCA, and are also overseen by Lloyd's [certain]. Lloyd's brokers are regulated by the FCA.

---

## 2. The PRA in depth

| Area | What it means for a Lloyd's firm |
|---|---|
| **Solvency UK** | The UK version of Solvency II: capital, governance (Pillar 2) and reporting (Pillar 3). Lloyd's is assessed as a whole, and syndicates through their internal models [certain] |
| **SM&CR** | Senior Managers and Certification Regime. Named senior managers are personally accountable for areas such as underwriting, risk and compliance [certain] |
| **Operational resilience** | Firms must identify important business services, set impact tolerances, map dependencies and test severe but plausible scenarios. The deadline for full compliance was 31 March 2025 [certain] |
| **Outsourcing and third-party risk** | SS2/21: managing outsourcing and material third parties, including cloud [certain] |
| **Critical third parties (CTP)** | HM Treasury designated the first CTPs on **13 July 2026** (including Microsoft, Google Cloud, AWS and Oracle). They are now directly overseen by the regulators [certain] |
| **Model risk** | **SS1/23** (model risk management principles) applies to **banks** with internal models. It does **not** apply to insurers. Insurers can use its principles voluntarily [certain] |

---

## 3. The FCA in depth

| Area | What it means |
|---|---|
| **Consumer Duty** | From 31 July 2023 for open products. Firms must deliver good outcomes for retail customers: products and services, price and value, understanding, support. Applies along the distribution chain, including some DA chains [certain] |
| **Fair value and product governance** | PROD 4: manufacturers and distributors must assess product value [certain] |
| **Client money** | CASS 5 for brokers [certain] |
| **Financial crime** | Anti-money laundering, sanctions, bribery [certain] |
| **SM&CR conduct rules** | Apply to staff [certain] |
| **AI** | Principles-based. The FCA has published good and poor practice on AI, and runs an AI Lab [certain] |

---

## 4. Lloyd's oversight in depth

### 4.1 Principles-based oversight [certain]

- Lloyd's oversees managing agents using **Principles for Doing Business**: **13 principles** with a **Maturity Matrix** that sets expectations.
- Some principles are **hurdle principles**: underwriting profitability, claims management, reserving, governance, risk management and regulatory reporting, and culture.
- Each syndicate is placed in one of **5 categories**: Outperforming, Good, Moderate, Underperforming, Unacceptable. Categories are **not published**.
- The category drives the oversight intensity, business plan freedom and capital loadings.
- Boards **attest** to their performance against the principles.

### 4.2 Structure change [certain]

On **4 November 2026**, Lloyd's announced that it will merge its oversight teams into a single **Oversight and Performance function**, as part of simplifying its structure. Do not use the old term "Performance Management Directorate (PMD)" as if it were current.

### 4.3 Main oversight touchpoints

```mermaid
sequenceDiagram
  participant MA as Managing agent board
  participant LL as Lloyd's oversight
  participant PRA as PRA
  participant FCA as FCA
  MA->>LL: Syndicate business plan and capital return
  LL->>MA: Plan approval, conditions, capital loading
  MA->>LL: Principles self-assessment and board attestation
  LL->>MA: Category, feedback, oversight plan
  LL->>MA: Thematic reviews: DA, claims, reserving, culture
  MA->>PRA: Solvency, resilience, SM&CR
  MA->>FCA: Conduct, Consumer Duty, financial crime
  LL->>PRA: Market-level information and coordination
```

---

## 5. How the layers interact: a worked scenario

**Scenario** [illustrative]: a managing agent is growing fast in US E&S property through new coverholders.

| Body | What it looks at |
|---|---|
| **Lloyd's** | Is the growth within the approved plan? Are the coverholders properly approved and overseen? Is pricing adequate? Is cat exposure managed? It may restrict the plan or add a capital loading |
| **PRA** | Is capital adequate? Is the governance of DA growth sound? Who is the accountable senior manager? |
| **FCA** | Mostly a US conduct issue, so the FCA's direct role is limited. But financial crime and sanctions controls still apply |
| **US regulators** | Surplus lines rules and tax by state |

**Lesson**: a consultant must map **every** regulator and Lloyd's touchpoint for any change. That includes overseas regulators for international business.

---

## 6. International licensing

| Item | Detail |
|---|---|
| **Lloyd's licences** | Lloyd's holds licences or trading permissions in over 200 countries and territories, shared by all syndicates [likely] |
| **Lloyd's Insurance Company S.A. (Brussels)** | Writes EEA risks after Brexit. Syndicates reinsure it [certain] |
| **Crystal+** | The Lloyd's tool for territory rules, tax and regulatory requirements [certain] |
| **US** | Lloyd's writes US direct business as an eligible **surplus lines** (non-admitted) insurer in every state, plus reinsurance backed by US trust funds [certain]. It gave up its admitted licences in Illinois, Kentucky and the US Virgin Islands: announced in July 2020 (bulletin Y5299), with no new admitted business in Illinois or Kentucky after 1 July 2021 (bulletin Y5324) [certain] |

---

## 7. KPIs for a regulatory health check

| KPI | Why |
|---|---|
| Lloyd's category and trend | Oversight intensity |
| Open regulatory actions and findings | Remediation load |
| Operational resilience testing done | PRA compliance |
| Consumer Duty outcome data, for retail-facing DA | FCA compliance |
| Breaches reported | Control health |

---

## 8. Common mistakes

1. "Lloyd's is regulated only by Lloyd's." The PRA and FCA regulate it too.
2. "SS1/23 applies to insurers." It does not.
3. Using "PMD" as the current name for Lloyd's oversight.
4. Ignoring overseas regulators for international and DA business.
5. Leaving Velonetic, cloud providers and placing platforms out of the resilience mapping.

---

## 9. Consultant's toolkit

| Ask the | Question | Why |
|---|---|---|
| CEO | "What category is your syndicate in, and what would move it up?" | Strategic freedom |
| CRO | "Which important business services rely on Velonetic or cloud providers now designated as CTPs?" | Resilience |
| Compliance | "Which DA chains reach UK retail customers?" | Consumer Duty |
| SMF holders | "What evidence would you show the PRA for your area?" | Accountability |

---

## 10. Self-test

1. Who regulates a managing agent?
2. Name four Lloyd's hurdle principles.
3. How many syndicate categories are there, and are they published?
4. Does SS1/23 apply to insurers?
5. When were the first CTPs designated?
6. What does Lloyd's Insurance Company S.A. do?

**Answers**

1. The PRA and FCA, plus Lloyd's oversight.
2. Any four of: underwriting profitability, claims management, reserving, governance, risk management and regulatory reporting, culture.
3. Five. No, they are not published.
4. No. It covers banks with internal models. Insurers can use its principles voluntarily.
5. 13 July 2026.
6. It writes EEA risks for the Lloyd's market after Brexit, and is reinsured by syndicates.

---

## 11. Sources

- [Lloyd's – 2026 Market Oversight Plan](https://assets.lloyds.com/media-651c0e64-c1d0-4f97-90f7-883c69fe2ef2/3e0cd527-a6fe-4dc0-91ff-e09182cb37e1/2026%20Market%20Oversight%20Plan.pdf)
- [Lloyd's – Simplifies structure (Oversight and Performance function)](https://www.lloyds.com/insights/media-centre/press-releases/lloyds-simplifies-structure-as-part-of-strategy-to-increase-competitiveness)
- [Insurance Business – Lloyd's consolidates oversight](https://www.insurancebusinessmag.com/uk/news/breaking-news/lloyds-consolidates-oversight-into-single-function-in-push-to-cut-cost-of-doing-business-596147.aspx)
- [Bank of England – SS1/23 Model risk management principles for banks](https://www.bankofengland.co.uk/prudential-regulation/publication/2023/may/model-risk-management-principles-for-banks-ss)
- [FCA – Critical Third Parties](https://www.fca.org.uk/firms/critical-third-parties-strengthening-uk-financial-services)
- [FCA – Consumer Duty](https://www.fca.org.uk/firms/consumer-duty)
- [FCA – AI in financial services: good practice](https://www.fca.org.uk/publications/good-poor-practice/ai-financial-services)
- [Bank of England – Operational resilience of the financial sector](https://www.bankofengland.co.uk/financial-stability/operational-resilience-of-the-financial-sector)
- [PRA – PS6/21 Operational resilience (31 March 2025 deadline)](https://www.bankofengland.co.uk/-/media/boe/files/prudential-regulation/policy-statement/2021/march/ps621)
- [Lloyd's – Market Bulletin Y5324: relinquishment of US admitted licences, key dates](https://assets.lloyds.com/media/32d360b2-0f8d-4e52-a183-c6158b1fcf7e/Y5324%20-%20Relinquishment%20of%20US%20Admitted%20Licences%20%E2%80%93%20Key%20Dates.pdf)
- [JD Supra – Lloyd's to relinquish US licences (Y5299, July 2020)](https://www.jdsupra.com/legalnews/ll-surplus-lines-series-entry-25-lloyd-65738/)
