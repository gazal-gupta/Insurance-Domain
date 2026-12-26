# Gap analysis and update plan — two strategist roadmaps against the guide

*Written 2 October 2026 against the guide as it stood at 45 sections; **now being executed** — see the tracker below, which is updated as each package lands. It follows the guide's own rule: every addition is justified by a measured gap, and the measurement is recorded.*

**Decisions taken (2 Oct 2026):** seven new sections (§46–52), the last being the insurance-specific models section, **then two reinsurance sections (§53–54) added on request on 3 Oct 2026** · start with §46 then §49 · atlas staged (≈40 rows, then 100–150) · both curriculum tracks published from one map · **ACORD stays the market's data standard; the plan teaches the standard, not the Blueprint Two programme** · every gap is tracked, including three added at the owner's request: the **policy data model**, **insurance-specific LLMs (build, adapt or buy)**, and **insurance AI solutions already in production — how they work, what they delivered and what their owners learned.**

**Two roadmaps are analysed here.** **R1** is the *Insurance AI Product Strategy & Transformation Leader* roadmap (diagnostic engine, pattern selection, regional lens, eight-phase calendar). **R2** is the later *Final Master Roadmap*, which adds an **insurance data model, an evaluation-science layer, eight guardrail layers, a failure-mode library and ten named insurer deployments.** R2 supersedes R1 as the target; R1 is kept where R2 does not cover it.

**The standard being planned to** (R2 §42, the mastery test): *give me any insurance problem and I can diagnose it, decompose the decision, determine whether AI is appropriate, select the pattern, define the data foundation, design the human/AI workflow, establish evaluation and guardrails, quantify the case, and defend it to a CXO.* Part 3 turns that sentence into a test the guide can fail.

---

## 0. Gap tracker

*Status: ⬜ open · 🟨 in progress · ✅ done. Each row is closed only when its acceptance test passes.*

| Gap | Package | Lands in | Status |
|---|---|---|---|
| No pattern-selection **front door** (pre-AI gates, master chain, diagnostic card, pattern catalogue, problem → pattern, defend-your-recommendation) | WP-A | [§46](./46-choosing-the-pattern.md) | ✅ |
| No evidence of what insurers have deployed — **insurer and vendor solutions in production: how they work, outcomes, learnings** | WP-D | [§49](./49-what-insurers-have-actually-deployed.md) | ✅ |
| No **policy / insurance data model** (party, product and coverage, risk, lifecycle state machine, submission, claims, evidence, features, decision record, telemetry) | WP-B | [§47](./47-the-insurance-data-model.md) | ✅ |
| No ontology, knowledge-graph or **data-standards** treatment (ACORD kept as the standard) | WP-C | [§48](./48-ontology-knowledge-graphs-and-data-standards.md) | ✅ |
| No underwriting twin of §27 | WP-E | [§50](./50-specialty-submission-to-quote-end-to-end.md) | ✅ |
| **No treatment of insurance-specific LLMs — build, adapt or buy** | WP-S (new) | [§51](./51-insurance-specific-models-build-adapt-or-buy.md) | ✅ |
| No use-case atlas; thin value chain (distribution, product, finance, actuarial, reinsurance, servicing) | WP-P | [§52](./52-the-use-case-atlas.md) | 🟨 stage 1 (40 rows) done; stage 2 to ~100 open |
| Evaluation scorecard, six-class gold set, eight guardrail layers, nine-dimension risk matrix, failure-mode library, claims-leakage tree | WP-F | [§04.1.7](./04-ai-evaluation-quality-assurance.md#417-six-classes-of-case--what-a-gold-set-must-contain-before-its-size-matters) · [§04.6.2](./04-ai-evaluation-quality-assurance.md#462-the-ten-layer-evaluation-map-and-the-standard-poc-scorecard) · [§20.3.2](./20-tooling-and-the-steps-that-run-it.md#2032-the-eight-layers--where-the-six-kinds-sit-in-a-running-system) · [§36.5.1](./36-model-risk-management.md#3651-a-nine-dimension-risk-matrix--scoring-a-use-case-before-tiering-it) · [§16.6.1](./16-reference-sections.md#1661-the-ai-failure-mode-library--thirty-modes-where-each-is-taught-how-it-is-caught) · [§05.3.1](./05-process-decision-intelligence.md) | ✅ |
| Saudi ecosystem, CBUAE date, Japan, China, Arabic | WP-G | §19, §26, §33, §34, §51 | ✅ |
| Build / buy / partner criteria; value per AI-assisted transaction | WP-H | [§13.5.5](./13-core-modernisation-platform-strategy.md#1355-build-buy-or-partner--nine-criteria-and-a-three-option-worked-case) · [§10.3.2](./10-ai-economics-value-realisation.md#1032-value-per-ai-assisted-transaction--the-unit-that-survives-a-change-of-model) | ✅ |
| Optimisation family, executive questions, Control Tower fields, strategist and agent canvases | WP-I | §35.1.1 · §44 · [§36.6.1](./36-model-risk-management.md#3661-the-ai-control-tower--what-the-portfolio-view-has-to-carry) · [Frameworks 12–13](../insurance-ai-product-strategy-program/frameworks.md#framework-12--the-ai-strategist-canvas) | ✅ |
| Regional case gym | WP-J | [§43](./43-the-practice-set.md) ex. 13–20 | ✅ |
| Curriculum (both tracks) | WP-K | [`curriculum.md`](./curriculum.md) — checker enforces every section and exercise once | ✅ |
| Asset index and knowledge-base crosswalk | WP-L | [`asset-index.md`](./asset-index.md) | ✅ |
| Demo portfolio mapping to UC1–UC5 | WP-M | [`asset-index.md` §3](./asset-index.md#3-the-five-flagship-demos-and-where-they-already-live) | ✅ |
| Problem-statement matrix and mock interrogation (the mastery test) | WP-N | [`problem-statements.md`](./problem-statements.md) (generated from `problem-statements.csv`; 42 statements; 12 piloted) | ✅ |
| POV outlines | WP-O | [`pov-outlines.md`](./pov-outlines.md) | ✅ |

### New gaps surfaced while executing — tracked, not yet closed

*Every one was found by the adversarial pass over the problem statements or by the knowledge-base crosswalk. **None is built speculatively:** the rule is that a gap is measured before it becomes a section. Each row says what would close it.*

| Gap | Where it showed | Evidence | What closes it |
|---|---|---|---|
| **No dedicated fraud section** | PS05; knowledge-base folder 07 | Fraud appears in 29 sections but is treated as a model family (§35), a data problem (§47) and a case (§49.4), never as a product | A measured gap table, then a section that runs the whole fraud chain (referral, SIU, network, adverse outcome) in the §27 and §50 shape |
| ✅ **Reinsurance-AI — closed 3 Oct 2026** by [§53](./53-reinsurance-and-ai.md) and [§54](./54-reinsurance-end-to-end.md); PS25 now answered in full, PS24 still partly (cat-model AI evidence is vendor-reported only) | PS24, PS25; folder 09 | `treaty` appears in no section beyond the atlas rows; reinsurance is mentioned substantively in §01 only | A gap table, then a section on placement, treaty bordereaux and accumulation |
| **No actuarial-practice section** | PS09, PS26 | Pricing and reserving are taught as model families (§25, §35); no insurer case in §49 | One section if a client asks twice; otherwise keep as a pointer |
| **No verified insurer case for retention, bodily injury, SME digital, life claims, AI-native product, affirmative AI cover** | PS10, PS22, PS32, PS33, PS34, PS36 | The partial rows of the problem matrix | New §49 cases only when a grade-B source is read; never from a vendor claim |
| **No stand-alone AI product-roadmap template** (asset #15) | asset index | §06.4 is a backlog; Framework 4 is a transformation roadmap | One page in §06 if the asset index is still partial after the first client use |
| **Atlas stage 2** (40 rows toward 100–150) | §52 | 40 rows, 19 of them with evidence | Grow only on evidence: a case, a build, or a client request |
| **Word export stale** (§01–26 only) | exports/ | Unchanged | Rebuild only if asked |
| **Legal-currency decay** in §19, §26, §44 | PS18, PS30 | Dates moved in 2026 | Re-check at each client use; the README currency table records as-of dates |

**How these were found:** by answering the problem statements from the guide alone and writing down every place it ran out ([`problem-statements.md`](./problem-statements.md)). That residual list is the next gap table, and it is how this plan stops being a one-time exercise.


---

## 1. The verdict

**The guide covers R2's *govern, evaluate, build and run* half at real depth — and in places goes beyond it. It is thin or empty on R2's three additions, and on the *decide whether and which* front-end.** Ten gaps, in order of how much they would hurt in a CXO room:

| # | The gap | Measured evidence | Depth today |
|---|---|---|---|
| **1** | **No evidence base of what insurers have actually deployed.** "Is anyone really doing this?" is answered with a constructed insurer | Named deployments in the guide: **AIG 0 · Travelers 0 · Zurich 0 · Ping An 0 · ICICI 0 · Tawuniya 0 · Emirates Insurance 0 · Tokio Marine 0** (Aviva 5, none about its underwriting tool). Any named-insurer deployment at all: **19 hits, 6 sections**, nearly all §27's own constructed case | 🔴 None |
| **2** | **No insurance data model.** The guide explains pipelines, contracts and lineage, but never the entities and relationships a CXO's data team will draw on the whiteboard | `ontology` **0** · `knowledge graph` **1** · `canonical data model` **1** · `schedule of values` / `SOV` **0** · `GRLC` / `Core Data Record` **0** · `data standard` **0** · `ACORD` **4** (one line each). §23.9 is an **8-row table**; §38.1.1 is a **semantic-layer paragraph** | 🔴 Table-level |
| **3** | **Selection exists in four places that are never joined, and the front of the chain is missing.** [§16.1](./16-reference-sections.md)'s four-question model tree, [§16.2](./16-reference-sections.md)'s seven use-case questions, [§22.2](./22-agentic-ai-product-management.md)'s agent-or-not flow and [§35.1](./35-model-families.md)'s problem-shape → family map each cover part of it. **Missing:** the *pre-AI gates* (is it a data problem? a process problem?), the master chain, a spoken diagnostic, **optimisation, computer vision, document AI and RAG as patterns on the same map**, and a problem → pattern table in business language | `AI pattern` **0** · `AI or not AI` **0** · outcome → decision → process → data chain **0** · optimisation as a technique **0** | 🟡 Parts, unjoined |
| **4** | **No underwriting twin of §27.** The roadmaps' first recommended build (Submission-to-Quote) and the user's Specialty/Lloyd's trajectory | `underwriter copilot` **2** (one section) · `submission-to-quote` **8** · a worked underwriting product **none** (§06.3.1 is one extraction PRD; §04.1.6 one gold set) | 🔴 Fragments |
| **5** | **No use-case atlas; thin value chain outside claims and underwriting** | `use-case library` **0** · `broker assistant` / `lead scoring` **2** · `product filing` **3** · `premium reconciliation` / `commission` **1** · AI-for-actuaries **0** · `provider fraud` / `synthetic identity` **3** · `portfolio optimisation` **0** · reinsurance **37** mentions, no AI treatment | 🔴 None / mentions |
| **6** | **Evaluation is deep but has no one-page instrument.** R2 asks for a ten-layer map, a standard POC scorecard and a gold set with six case classes | `scorecard` **0** · the gold-set worked spec (§4.1.6) has routine, referral-boundary, layout, multi-location and negative strata but **no adversarial, regulatory or failure strata** | 🟡 Deep, scattered |
| **7** | **Guardrails, risk matrix and failure modes are covered by *different instruments* than R2's.** §20.3.1 has six kinds, R2 has eight layers; §36.5 has three tiers, R2 a nine-dimension matrix; failure modes are per-section with no library | Failure-mode library **none** · `model inversion` / membership inference **0** · retrieval, business, human and production guardrail layers exist but are **not named as layers** | 🟡 Crosswalk + library |
| **8** | **Regional coverage stops short of R2's list.** Saudi ecosystem programme, Japan, China, Arabic | `HUMAIN` **0** · `Arabic` **0** · `Japan`/`China` **2** (one section) | 🟡 Partial |
| **9** | **No regional case gym, no paced curriculum, no asset index, no problem-statement test** | Case simulations **1 section** · curriculum **none** · R2's 25 signature assets **not indexed** · the guide's 28-week programme **never references §21–45** | 🔴 None |
| **10** | **The guide does not point at working assets this repository already holds.** UC1–UC5 and the evaluation layer *are* most of the demos both roadmaps ask for | `UC2` referenced **1×** · `UC3` **1×** · `UC1` **7×** · `UC4` **9×** · `UC5` **19×** | 🟡 Unmapped |

**Strong, and not to be touched** (R2 elements the guide meets or exceeds): evaluation methods (§04 is 8,250 words: provenance, sizing, conditional performance, judge calibration, trajectory evaluation, red-teaming, drift, experiment design) · agent authority scoping and trajectory economics (§22) · the AI PRD and canvas (§06) · economics (§01, §10, §21) · governance and model risk (§09, §36) · regional regulation (§19, §26) · executive craft (§12, §15, §44) · the nine-layer reference architecture (§38).

---

## 2. Method, and three cautions

Counts are `grep` hits across the 45 section files with fenced code removed; programme, master roadmap and 39-module library counts are in the working notes. **Cautions, learned in earlier waves:**

- **False positives.** `leakage` is mostly *data* leakage (§25); `MAS` matches `mas`; `MCP` matched `LMCP`. Every count uses a specific phrase.
- **A zero is a statement about vocabulary before substance.** `Assist → Recommend → Decide → Act` is 0 but §22.5's six-rung ladder covers it. Those are crosswalks, labelled so.
- **Depth is graded separately from presence** (Part 4), because a table row is not coverage for someone who must defend an architecture.

---

## 3. The mastery test, made falsifiable

R2 §42's sentence has **eight verbs**. Each is graded against the guide, and then **tested** (WP-N) by taking real CXO problem statements and answering them from the guide alone.

| Verb | Where the guide supplies it | Grade |
|---|---|---|
| **Diagnose** the problem | [§05](./05-process-decision-intelligence.md) decision inventory, study scope; [§01](./01-insurance-economics.md) lever arithmetic | 🟡 No spoken sequence; no leakage tree (WP-F6) |
| **Decompose** the decision | §05 (seven decisions); [§27.2](./27-end-to-end-agentic-claims.md) boundary specification | ✅ claims · 🔴 underwriting (WP-C) |
| **Determine** if AI is appropriate | [§16.1](./16-reference-sections.md) tree, [§22.2](./22-agentic-ai-product-management.md) agent-or-not; no data-first / process-first gate | 🟡 WP-A |
| **Select** the pattern | [§35.1](./35-model-families.md) family map, [§35.6](./35-model-families.md) when GenAI is wrong, [§28](./28-how-the-model-works.md), [§24](./24-rag-retrieval-product-design.md), [§33](./33-document-and-multimodal-ai.md) | 🟡 Map covers ML families only; optimisation, vision, RAG and document AI sit outside it (WP-A) |
| **Define the data foundation** | [§23](./23-data-product-management.md), [§37](./37-ai-ready-data-pipelines.md), [§38](./38-reference-technology-architecture.md) | 🟡 Pipelines yes; **entities, ontology, standards no** (WP-B, WP-C) |
| **Design the human/AI workflow** | [§06](./06-ai-product-management.md), [§22.5](./22-agentic-ai-product-management.md), [§03](./03-trust-adoption-fear-barrier.md) | ✅ |
| **Establish evaluation and guardrails** | [§04](./04-ai-evaluation-quality-assurance.md), [§20.3](./20-tooling-and-the-steps-that-run-it.md), [§16.4](./16-reference-sections.md), [§36](./36-model-risk-management.md) | ✅ depth · 🟡 packaging (WP-F) |
| **Quantify** and **defend** to a CXO | [§10](./10-ai-economics-value-realisation.md), [§12](./12-consulting-gtm-executive-craft.md), [§44](./44-the-cxo-faq.md) | ✅ — except **evidence of real deployments** (WP-D) |

**A pilot of the test.** Twelve statements an insurer might actually hand over, answered from the guide as it stands:

| Statement | From | Answered from the guide? |
|---|---|---|
| *"A competitor announced an end-to-end claims agent. Why aren't we?"* | CEO | 🟡 Boundary, ladder and economics yes ([§22](./22-agentic-ai-product-management.md), [§27](./27-end-to-end-agentic-claims.md)); **no real deployments to cite** (gap 1) |
| *"We spent $4m on pilots. Where is the return?"* | CFO | ✅ [§09](./09-ai-transformation.md) pilot purgatory, [§10](./10-ai-economics-value-realisation.md) |
| *"Underwriters lose most of their time to admin. Fix it."* | CUO | 🟡 Pieces in §05/§06/§33; **no underwriting product, no submission data model** (gaps 2, 4) |
| *"Claims leakage is up two points."* | CCO | 🟡 Definition only ([§16](./16-reference-sections.md)); **no decomposition tree** (gap 3, WP-F6) |
| *"How do we govern GenAI to the regulator's satisfaction?"* | CRO | ✅ [§36](./36-model-risk-management.md), [§19](./19-regulatory-requirements-by-region.md) |
| *"Can AI let us skip core modernisation?"* | CIO | ✅ [§13](./13-core-modernisation-platform-strategy.md) |
| *"AIG has an ontology. Do we need a knowledge graph?"* | CDO | 🔴 **Nothing** (gap 2) |
| *"Brokers want instant quotes and an assistant."* | Head of Distribution | 🔴 Distribution is two mentions (gap 5) |
| *"Can AI help our actuaries with experience analysis and reserving?"* | Chief Actuary | 🟡 Modelling yes ([§35](./35-model-families.md)); **actuarial workflows no** (gap 5) |
| *"Can GenAI read 90-page GP reports for life underwriting?"* | Head of Life UW | 🟡 [§21](./21-life-health-economics.md) boundary yes; **no deployed example, no accelerated-UW treatment** (gaps 1, 5) |
| *"How do we position with the national insurance strategy and HUMAIN?"* | Saudi CEO | 🔴 Not in the guide (gap 8) |
| *"Fraud rings and synthetic identities — can graph analytics help?"* | Head of Fraud | 🟡 [§35](./35-model-families.md) graph family; **no insurance fraud-network treatment** (gap 5) |

**Result: 3 of 12 fully answered, 6 partly, 3 not at all.** After the work packages below, the target is 12 of 12, re-run with new statements so the test is not memorised.

---

## 4. The depth audit — what is covered "at a high level" and what full coverage means

*🟢 full section or equivalent · 🟡 subsection or table · 🟠 paragraph or mention · 🔴 absent.*

| Topic (roadmap) | Where it is now | Depth | What full coverage requires |
|---|---|---|---|
| **Party / relationship model** (R2 §3A) | [§23.5](./23-data-product-management.md) master data; entity resolution mentions | 🟠 | Entity list with **roles that change** (a broker is also an insured; a provider is also a claimant's treater), the relationships that carry risk, an ER diagram, and the identity-resolution failure modes |
| **Product / coverage model** (§3B) | Wordings and version certainty in [§24.5](./24-rag-retrieval-product-design.md) | 🟠 | Coverage → sub-coverage → exclusion → condition → limit/sublimit/deductible → endorsement as a structure, with the clause-level representation that coverage AI needs |
| **Risk / exposure model** (§3C) | [§23.9](./23-data-product-management.md) one row; [§39](./39-emerging-tech-and-sustainability.md) CAT | 🟠 | Per-line exposure schemas (property, motor, liability, cyber, marine, life, health) and how each becomes *features, evidence and decisions* |
| **Policy lifecycle as a state machine** (§3D) | Mentioned in §01, §13 | 🟠 | The states, the legal transitions, the events, and **why agents need state + events + actions** — the bridge to [§22](./22-agentic-ai-product-management.md) |
| **Submission model** (§3E) | [§04.1.6](./04-ai-evaluation-quality-assurance.md) extraction spec (4 rating fields) | 🟠 | The ~22-entity model (broker → submission → account → risk → exposure → documents → appetite → decision → quote), with SOV and loss-run structure |
| **Claims model** (§4) | [§27](./27-end-to-end-agentic-claims.md) stages | 🟡 | FNOL → coverage → exposure → loss → reserve → payment → recovery → settlement as entities, with how each feeds claims copilot, fraud, reserve and settlement AI |
| **Document → evidence model** (§5) | [§33](./33-document-and-multimodal-ai.md) per-field confidence, [§04.2.2](./04-ai-evaluation-quality-assurance.md) citation verification | 🟡 | The **page → section → entity → field → evidence → source → confidence → timestamp** schema, tied to the AI decision record |
| **Ontology / knowledge graph** (§6) | [§16](./16-reference-sections.md) one mention | 🔴 | What each is, what problem it solves that RAG alone does not, the account → policy → location → building → occupancy → peril → loss → guidance → decision traversal, and **RAG + ontology + graph + rules** as an architecture, with its costs |
| **Feature / analytics model** (§7) | [§25](./25-the-ml-layer-under-the-product.md), [§37](./37-ai-ready-data-pipelines.md) | 🟠 | Raw → derived → AI → decision features, with leakage and lineage consequences |
| **AI decision record** (§8) | Audit trail across [§18](./18-ai-product-process-documentation.md), [§20](./20-tooling-and-the-steps-that-run-it.md), [§14](./14-ai-failure-exit-recovery.md) | 🟡 | One schema (case, user, inputs, retrieved sources, model/prompt versions, output, confidence, rules fired, override, final decision, outcome) with a worked record |
| **AI telemetry model** (§9) | [§04.3.1.1](./04-ai-evaluation-quality-assurance.md) traces and spans | 🟡 | The telemetry fields as a schema, and the *"why did the agent behave that way?"* replay walkthrough |
| **Data standards** (§10) | `ACORD` four one-line mentions | 🔴 | ACORD P&C, GRLC Generation 2.0, Life & Annuity, Lloyd's CDR; JSON/API and event standards; what each standardises; **how a canonical model sits between a standard and a model** |
| **Evaluation — ten layers** (§11) | §04, §22.6, §24.7, §33.8 | 🟡 deep, scattered | A single map of the ten layers to the sections that teach each, plus the standard POC scorecard (WP-F) |
| **Evaluation dataset by case class** (§12) | [§04.1.6](./04-ai-evaluation-quality-assurance.md) | 🟡 | Normal, edge, difficult, adversarial, regulatory and failure classes in a second worked spec (a 500-case submission-to-quote set, designed not populated) |
| **Guardrails — eight layers** (§13) | [§20.3.1](./20-tooling-and-the-steps-that-run-it.md) six kinds; [§22.5](./22-agentic-ai-product-management.md) tool tiers | 🟡 | One stack naming all eight; the READ → WRITE → TRANSACT progression mapped to the ladder |
| **Human-in-the-loop spectrum** (§14) | [§22.5](./22-agentic-ai-product-management.md) ladder; [§36.5](./36-model-risk-management.md) tiering | 🟡 | Crosswalk of L1–L5 to the ladder and to model tier, with the rule that **the level is chosen per decision, with evidence** |
| **Risk matrix** (§15) | [§36.5](./36-model-risk-management.md) three tiers; [§19](./19-regulatory-requirements-by-region.md) classification | 🟡 | Nine-dimension scoring, the seven-use-case worked table, and the link to EU/NAIC tiers |
| **Failure-mode library** (§33) | Per-section tables (every section has one) | 🟡 | One library: each mode → where taught → detection → test case. **Missing modes: model inversion / membership inference; duplicate-claim handling; agent loops as a named mode** (cost is covered at [§22.4](./22-agentic-ai-product-management.md)) |
| **Build / buy / partner** (§27) | [§20.4](./20-tooling-and-the-steps-that-run-it.md), [§13.5](./13-core-modernisation-platform-strategy.md) | 🟡 | The **partner** option, the nine criteria, and a three-option ranked worked case |
| **AI economics** (§28) | [§10](./10-ai-economics-value-realisation.md) | 🟢 | Only value per AI-assisted transaction and the capacity → premium reconciliation (WP-C) |
| **Architecture, agentic architecture** (§30–31) | [§38](./38-reference-technology-architecture.md), [§22](./22-agentic-ai-product-management.md) | 🟢 | Add the *maximum damage if wrong* question as the autonomy driver (WP-A) |
| **Regulation** (§16) | [§19](./19-regulatory-requirements-by-region.md), [§26](./26-regulatory-requirements-apac.md) | 🟢 | Saudi ecosystem, Japan, China, Arabic (WP-G) |
| **Real implementations** (§17–26, §40) | — | 🔴 | WP-D |

---

## 5. The evidence base — the ten flagship cases, and what I could verify

*Insurer domains (`aviva.com`, `travelers.com`, `group.pingan.com`, `aig.com` and others) are blocked by this environment's egress proxy, so **no case can be read at source** and none can be grade A. Each fact below was checked against several independent search results (grade **B**) or flagged. Every figure is **insurer-reported**; none of the cases discloses a holdout, which is exactly the gap [§27](./27-end-to-end-agentic-claims.md) and the Evident tracker ([§09.7](./09-ai-transformation.md)) identify.*

| # | Case | What the roadmap says | Verified by search? | Grade / caveat |
|---|---|---|---|---|
| 1 | **AIG** — Underwriting by AIG Assist, ontology, claims | 370,000+ Lexington submissions by end-2025; 35% submit-to-bind improvement; claims FNOL days → hours | **Yes.** 370,000+ submissions (up 26% year on year); *"since the rollout to Lexington Middle Market Property, the submit-to-bind ratio improved 35%"*; ambition of 500,000 by 2030; ontology extended to claims | **B.** The 35% is for *one rollout area*. Trade sources add that it is built with Anthropic and Palantir technology (**C**, single source) |
| 2 | **Travelers** — submission automation | Registration ~2 hours → ~2 minutes | **Yes.** From Travelers' own Gartner-award post, repeated in trade coverage; AWS-based; Bond & Specialty; email extraction plus *predicted* fields | **B.** A 2024 award submission. Travelers also launched an agentic claim assistant with OpenAI in 2026 (**C**, one source read) |
| 3 | **Travelers** — claims and property AI | Wildfire Loss Detector; Claim Insights with a "not the sole source of truth" warning | **Partly** (the warning and the aerial/geospatial use not independently confirmed) | **C** until a second source |
| 4 | **Aviva** — life underwriting GenAI | GP-report summaries; underwriter decides | **Yes.** Reports often over 90 pages; **18 months of testing and controls**; ~1,000 cases in test; rolled out from 28 Nov 2025; **extended to critical illness and income protection in 2026** | **B.** The strongest "safe GenAI in underwriting" example: summary only, human decides |
| 5 | **Zurich** — agentic AI | Smart Intake, MedEeye, principles, 2026 challenge | **Partly.** Agentic AI principles ✓; 2026 hyperchallenge **218 prototypes, ten sponsored toward production** ✓; Cytora agentic work ✓. **"Smart Intake" and "MedEeye" not found** | **B** for the first three; **C / do not use** for the two product names |
| 6 | **Ping An** | 94% of life policies underwritten in seconds; ~1.7bn AI service interactions; RMB10.51bn fraud savings | **Yes.** All three in the 2025 results coverage | **B.** "Savings" is a self-defined measure; the scale is not transferable to a Western insurer without the ecosystem |
| 7 | **ICICI Lombard** | Claims time ~20 → under 10 minutes | **Yes.** Microsoft customer story: claims copilot on Azure OCR, Document Intelligence and OpenAI; 50% reduction | **B.** Vendor-authored |
| 8 | **Tawuniya** | LLM client risk assessment; health pre-authorisation AI; agentic claims; OCR reimbursement | **Partly.** AI-assisted pre-authorisation and automated SME pricing ✓; 2024 report: 100+ bots, ~SAR 20m savings; SAS fraud partnership ✓. **The LLM risk-assessment and OCR-reimbursement items were not confirmed** (the 2025 report was not readable) | **B** for pre-authorisation; **C** for the rest |
| 9 | **Emirates Insurance** | Claims faster by 30–40%; underwriter chatbot; quote intake | **Partly.** Snowflake case study: **380 hours automated over three months**, UAE-hosted servers for sovereignty, portfolio risk by location. **The 30–40% figure was not found** | **B** for the sovereignty and platform story; **the 30–40% is unverified — exclude** |
| 10 | **Tokio Marine UAE** | Claims processing −90% | **Yes.** With Kodak Alaris on Microsoft Document AI: −90% processing time, 3× daily volume, **exceptions −60%**, up to 600 claims a day by email | **B.** Press release |

**The eleven questions every case is rebuilt against** (R2 §40): problem · data · pattern · architecture · human role · guardrail · evaluation · KPI · ROI · scalability · regulatory implication. Plus a twelfth the guide adds: **what the reported figure does *not* tell you** (no holdout, self-defined metric, selected rollout area, vendor authorship).

---

## 6. The work packages

*Sizes in words. Every package ends with the same acceptance test: `check-guide.py` at 0 problems; a ledger with grades; a drill and exit checklist for every new section; the measured-gap table re-run to show the zero is no longer zero; and the Part 3 problem-statement test re-run on the affected statements.*

### Tier 1 — the new sections

#### WP-A · §46 "Choosing the pattern" · *gap 3* · ~6,000 — **first**
Master chain *outcome → decision → process → data → pattern → product → control → economics → scale*, one pointer per link · the **twelve-question diagnostic** on one card · the **AI-or-automation test** (R2 §34 flowchart, with *data problem?* and *process problem?* moved to the front, where §05 says they belong) · the **pattern catalogue** with ten fields per pattern (rules, workflow, ML ×5, graph, **optimisation**, computer vision, document AI, RAG, GenAI, agent) · the **problem → pattern table** (R1's 19 rows and R2's ten recurring problem types, each with autonomy rung and EU/NAIC flag) · *Assist → Recommend → Decide → Act* and R2's **L1–L5 human levels** crosswalked to the ladder · *LLM application ≠ agent ≠ autonomous process* · R2 §31's driver question: ***what is the maximum damage this agent could cause if it is wrong?*** · the **sixteen "defend your recommendation" questions** (R2 §37) as the section's drill bank.

#### WP-B · §47 "The insurance data model" · *gap 2* · ~8,000
Structure follows R2 §3–9 and gives each layer an entity table, a Mermaid ER diagram and a "how it becomes a feature, evidence or decision" paragraph: **party** · **product and coverage** · **risk and exposure** (P&C per line; life and health) · **the policy lifecycle state machine** (states, legal transitions, events — and why an agent needs *state + events + actions*) · **the submission model** (~22 entities; SOV and loss-run structure) · **the claims model** · **the document → evidence model** · **feature layers** (raw → derived → AI → decision) · **the AI decision record** (schema plus one worked record) · **AI telemetry** (schema plus the "why did the agent do that" replay).
**Verified material is available:** the repository's UC4 `LineConfig` and UC5 bordereaux types are real schemas, so the section can carry grade **verified — repo** examples beside grade-D constructed ones.

#### WP-C · §48 "Ontology, knowledge graphs and data standards" · *gap 2* · ~6,000
What an ontology is, what a knowledge graph is, and what problem each solves that RAG alone does not · the traversal example (account → policy → location → building → occupancy → perils → losses → guidance → decision) · **RAG + ontology + graph + rules** as an architecture, with its costs and its failure modes (stale ontology, mapping debt, a graph nobody owns) · the **canonical model** between a standard and a model · **ACORD P&C, GRLC Generation 2.0 (April 2025: unified placing standard, claims messaging, JSON schema), Life & Annuity**, API/event standards · **a correction to carry** (Part 7, item 1) · the AIG ontology as the worked reference, graded **B** and caveated · the existing semantic layer ([§38.1.1](./38-reference-technology-architecture.md)) as the neighbouring control.

#### WP-D · §49 "What insurers have actually deployed" · *gap 1* · ~9,000
The ten cases of Part 5, each rebuilt against the **twelve questions**, with its grade, its source and what the figure does not tell you · the **pattern → real example library** (R2 §26) · the **"is anyone actually doing this?"** answer sheet — two or three cases per pattern, prepared for the CXO who asks · a **watch list** of cases that failed to verify (Zurich product names, the Emirates figure) so they are not quietly repeated · the cross-case finding to test: *every case reports speed or volume; none discloses a holdout.* **This is the section that ends the constructed-insurer problem.**

#### WP-E · §50 "One product, end to end: Specialty submission-to-quote" · *gap 4* · ~7,000
The underwriting twin of [§27](./27-end-to-end-agentic-claims.md), same template (why → what → who → when → how → cost → change), built on WP-B's submission model and WP-A's pattern: the capacity → quotes → binds → premium chain **reconciled with [§10.2](./10-ai-economics-value-realisation.md)** (capacity is an option; it converts only if response time moves hit ratio and authority is not the constraint) · the underwriting boundary (what may be proposed; what only a named underwriter or the rating engine decides — **quote, bind, price, decline**) · authority, referral, peer review · Lloyd's delegated authority and the link to UC5 · gold set and conditional performance by line and broker · Day 2: appetite drift, broker adaptation, the override log as the next gold set · **comparators:** AIG (35% submit-to-bind, one area) and Travelers (2 hours → 2 minutes) as reported, with the "what it does not tell you" note.

#### WP-S · §51 "Insurance-specific models: build, adapt or buy" · *added at the owner's request* · ~7,000
What "insurance-specific LLM" can mean (prompted general model · RAG over proprietary corpus · fine-tuned open or hosted model · continued pre-training · trained-from-scratch) and what each costs · the **evidence**: TravelersLLM (June 2026, trained on millions of company documents, tested on tens of thousands of insurance questions — insurer-reported), EXL's insurance LLM (LoRA + SFT on NVIDIA NeMo, vendor-claimed 30% task-accuracy gain), the INS-S1 research model and its INSEva benchmark (39,000+ samples, scored by an LLM judge — see [§4.2.3.1](./04-ai-evaluation-quality-assurance.md)), and the public insurance benchmarks (INS-MMBench, INS-ActBench, InsureBench) · **how to evaluate a claim that a domain model "beats" general ones** (the gold set is yours, not the vendor's) · when fine-tuning is the wrong answer ([§28.7](./28-how-the-model-works.md)) · the cost curve ([§10.3.1](./10-ai-economics-value-realisation.md)) and why "cheaper and faster" claims need your own traces · IP, data rights and exit (the model is an asset *and* a supply-chain dependency, [§13.5](./13-core-modernisation-platform-strategy.md)) · the regulatory angle: a bespoke model is a **model in your inventory** ([§36.4](./36-model-risk-management.md)).

#### WP-P · §52 "The use-case atlas" · *gap 5* · ~8,000 equivalent, **data-driven, staged**
`use-cases.csv` rendered into the section and **validated by the checker**. Fifteen fields (R2 §2): problem · decision · user · process · data · AI pattern · rules that stay deterministic · output · human role · KPI · risk · regulatory flag · value hypothesis (a *shape*, never a number) · complexity · maturity (emerging / proven / scaled — now backed by the §49 cases). **Stage 1 (~40 rows):** the measured-zero areas — distribution, product and filing, finance operations, actuarial workflows, reinsurance, policy servicing, provider and synthetic-identity fraud, accelerated life underwriting, health pre-authorisation. **Stage 2 (to 100–150):** the rest, mostly pointers to existing sections and the 39-module library. Delivered as a **filterable index in the embedded page**, because a 150-row table read top to bottom is the guide's own "read, not run" failure.

### Tier 2 — in-place additions

#### WP-F · Evaluation, guardrails, risk and failure modes · *gaps 6, 7* · ~9,000
| # | Where | Add |
|---|---|---|
| F1 | [§04](./04-ai-evaluation-quality-assurance.md) | **The ten-layer evaluation map** (R2 §11) with the section that teaches each layer, and the **standard POC scorecard** (R2 §32, 14 dimensions) as an instrument |
| F2 | §04.1.6 | A **second worked gold-set specification** (500-case submission-to-quote, designed not populated) with all six case classes: normal, edge, difficult, **adversarial, regulatory, failure** |
| F3 | [§20.3.1](./20-tooling-and-the-steps-that-run-it.md) | The **eight guardrail layers** as one stack, naming the four the six-kind taxonomy leaves implicit: **retrieval, business, human, production** |
| F4 | [§36.5](./36-model-risk-management.md) | The **nine-dimension risk matrix** and R2's seven-use-case worked table, linked to EU/NAIC tiers |
| F5 | [§16](./16-reference-sections.md) | **The AI failure-mode library:** every mode → where taught → detection → test case; add the three absent modes (**model inversion / membership inference, duplicate claims, agent loops**) |
| F6 | [§05](./05-process-decision-intelligence.md) | **The leakage decomposition tree** (coverage interpretation · fraud · reserve · payment · supplier · subrogation · human error · process · data · controls), each branch routed to a pattern from WP-A |

#### WP-G · Regulation and region · *gap 8* · ~3,000
**Saudi** — the Insurance Authority–HUMAIN agreement (31 Aug 2026) and the National Insurance Sector Strategy's technology/data/AI programme (an *ecosystem* framing, not only compliance) · **CBUAE** note date discrepancy (11 vs 23 Feb 2026) recorded · **Japan and China** (research first; grade B/C) · **Arabic** handling in [§33](./33-document-and-multimodal-ai.md)/[§34](./34-conversational-voice-cx-ai.md): right-to-left documents, mixed-script OCR, dialect speech recognition (research first).

#### WP-H · Sourcing and economics · ~2,500
[§20.4](./20-tooling-and-the-steps-that-run-it.md) / [§13.5](./13-core-modernisation-platform-strategy.md): the **partner** option, R2's nine criteria (IP, data, model, integration, cost, time to market, vendor dependency, regulatory accountability, exit), and a three-option ranked worked case · [§10](./10-ai-economics-value-realisation.md): **value per AI-assisted transaction**, and the reconciled capacity → premium worked case (shared with WP-E, one owner, one link).

#### WP-I · Smaller additions · ~3,500
[§35](./35-model-families.md) **optimisation** as a model family (reinsurance allocation, workload routing, rate optimisation — and the regulatory limits on price optimisation, researched first) · [§44](./44-the-cxo-faq.md) four executive questions (*why not ChatGPT/Copilot · one LLM or several · do we need agents · will it replace underwriters*) and a pointer for *when do we go to production* · [§36](./36-model-risk-management.md) **AI Control Tower** field specification · programme **Framework 12 — the AI Strategist Canvas**, an **Agent Design Canvas** (goal · planner · tools · context · memory · policy · human · observability · evaluation · fallback — R2 §31), and a maturity crosswalk (five-level capability ladder ↔ Framework 3's artifact-defined levels).

### Tier 3 — practice, curriculum and proof

#### WP-J · Regional case gym · *gap 9* · ~4,000
Extend [§43](./43-the-practice-set.md) with exercises 13–20: US personal auto claims cost · UK specialty submissions · Lloyd's bordereaux (UC5) · UAE motor claims · Saudi sector data · Singapore health underwriting · Australia autonomous claims workflow (CPS 230) · India life operations. 60 minutes each, **15 to a hypothesis**, with rubrics and worked solutions — and each case now has real comparators from §49.

#### WP-K · The curriculum · *gap 9* · ~6,000
`curriculum.md`, built on **R2's 18-phase table** (it supersedes R1's eight phases) and R1's weekly model (30% learn · 40% build · 20% explain · 10% reflect, 8–10 hours a week) plus the 90-day plan. Every section, exercise and UC artifact is scheduled; each phase names its output from R2 §38. **The checker enforces it:** every section exactly once, every exercise scheduled, hours within budget. The 28-week programme is offered as the *intensive* track from the same map.

#### WP-L · The asset index · *gap 9* · ~2,500
R2 §39's **25 signature assets** indexed: for each, whether the guide **already holds the instrument** (AI PRD → §06.3.1; Product Canvas → §06; Prioritisation Matrix → the Allocation Model, §02.3; HITL framework → §22.5; Maturity Model → Framework 3; Governance model → §09) or **WP-n will create it** (Canonical Data Model → §47; Ontology and KG blueprint → §48; Agent Design Canvas → new in WP-I; Evaluation scorecard → WP-F1; Executive Playbook → the curriculum's final phase). Also the 25-folder knowledge-base crosswalk.

#### WP-M · Demo portfolio mapping · *gap 10* · ~1,500
| Demo asked for | Already in this repository | Missing |
|---|---|---|
| Submission-to-Quote Agent | **UC4** underwriting workbench (Cyber and Commercial Property fully wired) + **UC5** bordereaux | The orchestration story across the two |
| Claims Investigation Agent | **UC1** + **UC3** | One propose-only investigation flow joining them |
| Underwriter Copilot | **UC4** | Document what deterministic retrieval costs in flexibility |
| Policy/Claims Knowledge Agent | **UC2** | A claims-side corpus |
| AI Control Tower | The evaluation layer (`/eval`, 24/24) | Portfolio fields from WP-I |

with the standard walk-through *problem → AI decision → evidence → action → human → control → KPI*.

#### WP-N · The problem-statement matrix and mock interrogation · *proves the mastery test* · ~5,000
A data file of **40+ CXO problem statements** across ten roles and every line of business, each mapped to: the diagnostic path · the pattern · the boundary · the evidence (a §49 case) · the KPI · the controls · the three ranked answers. The checker validates every pointer. Then the **adversarial pass:** answer each statement from the guide alone and record where the answer needs knowledge the guide does not hold. That residual list is the guide's next gap table, and it is how this plan stops being a one-time exercise.

#### WP-O · POV outlines · *low priority* · ~3,000
R2's ten executive POVs as outlines in the seven-part structure, each tied to graded evidence in §49. Held in the programme portfolio.

---

## 7. Corrections, tensions and things not to adopt

1. **Blueprint Two is stale in R2.** R2 phase 10 says to master *"Lloyd's Core Data Record / Blueprint Two."* The guide records ([§08](./08-frontier-future-agenda.md)) that **Lloyd's moved away from Blueprint Two as a named initiative in March 2026**, with the London Market Core Platform the discussed successor. **What survives is the data standard:** ACORD remains the market's data methodology and GRLC Generation 2.0 is current. WP-C teaches the standard, not the programme.
2. **Capacity is an option, not a benefit** ([§10](./10-ai-economics-value-realisation.md)). R2's *productivity → capacity → premium* chain is right as a mechanism and wrong as a claim unless the conversion steps are evidenced. WP-E reconciles; it does not drop either.
3. **Human levels are chosen per decision with evidence.** R2 §14's L1–L5 is a good vocabulary; [§36.5](./36-model-risk-management.md) raises a model's tier when oversight is *claimed without measurement*. The crosswalk carries that condition, and so does the *human-on-the-loop* point of view.
4. **Fix data and process first** belongs at the front of the AI-or-automation test, not the end; [§05](./05-process-decision-intelligence.md) and [§23](./23-data-product-management.md) are the evidence.
5. **Three R2 figures fail verification and are excluded** until a second source appears: the Emirates Insurance 30–40%; Zurich's "Smart Intake" and "MedEeye"; Tawuniya's LLM client-risk-assessment and OCR-reimbursement items. **The AIG 35% is one rollout area, not the book.**
6. **Regulatory items already in the guide, with the same position:** NAIC bulletin and evaluation tool, FCA outcomes-based approach and the Mills Review, EU AI Act Annex III scope, APRA's April 2026 letter and CPS 230, the CBUAE note. Two Saudi items are new (WP-G).
7. **Not adopted:** the hours-per-week and the 18-month span are a *proposal*, offered as one pace of two. The closing line about connecting developer tooling is outside this guide.
8. **A cost to accept knowingly:** this plan adds ~84,000 words (to ~301,000, 51 sections). The guide's own predicted failure is *read, not run*. The mitigations are structural, not cosmetic: the atlas and the matrix are **indexes you query**, the curriculum **paces** the reading, the embedded page **searches** it, and the checker keeps all of it consistent.

---

## 8. Sequence, cost, and the decisions I need

| Order | Package | Words | Needs research | Depends on |
|---|---|---|---|---|
| 1 | **WP-A** §46 Choosing the pattern | 6,000 | No | — |
| 2 | **WP-D** §49 What insurers have deployed | 9,000 | Done (grade B); re-check on writing | — |
| 3 | **WP-B** §47 The insurance data model | 8,000 | Light (ACORD structure) | WP-A |
| 4 | **WP-C** §48 Ontology, graphs, standards | 6,000 | Yes — ACORD detail, ontology practice | WP-B |
| 5 | **WP-E** §50 Specialty submission-to-quote | 7,000 | Yes — Lloyd's/LMA AI position | WP-A, B, D |
| 6 | **WP-F, G, H, I** in-place additions | 18,000 | Yes — Japan, China, Arabic, price optimisation | WP-A |
| 7 | **WP-P** §51 Atlas, stage 1 → 2 | 8,000 | Light | WP-A, D |
| 8 | **WP-J** case gym · **WP-M** demo map | 5,500 | No | WP-A, D, E |
| 9 | **WP-N** matrix and interrogation | 5,000 | No | all content packages |
| 10 | **WP-K** curriculum · **WP-L** asset index · **WP-O** POVs | 11,500 | No | sections final |

**≈ 84,000 words** at the guide's existing depth. Each step is one commit, with counts, README, `CLAUDE.md`, the embedded page and the snapshot repository reconciled by the existing tooling in the same push.

**Four decisions that change the work. My recommendation is first in each.**

1. **Six new sections (§46–51), or fold them in?** *Recommend six.* Each is a different kind of content from anything now in the guide, and the zero counts are the guide's own criterion. Folding the data model, ontology, deployments and underwriting twin into existing sections would break the size at which any section stays readable.
2. **Start order.** *Recommend §46 then §49, in that order.* §46 is the front-end every other package uses; §49 is the highest-value gap per word and its research is already done.
3. **Atlas size.** *Recommend staging:* ~40 rows on the measured-zero areas first, then 100–150 once those have survived a real conversation.
4. **Curriculum pace.** *Recommend publishing both* tracks from one section map.

**Not blocked on any answer:** WP-A, WP-D and WP-G (Saudi) can start immediately.

---

*Grades for this document: the measurements are **verified** (re-runnable greps); the coverage and depth judgements and the package design are **positions (D)**; the case-study verification results in Part 5 are **B**, insurer-reported, with the exclusions listed.*

→ **Back to [Learning Guide home](./README.md)**
