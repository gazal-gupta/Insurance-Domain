# Appendix H — Numbers Every Expert Knows

**Fluency with the numbers is instant credibility.** When a CFO says "combined ratio," you should already know it's ~95–100% for a healthy carrier, not ask what "good" looks like. When someone quotes a GenAI cost, you should know the order of magnitude. This appendix is a memorization target: the benchmark ranges, ratios, and rules-of-thumb that let you reason and challenge in real time.

> **Critical caveat — read this first.** These are **indicative ranges and orders of magnitude for reasoning fluency, not precise or current figures.** Insurance metrics vary enormously by line, market, cycle, and year; model prices change monthly; adoption stats vary by survey. **Never quote these as fact to a client — always verify against a current primary source** (Appendix C). The point is to have the right *mental model of magnitude* so you can sanity-check claims and frame conversations — then look up the exact number.

---

## 1. Insurance economics (the ratios that run the industry)

| Metric | What it means | Indicative range | Note |
|---|---|---|---|
| **Combined ratio** | (Claims + expenses) ÷ premium. **The** profitability number. | **~90–100%** healthy; <100% = underwriting profit; >100% = underwriting loss | The number the CEO is measured on — route all AI value here (Module 7) |
| **Loss ratio** | Claims ÷ premium | **~55–75%** (varies hugely by line) | AI levers: fraud, pricing accuracy, reserving, leakage |
| **Expense ratio** | Operating expenses ÷ premium | **~25–35%** | AI levers: automation, STP, service deflection |
| **Loss adjustment expense (LAE)** | Cost of handling claims | ~a few % of premium | Claims-automation target (UC1) |
| **Acquisition cost** | Commission + acquisition | Meaningful slice of expense ratio | Distribution-AI / embedded target |
| **Claims leakage** | Overpayment vs. what was owed | **~consistently material %** of claims spend | A core AI value case (accuracy) |

**Rules of thumb:** a 1-point combined-ratio improvement is significant; loss ratio dwarfs expense ratio in most lines, so *loss-cost* levers (fraud, pricing, reserving) usually beat *efficiency* levers in raw value — but efficiency is easier to capture.

---

## 2. Fraud & financial crime

| Metric | Indicative magnitude | Note |
|---|---|---|
| **Insurance fraud** | Estimated to cost the industry **tens of billions annually** per market; often cited as **~5–10%+** of claims payouts | The UC3 value case; verify per market |
| **Fraud base rate** | Confirmed fraud is typically **~1% or less** of claims | Why accuracy lies and threshold is a policy choice (Module 1) |
| **Class imbalance implication** | A "never fraud" model can be **~99% accurate and useless** | Precision/recall over accuracy (Module 1) |

---

## 3. GenAI / LLM economics (verify prices — they change monthly)

| Item | Indicative magnitude | Note |
|---|---|---|
| **Token ≈ text** | ~**0.75 words** / ~4 chars per token (English) | Module 2 |
| **Model price spread** | Flagship vs. small model can differ **~10–30×** per token | Why model tiering matters (Modules 2, 7) |
| **Input vs. output** | Output tokens usually cost **more** than input | Module 2 |
| **Prompt caching** | Can cut cost of repeated context by a **large multiple** | Major lever (Modules 2, 7) |
| **Cost per transaction** | Often **cents to low dollars** per document/claim depending on steps/model | UC1 targets **<~$0.05/claim** at Sonnet pricing — a good anchor |
| **Policy wording** | ~60 pages ≈ **tens of thousands of tokens** | Why RAG exists (Module 4) |

**Rule of thumb:** always express GenAI cost **per business transaction** (per claim/quote/policy) and compare to the *human* cost-to-serve today — that comparison, not the per-token price, is what wins the CFO (Module 7).

---

## 4. Adoption, pilots & value realization (the sobering numbers)

| Metric | Indicative finding | Note |
|---|---|---|
| **Pilot-to-production** | A **large majority of AI/GenAI pilots never reach production** (commonly cited: most fail to scale) | The chasm (Module 11) |
| **Value realization** | Most that deploy **struggle to prove ROI** | Adoption, not tech, is usually why (Modules 7, 15) |
| **The "10-20-70" rule** | ~**10%** algorithms, **20%** tech/data, **70%** people & process/change | BCG; why change management dominates (Module 15) |
| **Adoption lag** | Value trails deployment on an **S-curve** | Model gross-to-net (Module 7) |

**Rule of thumb:** the binding constraint on AI ROI is almost always **adoption and data**, not model quality. When a program disappoints, look there first.

---

## 5. Data & model realities

| Item | Indicative magnitude | Note |
|---|---|---|
| **Unstructured data** | Commonly cited that **~80%** of enterprise/insurance data is unstructured | The GenAI unlock (Modules 4, 10) |
| **Data prep** | Often **~60–80%** of an ML project's effort is data work | Feature/data engineering (Modules 1, 10) |
| **Tabular data** | **Tree ensembles (XGBoost/LightGBM) still beat deep learning** on most tabular insurance data | A key anti-hype fact (Module 1) |
| **Fairness metrics** | **Cannot all be satisfied simultaneously** when base rates differ (impossibility result) | Fairness is a value choice (Module 6) |

---

## 6. Regulatory anchors (verify current status/dates)

| Anchor | What to know | Note |
|---|---|---|
| **EU AI Act tiers** | Prohibited / High-risk / Limited-transparency / Minimal | Module 6 |
| **Insurance high-risk** | **Risk-assessment & pricing in life & health** is high-risk (Annex III) | The classification that reframes a portfolio (Module 6) |
| **EU AI Act penalties** | Up to a large **% of global turnover or a large fixed cap** (whichever higher) | Verify current figures |
| **GDPR Art. 22** | Right re: solely-automated decisions with legal/significant effect | Basis of human-review gates (Modules 5, 6) |
| **Phasing** | The Act phases in over time (prohibitions → GPAI → high-risk) | Verify current timeline (Module 6, 17) |

---

## 7. The "sanity-check" instincts to build

When someone quotes a number, your trained reflexes should fire:

- *"96% accurate fraud model"* → **base rate ~1%, so accuracy is meaningless** → ask precision/recall/cost (Module 1).
- *"AI will cut costs 50%"* → **which ratio? net of adoption? over what horizon?** (Modules 7, 15).
- *"It costs $X per month"* → **that's inference only; where's the 80% TCO?** (Module 7).
- *"Combined ratio 105%"* → **underwriting loss; they're relying on investment income** (Module 7).
- *"We have tons of data"* → **labelled? quality? permissible? unstructured?** (Modules 1, 10).
- *"Personalized pricing"* → **fair-value/price-walking line?** (Modules 6, 16).

**These reflexes — knowing the magnitude and the right follow-up question — are what "expert fluency" actually is.** Memorize the ranges; internalize the follow-ups; always verify the specifics.

← Back to **[Roadmap Home](./README.md)** · Related: **[Module 7](./module-7-genai-economics-roi.md)** · **[Appendix C — verify sources](./appendix-c-reading-and-resource-library.md)**
