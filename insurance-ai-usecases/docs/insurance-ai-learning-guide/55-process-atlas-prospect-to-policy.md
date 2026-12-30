# Section 55 — The Process Atlas I: From Prospect to Policy, Mapped As-Is and AI-Enabled

**The process layer · Fifty-fifth in the [build order](./README.md#build-order) · Quote-to-bind, commercial new business, policy servicing and renewal — each drawn as it runs today, then as it runs with AI in it, at four levels from simple to advanced**

> **The guide has argued for fifty-four sections that AI attaches to *decisions inside processes*. It never drew the processes.** A CXO thinks in processes — "our quote-to-bind", "our renewals", "our MTAs" — and a strategist who cannot put one on a whiteboard, show where the work waits, and mark where a model may propose and where only code or a person may decide is talking about technology rather than the business.
>
> **The T-shape stopping condition:** deep enough that you can **draw any front-office insurance process at three levels of detail, mark its handoffs, waits and decision points, place AI on it at the right level of the four-level ladder, and state what each level does to the P&L** — in front of the process owner, who will correct you. Too deep when you are writing BPMN 2.0 with gateways and compensation events, or configuring a workflow engine.

**The measured gap this closes.** Against the fifty-four sections before it:

| Term | Files that contain it, before this section |
|---|---:|
| `SIPOC` · `value stream` · `touch time` · `wait time` · `BPMN` · `process level` | **0 each** |
| `swimlane` | 1 — §45, and it maps the *build* pipeline, not a business process |
| `process map` | 1 — §05, as the output of process mining, never drawn |
| `mid-term adjustment` · `MTA` · `credit control` | 1 · 0 · 0 |
| `quote-to-bind` | 1 — a passing mention in §01 |
| A drawn insurance business process, as-is and AI-enabled | **none** — §27 and §50 run one *product* each, not the process around it |

**What existed:** the decision inventory and process mining ([§05](./05-process-decision-intelligence.md)), the pattern catalogue ([§46](./46-choosing-the-pattern.md)), the autonomy ladder ([§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works)), and two products run end to end ([§27](./27-end-to-end-agentic-claims.md), [§50](./50-specialty-submission-to-quote-end-to-end.md)). **This section supplies the map those products sit on.** [§56](./56-process-atlas-loss-to-ledger.md) does the same from loss to ledger.

---

## Visual overview — the insurance value chain at Level 0, and where the two atlas sections sit

```mermaid
flowchart LR
    D["<b>DISTRIBUTE</b><br/>find and win<br/>the customer"] --> U["<b>UNDERWRITE</b><br/>select and<br/>price the risk"]
    U --> B["<b>BIND AND ISSUE</b><br/>commit the firm,<br/>issue documents"]
    B --> S["<b>SERVICE</b><br/>adjustments,<br/>queries, documents"]
    S --> R["<b>RENEW</b><br/>re-underwrite,<br/>re-price, retain"]
    R -.-> U
    S --> C["<b>CLAIMS</b><br/>notification to<br/>settlement"]
    C --> RC["<b>RECOVER</b><br/>subrogation, salvage,<br/>reinsurance"]
    C --> F["<b>FINANCE</b><br/>premium, reserves,<br/>reconciliation"]
    B --> F
    RC --> F

    style D fill:#1e3a5f,color:#fff
    style U fill:#1e3a5f,color:#fff
    style B fill:#1e3a5f,color:#fff
    style S fill:#1e3a5f,color:#fff
    style R fill:#1e3a5f,color:#fff
    style C fill:#14532d,color:#fff
    style RC fill:#14532d,color:#fff
    style F fill:#14532d,color:#fff
```

> **Blue: this section** (prospect to policy). **Green: [§56](./56-process-atlas-loss-to-ledger.md)** (loss to ledger). The dotted line is the one most process maps forget: **renewal is underwriting again**, not administration — and treating it as administration is how a book drifts.
>
> ***The one sentence to take from both sections: AI changes how long work waits and how often it is redone far more than how long it takes to do — so the map that matters is the one that shows the waits.***

---

## 55.1 How to read and draw a process map — simple to advanced

*A process map is a claim about how work flows. Like every other claim in this guide, it has a grade: drawn from a workshop it is an opinion; drawn from an event log ([§05.1](./05-process-decision-intelligence.md#51-what-process-mining-is-and-why-it-changes-the-conversation)) it is evidence.*

### 55.1.1 Four levels of detail — and who each level is for

| Level | Name | Shows | Audience | Example |
|---|---|---|---|---|
| **L0** | Value chain | The six to eight things the business does | Board, CEO | The visual overview above |
| **L1** | Process | One end-to-end flow from trigger to outcome, ~6–12 steps | CXO, process owner | "Quote to bind" |
| **L2** | Sub-process with lanes | Who does each step, handoffs, decisions, waits | Operations lead, product manager | The swimlane maps below |
| **L3** | Activity / procedure | Screens, fields, rules, system calls | Analysts, engineers | A desk instruction or a test script |

**The rule:** pitch at L1, design at L2, build at L3. **A CXO shown an L3 map stops listening; an engineer given an L1 map builds the wrong thing.** AI decisions belong at L2: that is where the decision point, the person who owns it and the evidence they use are visible together.

### 55.1.2 The notation this atlas uses

| Shape / colour | Means |
|---|---|
| Rectangle | An activity |
| Diamond | A decision — always with **who decides** written beside it |
| Rounded "stadium" | Start or end |
| **Orange** | A model reads, extracts, drafts or proposes |
| **Green** | Code computes or decides (rules, rating, limits) |
| **Navy** | A named person decides or commits |
| Dashed arrow | Work **waiting** — a queue, a chase, a handoff with no owner |
| Lanes (boxes) | Who holds the work: customer/broker, operations, underwriting, system |

> **Why colour by *who decides* rather than by system:** a process map coloured by system answers "what do we run". A map coloured by decision-holder answers "what may the model propose and what may only code or a person decide" — the guide's question. The same diagram shows both the work and the [Deterministic Boundary](./README.md).

### 55.1.3 SIPOC — the one-line frame before any drawing

**Suppliers · Inputs · Process · Outputs · Customers.** Written first, in one table, it stops the map growing sideways. For each process below it is the first thing given.

### 55.1.4 The value-stream numbers — what to measure on the map

| Measure | Definition | Why it decides the AI case |
|---|---|---|
| **Lead time** | Trigger to outcome, calendar time | What the customer or broker feels |
| **Touch time** | Time someone (or something) actually works on it | What automation can remove |
| **Wait time** | Lead time − touch time | What orchestration, chasing and routing can remove — **usually the larger number** |
| **Process efficiency** | Touch ÷ lead | Below 10% is normal in insurance; it says the queue is the problem, not the work |
| **First-time-right** | Share completed without rework or re-contact | Rework is where extraction and checking pay |
| **Handoffs** | Number of times ownership changes | Each is a wait and an error opportunity |
| **Decision points** | Where the path branches, and who decides | Where the boundary is drawn |

> **The finding most maps produce, and the reason the atlas exists:** in an insurance process with a lead time of ten days and a touch time of ninety minutes, **a model that halves the touch time saves 45 minutes and the customer notices nothing.** A product that removes two of the four waits saves days. Measure both before choosing what to build.

### 55.1.5 Five questions every map must answer

1. **Where does the work wait**, and who owns the wait?
2. **Where is it handed off**, and what is lost at the handoff?
3. **Where is it decided**, by whom, on what evidence?
4. **Where is it redone** — and what caused the first attempt to fail?
5. **Where is it measured** — and does the measure see the wait or only the work?

### 55.1.6 The four-level AI ladder used on every process

*The same four levels recur in §56 and §57. They are a ladder of **what the AI is allowed to do in the process**, not of how clever it is.*

| Level | Name | What AI does | Who commits | Typical rung ([§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works)) |
|---|---|---|---|---|
| **L1** | **Assist** | Answers questions, summarises, searches — the person does the work | Person | 1–3 |
| **L2** | **Augment** | Extracts, drafts, flags, ranks — the person confirms and acts | Person | 3–4 |
| **L3** | **Automate within a guard** | Completes a narrow class of cases end to end when every **written** criterion passes; the rest go to a person | Code guard, owned by a named person | 4–6 for the narrow band |
| **L4** | **Orchestrate** | Moves the case through several steps and systems, chases, routes; the commit stays with a person or a guard | Person or guard | 3–6 with gates |

**Two rules that apply at every level:** a level is earned on **evidence from the level below** (override rates, audit samples, gold-set results), never skipped; and the **commit** — bind, pay, decline, cancel — is never handed to a probabilistic component, at any level ([§46.6.1](./46-choosing-the-pattern.md#4661-the-question-that-sets-the-rung-what-is-the-maximum-damage-if-this-is-wrong)).

---

## 55.2 Process 1 — Personal lines quote-to-bind (direct and price-comparison)

### SIPOC

| Suppliers | Inputs | Process | Outputs | Customers |
|---|---|---|---|---|
| Customer, price-comparison site, data vendors (vehicle, property, claims and identity databases), rating engine | Question set, enrichment data, rating tables, fraud and identity signals | Quote request → enrich and validate → screen → rate → present → buy → pay → issue | Quote, policy, documents, payment | Customer; finance; claims (later) |

### As-is — L2 map

**At a glance.** Who does each step, where it waits, and where it can stop. The highlighted box is the key decision.

![Personal lines quote to bind, at a glance](diagrams/quote-to-bind.svg)

**The detailed map:**

```mermaid
flowchart LR
    subgraph CUS["Customer or price-comparison site"]
        Q1(["Request quote"]) --> Q2["Answer questions"]
        Q9["Review price"] --> Q10{"Buy?<br/>customer"}
    end
    subgraph SYS["Rating and policy system"]
        Q3["Enrich: data vendors,<br/>claims history (CUE)"] --> Q4["Check identity<br/>and sanctions"]
        Q4 --> Q5{"Referral rule<br/>triggered?<br/>code"}
        Q5 -->|no| Q6["Rate"]
        Q6 --> Q13["Show product information,<br/>demands and needs"]
        Q13 --> Q9
        Q11["Take payment,<br/>issue documents"] --> Q14["Motor: update the<br/>Motor Insurance Database"]
        Q14 --> Q12(["Policy live,<br/>cooling-off starts"])
    end
    subgraph OPS["Referral desk"]
        Q7["Review referral"] --> Q8{"Accept, load<br/>or decline?<br/>underwriter"}
    end
    Q2 --> Q3
    Q5 -->|yes| Q7
    Q8 -.->|"callback,<br/>hours to days"| Q6
    Q10 -->|yes| Q11
    Q10 -.->|"abandons"| QX(["Lost"])

    classDef code fill:#14532d,color:#fff
    classDef human fill:#1e3a5f,color:#fff
    class Q3,Q4,Q5,Q6,Q11,Q13,Q14 code
    class Q8,Q10 human
```

**What the map shows.** Personal lines quoting is **already code**: enrichment, validation, rating and the referral trigger run in milliseconds. The process has two expensive points — **the referral desk** (a few per cent of quotes, each waiting hours or days, many abandoned) and **abandonment** at the question set — and one invisible one: **misrepresentation** that the rating engine prices as if true.

### Value stream (constructed, grade D)

| | Straight-through quote | Referred quote |
|---|---:|---:|
| Share of quotes | ~94% | ~6% |
| Touch time | seconds (system) | ~12 min underwriter |
| Lead time to a bindable price | under a minute | 4 hours to 2 days |
| Conversion | baseline | **roughly half** of baseline — the wait loses the sale |

### AI-enabled — the four levels on this process

| Level | What changes on the map | Business implication | What it needs | The trap |
|---|---|---|---|---|
| **L1 Assist** | A retrieval assistant answers the customer's or contact-centre agent's policy questions with citations ([§24](./24-rag-retrieval-product-design.md)) | Fewer abandoned journeys on "does this cover…" questions; contact-centre handle time | A versioned wording corpus | An answer that reads as a coverage promise ([§34.8](./34-conversational-voice-cx-ai.md#348-the-boundary-applied-to-conversation)) |
| **L2 Augment** | **Prefill** from data (fewer questions); **application-fraud and misrepresentation score** routes to the referral desk; the desk gets a one-page summary | Conversion on fewer questions; **loss ratio** on caught misrepresentation — the bigger lever ([§01.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide)) | Data rights for prefill; labelled fraud outcomes | A score that declines rather than refers; proxy discrimination ([§16.5](./16-reference-sections.md#165-fairness--bias-in-an-insurance-context--full-treatment)) |
| **L3 Automate within a guard** | Referrals of a named, narrow class (for example a modified-vehicle query within listed modifications) **clear by rules** with the evidence attached | Referral wait removed for that class; conversion recovered | Written clearance criteria owned by the underwriting manager; audit sample | Widening the class on volume rather than evidence |
| **L4 Orchestrate** | A conversational quote-and-buy journey that asks, explains and assembles — **the price is still the rating engine's, the purchase still the customer's** | Journey cost; reach into channels without forms | Disclosure that it is AI ([§19](./19-regulatory-requirements-by-region.md)); suitability rules; full audit | An agent that "negotiates" a price — price is never a generated number |

```mermaid
flowchart LR
    A(["Request"]) --> P["Prefill and<br/>enrich"]
    P --> M["Misrepresentation<br/>and fraud signals"]
    M --> R{"Referral rule<br/>code"}
    R -->|clean| RT["Rate<br/>code"]
    R -->|named class| G{"Clearance guard<br/>written criteria"}
    G -->|all pass| RT
    G -->|any fails| UW["Underwriter with<br/>one-page summary"]
    R -->|other| UW
    UW --> D{"Accept, load,<br/>decline<br/>underwriter"}
    D --> RT
    RT --> B{"Buy?<br/>customer"}
    B --> I(["Issue"])

    classDef model fill:#7c2d12,color:#fff
    classDef code fill:#14532d,color:#fff
    classDef human fill:#1e3a5f,color:#fff
    class P,M model
    class R,RT,G code
    class UW,D,B human
```

> **The constraint that shapes this process in the UK:** the general-insurance pricing practices rules (in force since January 2022) stop a renewal price exceeding the equivalent new-business price for the same risk through the same channel ([§19.2](./19-regulatory-requirements-by-region.md#192-united-kingdom)). **AI cannot be the mechanism that reintroduces price walking** — a "retention" or "propensity" model feeding price is the obvious way to do it by accident.

---

## 55.3 Process 2 — Commercial and specialty new business (broker submission to bind)

*[§50](./50-specialty-submission-to-quote-end-to-end.md) builds one product inside this process in full. Here is the process it sits in, including the two steps §50 does not cover: **clearance** and **post-bind issuance**.*

### SIPOC

| Suppliers | Inputs | Process | Outputs | Customers |
|---|---|---|---|---|
| Broker, insured, surveyors, data vendors, the market (leaders, followers) | Submission email and pack, schedule of values, loss runs, survey, prior terms | Receive → clear → triage → assess → price → refer → quote → negotiate → bind → issue | Quote, bound line, policy documents, bordereau entry | Broker, insured, finance, reinsurance |

### As-is — L2 map

**At a glance.** Who does each step, where it waits, and where it can stop. The highlighted box is the key decision.

![Broker submission to bind, at a glance](diagrams/broker-submission-to-bind.svg)

**The detailed map:**

```mermaid
flowchart LR
    subgraph BRK["Broker"]
        N1(["Submission email"]) 
        N12["Negotiate terms"] --> N13{"Firm order?<br/>broker and client"}
    end
    subgraph OPS["Operations"]
        N2["Log, key data,<br/>file documents"] --> N3{"Clearance:<br/>already quoting?<br/>ops"}
    end
    subgraph UWR["Underwriting"]
        N4["Read pack"] --> N5{"In appetite?<br/>underwriter"}
        N5 -->|yes| N6["Assess risk,<br/>request information"]
        N6 --> N7["Price"]
        N7 --> N8{"Within<br/>authority?"}
        N8 -->|no| N9["Refer to senior"]
        N9 --> N10["Quote, with<br/>subjectivities"]
        N8 -->|yes| N10
        N16["Sanctions check"] --> N14["Bind: record<br/>subjectivities"]
        N14 --> N15["Issue documents<br/>(London: MRC),<br/>book premium"]
        N15 --> N17["Track subjectivities<br/>to completion"]
    end
    N1 -.->|"queue<br/>1-3 days"| N2
    N3 -->|clear| N4
    N3 -->|conflict| NX(["Decline to second broker"])
    N5 -->|no| NY(["Decline"])
    N6 -.->|"chase broker<br/>2-10 days"| N6
    N9 -.->|"referral queue<br/>1-5 days"| N10
    N10 --> N12
    N13 -->|yes| N16

    classDef human fill:#1e3a5f,color:#fff
    class N3,N5,N8,N13 human
```

**What the map shows:** four waits (intake queue, information chase, referral queue, and — not drawn — the broker's own time) dwarf the touch time. **Clearance** is the step most AI programmes forget: if two brokers bring the same risk, the second must be handled under market practice, and an AI that quotes both creates a conflict nobody wants.

### Value stream (constructed, grade D)

| | Value |
|---|---:|
| Lead time, submission to quote | **6–15 working days** |
| Underwriter touch time | **2–3 hours** |
| Process efficiency | **~3–5%** |
| Submissions never reviewed properly | **~25%** (the §50 book declines 3,000 of 12,000 unseen) |
| Handoffs | 5–7 |

### AI-enabled — the four levels

| Level | What changes | Business implication | The trap |
|---|---|---|---|
| **L1 Assist** | Underwriter asks questions of the pack and the guidelines | Reading time; better-informed questions to the broker | An answer the underwriter cannot trace to a page |
| **L2 Augment** | **Extraction, clearance match, appetite pre-check, triage ranking, summary, missing-information list** — the full §50 front end | Intake queue gone; chase cycle shortened because the gap list is complete on day one; unseen submissions reviewed | Ranking read as declining ([§50.2](./50-specialty-submission-to-quote-end-to-end.md#502-what--the-product-and-the-boundary-drawn-precisely)) |
| **L3 Automate within a guard** | Small, clean, in-appetite risks quoted by a **straight-through guard** with written criteria | Capacity released — **an option, not a benefit**, until the loss ratio of the added business is known ([§50.1.3](./50-specialty-submission-to-quote-end-to-end.md#5013-the-number-the-case-omits-and-why-it-decides-everything)) | Adverse selection: speed attracts the risks that most need it |
| **L4 Orchestrate** | An agent that chases the broker for missing items, assembles the referral, routes to the right authority level, and prepares the bind and issuance steps | The waits, not the work: days removed from lead time | An agent that sends to a broker unsupervised; rung 5 needs a person ([§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works)) |

```mermaid
flowchart LR
    E(["Submission"]) --> X["Extract, de-duplicate,<br/>clearance match"]
    X --> C{"Clearance<br/>code + ops"}
    C --> AP{"Appetite<br/>rules"}
    AP --> TR["Triage rank<br/>and summary"]
    TR --> GAP["Gap list and<br/>broker query draft"]
    GAP --> SEND{"Send query?<br/>underwriter"}
    TR --> PR["Indicative price<br/>rating engine"]
    PR --> AU{"Authority and<br/>straight-through<br/>guard"}
    AU -->|guard passes| Q["Quote within<br/>authority"]
    AU -->|refer| UW{"Underwriter or<br/>senior decides"}
    UW --> Q
    Q --> BIND{"Bind<br/>named underwriter"}

    classDef model fill:#7c2d12,color:#fff
    classDef code fill:#14532d,color:#fff
    classDef human fill:#1e3a5f,color:#fff
    class X,TR,GAP model
    class C,AP,PR,AU,Q code
    class SEND,UW,BIND human
```

---

## 55.4 Process 3 — Policy servicing: mid-term adjustments, cancellations and document requests

*The highest-volume, lowest-value-per-transaction process in a personal or SME book, and the one where AI pays most predictably — because the work is mostly reading a request and applying a rule.*

### SIPOC

| Suppliers | Inputs | Process | Outputs | Customers |
|---|---|---|---|---|
| Customer, broker, the policy system | Email, web form, call; the policy record; rating rules | Receive → identify policy → classify request → validate → re-rate if needed → confirm → issue | Endorsement, revised premium, cancellation, certificate, letter | Customer, broker, finance, regulator (complaints) |

### As-is — L2 map

```mermaid
flowchart LR
    subgraph CU["Customer or broker"]
        S1(["Email, form or call"])
        S10["Receive<br/>confirmation"]
    end
    subgraph SV["Servicing team"]
        S2["Read and find<br/>the policy"] --> S3["Work out<br/>what is asked"]
        S3 --> S4{"Need more<br/>information?<br/>handler"}
        S4 -->|no| S5["Key change<br/>into system"]
        S7{"Premium change<br/>within mandate?<br/>handler"}
        S7 -->|no| S8["Refer to<br/>underwriting"]
    end
    subgraph PS["Policy system"]
        S6["Re-rate<br/>(rating engine)"] --> S7
        S9["Issue endorsement<br/>and documents"]
    end
    S1 -.->|"inbox queue<br/>1-5 days"| S2
    S4 -.->|"chase<br/>2-7 days"| S2
    S5 --> S6
    S7 -->|yes| S9
    S8 -.->|"referral queue"| S9
    S9 --> S10

    classDef code fill:#14532d,color:#fff
    classDef human fill:#1e3a5f,color:#fff
    class S6,S9 code
    class S4,S7 human
```

### Value stream (constructed, grade D — reusing the £500m insurer)

| | Value |
|---|---:|
| Servicing transactions a year | **400,000** |
| Handler touch time, average | **9 minutes** |
| Lead time, average | **3–6 days**, mostly the inbox |
| First-time-right | **~80%** (one in five needs a second contact or a correction) |
| Loaded cost per handler minute | **£0.55** |
| **Annual touch cost** | **400,000 × 9 × £0.55 ≈ £1.98m** |

### AI-enabled — the four levels

| Level | What changes | Business implication | The trap |
|---|---|---|---|
| **L1 Assist** | Handler copilot finds the policy and the procedure | Handle time down modestly; training time for new staff | Counting minutes saved as cash ([§10.2](./10-ai-economics-value-realisation.md#102-the-cost-side-in-full)) |
| **L2 Augment** | **Intent classification and field extraction** from the email; the change is pre-keyed for the handler to confirm; missing information requested in the first reply | **First-time-right** up — the rework loop is the cost driver; inbox wait collapses because triage is instant | A misclassified cancellation treated as an address change |
| **L3 Automate within a guard** | Named request types (address change, certificate, named-driver add within rules, no-premium-change adjustments) **executed end to end by rules**; anything with a premium change outside a band, a cancellation, or a vulnerability signal goes to a person | The largest saving in the atlas: if 40% of volume is guard-eligible, **≈ £0.79m of touch cost**, plus lead time from days to minutes | Cancellations: statutory rights, fees and refund rules apply, and a cancellation can be a **vulnerability** signal ([§27.6.1](./27-end-to-end-agentic-claims.md#2761-vulnerability--the-requirement-that-inverts-the-metric)) — keep them human |
| **L4 Orchestrate** | A servicing agent handles the conversation, gathers what is missing, executes guard-eligible changes and prepares the rest for a handler | Channel cost; out-of-hours service | Commits outside the guard; "the agent changed my cover" complaints |

> **Why this process is the safest first deployment for many insurers:** high volume, low value per case, mostly reversible actions (an address change can be undone), rules already written in the procedure manual, and a clean measure (first-time-right). **The exceptions — cancellations, premium changes outside a band, anything touching a vulnerable customer — are exactly where the guard stops.**

---

## 55.5 Process 4 — Renewal and retention

*Renewal is underwriting again. In personal lines it is a pricing process constrained by conduct rules; in commercial lines it is a re-underwriting process with a deadline.*

### SIPOC

| Suppliers | Inputs | Process | Outputs | Customers |
|---|---|---|---|---|
| Policy system, claims system, broker, rating engine, data vendors | Expiring terms, claims in the period, exposure changes, rate change guidance | Select → re-assess → re-price → invite → negotiate or retain → renew or lapse | Renewal invitation, renewed or lapsed policy | Customer, broker, finance |

### As-is — L2 map (commercial)

```mermaid
flowchart LR
    subgraph SY["Policy system"]
        R1(["90 days to expiry"]) --> R2["Renewal list"]
    end
    subgraph BR["Broker"]
        R3["Request renewal<br/>information"] --> R4["Return updated<br/>schedule, claims"]
        R9{"Accept terms?<br/>broker and client"}
    end
    subgraph UW["Underwriting"]
        R5["Compare to<br/>expiring"] --> R6["Re-assess<br/>and re-rate"]
        R6 --> R7{"Rate change<br/>within guidance?<br/>underwriter"}
        R7 -->|no| R8["Refer"]
        R7 -->|yes| R10["Renewal terms"]
        R8 --> R10
    end
    R2 --> R3
    R4 -.->|"often late:<br/>days to weeks"| R5
    R10 --> R9
    R9 -->|yes| RX(["Renewed"])
    R9 -->|no| RL(["Lapsed or remarketed"])

    classDef human fill:#1e3a5f,color:#fff
    class R7,R9 human
```

**What the map shows:** the critical path is **the broker returning updated information**, and the risk is that a busy team renews on last year's schedule — pricing last year's exposure. The comparison with expiring (sites added, removed, values moved, claims in the period) is mechanical and is routinely skipped under deadline.

### AI-enabled — the four levels

| Level | What changes | Business implication | The trap |
|---|---|---|---|
| **L1 Assist** | Summary of the expiring account and the claims in the period | Underwriter prepared in minutes | A summary of the wrong year |
| **L2 Augment** | **Renewal change detection**: sites matched current vs prior, values moved over a threshold, new exposures, claims in period, open survey actions — each with evidence | **Loss ratio**: exposure growth priced rather than missed; fewer renewals on stale schedules | Matching by address when references changed |
| **L3 Automate within a guard** | Small, clean renewals with no material change, a loss ratio below a stated level and a rate change inside guidance **renew by rules**; the rest are reviewed | Underwriter time moves to the renewals that changed | Auto-renewing a risk whose exposure moved because nobody compared |
| **L4 Orchestrate** | An agent requests the renewal information early, chases, compares on arrival and prepares the terms | Lead time: the critical path starts weeks earlier | A chase sent to the wrong broker contact |

> **Personal lines retention, stated carefully.** A retention model that predicts who will lapse is **propensity**; the decision that matters is who would stay *because* of an action ([§35.2](./35-model-families.md#352-propensity-is-not-uplift--the-most-expensive-substitution-in-insurance)). In the UK any retention action must sit inside the pricing practices rules — **the action may be service, contact or cover explanation; it must not be a price that only renewing customers who threaten to leave are offered.**

---

## 55.6 The boundary applied across the front office

> ***A model may read, extract, draft, rank and propose. Code rates, validates, clears and applies the guard. A named person binds, declines, cancels, changes cover outside a band, and anything touching a vulnerable customer.***

| Step | Model | Code | Person |
|---|---|---|---|
| Intake, classification, extraction | ✅ proposes | validates | confirms at L2 |
| Clearance (who else is quoting) | matches names | **decides the match rule** | resolves conflicts |
| Appetite | — | **rules** | overrides with a reason |
| Price | — | **rating engine** | loads or discounts within authority |
| Straight-through | — | **written guard** | owns the guard |
| Bind, decline, cancel | — | — | **always** |
| Communication to broker or customer | drafts | — | **sends** (rung 5) |

---

## 55.7 Metrics — what to put on the dashboard for each process

| Process | Lead-time metric | Quality metric | P&L metric | The metric that lies |
|---|---|---|---|---|
| Quote-to-bind (personal) | Referral wait | Misrepresentation found at claim | **Loss ratio** on new business cohort | Conversion alone (rises if the screen loosens) |
| Commercial new business | Submission-to-quote days | Quote quality: referral overturn rate | **Loss ratio on added premium** | Quotes issued |
| Servicing | Inbox-to-done | **First-time-right** | Cost per transaction | Containment (an agent that refuses counts as contained) |
| Renewal | Days before expiry terms issued | Exposure change captured | **Rate adequacy** on renewed book | Retention rate (rises if price falls) |

---

## 55.8 Failure modes

| # | Failure | Shows up as | Detection | Cost |
|---|---|---|---|---|
| 1 | **Mapping the work, not the waits** | A product that cuts touch time and leaves lead time unchanged | Value-stream numbers before build | A case that never shows in the customer's experience |
| 2 | **Workshop map treated as evidence** | The map shows the procedure; the log shows the reality | Compare to an event log ([§05](./05-process-decision-intelligence.md)) | Automating a path nobody uses |
| 3 | **Skipping a level** | L3 guard launched without L2 override evidence | Gate on L2 metrics | Unmeasured errors at volume |
| 4 | **Clearance forgotten** | Two quotes for one risk from two brokers | Clearance in the map | Broker relationship, market practice |
| 5 | **Cancellation automated** | Refund and rights errors; vulnerable customer missed | Guard excludes cancellations | Complaints, conduct |
| 6 | **Renewal on last year's schedule** | Exposure growth unpriced | Change detection | Loss ratio |
| 7 | **Retention model touches price** | A renewing customer charged more than new | Pricing-practice check in code | Regulatory breach |
| 8 | **Guard widened on volume** | Straight-through share rises; audit errors rise later | Audit sample per release | Loss ratio and rework |

---

## 55.9 Economics — where the money is, process by process

*Grade D throughout: the £500m insurer, constructed to teach the comparison.*

| Process | Annual cost in scope | Lever AI moves | Indicative annual benefit at L2–L3 | Confidence |
|---|---:|---|---:|---|
| Servicing | £1.98m touch cost | Expense (first-time-right, guard) | **£0.6–0.9m** | High — volume and rules are known |
| Personal referral desk | ~£0.3m desk + lost conversion | Growth (conversion), Loss (misrepresentation) | **£0.3–1.5m** — wide, because the loss-ratio effect is uncertain | Medium |
| Commercial new business | Underwriter capacity | Growth — **an option until the added business's loss ratio is known** | **£0.1–0.35m margin** per §50.1.3 | Low until the cohort emerges |
| Renewal | Underwriter time + unpriced exposure | **Loss** (rate adequacy) | One point of rate adequacy on a £100m commercial renewal book ≈ **£1m** | Medium — measurable at the next renewal |

> **Reading the table:** the safest money is in servicing; the largest is in renewal rate adequacy and misrepresentation — **both loss-ratio effects**, which is §01's lesson again: a loss-ratio point is worth several expense-ratio points. **Start where the measure is clean; aim where the lever is large.**

---

## 55.10 Consulting lens

| Situation | The move |
|---|---|
| **"Map our processes for AI"** | Start at L0 with the CXO, pick one L1 process with them, and draw its L2 **with the people who do the work** — then ask for the event log to check it |
| **A COO who wants "AI in operations"** | Lead with servicing first-time-right: the cleanest measure and the safest first guard |
| **A CUO** | Lead with renewal change detection: it moves rate adequacy, which is their number |
| **A CMO** | Lead with referral wait and conversion; keep price out of any retention conversation |
| **A vendor's "end-to-end agent"** | Ask it to draw the L2 map with the commit points marked |

### Three ranked options — "we want AI across the front office in twelve months"

| Rank | Option | What it trades |
|---|---|---|
| **1** | **Servicing to L3 for named request types; renewal change detection at L2; commercial intake at L2.** One measure each: first-time-right, exposure captured, submission-to-quote days | No headline agent; three measurable wins, each building the evidence for the next level |
| 2 | **Commercial new business to L3** (straight-through for small risks) | The visible growth story; the slowest to prove, because the loss ratio emerges last |
| 3 | **A front-office agent across all four processes** | ⚠️ One programme, four boundaries, no clean measure — and the cancellation and vulnerability cases arrive in the first week |

---

## 55.11 Defense drills

### Drill 1 — the COO

> ***"Our servicing team already hits its handle-time target. Why would AI help?"***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"Handle time measures the work. Your customers feel the wait and the second contact."** *"Nine minutes a transaction is fine; three to six days in the inbox and one in five needing a second contact is where the cost and the complaints are. That is what the first level changes."* | Moves the conversation from their KPI to the value stream; needs the inbox and rework numbers |
| 2 | *"AI will cut handle time further."* | True and small — and it concedes their framing |
| 3 | *"Competitors are automating servicing."* | ⚠️ Not an argument about their process |

**What loses the room:** selling minutes saved. **Sell the wait and the rework.**

### Drill 2 — the Chief Underwriting Officer

> ***"Straight-through renewal sounds like renewing risks nobody looked at."***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"It renews only what a written list says has not changed — and the comparison that decides 'not changed' is the one your team skips under deadline today."** *"Every renewal gets compared to expiring. Only those with no material change, a clean record and a rate change in guidance go straight through; you own the list."* | Requires the underwriting manager to write and own the criteria |
| 2 | *"The underwriter can still review any of them."* | True; review that never happens is not a control |
| 3 | *"It saves underwriter time."* | ⚠️ Confirms the fear |

### Drill 3 — the Chief Customer Officer

> ***"Can the AI agent handle cancellations? They're our biggest call driver."***

| Rank | Response | Trade-off |
|---|---|---|
| **1 — Strongest** | **"It can take the request and prepare everything; a person confirms — because a cancellation is where rights, refunds and vulnerability meet."** *"We remove the wait and the keying, not the judgement. A cancellation can be the first sign of financial difficulty."* | Smaller saving than full automation; the defensible one |
| 2 | *"Yes, within a guard."* | ⚠️ Possible for some classes, and the first complaint lands on the board |
| 3 | *"No."* | Leaves the call-driver problem unsolved |

---

## Exit checklist — Section 55

- [ ] I can draw the insurance value chain at **L0** and name which processes sit in each box
- [ ] I can explain the four **process levels** (L0–L3) and who each is for
- [ ] I can write a **SIPOC** for any front-office process in five minutes
- [ ] I can compute **lead time, touch time, wait time and process efficiency** and say why the wait usually decides the case
- [ ] I can draw the **quote-to-bind, commercial new business, servicing and renewal** maps at L2 with decision points and who decides
- [ ] I can place AI on each process at **L1–L4** and state the business implication of each level
- [ ] I can say why **clearance** and **cancellation** need special handling
- [ ] I can explain why **renewal is underwriting again**, and the trap of renewing on last year's schedule
- [ ] I can state the **UK pricing-practices constraint** on any retention model
- [ ] I can survive the COO, CUO and CCO drills with three ranked answers each

---

## 55.12 Source ledger

| # | Claim | Grade | Basis |
|---|---|:-:|---|
| 1 | The four process levels, SIPOC and the value-stream measures | **B** — standard process-improvement practice | Common to lean and business-process management texts; adapted to insurance here |
| 2 | Process efficiency below 10% is normal in insurance processes | **⚠️ D — argued from the constructed maps** | Consistent with the waits drawn; measure it with an event log before quoting |
| 3 | The value-stream tables (referral share, lead times, touch times, 400,000 servicing transactions, 9 minutes, £0.55 a minute, 80% first-time-right) | **⚠️ D — illustrative** | Every input chosen; the comparison is the lesson |
| 4 | UK general-insurance pricing-practices rules in force since January 2022 stop renewal prices exceeding the equivalent new-business price | **B** | As [§19.2](./19-regulatory-requirements-by-region.md#192-united-kingdom); regulator text not read here |
| 5 | Clearance and market practice on competing broker submissions | **B** — standard commercial practice | Varies by market; check the firm's own rules |
| 6 | The four-level ladder (assist, augment, automate within a guard, orchestrate) | **⚠️ D — argued construction** | Aligned to the reversibility ladder of §22.5 |
| 7 | The benefit ranges in §55.9 | **⚠️ D — illustrative** | Derived from the constructed tables |
| 8 | UK controls on the maps: claims-history (CUE) and sanctions checks, product information and cooling-off, Motor Insurance Database, subjectivities and contract certainty | **B** | [Insurer privacy notice](https://www.hastingsdirect.com/legal/privacy-notice/); [FCA ICOBS 6](https://handbook.fca.org.uk/handbook/icobs6); [Lloyd's contract certainty](https://www.lloyds.com/market-resources/requirements-and-standards/lloyds-requirements-of-the-council/operating-at-lloyds/performance-management/mr-contracts-certainty). Where screening sits varies by insurer |

---

## 55.13 Further reading

| Where | What it adds |
|---|---|
| [Section 05](./05-process-decision-intelligence.md) | Process mining — how to check a drawn map against the log |
| [Section 46](./46-choosing-the-pattern.md) | The pattern for each step |
| [Section 50](./50-specialty-submission-to-quote-end-to-end.md) | The commercial new-business product in full |
| [Section 34](./34-conversational-voice-cx-ai.md) | The conversational layer for servicing and quote-and-buy |
| [Section 56](./56-process-atlas-loss-to-ledger.md) | The same atlas, from loss to ledger |
| [Section 57](./57-best-practice-simple-to-advanced.md) | The four levels applied to each AI capability, as of November 2026 |

---

→ Next: **[Section 56 — The Process Atlas II](./56-process-atlas-loss-to-ledger.md)** — from loss to ledger
← Back to **[Learning Guide home](./README.md)**
