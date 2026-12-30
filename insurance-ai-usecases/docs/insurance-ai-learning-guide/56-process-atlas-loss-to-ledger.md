# Section 56 — The Process Atlas II: From Loss to Ledger, Mapped As-Is and AI-Enabled

**The process layer, continued · Fifty-sixth in the [build order](./README.md#build-order) · Claims, fraud, recoveries, premium and bordereau finance, and complaints — drawn as they run today, then with AI in them, at four levels from simple to advanced**

> **Two thirds of an insurer's money moves after the policy is sold** — out through claims, back through recoveries, and across the ledger through premium, commission and reinsurance. [§55](./55-process-atlas-prospect-to-policy.md) mapped the front office. This section maps the back half of the value chain with the same method: SIPOC, an as-is swimlane, the value stream, and the four-level ladder of what AI may do.
>
> **The T-shape stopping condition:** deep enough that you can **draw the claim lifecycle as a state machine, map FNOL-to-settlement, the fraud referral, the recovery chase, credit control and complaint handling at L2, and say at each step what a model may propose and what only code or a person may decide** — and price the difference in loss-ratio points. Too deep when you are configuring a claims system's workflow rules, writing reserving methodology, or drafting a complaints-handling procedure.

**The measured gap this closes.** Against the fifty-five sections before it:

| Term | Files that contain it, before this section |
|---|---:|
| `sequenceDiagram` · a claim drawn as a **state machine** | **0** · 0 (the only state diagram in the guide is the policy lifecycle, §47.5) |
| `credit control` · `premium collection` as a process | **0** · 1 passing |
| `salvage` | 1 — a data-model row in §47 |
| `subrogation` | 7 files — **none draws the recovery process** |
| `complaint` | 28 files — **none maps the complaint-handling process or its clocks** |
| A drawn back-office insurance process, as-is and AI-enabled | **none** — §27 is one claims *product* with a boundary, not the claims operation around it |

---

## Visual overview — the claim as a state machine

*A claim is not a ticket. It is a record that moves through states, and every transition has an owner. Drawing the states before the process is the fastest way to find where AI belongs — and where it must not touch.*

```mermaid
stateDiagram-v2
    [*] --> Notified: FNOL by customer, broker or agent
    Notified --> CoverageChecked: policy found, cover confirmed (code + handler)
    Notified --> Rejected: no policy in force (code, person confirms)
    CoverageChecked --> Triaged: segment and route (rules, model proposes)
    Triaged --> FastTrack: low value, clean, inside guard
    Triaged --> Investigated: complexity, injury or fraud signal
    Investigated --> Referred_SIU: fraud indicators (model ranks, person refers)
    Referred_SIU --> Investigated: cleared
    Referred_SIU --> Declined: fraud proven (person decides)
    FastTrack --> Settled: payment within authority (code guard)
    Investigated --> Reserved: reserve set and reviewed (person)
    Reserved --> Settled: agreed and paid (person within authority)
    Settled --> RecoveryOpen: third party liable or salvage value
    RecoveryOpen --> Closed: recovered or written off (person)
    Settled --> Closed
    Declined --> Complaint: customer disputes
    Settled --> Complaint: customer disputes
    Complaint --> Closed: final response
    Closed --> Reopened: new information
    Reopened --> Investigated
    Closed --> [*]
```

> **Every arrow is a decision with an owner.** The ones a model may *propose* are notification capture, triage, fraud ranking and recovery identification. The ones only code or a named person may *make* are cover confirmation, payment, decline, reserve and the final response to a complaint.
>
> ***The one sentence to take from this section: in the back office, AI earns its keep by getting the right claim to the right state sooner — and loses it the moment it moves a claim into a state that commits money or refuses it.***

---

## 56.1 Process 1 — Claims, first notification to settlement

*[§27](./27-end-to-end-agentic-claims.md) builds one agentic claims product inside this process, with its value case and boundary. Here is the operation around it, so the product can be placed.*

### SIPOC

| Suppliers | Inputs | Process | Outputs | Customers |
|---|---|---|---|---|
| Customer, broker, third parties, repairers, loss adjusters, medical and legal providers, data vendors | Notification, photos, documents, policy record, claims history | Notify → verify cover → triage → investigate or fast-track → reserve → settle → close | Payment, decline, repair, reserve movements, recovery opportunity | Customer, finance (reserves), reinsurance (recoveries), regulator |

### As-is — L2 map (motor or household)

**At a glance.** Who does each step, where it waits, and where it can stop. The highlighted box is the key decision.

![Claim from first notice to payment, at a glance](diagrams/claim-to-settlement.svg)

**The detailed map:**

```mermaid
flowchart LR
    subgraph CU["Customer"]
        F1(["Reports loss<br/>phone, web, app"])
        F12["Receives payment<br/>or decision"]
    end
    subgraph FN["FNOL team"]
        F2["Take details,<br/>key into system"] --> F3["Find policy,<br/>check cover"]
        F3 --> F4{"Covered?<br/>handler"}
    end
    subgraph CH["Claims handler"]
        F5["Request documents<br/>and photos"] --> F6["Assess,<br/>appoint supplier"]
        F6 --> F7{"Fraud or<br/>complexity?<br/>handler"}
        F7 -->|no| F8["Set reserve,<br/>agree amount"]
        F8 --> F9{"Within<br/>authority?"}
        F9 -->|no| F10["Refer to<br/>team leader"]
    end
    subgraph PY["Payments"]
        F13{"Sanctions<br/>match?<br/>code"} -->|no| F11["Pay"]
        F13 -->|yes| FH(["Hold and escalate"])
    end
    F1 --> F2
    F4 -->|yes| F5
    F4 -->|no| FD(["Decline letter"])
    F5 -.->|"chase<br/>3-14 days"| F6
    F7 -->|yes| FS(["SIU referral, see 56.2"])
    F9 -->|yes| F13
    F10 -.->|"queue"| F13
    F11 --> F12

    classDef human fill:#1e3a5f,color:#fff
    classDef code fill:#14532d,color:#fff
    class F4,F7,F9 human
    class F11,F13 code
```

### The notification, as a sequence — where an AI agent sits in the conversation

```mermaid
sequenceDiagram
    autonumber
    participant C as Customer
    participant A as FNOL assistant (model)
    participant P as Policy system (code)
    participant R as Rules engine (code)
    participant H as Claims handler (person)
    C->>A: "My kitchen flooded last night"
    A->>P: Look up policy by identity (READ)
    P-->>A: Policy in force, cover sections
    A->>C: Asks structured questions, requests photos
    C-->>A: Answers and photos
    A->>R: Submit structured notification
    R-->>R: Cover check, triage segment, fraud indicators
    alt Inside fast-track guard
        R-->>H: Fast-track case with evidence pack
        H->>C: Confirms next steps (person sends)
    else Outside guard or vulnerability signal
        R-->>H: Case routed with summary and gaps
        H->>C: Calls the customer
    end
    Note over A,C: The assistant never says "you are covered"<br/>or names a settlement figure
```

### Value stream (constructed, grade D — the £500m insurer's household book)

| | Value |
|---|---:|
| Claims a year (household) | **27,000** |
| FNOL capture touch time | **18 min** by phone |
| Lead time, FNOL to settlement, simple claims | **14–21 days** |
| Of which waiting for documents | **~60%** |
| Handoffs, simple claim | **4–6** |
| First-contact resolution | **~35%** |

### AI-enabled — the four levels

| Level | What changes | Business implication | The trap |
|---|---|---|---|
| **L1 Assist** | Handler copilot: policy wording Q&A with citations, claim-file summary | Handle time; consistency of coverage reading | A coverage answer without a resolving citation ([§04](./04-ai-evaluation-quality-assurance.md#422-citation-verification--the-pattern-to-teach-above-all-others)) |
| **L2 Augment** | Structured FNOL capture (voice or digital), document and photo extraction, **triage proposal**, missing-document list on day one | **Lead time** — the document wait is the largest; first-contact resolution | Triage that routes injury or vulnerability to fast-track |
| **L3 Automate within a guard** | Low-value, single-peril, clean claims **settled by a written guard** (value band, cover confirmed by code, no fraud indicators, evidence complete) | Expense and customer experience; **indemnity** only if measured against a holdout ([§27.1.3](./27-end-to-end-agentic-claims.md#2713-the-number-the-case-omits-and-why-it-decides-everything)) | The 4.8% drift: paying slightly more on every automated claim while every dashboard improves |
| **L4 Orchestrate** | An agent appoints suppliers, chases documents, updates the customer and prepares the settlement for the guard or the handler | Days off the lead time; supplier cost control | Autonomy that rises in a surge, when fraud pressure rises too ([§43 exercise 19](./43-the-practice-set.md#432-the-exercise-map)) |

> **The surge rule.** After a storm, volume can rise tenfold in a week. **Autonomy should fall, not rise, in a surge**: fraud and opportunism rise with it, and the claims that matter most (vulnerable customers, uninhabitable homes) are buried in the queue. Use the AI to *triage* the surge — get the urgent cases to people first — not to settle it. Insurers have begun describing exactly this use — Allianz, for example, has talked about AI that analyses damage documentation and prioritises post-storm claims so queues clear faster (grade C, a single trade summary).

---

## 56.2 Process 2 — Fraud detection and SIU referral

### SIPOC

| Suppliers | Inputs | Process | Outputs | Customers |
|---|---|---|---|---|
| Claims handlers, data vendors, industry fraud databases, the claims history | Claim data, network links, documents, prior claims, behavioural signals | Detect → score → refer → investigate → decide → feed back | Referral, cleared claim, repudiation, recovery, intelligence | Claims, finance, law enforcement, the honest customer |

### As-is — L2 map

```mermaid
flowchart LR
    subgraph CH["Claims handler"]
        X1(["Claim in progress"]) --> X2{"Suspicious?<br/>handler instinct"}
        X2 -->|yes| X3["Refer to SIU"]
    end
    subgraph RS["Rules and scores"]
        X4["Indicator rules<br/>fire on claim"] --> X5["Referral queue"]
    end
    subgraph SIU["Special investigations"]
        X6["Review referral"] --> X7{"Investigate?<br/>SIU lead"}
        X7 -->|yes| X8["Investigate:<br/>records, interviews"]
        X8 --> X9{"Outcome<br/>SIU and claims"}
    end
    X1 --> X4
    X3 --> X5
    X5 -.->|"backlog:<br/>weeks"| X6
    X7 -->|no| XC(["Back to claims,<br/>delayed"])
    X9 -->|"proven"| XD(["Repudiate or<br/>reduce"])
    X9 -->|"not proven"| XC

    classDef human fill:#1e3a5f,color:#fff
    classDef code fill:#14532d,color:#fff
    class X2,X7,X9 human
    class X4 code
```

**What the map shows:** two failure modes in one picture — **too few referrals** (instinct and blunt rules miss organised fraud) and **too many** (a backlog that delays honest customers, whose claims sit frozen). The SIU's **capacity** is the binding constraint; a model that produces more referrals than the team can investigate makes the process worse.

### The number that sets the design

| | Value (grade D) |
|---|---:|
| SIU investigators | **8** |
| Investigations each a month | **~12** |
| **Capacity** | **~1,150 a year** |
| Claims a year (all lines) | 88,000 |
| A model's referral rate at its "best F1" threshold | 4% → **3,520** referrals — **three times capacity** |

> **Set the threshold at capacity, not at the model's best score.** Precision among the top 1,150 is the number that matters ([§35](./35-model-families.md)), and the honest-customer cost of a false referral — weeks of delay — goes on the same page.

### AI-enabled — the four levels

| Level | What changes | Business implication | The trap |
|---|---|---|---|
| **L1 Assist** | Investigator assistant: searches the file and prior claims, summarises | Investigation time | Summaries that sound like conclusions |
| **L2 Augment** | **Ranked referrals at capacity**, with the indicators and evidence; **network links** between parties, vehicles, addresses, repairers ([§35.3](./35-model-families.md#353-graphs-and-why-a-per-claim-classifier-structurally-cannot-find-a-ring)) | **Loss ratio**: confirmed fraud per investigator rises; organised rings found that per-claim scores cannot see | Proxy discrimination by postcode or name ([§16.5](./16-reference-sections.md#165-fairness--bias-in-an-insurance-context--full-treatment)) |
| **L3 Automate within a guard** | **Clearing** low-risk claims out of the referral queue by rules, so honest customers are not delayed | Customer experience; fewer frozen claims | Never the reverse: **no automated repudiation**, ever |
| **L4 Orchestrate** | An agent gathers records and prepares the investigation file | Investigator capacity | An agent contacting a suspect |

---

## 56.3 Process 3 — Recoveries: subrogation, salvage and reinsurance

*Money already paid that can come back. It is the most under-managed process in many claims operations because it starts after the customer is happy and the claim looks finished.*

### SIPOC

| Suppliers | Inputs | Process | Outputs | Customers |
|---|---|---|---|---|
| Claims handlers, third-party insurers, salvage agents, reinsurers | Settled claim, liability facts, salvage, treaty terms | Identify → value → pursue → negotiate → collect → reconcile | Recovered cash, salvage proceeds, reinsurance recoveries | Finance, reinsurance, the loss ratio |

### As-is — L2 map

```mermaid
flowchart LR
    subgraph CH["Claims handler"]
        V1(["Claim settled"]) --> V2{"Third party<br/>liable? Salvage?<br/>handler"}
    end
    subgraph RT["Recovery team"]
        V3["Value the<br/>recovery"] --> V4["Write to third party<br/>or insurer"]
        V4 --> V5{"Accepted?"}
        V5 -->|dispute| V6["Negotiate or<br/>arbitrate"]
    end
    subgraph FI["Finance"]
        V7["Receive and<br/>reconcile cash"]
    end
    V2 -->|yes| V3
    V2 -->|"no, or not<br/>noticed"| VX(["Recovery missed"])
    V4 -.->|"chase<br/>weeks to months"| V5
    V5 -->|yes| V7
    V6 --> V7

    classDef human fill:#1e3a5f,color:#fff
    class V2,V5 human
```

**What the map shows:** the most expensive arrow is the one labelled **"not noticed"** — a recovery that is never opened is invisible on every dashboard. The identification step depends on one busy handler reading the liability facts at the moment of settlement.

### AI-enabled — the four levels

| Level | What changes | Business implication | The trap |
|---|---|---|---|
| **L1 Assist** | Recovery handler asks questions of the claim file | Time to prepare a demand | — |
| **L2 Augment** | **Recovery identification**: every settled claim scanned for liability language, third-party details, salvage value; a ranked list with the evidence ([§05.3.1](./05-process-decision-intelligence.md#531-we-have-a-claims-leakage-problem--the-decomposition-that-comes-before-any-ai)) | **Loss ratio**: recoveries identified ÷ recoverable is the leakage bucket nobody owns | Pursuing a customer's own claim against them; tone toward the policyholder |
| **L3 Automate within a guard** | Inter-insurer demands under an agreed scheme sent by rules when liability is clear | Cycle time to cash | A demand sent on a disputed liability |
| **L4 Orchestrate** | An agent tracks, chases and reconciles open recoveries | Days to cash; fewer write-offs | — |

> **Reinsurance recoveries are the same process one level up** — and the one where a single computation can be worth millions. [§54](./54-reinsurance-end-to-end.md) runs it end to end: the event window, the treaty record, the notice clock.

---

## 56.4 Process 4 — Finance: premium collection, credit control and bordereau reconciliation

*Finance is where the operational data of the front office meets the ledger — and where every upstream data error lands as an unreconciled item.*

### SIPOC

| Suppliers | Inputs | Process | Outputs | Customers |
|---|---|---|---|---|
| Brokers, coverholders, customers (direct debit), banks, the policy system | Premium bordereaux, statements, bank receipts, policy bookings | Book → bill → collect → match → chase → reconcile → report | Cash allocated, aged debt, reconciled ledger, management information | CFO, regulator (solvency), reinsurers, auditors |

### As-is — L2 map (broker and delegated business)

```mermaid
flowchart LR
    subgraph BR["Broker or coverholder"]
        P1(["Premium bordereau<br/>and statement"])
        P2["Pay cash<br/>(net of commission)"]
    end
    subgraph CC["Credit control and reconciliation"]
        P3["Load bordereau,<br/>map columns"] --> P4{"Rows match<br/>bookings?<br/>analyst"}
        P4 -->|"mismatch"| P5["Investigate and<br/>query broker"]
        P6["Match cash to<br/>items"] --> P7{"Fully<br/>allocated?"}
        P7 -->|no| P8["Chase aged debt"]
    end
    subgraph GL["Ledger"]
        P9["Post and report"]
    end
    P1 --> P3
    P2 --> P6
    P4 -->|yes| P6
    P5 -.->|"weeks"| P4
    P7 -->|yes| P9
    P8 -.->|"30-90 days"| P6

    classDef human fill:#1e3a5f,color:#fff
    class P4,P7 human
```

**What the map shows:** the work is **matching** — rows to bookings, cash to items — and the waits are queries to brokers. Every column-mapping error in a bordereau becomes a reconciliation break weeks later. **[UC5](./50-specialty-submission-to-quote-end-to-end.md#506-what-this-repository-already-builds--uc4-and-uc5-read-as-a-reference-implementation) in this repository is the reference implementation of the first half**: a model proposes the column map, a person confirms it, and code checks every row.

### AI-enabled — the four levels

| Level | What changes | Business implication | The trap |
|---|---|---|---|
| **L1 Assist** | Analyst asks where a break came from | Investigation time | — |
| **L2 Augment** | **Column mapping proposed**; row checks in code with cell-level evidence; cash-matching suggestions with confidence; broker query drafted | Close time; aged debt; fewer write-offs | A model *deciding* a match on money |
| **L3 Automate within a guard** | Exact and rule-defined matches allocated by code; tolerance matches within a stated band allocated and sampled | Analyst capacity on the hard breaks | Tolerance widened to make the month close |
| **L4 Orchestrate** | An agent chases brokers for statements and queries, and tracks responses | Days sales outstanding | Chasing a broker who has already paid into the wrong account |

> **The boundary on money is absolute:** a model may propose a match; **only code allocates cash**, and only within rules a finance owner signed. The ledger is the most audited artefact in the firm — and the one place where a plausible guess is worse than an open item.

---

## 56.5 Process 5 — Complaints and vulnerable customers

*In the UK this process runs on regulatory clocks and the Consumer Duty's outcome standards. Every other process in this atlas feeds it.*

### SIPOC

| Suppliers | Inputs | Process | Outputs | Customers |
|---|---|---|---|---|
| Customers, brokers, every operational team, the ombudsman | Complaint by any channel, the claim or policy file, prior contact | Receive → log → acknowledge → investigate → decide → respond → learn | Final response, redress, root-cause data | Customer, regulator, ombudsman, the board (Consumer Duty reporting) |

### As-is — L2 map

```mermaid
flowchart LR
    subgraph CU["Customer"]
        K1(["Complaint: phone,<br/>email, letter, social"])
        K9["Final response;<br/>may go to ombudsman"]
    end
    subgraph FL["Front line"]
        K2{"Recognised as<br/>a complaint?<br/>agent"}
    end
    subgraph CT["Complaints team"]
        K3["Log, acknowledge"] --> K4["Gather file,<br/>investigate"]
        K4 --> K5{"Uphold?<br/>handler"}
        K5 --> K6["Redress if due"]
        K6 --> K7["Final response"]
        K8["Root cause<br/>coded"]
    end
    K1 --> K2
    K2 -->|yes| K3
    K2 -.->|"not recognised:<br/>the clock still runs"| KX(["Escalates later"])
    K7 --> K9
    K7 --> K8

    classDef human fill:#1e3a5f,color:#fff
    class K2,K5 human
```

**What the map shows:** the costliest failure is at the front: **a complaint not recognised as one**. The clock starts when the customer expresses dissatisfaction, not when the firm logs it. The second failure is the last box — root causes coded inconsistently, so the firm never learns which process produced the complaint.

### AI-enabled — the four levels

| Level | What changes | Business implication | The trap |
|---|---|---|---|
| **L1 Assist** | Handler assistant summarises the file and the contact history | Investigation time | — |
| **L2 Augment** | **Complaint and vulnerability detection** across every channel, so dissatisfaction is recognised and flagged; root-cause coding proposed from the file | **Conduct risk**: fewer unrecognised complaints; root-cause data good enough to fix the upstream process | Missing a complaint is worse than over-flagging one — set the threshold for recall |
| **L3 Automate within a guard** | Acknowledgements and clock management by rules | Fewer breaches of response deadlines | **Never automate the uphold decision or the final response** |
| **L4 Orchestrate** | An agent assembles the investigation file from every system | Handler capacity | An AI-written final response that reads as the firm's considered decision without a person behind it |

> **Customers are sending AI-written complaints** ([§44](./44-the-cxo-faq.md)), sometimes with invented citations. The clock starts anyway; triage on the substance.

---

## 56.6 The boundary applied across the back office

> ***A model may capture, extract, rank, identify and draft. Code checks cover, applies the guard, allocates cash and runs the clocks. A named person pays outside the guard, declines, repudiates, sets reserves, decides a complaint, and handles anyone vulnerable.***

| Decision | Model | Code | Person |
|---|---|---|---|
| Notification capture | ✅ captures | validates | — |
| Cover confirmed | proposes reading with citation | **policy record check** | confirms where wording is in doubt |
| Triage and routing | proposes | **rules decide the route** | overrides |
| Fast-track payment | — | **guard** | owns the guard |
| Reserve | suggests a range | — | **sets** |
| Fraud referral | **ranks at capacity** | — | **refers and decides** |
| Repudiation | — | — | **always** |
| Recovery identified | ✅ | — | pursues |
| Cash allocation | proposes | **allocates within rules** | resolves breaks |
| Complaint recognised | ✅ flags | **starts the clock** | **decides and responds** |

---

## 56.7 Metrics

| Process | Lead-time | Quality | P&L | The metric that lies |
|---|---|---|---|---|
| Claims | FNOL to settlement, by segment | Reopen rate; first-contact resolution | **Indemnity per claim against a holdout** | Straight-through share |
| Fraud | Days a referral waits | **Precision at SIU capacity** | Confirmed fraud value per investigator | Referral count |
| Recoveries | Days settlement to demand | **Identified ÷ recoverable** (from an audit sample) | Recovered cash | Recoveries pursued |
| Finance | Days to close; days sales outstanding | Unreconciled items by age | Write-offs | Auto-match rate (rises with tolerance) |
| Complaints | Days to final response | **Unrecognised complaints found on audit** | Redress cost; ombudsman overturn rate | Complaints volume (falls if recognition falls) |

---

## 56.8 Failure modes

| # | Failure | Shows up as | Detection | Cost |
|---|---|---|---|---|
| 1 | **Autonomy rises in a surge** | Fraud and vulnerability missed in the storm queue | Surge playbook lowers the guard | Loss ratio and conduct |
| 2 | **Referrals above capacity** | SIU backlog; honest claims frozen | Threshold set at capacity | Customer harm, complaints |
| 3 | **Automated repudiation** | A refusal nobody decided | Boundary test: no code path from score to decline | Conduct breach |
| 4 | **Recoveries never opened** | Nothing on any dashboard | Audit sample of settled claims | Loss ratio |
| 5 | **Tolerance matching widened** | Month closes; breaks hidden | Tolerance changes signed and logged | Misstated ledger |
| 6 | **Complaint not recognised** | Late escalation, ombudsman case | Recall-tuned detection, audit | Redress and regulatory |
| 7 | **Root cause uncoded** | The same complaint every month | Coding proposed, reviewed | The upstream defect never fixed |
| 8 | **Settled amounts as gold set** | The model learns today's leakage | [§27.5.2](./27-end-to-end-agentic-claims.md#2752-the-gold-set-and-the-trap) | Confident, wrong |

---

## 56.9 Economics — the loss-ratio processes and the expense processes

*Grade D: the £500m insurer.*

| Process | Lever | Indicative effect at L2–L3 | Why the confidence differs |
|---|---|---|---|
| Claims (household, motor) | Expense; **indemnity** | Expense **£1–2m**; indemnity **±1–3 points** on the lines touched — either sign | The indemnity sign is unknown without a holdout ([§27.1.3](./27-end-to-end-agentic-claims.md#2713-the-number-the-case-omits-and-why-it-decides-everything)) |
| Fraud | **Loss** | **0.3–1.0 loss-ratio points** on the lines with organised fraud | Depends on the ring structure in the book; measurable by confirmed outcomes |
| Recoveries | **Loss** | **0.2–0.5 points** if identification today misses a fifth of recoverable claims | Audit the last year first |
| Finance | Expense; capital | Close days; aged-debt provisions | Clean measure |
| Complaints | Conduct; redress | Avoided redress and ombudsman fees; the upstream fixes | Hard to price; easy to regret |

> **On a £500m book, one loss-ratio point is about £5m — roughly the whole expense saving of the claims programme.** That is why the processes in this section deserve more attention than their headcount suggests: **fraud, recoveries and indemnity accuracy are loss-ratio processes**, and §01's arithmetic puts them first.

---

## 56.10 Consulting lens

| Situation | The move |
|---|---|
| **"Automate claims"** | Draw the state machine first; ask which transitions they want AI near, and which commit money |
| **A Claims Director with a backlog** | Use AI to triage the backlog — urgent and vulnerable first — before anything settles |
| **A Head of Fraud** | Ask for the SIU's capacity before the model's accuracy |
| **A CFO** | Start with recovery identification: it is cash, it is measurable, and nobody owns it today |
| **A Chief Compliance Officer** | Start with complaint recognition: recall over precision |

### Three ranked options — "AI across claims and finance in twelve months"

| Rank | Option | What it trades |
|---|---|---|
| **1** | **FNOL capture and triage at L2, recovery identification at L2, bordereau mapping at L2, complaint recognition at L2** — four augment-level products with clean measures, and a fast-track guard in shadow | No straight-through headline; four measured gains and the evidence to raise one to L3 |
| 2 | **Fast-track settlement at L3 for low-value claims** | The visible saving; the indemnity effect is unmeasured until the holdout reads |
| 3 | **An agentic claims operation** | ⚠️ Every boundary in §56.6 in one programme; the surge arrives before the evidence does |

---

## 56.11 Defense drills

### Drill 1 — the Claims Director

> ***"We had a storm last month and the backlog hit 9,000 claims. Why shouldn't the AI just settle the small ones?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Because a surge is when fraud rises and vulnerable customers get buried. Let the AI sort the queue — uninhabitable homes and vulnerable customers first — and let people settle."** *"Triage clears the backlog that matters in days; auto-settlement in a surge is how leakage and complaints arrive together."* | Slower clearance of small claims; protects the two things a surge damages |
| 2 | *"We can settle within a tight guard."* | Defensible outside a surge; risky inside one |
| 3 | *"Yes."* | ⚠️ Raises autonomy at the worst moment |

### Drill 2 — the Head of Fraud

> ***"The vendor model catches 85% of fraud in their benchmark."***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"At what referral rate? We can investigate about 1,150 a year — what is its precision in its top 1,150 on our claims?"** *"A model that catches 85% by referring 4% of claims gives us three times the work we can do."* | Needs the vendor to test on your data |
| 2 | *"Benchmarks are not our book."* | True and incomplete |
| 3 | *"Fraud models are biased."* | ⚠️ A real risk, said first it sounds like obstruction |

### Drill 3 — the CFO

> ***"Recoveries is a small team. Why would that be where AI starts?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Because the recoveries nobody opens appear on no report, and they are cash."** *"An audit of last year's settled claims will tell us the size before we build anything — if a fifth of recoverable claims were never pursued, that is a loss-ratio point on some lines."* | Requires the audit first |
| 2 | *"It's a quick win."* | True; undersells it |
| 3 | *"Vendors report big recovery uplifts."* | ⚠️ Unverified ([§49](./49-what-insurers-have-actually-deployed.md)) |

---

## Exit checklist — Section 56

- [ ] I can draw the **claim lifecycle as a state machine** and say which transitions commit money
- [ ] I can draw **FNOL to settlement** at L2 and the notification as a **sequence**, and place the AI agent in it
- [ ] I can explain why **autonomy should fall in a surge**
- [ ] I can set a fraud threshold **at SIU capacity** and explain why
- [ ] I can map the **recovery** process and say why "not noticed" is the most expensive arrow
- [ ] I can map **credit control and bordereau reconciliation** and state the boundary on money
- [ ] I can map **complaint handling** and say why recognition is the first control
- [ ] I can price the processes in **loss-ratio points** and say which are loss-ratio processes
- [ ] I can survive the Claims Director, Head of Fraud and CFO drills with three ranked answers each

---

## 56.12 Source ledger

| # | Claim | Grade | Basis |
|---|---|:-:|---|
| 0 | Sanctions screening before a claim payment | **B** — standard UK financial-sanctions practice | Where it sits varies by insurer; check the firm's own procedure |
| 1 | The claim states and transitions | **⚠️ D — argued construction** | A teaching model; claims systems differ in their states |
| 2 | The value-stream figures (27,000 claims, 18 minutes, 14–21 days, 60% waiting, 35% first-contact resolution) | **⚠️ D — illustrative** | Every input chosen |
| 3 | SIU capacity arithmetic (8 investigators, ~12 a month, 4% referral rate) | **⚠️ D — illustrative** | The method is the lesson |
| 4 | Organised fraud rings are not visible to per-claim classifiers | **B** | As [§35.3](./35-model-families.md#353-graphs-and-why-a-per-claim-classifier-structurally-cannot-find-a-ring) |
| 5 | Complaint-handling clocks start when dissatisfaction is expressed | **B** — UK complaints-handling rules | Regulator text not read here; check the firm's own procedure |
| 6 | The loss-ratio and expense ranges in §56.9 | **⚠️ D — illustrative** | Derived from the £500m insurer |
| 7 | Allianz described AI for managing post-storm claims surges (November 2026) | **C** | Single trade summary; not read at source |

---

## 56.13 Further reading

| Where | What it adds |
|---|---|
| [Section 27](./27-end-to-end-agentic-claims.md) | One claims product end to end |
| [Section 05 §5.3.1](./05-process-decision-intelligence.md#531-we-have-a-claims-leakage-problem--the-decomposition-that-comes-before-any-ai) | Where leakage comes from |
| [Section 35](./35-model-families.md) | Graphs, anomaly and uplift for fraud and retention |
| [Section 54](./54-reinsurance-end-to-end.md) | Reinsurance recoveries end to end |
| [Section 47 §47.7](./47-the-insurance-data-model.md#477-layer-6--the-claims-model) | The claims data model behind the state machine |
| [Section 57](./57-best-practice-simple-to-advanced.md) | The four levels applied to each AI capability |

---

→ Next: **[Section 57 — Best Practice, Simple to Advanced](./57-best-practice-simple-to-advanced.md)** — the four-level ladder for every AI capability
← Back to **[Learning Guide home](./README.md)**
