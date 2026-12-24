# Deep Dive 1.1 – London Market vs Lloyd's: Who Holds the Risk, the Capital and the Money

| | |
|---|---|
| **Roadmap reference** | Level 1, topic 1.1 (Champion Syllabus, Module 34) |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 3–4 hours, plus 30 minutes for the self-test |
| **Related modules** | 01 Foundations, 02 Actors, 21 Lloyd's end to end, market structure infographic |
| **Tags** | [certain] = official or primary source. [likely] = strong inference or reliable secondary source. [guessing] = judgement |

---

## 1. Basic: the idea in plain English

**One sentence**: the London market is the whole wholesale and specialty insurance market in London. Lloyd's is one part of it, a regulated marketplace where syndicates take risk. The other part is the company market: insurance companies that take risk on their own balance sheets [certain].

Think of three separate questions. Juniors mix them up. Experts always keep them apart:

| Question | Lloyd's market | London company market |
|---|---|---|
| **Who holds the risk?** | The **members** of each syndicate, each for its own share only ("several, not joint") [certain] | The **insurance company** itself |
| **Who holds the capital?** | Members, through three links: syndicate assets, Funds at Lloyd's (FAL), and central assets including the Central Fund [certain] | The company's shareholders, through its balance sheet |
| **Who moves the money?** | Brokers and the central settlement system run by Velonetic. Premium goes into each syndicate's premium trust fund [likely] | Brokers, through the bureau (Velonetic) or directly (non-bureau) [likely] |
| **Who decides on the risk?** | The underwriter employed by the **managing agent** that runs the syndicate [certain] | The company's own underwriter |
| **Who oversees it?** | PRA and FCA, **plus** the Corporation of Lloyd's [certain] | PRA and FCA |

**The test every consultant must pass**: if someone says "Lloyd's paid the claim", correct them politely. The syndicates on the slip paid it, each for its signed share, from their own premium trust funds. The Corporation of Lloyd's does not pay claims unless a member cannot pay. Even then, the money comes from the mutual central assets [certain].

---

## 2. Why it matters

- **For clients (insureds and brokers)**: the security behind a policy differs. A Lloyd's policy is backed by the Chain of Security and one market rating. A company policy is backed by that company alone.
- **For carriers**: choosing a platform (Lloyd's syndicate, company carrier or both) is a board decision. It affects cost, capital, licences, brand and control.
- **For consultants**: nearly every engagement starts with "which entity carries this risk, and which processes and rules apply?" If you get this wrong, the process map, cost model and regulatory view are all wrong.

---

## 3. The structure: one picture

```mermaid
flowchart TD
 A[Insured client anywhere in the world] --> B[Retail or producing broker]
 B --> C[London placing broker]
 C --> D[Lloyd's syndicates run by managing agents]
 C --> E[London company market insurers]
 D --> F[Members' capital: three links]
 E --> G[Company balance sheet and shareholders]
 D --> H[Corporation of Lloyd's oversight]
 H --> I[PRA and FCA]
 E --> I
```

---

## 4. Actors and their role in this topic

| Actor | Lloyd's side | Company market side | What they own |
|---|---|---|---|
| **Insured** | Buys a policy written by syndicates | Buys a policy written by companies | The risk before transfer. Duty of fair presentation |
| **Placing broker** | Must be a Lloyd's broker, or work through one, to place at Lloyd's [certain] | Any authorised broker the company deals with | Client advocacy, the MRC, choice of security |
| **Managing agent** | Runs syndicates, employs underwriters and claims staff, holds the governance duty [certain] | Not applicable | Underwriting decisions and controls |
| **Syndicate** | An annual venture, not a legal person [certain] | Not applicable | The book of risk for each year of account |
| **Members** | Provide the capital and carry the risk [certain] | Not applicable | Capital and return |
| **Insurance company** | Not applicable | A legal entity that carries the risk itself | Underwriting, capital and claims |
| **Corporation of Lloyd's** | Market overseer: approves plans and capital, sets the Principles, runs central assets [certain] | No role | Market standards and the Central Fund |
| **Trade bodies** | LMA for managing agents | IUA for company insurers | Market practice, clauses, lobbying |
| **Velonetic** | Central processing for Lloyd's | Bureau processing for company carriers that use it | Premium, claims and settlement processing |
| **PRA and FCA** | Regulate the Society and managing agents | Regulate each company | Prudential and conduct rules |

---

## 5. Intermediate: the dimensions in depth

### 5.1 Legal nature

- **Lloyd's** [certain]: the Society of Lloyd's was incorporated by the Lloyd's Act 1871. The Lloyd's Act 1982 sets up the Council, which makes byelaws for the market. The Society is not an insurer of the risks written by syndicates. Each member is liable only for its own share. This is called **several liability**: one member does not answer for another member's share.
- **Company market** [certain]: each insurer is a limited company authorised by the PRA and FCA. The company is the insurer, and its liability is that of the company.

**Expert nuance** [likely]: a syndicate has no legal personality. So a "policy issued by Syndicate 2001" is legally a contract with the members of Syndicate 2001 for that year of account. Underwriters at the managing agent act for them. This is why the year of account matters so much: different years can have different members.

### 5.2 Capital backing

| Layer | Lloyd's | Company market |
|---|---|---|
| First call on claims | Syndicate premium trust funds and other syndicate assets (£95.3bn at 31 December 2025) [certain] | Company technical provisions and assets |
| Own capital | Funds at Lloyd's: £31.1bn [certain] | Shareholder equity, at least its solvency capital requirement (SCR) |
| Mutual backstop | Central assets of about £6.9bn, including a Central Fund of £3.2bn [certain] | None. If the company fails, the policyholder becomes a creditor |
| Capital requirement | Each syndicate's uSCR from its internal model, plus a 35% market loading, gives the ECA (uSCR × 1.35) [certain] | The company's SCR under Solvency UK (standard formula or internal model) |

**Expert nuance** [likely]: for large commercial risks, a failed company insurer usually falls outside the Financial Services Compensation Scheme. This is why brokers run **security committees** that approve which insurers their clients may use. Lloyd's passes most broker security tests because of the mutual third link and the single market rating.

### 5.3 Trade bodies

- **LMA** (Lloyd's Market Association): represents managing agents. It publishes model clauses (LMA clause numbers such as LMA9150 for SCAP), guidance and surveys [certain].
- **IUA** (International Underwriting Association): represents company-market insurers and reinsurers. It publishes IUA clauses and the IUA Claims Agreement Practices [certain].
- **LIIBA**: represents London brokers [certain].
- **LMG** (London Market Group): the cross-market body, including the Data Council that owns the CDR [certain].

### 5.4 Licences and global access

- **Lloyd's** [likely]: syndicates share Lloyd's network of licences and trading rights. Lloyd's holds licences in a number of countries and can write as an eligible non-admitted (surplus lines) insurer in many others, more than 200 territories in total.
- **Lloyd's Insurance Company S.A. ("Lloyd's Brussels")** [likely]: set up for Brexit. It writes EEA risks from 1 January 2019 and transfers the risk to syndicates by reinsurance. EEA coverholders need separate referral routes [certain].
- **Company market**: each insurer uses its own licences, local branches or subsidiaries, or a **fronting** partner that issues a local policy and passes the risk back by reinsurance.

**Consultant point**: licence access is one of the strongest reasons a foreign carrier joins Lloyd's. See Deep Dive 1.2 and Scenario 5 in Deep Dive Playbook.

### 5.5 Ratings

- **Lloyd's**: one market-wide rating applies to all syndicates [certain]. A brand-new syndicate gets the same rating as one that is 100 years old.
- **Company market**: each insurer has its own rating. A new carrier may need a strong parent guarantee or several years to earn a rating brokers accept.

### 5.6 Processing

| Activity | Lloyd's | Company market |
|---|---|---|
| Premium signing and accounting | Central, through Velonetic, with Lloyd's systems for regulatory and tax checks [likely] | Bureau (Velonetic) for subscription business, or direct with brokers [likely] |
| Settlement | Central settlement nets cash. Velonetic gives each firm a Central Settlement Number (CSN) [certain] | Company settlement through the LIPS participating banks for bureau business [certain], or bilateral |
| Claims | Lead agreement under the Claims Lead Arrangements (CLA), with SCAP for small claims [certain] | IUA Claims Agreement Practices, with SCAP where adopted [certain] |
| Delegated authority | Lloyd's coverholder approval on ATLAS [certain] | Each carrier approves its own MGAs |

### 5.7 Oversight

- **Lloyd's**: three layers of control. The PRA and FCA regulate the Society and each managing agent. The Corporation adds its own oversight under the **Principles for Doing Business** (13 Principles, five syndicate categories). Lloyd's also approves each syndicate's business plan and capital each year [certain].
- **Company market**: the PRA and FCA only. No market-level approval of the business plan.

---

## 6. Expert: how money, risk and capital move on a shared risk

### 6.1 Worked example: one £100m energy risk on both markets

A refinery is insured for £100m. The slip is signed at 60% Lloyd's and 40% company market:

| Carrier | Signed line | Exposure |
|---|---|---|
| Syndicate A (lead) | 20% | £20m |
| Syndicate B | 25% | £25m |
| Syndicate C | 15% | £15m |
| Company insurer X | 25% | £25m |
| Company insurer Y | 15% | £15m |

**Premium of £2m**: each carrier gets its signed share, less brokerage. Lloyd's shares settle centrally into each syndicate's premium trust fund. Company shares go through company settlement or direct to each insurer.

**A claim of £30m**:

| Carrier | Pays | From where |
|---|---|---|
| Syndicate A | £6m | Syndicate A's premium trust fund for the year of account |
| Syndicate B | £7.5m | Syndicate B's funds |
| Syndicate C | £4.5m | Syndicate C's funds |
| Company X | £7.5m | Company X's balance sheet |
| Company Y | £4.5m | Company Y's balance sheet |

**What if something fails?**
- If Syndicate C's premium trust funds are not enough to pay a **member's** share, that member's FAL is used next. After that, the Central Fund can be used, at the discretion of the Council of Lloyd's [certain].
- If **Company Y** fails, there is no mutual backstop. The insured claims as a creditor in Company Y's insolvency [likely]. This is exactly what broker security committees try to prevent.

### 6.2 Who agrees the claim?

- The **Lloyd's lead** (Syndicate A's managing agent) agrees for the Lloyd's followers under the CLA. A second Lloyd's lead joins for **complex** claims [certain].
- The **company market** followers act under the IUA Claims Agreement Practices. They may follow the lead, or have their own agreement party [certain].
- If the slip adopted **SCAP** and the claim is non-complex and £250,000 or below, one agreement party can agree for all [certain]. At £30m, SCAP does not apply.

### 6.3 The money flow, step by step

```mermaid
sequenceDiagram
  participant IN as Insured
  participant RB as Retail broker
  participant LB as London placing broker
  participant VN as Velonetic central settlement
  participant SY as Syndicates premium trust funds
  participant CO as Company insurers
  IN->>RB: Pays gross premium
  RB->>LB: Passes premium less retail commission
  LB->>VN: Submits premium with signing data
  VN->>SY: Nets and settles Lloyd's shares
  LB->>CO: Settles company shares by bureau or direct
  IN->>LB: Notifies the loss
  LB->>SY: Claim agreed by Lloyd's lead under CLA
  SY->>VN: Claim funds released
  VN->>LB: Claim money netted to broker
  CO->>LB: Company shares of the claim paid by bureau or direct
  LB->>IN: Claim paid to insured
```

**Expert point** [likely]: the broker holds client money between the steps above. Long delays from bind to signing, or from claim agreement to cash, create credit risk and annoy clients. Measure both.

---

## 7. Why a carrier chooses Lloyd's, the company market, or both

| Factor | Lloyd's syndicate | Company market carrier |
|---|---|---|
| Licences | Shared global network from day one | Must build or rent them (fronting) |
| Rating | Market rating from day one | Own rating, which takes time to earn |
| Capital efficiency | Mutual chain and market diversification, but a 35% loading on uSCR | Own SCR, no market loading, but no mutual support |
| Cost | Lloyd's central charges and subscriptions, oversight and reporting load. Lloyd's 2026 strategy sets an ambition to bring the incremental cost of operating at Lloyd's down to 1% [certain] | Own operating cost, no Lloyd's charges |
| Control | Lloyd's approves the business plan and capital each year | Full control within PRA and FCA rules |
| Distribution | Access to the Lloyd's broker network and the Lloyd's brand | Depends on its own brand and relationships |
| Speed to market | New syndicate or Syndicate-in-a-Box (approval process, see 1.2) | A new insurer needs PRA authorisation, often slower |

**Expert nuance** [likely]: many large groups run **both**. A Lloyd's syndicate and a London company carrier sit side by side, often with one underwriting team writing on both "papers". The consulting questions are then: which business goes on which paper, how the costs are split, and how capital and reinsurance are shared.

---

## 8. Data, documents and systems

| Item | Lloyd's | Company market |
|---|---|---|
| Contract | MRC v3, with the Security Details section listing each syndicate number and line | MRC v3, with each company listed |
| Market reference | UMR, shared across both markets on the same slip [certain] | Same UMR |
| Security list | Syndicate numbers and the managing agent's pseudonym (a short code) [likely] | Company names and IUA or carrier codes |
| Settlement identity | Central Settlement Number (CSN) from Velonetic [certain] | CSN or bank details for direct settlement |
| Oversight returns | Lloyd's returns plus PRA and FCA returns | PRA and FCA returns |

---

## 9. KPIs and what good looks like

| KPI | Why it matters | What good looks like [guessing on targets] |
|---|---|---|
| Time from bind to signing | Cash and credit risk | Days, not weeks |
| Time from claim agreement to cash | Client experience | Within a few days for agreed claims |
| Share of risks with the same lead on Lloyd's and company paper | Friction in claims and changes | Known and managed |
| Cost of operating at Lloyd's as a % of premium | Platform choice | Tracked against the Lloyd's 1% ambition |

---

## 10. Common mistakes and red flags

1. **"Lloyd's is an insurer."** It is not. Syndicates, through their members, are.
2. **"London market means Lloyd's."** The company market is a large part of London, and many slips mix both.
3. **"The Central Fund guarantees every claim."** It protects policyholders when a member cannot pay. It is not a general guarantee of every syndicate's business, and the Corporation decides how to use it.
4. **"Company market = non-bureau."** Many company carriers use the bureau for subscription business.
5. **Ignoring year of account.** Different years of the same syndicate can have different capital providers.

---

## 11. Consultant's toolkit

**Questions to ask**

| Ask the | Question | What the answer tells you |
|---|---|---|
| CEO or CFO | "Which business goes on Lloyd's paper, and which on company paper, and why?" | Whether platform choice is deliberate or historical |
| COO | "Do you run two processing routes for the same type of risk?" | Duplicated cost |
| CUO | "Where are you lead on one paper and follow on the other?" | Claims and change friction |
| Head of Claims | "How many claims need agreement from both Lloyd's and company leads?" | Multi-market claims cost |
| CRO | "How do you show broker security committees that your company paper is safe?" | Rating and capital pressure |

**Typical hypotheses**:
- "Running both papers doubles admin for 30–40% of the book" [guessing; test it].
- "Moving a class to the other paper improves return on capital."

**AI and data levers**: one data model across both papers (CDR-first), one workbench for both, and automatic routing of each risk to the right paper by appetite rules.

---

## 12. Self-test

1. Who carries the risk on a Lloyd's policy?
2. What is "several liability"?
3. Name the three links of the Chain of Security, with their 2025 amounts.
4. Why do broker security committees matter more for company paper than for Lloyd's paper?
5. A slip is 60% Lloyd's and 40% company market. Who agrees a £30m claim?
6. What is Lloyd's Brussels for?
7. Give two reasons a foreign carrier would choose Lloyd's over a company platform, and one reason it might not.

**Answers**

1. The members of each syndicate on the slip, each for its own share, for the year of account.
2. Each member is liable only for its own share, not for other members' shares.
3. Syndicate assets £95.3bn, Funds at Lloyd's £31.1bn, central assets about £6.9bn (of which the Central Fund is £3.2bn).
4. Lloyd's has a mutual backstop and one market rating. A company has only its own balance sheet, so its security must be checked one company at a time.
5. The Lloyd's lead (plus a second Lloyd's lead if the claim is complex) under the CLA for Lloyd's followers. The company followers act under the IUA Claims Agreement Practices. SCAP does not apply because the claim is above £250,000.
6. It writes EEA risks after Brexit and passes the risk to syndicates by reinsurance.
7. For: the licence network, the market rating and the brand. Against: Lloyd's cost and oversight, the 35% capital loading and less control over the business plan.

---

## 13. Sources

- [Lloyd's – Capital structure (Chain of Security)](https://www.lloyds.com/about-lloyds/investor-relations/capital-structure/)
- [Lloyd's – Full year results 2025](https://www.lloyds.com/insights/media-centre/press-releases/lloyds-announces-full-year-results-2025)
- [Lloyd's – Claims Lead Arrangements](https://www.lloyds.com/market-resources/claims-for-market-participants/lloyds-claims-lead-arrangements)
- [Lloyd's – CLA summary, December 2024](https://assets.lloyds.com/media/df8d4986-2246-4a88-b7fa-f5ed75232a2d/CLA%20summary%20December%202024.pdf)
- [Lloyd's – Single Claims Agreement Party](https://www.lloyds.com/market-resources/claims-for-market-participants/single-claims-agreement-party)
- [IUA – Claims Agreement Practices (Version 2025)](https://www.iua.co.uk/common/Uploaded%20files/IUA%20Circulars%202025/071_IUA%20Claims%20Agreement%20Practices%20(Version%202025).pdf)
- [Lloyd's – Urgent Settlement Framework process flow](https://www.lloyds.com/USF-process-flow.pdf)
- [Lloyd's – Company Market Playbook 2023](https://assets.lloyds.com/media/2e10a57a-5a2c-4b80-b8f6-d7a3b7350c98/Company%20Market%20Playbook%202023%20v2.0.pdf)
- [Lloyd's – New coverholder applications (EEA routes)](https://www.lloyds.com/market-resources/delegated-authorities/applications-and-processes/new-coverholder-applications)
- [Reinsurance News – Lloyd's new strategy after Blueprint Two sunset](https://www.reinsurancene.ws/lloyds-unveils-new-strategy-as-market-adapts-to-blue-print-two-sunset)
