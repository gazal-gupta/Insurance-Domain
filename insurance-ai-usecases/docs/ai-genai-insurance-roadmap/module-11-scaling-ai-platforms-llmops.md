# Module 11 — Scaling AI: Platforms, LLMOps & Industrialization

**Part II · Advanced & Innovation Track · Weeks 67–73 (Months 16–17, or interleave)**

> **The graveyard of enterprise AI is labeled "pilot."** Industry surveys consistently find that the large majority of AI/GenAI pilots never reach production, and of those that do, most never scale beyond one use case. The reason is almost never the model — it's the absence of an **industrialized platform and operating model** to build, deploy, govern, and run AI *repeatably*. Making AI work once is a demo; making it work a hundred times, reliably, cheaply, and compliantly, is **industrialization** — and that is precisely the "AI at scale" capability McKinsey (the "AI factory") and BCG build for clients. This module makes you the person who can design it.
>
> **This repo is your reference for scaling done right:** one Next.js app, use cases namespaced by folder, config-driven engines (add an underwriting line = write a config, not new agent code), shared prompts/RAG/eval/audit infrastructure. That "build once, reuse many" architecture *is* the industrialization thesis in miniature.

---

## Visual overview — the enterprise GenAI platform (reference architecture)

```mermaid
flowchart TD
    EXP["Experience layer — apps / workbenches"] --> ORC["Orchestration — agents, workflows, prompts, tool registry"]
    ORC --> MOD["Model gateway — route Claude / GPT / open-weight"]
    ORC --> RET["Retrieval / RAG services"]
    RET --> DATA["Data + context — features, vector stores"]
    ORC --> GRD["Guardrails + security"]
    ORC --> EVAL["Eval + observability + FinOps"]
    EVAL --> GOV["Governance — inventory, risk-tier, audit"]
```

*Build once, reuse many: shared layers amortized across use cases are the industrialization thesis — and this repo's config-driven design is that thesis in miniature.*

## Module goal

Master the industrialization of AI: the reference architecture and platform, LLMOps/MLOps at scale, the pilot-to-production journey, reusability and shared services, reliability/observability/FinOps at scale, and the operating model and talent to run it. You'll be able to design an insurer's AI platform and scaling roadmap and defend the "platform not pilots" strategy.

---

## Weekly plan

### Week 67 — Why AI doesn't scale: the pilot-to-production chasm

**Theme:** Name the failure modes precisely, so you can design around them.

**Objectives:**
- Diagnose why AI pilots fail to scale and articulate the industrialization thesis.

**Concepts to master:**
- **The chasm** — the gap between a working prototype and a production system: the "last-mile" integration, reliability, governance, cost control, monitoring, and change management that a demo skips (echoes Module 7's pilot-to-production cost cliff).
- **The failure taxonomy:** no path to core systems, no reusability (every use case rebuilt from scratch), no governance/eval gates, unproven ROI, no ownership/operating model, data foundation gaps (Module 10), and "science-project" culture with no P&L accountability.
- **The industrialization thesis** — shift from *bespoke projects* to a *platform + repeatable delivery process*; treat AI as a product/capability, not a series of one-off builds.
- **Maturity models** — ad hoc → opportunistic → systematic/repeatable → industrialized/scaled; where most insurers actually sit (usually 1–2).

**Insurance application:**
- Assess an insurer's scaling maturity; map how the repo's shared-stack, config-driven design avoids the "rebuild every time" trap (adding UC3/UC4 lines reuses one pipeline).

**Consulting lens:**
- **"Don't fund 20 pilots; build one platform and industrialize delivery."** This is the highest-leverage scaling message and it directly echoes the Module 7 platform-economics thesis. Bring the maturity model and a diagnosis of *where this specific client's pilots die.*

**Lab / build:**
- Build a scaling-maturity diagnostic and apply it; write the "why our pilots don't scale" root-cause analysis for an archetype.

**Weekly deliverable:**
- A "pilot-to-production chasm" diagnostic + industrialization thesis one-pager.

**Defense drill:**
- *"We've done 15 GenAI pilots — why are we not seeing enterprise value?"* Give the three structural root causes and the platform-plus-operating-model fix.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 68 — The enterprise AI/GenAI platform: reference architecture

**Theme:** The blueprint. What an industrial-grade insurance AI platform actually contains.

**Objectives:**
- Design a reference architecture for an enterprise GenAI platform and explain each layer's purpose.

**Concepts to master:**
- **The platform layers (build the mental blueprint):**
  1. **Data & context layer** — data products, feature store, vector stores, knowledge/context layer (Module 10).
  2. **Model layer / model gateway** — access to multiple foundation models (Claude/GPT/Gemini/open-weight), a **routing/gateway** for model choice, fallback, and cost control; self-hosted vs. API.
  3. **Orchestration layer** — agent/workflow frameworks, tool registry, prompt management (Modules 3, 5).
  4. **Retrieval layer** — shared RAG services (Module 4).
  5. **Guardrails & safety layer** — input/output filtering, PII handling, injection defense, policy enforcement (Modules 3, 6).
  6. **Evaluation & observability layer** — eval harnesses, tracing, monitoring, cost tracking (Modules 2, 5).
  7. **Governance layer** — model inventory, risk-tiering, approval gates, audit (Module 6).
  8. **Experience layer** — the applications/workbenches (this repo's UI).
- **Shared services vs. per-use-case** — what belongs in the platform (reused) vs. the app (specific). This is the reusability decision that drives scaling economics.
- **The model gateway / abstraction** — why you don't hard-wire one model; how a gateway enables routing, cost tiering, provider swaps, and vendor-risk management (Module 6 concentration risk).

**Insurance application:**
- Map the repo onto this reference architecture: identify what's already shared (Supabase, `lib/gemini.ts`, prompt storage, audit_log, gold-test harnesses) vs. per-use-case, and design what a *platform* version would centralize (model gateway, shared RAG, shared eval, shared guardrails).

**Consulting lens:**
- **The reference architecture is a reusable consulting asset.** Drop it on any insurer to assess their platform and identify gaps. The senior nuance: platform *before* you have use cases is over-engineering; platform *extracted from* your first 2–3 use cases is right-timed. Sequence it.

**Lab / build:**
- Draw the target-state platform architecture for an insurer; annotate each layer with a build/buy option and a "reused across N use cases" note.

**Weekly deliverable:**
- An "enterprise GenAI platform reference architecture" for insurance, with the repo mapped onto it and a build/buy view per layer.

**Defense drill:**
- *"Just build each use case standalone — faster to value."* Argue the platform's reuse economics and governance benefits (three points), concede when standalone-first is right, and give the "extract the platform from use cases 1–3" sequencing.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 69 — LLMOps & MLOps: the production lifecycle at scale

**Theme:** The engineering discipline that keeps AI reliable, current, and safe in production — repeatably.

**Objectives:**
- Design the CI/CD/eval pipeline for AI systems and the LLMOps additions over classic MLOps.

**Concepts to master:**
- **MLOps foundations** — versioning (data/model/code), CI/CD, automated testing, deployment (canary/blue-green/shadow), monitoring, retraining triggers, rollback.
- **LLMOps additions** — **prompt versioning & testing** (PromptOps, Module 3), **eval gates in CI** (no deploy without passing the golden set), RAG index/ingestion pipelines and freshness (Module 4), **model-version change management** (a provider silently updating a model = uncontrolled change → re-run evals), guardrail testing, red-teaming in the pipeline.
- **Observability & monitoring at scale** — tracing every call, quality/faithfulness/drift monitoring, cost/latency dashboards, alerting, feedback loops (Module 5).
- **Release & environment discipline** — dev/staging/prod, feature flags, gradual rollout, human-oversight gates wired into deployment (Module 6).

**Insurance application:**
- Design the LLMOps pipeline for the repo's use cases: eval gates using the existing `gold-test` harnesses, prompt versioning (prompts already live in `/lib/prompts/`), model-change re-testing, RAG freshness for UC2, and audit/monitoring via the existing `audit_log`. Show how a prompt change ships safely from PR to production.

**Consulting lens:**
- **LLMOps is the difference between "it worked in the demo" and "it works every day for a year."** Position it as the operational backbone that makes AI trustworthy and auditable at scale — the shared cost that pays back across every use case. It's also the concrete mechanism behind Module 6 governance and Module 7 cost control.

**Lab / build:**
- Wire an eval gate into a CI-style workflow for one repo use case: a prompt/config change triggers the golden-set eval; deployment blocks if quality regresses. Add a simple cost/quality dashboard.

**Weekly deliverable:**
- An "LLMOps pipeline design" for insurance AI: CI eval gates, prompt/model change management, monitoring, and rollout strategy.

**Defense drill:**
- *"Our vendor updated the model overnight and our claims outputs changed — how do we prevent that?"* Give the model-change management process (pinning, eval gates, shadow testing, alerting) and three controls.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 70 — Reliability, performance & FinOps at scale

**Theme:** Running AI for millions of transactions: keeping it fast, available, and cost-controlled.

**Objectives:**
- Design for reliability/latency at scale and implement AI FinOps (cost governance).

**Concepts to master:**
- **Reliability engineering** — rate limits, retries with backoff, timeouts, fallbacks (cheaper model or cached/deterministic path), graceful degradation, circuit breakers, multi-provider redundancy (vendor-outage resilience).
- **Performance/latency** — streaming, parallelization of independent steps, model tiering (small model for easy steps), **caching** (prompt caching, semantic caching of repeated queries), batching, async processing where real-time isn't needed.
- **AI FinOps** — cost attribution per use case/team/transaction, budgets and alerts, the levers (model tiering, caching, context trimming, agent-step reduction — Module 7), and continuous cost optimization. Cost that's invisible becomes cost that's uncontrolled.
- **Capacity & scaling** — throughput planning, provisioned vs. on-demand, and the economics crossover to self-hosting at high volume.

**Insurance application:**
- Design the reliability + FinOps layer for a claims pipeline running at scale: fallbacks if the model provider is down, latency budget for a real-time quote, per-claim cost attribution, and alerts when cost/claim breaches the ~$0.05 target the repo sets.

**Consulting lens:**
- **FinOps and reliability are what make the CFO and the COO trust AI at scale.** "We can process 1M claims/month at £X each, with 99.9% availability and cost alerting" is the operational credibility that unblocks enterprise rollout. Pair FinOps with the Module 7 unit economics — same numbers, now governed continuously.

**Lab / build:**
- Add fallback + retry + per-transaction cost attribution to a repo pipeline; simulate a provider outage and show graceful degradation to a cheaper/cached path.

**Weekly deliverable:**
- A "reliability & FinOps design" for scaled insurance AI: resilience patterns, latency budget, and a cost-governance dashboard spec.

**Defense drill:**
- *"What happens when the AI provider goes down mid-day, and how do we stop cost spiraling?"* Give the resilience architecture and the FinOps controls, with three cost/reliability trade-off options.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 71 — The AI operating model, talent & organizational scaling

**Theme:** The human and organizational machine that industrializes AI — the part technology can't solve.

**Objectives:**
- Design the AI operating model (org, funding, ways of working) and the talent/change strategy to scale AI across an insurer.

**Concepts to master:**
- **Operating-model archetypes** — centralized (CoE), decentralized (embedded in BUs), and **hub-and-spoke** (central platform + governance, federated delivery); the classic trade-offs (consistency/reuse vs. speed/ownership) and why hub-and-spoke usually wins at scale.
- **The AI Centre of Excellence / AI factory** — platform ownership, standards, reusable assets, enablement, and governance as a shared service.
- **Talent** — the roles (ML/AI engineers, data engineers, product managers, **analytics translators**, risk/governance specialists, prompt/eval engineers) and the build-vs-buy-vs-partner talent strategy; upskilling the existing workforce.
- **Ways of working** — product (not project) funding, agile delivery, reusable-asset libraries, and the "translator" bridge between technical teams and P&L owners (again: the role *you* embody).
- **Change management & workforce impact** — reskilling underwriters/actuaries/handlers into human-plus-AI roles, addressing displacement fears honestly, and adoption (Module 7): scaling *usage*, not just deployment.

**Insurance application:**
- Design the target AI operating model for a mid-size insurer scaling from 4 use cases to 20: hub-and-spoke structure, CoE/platform ownership, funding model, talent plan, and the reskilling path for underwriters/handlers.

**Consulting lens:**
- **The operating model is the scaling bottleneck once the tech is solved.** This is the CEO/COO transformation deliverable: how the *organization* changes to run AI as a core capability. Include the honest workforce-transition story — it builds trust and it's where change programs live or die.

**Lab / build:**
- Draft the AI operating-model blueprint: org design, funding model, roles/RACI, reusable-asset governance, and a workforce reskilling roadmap.

**Weekly deliverable:**
- An "AI operating model & talent strategy" for scaling insurance AI, integrated with the data (Module 10) and governance (Module 6) operating models.

**Defense drill:**
- *"Do we centralize AI or embed it in the business units?"* Argue hub-and-spoke with three reasons, name when pure central or pure federated is right, and address the workforce-displacement question head-on.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 72 — Program design: the scaling roadmap & value tracking

**Theme:** Tying platform, ops, and operating model into a multi-year scaling program with tracked value.

**Objectives:**
- Design a multi-year AI scaling program with sequencing, governance, and value realization tracking.

**Concepts to master:**
- **Program sequencing** — quick wins to build momentum and fund the platform; the platform extracted from early use cases; then accelerating reuse (marginal use case gets cheaper — Module 7 platform economics).
- **Portfolio & stage-gates** — an AI use-case pipeline with intake, prioritization (value × feasibility × strategic fit), and go/kill gates (Modules 7, 9).
- **Value realization tracking** — baselining, benefit tracking against the business case, and closing the loop so claimed ROI is *proven* ROI (the discipline that separates credible programs from hype).
- **Governance integration** — the platform's eval/risk/audit gates as the program's quality control (Module 6).

**Insurance application:**
- Build a 3-year AI scaling roadmap for an insurer: sequence from the repo's 4 use cases → platform extraction → 20-use-case portfolio, with funding, governance gates, and a value-tracking dashboard tied to the combined ratio.

**Consulting lens:**
- **The scaling program is the flagship multi-year transformation engagement** — the thing McKinsey/BCG actually get retained to run. It integrates *every* prior module: strategy (9), data (10), platform/ops (11), governance (6), and economics (7). Being able to design and defend it end-to-end is the summit of this whole roadmap.

**Lab / build:**
- Build the 3-year scaling roadmap (Gantt-style phases + gates), the use-case portfolio pipeline, and a value-realization tracking template.

**Weekly deliverable:**
- A "3-year AI scaling program plan" with sequencing, governance gates, and value tracking.

**Defense drill:**
- *"How do we know this multi-year investment will actually pay off, and won't stall like everything before?"* Present the sequenced program, the value-tracking loop, the reuse economics, and the kill-gates — with three risk-mitigation options.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 73 — Module 11 capstone: the enterprise AI scaling blueprint

**Theme:** Integrate into a complete "AI at scale" blueprint and defend it to a transformation steering committee.

**Lab / build (capstone):**
- For an insurer archetype, produce the **Enterprise AI Scaling Blueprint**: scaling-maturity diagnosis, target platform reference architecture, LLMOps pipeline, reliability/FinOps design, AI operating model + talent strategy, and the 3-year program roadmap with value tracking. Ground it in this repo as the working starting point and show the path from "4 namespaced use cases" to "industrialized platform."

**Weekly deliverable (MODULE 11 CAPSTONE):**
- **"Scaling AI at [Insurer]: The Industrialization Blueprint"** — a board/steering-committee deck + the supporting architecture and program artifacts. The definitive "I can take AI from pilot to enterprise scale" portfolio piece.

**Defense drill (module-level):**
- Full mock transformation steering committee (CIO, CDO, CFO, COO, CRO): "why platform not standalone?", "how do you control model-version risk and cost at scale?", "what's the operating model and what happens to our people?", "prove the value gets tracked, not just claimed", "why won't this stall like our last transformation?" Cross-domain, three-option, evidence-backed answers. Score with [Appendix D](./appendix-d-defense-drills-and-assessment.md).

**Time budget:** Concept 1h · Capstone lab 6h · Synthesis 2h.

---

## Module 11 exit checklist

- [ ] I can diagnose exactly why an insurer's AI pilots fail to scale. **(L4)**
- [ ] I can design an enterprise GenAI platform reference architecture and sequence its build. **(L3/L4)**
- [ ] I can design the LLMOps pipeline with eval gates and model-change management. **(L2/L3)**
- [ ] I can engineer reliability and AI FinOps for millions of transactions. **(L3)**
- [ ] I can design the hub-and-spoke AI operating model, talent, and reskilling plan. **(L3/L4)**
- [ ] I built and defended a full enterprise AI scaling blueprint. **(L4)**

→ Next: **[Module 12 — The Frontier & Future of AI in Insurance](./module-12-frontier-future-of-ai.md)**
