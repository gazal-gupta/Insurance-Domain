# Deep Dive – Consulting Playbook: Five C-Suite Scenarios in Depth

| | |
|---|---|
| **Roadmap reference** | Consulting playbook |
| **Path** | Diagnose → Hypothesise → Quantify → Recommend → Defend |
| **Time** | 6 hours (about 1 hour per scenario, plus practice) |
| **Related modules** | 11 Consulting playbook, 19 Case studies, 28 Diagnostics, 34 Champion syllabus |
| **Tags** | [certain] / [likely] / [guessing] |

Each scenario follows the same structure:
1. Situation.
2. The questions to ask in the first meeting.
3. Hypotheses and the data that tests them.
4. Analysis with numbers.
5. Recommendation.
6. How to defend it against pushback.
7. Risks.

The numbers are illustrative unless tagged.

---

## Scenario 1 – The expense ratio squeeze (COO / CFO)

**Situation**: a mid-sized managing agent has a 37% expense ratio. The market average was 35.6% in FY 2025 and 36.4% in H1 2026 [certain]. Prices are falling (market-wide price change −6.7% in H1 2026 [certain]), so its combined ratio is rising.

### First meeting questions

| To | Question |
|---|---|
| CFO | "Split the 37 points into acquisition and admin, by class and channel." |
| COO | "How many FTE work on rekeying, queries, bordereaux and reconciliation?" |
| CUO | "Which classes and coverholders drive high commission?" |

### Hypotheses and tests

| Hypothesis | Data to test it |
|---|---|
| H1: admin costs are high because of rekeying and manual bordereaux | Process time study; query rates; FTE by activity |
| H2: acquisition costs are high because of DA commission mix | Commission by binder vs loss ratio |
| H3: Lloyd's and central charges are a fixed burden on a small book | Charges as a % of GWP vs peers |

### Analysis [illustrative]

| Item | Points | Lever | Possible saving |
|---|---|---|---|
| Acquisition | 26 | Mix and terms on poor binders | 0.5–1.0 points |
| Admin – operations | 6 | Automation of intake, bordereaux and reconciliation | 1.5–2.0 points |
| Admin – IT | 3 | Legacy rationalisation | 0.5 points |
| Admin – other | 2 | Not targeted | 0 |
| **Total** | **37** | | **2.5–3.5 points** |

On £500m net earned premium, 3 points is about **£15m a year**.

### Recommendation

1. Submission intake automation and CDR-first data capture.
2. Automated bordereau intake with data-quality SLAs.
3. Smart follow for small follow lines, within portfolio limits.
4. Review commission on binders whose loss ratio is above plan.

### Defence

- "Technology will not change brokerage." **Agreed. The model separates the two.**
- "We tried automation before." **Ask what failed.** It is usually data, not tools. Phase one fixes the data.

### Risk

Savings that never reach the P&L because the people freed up are not redeployed. Track each saving to the budget.

---

## Scenario 2 – The post-Blueprint Two technology dilemma (CTO / CIO)

**Situation**: "Lloyd's sunset Blueprint Two. Should we freeze our modernisation budget?"

| Step | Content |
|---|---|
| **Questions** | Which projects were paused waiting for the centre? What are rekeying touchpoints per risk? CDR readiness? Dependencies on Velonetic? |
| **Hypotheses** | H1: most of the value was never dependent on the central platform. H2: internal data quality is the real blocker |
| **Analysis** | List paused projects. Tag each one "needs centre" or "independent". Usually most are independent [guessing] |
| **Recommendation** | Do not freeze. Re-point the budget to: CDR v3.3 at bind; EBOT and ECOT where supported; API workbenches; resilience testing; AI on clean data (see Deep Dive 3.5) |
| **Defence** | "Why invest before the market is ready?" Because the data standards are live now, and the savings are internal |
| **Risk** | Repeating big-bang internally. Deliver in quarterly releases with measured value |

---

## Scenario 3 – Scaling AI when risk and compliance push back (CUO / CRO)

**Situation**: underwriters want GenAI for submission triage. The CRO blocks it, citing hallucination and PRA scrutiny.

| Step | Content |
|---|---|
| **Questions** | Which decisions would AI touch? What data goes to the model? Who is the accountable SMF? |
| **Hypotheses** | H1: a bounded design (extraction plus cited summaries, no binding) is acceptable. H2: the CRO's concern is the lack of a framework, not AI itself |
| **Analysis** | Tier the use case. Run a validation on 500 labelled submissions. Measure field accuracy and flag rate |
| **Recommendation** | Phase 1: extraction and cited summaries, human decides. Phase 2: appetite scoring. Phase 3: agentic enrichment. No autonomous binding. Governance framework as in Deep Dive 4.2 |
| **Defence** | "SS1/23 requires…" Correct the facts: SS1/23 is for banks, but we adopt its principles voluntarily. That shows good practice |
| **Risk** | The pilot stalls without monitoring and ownership. Set monthly reporting to the AI committee |

---

## Scenario 4 – Delegated authority leakage (Head of DA / Claims Director)

**Situation**: coverholder bordereaux arrive 45 days late in mixed Excel formats. This delays reserving and tax filings.

| Step | Content |
|---|---|
| **Questions** | Timeliness and first-time pass rate by coverholder? Binder terms structured in DCOM? Audit coverage by risk? |
| **Hypotheses** | H1: 20% of coverholders cause 80% of the problems. H2: no incentive for data quality in binder terms |
| **Analysis** | Rank coverholders by timeliness, quality and loss ratio. Measure reserving lag. Estimate the breach detection delay |
| **Recommendation** | Automated intake with validation at receipt; v5.2 and DDM mapping; data-quality SLAs tied to commission, authority and renewal; risk-based audits (see Deep Dive 2.5) |
| **Defence** | "Coverholders will leave." The best ones already meet the standard. The others carry hidden risk |
| **Risk** | Coverholder pushback in a soft market. Phase the SLAs in at renewal |

---

## Scenario 5 – New entrant and capital structuring (CEO / PE sponsor)

**Situation**: an overseas specialty carrier wants Lloyd's licences and platform without a two-year build or large fixed costs.

### Options compared

| Option | Speed [likely] | Control | Fixed cost | Best for |
|---|---|---|---|---|
| **Own managing agent and syndicate** | Slowest | Full | Highest | Large, long-term commitment |
| **Turnkey managing agent plus new syndicate** | Faster | High underwriting control, using the host's infrastructure | Medium | Specialist team with a clear plan |
| **SIAB** | Faster approval | High | Lower | Small start (under £100m GWP in year one), incidental cat only |
| **SPA (quota share of a host)** | Fastest | Low: follows the host | Low | Capital provider without its own underwriting team |
| **London Bridge cell** | Fast | Capital only | Low | Investors (insurance-linked securities style) |
| **Corporate member backing existing syndicates** | Fast | None | Low | Pure capital investment |

### Decision questions

1. Does the client want to **underwrite** or only to **provide capital**?
2. What GWP is planned in years one to three?
3. How much cat exposure is involved? (SIAB limits.)
4. What expense ratio can it reach? (The SIAB guide expected under 35% by year three [certain].)
5. What capital (ECA) will the plan need, and in what form?

### Recommendation pattern [likely]

- An underwriting team with under £100m GWP and little cat: **SIAB or turnkey**.
- Capital only: **SPA, London Bridge or corporate member**.
- Large and long-term: plan an **own managing agent** for later, starting with turnkey.

### Defence

"Why not just front through a company?" Lloyd's gives the licence network, the rating and the brand. Compare the full cost, including Lloyd's charges and capital, against company-market options.

### Risk

Lloyd's approval of the business plan is not guaranteed, and only 6 SIABs existed at 31 December 2025, against 103 syndicates [certain]. Plan for a fall-back.

---

## How to practise

1. For each scenario, write a one-page answer in 30 minutes.
2. Present it to a colleague acting as the CXO, who pushes back.
3. Check your numbers against the latest Lloyd's results.
4. Keep a log of the objections you could not answer, and research them.

---

## Sources

- [Lloyd's – Half year results 2026](https://www.lloyds.com/insights/media-centre/press-releases/lloyds-announces-half-year-results-2026)
- [Lloyd's – Syndicate in a box](https://www.lloyds.com/about-lloyds/join-lloyds-market/underwriter/syndicate-in-a-box)
- [Lloyd's – Establishing a Syndicate in a box guide (January 2023)](https://assets.lloyds.com/media/afdd223c-1869-4dcf-b6dc-a5b1d0199685/Lloyds-Syndicate-in-a-box-Guide-January-2023-Final.pdf)
- [Artemis – London Bridge reached $2.9bn in 2025](https://www.artemis.bm/news/lloyds-targets-more-flexibility-for-capital-entering-investing-london-bridge-hit-2-9bn-in-2025)
- [Lloyd's – SPA assessment criteria guide](https://assets.lloyds.com/media/8cfedd19-f29c-4196-901b-ae1d59d55ac1/pdf-assessment-criteria-spa-guide-june-2020.pdf)
- [LMA – AI adoption more than doubles across the Lloyd's market (April 2026)](https://lmalloyds.com/ai-adoption-more-than-doubles-across-the-lloyds-market-in-12-months-with-93-of-survey-respondents-building-governance-frameworks/)
