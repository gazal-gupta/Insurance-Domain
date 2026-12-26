# Module 31 — Integration Architecture: APIs, Microservices, Events & Insurance Standards

**Part VII · Enterprise Architecture & Solution Engineering · Field reference**

> **AI creates value only when it's *connected* — to core systems, to partners, to the channels where work happens. Integration is where "the model works" becomes "the business uses it."** This module covers the connective tissue: API-led architecture, microservices, event-driven design, integration platforms, and — critically for insurance — the interoperability *standards* (ACORD, EDI, Open Insurance, FHIR) that let systems and partners exchange data at all. It's the layer that turns the [Module 28](./module-28-enterprise-solution-architecture.md) reference architecture into a working, interoperable whole, and it's where AI tool-calling and the emerging MCP protocol ([Module 32](./module-32-agentic-ai-infrastructure-ecosystem.md)) meet enterprise integration.
>
> **The insight:** *AI services are just another set of services on the enterprise integration fabric — design them API-first and event-aware, or they become another island.*

---

## Visual overview — API-led + event-driven integration

```mermaid
flowchart TD
    subgraph EXP["Experience APIs"]
      E1["Broker portal API · claims app API · partner API"]
    end
    subgraph PROC["Process / orchestration APIs"]
      P1["Submission-to-quote · FNOL-to-triage · claim lifecycle"]
    end
    subgraph SYS["System APIs (facades)"]
      S1["Policy admin"]
      S2["Claims core"]
      S3["AI services (RAG · agents · scoring)"]
      S4["External data / partners"]
    end
    E1 --> P1 --> S1 & S2 & S3 & S4
    BUS["Event backbone (Kafka / pub-sub)"] -.->|"FNOL created · policy bound · claim updated"| P1
    GW["API gateway: auth · rate-limit · versioning · observability"] --- E1
```

*Three API tiers (experience → process → system) decouple channels from core systems; an event backbone carries business events; AI services sit on the fabric as first-class system APIs. A gateway secures and governs everything.*

---

## Module goal

Command the integration architecture for insurance AI: API-led connectivity and management, the microservices-vs-monolith decision, event-driven architecture, integration platforms (iPaaS/ESB), and insurance interoperability standards — so AI services integrate cleanly with core systems, partners, and channels rather than becoming isolated tools.

---

## 1. API-led connectivity & API management

- **The three-tier API model** (MuleSoft-style): **System APIs** (unlock data from core systems — the facades of [M29](./module-29-legacy-modernization-integration.md)), **Process APIs** (orchestrate business processes across systems), **Experience APIs** (tailored to each channel). Decoupling means you change a channel or a core system without rewriting everything.
- **API styles:** **REST** (default, resource-oriented), **GraphQL** (client-shaped queries, fewer round-trips), **gRPC** (low-latency service-to-service), **webhooks** (push notifications).
- **API management (the gateway):** authentication/authorization (OAuth 2.0/OIDC), rate limiting/throttling, versioning, request/response transformation, caching, monitoring, and a developer portal. **AI-specific:** the gateway is also where you enforce token/spend limits, PII filtering, and per-consumer model routing.
- **Contracts:** OpenAPI/JSON-Schema specs as the contract; design-first API development; backward-compatible versioning.

**AI as APIs:** expose every AI capability (extraction, RAG-answer, scoring, agent) as a versioned, contracted, gated API so any channel or system can consume it — and so AI *consumes* core-system and external APIs via tool-calling ([M5 W30](./module-5-ai-agents-agentic-workflows.md)).

---

## 2. Microservices vs. monolith (right-sizing decomposition)

| Style | When | Insurance AI note |
|---|---|---|
| **Monolith** | Small scope, one team, simple | A single AI app/PoC is fine as a modular monolith (this repo — one Next.js app, namespaced use cases) |
| **Modular monolith** | Want modularity without ops overhead | Often the *right* default — decompose later if needed |
| **Microservices** | Independent scaling/deployment/teams; clear bounded contexts | Separate services for RAG, extraction, scoring, orchestration once scale/teams justify it |

**Anti-pattern warning:** premature microservices add distributed-systems complexity (network, consistency, observability, deployment) that most AI programs don't need yet. **Right-size** (echoing over-engineering caution in [M4 W26](./module-4-rag-vector-databases.md)/[M5 W29](./module-5-ai-agents-agentic-workflows.md)/[M14](./module-14-emerging-tech-convergence.md)). Decompose along **bounded contexts** (DDD): policy, claims, underwriting, party — not arbitrarily.

---

## 3. Event-driven architecture

- **Why events for insurance AI:** insurance is a stream of business events (*FNOL created, policy bound, endorsement made, claim updated, payment issued*). Emitting these as events lets AI react asynchronously without tight coupling.
- **Patterns:** **pub/sub** (broadcast events), **event streaming** (Kafka — durable, replayable log), **event sourcing** (state as an event log), **sagas** (long-running distributed workflows with compensation), **CQRS** (separate read/write models).
- **AI fit:** *event-driven inference* ([M28 §2](./module-28-enterprise-solution-architecture.md)) — "FNOL created" → triage pipeline runs → "triage complete" event → briefing posted. Decoupled, resilient, scalable, and naturally auditable (the event log *is* an audit trail — [M27](./module-27-risk-compliance-deployment-governance.md)).
- **Trade-off:** eventual consistency and harder debugging vs. loose coupling and resilience. Use events for cross-system reactions; keep synchronous calls for interactive, immediate needs.

---

## 4. Integration platforms & middleware

- **iPaaS** (Integration Platform as a Service — Boomi, MuleSoft, Workato, Azure Integration Services): managed connectors, orchestration, and mapping between SaaS, legacy, and AI services. Fast for connecting a heterogeneous insurance estate.
- **ESB / message broker:** older enterprise integration backbone; still common in insurers.
- **When to use what:** iPaaS/connectors for SaaS-to-SaaS and quick wins; event backbone (Kafka) for high-volume, real-time, decoupled flows; direct APIs for tight, interactive integrations. Avoid rebuilding an integration platform you can buy (build-vs-buy, [M19](./module-19-insurtech-vendor-ecosystem.md)).

---

## 5. Insurance interoperability standards (the domain layer)

Generic integration knowledge isn't enough — insurance has its own standards, and knowing them is a credibility signal:

| Standard | What it is | Where it matters |
|---|---|---|
| **ACORD** | The insurance data standard body — forms, and the **AL3 (legacy EDI)**, **XML**, and modern messaging/reference models | The lingua franca of P&C/commercial data exchange; broker-carrier integration |
| **EDI** | Electronic data interchange (incl. ACORD AL3) | Legacy broker/carrier/bordereaux exchange |
| **Open Insurance / Open API initiatives** | API-first data-sharing standards (regional: Open Insurance Europe, UK, Brazil) | Ecosystem/embedded plays ([M9 W54](./module-9-insurance-innovation-value-creation.md)); partner integration |
| **FHIR** | Health data interoperability standard | Health insurance, medical data ([M13 W80](./module-13-line-of-business-deep-dives.md)) |
| **Lloyd's Blueprint Two / DPS** | London-market digital data standards & processing | Specialty/London-market integration ([M13 W83](./module-13-line-of-business-deep-dives.md), [M27](./module-27-risk-compliance-deployment-governance.md)) |
| **ISO 20022 / payment standards** | Financial messaging | Premium/claims payments |

**AI angle:** GenAI is excellent at *mapping between* messy real-world data and these standards (e.g., a non-standard broker submission → ACORD-structured JSON — exactly the UC4 submission-extractor pattern), and standards make AI outputs *interoperable* across the ecosystem.

---

## 6. Where integration meets the agentic frontier

Tool/function calling ([M5 W30](./module-5-ai-agents-agentic-workflows.md)) *is* API consumption by an LLM. The emerging **Model Context Protocol (MCP)** standardizes how agents discover and call tools/data sources — effectively an **integration standard for AI** (full treatment in [Module 32](./module-32-agentic-ai-infrastructure-ecosystem.md)). Design your APIs well now and they become the tools your agents use later: clean, contracted, gated APIs are *agent-ready* APIs.

---

## Worked example — integrating UC4 (Underwriting Workbench) into the enterprise

- **Experience API:** the workbench UI + a partner/broker submission API.
- **Process API:** "submission-to-quote" orchestration.
- **System APIs:** policy-admin facade ([M29](./module-29-legacy-modernization-integration.md)), the AI services (extraction, evidence RAG, pricing), external threat/CAT data feeds.
- **Events:** "submission received" → async extraction + triage; "quote ready" → notify broker.
- **Standards:** ingest ACORD/broker formats → normalize to a canonical model via GenAI extraction; expose quotes in a standard schema.
- **Gateway:** OAuth for brokers, rate limits, PII filtering, per-line model routing, full observability.

---

## Practice drill

For one repo use case, design the **integration architecture**: the three API tiers with example endpoints, the microservices-vs-monolith decision with rationale, the key business events and how AI reacts to them, the relevant insurance standard(s) and where GenAI maps to/from them, and the gateway policies (auth, limits, PII, routing). Draw the API-led + event diagram.

## Defense drill

*"Let's build 15 microservices and a Kafka backbone for our first GenAI pilot."* Argue for right-sizing (modular monolith first; events only where cross-system reactions justify them; iPaaS/gateway you buy not build), name the distributed-systems complexity a pilot doesn't need, and the one condition under which the full event-driven microservices architecture *is* warranted.

---

## Module 31 exit checklist

- [ ] I can design an API-led architecture (system/process/experience) with proper API management. **(L4)**
- [ ] I can right-size microservices vs. monolith along bounded contexts. **(L4)**
- [ ] I can design event-driven AI integration and know its consistency trade-offs. **(L4)**
- [ ] I know the insurance interoperability standards (ACORD/EDI/Open Insurance/FHIR/Blueprint Two) and where GenAI maps to them. **(L3/L4)**
- [ ] I design APIs that are also agent-ready (clean, contracted, gated) for the MCP/tool-calling future. **(L4)**

→ Next: **[Module 32 — Agentic AI Infrastructure & the Emerging AI Ecosystem](./module-32-agentic-ai-infrastructure-ecosystem.md)**
