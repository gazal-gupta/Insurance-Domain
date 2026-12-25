# LM3 Course, Part C: Methods of Writing Business, Distribution and Delegated Authority Control (LO5)

> **Course:** CII LM3 – London Market Underwriting Principles
> **Qualification:** "LM" stands for **London Market**. LM1, LM2 and LM3 are the CII London Market units. LM1 alone gives the CII Award in London Market Insurance; LM2 and LM3 count towards the CII Certificate in Insurance [likely].
> **This part covers:** Learning outcome 5 (24 of 75 questions, **the largest outcome in LM3**) [certain]
> **Syllabus used:** official CII 2027 syllabus and indicative content [certain].
> **Label key:** **[LM3 5.6.5]** = CII indicative content code. Part A: [Module 57](57-LM3-Course-A-Framework-and-Policy-Wording.md). Part B: [Module 58](58-LM3-Course-B-Business-Planning-Capital-Pricing.md).
> **Videos and posts:** [Module 60](60-Learn-from-YouTube-and-LinkedIn.md) lists YouTube videos and LinkedIn posts for these codes, with what is out of date.
> **Links to LM2:** LM2 LO9 ([Module 56](56-LM2-Course-C-Delegated-Underwriting-Claims-Complaints.md)) covers *what* delegated authority is. LM3 LO5 covers *why* insurers use each method, the *risks*, and the *controls*.

---

## 5.1 Explain the different types of placement

### [LM3 5.1.1] How a subscription market operates

```mermaid
sequenceDiagram
  participant B as Broker
  participant L as Lead underwriter
  participant F1 as Follower 1
  participant F2 as Follower 2
  B->>L: Presentation and MRC
  L->>B: Agrees terms, writes 30%
  B->>F1: Shows led slip
  F1->>B: Writes 40%
  B->>F2: Shows led slip
  F2->>B: Writes 50%
  B->>B: 120% written, so sign down to 100%
  Note over B: Signed lines: 25%, 33.33%, 41.67%
```

- **Mechanics** [certain]: the lead sets terms; followers accept them and write their own lines; liability is **several**; the GUA governs later changes; claims are agreed under the claims lead arrangements.
- **Signing down** example: written lines 30% + 40% + 50% = 120%. Factor = 100 ÷ 120 = 0.8333. Signed lines **25%, 33.33%, 41.67%**.
- **Why insurers like it:** they take a **small share** of many large risks, so the portfolio is diversified, and they can rely on a specialist leader.
- **Why it is costly:** many insurers check the same data and process the same transactions. This is part of why London's **expense ratio** is high.

### [LM3 5.1.2] Why insurers front business, with advantages and disadvantages

```mermaid
flowchart LR
  C[Client in country X] -->|policy issued locally| FR[Fronting insurer licensed in X]
  FR -->|cedes 90 to 100 percent| RE[London reinsurers or captive]
  FR -->|fronting fee| FR
```

- **What:** a **locally licensed insurer** (the fronting insurer) issues the policy, then **reinsures most or all of the risk** to another insurer, a London market reinsurer or a **captive** [certain].
- **Why used:**
  - local law requires an **admitted (locally licensed) insurer**;
  - a multinational wants a **local policy** in each country under a global programme;
  - a **captive** needs a licensed insurer to issue policies;
  - an MGA has no insurer licence and uses a fronting carrier (common in the US) [likely].

| Advantages | Disadvantages |
|---|---|
| Meets **local licensing** and tax rules | **Fronting fee** adds cost (often a few percent of premium) [likely] |
| Local policy wording, language and **claims service** | The fronting insurer keeps **credit risk**: it must pay the policyholder even if the reinsurer fails |
| Gives access to London capacity and expertise | Regulators look closely at fronting insurers that retain very little risk |
| Lets a captive or MGA reach the client | Possible **conflict** over claims between the fronting insurer and the reinsurer |
| | Fronting insurer often demands **collateral** |

### [LM3 5.1.3] Why insurance is placed in layers, with advantages and disadvantages

```mermaid
flowchart BT
  P[Primary layer: first 10m, led by insurer A] --> E1[First excess: 15m xs 10m, insurer B]
  E1 --> E2[Second excess: 25m xs 25m, insurers C and D]
  E2 --> E3[Third excess: 50m xs 50m, insurers E to H]
```

- **Why:** to buy a **large total limit** when no single market wants all of it, and to price each part of the risk separately [certain].
- **Pricing pattern:** **lower layers** are hit more often, so they cost **more per £ of cover** (higher rate on line). Higher layers are cheaper per £ but carry catastrophe risk.

| Advantages | Disadvantages |
|---|---|
| More **total capacity** | **More complex** to place and administer |
| **Price efficiency**: each layer goes to the cheapest suitable market | Risk of **gaps** if excess wordings differ from the primary (excess policies should "**follow form**") |
| Spreads risk among more insurers | **Claims coordination** across layers is harder |
| Insurers choose the layer that fits their appetite | **Drop-down** disputes when a lower layer is exhausted or an insurer fails |
| Specialist markets can take the excess layers | More documents and more transactions to process |

## 5.2 Explain the different methods of distribution

### [LM3 5.2.1] The role of local branch and overseas offices

- **Why:** to be close to clients, brokers and local regulators, and to write business that must be written **locally**.
- **London market examples** [likely]:

| Location | Lloyd's platform or presence |
|---|---|
| **EEA** | **Lloyd's Insurance Company S.A. (Lloyd's Europe)** in Brussels, set up for Brexit, writing business from 2019 [certain] |
| **Singapore** | **Lloyd's Asia** platform for syndicates' service companies |
| **China** | **Lloyd's Insurance Company (China)** in Shanghai, mainly reinsurance |
| **Dubai** | Lloyd's platform in the **Dubai International Financial Centre** |
| **India** | Reinsurance branch platform |
| **Many countries** | **General representatives** and **Lloyd's offices** to support licences and regulators |

- **Company market:** insurers set up **branches** (part of the same legal entity) or **subsidiaries** (separate local companies) overseas. A subsidiary needs its own capital and licence.
- **Benefits:** local licence, local expertise, local language, closer client relationships. **Costs:** fixed overheads, local capital, more regulatory work.

### [LM3 5.2.2] Affinity programmes and master policies

| | Affinity programme | Master policy |
|---|---|---|
| **What** | Insurance sold to **members or customers of an organisation**, often under that organisation's **brand** | **One policy** issued to an organisation that covers **many insureds** or many items, with **certificates** issued under it |
| **Examples** | Travel insurance for a bank's credit card holders; professional indemnity for members of a professional body; pet insurance for a retailer's customers | Equipment cover for all customers of a leasing company; cover for all franchisees of a chain; group personal accident for a company's staff |
| **Typical business** | High volume, low premium, often **consumer** | Many similar risks with one administrator |
| **London route** | Usually through a **coverholder** under a binding authority | Placed by a broker, sometimes with a coverholder issuing certificates |
| **Key risk** | **Conduct and product risk** (fair value, sales practices, consumer understanding) | Clear definition of who is covered and when cover starts and ends |

## 5.3 Explain the different types of delegated underwriting

### [LM3 5.3.1] What a binding authority is and how it operates

```mermaid
flowchart TD
  A[Managing agent due diligence on coverholder] --> B[Lloyd's approves coverholder on ATLAS]
  B --> C[Lloyd's broker places binder: MRC plus binding authority agreement]
  C --> D[Binder registered on DCOM before inception]
  D --> E[Coverholder binds risks within authority]
  E --> F[Monthly risk, premium and claims bordereaux]
  F --> G[Managing agent monitors and audits]
  G --> H[Renew, change or terminate binder]
```

- **Definition:** an agreement under which an insurer gives a **coverholder** authority to **accept risks, issue documents** and sometimes **handle claims** on its behalf, within set limits [certain].
- **Key terms:** classes, territories, maximum sum insured per risk, rating guidelines, **gross premium income limit**, policy wordings, reporting, claims authority, audit rights, commission, period (usually 12 months).

### [LM3 5.3.2] What a lineslip is and why it is used

- **Definition:** a facility where a broker can bring individual risks to **nominated lineslip leaders**, who bind them on behalf of **all participating insurers**, within pre-agreed terms [certain].
- **Why used:**
  - many similar risks from one broker (for example a book of marine cargo or a portfolio of property risks);
  - avoids showing each risk to every follower;
  - faster placement and lower cost;
  - authority stays with **underwriters**, not a coverholder.

### [LM3 5.3.3] What a consortium is and why insurers form one

- **Definition:** an arrangement where a **consortium leader** underwrites risks for a group of insurers. Each member takes a **fixed percentage** of every risk the leader writes [certain].
- **Why formed:**
  - to offer **large capacity** under one decision maker;
  - to combine a leader's **specialist expertise** with members' capital;
  - to win business that needs a **quick, single decision**;
  - to reduce **costs** for brokers and members.
- **Lloyd's:** consortium arrangements follow Lloyd's requirements and use a consortium agreement [likely]. Lloyd's has also supported market-wide consortia, such as the Lloyd's Product Recall consortium and consortia formed in the Lloyd's Lab or for specific risks [likely].

## 5.4 Explain the stakeholders' roles and responsibilities

### [LM3 5.4.1] The parties to a binding authority and why an insurer delegates

| Party | Role |
|---|---|
| **Insurer (managing agent / syndicate, or company)** | Grants the authority, carries the risk, oversees and audits |
| **Coverholder** | Underwrites and binds within the authority; issues documents; reports bordereaux |
| **Lloyd's broker** (placing broker) | Places the binder; often handles premium flow and bordereaux; may sponsor the coverholder's approval |
| **Producing / retail brokers** | Bring clients to the coverholder |
| **TPA / DCA** | Handles claims, if delegated |
| **Lloyd's** | Approves coverholders, registers contracts, sets requirements |

**Why an insurer delegates** [certain]:
- **access** to business it cannot reach (small, local or niche risks in other countries);
- **cost**: no need for its own local offices;
- **local expertise** and relationships;
- **speed**: the coverholder can bind immediately;
- **volume**: many small risks that would be too costly to underwrite one by one in London.

### [LM3 5.4.2] The role of Managing General Agents in binding authorities

- **MGAs** are specialist underwriting businesses that **do not carry risk**. They hold **capacity** from insurers through binders [certain].
- **What they do:** design products, price and underwrite, distribute through brokers, administer policies, often handle claims, and produce bordereaux.
- **Capacity:** an MGA often has capacity from **several insurers**, sometimes Lloyd's and company market together.
- **Market trend:** MGAs have grown quickly, attracting private equity investment. Lloyd's estimates delegated authority is about **40%** of its premium [likely].
- **Risk for insurers:** the MGA owns the **client relationship** and the data. Insurers that cannot monitor MGA performance well can suffer losses or be removed from the programme.

### [LM3 5.4.3] Roles and responsibilities of consortium members

| Party | Responsibilities |
|---|---|
| **Consortium leader** | Underwrites within the consortium agreement; follows the members' agreed guidelines; reports regularly; handles claims or appoints claims handlers; acts in the interest of all members |
| **Consortium members** | Approve the arrangement after **due diligence**; accept their fixed share of every risk; **monitor** the leader's results and controls; attend reviews; carry out or rely on **audits**; keep their own capital and reinsurance aligned to the exposure |

- **Exam point:** members **cannot outsource responsibility**. Each member remains responsible to its regulator and to Lloyd's for the business it accepts [likely].

### [LM3 5.4.4] Roles and responsibilities of lineslip participants

| Party | Responsibilities |
|---|---|
| **Broker** | Brings declarations within the lineslip terms; provides information; processes premium and documents |
| **Lineslip leader(s)** | Agree each declaration on behalf of all participants; keep within terms and limits; report to followers |
| **Following participants** | Due diligence on the leader and the lineslip terms; accept their share of each declaration; monitor results and aggregates; review the lineslip at renewal |

### [LM3 5.4.5] When a conflict of interest may arise under delegated underwriting

| Situation | Conflict |
|---|---|
| A coverholder is **also a broker** for its clients | It must act for the client (best cover and price) and for the insurer (sound underwriting) at the same time |
| The coverholder earns **profit commission** and also **handles claims** | It may be tempted to reduce or delay valid claims |
| An MGA has capacity from **several insurers** | It may give the best risks to the insurer that pays the most commission |
| The coverholder is **owned by a broker group** | The group may steer clients to its own facility rather than the best market |
| A coverholder pays commission to **sub-agents** | Sales incentives can lead to poor customer outcomes |

- **Management:** clear disclosure, separation of duties, independent claims handling (a separate DCA), conflicts policies, fair value assessments and audits (see [LM2 8.14.03]).

### [LM3 5.4.6] Who issues policy documents and achieves contract certainty under delegated authority

- **Coverholder:** issues **certificates or policies** to policyholders, using wordings **approved by the insurer**, promptly after binding [certain].
- **Insurer (managing agent):** **remains responsible** for making sure documents are correct and contract certainty is achieved, even though the coverholder issues them [certain].
- **Lloyd's broker:** responsible for placing the **binder itself** with contract certainty: the binding authority agreement and MRC must be **agreed before inception** and **registered on DCOM** [certain].
- **Exam trap:** delegating the task does not delegate the **responsibility**.

## 5.5 Explain the advantages and disadvantages of the various methods of writing business for the stakeholders involved

### [LM3 5.5.1] Binding authorities: advantages and disadvantages for insurers, coverholders and brokers

| Party | Advantages | Disadvantages |
|---|---|---|
| **Insurer** | Access to local, niche and high-volume business; low fixed cost; local expertise; fast growth | **Loss of direct control**; dependence on the coverholder's skill and honesty; **data quality** problems; conduct risk; high oversight cost; commission costs |
| **Coverholder** | Can offer clients a strong brand (for example Lloyd's security); earns commission and profit commission; can bind quickly | Must meet Lloyd's and insurer requirements, reporting and audits; capacity can be **withdrawn** at renewal |
| **Broker** | Steady flow of business; brokerage; may earn binder administration fees | Must manage conflicts; responsible for placing and often for bordereaux and premium flow |

### [LM3 5.5.2] Lineslips: advantages and disadvantages for all parties

| Party | Advantages | Disadvantages |
|---|---|---|
| **Broker** | Fast placement; one negotiation for a whole book; lower cost | Each risk still needs the leader's agreement; limited flexibility outside the terms |
| **Lineslip leader** | Controls the underwriting; may earn a leader's fee [likely] | Workload of agreeing each declaration; responsibility to followers |
| **Followers** | Access to business with little work; rely on a skilled leader | **Less control** over individual risks; exposure to the leader's mistakes; need monitoring |
| **Client** | Quicker cover; consistent terms | Less tailoring of each risk |

### [LM3 5.5.3] Consortia: advantages and disadvantages for consortium members

| Advantages | Disadvantages |
|---|---|
| Access to a specialist leader's **expertise and business flow** | **No control** over individual risks: a fixed share of everything the leader writes |
| Low cost of acquisition and administration | **Concentration risk** if the leader writes poorly |
| Diversification into classes the member could not write alone | Must still carry out **due diligence and monitoring** |
| Strong market presence through combined capacity | Exit may be hard during the consortium year |

## 5.6 Explain the management and controls around the different methods of placement

### [LM3 5.6.1] Types of underwriting controls an insurer may have

| Control | Example |
|---|---|
| **Underwriting authority limits** | Each underwriter has a written authority: maximum line, classes and territories [certain] |
| **Underwriting guidelines** | Appetite, rating rules, required information, excluded risks |
| **Referral rules** | Risks above limits or outside guidelines go to a senior underwriter |
| **Peer review** | A second underwriter reviews a sample of risks written |
| **Rating tools and price monitoring** | Technical price compared with the actual price |
| **Aggregate and exposure limits** | By zone, peril, client or class |
| **Sanctions and licence checks** | Screening insureds; checking Crystal+ for territory rules |
| **System controls** | Hard stops in the policy system (for example a line above authority cannot be bound) |
| **Management information** | Regular reports on premium, rate, loss ratio and exceptions |

### [LM3 5.6.2] What conduct risk and product risk are

- **Conduct risk:** the risk that the firm's **behaviour** causes **poor outcomes for customers** or harms market integrity. Examples: mis-selling, unfair claims handling, poor complaints handling, conflicts of interest [certain].
- **Product risk:** the risk that a product is **badly designed or distributed**: it does not meet the needs of the target market, it gives **poor value**, or its terms are unclear [certain].
- **Rules:** FCA **PROD 4** (product oversight and governance), the **Consumer Duty**, ICOBS [certain]. Lloyd's principle on **customer outcomes** [likely].
- **Why it matters for delegated authority:** most **consumer** business at Lloyd's comes through coverholders. The insurer, as **product manufacturer**, must make sure the coverholder, as distributor, delivers fair value and good outcomes [likely].

### [LM3 5.6.3] Insurer's selection and approval process for lineslips, consortia and binders

```mermaid
flowchart LR
  A[Business case and appetite fit] --> B[Due diligence: people, finances, systems, compliance]
  B --> C[Internal approval committee]
  C --> D[Lloyd's approval where needed: ATLAS, consortium rules]
  D --> E[Contract agreed and registered]
  E --> F[Onboarding and first audit]
```

| Arrangement | What the insurer checks before joining |
|---|---|
| **Binding authority** | Coverholder's experience, financial strength, systems and data, compliance record, claims capability, conduct, fit with appetite. Lloyd's approval on ATLAS [certain] |
| **Lineslip** | The leader's expertise and record; the terms, limits and declaration rules; expected portfolio and aggregates [likely] |
| **Consortium** | The leader's expertise, underwriting controls and results; the consortium agreement; fees; reporting; exit terms [likely] |

### [LM3 5.6.4] The roles of the PRA, FCA and Lloyd's in regulating delegated authority

| Body | Role |
|---|---|
| **PRA** | Prudential view: the insurer **stays responsible** for delegated activity. Its outsourcing and third-party risk rules (**Supervisory Statement SS2/21**, from 31 March 2022) apply to material outsourcing, and delegated underwriting must be within risk appetite and properly overseen [certain] |
| **FCA** | Conduct view: product governance (PROD), the **Consumer Duty** across the distribution chain, fair value, claims handling, oversight of appointed representatives and coverholders. It has published reviews of delegated authority and distribution chains [likely] |
| **Lloyd's** | Approves coverholders (ATLAS); requires binders to be registered (DCOM); sets **delegated authority requirements** and reporting standards (v5.2); oversees managing agents under the Principles for doing business, including the delegated authority principle; reviews audit and oversight [certain] |

### [LM3 5.6.5] Levels of underwriting and claims authority, and when a TPA or DCA is used

**Underwriting authority levels**

| Level | What the coverholder can do |
|---|---|
| **Full authority (binding)** | Accept, rate and bind within the binder terms without asking [certain] |
| **Prior submit** | Must get the insurer's agreement before binding each risk [certain] |
| **Referral within a binder** | Can bind normal risks, but must refer risks outside set limits [certain] |
| **No underwriting authority (introducer or service only)** | Can only pass business, or issue documents for risks agreed by the insurer |

**Claims authority levels**

| Level | What the coverholder or claims handler can do |
|---|---|
| **No claims authority** | Notify claims to the insurer only |
| **Limited authority** | Settle claims up to a set amount (for example £25,000); refer larger ones |
| **Full claims authority** | Handle and settle claims within the policy terms, subject to reporting and audit |

**When a TPA or DCA is appointed** [likely]:
- the coverholder **lacks claims expertise** or systems;
- there is a **large volume** of claims;
- the insurer wants **independent** claims handling to avoid the coverholder's **conflict of interest** (for example where the coverholder earns profit commission);
- claims need **local** handling in another country.

### [LM3 5.6.6] Information regularly given to insurers, and how they monitor delegated authority

**Regular information**
- **Risk bordereaux**: each risk bound, with insured, location, sum insured, premium, period.
- **Premium bordereaux** and premium payments.
- **Claims bordereaux**: notified, paid, reserved.
- **Management information**: premium against estimated premium income, loss ratios, rate change, complaints, cancellations.
- **Compliance information**: licences, attestations, breach reports, sanctions screening.
- **Financial statements** of the coverholder.

**How insurers monitor**

```mermaid
flowchart LR
  A[Bordereaux received] --> B[Data validation: format, completeness, v5.2 fields]
  B --> C[Checks against authority: limits, territories, rates]
  C --> D[Performance review: loss ratio, premium vs EPI]
  D --> E[Exceptions raised with the coverholder]
  E --> F[Quarterly review meetings and annual renewal decision]
```

- **Tools:** Lloyd's **DDM** for bordereaux data, the insurer's own data platforms, and third-party bordereaux tools [likely].
- **Consultant view:** late and poor-quality bordereaux are the most common pain point. Automated ingestion and validation, linked to coverholder service levels, is a standard improvement project (see [Module 52](52-DD-Consulting-Playbook-Five-Scenarios.md), scenario 4).

### [LM3 5.6.7] What an audit is, who is audited and what is checked

- **Definition:** an **independent, structured examination** of a delegated party's activity against the contract, the rules and good practice [certain].
- **Who is audited:** **coverholders**, **service companies**, **TPAs and DCAs**, and sometimes **lineslip and consortium leaders** [certain].
- **Frequency:** risk-based. New coverholders and high-risk ones are audited more often. Many are audited once a year [likely].
- **Who audits:** the insurer's own team, or an independent audit firm using a standard market **audit scope** [likely].

**What is checked**

| Area | Questions the auditor asks |
|---|---|
| **Underwriting** | Were risks within authority, limits, territories and rating guidelines? |
| **Documentation** | Were approved wordings used, and certificates issued on time? |
| **Accounting and premium** | Were premiums collected, held (CASS) and paid on time? |
| **Claims** | Were claims handled within authority, fairly and promptly? Are reserves sensible? |
| **Data and reporting** | Are bordereaux complete and accurate? |
| **Compliance** | Licences, sanctions, anti-money laundering, data protection, complaints |
| **Conduct** | Fair value, sales practices, customer outcomes |
| **Systems and resilience** | Cyber security, business continuity, record keeping |
| **Governance** | Management, staff competence, conflicts of interest |

**Outcome:** a report with findings rated by severity, an **action plan**, and follow-up. Serious findings can lead to restrictions, a change to prior submit, or termination.

---

## LO5 practice questions

1. Written lines are 25%, 35% and 60%. What is the signing-down factor? **Answer:** 100 ÷ 120 = **0.8333**.
2. Who carries the credit risk to the policyholder if a fronting insurer's reinsurer fails? **Answer:** the fronting insurer.
3. Why are lower layers in a tower more expensive per £ of limit? **Answer:** they are hit more often.
4. Who is responsible for contract certainty under a binder when the coverholder issues the certificates? **Answer:** the insurer remains responsible.
5. Under which arrangement does a member take a fixed share of every risk the leader writes? **Answer:** a consortium.
6. Name two reasons to appoint a DCA. **Answer:** the coverholder lacks claims expertise; to avoid a conflict of interest where the coverholder earns profit commission.
7. What is product risk? **Answer:** the risk that a product does not meet the target market's needs, gives poor value or is badly distributed.
8. Which PRA supervisory statement covers outsourcing and third-party risk? **Answer:** SS2/21.

## Case study practice

**Case:** Harbour MGA in Florida writes homeowners' property for three Lloyd's syndicates. It has full underwriting authority up to $2m per home and claims authority up to $25,000. It earns 25% commission and 10% profit commission. Its bordereaux arrive 45 days late in different formats each month.

1. What conflict of interest exists? **Answer:** Harbour handles claims while earning profit commission, so it may reduce or delay claims.
2. How could the syndicates manage it? **Answer:** appoint an independent DCA, or reduce Harbour's claims authority, and audit claims files.
3. Which Lloyd's standard should the bordereaux meet? **Answer:** the Coverholder Reporting Standards v5.2.
4. Which RDS scenarios will this book affect? **Answer:** the Florida windstorm scenarios (Miami-Dade or Pinellas) and the two consecutive windstorms scenario if relevant.
5. What is the main consultant recommendation? **Answer:** automated bordereaux ingestion and validation, with data quality service levels linked to commission and renewal.

---

## LM2 and LM3 coverage map

Every 2027 indicative content code is covered in Modules 54 to 59. Search the app for the code (for example "LM3 4.2.7") to jump to it.

| Course | Learning outcome | Codes | Module |
|---|---|---|---|
| LM2 | LO1 Business nature | 1.01.01–1.01.07 | [54](54-LM2-Course-A-Market-Classes-Reinsurance-Security-Regulation.md) |
| LM2 | LO2 Classes | 2.01.01–2.03.02 | [54](54-LM2-Course-A-Market-Classes-Reinsurance-Security-Regulation.md) |
| LM2 | LO3 Reinsurance | 3.01.01–3.02.02 | [54](54-LM2-Course-A-Market-Classes-Reinsurance-Security-Regulation.md) |
| LM2 | LO4 Market security | 4.01.01–4.03.04 | [54](54-LM2-Course-A-Market-Classes-Reinsurance-Security-Regulation.md) |
| LM2 | LO5 Regulation and law | 5.01.01–5.05.03 | [54](54-LM2-Course-A-Market-Classes-Reinsurance-Security-Regulation.md) |
| LM2 | LO6 Intermediation | 6.01.01–6.06.03 | [55](55-LM2-Course-B-Intermediation-Underwriting-Conduct-of-Business.md) |
| LM2 | LO7 Underwriting function | 7.01.01–7.07.03 | [55](55-LM2-Course-B-Intermediation-Underwriting-Conduct-of-Business.md) |
| LM2 | LO8 How business is conducted | 8.01.01–8.14.03 | [55](55-LM2-Course-B-Intermediation-Underwriting-Conduct-of-Business.md) |
| LM2 | LO9 Delegated underwriting | 9.01.01–9.03.03 | [56](56-LM2-Course-C-Delegated-Underwriting-Claims-Complaints.md) |
| LM2 | LO10 Claims | 10.01.01–10.03.06 | [56](56-LM2-Course-C-Delegated-Underwriting-Claims-Complaints.md) |
| LM2 | LO11 Complaints and individual regulation | 11.01.01–11.04.02 | [56](56-LM2-Course-C-Delegated-Underwriting-Claims-Complaints.md) |
| LM3 | LO1 Framework | 1.1.1–1.2.3 | [57](57-LM3-Course-A-Framework-and-Policy-Wording.md) |
| LM3 | LO2 Policy wording | 2.1.1–2.4.4 | [57](57-LM3-Course-A-Framework-and-Policy-Wording.md) |
| LM3 | LO3 Business planning and capital | 3.1.1–3.4.9 | [58](58-LM3-Course-B-Business-Planning-Capital-Pricing.md) |
| LM3 | LO4 Pricing | 4.1.1–4.3.4 | [58](58-LM3-Course-B-Business-Planning-Capital-Pricing.md) |
| LM3 | LO5 Methods of writing business | 5.1.1–5.6.7 | 59 (this module) |

---

## Sources

- [CII – LM3 2027 syllabus (PDF)](https://media.umbraco.io/ciigroup-dxp/23gni1de/lm3_london_market_underwriting_principles_examination_syllabus.pdf)
- [CII – LM3 2027 indicative content (PDF)](https://media.umbraco.io/ciigroup-dxp/0t2bpw4q/lm3-indicative-content-2027.pdf)
- [Lloyd's – Delegated authorities](https://www.lloyds.com/market-resources/delegated-authorities)
- [Lloyd's – Lapsing and coverholder deregistration](https://www.lloyds.com/market-resources/delegated-authorities/market-knowledge/lapsing)
- [Lloyd's – Coverholder Reporting Standards v5.2 (Y5261)](https://assets.lloyds.com/media-651c0e64-c1d0-4f97-90f7-883c69fe2ef2/52662830-63b8-4205-8c0c-1aa1ca9a3dff/Y5261-Lloyd%E2%80%99s-Coverholder-Reporting-Standards-Version-5.2.pdf)
- [Lloyd's – How the market works](https://www.lloyds.com/about-lloyds/our-market/lloyds-market)
- [Bank of England – SS2/21 Outsourcing and third party risk management](https://www.bankofengland.co.uk/prudential-regulation/publication/2021/march/outsourcing-and-third-party-risk-management-ss)
- [FCA Handbook – PROD 4 Product governance for insurance](https://www.handbook.fca.org.uk/handbook/PROD/4/)
- [FCA – Consumer Duty](https://www.fca.org.uk/firms/consumer-duty)
