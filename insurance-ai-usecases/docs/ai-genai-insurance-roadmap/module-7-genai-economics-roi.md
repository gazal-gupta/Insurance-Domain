# Module 7 — GenAI Economics & ROI

**Weeks 43–48 · Months 10–12 · The Value Case**

> **The skill that closes the sale:** technologists talk about capability; executives buy *value*. The person who can put a **defensible number** on a GenAI initiative — and withstand the CFO's interrogation of that number — is the one who gets the budget approved and the engagement signed. This module builds the McKinsey/BCG financial muscle: unit economics, TCO, value-at-stake, ROI, adoption curves, and portfolio prioritization. By the end you can build, present, and *defend* a GenAI business case to a finance committee.
>
> **The governing truth:** *most GenAI pilots never reach production, and most that do never prove ROI — not because the tech fails, but because nobody modeled the economics honestly up front.* You will be the person who does.

---

## Visual overview — how the business case is built

```mermaid
flowchart TD
    V["Value-at-stake<br/>top-down from combined ratio"] --> NPV["NPV / IRR / payback"]
    C["TCO — bottom-up<br/>inference + integration + oversight<br/>+ validation + maintenance"] --> NPV
    NPV --> ADO["× adoption S-curve<br/>gross → net-realizable"]
    ADO --> SENS["+ sensitivity / downside"]
    SENS --> DEC{"Invest · Pilot · Don't"}
```

*Technologists talk capability; executives buy value. Always express cost per business transaction and tie value to the combined ratio.*

## Module goal

Build end-to-end GenAI economic models for insurance: cost per transaction (bottom-up from tokens), total cost of ownership (beyond the API bill), value-at-stake (top-down from the P&L), ROI/NPV/payback, adoption S-curves, and a prioritized use-case portfolio. Then package it into a board-grade investment case you can defend line by line.

---

## Weekly plan

### Week 43 — GenAI cost structure: unit economics from tokens up

**Theme:** Build the cost model from first principles — the token, the query, the transaction.

**Objectives:**
- Compute fully-loaded cost per transaction for an insurance GenAI use case.
- Explain the cost levers and how architecture choices move them.

**Concepts to master:**
- **Bottom-up cost:** cost/transaction = Σ over steps of (input tokens × input price + output tokens × output price), plus embedding/retrieval/vector-store/reranker costs for RAG, plus infra. (You built the token intuition in Module 2, Week 7 — now monetize it.)
- **Cost levers:** model tier (Haiku vs. Sonnet vs. flagship), **prompt caching** (huge for repeated context), context length, output length, number of agent steps, retrieval depth, batching, self-hosting vs. API.
- **Pricing-model literacy:** per-token API pricing, provisioned throughput, self-hosted GPU economics, and how they cross over at volume.
- **The multi-step multiplier:** a 9-agent pipeline costs ~9× a single call — why agent count is a cost decision (ties to Module 5).

**Insurance application:**
- Model UC1's full 9-agent claims pipeline cost per claim (the repo targets **under ~$0.05/claim at Sonnet pricing** — reverse-engineer that budget) and UC2 RAG cost per query. Show how caching the policy context and tiering extraction to Haiku change the number.

**Consulting lens:**
- **Unit economics is the language of the CFO.** "Cost per claim processed" beside "cost per claim today" is the sentence that unlocks budgets. Build the habit of always expressing GenAI cost *per business transaction*, never per token in the boardroom.

**Lab / build:**
- Build a cost-per-transaction calculator (spreadsheet or notebook) for UC1 and UC2: token estimates per step, current model prices, caching on/off, model-tier scenarios. Output cost at 10k, 100k, 1M transactions/month.

**Weekly deliverable:**
- A "GenAI unit-economics model" for two use cases with a sensitivity analysis on the top three cost levers.

**Defense drill:**
- *A CFO: "This will cost a fortune at scale."* Show the per-transaction number vs. the current cost-to-serve, name the three levers that control it, and give three architectures at different cost/quality points.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 44 — Total Cost of Ownership: the 80% nobody budgets for

**Theme:** The API bill is the tip of the iceberg. Model the whole iceberg.

**Objectives:**
- Build a full TCO for a GenAI system across build, run, and govern.

**Concepts to master:**
- **TCO categories beyond inference:** data engineering & pipelines, integration with core systems (policy admin, claims, GL), evaluation & QA, **human oversight/review labor** (HITL is an ongoing OpEx, not free), monitoring/observability tooling, security & compliance work, model-risk validation, prompt/agent maintenance, retraining/re-embedding, vendor management, change management & training, and the *cost of failure* (incidents, remediation).
- **Build vs. buy vs. partner** economics: foundation-model API vs. self-host vs. off-the-shelf insurance-AI vendor; where each wins on TCO and control.
- **Hidden cost drivers:** model version churn (re-testing), data drift (re-work), scope creep, and the "last-mile" integration that dwarfs the model cost.
- **The pilot-to-production cost cliff** — why 80% of the cost and effort is *after* the demo.

**Insurance application:**
- Build a 3-year TCO for deploying UC4 underwriting across two product lines: inference + integration into the underwriting workbench + underwriter oversight time + model-risk validation (Module 6) + monitoring + maintenance. Contrast build-on-this-repo vs. buy-a-vendor.

**Consulting lens:**
- **The TCO reframe is where you earn trust by lowering the hype.** Showing a client the *real* cost (not just the API bill) and still a positive case is more credible than a rosy inference-only number. Name the pilot-to-production cliff explicitly — clients rarely hear it and always remember who told them.

**Lab / build:**
- Extend your cost model into a 3-year TCO with all categories, a build-vs-buy toggle, and an explicit "human oversight labor" line that scales with volume.

**Weekly deliverable:**
- A "3-year TCO model for an insurance GenAI deployment," with build/buy comparison and the pilot-to-production cost bridge.

**Defense drill:**
- *"The vendor says it's just $X per month."* Expose the missing TCO lines (integration, oversight, validation, maintenance, failure), and give three ways to structure the deal to control them.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 45 — Value-at-stake: sizing the benefit from the P&L

**Theme:** Top-down value. Where GenAI actually moves an insurer's income statement.

**Objectives:**
- Quantify value across the insurance P&L: loss ratio, expense ratio, growth, capital, and customer.
- Build a value-driver tree from a strategic goal down to a GenAI lever.

**Concepts to master:**
- **Insurance value levers:** **loss ratio** (better fraud detection, pricing accuracy, reserving, subrogation recovery, leakage reduction), **expense ratio** (claims/UW automation, straight-through processing, service deflection, handler productivity), **growth/top-line** (faster quote, better conversion, cross-sell, new products), **capital efficiency** (better risk selection), and **customer/retention & conduct** (CSAT, complaints, Consumer Duty outcomes).
- **The combined-ratio mental model** — every insurance value case ultimately hits loss ratio and/or expense ratio; be able to route any use case to its lever.
- **Value sizing methods:** benchmark-based (industry productivity uplifts), bottom-up (time saved × loaded cost × volume; leakage % × claims spend), and top-down (% of a cost pool addressable).
- **Value realization risk:** gross vs. net-of-adoption value; benefits that require *headcount* or *loss-cost* action to actually land (a productivity gain that isn't reinvested or removed is not a saving).

**Insurance application:**
- Size the value of each repo use case: UC1 (handler time saved + STP rate + leakage/reserving accuracy), UC3 (fraud detected × avg fraud loss − investigation cost), UC4 (better risk selection → loss-ratio improvement + underwriter throughput), UC2 (service deflection + handler time). Build a value-driver tree from "improve combined ratio by X pts" down to specific GenAI levers.

**Consulting lens:**
- **Value-driver trees + the combined ratio** are the BCG/McKinsey way to size and *decompose* value credibly. Always tie GenAI to the combined ratio — it's the number the CEO is measured on. Distinguish *gross* opportunity from *net realizable* value; over-claiming here destroys credibility.

**Lab / build:**
- Build a value-driver tree and a value-sizing model for two repo use cases, with explicit assumptions, ranges (conservative/base/optimistic), and a gross-to-net adjustment for adoption/realization.

**Weekly deliverable:**
- A "GenAI value-at-stake model" mapping use cases → combined-ratio levers → sized value ranges, with a clearly labeled gross-vs-net view.

**Defense drill (major):**
- *A CEO: "Show me this moves the combined ratio, not just 'productivity.'"* Trace the value-driver tree to loss/expense ratio, defend your assumptions with ranges, and separate gross opportunity from net-realizable value.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 46 — The business case: ROI, NPV, payback & risk-adjusted returns

**Theme:** Put cost and value together into an investment case a finance committee will approve.

**Objectives:**
- Build a full business case: ROI, NPV, IRR, payback, with sensitivity and scenario analysis.

**Concepts to master:**
- **Investment metrics:** ROI, **NPV** (discounted cash flows), IRR, payback period; why NPV/payback beat a naive ROI% for multi-year GenAI programs.
- **Cash-flow modeling:** phased benefits (value ramps with adoption), phased costs (build then run), discount rate, time horizon.
- **Risk adjustment:** probability-weighting scenarios, real-options thinking (pilot as a cheap option on a bigger prize), and sensitivity/tornado analysis on the assumptions that matter most.
- **Presenting the case:** the one-page investment summary, the sensitivity view, and the honest downside.

**Insurance application:**
- Build the full business case for one flagship use case (e.g., UC3 fraud or UC1 claims automation): 3-year cash flows (TCO from Weeks 43–44 vs. value from Week 45), NPV/payback, and a tornado chart of the swing assumptions (adoption rate, fraud-loss avoided, model cost).

**Consulting lens:**
- **The investment committee expects NPV, payback, and a downside case — not a hero ROI number.** Presenting the risk-adjusted case, including the scenario where it *doesn't* pay off, is what makes a CFO trust you. Frame the pilot as a low-cost option that buys information.

**Lab / build:**
- Build the full business-case model (cash flows, NPV, IRR, payback, sensitivity/tornado, scenario analysis) for one use case, as a clean spreadsheet with a one-page summary tab.

**Weekly deliverable:**
- A "GenAI investment case" (model + one-page summary + tornado chart) for one flagship use case.

**Defense drill:**
- *A CFO: "Walk me through the numbers and tell me when I get my money back — and what if you're wrong."* Present NPV/payback, defend the top assumptions, and show the downside scenario with mitigations.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 47 — Adoption, scaling & the portfolio: from one case to an enterprise program

**Theme:** Value only lands if people adopt and if you sequence the portfolio wisely. The strategy layer.

**Objectives:**
- Model adoption S-curves and change management; prioritize a use-case portfolio; design a scaling roadmap.

**Concepts to master:**
- **Adoption S-curve & change management:** value realization lags deployment; adoption drives net value; the human factors (trust, training, workflow fit, incentives) that make or break ROI. **The #1 reason GenAI ROI disappoints is non-adoption, not bad tech.**
- **Portfolio prioritization:** the **value-vs-feasibility 2×2** (impact × ease), sequencing quick wins to fund big bets, and the **Three Horizons** (run/extend/reinvent) portfolio view.
- **Scaling economics:** economies of scale (shared platform, reusable RAG/agent infra — exactly this repo's config-driven, shared-stack design), the fixed platform cost amortized across use cases, and the marginal cost of adding a use case/line.
- **The build-once-reuse-many thesis:** why a shared GenAI platform (shared prompts, RAG, eval, guardrails, observability) beats point solutions on TCO — and why this repo's architecture (one app, namespaced use cases, config-driven lines) is the *reference* for it.

**Insurance application:**
- Prioritize a 10-use-case insurance GenAI portfolio on a value-vs-feasibility 2×2; sequence a 3-horizon roadmap; and model how a shared platform (built on this repo's pattern) lowers the marginal cost of use cases 2→N.

**Consulting lens:**
- **The portfolio + platform view is the CEO-level GenAI strategy deliverable.** "Don't fund 10 pilots; build one platform and sequence 10 use cases on it" is a thesis that reframes an insurer's whole approach — and it's *demonstrably* what this repo does. Adoption planning is not soft; it's where the ROI is won or lost.

**Lab / build:**
- Build a use-case portfolio 2×2 + a 3-horizon roadmap + a simple adoption-curve model showing net value under fast vs. slow adoption. Quantify the platform-reuse saving across the portfolio.

**Weekly deliverable:**
- A "GenAI portfolio & scaling strategy" for an insurer: prioritized 2×2, 3-horizon roadmap, platform-vs-point-solution economics, and an adoption plan.

**Defense drill:**
- *"Let's launch ten pilots and see what sticks."* Argue for platform-plus-sequenced-portfolio (three reasons), show the reuse economics, and name the adoption risks that sink scattered pilots.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 48 — Module 7 capstone: the board-grade GenAI investment case

**Theme:** Assemble the complete economic case and defend it to a finance committee.

**Objectives:**
- Deliver an integrated cost + value + ROI + portfolio case and survive a CFO/board interrogation.

**Lab / build (capstone):**
- Integrate the module into one deliverable for a flagship program (e.g., "Automate claims triage + fraud across three lines on a shared GenAI platform"): unit economics, 3-year TCO, value-at-stake tied to combined ratio, NPV/payback with sensitivity, portfolio sequencing, adoption plan, and a risk-adjusted downside. Ground every number in the repo's real cost targets and use cases.

**Weekly deliverable (MODULE 7 CAPSTONE):**
- **"GenAI Investment Case for [Insurer]: A Platform Play"** — a 12–15 slide board deck + the underlying financial model. Portfolio piece and the artifact most likely to win you a consulting seat.

**Defense drill (module-level):**
- Full mock investment committee: CFO, CEO, CRO fire — "cost at scale?", "combined-ratio impact, net of adoption?", "when's payback and what's the downside?", "build or buy?", "why a platform not pilots?", "what kills this case?" Every answer numbers-backed with three options where judgment applies. Score with [Appendix D](./appendix-d-defense-drills-and-assessment.md).

**Time budget:** Concept 1h · Capstone lab 6h · Synthesis 2h.

---

## Module 7 exit checklist

- [ ] I can build cost-per-transaction bottom-up from tokens and name the levers. **(L2/L3)**
- [ ] I can model 3-year TCO including the 80% nobody budgets (oversight, integration, validation, maintenance). **(L3)**
- [ ] I can size value from the P&L via value-driver trees and route it to the combined ratio. **(L3/L4)**
- [ ] I can build an NPV/payback business case with sensitivity and an honest downside. **(L3/L4)**
- [ ] I can prioritize a portfolio and argue the platform-over-pilots thesis with reuse economics. **(L4)**
- [ ] I built and defended a board-grade investment case under CFO/CEO/CRO challenge. **(L4)**

→ Next: **[Module 8 — Synthesis & First Publication](./module-8-synthesis-first-publication.md)**
