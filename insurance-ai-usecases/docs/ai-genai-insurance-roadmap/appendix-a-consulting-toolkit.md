# Appendix A — The Consulting Toolkit

**The frameworks that turn technical knowledge into McKinsey/BCG-grade advice.** Keep this open in a second tab all year. Every module's "Consulting lens" draws on these. Master the *structure* of thinking, not just the content — structured thinking is what clients actually pay for.

---

## 0. The meta-skill: structured problem solving

Consulting is, at its core, **structured problem solving under time pressure, communicated persuasively.** Four habits underpin everything:

1. **Frame before you solve** — define the real question (often not the one asked).
2. **Structure the problem** — break it into MECE parts (issue tree).
3. **Hypothesize, then test** — lead with an answer, then prove/disprove it with evidence.
4. **Communicate answer-first** — Pyramid Principle.

---

## 1. MECE (Mutually Exclusive, Collectively Exhaustive)

Any breakdown should have parts that **don't overlap** (ME) and **cover everything** (CE). It's the quality test for every list, framework, and issue tree you make.

- *Bad:* "AI risks: bias, hallucination, GDPR, discrimination" (bias/discrimination overlap; not exhaustive).
- *Good:* the Module 6 risk taxonomy (accuracy, bias, privacy, security, transparency, accountability, robustness, third-party) — distinct, comprehensive.

**Use it when:** structuring any analysis, deck, or recommendation. If a colleague can add a category you missed, it wasn't CE; if two categories fight over the same item, it wasn't ME.

---

## 2. Issue trees / hypothesis trees

Decompose a big question into sub-questions, recursively, MECE at each level, until each leaf is answerable with analysis.

```
Should [Insurer] invest in a GenAI claims platform?
├─ Is there value? (value tree — §4)
│   ├─ Loss-ratio impact?
│   ├─ Expense-ratio impact?
│   └─ Growth/retention impact?
├─ Can we capture it? (feasibility)
│   ├─ Data readiness? (Module 10)
│   ├─ Tech/build feasibility? (Modules 3–5, 11)
│   └─ Adoption/change? (Module 7)
├─ Is it safe/compliant? (Module 6)
└─ Does it beat alternatives? (build/buy/partner; do-nothing)
```

**Two flavors:** *diagnostic* tree (why is X happening?) and *solution* tree (how do we achieve Y?). Hypothesis trees add a *guessed answer* at each node to test — faster than boiling the ocean.

**Use it when:** scoping any engagement or capstone. This is the skeleton under every module's capstone.

---

## 3. The Pyramid Principle (Minto) — answer-first communication

Structure any communication as: **Governing thought (the answer)** → **3–4 MECE supporting arguments** → **evidence** under each. Lead with the answer; executives are busy.

- **SCQA** to open: **S**ituation (what we agree on) → **C**omplication (what changed/the problem) → **Q**uestion (the implied question) → **A**nswer (your governing thought).
- Each level *answers the "why?" or "how?"* of the level above.
- **One idea per paragraph/slide; the slide title is the message** (not the topic).

**Use it when:** every memo, deck, POV, and — critically — every *verbal defense-drill answer*. "My recommendation is X, for three reasons: A, B, C. On A, the evidence is…" is the reflex to build.

---

## 4. Value-driver trees

Decompose a financial goal into the levers that move it, down to actionable drivers. In insurance, everything ties to the **combined ratio** (loss ratio + expense ratio):

```
Improve Combined Ratio
├─ Reduce Loss Ratio
│   ├─ Better risk selection (UW/pricing accuracy) → Modules 5,7,9
│   ├─ Reduce claims leakage / better reserving → UC1
│   ├─ Detect more fraud → UC3
│   └─ Increase subrogation recovery → UC1 Agent 5
└─ Reduce Expense Ratio
    ├─ Automate underwriting → UC4
    ├─ Straight-through claims → UC1
    ├─ Deflect service to self-serve → UC2
    └─ Improve handler/UW productivity → all UCs
```

**Use it when:** sizing value (Module 7) and locating where AI helps. Always terminate GenAI value at a combined-ratio lever — it's the number the CEO owns.

---

## 5. The 2×2 matrix

Two axes, four quadrants — the consultant's workhorse for prioritization and positioning. Core ones for this program:

- **Value vs. Feasibility** (impact × ease) — use-case prioritization (Modules 7, 9). Do high-value/high-feasibility first ("quick wins"); sequence high-value/low-feasibility ("big bets"); skip low-value.
- **Interpretability vs. Accuracy** (Module 1) — model choice in regulated lines.
- **Frontier maturity vs. Insurance impact** (Module 12) — the future radar.
- **Consequence vs. Reversibility** (Module 5) — autonomy-level decisions.

**Discipline:** axes must be *independent* and *decision-relevant*. A 2×2 is a decision tool, not decoration.

---

## 6. The Three Horizons (McKinsey)

Balance a portfolio across time:

- **Horizon 1 — Run the business:** optimize the core (efficiency/effectiveness). *Classic ML, automation, UC1–UC4.*
- **Horizon 2 — Extend the business:** emerging opportunities scaling toward material value. *New GenAI use cases, embedded/parametric (Module 9).*
- **Horizon 3 — Reinvent the business:** transformational bets, options on the future. *AI-native operating model, new risk pools, ecosystems (Modules 9, 12).*

**Use it when:** structuring "AI strategy," portfolio, and innovation conversations. Insurers over-index on H1; your value is often pulling them into H2/H3 *with discipline*.

---

## 7. Doblin's Ten Types of Innovation

Innovation ≠ product. Ten types across **configuration** (profit model, network, structure, process), **offering** (product performance, product system), and **experience** (service, channel, brand, customer engagement). Used in Module 9 to force ideation beyond "a new product feature."

**Use it when:** innovation sprints — the best insurance innovations are often *profit-model* (parametric, usage-based) or *channel* (embedded) or *customer-engagement* (prevention), not product.

---

## 8. Jobs-to-be-Done (JTBD)

Customers "hire" a product to do a job. Insurance's real jobs: *peace of mind, financial continuity, fast recovery, being treated fairly.* Reframing from "sell a policy" to "do the customer's job" unlocks innovation (Module 9) and CX design.

---

## 9. Build vs. Buy vs. Partner

A recurring decision (models, platforms, data, capabilities). Evaluate on: strategic differentiation (build what's a moat, buy what's commodity), TCO, time-to-value, control/data-residency, and vendor/concentration risk (Module 6). **Default heuristic:** build your *differentiators* (proprietary data + judgment), buy/partner the *commodity plumbing*.

---

## 10. Cost-to-serve & unit economics

Express everything *per business transaction* (per claim, per quote, per policy) — the language of operators and CFOs (Modules 2, 7). GenAI cost per transaction vs. the human cost-to-serve today is the killer comparison.

---

## 11. Operating-model design (the "POTI"/target-operating-model lens)

Any capability needs five layers designed together: **People** (roles, skills, org), **Process** (ways of working, governance), **Technology** (platform, tools), **Data**, and **Governance**. Used in Modules 6, 10, 11. A model without an operating model doesn't scale — this is *the* reason enterprise AI stalls.

---

## 12. Maturity models

A ladder from ad-hoc → managed → defined → optimized, applied to AI governance (M6), data (M10), and scaling (M11). Diagnose "where are you," define "where you want to be," roadmap the climb. Simple, sellable, and it structures a transformation narrative.

---

## 13. Scenario planning

For deep uncertainty (Module 12): construct 3–4 plausible futures on the key uncertainties, identify **no-regret moves** (robust across all scenarios) and **hedges/options** (for specific ones). Advise with robust strategy, never a single prediction.

---

## 14. The consultant's communication rules (cheat-sheet)

- **Answer first**, then support (Pyramid).
- **Rule of three** — three reasons, three options, three risks. Memorable and complete-feeling.
- **The "so what?"** — every fact must earn its place by driving to an action.
- **Quantify** — a number beats an adjective ("cuts cost-to-serve ~40%" > "significantly cheaper").
- **Steelman the counter-argument**, then answer it — this *is* the defense muscle.
- **One message per slide; title = message.**
- **Name the risk honestly** — credibility comes from acknowledging what could go wrong.

---

## 15. The universal defense structure (use in every drill)

When challenged, answer in this shape:

1. **Acknowledge** the concern (don't get defensive).
2. **State your position** (the answer, one sentence).
3. **Three supporting reasons / three options** with trade-offs.
4. **Name the residual risk / where the objection holds** (honesty = credibility).
5. **Recommend** and offer a next step.

> Example: *"Fair concern. My view: RAG, not fine-tuning, is the right first move — for three reasons: it keeps facts current and cited, it avoids baking PII into weights, and it's an order of magnitude cheaper to change. Fine-tuning would win only if you needed a very consistent output format at high volume, which we can add later. The residual risk is retrieval quality, which we'd manage with hybrid search and an eval harness. I'd recommend we pilot RAG on Policy Q&A and measure faithfulness before considering anything heavier."*

This structure, applied reflexively, **is** the skill the whole program builds.

← Back to **[Roadmap Home](./README.md)**
