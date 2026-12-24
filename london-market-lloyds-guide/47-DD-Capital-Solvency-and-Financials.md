# Deep Dive 3.3 – Capital, Solvency and Financial Mechanics at Lloyd's

| | |
|---|---|
| **Roadmap reference** | Level 3, topic 3.3 |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 6 hours |
| **Related modules** | 07 Advanced capital, 27 Benchmark, 36 DD Core entities, 46 DD Reinsurance |
| **Tags** | [certain] / [likely] / [guessing] |

---

## 1. Basic: how a Lloyd's policy is backed

Lloyd's is not one insurer with one balance sheet. A policyholder is protected by three layers of assets, called the **Chain of Security** [certain]:

```mermaid
flowchart TD
 A[Policyholder claim] --> B[Link 1: Syndicate assets, premium trust funds]
 B -->|If not enough| C[Link 2: Member's Funds at Lloyd's FAL]
 C -->|If not enough| D[Link 3: Central assets, including the Central Fund]
```

**Size at 31 December 2025** [certain]:

| Link | What it is | Amount |
|---|---|---|
| **1. Syndicate assets** | Premiums and reserves held in each syndicate's premium trust funds | £95.3bn |
| **2. Funds at Lloyd's (FAL)** | Capital each member puts up to support its underwriting | £31.1bn |
| **3. Central assets** | Held by the Society of Lloyd's for the whole market | £6.9bn, of which the Central Fund is £3.2bn |

**Key principle** [certain]: each member is responsible **only for its own share** of each syndicate it backs. Members are **not** liable for each other. The Central Fund is the shared safety net. It can be used at the Council's discretion when a member cannot meet its obligations.

---

## 2. Intermediate: how much capital a member must hold

### 2.1 The two-step method [certain]

1. Each syndicate calculates its **Solvency Capital Requirement on an ultimate basis (uSCR)**. This is the capital needed to cover a 1-in-200 loss over the whole life of the year's business, using its **internal model**. Lloyd's reviews and agrees it.
2. Lloyd's adds an **economic capital uplift** of **35%** for market-wide solvency and rating strength. This gives the **Economic Capital Assessment (ECA)**:

> **ECA = uSCR × 1.35**

3. Each member's FAL requirement is its share of the ECA of each syndicate it backs, less any credit for profits held in the syndicate.

### 2.2 Worked example [illustrative]

- A corporate member provides 100% of Syndicate 9999's capacity.
- Agreed uSCR = £200m.
- ECA = £200m × 1.35 = **£270m**.
- The member must hold £270m as FAL: cash, investments or letters of credit acceptable to Lloyd's.
- With plan GWP of £600m, capital is about 45% of premium. This "capital ratio" varies widely by class mix.

### 2.3 The capital and planning cycle

```mermaid
sequenceDiagram
  participant MA as Managing agent
  participant LL as Lloyd's capital and planning teams
  participant MEM as Members
  participant PRA as PRA
  MA->>LL: Syndicate business plan, SBF
  MA->>LL: Internal model results, LCR return with uSCR
  LL->>LL: Reviews plan and model, challenges assumptions
  LL->>MA: Approves plan, agrees uSCR, may add capital loading
  LL->>MEM: ECA requirement per member
  MEM->>LL: Lodge Funds at Lloyd's by the deadline
  LL->>PRA: Market-wide solvency reporting
```

**Expert points** [likely]:
- Lloyd's can apply **capital loadings** to syndicates it views as higher risk. This links capital to oversight.
- The model must reflect the **net** position after reinsurance. That is why reinsurance and capital are planned together.

---

## 3. Solvency at two levels

| Measure | What it covers | Latest |
|---|---|---|
| **Central solvency ratio** | Central assets compared with the capital needed to cover the uncovered losses of members | **503%** at 30 June 2026 (496% at FY 2025) [certain] |
| **Market-wide solvency ratio** | All market assets (syndicates, FAL and central) compared with the market SCR | **199%** at 30 June 2026 (200% at FY 2025) [certain] |

Lloyd's is regulated by the PRA as a single entity for Solvency UK purposes. Solvency UK is the UK version of Solvency II after Brexit [certain].

---

## 4. The year of account: Lloyd's accounting in depth

| Concept | Detail |
|---|---|
| **Year of account (YoA)** | All business that incepts in one calendar year is allocated to that year [certain] |
| **Three-year accounting** | A YoA normally closes at the end of the third year, through RITC (see Deep Dive 3.2) [certain] |
| **Annual accounting** | Syndicates also publish annual accounts under UK GAAP (FRS 102 and FRS 103). The market publishes **Aggregate Accounts** and **pro forma** results [certain] |
| **Not IFRS 17 at syndicate level** | Syndicate annual accounts are UK GAAP. Some listed groups that own managing agents report under IFRS 17 at group level [likely] |

### 4.1 Pro forma vs Aggregate Accounts [certain]

| Measure | FY 2025 combined ratio | FY 2025 profit before tax |
|---|---|---|
| Pro forma (Lloyd's headline) | 87.6% | £10.6bn |
| Aggregate Accounts | 87.9% | £9.0bn |

The pro forma results present the market as if it were a single insurer. They exclude some items. Know which one a client is quoting.

---

## 5. Financial ratios and how to use them

| Ratio | Formula | FY 2025 market [certain] |
|---|---|---|
| **Loss ratio** | Net claims incurred ÷ net earned premium | |
| **Expense ratio** | (Acquisition costs + admin and operating costs) ÷ net earned premium | |
| **Combined ratio** | Loss ratio + expense ratio | 87.6% |
| **Underlying combined ratio** | Combined ratio excluding major claims (Lloyd's definition) | 81.8% (FY 2024: 79.1%) |
| **Major claims ratio** | Points of combined ratio from major events | 5.8% (FY 2024: 7.8%) |
| **Prior-year reserve releases** | Benefit to the combined ratio from releasing old reserves | 1.7 points (FY 2024: 2.4) |
| **Attritional loss ratio** | Ordinary claims, excluding major claims | 47.9% |
| **Expense ratio** | Acquisition plus operating costs | 35.6% (FY 2024: 34.4%) |
| **Return on capital** | Profit before tax ÷ average capital | 22% |
| **Investment return** | Investment income ÷ assets | £6.0bn of income |

**HY 2026** [certain]: GWP £34.7bn, combined ratio 90.8%, underlying 84.0%, major claims 6.8%, prior-year releases 3.5 points, expense ratio 36.4%, profit before tax £3.5bn, market-wide price change −6.7%. FY 2026 guidance: GWP £64bn ± 5%, combined ratio 90–95%.

### 5.1 Breaking down the expense ratio [likely]

| Part | Typical drivers | Can operations reduce it? |
|---|---|---|
| **Acquisition** (brokerage, coverholder commission) | Set by the market and the distribution mix | Only by changing mix or channel terms |
| **Admin** (people, systems, Lloyd's and Velonetic charges) | Rekeying, legacy systems, manual bordereaux | **Yes.** This is where operating models and technology help |

**Worked example: a 37% expense ratio** [illustrative]
- Acquisition 26 points + admin 11 points = 37.
- Cutting admin from 11 to 8.5 points saves 2.5 points.
- On £500m net earned premium, that is **£12.5m a year**.
- The acquisition part does not move unless the mix or terms change.

---

## 6. Capital routes for new entrants and investors

| Route | What it is | Speed and scale |
|---|---|---|
| **New syndicate with a new managing agent** | Full build | Slowest. Highest fixed cost |
| **Turnkey managing agent** | The new syndicate is run by an existing third-party managing agent | Faster. The agent's infrastructure is used |
| **Syndicate in a Box (SIAB)** | A simplified route for new syndicates under about £100m GWP in year one, incidental catastrophe exposure only, with a three-year plan. The 2023 guide also expected a net operating expense ratio below 35% by year three [certain] | Faster approval and lower fees. In practice, very few have been approved since 2020 [likely] |
| **Special Purpose Arrangement (SPA)** | A syndicate that writes a quota share of a host syndicate [certain] | Quick capacity for investors who rely on the host's expertise |
| **London Bridge (PCCs)** | London Bridge Risk PCC (2019) and London Bridge 2 (2023) let investors back Lloyd's through cells, outside the traditional FAL structure [certain] | **$2.9bn** across both platforms by 2025 [certain] |
| **Buying capacity** | Members buy capacity in syndicates through auctions or by agreement | Investor route, not underwriting |

---

## 7. Expert: questions that capital raises in the boardroom

| Question | Why it matters |
|---|---|
| "How much capital does each class use per £ of expected profit?" | Drives portfolio decisions |
| "What happens to our ECA if we buy more cat reinsurance?" | Capital efficiency |
| "Are our internal model assumptions in line with our actual losses?" | Model validation |
| "Which years of account are still open, and why?" | Legacy cost and capital lock-up |
| "How much of our profit is from prior-year releases?" | Quality of earnings |

---

## 8. KPIs and what good looks like

| KPI | Why |
|---|---|
| Return on capital (profit ÷ ECA) | Real value for members |
| Capital ratio (ECA ÷ GWP) by class | Capital intensity |
| Underlying vs headline combined ratio | Quality of results |
| Prior-year reserve releases as a % of profit | Sustainability |
| Admin expense ratio | Operating efficiency |

---

## 9. Common mistakes

1. Saying "Lloyd's balance sheet" as if Lloyd's were one insurer.
2. Thinking members share liability for each other. They do not. The Central Fund is discretionary.
3. Quoting pro forma and Aggregate Accounts numbers without saying which.
4. Saying "IFRS 17 for syndicates". Syndicate accounts are UK GAAP.
5. Promising a lower expense ratio from technology without splitting acquisition from admin.

---

## 10. Self-test

1. Name the three links in the Chain of Security, with 2025 amounts.
2. uSCR is £150m. What is the ECA?
3. What were the HY 2026 central and market-wide solvency ratios?
4. What is the difference between pro forma and Aggregate Accounts?
5. Which part of the expense ratio can operations reduce?
6. What is an SPA?

**Answers**

1. Syndicate assets £95.3bn; FAL £31.1bn; central assets £6.9bn (Central Fund £3.2bn).
2. £150m × 1.35 = £202.5m.
3. Central 503%, market-wide 199%.
4. Pro forma presents the market as one insurer, excluding some items. Aggregate Accounts add up the syndicates' audited accounts. The numbers differ.
5. The admin part.
6. A syndicate that writes a quota share of a host syndicate's business.

---

## 11. Sources

- [Lloyd's – Full year results 2025 (press release with ratio definitions)](https://www.lloyds.com/insights/media-centre/press-releases/lloyds-announces-full-year-results-2025)
- [Lloyd's – Half year results 2026](https://www.lloyds.com/insights/media-centre/press-releases/lloyds-announces-half-year-results-2026)
- [Lloyd's – Capital structure](https://www.lloyds.com/about-lloyds/investor-relations/capital-structure/)
- [Artemis – London Bridge reached $2.9bn in 2025](https://www.artemis.bm/news/lloyds-targets-more-flexibility-for-capital-entering-investing-london-bridge-hit-2-9bn-in-2025)
- [Freshfields – Lloyd's and the evolving UK insurance-linked securities landscape](https://www.freshfields.com/en/our-thinking/blogs/risk-and-compliance/connecting-capital-and-insurance-risk-lloyds-and-the-uks-evolving-insurance-la-102o4x4)
- [Lloyd's – Syndicate in a box](https://www.lloyds.com/about-lloyds/join-lloyds-market/underwriter/syndicate-in-a-box)
- [Lloyd's – Establishing a Syndicate in a Box guide (v6, Nov 2024)](https://assets.lloyds.com/media/52d1281a-62a3-4739-bf72-d8f9bf0adc8f/20241119%20-%20V6%20-%20Establishing%20a%20Syndicate%20in%20a%20Box%20Guide.pdf)
