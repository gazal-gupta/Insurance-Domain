# Module 30 — Data Infrastructure, Pipelines & Engineering

**Part VII · Enterprise Architecture & Solution Engineering · Field reference**

> **[Module 10](./module-10-data-strategy-foundations.md) taught data *strategy* — the moat, readiness, governance-as-strategy. This module is the *engineering layer beneath it*: the platforms, pipelines, and infrastructure that actually move, store, and serve data to AI in production.** A brilliant data strategy dies without the plumbing to execute it. When a client asks "can we do real-time fraud scoring?" or "why does our RAG return stale wordings?", the answer lives here — in the data platform, the pipelines, and the serving infrastructure. This is the CDO/data-engineering lens on making AI actually run.
>
> **The truth every AI solution architect learns:** *the data pipeline is the product.* Model quality is bounded by data freshness, quality, and availability — and those are infrastructure problems, not model problems.

---

## Visual overview — the medallion data platform feeding AI

```mermaid
flowchart LR
    subgraph SRC["Sources"]
      CORE["Core systems (CDC)"]
      DOCS["Documents / email"]
      EXT["External / IoT / streams"]
    end
    SRC --> BRONZE["Bronze<br/>raw ingested"]
    BRONZE --> SILVER["Silver<br/>cleaned, conformed, MDM"]
    SILVER --> GOLD["Gold<br/>curated data products"]
    GOLD --> SERVE["Serving layer"]
    SERVE --> FS["Feature store (ML)"]
    SERVE --> VS["Vector store (RAG)"]
    SERVE --> BI["BI / actuarial"]
    FS --> AI["AI / GenAI"]
    VS --> AI
    GOV["Governance: catalog · lineage · quality · access · PII"] -.-> BRONZE
    GOV -.-> SILVER
    GOV -.-> GOLD
```

*Raw → cleaned/conformed (with MDM) → curated products → served to feature stores (ML), vector stores (RAG), and BI. Governance and quality run across every stage.*

---

## Module goal

Command the data infrastructure that makes insurance AI production-grade: the data platform (lakehouse/medallion), batch vs. streaming pipelines, the AI-specific serving infrastructure (feature stores, vector stores, embedding pipelines), data quality/MDM/observability engineering, and the operationalization of data governance. This is the execution layer under [Module 10](./module-10-data-strategy-foundations.md) and a key layer of the [Module 28](./module-28-enterprise-solution-architecture.md) architecture.

---

## 1. The data platform — lakehouse & the medallion architecture

- **Warehouse vs. lake vs. lakehouse:** warehouse (structured, SQL, BI), lake (raw, cheap, any format), **lakehouse** (both — structured performance on cheap open storage; the modern default: Databricks, Snowflake, BigQuery, Fabric).
- **Medallion architecture:** **Bronze** (raw ingested, immutable), **Silver** (cleaned, deduplicated, conformed, MDM-resolved), **Gold** (curated, business-ready data products). AI consumes Gold (and Silver for training).
- **Data products & mesh** ([M10 W65](./module-10-data-strategy-foundations.md)): domain-owned, contract-backed, productized datasets with SLAs — the organizational counterpart to the technical platform.

**Insurance nuance:** the estate is heterogeneous (core-system extracts + documents + external + streams). The platform must unify structured (policies/claims) and unstructured (wordings/correspondence — the GenAI unlock) — increasingly a "**context layer**" that serves both feature stores *and* vector stores.

---

## 2. Pipelines — batch, streaming & orchestration

| Pipeline type | Tech pattern | Insurance use | Trade-off |
|---|---|---|---|
| **Batch ETL/ELT** | Scheduled jobs; dbt for transforms | Nightly claims/policy loads, training-set builds, bordereaux processing | Simple, cheap; stale between runs |
| **Streaming / real-time** | Event streaming (Kafka/Kinesis/PubSub), stream processing | Telematics scoring, fraud signals at FNOL, embedded triggers | Powerful; complex, costly — don't use when batch suffices |
| **Change Data Capture (CDC)** | Stream DB-log changes | Keep AI data fresh vs. core systems without app changes ([M29](./module-29-legacy-modernization-integration.md)) | Schema coupling |
| **Orchestration** | Airflow / Dagster / Prefect / dbt | Sequence, schedule, retry, monitor pipelines | Ops overhead |
| **Document/embedding pipeline** | OCR/parse → chunk → embed → index; re-embed on change | Keep the RAG index current with wording versions ([M4](./module-4-rag-vector-databases.md)) | Re-embedding cost on model/chunk change |

**The real-time question is an architecture decision** ([M28](./module-28-enterprise-solution-architecture.md)): real-time data infra is 5–10× the complexity/cost of batch. Justify it by the use case (fraud-at-FNOL yes; monthly reserve commentary no).

---

## 3. AI-specific serving infrastructure

| Component | Purpose | Insurance relevance |
|---|---|---|
| **Feature store** | Consistent, reusable ML features; **offline (training) + online (real-time serving) parity** | Pricing/fraud/propensity features reused across models; avoids training/serving skew |
| **Vector store** | Embeddings + metadata for semantic retrieval | RAG over wordings/claims ([M4 W23](./module-4-rag-vector-databases.md)); `pgvector` on the repo's Supabase, or a dedicated DB at scale |
| **Embedding pipeline** | Generate/refresh embeddings; version + freshness | Wording updates must re-embed or RAG returns stale coverage |
| **Online/low-latency store** | Serve features/context in ms | Real-time quote/fraud scoring |
| **Model/artifact registry** | Version models, prompts, configs | LLMOps + Lloyd's MRM inventory ([M11](./module-11-scaling-ai-platforms-llmops.md)/[M27](./module-27-risk-compliance-deployment-governance.md)) |

**Training/serving skew** and **stale indexes** are the two most common silent data-infra failures behind "the model worked in testing but not live." Design freshness and parity in.

---

## 4. Data quality, MDM & observability engineering

- **Data quality engineering:** automated validation (accuracy, completeness, timeliness, validity — [M10 W62](./module-10-data-strategy-foundations.md)); **data contracts** (producer-consumer schemas with SLAs); tests in the pipeline (Great Expectations-style). *GIGO is fatal for AI and GenAI amplifies silent quality problems.*
- **Master Data Management (MDM):** a single, resolved view of **customer / policy / claim** across siloed and M&A-sprawled systems. Entity resolution/deduplication is foundational — and directly enables fraud entity-linking (UC3) and a true single-customer view.
- **Data observability:** monitor freshness, volume, schema drift, distribution drift, and lineage in production (Monte Carlo-style). The data analogue of [M11](./module-11-scaling-ai-platforms-llmops.md)'s model observability — catch a broken upstream feed before it silently degrades every downstream model.

---

## 5. Operationalizing data governance (the infra layer of M6/M10)

Governance is a *strategy* in [M6](./module-6-ai-risk-ethics-eu-ai-act.md)/[M10](./module-10-data-strategy-foundations.md); here it's *implemented*:

| Governance function | Infrastructure implementation |
|---|---|
| **Cataloging & discovery** | Data catalog (business + technical metadata) |
| **Lineage** | End-to-end lineage (source → AI output) for audit ([M27](./module-27-risk-compliance-deployment-governance.md)) |
| **Access control** | Row/column/document-level permissions; tenancy isolation ([M4 W27](./module-4-rag-vector-databases.md), [M18](./module-18-ai-security-mlsecops.md)) |
| **PII protection** | Classification, masking/tokenization, redaction *before* embedding (embeddings can leak — [M18 W113](./module-18-ai-security-mlsecops.md)) |
| **Residency** | Where data physically lives/moves; regional isolation ([M17](./module-17-global-ai-regulatory-landscape.md), [M14 W91](./module-14-emerging-tech-convergence.md)) |
| **Retention & erasure** | Lifecycle + GDPR right-to-erasure across the platform *and* model memory ([M5 W32](./module-5-ai-agents-agentic-workflows.md)) |

**Green/sustainable data:** storage tiering, avoiding needless re-computation/re-embedding, batch over always-on, and right-sized compute reduce both **cost and carbon** — a genuine NFR ([M28 §3](./module-28-enterprise-solution-architecture.md)).

---

## Worked example — the data infrastructure behind UC2 (Policy Q&A) at production scale

- **Ingest:** CDC from policy-admin for policy/version metadata; a document pipeline (OCR → parse → chunk → embed) over wordings from ECM.
- **Platform:** medallion — Bronze (raw wordings), Silver (parsed, version-tagged, endorsement-linked), Gold (a "policy knowledge" data product).
- **Serve:** vector store (`pgvector`/dedicated) with metadata filters (`product`, `version`, `customer`); an embedding-freshness job re-embeds on wording updates.
- **Quality/MDM:** contract that every chunk carries `wording_version`; MDM resolves the customer→policy→wording-version link so a customer only ever retrieves *their* version.
- **Governance:** per-customer access filter, PII redaction pre-embedding, lineage from answer → clause → source doc for audit.

*This is what makes the [M4](./module-4-rag-vector-databases.md) RAG system actually production-grade.*

---

## Practice drill

For one repo use case, design the **data infrastructure**: sources + extraction (batch/CDC/doc), the medallion layers, the serving component(s) (feature and/or vector store), a freshness strategy, two data-quality contracts, the MDM entities needed, and the governance controls (access, PII, lineage, residency). Draw the platform diagram.

## Defense drill

*"Our RAG bot quoted an out-of-date policy wording to a customer."* Diagnose it as a **data-infrastructure** failure (stale embedding index, no version metadata/MDM link, no freshness pipeline, no re-embed on update) — not a model failure — and give three infra fixes plus the monitoring that would have caught it.

---

## Module 30 exit checklist

- [ ] I can design a lakehouse/medallion platform that unifies structured + unstructured insurance data. **(L3/L4)**
- [ ] I can choose batch vs. streaming vs. CDC and justify real-time only when warranted. **(L4)**
- [ ] I can design AI-serving infra (feature/vector stores, embedding freshness) and avoid skew/staleness. **(L4)**
- [ ] I can engineer data quality, MDM, and observability into the pipeline. **(L4)**
- [ ] I can operationalize governance (catalog, lineage, access, PII, residency, erasure) at the infra layer. **(L4)**

→ Next: **[Module 31 — Integration Architecture: APIs, Microservices, Events & Standards](./module-31-integration-architecture-apis-events.md)**
