# Deep Dive 4.2 – AI Risks, Bottlenecks and Governance at a Managing Agent

| | |
|---|---|
| **Roadmap reference** | Level 4, topic 4.2 |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 4 hours |
| **Related modules** | 26 AI deep dive, 48 DD Regulation, 50 DD AI lifecycle |
| **Tags** | [certain] / [likely] / [guessing] |

---

## 1. Basic: what can go wrong

| Risk | Example in London | Impact |
|---|---|---|
| **Hallucination** | A GenAI summary states a deductible that is not in the slip | Wrong quote or claims decision |
| **Data quality** | Extraction from a poor SOV | Wrong exposure and pricing |
| **Bias and fairness** | A model treats some insured groups unfairly | Consumer Duty breach (UK retail DA) |
| **Model drift** | A smart follow model trained on hard-market data in a soft market | Rate erosion |
| **Third-party risk** | Reliance on one cloud AI provider | Resilience and concentration (CTP) risk |
| **Data privacy and confidentiality** | Client data sent to an outside model | UK GDPR breach, broker trust |
| **Cyber** | Prompt injection through documents | Data leakage, wrong actions |
| **Accountability gap** | No one owns the AI decision | SM&CR failure |

**The number one trap** [certain on the survey figure]: 37% of London brokers blame **fragmented data standards** for poor data quality. An AI pilot built on that data will fail. Always pair AI with a data foundation and CDR alignment.

---

## 2. Intermediate: the regulatory position

| Rule or body | What it means for AI |
|---|---|
| **PRA and FCA** | Principles-based. No AI-specific rulebook. Existing rules apply: SM&CR, Consumer Duty, operational resilience, outsourcing (SS2/21), data protection [certain] |
| **SS1/23** | Model risk principles for **banks** only. Insurers are **out of scope**, but can borrow its principles (model inventory, tiering, validation, independent review) [certain] |
| **Solvency UK internal models** | Strict validation applies to capital models. AI used inside them is covered [likely] |
| **FCA AI good and poor practice** | Published guidance on governance, testing, explainability and oversight [certain] |
| **EU AI Act** | Can apply to Lloyd's Brussels activities and EU customers. Some insurance uses are high-risk, for example life and health pricing for individuals [likely] |
| **Lloyd's** | Expects governance within its Principles. AI touches the underwriting, claims and risk management principles [likely] |

---

## 3. The governance framework: what to build

```mermaid
flowchart TD
 A[Board and accountable SMF] --> B[AI governance committee]
 B --> C[AI policy and risk appetite]
 C --> D[Use case inventory and risk tiering]
 D --> E[Design controls: data, human review, limits]
 E --> F[Validation and testing before go-live]
 F --> G[Monitoring: accuracy, drift, overrides, incidents]
 G --> B
```

| Element | What good looks like |
|---|---|
| **Accountability** | One named senior manager (SMF). Survey: 54% name one person, and 33% have a dedicated committee [certain] |
| **Policy** | Allowed and banned uses, data rules, approval routes |
| **Inventory and tiering** | Every model and use case listed and tiered (high, medium, low) by impact |
| **Human in the loop** | Required for binding, declines, claim payments above limits, coverage decisions. Survey: over 60% mandate human review [certain] |
| **Validation** | Accuracy tested against a labelled sample before go-live. Independent review for high tiers |
| **Explainability** | Outputs cite the source documents |
| **Monitoring** | Accuracy, overrides, drift, complaints, incidents. Reported monthly |
| **Third parties** | Contract terms on data use, location, security and exit. Concentration review |

**Who owns AI governance?** [certain] The survey shows ownership spread across the CDO, CRO, legal and compliance. The "44% CTO" figure in some roadmaps has **no source**. Do not quote it.

---

## 4. Lloyd's workflow: approving a GenAI triage tool

```swimlane
title: Approving a GenAI triage tool (illustrative example)
lanes: Sponsor and SMF | AI committee | Risk and compliance | Data protection | Validation team
1 | Propose the use case | Triage only, no binding | The underwriting sponsor asks to use AI to extract and sort submissions. The tool cannot bind.
2 | Ask for risk rating | Committee intake | The AI committee asks risk and compliance to rate the use case.
3 | Set the risk tier | Medium, human review | Risk rates it medium. A person must review the output.
4 | Check data use | DPIA and transfers | Data protection completes a Data Protection Impact Assessment (DPIA) and approves with controls.
*5 | Test the tool | 500 labelled examples | Validation reports 96% field accuracy, with errors flagged by a confidence score.
2 | Recommend go-live | With monitoring | The committee recommends go-live to the accountable Senior Manager (SMF).
*1 | Approve the pilot | Monthly reporting | The SMF approves a pilot with monthly reporting.
```

---

## 5. Expert: answering the CRO's objections

| Objection | Answer |
|---|---|
| "It will hallucinate." | Use citation-linked extraction. The person checks the cited source. Run accuracy tests by field |
| "The PRA will object." | Map the design to SM&CR, operational resilience and outsourcing rules. Borrow SS1/23 principles. Keep a model inventory |
| "Our data will leak." | Use enterprise contracts with no training on our data, UK or EU hosting, and a DPIA |
| "Who is accountable?" | A named SMF, the AI committee and the use case owner |
| "What if it is wrong at scale?" | Limits, sampling, kill switch, incident process |

---

## 6. Insuring AI: a new risk class [likely]

- New products cover AI performance failure, errors and third-party liability from AI use. Lloyd's Lab and syndicates are active in this area.
- Underwriting needs new data: model type, use, controls, testing and incident history.
- Existing covers (PI, cyber, D&O, product liability) may respond to AI losses without saying so. This is "silent AI", similar to silent cyber.

---

## 7. KPIs

| KPI | Why |
|---|---|
| Use cases in the inventory, by tier | Coverage |
| Use cases live without validation | Control gap (target zero) |
| Override rate by use case | Quality |
| AI incidents and time to fix | Risk |
| Training completed by users | Culture |

---

## 8. Self-test

1. Does SS1/23 apply to a managing agent?
2. Name five elements of an AI governance framework.
3. What share of Lloyd's firms mandate human review, according to the 2026 survey?
4. What is "silent AI"?
5. Which roadmap figure about AI governance owners should you not quote?

**Answers**

1. No. It applies to banks. Its principles can be borrowed.
2. Any five of: accountability, policy, inventory and tiering, human in the loop, validation, explainability, monitoring, third-party management.
3. Over 60%.
4. AI-related loss covered by a policy that does not mention AI.
5. "44% assign AI governance to the CTO". It has no source.

---

## 9. Sources

- [LMA – AI adoption more than doubles across the Lloyd's market (April 2026)](https://lmalloyds.com/ai-adoption-more-than-doubles-across-the-lloyds-market-in-12-months-with-93-of-survey-respondents-building-governance-frameworks/)
- [LMA – Survey on AI underwriters' views of AI loss scenarios](https://lmalloyds.com/lma-survey-maps-underwriters-views-of-ai-loss-scenarios-across-key-lines/)
- [FCA – AI in financial services: good and poor practice](https://www.fca.org.uk/publications/good-poor-practice/ai-financial-services)
- [Lewis Silkin – FCA AI good and bad practice](https://www.lewissilkin.com/insights/2026/10/23/building-ai-the-right-way-fca-shares-good-and-bad-practice-102o6ay)
- [Bank of England – SS1/23 Model risk management principles for banks](https://www.bankofengland.co.uk/prudential-regulation/publication/2023/may/model-risk-management-principles-for-banks-ss)
- [Bank of England – AI in UK financial services 2026](https://www.bankofengland.co.uk/report/2026/artificial-intelligence-in-uk-financial-services-2026)
- [Guidewire – London Market Tech Barometer 2026](https://www.guidewire.com/about/press-center/london-market-tech-barometer-2026)
