# Section 62 — Lines of Business II: Commercial and Specialty — From the SME Package to Cyber, End to End

**The lines-of-business layer · Sixty-second in the [build order](./README.md#build-order) · Eight commercial and specialty lines walked through the same value chain as [§61](./61-lines-of-business-personal-lines.md): what each insures, where it loses money, how its process runs, and where AI belongs — and the point where the money moves from claims to underwriting**

> **What changes from personal lines.** In personal lines the risks are many, similar and priced by a machine; the money is in claims. In commercial and specialty lines the risks are fewer, larger and different from each other, and an **underwriter's judgement and time** decide what is written. The broker sits between insurer and customer and controls the information. Some lines have claims that take a decade to settle. **So the first AI question changes from "how do we handle claims cheaper?" to "how do we give an underwriter more good risks to look at, with the right facts on the page?"** — and for long-tail lines, "how do we know earlier what a claim will cost?"
>
> **The T-shape stopping condition:** deep enough that, for any commercial or specialty line, you can **draw its value chain from submission to renewal, say whether its lever is capacity, selection or claims, name the three AI use cases worth doing first and the decision in each that a model may never take, and say why the evidence will take a year or ten to arrive** — in front of a CUO, a class underwriter or a head of liability claims. Too deep when you are writing wordings, setting rates or modelling catastrophes; those belong to the class specialists and the actuaries.

**The measured gap this closes.** Against the sixty-one sections before it:

| Term | Files that contain it, before this section |
|---|---:|
| `employers' liability` · `hull` · `trade credit` · `directors and officers` · `workers' comp` | **0 each** |
| `cargo` · `surety` · `professional indemnity` · `public liability` · `agriculture` | 1 each |
| `marine` | 5 files; the most is a deployments list in §49 |
| `cyber` | 11 files — mostly cyber as a *threat to the insurer* (§26, §08), **not cyber as a line written** |
| `commercial property` | 9 files, no process view |
| `general average` · `incident response` (as a cyber claims service) · `claims-made` | **0 · 0 · 0** |
| **The process atlas (§55)** | One commercial process — broker submission to bind — drawn for all commercial lines at once |

**What is already deep, and linked rather than repeated.** Broker submission to quote ([§50](./50-specialty-submission-to-quote-end-to-end.md), [§55.3](./55-process-atlas-prospect-to-policy.md#553-process-2--commercial-and-specialty-new-business-broker-submission-to-bind)); delegated authority and bordereaux ([§53](./53-reinsurance-and-ai.md), the UC5 workbench); reinsurance ([§53](./53-reinsurance-and-ai.md), [§54](./54-reinsurance-end-to-end.md)). **This section adds the line view on top.**

---

## Visual overview — the lever moves from claims to underwriting as risks get larger and fewer

```mermaid
flowchart LR
    subgraph VOL["Many similar risks — priced by a machine"]
        PL["Personal lines<br/>§61"]
        SME["SME package"]
    end
    subgraph MID["Fewer, larger, varied risks — an underwriter decides"]
        CP["Commercial property"]
        LI["Liability<br/>long tail"]
        CON["Construction"]
    end
    subgraph SPEC["Specialty — expert-led, often London market"]
        MAR["Marine"]
        CYB["Cyber"]
        FIN["Financial lines"]
        TC["Trade credit"]
    end
    PL --> SME --> CP --> MAR
    LV1["Lever: claims cost<br/>and expense"] -.-> VOL
    LV2["Lever: risk selection<br/>and underwriter time"] -.-> MID
    LV3["Lever: underwriting capacity,<br/>accumulation and expertise"] -.-> SPEC

    style VOL fill:#14532d,color:#fff
    style MID fill:#1e3a5f,color:#fff
    style SPEC fill:#7c2d12,color:#fff
```

> ***The one sentence to take from the section: in commercial and specialty lines the scarce resource is the underwriter's attention — the first AI should spend it on the right risks with the right facts, and the decision to write the risk stays with the person whose name is on the line slip.***

---

## 62.1 The commercial value chain — what is common to every line here

```mermaid
flowchart TB
    B1["Broker approaches the market<br/>with a submission: forms,<br/>schedules, loss runs, surveys"] --> B2["Intake and clearance:<br/>is this a duplicate? do we<br/>already hold this risk?"]
    B2 --> B3["Appetite check: line,<br/>territory, size, occupancy"]
    B3 --> B4["Underwriting: read, assess,<br/>risk engineering, rate"]
    B4 --> B5["Quote with terms,<br/>subjectivities, wording"]
    B5 --> B6["Negotiation with the broker;<br/>bind; line slip or policy"]
    B6 --> B7["Servicing: endorsements,<br/>declarations, adjustments"]
    B7 --> B8["Claims: notification, loss adjuster,<br/>coverage position, reserve, settlement"]
    B8 --> B9["Recoveries: subrogation,<br/>reinsurance, contribution"]
    B9 --> B10["Renewal: re-underwrite with<br/>the year's claims and changes"]
    B10 -.-> B4

    style B4 fill:#1e3a5f,color:#fff
```

**Five things that are true of every line in this section and not of personal lines:**

1. **The broker owns the information.** The insurer sees what the broker sends, in the broker's format, and competes with other markets for the same risk. Speed to a quality quote wins business ([§50](./50-specialty-submission-to-quote-end-to-end.md)).
2. **The underwriter decides, and signs.** Authority is personal and written: each underwriter has limits by line, size and territory. **A model may never write a risk** — in the London market, the line slip carries the underwriter's stamp (grade B).
3. **Most submissions are declined or not quoted.** Underwriters spend much of their time on risks they will not write. **Triage is the first lever**, because it returns time to the risks that will bind.
4. **Wordings vary.** Commercial policies are negotiated; a clause in one policy is not in the next. Reading the wording is part of every coverage decision.
5. **Claims are fewer, larger and handled with loss adjusters, lawyers and experts.** The insurer's claims team manages a supply chain of professionals; AI helps the person who manages them more than it replaces any of them.

### The underwriting decision, as a state machine

```mermaid
stateDiagram-v2
    [*] --> Received
    Received --> Cleared: not a duplicate; no conflict
    Received --> Declined: duplicate or blocked
    Cleared --> OutOfAppetite: rules say outside appetite
    Cleared --> InTriage: inside appetite
    OutOfAppetite --> Declined
    InTriage --> Prioritised: model ranks by fit and<br/>likelihood to bind
    Prioritised --> UnderReview: underwriter opens it
    UnderReview --> InfoRequested: gaps found
    InfoRequested --> UnderReview: broker responds
    UnderReview --> Quoted: underwriter sets terms
    UnderReview --> Declined: underwriter declines
    Quoted --> Bound: broker accepts
    Quoted --> NotTakenUp: lost to another market
    Bound --> [*]
    Declined --> [*]
    NotTakenUp --> [*]
    note right of Prioritised
        The model ranks and drafts.
        Appetite is a rule.
        Quote and decline are the
        underwriter's, within authority.
    end note
```

---

## 62.2 SME package

### What it is, and how it loses money

**What is insured.** A small business's property, business interruption, employers' and public liability, and often money, goods in transit and legal expenses — **bundled in one policy** and sold through brokers, digital broker platforms ("e-trading") and increasingly direct. Premiums are small, so **the cost of underwriting each one by hand is out of proportion to its premium.**

**The lever.** Expense and speed — straight-through quoting for simple trades — and **correct classification**: the trade description decides the rate, and a wrong one (a "café" that is a takeaway with deep-fat frying) misprices the fire risk.

```mermaid
flowchart LR
    T["Broker or customer enters<br/>trade, turnover, premises"] --> C{"Trade description<br/>matches a rated class?"}
    C -->|"clearly"| R["Rate automatically;<br/>quote in minutes"]
    C -->|"ambiguous"| M["Model proposes the class<br/>from the description, website<br/>and public data"]
    M --> U["Underwriter confirms<br/>or refers"]
    U --> R
    R --> B["Bind online"]
    B --> CL["Claims: small property,<br/>liability, interruption"]

    style M fill:#1e3a5f,color:#fff
```

| # | Use case | Decision | Lever | Highest rung | The boundary |
|---|---|---|---|---|---|
| 1 | **Trade classification from free text and public data** | Which rated class applies | Loss (pricing accuracy) | L2 — confirmation on ambiguous cases | The model proposes; the class used to rate is confirmed by rule or underwriter |
| 2 | **Straight-through quote for simple trades** | Quote without referral | Expense, growth | L3 within a guard | Appetite and referral rules are written; the model does not widen them |
| 3 | **Business-interruption sum adequacy prompt** | Prompt the broker to check the sum | Customer outcome | L2 | The customer and broker set the sum |
| 4 | **Broker question answering** — what is covered, what is needed | Answer from the product wording | Expense | L2 | Answers cite the wording; **no statement that a specific loss is covered** |
| 5 | **Small claims fast track** | Settle within authority | Expense | L3 within a guard | As §61's surge rule: the limit is set in advance and sampled |

---

## 62.3 Commercial property

### What it is, and how it loses money

**What is insured.** Buildings, plant, stock and — often the larger exposure — **business interruption**: the lost profit while the business cannot trade after damage. Risks range from a warehouse to a factory complex across several countries.

**The loss shape.** Low frequency, high severity, catastrophe-exposed (storm, flood, earthquake, wildfire), and **dominated by large losses**: one fire in a food factory can be a year's premium for a portfolio. **Risk selection and the quality of the risk information decide the result.** The information comes as **COPE** data — construction, occupancy, protection, exposure — and a **schedule of values** listing each location and its sums insured ([§47](./47-the-insurance-data-model.md)).

```mermaid
flowchart TB
    S["Submission: schedule of values,<br/>COPE, loss runs, surveys"] --> X["Extract and clean the schedule:<br/>addresses, sums, construction"]
    X --> G["Geocode each location;<br/>attach hazard data"]
    G --> A["Accumulation check against<br/>existing exposure in each zone"]
    A --> E["Risk engineering: survey,<br/>sprinklers, hot work,<br/>housekeeping"]
    E --> RT["Rate: per location and<br/>for business interruption"]
    RT --> Q["Quote, with risk-improvement<br/>requirements as subjectivities"]
    Q --> BD["Bind"]
    BD --> CL["Large loss: adjuster appointed,<br/>reserve, interim payments,<br/>interruption claim over months"]

    style X fill:#1e3a5f,color:#fff
    style A fill:#7c2d12,color:#fff
```

| # | Use case | Decision | Lever | Highest rung | The boundary |
|---|---|---|---|---|---|
| 1 | **Schedule-of-values extraction and cleaning** | A usable location list for rating and accumulation | Expense, loss (accuracy) | L3 within a guard — validation rules per field | ✅ The repository's underwriting workbench parses schedules and anchors catastrophe scores by code from the property profile ([§59.9](./59-ai-ux-and-model-intuition.md#599-non-determinism--measured-in-this-repository)) |
| 2 | **Survey report reading** — find the risk features and recommendations | Underwriter's view of protection | Loss (selection) | L2 | The model extracts with page references; **the risk engineer's opinion stands** |
| 3 | **Accumulation at quote** | Can we add this exposure in this zone? | Capital, loss | L3 — accumulation is computed by code | The model may never compute aggregate exposure; code does ([§53](./53-reinsurance-and-ai.md)) |
| 4 | **Submission triage** | Which submissions does the underwriter see first? | Capacity, growth | L3 within a guard | Ranking only; appetite is a rule |
| 5 | **Business-interruption claim support** — reading accounts, projecting the loss of profit | Interim payments, settlement | Loss, expense | L1–L2 | A forensic accountant and the adjuster decide the figure |
| 6 | **Risk-improvement tracking** | Were the survey's requirements met? | Loss | L2 | The underwriter decides what follows if not |

---

## 62.4 Liability — employers', public, products and general liability

### What it is, and how it loses money

**What is insured.** The business's legal liability to pay damages: to employees injured or made ill at work (**employers' liability**, compulsory in Great Britain under the Employers' Liability (Compulsory Insurance) Act 1969 — grade B), to members of the public (**public liability**), for injury or damage caused by products (**products liability**). In the US the equivalents are general liability and **workers' compensation**, which is a state-regulated statutory system (grade B).

**The loss shape — long tail.** A claim may be reported years after the event that caused it, and **disease claims decades after** — mesothelioma from asbestos exposure is the classic case (grade B). An employee's former employer's insurer may need to be found long after the business has gone; in the UK the **Employers' Liability Tracing Office** exists for this (grade B). Claims involve lawyers, medical experts and court timetables, and **the cost of a claim is not known for years**. Social inflation — rising awards and legal costs — is a reported concern in the US (grade C).

**What this does to AI.** An AI that changes how liability claims are handled will not show its effect on indemnity for **several years**. The near-term evidence is the **reserve**: does the AI help the handler set the right reserve earlier? That is a question the reserving actuaries can test.

```mermaid
stateDiagram-v2
    [*] --> Notified: claim letter or portal
    Notified --> CoverCheck: policy in force at the date?<br/>which insurer on the tracing record?
    CoverCheck --> Declined: no cover
    CoverCheck --> Investigation: cover confirmed
    Investigation --> LiabilityAdmitted
    Investigation --> LiabilityDenied
    Investigation --> Litigated: claimant issues proceedings
    LiabilityAdmitted --> Quantum: value the claim
    Litigated --> Quantum
    Quantum --> Settled: agreed or awarded
    LiabilityDenied --> Closed
    Settled --> Recovery: contribution from other<br/>insurers or parties
    Recovery --> Closed
    Declined --> Closed
    Closed --> [*]
    note right of Quantum
        The reserve is revised at every
        step. The question an AI must
        answer: was it right earlier?
    end note
```

| # | Use case | Decision | Lever | Highest rung | The boundary |
|---|---|---|---|---|---|
| 1 | **Early severity and reserve support** — read the notification and medical evidence, propose a reserve range | Initial and revised reserve | Loss (reserve accuracy), capital | L1–L2 | **The handler sets the reserve**; reserving actuaries test whether AI-assisted reserves are closer to outcome ([§01](./01-insurance-economics.md)'s reserving trap) |
| 2 | **Litigation propensity** — which claims are likely to be litigated | Early settlement strategy | Loss (legal cost) | L2 | The handler decides strategy; fairness of who gets early offers is reviewed |
| 3 | **Medical report and legal correspondence summarisation** | Handler's understanding of the file | Expense | L2 | Summaries cite the source page |
| 4 | **Coverage and tracing** — which policy and which insurer was on risk at the date of exposure | Cover position | Loss | L2 | The coverage decision is the handler's; historic policy records are often incomplete |
| 5 | **Contribution across insurers** for disease claims spanning years | Share of the claim each insurer pays | Loss (recoveries) | L3 — the apportionment is arithmetic once dates are agreed | Dates and periods are agreed by people; the split is code |
| 6 | **Underwriting: occupation and activity risk** | Rate and terms | Loss (selection) | L2 | The underwriter decides |

> **The liability evidence rule.** *Do not promise an indemnity saving in a long-tail line in under three years.* Promise **reserve accuracy and expense**, measured now, and a **holdout** that will show indemnity later. A business case that books liability savings in year one will be judged wrong in year four ([§21.5](./21-life-health-economics.md#215-the-timing-problem--and-how-to-build-a-case-around-it) makes the same argument for life).

---

## 62.5 Marine — cargo, hull and the shared loss

### What it is, and how it loses money

**What is insured.** **Cargo** — goods in transit by sea, air and land, typically under standard clauses (the Institute Cargo Clauses A, B and C define broad-to-narrow cover — grade B); **hull and machinery** — the ship itself; and the shipowner's liabilities, which are mostly placed with mutual **P&I clubs** rather than commercial insurers (grade B). Marine is among the oldest insurance markets and much of it is placed in London.

**Features that shape the process.**
- **Voyage and accumulation.** Cargo moves; the exposure on one ship or in one port can be large. Ports and warehouses accumulate many insureds' goods in one place.
- **General average.** When a ship's master sacrifices cargo or incurs costs to save the voyage, **all parties with an interest share the cost** in proportion to their values, under the York-Antwerp Rules (grade B). A single incident can create claims from hundreds of cargo owners at once.
- **Sanctions and routing.** Voyages through sanctioned territories or with sanctioned parties are prohibited; screening is a control, and the sanctions list must be current and from the right authority ([§53.8](./53-reinsurance-and-ai.md), UC5).
- **Recoveries are central.** Cargo damage is often someone else's fault — the carrier, the stevedore — and recovery against them is a large part of the claims result.

```mermaid
sequenceDiagram
    autonumber
    participant SH as Ship
    participant AV as Average adjuster
    participant IN as Cargo insurers — many
    participant AI as Model — reads documents
    participant CH as Claims handler
    SH->>AV: Casualty — general average declared
    AV->>IN: Security demanded from each cargo interest
    IN->>AI: Bills of lading, invoices, policies<br/>for every affected cargo
    AI->>AI: Match each consignment to a policy;<br/>extract values; flag gaps
    AI-->>CH: List with the evidence for each
    CH->>AV: Provide guarantees for insured cargo
    AV-->>IN: Adjustment months or years later
    CH->>CH: Pay contributions; pursue recovery<br/>from the carrier where at fault
    Note over AI,CH: The model matches and extracts;<br/>the handler confirms cover and<br/>issues each guarantee
```

| # | Use case | Decision | Lever | Highest rung | The boundary |
|---|---|---|---|---|---|
| 1 | **Shipping document reading** — bills of lading, invoices, survey reports | Match cargo to cover; value the claim | Expense, loss | L2 | Cover is confirmed by the handler |
| 2 | **Voyage and vessel screening** — sanctions, route, vessel history | Accept, refer or decline | Control | **L3 for screening; any match is a person's decision** | A sanctions match is never cleared by a model |
| 3 | **Accumulation by port and vessel** | Can we add this exposure? | Capital | L3 — computed by code | Code computes; the model reads location data |
| 4 | **Recovery identification and time-bar tracking** | Pursue a recovery before it is time-barred | Loss (recoveries) | L3 within a guard | Recovery is issued by a person; the time-bar date is code |
| 5 | **General average processing** | Guarantees for many cargo interests | Expense | L2 | Each guarantee issued by a person |

---

## 62.6 Cyber

### What it is, and how it loses money

**What is insured.** A business's own losses from a cyber event — incident response, data restoration, business interruption, extortion payments where lawful, notification costs — and its liability to others for data breaches. **Cyber insurance is as much a service as a payment:** the policy gives access to an incident response panel (forensics, lawyers, communications) from the first hour.

**The loss shape.** Frequent mid-size claims (ransomware, business email compromise, funds-transfer fraud) and the fear of **systemic events** — one vulnerability or one cloud provider outage hitting thousands of insureds at once. Exclusions for state-backed cyber attacks became a Lloyd's requirement from 2023 (grade B). **The underwriting decision depends on the insured's security controls** — multi-factor authentication, backups, patching, endpoint protection — which change month to month.

```mermaid
flowchart TB
    subgraph UW["Underwriting — the decision depends on security controls"]
        U1["Proposal form:<br/>controls questionnaire"] --> U2["Outside-in scan of the<br/>insured's internet-facing systems"]
        U2 --> U3{"Answers and scan agree?"}
        U3 -->|"no — e.g. form says MFA everywhere,<br/>scan finds exposed remote access"| U4["Query the broker;<br/>condition or decline"]
        U3 -->|"yes"| U5["Rate; aggregate check<br/>for shared technology"]
        U4 --> U5
    end
    subgraph CL["Claims — a service in the first hours"]
        C1["Insured calls the hotline"] --> C2["Incident response panel:<br/>forensics, breach lawyer"]
        C2 --> C3["Contain, restore,<br/>notify regulators and people"]
        C3 --> C4["Coverage position:<br/>which sections respond?<br/>war exclusion?"]
        C4 --> C5["Interruption loss;<br/>third-party claims later"]
    end
    U5 --> C1

    style U2 fill:#1e3a5f,color:#fff
    style C4 fill:#7c2d12,color:#fff
```

| # | Use case | Decision | Lever | Highest rung | The boundary |
|---|---|---|---|---|---|
| 1 | **Controls verification** — compare the questionnaire with scan data and documents | Terms, conditions or decline | Loss (selection) | L2 | The underwriter decides; scan data can be wrong and is discussed with the broker |
| 2 | **Aggregation by shared technology** — which insureds depend on the same provider or software | Portfolio limits | Capital | L2 — the dependency map is data; limits are set by people | The model may infer dependencies; **aggregate limits are set by the portfolio manager** |
| 3 | **Incident triage at first call** | Which panel firm, how urgent | Loss (speed limits loss), customer | L2 | A person on the hotline decides |
| 4 | **Coverage position support** — which sections respond, does an exclusion apply | Coverage decision | Loss | **L1** | **The handler, with coverage counsel, decides** — especially on any war or state-backed exclusion |
| 5 | **Mid-term risk alerts** — new vulnerabilities affecting insureds | Notify the insured; adjust at renewal | Loss | L2 | Insurer notifies; does not change cover mid-term without the contract allowing it |

---

## 62.7 Financial lines — directors' and officers', professional indemnity

### What it is, and how it loses money

**What is insured.** **Directors' and officers'** (D&O) cover protects company directors against claims for wrongful acts in their role, and the company when it indemnifies them — often described as Side A (directors not indemnified), Side B (company reimbursement) and Side C (the company's own securities claims) (grade B). **Professional indemnity** covers professionals — accountants, lawyers, architects, consultants — against claims of negligent advice or service.

**Features that shape the process.**
- **Claims-made cover.** The policy responds to claims made during the policy period, not events — so **notification of circumstances** (telling the insurer about something that might become a claim) is a key event, and getting it right decides which year's policy pays (grade B).
- **Underwriting reads financial statements, governance and industry exposure.** For D&O, the insured's financial health, litigation environment and governance matter; for PI, the profession's claims history and the firm's risk management.
- **Claims are slow, legal and large.** Securities class actions, regulatory investigations, insolvency claims.

| # | Use case | Decision | Lever | Highest rung | The boundary |
|---|---|---|---|---|---|
| 1 | **Financial statement and annual report reading** — find risk factors, going-concern notes, litigation disclosures | Underwriter's view of the risk | Loss (selection), capacity | L2 | The underwriter decides; extracted figures checked against the source |
| 2 | **Litigation and news monitoring** for insureds | Is a claim or circumstance likely? | Loss | L2 | Monitoring informs; **notification is a matter between the insured and the insurer under the policy** |
| 3 | **Notification of circumstances management** — which notifications attach to which policy year | Which policy responds | Loss, control | L1–L2 | **The coverage decision is the handler's**, often with coverage counsel |
| 4 | **Professional-class benchmarking** | Rate adequacy by profession | Loss | L1 | Pricing by the class underwriter |

---

## 62.8 Construction and engineering

**What is insured.** Contract works (the building being built), plant, delay in start-up, and the liabilities of contractors and designers. Policies run for the life of a project, sometimes years; the risk changes as the project progresses. **Delay claims** — a project finishes late because of insured damage — can exceed the physical damage.

| # | Use case | Decision | Lever | Highest rung | The boundary |
|---|---|---|---|---|---|
| 1 | **Project document reading** — contracts, programme, method statements | Terms for the project | Loss (selection) | L2 | The underwriter decides |
| 2 | **Progress and site monitoring** from reports and images | Is the risk as underwritten? | Loss | L1–L2 | Site engineers decide what it means |
| 3 | **Delay claim analysis** — programme against actual, cause of delay | Quantum of delay claim | Loss | L1 | A delay expert decides |

---

## 62.9 Trade credit and surety

**What is insured.** **Trade credit** protects a seller against a buyer not paying. The insurer sets a **credit limit on each buyer** — how much of the seller's sales to that buyer are covered — and **monitors buyers continuously**, cutting limits when a buyer weakens. **Surety** is a guarantee that a party will perform a contract; the surety pays and recovers from the principal.

**Why trade credit is different.** It is the line where **underwriting never stops**: thousands of buyer limits are reviewed as financial information arrives. A limit cut protects the insurer and can push a struggling buyer over the edge, so decisions are sensitive and often public.

```mermaid
flowchart LR
    IN["Information arrives:<br/>accounts, payment behaviour,<br/>news, insured's experience"] --> SC["Buyer risk score<br/>updated"]
    SC --> TH{"Change beyond<br/>a threshold?"}
    TH -->|"no"| KEEP["Limit unchanged"]
    TH -->|"yes"| UW["Credit underwriter reviews<br/>with the evidence"]
    UW --> DEC{"Decision"}
    DEC -->|"maintain"| KEEP
    DEC -->|"reduce or cancel"| NOT["Notify the insured;<br/>applies to future shipments"]
    DEC -->|"increase"| UP["New limit"]

    style UW fill:#1e3a5f,color:#fff
```

| # | Use case | Decision | Lever | Highest rung | The boundary |
|---|---|---|---|---|---|
| 1 | **Buyer monitoring** — accounts, payment data, news | Flag buyers for review | Loss | L2 | **A credit underwriter decides any reduction** — the decision affects a third party who is not the customer |
| 2 | **Limit requests at scale** — small limits on strong buyers | Grant within a rule | Expense, growth | L3 within a guard | Rules set by the credit committee; the model does not widen them |
| 3 | **Claims: proof of debt and documents** | Validate the claim | Expense | L2 | The handler decides |

---

## 62.10 Commercial and specialty compared

| Line | Lever | The decision AI must never take | First AI move | Evidence arrives in |
|---|---|---|---|---|
| **SME package** | Expense, classification | Widen appetite; say a loss is covered | Trade classification; straight-through for simple trades | Months |
| **Commercial property** | Selection, accumulation | Compute aggregate exposure; override the risk engineer | Schedule-of-values extraction; survey reading | One to two years |
| **Liability** | Reserve accuracy, legal cost | Set the reserve; decide coverage on historic policies | Reserve support; litigation propensity | **Three to ten years** |
| **Marine** | Recoveries, accumulation, screening | Clear a sanctions match; issue a guarantee | Document reading; recovery and time-bar tracking | One to three years |
| **Cyber** | Selection on controls, aggregation | Apply a war exclusion; set aggregate limits | Controls verification; shared-technology mapping | One to two years, and one systemic event |
| **Financial lines** | Selection | Decide which policy year responds | Annual report reading; monitoring | Three to seven years |
| **Construction** | Selection, delay | Decide cause of delay | Project document reading | Life of the project |
| **Trade credit** | Continuous underwriting | Cut a buyer's limit | Buyer monitoring | Months |

---

## 62.11 Where the money is — the worked insurer's commercial book

*⚠️ D — illustrative, on the £500m insurer's commercial and specialty lines (£200m GWP; §61.1.2).*

| Line | GWP £m | Main lever | Assumption | £ a year |
|---|---:|---|---|---:|
| SME package | 80 | Expense and classification | 20% of a £4m underwriting and servicing cost saved; 0.5 points of the SME loss ratio from classification | **£1.20m** |
| Commercial property | 50 | Selection | 1 point of the property loss ratio from better schedules and survey reading | **£0.50m** |
| Liability | 45 | Reserve accuracy, legal cost | 2% of £8m legal costs; reserve accuracy valued in capital, not counted here | **£0.16m** now; indemnity later |
| Specialty | 25 | Capacity | Underwriters quote 20% more submissions in the same time; 10% of that converts at the class's margin | **£0.30m** |
| **Total** | **200** | | | **£2.16m** — about **0.43 points** of the whole book |

> **Why the commercial number looks small — and why it is not the whole story.** The expense and selection value that can be counted in a year is modest. **The larger value is growth and capacity**: the same underwriters writing more of the business they want. That is real, but it appears as premium and profit on new business, not as a saving — and it needs the CUO's agreement on how it will be measured before the programme starts.

---

## 62.12 The boundary across commercial and specialty lines

> ***The model may read every schedule, survey, wording and annual report, rank every submission and draft every quote. The risk is written, the reserve is set, the coverage position is taken and the sanctions match is cleared by a named person with the authority to do it — because in these lines the decision is personal, written down and signed.***

| Decision | Who decides | What the model may do |
|---|---|---|
| Appetite | Written rules from the CUO | Check a submission against them |
| Write the risk, set terms | The underwriter, within personal authority | Rank, extract, draft |
| Aggregate exposure | Code, from the exposure data | Read location data that feeds it |
| Coverage position on a claim | The handler, with coverage counsel | Find and quote the clauses |
| Reserve | The handler, reviewed by reserving actuaries | Propose a range with evidence |
| Sanctions match | Compliance | Screen and flag |
| A buyer's credit limit cut | A credit underwriter | Flag with evidence |

---

## 62.13 Failure modes

| # | Failure | Shows up as | The fix |
|---|---|---|---|
| 1 | **Personal lines claims AI copied into commercial** | Automation where the money is in underwriting | Start from the line's lever (§62.10) |
| 2 | **Indemnity promised in a long-tail line in year one** | A case judged wrong in year four | Reserve accuracy and expense now; indemnity with a holdout later |
| 3 | **Triage that widens appetite by stealth** | A ranking model that keeps surfacing risks the rules exclude | Appetite is a rule applied before the ranking |
| 4 | **Extracted schedules trusted without validation** | A sum insured misread by a factor of ten reaches the rating | Field validation rules; totals checked by code |
| 5 | **Cyber scan data taken as fact** | A decline based on a misattributed system | Discuss with the broker; scan data is evidence, not a finding |
| 6 | **Coverage positions drafted by a model and sent** | A wrong position that the insurer is then held to | L1 only for coverage |
| 7 | **Accumulation computed in a prompt** | An aggregate that differs between runs | Code computes; [§59.9](./59-ai-ux-and-model-intuition.md#599-non-determinism--measured-in-this-repository) |

---

## 62.14 Consulting lens

| Situation | The move |
|---|---|
| **A CUO wanting "AI underwriting"** | Ask which line and whether the constraint is submissions, information or underwriter time |
| **A liability claims director** | Reserve support with the reserving actuaries in the room from day one |
| **A cyber underwriter** | Controls verification and shared-technology aggregation before pricing models |
| **A London-market syndicate** | Submission triage and document reading; the line slip stays with the underwriter |
| **A trade credit insurer** | Buyer monitoring with every limit cut reviewed by a person |

### Three ranked options — "where should our commercial AI start?"

| Rank | Option | What it trades |
|---|---|---|
| **1** | **Submission intake and triage across lines, then one line-specific use case per class** (schedules for property, reserve support for liability) | Shared front end plus line depth; the growth case needs an agreed measure |
| 2 | **One line, end to end** — usually property | Deep and provable; slower to reach the rest of the book |
| 3 | **A general underwriting assistant for all lines** | Fast to demonstrate; ⚠️ shallow everywhere and easily mistaken for the decision-maker |

---

## 62.15 Defense drills

### Drill 1 — the Chief Underwriting Officer

> ***"My underwriters are my competitive advantage. Why would I let a model triage their submissions?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Because they spend most of their day on risks they will not write. The model ranks and reads; your appetite is a rule it cannot widen; and every risk is still written by the person whose name is on it. You are buying their time back."** | Puts the advantage at the centre |
| 2 | *"It will make them faster."* | True; sounds like replacing them |
| 3 | *"The model can learn their judgement."* | ⚠️ Threatens the thing they value most |

### Drill 2 — the head of liability claims

> ***"You want to show me savings on liability claims in the first year. My claims take five years to settle. How?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"I won't. In year one I'll show you reserve accuracy — checked by your actuaries — and legal-cost savings. Indemnity comes from a holdout we start now and read in year three."** | Honest about time; gives near-term evidence |
| 2 | *"The model predicts the final cost."* | Unproven until claims settle |
| 3 | *"We can estimate it from the pilot."* | ⚠️ A pilot cannot show a long-tail outcome |

### Drill 3 — the cyber underwriter

> ***"The broker's proposal form says the client has multi-factor authentication everywhere. Why would I trust a scan over the client?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"You don't trust either alone — you put the disagreement in front of the broker. If the scan finds exposed remote access, that's a question, a condition or a decline, and the decision is still yours."** | Uses the scan as evidence, not a verdict |
| 2 | *"Scans are more objective."* | Scans misattribute systems |
| 3 | *"We'll decline anything the scan flags."* | ⚠️ Automated declines on unverified data |

---

## Exit checklist — Section 62

- [ ] I can explain the **five ways commercial lines differ** from personal lines
- [ ] I can draw the **commercial value chain** and the **underwriting state machine**
- [ ] I can explain **SME classification** and why straight-through quoting needs written appetite
- [ ] I can explain **COPE and the schedule of values** and why accumulation is code
- [ ] I can explain why **liability is long tail**, and the liability evidence rule
- [ ] I can walk the **general average sequence** and the role of recoveries in marine
- [ ] I can explain **cyber controls verification** and **shared-technology aggregation**
- [ ] I can explain **claims-made cover** and notification of circumstances in financial lines
- [ ] I can explain why **trade credit underwriting never stops** and who cuts a limit
- [ ] I can use the **comparison table** to give each line's lever, first AI move and evidence horizon
- [ ] I can put a **number on commercial AI** for the worked insurer and explain why growth is the larger value
- [ ] I can survive the CUO, head of liability claims and cyber underwriter drills with three ranked answers each

---

## 62.16 Source ledger

| # | Claim | Grade | Basis |
|---|---|:-:|---|
| 1 | Employers' liability compulsory in Great Britain (1969 Act); the Employers' Liability Tracing Office | **B** | Widely documented |
| 2 | US workers' compensation as a state-regulated statutory system | **B** | Widely documented |
| 3 | Mesothelioma and asbestos disease as the classic long-tail liability | **B** | Widely documented |
| 4 | Social inflation in US liability | **C** | Widely reported; contested in scale — no figure quoted |
| 5 | Institute Cargo Clauses A/B/C; P&I clubs; general average under the York-Antwerp Rules | **B** | Standard marine market structure |
| 6 | Lloyd's requirement for state-backed cyber attack exclusions from 2023 | **B** | Widely reported; read the market bulletins before quoting detail |
| 7 | D&O Sides A/B/C; claims-made cover and notification of circumstances | **B** | Standard market structure |
| 8 | Underwriter's stamp on the line slip in the London market | **B** | Standard market practice |
| 9 | Schedule parsing and anchored catastrophe scores in the underwriting workbench | **✅ Verified — repo (main branch)** | Root `CLAUDE.md`; `verify:score-anchors` |
| 10 | The commercial book split, every £ figure, the evidence horizons | **⚠️ D — illustrative and argued** | Constructed on the £500m insurer |
| 11 | Every boundary and use-case ranking | **⚠️ D — argued positions** | |

*No market figures were fetched for this section.*

---

## 62.17 Further reading

| Where | What it adds |
|---|---|
| [§50](./50-specialty-submission-to-quote-end-to-end.md) | One specialty product end to end |
| [§55.3](./55-process-atlas-prospect-to-policy.md#553-process-2--commercial-and-specialty-new-business-broker-submission-to-bind) | The broker submission process map |
| [§47](./47-the-insurance-data-model.md) | The submission, schedule and policy as data |
| [§53](./53-reinsurance-and-ai.md), [§54](./54-reinsurance-end-to-end.md) | Accumulation and the reinsurance behind these lines |
| [§63](./63-lines-of-business-life-health-and-benefits.md) | Life, health and benefits |

---

→ Next: **[Section 63 — Lines of Business III: Life, Health and Benefits](./63-lines-of-business-life-health-and-benefits.md)** — where the policy lasts decades and the lever is persistency
← Back to **[Learning Guide home](./README.md)**
