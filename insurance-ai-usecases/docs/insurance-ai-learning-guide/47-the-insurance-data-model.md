# Section 47 — The Insurance Data Model: The Entities an AI Product Reads, Decides On and Leaves Behind

**The data foundation · Forty-seventh in the [build order](./README.md#build-order) · Party, product, risk, policy, submission, claim, evidence, feature, decision — and the three things that break them**

> **[Section 23](./23-data-product-management.md) teaches data as a product. [Section 37](./37-ai-ready-data-pipelines.md) teaches how it moves. [Section 38](./38-reference-technology-architecture.md) teaches where it sits. None of them names the *entities* — and the first thing a chief data officer does with an AI proposal is walk to a whiteboard and draw them.**
>
> **The T-shape stopping condition:** deep enough to **draw the core model for one line of business on a whiteboard, say which entities each AI product reads and which it writes, find where identity, time and version will break it, and defend a canonical model against a vendor's.** Too deep when you are writing DDL, choosing between a relational and a graph store, or naming columns.

**The measured gap this closes.** Against the forty-six sections before it:

| Term | Hits, before this section |
|---|---:|
| `ontology` | **0** |
| `schedule of values` · `SOV` | **0** |
| `canonical data model` | 1, as a passing phrase |
| `data standard` | **0** |
| `ACORD` | 4, one line each |
| `state machine` · `policy lifecycle` | 2, neither developed |
| `party` as a data model (`party model`, `golden record`, `entity resolution`) | 15 mentions in six sections, none a model |

**What existed was a table and a paragraph.** [§23.9](./23-data-product-management.md#239-insurance-data-specifics) lists eight insurance data assets in eight rows; [§38.1.1](./38-reference-technology-architecture.md#3811-the-semantic-layer-and-why-insurance-needs-it-more-than-most) argues for a semantic layer in a paragraph. **Both are right, and neither is a model.** A reader could finish forty-six sections knowing that *lineage matters* and still be unable to say what a policy is made of.

> **The strategic point, before the entities:** ***AI advantage in insurance depends heavily on how insurance context is organised, not only on which model reads it.*** The insurers whose AI is furthest along describe the organising work — a shared model of concepts, processes and data — as something built **alongside** the AI, not after it ([§49](./49-what-insurers-have-actually-deployed.md)).

---

## Visual overview — ten layers, and the three properties that cut through all of them

```mermaid
flowchart TB
    subgraph CORE["<b>WHAT THE BUSINESS IS</b>"]
        direction LR
        A["<b>1 · PARTY</b><br/>who, in what role"] --> B["<b>2 · PRODUCT AND COVERAGE</b><br/>what is promised"]
        B --> C["<b>3 · RISK AND EXPOSURE</b><br/>what is insured"]
        C --> D["<b>4 · POLICY AND LIFECYCLE</b><br/>states and events"]
    end
    subgraph WORK["<b>WHAT HAPPENS TO IT</b>"]
        direction LR
        E["<b>5 · SUBMISSION</b><br/>the underwriting pack"] --> F["<b>6 · CLAIM</b><br/>the loss and its money"]
    end
    subgraph AI["<b>WHAT AI ADDS AND LEAVES BEHIND</b>"]
        direction LR
        G["<b>7 · DOCUMENT AND EVIDENCE</b><br/>field, source, confidence"] --> H["<b>8 · FEATURES</b><br/>raw to derived to AI"]
        H --> I["<b>9 · DECISION RECORD</b><br/>input to outcome"]
        I --> J["<b>10 · TELEMETRY</b><br/>what the system did"]
    end
    CORE --> WORK --> AI

    X["<b>IDENTITY</b> · one thing, one key"] -.-> CORE
    Y["<b>TIME</b> · as at, and as known"] -.-> WORK
    Z["<b>VERSION</b> · wording, rating, model"] -.-> AI

    style X fill:#78350f,color:#fff
    style Y fill:#78350f,color:#fff
    style Z fill:#78350f,color:#fff
    style I fill:#14532d,color:#fff
```

> **The organising claim:**
>
> ***Almost every insurance AI failure that looks like a model failure is an identity, time or version failure in the data it was given.*** The wrong policy, because two records shared a name. The wrong terms, because the wording changed after the date the case refers to. A feature that includes the answer, because it was computed as of today instead of as of the decision. **The ten layers matter because each is a place one of those three can go wrong.**

---

## 47.1 Why a model at all — identity, time, version

*Three properties, and a one-line test for each. **They are the reason the rest of this section is not just a vocabulary list.***

| Property | What goes wrong | The test | Where it bites in AI |
|---|---|---|---|
| **Identity** | The same person, company or location appears under several keys; or two different ones share one | *"Show me every policy, claim and submission for this party, across systems."* If the answer needs a spreadsheet and a favour, you have an identity problem | Fraud rings that the graph cannot see ([§35.3](./35-model-families.md#353-graphs-and-why-a-per-claim-classifier-structurally-cannot-find-a-ring)); a coverage answer given about the wrong insured |
| **Time** | Facts are stored as they are *now*, not as they were *then* — or as known then | *"Reconstruct this policy as it stood on 30 June, and as we understood it on 30 June."* Two different questions | Training features that include the future (leakage, [§25.3](./25-the-ml-layer-under-the-product.md)); a decision that cannot be replayed for a regulator |
| **Version** | Wordings, rating tables, guidelines and models change; the record does not say which applied | *"Which wording, rating table and guideline version produced this quote?"* | Retrieval that cites a real clause from the wrong year ([§24.5](./24-rag-retrieval-product-design.md#245-version-certainty--the-insurance-specific-failure)) |

**Two clocks, not one.** Insurance needs both **valid time** (when a fact was true in the world — a policy's inception, a loss date) and **transaction time** (when the insurer recorded it — the day an endorsement was keyed, a reserve changed). The pair is called *bitemporal*, and it is what lets you answer *"what did we know when we decided?"* — the question an ombudsman asks ([§17.1](./17-ai-product-craft-what-changed.md#171-context-engineering--what-replaced-prompt-engineering)).

> **The as-at test, worth running on any client's data before any other:** pick a claim settled last year, and ask for the policy terms, the party's details and the reserve **exactly as they were on the day of the decision**. If the system can only show the current state, every AI feature built on it will leak the future, and every audit will rely on someone's memory.

---

## 47.2 Layer 1 — Party and relationship

**A party is not a customer.** One real-world entity plays many *roles*, and the roles change which rules, risks and permissions apply. Model the **party** once, the **role** separately, and the **relationship** between parties as its own record.

```mermaid
erDiagram
    PARTY ||--o{ PARTY_ROLE : plays
    PARTY ||--o{ PARTY_RELATIONSHIP : "is a side of"
    PARTY_ROLE }o--|| POLICY : "in"
    PARTY_ROLE }o--o| CLAIM : "in"
    PARTY {
        string party_id PK
        string party_type
        string legal_name
        date   date_of_birth_or_incorporation
        string identifiers
    }
    PARTY_ROLE {
        string role_id PK
        string party_id FK
        string role_type
        date   valid_from
        date   valid_to
    }
    PARTY_RELATIONSHIP {
        string relationship_id PK
        string party_a FK
        string party_b FK
        string relationship_type
        date   valid_from
    }
```

| Role | Typical party | Why it matters to an AI product |
|---|---|---|
| **Policyholder / insured** | Person or company | The subject of cover; special-category data if health |
| **Beneficiary / loss payee** | Person, bank | Payment destination — a fraud-control point |
| **Broker, agent, MGA, coverholder** | Company | Distribution; delegated authority; **behaviour that conditions model performance** ([§04.6.1](./04-ai-evaluation-quality-assurance.md#461-conditional-performance--for-whom-and-under-what-conditions)) |
| **Carrier, reinsurer** | Company | Counterparty exposure; treaty terms |
| **Employer / employee** | Company, person | Group schemes; the same person as employee and as claimant |
| **Provider, repairer, surveyor, TPA, solicitor** | Person or company | The nodes in fraud and leakage networks |
| **Claimant, adjuster** | Person | Often a party that is *also* a policyholder elsewhere |

**The relationships that carry risk** are the ones a flat table hides: *broker is also an insured*; *repairer is owned by the claimant's relative*; *provider shares an address with three claimants*; *employer and employee are on the same group policy*. **A graph model is not a different database; it is a different question asked of this one** ([§35.3](./35-model-families.md#353-graphs-and-why-a-per-claim-classifier-structurally-cannot-find-a-ring)).

**Identity-resolution failure modes** (each has a signature in the model's errors):

| Failure | Result |
|---|---|
| **Split** — one party under several keys | Rings invisible; duplicate marketing; claims history missed at underwriting |
| **Merge** — two parties under one key | Wrong history attached to a person; a data-subject request that deletes the wrong record |
| **Role collapse** — party and role in one row | A broker's claim history inherited by the broker's own policy |
| **Stale relationship** — no `valid_to` | A former employer treated as current |

> **Special-category data follows the role, not the party.** A person's health information is relevant in the *claimant* role on a health claim and must not travel with them into the *policyholder* role on a motor policy ([§37.5](./37-ai-ready-data-pipelines.md), [§19](./19-regulatory-requirements-by-region.md)).

---

## 47.3 Layer 2 — Product, coverage and wording

**The thing an AI answers questions about is not the policy document; it is a hierarchy.** Model it as one.

```mermaid
erDiagram
    PRODUCT ||--o{ PRODUCT_VERSION : "has versions"
    PRODUCT_VERSION ||--o{ COVERAGE : offers
    COVERAGE ||--o{ SUBCOVERAGE : divides
    COVERAGE ||--o{ LIMIT_TERM : "limited by"
    COVERAGE ||--o{ EXCLUSION : "narrowed by"
    COVERAGE ||--o{ CONDITION : "subject to"
    PRODUCT_VERSION ||--o{ ENDORSEMENT : "may add"
    EXCLUSION }o--o{ CLAUSE : "expressed in"
    CONDITION }o--o{ CLAUSE : "expressed in"
    PRODUCT_VERSION {
        string product_version_id PK
        string product_id FK
        date   effective_from
        date   effective_to
        string wording_id
        string rating_table_version
    }
    LIMIT_TERM {
        string limit_id PK
        string coverage_id FK
        string term_type
        decimal amount
        string basis
    }
    CLAUSE {
        string clause_id PK
        string wording_id
        string text
        string clause_type
    }
```

| Element | What it carries | The AI consequence |
|---|---|---|
| **Product / product version** | Effective-dated; points at one wording and one rating-table version | **Every question is about a version.** Retrieval must filter on it ([§24.5](./24-rag-retrieval-product-design.md#245-version-certainty--the-insurance-specific-failure)) |
| **Coverage / sub-coverage** | What is promised, and its subdivisions | The unit of a coverage answer |
| **Limit, sublimit, deductible, waiting period, territory, peril** | The numbers and scopes that bound it | **Stored as data, never extracted from prose at question time** — otherwise the model does arithmetic on a paragraph |
| **Exclusion and condition** | What narrows the promise | The commonest source of wrong coverage answers: the grant is found, the exclusion two pages later is not |
| **Endorsement** | A change to a version for one policy | The reason "the wording" is not one document |
| **Clause** | The smallest citable unit of text | **The unit of retrieval and of citation.** Chunking that cuts across clauses is the commonest retrieval defect ([§24.2](./24-rag-retrieval-product-design.md)) |

> **Why this is "critical for coverage AI".** A model that answers *"is escape of water covered?"* from a chunk of text has no way to know a sublimit, an exclusion or an endorsement exists unless the structure around the clause does. **The structured model is the thing that makes the retrieval honest** — and the reason [§35.6](./35-model-families.md#356-when-genai-is-the-wrong-tool--and-the-regulatory-reason) keeps the decision in rules.

---

## 47.4 Layer 3 — Risk and exposure, by line

*What is insured differs by line more than anything else in the model. **Keep a typed core and flexible facts** — the pattern this repository's own workbenches converged on (below).*

| Line | Core exposure entities and attributes | Becomes a feature, evidence or decision as |
|---|---|---|
| **Commercial property** | Location · building · occupancy · construction · year built · protection · values (building, contents, BI) · catastrophe zone · security | Values and construction → **rating fields**; hazard zone → **evidence** (matched from a reference corpus); occupancy → **appetite** |
| **Motor** | Vehicle (make, model, value, use) · driver (age, history, licence) · garaging · telematics | Driver and vehicle → **rating features**; telematics → **derived features** |
| **Liability / casualty** | Business · industry class · revenue · payroll · headcount · contracts · prior claims | Class and revenue → **rating basis**; contracts → **evidence** |
| **Cyber** | Technology stack · controls (MFA, backup) · revenue · industry · prior incidents | Controls → **present / absent / unknown** facts (see below); known-exploited vulnerabilities → **evidence** |
| **Marine / specialty** | Vessel or cargo · voyage · trade · limits · sanctions screening | Screening → **deterministic checks** |
| **Life** | Age · sex · smoker status · occupation · income · family history · medical conditions · medication · lifestyle | Underwriting class; **special-category data** throughout |
| **Health** | Member · diagnosis · procedure · provider · treatment · authorisation | Prior-authorisation inputs; **provider** as a network node |

**What this repository's workbenches show, read from the code (grade: verified — repo).** UC4's underwriting extraction is one schema shared by every line: **typed core fields** (applicant, industry, employee count, revenue) plus **`key_facts` as label/value pairs** for what is line-specific, so the pipeline and validation stay identical while each line's prompt steers what to look for. UC3's fraud extraction does the same with **typed `entities`** (entity type and value) per line. **The trade-off is stated in the code's own comments:** bespoke typed fields per line would be stricter, and would require touching the pipeline for every new line.

> **A design worth copying: the tri-state fact.** UC4 records each risk factor as **present, absent or unknown** — three lists, not a boolean. *"Unknown"* is information: it feeds `missing_info`, blocks straight-through quoting, and stops a model from guessing that an absent mention means an absent control. **A boolean forces a silent default; a third state forces a question.**

---

## 47.5 Layer 4 — The policy, and its lifecycle as a state machine

**A policy is not a row; it is a sequence of states changed by events.** This is the most important structure for agentic AI, because *an agent operates on state, events and actions* — and the guide's ladder ([§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works)) is a statement about which transitions it may trigger.

```mermaid
stateDiagram-v2
    [*] --> SUBMITTED
    SUBMITTED --> TRIAGED : triage complete
    TRIAGED --> REFERRED : outside authority or appetite
    TRIAGED --> QUOTED : within authority
    REFERRED --> QUOTED : referral approved
    REFERRED --> DECLINED : referral declined
    TRIAGED --> DECLINED : out of appetite
    QUOTED --> BOUND : accepted and bound
    QUOTED --> NOT_TAKEN_UP : quote lapses
    BOUND --> IN_FORCE : issued
    IN_FORCE --> IN_FORCE : endorsement
    IN_FORCE --> RENEWAL_INVITED : renewal window opens
    RENEWAL_INVITED --> IN_FORCE : renewed
    RENEWAL_INVITED --> LAPSED : not renewed
    IN_FORCE --> CANCELLED : cancelled
    CANCELLED --> IN_FORCE : reinstated
    DECLINED --> [*]
    NOT_TAKEN_UP --> [*]
    LAPSED --> [*]
```

| Transition | Who or what may trigger it | Ladder rung | Reversible? |
|---|---|---|---|
| `SUBMITTED → TRIAGED` | Automated classification, with the result reviewable | 3 | Yes |
| `TRIAGED → QUOTED` | **A rating engine, within a stated authority**, or an underwriter | **6 — commits the firm** | Only by a withdrawn quote |
| `TRIAGED → REFERRED` | Deterministic referral rules | 4 | Yes |
| `* → DECLINED` | **A named underwriter** | **6** | No — the applicant has been told |
| `QUOTED → BOUND` | **A named human or a rules-bound straight-through path** | **6** | No — a contract exists |
| `IN_FORCE → IN_FORCE (endorsement)` | Servicing workflow; a human for anything that changes terms | 4–6 | Partly |
| `IN_FORCE → CANCELLED` | **A human**, per policy conditions and law | **6** | Reinstatement is a separate event |

**The events, and a schema worth insisting on** *(grade D — a constructed example)*:

```json
{
  "event_id": "EV-2026-0009913",
  "policy_id": "POL-554201",
  "event_type": "QUOTE_ISSUED",
  "from_state": "TRIAGED",
  "to_state": "QUOTED",
  "valid_time": "2026-10-02",
  "transaction_time": "2026-10-02T09:41:12Z",
  "actor": {"kind": "user", "id": "uw.jsmith"},
  "caused_by": {"decision_record_id": "DR-2026-000481"},
  "product_version_id": "PV-PROP-2026.3",
  "rating_table_version": "RT-2026.07"
}
```

> **Two things in that record are the point.** `caused_by` links the **state change to the AI decision record** (layer 9), so an auditor can walk from a quote back to the recommendation behind it; and the two timestamps are the bitemporal pair of §47.1. **An agent that can only write events through this interface cannot move a policy between states faster than the table of transitions allows** — which is the ladder, enforced by the data model rather than by good behaviour.

**What this repository shows (grade: verified — repo).** UC4 evaluates **straight-through-quote eligibility in code** against nine criteria (`STQ-1` to `STQ-9`: appetite must be Accept, no auto-decline rule, no mandatory-control failure, composite score ≥ 80, extraction confidence ≥ 80, no outstanding information, no high-severity evidence, no survey deficiency, premium under an authority limit with a default of $50,000). **Every failed criterion states the fact that caused it, not a score**, and the same inputs always give the same answer. That is `TRIAGED → QUOTED` as a deterministic transition guard.

---

## 47.6 Layer 5 — The submission model

*The signature structure for specialty and commercial underwriting, and the one a Lloyd's-market client will draw first.*

```mermaid
erDiagram
    BROKER_FIRM ||--o{ SUBMISSION : sends
    SUBMISSION ||--|| ACCOUNT : "is about"
    ACCOUNT ||--o{ RISK : contains
    RISK ||--o{ LOCATION : "located at"
    LOCATION ||--o{ SOV_ROW : "valued by"
    SUBMISSION ||--o{ LOSS_RUN : "includes"
    LOSS_RUN ||--o{ LOSS_RECORD : lists
    SUBMISSION ||--o{ SUBMISSION_DOCUMENT : "arrives as"
    SUBMISSION ||--o{ APPETITE_RESULT : "assessed as"
    SUBMISSION ||--o{ REFERRAL_REASON : "may carry"
    SUBMISSION ||--o{ MISSING_ITEM : "lacks"
    SUBMISSION ||--o| QUOTE : "may produce"
    SUBMISSION {
        string submission_id PK
        string broker_id FK
        date   received_at
        string line_of_business
        date   proposed_inception
        string status
    }
    SOV_ROW {
        string sov_row_id PK
        string location_id FK
        decimal building_value
        decimal contents_value
        decimal bi_value
        string construction
        int    year_built
        string occupancy
    }
```

| Group | What it holds | Notes |
|---|---|---|
| **Header** | Submission ID · broker · received time · effective dates · line · class of business · geography | The identity of the pack; the clock for response time |
| **Account** | Insured, industry, revenue, headcount, financials | Links to Party (layer 1) |
| **Risk and exposure** | Locations · **schedule of values (SOV)** — one row per location with building, contents and business-interruption values, construction, occupancy, year built | **The SOV is a table inside a document**; it is where aggregation and catastrophe analysis begin |
| **Limits and terms** | Requested limits · deductibles · expiring terms | The comparison base for a renewal |
| **History** | **Loss runs** (prior carriers' claims, usually PDFs) · historical premium | Arrive late, in other carriers' formats ([§23.9](./23-data-product-management.md#239-insurance-data-specifics)) |
| **Documents** | The pack, as received · broker slip · engineering and financial reports | Each becomes layer-7 evidence |
| **Assessment** | Appetite result · referral reasons · missing information | **Outputs of deterministic rules and AI together**, each with its source |
| **Outcome** | Quote status · bind status | Layer 4 state |

**What this repository's UC4 extraction contains (verified — repo):** applicant, industry, employee count, revenue, `key_facts`, **risk factors present / absent / unknown**, **prior losses** (date, amount, description, remediated), **missing information**, and an **extraction confidence from 0 to 100**. Compare it with the model above and the shape is the same: a typed core, an exposure fact list, a loss history, an explicit list of what is missing, and a confidence that feeds a deterministic gate.

> **Where this connects.** The worked gold-set specification in [§4.1.6](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) tests four rating fields from this model; [§6.3.1](./06-ai-product-management.md#631-the-worked-prd--submission-extraction-in-full) specifies the product that fills it; [§50](./50-specialty-submission-to-quote-end-to-end.md) runs the whole submission-to-quote journey over it.

---

## 47.7 Layer 6 — The claims model

**FNOL → coverage → exposure → loss → reserve → payment → recovery → settlement** is a chain of *different things*, and AI products attach to different links.

```mermaid
erDiagram
    POLICY ||--o{ CLAIM : "gives rise to"
    CLAIM ||--|| FNOL : "opened by"
    CLAIM ||--o{ COVERAGE_CHECK : "verified by"
    CLAIM ||--o{ EXPOSURE : "has"
    EXPOSURE ||--o{ RESERVE_CHANGE : "reserved by"
    EXPOSURE ||--o{ PAYMENT : "paid by"
    EXPOSURE ||--o{ RECOVERY : "recovered by"
    CLAIM ||--o{ CLAIM_DOCUMENT : "evidenced by"
    CLAIM ||--o{ FRAUD_INDICATOR : "flagged by"
    CLAIM ||--o{ CORRESPONDENCE : "generates"
    CLAIM ||--o| LITIGATION : "may become"
    EXPOSURE {
        string exposure_id PK
        string claim_id FK
        string claimant_party_id FK
        string coverage_id FK
        string loss_type
        string status
    }
    RESERVE_CHANGE {
        string change_id PK
        string exposure_id FK
        decimal amount
        date   valid_time
        datetime transaction_time
        string reason_code
    }
```

| Entity | What it is | The AI product that reads or writes it |
|---|---|---|
| **FNOL / incident** | The first notice and what happened | Claims copilot summary; triage; voice intake ([§34](./34-conversational-voice-cx-ai.md)) |
| **Coverage check** | Whether the loss falls within the policy version in force on the loss date | **Rules plus retrieval; never a free generation** |
| **Exposure** | One claimant × coverage × type of loss — a claim can carry several | Severity models predict *per exposure*; reserves live here |
| **Reserve change** | Each revision of expected cost, with both clocks | **The time series reserve models train on** — and the reason the as-at test matters |
| **Payment** | Money out | **Rung 6**; the commit |
| **Recovery** | Subrogation, salvage, reinsurance | Recovery-propensity models; the leakage lever ([§01.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide)) |
| **Fraud indicator** | A flagged signal with its source | Entity links, scenario matches — each with a quote or coordinate |
| **Litigation** | Whether and when a claim becomes a dispute | The 'tail' that reserve and settlement models must see ([§14.7.1](./14-ai-failure-exit-recovery.md)) |

**Why "claim" is not the unit.** Modelling at the claim level hides that one accident has a vehicle exposure, an injury exposure and a third-party property exposure, each with its own reserve, payee and settlement. **Severity models trained on claim totals blend them; the exposure is the unit that behaves consistently.**

---

## 47.8 Layer 7 — The document and evidence model

*Insurance AI works on documents. Model a document as a file and you have thrown away what makes an extraction defensible.*

> **Document → page → section → entity → field → evidence → source → confidence → timestamp.**

| Level | Holds | Why |
|---|---|---|
| **Document** | The file, its type, who sent it, when, and a hash | Provenance and de-duplication |
| **Page / section** | Layout position | [§33.2](./33-document-and-multimodal-ai.md): layout is meaning |
| **Entity** | A thing mentioned: a location, a limit, a person | Links to layers 1–3 |
| **Field** | A value we assert about it: `sum_insured_building = 4,500,000` | What downstream systems read |
| **Evidence** | **The coordinates of the source of that value** | **The rule: no field without a source** |
| **Confidence** | How sure the extractor was — *per field* | The gate must be per field ([§33.4](./33-document-and-multimodal-ai.md)) |
| **Timestamp and versions** | When, by which extractor version | Replayability |

An evidence record *(grade D — constructed)*:

```json
{
  "field": "sum_insured_building",
  "value": 4500000,
  "currency": "GBP",
  "entity_id": "LOC-0007",
  "extracted_by": "doc-ai@3.2",
  "evidence": {
    "document_id": "SUB-8841/doc-02",
    "page": 7,
    "char_start": 1182,
    "char_end": 1214,
    "quote": "Building: £4,500,000 reinstatement"
  },
  "confidence": 0.93,
  "validated_by": ["rule:SI-RANGE-1"],
  "timestamp": "2026-10-02T09:14:07Z"
}
```

**This repository shows the principle in two forms (verified — repo).** UC3 requires **a verbatim quote** for every fraud-dimension score — its schema rejects a score without one (a minimum length is enforced), so *"no flag without an exact quote"* is a property of the type, not a convention. UC4's survey findings carry **a verbatim quote and a page number that code verifies against the source** before they are shown. UC5, which reads spreadsheets, uses a different citation: **a cell coordinate** — sheet, row, column and the **raw value as it appeared before normalisation** — and code **re-reads the cell** before a finding is shown, so a normalisation bug is caught as well as a fabrication. **A citation is whatever lets code check the claim; for prose it is a quote, for a table a coordinate.**

> **Where a field has an authority, keep two records.** UC5's field dictionary separates what was **extracted from Lloyd's published standard** (field IDs, requirement levels, source page) from what is **the repository's own engineering** (types, patterns, aliases) — so that when a coverholder disputes a validation, it is clear which statements trace to the standard and which to the builder. **The same split applies to any standard you adopt:** keep the standard's content and your overlay apart.

---

## 47.9 Layer 8 — Features: raw, derived, AI, decision

*A model's input is not the table; it is a feature, and the layers are different kinds of thing.*

| Layer | Examples | The question to ask |
|---|---|---|
| **Raw** | Policy table row; claims row; customer row | *As of when?* ([§47.1](#471-why-a-model-at-all--identity-time-version)) |
| **Derived** | Claim frequency; prior loss severity; loss ratio; exposure concentration; tenure | *Computed in one place?* ([§38.1.1](./38-reference-technology-architecture.md#3811-the-semantic-layer-and-why-insurance-needs-it-more-than-most) — one definition per term) |
| **AI-generated** | An embedding; a semantic-similarity score; a risk score; a confidence; a predicted probability | *Which model version produced it, and can it be reproduced?* |
| **Decision** | A referral score; a recommended action; a threshold; an exception | *Who owns the threshold, and when did it last change?* |

**Three rules that stop the layers contaminating each other:**

1. **Point-in-time correctness.** A derived feature for a past decision is computed from data **as known on the decision date** (§47.1), or training sees the answer ([§25.3](./25-the-ml-layer-under-the-product.md)).
2. **A decision feature is not an input.** A referral score produced by a model must not be fed back as an input to the next model without declaring it — otherwise the second model learns the first model's errors as signal ([§42.5](./42-the-data-flywheel.md)).
3. **AI features need provenance like any other asset.** An embedding is derived data with a model version and, per [§37.5](./37-ai-ready-data-pipelines.md), **a security property nobody applies**: it can leak the source it was computed from.

---

## 47.10 Layers 9 and 10 — the decision record, and the system's own telemetry

*The model above describes the business. These two describe **what the AI did to it** — and they are the evidence a regulator, an ombudsman or an incident review will ask for.*

### The AI decision record

> **Input → evidence → reasoning → recommendation → human action → outcome.**

```json
{
  "decision_id": "DR-2026-000481",
  "case_id": "SUB-8841",
  "product": "uw-triage@1.4.0",
  "user": "uw.jsmith",
  "timestamp_utc": "2026-10-02T09:40:55Z",
  "inputs": [{"entity": "Submission", "id": "SUB-8841", "as_at": "2026-10-02T09:10:00Z"}],
  "retrieved": [{"source": "guidelines/property", "version": "2026.3", "clause": "AP-4", "effective": "2026-07-01"}],
  "models": {"extractor": "doc-ai@3.2", "llm": "provider/model@version", "prompt": "summary@17"},
  "output": {"recommendation": "refer", "reasons": ["AP-4"], "confidence": 0.71},
  "rules_fired": ["REF-2", "AUTH-1"],
  "human": {"action": "override", "new_value": "quote_with_conditions", "reason_code": "BROKER_RELATIONSHIP"},
  "final_decision": {"value": "quote_with_conditions", "decided_by": "uw.jsmith"},
  "outcome": {"status": "pending", "review_due": "2027-01-02"}
}
```

**Fourteen fields, each answering a question someone will ask:** who · when · on which case · from which inputs *as at when* · using which retrieved sources *in which version* · by which model, prompt and extractor versions · producing what, at what confidence · after which deterministic rules · what the human did · what was finally decided · by whom · and what happened. **The `override` is the asset:** it is the next gold set ([§42](./42-the-data-flywheel.md)) and the evidence that the oversight was real ([§36.5](./36-model-risk-management.md#365-tiering-by-materiality)).

### AI telemetry

*The system's own data, kept so that "why did the agent do that?" has an answer that does not require reconstructing the system.*

| Captured | Why |
|---|---|
| Prompt and response (or hashes, where personal data forbids storage) | Replay and defect analysis |
| Model and version · token usage · cost · latency | [§10.3](./10-ai-economics-value-realisation.md#103-compute-strategy-and-ai-finops), [§22.4](./22-agentic-ai-product-management.md) |
| Tool calls with arguments and results | The agent's trajectory ([§04.2.5](./04-ai-evaluation-quality-assurance.md#425-agent-trajectory-evaluation)) |
| Retrieval results and scores | Separates retrieval defects from generation defects ([§04.2.4](./04-ai-evaluation-quality-assurance.md#424-retrieval-and-groundedness)) |
| Errors, retries, escalations, human overrides | The operating signal |
| Safety violations and blocked actions | The red-team signal |
| Outcome (joined later) | Closes the loop |

**The join is the design:** every decision record carries a `trace_id`, and every trace carries a `decision_id`. **Telemetry without that join is logs; with it, it is the explanation.** And the retention caveat stands: **the trace store is a processor of personal data** ([§04.3.1.1](./04-ai-evaluation-quality-assurance.md#4311-traces-and-spans--the-unit-you-actually-debug)).

---

## 47.11 One model, many products — and where a standard fits

*The reason to have a canonical model at all: the second AI product is cheaper than the first.*

| AI product | Reads | Writes |
|---|---|---|
| **Submission triage** ([§46](./46-choosing-the-pattern.md), [§50](./50-specialty-submission-to-quote-end-to-end.md)) | Party, product version, submission, SOV, loss runs, guidelines | Extracted fields + evidence, appetite result, referral reasons, decision record |
| **Underwriter copilot** | Policy, submission, wording clauses | Summary, citations, decision record |
| **Claims copilot** | Claim, exposure, policy version, reserves | Summary, next-action draft, decision record |
| **Fraud triage** | Claim, party, relationships, history | Fraud indicators (with quote), network links |
| **Renewal** | Policy, events, loss history | Renewal-invited event (human-gated), draft terms |
| **Bordereau check** (UC5) | Binder, bordereau rows, standard dictionary | Findings (with cell coordinates) |

**Without a shared model each product rebuilds party resolution, wording versioning and an evidence format.** With one, a fraud product and a claims copilot agree on who the claimant is. **That agreement is worth more than any single model.**

**A standard is not a model, and a model is not a standard.** ACORD's data standards, and the Lloyd's coverholder reporting standard, define the **messages that cross a boundary** — between broker and carrier, coverholder and managing agent. The canonical model is **what you hold inside**. The rule: ***adopt the standard at the boundary; map it once into your canonical model; do not let a vendor's schema become your canonical model by default.*** [§48](./48-ontology-knowledge-graphs-and-data-standards.md) develops the standards, ontologies and knowledge graphs that sit on top of this layer.

---

## 47.12 The boundary applied to the data model

| The model may | Only code or a named human may |
|---|---|
| Propose a value for a field, with evidence | **Write it to a system of record** — through validation |
| Suggest that two parties are the same | **Merge them** — an identity decision with consequences for privacy and history |
| Propose a state transition (*"this can be quoted"*) | **Execute `TRIAGED → QUOTED`**, `DECLINED`, `BOUND`, `CANCELLED` ([§47.5](#475-layer-4--the-policy-and-its-lifecycle-as-a-state-machine)) |
| Draft a mapping from a source schema to the canonical one | **Approve it** — and re-run the validator over a sample |
| Generate a feature | **Admit it to training** — with provenance and point-in-time correctness |

> **A model may fill a field. It may never create an entity's identity, or move an entity between states, on its own authority.** Identity and state are what every other control assumes are true.

---

## 47.13 Metrics

| Metric | Definition | Reads |
|---|---|---|
| **Identity resolution rate and error** | Parties resolved to one key; sampled false merges and false splits | **False merges are the expensive ones** — privacy and wrong-history harm |
| **As-at reconstruction pass rate** | Of sampled past decisions, the share where the system can show inputs as known then | The leakage and audit-readiness test. Below 100% on sampled decisions is a finding |
| **Field-with-evidence share** | Extracted fields carrying a source coordinate | Target 100% for anything that reaches a decision |
| **Version-stamped decision share** | Decision records naming wording, rating and model versions | Below 100%, replay is impossible |
| **Decision-record completeness** | Records with all fourteen fields populated | |
| **Trace–decision join rate** | Decisions with a linked trace and vice versa | Telemetry that cannot be joined is logs |
| **Canonical reuse** | Products reading the shared model versus building their own | The economic case for §47 |

---

## 47.14 Failure modes

| # | Failure | What it looks like | The tell |
|---|---|---|---|
| **1** | **Party as customer** | A broker's history attached to the broker's own policy | One table, one row per "customer" |
| **2** | **Today's state, yesterday's decision** | A model trained on current terms for past quotes | The as-at test cannot be run |
| **3** | **Prose as the source of numbers** | Limits and deductibles read from wording text at question time | Arithmetic done by the model |
| **4** | **The claim as the unit** | Severity models blending several exposures | One reserve per claim |
| **5** | **A field without a source** | An extracted value nobody can trace | No coordinate on the record |
| **6** | **A boolean where a third state was needed** | A missing control recorded as absent | `unknown` does not exist as a value |
| **7** | **Agent writes outside the state machine** | A policy moved to a state with no valid transition | Any write path that bypasses the event interface |
| **8** | **The vendor's schema as the canonical model** | Every product tied to one supplier's field names | Exit means re-keying |
| **9** | **A decision record that cannot be joined to a trace** | "We logged everything" and cannot explain one case | No shared key |
| **10** | **Features that feed on each other** | A model learning another model's output as signal | Decision features reused as inputs undeclared |

---

## 47.15 Consulting lens

**This section is what makes a data conversation concrete in the first meeting.** Most AI proposals say *"we'll ingest your data"*; the senior question is *"which entities, as at when, with which keys?"*

| Situation | The move |
|---|---|
| **"Our data isn't ready."** | Run the **as-at test** on one settled claim and the **identity test** on one broker. *Two tests, an afternoon.* Then say which of the three properties is failing — **it is rarely "all of it"** |
| **A CDO who wants a canonical model first** | Offer a **thin slice**: party, product version and the one line's submission or claim. *"A model that covers one product's reads and writes — and a rule that the next product extends it, not forks it."* |
| **A vendor demo on 'your data'** | Ask which entities it assumes and how it resolves identity. **The answer tells you whether it will survive your second policy admin system** |
| **A security or privacy review** | Show the role-based party model: special-category data follows the role. **It answers the DPO's question before it is asked** |
| **"Can't the AI just read the PDF?"** | *"It can read it. The next product will need the same facts, and the regulator will want to know where each came from. A field with a source is an asset; a summary is a one-off."* |

> **The line that earns the architecture conversation:** ***"I'm not asking you to model the whole business. I'm asking which three entities this product reads and writes, and who owns each key."***

---

## 47.16 Defense drills

### Drill 1 — the Chief Data Officer

> ***"Do we need a canonical data model before we start any AI?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"No — but you need three things before the first product ships, and one model by the third."** The three: *a resolved identity for the parties it touches, an as-at way to read the policy terms, and a version on every wording and rating table.* Build the model **product by product from the first slice**, with a rule that the second product extends it | Realistic and sequenced; gives the CDO a mandate rather than a project |
| 2 | *"Yes — otherwise every product builds its own."* | Right about the end state, wrong about the order. A multi-year prerequisite is how AI programmes stall for a year |
| 3 | *"We'll use the AI to map it."* | ⚠️ A model proposing mappings is useful; a model *being* the canonical layer is a boundary breach ([§47.12](#4712-the-boundary-applied-to-the-data-model)) |

**What loses the room:** treating the model as a prerequisite *or* as optional. **The honest answer is a minimum, then growth.**

### Drill 2 — the Head of Underwriting

> ***"Why do we need all this structure? The AI reads the submission — that's the point."***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"It reads it once. The structure is what lets the next product reuse it and lets you prove where each number came from."** *"If an underwriter overrides, the structure tells us which field they disagreed with — that's your next test set. A summary can't."* Offer the three entities | Answers in the underwriter's terms (reuse, proof, learning) |
| 2 | *"The regulator will want lineage."* | True; sounds like compliance rather than value |
| 3 | *"It's best practice."* | ⚠️ Assertion. Invites *"says who"* |

**What loses the room:** a lecture on data architecture. **Underwriters care that overrides become learning, and that nobody re-keys.**

### Drill 3 — the CIO

> ***"Our policy admin vendor has a data model. Can we just use it?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"Use it as a source and as a boundary — don't let it become the canonical model."** *"Map it once into ours, using the market standards at the edges. If we ever change vendor, we re-map one connector, not every AI product."* Ask the vendor for an export and a published schema as a contract term ([§13.5](./13-core-modernisation-platform-strategy.md#135-ai-procurement--vendor-strategy)) | Pragmatic; protects exit without rejecting the vendor |
| 2 | *"Their model won't fit our lines."* | May be true, and invites a vendor-fit debate |
| 3 | *"We should own our data model."* | ⚠️ A principle with no plan; the CIO will ask who builds it |

**What loses the room:** treating the vendor as the enemy. **The point is where the dependency sits, not whether there is one.**

---

## Exit checklist — Section 47

- [ ] I can draw the **ten layers** on a whiteboard and say what each is for
- [ ] I can state **identity, time and version** and run the cheap test for each
- [ ] I can explain **bitemporal** data in one sentence and run the **as-at test**
- [ ] I model **party and role separately**, and know why special-category data follows the role
- [ ] I can describe **product → coverage → exclusion → clause**, and why the clause is the unit of retrieval and citation
- [ ] I can draw the **policy lifecycle** and mark which transitions are rung 6
- [ ] I can list the **submission model's groups**, including the SOV and loss runs
- [ ] I can explain **why the exposure, not the claim, is the unit**
- [ ] I insist that **no extracted field exists without a source**, and can say what a citation is for prose and for a table
- [ ] I can name the **fourteen fields of a decision record** and the **join to telemetry**
- [ ] I can say **where a standard sits** relative to a canonical model, and refuse to let a vendor schema become one by default

---

## 47.17 Source ledger

| # | Claim | Grade | Basis |
|---|---|---|---|
| 1 | The ten-layer model and its ordering | **Position** — a constructed structure | Assembled from standard insurance data practice and the roadmap this plan absorbs. **Not a published standard** |
| 2 | Party / role / relationship separation; role-bound special-category data | **B** — standard data-modelling practice | General practice; no single source. The privacy consequence is argued from [§19](./19-regulatory-requirements-by-region.md) |
| 3 | Bitemporal data (valid time and transaction time) | **B** — established concept | Standard in temporal databases; insurance application is argued |
| 4 | The product → coverage → clause hierarchy | **Position**, consistent with how wordings are structured | Not drawn from a vendor model |
| 5 | The policy lifecycle states and transitions | **⚠️ D — a constructed state machine** | **Real systems differ** by line and jurisdiction; the rung assignments are this guide's ([§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works)) |
| 6 | The event, evidence and decision-record JSON | **⚠️ D — constructed examples** | **Every identifier and value is invented.** The field list is the durable part |
| 7 | UC4 extraction schema, tri-state risk factors, `LineConfig`, STQ-1 to STQ-9 and the $50,000 default authority limit | **Verified — repo** | Read directly from `lib/underwriting-workbench/` in this repository |
| 8 | UC3 typed entities and the "no flag without an exact quote" schema rule | **Verified — repo** | Read from `lib/fraud-workbench/lines/types.ts` |
| 9 | UC5 cell-coordinate citation, re-read verification, and the extracted-versus-authored split of the field dictionary | **Verified — repo** | Read from `lib/bordereaux-workbench/` |
| 10 | The submission model's group structure and SOV / loss-run description | **B** — standard commercial-underwriting practice | Consistent with ACORD-style submission content; detailed standards are [§48](./48-ontology-knowledge-graphs-and-data-standards.md)'s subject |
| 11 | "Claim is the wrong unit; exposure is the right one" | **Position**, widely held among claims-systems practitioners | Not measured here |
| 12 | The example in [§47.5](#475-layer-4--the-policy-and-its-lifecycle-as-a-state-machine)'s guard figures (80 / 80 / $50,000) | **Verified — repo** as defaults of the demonstration; **not market figures** | They are this workbench's chosen thresholds |

---

## 47.18 Further reading

| Where | What it adds |
|---|---|
| [Section 23](./23-data-product-management.md) | Data as a product: contracts, quality, rights, ground truth |
| [Section 37](./37-ai-ready-data-pipelines.md) | How the data moves: integrity, lineage, the GenAI pipeline |
| [Section 38 §38.1.1](./38-reference-technology-architecture.md#3811-the-semantic-layer-and-why-insurance-needs-it-more-than-most) | The semantic layer: one definition per term |
| [Section 24](./24-rag-retrieval-product-design.md) | Wording versions and retrieval defects |
| [Section 04 §4.1.6](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) | A gold set built on the submission model |
| [Section 22 §22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works) | The ladder the lifecycle transitions are assigned to |

---

→ Next: **[Section 48 — Ontology, Knowledge Graphs and Data Standards](./48-ontology-knowledge-graphs-and-data-standards.md)** — ontology, knowledge graphs and the data standards
← Back to **[Learning Guide home](./README.md)**
