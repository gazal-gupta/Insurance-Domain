# Module 37 — Sustainability, Green AI & AI for ESG

**Part VIII · Advanced Practitioner Modules · Field reference**

> **AI has a carbon and cost footprint, and insurance is on the front line of climate risk and ESG scrutiny — so sustainability cuts two ways: making AI itself greener (Green AI), and using AI to serve the insurer's climate/ESG agenda (AI for ESG).** Boards increasingly ask about both. A consultant who can address the sustainability of the AI *and* deploy AI toward the insurer's net-zero and ESG-reporting obligations operates at a level most technologists never reach — and it's a genuine differentiator with regulators (PRA climate — [M6](./module-6-ai-risk-ethics-eu-ai-act.md)/[M17](./module-17-global-ai-regulatory-landscape.md)) and boards.
>
> **The dual lens:** *Green AI* (reduce the footprint of the AI you build) + *AI for ESG* (use AI to reduce the insurer's and its customers' footprint and meet ESG obligations). Both matter; conflating them is a common mistake.

---

## Visual overview — the two sustainability lenses

```mermaid
flowchart LR
    S["Sustainability & AI"] --> G["Green AI<br/>reduce AI's own footprint"]
    S --> A["AI for ESG<br/>AI serving the ESG agenda"]
    G --> G1["model tiering · caching · batch · right-sizing · efficient infra"]
    A --> A1["climate risk modeling · ESG data · net-zero underwriting · disclosure automation"]
```

---

## Module goal

Command both sustainability lenses: **Green AI** (the environmental and cost footprint of AI and how to reduce it — which conveniently aligns with FinOps) and **AI for ESG** (using AI for climate-risk modeling, ESG data, sustainable underwriting/investment, and ESG disclosure). Be able to advise a board on the sustainability of its AI *and* on AI's role in its ESG strategy.

---

## 1. Green AI — the footprint of AI

- **Where the footprint is:** training foundation models is enormously energy-intensive (but done by labs, not insurers); **inference at scale** is the insurer's footprint (and cost); data storage and always-on infrastructure add up.
- **The convenient alignment: Green AI ≈ FinOps.** Almost every carbon-reduction lever is *also* a cost-reduction lever ([M7](./module-7-genai-economics-roi.md), [M11 W70](./module-11-scaling-ai-platforms-llmops.md)):

| Lever | Reduces cost | Reduces carbon |
|---|---|---|
| **Model tiering** (small model for easy tasks) | ✓ | ✓ |
| **Prompt caching** (reuse static context) | ✓ | ✓ |
| **Batch over always-on** (async where latency allows) | ✓ | ✓ |
| **Right-sizing / avoid over-retrieval / trim context** | ✓ | ✓ |
| **Efficient retrieval / avoid needless re-embedding** ([M30](./module-30-data-infrastructure-engineering.md)) | ✓ | ✓ |
| **Small/on-device models where viable** ([M14 W91](./module-14-emerging-tech-convergence.md), [M32](./module-32-agentic-ai-infrastructure-ecosystem.md)) | ✓ | ✓ |
| **Renewable-powered/efficient cloud regions** | ~ | ✓ |

- **Measuring it:** estimate energy/carbon per inference (tokens × model efficiency × grid intensity); track it alongside cost in the FinOps dashboard. Emerging: sustainability reporting on AI compute.

**Consulting angle:** "your green-AI and cost-optimization agendas are the same agenda" is a powerful, board-friendly framing — do the FinOps work ([M11](./module-11-scaling-ai-platforms-llmops.md)) and report the carbon co-benefit.

---

## 2. AI for ESG — insurance's climate & sustainability agenda

Insurance is uniquely exposed to and involved in climate/ESG:

| Area | AI/GenAI role | Links |
|---|---|---|
| **Climate & CAT risk modeling** | Better physical-risk modeling, geospatial/satellite analysis, scenario generation | [M13 W84](./module-13-line-of-business-deep-dives.md), [M14 W88](./module-14-emerging-tech-convergence.md), PRA SS3/19 ([M27 G1](./module-27-risk-compliance-deployment-governance.md)) |
| **Net-zero / sustainable underwriting** | Assess carbon exposure of underwritten risks; transition-risk analysis | Emerging UW dimension |
| **ESG data & scoring** | Extract/structure ESG data from unstructured reports; corporate ESG assessment | [M10 W63](./module-10-data-strategy-foundations.md) unstructured unlock |
| **Sustainable investment (insurers as asset owners)** | ESG analysis of the investment portfolio | Asset-side |
| **ESG & climate disclosure** | Draft TCFD/ISSB/CSRD/SFCR climate narratives from data | [M16 W104](./module-16-actuarial-science-and-ai.md), [M36 §1](./module-36-ai-for-the-insurer-enterprise.md) — with greenwashing controls |
| **Prevention & resilience** | AI-driven prevention reduces losses *and* real-world harm ([M9 W53](./module-9-insurance-innovation-value-creation.md)) | Win-win |
| **Protection-gap / inclusive** | Parametric climate cover for underserved regions ([M13 W85](./module-13-line-of-business-deep-dives.md)) | Social ESG |

**Greenwashing risk:** AI-generated ESG/climate disclosures must be accurate and grounded — a hallucinated or overstated sustainability claim is a *regulatory and reputational* hazard (grounding + human sign-off, [M2 W10](./module-2-how-llms-work.md), [M27](./module-27-risk-compliance-deployment-governance.md)).

---

## 3. The board-level narrative

A CRO/board wants a coherent story across three threads:
1. **"Is our AI sustainable?"** → Green AI = FinOps; measured footprint; efficient architecture.
2. **"Does AI help our climate/ESG obligations?"** → yes — better CAT modeling (PRA), disclosure automation, prevention, sustainable underwriting.
3. **"Are we exposed to AI-driven ESG *risk*?"** → greenwashing via AI outputs, the footprint itself, and responsible-AI as an ESG "governance" pillar ([M6](./module-6-ai-risk-ethics-eu-ai-act.md), [M33](./module-33-responsible-ai-fairness-explainability-engineering.md) — responsible AI *is* part of the "G" in ESG).

---

## Worked example — a Green-AI + AI-for-ESG posture for an insurer

- **Green AI:** the FinOps program ([M11 W70](./module-11-scaling-ai-platforms-llmops.md)) reports a carbon co-benefit — model tiering + caching cut inference energy ~X%; batch and small-model routing quantified; efficient-region hosting.
- **AI for ESG:** AI-enhanced CAT modeling feeds PRA climate stress-testing; a disclosure-drafting assistant accelerates TCFD/ISSB reporting (grounded + human-signed); prevention programs ([M9](./module-9-insurance-innovation-value-creation.md)) reported as loss-*and*-emissions reduction.
- **Governance:** responsible-AI ([M33](./module-33-responsible-ai-fairness-explainability-engineering.md)) framed as the "G" pillar; greenwashing controls on any AI-generated ESG claim.

---

## Practice drill

Build a one-page **sustainability-and-AI board brief** for an insurer: the Green-AI/FinOps co-benefit (with the levers), the top three AI-for-ESG use cases tied to its obligations (esp. PRA climate), and the AI-driven ESG *risks* (greenwashing, footprint, responsible-AI-as-governance) with mitigations.

## Defense drill

*"Sustainability is a distraction — we're here to make money with AI, not save the planet."* Reframe with three points: Green AI *is* cost optimization (same levers); AI-for-ESG is a regulatory (PRA) and commercial (climate products) necessity; and responsible-AI/greenwashing is a real risk. Then give the board narrative that makes sustainability a value driver, not a cost.

---

## Module 37 exit checklist

- [ ] I can explain Green AI and show its levers are the same as FinOps (cost + carbon). **(L4)**
- [ ] I can measure/estimate AI's footprint and report the co-benefit. **(L3)**
- [ ] I can map AI-for-ESG use cases (CAT modeling, disclosure, sustainable UW, prevention). **(L4)**
- [ ] I can identify AI-driven ESG risks (greenwashing, footprint, responsible-AI-as-governance). **(L4)**
- [ ] I can deliver the board-level sustainability-and-AI narrative. **(L4)**

→ Next: **[Module 38 — AI Contracting, Procurement & Commercial Models](./module-38-ai-contracting-procurement-commercial.md)**
