# Module 29 — Legacy Modernization & Core-System Integration

**Part VII · Enterprise Architecture & Solution Engineering · Field reference**

> **The single biggest reason insurance AI stalls is not the AI — it's the 20–40-year-old core systems it has to plug into.** Insurers run policy-admin, claims, and billing platforms (Guidewire, Duck Creek, Sapiens, and countless in-house mainframe systems) that hold the data AI needs and own the workflows AI must land into. You cannot advise or implement insurance AI without a strategy for the legacy estate. This module gives you the patterns to get data *out* of legacy, land AI *into* existing workflows (the "last mile"), and decide *wrap vs. strangle vs. replace* — the decision that makes or breaks the program.
>
> **The reframe that wins trust:** *"You don't need to replace your core systems to get AI value — you need to wrap them intelligently."* Saying this (and meaning it) separates you from vendors pushing risky rip-and-replace transformations.

---

## Visual overview — the strangler-fig + anti-corruption-layer pattern

```mermaid
flowchart LR
    U["Users / channels"] --> FAC["API facade / gateway"]
    FAC --> NEW["New AI-enabled services<br/>(strangled capabilities)"]
    FAC --> ACL["Anti-corruption layer<br/>(translates to legacy model)"]
    ACL --> LEG["Legacy core<br/>(policy admin · claims · mainframe)"]
    LEG -->|"CDC / batch extract"| DATA["Data platform → AI"]
    NEW -.->|"progressively peel off capabilities"| LEG
```

*Route through a facade; peel capabilities into new AI-enabled services one at a time (strangler fig); protect the new world from the legacy data model with an anti-corruption layer; extract legacy data for AI via CDC/batch. The legacy core keeps running until it's fully strangled — or forever.*

---

## Module goal

Command the insurance legacy estate and the integration patterns that let AI deliver value on top of it: understand the core-system landscape, get data out of legacy safely, land AI into existing workflows, choose the modernization strategy, and use AI itself to accelerate modernization. This operationalizes the wrap-vs-replace decision from [Module 28](./module-28-enterprise-solution-architecture.md).

---

## 1. The insurance IT estate — what you're actually dealing with

| System type | Examples | What it holds / does | AI relevance |
|---|---|---|---|
| **Policy administration** | Guidewire PolicyCenter, Duck Creek, Sapiens, in-house/mainframe | Product config, policies, endorsements, rating | Source of truth for coverage/wordings; UW workbench target |
| **Claims management** | Guidewire ClaimCenter, in-house | FNOL, claim lifecycle, reserves, payments | UC1 target; FNOL data source |
| **Billing** | Guidewire BillingCenter, in-house | Premium, collections | Renewal/retention signals |
| **Broker/distribution** | PAS portals, aggregator feeds | Submissions, quotes | Submission intake (UC4) |
| **Data warehouse / MI** | Legacy EDW, spreadsheets | Reporting, actuarial | Historical training/eval data |
| **Documents/content** | ECM, shared drives, email | Wordings, correspondence, reports | The RAG/extraction goldmine ([M4](./module-4-rag-vector-databases.md), [M10 W63](./module-10-data-strategy-foundations.md)) |
| **Mainframe / COBOL** | Green-screen core (common in life/legacy P&C) | Decades of policies/claims | Hardest to integrate; often the real bottleneck |

**The reality:** silos, point-to-point spaghetti integrations, batch-only interfaces, poor/no APIs, undocumented business logic in COBOL, data-quality debt, and M&A-driven system sprawl (an insurer may run *several* policy-admin systems from acquisitions). **This estate — not the model — is the binding constraint on AI value.**

---

## 2. Getting data OUT of legacy (so AI can use it)

AI needs legacy data for grounding, training, and eval. Extraction patterns, least-to-most invasive:

| Pattern | How | When | Caution |
|---|---|---|---|
| **Batch extract / ETL** | Scheduled dumps to a data platform | Historical data, training/eval sets, non-real-time | Staleness; the data is a snapshot |
| **Change Data Capture (CDC)** | Stream row-level changes from the DB log | Near-real-time sync without touching the app | Needs DB-log access; schema coupling |
| **API / service extraction** | Call existing (or new facade) APIs | Real-time reads where APIs exist | Many legacy systems have none |
| **Screen scraping / RPA** | Automate the UI to read data | Last resort when no API/DB access (mainframe green screens) | Brittle; a stopgap, not a strategy |
| **Document extraction** | GenAI reads PDFs/scans the legacy never structured | Unlocking "dark" unstructured data | The GenAI-specific unlock ([M3 W19](./module-3-prompt-engineering.md), [M10 W63](./module-10-data-strategy-foundations.md)) |

**Consulting insight:** the fastest AI value often comes from the *documents and dark data* legacy never structured, extracted by GenAI — no core-system change required. Lead with that.

---

## 3. Landing AI INTO the workflow (the last mile)

AI that lives in a separate tool nobody opens delivers ~0 value ([M7](./module-7-genai-economics-roi.md), [M15](./module-15-transformation-and-consulting-playbook.md) adoption). The last mile = embedding AI *into the systems people already use*:

- **Embedded in the core UI** — AI panels/copilots inside the policy-admin/claims desktop (via extension points or overlays). Highest adoption, hardest integration.
- **Write-back with a human gate** — AI pre-populates fields in the core system; a human confirms before commit (the UC1/UC4 pattern). Respect the system of record.
- **Assistive side-panel** — a companion app alongside the core (lower integration, some context-switching cost).
- **Straight-through where safe** — automated write for low-risk/high-confidence cases only, behind guardrails ([M5](./module-5-ai-agents-agentic-workflows.md), [M27](./module-27-risk-compliance-deployment-governance.md)).

**Rule:** the *system of record stays the system of record.* AI proposes; the core system (and often a human) disposes. Never let AI silently mutate the core.

---

## 4. Integration patterns (protecting the new from the old)

| Pattern | What it does | Insurance use |
|---|---|---|
| **API facade / wrapper** | Modern API in front of a legacy system | Give a COBOL core a REST face for AI services |
| **Anti-corruption layer (ACL)** | Translates between the clean new model and the messy legacy model | Stop legacy data quirks polluting AI services |
| **Strangler fig** | Incrementally route capabilities to new services until legacy is "strangled" | Modernize one capability (e.g., FNOL intake) at a time |
| **Event interception** | Emit events from legacy actions for downstream AI | FNOL logged → event → triage pipeline ([M31](./module-31-integration-architecture-apis-events.md)) |
| **iPaaS / middleware** | Managed integration platform between systems | Orchestrate legacy + AI + SaaS ([M31](./module-31-integration-architecture-apis-events.md)) |

---

## 5. Wrap vs. strangle vs. replace — the modernization strategy

| Strategy | What | When it's right | Risk |
|---|---|---|---|
| **Wrap** | AI as a layer around unchanged legacy (facade + read + human gate) | Core is stable/critical/hard to change; fastest value | Legacy debt persists |
| **Strangle** | Peel capabilities into new AI-enabled services over time | Core is evolvable; want progressive modernization | Long program; needs discipline |
| **Replace (rebuild)** | Modernize/replace the core, build AI-native | Core is genuinely end-of-life | High cost/risk; big-bang replacements notoriously fail — rarely the *first* AI move |

**Default:** *wrap to capture value fast, strangle to modernize progressively, replace only when the core is truly end-of-life.* Anyone leading with "replace your core to do AI" is selling risk.

**AI accelerates modernization, too:** GenAI for **legacy-code understanding/documentation** (explain undocumented COBOL), **test generation**, **data-mapping/migration**, and **spec extraction** — a genuine, high-value use case that turns the legacy problem into an AI opportunity.

---

## Worked example — landing UC1 (Claims/FNOL) on a legacy claims core

1. **Extract:** CDC/batch of historical claims for the gold set + training; GenAI extraction of scanned FNOL docs the core never structured.
2. **Wrap:** an API facade exposes read access to policy/claim data for the AI triage service; an ACL normalizes the legacy claim model.
3. **AI service:** the 9-agent pipeline runs on the facade data, producing coverage/severity/fraud/routing.
4. **Last mile:** results write back to the claims desktop as a pre-populated, human-reviewed briefing (never auto-mutating the core); the Article-22 gate ([M6](./module-6-ai-risk-ethics-eu-ai-act.md)/[M27](./module-27-risk-compliance-deployment-governance.md)) governs STP.
5. **Events:** "FNOL created" emits an event that triggers the pipeline asynchronously ([M31](./module-31-integration-architecture-apis-events.md)).

No core replacement required — value in weeks, not years.

---

## Practice drill

For one repo use case, produce a **legacy integration plan**: the source systems, the data-extraction pattern(s), the wrap/strangle/replace decision with rationale, the integration patterns (facade/ACL/events), and the last-mile design (how results land in the workflow with a human gate). Draw the strangler + ACL diagram for it.

## Defense drill

*"A vendor says we must replace our policy-admin system before we can do any AI."* Counter with three reasons wrap-first captures value faster and safer (speed, risk, cost), the document/dark-data unlock that needs no core change, and the one scenario where core replacement is genuinely justified — plus how AI can *accelerate* that modernization rather than wait for it.

---

## Module 29 exit checklist

- [ ] I understand the insurance core-system landscape and why legacy is the #1 AI blocker. **(L3)**
- [ ] I can choose the right data-extraction pattern (batch/CDC/API/RPA/doc-extraction). **(L4)**
- [ ] I can design the last mile so AI lands in existing workflows without mutating the system of record. **(L4)**
- [ ] I can apply facade / anti-corruption-layer / strangler / event patterns. **(L4)**
- [ ] I can make and defend the wrap-vs-strangle-vs-replace decision, and use AI to accelerate modernization. **(L4)**

→ Next: **[Module 30 — Data Infrastructure, Pipelines & Engineering](./module-30-data-infrastructure-engineering.md)**
