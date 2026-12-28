# Module 22 — The AI/GenAI Program Lifecycle: Discovery → Delivery → Value Realization

**Part V · Program Leadership · Weeks 133–140 (the "how to actually run it" capstone discipline)**

> **Everything in Modules 1–21 is capability. This module is the *operating discipline* that turns capability into governed, funded, measured, value-realizing programs — the way real insurers actually plan, gate, deliver, and evaluate AI.** You asked whether insurers evaluate AI on revenue model, costing, ROI, impact, and business outcomes. They do — rigorously, and increasingly through **stage-gated business cases, benefits-realization functions, controlled impact evaluation, and outcome-based commercial models.** The advisor who can run a program from a fuzzy ambition through discovery, a defensible business case, disciplined delivery, and *proven* value realization — not projected, *proven* — is the one insurers trust with real budget. This module makes you that person.
>
> **The single hardest, most-valued skill here:** proving that *the AI* caused the business outcome — not seasonality, not a parallel initiative, not wishful attribution. That is measurement science, and almost nobody does it well. You will.

---

## Visual overview

```mermaid
flowchart LR
    A["1 · Discover<br/>opportunity + feasibility"] --> G1{"Gate 1<br/>worth exploring?"}
    G1 -->|yes| B["2 · Plan<br/>outcome def + business case"]
    G1 -->|no| X["Stop / park"]
    B --> G2{"Gate 2<br/>fund a pilot?"}
    G2 -->|yes| C["3 · Deliver<br/>build → pilot"]
    G2 -->|no| X
    C --> G3{"Gate 3<br/>scale?"}
    G3 -->|yes| D["4 · Adopt & Scale<br/>change + rollout"]
    G3 -->|kill| X
    D --> E["5 · Evaluate<br/>impact vs baseline"]
    E --> F["6 · Realize<br/>track + book benefits"]
    F -->|feed portfolio| A
    E -->|no impact| X
```

---

## Module goal

Master the end-to-end AI/GenAI program lifecycle as an operating discipline: opportunity discovery, outcome definition and the stage-gated business case, delivery and pilot-to-scale, adoption and benefits enablement, rigorous impact evaluation (the measurement science of causal attribution), and value realization including outcome-based commercial models. Finish able to plan, govern, and *prove the value of* an AI program to an investment committee.

---

## Weekly plan

### Week 133 — The program lifecycle & value-assurance operating model

**Theme:** The governed lifecycle and the stage-gate discipline that separates funded programs from science projects.

**Concepts to master:**
- **The lifecycle:** Discover → Plan → Deliver → Adopt/Scale → Evaluate → Realize (the diagram above), as a *governed, gated* flow — not a linear waterfall but a loop with kill-gates.
- **Stage-gate governance:** decision gates with explicit criteria (feasibility, business case, pilot results, scale readiness) and the discipline to **kill** at any gate — the option-value mindset (a pilot is a cheap option that buys information; Module 7).
- **Value assurance / the PMO+finance role:** who owns the lifecycle, benefits tracking, and investment-committee reporting; the "value assurance office" pattern.
- **Portfolio view:** managing many use cases through the pipeline at once (Modules 7, 11), sequencing quick wins to fund big bets.

**Insurance application:** Map an insurer's actual governance: intake → prioritization → gates → funding → benefits tracking. Place the repo's UC1–UC4 in a portfolio pipeline at different lifecycle stages.

**Consulting lens:** **The stage-gated lifecycle + kill-discipline is the antidote to the pilot graveyard** (Module 11). Executives fund *governed programs with kill-gates*, not open-ended experiments. Bringing this operating model is a core transformation deliverable.

**Defense drill:** *"We have 20 AI initiatives and no idea which are working."* Present the gated lifecycle + value-assurance function + portfolio pipeline, and three ways to impose discipline without killing innovation.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 134 — Discovery & opportunity assessment

**Theme:** The disciplined front end — finding the *right* problem and proving it's worth pursuing before a line of code.

**Concepts to master:**
- **Opportunity identification:** value-chain sweep (Module 9 W58), pain-point mining, the use-case idea bank (Appendix B); starting from *business problem/JTBD*, never the technology (Modules 1, 20).
- **The discovery sprint:** a time-boxed assessment of desirability × feasibility × viability (Module 20) — data readiness (Module 10), technical feasibility, adoption reality, regulatory tier (Module 6), and rough value/cost.
- **The use-case canvas / one-pager:** problem, users, outcome, data, feasibility, value hypothesis, risks — the artifact that goes to Gate 1.
- **Prioritization:** value × feasibility 2×2 (Appendix A), strategic fit, and sequencing.

**Insurance application:** Run a discovery on one opportunity (e.g., subrogation-recovery uplift): frame the problem, assess feasibility/data/adoption, size the value hypothesis, and fill a use-case canvas for Gate 1.

**Consulting lens:** **Most AI failures are baked in at discovery** — wrong problem, no data, no adoption path. Rigorous discovery (and the courage to say "not this one") is where you save clients the most money.

**Defense drill:** *"The CEO wants a GenAI project — just pick something and start."* Show the discovery discipline (problem-first, feasibility, value hypothesis, gate), and three ways skipping it wastes budget.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 135 — Planning, outcome definition & the business case

**Theme:** Turning a validated opportunity into a fundable, outcome-defined, stage-gate business case.

```mermaid
flowchart TD
    NS["North-star business outcome<br/>(e.g. reduce combined ratio 2pts)"] --> L1["Loss-ratio levers"]
    NS --> L2["Expense-ratio levers"]
    L1 --> D1["Fraud detected ↑ (UC3)"]
    L1 --> D2["Leakage / reserving accuracy ↑ (UC1)"]
    L2 --> D3["Claims STP rate ↑ (UC1)"]
    L2 --> D4["Service deflection ↑ (UC2)"]
    D1 --> M["KPIs + baseline + target<br/>per lever"]
    D2 --> M
    D3 --> M
    D4 --> M
    M --> BC["Business case:<br/>value − TCO → NPV / payback"]
```

**Concepts to master:**
- **Outcome definition:** the north-star business outcome (tied to combined ratio), cascaded via a **value tree** (Appendix A) into KPIs with a **baseline** and a **target** — you cannot evaluate impact later without a baseline set *now*.
- **OKRs/KPIs + guardrail metrics:** business, model, product, and guardrail metrics (Module 20); leading vs. lagging indicators.
- **The business case:** value-at-stake (Module 7 W45) vs. full TCO (W44) → NPV/payback/sensitivity (W46); gross vs. net-of-adoption; the honest downside.
- **The stage-gate submission:** the artifact the investment committee approves — scope, outcomes, value, cost, risks, and the pilot's success/kill criteria defined *up front*.

**Insurance application:** Build the value tree + KPI/baseline set + business case for one use case, with the Gate-2 success criteria (what pilot result justifies scaling) defined in advance.

**Consulting lens:** **Defining the outcome, baseline, and success/kill criteria *before* building is the highest-leverage act in the whole lifecycle** — it aligns funding, sets the evaluation bar, and preempts fuzzy attribution later. This is exactly the outcome-based rigor insurers now demand.

**Defense drill:** *"We'll figure out how to measure success once it's live."* Explain why the baseline and success criteria must be set up front (attribution, gate decisions, benefits booking), and three consequences of not doing so.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 136 — Implementation & delivery

**Theme:** From approved business case to a working, governed, pilot-tested system.

**Concepts to master:**
- **Delivery approach:** agile/iterative delivery for AI (Module 20), the offline-eval → shadow → limited → scale path (Module 11), and why AI delivery timelines carry research uncertainty.
- **Governance woven into delivery:** eval gates (Modules 3, 11), risk/EU-AI-Act controls (Module 6), security (Module 18), and human-oversight design (Module 5) as *delivery gates*, not afterthoughts.
- **Program mechanics:** RACI, RAID (risks/assumptions/issues/dependencies) logs, milestone/steering cadence, and dependency management (data, integration, vendors — Modules 10, 19).
- **The pilot:** designed as an *evaluable experiment* (this is where Week 138's measurement design starts — a pilot without a control is hard to evaluate).

**Insurance application:** Design the delivery plan + RACI + gate checklist for one use case, with the pilot structured so its impact can actually be measured (baseline + comparison group).

**Consulting lens:** **Bake governance and measurability into delivery** — the pilot must be designed to *prove* something, not just to demo. A pilot you can't evaluate is a wasted gate.

**Defense drill:** *"Just build the pilot fast and we'll see if people like it."* Argue for governance-in-delivery and an evaluable pilot design (baseline, comparison), and three risks of a demo-only pilot.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 137 — Adoption, change & benefits enablement

**Theme:** Value only exists if people use it — connecting delivery to realized benefit (deepening Module 15).

**Concepts to master:**
- **Adoption as the value bridge:** the S-curve (Module 7), change management (Kotter/ADKAR, "10-20-70" — Module 15), training, incentives, and trust.
- **Benefits enablement:** the often-missed step — a productivity gain only becomes a *financial* benefit if the freed capacity is redeployed or the cost/loss is actually removed. "Soft" savings vs. "hard" booked benefits.
- **Measuring adoption:** usage, task success, and the leading indicators that predict whether the benefit will land.

**Insurance application:** Design the adoption + benefits-enablement plan for one use case: how the productivity/loss-cost gain is *converted* into a booked benefit (redeployment, headcount plan, loss-ratio action), not left as a notional saving.

**Consulting lens:** **The gap between "efficiency gain" and "booked benefit" is where most AI ROI evaporates.** Naming the benefits-enablement action (what the business must *do* to capture the value) is a sophisticated, credibility-building move — and it's what a CFO actually cares about.

**Defense drill:** *"The tool saves 20 minutes per claim — that's our ROI."* Explain why time-saved isn't a booked benefit without a redeployment/removal action, and three ways to convert it into real value.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 138 — Impact evaluation & measurement science

**Theme:** The rigorous, scarce skill — *proving* the AI caused the outcome. This is the intellectual core of the module.

```mermaid
flowchart LR
    subgraph Treatment["Treatment group (uses AI)"]
      T0["Baseline metric"] --> T1["Post metric"]
    end
    subgraph Control["Control group (no AI)"]
      C0["Baseline metric"] --> C1["Post metric"]
    end
    T1 --> DID["Difference-in-differences:<br/>(T1−T0) − (C1−C0)<br/>= AI's causal impact"]
    C1 --> DID
```

**Concepts to master:**
- **The attribution problem:** a metric improving after go-live does *not* prove the AI caused it (seasonality, other initiatives, market shifts). Correlation ≠ causation.
- **Evaluation designs, strongest to weakest:** **randomized controlled trial / A-B**, **champion-challenger** (run AI vs. status quo in parallel), **difference-in-differences** (treatment vs. control, before/after — diagram), staggered/phased rollout as a natural experiment, and (weakest) pre/post with no control.
- **Causal-inference toolkit:** control/comparison groups, matching, regression adjustment, and the caveats of observational evaluation.
- **Practical design:** hold out a control group at rollout (phased rollout *is* your experiment), define the metric/window, guard against contamination, and pre-register the analysis.
- **Beyond the headline metric:** guardrail metrics (fairness, quality, unintended effects), and second-order/behavioral effects.

**Insurance application:** Design the impact-evaluation for one use case (e.g., UC3 fraud): a champion-challenger or difference-in-differences design, the metric/baseline/window, the control group, and the guardrails — so you can *prove* the loss-ratio impact.

**Consulting lens:** **This is the single most credible thing you can bring to a value conversation** — "we measured it against a control and the AI caused an X-point improvement, here's the design." Almost no one does controlled evaluation; being the advisor who insists on it (and designs it) is a genuine differentiator and the honest answer to "how do you *know* it worked?"

**Defense drill (major):** *"Loss ratio improved after we deployed the model — so it's working, right?"* Dismantle the naive attribution (seasonality, confounders, other initiatives), present a controlled evaluation design (champion-challenger / diff-in-diff), and three ways to isolate the AI's true causal impact.

**Time budget:** Concept 4h · Lab 3h · Synthesis 1h · Artifact 1h.

---

### Week 139 — Value realization & outcome-based commercial models

**Theme:** Booking the benefit, tracking it over time, and the commercial models that align everyone to *outcomes*.

```mermaid
flowchart LR
    BC["Business case<br/>(projected value)"] --> BL["Baseline booked"]
    BL --> TR["Benefit tracking<br/>vs. baseline (Wk 138 method)"]
    TR --> RPT["Investment-committee<br/>value report"]
    RPT --> DEC{"On track?"}
    DEC -->|yes| SCALE["Reinvest / scale"]
    DEC -->|no| ACT["Corrective action<br/>or kill"]
    SCALE --> TR
    ACT --> TR
```

**Concepts to master:**
- **Benefits realization office:** baselining, continuous tracking of *realized* vs. projected value, and honest investment-committee reporting (closing the loop the business case opened).
- **Value leakage:** why projected value doesn't fully land (adoption, benefits-enablement, over-optimism) and how to manage the gap.
- **Outcome-based commercial models:** the shift from license/time-and-materials to **outcome-/gain-share pricing** — vendors/SIs paid on delivered results (loss-ratio points, cost-per-claim reduction, STP uplift). The structures, their risks (measurement disputes, gaming, attribution — Week 138 is the referee), and when they align vs. when they backfire.
- **Portfolio-level ROI:** aggregating value across the use-case portfolio and the platform (Modules 7, 11); the compounding return of reuse.

**Insurance application:** Design the value-realization framework for one use case (baseline → track → report → act) and structure an *outcome-based* commercial deal for it, specifying how impact is measured (Week 138) to make the outcome contractible.

**Consulting lens:** **Outcome-based models are where insurers are heading — and they only work if you can measure impact credibly.** Being able to *design the measurement* that makes an outcome-based deal contractible (and dispute-proof) is a rare, high-value capability that ties this whole module together.

**Defense drill:** *"The vendor wants to be paid on outcomes — great, less risk for us."* Explain the measurement/attribution/gaming risks (Week 138), the structures that align vs. backfire, and three conditions that must hold for an outcome-based deal to work.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 140 — Module 22 capstone: the end-to-end program plan + value-realization framework

**Theme:** Integrate the whole lifecycle into a single governed, measurable program and defend it to an investment committee.

**Lab / build (capstone):** For one flagship use case, produce the **complete program lifecycle package**: the gated lifecycle plan, the discovery/use-case canvas, the outcome definition + value tree + KPI/baseline set, the business case (value/TCO/NPV), the delivery + governance plan, the adoption + benefits-enablement plan, the **impact-evaluation design** (controlled, causal), and the **value-realization framework** (incl. an outcome-based commercial option). Ground it in a repo use case.

**Weekly deliverable (MODULE 22 CAPSTONE):** **"AI Program Plan & Value-Realization Framework for [Use Case]"** — the artifact that takes an idea from ambition to *proven* value, with the measurement design that makes the ROI defensible.

**Defense drill (module-level):** Mock investment committee (CFO + CRO + business sponsor + PMO): "what's the outcome and baseline?", "how will you *prove* the AI caused it, not seasonality?", "when do we book the benefit?", "what's the kill-gate?", "would you accept an outcome-based deal on this?" Three-option, evidence-backed, measurement-literate answers. Score with [Appendix D](./appendix-d-defense-drills-and-assessment.md).

**Time budget:** Concept 1h · Capstone lab 6h · Synthesis 2h.

---

## Module 22 exit checklist

- [ ] I can run the gated AI program lifecycle with kill-discipline. **(L4)**
- [ ] I can run a discovery sprint and produce a fundable use-case canvas. **(L3/L4)**
- [ ] I can define outcomes, baselines, and success/kill criteria *before* building. **(L4)**
- [ ] I can convert an efficiency gain into a *booked* benefit (benefits enablement). **(L4)**
- [ ] I can design a controlled impact evaluation that proves causal AI impact. **(L4)**
- [ ] I can build a value-realization framework and structure an outcome-based deal. **(L4)**
- [ ] I built and defended an end-to-end program plan to an investment committee. **(L4)**

---

## Program complete — all five tiers

With Part V, the roadmap spans **capability → strategy → delivery → and now the governed, measured program lifecycle that proves it all worked.** You can plan, discover, build, scale, evaluate, and *prove the value of* AI/GenAI programs — the complete, holistic view of AI in insurance, from first principles to booked ROI.

← Back to **[Roadmap Home](./README.md)**
