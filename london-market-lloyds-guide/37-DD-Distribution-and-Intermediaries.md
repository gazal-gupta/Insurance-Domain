# Deep Dive 1.2b – Distribution and Intermediaries: Retail Brokers, Lloyd's Brokers, Coverholders, MGAs, TPAs and DCAs

| | |
|---|---|
| **Roadmap reference** | Level 1, topic 1.2 – distribution and intermediaries |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 4 hours |
| **Related modules** | 02 Actors, 05 Delegated authority, 44 DD Delegated authority |
| **Tags** | [certain] / [likely] / [guessing] |

---

## 1. Basic: who sits between the client and the syndicate

```mermaid
flowchart LR
 A[Insured client] --> B[Retail or producing broker]
 B --> C[Wholesale or Lloyd's placing broker]
 C --> D[Lloyd's syndicates and company insurers]
 B --> E[Coverholder or MGA with delegated authority]
 E --> D
 E --> F[TPA or DCA handles claims]
```

There are two routes to London:
1. **Open market**: the retail broker passes the risk to a London placing broker, who places it with syndicates and insurers one risk at a time.
2. **Delegated authority**: a coverholder or MGA binds risks locally, under authority given by syndicates or insurers. Claims are often handled by a TPA or DCA.

About 60% of Lloyd's premium comes through the open market and about 40% through delegated authority. Published estimates of the delegated share range from about 35% to 45% [likely].

---

## 2. The actors in depth

### 2.1 Retail or producing broker

| Aspect | Detail |
|---|---|
| **Who** | A broker close to the insured, often in the insured's own country. It may be a global broker's local office or a local firm [certain] |
| **Role** | Understands the client's needs. Collects the submission (schedule of values, loss history, surveys). Advises on cover |
| **Lloyd's access** | Usually none directly. It uses a Lloyd's broker, or a coverholder [certain] |
| **Paid by** | Retail commission or a client fee |
| **Data role** | The first point where risk data is created. **Most data quality problems start here** [likely] |
| **Regulation** | Its local regulator. For UK retail clients, the FCA, including Consumer Duty [certain] |

### 2.2 Lloyd's (wholesale or placing) broker

| Aspect | Detail |
|---|---|
| **Who** | A broker accredited by Lloyd's. Examples: Marsh, Aon, WTW, Howden, Gallagher, Lockton, plus many specialist wholesale brokers [certain] |
| **Accreditation** | Applies to Lloyd's with an application form. It must meet Lloyd's standards on finance, compliance and systems. Velonetic gives it a Central Settlement Number (CSN) for settlement [certain] |
| **Role** | Designs the placement, builds the MRC, chooses the lead, fills the slip, manages signing, handles endorsements and presents claims [certain] |
| **Legal position** | Usually the **agent of the insured**. It can also act for the insurer in some tasks, for example when it holds a binder as a coverholder or when it collects premium. This creates potential conflicts that FCA rules require it to manage [likely] |
| **Paid by** | Brokerage (a percentage of premium, taken from the premium), fees, and sometimes facility or placement fees from insurers [likely] |
| **Money** | Holds premium and claims money as client money under FCA rules (CASS 5 for insurance) [likely] |
| **Systems** | Broker placing system, PPL or Whitespace, its document management system, and its accounting system for the bureau |

### 2.3 Coverholder and MGA

| Aspect | Detail |
|---|---|
| **Definitions** | **Coverholder** is the Lloyd's term: a firm approved by Lloyd's to bind insurance or issue documents for a Lloyd's syndicate under a binding authority [certain]. **MGA** (managing general agent) is the general market term. Many MGAs are Lloyd's coverholders for Lloyd's capacity and MGAs for company capacity |
| **Number** | 3,015 approved coverholders and 409 service companies at 31 December 2025 [certain] |
| **Approval** | Through **ATLAS**, with a sponsoring Lloyd's broker or a managing agent dealing direct (a "Direct Deal Managing Agent") [certain] |
| **Key condition** | A newly approved coverholder is **deregistered 12 months after approval** if no contract of delegation (such as a binder) has been registered in DCOM [certain]. An existing coverholder with no active contract for 12 months goes into postponed deregistration, and is deregistered at 18 months [certain] |
| **Branches** | Each extra trading location needs separate Lloyd's approval [certain] |
| **Reporting** | Bordereaux that meet the managing agent's needs and the **Lloyd's v5.2 data standards**, which are mandatory for new coverholders [certain] |
| **Ongoing** | Annual attestation that ATLAS details are current. An out-of-date record can block new binders. Lloyd's can deregister inactive or unsuitable coverholders [certain] |
| **Types** [likely] | Independent MGAs, broker-owned coverholders, and **service companies** owned by a managing agent |
| **Paid by** | Commission, often with a profit commission on good results |

### 2.4 TPA and DCA

| Aspect | Detail |
|---|---|
| **TPA** (third-party administrator) | An outsourced firm that handles claims, and sometimes policy admin, for carriers or coverholders [certain] |
| **DCA** (delegated claims administrator) | A firm given authority to handle and settle claims under a binding authority, within limits [certain] |
| **Authority** | Set out in the binder or a separate claims agreement: who may settle, up to what amount, and when to refer to the managing agent [likely] |
| **Oversight** | The managing agent must oversee the DCA: approval, claims audits, and claims bordereaux review [likely] |
| **Typical issues** | Claims leakage, slow claims bordereaux, inconsistent reserving, and fee structures that reward activity over outcome [likely] |

---

## 3. Lloyd's workflows by actor

### 3.1 Open market: from retail broker to syndicate

```mermaid
sequenceDiagram
  participant IN as Insured
  participant RB as Retail broker
  participant LB as Lloyd's placing broker
  participant LU as Lead underwriter
  participant FU as Follow underwriters
  IN->>RB: Describes the risk and needs
  RB->>RB: Collects SOV, loss runs and surveys
  RB->>LB: Sends submission and placement instructions
  LB->>LB: KYC, sanctions checks, UMR and draft MRC
  LB->>LU: Presents the risk to the chosen lead
  LU->>LB: Quote with terms, subjectivities and line
  LB->>RB: Quote options for the client
  RB->>IN: Recommendation
  IN->>RB: Firm order
  RB->>LB: Firm order passed on
  LB->>FU: Fills the slip with followers
  LB->>RB: Confirms cover, contract documents follow
```

| Step | Actor | Key control | Common failure |
|---|---|---|---|
| Submission | Retail broker | Completeness checklist | Missing values or loss history |
| KYC and sanctions | Lloyd's broker | Screening of the insured and its owners | Late discovery of a sanctions issue |
| Lead choice | Lloyd's broker | Broker security list and placement strategy | Weak lead that followers will not support |
| Quote | Lead underwriter | Authority limits, peer review | Subjectivities not tracked |
| Firm order | Client, through brokers | Written firm order | Order given verbally and not recorded |
| Fill the slip | Lloyd's broker | Over-placement and signing-down rules | Lines signed down without clear "to stand" marks |

### 3.2 Delegated authority: from coverholder to syndicate

```mermaid
sequenceDiagram
  participant RB as Retail broker or insured
  participant CH as Coverholder or MGA
  participant LB as Lloyd's broker for the binder
  participant MA as Managing agent
  participant DCA as DCA or TPA
  RB->>CH: Risk submitted locally
  CH->>CH: Underwrites within binder guidelines and binds
  CH->>RB: Issues certificate or policy
  CH->>LB: Monthly risk and premium bordereau
  LB->>MA: Bordereau and premium passed on
  MA->>MA: Checks bordereau against binder terms
  RB->>DCA: Notifies a claim
  DCA->>DCA: Handles and settles within authority
  DCA->>MA: Claims bordereau, plus referrals above limits
```

---

## 4. Intermediate: money, remuneration and conflicts

### 4.1 The remuneration stack: worked example [illustrative]

Gross premium of $1,000,000 for a US property risk placed through a US retail broker and a London broker:

| Layer | Rate | Amount | Notes |
|---|---|---|---|
| Retail commission | 10% | $100,000 | Kept by the retail broker |
| London brokerage | 10% | $100,000 | Kept by the Lloyd's broker |
| Net premium to carriers | | $800,000 | Before tax and Lloyd's charges |

**Expert point**: on the MRC this often appears as one brokerage figure (here 20%), which the London broker shares with the retail broker [likely]. Total acquisition cost here is 20% before any coverholder commission. In delegated authority, a coverholder may take 20–30% on top, depending on the class [guessing]. This is why **acquisition cost is the largest part of the expense ratio**, and why cutting admin cost alone cannot fix a high expense ratio.

### 4.2 Conflicts of interest [likely]

- A broker that holds a binder (as coverholder) works for the insurer when it binds, and for the client when it advises. FCA rules require it to identify and manage this conflict.
- Contingent or profit commissions from insurers can bias the choice of security. Clients and regulators look closely at disclosure.
- A managing agent that owns a service company coverholder must still oversee it at arm's length.

### 4.3 Client money [likely]

- Premiums and claims pass through brokers' client money accounts.
- **Risk transfer** agreements decide who carries the risk of broker failure. If the insurer has agreed that payment to the broker counts as payment to the insurer, the insured is protected once it pays the broker.
- Long cash cycles increase this exposure.

---

## 5. Expert: what changes the economics

| Shift | What is happening | Consulting implication |
|---|---|---|
| **Broker consolidation** | Large brokers have grown by acquisition, and build their own follow facilities [likely] | Carriers depend on a few brokers. Facility terms decide much of the follow market |
| **Broker facilities and smart follow** | Pre-agreed capacity, sometimes with algorithmic follow, for many small risks [likely] | Lower admin per risk, but facility fees can add to acquisition cost |
| **MGA growth** | More capacity flows through MGAs, often backed by private equity [likely] | More oversight and bordereaux work. Data quality becomes a competitive edge |
| **Consumer Duty** | The FCA expects firms in a distribution chain that reaches UK retail customers to deliver fair value [certain]. For insurance, "retail customer" can include some small businesses, so check the FCA definition for each product [likely] | Fair value reviews of commission levels in UK delegated business |
| **Insurer technology** | 78% of brokers say insurer technology plays a decisive or highly significant role in where they place risk (Guidewire vendor survey) [certain that it says this] | Ease of trading is a sales tool |

---

## 6. KPIs and what good looks like

| Actor | KPI | Why |
|---|---|---|
| Lloyd's broker | Time from firm order to full slip; submission completeness; signing lag | Placement speed and cash |
| Coverholder | Bordereau timeliness and accuracy; loss ratio; breaches of authority | Oversight and profit |
| DCA or TPA | Claims cycle time; leakage found in audit; reserve accuracy | Claims cost |
| Carrier | Acquisition cost by broker and channel; profit by broker | Distribution strategy |

---

## 7. Common mistakes and red flags

1. Assuming the broker works for the insurer. Usually it works for the insured.
2. Thinking a coverholder is "approved by the managing agent". It is approved by **Lloyd's**, through ATLAS, and then contracted by managing agents.
3. Ignoring DCA oversight. Claims leakage in delegated business is often larger than underwriting leakage [guessing].
4. Counting only brokerage in acquisition cost. Coverholder commission, profit commission and facility fees all count.
5. A coverholder whose ATLAS record is out of date. It can be blocked from new binders.

---

## 8. Consultant's toolkit

| Ask the | Question | Why |
|---|---|---|
| Carrier CUO | "What share of your premium comes from your top five brokers and top ten coverholders?" | Concentration risk |
| Head of DA | "How many coverholders send bordereaux late, and how late?" | Oversight cost |
| Claims Director | "When did you last audit each DCA, and what leakage did you find?" | Claims control |
| CFO | "What is acquisition cost by channel, including facility fees?" | True cost of distribution |
| Broker COO | "How many times is the same risk data keyed between retail broker and carrier?" | Rekeying cost |

**AI and data levers**: submission extraction at the retail broker or Lloyd's broker, bordereaux automation at the coverholder, and claims triage at the DCA.

---

## 9. Self-test

1. Who usually employs the broker in law: the insured or the insurer?
2. What system does Lloyd's use to approve coverholders?
3. Within how many months must a newly approved coverholder have a contract of delegation registered, or be deregistered?
4. What is the Lloyd's bordereau data standard version that new coverholders must meet?
5. Why can a strong cut in admin cost still leave a high expense ratio?
6. Give one conflict of interest a Lloyd's broker must manage.

**Answers**

1. The insured, in most tasks.
2. ATLAS.
3. 12 months after approval.
4. Lloyd's v5.2 data standards.
5. Acquisition cost (brokerage, coverholder commission and fees) is the larger part, and admin cuts do not change it.
6. Holding a binder as a coverholder (acting for the insurer) while advising the client. Another: receiving profit commission from insurers.

---

## 10. Sources

- [Lloyd's – New coverholder applications](https://www.lloyds.com/market-resources/delegated-authorities/applications-and-processes/new-coverholder-applications)
- [Lloyd's – Coverholder Welcome Pack](https://assets.lloyds.com/media/eaca477b-048d-4c38-83d7-4eecb8b3259c/Coverholder%20Welcome%20Pack.pdf)
- [Lloyd's – Post-approval changes and ongoing oversight](https://www.lloyds.com/conducting-business/delegated-authorities/post-approval-changes-and-ongoing-oversight)
- [Lloyd's – Considerations before you apply](https://www.lloyds.com/conducting-business/delegated-authorities/considerations-before-you-apply)
- [Lloyd's – Broker application form 2026](https://assets.lloyds.com/media-651c0e64-c1d0-4f97-90f7-883c69fe2ef2/445eae40-d248-4a2a-bdec-7de2d82582f6/Lloyd's%20broker%20application%20form%202026%20v2.docx)
- [Lloyd's – Code of practice for delegated underwriting](https://assets.lloyds.com/media/db0c59e8-453e-4553-a4c1-54571de9f4d3/pdf-code-of-practice-delegated-underwriting-v2.pdf)
- [Guidewire – London Market Tech Barometer 2026](https://www.guidewire.com/about/press-center/london-market-tech-barometer-2026)
- [Lloyd's – Delegated authority systems and tools](https://www.lloyds.com/market-resources/delegated-authorities/systems-and-tools)
- [Lloyd's – How the market works (market counts at 31 December 2025)](https://www.lloyds.com/about-lloyds/our-market/lloyds-market)
- [Lloyd's – Lapsing and coverholder deregistration (last updated 26 November 2026)](https://www.lloyds.com/market-resources/delegated-authorities/market-knowledge/lapsing)
