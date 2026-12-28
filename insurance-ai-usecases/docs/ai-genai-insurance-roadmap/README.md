# AI & GenAI in Insurance — A 12-Month Mastery Roadmap to McKinsey/BCG-Level Consulting

> **Goal of this program:** Take a learner with *brief, intermediate* AI/ML knowledge to a level where they can walk into any insurance boardroom, diagnose an AI problem, quantify its value, design multiple defensible solutions, and withstand adversarial challenge from a CIO, Chief Actuary, CRO, or regulator.
>
> **Starting assumption (calibrated to you — intermediate):** You already have brief working knowledge of AI/ML — you know roughly what a model is, you've seen terms like "supervised learning" and "neural network," and you may have used ChatGPT/Claude. You are **not** an ML engineer and you have **not** done consulting-grade AI strategy work. So this roadmap treats the ML fundamentals as a **fast consolidation** (Module 1 moves quickly and adds the *consulting reframe* you're missing) and spends its real depth on GenAI, retrieval, agents, regulation, economics, and — above all — the **defend-and-advise** muscle that turns knowledge into McKinsey/BCG-level judgment.
>
> **How to pace it if you're ahead:** If a Module 1 week feels like revision, compress it — do the labs and the *Defense Drill* (those are new even for strong intermediates) and move on. Never skip the defense drills; that's the part no prior course gave you.

> **Visual map:** open **[roadmap.html](./roadmap.html)** for a one-page, navigable visual overview of all 8 tiers and 39 modules before diving into the detail below. Log your progress in the **[Progress Tracker](./progress-tracker.md)**.

---

## 0. Why this roadmap exists

Most AI courses teach you to *use* AI. Consulting-grade mastery is different — it demands four things simultaneously:

1. **Explain** — you can teach any concept from first principles to a non-technical executive.
2. **Apply** — you can actually build a working prototype, not just talk about it.
3. **Advise** — you can frame the problem for a client and put a defensible number on the value.
4. **Defend** — you can withstand an adversarial challenge and always offer *at least three* alternative solutions with trade-offs.

McKinsey (QuantumBlack), BCG (BCG X), Bain, and the Big Four don't pay for people who can only do #1 and #2. They pay for #3 and #4. This roadmap is built backwards from #4 — **the ability to defend** — because that is the user's explicit ambition: *"so deep that I can defend against any AI-related problem and suggest multiple solutions."*

Every single week ends with a **Defense Drill** and a **Three-Solutions** exercise for exactly this reason.

---

## 1. The four mastery levels (your grading scale)

You will grade *yourself* every week against this ladder. You do not advance a module until you can hit Level 3 on its core ideas.

| Level | Name | Test — can you… | Insurance example |
|---|---|---|---|
| L1 | **Explain** | …teach it to a claims handler with no jargon, on a whiteboard, in 3 minutes? | Explain why an LLM "hallucinates" a policy clause. |
| L2 | **Apply** | …build a working version and show it running? | Build a RAG bot that answers from a real policy wording PDF. |
| L3 | **Advise** | …frame it as a client problem, size the value, and recommend an approach? | "Automating FNOL triage saves £X/claim; here's the business case." |
| L4 | **Defend** | …survive a hostile challenge and offer 3 alternatives with trade-offs? | A CRO says "this will get us fined under the EU AI Act." Respond with 3 mitigations. |

---

## 2. The weekly operating system (8–10 hrs/week, sustainable for a working professional)

Consistency beats intensity. The plan assumes ~9 hours a week for 52 weeks (~468 hours total — roughly the deliberate-practice budget that separates competent from expert). Each week runs the same rhythm:

| Block | Hours | What you do |
|---|---|---|
| **A. Concept acquisition** | 3.0 | Read/watch the week's core material. Take *Cornell-style* notes. Build 10–15 Anki flashcards. |
| **B. Hands-on lab** | 3.0 | Build something. Break it on purpose. Observe the failure mode. |
| **C. Insurance + consulting synthesis** | 2.0 | Map the concept to the insurance value chain and to a consulting framework. |
| **D. Teaching artifact ("publish habit")** | 1.0–2.0 | Write one thing someone else could learn from — a note, diagram, memo, or thread. |

**Non-negotiable habits woven through every week:**

- **Feynman technique** — if you can't explain it simply, you don't understand it yet. Block D forces this.
- **Spaced repetition** — Anki (or similar) every day, 10 minutes. This is what makes it *permanent*.
- **Build-to-learn** — you never "finish" a concept until you've made a computer do it.
- **Defense drills** — every week you role-play a skeptical executive attacking your position. This is the muscle that makes you consulting-grade.
- **The Three-Solutions rule** — you are never allowed to propose one answer. Always three, ranked, with trade-offs. This becomes reflexive.

**Cross-cutting threads (run these *through* every module, not as separate weeks):**

These three habits compound the whole program and are what separate a confident practitioner from an unshakeable one. Apply them to *every* lab and capstone:

- **Red-team vs. blue-team.** Every time you build something, immediately switch hats and attack it: how would a fraudster, a hostile regulator, a competitor, or a bad actor break it? Then design the defense. (Formalized in Modules 3, 5, 18 — but practice it everywhere.) *You cannot defend what you haven't attacked.*
- **Post-mortem discipline.** After every capstone, write a one-page "what would break this in production, and how would I know?" Trace it to a control. Feed the recurring patterns into [Appendix G — the Failure Library](./appendix-g-failure-case-library.md). Learning from (real and imagined) failure is the fastest route to judgment.
- **Steelman the alternatives.** In every business case and recommendation, argue the *strongest* version of the options you're rejecting — including "do nothing" and "buy from a vendor" — *better than their advocates would*, then answer them. This is the deepest form of the Three-Solutions rule and the core of the [defense structure](./appendix-a-consulting-toolkit.md#15-the-universal-defense-structure-use-in-every-drill).

---

## 3. The map — eight tiers, 39 modules

The program is in **eight tiers** — do Part I to be job-ready, add Parts II–VIII to reach and hold true mastery. **Part I** is the 12-month core (8 modules, 52 weeks): intermediate → consulting-grade fundamentals. **Part II** is an advanced track (4 modules): *innovation, data foundations, scaling, and the future.* **Part III** is domain depth & transformation (3 modules): *line-of-business depth, emerging-tech convergence, and the transformation + consulting-delivery craft.* **Part IV** is specialist electives (6 modules): *actuarial×AI, global regulation, AI security, the vendor ecosystem, AI product management, and conversational/voice CX.* **Part V** is program leadership (1 module): *the end-to-end program lifecycle with impact evaluation & value realization.* **Part VI** is the **Applied Consulting Playbooks** (5 modules): the *repeatable delivery kit* — discovery, hypothesis & experiment design, solution architecture & build, business-case & value engineering, and risk/compliance/deployment governance. **Part VII** is **Enterprise Architecture & Solution Engineering** (5 modules): the *solution-architect/CTO lens* — architecture & NFRs, legacy modernization & integration, data infrastructure, API/microservices/event integration, and agentic-AI infrastructure. **Part VIII** is **Advanced Practitioner Modules** (7 modules): the depth disciplines — *responsible-AI/fairness engineering, evaluation & QA, causal AI, AI for the insurer's own enterprise, sustainability/green AI, AI contracting/commercials, and human-AI interaction/trust design.* Parts II–VIII can run as later years **or be interleaved** into the core once you're strong.

> **Tiering, honestly:** Part I alone makes you genuinely valuable and is the true "12-month" program you originally asked for. Parts II–VIII are the *ambition tier*: **Parts II–III make you exceptional; Part IV's electives are pull-when-needed specialisms; Part V proves value; Part VI is the field toolkit; Part VII is how you architect and land AI in a real legacy estate; Part VIII is the practitioner depth (fairness, eval, causal, commercials, human factors) that makes it all work.** Pace it to your life and your engagements — and see the [progress tracker](./progress-tracker.md) to log your journey.

> **Every module opens with a Visual overview** — a Mermaid flowchart / decision tree / process diagram of its core mental model (rendered natively by GitHub). Skim the diagrams end-to-end for a fast map of the whole program.

```mermaid
flowchart LR
    P1["Part I · Core<br/>M1–M8<br/>foundations → economics"] --> P2["Part II · Advanced<br/>M9–M12<br/>innovation → frontier"]
    P2 --> P3["Part III · Domain & Transform<br/>M13–M15<br/>lines · convergence · delivery"]
    P3 --> P4["Part IV · Specialist Electives<br/>M16–M21<br/>actuarial · reg · security · vendors · PM · CX"]
    P4 --> P5["Part V · Program Leadership<br/>M22<br/>lifecycle → value realization"]
    P5 --> P6["Part VI · Applied Playbooks<br/>M23–M27<br/>discovery → build → ROI → compliance"]
    P6 --> P7["Part VII · Enterprise Architecture<br/>M28–M32<br/>architecture · legacy · data · integration · agentic"]
    P7 --> P8["Part VIII · Practitioner Depth<br/>M33–M39<br/>fairness · eval · causal · enterprise · green · commercial · UX"]
```

### Part I — Core (intermediate → consulting-grade)

| # | Module | Weeks | Months | What you walk away able to do |
|---|---|---|---|---|
| **1** | [What is AI, ML, DL, GenAI](./module-1-ai-ml-dl-genai.md) | **1–6** | M1–M2 | Draw the AI landscape from memory; place any insurance use case on it; explain supervised vs. unsupervised vs. deep learning to a board. |
| **2** | [How LLMs work (conceptual)](./module-2-how-llms-work.md) | **7–12** | M2–M3 | Explain tokens, embeddings, attention, and why LLMs hallucinate — no equations required, but rigor intact. |
| **3** | [Prompt Engineering](./module-3-prompt-engineering.md) | **13–20** | M4–M5 | Engineer reliable, evaluated prompts for underwriting, claims, and compliance; know when prompting is *not* the answer. |
| **4** | [RAG & Vector Databases](./module-4-rag-vector-databases.md) | **21–28** | M5–M7 | Design, build, and evaluate a production-grade retrieval system over insurance documents; diagnose why retrieval fails. |
| **5** | [AI Agents & Agentic Workflows](./module-5-ai-agents-agentic-workflows.md) | **29–36** | M7–M9 | Architect multi-agent pipelines (like this repo's UC1/UC3/UC4); know when *not* to use an agent. |
| **6** | [AI Risk, Ethics & the EU AI Act](./module-6-ai-risk-ethics-eu-ai-act.md) | **37–42** | M9–M10 | Classify any insurance AI system under the EU AI Act; run a model-risk review; defend a design to a regulator. |
| **7** | [GenAI Economics & ROI](./module-7-genai-economics-roi.md) | **43–48** | M10–M12 | Build a defensible GenAI business case: unit economics, TCO, value-at-stake, adoption S-curve. |
| **8** | [Synthesis & First Publication](./module-8-synthesis-first-publication.md) | **49–52** | M12 | Publish a flagship point-of-view; deliver a capstone client pitch you can defend live. |

### Part II — Advanced & Innovation Track (consulting-grade → true mastery)

| # | Module | Weeks | Months | What you walk away able to do |
|---|---|---|---|---|
| **9** | [Insurance Innovation & New Value Creation](./module-9-insurance-innovation-value-creation.md) | **53–60** | M13–M14 | Move a client up the value ladder (efficiency→transformation); design embedded/parametric/UBI products, new risk pools (incl. insuring AI itself), and ecosystem plays; run an innovation strategy. |
| **10** | [Data Strategy & Foundations for Insurance AI](./module-10-data-strategy-foundations.md) | **61–66** | M15 | Diagnose data readiness; build the data moat; activate unstructured + alternative + synthetic data responsibly; design the data operating model. |
| **11** | [Scaling AI: Platforms, LLMOps & Industrialization](./module-11-scaling-ai-platforms-llmops.md) | **67–73** | M16–M17 | Cross the pilot-to-production chasm; design the enterprise AI platform, LLMOps, FinOps, operating model, and a 3-year scaling program. |
| **12** | [The Frontier & Future of AI in Insurance](./module-12-frontier-future-of-ai.md) | **74–78** | M18 | Read the technical frontier; reason about AGI/timelines soberly; analyze how AI reshapes *risk itself*; build a defensible "future of insurance" thesis. |

> **Why Part II matters for your stated goal.** You asked to become so deep you can *defend against any AI-related problem and suggest multiple solutions*, and to understand *innovation done to scale*. Part I makes you fluent and defensible on today's insurance AI. Part II makes you a **strategist and futurist** — the one who creates *new* value (M9), builds the *foundation and platform* to scale it (M10–M11), and sees *around the corner* (M12).

### Part III — Domain Depth & Transformation Track (mastery → practice)

| # | Module | Weeks | What you walk away able to do |
|---|---|---|---|
| **13** | [Insurance Line-of-Business Deep Dives](./module-13-line-of-business-deep-dives.md) | **79–86** | Speak the economics, data, flagship AI play, and fatal landmine of *every* major line — life, health, personal P&C, commercial/SME, specialty/London Market, reinsurance/ILS, agri/parametric/inclusive — and tailor a strategy each line's own experts respect. |
| **14** | [Emerging Technology Convergence in Insurance](./module-14-emerging-tech-convergence.md) | **87–93** | Design AI-plus-IoT/geospatial/blockchain/digital-twin/edge solutions at scale, defend deepfake/synthetic-media fraud, scan the quantum horizon — and *debunk* the convergences that don't earn their complexity. |
| **15** | [AI-Native Transformation & the Consulting Playbook](./module-15-transformation-and-consulting-playbook.md) | **94–100** | Lead the human/organizational transformation (future of work, change, culture, talent) and run the full consulting engagement lifecycle — diagnose→design→deliver, trusted-advisor craft, and building your own practice. Grand capstone: a full mock engagement defended to a hostile board. |

> **Why Part III matters for your stated goal.** You explicitly asked for *more modules on innovation and scale* and *more insurance-industry-application depth*. Part III delivers exactly that: **M13** is pure industry depth (every line, not "insurance" in the abstract); **M14** is future innovation *done to scale* (the technology stack around AI); and **M15** converts everything into the delivery-and-transformation craft that makes you the advisor a board actually hires. This is where knowledge becomes a *career*.

### Part IV — Specialist Electives (pull-when-needed depth)

| # | Module | Weeks | What you walk away able to do |
|---|---|---|---|
| **16** | [Actuarial Science × AI Convergence](./module-16-actuarial-science-and-ai.md) | **101–106** | Speak the actuary's language; design a defensible GLM→GBM pricing / ML-augmented reserving modernization; navigate price-optimization fairness — and defend it to a Chief Actuary. |
| **17** | [The Global AI Regulatory Landscape](./module-17-global-ai-regulatory-landscape.md) | **107–111** | Go beyond the EU: US (NAIC/Colorado/NYDFS), UK (Consumer Duty/SM&CR), APAC (FEAT/PIPL); classify a system across jurisdictions and design a multinational compliance operating model. |
| **18** | [AI Security Engineering & MLSecOps](./module-18-ai-security-mlsecops.md) | **112–117** | Threat-model AI systems (ATLAS/OWASP), defend adversarial ML / agent attacks, secure the model supply chain, run red-teaming — and turn it into an AI-risk underwriting rubric. |
| **19** | [The Insurtech, Vendor & Big-Tech Ecosystem](./module-19-insurtech-vendor-ecosystem.md) | **118–122** | Map the landscape; run rigorous build/buy/partner analysis; separate durable insurtech from hype; manage hyperscaler concentration risk; produce a sourcing recommendation + shortlist. |
| **20** | [AI Product Management for Insurance](./module-20-ai-product-management.md) | **123–127** | Run AI product discovery; define north-star + guardrail metrics and "good enough"; design human-AI interaction and shadow→scale rollout; write and defend a full AI PRD. |
| **21** | [Conversational, Voice & Customer-Experience AI](./module-21-conversational-voice-cx-ai.md) | **128–132** | Map assist-vs-automate; design the voice stack and a compliant conversation-safety layer (grounding, advice boundary, vulnerability); transform the contact center with a value case. |

> **Why Part IV matters.** These are the deep verticals a top-tier insurance-AI advisor is *expected* to command but that no generalist course covers: the actuary (your most powerful technical stakeholder), the global regulatory patchwork, AI security (defense *and* underwriting), the vendor market (every sourcing decision), the product craft (delivery, not just strategy), and conversational/voice (the biggest near-term spend). Treat them as electives — pull the one you need for the engagement in front of you.

### Part V — Program Leadership & Value Realization (proving it worked)

| # | Module | Weeks | What you walk away able to do |
|---|---|---|---|
| **22** | [The AI/GenAI Program Lifecycle: Discovery → Delivery → Value Realization](./module-22-program-lifecycle-value-realization.md) | **133–140** | Run the gated program lifecycle with kill-discipline; run discovery; define outcomes/baselines and a stage-gate business case; convert efficiency into *booked* benefits; design a **controlled impact evaluation that proves causal AI impact**; build a value-realization framework and structure **outcome-based commercial deals**. |

> **Why Part V matters for your stated goal.** You asked whether insurers evaluate AI on revenue model, costing, ROI, impact, and business outcomes — they do, through stage-gated business cases, benefits-realization functions, controlled impact evaluation, and outcome-based commercial models. Part V is that discipline: the **planning → discovery → implementation → evaluation** backbone that turns capability into *proven, booked* value. Its hardest skill — proving *the AI* caused the outcome (not seasonality) via controlled evaluation — is the most credible thing you can bring to any value conversation.

### Part VI — Applied Consulting Playbooks (the field delivery kit)

The repeatable, artifact-driven instruments you run on every real engagement — adapted and expanded from ITC Infotech's *Consulting-Grade Discovery Module* and *GenAI Business Case Builder*, and integrated with the rest of the roadmap. Use them as field references, not calendar weeks.

| # | Module | What you walk away able to do |
|---|---|---|
| **23** | [The 12-Step Insurance AI Discovery Playbook](./module-23-discovery-playbook.md) | Run a rigorous discovery producing every artifact: Problem Charter, current-state + baseline, 5-lens pain scan, MECE root-cause tree, AI + non-AI options, the **8-criteria GenAI suitability screen**, prioritization, hypotheses, pilot design, business case, and a PoC→scale roadmap — plus the 3-Horizon and use-case-universe overlays. |
| **24** | [Hypothesis Engineering & Experiment Design](./module-24-hypothesis-experiment-design.md) | Write falsifiable 5-part hypotheses; structure primary/secondary/**guardrail** hierarchies; choose among the four experiment methods (shadow, before-after, A/B, staged regression); write the 8-element pilot spec; avoid the seven pilot errors; deliver an honest debrief and drive the evidence chain. |
| **25** | [Solution Architecture & Build Playbook](./module-25-solution-architecture-build-playbook.md) | Specify the six-layer insurance GenAI architecture; run the 12-week build arc; select the right model tier per insurance task; run a **data-readiness scorecard**; design a gold test set sized for a credible claim. |
| **26** | [Business Case & Value Engineering Playbook](./module-26-business-case-value-engineering.md) | Build a 3-year NPV model (worked, insurance-specific), amortize costs, compute break-even, present three risk-adjusted scenarios, build a two-layer (technical + business) KPI scorecard and before/after flows, and land the 7-slide executive deck. |
| **27** | [Risk, Compliance & Deployment Governance Playbook](./module-27-risk-compliance-deployment-governance.md) | Apply the five UK/EU frameworks (Lloyd's Blueprint Two MRM, FCA Consumer Duty, GDPR Art-22 triggers, EU AI Act, PRA); complete the pre-deployment hard-gate checklist; run the P0–P5 implementation roadmap with gates/FTE/budget; deliver a 5-minute CXO demo. |

> **Why Part VI matters for your stated goal.** Parts I–V give you the *knowledge* and the *judgment*; Part VI gives you the *instruments* — the exact templates, screens, scorecards, financial models, and compliance gates a top-tier consultant walks into an insurance engagement holding. It closes the loop from "I understand AI in insurance" to "I can run the engagement, prove the value, and get it deployed compliantly."

### Part VII — Enterprise Architecture & Solution Engineering (how you actually build & land it)

The solution-architect / CTO lens — the ~80% of implementation risk that isn't the model: architecture, legacy, data infrastructure, integration, and the agentic frontier. Field-reference style.

| # | Module | What you walk away able to do |
|---|---|---|
| **28** | [Enterprise & Solution Architecture for Insurance AI](./module-28-enterprise-solution-architecture.md) | Draw the layered insurance-AI reference architecture; choose inference patterns (sync/async/batch/streaming/HITL); specify the non-functional requirements (the "-ilities") with targets; make the wrap-vs-replace call; govern with ADRs, review boards, and explicit trade-off analysis. |
| **29** | [Legacy Modernization & Core-System Integration](./module-29-legacy-modernization-integration.md) | Navigate the insurance core-system estate (Guidewire/Duck Creek/mainframe); get data *out* of legacy (batch/CDC/API/doc-extraction); land AI *into* workflows (the last mile) without mutating the system of record; apply strangler-fig / anti-corruption-layer patterns; decide wrap vs strangle vs replace — and use AI to accelerate modernization. |
| **30** | [Data Infrastructure, Pipelines & Engineering](./module-30-data-infrastructure-engineering.md) | Design a lakehouse/medallion platform; choose batch vs streaming vs CDC; build AI-serving infra (feature/vector stores, embedding freshness) that avoids skew/staleness; engineer data quality, MDM, and observability; operationalize governance (catalog, lineage, access, PII, residency, erasure). |
| **31** | [Integration Architecture: APIs, Microservices, Events & Standards](./module-31-integration-architecture-apis-events.md) | Design API-led connectivity + management; right-size microservices vs monolith; build event-driven AI integration; apply the insurance standards (ACORD/EDI/Open Insurance/FHIR/Blueprint Two); design agent-ready APIs for the MCP/tool-calling future. |
| **32** | [Agentic AI Infrastructure & the Emerging AI Ecosystem](./module-32-agentic-ai-infrastructure-ecosystem.md) | Architect enterprise agentic AI (orchestration, registry, identity, memory, observability) with bounded autonomy; use MCP / A2A standards for portable integrations; compose a solution from the AI stack; and **future-proof** the architecture against a fast-moving frontier (abstract the model, standardize access, modularize, avoid lock-in). |

> **Why Part VII matters for your stated goal.** You asked what else must be factored into *solutioning* — data infra, data governance, legacy, API/microservices, AI ecosystem, agentic AI, futuristic innovation. Part VII is exactly that: the enterprise-architecture and solution-engineering discipline that turns "we should use AI" into a system that integrates with 30-year-old core platforms, scales, stays secure and compliant, and survives the next model generation. It's the lens a CTO holds you to — and the reason most insurance AI programs succeed or stall.

### Part VIII — Advanced Practitioner Modules (the depth disciplines)

The specialist practitioner topics that make everything else actually work — fairness, evaluation, causal rigor, the internal value pool, sustainability, commercials, and human factors.

| # | Module | What you walk away able to do |
|---|---|---|
| **33** | [Responsible AI: Fairness, Bias & Explainability Engineering](./module-33-responsible-ai-fairness-explainability-engineering.md) | *Measure* bias with multiple metrics (and the impossibility result); detect proxy discrimination; apply pre/in/post mitigations; quantify the fairness-accuracy frontier; produce faithful, audience-segmented explanations. |
| **34** | [AI Evaluation & QA Engineering](./module-34-ai-evaluation-qa-engineering.md) | Build golden sets sized for a credible claim; measure the full taxonomy (task/faithfulness/safety/fairness/operational/business); use LLM-as-judge responsibly; gate deployments with regression tests; run adversarial/red-team evals + a go-live evidence pack. |
| **35** | [Causal AI & Advanced Analytics](./module-35-causal-ai-advanced-analytics.md) | Distinguish correlation from causation; spot confounders; choose causal methods (RCT/diff-in-diff/RDD/IV/matching/DAG); use uplift modeling to target interventions; insist on causal evidence before acting. |
| **36** | [AI for the Insurer's Own Enterprise](./module-36-ai-for-the-insurer-enterprise.md) | Map back-office AI across finance/HR/IT/legal/procurement/knowledge; use lower-risk internal quick wins to build capability and *de-risk and fund* the customer-facing roadmap. |
| **37** | [Sustainability, Green AI & AI for ESG](./module-37-sustainability-green-ai-esg.md) | Show Green AI = FinOps (cost + carbon); map AI-for-ESG (CAT modeling, disclosure, sustainable UW, prevention); manage AI-driven ESG risk (greenwashing); deliver the board sustainability narrative. |
| **38** | [AI Contracting, Procurement & Commercial Models](./module-38-ai-contracting-procurement-commercial.md) | Choose pricing/engagement models; negotiate the AI-specific clauses (IP, liability, data rights, model-change, exit); structure outcome-based/gain-share deals that are contractible and dispute-proof. |
| **39** | [Human-AI Interaction, Trust & Experience Design](./module-39-human-ai-interaction-trust-ux.md) | Design for *calibrated* trust (counter automation bias + algorithm aversion); the UX of uncertainty; correction/override and *meaningful* human review; design for expert users and vulnerable customers; the patterns that drive adoption. |

> **Why Part VIII matters.** These are the disciplines that quietly determine whether an insurance AI system is *trustworthy, provable, fair, adopted, commercially sound, and sustainable* — the difference between a system that ships and survives and one that stalls, gets challenged, or never gets used. They're where the roadmap's judgment (Explain→Apply→Advise→Defend) is applied at practitioner depth.

**Appendices (reference, used throughout):**

- [Appendix A — The Consulting Toolkit](./appendix-a-consulting-toolkit.md) (MECE, issue trees, Pyramid Principle, value driver trees, 2×2s, Three Horizons)
- [Appendix B — Insurance Value-Chain Case Library](./appendix-b-insurance-value-chain-case-library.md) (50+ mapped use cases across distribution → underwriting → claims → reinsurance → finance)
- [Appendix C — Reading & Resource Library](./appendix-c-reading-and-resource-library.md) (curated, sequenced, free-first)
- [Appendix D — Defense Drills & Assessment](./appendix-d-defense-drills-and-assessment.md) (the question bank that makes you unshakeable + monthly rubrics)
- [Appendix E — Glossary](./appendix-e-glossary.md) (every term, plain-English + technical)
- [Appendix F — Line-of-Business Cheat-Sheets](./appendix-f-line-of-business-cheat-sheets.md) (one-glance pre-meeting cards per line)
- [Appendix G — The Failure Case Library](./appendix-g-failure-case-library.md) (real AI disasters dissected → root cause → control → lesson)
- [Appendix H — Numbers Every Expert Knows](./appendix-h-numbers-every-expert-knows.md) (benchmark ranges + sanity-check reflexes)
- [Appendix I — The Deliverable Template Library](./appendix-i-deliverable-template-library.md) (fill-in-the-blank skeletons for every recurring artifact)
- [Appendix J — End-to-End Worked Case Studies](./appendix-j-end-to-end-case-studies.md) (UC1–UC4 run through the whole roadmap, discovery → architecture → outcome)
- [Appendix K — Prompt & Agent Library](./appendix-k-prompt-agent-library.md) (concrete example insurance agent prompts with guardrail patterns)
- [Appendix L — Reference Architecture Pattern Library](./appendix-l-reference-architecture-patterns.md) (7 reusable insurance AI architecture patterns + selection cheat-sheet)

**Also:** [Progress Tracker](./progress-tracker.md) — a fillable log of your L1–L4 self-grades, capstone rubric scores, portfolio pieces, and habits across all 39 modules.

---

## 4. The insurance value chain (your permanent mental map)

Every AI concept in this program is anchored to *where in the insurance business it creates value*. Memorize this chain in Week 1; you will return to it every single week.

```
 DISTRIBUTION → UNDERWRITING → PRICING/ACTUARIAL → POLICY ADMIN → 
 CLAIMS/FNOL → FRAUD/SIU → REINSURANCE → FINANCE/RESERVING → 
 SERVICING → COMPLIANCE/REGULATORY
```

This repository is itself a living lab for four of those links:

| Repo use case | Value-chain link | You will rebuild/extend it in… |
|---|---|---|
| **UC1** Claims Triage & FNOL Workbench | Claims/FNOL | Modules 3, 5 (prompt + agent design) |
| **UC2** Policy Q&A | Servicing / Distribution | Module 4 (RAG) |
| **UC3** Fraud Detection Workbench | Fraud/SIU | Modules 5, 6 (agents + risk) |
| **UC4** Underwriting Workbench | Underwriting/Pricing | Modules 5, 7 (agents + ROI), 9 (new products), 11 (config-driven scaling) |

In **Part II**, the same repo becomes your innovation and scaling lab: you'll design new products as UC4-style `LineConfig`s (M9), assess its data foundation (M10), and map it onto an enterprise platform reference architecture (M11).

You are not learning in the abstract. You are learning against a real, multi-line insurance AI codebase.

---

## 5. Deliverable cadence (your portfolio compounds)

You will finish the year with a **portfolio**, not just knowledge. This is what gets you hired at consulting-grade.

- **Weekly:** 1 teaching artifact (note / diagram / memo / prototype).
- **Monthly:** 1 board-ready synthesis deliverable + 1 mock client challenge (defense drill, scored).
- **Quarterly:** 1 capstone (Q1: AI landscape POV for an insurer; Q2: a working RAG-over-policy prototype; Q3: an agentic claims/fraud pipeline + model-risk file; Q4: a published flagship POV + investor/board pitch).
- **Part I year-end:** A public point-of-view article, a reference GitHub portfolio, and a 20-slide "AI in Insurance" deck you can defend live.
- **Part II (advanced):** an insurance innovation strategy (M9), a data foundation strategy (M10), an enterprise AI scaling blueprint (M11), and a published "Future of AI in Insurance" thesis (M12) — a strategist-and-futurist portfolio on top of the practitioner one.

By the end of Part II you hold **twelve flagship portfolio pieces** — one per module — spanning explain → apply → advise → defend, plus innovate, scale, and future-proof. Part III adds three more (line-tailored strategy, a convergence play, and a full mock engagement); Part IV's electives add up to six more specialist artifacts (an actuarial modernization, a multinational compliance model, an AI-security program, a sourcing strategy, an AI PRD, a conversational-CX design). Part V adds the program plan + value-realization framework, Part VI adds five reusable engagement toolkits, Part VII adds five solution-engineering artifacts, and Part VIII adds seven practitioner-depth pieces (a fairness-testing protocol, an evaluation system, a causal study, an internal-AI portfolio, a sustainability brief, a commercial term sheet, and a human-AI interaction design). That's a **portfolio of up to thirty-nine flagship pieces** proving end-to-end mastery — from first principles, to boardroom transformation, to specialist depth, to *proven, booked* value, to the field instruments that run a live engagement, to the enterprise architecture that lands it in production, to the practitioner disciplines that make it trustworthy and adopted.

See [Appendix D](./appendix-d-defense-drills-and-assessment.md) for the scoring rubrics.

---

## 6. How to use this repo folder

1. Start with **Module 1**. Do not skip. Even if a term sounds familiar, the *consulting framing* will be new.
2. Each module file contains its weeks in a fixed template (objectives → concepts → technical deep-dive → insurance application → consulting lens → lab → deliverable → **defense drill** → resources → time budget).
3. Keep [Appendix A](./appendix-a-consulting-toolkit.md) and [Appendix E](./appendix-e-glossary.md) open in a second tab.
4. Log your weekly self-grade (L1–L4) in a running journal. When you finish, that journal is proof of mastery.

---

## 7. A note on mindset

You are not trying to become an ML engineer (though you'll build like one). You are becoming the person in the room who can **connect the technology to the P&L, the regulator, and the customer — and defend that connection under fire.** That person is rare, and this roadmap is the deliberate-practice path to becoming them.

Begin: **[Module 1 → What is AI, ML, DL, GenAI](./module-1-ai-ml-dl-genai.md)**
