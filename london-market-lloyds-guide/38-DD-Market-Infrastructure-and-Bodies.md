# Deep Dive 1.2c – Market Infrastructure and Trade Bodies: Velonetic, LMA, IUA, LIIBA, LMG, LIMOSS, PPL

| | |
|---|---|
| **Roadmap reference** | Level 1, topic 1.2 – market infrastructure and associations |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 3 hours |
| **Related modules** | 08 Modernisation, 24 Systems, 25 IT swimlanes, 32 Transformation lessons, 49 DD Modernisation |
| **Tags** | [certain] / [likely] / [guessing] |

---

## 1. Basic: the shared plumbing of the market

No firm in London can trade alone. Every subscription risk needs shared rules, shared data, shared platforms and shared processing. These come from a small group of bodies:

| Body | Type | One-line role |
|---|---|---|
| **Velonetic** | Commercial service provider (joint venture) | Runs central premium, policy, claims and settlement processing [certain] |
| **LMA** | Trade association | Voice and standards body for Lloyd's managing agents [certain] |
| **IUA** | Trade association | Voice and standards body for company-market insurers [certain] |
| **LIIBA** | Trade association | Voice of London and international brokers [certain] |
| **LMG** | Cross-market group | Market-wide strategy. Its Data Council owns the Core Data Record [certain] |
| **LIMOSS** | Market-owned company | Sources and runs shared services. Publishes the Market Business Glossary [likely] |
| **PPL** | Not-for-profit company | Electronic placing platform for London [certain] |
| **Whitespace** | Commercial platform | Electronic placing platform used in London [certain] |
| **ACORD** | Global standards body | Insurance data and messaging standards (for example EBOT and ECOT) [certain] |

---

## 2. Each body in depth

### 2.1 Velonetic

| Aspect | Detail |
|---|---|
| **History** | Formerly Xchanging, and before that the London Market joint ventures [certain] |
| **Legal structure** | Velonetic is the trading name of two joint ventures [certain]: **Ins-sure Holdings Limited (XIS)**, owned by DXC Technology, the IUA and Lloyd's, and **Xchanging Claims Services Limited (XCS)**, owned by DXC Technology and Lloyd's. DXC is the largest owner; Lloyd's holds a minority stake [likely] |
| **Services** | **XIS** processes policies and premiums for both Lloyd's and the company market. **XCS** processes claims for the **Lloyd's market** [certain]. Company-market claims are handled under the IUA's arrangements, not by XCS [likely] |
| **Settlement identity** | Gives each firm a Central Settlement Number (CSN) and sets up its bank mandates [certain] |
| **Central settlement** | Lloyd's Central Settlement system is called **STFO**. Lloyd's urgent settlement guidance treats a disruption to STFO and a disruption to the DXC (Velonetic) premium and claims services as separate events, which shows they are separate services [certain] |
| **2026 position** | After the March 2026 reset, its focus moved to **incremental technology modernisation and operational resilience** [certain]. A new central services agreement is being put in place to keep current services running while new technology is added step by step [likely: from 1 April 2027] |
| **Why it matters** | It is a single point of failure for market processing, so it is an operational resilience concentration risk for every firm [likely] |

**Operational resilience example** [certain]: Lloyd's **Urgent Settlement Framework** sets out how urgent settlements are handled manually during a disruption of up to 10 working days. Brokers should settle premiums outside normal channels only in truly exceptional circumstances.

### 2.2 LMA – Lloyd's Market Association

- **Members**: all Lloyd's managing agents [certain].
- **Work**: model clauses and wordings (for example LMA9150 for SCAP), market guidance, committees by class and function, surveys (such as the April 2026 AI survey) and lobbying [certain].
- **Consultant use**: LMA clauses and guidance are the reference for "market practice". LMA committees are where change gets agreed.

### 2.3 IUA – International Underwriting Association

- **Members**: London company-market insurers and reinsurers [certain].
- **Work**: IUA clauses, the IUA Claims Agreement Practices (latest version 2025), market statistics, and company-market representation. It is also a Velonetic owner [certain].

### 2.4 LIIBA

- **Members**: London and international brokers [certain].
- **Work**: broker representation, market practice and co-founding PPL [certain].

### 2.5 LMG – London Market Group

- **Who**: a cross-market body bringing together Lloyd's, the LMA, IUA and LIIBA [certain].
- **Data Council**: owns the **Core Data Record (CDR)**.
  - **v3.3 (May 2026)** extended it to proportional and non-proportional treaty reinsurance [certain].
  - An October 2026 update covers the **full insurance lifecycle** [certain].

### 2.6 LIMOSS

- **Who**: London Insurance Market Operations and Strategic Sourcing [likely: owned by the LMA, IUA and Lloyd's].
- **Work**: sources and runs shared market services and contracts. It publishes the **Market Business Glossary (MBG)**, the shared definitions behind the CDR. It works with PPL and Lloyd's on shared interfaces [likely].
- **Correction**: LIMOSS works **with** PPL. It does not own PPL.

### 2.7 PPL and Whitespace

- **PPL**: a not-for-profit company set up in 2016 by the LMA, IUA and LIIBA. It is used by over 300 broking and underwriting firms across almost all classes [certain]. PPL Next Gen went live after delays, and a Microsoft partnership was announced in 2024 [certain].
- **Whitespace**: a commercial electronic placing platform [certain].
- **Consultant point**: carriers must connect to both. Platform choice is mostly the broker's.

### 2.8 ACORD

- The global body for insurance data standards [certain].
- In London its main standards are the **EBOT** (premium) and **ECOT** (claims) messages, plus the data definitions behind the CDR [likely].

---

## 3. Who decides what: governance of the plumbing

| Decision | Who decides | Who implements | Who pays [likely] |
|---|---|---|---|
| A new data standard (CDR change) | LMG Data Council, after market consultation | LIMOSS (MBG), ACORD mapping, Velonetic and the platforms, then each firm | Each firm for its own systems |
| A model clause | LMA or IUA committees | Each carrier in its wordings | Each carrier |
| Central processing services | Lloyd's, IUA and Velonetic under the central services agreement | Velonetic | Market users through charges |
| Claims agreement rules | Lloyd's (CLA) and IUA (Claims Agreement Practices) | Each carrier's claims team | Each carrier |
| Placing platform features | PPL board and users. Whitespace as a commercial provider | Platform providers | Platform users |

### 3.1 Workflow: how a data standard reaches your client's system

```mermaid
sequenceDiagram
  participant DC as LMG Data Council
  participant MKT as Market firms consulted
  participant LIM as LIMOSS Market Business Glossary
  participant AC as ACORD standards
  participant PLT as Velonetic and placing platforms
  participant FIRM as Carrier or broker IT team
  DC->>MKT: Consults on the CDR change
  MKT->>DC: Feedback on fields and timing
  DC->>LIM: Agreed definitions published in the glossary
  LIM->>AC: Fields mapped to ACORD messages
  AC->>PLT: Message specifications updated
  PLT->>FIRM: New fields and validation rules
  FIRM->>FIRM: Changes own systems, tests and goes live
```

**Expert point**: every step needs funding and a deadline in each firm. That is why market standards spread slowly, and why a firm that adopts early gains an edge [likely].

---

## 4. Expert: lessons from the infrastructure history

| Lesson | Evidence | Implication |
|---|---|---|
| Shared platforms fail when the value case is weak for each firm | Kinnect was closed in 2006 after about £70m was spent [certain] | Build each firm's own business case |
| Mandates drive adoption volume, not process change | The 2019 e-placing targets were met, but rekeying stayed [likely] | Measure rekeying, not platform use |
| Big-bang central re-platforming is very high risk | Blueprint Two phase one slipped repeatedly and was sunset in March 2026 [certain] | Prefer incremental, standards-led change |
| Standards outlive programmes | The CDR survived the reset and grew [certain] | Invest in data standards first |

See Module 32 for the full story.

---

## 5. KPIs and what good looks like

| KPI | Owner | Why |
|---|---|---|
| Share of premium processed by message (EBOT) vs paper or LPAN | Broker and carrier operations | Measures progress to straight-through processing |
| CDR field completeness at bind | Carrier and broker | Drives rework downstream |
| Settlement errors and queries per 1,000 transactions | Operations | Cost of breaks |
| Recovery time objective for central services | Operational resilience owner | Impact tolerance |

---

## 6. Common mistakes and red flags

1. Calling Velonetic "Lloyd's". It is a separate company with three owners.
2. Saying "LIMOSS runs PPL". It does not.
3. Thinking the CDR died with Blueprint Two. It was expanded.
4. Leaving Velonetic and the placing platforms out of an operational resilience mapping.
5. Waiting for the centre before changing your own data. That was the mistake that hurt firms most in 2020–2026.

---

## 7. Consultant's toolkit

| Ask the | Question | Why |
|---|---|---|
| CTO | "Which of your systems are ready for CDR v3.3, and which are not?" | Data readiness |
| COO | "What share of transactions still uses LPAN or paper?" | Automation gap |
| CRO | "Is Velonetic in your important business service mapping, with a tested workaround?" | Resilience |
| Head of Operations | "Which LMA or IUA committees do your people sit on?" | Influence over market change |

---

## 8. Self-test

1. Who owns Velonetic?
2. Which body owns the CDR?
3. What does the Urgent Settlement Framework cover?
4. Who founded PPL?
5. What is the Market Business Glossary for?

**Answers**

1. It is two joint ventures: XIS (DXC, the IUA and Lloyd's) for policies and premiums, and XCS (DXC and Lloyd's) for Lloyd's claims.
2. The LMG Data Council.
3. Manual handling of urgent settlements during a disruption of up to 10 working days.
4. The LMA, IUA and LIIBA, in 2016.
5. Shared definitions of the data fields used in the CDR. LIMOSS publishes it.

---

## 9. Sources

- [Lloyd's – Urgent Settlement Framework process flow](https://www.lloyds.com/USF-process-flow.pdf)
- [Lloyd's – Urgent Settlement Guidance v2.1](https://assets.lloyds.com/media/8f3c6ad5-c91b-470f-a9fe-ec29ea1fc056/USG%20v2.1.pdf)
- [Lloyd's – How the market works (market counts at 31 December 2025)](https://www.lloyds.com/about-lloyds/our-market/lloyds-market)
- [Velonetic – Company overview (XIS and XCS)](https://www.velonetic.co.uk/company)
- [Clyde & Co – New Velonetic Central Services Agreement](https://www.clydeco.com/en/insights/2026/09/new-velonetic-central-services-agreement)
- [Velonetic – Market modernisation updates](https://www.velonetic.co.uk/market-modernisation)
- [Reinsurance News – LMA expects 2026 to be a year of significant transition for market operations](https://www.reinsurancene.ws/lma-expects-2026-to-be-a-year-of-significant-transition-for-market-operations/)
- [Lloyd's – Placing Platform Limited](https://www.lloyds.com/market-resources/regulatory-communications/news-articles/placing-platform-limited)
- [Reinsurance News – Lloyd's launches new API to enhance electronic placement](https://www.reinsurancene.ws/lloyds-launches-new-api-to-enhance-electronic-placement/)
- [Insurance Insider – PPL Next Gen goes live after delays](https://www.insuranceinsider.com/article/2bd65d4pn7amg8t7mmadc/london-market-section/ppl-next-gen-platform-goes-live-after-delays)
- [Microsoft – PPL trading hub built on Microsoft technology](https://ukstories.microsoft.com/features/ppl-to-advance-london-market-digital-placing-with-new-trading-hub-built-on-microsoft-tech)
- [LMG – CDR v3.3 for treaty reinsurance](https://lmg.london/news/data-council-launches-core-data-record-v3-3-supporting-treaty-reinsurance/)
- [Insurance Business – CDR covers full lifecycle](https://www.insurancebusinessmag.com/uk/news/breaking-news/london-markets-cdr-now-covers-full-insurance-lifecycle-after-five-years-591925.aspx)
- [Lloyd's – Broker application form 2026 (CSN)](https://assets.lloyds.com/media-651c0e64-c1d0-4f97-90f7-883c69fe2ef2/445eae40-d248-4a2a-bdec-7de2d82582f6/Lloyd's%20broker%20application%20form%202026%20v2.docx)
