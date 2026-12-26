# Section 53 — Reinsurance and AI: The Contract, the Market, and Where a Model Belongs

**The reinsurance section · Fifty-third in the [build order](./README.md#build-order) · The only line of the business where the customer is another insurer, the contract is bespoke, and the data arrives as a bordereau**

> **Every section so far has treated reinsurance as a footnote to something else: the vocabulary in [§01.5](./01-insurance-economics.md#15-reinsurance--the-vocabulary-that-makes-the-ai-risk-argument-credible), a row in the data model, six lines in the atlas.** A CXO who owns a reinsurance programme — a CFO buying cover, a Head of Reinsurance placing it, a Chief Risk Officer holding the capital view, or a treaty underwriter at a reinsurer — asks questions none of those answers. **This section is the reinsurance primer an AI leader needs, the use cases it supports, and the line each one must not cross.**
>
> **The T-shape stopping condition:** deep enough that you can **say which chair the client sits in, read a treaty as a data structure, place any reinsurance use case on the pattern catalogue and the autonomy ladder, and name what reported deployments do and do not show** — without sounding like someone who learned the vocabulary last week. Too deep when you are structuring a catastrophe-bond trigger, choosing a retrocession panel, or tuning a catastrophe model's vulnerability curves.

**The measured gap this closes.** Against the fifty-two sections before it:

| Term | Files that contain it, before this section |
|---|---:|
| `reinsurance` | 12 — one substantive (§01.5), the rest passing |
| `treaty` | 8 — four of them only as atlas rows or data-model entries |
| `facultative` | 3 |
| `cedant` | 2 |
| `retrocession` · `quota share` · `excess of loss` · `catastrophe model` · `cat bond` | **1 each** |
| `reinsurance broker` · `recoverable` as a *reinsurance* concept · a worked layer recovery | **0** |
| A section on reinsurance AI | **none** (the knowledge-base crosswalk in [`asset-index.md`](./asset-index.md) marked folder 09 a gap; [PS24 and PS25](./problem-statements.md) were answered only partly) |

**What existed:** one vocabulary table and an aggregation diagram (§01.5), six atlas rows (R1–R6 in [§52](./52-the-use-case-atlas.md)), a party row for the reinsurer ([§47.2](./47-the-insurance-data-model.md)), the GRLC standard in one paragraph ([§48.5](./48-ontology-knowledge-graphs-and-data-standards.md#485-the-standards--a-map-and-where-each-sits)), and the UC5 bordereaux workbench ([§50.6](./50-specialty-submission-to-quote-end-to-end.md#506-what-this-repository-already-builds--uc4-and-uc5-read-as-a-reference-implementation)). **What did not exist:** the contract as data, the two chairs, the accumulation question, the evidence from reinsurers and brokers, or the reason the market's soft turn changes an AI business case.

> **Read §01.5 first if the vocabulary is rusty.** This section assumes it and goes one level down: the *clauses* that decide who pays, because those are where a model can cost millions.

---

## Visual overview — two chairs, one contract, and where a model belongs

```mermaid
flowchart LR
    subgraph CED["THE CEDANT (insurer buying cover)"]
        C1["Exposure data<br/>and loss history"] --> C2["Placement pack"]
        C6["Claim file"] --> C7["Notice and<br/>recovery claim"]
    end
    C2 --> BR["BROKER<br/>market, terms,<br/>negotiation"]
    BR --> R1["Reinsurer<br/>treaty submission"]
    subgraph REI["THE REINSURER (insurer selling cover)"]
        R1 --> R2["Technical price<br/>and accumulation"]
        R2 --> R3{"Write, at what<br/>line and price?"}
        R3 --> R4["Treaty on risk"]
        R4 --> R5["Bordereaux<br/>and reporting"]
        R5 --> R6["Claims and<br/>settlement"]
    end
    R4 -.contract terms.-> C7
    C7 --> R6
    R4 --> RET["Retrocession"]

    style C2 fill:#7c2d12,color:#fff
    style R1 fill:#7c2d12,color:#fff
    style R2 fill:#14532d,color:#fff
    style R3 fill:#1e3a5f,color:#fff,stroke-width:2px
    style R4 fill:#14532d,color:#fff
    style C7 fill:#7c2d12,color:#fff
    style R6 fill:#0f172a,color:#fff,stroke-width:2px
```

> **Colour key.** Orange = a model reads and drafts. Green = code computes (price, limit, accumulation, reinstatement). Blue and black = a named person decides: *write*, *settle*.
>
> ***Reinsurance is the line where the arithmetic is written in a contract, so the model's job is to read the contract and the data, and code's job is to apply the clause. A model that "interprets" a clause and a model that "calculates" a recovery are the two ways to lose real money here.***

---

## 53.1 Which chair is the client in?

*The first question, and the one most pitches skip. The same word — "reinsurance" — names two different businesses with different data, different incentives and different AI cases.*

| | **The cedant** (insurer buying) | **The reinsurer** (insurer selling) |
|---|---|---|
| **The job** | Buy protection that keeps capital efficient and earnings stable; get paid when a loss lands | Select and price risks that other insurers cede; hold the accumulation; pay valid claims |
| **Who is the CXO** | CFO, CRO, Head of Reinsurance, Chief Actuary | Chief Underwriting Officer, Chief Actuary, Chief Risk Officer, Head of Claims |
| **Data they have** | Their own exposures, losses and claim files, in their own systems | A cedant's submission and bordereaux — **someone else's data, in someone else's format** |
| **The scarce thing** | Credible data and a good placement | Capacity and **accumulation** — how much is exposed to the same event |
| **Where AI lands first** | Placement pack, recoveries, wording review, data quality | Submission triage, technical pricing support, accumulation, bordereau reconciliation |
| **The trap** | Treating the reinsurer's pricing as a function of effort rather than data credibility | Treating a cedant's bordereau as clean |
| **Atlas rows** | R1, R2, R6 | R3, R4, R5 |

**Three rules for the conversation.**

1. **Ask which chair before anything else.** "We want AI in reinsurance" from a cedant's CFO and from a reinsurer's CUO are different briefs.
2. **The broker is a third party with its own AI programme** ([§53.6](#536-what-reinsurers-and-brokers-have-reported--and-what-the-figures-do-not-say)). A cedant's pack often reaches the reinsurer *through* a broker's tools; a pilot that ignores that is solving half the pipe.
3. **The same data crosses the boundary twice**: once at placement (cedant → broker → reinsurer) and again, monthly, as bordereaux. Quality problems introduced in one reappear in the other.

---

## 53.2 The contract is the data structure

*A treaty is not a paragraph of legal prose to a pipeline. It is a small set of parameters and a larger set of clauses that decide how the parameters apply. An AI product that does not hold the parameters separately from the prose will compute recoveries from a summary of a clause.*

### 53.2.1 The shapes of cover

| Shape | How it shares loss | Typical use | What the data pipeline needs |
|---|---|---|---|
| **Quota share** (proportional) | Reinsurer takes a fixed share of every premium and loss | Capital relief, new lines | Per-risk premium and loss, cession percentage, commission |
| **Surplus** (proportional) | Share varies with the sum insured above a retention (the "line") | Property with widely varying sums insured | Sum insured per risk, the table of lines |
| **Per-risk excess of loss** | Pays above a retention on any one risk | Large single risks | Loss per risk, definition of "risk" |
| **Catastrophe excess of loss** | Pays above a retention for losses from one *event*, over a defined period | Windstorm, earthquake, flood | **Event definition and aggregation** |
| **Stop loss / aggregate** | Pays when a period's loss ratio exceeds a level | Earnings protection | Period results, the loss-ratio definition |
| **Facultative** | One risk, individually negotiated | Very large or unusual risks | The risk's full submission |

### 53.2.2 The parameters and the clauses

| Parameter | Meaning | The clause that decides how it applies |
|---|---|---|
| **Retention** (attachment) | What the cedant keeps | Whether it is per risk, per event, or annual aggregate |
| **Limit** | The most the layer pays | Whether one limit or reinstated |
| **Reinstatement** | The limit restored after a loss, often for an additional premium | Paid or free; pro rata to amount, to time, or both |
| **Rate on line** | Premium ÷ limit | — (pricing signal; falls in a soft market) |
| **Subject premium / subject loss** | What the treaty applies to | The definition of the business covered |
| **Basis** | *Losses occurring* during the period or *risks attaching* during it | Which policies' losses are in the treaty at all |
| **Event definition** | What counts as one occurrence | The **hours clause** (for example, a loss period of a fixed number of hours) and who chooses when it starts |
| **Ultimate net loss** | The loss the treaty measures | What is netted in (expenses, recoveries, other reinsurance) |
| **Exclusions** | What is outside | Named perils, territories, and — increasingly — wording on emerging exposures |
| **Notice and claims cooperation** | When and how the reinsurer must be told | Late notice can prejudice recovery |

> **Hours clause, typically.** A catastrophe treaty often defines an event as all losses from one cause within a fixed period of consecutive hours, with the cedant choosing when the period begins. Wordings differ; **the treaty governs, and this guide gives the shape, not the text.**

### 53.2.3 A layer recovery, worked

*Grade D — constructed to teach the arithmetic.*

A property catastrophe layer: **£50m excess of £25m**, premium **£4.0m** (rate on line 8.0%), **one reinstatement at 100% additional premium, pro rata to amount.**

| Step | Figure |
|---|---:|
| Losses from the windstorm inside the chosen event window | **£61m** |
| Retention | £25m |
| **Recovery** = min(61 − 25, 50) | **£36m** |
| Reinstatement premium = 36 ÷ 50 × £4.0m × 100% | **£2.88m** |
| **Net cost of the event to the cedant** = retention + reinstatement premium | **£27.88m** |

Two things in the table are **computed, not judged**: the recovery and the reinstatement premium. A language model may *read* the layer terms out of the wording into this structure; **it may not do the arithmetic, and it may not choose the window.** §54.1 shows why the second sentence is worth millions.

---

## 53.3 The data model — the reinsurance layer on top of §47

*[§47](./47-the-insurance-data-model.md) models the primary insurer's world. Reinsurance adds a layer that references it and a second party relationship. Draw it before you build anything.*

| Entity | Holds | Key relationships | Where a model errs |
|---|---|---|---|
| **Programme** | The cedant's whole reinsurance structure for a period | Has many treaties | Treating a layer as the programme |
| **Treaty / section / layer** | The parameters in §53.2.2, with a version | Belongs to a programme; subject business defined by product, class, territory | Reading a superseded endorsement |
| **Reinstatement** | Terms and the state of the layer after each loss | Belongs to a layer | Applying a reinstatement to the wrong layer |
| **Cession** | The allocation of a risk or premium to a treaty | Policy ↔ treaty | Mapping a policy to the wrong class |
| **Event** | A defined occurrence, with window and cause | Groups claims across policies | Choosing the event by what is convenient |
| **Bordereau** (premium, risk, claims) | Row-level data a cedant reports | Cession ↔ policy ↔ claim | Silent column-mapping drift |
| **Recoverable** | The amount due from a reinsurer on a claim or event | Claim ↔ event ↔ layer | Computing it from a summary |
| **Account** | Reinsurance accounting: premiums, commissions, losses, balances, collateral | Treaty ↔ counterparty | Treating a timing difference as an error |
| **Counterparty** | The reinsurer, its rating and collateral | Layer ↔ share | Stale credit information |

**Standards at the boundary.** [ACORD GRLC](./48-ontology-knowledge-graphs-and-data-standards.md#485-the-standards--a-map-and-where-each-sits) covers placing (ePlacing and the Unified Placing Standard), contract, risk and pre-accounting (CRP) and the electronic billing and claims messages (EBOT, ECOT), with a JSON-based second generation; Lloyd's coverholder reporting standards cover the bordereaux that flow up from delegated authority. **The rule from §48 holds: adopt the standard at the boundary, map it once into your canonical model, and keep your own overlay apart.** The standard teaches the shape of a message; it does not tell you what your treaty means.

---

## 53.4 Use cases, by chair — pattern, rung and what stays deterministic

*Every row is a use of the [pattern catalogue](./46-choosing-the-pattern.md#464-the-pattern-catalogue) and the [reversibility ladder](./22-agentic-ai-product-management.md#the-reversibility-ladder-for-agent-actions). The right-hand column is the one to read first.*

### The cedant's chair

| # | Use case | Pattern chain | Highest rung | What stays deterministic | Lever |
|---|---|---|:-:|---|---|
| C1 | **Placement pack assembly** — exposure, loss history, narrative | DocAI > Rules > GenAI | 3 | Every figure comes from the system of record; the narrative cites it | Expense |
| C2 | **Exposure data enrichment** — geocoding, construction and occupancy | DocAI > Rules > Graph | 4 | Geocode and valuation checks; the cedant signs the data | Loss |
| C3 | **Wording review** — compare renewal to expiring, flag changes | RAG > GenAI | 2 | The clause text and version; legal signs the reading | Control |
| C4 | **Recovery identification** — which claims touch which layer | Rules > DocAI | 3 | The recoverable is **code**; the notice is sent by a person | Loss |
| C5 | **Programme analysis** — structure options and cost | Optimisation > Rules | 3 | Constraints are the treaty terms; the objective is chosen by the CFO | Control |
| C6 | **Reinsurance accounting reconciliation** | Rules > Anomaly | 3 | Ledgers are the record; the model proposes matches | Expense |

### The reinsurer's chair

| # | Use case | Pattern chain | Highest rung | What stays deterministic | Lever |
|---|---|---|:-:|---|---|
| U1 | **Treaty submission triage** — extraction, completeness, appetite | DocAI > Rules > RAG | 3 | Appetite and authority limits; the underwriter writes the line | Growth |
| U2 | **Technical pricing support** — exposure-rated and experience-rated inputs | ML > Rules | 2 | The rating model is validated; the price is the underwriter's | Loss |
| U3 | **Accumulation monitoring** — exposure by zone and peril, limits | Graph or geospatial > Rules | 2 | **Accumulation limits are code**; breach triggers a human | Loss |
| U4 | **Catastrophe model refresh and interpretation** | ML > Rules | 2 | The model output is a *model risk*; see [§53.5](#535-accumulation-and-catastrophe-modelling--what-ai-changes-and-what-it-must-not) | Loss |
| U5 | **Bordereau reconciliation and breach detection** | DocAI mapping > Rules | 2 | **Every row-level judgement is code**; a human confirms the column map (UC5) | Control |
| U6 | **Claims and recoveries handling** — notice, reserve, large-loss | RAG > Rules | 3 | The settlement is a person's; the calculation is code | Loss |
| U7 | **Counterparty and collateral monitoring** | Rules > Anomaly | 2 | Ratings and limits come from the source | Control |

> **Three of these are already in the repository.** U5 is UC5, the bordereaux workbench; C4's deterministic core is what UC5's rules agents do with row-level data; and the guardrail design in [§50.6](./50-specialty-submission-to-quote-end-to-end.md#506-what-this-repository-already-builds--uc4-and-uc5-read-as-a-reference-implementation) applies unchanged. **The reinsurer's chair is where UC5 is most obviously a product rather than a demo.**

---

## 53.5 Accumulation and catastrophe modelling — what AI changes, and what it must not

**What is accumulation?** The total exposure a portfolio carries to one event — one storm, one quake, one flood footprint. [§01.5](./01-insurance-economics.md#15-reinsurance--the-vocabulary-that-makes-the-ai-risk-argument-credible) uses it as the analogy for systemic AI risk. **In property, it is computed from the exposure data and a catastrophe model, and it is the number that decides how much a reinsurer will write and how much a cedant must buy.**

### What reported AI use looks like here

Catastrophe-model vendors and reinsurers describe AI as speeding the *refresh* of models, extending them to perils with thin history (severe convective storm, wildfire, flood), and enlarging the event sets they can simulate. One independent modeller argues that a model two years old is at risk of falling behind the climate it is meant to describe; Swiss Re has reported using AI-enhanced flood data to build a 50,000-year probabilistic flood event set. **All of this is vendor- or reinsurer-reported (grade B/C); none is independently validated in a source this guide could read.**

### Where it helps, and where the boundary sits

| AI can | AI must not |
|---|---|
| Clean and geocode exposure data at scale, and flag implausible values | Decide an accumulation limit |
| Accelerate a model refresh or build surrogates for faster what-if runs | Replace the validated model without a model-risk process |
| Read loss reports after an event to speed the first estimate | Be the source of the *booked* loss estimate |
| Extract treaty terms into the structured form for the accumulation engine | Interpret an ambiguous clause alone |

> **A refreshed model is a new model.** The moment an AI-assisted refresh changes the numbers that set a reinsurer's capital, it is a [Tier 1 model](./36-model-risk-management.md#365-tiering-by-materiality) in the second line's terms, with independent validation, not an upgrade. And the guide's earlier warning applies: a catastrophe model embeds a stationarity assumption ([§39](./39-emerging-tech-and-sustainability.md)); making it faster does not make it less stationary.

---

## 53.6 What reinsurers and brokers have reported — and what the figures do not say

*Same method as [§49](./49-what-insurers-have-actually-deployed.md): the claim, its grade, and the sentence the figure does not support. Everything below is trade-press or company-reported (B or C); none could be read at the primary source from this environment.*

| Who | What is reported | Grade | What the figure does not tell you |
|---|---|:-:|---|
| **Munich Re** | AI underwriting tools producing straight-through-processing uplifts of 30–35% in some life and health deployments; a generative-AI co-pilot for client solutions; AI built into reinsurance pricing | B | Uplift of *what* base; whether the added straight-through share has the same claims experience; nothing on treaty (non-life) underwriting |
| **Munich Re — aiSure** | A product that insures the performance of AI systems against non-malicious failure, reinsured by Munich Re; a February 2026 partnership with Mosaic offers initial limits up to 15m for AI developers | B | The loss experience; how performance is defined and measured — the **evaluation problem of §04 as an underwriting problem** |
| **Swiss Re** | *Life Guide Scout*, a generative-AI underwriting assistant over its life underwriting manual (April 2024, on a hosted OpenAI service); AI-enhanced flood data for a 50,000-year event set (early 2026); a claims tool reported by one aggregator only | B / C | No accuracy, override or time-saved figure for the assistant; no validation of the flood set |
| **SCOR** | An AI-driven terrorism underwriting tool close to going live, with limits and frameworks "as for any employee"; **augmented AI underwriting for property catastrophe planned from 1 January 2027** to optimise capital deployment; warnings about governance and liability | B | Nothing on performance. The useful fact is the **sequencing**: a narrow, rules-friendly line first, the large-capital line next, with an announced date |
| **Aon — Broker Copilot** | A platform that structures submission data across quoted and declined placements to give live pricing, appetite and sentiment intelligence | B (vendor-authored) | Whose data it is, and what a reinsurer may learn from a cedant's declined placements — a **rights question** ([§23](./23-data-product-management.md)), not a feature |
| **Guy Carpenter** | A programme of AI-driven process re-engineering across its reinsurance operations | C | No product or outcome named |
| **A delegated-authority example** | One insurer reportedly saw a 75% failure rate on bordereau automation when ambition outpaced the readiness of systems and data | C (single trade article) | The base case, the definition of failure — but it is the **right shape of failure** and consistent with the whole section |

> **The pattern across the table is §49 finding 1 again.** Reinsurers report narrow starts, human decisions, and process gains; none discloses a signed claims or loss-ratio delta against a holdout. **The most informative single fact in the table is SCOR's sequencing: terrorism first, property catastrophe next, with a date** — the same ladder the guide teaches, run by a practitioner.

> **And one that matters to this guide specifically.** Munich Re's aiSure shows that **AI performance is now an insurable exposure with a reinsurer behind it** — which means the evaluation instruments of [§04](./04-ai-evaluation-quality-assurance.md) (gold set, scorecard, drift) are also what an underwriter of AI risk would ask for. [§08](./08-frontier-future-agenda.md) takes the exposure side; this section is where the capacity comes from.

---

## 53.7 The market's state changes the case

*Grade B throughout: the figures are reported by the brokers and the trade press that cover the renewals.*

Property catastrophe reinsurance has been in a **soft market**: the Guy Carpenter global property-catastrophe rate-on-line index is reported down 12% at 1 January 2026 and 16% at mid-year, the steepest annual fall in about 25 years; Florida property catastrophe rates are reported 15–20% lower at 1 June; record capital and benign catastrophe losses are cited; and catastrophe bond limit outstanding is reported above $61bn in the first half of 2026.

**What that changes for an AI business case:**

| Situation | Consequence |
|---|---|
| **Cedants have leverage** | A cedant's data quality still matters, but the price of poor data is paid in terms and appetite more than in rate. A case that sells "better data lowers your rate" is weakest exactly now |
| **Reinsurers compete on appetite and speed** | Reinsurers value triage and accumulation tools that let them write more at the same discipline; the pressure is on line size and terms |
| **Capacity is cheap, so discipline is the product** | In a soft market, the reinsurer's risk is writing too much at falling prices — AI that supports *accumulation control* is worth more than AI that supports *volume* |
| **The cycle turns** | §01.8's point holds: the same technology pitch changes with the cycle. The case must survive a hard market, when data credibility is scarce and a pack's quality moves price |

> **A rule worth carrying:** *in a soft reinsurance market, sell control; in a hard one, sell credibility.* A reinsurance AI case that depends on the market staying soft, or hard, is a market bet and should be priced as one.

---

## 53.8 Regulation, counterparties, and the reference data that goes stale

**What applies.** Reinsurance is a business-to-business line, and most customer-facing AI obligations do not attach. What does attach is the **cedant's capital credit** (which depends on the reinsurer's security and the contract's validity), **outsourcing and resilience** rules for vendors, **data protection** for any personal data inside a bordereau or claim file, and **sanctions** compliance on the counterparties. **EU AI Act classification** is a decision, not an assumption: reinsurance is not a listed high-risk use as such, but a system that touches life and health risk assessment and pricing for natural persons can be inside Annex III ([§19.6.1](./19-regulatory-requirements-by-region.md#1961-the-eu-ai-act--the-reference-regime-for-a-multi-region-product)) — and a system may never determine its own regulatory status.

### The lesson from the repository's own sanctions check

UC5 screens insured names against a sanctions list and (as first built) **refused a list older than a set age** ([§50.6](./50-specialty-submission-to-quote-end-to-end.md#506-what-this-repository-already-builds--uc4-and-uc5-read-as-a-reference-implementation)). That design is right, and a 2026 development shows why it is not sufficient.

**Reported (grade B, UK government guidance and legal-trade summaries; the government site could not be read from this environment):** with effect from **28 January 2026** the UK moved to a **single list of sanctions designations**, the UK Sanctions List published by the Foreign, Commonwealth and Development Office; the OFSI Consolidated List of Asset Freeze Targets is **no longer being updated**; new designations after that date do **not** receive an OFSI Group ID and carry a UK Sanctions List unique ID instead; and the list is published at static URLs in several formats, including CSV.

**What the repository did about it (3 October 2026).** UC5 now reads the UK Sanctions List and applies **two separate tests**: *freshness* (measured from when the copy was **fetched**, not from the newest entry in the file — a list with no recent designation is not a stale list) and *source of record* (the fetch record must name the authority's URL and the file must carry the UK Sanctions List's own columns). The refusal logic is proven on small fixtures, including the case that matters — **a recent copy from the retired OFSI source is refused** — so it does not depend on the network. Agent 7 now reports the UK Sanctions List unique ID and, for older entries, the OFSI Group ID as well. **Caveat:** the live file's exact layout was taken from search-surfaced descriptions, not read; CI's fetch-and-load gate is the check that settles it.

> **The general lesson, which is the reason this paragraph is in a reinsurance section:** *a freshness check protects against a stale copy of a live list. It does not protect against a list that has been retired.* A screening control needs **two** tests — "is my copy recent?" and "is this still the list the regulator publishes?" — and the second is a **change-management duty on the data owner**, not a number in a script. In reinsurance, where screening is run on names and counterparties that arrive from other parties' bordereaux, a control that quietly checks a retired source "passes" on every file.

---

## 53.9 The boundary applied to reinsurance

> ***A model may read the contract, the data and the claim, and draft what it found. Code applies the clause and computes the recoverable. A named person places, writes, settles and commutes.***

| The system may | Only code may | Only a named person may |
|---|---|---|
| Read a wording into structured parameters, with the source clause cited | Apply the layer terms, hours clause, reinstatement and share to compute a recovery | **Choose the event window** for a recovery claim · accept a recovery from a reinsurer · dispute one |
| Draft the placement narrative and the notice | Enforce accumulation limits, authority and treaty capacity | **Place** a programme · **write** a treaty line · **sign** a share |
| Propose a column map for a bordereau | Check every row against the binder or treaty and screen counterparties | Confirm the map · decide a commutation · agree a settlement |
| Surface a likely coverage conflict | Block a notice that is late against the clause | Decide whether to give notice on an ambiguous loss |

**The sentence that sets the policy:** ***Never let a model choose between two readings of a clause when the choice changes who pays.*** It can present both readings with citations; the choice is a lawyer's and the decision to claim is the Head of Reinsurance's.

---

## 53.10 Metrics

| Metric | Why it counts | Watch for |
|---|---|---|
| **Recovery accuracy** — computed vs agreed, by event | The number that decides the case | Averaging over small events; the large one is the one that matters |
| **Late-notice incidents** | A prejudiced recovery is real money | A reduced rate hiding one expensive incident |
| **Bordereau first-pass acceptance** and **time to reconcile** | Cedant-side and reinsurer-side quality | Acceptance rising because checks were loosened |
| **Accumulation breach detection time** | Earlier is the point | Counting alerts, not true breaches |
| **Override rate with review time** | [§03](./03-trust-adoption-fear-barrier.md) — oversight evidence | Eight-second approvals |
| **Triage precision at the underwriter's capacity** | Matters more than AUC | Ranking mistaken for declining |
| **Cost per reconciled bordereau; per recovery claim** | [§10.3.2](./10-ai-economics-value-realisation.md#1032-value-per-ai-assisted-transaction--the-unit-that-survives-a-change-of-model) | Ignoring review time |
| **Reference-data currency and source-of-record check** | §53.8 | A freshness check with no source check |

---

## 53.11 Failure modes

| # | Failure | Shows up as | Detection | Cost |
|---|---|---|---|---|
| 1 | **Model reads a superseded endorsement** | Recovery computed on old terms | Version check against the contract record | Disputed recovery |
| 2 | **Event window chosen by a model, or by default** | Recovery lower than the clause allows | Compare against the maximum allowed window computed by code | [§54.1](./54-reinsurance-end-to-end.md#541-why--the-value-case-and-the-number-it-omits): millions |
| 3 | **Bordereau column drift** | A "premium" column that is now net of commission | Mapping tests; reconciliation to the ledger | Misreported cessions |
| 4 | **Geocode and valuation error in exposure** | Accumulation understated | Spot checks; a known-location control file | Over-writing in a zone |
| 5 | **Aggregation error** | Losses split into two events or merged into one | Deterministic aggregation with an independent re-run | Wrong layer hit |
| 6 | **Late notice** | Prejudiced recovery | Notice clock in code | Lost recovery |
| 7 | **A refreshed cat model treated as an upgrade** | Capital moves without validation | Model inventory change control | Capital and regulatory exposure |
| 8 | **Cedant data quality assumed** | A reinsurer prices on a clean-looking bordereau | Plausibility rules and a negative-control file | Mispriced treaty |
| 9 | **Retired reference list screened as current** | Clean sanctions report | Source-of-record test | Compliance breach |
| 10 | **Counterparty data stale** | Credit risk unobserved | Source dates on every field | Uncollectable recoverable |
| 11 | **Broker platform leakage** | A cedant's declined placements inform a competitor | Contract and access review | Commercial harm |
| 12 | **Training on historical recoveries** | The model learns the settled outcome of past disputes, not the clause | See [§50.5.2](./50-specialty-submission-to-quote-end-to-end.md#5052-the-gold-set-and-the-trap) | Confident, wrong |

---

## 53.12 Consulting lens

**Open with the chair, then the contract, then the number.**

| Situation | The move |
|---|---|
| **A CFO: "can AI reduce our reinsurance cost?"** | *"Which of three things: the price, the structure, or what we recover? AI helps recovery and data most reliably; price least — and in a soft market the price is falling anyway."* |
| **A Head of Reinsurance** | Lead with **recoveries and notice**: the one place a computed number beats judgement and a missed one costs most |
| **A reinsurer's CUO** | Lead with **accumulation control**, not volume. Offer triage as the way to get to the harder risks sooner |
| **A broker** | Ask whose data the platform learns from and what the cedant keeps |
| **A vendor offering "treaty AI"** | Ask: does the system compute a recovery from the parameters, or from a summary of the clause? Who chooses the event window? What happens on an ambiguous clause? |
| **A CRO** | Frame AI exposure as an **aggregation problem with an undefined event** ([§01.5](./01-insurance-economics.md#15-reinsurance--the-vocabulary-that-makes-the-ai-risk-argument-credible)) and show where §08 and aiSure meet it |

### Three ranked options — a cedant wants "AI across our reinsurance function" in nine months

| Rank | Option | What it trades |
|---|---|---|
| **1** | **Recoveries first:** deterministic recoverable calculation from structured treaty parameters, extraction of those parameters with citation and human confirmation, then the placement pack on the same data. Build the notice clock and the event-window computation in code | Less glamorous than a placement assistant; produces the number a CFO can audit, and the data every later step reuses |
| 2 | **Placement pack and wording review** with the narrative drafted by a model and every figure from the system of record | Visible and fast; the benefit is time, which §10 treats as an option, and in a soft market the price effect is weak |
| 3 | **An agent over the whole function** | ⚠️ A single assistant that reads wordings, computes recoveries and drafts notices will, in its first month, be asked to choose between two readings of a clause |

---

## 53.13 Defense drills

### Drill 1 — the CFO

> ***"We spend £20m a year on reinsurance. If AI is so good, why can't it get us a better price?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"Price is set by the market and the cycle; what we control is data credibility and what we recover."** *"Cat rates are down double digits at the moment whatever we do. The money AI can reliably touch is on the recovery side and on the quality of the data we hand over — and I can put a number on the recovery side."* | Concedes the headline; moves to the lever that is measurable |
| 2 | *"Better data lowers rate."* | ⚠️ Plausible in a hard market, hard to evidence now, and a CFO will ask for the study |
| 3 | *"AI can run more structures."* | True of optimisation; the objective is still yours |

**What loses the room:** promising price. **Reinsurance price is a market outcome; recovery is an operations outcome.**

### Drill 2 — the Head of Reinsurance

> ***"You want a model to read our treaties and work out what we're owed. And if it gets the clause wrong?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"It reads the parameters out, shows the clause beside each one, and code does the arithmetic — and you confirm the parameters once per treaty."** *"The model never chooses between two readings. Where the clause is ambiguous it flags both and you decide. The recovery is computed, not generated."* | Slower start (confirmation per treaty); the only design that survives a reinsurer's dispute |
| 2 | *"We validate it against past claims."* | Necessary and not sufficient — past recoveries encode past disputes ([§50.5.2](./50-specialty-submission-to-quote-end-to-end.md#5052-the-gold-set-and-the-trap)) |
| 3 | *"Accuracy is 95%."* | ⚠️ A 95% on clauses means one in twenty recoveries wrong, and the large events are the ones that count |

**What loses the room:** "the model interprets the wording." **The model reads; the lawyer interprets; the code calculates.**

### Drill 3 — the reinsurer's Chief Risk Officer

> ***"Our AI refreshes the cat model monthly now. Why should I treat that as a model change?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"Because it moves your capital number, and the second line validates what moves capital."** *"Faster refresh is the benefit. The cost is that each refresh is a candidate new model with its own validation, drift tests and sign-off — and we should decide which changes are minor by rule, not by who ran it."* | Slows the refresh cadence to the validation cadence |
| 2 | *"It's the same model with new data."* | ⚠️ That is exactly what a validator will say it is not, if the output changes |
| 3 | *"The vendor validates it."* | Third-party model risk is still yours ([§36.4](./36-model-risk-management.md#364-the-model-inventory-and-why-genai-breaks-it)) |

**What loses the room:** treating speed as validity.

---

## Exit checklist — Section 53

- [ ] I can say **which chair** a client is in and name a different first use case for each
- [ ] I can read a **treaty as parameters and clauses**, and say which are computed and which are judged
- [ ] I can work a **layer recovery and a reinstatement premium** by hand
- [ ] I can explain the **hours clause** and why the choice of window is a computation, not a judgement
- [ ] I can place each use case in §53.4 on the **pattern catalogue and the ladder**, and name what stays deterministic
- [ ] I can say why **a refreshed catastrophe model is a new model**
- [ ] I can state what **reinsurers and brokers have reported**, and what none of it shows
- [ ] I can explain why a **soft market weakens the "better data lowers your rate" case**
- [ ] I can explain the difference between **a stale list and a retired list**, and the second test a control needs
- [ ] I can state the **boundary** for reinsurance in one sentence
- [ ] I can survive the CFO, Head of Reinsurance and Chief Risk Officer drills with three ranked answers each

---

## 53.14 Source ledger

| # | Claim | Grade | Basis |
|---|---|:-:|---|
| 1 | The reinsurance vocabulary, shapes of cover and the parameters in §53.2 | **B** — standard market practice | Common to reinsurance texts; wording varies by treaty and the treaty governs |
| 2 | The £50m xs £25m layer, £4.0m premium, £61m event, one 100% reinstatement | **⚠️ D — illustrative** | Arithmetic exact; every input chosen |
| 3 | The hours-clause description, and that the cedant typically chooses when the period begins | **B** | Common market form; **the treaty governs** |
| 4 | Munich Re: straight-through uplifts of 30–35% in some life and health deployments; a generative-AI co-pilot; AI in reinsurance pricing | **B** | Insurance Business trade coverage of a Munich Re technology radar; Munich Re pages **not read** |
| 5 | Munich Re aiSure; the February 2026 Mosaic partnership with initial limits up to 15m | **B** | Several trade outlets; company pages **not read** |
| 6 | Swiss Re Life Guide Scout (April 2024); AI-enhanced flood data for a 50,000-year event set (early 2026) | **B / C** | Microsoft customer news and trade coverage; the flood-set claim is a single secondary source |
| 7 | SCOR: AI terrorism underwriting tool close to going live; AI-augmented property catastrophe underwriting from 1 January 2027 | **B** | Reinsurance News and Insurance Day summaries; company materials **not read** |
| 8 | Aon Broker Copilot (June 2025) | **B** (vendor-authored) | Company press release and trade coverage |
| 9 | Guy Carpenter AI process re-engineering | **C** | A job-board and sitemap-level mention; no product named |
| 10 | Catastrophe-model vendors and modellers describe AI as speeding refresh and widening event sets; a model two years old risks falling behind | **B / C** | Verisk, Moody's, Karen Clark & Company and trade summaries; **vendor- or modeller-reported** |
| 11 | Guy Carpenter property-catastrophe ROL index: −12% at 1 Jan 2026, −16% at mid-year; Florida −15% to −20% at 1 June; cat bond limit outstanding above $61bn in H1 2026 | **B** | Several trade outlets summarising the brokers' reports |
| 12 | A 75% failure rate on bordereau automation at one insurer; bordereaux passing through four or five systems | **C** | A single trade article; the definition of failure is not given |
| 13 | UK single sanctions list from 28 January 2026; the OFSI Consolidated List no longer updated; no new OFSI Group IDs; static URLs including CSV | **B** | Search-surfaced summaries of UK government guidance and a legal-trade summary; **`gov.uk` blocked in this environment, not read** |
| 14 | Annex III treatment of reinsurance systems depends on use | **B** | As [§19.6.1](./19-regulatory-requirements-by-region.md#1961-the-eu-ai-act--the-reference-regime-for-a-multi-region-product) |
| 15 | UC5 behaviour: row-level checks are code; findings carry cell coordinates; the loader's two tests (freshness from the fetch, source of record) and their fixtures | **Verified — repo** | `lib/bordereaux-workbench/`, `scripts/fetch-uk-sanctions-list.ts` and the repository README |
| 16 | The two-chair split, the rules of §53.9, the soft-market rule, the two-test rule for reference data | **⚠️ D — argued positions** | Reasoned from the contract structure; offered to be argued with |

---

## 53.15 Further reading

| Where | What it adds |
|---|---|
| [Section 01 §1.5](./01-insurance-economics.md#15-reinsurance--the-vocabulary-that-makes-the-ai-risk-argument-credible) | The vocabulary and the aggregation analogy for AI risk |
| [Section 47](./47-the-insurance-data-model.md) | The primary-insurance model this layer sits on |
| [Section 48](./48-ontology-knowledge-graphs-and-data-standards.md) | GRLC, the coverholder standards, and the standard-at-the-boundary rule |
| [Section 50](./50-specialty-submission-to-quote-end-to-end.md) | The underwriting twin, and UC5 as a reference implementation |
| [Section 54](./54-reinsurance-end-to-end.md) | The cedant's placement-to-recovery product, worked with dates and signers |
| [Section 08](./08-frontier-future-agenda.md) | AI as an insurable and reinsurable exposure |
| [Section 36](./36-model-risk-management.md) | Why a refreshed catastrophe model is a model change |
| [Section 52](./52-the-use-case-atlas.md) | Rows R1–R6 in context |

---

→ Next: **[Section 54 — One Product, End to End](./54-reinsurance-end-to-end.md)** — reinsurance, placement to recovery
← Back to **[Learning Guide home](./README.md)**
