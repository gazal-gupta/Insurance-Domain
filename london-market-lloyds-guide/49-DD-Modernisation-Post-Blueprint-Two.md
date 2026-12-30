# Deep Dive 3.5 – Modernisation After Blueprint Two: What Changed in 2026 and What to Do Now

| | |
|---|---|
| **Roadmap reference** | Level 3, topic 3.5 |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 4 hours |
| **Related modules** | 08 Modernisation, 32 Transformation lessons, 38 DD Infrastructure, 41 DD Settlement |
| **Tags** | [certain] / [likely] / [guessing] |

---

## 1. Basic: the story in five lines

1. **2019–2020**: Lloyd's launched the Future at Lloyd's, then **Blueprint Two**. The plan was to replace central processing with a new digital platform in two phases [certain].
2. **2021–2025**: phase one moved several times, through repeated delays and changes of plan [certain].
3. **March 2026**: the Lloyd's Council approved a review that **sunset the Blueprint Two name and its original vision** (approved 19 March 2026) [certain].
4. **New strategy (2026–2030)**: four drivers, including **"an efficient and flexible marketplace"**. Velonetic, with DXC and the IUA, is refocused on **incremental modernisation and operational resilience** [certain].
5. **What survived**: the **Core Data Record (CDR)**, now v3.3 (May 2026), extended to treaty reinsurance. In October 2026 it was extended to the **full lifecycle** [certain].

---

## 2. Intermediate: why the big-bang plan failed

| Cause | Evidence | Lesson |
|---|---|---|
| **One central cutover for the whole market** | Every firm had to be ready on one date. Dates moved several times [certain] | Build in steps, with value at each step |
| **Weak value case for each firm** | Many firms waited and did not invest internally [likely] | Each firm needs its own business case |
| **Data standards came late** | The CDR matured during the programme [likely] | Fix the data first, then the platform |
| **Complex governance** | Lloyd's, the IUA, LIIBA, the LMA, Velonetic and DXC all held a stake [likely] | Clear decision rights and funding |
| **History repeated** | Kinnect was closed in 2006 after about £70m was spent. The London Market Target Operating Model was stopped [certain] | Market-wide programmes need different methods |

See Module 32 for the full history.

---

## 3. What exists now: the 2026+ landscape

| Element | Status | What firms should do |
|---|---|---|
| **CDR v3.3 and the full-lifecycle CDR** | Live standard. LMG Data Council. Aligned to ACORD [certain] | Capture it at source, at bind |
| **ACORD messages (EBOT, ECOT)** | Standard messages for premium and claims [likely] | Move from LPAN and paper to messages |
| **Placing platforms (PPL, Whitespace)** | Live. Lloyd's API with PPL and LIMOSS [certain] | Integrate by API, not by rekeying |
| **Velonetic central services** | A new central services agreement; incremental modernisation [likely] | Plan for gradual change, and keep resilience |
| **Lloyd's DA systems (DCOM, DDM)** | Live [certain] | Structured binder terms, automated bordereaux |
| **Structured MRC data** | Growing use [likely] | Use structured fields, not free text |
| **AI** | Adoption more than doubled in 12 months (LMA, April 2026) [certain] | Build on clean data, with governance |

---

## 4. The modernisation workflow inside a firm: data first

```mermaid
flowchart LR
 A[1. Baseline: map rekeying and breaks] --> B[2. Capture CDR at bind]
 B --> C[3. Move to EBOT and ECOT messages]
 C --> D[4. API links to placing platforms]
 D --> E[5. Automate bordereaux and reconciliation]
 E --> F[6. Add AI on clean data]
 F --> G[7. Measure value and resilience]
```

| Step | Owner | Typical output | Value measure |
|---|---|---|---|
| 1. Baseline | COO and CTO | A map of the touchpoints where data is retyped | Hours and errors per transaction |
| 2. CDR at bind | Underwriting operations | Structured data | Query rate down |
| 3. Messages | Operations and IT | EBOT and ECOT | Share of transactions by message |
| 4. APIs | CTO | Platform integrations | Time from submission to quote |
| 5. Bordereaux | Head of DA | Automated intake | Days from month end to clean data |
| 6. AI | CUO, CDO | Triage, extraction, checks | Quote capacity, leakage |
| 7. Measure | CFO | Benefits tracking | Admin expense ratio |

---

## 5. Expert: the CTO's dilemma

**Question**: "Lloyd's sunset Blueprint Two. Should we freeze our modernisation budget?"

**I disagree with freezing because** the sunset changed the central platform plan, not the need. The CDR and messaging standards are still the market's direction. Here's what I'd do instead:
Note: central EBOT and ECOT processing was planned under Blueprint Two and is not generally available. Use messages where your counterparty and the service support them [likely].

1. Move budget from "waiting for the central platform" to **your own data readiness**: CDR v3.3 at bind, and EBOT and ECOT.
2. Build **API-ready** underwriting and claims workbenches.
3. Add **operational resilience**: map your dependencies on Velonetic and the platforms, and test workarounds.
4. Fund AI only where the data is ready.

**The risk in freezing** is that you are stuck with manual rekeying, settlement breaks and a higher admin expense ratio. Meanwhile, competitors who invested in data move faster.

---

## 6. KPIs for a modernisation programme

| KPI | Why |
|---|---|
| Rekeying touchpoints per transaction | Core inefficiency |
| CDR completeness at bind | Data readiness |
| Share of transactions by message | Automation |
| Query rate at the bureau | Data quality |
| Bind-to-cash days | Cash |
| Admin expense ratio | Financial outcome |
| Resilience tests passed | Regulatory readiness |

---

## 7. Common mistakes

1. Saying "Blueprint Two is dead, so the CDR is dead." The CDR expanded.
2. Waiting for the centre before fixing your own data.
3. Measuring platform use instead of rekeying.
4. Big-bang internal programmes, repeating the market's mistake.
5. Putting AI on top of poor data.

---

## 8. Consultant's toolkit

| Ask the | Question | Why |
|---|---|---|
| CTO | "Which projects did you pause waiting for Blueprint Two, and which can restart now?" | Recovery plan |
| COO | "How many times is a risk retyped from submission to settlement?" | Baseline |
| CFO | "What is your admin expense ratio, and what share is rekeying and reconciliation?" | Value case |
| CRO | "How long could you operate if Velonetic were down?" | Resilience |

---

## 9. Self-test

1. When was the Blueprint Two sunset approved?
2. What did the CDR become in 2026?
3. Name the four steps of a data-first modernisation, in order.
4. Why freezing the budget is the wrong answer.

**Answers**

1. 19 March 2026.
2. v3.3 in May 2026 (treaty reinsurance) and a full-lifecycle CDR in October 2026.
3. Baseline → CDR at bind → messages → APIs (then bordereaux, AI and measurement).
4. The need for clean data and automation remains, and competitors move ahead.

---

## 10. Sources

- [Insurance Times – Lloyd's sunsets the name and original vision of Blueprint Two](https://www.insurancetimes.co.uk/news/lloyds-sunsets-name-and-original-vision-of-blueprint-two-after-review/1458048.article)
- [Reinsurance News – Lloyd's unveils new strategy after the Blueprint Two sunset](https://www.reinsurancene.ws/lloyds-unveils-new-strategy-as-market-adapts-to-blue-print-two-sunset)
- [Skadden – Lloyd's of London's new five-year strategy](https://www.skadden.com/insights/publications/2026/04/lloyds-of-london-new-five-year-strategy)
- [LMG – CDR v3.3](https://lmg.london/news/data-council-launches-core-data-record-v3-3-supporting-treaty-reinsurance/)
- [Insurance Business – CDR covers the full lifecycle](https://www.insurancebusinessmag.com/uk/news/breaking-news/london-markets-cdr-now-covers-full-insurance-lifecycle-after-five-years-591925.aspx)
- [Clyde & Co – New Velonetic Central Services Agreement](https://www.clydeco.com/en/insights/2026/09/new-velonetic-central-services-agreement)
- [Insurance Times – Kinnect collapse](https://insurancetimes.co.uk/technology-that-went-dotwrong/1330070.article)
