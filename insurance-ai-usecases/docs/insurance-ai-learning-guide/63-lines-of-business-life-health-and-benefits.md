# Section 63 — Lines of Business III: Life, Health and Benefits — Protection, Retirement, Group and Health, End to End

**The lines-of-business layer · Sixty-third in the [build order](./README.md#build-order) · The life, health and benefits lines walked through their own value chain — which is not the P&C one — with the process flow for each, the use cases worth doing, the decision a model may never take, and the timescale on which the money appears**

> **Why a separate value chain.** [§21](./21-life-health-economics.md) showed that the economics of life and health are different engines: profit by source in life, the medical loss ratio in US health, and a timing problem in both. This section adds what §21 did not: **the process, line by line.** A life policy is sold once, underwritten once, and then administered for twenty or forty years, with a claim at the end that is usually certain to come — the question is when. An annuity pays out every month for decades. A group scheme is re-quoted every year. A health plan decides, every day, whether a treatment will be paid for. **The place where AI belongs follows from that shape, and it is rarely the place a P&C-trained team would look first.**
>
> **The T-shape stopping condition:** deep enough that, for any life, health or benefits line, you can **draw its value chain from application to claim or payment, say which profit source it moves (mortality, persistency, expense, longevity, medical cost), name the three AI use cases worth doing first and the decision in each that a model may never take, and say which financial statement will show the result** — in front of a chief underwriter, a head of protection claims, a pensions director or a health plan's medical director. Too deep when you are setting mortality assumptions, writing medical underwriting rules or making clinical criteria; those belong to actuaries, chief medical officers and reinsurers' underwriting manuals.

**The measured gap this closes.** Against the sixty-two sections before it:

| Term | Files that contain it, before this section |
|---|---:|
| `term life` · `group risk` · `group benefits` · `private medical` | **0 each** |
| `critical illness` · `income protection` · `pension` · `annuit` | 2 · 2 · 1 · 3 |
| `bulk annuity` · `buy-in` · `free cover limit` · `moratorium` (as health underwriting) · `deferred period` | **0 each** |
| `prior authorisation` / `prior authorization` | present in §21.4.1 and §19 — **regulation covered, process not drawn** |
| **The use-case atlas (§52)** | Four life and health rows (L1–L4) — underwriting, GP reports, prior authorisation, bill review — **no row for retirement, group or protection claims** |

**What is already deep, and linked rather than repeated.** The economics and levers ([§21.1–21.5](./21-life-health-economics.md)), the line-friendliness table ([§21.6](./21-life-health-economics.md#216-lines-of-business--what-makes-a-life-or-health-line-ai-friendly)), the MLR mechanics and the 2026 US rules on AI in coverage decisions ([§21.4](./21-life-health-economics.md)). **This section draws the processes those economics run through.**

---

## Visual overview — four value chains, and the year in which each one's lever shows

```mermaid
flowchart TB
    subgraph PR["Individual protection — term, critical illness, income protection"]
        P1["Advice and<br/>application"] --> P2["Underwriting"] --> P3["Admin for<br/>10–40 years"] --> P4["Claim"]
    end
    subgraph RT["Retirement — annuities and pension risk transfer"]
        R1["Scheme or member<br/>data"] --> R2["Pricing on<br/>longevity"] --> R3["Pay every month<br/>for decades"]
    end
    subgraph GR["Group risk — life, income protection, critical illness"]
        G1["Census from<br/>the employer"] --> G2["Scheme quote"] --> G3["Annual<br/>renewal"] --> G4["Absence and<br/>claims"]
    end
    subgraph HE["Health — UK private medical and US health plans"]
        H1["Enrolment"] --> H2["Authorisation"] --> H3["Claim<br/>adjudication"] --> H4["Payment<br/>integrity"]
    end
    PR -.->|"lever: persistency and underwriting —<br/>value in embedded value now,<br/>profit over a decade"| X1(( ))
    RT -.->|"lever: data and admin expense —<br/>this year"| X2(( ))
    GR -.->|"lever: scheme loss ratio —<br/>next renewal"| X3(( ))
    HE -.->|"lever: admin and payment accuracy —<br/>this year, under MLR rules"| X4(( ))

    style PR fill:#1e3a5f,color:#fff
    style RT fill:#14532d,color:#fff
    style GR fill:#4a1d6b,color:#fff
    style HE fill:#7c2d12,color:#fff
```

> ***The one sentence to take from the section: in life and health the model reads the medical evidence and the member's record, and a qualified person decides every question of health, death and entitlement — because those decisions end cover, stop payments or refuse treatment, and they are the ones a regulator, a court or a family will read.***

---

## 63.1 Individual protection — term life, critical illness, income protection

### 63.1.1 What it is, and how it makes money

**What is insured.** **Term life** pays a sum if the insured dies within the term. **Critical illness** pays a sum on diagnosis of a defined condition — the definitions matter, and UK insurers largely follow an industry statement of best practice on wording (grade B). **Income protection** pays a monthly benefit if illness or injury stops the insured working, after a **deferred period** (often 4, 13, 26 or 52 weeks), until recovery, retirement or the end of the term.

**Profit sources** ([§21.2](./21-life-health-economics.md#212-the-life-identity--profit-by-source)): **mortality and morbidity** (claims against what was priced), **persistency** (policies staying in force — the largest lever and the least visible), and **expense**. Policies are mostly sold through **independent advisers** and online protection platforms, and the main reinsurers' underwriting manuals sit behind most UK insurers' underwriting rules (grade B).

### 63.1.2 The value chain, mapped

```mermaid
flowchart TB
    subgraph NB["New business — days to weeks"]
        A1["Adviser and client:<br/>needs, product, quote"] --> A2["Application: health,<br/>lifestyle, occupation,<br/>family history"]
        A2 --> A3{"Rules engine"}
        A3 -->|"clean"| A4["Accept at<br/>standard rates"]
        A3 -->|"disclosures"| A5["Further questions or<br/>tele-interview"]
        A5 --> A6{"Enough to decide?"}
        A6 -->|"no"| A7["Medical evidence:<br/>GP report, screening"]
        A7 --> A8["Underwriter decision:<br/>standard, loaded,<br/>excluded, postponed, declined"]
        A6 -->|"yes"| A8
        A8 --> A9["Issue"]
        A4 --> A9
    end
    subgraph IF["In force — 10 to 40 years"]
        B1["Premium collection"] --> B2{"Missed payment?"}
        B2 -->|"yes"| B3["Retention contact<br/>before lapse"]
        B4["Changes: sum assured,<br/>trust, address"]
    end
    subgraph CL["Claim"]
        C1["Notification"] --> C2["Evidence: death certificate,<br/>medical reports, specialist<br/>diagnosis"]
        C2 --> C3["Validate against the<br/>definition and the application"]
        C3 --> C4{"Non-disclosure<br/>suspected?"}
        C4 -->|"no"| C5["Pay — to the estate,<br/>trustees or insured"]
        C4 -->|"yes"| C6["Investigation and a<br/>remedy under the disclosure law"]
    end
    A9 --> B1
    B1 --> C1

    style A7 fill:#1e3a5f,color:#fff
    style B3 fill:#14532d,color:#fff
    style C4 fill:#7c2d12,color:#fff
```

### 63.1.3 Where the delay and the money sit

- **Medical evidence is the bottleneck in new business.** A GP report can take weeks to arrive and run to many pages; the atlas records reports **over 90 pages** where the underwriter hunts for a few lines ([§52](./52-the-use-case-atlas.md), row L2). Applicants abandon slow applications, so delay costs **conversion**. In the UK, access to a GP report needs the applicant's consent under the Access to Medical Reports Act 1988 (grade B), and insurers follow an industry code on genetic test results (grade B).
- **Persistency is decided in the first years.** Lapses are highest early; a missed premium is the moment of greatest risk and greatest opportunity.
- **The claim is certain, the question is whether it was disclosed.** At claim, the insurer checks the application against the medical history. In the UK, the Consumer Insurance (Disclosure and Representations) Act 2012 sets the remedies — they depend on whether a misrepresentation was careless or deliberate, and **the insurer must show what it would have done** had it known (grade B). This is a legal judgement, not a pattern match.

### 63.1.4 The critical illness claim, in sequence

```mermaid
sequenceDiagram
    autonumber
    participant IN as Insured or family
    participant CL as Claims assessor
    participant AI as Model — reads and drafts
    participant DR as Specialist and GP
    participant CMO as Chief medical officer's team
    IN->>CL: Claim: diagnosis of a defined condition
    CL->>DR: Request specialist report and GP records
    DR-->>CL: Reports — often hundreds of pages
    CL->>AI: Read the reports
    AI-->>CL: Diagnosis, dates, test results against the<br/>policy definition; history before the application<br/>date — each with page references
    CL->>CL: Does the diagnosis meet the definition?
    alt Meets the definition and history is consistent
        CL->>IN: Pay
    else Definition unclear or history inconsistent
        CL->>CMO: Medical review
        CMO-->>CL: Medical opinion
        CL->>CL: Decision, with the disclosure law's test<br/>applied by a person
        CL->>IN: Decision letter quoting the evidence
    end
    Note over AI,CMO: The model finds and quotes;<br/>the assessor and medical team decide<br/>whether the definition is met and<br/>whether anything was not disclosed
```

### 63.1.5 Use cases, ranked

| # | Use case | Stage | Decision it supports | Lever | Highest rung | The boundary |
|---|---|---|---|---|---|---|
| 1 | **Medical evidence summarisation** for underwriting — the relevant lines of a GP report, with page references | New business | Underwriting decision | Conversion, expense | L2 | **The underwriter decides the terms**; the summary cites every source line |
| 2 | **Accelerated underwriting** — deciding more cases without medical evidence, using rules and data | New business | Accept without evidence | Conversion, expense; mortality risk if wrong | L3 within a guard — rules validated with the reinsurer | The accept rules are written and reinsurer-agreed; **the model never declines or loads a life** |
| 3 | **Lapse prediction and retention contact** | In force | Whom to contact, how | **Persistency** | L2 | Contact must meet the consumer-duty test — help, not pressure |
| 4 | **Claims evidence reading** — against definitions and the application | Claim | Meets definition? Consistent history? | Expense, customer outcome | L2 | **The assessor decides**; any non-disclosure finding is made by a person applying the law |
| 5 | **Income protection claim triage and rehabilitation** | Claim | Early intervention, return-to-work support | **Morbidity** — shorter claims | L2 | Rehabilitation is offered by people; the model never ends a claim |
| 6 | **Bereavement and vulnerable-customer handling** | Claim | Route and support | Customer outcome | L2 | Every bereavement claim handled by a person |
| 7 | **Adviser service** — case tracking and questions | New business | Answer status and requirement questions | Expense, adviser loyalty | L3 | Answers status only; no underwriting views |

### 63.1.6 Where the money is

*⚠️ D — illustrative, on the £3bn protection and savings insurer of [§21.2](./21-life-health-economics.md#212-the-life-identity--profit-by-source): £600m in-force premium, £120m new business APE, 8% lapse.*

| Lever | Assumption | Where it shows |
|---|---|---|
| **Persistency** — lapse from 8.0% to 7.5% | §21.3's Initiative B | **~£30–40m of embedded value now; ~£4.5m a year at steady state** |
| **Expense** — new business and claims admin | §21.3's Initiative A, £4m of the £78m base | **£4m a year, this year** |
| **Conversion** — fewer abandoned applications from faster evidence | 3% more of £120m APE completes, at a 4% new business margin | **~£0.14m of value of new business a year** — small, but it compounds |
| **Morbidity** — shorter income protection claims from earlier rehabilitation | 2% of an assumed £40m income protection claims cost | **£0.8m a year**, appearing over the claim durations |

> **Ask the §21 question first: which number is the CFO measured on?** If it is operating profit, the expense case leads. If it is embedded value or the contractual service margin, persistency leads by an order of magnitude. **The same use-case list produces two different business cases.**

---

## 63.2 Retirement — annuities and pension risk transfer

### 63.2.1 What it is, and how it makes money

**What is insured.** An **annuity** converts a sum into an income for life. **Individual annuities** are bought by people at retirement — **enhanced annuities** pay more to those whose health or lifestyle shortens their expected life (grade B). **Bulk annuities** — pension risk transfer — insure the pensions of a defined-benefit scheme's members, either as a **buy-in** (an asset of the scheme) or a **buy-out** (the insurer pays the members directly) (grade B). The UK bulk annuity market has been large and active in recent years (grade B; no volume quoted here).

**Profit sources.** **Longevity** (members living longer or shorter than priced), **investment spread** (the return on the assets backing the liabilities), and **expense** over decades of administration. Longevity risk is often passed to reinsurers through longevity swaps or reinsurance (grade B).

### 63.2.2 The pension risk transfer value chain

```mermaid
flowchart LR
    S1["Scheme approaches the market<br/>through an adviser"] --> S2["Member data:<br/>dates of birth, pensions,<br/>spouses, increases, postcodes"]
    S2 --> S3["Data cleansing:<br/>gaps, duplicates, deaths not<br/>recorded, benefit errors"]
    S3 --> S4["Pricing: longevity by member,<br/>investment, expense"]
    S4 --> S5["Transaction: buy-in"]
    S5 --> S6["Data true-up after the deal:<br/>price adjusted for the<br/>corrected data"]
    S6 --> S7["Buy-out: the insurer<br/>pays members"]
    S7 --> S8["Administration for decades:<br/>payments, deaths, spouses,<br/>tracing, queries"]

    style S3 fill:#7c2d12,color:#fff
    style S8 fill:#14532d,color:#fff
```

> **Why data is the lever.** Scheme member records are often decades old and kept by several administrators in turn. **The price is set on the data before the deal and adjusted after it is cleaned** — so cleaning the data faster and more accurately moves money in the transaction and cuts the years of administrative correction after it. The benefit specification — what each member is actually entitled to — is a legal question about the scheme's rules.

### 63.2.3 The payment that must not stop wrongly

An annuity is paid until the member dies. **Stopping a payment to a living person is one of the most harmful errors an insurer can make**; continuing to pay after death is a loss and a recovery problem. Insurers run existence checks against death records and other data.

```mermaid
flowchart TB
    D(["Data suggests a member<br/>may have died"]) --> M["Match quality:<br/>name, date of birth,<br/>address"]
    M --> Q{"Confirmed by evidence —<br/>death certificate or<br/>an authoritative record?"}
    Q -->|"yes"| S["Stop payment; check for<br/>a spouse's pension;<br/>recover any overpayment<br/>sensitively"]
    Q -->|"no — a probable match only"| C["Contact the member:<br/>letter, then a call"]
    C --> R{"Response?"}
    R -->|"alive"| K["Continue; record the check"]
    R -->|"no response"| H["A person decides — suspend<br/>only under the written policy,<br/>with vulnerability checks"]

    style Q fill:#1e3a5f,color:#fff
    style H fill:#7c2d12,color:#fff
```

### 63.2.4 Use cases, ranked

| # | Use case | Decision it supports | Lever | Highest rung | The boundary |
|---|---|---|---|---|---|
| 1 | **Member data cleansing** — gaps, duplicates, inconsistent benefits | A clean data set for pricing and administration | Transaction value, expense | L2 — every correction is logged and reviewed | **Benefit entitlements are set by the scheme's rules, interpreted by people**; the model proposes corrections, never changes a member's entitlement |
| 2 | **Scheme rules reading** — benefit specification from trust deeds and rules | What each class of member is entitled to | Accuracy, expense | L1 | Legal and actuarial review decides |
| 3 | **Enhanced annuity underwriting** from medical and lifestyle questionnaires | Enhancement level | Longevity pricing, growth | L2 | Rules agreed with the reinsurer; underwriter for complex cases |
| 4 | **Existence and death matching** | Probable match for review | Loss (overpayments), customer harm | **L1–L2 — never automatic suspension** | A payment is stopped on evidence of death, and a person decides any suspension |
| 5 | **Retiree service** — questions, address changes, bereavement | Answer and route | Expense, customer outcome | L2 | Guidance, not advice: the service explains, it does not recommend a financial decision (the FCA advice boundary — grade B) |
| 6 | **Tracing** — members and beneficiaries the scheme has lost touch with | Find and contact | Customer outcome, liability accuracy | L2 | Contact only through approved channels |

---

## 63.3 Group risk — group life, group income protection, group critical illness

### 63.3.1 What it is, and how it makes money

**What is insured.** An employer buys cover for its employees: a lump sum on death in service, an income while an employee is off sick long-term, a sum on critical illness. Sold mostly through **employee benefits consultants**; repriced on a scheme's experience, often every year or two. Below a **free cover limit**, employees are covered without medical evidence; above it, they must give evidence (grade B — standard group risk practice).

**Profit source.** The **scheme loss ratio** — closest to P&C of any life product ([§21.6](./21-life-health-economics.md#216-lines-of-business--what-makes-a-life-or-health-line-ai-friendly)) — and, in group income protection, **claim duration**: an employee helped back to work early is the largest saving and the best outcome.

### 63.3.2 The scheme value chain, mapped

```mermaid
flowchart TB
    Q1["Consultant sends a census:<br/>employees, ages, salaries,<br/>benefits, claims history"] --> Q2["Census cleaning and<br/>validation"]
    Q2 --> Q3["Scheme quote: rates from<br/>the census and experience;<br/>free cover limit"]
    Q3 --> Q4["Scheme set up;<br/>employees above the limit<br/>give medical evidence"]
    Q4 --> Q5["Annual data:<br/>joiners, leavers, salaries"]
    Q5 --> Q6["Absence notified by the employer"]
    Q6 --> Q7{"Early intervention?"}
    Q7 -->|"yes"| Q8["Rehabilitation and<br/>return-to-work support"]
    Q7 -->|"no"| Q9["Claim assessed at the<br/>end of the deferred period"]
    Q8 --> Q9
    Q9 --> Q10["Benefit paid monthly<br/>until recovery or end"]
    Q5 --> Q11["Renewal: reprice on the<br/>scheme's experience"]

    style Q2 fill:#1e3a5f,color:#fff
    style Q8 fill:#14532d,color:#fff
```

### 63.3.3 Use cases, ranked

| # | Use case | Decision it supports | Lever | Highest rung | The boundary |
|---|---|---|---|---|---|
| 1 | **Census cleaning and scheme quote preparation** | Usable data for rating | Expense, growth (quote speed) | L3 within a guard — validation rules | The rate is set by the pricing basis and the underwriter |
| 2 | **Early absence triage** — which absences benefit from early support | Offer rehabilitation | **Claim duration** | L2 | Support offered by case managers; **the model never assesses capacity to work** |
| 3 | **Above-limit medical evidence summarisation** | Individual underwriting | Expense | L2 | The underwriter decides |
| 4 | **Claim evidence reading** for group income protection | Is the definition of incapacity met? | Expense, outcome | L2 | **The claims assessor decides**, with medical input |
| 5 | **Renewal experience analysis** | Repricing proposal | Loss ratio | L2 | The underwriter proposes; the consultant and employer negotiate |

---

## 63.4 Health — UK private medical insurance and US health plans

### 63.4.1 What it is, and how it makes money

**UK private medical insurance (PMI)** pays for private treatment of acute conditions, mostly through employer schemes. Two underwriting styles dominate: **moratorium** — no medical questions at the start, but conditions from a recent period are excluded until the member has been symptom-free for a set time — and **full medical underwriting**, where exclusions are set at the start (grade B). Claims are usually **pre-authorised**: the member or their specialist asks before treatment, and the insurer confirms what it will pay, often through a network of approved hospitals and specialists with agreed fees.

**US health plans** decide coverage through **prior authorization** for many services, adjudicate millions of claims against contracts and medical policies, and run **payment integrity** programmes before and after payment. The economics are shaped by the medical loss ratio rules for fully-insured business, and self-funded plans work on fees ([§21.4](./21-life-health-economics.md)). The 2026 rules on prior authorization timing and on AI in coverage decisions are in [§21.4.1](./21-life-health-economics.md#2141-us-health-the-2026-rules-on-ai-in-coverage-decisions).

### 63.4.2 The authorisation, in sequence

```mermaid
sequenceDiagram
    autonumber
    participant MB as Member or provider
    participant IN as Intake
    participant AI as Model — reads and matches
    participant RU as Rules — policy and criteria
    participant NU as Nurse or clinical reviewer
    participant MD as Medical director
    MB->>IN: Request: treatment, diagnosis, clinical notes
    IN->>AI: Read the request and notes
    AI-->>RU: Extracted diagnosis, procedure, history;<br/>the criteria that appear relevant
    RU->>RU: Is the member covered? Is the condition<br/>excluded? Do the criteria clearly apply?
    alt Clearly meets criteria
        RU-->>MB: Approved — within the clock
    else Not clearly met
        RU->>NU: Clinical review with the evidence
        NU-->>MB: Approve, or
        NU->>MD: refer a possible denial
        MD-->>MB: Decision with a specific reason
    end
    Note over AI,MD: Approval may be automated on clear criteria.<br/>A denial is a clinician's independent decision —<br/>required by law in several US states (21.4.1)
```

> **The asymmetry that is the boundary.** *Automated approval on clear criteria is low risk — the member gets the treatment. Automated denial is the harm the 2026 state laws were written to prevent.* So the design is asymmetric: **the model may speed approvals; it may never produce a denial.** A system that routes every "not clearly met" case to a clinician, within the decision clock, is both compliant and faster.

### 63.4.3 The claim, from submission to payment

```mermaid
flowchart LR
    C1["Claim from provider:<br/>codes, charges"] --> C2["Eligibility and<br/>benefit check"]
    C2 --> C3["Pricing against<br/>the contract or<br/>fee schedule"]
    C3 --> C4{"Pre-payment<br/>integrity edits"}
    C4 -->|"pass"| C5["Auto-adjudicate<br/>and pay"]
    C4 -->|"flag"| C6["Review: coding,<br/>duplicates, unbundling,<br/>medical necessity"]
    C6 --> C5
    C6 --> C7["Deny or adjust<br/>with a reason"]
    C5 --> C8["Post-payment review:<br/>patterns, providers"]
    C8 --> C9["Recovery and<br/>provider education"]

    style C4 fill:#1e3a5f,color:#fff
    style C8 fill:#7c2d12,color:#fff
```

### 63.4.4 Use cases, ranked

| # | Use case | Decision it supports | Lever | Highest rung | The boundary |
|---|---|---|---|---|---|
| 1 | **Authorisation intake and criteria matching** | Approve clear cases; route the rest | **Admin expense, decision time** | **L3 within a guard — approvals only** | **No automated denial**; a clinician decides every adverse determination |
| 2 | **Clinical note summarisation for reviewers** | Faster clinical review | Admin expense, decision clock | L2 | Summaries cite the source; the reviewer reads what matters |
| 3 | **Claims coding and pre-payment edits** | Pay, adjust or review | Payment accuracy | L3 within a guard for deterministic edits | Coding edits are rules; any medical-necessity denial is a clinician's |
| 4 | **Post-payment pattern detection** — providers, billing anomalies | Refer for review | Payment integrity | L2 — referral only | [§52](./52-the-use-case-atlas.md) row FR1; investigation by people; provider fairness |
| 5 | **Member and provider service** | Answer benefit and claim-status questions | Admin expense | L3 | Answers cite the plan documents; **no clinical advice** |
| 6 | **UK PMI moratorium checks at claim** — was this condition present in the moratorium period? | Is the claim within cover? | Loss, complaints | **L1** | **A person decides**, as with the pre-existing decision in pet and travel ([§61.5](./61-lines-of-business-personal-lines.md#615-pet)) |
| 7 | **Bill review against tariffs** (UK and international) | Is the charge within the agreed fee? | Medical cost | L2 | Queries go to the provider through a person |

### 63.4.5 Where the money is

*⚠️ D — illustrative, on the $1bn fully-insured health plan of [§21.4](./21-life-health-economics.md) at an 82% MLR.*

| Lever | Assumption | Retained? |
|---|---|---|
| **Admin expense** — authorisation intake, service, claims operations | 8% of an assumed $90m admin cost | **$7.2m — retained in full**; admin sits outside the MLR numerator |
| **Medical cost** — payment integrity and bill review | 3% of $820m claims = $25m | **About $20m retained, $5m rebated** — §21.4's saturation |
| **Decision clock compliance** — authorisations decided within the regulatory time | Avoided penalties and complaints | Control value, not counted |

> **The health plan lesson from §21, now in process terms:** the first AI in a fully-insured US plan belongs in **authorisation intake and member service**, where the expense is kept and the approval-only design keeps the plan inside the 2026 rules. Payment integrity is valuable and good for members — **and part of its value goes back to them by law.**

---

## 63.5 Life, health and benefits compared

| Line | Profit lever | The decision AI must never take | First AI move | The result shows in |
|---|---|---|---|---|
| **Term, critical illness, income protection** | Persistency, conversion, morbidity | Load, exclude or decline a life; find non-disclosure | Medical evidence summarisation; lapse contact | Embedded value now; profit over a decade |
| **Annuities, pension risk transfer** | Data, longevity, expense | Change an entitlement; stop a payment without evidence | Member data cleansing | The transaction and this year's admin cost |
| **Group risk** | Scheme loss ratio, claim duration | Assess capacity to work; end a claim | Census cleaning; early absence triage | Next renewal |
| **UK private medical** | Claims cost, admin | Apply a moratorium exclusion; deny treatment | Pre-authorisation intake; bill review | This year |
| **US health plan** | Admin (kept), medical cost (partly rebated) | **Deny care** | Approval-only authorisation; member service | This year, under the MLR rules |

---

## 63.6 The boundary across life, health and benefits

> ***The model may read every medical record, scheme rule and census, and propose what they mean. Whether a life is accepted and on what terms, whether a condition was disclosed, whether a definition is met, whether a payment stops, whether a treatment is refused — each is decided by a named underwriter, assessor, clinician or administrator, because each ends cover, stops income or withholds care.***

| Decision | Who decides | What the model may do |
|---|---|---|
| Accept a life at standard terms on clean data | Written rules agreed with the reinsurer | Prepare the data |
| Load, exclude, postpone or decline | The underwriter | Summarise the evidence |
| Non-disclosure at claim | The assessor, applying the disclosure law | Compare the application and the history, with page references |
| Critical illness definition met | The assessor with medical review | Map the evidence to the definition |
| Change a pension entitlement | The scheme's rules, interpreted by people | Propose data corrections |
| Stop an annuity payment | A person, on evidence of death | Flag a probable match |
| Capacity to work in income protection | The assessor and medical input | Summarise; triage for rehabilitation |
| Deny a health treatment | A clinician, independently | Route; summarise; approve clear cases |

---

## 63.7 Metrics

| Line | Lead metric | The guard metric |
|---|---|---|
| **Protection new business** | Days from application to decision; share decided without evidence | Mortality experience on accelerated cases, reviewed with the reinsurer |
| **Protection in force** | Lapse rate by duration and channel | Complaints about retention contact |
| **Protection claims** | Days to decision | Decisions overturned on complaint or by the ombudsman |
| **Retirement** | Data quality score before and after cleansing | Payments stopped in error (target: zero) |
| **Group** | Quote turnaround; return-to-work rate | Claim duration against a comparable cohort |
| **Health** | Authorisation decisions within the clock; auto-approval rate | **Denials without clinician review (target: zero)**; overturned denials on appeal |

---

## 63.8 Failure modes

| # | Failure | Shows up as | The fix |
|---|---|---|---|
| 1 | **P&C logic applied to life** | A claims-cost case in a book whose lever is persistency | Ask which profit source and which statement first ([§21](./21-life-health-economics.md)) |
| 2 | **Accelerated underwriting drifts** | Mortality worse than priced on cases decided without evidence, found years later | Reinsurer-agreed rules; a sample of accelerated cases receives full evidence |
| 3 | **Non-disclosure found by a model** | Claims declined on a pattern match | A person applies the law; the letter quotes the evidence |
| 4 | **A payment stopped on a probable match** | A living pensioner without income | Evidence of death before stopping; contact first |
| 5 | **Retention contact becomes pressure** | Complaints and consumer-duty findings | Script and outcome monitoring |
| 6 | **Automated denial in health** | Breach of state law; harm to members | Approval-only automation |
| 7 | **Decision clock missed by the human queue** | Authorisations late despite fast triage | Capacity planning for the review step ([§21.4.1](./21-life-health-economics.md#2141-us-health-the-2026-rules-on-ai-in-coverage-decisions)) |
| 8 | **Special-category data used beyond its purpose** | Health data from a claim used to price another product | Purpose limitation in the data contract ([§36](./36-model-risk-management.md)) |

---

## 63.9 Consulting lens

| Situation | The move |
|---|---|
| **A protection insurer wanting "AI underwriting"** | Medical evidence summarisation first; accelerated rules only with the reinsurer |
| **A pension risk transfer team** | Member data cleansing — the money is in the transaction and the true-up |
| **A group risk insurer** | Census cleaning for quote speed; early absence triage for claim duration |
| **A US health plan** | Approval-only authorisation; check fully insured or self-funded before the case |
| **A UK PMI insurer** | Pre-authorisation intake and bill review; moratorium decisions stay with people |

### Three ranked options — "where should our life and health AI start?"

| Rank | Option | What it trades |
|---|---|---|
| **1** | **Medical and member evidence reading for the people who decide** — underwriters, assessors, clinicians — across lines | Fast, safe, measurable in expense and time; the decisions stay where the law puts them |
| 2 | **Persistency first** — lapse prediction and retention | The largest value in embedded value; slow to show in operating profit; consumer-duty care needed |
| 3 | **Automated decisions** — accelerated accept, auto-approve | Real conversion and speed gains; ⚠️ only on written rules, and never extended to declines or denials |

---

## 63.10 Defense drills

### Drill 1 — the chief underwriter

> ***"If the model can read a GP report, why can't it make the underwriting decision?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Because the decision sets someone's premium or refuses them cover for decades, and the rules behind it are agreed with your reinsurer. The model gets you to the right ten lines of a ninety-page report; you and the manual decide."** | Respects the expertise and the reinsurance relationship |
| 2 | *"It isn't accurate enough yet."* | Invites "when it is" |
| 3 | *"It can, for simple cases."* | ⚠️ Simple accepts are rules; loadings and declines are not |

### Drill 2 — the head of protection claims

> ***"Half our declined critical illness claims are for non-disclosure. Can AI find those faster?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"It can put the application and the medical history side by side with page references, faster. Whether it was non-disclosure — careless or deliberate, and what you would have done — is a legal test your assessors apply, and the letter has to quote the evidence."** | Speeds the work; keeps the judgement and the law |
| 2 | *"Yes, it can flag likely non-disclosure."* | ⚠️ A flag becomes a finding under time pressure |
| 3 | *"That is too sensitive for AI."* | Refuses a safe, valuable use |

### Drill 3 — the health plan's medical director

> ***"The vendor says their model can approve and deny authorisations. Why would we only let it approve?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Because a wrong approval costs money and a wrong denial harms a member — and several states now require a clinician's independent judgement for every denial. Approval-only automation gives you the speed and keeps you inside the law."** | Uses the asymmetry and the rule together |
| 2 | *"Denials are higher risk."* | True; incomplete without the law |
| 3 | *"We'll have a clinician check the denials it makes."* | ⚠️ A clinician confirming a model's denial may not be the "independent" judgement the rules require |

---

## Exit checklist — Section 63

- [ ] I can explain why the life and health value chain differs from P&C, and which **profit source** each line moves
- [ ] I can draw the **individual protection value chain** from adviser to claim
- [ ] I can explain why **medical evidence** is the new business bottleneck and **persistency** the largest lever
- [ ] I can walk the **critical illness claim sequence** and say who decides definition and non-disclosure
- [ ] I can draw the **pension risk transfer value chain** and explain why data is the lever
- [ ] I can explain why an **annuity payment** must not stop on a probable match
- [ ] I can draw the **group risk scheme flow** and explain the free cover limit and early intervention
- [ ] I can explain **moratorium and full medical underwriting** in UK PMI
- [ ] I can walk the **authorisation sequence** and explain the approval-only asymmetry
- [ ] I can draw the **health claim flow** from submission to post-payment review
- [ ] I can use the **comparison table** to give each line's lever, first AI move and when its result shows
- [ ] I can survive the chief underwriter, head of protection claims and medical director drills with three ranked answers each

---

## 63.11 Source ledger

| # | Claim | Grade | Basis |
|---|---|:-:|---|
| 1 | Access to Medical Reports Act 1988 consent for GP reports; the industry code on genetic test results | **B** | Widely documented UK practice |
| 2 | Consumer Insurance (Disclosure and Representations) Act 2012 — remedies depend on careless or deliberate misrepresentation | **B** | Widely documented; not legal advice |
| 3 | UK critical illness wording follows an industry statement of best practice | **B** | Standard UK practice |
| 4 | Enhanced annuities; buy-in and buy-out; longevity reinsurance | **B** | Standard market structure |
| 5 | Free cover limits in group risk | **B** | Standard practice |
| 6 | Moratorium and full medical underwriting in UK PMI | **B** | Standard product types |
| 7 | US prior authorization clocks and the 2026 state laws on AI in coverage decisions | **B** | Carried from §21.4.1 and its ledger |
| 8 | The FCA guidance–advice boundary | **B** | Standard UK regulatory concept |
| 9 | GP reports over 90 pages | **As recorded in the atlas** | §52 row L2 |
| 10 | The £3bn insurer, the $1bn plan and every derived figure | **⚠️ D — illustrative** | Constructed in §21; extensions here constructed on the same basis |
| 11 | Every boundary and use-case ranking | **⚠️ D — argued positions** | |

*No market figures were fetched for this section. Not legal or medical advice.*

---

## 63.12 Further reading

| Where | What it adds |
|---|---|
| [§21](./21-life-health-economics.md) | The economics behind every line here |
| [§19](./19-regulatory-requirements-by-region.md), [§26](./26-regulatory-requirements-apac.md) | Regulation by region |
| [§33](./33-document-and-multimodal-ai.md) | Reading medical documents and the per-field gate |
| [§36](./36-model-risk-management.md) | Model risk for underwriting and claims models |
| [§61](./61-lines-of-business-personal-lines.md), [§62](./62-lines-of-business-commercial-and-specialty.md) | The P&C lines |

---

→ Next: **[Section 64 — Requirements Gathering, Phase by Phase](./64-requirements-gathering-phase-by-phase.md)** — the templates that take any of these use cases from intake to launch
← Back to **[Learning Guide home](./README.md)**
