# Deep Dive 4.1 – AI and Agentic AI Across the London Market Lifecycle

| | |
|---|---|
| **Roadmap reference** | Level 4, topic 4.1 |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 6 hours |
| **Related modules** | 09 AI chapter, 26 AI deep dive, 51 DD AI governance |
| **Tags** | [certain] / [likely] / [guessing] |

---

## 1. Basic: three kinds of AI you will meet

| Type | What it does | London example |
|---|---|---|
| **Predictive / machine learning** | Scores, classifies and predicts from structured data | Pricing models, fraud scores, smart follow algorithms |
| **Generative AI (GenAI)** | Reads and writes text, extracts data from documents, summarises | Submission extraction, wording comparison, claim summaries |
| **Agentic AI** | Plans and takes several steps using tools (systems, APIs), within set limits | An agent that reads a submission, checks appetite, pulls external data and drafts a referral note |

**The state of play in 2026** [certain]:

| Source | Key facts |
|---|---|
| **LMA and Barnett Waddingham survey (16 April 2026)** | 39 firms, holding over 60% of stamp capacity. Use more than doubled from about 25% in 2025. 93% have or are building AI governance. Over 60% require human review of AI outputs. 33% have a dedicated AI committee. 54% name one accountable person |
| **Guidewire London Market Tech Barometer 2026** (vendor survey of 250+ brokers) | Top priorities: submission intake (42%) and exposure management (38%). 51% say algorithmic underwriting is already happening. 37% blame fragmented data standards for poor data quality. 55% worry about bias |
| **Bank of England and FCA survey (26 October 2026)** | 86% of UK financial firms use AI. 80% use AI agents. Only 2% give agents broad autonomy |

---

## 2. Use cases by lifecycle stage, with the workflow for each

### 2.1 Submission intake and triage

```mermaid
sequenceDiagram
  participant BR as Broker
  participant IN as Intake agent
  participant DATA as External data
  participant WB as Underwriting workbench
  participant UW as Underwriter
  BR->>IN: Email with slip, SOV, loss runs, survey
  IN->>IN: Classifies documents and extracts key fields
  IN->>DATA: Sanctions, company data, cat and cyber data
  DATA-->>IN: Enrichment
  IN->>WB: Structured risk record with source links
  WB->>WB: Appetite and priority score
  WB->>UW: Ranked queue with summary and gaps
  UW->>UW: Reviews and decides
```

| Value | Controls |
|---|---|
| Triage drops from days to hours [likely]. More quotes per underwriter. Declines are faster | Every extracted field links to its source page. Confidence scores. Human review before quote |

### 2.2 Underwriting and pricing

| Use case | Example | Control |
|---|---|---|
| External data enrichment | Satellite and climate data for property; outside-in security scans for cyber; vessel tracking (AIS) for marine | Data licence and quality checks |
| AI-assisted lead underwriting | **Hiscox and Google Cloud**: a GenAI lead model for sabotage and terrorism. Proof of concept December 2023, live August 2024. Quote time cut "from three days to three minutes". The first risk was placed with WTW [certain] | Underwriter approves every quote |
| Pricing support | Explaining the drivers of the technical price | Model validation |

### 2.3 Follow and facilities

| Use case | Example | Control |
|---|---|---|
| **Algorithmic (smart) follow** | Ki (the Lloyd's algorithmic follow platform) quotes follow lines by API, within portfolio rules [certain on Ki's existence; likely on details] | Portfolio limits, drift monitoring, lead quality rules |

**Value**: lower **admin cost** per follow line. It does **not** cut brokerage.

### 2.4 Policy wording and contract certainty

| Use case | Control |
|---|---|
| Clause comparison against model clauses (LMA, IUA) | Legal review for deviations |
| Silent cyber and exclusion gap checks | Rules-based checks plus GenAI |
| MRC to CDR mapping | Validation at bind |

### 2.5 Delegated authority

| Use case | Value | Control |
|---|---|---|
| Bordereau cleaning, mapping to v5.2 | Weeks of manual work reduced to days [likely] | Rejected-row reports back to coverholders |
| Anomaly detection (out-of-territory, out-of-limit, rate drift) | Breaches found in days | Human review of every flag |

### 2.6 Claims

| Use case | Value | Control |
|---|---|---|
| FNOL intake from emails and documents | Faster first reserve | Human review |
| Coverage check against the structured contract | Consistent decisions | Citations to wording |
| Reserve suggestions | Earlier, more accurate reserves | Claims handler approves |
| Straight-through payment of simple claims | Lower cost | Strict limits, fraud and sanctions checks |

**Note**: the "up to 70% of simple claims resolved in real time" figure has no source. Set the target from the client's own claims mix.

---

## 3. Intermediate: architecture of a governed AI workflow

```mermaid
flowchart LR
 A[Documents and data] --> B[Extraction with source links]
 B --> C[Validation rules and confidence]
 C --> D[Agent steps within tool limits]
 D --> E[Human review and decision]
 E --> F[System of record update]
 F --> G[Logging, monitoring, feedback]
```

| Layer | Design rule |
|---|---|
| Data | Map to the CDR and internal data models, not new formats |
| Model | Choose by task: extraction, classification or reasoning |
| Tools | The agent can only use approved APIs, with read and write limits |
| Human | A person decides on binding, declines, claim payments above limits |
| Logs | Every input, output, source and decision is kept for audit |

---

## 4. Expert: building the value case

**Worked example** [illustrative]: submission intake at a managing agent.
- 20,000 submissions a year, at an average of 45 minutes of handling each before a decision = **15,000 hours**.
- AI extraction and triage cut that to 15 minutes = **10,000 hours saved**, about 6 people.
- Bigger value: an underwriter can quote **15% more risks**. At a 25% hit ratio and a $100k average premium, that is meaningful extra premium **if appetite and capacity allow**.
- Costs: licences, integration, model monitoring, change management.

**Expert rule**: value comes from **capacity and quality**, not only from cutting people. Price the error risk too.

---

## 5. KPIs

| KPI | Why |
|---|---|
| Extraction accuracy by field | Data trust |
| Human override rate | Model quality and trust |
| Submission to decision time | Capacity |
| Quote rate per underwriter | Value |
| Breaches found and time to find them | DA value |
| Claims cycle time and leakage | Claims value |

---

## 6. Common mistakes

1. Starting with a chatbot instead of a workflow.
2. AI pilots on top of fragmented data, with no CDR plan.
3. Autonomous binding or payment without limits.
4. Value cases based only on cutting people.
5. No monitoring for drift once the model is live.

---

## 7. Consultant's toolkit

| Ask the | Question | Why |
|---|---|---|
| CUO | "Where do your underwriters spend time on work that is not judgement?" | Use case selection |
| CDO | "Which data fields would AI need, and are they in the CDR?" | Data readiness |
| CRO | "Which decisions must stay with a person?" | Governance |
| COO | "Which process has the most rekeying?" | First target |

---

## 8. Self-test

1. What did the April 2026 LMA survey find on AI use and human review?
2. When did the Hiscox and Google model go live, and for which class?
3. Why does smart follow not cut brokerage?
4. Name five layers of a governed AI workflow.
5. Why is "70% of claims automated" unsafe to quote?

**Answers**

1. Use more than doubled from about 25% in 2025. Over 60% require human review.
2. August 2024, for sabotage and terrorism.
3. Brokerage is set by market terms. Smart follow reduces the underwriter's admin work only.
4. Data, model, tools, human review, logs and monitoring.
5. No source supports it. Use the client's own claims mix.

---

## 9. Sources

- [LMA – AI adoption more than doubles across the Lloyd's market (April 2026)](https://lmalloyds.com/ai-adoption-more-than-doubles-across-the-lloyds-market-in-12-months-with-93-of-survey-respondents-building-governance-frameworks/)
- [Guidewire – London Market Tech Barometer 2026](https://www.guidewire.com/about/press-center/london-market-tech-barometer-2026)
- [Bank of England – AI in UK financial services 2026](https://www.bankofengland.co.uk/report/2026/artificial-intelligence-in-uk-financial-services-2026)
- [Hiscox – GenAI lead underwriting model goes live](https://hiscoxgroup.com/node/50821)
- [Insurance Journal – Hiscox platform](https://www.insurancejournal.com/news/international/2024/08/13/788125.htm)
- [Lewis Silkin – Lessons from the 2026 BoE and FCA survey](https://www.lewissilkin.com/insights/2026/10/30/key-lessons-from-the-bank-of-england-and-fcas-2026-survey-102o6yl)
