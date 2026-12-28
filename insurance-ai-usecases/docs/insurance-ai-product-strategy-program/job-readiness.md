# Job-Readiness Assessment

**The ten questions. Answered cold, recorded, three ranked options each.**

Run this in [Week 26](./phase-7-consolidation-gtm.md#week-26--job-readiness-assessment). Re-run it every quarter afterwards — it decays.

---

## The rules

1. **No notes, no preparation.** The point is what you can do in a room.
2. **Record yourself.** You will overrate answers you do not watch back. Everyone does.
3. **Three ranked options with trade-offs, every time.** Carried over from the existing library's Three-Solutions rule. A single answer scores 3/5 at best regardless of quality.
4. **Under four minutes each.** Executives do not grant longer.
5. **Score honestly against the rubric below**, then re-run only the failures.

## The rubric

| Score | Standard |
|---:|---|
| **5** | Three options, ranked, trade-offs explicit, a number attached, a specific insurance example, and a clear recommendation with its risk named |
| **4** | Three options with trade-offs and a recommendation; thin on numbers or examples |
| **3** | A good single answer; alternatives gestured at rather than developed |
| **2** | Generic AI commentary that would apply to any industry |
| **1** | Jargon without structure |

**Pass mark: ≥4 average across all ten, with no individual score below 3.** Questions 1, 5, 6 and 10 are the ones that most often decide an interview or a pitch — treat a 3 on any of those as a fail.

---

## The ten questions

### 1 · Strategy — *"Where should we invest in AI?"*

**Tests:** Domain 3. **The answer that scores 5:** refuses to answer with a use-case list. Asks for the constraint first, then runs the [Allocation Model](./frameworks.md#framework-1--the-insurance-ai-allocation-model) — value and feasibility as eligibility filters, then boundary drawability, blast radius, reversibility and time-to-verifiable-value as the allocation axes. **Names things you would not build.**

**The trap:** listing twenty use cases. That is a vendor answer, and it is the most common failure on this question.

---

### 2 · Product — *"How would you design an AI underwriting product?"*

**Tests:** Domain 2. **A 5 walks the journey** — receive → read → extract → assess → check appetite → price → refer → quote — marks propose vs. decide at each step, then specifies the MVP with acceptance criteria in the probabilistic form: **threshold + citation + defined below-threshold behaviour**. Grounded in UC4 as a worked example.

---

### 3 · Technology — *"Why RAG rather than fine-tuning?"*

**Tests:** Domain 1. **A 5 reframes:** they solve different problems — RAG supplies knowledge, fine-tuning shapes behaviour and format — and the insurance-decisive factor is usually **citation and auditability**, not accuracy. You cannot cite a fine-tune. Then gives the three-option answer: RAG, fine-tuning, or both, with cost and change-frequency trade-offs.

**Bonus:** note that as context windows grow the retrieval-for-fit argument weakens but the retrieval-for-citation argument does not.

---

### 4 · Agents — *"When should an insurer deploy an AI agent?"*

**Tests:** Domains 1 and 9. **A 5 uses the [decision tree](./phase-1-foundation-articulation.md#week-2--the-deterministic-boundary-written-down)** and lands the key line: **agentic is a claim you earn by being able to detect and reverse failure — not a default architecture.** Places the answer on the [autonomy ladder](./phase-6-frontier-agentic-ai-risk.md#week-19--agentic-insurance) and segments by process rather than answering globally.

---

### 5 · Transformation — *"How do we scale five pilots into an enterprise capability?"*

**Tests:** Domain 5. **A 5 diagnoses before prescribing.** Pilots stall for four reasons — no owner for use case two, no platform reuse, no governance path to production, or no measured value from the first — and the fix depends on which. Then the operating-model archetype with its failure mode and transition trigger named.

**The trap:** answering "build a CoE." Reorganisation is the reflexive answer and frequently wrong when the real constraint is decision rights or data access.

---

### 6 · Economics — *"What's the ROI?"*

**Tests:** Domain 7. **A 5 gets the capacity-vs-cost distinction in early:** freed underwriter time is not money unless headcount falls or new business is written, and that is a management decision, not a technology outcome. Presents both paths. Includes the full cost side — inference at production volume, data remediation, change management, governance, drift response. Gives ROI, payback and TCO with sensitivity, and labels assumptions as assumptions.

**The trap:** a confident single number. It signals you have never had one audited.

---

### 7 · Governance — *"How do we make this compliant and auditable?"*

**Tests:** Domain 8. **A 5 reframes governance as a design input**, not a launch gate — human-review gates, citation, audit trail and override logs as product features. Maps to the EU AI Act risk tier, the NAIC bulletin expectation of an AI systems programme proportionate to risk, and Consumer Duty outcomes. **Then proves oversight is real using the override rate** — a gate nobody uses is not oversight.

---

### 8 · Insurance — *"How will AI change underwriting?"*

**Tests:** Domain 4. **A 5 separates the generations** — current (submission ingestion, summarisation, appetite checking, copilots) from next (autonomous triage, AI risk engineer, continuous underwriting, dynamic monitoring) — and takes a position on the timeline for each. Ends on the structural point: the underwriter's job shifts from information assembly to judgment on exceptions, which changes hiring, training and span of control.

---

### 9 · Future — *"What happens when AI agents become insurance customers?"*

**Tests:** Domain 9. Few candidates have any answer. **A 5 covers:** agent identity, authority and mandate · disclosure and fair presentation when the disclosing party is a model · liability when two agents transact badly · and the structural argument — **much of distribution economics rests on search friction, and agents remove it.** Then the second-order consequence for comparison sites, brokers and carrier margin.

---

### 10 · Executive — *"If you were our Chief Strategy Officer, what would your 3-year AI strategy be?"*

**Tests:** everything. This is the question the whole program exists to answer.

**A 5 delivers, in under four minutes:**

1. **Diagnosis before prescription** — what would you need to know, and what would you assume in the meantime
2. **The portfolio** — build now / build when a precondition clears / **do not build**, with the kills named
3. **The operating model** and the transition trigger
4. **The horizons** — foundation, scale, transformation — with a decision point in each
5. **The number** — with its assumptions flagged
6. **The two-sided risk view** — the firm as an AI *user* and as an AI *underwriter*. Almost nobody includes the second, and it is what turns a good answer into a memorable one.
7. **One recommendation they will not want to hear**

**The trap:** starting with technology. Start with the business problem and the constraint.

---

## Scoring sheet

| # | Question | Score /5 | Date | Notes |
|---|---|---|---|---|
| 1 | Where should we invest? | | | |
| 2 | Design an AI underwriting product | | | |
| 3 | RAG vs fine-tuning | | | |
| 4 | When to deploy an agent | | | |
| 5 | Scaling five pilots | | | |
| 6 | What's the ROI? | | | |
| 7 | Compliant and auditable | | | |
| 8 | AI and underwriting | | | |
| 9 | Agents as customers | | | |
| 10 | Three-year AI strategy | | | |
| | **Average** | | | |

---

## The five hostile objections

Separate from the ten questions, and arguably harder. Drill these until comfortable — full treatment in the [strategy analysis](../ai-product-strategy-consultant-strategy.md#9-brainstorm-bank).

1. *"We tried GenAI in claims. Accuracy was 80%. Useless."* → the boundary was drawn wrong; 80% is fine for proposal, fatal for decision.
2. *"Our data isn't ready."* → readiness is a property of a use case, not an enterprise. Some use cases *produce* data quality — UC5 is the proof.
3. *"How is this different from what our core vendor already sells?"* → platform vs. product vs. decision boundary.
4. *"The regulator will block it."* → three mitigations, always, with the human gate first.
5. *"Prove the value."* → pre-agreed baseline, attribution method, and a value-realisation review scheduled before the build starts. **This is the one you win outright.**

And the hardest, from [Week 7](./phase-2-ai-product-management-strategy.md#week-7--the-allocation-model-the-highest-value-week-in-the-program): *"You've just told the Board my flagship initiative shouldn't be built. On what authority?"* — repeat until comfortable, because it is the actual job.

**← [Program home](./README.md)**
