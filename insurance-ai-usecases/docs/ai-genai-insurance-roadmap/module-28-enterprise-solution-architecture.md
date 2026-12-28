# Module 28 — Enterprise & Solution Architecture for Insurance AI

**Part VII · Enterprise Architecture & Solution Engineering · Field reference (the solution architect's blueprint)**

> **Most insurance AI programs don't fail on the model — they fail on the architecture around it: how it integrates with core systems, meets non-functional requirements, and survives contact with a 30-year-old IT estate.** Modules 1–27 make you fluent in AI, value, governance, and delivery. This tier makes you fluent in the thing a **CTO, enterprise architect, and solution architect** are actually accountable for: designing an AI solution that is scalable, secure, resilient, integrable, and maintainable *inside a real insurer*. This module is the overarching blueprint; Modules 29–32 drill into legacy, data infra, integration, and the agentic/ecosystem frontier.
>
> **The governing truth:** *an AI capability without a solution architecture is a demo. The architecture — not the model — is what makes it production-grade, and it is where 70% of the implementation risk lives.* You cannot advise "implement AI" credibly without owning this lens.

---

## Visual overview — the insurance AI enterprise reference architecture

```mermaid
flowchart TD
    subgraph BUS["Business / experience layer"]
      CH["Channels: portal · broker · agent · API · chat/voice"]
    end
    subgraph APP["Application / AI layer"]
      AISVC["AI services: RAG · agents · extraction · scoring"]
      CORE["Core systems: policy admin · claims · billing"]
      MS["Microservices + orchestration"]
    end
    subgraph INT["Integration layer"]
      API["API gateway · events · iPaaS · ACORD/EDI"]
    end
    subgraph DATA["Data layer"]
      DP["Data platform: lakehouse · streaming · feature/vector stores"]
    end
    subgraph FND["Foundation / platform"]
      CLOUD["Cloud/hybrid · security · IAM · observability · FinOps"]
    end
    CH --> APP --> INT --> DATA --> FND
    GOV["Governance & NFRs run across all layers"] -.-> BUS
    GOV -.-> APP
    GOV -.-> INT
    GOV -.-> DATA
    GOV -.-> FND
```

*The AI layer is one layer of a whole; its value depends on the integration, data, and foundation layers beneath — and on the non-functional requirements and governance that cut across all of them.*

---

## Module goal

Own the solution-architect's view of insurance AI: the enterprise reference architecture, the architecture patterns for AI workloads, the non-functional requirements ("-ilities") that determine production-readiness, the wrap-vs-replace decision, and the architecture-governance mechanisms (ADRs, review boards, trade-off analysis) that keep a program coherent. This module sits *above* the platform ([Module 11](./module-11-scaling-ai-platforms-llmops.md)) and the app-level six-layer pattern ([Module 25](./module-25-solution-architecture-build-playbook.md)) and *frames* Modules 29–32.

---

## 1. The solution architect's mandate & the layered reference architecture

An enterprise AI solution has to answer, coherently: *who uses it (experience), what it does (application/AI), how it connects (integration), what feeds it (data), and what it runs on (foundation)* — with governance and NFRs across all of them. Use a layered reference architecture (TOGAF-style business/data/application/technology) so every design decision has a home:

| Layer | Concern | Insurance AI content | Deep-dive |
|---|---|---|---|
| **Experience** | How users/systems interact | Portals, broker/agent desktops, embedded widgets, chat/voice, partner APIs | [M21](./module-21-conversational-voice-cx-ai.md) |
| **Application / AI** | Business logic + AI services | Core systems (policy/claims/billing) + AI services (RAG, agents, extraction, scoring) + orchestration | [M25](./module-25-solution-architecture-build-playbook.md), [M32](./module-32-agentic-ai-infrastructure-ecosystem.md) |
| **Integration** | How things connect | API gateway, events, iPaaS, insurance standards (ACORD/EDI) | [M31](./module-31-integration-architecture-apis-events.md) |
| **Data** | What feeds AI | Lakehouse, pipelines, streaming, feature/vector stores, MDM | [M30](./module-30-data-infrastructure-engineering.md) |
| **Foundation / platform** | What it runs on | Cloud/hybrid, IAM/security, observability, FinOps, model gateway | [M11](./module-11-scaling-ai-platforms-llmops.md) |
| **Legacy estate** | What already exists | Core admin systems, mainframe, silos — the constraint that shapes everything | [M29](./module-29-legacy-modernization-integration.md) |

**Consulting lens:** clients conflate "the model" with "the solution." Drawing this layered picture and showing that the AI layer is ~20% of the work — the other 80% is integration, data, and foundation — instantly reframes scope, budget, and risk (and explains the pilot-to-production chasm of [M11](./module-11-scaling-ai-platforms-llmops.md)).

---

## 2. Architecture patterns for AI workloads

Choose the pattern that matches the use case's latency, volume, and consequence:

| Pattern | When | Insurance example |
|---|---|---|
| **Synchronous request-response** | Interactive, low-latency (<a few sec) | Policy Q&A, agent copilot, real-time quote assist |
| **Asynchronous / event-driven inference** | Fire-and-forget, decoupled | FNOL received → event → triage pipeline runs → result posted back |
| **Batch inference** | High volume, latency-tolerant | Overnight bordereaux anomaly scan, portfolio re-scoring, reserve commentary |
| **Streaming / real-time** | Continuous data, immediate action | Telematics scoring, fraud signals at FNOL, embedded triggers |
| **Human-in-the-loop workflow** | Consequential decisions | STP with review gate, UW workbench (the repo's UC1/UC4 pattern) |
| **RAG-as-a-service** | Shared grounded Q&A across apps | A central policy-knowledge service consumed by Q&A, claims, UW |
| **Agentic orchestration** | Multi-step, tool-using | Submission-to-quote workbench ([M32](./module-32-agentic-ai-infrastructure-ecosystem.md)) |

**The build-time decision:** real-time vs. batch is an *architecture* decision with big cost/complexity consequences — don't build streaming when a nightly batch suffices (over-engineering, [M4 W26](./module-4-rag-vector-databases.md), [M14](./module-14-emerging-tech-convergence.md)).

---

## 3. Non-functional requirements — the "-ilities" that decide production-readiness

A model that's accurate but not scalable/secure/available is not deployable. Specify NFRs *explicitly* for every AI solution (this is what separates a solution architect from a prototyper):

| NFR ("-ility") | Question | Insurance stakes |
|---|---|---|
| **Scalability** | Handles peak volume? (Mon-morning submission surge, CAT-event claims spike) | Under-provisioned AI collapses exactly when needed most |
| **Availability / resilience** | Uptime target? Failover if the model provider is down? (DR/BCP) | Claims/UW can't stop; needs graceful degradation ([M11 W70](./module-11-scaling-ai-platforms-llmops.md)) |
| **Latency / performance** | p50/p95/p99 response time? | >5s and underwriters revert to manual (adoption killed) |
| **Security** | AuthN/AuthZ, encryption, tenancy isolation, secrets | PII, money, decisions ([M18](./module-18-ai-security-mlsecops.md), [M27](./module-27-risk-compliance-deployment-governance.md)) |
| **Observability** | Can you trace/monitor/debug every call and cost? | Precondition for trust, audit, FinOps ([M11](./module-11-scaling-ai-platforms-llmops.md)) |
| **Maintainability** | Prompt/model/config change without rebuild? | PromptOps, versioning ([M3 W18](./module-3-prompt-engineering.md)) |
| **Interoperability** | Standards-based, integrable? | ACORD/EDI/APIs ([M31](./module-31-integration-architecture-apis-events.md)) |
| **Cost-efficiency** | Cost per transaction at scale? | AI FinOps ([M7](./module-7-genai-economics-roi.md), [M11 W70](./module-11-scaling-ai-platforms-llmops.md)) |
| **Data residency / sovereignty** | Where does data/inference physically run? | GDPR/PIPL → drives cloud/edge topology ([M17](./module-17-global-ai-regulatory-landscape.md), [M14 W91](./module-14-emerging-tech-convergence.md)) |
| **Compliance / auditability** | Evidence for regulators built in? | Lloyd's/FCA/EU AI Act ([M27](./module-27-risk-compliance-deployment-governance.md)) |
| **Sustainability** | Compute/carbon footprint? | Green-AI: model tiering, caching, batch, right-sizing reduce cost *and* carbon |

---

## 4. Wrap vs. replace vs. rebuild (the AI-on-legacy strategy)

The defining insurance architecture decision. AI usually lands *on top of* an estate you can't replace overnight:

```mermaid
flowchart TD
    NEED["AI capability need"] --> Q1{"Core system<br/>changeable safely?"}
    Q1 -->|no, high-risk| WRAP["WRAP: AI as a layer around legacy<br/>(API facade, read-only, human-in-loop)"]
    Q1 -->|"yes, incrementally"| STR["STRANGLE: peel off capabilities<br/>into new AI-enabled services"]
    Q1 -->|"end-of-life anyway"| REP["REPLACE: modernize core, build AI-native<br/>(long, risky, rare as a first move)"]
    WRAP --> LAND["Land AI into existing workflows (the last mile)"]
    STR --> LAND
```

**Default heuristic:** *wrap first, strangle progressively, replace rarely.* Most AI value is captured by wrapping legacy with AI services and landing results into the workflows people already use — full detail in [Module 29](./module-29-legacy-modernization-integration.md).

---

## 5. Architecture governance: ADRs, review boards & trade-off analysis

- **Architecture Decision Records (ADRs)** — capture each significant decision (context, options, decision, consequences). The audit trail of *why* the architecture is what it is — invaluable for regulators and successors.
- **Architecture Review Board / design authority** — reviews solutions against principles, NFRs, security, and reuse (prevents 20 teams building 20 vector stores — the anti-platform failure of [M11](./module-11-scaling-ai-platforms-llmops.md)).
- **Trade-off analysis** — every architecture is a set of trade-offs (latency vs cost, flexibility vs control, build vs buy). Make them *explicit* (a mini-ATAM): name the quality attributes, the scenarios, and the trade-off you chose. This is the [Appendix A §15](./appendix-a-consulting-toolkit.md) defense structure applied to architecture.

---

## Worked example — the repo as a reference architecture

Map this repo onto the layered model: **Experience** = Next.js workbench UIs; **Application/AI** = agent pipelines (`lib/*/agents`) + deterministic rules; **Integration** = API routes (`app/api/*`); **Data** = Supabase/Postgres (+ `pgvector` for RAG); **Foundation** = Vercel/Supabase hosting, Claude/Ollama via a provider switch, `audit_log` observability. Note the *deliberate* NFR choices: deterministic pricing/STP (auditability), provider switch (portability/residency), audit log (observability/compliance), config-driven lines (maintainability). A production insurer version would add: an API gateway, event backbone, a real data platform, IAM/SSO, DR, and an architecture review board.

---

## Practice drill

Produce a **1-page solution-architecture blueprint** for one repo use case: the layered reference diagram, the chosen inference pattern (sync/async/batch/streaming), an explicit NFR table with targets, the wrap-vs-replace decision, and 3 ADRs for the biggest decisions. Present it as you would to an architecture review board.

## Defense drill

*"We've picked the model and built a great demo — we're basically done, right?"* Use the layered architecture to show the ~80% that remains (integration, data platform, NFRs, security, DR, the last mile into core systems), quantify the production-readiness gap, and give three sequencing options (wrap-first MVP → strangle → scale).

---

## Module 28 exit checklist

- [ ] I can draw the layered insurance AI enterprise reference architecture and place any component. **(L3/L4)**
- [ ] I can choose the right inference pattern (sync/async/batch/streaming/HITL) for a use case. **(L4)**
- [ ] I specify explicit NFRs (the "-ilities") with targets for every AI solution. **(L4)**
- [ ] I can make and defend the wrap-vs-replace-vs-rebuild decision. **(L4)**
- [ ] I use ADRs, review boards, and explicit trade-off analysis to govern architecture. **(L3/L4)**

→ Next: **[Module 29 — Legacy Modernization & Core-System Integration](./module-29-legacy-modernization-integration.md)**
