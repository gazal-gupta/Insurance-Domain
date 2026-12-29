# Section 37 — AI-Ready Data Pipelines: Integrity, Security, Accessibility

**The supply layer · Thirty-seventh in the [build order](./README.md#build-order) · What has to run every night for any of this to work**

> **[Section 23](./23-data-product-management.md) decides *what* data a product needs and whether you are permitted to use it. This is the machinery that delivers it** — and keeps delivering it after the launch, under a security regime, to people who are allowed to see it.
>
> **The T-shape stopping condition:** deep enough when you can **specify a pipeline's integrity, security and access requirements, and say what its freshness claim can honestly be.** Too deep when you are tuning a scheduler.

**The measured gap this closes.** Against the thirty-six sections before it:

| Term | Files, before this section |
|---|---:|
| `Airflow` · `dbt` · `Kafka` · `CDC` | **0** |
| `data lake` · `medallion` · `idempot` · `backfill` | **0** |
| `encryption` · `at rest` · `in transit` · `key management` | **0** |
| `RBAC` · `least privilege` · `pseudonym` | **0** |
| `streaming` · `partition` · `data catalog` | 1 each |

§23 names data contracts and lineage as *decisions*. **Nothing in the guide says how either is implemented, secured or kept honest** — which is the half of the work that runs at 02:00 and fails on a Sunday.

---

## Visual overview — the pipeline, and the three properties that cut across it

```mermaid
flowchart LR
    S["<b>SOURCES</b><br/>PAS · claims · bordereaux ·<br/>submissions · telematics ·<br/>third-party data"] --> I["<b>INGEST</b><br/>batch · CDC ·<br/>event · file drop"]
    I --> L["<b>LAND</b><br/>raw, immutable,<br/>partitioned by<br/>arrival"]
    L --> T["<b>TRANSFORM</b><br/>conform · validate ·<br/>reconcile"]
    T --> P["<b>PUBLISH</b><br/>features · documents ·<br/>indexes · marts"]
    P --> C["<b>CONSUME</b><br/>models · retrieval ·<br/>reporting"]

    X1["<b>INTEGRITY</b><br/>replayable · reconciled ·<br/>schema-checked"] -.-> L
    X1 -.-> T
    X2["<b>SECURITY</b><br/>encrypted · least privilege ·<br/>derived data inherits<br/>its source's class"] -.-> P
    X3["<b>ACCESSIBILITY</b><br/>findable · documented ·<br/>purpose-bound"] -.-> C

    style L fill:#1e3a5f,color:#fff
    style X1 fill:#14532d,color:#fff
    style X2 fill:#78350f,color:#fff
    style X3 fill:#1e3a5f,color:#fff
```

> **Land raw and immutable before you transform anything.** It is the cheapest decision in this section and the one most often skipped under deadline: **a pipeline that transforms on ingest cannot be replayed**, and a pipeline that cannot be replayed cannot reproduce a decision — which [§36](./36-model-risk-management.md#363-the-twelve-questions-a-validator-asks) will ask you to do.

---

## 37.1 "AI-ready" is not one standard

The phrase implies a single bar. There are three, and they are met by different work — which is why *"our data isn't ready"* ([§23](./23-data-product-management.md#231-what-each-kind-of-ai-product-actually-needs)) deserves the reply *ready for what?*

| Product type | Ready means | The binding constraint |
|---|---|---|
| **Classical ML** — pricing, fraud, lapse | Clean, labelled, historically consistent **rows**, with the target actually observed | Label availability and history length |
| **GenAI / retrieval** | **Findable documents with rights attached**, versioned, with an effective date | Rights, and knowing which version was in force |
| **Agentic** | Both of the above, **plus reachable systems** with per-user entitlement ([§29](./29-tools-mcp-integration-layer.md)) | Integration and identity, not data quality |

**The insurance consequence, and it reorders roadmaps:** a document-extraction product can ship against a warehouse that is nowhere near ready, because **it does not consume the warehouse.** Conversely a lapse model cannot ship without years of consistent history, however good the document pipeline is. **Sequencing by data readiness requires knowing which readiness you mean.**

---

## 37.2 Pipeline shapes, and the cadence you do not control

| Shape | When it fits | Insurance instance |
|---|---|---|
| **Batch** — scheduled, bounded | Most reporting and model training | Nightly PAS extract; monthly bordereau load |
| **Micro-batch** — minutes | Near-real-time dashboards | Claims status, queue depth |
| **CDC** — change data capture from the source's log | You need changes, not snapshots, and the source is a database you cannot poll hard | Policy and claim state changes out of a core system |
| **Event / streaming** | The decision happens on arrival | FNOL intake, telematics, fraud scoring at notification |
| **File drop** | A counterparty sends you something | **Bordereaux, submissions, medical reports — most of specialty and delegated authority** |

> ### The finding
>
> **Most insurance data arrives on a cadence set by somebody who does not work for you** — and a product's freshness claim cannot beat its slowest input.
>
> **Worked.** A delegated-authority bordereau is contractually due **15 working days** after month end. In practice, say the average is 22 days and 12% arrive after 30. A policy written on **2 March** therefore lands in your data somewhere between **22 and 30 April** — **50 to 59 days after it was written.**
>
> So a dashboard labelled *"current exposure"* on that pipeline is describing a position roughly two months old, and **no amount of engineering fixes it.** The two real options are **commercial** — change the coverholder's submission obligation — or **product** — restate the claim as *"exposure as reported"* and show the reporting lag as a first-class number.
>
> **Neither is an engineering ticket, which is why this belongs to the product manager.**

*(Figures illustrative — [grade D](#3714-source-ledger). The pattern is not.)*

---

## 37.3 Integrity — four properties, and the two mechanisms that deliver them

| Property | Question | How you know |
|---|---|---|
| **Completeness** | Did everything arrive? | Row and control-total reconciliation against the source |
| **Correctness** | Is it what the source says? | Field-level checks; **deterministic** reconciliation |
| **Consistency** | Does it agree with itself and with history? | Referential checks; restatement detection |
| **Timeliness** | Is it fresh enough for its use? | Arrival-time SLA per source, measured not assumed |

**Two mechanisms carry all four:**

**1. Idempotency.** Running the same load twice must produce the same result, not double it. This sounds obvious and it is the most common defect in hand-built insurance pipelines, because file-drop sources **resend** — a coverholder corrects a bordereau and sends the whole month again. **Design for "the same file may arrive three times, and the third one may be different."** Key on business identity plus source version, never on arrival order.

**2. Replay.** You must be able to rebuild any published dataset from the raw landing zone, for any past date. Replay is what makes the following possible:

- **Reproducing a decision** — [§28.6](./28-how-the-model-works.md#286-sampling--why-the-same-question-gets-two-answers) says the model's prose is not reproducible; the *inputs* must be.
- **Fixing a bug retrospectively** — without replay, a transformation defect is permanent in history.
- **Answering the validator** — [§36's question 3](./36-model-risk-management.md#363-the-twelve-questions-a-validator-asks): *what data was it built on?* Replay is how you prove the answer.

> **Reconciliation is deterministic arithmetic and never a model activity.** [§13.6](./13-core-modernisation-platform-strategy.md#136-the-boundary-applied-to-modernisation) established this for migration; it holds identically here. A model may *explain* a break. **It may never certify that two datasets agree.**

**And restatement is normal in insurance, not exceptional.** Reserves move, premiums adjust, bordereaux get corrected. **A pipeline that assumes facts are immutable will fight the business every month.** Model the *as-at* dimension explicitly: what we knew, when we knew it. Without it you cannot rebuild the view a decision was actually made on — and [§35.5's](./35-model-families.md#355-time-series-and-the-regime-change-trap) reserving models depend on exactly that.

---

## 37.4 The data contract, made operational

[§23](./23-data-product-management.md) specifies the contract. This is what it takes to enforce one:

| Element | Enforced how |
|---|---|
| **Schema** — fields, types, nullability | Validated on ingest. **Reject or quarantine; never coerce silently** |
| **Semantics** — what the field means | Documented in the catalog, with an owner |
| **Freshness SLA** | Measured on arrival time, alerting on breach |
| **Volume expectation** | A row-count band. **A 90% volume drop that passes schema validation is the failure mode that gets missed** |
| **Allowed values** | Enumerations checked, including territory and class-of-business codes |
| **Change notice** | A stated period before a producer may change the schema |

**The insurance-specific break, and it will happen:** a coverholder changes their bordereau template — a column renamed, two merged, one added. **Schema validation catches the rename and misses the merge**, because the merged column is still present, still populated, and now means something different.

> **So volume and distribution checks matter as much as schema checks.** A field whose *type* is unchanged and whose *distribution* moved sharply is a semantic break wearing a valid schema. **This is the pipeline-layer twin of [§33.1's](./33-document-and-multimodal-ai.md#331-the-document-zoo--and-why-the-input-mix-is-the-specification) input-mix drift** — third-party inputs change without telling you, and only measurement notices.

### The contract, enforced in the pipeline

```mermaid
flowchart LR
    SRC(["Source system"]) --> CK{"Contract check<br/>schema, freshness,<br/>completeness, rights<br/>code"}
    CK -->|pass| TR["Transform"]
    TR --> VS["Versioned output:<br/>feature table or<br/>retrieval index"]
    VS --> CON(["AI product reads<br/>a named version"])
    CK -->|fail| QR["Quarantine:<br/>nothing downstream<br/>sees it"]
    QR --> OW{"Data owner:<br/>fix, or waive<br/>in writing"}
    OW -->|fixed| CK
    OW -->|waived, signed| TR
    SRC -.->|lineage recorded| LN[("Lineage")]
    VS -.-> LN

    classDef code fill:#14532d,color:#fff
    classDef human fill:#1e3a5f,color:#fff
    class CK,QR code
    class OW human
```

> **The failure this prevents:** a column that quietly changes meaning upstream and is scored as if it had not. A contract that only warns is a log entry; **a contract that quarantines is a control** — and the waiver is the owner's decision, recorded, never a default.

---

## 37.5 Security — and the property nobody applies to embeddings

**The baseline, which is table stakes rather than insight:** encryption in transit and at rest; keys managed in a key service with rotation and separation of duties; least privilege by default; access via roles, not individuals; every access logged; production data never in a development environment un-masked.

**Three things that are specific to AI pipelines and routinely missed:**

> ### 1. Derived data inherits the classification of its source
>
> **An embedding of a medical report is special-category personal data.** So is a summary of one, a cluster label derived from one, and a feature computed from one. It does not become ordinary data by being transformed — and yet **vector stores and feature tables are frequently provisioned as ordinary infrastructure**, because they look like maths rather than like health records.
>
> **The test:** *if the source needed a lawful basis and a retention period, so does everything derived from it.* Apply it to your index, your feature store, your trace store ([§4.3.1.1](./04-ai-evaluation-quality-assurance.md#4311-traces-and-spans--the-unit-you-actually-debug)) and your evaluation set.

**2. The gold set is a personal-data asset.** [§20.3](./20-tooling-and-the-steps-that-run-it.md#203-the-two-that-matter-more-than-the-rest) argues the gold set belongs in version control because it is your most expensive asset. **It is also, in insurance, a curated collection of real claims and real people** — which means version control needs the same access control as production, and the *"put it in the repo"* advice comes with an obligation. **Synthetic or pseudonymised gold sets are worth the effort precisely here.**

**3. Purpose limitation beats blanket access.** Data lawfully held for claims handling is not automatically available for pricing ([§23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models)). So the access model has to be **purpose-bound**, not just role-bound: *this role, for this purpose, on this dataset.* Blanket "analyst" access to a warehouse containing multi-purpose data is a compliance finding waiting for an auditor.

**Masking and pseudonymisation, honestly stated:** masking supports development and testing. **Pseudonymisation is not anonymisation** — if you hold the key, the data is still personal data, and asserting otherwise is a legal position rather than a technical one ([§17.2](./17-ai-product-craft-what-changed.md#172-memory-and-state--including-the-erasure-problem) makes the same point about summarised memory).

---

## 37.6 Accessibility — and the tension it has with §37.5

**Accessibility and least privilege pull in opposite directions**, and pretending otherwise produces either a warehouse nobody can use or one nobody should have access to.

| Requirement | What it needs |
|---|---|
| **Findable** | A catalog with searchable, human-written descriptions — not just table names |
| **Understandable** | An owner, a definition, a known freshness, and *what it must not be used for* |
| **Trustworthy** | A quality status a consumer can see before they build on it |
| **Reachable** | A query path that does not require a ticket |

**The resolution is purpose-bound self-service**, not a choice between the two: *discovery is open, access is requested, and the request names a purpose that is checked against the rights register.* A user can **see that a dataset exists and what it means** without holding the data — which removes most of the friction while keeping the control.

> **The catalog entry that actually prevents harm has one unusual field: *what this must not be used for.*** A dataset lawfully collected for claims handling, with a note reading *"not permitted for pricing or marketing"*, stops the misuse that a permissions system alone will not — because the person who misuses it usually **has** legitimate access and does not know the limit exists.

---

## 37.7 Lineage — a regulatory asset, not documentation

Lineage answers *where did this number come from?* — and in a regulated insurer it is load-bearing three separate times:

| Who asks | Why lineage answers it |
|---|---|
| **The model validator** ([§36](./36-model-risk-management.md#363-the-twelve-questions-a-validator-asks)) | Data provenance is question 3, and *"we think it came from the warehouse"* is not an answer |
| **The DPO, on an erasure request** ([§17.2](./17-ai-product-craft-what-changed.md#172-memory-and-state--including-the-erasure-problem)) | You cannot delete a subject's data from everywhere derived unless you know where it went |
| **The actuary, on a restatement** | Which downstream figures move when a source is corrected |

**Column-level lineage is what makes the erasure case tractable.** Table-level lineage tells you the claims table feeds the feature table. **Column-level tells you which features contain a given subject's data, and therefore what must be rebuilt** when they exercise a right. Retrofitting it is one of the more expensive rebuilds in this section — [§17.2's](./17-ai-product-craft-what-changed.md#172-memory-and-state--including-the-erasure-problem) *"persist with provenance"* position is this, implemented.

---

## 37.8 The GenAI pipeline — and why the index is a versioned artifact

Retrieval pipelines have a shape classical pipelines do not, and one property that is nearly always missed:

```text
documents → extract (§33) → chunk (§24.2) → embed → index → retrieve
```

| Stage | The pipeline concern |
|---|---:|
| **Extract** | The input mix, tracked ([§33.1](./33-document-and-multimodal-ai.md#331-the-document-zoo--and-why-the-input-mix-is-the-specification)) |
| **Chunk** | Chunking strategy is a **version**, not a setting |
| **Embed** | The embedding model is a **version**, and changing it invalidates the entire index |
| **Index** | Effective dates as filterable metadata ([§24.5](./24-rag-retrieval-product-design.md#245-version-certainty--the-insurance-specific-failure)) |
| **Retrieve** | Runtime, not pipeline |

> ### The finding
>
> **The index is a derived artifact with a version, and it must be rebuildable on demand.**
>
> Three things force this. **A new embedding model** means a full re-index — the old and new vectors are not comparable, so this is a migration, not an upgrade. **A chunking change** means the same. And **a complaint about a decision made in March** requires answering *what did the system retrieve at the time?* — which needs the March index, or a documented ability to rebuild it.
>
> **So the corpus, the chunking configuration and the embedding model version are all pipeline inputs that must be recorded per index build** — and an index built by a script nobody kept is a system whose past behaviour cannot be explained.

**And the erasure interaction is real:** removing a document from the corpus does not remove its vectors from a built index. **Deletion has to propagate to the index as an explicit step**, and *"we'll rebuild next quarter"* is not a compliant answer to an Article 17 request.

---

## 37.9 The boundary applied to pipelines

| Activity | A model may **propose** | Only code / a named human may **decide** |
|---|---|---|
| Schema mapping | Suggest a mapping for a new source | **The mapping that goes live** |
| Data quality rules | Draft candidate rules from a sample | Which rules gate the load |
| Reconciliation | Explain a break | **Whether two datasets agree — arithmetic** |
| Anomaly in a feed | Flag it | Whether to quarantine or proceed |
| Access requests | Summarise the request and the rights position | **Granting access** |
| Classification of derived data | Propose a classification | **The classification, and its retention** |
| Deleting data on request | Identify what is in scope | **The deletion, and confirming completeness** |

> **The rule:** *a model may describe a pipeline; it may never attest that the data is correct.* Correctness is reconciliation — **the same rule as [§13.6](./13-core-modernisation-platform-strategy.md#136-the-boundary-applied-to-modernisation): explain, never certify.**

---

## 37.10 Metrics

| Metric | Why |
|---|---|
| **Freshness per source, against SLA** | The number §37.2 says the product's claim is bounded by |
| **Arrival-lag distribution, p50 and p95** | The mean hides the coverholder who is always late |
| **Volume variance vs expected band** | Catches the break schema validation misses |
| **Reconciliation break count and value** | Value, not count — one large break beats a hundred small ones |
| **Failed loads, and mean time to recovery** | Recovery time is the operational number |
| **Replay capability, tested** | ⚠️ **Not a metric until it has been exercised.** Untested replay is a belief |
| **Datasets with an owner, a definition and a purpose limit** | The accessibility measure that predicts misuse |
| **Column-level lineage coverage** | Predicts whether an erasure request is answerable |
| **Access grants by purpose, and reviewed** | Grants only ever accumulate unless someone reviews them |

---

## 37.11 Failure modes

| # | Failure | How it presents | Cost |
|---|---|---|---|
| 1 | **Transform on ingest, no raw landing** | Simpler pipeline | **No replay.** Historical defects become permanent |
| 2 | **Non-idempotent file loads** | Occasional doubled figures | A resent bordereau silently inflates exposure |
| 3 | **Schema check without volume check** | All green | A 90% drop, or a merged column, passes |
| 4 | **No as-at dimension** | Clean current view | You cannot rebuild what a past decision saw |
| 5 | **Embeddings provisioned as ordinary data** | Nothing visible | Special-category data in an unclassified store |
| 6 | **Gold set in an unrestricted repo** | Good engineering practice | Real claims data, broadly readable |
| 7 | **Role-based but not purpose-bound access** | Everyone productive | Claims data used for pricing; a compliance finding |
| 8 | **Table-level lineage only** | Looks complete | Erasure requests unanswerable at column level |
| 9 | **Index rebuild undocumented** | Retrieval works | Cannot explain a past retrieval; embedding change becomes a crisis |
| 10 | **Deletion not propagated to the index** | Document gone from the corpus | Vectors remain; the request was not fulfilled |
| 11 | **Freshness claimed beyond the slowest input** | A confident dashboard | A two-month-old position labelled *current* |

---

## 37.12 Consulting lens

**Five questions that assess a data pipeline for AI in one meeting:**

1. *"Can you rebuild last March's published dataset today?"* — **lead with this.** It tests raw landing, idempotency, as-at modelling and replay in a single question, and the answer is usually no.
2. *"What is the arrival-lag p95 on your slowest material source, and what does the dashboard claim?"*
3. *"How is your vector store classified, and under what retention?"*
4. *"If a customer exercises erasure, what do you rebuild?"*
5. *"Show me a catalog entry with a purpose limit on it."*

### Three ranked options — an insurer whose AI programme is blocked on "data readiness"

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Split the portfolio by which readiness it needs** ([§37.1](#371-ai-ready-is-not-one-standard)). Ship the document-shaped products now against a document pipeline; sequence the row-shaped products behind the warehouse work | **Strongest.** It usually releases half the portfolio immediately, and it requires saying the warehouse programme is not the blocker it was described as |
| **2** | **Fix integrity on the two sources the priority products actually use** — raw landing, idempotency, reconciliation, as-at — and leave the rest | Narrow, fast, and it produces a pattern the next source can copy. Leaves the estate uneven |
| **3** | ⚠️ **Do the platform properly first.** Landing zone, contracts, catalog, lineage, purpose-bound access across all sources | The right end state and the wrong first move — 12–18 months before any product ships, which is how sponsors change |

---

## 37.13 Defense drills

### Drill 1 — the Chief Data Officer

> *"We've invested three years in the data platform. Why is your first question about a landing zone?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Because I need to reproduce a decision, and that needs the inputs, not the outputs."** If transformation happens on ingest, last March's published view cannot be rebuilt — which means the model validator's question about training data has no evidential answer, and a transformation defect is permanent in history. **It is one question: can you rebuild March today?** | **Strongest.** It is a single falsifiable test, it is tied to a named external requirement, and it does not dispute the three years |
| **2** | **Ask about restatement.** Reserves move and bordereaux get corrected. Without an as-at dimension the platform fights the business every month — **that is usually already a known irritation**, and naming it lands | Highly effective when true; check first |
| **3** | **Narrow the scope.** Not the whole platform — raw landing for the **two sources the AI products consume**, as a pattern | Pragmatic and unthreatening; concedes the architectural point for now |

### Drill 2 — the DPO

> *"You want to build a vector database of our claims documents."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Yes, and it inherits the classification of the documents — including special category where the source is medical."** So it gets the same lawful basis, the same retention period and the same access control as the claims store, and **deletion propagates to the index as an explicit step rather than at the next rebuild.** I would rather register it that way now than have it found later | **Strongest.** It volunteers the hard part, which is what makes the rest credible, and it pre-empts the finding |
| **2** | **Offer the derived-data test.** *If the source needed a basis and a retention period, so does everything derived from it* — embeddings, summaries, features, traces and the evaluation set | Gives them a reusable rule rather than a one-off answer; slightly abstract |
| **3** | ⚠️ **Raise the gold set unprompted.** It is a curated collection of real claims sitting in a code repository. **Propose pseudonymised or synthetic**, and say so before they find it | Uncomfortable and the right call — this one is genuinely easy to miss and hard to explain afterwards |

### Drill 3 — the Head of Underwriting

> *"The exposure dashboard says we're at 72% of our aggregate. Is that right?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"It's right as *reported*, and reporting runs about eight weeks behind on the delegated book."** Bordereaux are due 15 working days after month end and average 22, with a tail past 30 — so a policy written in early March may not be in that number until late April. **I'd put the reporting lag on the dashboard next to the figure**, because the number is useful and the label is wrong | **Strongest.** It answers honestly, quantifies the gap, and proposes a product fix rather than an engineering promise |
| **2** | **Offer the two real options.** Change the coverholder submission obligation — commercial — or restate the claim. **Not an engineering ticket either way** | Frames the decision correctly and puts it with whoever owns the binder |
| **3** | ⚠️ **Show the estimate.** Model the unreported tail and present a range with the reported figure inside it | Genuinely more useful **and** it is a model on top of a lag, so the range must be presented as an estimate and never as the position |

---

## Exit checklist — Section 37

- [ ] I can name the three different meanings of "AI-ready" and say which a product needs. **(L4)**
- [ ] I can explain why a product's freshness claim is bounded by its slowest input, and quantify it. **(L4 — the section's core)**
- [ ] I can specify raw landing, idempotency and replay, and say what each buys. **(L3/L4)**
- [ ] I can explain why an as-at dimension is required in insurance. **(L4)**
- [ ] I can name the break that schema validation misses. **(L3)**
- [ ] I can apply the derived-data test to an index, a feature store and a trace store. **(L4)**
- [ ] I can explain why the gold set is a personal-data asset. **(L4)**
- [ ] I can distinguish role-based from purpose-bound access. **(L3/L4)**
- [ ] I can say why column-level lineage is what makes erasure answerable. **(L4)**
- [ ] I can explain why the index is a versioned artifact that must be rebuildable. **(L4)**

---

## 37.14 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The pipeline shapes and their fit | **Position** — a standard classification | Conventional data-engineering practice, arranged for insurance sources |
| 2 | The bordereau lag arithmetic — 15 days due, 22 average, 12% past 30 | **⚠️ D — illustrative construction** | **Every figure is invented.** Lags vary enormously by coverholder and market. **The pattern — freshness bounded by a counterparty's process — is the durable part** |
| 3 | Idempotency and replay as the two mechanisms | **Position**, standard practice | Argued from the reproducibility requirement in [§36](./36-model-risk-management.md) rather than from a source |
| 4 | Volume and distribution checks catch what schema checks miss | **Position**, mechanically clear | The merged-column example is constructed; the class of failure is real |
| 5 | **Derived data inherits its source's classification** | **B/Position** — follows from data-protection principle | Not legal advice. **The inference is sound and the application to embeddings is the part most often missed.** Confirm with your DPO |
| 6 | Pseudonymisation is not anonymisation where you hold the key | **B** | Standard position across data-protection regimes. Consistent with [§17.2](./17-ai-product-craft-what-changed.md#172-memory-and-state--including-the-erasure-problem) |
| 7 | Column-level lineage is required for tractable erasure | **Position** | Argued. Table-level lineage genuinely cannot scope a subject's derived data |
| 8 | Changing the embedding model invalidates the index | **B** — a property of vector search | Old and new vectors are not comparable. Uncontested |
| 9 | The purpose-limit field in a catalog entry | **Position** — an argued practice | Cheap, unusual, and it addresses misuse by people who *have* legitimate access |

---

## 37.15 Further reading

| Where | What it adds |
|---|---|
| [Section 23](./23-data-product-management.md) | What data a product needs, and whether you may use it |
| [Section 33 §33.1](./33-document-and-multimodal-ai.md#331-the-document-zoo--and-why-the-input-mix-is-the-specification) | Input-mix drift — the same third-party problem, one layer up |
| [Section 24 §24.5](./24-rag-retrieval-product-design.md#245-version-certainty--the-insurance-specific-failure) | Why effective dates must be filterable index metadata |
| [Section 17 §17.2](./17-ai-product-craft-what-changed.md#172-memory-and-state--including-the-erasure-problem) | The erasure problem this section's lineage requirement serves |
| [Section 36 §36.3](./36-model-risk-management.md#363-the-twelve-questions-a-validator-asks) | The validator questions replay and lineage exist to answer |
| [Section 38](./38-reference-technology-architecture.md) | Where these pipelines sit in the whole stack |
| [Module 30 — Data Infrastructure, Pipelines &amp; Engineering](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-30-data-infrastructure-engineering.md) | The engineering treatment in full |

---

*Nothing here is legal or data-protection advice. Classification, lawful basis, retention and anonymisation are questions for qualified advice and your DPO.*

→ Next: **[Section 38 — The Reference Technology Architecture](./38-reference-technology-architecture.md)**
← Back to **[Learning Guide home](./README.md)**
