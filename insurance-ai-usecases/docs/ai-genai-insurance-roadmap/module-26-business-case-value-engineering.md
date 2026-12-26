# Module 26 — Insurance GenAI Business Case & Value Engineering Playbook

**Part VI · Applied Consulting Playbooks · Field reference (the financial artifact that unlocks budget)**

> **This is the playbook that turns a validated use case into a board-approved investment.** It operationalizes [Module 7 (GenAI Economics & ROI)](./module-7-genai-economics-roi.md) into a fully-worked, insurance-specific financial model — 3-year NPV, cost amortization, break-even to the month, three scenarios, a KPI scorecard, before/after process flows, and the 7-slide executive deck — aligned to EY/Deloitte insurance-technology business-case practice. It is the quantitative payload of the [Module 23](./module-23-discovery-playbook.md) discovery (Step 11) and consumes the hypotheses from [Module 24](./module-24-hypothesis-experiment-design.md).
>
> *Adapted and expanded from the ITC Infotech "GenAI Business Case Builder — Modules D, E, F and Appendix."*
>
> **Three principles from the top firms:** (1) *McKinsey* — always three scenarios; risk-adjust the expected case 20–30% before the board; single-point estimates are never credible. (2) *BCG* — argue benefits from operational baselines and costs from quotes/estimates *separately*; a single blended number is easy to attack. (3) *EY* — compute **Year-3 NPV, not Year-1 payback**; insurance tech is a 3–5 year decision.

---

## Visual overview — how the ROI model is built

```mermaid
flowchart TD
    BL["Baseline KPIs (Module 23 Step 3)"] --> BEN["Benefits by line<br/>time saved x volume x loaded rate + loss/leakage + hit-ratio + CSAT"]
    Q["Vendor quotes + resource estimates"] --> COST["Costs: one-time build (amortised 3yr)<br/>+ annual run (people) + annual cloud/API"]
    BEN --> NET["Net annual benefit = benefits - costs"]
    COST --> NET
    NET --> DISC["Discount at 10% WACC"]
    DISC --> NPV["3-year NPV + break-even month"]
    NPV --> SCN["3 scenarios + 20% risk-adjust haircut"]
    SCN --> DECK["7-slide executive business case"]
```

---

## Playbook goal

Build a defensible insurance GenAI business case: separate benefits from costs, classify costs into the three amortization buckets, produce a 3-year NPV at 10% WACC with a break-even month, present three risk-adjusted scenarios, back it with a technical-plus-business KPI scorecard and a before/after process flow, and land it in a 7-slide executive deck.

---

## D1 — Financial model architecture

Follow EY/Deloitte insurance-tech practice: **separate one-time build costs from recurring run costs; calculate benefits from baseline KPIs; apply a 10% discount rate (standard insurance-tech WACC) for NPV; calculate a break-even month to the nearest month.** Never mix benefits and costs into one number — BCG's rule.

## D2 — Cost amortization framework (three buckets)

| Cost bucket | Definition | Amortization | Insurance examples |
|---|---|---|---|
| **One-time build** | Engineering, design, data prep, prompt engineering, eval harness, change management | 3-year straight-line (33/33/33%) | Dev-team time, data labelling, gold-test-set creation, integration, UI, training |
| **Annual run (people)** | Ongoing human resource: prompt mgmt, evaluation, model-risk governance, compliance review | Expensed annually | Prompt owner 0.2 FTE, MRM reviewer 0.1 FTE, compliance 0.1 FTE, change-mgmt |
| **Annual cloud / API** | LLM usage, vector DB, storage, monitoring | Expensed annually; scales with volume | Input+output tokens, embeddings, vector DB, observability, batch compute |

## D3 — Worked ROI model — Claims Triage & FNOL Agent

*Illustrative worked example (UK personal-lines insurer, 85,000 FNOLs/yr). Replace inputs with the client's actual baselines — the point is the method and the shape of the numbers.*

**Key input parameters:** FNOL volume 85,000/yr; current handling 35 min → target 8 min; triage loaded rate £28/hr; handler loaded rate £40/hr; STP 12% → 40%; follow-up rate 38% → 12%; callback 1.5 hrs combined; handler re-work 15 min/claim; leakage 3.2% of £185M claims spend; build cost £290k; annual cloud £68k (Yr1); annual run (people) £55k; WACC 10%.

**Benefits by year** (each line = operational formula):

| Benefit line | Formula | Year 1 |
|---|---|---|
| FNOL time saving (triage) | (35−8)/60 × 85,000 × £28 | £214,500 |
| STP uplift (handler time) | (40%−12%) × 85,000 × 15/60 × £40 | £238,000 |
| Missing-info follow-up elimination | (38%−12%) × 85,000 × 1.5 hr × £28 | £926,100 |
| Handler re-work elimination | 15/60 × 85,000 × £40 | £850,000 |
| Leakage reduction (better routing) | 0.5% × £185M | £462,500 |
| Reserve-accuracy improvement | rev-rate 39→15% × £12k avg dev × 0.02 freq | £122,400 |
| Duplicate-contact reduction | (41%−10%) × 85,000 × 8/60 × £30 | £105,400 |
| CSAT retention uplift | 2% × £340 LTV × 4,250 retentions | £144,500 |
| **TOTAL GROSS BENEFITS** | — | **£3,063,400** (Yr2 £3,370,590; Yr3 £3,707,649) |

**Cost schedule (Year 1):** build engineering (amortised) £96,667 + build data/training £36,667 + build change-mgmt £63,333 + LLM/API £68,000 + vector DB/infra £25,000 + prompt mgmt/governance £30,000 + model-risk/DPIA £22,000 = **£341,667** (declining to £311,667 Yr2, £292,667 Yr3).

**3-year NPV & break-even:**

| Metric | Year 1 | Year 2 | Year 3 | 3-yr total |
|---|---|---|---|---|
| Gross benefits | £3,063,400 | £3,370,590 | £3,707,649 | £10,141,639 |
| Total costs | £341,667 | £311,667 | £292,667 | £946,001 |
| Net annual benefit | £2,721,733 | £3,058,923 | £3,414,982 | £9,195,638 |
| Discount factor (10%) | 0.909 | 0.826 | 0.751 | — |
| PV of net benefit | £2,474,055 | £2,526,670 | £2,564,652 | **£7,565,377** |

- **3-year cumulative NPV: £7,565,377**
- **Break-even month:** Month 5 (conservative) / Month 3 (expected)
- **3-year ROI:** £9.2M net ÷ £946k cost = **872%**
- **Risk-adjusted NPV (20% haircut):** £5,988,802

**How to calculate the break-even month:** *Break-even month = Total Build Cost ÷ (Monthly Net Benefit).* Example: £290,000 build ÷ (£2,721,733/12 = £226,811/mo) = **1.28 months from go-live.** Add PoC+pilot duration (~4–5 months) → Month 5–6 from project start. For executive-facing figures, use the **conservative (20%-haircut) benefits**.

## D4 — Scenario analysis across the five priority use cases

Use for portfolio prioritization discussions with CUO + CFO (expected case):

| Use case | Build cost | Annual run | Yr1 net benefit | 3-yr NPV | Break-even | 3-yr ROI |
|---|---|---|---|---|---|---|
| Claims Triage & FNOL Agent | £290k | £123k | £2,722k | £7,565k | Mo 5–6 | 872% |
| Policy Q&A Bot | £230k | £171k | £1,060k | £3,124k | Mo 7–8 | 577% |
| Commercial Property UW Workbench | £320k | £215k | £1,289k | £3,890k | Mo 9 | 454% |
| Cyber UW Workbench | £280k | £145k | £935k | £2,680k | Mo 8–9 | 424% |
| Fraud Detection Copilot | £380k | £241k | £3,643k | £9,840k | Mo 4–5 | 1,032% |
| Embedded Trigger Engine | £420k | £300k | £7,500k | £18,920k | Mo 4 | 1,456% |

---

## E — KPI scorecard: technical + business (two layers)

**A GenAI business case must have two KPI layers:** *technical* (proves the model works) and *business* (proves it delivers value). Executives care about the business layer; technical teams measure the technical layer; **the scorecard must bridge both** for credibility (ties to [Module 20 W124](./module-20-ai-product-management.md) and [Module 22 W135](./module-22-program-lifecycle-value-realization.md)).

| Technical KPIs (prove it works) | Business KPIs (prove it delivers) |
|---|---|
| Extraction accuracy (per field %) | Average handle time (min) |
| Answer grounded rate (citations %) | Cycle time (FNOL→settlement, days) |
| Hallucination rate (unsupported %) | STP rate (%) |
| Citation accuracy (correct clause %) | Quote TAT (days) |
| Response latency (p50/p95/p99 ms) | First-call resolution (%) |
| Confidence-calibration score | Cost per claim / per submission (£) |
| Adversarial test pass rate (%) | Hit ratio / conversion (%) |
| Bias disparity (by demographic proxy) | NPS / CSAT |

**Worked scorecard — Claims Triage & FNOL Agent** (baseline → target, method, cadence):

| KPI | Category | Baseline | Target | Method | Review |
|---|---|---|---|---|---|
| STP rate (simple claims) | Business | 12% | 40%+ | Claims-system report | Weekly |
| FNOL handling time | Business | 35 min | 8 min | Telephony + time-motion | Weekly |
| Severity routing accuracy | Tech+Business | 74% | 92% | Post-bind audit vs final severity | Monthly |
| Reserve adequacy at first set | Business | 61% within 10% | 80%+ | Actuarial reserve development | Monthly |
| Missing-info follow-up rate | Business | 38% | <12% | FNOL log + callback report | Weekly |
| Extraction accuracy (critical fields) | Technical | N/A | 90%+ | Gold-test-set evaluation | Per sprint |
| Hallucination rate | Technical | N/A | <2% | Random sample manual review | Weekly |
| Customer CSAT at FNOL | Business | 3.8/5 | 4.4/5 | Post-FNOL survey | Monthly |
| DPIA compliance rate | Compliance | N/A | 100% | Compliance audit | Quarterly |

*(Full scorecards for Policy Q&A, UW Workbench, and Fraud Copilot follow the same two-layer pattern — build one per use case, always pairing a technical proof metric with the business KPI it drives.)*

---

## F — Before vs After process flows (the most persuasive single artifact)

The parallel before/after comparison shows, step by step, what the process costs today and after deployment. **Every row maps to a root cause from discovery ([Module 23](./module-23-discovery-playbook.md) Step 5) and a hypothesis from the backlog ([Module 24](./module-24-hypothesis-experiment-design.md)).** Use it as the "proof" slide of the executive deck.

**Worked — Claims Triage & FNOL:**

| Process step | BEFORE | AFTER (with GenAI) | Impact |
|---|---|---|---|
| FNOL intake | Manual read, 3 systems, log manually — 18 min, error-prone | GenAI extracts all fields, policy retrieved real-time, record pre-populated — <2 min | 16 min × 85,000 = 22,667 hrs/yr |
| Coverage check | Manual PDF Ctrl+F across 120 pp + endorsements — 12 min, 48% miss | RAG retrieves exact clause + endorsement chain with citation — <30 s | 12 min × 85,000 = 17,000 hrs/yr; accuracy 52→95% |
| Severity assessment | Subjective, no framework — routing accuracy 74% | Structured classifier, criteria applied consistently, rationale cited | Routing 74→92%; large-loss miss 12→2% |
| Missing-info loop | 38% trigger callback; +2–3 days each | Completeness checker flags gaps at intake; broker notified in 5 min | Follow-up 38→12%; 2–3 days saved on 22% of claims |
| Handler briefing | Handler re-reads full FNOL — 15–20 min | Structured briefing auto-generated: coverage, severity, reserve, actions, fraud signals | 15 min × 85,000 = 21,250 hrs/yr |
| STP decision | Manual every claim; 12% STP | Full STP pipeline for LOW severity: coverage confirmed, severity classified, reserve set, comms triggered | STP 12→40%; cycle 14→6 days (simple) |
| Customer comms | Auto-ack only; handler contacts 2–4 days later; 41% call back | Real-time ack + timeline + next steps; proactive milestone updates | Duplicate contacts 41→10%; CSAT 3.8→4.4 |

*(Build the same before/after for UW Workbench — submission entry, survey reading, appetite lookup, CAT check, risk narrative, quote letter — and Policy Q&A — query intake, doc search, endorsement check, answer + citation, FSMA guardrail, escalation.)*

---

## Appendix — key financial formulas

| Formula | Calculation |
|---|---|
| Net annual benefit | (Σ benefit lines) − (annual cloud + run + amortised build) |
| Break-even month (from go-live) | Total build cost ÷ (net annual benefit ÷ 12) |
| Break-even (from project start) | Go-live break-even + weeks-to-pilot-end ÷ 4 |
| Year-N discounted benefit | Net benefit (Yr N) ÷ (1.10)^(N−1) |
| 3-year NPV | Σ [Net benefit(Y) ÷ (1.10)^(Y−1)] for Y = 1..3 |
| 3-year ROI | (3-yr cumulative net benefit ÷ total 3-yr cost) × 100% |
| Risk-adjusted NPV | 3-year NPV × 0.80 (20% haircut — consulting standard) |
| Cost per claim / submission | Annual run cost ÷ annual volume |
| Benefit per FTE saved | Annual hours saved ÷ 1,760 hrs/yr |

---

## The 7-slide executive business-case deck

Order matters: **urgency → evidence → solution → proof → numbers → risk → ask.** (Uses the Pyramid Principle from [Module 8](./module-8-synthesis-first-publication.md)/[Appendix A §3](./appendix-a-consulting-toolkit.md).)

| Slide | Title | Content | Audience trigger |
|---|---|---|---|
| 1 | **The burning platform** | Quantified current cost + 3 baseline data points | Creates urgency — why act now |
| 2 | **The root cause** | MECE issue tree — the 3 root causes (one visual) | Shows rigor; separates symptoms from causes |
| 3 | **The solution** | 1-sentence job spec + 6-layer architecture + 4 components | Shows a complete system, not an idea |
| 4 | **The proof** | Shadow-test results: 3 metrics before/after | Evidence-based confidence |
| 5 | **The ROI** | 3-yr NPV, break-even month, **conservative case only** | Closes the financial argument credibly |
| 6 | **The risk controls** | Compliance checklist status: DPIA, bias tests, Lloyd's registration | Removes the board's regulatory concern |
| 7 | **The ask** | Specific: team, timeline, budget, access — one slide | Forces a decision; avoids "let us review" |

---

## Practice drill

Build a full 3-year NPV model (spreadsheet) for one repo use case using your [Module 23](./module-23-discovery-playbook.md) baseline: benefit lines, three cost buckets, three scenarios, discount at 10%, break-even month, risk-adjusted NPV. Then build its two-layer KPI scorecard and one before/after process flow. Assemble the 7-slide deck and rehearse the ROI slide (conservative case) in 90 seconds.

## Defense drill

*A CFO: "872% ROI? I don't believe it — this is a vendor fantasy."* Defend by (1) separating benefits-from-baselines vs costs-from-quotes (BCG principle); (2) showing the conservative, 20%-haircut case and break-even; (3) tracing each benefit line to a baseline KPI and a hypothesis; (4) naming the two assumptions most likely to be wrong and their sensitivity. Then offer the conservative number as the headline, not the optimistic one.

---

## Module 26 exit checklist

- [ ] I separate benefits (from baselines) from costs (from quotes) and never blend them. **(L4)**
- [ ] I classify costs into build/run/cloud and amortize correctly. **(L3)**
- [ ] I compute 3-year NPV at 10% WACC and a break-even month to the nearest month. **(L4)**
- [ ] I present three scenarios and risk-adjust the expected case by 20%. **(L4)**
- [ ] I build a two-layer (technical + business) KPI scorecard and a before/after flow. **(L4)**
- [ ] I can deliver the 7-slide executive business case and defend the ROI to a CFO. **(L4)**

→ Next: **[Module 27 — Risk, Compliance & Deployment Governance Playbook](./module-27-risk-compliance-deployment-governance.md)**
