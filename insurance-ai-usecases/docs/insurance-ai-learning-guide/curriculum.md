# The Curriculum — Eighteen Phases, Two Paces, One Map

**The paced version of the guide · Companion to the [README](./README.md) · Built from the 18-phase curriculum in the second roadmap, scheduled against the 52 sections**

> **The guide has 65 sections and about 317,000 words. Nobody should read that front to back.** This page says *in what order*, *at what pace*, and *what you must have produced* before moving on. It is one map with two paces: an **18-month track** (about 9 hours a week) and a **28-week intensive track** (about 18 hours a week). **The sections, exercises and outputs are identical; only the calendar changes.**
>
> **The rule it enforces:** every section is scheduled **exactly once**, every exercise is scheduled **exactly once**, and each phase's reading load fits inside its learning budget. `python3 check-guide.py` fails if any of that stops being true.

---

## 0. Start here — and how to keep going

**You do not need to read anything else first.** Do these five things, in this order; they take about an hour.

1. **Pick your track.** Evenings and weekends, alongside a job: **Track A, 18 months, ~9 hours a week** (the default). A sabbatical or a dedicated quarter: **Track B, 28 weeks, ~18 hours a week**. The map below is the same for both.
2. **Open the tracker.** The [published page](https://claude.ai/artifact/CMfxL9UQztMqeJ1jba38tA) ticks off every exit-checklist item and saves your progress in your browser; in a clone, the same checklists are the `- [ ]` lines at the end of each section. Progress is per-browser, so write the log below as well.
3. **Copy the log** (next section) into a note you will open every session.
4. **Read two pages:** the [§41](./41-operating-rhythm-and-sustainability.md) banner and "what this is" in the [README](./README.md). The rest of [§41](./41-operating-rhythm-and-sustainability.md) waits until P16, but its rule — *pace is not a late-stage topic* — applies from day one.
5. **Book your four weekly blocks** (learn · build · explain · reflect, §1). A plan with no calendar slots is a wish.

### The first five weeks, day by day (Phase P1 — AI fundamentals, Track A)

*Hours are for Track A (≈9 h/week). On Track B, run each week in about three days. Everything named is a section or exercise in this guide.*

| Week | Learn (≈2.7 h) | Build (≈3.6 h) | Explain (≈1.8 h) | Reflect (≈0.9 h) |
|---|---|---|---|---|
| **1** | [§28](./28-how-the-model-works.md) first half — how a model produces text, and why that makes it unreliable in specific ways | Start the **AI cheat sheet** (one page: what a model does, what it cannot do, five failure modes). Do your first **product teardown** ([Ex 12](./43-the-practice-set.md#432-the-exercise-map), 60 min) | Say the Deterministic Boundary — *what may the model propose here, and what may only code decide?* — to one person, in two minutes | First log entry. Which part of [§28](./28-how-the-model-works.md) would you not yet explain? |
| **2** | [§28](./28-how-the-model-works.md) second half; the [§28](./28-how-the-model-works.md) defense drills | Cheat sheet v1: add the model-family table from [§35](./35-model-families.md) | Explain "why not just use ChatGPT" in the words of [§44](./44-the-cxo-faq.md) | Which drill did you answer worst? Re-answer it tomorrow |
| **3** | [§35](./35-model-families.md) — the model families and what each is for | Cheat sheet v2: for each family, one insurance example and one thing it cannot do | Teach the "propensity is not uplift" point ([§35](./35-model-families.md)) to someone in marketing | Log; tick the [§28](./28-how-the-model-works.md) checklist at the level you can honestly defend |
| **4** | [§17](./17-ai-product-craft-what-changed.md) — context, memory and what changed | Write your first **Boundary paragraph** for a real claims or underwriting step you know | Read it aloud to a colleague; ask them where they would push back | What did they push back on? Add it to the log |
| **5** | [§16](./16-reference-sections.md) — the routing layer (16.1–16.3), then security and fairness (16.4–16.5) | **Close P1:** finish the cheat sheet; tick the checklists for §28, §35, §17; one more teardown | Present the cheat sheet in five minutes | Phase review (below) |

### Closing any phase — the same five questions

1. **Is the phase output a real file?** (the table's *Output* column) — not "I understand it".
2. **Did you score the phase's exercise against its rubric**, and re-do the lowest row only?
3. **Did you tick the exit checklists honestly?** An item you could not do in front of someone stays unticked.
4. **Which defense drill did you answer worst**, and have you answered it again out loud?
5. **Can you say the phase's one new sentence** — the thing you can now say that you could not before — to a stranger?

If three of five are *yes*, move on. If fewer, spend one more week on the weakest answer, not on re-reading.

### Weeks 6 onward

Each later phase follows the same shape, set by its row in the table: **the first third** reading the sections in the order listed; **the middle** the exercise and the output; **the last week** the closing questions and the defense drills. The *Words* column tells you how heavy the reading is; the *Output* column is the thing to build.

### When you fall behind (you will)

- **A week missed:** do nothing special. Slide the calendar by a week.
- **A month missed:** do the **ten-minute restart** — open the log, read the last entry, say the Deterministic Boundary aloud, re-answer the drill you logged as worst, then do one learn block. Do not re-read the phase.
- **Three months missed:** read the [§44](./44-the-cxo-faq.md) questions for the last phase you finished, answer five aloud, and start the next phase from its first week. The guide is built to be re-entered at any phase; its sections do not depend on your having read the previous one in order.
- **You want to skip:** the order is by dependency; skipping P3 (data) before P6 (agents) is the most costly. Skip P17–P18 first.

### The log — copy this

| Date | Phase · week | Hours | What I built | Drill I answered worst | One sentence I can now say | Next session |
|---|---|---:|---|---|---|---|
| | | | | | | |

> **Keep the log in the same place as your tracker.** The tracker says *what* you can do; the log says *what you did and what you will do next* — which is what makes re-entry take ten minutes.

---

## 1. The weekly model

| Block | Share | At 9 h / week | At 18 h / week | What it is |
|---|---:|---:|---:|---|
| **Learn** | 30% | 2.7 h | 5.4 h | The phase's sections — only what the week needs |
| **Build** | 40% | 3.6 h | 7.2 h | The exercise, the UC workbench, the phase output |
| **Explain** | 20% | 1.8 h | 3.6 h | Say it to someone who will push back; write the one-paragraph version |
| **Reflect** | 10% | 0.9 h | 1.8 h | What did I get wrong? Which drill did I answer worst? |

**Why build outweighs learn.** The guide's own stopping conditions are calibrated to *"can decide and defend"*, not *"can recite"*. The 40% is what turns reading into the second thing. **Reading budget used for the checker: 5,000 words per hour** — deliberate reading with notes, not skimming. It is an assumption (grade D); change `RATE` in `check-guide.py` if yours differs.

> **The existing 28-week programme is a different instrument.** [`insurance-ai-product-strategy-program`](../insurance-ai-product-strategy-program/README.md) runs at 9.5 h/week and produces consulting assets (ten frameworks, five portfolio cases). It is the *build* track; this page is the *reading and practice* track. Where they overlap, [section 5](#5-how-this-meets-the-28-week-programme) says which programme phase each curriculum phase feeds.

---

## 2. The eighteen phases

*Columns: **A** = weeks on the 18-month track · **B** = weeks on the 28-week intensive track · **Words** = the reading load of the phase's sections · **Output** = what must exist before the phase is closed · **Repo** = the use-case workbench you read, run or extend.*

| Phase | Focus | A | B | Sections | Exercises | Words | Output | Repo |
|---|---|---:|---:|---|---|---:|---|---|
| **P1** | AI fundamentals | 5 | 2 | [§28](./28-how-the-model-works.md) [§35](./35-model-families.md) [§17](./17-ai-product-craft-what-changed.md) [§16](./16-reference-sections.md) [§58](./58-the-8-skill-ai-pm-stack.md) [§59](./59-ai-ux-and-model-intuition.md) | [Ex 12](./43-the-practice-set.md#432-the-exercise-map) | 29,732 | AI cheat sheet; first teardown (then monthly) | Boundary POV paragraph |
| **P2** | Insurance AI use cases | 6 | 2 | [§01](./01-insurance-economics.md) [§21](./21-life-health-economics.md) [§05](./05-process-decision-intelligence.md) [§46](./46-choosing-the-pattern.md) [§52](./52-the-use-case-atlas.md) [§53](./53-reinsurance-and-ai.md) [§43](./43-the-practice-set.md) | [Ex 1](./43-the-practice-set.md#432-the-exercise-map) | 40,023 | Your own use-case library (the [atlas](./52-the-use-case-atlas.md) holds 40 starter rows; the target is 100) | Scored portfolio and kill list |
| **P3** | Insurance data models | 5 | 2 | [§47](./47-the-insurance-data-model.md) [§48](./48-ontology-knowledge-graphs-and-data-standards.md) [§23](./23-data-product-management.md) [§37](./37-ai-ready-data-pipelines.md) | [Ex 15](./43-the-practice-set.md#432-the-exercise-map) | 17,392 | Insurance AI data model for one line, with the standard mapped at the boundary | UC5 canonical mapping |
| **P4** | GenAI and RAG | 5 | 1 | [§24](./24-rag-retrieval-product-design.md) [§33](./33-document-and-multimodal-ai.md) [§34](./34-conversational-voice-cx-ai.md) | [Ex 16](./43-the-practice-set.md#432-the-exercise-map) | 12,486 | Underwriter Copilot (reading the UC4 workbench) | UC4 / UC2 |
| **P5** | ML and predictive AI | 3 | 1 | [§25](./25-the-ml-layer-under-the-product.md) | — | 3,616 | Risk / fraud model case (reading the UC3 workbench) | UC3 |
| **P6** | Agentic AI | 6 | 2 | [§22](./22-agentic-ai-product-management.md) [§29](./29-tools-mcp-integration-layer.md) [§27](./27-end-to-end-agentic-claims.md) [§50](./50-specialty-submission-to-quote-end-to-end.md) [§54](./54-reinsurance-end-to-end.md) | [Ex 3](./43-the-practice-set.md#432-the-exercise-map) [Ex 14](./43-the-practice-set.md#432-the-exercise-map) [Ex 19](./43-the-practice-set.md#432-the-exercise-map) | 28,374 | Submission-to-Quote agent specification (UC4 + UC5) | UC4 + UC5 |
| **P7** | AI product management | 6 | 2 | [§06](./06-ai-product-management.md) [§02](./02-ai-product-strategy.md) [§18](./18-ai-product-process-documentation.md) [§30](./30-the-pm-build-stack.md) [§45](./45-the-end-to-end-build-pipeline.md) [§60](./60-ai-prototyping-cost-and-reliability.md) [§64](./64-requirements-gathering-phase-by-phase.md) [§65](./65-practitioner-field-lessons.md) | [Ex 8](./43-the-practice-set.md#432-the-exercise-map) [Ex 11](./43-the-practice-set.md#432-the-exercise-map) | 35,996 | Three AI PRDs | UC1 (claims) PRD |
| **P8** | Evaluation | 5 | 2 | [§04](./04-ai-evaluation-quality-assurance.md) [§42](./42-the-data-flywheel.md) | [Ex 4](./43-the-practice-set.md#432-the-exercise-map) [Ex 5](./43-the-practice-set.md#432-the-exercise-map) [Ex 6](./43-the-practice-set.md#432-the-exercise-map) [Ex 9](./43-the-practice-set.md#432-the-exercise-map) | 14,104 | Insurance AI evaluation framework and a POC scorecard | The `/eval` layer |
| **P9** | Guardrails and responsible AI | 4 | 1 | [§20](./20-tooling-and-the-steps-that-run-it.md) [§03](./03-trust-adoption-fear-barrier.md) [§14](./14-ai-failure-exit-recovery.md) | — | 15,892 | Responsible-AI framework and a guardrail-layer map | UC4 guardrails |
| **P10** | Architecture | 3 | 1 | [§38](./38-reference-technology-architecture.md) [§40](./40-enterprise-deployment-constraints.md) | — | 7,061 | Reference architecture | — |
| **P11** | AI economics | 3 | 1 | [§10](./10-ai-economics-value-realisation.md) | [Ex 2](./43-the-practice-set.md#432-the-exercise-map) | 5,090 | ROI framework with value per AI-assisted transaction | — |
| **P12** | Regulation | 4 | 2 | [§19](./19-regulatory-requirements-by-region.md) [§26](./26-regulatory-requirements-apac.md) | [Ex 13](./43-the-practice-set.md#432-the-exercise-map) [Ex 18](./43-the-practice-set.md#432-the-exercise-map) [Ex 20](./43-the-practice-set.md#432-the-exercise-map) | 13,750 | Global insurance-AI regulatory map | — |
| **P13** | Build, buy, partner | 4 | 1 | [§13](./13-core-modernisation-platform-strategy.md) [§51](./51-insurance-specific-models-build-adapt-or-buy.md) [§32](./32-generalization-field-to-product.md) | [Ex 7](./43-the-practice-set.md#432-the-exercise-map) [Ex 17](./43-the-practice-set.md#432-the-exercise-map) | 13,597 | AI sourcing framework (nine criteria) | — |
| **P14** | Transformation | 3 | 1 | [§09](./09-ai-transformation.md) [§55](./55-process-atlas-prospect-to-policy.md) [§56](./56-process-atlas-loss-to-ledger.md) [§61](./61-lines-of-business-personal-lines.md) [§62](./62-lines-of-business-commercial-and-specialty.md) [§63](./63-lines-of-business-life-health-and-benefits.md) | — | 26,009 | Enterprise AI roadmap, with the line-of-business heat map ([§61.1.3](./61-lines-of-business-personal-lines.md#6113-the-heat-map--where-ai-value-concentrates-line-by-line)) filled in for one insurer | — |
| **P15** | Real implementations | 5 | 2 | [§49](./49-what-insurers-have-actually-deployed.md) | — | 6,060 | Case-study library (the guide holds sixteen §49 sections of evidence; the target is 25 cases built by you) | — |
| **P16** | AI operating model | 3 | 1 | [§36](./36-model-risk-management.md) [§41](./41-operating-rhythm-and-sustainability.md) [§57](./57-best-practice-simple-to-advanced.md) | — | 12,934 | AI CoE and governance model, with an AI Control Tower field list | Control Tower fields |
| **P17** | Thought leadership | 4 | 2 | [§07](./07-second-order-effects.md) [§08](./08-frontier-future-agenda.md) [§11](./11-ai-evolution-anticipation.md) [§15](./15-lead-strategist-craft.md) | — | 15,794 | Ten POVs ([outlines](./pov-outlines.md)) | — |
| **P18** | Evangelism | 4 | 2 | [§12](./12-consulting-gtm-executive-craft.md) [§31](./31-the-engagement-scoping-to-exit.md) [§44](./44-the-cxo-faq.md) [§39](./39-emerging-tech-and-sustainability.md) | [Ex 10](./43-the-practice-set.md#432-the-exercise-map) | 17,753 | Executive AI workshop toolkit and the Executive Playbook | — |
| | **Total** | **78** | **28** | **60 sections** | **20 exercises** | **296,898** | | |

**Reading the table.**

- **Phases are ordered by dependency, not by importance.** Data (P3) precedes agents (P6) because an agent without a data model is a prompt with a payment authority. Evaluation (P8) comes after you have built three things worth evaluating.
- **P2 carries §43, the practice set**, because you read its rules on day one even though its exercises are scheduled where they belong.
- **Exercise 12 starts in P1 and repeats monthly** — the teardown is a habit; the schedule counts its first run.
- **§61–63 (lines of business) sit in P14** because they are process flows, drawn on the §55–56 atlas. While building your P2 use-case library, read the heat map in [§61.1.3](./61-lines-of-business-personal-lines.md#6113-the-heat-map--where-ai-value-concentrates-line-by-line) first, and tag each use case with its line.
- **§41 (operating rhythm) sits in P16** only because that is where you run a team; read its first two pages in week 1. Pace is not a late-stage topic.

---

## 3. Learning-load check

The checker computes, for each phase and each track, **reading hours = words ÷ 5,000** and compares it with **learning budget = weeks × weekly hours × 30%**. A phase that exceeds its budget on a track is a fault in this page, not in you.

| Track | Weekly hours | Learn hours / week | Total learn budget | Total reading need |
|---|---:|---:|---:|---:|
| **A — 18 months** | 9 | 2.7 | 211 h | 63 h |
| **B — 28 weeks** | 18 | 5.4 | 151 h | 63 h |

**The surplus is deliberate.** Reading is the smaller part of the work; the surplus is the room to re-read the drills you answered worst.

---

## 4. The first ninety days

*For readers who want a quarter, not a curriculum. It covers P1, P2 and the start of P3 — about thirteen weeks at 9 hours.*

| By day | You can show | Built from |
|---|---|---|
| **30** | A one-page cheat sheet of how the model works and which family to use; one teardown; your first scored portfolio and kill list; the Deterministic Boundary in your own words, with one worked example | §28 · §35 · §17 · Ex 12 · Ex 1 |
| **60** | A use-case library of 25 rows with a pattern, a lever and a rung for each; the diagnostic card run on three real problem statements; the claim-by-claim reading of two case studies from §49 | §01 · §21 · §05 · §46 · §52 · §49.1–49.3 |
| **90** | A data-model sketch for one line of business with the market standard mapped at the boundary; one fifteen-minute-hypothesis / sixty-minute-recommendation run on a regional case | §47 · §48 · Ex 15 |

**Test at day 90:** hand someone one of the [twelve piloted problem statements](./problem-statements.md) and answer it from the guide alone in fifteen minutes. If you cannot, the gap is in the guide or in you, and the matrix says which.

---

## 5. How this meets the 28-week programme

| Curriculum phases | Programme phase ([map](../insurance-ai-product-strategy-program/README.md#3-the-28-week-schedule)) | Why |
|---|---|---|
| P1, P7 | 1–2 Foundation; AI product management and strategy | Boundary POV, Canvas, PRD, Allocation Model |
| P2, P15 | 3 Opportunity map | Use cases and evidence |
| P9, P14, P16 | 4 Transformation and operating model | Governance, maturity, roadmap |
| P3, P10, P12, P13 | 5 Architecture, data, governance | Data model, reference architecture, regulatory map |
| P4, P5, P6, P8 | 6 The frontier — agentic, AI risk | Agents, evaluation, risk |
| P11, P17, P18 | 7 Consolidation and GTM | Economics, POVs, workshop toolkit |

---

## 6. The twenty-five signature assets

The curriculum's phase outputs add up to a small set of reusable assets. [`asset-index.md`](./asset-index.md) lists all twenty-five, says which already exist in this guide as instruments, and which phase builds the rest.

---

## 7. What the page does not do

- **It does not replace the programme's weekly deliverables.** Those are consulting artefacts; this is the study plan underneath them.
- **It does not set your pace.** The two tracks are the two ends of what was asked for; most people will mix them, and the checker will still hold because the map is the same.
- **It does not schedule the references.** The depth tiers in the [README](./README.md) still decide how long to spend on a section; the hours here are a budget, not a target.

**← [Guide home](./README.md)**
