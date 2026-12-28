# The Ten Frameworks — Your Consulting IP

**Specifications, not names.** Both source plans list ten frameworks; neither says what any of them contains. The specification *is* the intellectual property — a framework nobody can run is a bullet point.

**The test every framework here must pass:**

> **Can it be run in a client room, in under two hours, by you, producing a decision the client did not have when they walked in?**

If it produces a document instead of a decision, it is not finished. Documents get filed; instruments get bought.

| # | Framework | Built in | Type |
|---|---|---|---|
| [1](#framework-1--the-insurance-ai-allocation-model) | Insurance AI Allocation Model | Week 7 | **Signature** |
| [2](#framework-2--ai-product-canvas) | AI Product Canvas | Week 4 | Core |
| [3](#framework-3--ai-maturity-model) | AI Maturity Model | Week 12 | Diagnostic |
| [4](#framework-4--ai-transformation-roadmap) | AI Transformation Roadmap | Week 14 | Core |
| [5](#framework-5--ai-business-case-calculator) | AI Business Case Calculator | Week 15 | Core |
| [6](#framework-6--ai-governance-framework) | AI Governance Framework | Week 18 | Core |
| [7](#framework-7--agentic-insurance-operating-model) | Agentic Insurance Operating Model | Week 10 | Frontier |
| [8](#framework-8--ai-risk--insurability-framework) | AI Risk & Insurability Framework | Week 20 | **Signature** |
| [9](#framework-9--ai-product-factory) | AI Product Factory | Week 11 | Domain |
| [10](#framework-10--ai-native-insurance-2030) | AI-Native Insurance 2030 | Week 22 | POV |
| 11 | AI Failure & Recovery Plan | defined in [guide §14.10](../insurance-ai-learning-guide/14-ai-failure-exit-recovery.md#1410-framework-11--the-ai-failure--recovery-plan) | Core |
| [12](#framework-12--the-ai-strategist-canvas) | AI Strategist Canvas | Week 24 | Core |
| [13](#framework-13--the-agent-design-canvas) | Agent Design Canvas | Week 10 | Frontier |

Two are marked **signature** — Frameworks 1 and 8. These are the ones nobody else has. If time runs short, they are the two that must exist.

---

## Framework 1 — The Insurance AI Allocation Model

**Replaces:** the value / feasibility / risk priority matrix, which cannot say no (see [Phase 2, Week 7](./phase-2-ai-product-management-strategy.md#week-7--the-allocation-model-the-highest-value-week-in-the-program)).

**Buyer:** CIO, CDO, Chief Strategy Officer. **When:** a portfolio of candidate use cases and insufficient capacity — which is every insurer.

**Inputs.** Candidate use cases (from the [Opportunity Map](./phase-3-insurance-ai-opportunity-map.md)) · a stated capacity constraint (squads, quarters, budget) · data and platform preconditions · the firm's risk appetite.

**The four dimensions.**

| Dimension | Scored 1–5 on | Kill signal |
|---|---|---|
| **Boundary drawability** | Can we state what the model proposes vs. what only code decides? | Undrawable → never leaves pilot |
| **Blast radius** | Who is harmed when wrong, how visibly, how recoverably | Large + irreversible → not without a human gate |
| **Reversibility** | Can a bad output be caught before it reaches customer or regulator? | Irreversible → drop one autonomy rung |
| **Time to first verifiable value** | Time to a number defensible in an audit committee | >3 quarters → not now, regardless of value |

**Critically, value and feasibility are still scored — but as *filters*, not as the ranking axes.** They determine eligibility; the four dimensions above determine allocation. That separation is what removes the triple-counting problem in the standard matrix.

**Output — three bands, and the third is mandatory:**

1. **Build now** — fits the constraint, boundary drawable, verifiable within two quarters
2. **Build when a precondition clears** — precondition named, owned and dated
3. **Do not build** — with a one-sentence reason that survives its sponsor

**How to run it (2 hours).** 20 min frame the constraint (the room must agree the denominator before scoring anything — this is where most workshops go wrong) · 60 min score candidates live · 20 min force the kill list · 20 min agree preconditions and owners.

**Failure mode to guard against.** The room refuses to kill anything. Counter: fix the number of "build now" slots to the actual capacity *before* scoring begins. Scarcity has to be structural, not negotiated.

---

## Framework 2 — AI Product Canvas

**Purpose.** Take an AI idea from problem to scale decision on one page.

**Buyer:** product owners, business sponsors. **When:** an idea exists but has never been specified.

**The fifteen fields.**

| # | Field | The question |
|---|---|---|
| 1 | User | Who does this, by role, today? |
| 2 | Problem | What is hard, how often, at what cost? |
| 3 | Business outcome | Which metric moves? (Ties to the metric tree) |
| 4 | AI opportunity | What specifically is AI-shaped here? |
| 5 | AI capability | Extraction, classification, generation, retrieval, orchestration? |
| 6 | **Boundary** | What may the model propose? What may only code decide? |
| 7 | Data | What is needed, at what quality, does it exist? |
| 8 | Human interaction | Where does a human sit, and with what authority? |
| 9 | MVP | The smallest version that produces measurable value |
| 10 | KPIs | Three layers: AI, product, business |
| 11 | **Failure mode & blast radius** | When wrong, who is harmed, how visibly, how reversibly? |
| 12 | **Evidence of value** | What proves it worked — and does that instrumentation exist? |
| 13 | Economics | Cost to build, cost per transaction, benefit |
| 14 | Risk & governance | Regulatory classification, controls, oversight |
| 15 | Scale | What must be true to go from one team to the enterprise? |

Fields 6, 11 and 12 are the additions neither source plan has. They are the fields that kill bad ideas cheaply.

**How to run it (90 min).** Fill live with the sponsor. **A canvas with three or more "don't know" answers is not a product — it is a discovery request**, and saying so is the value.

**Validation rule.** A canvas that cannot reconstruct a system you have actually shipped is not ready. Test yours backwards against UC4 and UC5.

---

## Framework 3 — AI Maturity Model

**Purpose.** Establish where a firm actually is, using evidence rather than self-assessment.

**Structure.** 8 dimensions × 5 levels — strategy · data · technology · people · process · governance · operating model · culture; Experimenting → Piloting → Scaling → AI-enabled → AI-native.

**The differentiator: every level is defined by evidence you can ask to see** (full Level-3 table in [Phase 4, Week 12](./phase-4-transformation-operating-model.md#week-12--the-ai-maturity-model)). Self-assessed maturity models measure optimism; every client rates itself Level 3.

**The signal worth knowing.** Several evidence items ask for proof of *stopping* — a retired use case, a published internal failure, a kill list. Firms find launching easy. Maturity shows in retiring, killing and admitting.

**Output.** A radar chart, the three dimensions holding the firm back, and the specific evidence missing for each.

**How to run it (2 hours).** Interview-based, evidence-demanded. Do not accept a rating without an artifact.

---

## Framework 4 — AI Transformation Roadmap

**Purpose.** Sequence the portfolio across four horizons: 0–6 months foundation · 6–18 scale · 18–36 transformation · 3–5 years AI-native.

**The discipline.** Each horizon carries four things — capability built, value realised (a number), precondition cleared for the next horizon, and the **decision point** at which the plan would legitimately change. Roadmaps without decision points are predictions.

**Design against the stall.** Most programmes die between horizons 1 and 2. Four causes, and the roadmap must name which it prevents: no owner for use case two · no platform reuse · no governance path to production · no measured value from the first, so nobody funds the second.

**Output.** A four-horizon roadmap with named preconditions, owners and decision points.

---

## Framework 5 — AI Business Case Calculator

**Purpose.** A defensible business case a CFO cannot dismantle in ten minutes.

**Benefit side — with the four corrections** that separate this from the standard model (detail in [Phase 4, Week 15](./phase-4-transformation-operating-model.md#week-15--the-business-case-calculator)): capacity released ≠ cost removed · adoption is not 100% · benefits ramp · compressible time must be segmented before a percentage is applied.

**Cost side — in full.** Platform and licences · **inference cost modelled per transaction and stressed at 3× volume** · integration · **data remediation** (routinely the largest line and the most under-estimated) · change management · governance overhead · monitoring, evaluation and drift response · re-work on model or vendor change.

**Outputs.** ROI · NPV · payback · TCO (3yr and 5yr) · cost per transaction · sensitivity on the three assumptions that move the answer most.

**Your unfair advantage.** Real inference cost, latency and accuracy from the eval layer across UC3/UC4/UC5. Most competing cases run on vendor benchmarks. Build on measured numbers, label every remaining assumption, and say which is which.

**Form.** A working spreadsheet or script — not a slide.

---

## Framework 6 — AI Governance Framework

**Purpose.** Governance as a **design input at product-definition time**, not a compliance gate at launch.

**The reframe.** Governance treated as a tax arrives late and blocks launches. Governance treated as design produces human-review gates, citation requirements, audit trails and override logs as *product features*. UC1's review gate, UC4's clickable rule citations and UC5's cell-coordinate traceability already are this.

**The checklist, applied at canvas time.** Regulatory classification (EU AI Act risk tier, NAIC bulletin applicability, Consumer Duty relevance) · model inventory entry · data provenance and rights · **human oversight design — with the override metric that proves it is real** · explainability mechanism · citation and traceability · audit trail · bias testing approach · monitoring and drift response · incident response · **third-party model risk and change control** · retirement plan.

**Output.** A governance annex attached to every product canvas, plus a firm-level gap list.

**The question it must survive.** *"Prove your human oversight is real and not a rubber stamp."* Answer: the override rate. A gate nobody ever uses is not oversight.

---

## Framework 7 — Agentic Insurance Operating Model

**Purpose.** Design the operating model for AI that acts rather than informs, and place processes on the autonomy ladder honestly.

**The ladder.** Assistant → Copilot → Orchestrator → Agentic → Autonomous, each with a gating test (full table in [Phase 6, Week 19](./phase-6-frontier-agentic-ai-risk.md#week-19--agentic-insurance)).

**The core discipline.** An agentic operating model is **not** one where agents do everything. It is one where *orchestration* is autonomous while *decisions* stay bounded — appetite checks, pricing and aggregation remain deterministic for the same reasons they do in UC4 and UC5.

**Segment before you sequence.** A £200 travel claim and a £2M liability claim in litigation are not on the same rung and never will be.

**Also covers.** Agent identity and permissions · authority and mandate · observability · agent evaluation · agent-to-agent interaction and its liability questions.

**Output.** Current-vs-future operating model, processes placed on the ladder with gating tests and promotion evidence.

---

## Framework 8 — AI Risk & Insurability Framework

**Purpose.** Underwrite a company's AI usage. **Signature IP — the position where your insurance experience is the scarce input, not the context.**

**The eight assessment dimensions.**

| # | Dimension | What is assessed |
|---|---|---|
| 1 | Usage | Where AI is deployed, at what autonomy rung, touching which decisions |
| 2 | **Boundary** | What may the model decide unsupervised — *a firm that cannot answer is uninsurable at a sensible price* |
| 3 | Dependency | Which foundation models and providers; concentration; fallback |
| 4 | Data | Provenance, rights, sensitivity, residency |
| 5 | Governance | Model inventory, oversight, override logging, incident response |
| 6 | **Evaluation** | Is performance continuously measured, with evidence? |
| 7 | Autonomous action | What can it do without a human, and can it be reversed? |
| 8 | Change control | What happens when the provider silently updates the model? |

**Output.** An **AI insurability score** driving appetite, pricing loading, coverage design and risk-improvement recommendations.

**The risk taxonomy it sits on.** Model behaviour · security (prompt injection, model theft, poisoning, agent hijacking) · content and IP · physical and operational · and the liability lines affected (PI/E&O, D&O, cyber, product, media). Full detail in [Phase 6, Week 20](./phase-6-frontier-agentic-ai-risk.md#week-20--insuring-ai-the-strongest-thought-leadership-position-available-to-you).

**The symmetry worth stating out loud.** Dimension 2 is the same question as Framework 1's first dimension. *What may the model decide?* answers both "how should we build this?" and "should we insure them?" One unified thesis, two markets.

---

## Framework 9 — AI Product Factory

**Purpose.** AI-assisted insurance product creation — from a business requirement to a configured, launchable product definition.

**Why it is yours.** It sits directly on your InsureMO and product-platform experience, which the 39-module library mentions nowhere.

**The boundary — this use case is unusually tempting to over-automate.** Model proposes coverage structures, wordings and question sets; **code decides limits, deductibles and rating factors from actuarial tables**; eligibility rules are model-drafted, code-validated, human-approved; regulatory wording compliance stays human; config emission is a deterministic transform of an approved spec.

**Output.** A structured product definition ready for a product-configuration platform, with every AI-generated element flagged for review and every rate traceable to a table.

**The honesty that sells it.** Most of a nine-month product launch is approvals, regulatory review, configuration and testing — not authoring. Name what AI compresses and what it does not. Over-claiming here loses product directors immediately.

---

## Framework 10 — AI-Native Insurance 2030

**Purpose.** Your forward-looking POV — the instrument that makes you a strategic advisor rather than a delivery consultant.

**The five themes.** Continuous underwriting · preventive insurance · AI-native products · digital twins and spatial AI · climate × AI. Plus embedded insurance 2.0 and agentic commerce.

**The rule that makes it a POV rather than a trend list.** **Take a position on each, including at least one you believe is over-hyped, with reasoning.** A document that is enthusiastic about everything is a brochure.

**The two structural arguments to carry through it:**

1. **Search friction.** Much of distribution economics rests on it. Agents remove it. Follow that through to margin.
2. **Prevention accounting.** If the insurer prevents losses, how is a loss that never happened measured, priced and booked? Whoever answers this well defines the preventive-insurance business model.

**Output.** A published POV plus a client-workshop format for testing which themes matter to a specific firm.

---

## Framework 12 — The AI Strategist Canvas

**Purpose.** Turn a CXO's AI problem statement into a one-page recommendation that can be defended — the page you build in the first hour with a client.

**Structure — twelve boxes, filled in this order:** business problem · who owns it and who is hurt · AI or automation? ([guide §46.3](../insurance-ai-learning-guide/46-choosing-the-pattern.md#463-the-ai-or-automation-test--and-why-the-two-gates-people-skip-come-first)) · pattern ([§46.4](../insurance-ai-learning-guide/46-choosing-the-pattern.md#464-the-pattern-catalogue)) · autonomy rung and maximum damage ([§46.6.1](../insurance-ai-learning-guide/46-choosing-the-pattern.md#4661-the-question-that-sets-the-rung-what-is-the-maximum-damage-if-this-is-wrong)) · data and standards ([§47](../insurance-ai-learning-guide/47-the-insurance-data-model.md), [§48](../insurance-ai-learning-guide/48-ontology-knowledge-graphs-and-data-standards.md)) · build / buy / partner ([§13.5.5](../insurance-ai-learning-guide/13-core-modernisation-platform-strategy.md#1355-build-buy-or-partner--nine-criteria-and-a-three-option-worked-case)) · evaluation scorecard ([§04 4.6.2](../insurance-ai-learning-guide/04-ai-evaluation-quality-assurance.md#462-the-ten-layer-evaluation-map-and-the-standard-poc-scorecard)) · risk tier and regulation ([§36.5.1](../insurance-ai-learning-guide/36-model-risk-management.md#3651-a-nine-dimension-risk-matrix--scoring-a-use-case-before-tiering-it)) · economics ([§10.3.2](../insurance-ai-learning-guide/10-ai-economics-value-realisation.md#1032-value-per-ai-assisted-transaction--the-unit-that-survives-a-change-of-model)) · people and operating model · the first ninety days and the kill criterion.

**The rule.** No box may say "TBD". A box that cannot be filled is the finding — it names the question the client must answer before the work starts.

**Output.** One page, a ranked three-option recommendation, and the list of boxes that were filled with an assumption rather than evidence.

**How to run it (90 minutes).** Fifteen minutes on the first six boxes with the sponsor; the remaining boxes with the people who own them.

---

## Framework 13 — The Agent Design Canvas

**Purpose.** Specify an agent so that its powers, not its prompt, are what gets reviewed.

**Structure — ten fields:** goal (one sentence, measurable) · planner (who decides the next step — model, rules, or both) · tools (each classed READ / WRITE / TRANSACT) · context (what it may see, per [§17](../insurance-ai-learning-guide/17-ai-product-craft-what-changed.md)) · memory (what persists, for how long, how erased) · policy (the limits it cannot cross, enforced in code) · human (where a named person approves, at what rung) · observability (traces, what is logged) · evaluation (trajectory and outcome measures, [§22](../insurance-ai-learning-guide/22-agentic-ai-product-management.md)) · fallback (what happens when it fails, and who is told).

**The differentiator.** The *policy* and *tools* fields are the Deterministic Boundary written down: an agent may choose its path, never its powers.

**Output.** A one-page specification that a validator can review without reading the prompt.

---

## Maturity crosswalk — two ladders, one reading

Many clients arrive with a five-level capability ladder (ad hoc → repeatable → defined → managed → optimising). [Framework 3](#framework-3--ai-maturity-model) is defined by artefacts you can ask to see. Use both: the client's ladder to start the conversation, Framework 3's evidence to settle it.

| Capability ladder | Framework 3 level | The artefact that proves it |
|---|---|---|
| 1 Ad hoc | Experimenting | A list of pilots; no inventory |
| 2 Repeatable | Piloting | A gold set and a named owner for at least one use case |
| 3 Defined | Scaling | An inventory, a tiering rule and a release gate in use |
| 4 Managed | AI-enabled | Monitoring read by the second line; a use case retired or killed on evidence |
| 5 Optimising | AI-native | Portfolio economics per transaction; capacity-release decisions taken deliberately |

---

## Building sequence

Weeks 4, 7, 10, 11, 12, 14, 15, 18, 20, 22 — one framework each, in program order. By Week 24 all ten exist and [Portfolio 5](./portfolio.md#portfolio-5--insurance-ai-transformation-strategy) exercises every one.

**If time runs short, build Frameworks 1 and 8 and nothing else.** They are the two the market does not have.

**← [Program home](./README.md)**
