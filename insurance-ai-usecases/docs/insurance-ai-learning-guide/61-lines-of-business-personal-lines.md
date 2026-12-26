# Section 61 — Lines of Business I: Personal Lines — Motor, Home, Travel and Pet, End to End

**The lines-of-business layer · Sixty-first in the [build order](./README.md#build-order) · The first of three sections that walk the insurance value chain line by line: what each line insures, how it loses money, how its process runs from quote to renewal, and where AI belongs in it — with the decision the model may never take**

> **Why by line of business.** The guide so far is organised by *function*: underwriting, claims, servicing, finance. That is how an AI programme is usually staffed. It is not how an insurer is run. An insurer is run by **line** — a motor P&L, a household P&L, a cyber P&L — and each line has a different loss shape, a different distribution channel, a different regulator's focus and a different place where the money is lost. **The same AI capability — say, reading claim photos — is worth a lot in one line and nothing in the next, for reasons that only make sense inside the line.** These three sections give you the line view.
>
> **The T-shape stopping condition:** deep enough that, for any personal line, you can **draw its value chain from quote to renewal, say where its indemnity is lost, name the three AI use cases worth doing first and the decision in each that a model may never take, and put a number on it** — in front of a head of motor, a head of household claims or a pricing director. Too deep when you are setting rating factors, writing claims-handling procedures, or building a pricing model; those belong to the line's own specialists, and the guide's job is to make you a credible partner to them.

**The measured gap this closes.** Against the sixty sections before it:

| Term | Files that contain it, before this section |
|---|---:|
| `whiplash` · `home insurance` · `pet insurance` · `hull` · `employers' liability` · `term life` · `group risk` · `private medical` | **0 each** |
| `travel insurance` · `trade credit` · `cargo` | 1 · 0 · 1 |
| `motor` | 22 files, **but no file more than 8 mentions**; the deepest is an exercise in §43 |
| `household` | 12 files; a value stream in §56 is the only process view |
| `line of business` · `lines of business` | 6 · 3 — §21.6 classifies life and health lines in one table; nothing does it for P&C |
| **The use-case atlas (§52)** | 40 rows organised by **function** (distribution, product, servicing, finance, actuarial, reinsurance, fraud, life and health). **Not one row is tied to a P&C line** |

**The three sections.** §61 personal lines (motor, household, travel, pet). [§62](./62-lines-of-business-commercial-and-specialty.md) commercial and specialty (SME package, commercial property, liability, marine, cyber, financial lines, construction, trade credit). [§63](./63-lines-of-business-life-health-and-benefits.md) life, health and benefits (individual protection, annuities and pensions, group risk, health).

---

## Visual overview — one value chain, and where each line breaks from it

```mermaid
flowchart LR
    subgraph VC["The P&amp;C value chain — the same eight stages in every line"]
        direction LR
        V1["1 Product<br/>and pricing"] --> V2["2 Distribution"]
        V2 --> V3["3 Underwriting<br/>and quote"]
        V3 --> V4["4 Bind<br/>and issue"]
        V4 --> V5["5 Servicing"]
        V5 --> V6["6 Claims"]
        V6 --> V7["7 Recoveries<br/>and fraud"]
        V7 --> V8["8 Renewal"]
        V8 -.-> V1
    end
    M["Motor — the money is in<br/>stage 6: bodily injury,<br/>repair cost, total loss"] -.-> V6
    H["Household — stage 6 under surge,<br/>and stage 3: rebuild cost<br/>and flood data"] -.-> V3
    T["Travel — stage 6 abroad:<br/>medical bills in many<br/>languages and currencies"] -.-> V6
    P["Pet — one decision in stage 6:<br/>is this condition<br/>pre-existing?"] -.-> V6

    style M fill:#7c2d12,color:#fff
    style H fill:#1e3a5f,color:#fff
    style T fill:#14532d,color:#fff
    style P fill:#4a1d6b,color:#fff
```

> ***The one sentence to take from the section: the value chain is the same in every line, but the stage where a line loses its money is not — find that stage first, and put the first AI there, not where the demo is easiest.***

---

## 61.1 How to read a line of business — the lens used in all three sections

### 61.1.1 Seven questions that describe any line

| # | Question | Why it decides where AI belongs |
|---|---|---|
| 1 | **What is insured, and what triggers a claim?** | The trigger defines the evidence a claim needs — a photo, a medical report, a police number, a vet invoice |
| 2 | **Frequency and severity — many small, or few large?** | High frequency rewards automation; high severity rewards decision support for experts |
| 3 | **Short tail or long tail?** | In a long-tail line the claim cost is not known for years, so an AI's effect on indemnity is not provable for years ([§21.5](./21-life-health-economics.md#215-the-timing-problem--and-how-to-build-a-case-around-it) makes the same point for life) |
| 4 | **How is it sold?** | Price comparison, direct, broker, bundled, embedded: the channel sets what data arrives and how fast a quote must be |
| 5 | **What decides the price?** | Rating factors, data enrichment, competitor position: where pricing models already sit and where they are regulated |
| 6 | **What decides the claim cost?** | The single most important question — the **indemnity driver** is where a point of loss ratio lives |
| 7 | **What does the regulator watch most closely here?** | Pricing fairness, claims handling, vulnerable customers, product value — the boundary is drawn around it |

### 61.1.2 The worked insurer, by line

*⚠️ D — illustrative. The guide's £500m P&C insurer ([§01](./01-insurance-economics.md)), split by line so every number in §61–62 connects to the same book. One point of combined ratio is still £5m.*

| Line | GWP £m | Loss ratio | Claims £m | Claims a year | Tail | Main channel |
|---|---:|---:|---:|---:|---|---|
| **Household** | 150 | 63% | 94 | 27,000 | Short | Price comparison, direct, bank partner |
| **Private motor** | 120 | 70% | 84 | 30,000 | Short to medium (bodily injury is long) | Price comparison |
| **Travel and pet** (partnership book) | 30 | 55% | 16.5 | 40,000 | Short | Embedded, affinity |
| **SME package** | 80 | 55% | 44 | 6,500 | Short to medium | Broker, digital broker platforms |
| **Commercial property** | 50 | 52% | 26 | 900 | Short, cat-exposed | Broker |
| **Liability** (employers', public, products) | 45 | 69% | 31 | 2,200 | **Long** | Broker |
| **Specialty** (marine, cyber, financial lines) | 25 | 58% | 14.5 | 400 | Mixed | Broker, London market |
| **Total** | **500** | **62%** | **310** | | | |

*Claim counts are claims settled, glass excluded. [§13](./13-core-modernisation-platform-strategy.md)'s triage case sizes the same motor book at ~120,000 a year because it counts every notification — glass, breakdown and duplicate contacts included. Both are D; the £ figures here use the 30,000.*

> **Read the table before any use case.** Household and motor are 54% of premium and 57% of claims: they are where volume-driven AI pays. Liability is 9% of premium, but its claims develop for years, so an AI case there is a **reserving** argument as much as a claims one. Specialty is small and expert-led, so the case there is underwriting **capacity**, not cost. The same capability has three different business cases.

### 61.1.3 The heat map — where AI value concentrates, line by line

*⚠️ D — argued placement. ●●● = the stage where the line's main lever sits and AI has a proven pattern; ●● = material; ● = minor; — = little. Each row is argued in its section.*

| Line | 1 Product, pricing | 2 Distribution | 3 Underwriting | 4 Bind | 5 Servicing | 6 Claims | 7 Recoveries, fraud | 8 Renewal |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| **Private motor** | ●● | ● | ●● | — | ●● | **●●●** | **●●●** | ●● |
| **Household** | ●● | ● | **●●●** | — | ●● | **●●●** | ●● | ●● |
| **Travel** | ● | ●● | ●● | — | ● | **●●●** | ●● | — |
| **Pet** | ●● | ● | ● | — | ● | **●●●** | ● | ●● |
| **SME package** | ● | **●●●** | **●●●** | ●● | ●● | ●● | ● | ●● |
| **Commercial property** | ● | ●● | **●●●** | ● | ● | ●● | ●● | ●● |
| **Liability** | ● | ● | ●● | — | ● | **●●●** | ●● | ● |
| **Marine** | ● | ●● | ●● | ● | ●● | ●● | **●●●** | ● |
| **Cyber** | ●● | ● | **●●●** | — | ● | **●●●** | ● | ●● |
| **Financial lines** (D&O, PI) | ● | ● | **●●●** | — | ● | ●● | ● | ●● |
| **Trade credit** | ● | ● | **●●●** (credit limits) | — | **●●●** (monitoring) | ●● | ●● | ● |
| **Individual protection** | ● | ●● | **●●●** | ● | ●● | **●●●** | ● | **●●●** (persistency) |
| **Annuities and pensions** | ● | ● | ●● | ● | **●●●** (admin, data) | ●● | ● | — |
| **Group risk** | ● | ●● | **●●●** (scheme quote) | ● | ●● | **●●●** (income protection) | ● | ●● |
| **Health** | ● | ● | ●● | ● | ●● | **●●●** | **●●●** (payment integrity) | ●● |

> **Two patterns jump out.** In **personal lines the money is in claims** — high volume, a known indemnity driver, fast feedback. In **commercial and specialty the money is in underwriting** — fewer, larger, more varied risks, where an expert's time is the constraint. A firm that copies its motor claims AI into its marine book, or its specialty underwriting AI into motor, has the right capability in the wrong line.

---

## 61.2 Private motor

### 61.2.1 What it is, and how it loses money

**What is insured.** The vehicle (own damage: accident, fire, theft), the policyholder's liability to others for damage to their property, and — the expensive part — **liability for injury to other people**, which is compulsory in the UK, as in most countries (grade B).

**The loss shape.** High frequency, with a long tail hidden inside it. Most claims are damage claims settled in weeks. A small share are bodily-injury claims that take years and cost most of the money. Rough shape of a private-car book (⚠️ D, varies widely by market and insurer):

| Claim type | Share of claim count | Share of claim cost | What drives the cost |
|---|---:|---:|---|
| Own damage — repairable | ~45% | ~25% | Parts prices, labour rates, **advanced driver-assistance sensors and their calibration**, paint |
| Own damage — total loss | ~8% | ~12% | Vehicle valuation, salvage return |
| Third-party property | ~30% | ~18% | The other vehicle's repair and **credit hire** (a replacement car charged at daily rates) |
| Theft | ~5% | ~7% | Keyless theft, recovery rate |
| Bodily injury | ~10% | **~35%** | Injury severity, legal costs, time to settle, care costs for serious injury |
| Windscreen | high count | small | Glass and sensor recalibration |

**Three forces specific to motor in 2026** (grade B unless marked):

- **Repair cost inflation.** Cars carry cameras and radar in bumpers and windscreens; a minor impact now means recalibration, and parts supply has been volatile. Damage that was cheap to repair is not.
- **The UK whiplash reforms.** Since 31 May 2021, under the Civil Liability Act 2018, low-value road-traffic injury claims follow a fixed tariff and go through the **Official Injury Claim** portal, which moved much of the small-injury market from lawyers to self-represented claimants (B). The portal changes the data an insurer receives and the speed it must respond at.
- **Pricing rules.** Since 1 January 2022 the FCA's general insurance pricing practices rules ban charging renewing customers more than equivalent new customers for home and motor (B; [§26](./26-regulatory-requirements-apac.md) and [§19](./19-regulatory-requirements-by-region.md) hold the regional regulatory detail). Gender cannot be used as a rating factor in the EU and UK since December 2012 (B). Every pricing model is checked against these.

### 61.2.2 The value chain, mapped

```mermaid
flowchart TB
    subgraph S1["Quote and bind — seconds, mostly on price comparison sites"]
        Q1["Quote request from<br/>an aggregator"] --> Q2["Data enrichment:<br/>vehicle, licence, claims<br/>history, address"]
        Q2 --> Q3["Quote-stage fraud and<br/>identity checks"]
        Q3 --> Q4["Rating engine:<br/>risk price + margin"]
        Q4 --> Q5["Price shown;<br/>customer buys"]
    end
    subgraph S2["Servicing"]
        M1["Changes: vehicle, driver,<br/>address, cover"] --> M2["Re-rate; collect or<br/>refund premium"]
    end
    subgraph S3["Claims — the stage where the money is"]
        C1["First notification:<br/>phone, app, photos"] --> C2{"Triage"}
        C2 -->|"damage"| C3["Repair network<br/>or cash"]
        C2 -->|"likely total loss"| C4["Valuation and<br/>salvage category"]
        C2 -->|"third party involved"| C5["Third-party capture:<br/>offer repair and car<br/>before credit hire"]
        C2 -->|"injury"| C6["Injury claim:<br/>portal or litigated"]
        C2 -->|"theft"| C7["Theft and recovery<br/>checks"]
    end
    subgraph S4["Recoveries and fraud"]
        R1["Liability decision:<br/>who was at fault?"] --> R2["Recover from the<br/>at-fault insurer"]
        R3["Salvage sale"]
        R4["Fraud referral:<br/>staged accidents,<br/>exaggeration, ghost brokers"]
    end
    Q5 --> M1
    Q5 --> C1
    C3 --> R1
    C4 --> R3
    C5 --> R1
    C6 --> R4
    C7 --> R4
    R2 --> RN["Renewal: re-rate under the<br/>pricing rules; retention"]

    style S3 fill:#7c2d12,color:#fff
```

### 61.2.3 The claim triage decision, in detail

The most valuable decision in motor is made in the first hours: **what kind of claim is this, and what is the cheapest good outcome?** A claim that goes to the wrong path costs money that cannot be recovered later — a third party who is not contacted quickly hires a car on credit; a repairable car sent to salvage loses value; an injury not flagged early is handled by a solicitor.

```mermaid
flowchart TB
    F(["FNOL with photos,<br/>circumstances, parties"]) --> L{"Liability clear?"}
    L -->|"policyholder at fault"| TP["Third-party capture now:<br/>call within hours,<br/>offer repair and replacement car"]
    L -->|"other party at fault"| REC["Open recovery;<br/>gather evidence"]
    L -->|"disputed"| INV["Investigate:<br/>dashcam, witnesses,<br/>telematics if held"]
    F --> D{"Damage severity<br/>from photos and data"}
    D -->|"repair cost below<br/>a share of value"| REP["Approved repairer;<br/>estimate checked"]
    D -->|"near or above<br/>the threshold"| ENG["Engineer inspection<br/>decides repair or total loss"]
    F --> I{"Any injury reported<br/>or likely from impact?"}
    I -->|"yes"| INJ["Injury handler early;<br/>portal timetable"]
    F --> FR{"Fraud indicators?"}
    FR -->|"yes"| SIU["Refer to the<br/>counter-fraud team"]

    style TP fill:#14532d,color:#fff
    style ENG fill:#1e3a5f,color:#fff
```

> **Where the model sits, and where it stops.** A model can read photos and propose a damage estimate and a likely total-loss flag; read the circumstances and propose a liability view; read the notes and flag possible injury or fraud. **An engineer decides whether a car is a total loss and its salvage category** (in the UK, the categories set by the industry's salvage code — B). **A handler decides liability.** A counter-fraud specialist decides whether to investigate. **The model never declines a claim for fraud.**

### 61.2.4 Use cases, ranked

| # | Use case | Stage | Decision it supports | Lever | Highest rung | The boundary |
|---|---|---|---|---|---|---|
| 1 | **Photo damage assessment and repair-or-total-loss flag** | 6 | Route to repair, engineer, or total loss | Loss (repair cost, salvage), expense | L2 — proposal checked by an engineer on any total-loss or high-value case | The model proposes; the engineer certifies a total loss and its category |
| 2 | **Third-party capture prioritisation** | 6 | Which third parties to call first, before they hire a car on credit | **Loss** — credit hire is one of the largest avoidable costs | L3 within a guard — the call list is generated; the offer terms are fixed by rules | The model ranks; the offer is a rule |
| 3 | **Early injury flag** | 6 | Route to an injury handler at FNOL | Loss (injury cost and legal costs) | L2 | The model flags; a person decides the strategy |
| 4 | **Liability proposal from circumstances, dashcam and statements** | 6–7 | Who was at fault | Loss, recoveries | L1–L2 | **Liability is a handler's decision** — disputes go to the other insurer and sometimes to court |
| 5 | **Recovery identification** | 7 | Is this claim recoverable from a third party? | Loss (recoveries) | L3 within a guard | The model identifies; the recovery demand is issued by a person or a written rule |
| 6 | **Fraud network detection** — staged accidents, linked parties, ghost brokers | 7 | Refer for investigation | Loss | L2 — referral only | [§56.2](./56-process-atlas-loss-to-ledger.md#562-process-2--fraud-detection-and-siu-referral): threshold set at investigation capacity; the model never declines |
| 7 | **Quote-stage fraud and misrepresentation** | 3 | Refer or decline to quote, check identity | Loss | L2 | Declining to quote is a rule with a reason code, reviewed for fairness |
| 8 | **Estimate audit** — repairer estimates checked against the photos and repair methods | 6 | Approve or query the estimate | Loss | L3 within a guard | Approval within tolerance is a rule; queries go to an engineer |
| 9 | **Servicing assistant for changes** (add a driver, change a car) | 5 | Apply the change, re-rate | Expense | L3 — the re-rate is the rating engine, not the model | [§55.4](./55-process-atlas-prospect-to-policy.md#554-process-3--policy-servicing-mid-term-adjustments-cancellations-and-document-requests) |
| 10 | **Pricing model monitoring and explainability** | 1, 8 | Is the rating model fair and within the rules? | Control | L1 | Pricing decisions belong to the pricing committee; the model explains, never sets |

### 61.2.5 Where the money is — the worked number

*⚠️ D — illustrative, on the £120m motor book with £84m of claims.*

| Lever | Assumption | £ a year | Points of the whole book's combined ratio |
|---|---|---:|---:|
| **Third-party capture** — more third parties offered repair and a car before they hire on credit | 30% of claims have a third party; credit hire on half of those at an average excess cost of £1,500; AI-led prioritisation converts 10% more | **£0.68m** | 0.14 |
| **Repair cost accuracy** — estimate audit catches over-estimation | 1% of the £21m repairable own-damage spend | **£0.21m** | 0.04 |
| **Total-loss decision accuracy** — fewer repairable cars written off and vice versa | 2% better salvage and valuation outcome on £10m of total losses | **£0.20m** | 0.04 |
| **Early injury routing** — fewer injury claims reaching litigation | 3% of £29m bodily-injury cost | **£0.88m** | 0.18 |
| **Expense** — FNOL and servicing automation | 15% of a £6m claims-handling and servicing cost | **£0.90m** | 0.18 |
| **Total** | | **£2.87m** | **0.57** |

> **Read the table the way a head of motor would.** Most of the value is **indemnity** (£1.97m) rather than expense (£0.90m), and the single largest item is **getting injury claims to the right handler early** — a routing decision, not a clever model. The expense line is the easiest to prove and the smallest. **Indemnity claims need a holdout** ([§10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it)), because claims inflation will move the same numbers.

### 61.2.6 What breaks in motor

| Failure | Why it happens in motor | The fix |
|---|---|---|
| **Photo models under-estimate modern cars** | Sensor and calibration costs are invisible in a photo of a bumper | Feature the vehicle's make, model and equipment; route sensor-equipped panels to an engineer |
| **The fraud model learns the postcode** | Fraud correlates with area, and area correlates with protected characteristics | Fairness testing by group; the referral threshold reviewed ([§36](./36-model-risk-management.md)) |
| **Telematics data used beyond its consent** | Driving data collected for pricing used in a claim dispute | Purpose limitation written into the product; the use case checked against the consent |
| **Third-party capture becomes pressure** | Calls that push an injured or vulnerable person to accept quickly | Script and outcome monitoring under the consumer-duty rules; a person handles anyone flagged vulnerable |
| **Claims inflation hides or fakes the AI's effect** | Average cost rises 8% and the AI "saved" 2% — or did nothing | Control group; measure against like-for-like claims |

---

## 61.3 Household — buildings and contents

### 61.3.1 What it is, and how it loses money

**What is insured.** The structure (buildings — the rebuild cost, not the market value), the contents, often accidental damage, and the policyholder's liability as occupier.

**The loss shape.** Attritional claims every day — **escape of water** is widely reported as the largest single cause of UK household claim cost (grade C), plus theft, accidental damage and fire — and **weather events** that arrive as surges: storms, floods, freezes. Subsidence claims are few, slow and expensive. Three things make household different from motor:

- **Catastrophe exposure.** One storm can generate weeks of claims in days, and the book's result for the year can turn on two or three events. The reinsurance programme ([§53](./53-reinsurance-and-ai.md), [§54](./54-reinsurance-end-to-end.md)) exists for this.
- **The sum insured is the customer's estimate, and it is often wrong.** Under-insurance — a rebuild cost or contents value set too low — leads to reduced settlements under the policy's conditions and to complaints.
- **Flood is partly pooled in the UK.** Flood Re, a scheme in place since 2016, lets insurers cede the flood element of high-risk homes at a fixed price, so the pricing and data decision on flood differs by property (grade B).

### 61.3.2 The value chain, mapped

```mermaid
flowchart TB
    subgraph U["Quote — where household's data problem lives"]
        A1["Address and a few<br/>questions from the customer"] --> A2["Property data enrichment:<br/>rebuild cost, flood,<br/>subsidence, crime, construction"]
        A2 --> A3{"Data and answers<br/>agree?"}
        A3 -->|"yes"| A4["Rate; flood ceded to<br/>the pool where eligible"]
        A3 -->|"no — e.g. the customer says brick,<br/>the data says timber frame"| A5["Ask, refer or<br/>rate on the data"]
        A4 --> A6["Bind"]
        A5 --> A6
    end
    subgraph C["Claims — attritional every day, surge after weather"]
        B1["FNOL"] --> B2{"Peril and severity"}
        B2 -->|"escape of water"| B3["Find and fix the leak;<br/>trace and access;<br/>drying"]
        B2 -->|"storm or flood"| B4["Surge triage:<br/>vulnerability, habitability,<br/>severity"]
        B2 -->|"theft or accidental<br/>damage"| B5["Validate and settle:<br/>replace, repair or cash"]
        B2 -->|"subsidence"| B6["Specialist investigation,<br/>monitoring over months"]
        B3 --> B7["Reinstatement by<br/>a contractor network"]
        B4 --> B7
        B7 --> B8["Settlement; check<br/>sum insured adequacy"]
        B5 --> B8
        B6 --> B8
    end
    A6 --> B1
    B8 --> RC["Recoveries: a neighbour's leak,<br/>a negligent contractor,<br/>a manufacturer's defect"]
    B8 --> RN["Renewal: re-rate under the<br/>pricing rules; update rebuild cost"]

    style A2 fill:#1e3a5f,color:#fff
    style B4 fill:#7c2d12,color:#fff
```

### 61.3.3 The surge — a storm, in sequence

Surge is where household AI earns its place, because the constraint after a storm is not money but **people**: handlers, surveyors, contractors. [§56](./56-process-atlas-loss-to-ledger.md) carries a reported surge example (grade C); this is the generic sequence.

```mermaid
sequenceDiagram
    autonumber
    participant W as Weather event
    participant C as Customers
    participant F as FNOL — web, app, phone
    participant T as Triage — model proposes
    participant Q as Rules — priority and authority
    participant H as Handlers and surveyors
    participant N as Contractor network
    W->>C: Storm damage across a region
    C->>F: Claims spike 10–20 times normal volume
    F->>T: Each claim: photos, description, address
    T->>T: Propose peril, severity, habitability,<br/>vulnerability indicators
    T->>Q: Proposals
    Q->>Q: Priority queue — uninhabitable homes and<br/>vulnerable customers first; fast-track small<br/>claims under the authority limit
    Q->>H: Complex and priority claims
    Q->>N: Emergency make-safe jobs
    H->>C: Contact within the promised time
    Note over T,Q: The model ranks and drafts;<br/>rules set priority and authority;<br/>a person decides any claim it would decline
```

> **The surge rule.** In a surge, fast-tracking small claims is where expense and customer outcomes are won — and where indemnity leaks, because nobody looks closely. **Set the fast-track authority limit before the storm, sample fast-tracked claims afterwards, and measure leakage on the sample.** A limit raised in the middle of an event "to clear the backlog" is a decision about indemnity made under pressure.

### 61.3.4 Use cases, ranked

| # | Use case | Stage | Decision it supports | Lever | Highest rung | The boundary |
|---|---|---|---|---|---|---|
| 1 | **Property data enrichment and question reduction** — rebuild cost, construction, flood and subsidence from third-party data | 3 | Rate the risk with fewer questions and fewer wrong answers | Loss (risk selection), growth (conversion) | L3 within a guard | The data proposes; the **customer's answer is still the contractual statement** — conflicts are asked, never silently overwritten |
| 2 | **Surge triage** — peril, severity, habitability and vulnerability | 6 | Who is helped first | Customer outcome, expense | L3 within a guard for ranking | Priority rules are written; vulnerability flags reach a person; **no declinature without a handler** |
| 3 | **Escape-of-water claims pathway** — leak detection, drying, reinstatement scope | 6 | Scope of repair; contractor instruction | Loss (water claims are the largest attritional cost) | L2 | The model drafts the scope; the surveyor or handler approves |
| 4 | **Policy wording check** — wear and tear, gradual damage, unoccupancy | 6 | Does the policy respond? | Loss, complaints | **L1 only** | The model finds and quotes the clause; **only a handler applies an exclusion**, with the reason recorded |
| 5 | **Contents validation** — receipts, prices, replacement options | 6 | Value and settle contents | Loss, expense | L3 within a guard for small claims | Settlement offer from rules and a price source; disputes to a person |
| 6 | **Sum-insured adequacy at renewal** | 8 | Prompt the customer to review cover | Customer outcome, complaints | L2 | The insurer prompts; **the customer sets the sum insured** |
| 7 | **Recovery identification** — the source of the water, a contractor, a product | 7 | Is this recoverable? | Loss | L3 within a guard | Identification automated; the demand is issued by a person |
| 8 | **Subsidence monitoring** — data from surveys and sensors over months | 6 | Is the movement continuing? | Loss | L1 | Engineers decide cause and remedy |
| 9 | **Fraud** — inflated contents, fabricated receipts, staged escape of water | 7 | Refer | Loss | L2 | Referral only; image-manipulation checks before any finding ([§33](./33-document-and-multimodal-ai.md)) |

### 61.3.5 Where the money is

*⚠️ D — illustrative, on the £150m household book with £94m of claims and 27,000 claims a year.*

| Lever | Assumption | £ a year |
|---|---|---:|
| Escape-of-water pathway — faster leak resolution, less secondary damage | 3% of £30m water claims | **£0.90m** |
| Surge triage — fewer secondary losses (no make-safe, prolonged alternative accommodation) | 2% of £15m storm claims in an average year | **£0.30m** |
| Contents validation | 2% of £12m contents claims | **£0.24m** |
| Recoveries identified | £0.25m of recoveries currently missed | **£0.25m** |
| Risk selection from better property data | 0.5 points of the household loss ratio | **£0.75m** |
| Expense — FNOL, contents, document handling | 12% of a £7m handling cost | **£0.84m** |
| **Total** | | **£3.28m** — about **0.66 points** of the whole book |

> **The one to watch.** [§57](./57-best-practice-simple-to-advanced.md)'s skip-a-level penalty used this book: a 1% indemnity drift on £94m is **£0.94m a year** — the size of the entire expense case. A straight-through household claims guard that leaks a little on each claim can cancel the whole programme.

---

## 61.4 Travel

### 61.4.1 What it is, and how it loses money

**What is insured.** Medical emergencies abroad, repatriation, cancellation and curtailment, baggage, delay, and personal liability abroad. Often sold **bundled** — with a bank account, an airline ticket or a package holiday — so the insurer may never speak to the customer before a claim.

**The loss shape.** Very high volume, low premium. Most claims are small (baggage, cancellation, delay). A few are very large: a serious illness in a country with expensive private healthcare can cost many times a year's premium income from hundreds of policies. **The claim happens abroad, in another language, through a third party** — an assistance company that arranges hospitals, guarantees payment and organises repatriation.

**Two features that shape the process:**
- **Pre-existing medical conditions** are declared and screened at sale, often through a medical screening questionnaire with a points score; a later claim is assessed against what was declared. This is where most disputes start.
- **Event-driven surges.** An airline collapse, a volcanic ash cloud, a pandemic or a travel advisory produces thousands of cancellation claims on the same cause at once.

### 61.4.2 The value chain, and the emergency in sequence

```mermaid
flowchart LR
    S["Sale — often bundled;<br/>medical screening"] --> T["Trip"]
    T --> E{"What happened?"}
    E -->|"medical emergency"| A["Assistance company:<br/>24/7 line, hospital,<br/>guarantee of payment"]
    E -->|"cancellation or curtailment"| K["Claim with booking<br/>and cause evidence"]
    E -->|"baggage, delay"| B["Small claim:<br/>receipts, airline report"]
    A --> M["Medical bills in many<br/>languages and currencies"]
    M --> R["Recoveries: state<br/>healthcare cards, other<br/>insurers, the airline"]
    K --> R
    B --> R

    style A fill:#7c2d12,color:#fff
```

```mermaid
sequenceDiagram
    autonumber
    participant P as Traveller abroad
    participant AS as Assistance company
    participant HO as Hospital
    participant MA as Medical adviser
    participant AI as Model — reads and drafts
    participant IN as Insurer claims team
    P->>AS: Calls: admitted to hospital
    AS->>IN: Policy check — is cover in force?
    IN-->>AS: In force; declared conditions on file
    AS->>HO: Request medical report
    HO-->>AS: Report in the local language
    AS->>AI: Translate and summarise; extract<br/>diagnosis, history, costs
    AI-->>MA: Summary with the source text beside it
    MA->>MA: Is this related to an undeclared condition?<br/>Fit to fly? Repatriate or treat locally?
    MA-->>AS: Medical decision
    AS->>HO: Guarantee of payment — within the authority set
    Note over AI,MA: The model translates and summarises;<br/>the medical adviser decides fitness to fly<br/>and the link to any declared condition
```

### 61.4.3 Use cases, ranked

| # | Use case | Decision it supports | Lever | Highest rung | The boundary |
|---|---|---|---|---|---|
| 1 | **Multilingual medical report and bill reading** | Summarise, extract diagnosis and costs, check bills against usual tariffs | Loss (medical cost control), expense | L2 | **The medical adviser decides** anything clinical — fitness to fly, causation, the link to a declared condition |
| 2 | **Cancellation claim validation** — booking evidence, cause evidence, dates | Pay, query or refer | Expense, loss | L3 within a guard for small claims | Payment within a limit and on complete evidence is a rule; anything touching a medical cause goes to a person |
| 3 | **Event surge handling** — one cause, thousands of claims | Bulk validation against the event | Expense, customer outcome | L3 within a guard | The event's cover position is decided once, by a person, and written as a rule |
| 4 | **Pre-existing condition check at claim** | Was the condition declared? | Loss, complaints | **L1** | The model compares the claim to the declaration and quotes both; **the handler decides**, because this is the most complained-about decision in travel |
| 5 | **Receipt and document fraud** | Refer | Loss | L2 | Referral only |
| 6 | **Recovery identification** — state healthcare cards, airline compensation, other policies | Recover | Loss | L3 within a guard | The demand is issued under a written rule |

> **Why travel is a good first line for document AI.** The documents are many, short, multilingual and similar in structure; the decisions on most claims are simple; and the hard decisions are already made by a named expert (the medical adviser). **The model's job is to get the expert the right page in their language, fast** — which is where its capability is strongest ([§59.8](./59-ai-ux-and-model-intuition.md#598-the-jagged-frontier--a-capability-map-for-insurance-tasks)).

---

## 61.5 Pet

### 61.5.1 What it is, and how it loses money

**What is insured.** Veterinary fees for illness and injury, plus extras (third-party liability for dogs, death, loss). Policies differ in a way that matters: **lifetime** cover renews the condition limit each year; **time-limited** cover pays for a condition for a fixed period; **maximum-benefit** cover pays up to a limit per condition (grade B — standard UK product types).

**The loss shape.** Frequent, invoice-based claims with **rising veterinary costs** (widely reported, grade C) and an ageing book — pets get older and claim more, and premiums rise steeply with age, which makes renewal pricing and fair value a regulatory focus. **One decision dominates the claims process: is this condition pre-existing or excluded?** It is decided from the pet's clinical history — free-text vet notes, often years long — and it is the main source of complaints.

### 61.5.2 The claim, as a flow

```mermaid
flowchart TB
    C(["Claim: vet invoice<br/>and claim form"]) --> H["Request clinical history<br/>from every vet the pet has seen"]
    H --> R["Read the history:<br/>first signs of this condition,<br/>related conditions"]
    R --> D{"First signs before<br/>cover started, or within<br/>the waiting period?"}
    D -->|"clearly no"| B["Benefit calculation:<br/>limits, excess, co-payment"]
    D -->|"possibly"| V["Vet adviser review"]
    V --> X{"Pre-existing?"}
    X -->|"no"| B
    X -->|"yes"| DEC["Declinature letter with<br/>the clinical evidence quoted"]
    B --> P["Pay the vet<br/>or the owner"]
    DEC --> CO["Complaint route;<br/>ombudsman if unresolved"]
    P --> RN["Renewal: condition limits,<br/>age repricing, fair value"]

    style R fill:#1e3a5f,color:#fff
    style V fill:#7c2d12,color:#fff
```

### 61.5.3 Use cases, ranked

| # | Use case | Decision it supports | Lever | Highest rung | The boundary |
|---|---|---|---|---|---|
| 1 | **Clinical history reading** — find the first mention of a condition and related signs | Is this possibly pre-existing? | Loss, expense, complaints | **L2 for "clearly not"; L1 for anything possible** | The model finds and quotes the note with its date; **a person, with a vet adviser where needed, decides pre-existing**, and the letter quotes the evidence |
| 2 | **Invoice extraction and coding** | Benefit calculation input | Expense | L3 within a guard | Calculation by code from the policy terms |
| 3 | **Vet fee benchmarking** | Is this fee unusual for the treatment and region? | Loss | L1–L2 | Queries go to a person; the insurer does not tell a vet what to charge |
| 4 | **Direct vet claims integration** | Faster claim intake from practice systems | Expense, customer | L3 | Data contract and consent ([§29](./29-tools-mcp-integration-layer.md)) |
| 5 | **Renewal fair-value monitoring** | Is the product still fair value for older pets? | Control | L1 | The product governance committee decides |

> **The pet boundary, stated plainly.** *The model may find every line in the clinical history that bears on the condition and put it in front of the decision-maker with its date. It may never decide that a condition is pre-existing.* That decision ends a pet's cover for a condition, it is the one owners dispute most, and the ombudsman will read the notes. **A declinature letter that cannot quote the note it relied on should not be sent.**

---

## 61.6 Personal lines compared

| | Motor | Household | Travel | Pet |
|---|---|---|---|---|
| **Frequency / severity** | High / mixed — injury is severe | Medium / mixed — weather surges | Very high / mostly small, a few very large | High / small to medium |
| **Tail** | Short, with a long injury tail | Short, subsidence slow | Short | Short |
| **Main channel (UK)** | Price comparison | Price comparison, direct, partners | Bundled, embedded | Direct, affinity |
| **The indemnity driver** | Injury, repair cost, credit hire | Escape of water, weather, under-insurance | Medical costs abroad | Vet fees, the pre-existing decision |
| **The decision AI must never take** | Total loss category; liability; fraud declinature | Applying an exclusion; sum insured | Fitness to fly; link to a declared condition | Pre-existing condition |
| **First AI move** | Third-party capture and injury routing | Property data at quote; water claims pathway | Multilingual medical document reading | Clinical history reading |
| **The biggest trap** | The fraud model learning the postcode | A fast-track limit raised mid-surge | Bundled customers who do not know they are covered | A declinature that cannot quote its evidence |
| **Regulatory focus (UK)** | Pricing rules, fair treatment, injury portal | Pricing rules, claims handling, vulnerable customers in surge | Product value of bundled cover | Fair value as pets age; complaint handling |

---

## 61.7 The boundary across personal lines

> ***In personal lines the model may read every photo, note and invoice, and propose what they mean. The decisions that end or reduce a customer's cover — a total loss, an exclusion, a pre-existing condition, a fraud finding — are taken by a named person who can quote the evidence, because those are the decisions the customer, the ombudsman and the regulator will read.***

| Decision | Who decides | What the model may do |
|---|---|---|
| Price | The rating engine, under the pricing committee's rules | Explain, monitor, flag drift and unfairness |
| Accept or decline to quote | Underwriting rules with reason codes | Propose a referral |
| Liability in motor | A handler | Propose a view from evidence |
| Total loss and salvage category | An engineer | Propose from photos and data |
| Apply an exclusion or condition | A handler, from the wording | Find and quote the clause |
| Pre-existing condition (travel, pet) | A handler, with a medical or vet adviser | Find and quote the history |
| Fraud | A counter-fraud specialist | Refer, never decline |
| Settlement within authority | A written rule | Prepare the calculation inputs |

---

## 61.8 Metrics — one dashboard per line

| Line | Lead metric | The guard metric that stops it lying |
|---|---|---|
| **Motor** | Third-party capture rate; injury claims routed at FNOL | Average injury cost and litigation rate against a control group |
| **Household** | Days to leak fixed; surge contact within promise | Indemnity per claim on a sample of fast-tracked claims |
| **Travel** | Days to settle cancellation claims; medical cost against tariff | Complaints on medical declinatures |
| **Pet** | Days to settle; share of claims needing history | Declinatures overturned on complaint |
| **All** | Expense per claim | **Indemnity per claim, against a holdout** |

---

## 61.9 Failure modes

| # | Failure | Shows up as | The fix |
|---|---|---|---|
| 1 | **The same AI copied across lines** | A motor photo model used on household water damage | Validate per line and per peril |
| 2 | **Expense proven, indemnity unmeasured** | A claims programme that "saved" £0.8m while indemnity drifted | A holdout on every claims AI ([§10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it)) |
| 3 | **Surge authority changed under pressure** | Leakage discovered months after the storm | Set limits before; sample after |
| 4 | **Data enrichment overrides the customer** | Policies rated on data the customer contradicted, then disputed at claim | Ask on conflict; record the answer |
| 5 | **Pre-existing decisions automated** | Ombudsman complaints with no evidence quoted | L1 only; evidence in the letter |
| 6 | **Pricing models reused for claims decisions** | A risk score used to decide claim scrutiny without fairness testing | Separate use, separate validation |
| 7 | **Vulnerability flags lost in automation** | A vulnerable customer receives the fast-track letter | Any flag routes to a person ([§56.5](./56-process-atlas-loss-to-ledger.md#565-process-5--complaints-and-vulnerable-customers)) |

---

## 61.10 Economics — personal lines on the worked insurer

| Line | Indemnity value | Expense value | Total | Points of the whole book |
|---|---:|---:|---:|---:|
| Motor | £1.97m | £0.90m | £2.87m | 0.57 |
| Household | £2.44m | £0.84m | £3.28m | 0.66 |
| Travel and pet | £0.35m | £0.45m | £0.80m | 0.16 |
| **Personal lines** | **£4.76m** | **£2.19m** | **£6.95m** | **1.39** |

*⚠️ D — illustrative; built from the tables above. The ratio of indemnity to expense value (about 2:1) is the argued shape, not a measured result.*

> **What this says to a CFO.** Personal lines AI on this book is worth about **1.4 points** — real, and about the size of the planned underwriting profit's margin of error. **Two-thirds of it is indemnity**, which takes a holdout and a year to prove. A business case that leads with the expense third will be approved faster and judged on the wrong number.

---

## 61.11 Consulting lens

| Situation | The move |
|---|---|
| **"We want AI in claims"** | Ask "which line?" — then go to the indemnity driver for that line |
| **A motor insurer with rising claims costs** | Third-party capture and injury routing before photo estimating |
| **A household insurer before winter** | Surge triage and the fast-track limit, decided and tested before the first storm |
| **A pet or travel insurer with complaint trouble** | The pre-existing decision: evidence in every letter, L1 only |
| **A partnership book (bundled travel)** | Customer awareness and fair value first; AI in claims second |

### Three ranked options — "where should our personal lines AI start?"

| Rank | Option | What it trades |
|---|---|---|
| **1** | **One indemnity use case per major line, each with a holdout** — motor injury routing, household water pathway | Slower to show money; shows the money that matters, line by line |
| 2 | **One claims platform across all lines**, configured per line | Efficient to build; risks the "copied across lines" failure without per-line validation |
| 3 | **FNOL automation everywhere** | Fast, visible expense savings; ⚠️ leaves the indemnity drivers untouched |

---

## 61.12 Defense drills

### Drill 1 — the head of motor claims

> ***"We already have a photo-estimating tool. What else would AI do for us?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Your money is in injury and credit hire, not in bumpers. Getting the third party called first and the injury claim to the right handler on day one is worth more than a better estimate — and both are routing decisions we can measure against a control group."** | Needs their claims mix to land; bring the table |
| 2 | *"We could make the estimating more accurate."* | True; competes on the smallest lever |
| 3 | *"An agent could handle the whole claim."* | ⚠️ Liability and injury decisions are not the model's |

### Drill 2 — the head of household claims

> ***"After the last storm our backlog hit thousands. Why not let the AI settle the small ones automatically?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"We can — under a limit we set now, not during the storm, with every vulnerable customer routed to a person and a sample checked afterwards for leakage."** *"A limit raised in the middle of the event is an indemnity decision made under pressure."* | Gives them the speed, keeps the control |
| 2 | *"The risk of leakage is too high."* | Refuses the real need |
| 3 | *"Let's raise the limit when it happens."* | ⚠️ The failure mode in §61.3.3 |

### Drill 3 — the pricing director

> ***"Our pricing models are the most advanced in the market. Where is the AI opportunity in pricing?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Mostly not in the price itself — in the data that feeds it and the evidence that it is fair. Property data that removes wrong answers at quote, and monitoring that shows each model stays within the pricing and fairness rules."** | Respects their expertise; puts AI where it helps |
| 2 | *"A larger model could find more rating factors."* | ⚠️ More factors, more fairness exposure |
| 3 | *"Generative AI could set prices."* | ⚠️ Pricing is a committee's decision under regulation |

---

## Exit checklist — Section 61

- [ ] I can ask the **seven questions** that describe any line of business
- [ ] I can read the **worked insurer by line** and say where volume AI pays and where it does not
- [ ] I can use the **heat map** to say which stage of the value chain each line's main lever sits in
- [ ] I can draw the **motor value chain** and explain why the money is in injury, repair cost and credit hire
- [ ] I can walk the **motor triage decision** and say what an engineer and a handler decide
- [ ] I can draw the **household value chain** and explain the role of property data and the flood pool
- [ ] I can run the **storm surge sequence** and explain the surge rule on fast-track limits
- [ ] I can explain the **travel emergency sequence** and what the medical adviser decides
- [ ] I can explain why the **pre-existing decision** in pet and travel stays at L1
- [ ] I can put a **number on personal lines AI** for the worked insurer and split it into indemnity and expense
- [ ] I can survive the head of motor claims, head of household claims and pricing director drills with three ranked answers each

---

## 61.13 Source ledger

| # | Claim | Grade | Basis |
|---|---|:-:|---|
| 1 | UK whiplash reforms: Civil Liability Act 2018, implemented 31 May 2021, tariff and the Official Injury Claim portal | **B** | Widely documented; read the Ministry of Justice and portal sources before quoting detail |
| 2 | FCA pricing practices rules for home and motor from 1 January 2022 | **B** | Widely documented; the guide's regulatory sections hold the context |
| 3 | No gender-based pricing in the EU and UK since December 2012 | **B** | The 2011 Court of Justice ruling, applied from 21 Dec 2012 |
| 4 | Flood Re operating since 2016 for high-risk homes | **B** | Widely documented |
| 5 | Escape of water as the largest single cause of UK household claim cost | **C** | Commonly reported by industry bodies; varies by year — check before quoting |
| 6 | Rising repair costs from driver-assistance sensors; rising veterinary costs | **C** | Widely reported trends; no figures quoted |
| 7 | Salvage categories set by an industry code | **B** | Standard UK practice |
| 8 | Lifetime, time-limited and maximum-benefit pet cover | **B** | Standard UK product types |
| 9 | The motor claim-mix table, the book split, every £ figure and the heat map | **⚠️ D — illustrative and argued** | Constructed on the £500m insurer; not market benchmarks |
| 10 | Every boundary and use-case ranking | **⚠️ D — argued positions** | Built on §55–57 and §59 |

*No market figures were fetched for this section. Where a figure is needed for a client, replace the illustrative one with the client's own data.*

---

## 61.14 Further reading

| Where | What it adds |
|---|---|
| [§55](./55-process-atlas-prospect-to-policy.md), [§56](./56-process-atlas-loss-to-ledger.md) | The functional process maps these line views sit on |
| [§27](./27-end-to-end-agentic-claims.md) | One claims product end to end, with its autonomy ladder |
| [§52](./52-the-use-case-atlas.md) | The functional use-case atlas |
| [§53](./53-reinsurance-and-ai.md) | The reinsurance that household catastrophe exposure depends on |
| [§62](./62-lines-of-business-commercial-and-specialty.md) | Commercial and specialty lines |

---

→ Next: **[Section 62 — Lines of Business II: Commercial and Specialty](./62-lines-of-business-commercial-and-specialty.md)** — where the money moves from claims to underwriting
← Back to **[Learning Guide home](./README.md)**
