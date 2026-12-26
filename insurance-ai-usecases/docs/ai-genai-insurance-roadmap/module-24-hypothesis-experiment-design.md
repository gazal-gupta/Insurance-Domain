# Module 24 — Hypothesis Engineering & Experiment Design

**Part VI · Applied Consulting Playbooks · Field reference (return to it every time you design a pilot)**

> **Most AI pilots fail not because the technology doesn't work, but because the success criteria were not defined *before* the test began.** When success criteria are set *after* the test, they're unconsciously chosen to make the technology look good — confirmation bias that produces results which collapse under executive scrutiny. This module is the permanent reference for the scientific method in consulting: how McKinsey's analytics practice, BCG Gamma / BCG X, and Bain's Advanced Analytics group structure their AI proof-of-concept engagements. It deepens the impact-evaluation material in [Module 22](./module-22-program-lifecycle-value-realization.md) into a full hypothesis-and-experiment engineering discipline.
>
> *Adapted and expanded from the ITC Infotech "Consulting-Grade Discovery Module — Part C."*
>
> **The one principle above all:** *a hypothesis is only scientific if it can be proven wrong.* If you can't state the result that would make you say "this is false," it isn't a hypothesis — it's a belief.

---

## Visual overview — from hypothesis to scale (the evidence chain)

```mermaid
flowchart LR
    H["Hypothesis<br/>IF-THEN-BECAUSE + assumption + test"] --> PoC["PoC / Shadow test<br/>50+ cases vs gold standard"]
    PoC -->|"not falsified, accuracy > threshold"| Pilot["Controlled pilot<br/>A/B vs control, adoption > 70%"]
    Pilot -->|"KPI up, no guardrail breach"| Roll["Controlled rollout<br/>KPIs hold + MRM approval"]
    Roll -->|"stable at scale"| Scale["Scale + monitor"]
    PoC -->|weak| RD1["Redesign + re-test"]
    Pilot -->|weak| RD2["Root cause, do not scale"]
```

*Each stage produces evidence that either supports or challenges the next increment of investment. Weak evidence loops back — it never gets waved through.*

---

## Playbook goal

Master the engineering of consulting-grade hypotheses and the design of experiments that can *fail* — so your pilots produce results that survive board scrutiny and regulatory review. Own the 5-part hypothesis, the falsifiability test, the primary/secondary/guardrail hierarchy, the four experiment methods, the 8-element pilot specification, the seven pilot-design errors, the debrief format, and the evidence chain.

---

## C1 — Why hypothesis-first: the scientific method in consulting

The difference between a consulting firm's approach and the common mistake:

| Consulting-firm approach | Common mistake |
|---|---|
| Define what success looks like *before* the test | Build the prototype, then evaluate what it's good at |
| Design the test to be able to produce a **FAIL** | Design the test to demonstrate success |
| Set acceptance thresholds before seeing any data | Set thresholds based on the results you got |
| **Separate the team that builds from the team that evaluates** | Builder evaluates their own work |
| Report all results, including failures | Report successes; minimise failures |
| Use failure to improve, not to hide | Pivot on bad results without acknowledging it |

---

## C2 — Anatomy of a consulting-grade hypothesis (the five parts)

Every word matters. Vague hypotheses produce vague tests and vague conclusions.

| Component | Definition | Question to ask | Example (Cyber UW) |
|---|---|---|---|
| **IF** (intervention) | The specific action/change being tested | What exactly are we implementing? | *If we implement a live threat-intelligence RAG* |
| **THEN** (outcome) | The specific, measurable result | What metric moves? By how much? | *then threat-research time falls from 15 min to <2 min* |
| **BECAUSE** (mechanism) | Why IF causes THEN | What is the causal mechanism? | *because UWs query current data in natural language vs manual search* |
| **ASSUMPTION** (condition) | What must be true for the mechanism to work | What could break the logic? | *threat-intel feeds are current within 24 hrs* |
| **TEST** (validation) | How you'll prove/disprove it | What is the falsifying experiment? | *50-submission shadow test, manual vs RAG research time* |

### The falsifiability self-check
For every hypothesis, complete: **"I will conclude this hypothesis is FALSE if: ___"** — with a *specific number*.
> *Example: "I will conclude H1 is FALSE if the RAG reduces threat-research time by less than 50% (i.e. from 15 min to more than 7.5 min) in the shadow test."*

If you can't fill the blank with a number, the hypothesis isn't testable. Rewrite it.

### Hypothesis quality checklist (all five must pass)

| Check | Good | Bad |
|---|---|---|
| **Specificity** | Threat-research time falls from 15 min to <2 min | Threat research becomes faster |
| **Measurability** | Stopwatch on the same 50 submissions, before vs after | UW survey feedback |
| **Falsifiability** | FALSE if reduction <50% (>7.5 min remaining) | FALSE if underwriters don't like it |
| **Mechanism** | Because NL query replaces manual multi-source search | Because AI is better than manual |
| **Time-bound** | Measurable within a 4-week shadow test | Results will emerge over time |
| **Assumption clear** | Assumes feeds current within 24 hrs | Assumes the technology works |

---

## C3 — The hypothesis hierarchy: primary, secondary, guardrail

Engagements don't test one hypothesis — they test a *structured hierarchy*.

```mermaid
flowchart TD
    PRIM["PRIMARY hypothesis<br/>justifies the whole investment<br/>tied to a KPI the sponsor owns"]
    PRIM --> SEC1["SECONDARY: threat RAG > 95% citation accuracy"]
    PRIM --> SEC2["SECONDARY: controls copilot > 85% inter-rater reliability"]
    PRIM --> SEC3["SECONDARY: adoption > 80% after 2 weeks"]
    PRIM --> SEC4["SECONDARY: latency < 5 sec/query"]
    GUARD["GUARDRAILS (must NOT be breached)"] -.->|monitor| PRIM
    GUARD --> G1["Hallucination < 2%"]
    GUARD --> G2["Zero PII in logs"]
    GUARD --> G3["Warranty omission < 0.5%"]
    GUARD --> G4["UW override < 40%"]
```

- **Primary** — the one that justifies the investment ("is this worth building?"). If it fails, the project stops. Must tie to a KPI the executive sponsor owns. *Example: "If we implement the cyber workbench (threat RAG + controls copilot + warranty enforcer), then UW decision time falls 90→30 min, enabling +35% throughput without added headcount, generating £378k annual labour saving."*
- **Secondary (enabling conditions)** — test whether the components the primary needs actually work. If a secondary fails, decide whether it threatens the primary or can be worked around. (e.g., low citation accuracy → RAG redesign before the primary test; low adoption → UX + change-management intensification.)
- **Guardrails (non-negotiable thresholds)** — conditions that must **not** be violated *regardless* of how well the primary performs. If breached, the project pauses. These protect against introducing risk even as capability is delivered.

| Guardrail | Threshold | Why non-negotiable | If breached |
|---|---|---|---|
| Hallucination rate | <2% of coverage statements unsupported | Unsupported coverage = potential E&O claim | Pause; strengthen grounding; re-evaluate |
| PII / confidential data | Zero policyholder data in model logs | GDPR breach; ICO-reportable | Immediate shutdown; security review; DPO notified |
| Warranty omission post-tool | <0.5%, must not exceed pre-tool rate | Tool must not make compliance *worse* | Pause drafter; review enforcement; audit outputs |
| UW override rate | Investigate if >40% of AI recs overridden | High override = distrust or systematic error | Root-cause before further deployment |

---

## C4 — Experiment design: the four methods (ascending rigor)

Choose by how much control you have, how sensitive the process is, and how fast you need a result. (Deepens [Module 22](./module-22-program-lifecycle-value-realization.md) W138.)

| Method | How it works | When to use | Key weakness |
|---|---|---|---|
| **1 · Shadow mode** (safest) | AI runs in parallel; output stored, *not used*; compared to human retrospectively | High-risk process; building the gold set; establishing baseline AI performance | Doesn't measure adoption/UX/workflow fit; may look good in shadow, underperform live |
| **2 · Before-after (matched)** | Measure 3–4 wks baseline → introduce tool → measure 3–4 wks; compare | No concurrent control possible (small team); stable process | Hawthorne effect, seasonality, learning curve confound results |
| **3 · Concurrent A/B** (most rigorous for ops) | Randomly assign cases to control vs treatment in the *same* period | Enough volume to split (≥50/group); want to eliminate time-based confounders | Team runs both processes → confusion, cross-contamination |
| **4 · Prospective/staged regression** (most sophisticated) | Introduce components one at a time; attribute improvement to each marginal addition | Multi-component system; client needs *component-level* ROI | Slower; team-learning effects accumulate, understating later components |

**Method depth notes (insurance):**
- **Shadow:** min 50 cases, ideally 100–200; run until stable (SD <5% over last 20 cases). *Cyber: UWs assess normally (timed); workbench processes same submission; compare threat-research completeness, controls-gap identification, time.*
- **Before-after mitigations:** run baseline *without telling the team it's a baseline* (or use historical data); ensure comparable case mix; allow a 2-week learning curve before measuring.
- **A/B:** cases **randomly** assigned (not self-selected — selection bias otherwise); min ~50/group to detect a 20% improvement at 80% confidence; compare *distributions* not just means (a tool may help easy cases, not hard ones).
- **Staged regression schedule (cyber):** Wk 1–4 completeness checker → measure follow-up reduction; Wk 5–8 add threat RAG → measure incremental research-time reduction; Wk 9–12 add controls copilot → measure incremental consistency. If any component adds no measurable value, you have evidence to remove it.

---

## C5 — The eight-element pilot specification

Every pilot must be *fully specified before it begins*. Ambiguity is the primary cause of contested results — if you and the client disagree about whether the pilot succeeded, the design was incomplete.

| # | Element | What to define | Cyber example |
|---|---|---|---|
| 1 | **Hypothesis** | The full statement, not a summary | CY-H1: threat-research 15→<2 min via live threat-intel RAG |
| 2 | **Method** | Which of the four; justify | Shadow first, then A/B — live decisions are high-value |
| 3 | **Population** | How many, which types, which team, why | 50 cyber subs (shadow); SME+mid-market; 3 cyber UWs; typical monthly mix |
| 4 | **Duration** | How long, why, minimum meaningful run | 4 weeks shadow — stable across case types, removes novelty effect |
| 5 | **Measurement plan** | Exactly how each KPI is measured, who, what tool | Stopwatch; video (with consent); per-submission log |
| 6 | **Acceptance criteria** | The specific numbers = success, *defined before any data* | SUCCESS: time <2 min AND citation accuracy >95% in 45/50 (90%) |
| 7 | **Risk controls** | Safeguards during the test; who monitors | All AI outputs reviewed by UW before use; nothing shown to broker; daily error check-in |
| 8 | **Decision rule** | Exactly what action follows each result | Both pass → live A/B; one fail → redesign that component; both fail → fundamental rethink |

---

## C6 — The seven most common pilot-design errors

These produce results that can't be trusted, that executives reject, or that don't replicate in production.

| # | Error | The tell | Fix |
|---|---|---|---|
| 1 | **Moving goalposts** | "We aimed for 90%, got 82%, so let's call 80% the threshold" | Write criteria in the spec; sponsor signs *before* the test; changes need written mutual agreement |
| 2 | **Cherry-picking test cases** | Only cases where the tool shines | Random sampling; **include the hardest, most ambiguous cases** — they break systems in production |
| 3 | **Hawthorne effect uncontrolled** | Team improves because they're watched | Run baseline unannounced or use historical data; A/B's control group neutralises it |
| 4 | **Insufficient sample size** | 10-case pilot claiming 90% | Min 50 for any accuracy claim; 100 to publish; 200 for regulatory-grade. Rule: one more error should shift the result <2pp |
| 5 | **Time-based confounders** | Week 1 vs Week 5 with seasonality/team/market changes | Use concurrent A/B; for before-after control case mix + same team; document external changes |
| 6 | **Proxy metrics instead of business metrics** | "94% extraction accuracy" when the KPI is quote TAT | Always measure the *business* KPI directly; make the causal chain explicit (accuracy → less re-keying → less follow-up → faster TAT) |
| 7 | **Ignoring adoption** | Proving it works technically, not that people use it | Measure usage rate, override rate, satisfaction; make adoption an acceptance criterion; <70% adoption = risk requiring intervention before scale |

---

## C7 — Reporting pilot results: the consulting debrief

How you report is as important as what the results say. A debrief is structured, honest about limitations, and clear on the decision — *not a sales pitch.*

| Section | Content | Length | Common mistake |
|---|---|---|---|
| 1 · Hypothesis recap | Restate hypothesis + acceptance criteria *as written before* | 2 sentences | Softening the original criteria |
| 2 · Results | Actual numbers for every metric; no rounding; failures alongside successes | 1 slide/table | Burying failures in an appendix |
| 3 · Pass or fail? | Unambiguous verdict: **PASS / CONDITIONAL PASS / FAIL** | 1 sentence | Vague language ("shows promise") |
| 4 · Why (root cause) | If passed: mechanism confirmed. If failed: why | 3–5 bullets | Guessing root cause without data |
| 5 · Recommendation | Specific next action with conditions | 1 slide | Recommending "proceed" on conditional results |

**The conditional pass** — the most credible result you can report. It states: the primary passed; one or more secondary conditions were not met; specific actions are required before proceeding.
> *"The threat-research RAG passed on time reduction (1.8 min vs 2 min target) but failed on citation accuracy (89% vs 95%). We recommend a targeted prompt redesign and a second 30-case shadow run before live A/B."*

---

## C8 — From hypothesis to scale: the evidence chain

Each test provides evidence that supports or challenges the next stage of investment.

| Stage | Evidence required to proceed | Decision maker | If evidence weak |
|---|---|---|---|
| **PoC → Pilot** | Shadow test accuracy > threshold on 50+ cases; primary not falsified | Technical lead + business owner | Redesign + re-test before pilot budget |
| **Pilot → Rollout** | A/B business-KPI improvement statistically significant; adoption >70%; no guardrail breach | CUO + CTO sponsor | Investigate root cause; don't proceed until resolved |
| **Rollout → Scale** | Pilot results hold at scale; MRM approval; operating model in place | Board Risk Committee + CUO | Extend controlled rollout; no full scale until resolved |
| **Scale → Optimise** | Annual model review; performance vs original validation; monitoring live | Model Risk Management Committee | Re-validate or retire the model |

---

## The closing principle — the honest consultant

> The most powerful thing you can say to a client is: *"The pilot showed us something unexpected. Here is what the data says, here is what it means, and here is our revised recommendation."*

Consulting credibility is not built by always being right. It's built by being **rigorous, transparent, and honest about what the evidence supports.** And remember: **GenAI is not always the answer** — a consultant who concludes "GenAI is not justified here" after a rigorous discovery is more valuable than one who always recommends building.

---

## Practice drill

Take the H1 (submission extractor) or CY-H1 (threat-intel RAG) hypothesis from [Module 23](./module-23-discovery-playbook.md). (1) Rewrite it in full 5-part form; (2) write its falsifiability statement with a number; (3) classify it as primary and write two secondaries + two guardrails; (4) choose an experiment method and justify it; (5) write the full 8-element pilot spec; (6) draft the 5-section debrief you'd give if it returned a *conditional pass.*

## Defense drill

*"The pilot hit 88% accuracy — that's basically our 90% target, let's scale."* Refuse to move the goalpost; explain why 88 vs 90 matters, what a conditional pass would say, whether the sample was large enough for the gap to be real (C6 error 4), and three next actions instead of scaling.

---

## Module 24 exit checklist

- [ ] I can write a falsifiable 5-part hypothesis and state the number that would make it false. **(L4)**
- [ ] I structure hypotheses into primary / secondary / guardrail. **(L4)**
- [ ] I can choose among shadow / before-after / A-B / staged-regression and justify it. **(L4)**
- [ ] I write a full 8-element pilot spec *before* the build. **(L4)**
- [ ] I can spot and prevent all seven pilot-design errors. **(L4)**
- [ ] I can deliver an honest debrief incl. a conditional pass, and drive the evidence chain. **(L4)**

→ Next: **[Module 25 — Insurance GenAI Solution Architecture & Build Playbook](./module-25-solution-architecture-build-playbook.md)**
