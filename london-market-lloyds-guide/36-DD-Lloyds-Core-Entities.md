# Deep Dive 1.2a – Lloyd's Core Entities: Corporation, Managing Agents, Syndicates, Members

| | |
|---|---|
| **Roadmap reference** | Level 1, topic 1.2 – Lloyd's core entities |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 4–5 hours |
| **Related modules** | 02 Actors, 07 Capital, 21 Lloyd's end to end, 27 Benchmark, 35 London market vs Lloyd's |
| **Tags** | [certain] / [likely] / [guessing] as in Module 34 |

---

## 1. Basic: the four entities in one table

| Entity | One-line definition | Analogy-free test |
|---|---|---|
| **Corporation of Lloyd's** | The body that runs and oversees the market. It does not underwrite risk [certain] | It approves your plan and capital, but never takes a line on your slip |
| **Managing agent** | A PRA and FCA regulated company that runs one or more syndicates [certain] | It employs the underwriters, claims staff, actuaries and finance teams |
| **Syndicate** | A group of members that underwrites for one year of account under a number, such as Syndicate 2001. It is not a legal person [certain] | Its number appears on the slip with a line |
| **Member** | A capital provider: a corporate member, an individual Name, or an investor through a vehicle such as London Bridge [certain] | It carries the risk and receives the profit or loss |

Two supporting roles:
- **Members' agent**: advises individual Names on which syndicates to back, and manages their participation [likely].
- **Lloyd's Lab**: Lloyd's innovation programme for start-ups. It is a useful early radar for products and technology [certain].

---

## 2. Why it matters

- Each entity has different **decision rights**. The managing agent decides on risks. The Corporation decides whether the syndicate may trade and how much it may write. Members decide whether to provide capital.
- Each entity has a different **economic interest**. The managing agent earns fees and profit commission. Members earn underwriting and investment return. The Corporation earns subscriptions and charges, and protects the market's reputation, rating and Central Fund.
- Most Lloyd's consulting work is about the **interfaces between these entities**: business planning, capital, oversight, reporting and fees.

---

## 3. The Corporation of Lloyd's in depth

### 3.1 What it is and what it does

| Function | What it does | Consultant relevance |
|---|---|---|
| **Council of Lloyd's** | Governs the market under the Lloyd's Acts and makes byelaws. It delegates many functions to the Board of Lloyd's and the executive [likely] | Sets the rules every managing agent works under |
| **Oversight** | Business plan and capital approval, oversight against the Principles for Doing Business, and conduct and claims oversight. On 4 November 2026 Lloyd's announced that these teams will merge into one **Oversight and Performance** function [certain] | Your client's syndicate category drives how much oversight it gets |
| **Capital and Central Fund** | Sets the capital rules (uSCR × 1.35 = ECA), manages the central assets and the Central Fund, and holds the market rating [certain] | Capital efficiency conversations |
| **Market services** | Licences and tax guidance (Crystal+), coverholder approval (ATLAS), the delegated authority systems, market data [likely] | Systems your client must connect to |
| **Strategy and modernisation** | 2026 strategy with four drivers, one being "an efficient and flexible marketplace". Owns the response to the Blueprint Two sunset [certain] | Technology investment choices |

### 3.2 Principles-based oversight

- **13 Principles**, supported by a **Maturity Matrix** [certain].
- Each managing agent board signs an **annual Principles Board Attestation** [certain].
- Lloyd's rates each principle ("dimension"), then combines the ratings into one **syndicate category** [certain]:
  - **Outperforming**: needs "Meets Expectations" on all 13 Principles plus a performance test [certain].
  - **Good**.
  - **Moderate**: maps to "Marginally Below Expectations" [certain].
  - **Underperforming**: maps to "Below Expectations" [certain].
  - **Unacceptable**: maps to "Well Below Expectations" [certain].
- **Hurdle principles** (underwriting profitability, claims management, reserving, governance, risk management and reporting, culture) cap the category. A syndicate cannot be rated above its lowest hurdle principle [certain].
- Categories are **not published**, because they are commercially sensitive [certain]. During 2026 Lloyd's said it would clarify the benefits of the Good and Outperforming categories [certain].

**Expert nuance**: a client in "Moderate" or below will face more business plan challenge, more reviews and possibly limits on growth [likely]. Moving up one category is a valid consulting objective, with a clear return.

---

## 4. Managing agents in depth

### 4.1 What a managing agent does

| Area | Activities |
|---|---|
| Underwriting | Class plans, pricing, line sizes, lead and follow decisions, delegated authority |
| Claims | Lead and follow claims handling, reserving input, recoveries |
| Actuarial and capital | Reserving, internal model, uSCR, the Lloyd's Capital Return |
| Finance | Syndicate accounts (UK GAAP), year of account results, Lloyd's and PRA returns |
| Risk and compliance | Risk framework, Principles attestation, conduct, sanctions, Consumer Duty where relevant |
| Operations and IT | Policy admin, bordereaux, workbench, data, outsourcing (including to Velonetic) |
| Governance | A board with independent directors. Senior managers named under SM&CR |

### 4.2 How a managing agent earns money [likely; typical levels are guesses]

| Income | Paid by | Typical structure |
|---|---|---|
| **Managing agency fee** | Members of each syndicate | A percentage of capacity [guessing: often around 0.5–1.5%] |
| **Profit commission** | Members of each syndicate | A share of profit on each closed year [guessing: often 10–20%] |
| **Group return** (aligned capital) | Its own corporate member | Underwriting and investment profit on the group's own share |

**Aligned vs third-party capital** [likely]:
- **Aligned**: the managing agent's group owns the corporate member that provides most of the capital. Most large groups work like this (for example listed groups such as Beazley and Hiscox).
- **Third-party**: capital comes from other providers, such as Names, institutions or other insurers. Here the managing agent's fee and profit commission matter much more. **Turnkey** (third-party) managing agents run syndicates for capital providers that have no managing agent of their own.

### 4.3 Workflow: the annual business planning and capital cycle

```swimlane
title: Annual business plan and capital cycle
lanes: MA underwriting | MA actuarial | MA board | Lloyd's | Members
1 | Build class plans | Premium, rate, loss ratio | Summer: underwriters plan each class of business from the bottom up.
2 | Run capital model | SCR and uSCR | Late summer: actuaries calculate the capital needed for one year (SCR) and to final run-off (ultimate SCR, uSCR).
3 | Approve and submit | Plan and capital | Autumn: the board submits the Syndicate Business Forecast and Lloyd's Capital Return.
*4 | Challenge the plan | Questions and changes | Autumn: Lloyd's reviews and challenges. Growth classes get close attention.
3 | Revise the plan | If needed | The board sends a revised plan where Lloyd's asks for one.
*4 | Approve | ECA = uSCR x 1.35 | Late autumn: Lloyd's approves capacity and sets the Economic Capital Assessment (ECA) at uSCR plus 35%.
3 | Offer capacity | Next year of account | The managing agent offers capacity to members and members' agents.
5 | Lodge the funds | Coming into Line | Late November: members place Funds at Lloyd's to support their share.
4 | Permit to trade | From 1 January | The syndicate may start underwriting the new year of account.
```

| Step | Actor | What happens | Output | Typical timing [likely] | Where it breaks |
|---|---|---|---|---|---|
| 1 | Underwriting | Class plans built bottom-up | Premium, rate and loss ratio by class | Summer | Optimistic rate assumptions in a softening market |
| 2 | Actuarial | Internal model run | SCR and uSCR | Late summer | Model change approvals take too long |
| 3 | Board | Approves the plan and capital | Board papers | Early autumn | Weak challenge of growth plans |
| 4 | Managing agent | Submits the SBF and Lloyd's Capital Return | Returns to Lloyd's | Autumn | Data quality and late submissions |
| 5 | Lloyd's | Reviews and challenges | Questions and requested changes | Autumn | Growth classes under market scrutiny |
| 6 | Lloyd's | Approves plan and capital | Approved stamp capacity and ECA | Late autumn | Conditions on growth |
| 7 | Members | Provide FAL by Coming into Line (CIL) | FAL lodged | Late November [likely] | A capital provider pulls out |
| 8 | Syndicate | Starts underwriting the new year of account | 1 January start | 1 January | |

### 4.4 Workflow: the year of account lifecycle

```mermaid
flowchart LR
 A[Year 1: policies incept and are written] --> B[Year 2: premiums earn, claims develop]
 B --> C[Year 3: reserves tested]
 C --> D{Acceptable RITC available at 36 months?}
 D -->|Yes| E[Year closes by RITC, result paid to members]
 D -->|No| F[Year stays open, capital tied up]
```

**Expert nuance** [likely]: an open year is a warning sign. It keeps members' capital tied up and blocks profit release. It often happens with long-tail casualty or with exposure that is hard to reserve. Legacy specialists offer RITC to third-party syndicates to close such years.

---

## 5. Syndicates in depth

### 5.1 Types of syndicate

| Type | What it is | When used | Key rules |
|---|---|---|---|
| **Standard syndicate** | A full syndicate run by a managing agent | Most of the market | Full Lloyd's approval and oversight |
| **Syndicate-in-a-Box (SIAB)** | A new, focused syndicate that a managing agent runs, with a lighter entry process | New entrants with a narrow plan | Writes **less than £100m GWP in year one**, with only incidental catastrophe exposure. Approval depends on an initial **three-year plan**. Faster approval and a lower Lloyd's application fee [certain]. Only one SIAB (Munich Re's, now inactive) was approved after 2020, according to Insurance Insider [likely] |
| **Special Purpose Arrangement (SPA)** | A syndicate that takes a fixed quota share of a host syndicate's business | Third-party capital (sidecar style) | Follows the host's underwriting. The host's managing agent usually runs it [likely] |
| **Captive or consortium syndicates** | A syndicate set up for one group's risks, or a group of syndicates sharing a book | Specialist uses | Specific Lloyd's requirements [likely] |

### 5.2 Workflow: setting up a new syndicate or SIAB

```mermaid
sequenceDiagram
  participant ENT as New entrant and capital provider
  participant MA as Managing agent, own or turnkey
  participant LLY as Lloyd's new entrants team
  participant PRA as PRA and FCA
  ENT->>MA: Proposal: classes, plan, team, capital
  MA->>LLY: Early engagement and appetite check
  LLY->>MA: In-principle view on fit with market appetite
  MA->>LLY: Full application with three-year business plan and capital
  LLY->>MA: Review: plan, people, systems, governance
  MA->>PRA: Change in control or new authorisation if needed
  LLY->>MA: Approval subject to conditions
  ENT->>LLY: Funds at Lloyd's lodged
  MA->>LLY: Syndicate number issued, underwriting starts
```

**Expert nuance** [likely]: a traditional new syndicate takes about 12–24 months to build. Lloyd's markets the SIAB as faster. In practice, many entrants choose a **turnkey managing agent** with a standard syndicate. At 31 December 2025 there were 103 syndicates, 7 SPAs and only 6 SIABs [certain], so the SIAB is a niche route.

---

## 6. Members in depth

| Member type | Who | Liability | Share of capital |
|---|---|---|---|
| **Corporate member** | A company, usually owned by an insurance group, a private equity fund or an investor | Limited to the company's assets | Most of the market's capital [certain] |
| **Name (individual)** | A private individual | Unlimited for older Names. Most now hold through limited liability vehicles (NameCos or LLPs) [likely] | A small and shrinking share [certain] |
| **Institutional investor** | Pension funds, ILS funds, sovereign funds | Limited to the cell or vehicle | Growing, through London Bridge cells and capital-backed syndicates [likely] |

**London Bridge** [likely]: a Lloyd's platform with two protected cell companies: London Bridge Risk PCC (2019) and London Bridge 2 PCC (approved 2023). An investor funds a cell, and the cell provides FAL or syndicate-level reinsurance. Each cell's assets and liabilities are ring-fenced. In total, about $2.9bn has been invested through London Bridge.

**Members' agents** [likely]: advise Names on syndicate choice, handle their capacity, attend capacity auctions and deal with Lloyd's on their behalf.

**Capacity auctions** [likely]: Names can buy and sell rights to participate on certain syndicates in annual Lloyd's capacity auctions. The price of capacity shows what the market thinks of a syndicate's future profit.

---

## 7. Worked example: who earns what on one syndicate year

Syndicate 9999 has £200m stamp capacity. It is backed by an aligned corporate member (70%) and third-party Names (30%). The year closes with a 10% profit on capacity, which is £20m before the agency fee and profit commission [illustrative].

| Party | Calculation | Amount |
|---|---|---|
| Managing agency fee on the Names' share | £60m × 1% [guessing] | £0.6m |
| Profit commission on the Names' share | £6m × 15% [guessing] | £0.9m |
| Names' net profit | £6m − £0.9m − £0.6m | £4.5m |
| Corporate member profit (aligned, no profit commission) | 70% of £20m | £14m |

**What this shows**: on aligned capital, the group keeps the whole profit. On third-party capital, the managing agent earns fees whatever the result, and profit commission only in good years. That changes how the managing agent views risk and cost.

---

## 8. KPIs by entity

| Entity | KPI | Source |
|---|---|---|
| Corporation | Market combined ratio (FY2025 87.6%, HY2026 90.8%); central solvency (503% at HY2026) [certain] | Lloyd's results |
| Managing agent | Syndicate category; expense ratio; plan accuracy | Lloyd's oversight letters (private); syndicate accounts |
| Syndicate | Combined ratio by year of account; reserve releases; open years | Syndicate accounts; Module 27 benchmark |
| Members | Return on capacity; capacity auction price (for Names' syndicates) | Members' agents' reports |

---

## 9. Common mistakes and red flags

1. Calling a syndicate a company. It has no legal personality.
2. Forgetting that **Lloyd's approves the plan**. A managing agent cannot simply decide to double a class.
3. Mixing the **managing agent's** P&L with the **syndicate's** results. They are different entities.
4. Treating the SIAB as the normal entry route. Only 6 existed at 31 December 2025, against 103 syndicates [certain].
5. Quoting syndicate categories as public. They are not published.

---

## 10. Consultant's toolkit

| Ask the | Question | Why |
|---|---|---|
| Managing agent CEO | "What stops you from moving up one syndicate category?" | Links oversight to growth |
| CFO | "How much of your capital is aligned, and how much third-party?" | Shows what drives incentives |
| CUO | "Which class plans did Lloyd's challenge this year, and why?" | Exposes plan quality and market scrutiny |
| Chief Actuary | "How long does an internal model change take to approve?" | Capital agility |
| Head of Operations | "Which Lloyd's returns take the most effort?" | Reporting cost, a good automation target |

**Hypotheses to test**:
- Plan accuracy (actual vs plan premium and loss ratio) predicts the syndicate category.
- Reporting to Lloyd's and the PRA uses 10–15% of finance capacity [guessing].

**AI and data levers**: automated plan-versus-actual monitoring, automatic assembly of Lloyd's returns from one data store, and evidence packs for the Principles attestation.

---

## 11. Self-test

1. Does the Corporation of Lloyd's underwrite risk?
2. What are the five syndicate categories?
3. What is a hurdle principle?
4. What is the year-one GWP limit for a SIAB?
5. What is the difference between aligned and third-party capital?
6. When does a year of account normally close, and how?
7. What does an SPA do?

**Answers**

1. No. It oversees the market and manages central assets.
2. Outperforming, Good, Moderate, Underperforming, Unacceptable.
3. A principle whose rating caps the overall syndicate category: underwriting profitability, claims, reserving, governance, risk management and reporting, culture.
4. Less than £100m GWP in year one.
5. Aligned capital comes from the managing agent's own group. Third-party capital comes from others, such as Names or institutions, who pay fees and profit commission.
6. At 36 months, by reinsurance to close (RITC) into a later year or another syndicate.
7. It takes a fixed quota share of a host syndicate's business, usually for third-party capital.

---

## 12. Sources

- [Lloyd's – Oversight framework](https://www.lloyds.com/conducting-business/market-oversight)
- [Lloyd's – Principles-based oversight FAQs](https://www.lloyds.com/conducting-business/market-oversight/principles-for-doing-business-at-lloyds/faqs)
- [Lloyd's – 2026 Market Oversight Plan](https://assets.lloyds.com/media-651c0e64-c1d0-4f97-90f7-883c69fe2ef2/3e0cd527-a6fe-4dc0-91ff-e09182cb37e1/2026%20Market%20Oversight%20Plan.pdf)
- [Lloyd's – Principles summary of revisions for 2025](https://assets.lloyds.com/media/b0a971ef-c3d6-42bb-b3b5-ca2208968113/Principles%20-%20Summary%20of%20revisions%20for%202025%20-%2028%20November%202024.pdf)
- [Lloyd's – Establishing a Syndicate in a Box guide (V6, November 2024)](https://assets.lloyds.com/media/5cc2ad71-ac0e-43a1-aaa6-38829bf1a5a3/20241119%20-%20V6%20-%20Establishing%20a%20Syndicate%20in%20a%20Box%20Guide.pdf)
- [Lloyd's – Syndicate in a box](https://www.lloyds.com/about-lloyds/join-lloyds-market/underwriter/syndicate-in-a-box)
- [Lloyd's – Compare options for joining](https://www.lloyds.com/join-lloyds-market/underwriter/compare-options)
- [Insurance Insider – Syndicate-in-a-box: stepping stone or failed experiment?](https://www.insuranceinsider.com/behind-the-paywall/syndicate-in-a-box-useful-stepping-stone-or-failed-experiment?hsLang=en)
- [Sovereign – Greenlight Re syndicate in a box](https://sovereignmagazine.com/article/lloyds-syndicate-in-a-box-greenlight-3456)
- [Lloyd's – London Bridge 2 overview](https://assets.lloyds.com/media/1d609fbe-78c2-47d4-bcf9-5dd9a8126785/London%20Bridge%202%20Overview.pdf)
- [Artemis – London Bridge hit $2.9bn in 2025](https://www.artemis.bm/news/lloyds-targets-more-flexibility-for-capital-entering-investing-london-bridge-hit-2-9bn-in-2025)
- [Lloyd's – Capital structure](https://www.lloyds.com/about-lloyds/investor-relations/capital-structure/)
- [Lloyd's – Simplifies structure (Oversight and Performance function)](https://www.lloyds.com/insights/media-centre/press-releases/lloyds-simplifies-structure-as-part-of-strategy-to-increase-competitiveness)
- [Lloyd's – How the market works (market counts at 31 December 2025)](https://www.lloyds.com/about-lloyds/our-market/lloyds-market)
