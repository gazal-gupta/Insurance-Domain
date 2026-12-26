# Module 19 — The Insurtech, Vendor & Big-Tech Ecosystem

**Part IV · Specialist Electives · Weeks 118–122 (elective — take when relevant)**

> **Every engagement ends with a build-vs-buy-vs-partner decision, and you can't advise it without knowing the market.** Who are the core-system vendors, the AI platforms, the insurtechs, the hyperscalers, the data providers? Which category is a moat to build and which is commodity to buy? Who's a partner and who's a disruptor? Abstract AI knowledge without market knowledge produces recommendations that die on contact with procurement. This module gives you the *practical ecosystem literacy* — the map of who does what — that turns strategy into a shortlist a client can actually act on.
>
> **Caveat:** specific vendors and valuations churn fast — hold the *categories and evaluation logic* as durable, and refresh the named players against current sources (Appendix C). The skill is reading the map, not memorizing today's logos.

---

## Visual overview — the build / buy / partner decision

```mermaid
flowchart TD
    CAP["Capability need"] --> Q{"Strategic differentiator?<br/>(your moat)"}
    Q -->|yes| BUILD["BUILD<br/>proprietary data + judgment"]
    Q -->|no| Q2{"Trusted, viable<br/>vendor exists?"}
    Q2 -->|yes| BUY["BUY / PARTNER<br/>commodity plumbing"]
    Q2 -->|no| PART["PARTNER / co-develop"]
    BUY --> LOCK["watch: concentration + lock-in risk"]
```

*Build your moat, buy the plumbing, partner for reach. Abstract AI knowledge without market knowledge produces recommendations that die in procurement.*

## Module goal

Master the insurance-AI vendor and ecosystem landscape — the categories, the business models, the incumbent/insurtech/big-tech dynamics — and the practical craft of build-vs-buy-vs-partner, vendor evaluation, and partnership strategy. Finish able to produce a defensible sourcing recommendation and vendor shortlist.

---

## Weekly plan

### Week 118 — The ecosystem map: who does what

**Theme:** A structured map of the insurance-AI value chain's suppliers.

**Concepts to master:**
- **The layers (build the map):** **core systems** (policy admin, claims, billing — the systems of record); **AI/ML platforms** (hyperscaler AI clouds, MLOps/LLMOps tooling); **foundation-model providers** (Anthropic/OpenAI/Google + open-weight); **insurtech point solutions** (claims-AI, underwriting-AI, fraud, document-AI, pricing); **data & analytics vendors** (third-party/alternative data, geospatial, credit); **distribution/MGA/embedded platforms**; **specialist consultancies/SIs**.
- **The stack view:** how these compose into an insurer's AI capability (connect to Module 11's platform reference architecture — most layers are build-or-buy decisions).
- **Categorizing a vendor:** what problem it solves, where it sits, what it replaces/augments.

**Insurance application:** Map this repo's stack (Next.js, Supabase, Claude, Ollama) onto the ecosystem layers, and identify what an enterprise version would source vs. build.

**Consulting lens:** A **current, structured ecosystem map is a reusable consulting asset.** Being able to whiteboard "here's the landscape and where you'd play" in a first meeting is instant credibility.

**Defense drill:** *"There are hundreds of insurtech AI vendors — how do we make sense of them?"* Present the layered map and the "what problem, what layer, replace-or-augment" categorization.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 119 — Build vs. buy vs. partner, in practice

**Theme:** The recurring sourcing decision, done rigorously.

**Concepts to master:**
- **The decision framework:** build your **differentiators** (proprietary data + judgment — your moat), buy/partner the **commodity** (plumbing, undifferentiated capability); evaluate on strategic differentiation, TCO (Module 7), time-to-value, control/data-residency (Modules 10, 17), and concentration/lock-in risk (Module 6).
- **Vendor evaluation:** capability fit, insurance-domain depth, data governance/security (Module 18), integration/API quality, viability/roadmap, references, and total cost — as a scored rubric.
- **The GenAI-era nuance:** the model layer is increasingly commodity (buy/route via a gateway — Module 11); the *differentiator* is your data, your workflows, your governance, and your integration — build those.
- **Contracting essentials:** data rights, IP ownership of outputs/fine-tunes, liability, SLAs, exit/portability, and model-change notification (Module 18 supply chain).

**Insurance application:** Do a build/buy/partner analysis for one capability (e.g., document-AI/IDP for underwriting): build on foundation models vs. buy a specialist vendor — with a scored rubric and a recommendation.

**Consulting lens:** The senior heuristic — **"build your moat, buy the plumbing, partner for reach"** — plus an honest TCO and lock-in view. Clients are drowning in vendor pitches; a disciplined framework and shortlist is the deliverable they'll pay for.

**Defense drill:** *"Should we build our own AI or buy a vendor?"* Give the differentiator-vs-commodity framework, the evaluation rubric, and three scenarios with different answers.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 120 — The insurtech landscape & incumbent dynamics

**Theme:** The startup ecosystem — business models, what's real, and how incumbents should engage.

**Concepts to master:**
- **Insurtech archetypes:** full-stack digital insurers (Lemonade, Root), enablers/B2B SaaS (selling AI tools *to* insurers), MGAs/embedded platforms, and data/analytics players.
- **Business-model reality:** which insurtechs have durable models vs. hype; the pivot many made from "disrupt incumbents" to "enable incumbents"; unit-economics scrutiny (loss ratios, CAC).
- **Incumbent engagement models:** buy (M&A/acqui-hire), partner (commercial/pilot), invest (corporate VC), or build — and why corporate innovation/CVC often fails (Module 9 W59) without a path to core.
- **Reading the market:** funding cycles, consolidation, and separating durable capability from a funding-driven bubble.

**Insurance application:** For an incumbent, recommend an engagement model for a specific capability gap (buy/partner/invest/build) with the rationale and the integration risk.

**Consulting lens:** Be the advisor who **separates durable insurtech capability from hype** and matches the engagement model to the strategic need. "Partner for this, build that, ignore those" is a clarifying, valuable stance.

**Defense drill:** *"Let's acquire an insurtech to jump-start our AI."* Give three risks (integration, talent flight, overpayment, culture), the cases where partner/invest beats buy, and the due-diligence questions that matter.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 121 — Big Tech, hyperscalers & the disintermediation question

**Theme:** The largest players — as platforms, partners, and potential threats.

**Concepts to master:**
- **Hyperscalers (AWS/Azure/GCP)** as the AI-infrastructure and foundation-model layer most insurers build on — the platform partnership that underpins Module 11.
- **Big-tech as distributor/disruptor:** the recurring "will big tech enter insurance?" question — their data/CX advantages vs. insurers' capital/regulatory/actuarial moats (Module 9 W57 disintermediation); the reality that most big-tech plays are *distribution/enablement*, not risk-bearing.
- **Concentration risk revisited:** heavy dependence on a few hyperscalers/model providers — a strategic, security, and cost concern (Modules 6, 18); multi-cloud/multi-model as mitigation.
- **Partnership & data strategy:** how to partner with big tech while protecting your data moat and avoiding lock-in.

**Insurance application:** Assess an insurer's hyperscaler/foundation-model dependence and design a partnership + concentration-risk-mitigation strategy (multi-model gateway, data-moat protection, exit optionality).

**Consulting lens:** Frame big tech as **"partner for infrastructure, guard your moat, don't get locked in."** The board-level "are we at big tech's mercy?" question gets a structured answer: dependence is manageable with multi-sourcing and data control.

**Defense drill:** *"Will Amazon/Google put us out of business?"* Give the nuanced answer (capital/regulatory/actuarial moats hold; big tech mostly enables/distributes), and three ways to partner without being disintermediated or locked in.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 122 — Module 19 capstone: the sourcing & partnership strategy

**Theme:** Produce a defensible build/buy/partner recommendation with a real shortlist.

**Lab / build (capstone):** For an insurer's AI ambition, produce a **sourcing & ecosystem strategy**: the layered landscape map, a build/buy/partner recommendation per capability, a scored vendor shortlist for one key capability, a partnership/concentration-risk strategy for the model/infra layer, and the contracting essentials. Ground it in Module 11's platform architecture.

**Weekly deliverable (MODULE 19 CAPSTONE):** **"AI Sourcing & Ecosystem Strategy for [Insurer]"** — landscape map + build/buy/partner recommendation + vendor shortlist.

**Defense drill (module-level):** Mock CIO/procurement/CFO panel: "build or buy this?", "why this vendor?", "aren't we locked into one provider?", "acquire or partner?", "what's the real TCO and exit path?" Three-option, evidence-backed. Score with [Appendix D](./appendix-d-defense-drills-and-assessment.md).

**Time budget:** Concept 1h · Capstone lab 6h · Synthesis 2h.

---

## Module 19 exit checklist

- [ ] I can map the insurance-AI ecosystem by layer and categorize any vendor. **(L3)**
- [ ] I can run a rigorous build/buy/partner analysis with a scored rubric and TCO. **(L4)**
- [ ] I can separate durable insurtech capability from hype and match an engagement model. **(L4)**
- [ ] I can assess hyperscaler/model concentration risk and design mitigation. **(L4)**
- [ ] I built and defended a sourcing & partnership strategy with a real shortlist. **(L4)**

→ Next: **[Module 20 — AI Product Management for Insurance](./module-20-ai-product-management.md)**
