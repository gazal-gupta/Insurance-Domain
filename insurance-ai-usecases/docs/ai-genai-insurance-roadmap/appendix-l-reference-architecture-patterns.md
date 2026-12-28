# Appendix L — Reference Architecture Pattern Library

**Reusable solution-architecture patterns for insurance AI.** Each pattern is a proven shape for a class of use case — with a diagram, when to use it, the key components, and the guardrails. Drop the right pattern on a use case instead of designing from scratch. These operationalize [Module 28](./module-28-enterprise-solution-architecture.md) (architecture), [Module 25](./module-25-solution-architecture-build-playbook.md) (six layers), and Modules 29–32 (legacy, data, integration, agentic).

> **The selection rule:** match the pattern to the use case's *latency, consequence, and complexity* — and always choose the **simplest pattern that clears the accuracy/consequence bar** ([M4 W26](./module-4-rag-vector-databases.md), [M5 W29](./module-5-ai-agents-agentic-workflows.md), [M14](./module-14-emerging-tech-convergence.md), [M31](./module-31-integration-architecture-apis-events.md)). Over-engineering is a value-destroyer.

---

## Pattern 1 — Grounded RAG Q&A service

**Use for:** policy Q&A, appetite copilot, knowledge assistants (UC2). Interactive, grounded, cited.

```mermaid
flowchart LR
    Q["User query"] --> GW["API gateway (auth · PII · limits)"]
    GW --> RET["Hybrid retrieval + rerank"]
    RET --> VS["Vector store (+ metadata filters)"]
    RET --> LLM["LLM: grounded generation + citation"]
    LLM --> AB{"Grounded?"}
    AB -->|no| ESC["Abstain / escalate"]
    AB -->|yes| ANS["Answer + citation + confidence"]
    IDX["Ingestion: chunk → embed → index (+ freshness job)"] -.-> VS
```
**Guardrails:** faithfulness + citation, correct abstention, per-tenant access filter, embedding freshness ([M4](./module-4-rag-vector-databases.md), [M30](./module-30-data-infrastructure-engineering.md)). **Don't:** fine-tune for facts; skip abstention.

---

## Pattern 2 — Deterministic-gated agent pipeline

**Use for:** claims triage (UC1), underwriting (UC4) — multi-step, with consequential decisions.

```mermaid
flowchart LR
    IN["Input (FNOL / submission)"] --> A1["LLM: extract"]
    A1 --> A2["LLM: coverage / assess (grounded)"]
    A2 --> A3["LLM: severity / risk (cited)"]
    A3 --> RULES["DETERMINISTIC engine: STP / pricing decision"]
    RULES --> GATE["Human-review gate (Art. 22)"]
    GATE --> OUT["Action + audit log"]
```
**Guardrails:** consequential decision is *code, not model*; human gate on legal-effect decisions; every step logged ([M5](./module-5-ai-agents-agentic-workflows.md), [M6](./module-6-ai-risk-ethics-eu-ai-act.md), [M27](./module-27-risk-compliance-deployment-governance.md)). **The workhorse insurance pattern.**

---

## Pattern 3 — Event-driven async inference

**Use for:** high-volume, latency-tolerant, decoupled flows (FNOL→triage, submission→extraction).

```mermaid
flowchart LR
    SYS["Core system"] -->|"'FNOL created' event"| BUS["Event backbone"]
    BUS --> WORK["AI worker (pipeline)"]
    WORK --> RES["Result event"]
    RES --> BACK["Write-back to core (human-gated)"]
    RES --> LOG["Audit / telemetry"]
```
**Use when:** you want decoupling, resilience, and natural auditability; not for interactive sub-second needs ([M28 §2](./module-28-enterprise-solution-architecture.md), [M31](./module-31-integration-architecture-apis-events.md)).

---

## Pattern 4 — Legacy-wrap (facade + anti-corruption + last mile)

**Use for:** landing AI on a legacy core you can't change (most insurers).

```mermaid
flowchart LR
    UI["Existing core UI"] --> PANEL["Embedded AI panel"]
    PANEL --> SVC["AI service"]
    SVC --> FAC["API facade"]
    FAC --> ACL["Anti-corruption layer"]
    ACL --> LEG["Legacy core (system of record)"]
    LEG -->|"CDC / batch"| DATA["Data platform → AI"]
    SVC -.->|"pre-populate, human confirms"| LEG
```
**Guardrails:** system of record unchanged; AI proposes, human/core disposes; never auto-mutate the core ([M29](./module-29-legacy-modernization-integration.md)).

---

## Pattern 5 — Real-time streaming scoring

**Use for:** telematics scoring, fraud-at-FNOL, embedded triggers. Only when true real-time is required.

```mermaid
flowchart LR
    STREAM["Event stream (telematics / FNOL)"] --> PROC["Stream processor"]
    PROC --> FEAT["Online feature store"]
    FEAT --> MODEL["Low-latency model/score"]
    MODEL --> ACT["Action / flag (with human gate on consequence)"]
```
**Guardrails:** justify the real-time cost/complexity (5–10× batch) vs. business need; keep consequential actions gated ([M30 §2](./module-30-data-infrastructure-engineering.md), [M28](./module-28-enterprise-solution-architecture.md)).

---

## Pattern 6 — Parametric auto-payout (deterministic trigger)

**Use for:** parametric climate/flight/crop cover ([M9 W54](./module-9-insurance-innovation-value-creation.md), [M14 W89](./module-14-emerging-tech-convergence.md)).

```mermaid
flowchart LR
    ORACLE["Trusted data feed (weather / satellite)"] --> TRIG{"Trigger condition met?"}
    TRIG -->|yes| PAY["DETERMINISTIC payout (no adjuster)"]
    TRIG -->|no| NONE["No payout"]
    PAY --> NOTIFY["Notify + settle"]
```
**Guardrails:** payout logic is deterministic (not an LLM); manage basis risk; trusted/verifiable data source; optional smart-contract settlement only if a genuine multi-party trust gap exists ([M14 W89](./module-14-emerging-tech-convergence.md)).

---

## Pattern 7 — Future-proof agentic (model-abstracted, MCP-standardized)

**Use for:** complex, multi-tool workbenches you want to survive model change ([M32](./module-32-agentic-ai-infrastructure-ecosystem.md)).

```mermaid
flowchart TD
    ORCH["Orchestrator (explicit-state, auditable)"] --> GWY["Model gateway (swap/route models)"]
    ORCH --> TOOLS["Tools via MCP / APIs (M31)"]
    ORCH --> MEM["Memory + state"]
    ORCH --> OBS["Observability + guardrails + identity"]
    TOOLS --> SYS["Core systems · data · external feeds"]
```
**Guardrails:** bounded autonomy + human gates; abstract the model; standardize tool access; scoped agent identity ([M32](./module-32-agentic-ai-infrastructure-ecosystem.md), [M5](./module-5-ai-agents-agentic-workflows.md)/[M18](./module-18-ai-security-mlsecops.md)).

---

## Pattern selection cheat-sheet

| If the use case is… | Use pattern |
|---|---|
| Grounded Q&A over documents | 1 — RAG service |
| Multi-step with a consequential decision | 2 — Deterministic-gated pipeline |
| High-volume, decoupled, latency-tolerant | 3 — Event-driven async |
| Landing on unchangeable legacy | 4 — Legacy-wrap |
| Genuinely real-time scoring | 5 — Streaming |
| Measurable trigger → automatic payout | 6 — Parametric |
| Complex multi-tool, must survive model change | 7 — Future-proof agentic |

**Cross-cutting (every pattern):** an API gateway (auth/PII/limits), observability + audit log, guardrails, a human gate on consequence, and a model-abstraction layer. Compose patterns as needed (e.g., UC1 = Pattern 2 + 4 + 3).

← Back to **[Roadmap Home](./README.md)** · Related: **[Module 28](./module-28-enterprise-solution-architecture.md)** · **[Module 25](./module-25-solution-architecture-build-playbook.md)**
