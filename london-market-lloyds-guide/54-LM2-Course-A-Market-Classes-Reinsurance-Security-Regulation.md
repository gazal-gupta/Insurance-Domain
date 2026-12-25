# LM2 Course, Part A: Market Parties, Classes, Reinsurance, Security and Regulation (LO1–LO5)

> **Course:** CII LM2 – London Market Insurance Principles and Practices
> **Qualification:** "LM" stands for **London Market**. LM1, LM2 and LM3 are the CII London Market units. LM1 alone gives the CII Award in London Market Insurance; LM2 and LM3 count towards the CII Certificate in Insurance [likely].
> **This part covers:** Learning outcomes 1 to 5 (16 of 55 standard questions, plus case-study questions)
> **Syllabus used:** the official CII 2027 syllabus and indicative content, examined 1 January to 31 December 2027 [certain]. The 2027 content is the same as 2026, apart from small wording changes [certain].
> **Label key:** every heading such as **[LM2 3.02.01]** is the CII indicative content code. Search the app for a code to find it.
> **Videos and posts:** [Module 60](60-Learn-from-YouTube-and-LinkedIn.md) lists YouTube videos and LinkedIn posts for these codes, with what is out of date.

---

## How to use this course

1. **Read in code order.** Each code is one thing the examiner can test.
2. **For each code, read three layers:**
   - **Exam point:** what you must know for the MCQ.
   - **How it works in London:** the real process and actors.
   - **Consultant view:** why a client cares. You need this layer in client meetings, not in the exam.
3. **Do the practice questions** at the end of each learning outcome before moving on.
4. **Check the CII "qualification update"** on the unit page before your exam. Figures such as tax rates and award limits change, and the exam uses the law in force at the exam date [certain].

**Exam format (2027)** [certain]: 55 standard multiple choice questions, plus 4 case studies of 5 questions each (75 questions in total), in 2 hours. The examiner can move each learning outcome up or down by about 2 questions.

| LO | Topic | Standard questions | Where in this course |
|---|---|---|---|
| 1 | Business nature of the London Market | 1 | Part A (this module) |
| 2 | Main classes of insurance | 3 | Part A |
| 3 | Reinsurance | 3 | Part A |
| 4 | Market security | 3 | Part A |
| 5 | Regulatory and legal requirements | 6 | Part A |
| 6 | Insurance intermediation | 6 | [Part B](55-LM2-Course-B-Intermediation-Underwriting-Conduct-of-Business.md) |
| 7 | The underwriting function | 7 | Part B |
| 8 | How business is conducted | 14 | Part B |
| 9 | Delegated underwriting | 4 | [Part C](56-LM2-Course-C-Delegated-Underwriting-Claims-Complaints.md) |
| 10 | Claims handling | 4 | Part C |
| 11 | Complaints and individual regulation | 4 | Part C |

---

# LO1 – Understand the business nature of the London Market (about 1 question)

**Assessment criterion 1.1:** Examine and explain the principal parties within the London Market and their relationships with each other and their clients.

```mermaid
flowchart LR
  CL[Client or cedant] -->|appoints as its agent| RB[Retail or producing broker]
  RB -->|passes the risk| WB[London wholesale broker]
  CL -->|large clients go direct| WB
  WB -->|presents and places| LLY[Lloyd's syndicates]
  WB -->|presents and places| CO[Company market insurers]
  MGA[MGA or coverholder] -->|binds under delegated authority| LLY
  MGA -->|binds under delegated authority| CO
  CAP[Captive insurer] -->|buys reinsurance| LLY
  MUT[P and I clubs and mutuals] -->|buy reinsurance| CO
```

### [LM2 1.01.01] Subscription market

- **Exam point:** in a subscription market, several insurers each take a **percentage share** of one risk. Each is liable only for its own share. Liability is **several, not joint** [certain]. One insurer, the **lead**, sets the terms. The others **follow**.
- **How it works in London:** the broker builds one Market Reform Contract (MRC). The lead underwriter agrees terms and writes its line (for example 20%). The broker then takes the slip to followers until the lines add up to 100% or more. If the lines exceed 100%, they are **signed down** proportionally (see [Module 39](39-DD-Subscription-Principles-and-Terminology.md)).
- **Why it exists:** many London risks are too large or too unusual for one balance sheet. Examples are an offshore oil platform, a satellite launch or a fleet of aircraft. Sharing spreads the risk and lets each insurer hold a diversified portfolio.
- **Consultant view:** subscription creates repeated work. Every follower checks the same data. This is the main driver of London's high admin cost and the reason for algorithmic "smart follow" tools.

### [LM2 1.01.02] Company market

- **Exam point:** the company market is the insurance and reinsurance **companies** that write London business outside Lloyd's. Many are subsidiaries or branches of international groups. Their trade body is the **International Underwriting Association (IUA)** [certain].
- **Key difference from Lloyd's:** a company is one legal entity backed by its own balance sheet. A Lloyd's syndicate is not a legal entity. It is backed by its members' capital and the Lloyd's chain of security (see [LM2 4.02.01]).
- **Processing:** company business can be processed through Velonetic (bureau) or directly by the insurer (non-bureau).
- See [Module 35](35-DD-London-Market-vs-Lloyds.md) for the full comparison.

### [LM2 1.01.03] Brokers – wholesale and retail

| Broker type | Who they serve | London role |
|---|---|---|
| **Retail broker** | The end client (the insured) | Collects information, advises, and passes the risk to a wholesale broker if it has no London access |
| **Wholesale broker** | Other brokers (retail brokers) | Places the risk in London. Often a **Lloyd's broker** (registered to deal with syndicates) |
| **Reinsurance broker** | Insurers buying reinsurance | Designs and places treaty and facultative programmes |

- **Exam point:** the broker is normally the **agent of the insured**, not of the insurer [certain]. There are exceptions, for example when the broker holds a binding authority (see [LM2 7.02.02]).
- At 31 December 2025 there were **401 registered Lloyd's brokers** [certain].

### [LM2 1.01.04] Managing general agents

- **Exam point:** an MGA is an intermediary that has been given **underwriting authority** by an insurer. It can quote, bind and often issue documents and handle claims, within limits set by the insurer.
- **At Lloyd's:** an MGA must be approved as a **coverholder** before it can bind on behalf of a syndicate [certain]. At 31 December 2025 there were **3,015 approved coverholders** [certain].
- **Why insurers use MGAs:** access to local or niche business, specialist underwriting teams, and lower fixed cost. The price is less control and dependence on the MGA's data.
- Full detail: [Module 44](44-DD-Delegated-Authority.md) and LO9 in [Part C](56-LM2-Course-C-Delegated-Underwriting-Claims-Complaints.md).

### [LM2 1.01.05] International organisations operating in the London Market

- **Exam point:** many international insurers and reinsurers have London branches or subsidiaries. They come for the specialist talent, the broker network and access to global business.
- **Examples of types:** European and Bermudian reinsurers, US specialty groups, Japanese insurers with London branches.
- **Why it matters:** after Brexit, a UK branch of a non-UK insurer needs PRA authorisation as a third-country branch [certain]. Lloyd's set up **Lloyd's Insurance Company S.A.** (Lloyd's Europe) in Brussels to keep writing EEA business [certain].

### [LM2 1.01.06] Mutual insurers

- **Exam point:** a mutual is owned by its **policyholders (members)**, not shareholders. Profits go back to members, often as reduced premiums or returns.
- **London example:** **Protection and Indemnity (P&I) clubs** insure shipowners' third-party liabilities, such as crew injury, pollution and cargo damage. Members can be asked for **supplementary calls** if claims are higher than expected [certain].
- The International Group of P&I Clubs pools large claims between clubs and buys a large reinsurance programme in the London market [certain].

### [LM2 1.01.07] Captive insurers

- **Exam point:** a captive is an insurance company **owned by a non-insurance group** to insure that group's own risks.
- **Why companies set them up:** cheaper cover for predictable losses, direct access to the reinsurance market, cover where the market will not offer it, and better control of claims.
- **London link:** captives **buy reinsurance** in London. Domiciles include Bermuda, Guernsey, the Isle of Man and some US states. The UK has consulted on a captive regime [likely].

**LO1 practice question**
1. A Lloyd's syndicate writes 25% of a £100m risk. Another insurer on the same slip becomes insolvent. How much can the insured claim from the syndicate on a £40m loss?
   - **Answer:** £10m (25% of £40m). Liability is several, not joint, so the syndicate does not pay the failed insurer's share.

---

# LO2 – Understand the main classes of insurance written in the London Market (about 3 questions)

### [LM2 2.01.01] Main incentives for choosing the London Market

| Incentive | What it means for the client |
|---|---|
| **Capacity** | Large limits are available from many insurers in one place |
| **Expertise** | Specialist underwriters for rare or complex risks |
| **Innovation** | New covers are written first in London, for example cyber in the late 1990s and parametric products |
| **Speed and access** | Face-to-face meetings with decision makers in one building |
| **Security** | Strong ratings: Lloyd's is rated A+ by AM Best and AA- by S&P, Fitch and KBRA [certain] |
| **Global licences** | Lloyd's can write business in more than 200 countries and territories [likely] |
| **Flexible wordings** | Bespoke contracts for one-off risks |

### [LM2 2.02.01] Marine

| Sub-class | What is insured | Typical loss or liability |
|---|---|---|
| **Hull and machinery** | The ship | Sinking, fire, collision, grounding |
| **Cargo** | Goods in transit, by sea, air or land | Theft, damage in handling, sinking of the vessel |
| **Marine liability, including P&I** | Shipowner, charterer, port, terminal | Crew injury, pollution, wreck removal, damage to cargo |
| **War and political** | Ships and cargo in war zones | Seizure, mines, missiles |
| **Specie** | Cash, gold, valuables in transit or in vaults | Theft, robbery |
| **Energy** | Offshore rigs, platforms, pipelines | Blowout, fire, control of well, removal of wreck |

- **Exam trap:** **general average** is a marine principle where all parties to a sea voyage share a loss deliberately made to save the voyage (for example cargo thrown overboard). It is calculated by an **average adjuster** [certain] (see [LM2 10.02.05]).

### [LM2 2.02.02] Aviation

| Sub-class | What is insured | Typical loss |
|---|---|---|
| **Aircraft hull** | The aircraft | Crash, ground damage |
| **Aviation liability** | Passenger and third-party liability | Death and injury claims after a crash |
| **Airport and product liability** | Airports, manufacturers, service providers | A part failure causing a crash |
| **Space** | Satellites at launch and in orbit | Launch failure, loss of function in orbit |
| **Aviation war** | Hull and liability for war and terrorism | Hijack, seizure |

- **Key point:** aviation is low frequency, high severity. One crash can produce very large hull and liability claims at the same time. That is why it is subscribed and heavily reinsured.

### [LM2 2.02.03] Non-marine

Non-marine covers everything that is not marine or aviation. Main London classes:

| Class | Example |
|---|---|
| **Property** | Large commercial property, including catastrophe-exposed US property |
| **Casualty and liability** | General liability, product liability, employers' liability |
| **Professional indemnity** | Lawyers, accountants, architects |
| **Directors and officers (D&O)** | Claims against directors for wrongful acts |
| **Financial institutions** | Bankers' blanket bond, crime |
| **Cyber** | Data breach, ransomware, business interruption from IT failure |
| **Political risk and trade credit** | Confiscation, non-payment by a foreign buyer |
| **Terrorism** | Standalone terrorism property cover |
| **Contingency** | Event cancellation, non-appearance |
| **Personal accident and kidnap and ransom** | Specialist personal covers |

See [Module 45](45-DD-Specialty-Classes.md) for the claims drivers in each class.

### [LM2 2.03.01] Diversification of risk

- **Exam point:** diversification means writing risks that are **not likely to produce losses at the same time**. The total risk of the portfolio is then lower than the sum of its parts.
- **How underwriters diversify:**
  - by **class** (property, marine, liability);
  - by **geography** (not all US hurricane);
  - by **size of line** (smaller lines on many risks rather than large lines on a few);
  - by **duration** (short-tail and long-tail).
- **Example:** a syndicate writing only Florida property could lose its whole year in one hurricane. Adding European property and marine cargo reduces that risk, because those losses are not caused by the same event.

### [LM2 2.03.02] Portfolio management

- **Exam point:** portfolio management is the **ongoing control** of the whole book: what to write, how much, at what price, and what reinsurance to buy.
- **Tools:**
  - **Business plan** (target premium and loss ratio by class, see LM3).
  - **Line size limits** and **aggregate limits** by zone.
  - **Exposure management** and catastrophe models (see [LM2 7.05.01]).
  - **Reinsurance** to cap large losses.
  - **Rate monitoring** to check price adequacy.
- **Consultant view:** the best syndicates review the portfolio monthly against plan. Weak ones look only at year end, when it is too late to change the mix.

**LO2 practice questions**
1. Which party calculates general average contributions? **Answer:** an average adjuster.
2. Why would a syndicate write marine cargo alongside US property? **Answer:** to diversify. Cargo losses are not driven by the same catastrophe events as US property, so the combined portfolio is less volatile.

---

# LO3 – Understand reinsurance within the insurance market (about 3 questions, often calculations)

**Assessment criteria:** 3.1 methods of reinsurance and their differences; 3.2 calculate amounts ceded and claims recoverable.

```mermaid
flowchart TD
  RI[Reinsurance] --> FAC[Facultative: one risk at a time]
  RI --> TR[Treaty: a whole portfolio]
  FAC --> FP[Proportional fac]
  FAC --> FN[Non-proportional fac excess]
  TR --> QS[Quota share]
  TR --> SU[Surplus]
  TR --> XL[Excess of loss: risk or catastrophe]
  TR --> SL[Stop loss]
```

### [LM2 3.01.01] Treaty reinsurance

- **Exam point:** a treaty is an agreement covering a **defined class or portfolio** for a period, usually 12 months. The cedant must cede all risks within the treaty terms, and the reinsurer must accept them. It is **obligatory on both sides** [certain].
- **Benefit:** automatic cover. The cedant does not need to place each risk.
- **London practice:** most treaties renew on fixed dates, mainly **1 January**, with large renewals also on 1 April (Japan), 1 June (Florida) and 1 July [certain].

### [LM2 3.01.02] Facultative reinsurance

- **Exam point:** facultative ("fac") reinsurance covers **one individual risk**. The cedant offers it, and the reinsurer is free to accept or decline [certain].
- **When used:** a risk too large for the treaty, a risk excluded by the treaty, or a very unusual risk.
- **Downside:** slow and costly to place, because each risk is negotiated separately.
- **Facultative obligatory (fac/oblig):** the cedant **may** choose to cede, but the reinsurer **must** accept. This exposes the reinsurer to adverse selection [certain].

### [LM2 3.01.03] Proportional reinsurance

- **Exam point:** the reinsurer takes a **fixed share** of premium and the **same share** of every loss [certain].
- **Quota share:** the same percentage on every risk in the portfolio.
- **Surplus:** the share varies by risk. The cedant keeps a fixed amount (a **line**) and cedes the rest, up to a number of lines.
- **Ceding commission:** the reinsurer pays the cedant a commission to cover its acquisition and admin costs. A **profit commission** may also be paid if the treaty is profitable.

### [LM2 3.01.04] Non-proportional reinsurance

- **Exam point:** the reinsurer pays only when a loss **exceeds a retention** (the excess point or deductible), up to a limit [certain]. Premium is not shared in proportion. It is priced separately, often as a **rate on line**.
- **Types:**
  - **Risk excess of loss:** protects against a large loss on one risk.
  - **Catastrophe excess of loss:** protects against many losses from one event, such as a hurricane.
  - **Stop loss (aggregate excess of loss):** protects the whole year's loss ratio above a set level, for example 110% to 140%.
- **Reinstatements:** after a loss, the limit can be **reinstated** (restored), usually for an extra premium.

### [LM2 3.01.05] Benefits of one type of reinsurance over another

| Need of the cedant | Best fit | Why |
|---|---|---|
| Grow with limited capital | **Quota share** | Cuts the capital needed for every risk, and the commission funds expenses |
| Write larger risks | **Surplus** | Increases the largest risk the cedant can accept |
| Cap the largest single loss | **Risk excess of loss** | Keeps small losses, cedes only the large part |
| Protect against catastrophes | **Catastrophe excess of loss** | One event triggers the cover |
| Protect the year's result | **Stop loss** | Caps the overall loss ratio |
| One unusual risk | **Facultative** | Tailored to that risk |

- **Exam trap:** quota share **cedes good business as well as bad**. The cedant gives away profit on small, profitable risks. Excess of loss keeps that profit but costs more per unit of protection.

### [LM2 3.01.06] Reinsurance programme construction

- **Exam point:** cedants usually combine several types in a **programme**. A common order is:
  1. **Facultative** for risks outside the treaties.
  2. **Proportional treaty** (quota share or surplus).
  3. **Risk excess of loss** on the retained part.
  4. **Catastrophe excess of loss** in layers on the net retained portfolio.
  5. Sometimes **stop loss** on top.
- **Layering:** catastrophe cover is bought in **layers**, for example £10m xs £5m, £20m xs £15m, £40m xs £35m. Each layer can have different reinsurers and prices. Lower layers are hit more often, so they cost more as a rate on line.
- **"Inures to the benefit":** the programme must state which cover applies first. For example, the quota share recovery is usually deducted before the excess of loss applies.

```mermaid
flowchart BT
  R[Cedant retention: first 5m of each event] --> L1[Layer 1: 10m xs 5m]
  L1 --> L2[Layer 2: 20m xs 15m]
  L2 --> L3[Layer 3: 40m xs 35m]
```

### [LM2 3.02.01] Calculate premiums and claims for proportional reinsurance

**Worked example 1 – quota share** [illustrative]
A cedant has a 40% quota share. Gross premium is £5m. Ceding commission is 25%.

| Item | Calculation | Result |
|---|---|---|
| Premium ceded | £5m × 40% | **£2m** |
| Premium retained | £5m − £2m | £3m |
| Ceding commission received | £2m × 25% | **£500,000** |
| Loss of £1.5m: recovery | £1.5m × 40% | **£600,000** |
| Net retained loss | £1.5m − £600,000 | £900,000 |

**Worked example 2 – surplus** [illustrative]
Retention (one line) = £1m. Treaty = 9 lines. Total capacity = £10m.

| Risk sum insured | Retained | Ceded | Ceded share |
|---|---|---|---|
| £800,000 | £800,000 | 0 | 0% (below one line) |
| £4m | £1m | £3m | **75%** |
| £10m | £1m | £9m | 90% |
| £12m | £1m | £9m | Treaty full; **£2m** must be placed elsewhere, for example facultative |

On the £4m risk, a loss of £800,000 gives a recovery of 75% = **£600,000**. Premium on that risk is also shared 25/75.

**Exam trap:** for surplus, work out the **ceded percentage from the sum insured first**, then apply it to both premium and loss. Do not apply the line to the loss directly.

### [LM2 3.02.02] Calculate premiums and claims for non-proportional reinsurance

**Worked example 3 – excess of loss £4m xs £1m** [illustrative]

| Loss | Cedant pays | Reinsurer pays |
|---|---|---|
| £800,000 | £800,000 | £0 (below the £1m excess) |
| £3m | £1m | **£2m** |
| £7m | £1m + £2m above the limit = £3m | **£4m** (layer exhausted) |

**Worked example 4 – rate on line and reinstatement** [illustrative]
- Premium £400,000 for a £4m layer. **Rate on line** = £400,000 ÷ £4m = **10%**.
- **Payback period** = 1 ÷ rate on line = 10 years.
- A £2m recovery with one reinstatement at **100%, pro rata as to amount**: reinstatement premium = £400,000 × (£2m ÷ £4m) = **£200,000**.
- If the reinstatement is also **pro rata as to time**, and the loss happens with 6 months left, the premium is £200,000 × 6/12 = £100,000.

**Worked example 5 – programme with quota share inuring to excess of loss** [illustrative]
A £10m gross loss. A 30% quota share applies first, then a £5m xs £2m excess of loss on the retained part.
1. Quota share recovery: £10m × 30% = £3m. Retained after quota share: £7m.
2. Excess of loss recovery: £7m − £2m = £5m, which equals the £5m limit. Recovery £5m.
3. Net to cedant: £7m − £5m = **£2m**.

**LO3 practice questions**
1. A surplus treaty has a £500,000 line and 4 lines of capacity. A risk has a £2m sum insured. What share is ceded? **Answer:** retention £500,000, ceded £1.5m, which is **75%**.
2. A cat layer of £10m xs £10m costs £1.5m. What is the rate on line? **Answer:** 15%.
3. Which type of reinsurance lets the cedant decide whether to cede, but obliges the reinsurer to accept? **Answer:** facultative obligatory.

---

# LO4 – Understand market security (about 3 questions)

### [LM2 4.01.01] What assets are

- **Exam point:** assets are **what the insurer owns or is owed**. Examples: investments (bonds, shares, cash), premiums owed by brokers, reinsurance recoveries due, property and equipment.
- **Insurance point:** reinsurance recoverables are a large asset for many London insurers. If a reinsurer fails, this asset falls in value. This is **credit risk**.

### [LM2 4.01.02] What liabilities are

- **Exam point:** liabilities are **what the insurer owes**. The largest are **technical provisions** (also called reserves):
  - **claims reserves** for claims already incurred, including IBNR;
  - **unearned premium reserves** for cover still to be provided.
- Other liabilities: money owed to reinsurers, tax, borrowings.

### [LM2 4.01.03] What a solvency margin is used for and how to calculate it

- **Exam point:** the solvency margin is the **excess of assets over liabilities**. It is the buffer that protects policyholders if claims are worse than expected [certain].
- **Formula:** solvency margin = assets − liabilities.
- **Solvency ratio** = available capital (own funds) ÷ required capital (the Solvency Capital Requirement, SCR).

**Worked example** [illustrative]

| Item | £m |
|---|---|
| Total assets | 1,200 |
| Total liabilities | 900 |
| **Solvency margin (own funds)** | **300** |
| Solvency Capital Requirement | 200 |
| **Solvency ratio** | 300 ÷ 200 = **150%** |

A ratio above 100% means the insurer meets the regulatory requirement. At Lloyd's, the market-wide solvency ratio was **200%** at the end of 2025, and the central solvency ratio was **496%** [certain].

### [LM2 4.01.04] Solvency II

- **Exam point:** Solvency II is the EU **risk-based** capital regime for insurers, in force from **1 January 2016** [certain]. The UK has replaced it with **Solvency UK**, with the main reforms in force from **31 December 2024** [certain]. The structure is the same. The exam syllabus still uses the name Solvency II.
- Detail of the three pillars: see [LM2 5.04.02].

### [LM2 4.01.05] Basic accounting content such as GAAP

- **Exam point:** **GAAP** means **Generally Accepted Accounting Principles**: the rules that say how accounts are prepared in a country. UK GAAP (FRS 102 and FRS 103 for insurance) and **IFRS** (including **IFRS 17** for insurance contracts, effective 1 January 2023) are the main frameworks [certain].
- **Main statements:** balance sheet (assets, liabilities, equity), income statement (profit or loss) and cash flow statement. LM3 covers these in more depth (see [Module 58](58-LM3-Course-B-Business-Planning-Capital-Pricing.md)).
- **Lloyd's specific:** Lloyd's publishes **pro forma** results on an annual accounting basis, plus **aggregate accounts** of all syndicates [certain].

### [LM2 4.01.06] Criteria used to measure financial performance

| Measure | Formula | What it tells you |
|---|---|---|
| **Loss ratio** | Incurred claims ÷ net earned premium | Underwriting quality |
| **Expense ratio** | Expenses (acquisition plus admin) ÷ net earned premium | Cost efficiency |
| **Combined ratio** | Loss ratio + expense ratio | Below 100% = underwriting profit |
| **Investment return** | Investment income ÷ invested assets | Return on the float |
| **Return on capital** | Profit ÷ capital | Return for capital providers |
| **Solvency ratio** | Own funds ÷ SCR | Financial strength |

**Lloyd's 2025 example** [certain]: combined ratio **87.6%**, expense ratio **35.6%**, profit before tax **£10.6bn**, return on capital **22%**.

### [LM2 4.01.07] Economic capital assessment model

- **Exam point:** an economic capital model estimates **how much capital the insurer needs** to survive extreme losses, based on its own risks. Under Solvency II and Solvency UK, the SCR is calibrated to a **1-in-200-year** event over one year (99.5% confidence) [certain].
- **Two approaches:** the **standard formula** set by the regulator, or an **internal model** approved by the regulator. Lloyd's syndicates use internal models, approved by Lloyd's [certain].
- **At Lloyd's:** each syndicate's model produces an ultimate SCR (uSCR). Lloyd's adds a **35% economic uplift**, so each member's capital requirement (ECA) is the uSCR × 1.35 [certain]. Example: uSCR £200m gives ECA £270m.

### [LM2 4.02.01] Purpose and benefits of the Lloyd's chain of security and Lloyd's Central Fund

```mermaid
flowchart TB
  L1[Link 1: Syndicate assets in premium trust funds] --> L2[Link 2: Members' funds at Lloyd's]
  L2 --> L3[Link 3: Central assets, including the Central Fund]
```

| Link | What it is | Size at 31 Dec 2025 [certain] |
|---|---|---|
| **1. Syndicate level assets** | Premiums and assets held in each syndicate's premium trust funds | £95.3bn |
| **2. Members' funds at Lloyd's (FAL)** | Capital each member lodges to support its share of syndicate business | £31.1bn |
| **3. Central assets** | Assets held centrally, including the **Central Fund** | £6.9bn (Central Fund £3.2bn) |

- **Purpose:** to ensure that valid claims are paid even if a member cannot meet its share.
- **Order:** claims are paid from syndicate funds first, then the member's FAL, then central assets. Use of the Central Fund is **at the discretion of the Council of Lloyd's** [certain].
- **Benefit:** all Lloyd's policies share one rating (A+ AM Best, AA- S&P, Fitch and KBRA) because they share the same central protection [certain].
- **Funding:** members pay annual contributions to the Central Fund (a percentage of capacity), and Lloyd's has also issued subordinated debt [likely].

### [LM2 4.03.01] Who the rating agencies are and what they do

- **Exam point:** rating agencies give an independent opinion of an insurer's **financial strength**: its ability to pay claims.
- **Main agencies:** **AM Best**, **S&P Global Ratings**, **Fitch Ratings** and **Moody's**. **KBRA** also rates Lloyd's [certain].
- **What they look at:** capital adequacy, earnings, reserve strength, reinsurance, management and risk management, and business profile.

### [LM2 4.03.02] Why ratings are important

- Brokers and clients use ratings to **choose security**. Many clients have a **minimum rating** in their insurance buying policy, often A- from AM Best or S&P [likely].
- Lenders, regulators and contract counterparties (for example under construction contracts) may require a minimum rating.
- A higher rating lets an insurer win more business and sometimes charge more.

### [LM2 4.03.03] Impact of rating changes

- A **downgrade** can cause brokers to remove the insurer from their approved list, clients to cancel or move business, and reinsurers to demand collateral.
- Many contracts include a **security downgrade clause** that lets the insured cancel if the insurer falls below a set rating (see [LM2 8.13.04]).
- A downgrade can therefore make a weak position worse quickly. This is why insurers manage capital to protect their rating.

### [LM2 4.03.04] Brokers' security committees

- **Exam point:** large brokers have **security committees** that decide which insurers and reinsurers the broker may use [certain].
- **What they check:** ratings, capital, ownership, regulatory status, claims payment record and country risk.
- **Why:** the broker owes the client a **duty of care** in choosing security. Placing a risk with an insurer that later fails could expose the broker to a negligence claim.
- **Outcome:** an approved list, sometimes with line size limits per insurer.

**LO4 practice questions**
1. Assets £800m, liabilities £650m, SCR £100m. What is the solvency ratio? **Answer:** own funds £150m ÷ £100m = **150%**.
2. In which order are the links of the Lloyd's chain of security used? **Answer:** syndicate assets, then members' FAL, then central assets.
3. A syndicate's uSCR is £50m. What is the member's ECA? **Answer:** £50m × 1.35 = **£67.5m**.

---

# LO5 – Understand the regulatory and legal requirements (about 6 questions)

### [LM2 5.01.01] Reasons for compulsory insurance

- **Exam point:** governments make insurance compulsory to make sure that **innocent third parties are compensated** when the person responsible cannot pay [certain].
- Other reasons: protect public finances (fewer people relying on the state), support public confidence in key activities such as driving and employment.

### [LM2 5.01.02] Compulsory insurance in the UK for individuals and businesses

| Compulsory cover | Law | Who must buy it |
|---|---|---|
| **Motor third-party liability** | Road Traffic Act 1988 [certain] | Anyone using a vehicle on a road or other public place |
| **Employers' liability** | Employers' Liability (Compulsory Insurance) Act 1969; minimum cover **£5m** [certain] | Most employers |
| **Nuclear installations liability** | Nuclear Installations Act 1965 [certain] | Operators of nuclear sites |
| **Riding establishments** | Riding Establishments Acts 1964 and 1970 [likely] | Businesses hiring out horses |
| **Dangerous wild animals** | Dangerous Wild Animals Act 1976 [likely] | Licensed keepers |
| **Oil pollution from ships** | Merchant Shipping Act 1995 [likely] | Owners of certain oil tankers |
| **Professional indemnity** | Professional body rules, e.g. Solicitors Regulation Authority [certain] | Solicitors, accountants, insurance intermediaries |
| **Air carriers and aircraft operators** | Retained Regulation (EC) 785/2004 [likely] | Airlines and aircraft operators |

**Exam trap:** public liability insurance is **not** compulsory in the UK for most businesses, although many contracts require it.

### [LM2 5.02.01] The Consumer Rights Act 2015 in an insurance context

- **Why it was passed:** to bring consumer protection law into one Act and make it clearer [certain].
- **Insurance relevance:** Part 2 makes **unfair terms** in consumer contracts not binding on the consumer [certain]. A term is unfair if, against good faith, it causes a significant imbalance in the parties' rights to the consumer's detriment.
- **Core terms exemption:** the main subject matter and the price cannot be assessed for fairness **if they are transparent and prominent** [certain].
- **Transparency:** written terms must be in plain, intelligible language and legible.
- **London relevance:** most London business is commercial, so the Act applies mainly to London business sold to UK consumers, for example through coverholders.

### [LM2 5.03.01] The Contracts (Rights of Third Parties) Act 1999 in an insurance context

- **Why it was passed:** before 1999, only parties to a contract could enforce it (the "privity of contract" rule) [certain].
- **What it does:** a third party can enforce a contract term if the contract **expressly says so**, or if the term **purports to confer a benefit** on that third party [certain].
- **Insurance relevance:** a third party named in a policy, such as a lender, subsidiary or contractor, may be able to enforce the policy.
- **Common practice:** many London policies **exclude the Act** with a clause, so that only the named insured can enforce the contract. Students must know that it can be excluded.
- **Related law:** the **Third Parties (Rights against Insurers) Act 2010**, in force from 1 August 2016, lets an injured third party claim directly against the insurer of an **insolvent** insured [certain].

### [LM2 5.04.01] The objective of Solvency II

- **Objective:** to protect policyholders by making capital requirements **reflect the actual risks** an insurer runs, and to make supervision consistent across the EU [certain].
- It replaced older rules (Solvency I) that set capital mainly as a percentage of premium, which ignored risk.

### [LM2 5.04.02] The three pillars of Solvency II

| Pillar | Content | Example |
|---|---|---|
| **Pillar 1: quantitative requirements** | Valuation of assets and liabilities, technical provisions, **SCR** and **Minimum Capital Requirement (MCR)** | Hold enough own funds to cover the SCR |
| **Pillar 2: governance and supervision** | System of governance, risk management, **Own Risk and Solvency Assessment (ORSA)**, supervisory review | Board approves the ORSA every year |
| **Pillar 3: disclosure and reporting** | Reports to the regulator (Quantitative Reporting Templates) and the public (**Solvency and Financial Condition Report, SFCR**) | Annual SFCR published |

- **MCR vs SCR:** the MCR is a lower floor. Breaching it can lead to loss of authorisation. The SCR is the 1-in-200 target level [certain].

### [LM2 5.04.03] Types of risk used for risk-based capital requirements

| Risk | Meaning | London example |
|---|---|---|
| **Insurance (underwriting) risk** | Premiums too low, claims worse than expected, catastrophes | A hurricane season worse than modelled |
| **Reserve risk** | Reserves for past claims prove too low | Long-tail liability claims grow |
| **Market risk** | Investment values fall, interest or exchange rates move | Bond values fall when rates rise |
| **Credit risk** | Counterparties fail to pay | A reinsurer or broker fails |
| **Operational risk** | Failed processes, people, systems or external events | A cyber attack or fraud |
| **Liquidity risk** | Unable to pay cash when due | Large claims payable before reinsurance is collected |

### [LM2 5.05.01] IPT rates in the UK

| Rate | Applies to | Rate [certain] |
|---|---|---|
| **Standard rate** | Most general insurance | **12%** |
| **Higher rate** | Travel insurance; some insurance sold with vehicles or domestic appliances | **20%** |
| **Exempt** | Reinsurance; long-term (life) insurance; commercial ships and aircraft; goods in international transit; risks located outside the UK | 0% |

- **Exam point:** IPT is charged on premiums for **risks located in the UK** [certain]. A London-placed risk located in another country is not subject to UK IPT, but may be subject to that country's premium taxes. Lloyd's Crystal+ gives tax and regulatory rules by country (see [Module 40](40-DD-Open-Market-Placement-and-Binding.md)).

### [LM2 5.05.02] Who collects IPT and pays it to HMRC

- **Exam point:** the **insurer** is legally responsible for accounting for IPT to **HM Revenue & Customs** [certain]. The broker usually collects it from the client with the premium and passes it on.
- Insurers must be registered for IPT and submit returns, usually quarterly [certain].
- Non-UK insurers writing UK risks must also account for IPT, often through a tax representative [likely].
- **At Lloyd's:** Lloyd's handles IPT for the market centrally, using tax data supplied with each transaction [likely].

### [LM2 5.05.03] Calculate IPT and associated cash flow

**Worked example** [illustrative]

| Item | Calculation | £ |
|---|---|---|
| Gross premium (UK commercial property) | | 50,000 |
| IPT at 12% | £50,000 × 12% | **6,000** |
| Total paid by client | £50,000 + £6,000 | 56,000 |
| Brokerage at 15% (on premium, not on IPT) | £50,000 × 15% | 7,500 |
| Net premium to insurer | £50,000 − £7,500 | 42,500 |
| IPT passed to insurer for HMRC | | 6,000 |

- **Exam trap:** brokerage is calculated on the premium **excluding** IPT. IPT is a tax and is passed on in full.
- **Cash flow point:** IPT is due to HMRC based on when the insurer **receives** the premium (the tax point), not when the cover starts [likely]. Late collection from brokers therefore affects the insurer's tax cash flow.
- **Travel example:** a £200 travel premium at 20% gives IPT of £40.

**LO5 practice questions**
1. What is the minimum cover required under the Employers' Liability (Compulsory Insurance) Act 1969? **Answer:** £5m.
2. Under the Consumer Rights Act 2015, when can the price term escape a fairness review? **Answer:** when it is transparent and prominent.
3. What does Pillar 2 of Solvency II cover? **Answer:** governance, risk management and the ORSA.
4. A UK commercial premium is £80,000. What IPT is due? **Answer:** £9,600 at 12%.

---

## Sources

- [CII – LM2 unit page (syllabus, indicative content, exam guide)](https://www.ciigroup.org/learning/qualifications/certificate-in-insurance-qualification/unit-london-market-insurance-principles-and-practices-lm2/)
- [CII – LM2 2027 syllabus (PDF)](https://media.umbraco.io/ciigroup-dxp/3uxdbldk/lm2_london_market_insurance_principles_and_practices_examination_syllabus.pdf)
- [CII – LM2 2027 indicative content (PDF)](https://media.umbraco.io/ciigroup-dxp/a4kp2npw/lm2-indicative-content-2027.pdf)
- [Lloyd's – How the market works (counts at 31 December 2025)](https://www.lloyds.com/about-lloyds/our-market/lloyds-market)
- [Lloyd's – Capital structure](https://www.lloyds.com/about-lloyds/investor-relations/capital-structure/)
- [Lloyd's – Full year results 2025](https://www.lloyds.com/insights/media-centre/press-releases/lloyds-announces-full-year-results-2025)
- [HMRC – Insurance Premium Tax: guide for insurers](https://www.gov.uk/guidance/insurance-premium-tax)
- [Bank of England – Solvency UK](https://www.bankofengland.co.uk/prudential-regulation/key-initiatives/solvency-ii)
- [legislation.gov.uk – Consumer Rights Act 2015](https://www.legislation.gov.uk/ukpga/2015/15/contents)
- [legislation.gov.uk – Contracts (Rights of Third Parties) Act 1999](https://www.legislation.gov.uk/ukpga/1999/31/contents)
- [legislation.gov.uk – Employers' Liability (Compulsory Insurance) Act 1969](https://www.legislation.gov.uk/ukpga/1969/57/contents)
