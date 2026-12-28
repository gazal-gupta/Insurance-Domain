# Module 20 — AI Product Management for Insurance

**Part IV · Specialist Electives · Weeks 123–127 (elective — take when relevant)**

> **Strategy decides *what* to build; delivery (Module 15) decides *how to sell the engagement*; but somebody has to own the AI product day to day — and that role, AI product management, is where most insurance AI initiatives fall apart.** A model with 82% accuracy is not a product. A pilot that impresses is not a product. The AI PM is the person who turns a capability into something people actually use, that hits a metric, that's maintained and governed over time — bridging business, data science, engineering, risk, and the frontline. Learning this craft makes you effective *inside* delivery, not just at the whiteboard, and it's a role in acute short supply in insurance.
>
> **The defining challenge of AI PM:** you're building a *probabilistic* product on *data you may not have*, whose behavior *changes over time*, in a *regulated* setting. Classic product management doesn't fully transfer — this module covers what's different.

---

## Visual overview — the AI product lifecycle

```mermaid
flowchart LR
    DISC["Discovery<br/>problem + feasibility"] --> PRD["PRD<br/>metrics + guardrails + 'good enough'"] --> BUILD["Build + eval"] --> SHIP["Shadow → limited → scale"] --> LIFE["Monitor + iterate + retire"]
    LIFE -.->|feedback loop| PRD
```

*A model at 82% accuracy is not a product. The AI PM turns a probabilistic capability — on data you may not have, that drifts over time, in a regulated setting — into something people use, that hits a metric.*

## Module goal

Master AI/GenAI product management in an insurance context: discovery and problem-framing, the AI PRD, metrics and success definition, working with data science under uncertainty, shipping and iterating probabilistic products, and lifecycle/adoption management. Finish able to write a defensible AI product spec and run an AI product responsibly.

---

## Weekly plan

### Week 123 — The AI PM role, discovery & problem-framing

**Theme:** What the role is, and the discovery discipline that stops you building the wrong thing.

**Concepts to master:**
- **The AI PM role:** the bridge across business/data-science/engineering/risk/frontline; owning the *outcome*, not the model.
- **Discovery & problem-framing:** starting from the *user job and business problem* (Module 9 JTBD), not the technology; the "AI looking for a problem" anti-pattern; validating that AI is even the right tool (Module 1's "do you even need AI?").
- **Feasibility × desirability × viability** for AI: is the data available/permissible (Module 10)? is the accuracy achievable *enough* for the use case? will people adopt it (Module 15)? does the economics work (Module 7)?
- **Framing the outcome:** defining what "good" looks like before building — the success metric and the acceptable error profile.

**Insurance application:** Run a discovery for one insurance AI product (e.g., an underwriter copilot): the job, the users, the data reality, the feasibility, and whether AI is the right tool.

**Consulting lens:** The AI PM discipline of **"problem first, validate feasibility, define success before building"** is exactly what prevents the failed-pilot graveyard (Module 11). Bring it as a *process* clients can adopt.

**Defense drill:** *"The business wants an 'AI assistant' — build it."* Show how you'd reframe from solution to problem, validate feasibility/data/adoption, and three ways the vague ask could go wrong without discovery.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 124 — Metrics, success definition & the AI PRD

**Theme:** Defining and specifying an AI product — where uncertainty makes it different.

**Concepts to master:**
- **Metrics that matter:** the **north-star** (business outcome, e.g., cost-per-claim), **model metrics** (accuracy/precision/recall — Module 1), **product metrics** (adoption, task success, time saved), and **guardrail metrics** (fairness, error rate on high-stakes cases, cost/latency, escalation rate). The translation from model metric → business metric is the PM's core skill (Module 1's "metric → money").
- **Defining "good enough":** the acceptable error profile per use case (a wrong tone in a draft ≠ a wrong reserve); where the human-review threshold sits (Modules 5, 6).
- **The AI PRD:** the spec — problem, users, success metrics + guardrails, the human-AI interaction design, the data/model approach, the error/uncertainty handling, the governance/risk requirements, and the eval plan (Module 3).
- **Setting expectations:** managing stakeholders through probabilistic, non-deterministic behavior (it won't be 100%, and that's OK if designed for).

**Insurance application:** Write the metrics + success definition for a claims-triage product: north-star, model, product, and guardrail metrics, with the human-review threshold and acceptable error profile.

**Consulting lens:** **Defining success + guardrails up front is the single highest-leverage PM act** — it aligns the business, sets the eval bar, and preempts the "it's not 100% accurate" objection. It's also the artifact risk/compliance need (Module 6).

**Defense drill:** *"The AI needs to be 100% accurate or we can't use it."* Explain the acceptable-error-profile + human-review design, and three ways to ship a valuable product that isn't (and needn't be) perfect.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 125 — Building & shipping: working with data science under uncertainty

**Theme:** The realities of delivering a probabilistic product — experimentation, iteration, and the human-AI interface.

**Concepts to master:**
- **Working with data science:** the difference from engineering delivery — research uncertainty (you may not know if it'll work), data-dependency, iteration over spec-completion; managing timelines you can't fully predict.
- **Experimentation & shipping:** offline eval → shadow mode → limited rollout → scale (Module 11); A/B testing AI features; the feedback loop that improves the model.
- **Human-AI interaction design:** the UX of uncertainty — confidence display, explanation, easy correction/override, graceful failure, and designing *for* the human-in-the-loop (Modules 5, 6). The interface often matters more than the model.
- **The "last 20%" and cost cliff:** why the demo→production gap is mostly product/engineering/integration, not modeling (Modules 7, 11).

**Insurance application:** Design the human-AI interaction + rollout plan for the claims-triage product: how confidence/explanation is shown, how a handler overrides, and the shadow→limited→scale path.

**Consulting lens:** **The human-AI interface and the rollout discipline are where adoption (hence ROI) is won** (Modules 7, 15). Technologists under-invest here; the PM lens is a differentiator you can bring to any engagement.

**Defense drill:** *"The model works in testing — just turn it on for everyone."* Explain the shadow→limited→scale discipline, the interaction-design and feedback requirements, and three risks of a big-bang launch.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 126 — Lifecycle, adoption & responsible product management

**Theme:** An AI product is never "done" — managing it over time, responsibly.

**Concepts to master:**
- **Lifecycle management:** monitoring (drift, quality, fairness, cost — Module 11), retraining/prompt-updating cadence, model-version and provider-change management (Module 18), and deprecation/sunset.
- **Adoption ownership:** the PM owns *usage*, not just launch (Module 15) — training, feedback, iteration, and closing the loop to the business case (Module 7).
- **Responsible product management:** building fairness/transparency/oversight in as product requirements (Module 6), anticipating misuse and second-order effects, and the ethics of the human-AI relationship (automation bias, over-trust).
- **Value realization:** proving the north-star metric moved, not just that the product shipped.

**Insurance application:** Design the lifecycle + adoption + responsible-AI plan for the claims-triage product: monitoring, retraining, adoption ownership, fairness guardrails, and value tracking.

**Consulting lens:** **"Ship, then own it" — the PM as the accountable owner of ongoing value and responsibility.** This closes the loop with the Module 6 governance and Module 7 value-realization threads; the PM is where they become someone's day job.

**Defense drill:** *"We launched the AI product — the project's done."* Explain why AI products need ongoing ownership (drift, model changes, adoption, fairness, value proof), and the three things that decay without it.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 127 — Module 20 capstone: the AI product spec

**Theme:** Write a complete, defensible AI product spec for an insurance product.

**Lab / build (capstone):** Produce a full **AI PRD** for an insurance AI product (e.g., an underwriter copilot or claims-triage assistant): problem/users/discovery, success + guardrail metrics, human-AI interaction design, data/model approach, eval plan, rollout plan, governance/risk requirements, and lifecycle/adoption plan. Ground it in a repo use case.

**Weekly deliverable (MODULE 20 CAPSTONE):** **"AI Product Requirements Document: [Insurance AI Product]"** — a spec an engineering + data-science team could build from and risk could sign off.

**Defense drill (module-level):** Mock product review (business sponsor + data science + risk + a frontline user): "is this the right problem?", "what's success and is it achievable?", "what happens when it's wrong?", "will people use it?", "how is it governed and maintained?" Three-option, evidence-backed. Score with [Appendix D](./appendix-d-defense-drills-and-assessment.md).

**Time budget:** Concept 1h · Capstone lab 6h · Synthesis 2h.

---

## Module 20 exit checklist

- [ ] I can run AI product discovery and validate feasibility/desirability/viability. **(L3/L4)**
- [ ] I can define north-star + model + product + guardrail metrics and "good enough." **(L4)**
- [ ] I can design the human-AI interaction and a shadow→scale rollout. **(L3/L4)**
- [ ] I can manage an AI product's lifecycle, adoption, and responsibility over time. **(L4)**
- [ ] I wrote and defended a full AI PRD for an insurance product. **(L4)**

→ Next: **[Module 21 — Conversational, Voice & Customer-Experience AI](./module-21-conversational-voice-cx-ai.md)**
