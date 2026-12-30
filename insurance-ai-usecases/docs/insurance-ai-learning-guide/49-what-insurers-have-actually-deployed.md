# Section 49 — What Insurers Have Actually Deployed: How It Works, What It Delivered, What Its Owners Learned

**The evidence layer · Forty-ninth in the [build order](./README.md#build-order) · Real insurance AI in production, read the way a sceptical CFO reads it**

> **Forty-eight sections argue how insurance AI should be built. A client's first question is never about method. It is *"is anyone actually doing this?"* — and until now the guide answered with a constructed insurer.**
>
> **The T-shape stopping condition:** deep enough to **answer "is anyone doing this?" with two or three real, graded examples per pattern; rebuild any case's reasoning in twelve questions; and say, for every reported figure, what it does *not* tell you.** Too deep when you are reproducing a vendor's architecture diagram or arguing over a percentage.

**The measured gap this closes.** Against the forty-eight sections before it (written order):

| Term | Hits, before this section |
|---|---:|
| `AIG` · `Travelers` · `Zurich` · `Ping An` · `ICICI` · `Tawuniya` · `Emirates Insurance` · `Tokio Marine` | **0 each** |
| `Aviva` | 5, none about its underwriting tool (the claims figures in [§27.10.1](./27-end-to-end-agentic-claims.md#27101-what-insurers-publish--and-the-four-numbers-they-do-not)) |
| `Allianz` · `Lemonade` · `AXA` | 3–4 each — one-line exhibits in §27.10.1 and §10.5.1 |
| Any named-insurer *deployment*, described (what it does, how, with what human role) | **0** — the figures were exhibits, not cases |

**The guide could say what a 4.8% drift in settled amount does to a claims case — and could not point to a single real deployment where anyone had reported whether it happened.** This section supplies the deployments, and then applies the same discipline to them.

> **Read this section after [§27.10.1](./27-end-to-end-agentic-claims.md#27101-what-insurers-publish--and-the-four-numbers-they-do-not) and [§10.5.1](./10-ai-economics-value-realisation.md#1051-what-the-public-record-shows-about-value-realisation).** They hold the method (four numbers, four questions). This section holds the cases.

---

## Visual overview — how to read a case before you quote it

```mermaid
flowchart LR
    C["<b>A CLAIM</b><br/>'insurer X cut Y by Z%'"] --> T{"<b>SOURCE TIER</b><br/>who said it, and<br/>was it read at source?"}
    T --> Q{"<b>THE DENOMINATOR</b><br/>one area or the book?<br/>one claim type or all?"}
    Q --> M{"<b>THE MEASURE</b><br/>speed · volume · money paid?<br/>against a holdout?"}
    M --> W["<b>THE WORKING</b><br/>pattern chain · human role ·<br/>rung · scope"]
    W --> V{"<b>VERDICT</b>"}
    V --> V1["<b>QUOTE</b><br/>with source, date,<br/>and scope"]
    V --> V2["<b>QUOTE WITH A CAVEAT</b><br/>'insurer-reported;<br/>no holdout disclosed'"]
    V --> V3["<b>DO NOT QUOTE</b><br/>one source, or<br/>unverified"]

    style T fill:#1e3a5f,color:#fff
    style Q fill:#1e3a5f,color:#fff
    style M fill:#1e3a5f,color:#fff
    style V1 fill:#14532d,color:#fff
    style V2 fill:#78350f,color:#fff
    style V3 fill:#7f1d1d,color:#fff
```

> **The organising finding, stated before the evidence so it can be tested against it:**
>
> ***Every case below reports speed, volume or cost. None reports a holdout. And every one of them kept a named human on the decision that commits the firm.***
>
> The second half is the more useful for a strategist. **Whatever else differs — pattern, market, vendor, scale — the successful deployments are bounded in scope, human-final on the commit, and rolled out in widening rings.** That is [§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works)'s ladder observed in the wild rather than argued.

---

## 49.1 How to read a case — the twelve questions, and the evidence rule

**Twelve questions are put to every case.** Eleven rebuild the reasoning; the twelfth is this guide's addition and the one most worth asking.

| # | Question | Answered in the case card as |
|---|---|---|
| 1 | **Problem** | What was slow, costly or inconsistent |
| 2 | **Data** | What it reads |
| 3 | **Pattern** | The chain, in [§46](./46-choosing-the-pattern.md)'s vocabulary — *inferred from the description, and marked so* |
| 4 | **Architecture** | What is known of the build |
| 5 | **Human role** | Who decides, and at what rung |
| 6 | **Guardrail** | What was reported about control |
| 7 | **Evaluation** | What was reported about testing |
| 8 | **KPI** | What the owner measures |
| 9 | **ROI** | What, if anything, was said about money |
| 10 | **Scalability** | How far it has gone |
| 11 | **Regulatory implication** | What it would mean under the regimes in [§19](./19-regulatory-requirements-by-region.md) and [§26](./26-regulatory-requirements-apac.md) |
| **12** | **What the figure does not tell you** | **Scope, denominator, measure, reporter** |

**The evidence rule.** Insurer, regulator and trade sites are blocked by this environment's egress proxy, so **no case below was read at source and none is grade A.** Each fact was found in several independent search results (grade **B**), or in one (grade **C**, flagged), or could not be verified (listed in [§49.9](#499-the-watch-list--claims-that-did-not-verify)). Three marks recur:

- **Insurer-reported** — the insurer's own results, press release or annual report, as surfaced by search.
- **Vendor-reported** — a supplier's account of a customer. **A customer logo is not a production deployment.**
- **Inferred** — this guide's reading of how it must work. Never presented as the owner's statement.

---

## 49.2 The landscape in one page

*The only systematic public tracker is the **Evident AI Index for Insurance**. Two of its datasets are quoted below; **they have different denominators and must not be compared.***

| Finding (as reported) | Dataset | What it says |
|---|---|---|
| AI use cases up **87%** year on year | Index, 2026 | Activity is growing fast |
| Agentic AI rose from **5% to 25%** of newly disclosed use cases in six months | Index, 2026 | The newest deployments are disproportionately agentic |
| **56%** of agentic deployments are in claims; underwriting and pricing **21%**; customer engagement **21%** | Q4 2025 | Agents begin where rung ≤ 4 is practical ([§22.8](./22-agentic-ai-product-management.md#228-what-is-actually-agent-shaped-in-insurance)) |
| About **40%** of deployments report a tangible outcome; **77%** of those outcomes are productivity; **5%** revenue uplift | Q4 2025 dataset | Cumulative disclosure |
| Only **18%** of *newly announced* Q1-2026 use cases reported any outcome; four in five of those productivity | Q1 2026 tracker ([§10.5.1](./10-ai-economics-value-realisation.md#1051-what-the-public-record-shows-about-value-realisation)) | New deployments disclose less than established ones |
| Allianz ranked first in the 2026 Index | Index, June 2026 | Reported by Allianz |

> **Why 40% and 18% are not a contradiction, and not comparable.** One counts disclosure across deployments over time; the other counts disclosure among *new* announcements in a quarter. **Both say the same thing about the quality of the evidence: even where an outcome is reported, three-quarters of it is time saved, and almost none is revenue, customer outcome or money paid.** A strategist who quotes either number without its denominator has made the error this section exists to prevent.

---

## 49.3 Underwriting in production

### AIG — Underwriting by AIG Assist, and the ontology beneath it

| | |
|---|---|
| **Problem** | Lexington (E&S) underwriters could review only so many submissions; the rest were declined unseen or slow. Reported aim: review more |
| **Data** | Submissions and supporting documents; AIG's internal knowledge; per its annual report, a built **ontology** — a shared model of concepts, processes and data — extended in 2025 to claims |
| **Pattern** *(inferred)* | Document AI → GenAI summarisation and triage → retrieval over guidelines → portfolio analytics; orchestration across agents |
| **Architecture** *(partly reported)* | An ontology as the shared context layer; **trade sources, one tier lower, say the system is built with Anthropic and Palantir technology (grade C)** |
| **Human role** | Underwriters decide; the system helps them review more submissions |
| **Reported outcome** | **370,000+ Lexington submissions by end-2025, up 26%** year on year; **since rollout to Lexington Middle Market Property, the submit-to-bind ratio improved 35%**; an ambition of 500,000 by 2030 |
| **Scale** | Lexington, then extended to claims, with orchestration and portfolio analytics added |
| **Regulatory angle** | US: governed under the NAIC bulletin as a decision-support system; no autonomous decline implied |
| **What the figure does not tell you** | **35% is for one rollout area (Middle Market Property), not the book.** Whether it is relative or in percentage points was not stated in what was found. "Submit-to-bind" moves with appetite, market cycle and broker mix as well as with tooling; **no control group is described** |
| **What it teaches** | *My reading, not the owner's:* the foundation work (the ontology) is reported **next to** the AI, not after it — consistent with the finding that AI readiness starts before the AI layer ([§47](./47-the-insurance-data-model.md), [§48](./48-ontology-knowledge-graphs-and-data-standards.md)) |

**Grade:** **B** for the submission count and the 35%; **C** for the vendor stack. **The claims-side figures in the roadmap this plan absorbed (FNOL "days to hours", coverage review "hours to minutes") were not independently found and are excluded.**

### Travelers — submission automation, then claims, then its own model

| | |
|---|---|
| **Problem** | Registering a new-business submission (Bond & Specialty) was manual: emailed packs, hand extraction, hand entry |
| **Data** | Emailed submissions and attachments |
| **Pattern** *(inferred)* | Document AI extraction **plus prediction of other key data** → structured record in the registration system |
| **Architecture** *(partly reported)* | Built by Travelers' own Bond & Specialty and technology staff on Amazon Web Services |
| **Human role** | Not detailed in what was found; registration is a data-entry step upstream of the underwriter's decision |
| **Reported outcome** | **Registration time from about two hours to about two minutes**; recognised with a fourth Gartner Eye on Innovation award in 2024 |
| **What the figure does not tell you** | It measures **a clerical step**, not an underwriting decision — a good use of the technology (low judgement, high volume, [§16.2's value-density chart](./16-reference-sections.md)), and a **cycle-time** figure, not a quote, bind or premium one. Award submissions are self-reported |
| **What it teaches** | *My reading:* the clearest example of starting where the guide says to start. **The first three steps of the underwriter journey carry most of the value and almost none of the risk** |

Two later Travelers deployments extend the picture, each graded **B** (insurer-reported, multiple outlets):

- **AI Claim Assistant (18 February 2026).** A *fully agentic* voice service built with OpenAI models and its realtime API, taking calls from customers filing **an auto damage claim**. It guides the caller through policy information and the decision whether to file, then **hands over to Travelers' digital experience** for photos, appraisals, repairs and rental. *Stated:* OpenAI was chosen **after extensive testing and benchmarking**; expansion to other lines and interactions is planned. **Note the shape: first notice and guidance by voice; everything that commits the firm stays in the digital and human flow** ([§34.8](./34-conversational-voice-cx-ai.md#348-the-boundary-applied-to-conversation)).
- **TravelersLLM (June 2026)** — covered in [§51](./51-insurance-specific-models-build-adapt-or-buy.md): an insurer-built model, trained on millions of internal documents.

### Hiscox — a lead underwriting model on a specialty line

| | |
|---|---|
| **Problem** | A broker waits days for a lead quote on sabotage and terrorism risks |
| **Data** | Broker submissions; Hiscox's pricing data and rules |
| **Pattern** *(inferred)* | A generative model (Google's Gemini on Google Cloud) assesses whether the risk is in scope and assembles the quote; **pricing and other data are completed in a draft email to the broker** |
| **Architecture** *(partly reported)* | Built by Hiscox AI Laboratories with Google Cloud; proof of concept **December 2023, live August 2024** |
| **Human role** | **The email is "ready for underwriter review".** The underwriter signs off |
| **Scope** | **Renewals of existing risks in the US and Canada only, excluding the New York and Chicago metro areas**; available to all brokers; first risk written with WTW |
| **Reported outcome** | At go-live, quotes **"in a matter of minutes"**. "Three days to three minutes" was the December 2023 **proof-of-concept projection** ("could reduce"), not a measured result. Hiscox reports extending the approach to major property in 2025 |
| **What the figure does not tell you** | It is for **one line, one renewal type, in one geography, with the hardest metros excluded** — the easiest slice of the easiest line, sensibly chosen. **That is the lesson, not the weakness** |
| **What it teaches** | *My reading:* an eight-month path from proof of concept to live, **bounded on three axes at once** (line, renewal-only, geography), with the human review kept. A model for how a Lloyd's-market insurer proves a thing before widening it |

**Grade: B.** Several outlets and Hiscox's own release (as surfaced).

### Aviva — GenAI for life underwriting, with the human on the decision

| | |
|---|---|
| **Problem** | GP medical reports in life applications can run **over 90 pages**; underwriters spend time finding the relevant lines |
| **Data** | GP medical reports — special-category health data |
| **Pattern** *(inferred)* | Generative summarisation grounded in the report, filtering irrelevant material and highlighting the key information |
| **Human role** | **The summaries are reviewed by underwriters, who make the final decision** |
| **Evaluation / control** | Reported: **18 months of testing and controls** before launch; about **1,000 cases processed in test phases** |
| **Rollout** | Individual life from **28 November 2025**; **extended to critical illness and then to income protection in 2026**, completing the individual protection range where a medical report is required |
| **Reported outcome** | "Significantly improving turnaround times" — **no figure** in the sources found |
| **What the figure does not tell you** | There isn't one. **That is informative:** a careful deployment reporting a qualitative benefit and an extensive test period |
| **What it teaches** | *My reading, and the guide's standard example when asked "can GenAI be used safely in underwriting?":* **summary only, human decides, health data handled as such, long testing, then widening rings** (life → CI → IP). Under the EU AI Act, life risk assessment is an Annex III 5(c) head; **whether a summariser used by underwriters falls inside it is a classification question to settle on the facts, not to assume away** — the summary-not-decision design helps the argument and does not end it ([§19.6.1](./19-regulatory-requirements-by-region.md#1961-the-eu-ai-act--the-reference-regime-for-a-multi-region-product)) |

**Grade: B.**

### Zurich — an enterprise operating model more than a product

Reported (grade **B** for these, from Zurich's published material and trade coverage): **agentic AI principles** covering the protection of customer, employee and business data and AI-driven actions; a **2026 agentic hyperchallenge** that produced **218 prototypes from more than 1,000 participants in 40+ countries across four challenges — underwriting, marketing and sales, claims, and actuarial analysis in financial reporting — with ten solutions given sponsor backing to move toward production**; and collaboration with Cytora on agentic AI (May 2026). Sixfold also lists Zurich as a customer (**vendor-reported, C**).

> **What this case teaches is the *funnel*, not a product:** 218 prototypes → ten sponsored. Roughly one prototype in twenty reaching a sponsored production path is a plausible filter, and it is the portfolio discipline of [§09](./09-ai-transformation.md) and [§02.3](./02-ai-product-strategy.md#23-the-allocation-model) made visible. **No outcome figure was found and none is claimed.** Two product names that circulate for Zurich — *Smart Intake* and *MedEeye* — **could not be verified and are excluded** ([§49.9](#499-the-watch-list--claims-that-did-not-verify)).

---

## 49.4 Claims in production

### Allianz — Project Nemo, a multi-agent system with a human on the payment

| | |
|---|---|
| **Problem** | After storms, large numbers of simple **food-spoilage claims** (power outages) arrive at once; each is low value but needs coverage, weather and fraud checks |
| **Data** | The claim, the policy, weather data, fraud signals |
| **Pattern** *(from the description)* | **A central agent coordinating seven specialists** — planner, coverage, weather, fraud, payout, audit and cyber |
| **Architecture** *(reported)* | A modular agentic framework; **built and deployed in under 100 days** |
| **Human role** | **A human adjuster makes the final payment decision** |
| **Scope** | Launched in **Australia, July 2025**, for claims **under AUD 500**; plans to extend the modular framework to other simple, high-frequency claims in travel, motor and property |
| **Reported outcome** | **About an 80% reduction in processing and settlement time**, from days to hours, often within hours |
| **What the figure does not tell you** | It is **cycle time, on one narrow, low-value claim type** — [§27.10.1](./27-end-to-end-agentic-claims.md#27101-what-insurers-publish--and-the-four-numbers-they-do-not) already says so. Nothing found reports settled amount against a holdout, reopens, or complaints |
| **What it teaches** | *My reading:* **the cleanest reported example of rungs in practice** — specialists reading and computing at rungs 1–3, an `audit` agent and a `cyber` agent as controls, and **the commit (rung 6) held by a person**. **Whether the seven-way split passes [§22.7](./22-agentic-ai-product-management.md#227-multi-agent--and-the-org-chart-mistake)'s test** (different tools, permissions or data scopes) cannot be judged from what was reported: the weather, fraud and cyber specialists plausibly do; the planner and audit roles are the ones to ask about. No comparison against one agent plus deterministic checks is reported. 100 days is possible because the claim type is narrow |

**Grade: B.** Several outlets plus Evident's index.

### ICICI Lombard — a claims co-pilot for health adjudicators

| | |
|---|---|
| **Problem** | Health claim documents are long, varied and unstructured; adjudicators spend time reading them |
| **Data** | Hospital documents: diagnosis, clinical presentation, medical history, treatment, laboratory reports |
| **Pattern** *(reported)* | **Azure OCR and Document Intelligence, Azure OpenAI and an indigenous model** structure the documents into categories, to support a **claims co-pilot** |
| **Human role** | **The co-pilot supports the adjudicator**; the decision is theirs |
| **Reported outcome** | Claim processing time **from about 20 minutes to under 10** (about 50%); improved consistency of treatment assessment; reduced fraud, waste and abuse |
| **What the figure does not tell you** | **The case study is written by the vendor (Microsoft)**; "claims processing time" is for a defined process step. FWA reduction is stated without a figure |
| **What it teaches** | *My reading:* a **copilot, not an autonomous settler**, which is why the human-final design is cheap to defend; "consistency of assessment" is the benefit claim worth examining — it is a *quality* measure, and the rare one |

**Grade: B**, vendor-authored.

### Tokio Marine Insurance UAE — document AI against an email inbox

| | |
|---|---|
| **Problem** | Motor claims arrived by email, **up to 600 a day**, each needing dozens of data points extracted by hand from multiple documents |
| **Data** | Emailed claim documents |
| **Pattern** | **Document automation on Kodak Alaris's Info Input platform, powered by Microsoft Document AI** |
| **Human role** | Staff redeployed from data entry to complex cases and judgement |
| **Reported outcome** | **Claims processing time down about 90%; about three times the daily claim volume handled; exceptions down about 60%**; communication to customers within hours rather than days |
| **What the figure does not tell you** | **A press release co-issued with the vendor.** A 90% reduction is for the *registration and extraction* step, which is the part the technology is built to remove — not for the claim's life |
| **What it teaches** | *My reading:* the textbook **document AI → operations** case: [§33.7's ceiling arithmetic](./33-document-and-multimodal-ai.md#337-the-quality-ceiling--the-arithmetic-that-governs-everything) applies, and the exception rate is the number to ask for |

**Grade: B**, vendor press release.

### Ping An — AI at a scale few insurers can borrow

| | |
|---|---|
| **Reported (2025 results, grade B)** | **94% of life policies underwritten within seconds**; AI service representatives handled about **1.7 billion** interactions; P&C **claims savings from smart fraud detection of RMB 10.51 billion**, above RMB 10 billion for the third consecutive year |
| **What the figures do not tell you** | **"Savings" is a self-defined measure**, and "within seconds" describes the cases the system handles straight through — not the share that are referred. The scale rests on an **ecosystem** (a very large captive customer base, a single data estate, regulators and a market structure) a Western insurer cannot copy |
| **What it teaches** | *My reading:* the useful reading is **not "do what Ping An does"**; it is that **long-run, tightly integrated data plus a human-and-AI operating model compounds** — and that the straight-through share of low-risk underwriting can be very high when the product is simple and the data are one's own |

### IAG — announced, not yet delivered

On **27 July 2026** IAG announced a partnership with OpenAI to develop **agentic voice solutions** (OpenAI's *Presence*) for Australian **natural-perils claims**, delivery expected in the first half of FY27, with human oversight retained. **Grade B for the announcement; nothing is yet in production.** Include it for the *reason* it is notable — customer-facing agentic voice in claims, where ASIC has named post-weather claims handling an enforcement priority ([§26](./26-regulatory-requirements-apac.md)) — and **do not cite it as a deployment.**

---

## 49.5 The Middle East — what verified, and what did not

| Insurer | Verified (grade B) | Not verified — excluded |
|---|---|---|
| **Tawuniya** *(Saudi Arabia)* | AI-assisted **health pre-authorisation** and **automated SME pricing**; per its 2024 report, **100+ bots, about SAR 20 million in savings and 21,000+ man-days** of labour removed; a fraud-detection partnership with SAS | The "LLM client risk assessment" and "OCR reimbursement for optical and dental invoices" items quoted in a secondary roadmap — the 2025 report could not be read |
| **Emirates Insurance** *(UAE)* | Snowflake data platform on Azure; **380 hours of work automated over three months**; **UAE-hosted servers for data sovereignty**; portfolio risk analysis by location for storm and flood events; automated reconciliation | The "claims 30–40% faster" figure — not found in any source |
| **Tokio Marine UAE** | See [§49.4](#494-claims-in-production) | — |

> **The Gulf lesson that does verify is the sovereignty one.** Emirates Insurance's case is partly *about* in-country hosting — the residency argument of [§19.4](./19-regulatory-requirements-by-region.md) and [§40](./40-enterprise-deployment-constraints.md) shaping a platform choice. **Saudi's sector-level move — the Insurance Authority's agreement with HUMAIN (31 August 2026) — is the same forces at the ecosystem scale** ([§19](./19-regulatory-requirements-by-region.md)).

---

## 49.6 Vendor solutions in production — and how to read their numbers

*Insurers rarely build everything. Four categories of vendor product appear repeatedly. **None of the figures below is independent; all are vendor-reported and graded C unless noted.***

| Category | Representative products | What they do | Vendor-reported results | How to read them |
|---|---|---|---|---|
| **Submission intake and underwriting** | **Cytora**, **Sixfold**, **Federato**, Kalepa, Planck | Read the submission, match appetite, recommend the next action; Sixfold's *AI Underwriter* (June 2026) can run cases to quote-ready and bind-ready | Sixfold: **50–97% faster processing, hit ratios up 15%+, up to 30% more GWP per underwriter**; Cytora: **4–6× submissions per underwriter on routine risks**; Federato: **first implementation in about 12–16 weeks**, later lines about 8 | "Up to" and "have historically seen" are ceilings from a customer set the vendor chose. **Sixfold lists customers representing $270bn of GWP (Skyward, Zurich, Generali Global Corporate & Commercial, Guardian, Axis, New York Life): a customer is not a production line** |
| **Fraud and claims analytics** | **Shift Technology** (*Shift Claims*, agentic, launched late 2025) | Score claims; flag networks of claims, providers and claimants | AXA Switzerland (already in [§27.10.1](./27-end-to-end-agentic-claims.md#27101-what-insurers-publish--and-the-four-numbers-they-do-not)): ~3% claims-loss reduction, 30% faster, 60% automation | The only reported figure that touches indemnity states **no method** |
| **Damage estimating and subrogation** | **CCC**, **Tractable** | Computer-vision damage estimates; automated inter-carrier reimbursement | CCC: **6,500+ shops, 125+ insurers**; a top-five insurer became its largest customer for AI subrogation | Network size is a *reach* measure, not an outcome |
| **Risk scoring** | **Gradient AI** | Explainable risk scores for claims and underwriting, trained on the carrier's own data | Not quantified in what was found | "Trained on your data" is the right claim; ask for the holdout |
| **Document ingestion into standards** | **ACORD Transcriber** (within ACORD's ADEPT platform), Kodak Alaris | Convert non-standard documents to validated standard messages | ACORD: supports 50+ AI models for ingestion and validation of accounting and claims data | See [§48](./48-ontology-knowledge-graphs-and-data-standards.md#485-the-standards--a-map-and-where-each-sits) for why landing in a standard matters |

**Seven questions to ask a vendor's reference customer** (they work on any of the above):

1. Is the product **live on a line of business**, or in a pilot? *How many cases a week?*
2. What share of cases are **handled end to end** and what share **referred**?
3. What was measured, **against what**, over **how long**?
4. What did the **override or rejection rate** look like in month one, and now?
5. Who owns the **evaluation set** — you or the vendor?
6. What changed in your **underwriters' day**, and what did you do with the time?
7. What would make you **switch off**?

> **The question a vendor cannot answer from a slide is the fifth.** If the evaluation set lives in the vendor's account, the insurer cannot re-run it on the next model version — the lock-in of [§42.10](./42-the-data-flywheel.md#4210-consulting-lens) arriving through a different door.

---

## 49.7 The pattern → real example library

*A CXO who asks "is anyone doing this?" is asking for two or three real examples of the pattern on the table. Here they are, with the grade of each. **Cases in other sections are linked, not repeated.***

| Pattern ([§46.4](./46-choosing-the-pattern.md#464-the-pattern-catalogue)) | Real examples | Best evidence of | Grade |
|---|---|---|---|
| **Document AI** | Tokio Marine UAE · Travelers submission registration · ICICI Lombard claims co-pilot | Removing re-keying; exception handling | B |
| **GenAI summarisation** | **Aviva** (GP reports) · Swiss Re *Life Guide Scout* and *ClaimsGenAI* ¹ | Reading long files with a human decision | B / C |
| **RAG / knowledge assistant** | AXA Secure GPT (Azure OpenAI, 14 countries, change programme in each) ² · Emirates Insurance (internal underwriter assistant, in test) | Internal knowledge, governed access | B / C |
| **Underwriting triage and recommendation** | **AIG** · **Hiscox** · Cytora · Sixfold · Federato | Capacity and response time | B / C |
| **Agentic claims** | **Allianz Nemo** · **Travelers AI Claim Assistant** · IAG *(announced)* | Narrow, low-value, human-on-the-commit | B |
| **Fraud / network detection** | **Ping An** · Shift Technology · Tawuniya (SAS) | Scale of savings; method rarely stated | B / C |
| **Computer vision** | CCC · Tractable · Travelers (aerial and geospatial damage assessment) | Estimating at network scale | C |
| **Ontology and shared context** | **AIG** | Foundation before agents | B |
| **Predictive risk** | Travelers · Zurich · Gradient AI | Models on proprietary data | C |
| **Enterprise AI operating model** | **Zurich** (principles, hyperchallenge, funnel) · Allianz (Evident-ranked) | Portfolio discipline | B |
| **Insurer-built model** | **TravelersLLM** · EXL's insurance LLM (vendor) | Domain adaptation | B / C — see [§51](./51-insurance-specific-models-build-adapt-or-buy.md) |

¹ Swiss Re figures (*ClaimsGenAI flagged more than 1,000 potential irregularities in its first year*) come from a single aggregator site: **grade C, do not quote.** ² Microsoft customer story: vendor-authored, **B/C.**

---

## 49.8 What the cases teach — nine findings to test against any new example

*These are positions (grade D), drawn from the cases above. **They are offered as predictions about the next case you meet, not as laws.***

| # | Finding | Seen in |
|---|---|---|
| 1 | **Scope is narrow first** — one line, one claim size, one geography | Hiscox (one line, renewals, US/Canada ex-metros) · Nemo (< AUD 500) · Aviva (life GP reports) · Travelers voice (auto damage) |
| 2 | **A named human holds the commit** | Aviva · Nemo · Hiscox · ICICI Lombard |
| 3 | **Testing is long where health data or money is involved, short where the claim is narrow** | Aviva 18 months · Hiscox ~8 months · Nemo < 100 days |
| 4 | **Rings widen only after trust** | Aviva life → CI → IP · Travelers voice → more lines · AIG underwriting → claims |
| 5 | **Foundation work is reported beside the AI** | AIG ontology · Emirates Insurance data platform · ACORD standards |
| 6 | **Agentic starts in claims** (56% of agentic deployments) **because rungs ≤ 4 are practical there** | Evident · Nemo · Travelers · IAG |
| 7 | **Speed is reported; money paid is not** | Every case. **None discloses a holdout** |
| 8 | **The model is bought, the context is built** | Azure OpenAI, Gemini, OpenAI, Anthropic as engines; ontologies, data platforms and rules as the insurer's own |
| 9 | **Straight-through share rises where the product is simple and the data are the insurer's own** | Ping An · Travelers registration |

**What would falsify them** (so they are positions, not decoration): a deployment that reports a **signed settled-amount delta against a holdout**; an agent holding **commit authority** on a customer-facing payment at scale; or a successful deployment that **skipped** the narrow-scope ring. Any of the three should revise §49.8, and the date goes in the ledger.

---

## 49.9 The watch list — claims that did not verify

*Recorded so they are not quietly repeated. **Each was found in a secondary roadmap or a single outlet and could not be confirmed.***

| Claim | Where it appeared | What was found instead |
|---|---|---|
| Emirates Insurance claims "30–40% faster" | A secondary roadmap, citing a Snowflake case study | The case study reports **380 hours automated in three months** and in-country hosting; no 30–40% figure |
| Zurich "Smart Intake" and "MedEeye" | A secondary roadmap, citing Zurich's AI page | No source found for either product name |
| Tawuniya LLM client risk assessment; OCR reimbursement | The 2025 annual report, as quoted secondhand | The report was not readable; only pre-authorisation and SME pricing were confirmed |
| AIG claims "FNOL days to hours", "coverage review hours to minutes" | A secondary roadmap | Not independently found; the underwriting figures were |
| Travelers "Wildfire Loss Detector" and "Claim Insights" | A secondary roadmap | Aerial and geospatial damage assessment is plausible and consistent; the product names and the "not the sole source of truth" warning were not independently confirmed (**C**) |
| Swiss Re ClaimsGenAI "1,000+ irregularities" | An aggregator | Single source (**C**) |

> **A watch list is a discipline.** The cost of repeating an unverified figure in front of an insurer's own employee is the loss of the room; the cost of omitting it is nothing.

---

## 49.10 The boundary applied to evidence

| The model may | Only a named human may |
|---|---|
| Search for and summarise a case | **Decide a figure is quotable** — with the source in hand and the grade stated |
| Draft the twelve-question card | **Attest that "inferred" is labelled as inferred** |
| Compare a client's claim with a published one | **Choose which comparator to put in front of a CXO** |
| Flag that a number lacks a denominator | **Remove it** |

> **The hazard specific to this section:** a model summarising press coverage will smooth over the exact thing that matters — *one rollout area, not the book; a vendor, not the insurer.* Every quoted number needs its denominator written beside it before it is allowed into a slide.

---

## 49.11 Metrics

| Metric | Definition | Reads |
|---|---|---|
| **Cases with a denominator stated** | Cited figures with scope, measure and reporter beside them | Target 100%. Below it, you are repeating a headline |
| **Primary-source share** | Cited cases read at source | In this guide, **0%** — because of the environment. The number to improve in a real engagement |
| **Holdout-disclosed cases** | Cases that report a comparison group | **Zero across §49.** The reason to build the holdout in at the start |
| **Watch-list age** | Days since a watch-list item was last re-checked | Stale items either verify or are deleted |
| **Comparator fit** | Whether the case's scope matches the client's | A hospital co-pilot is not evidence for a motor line |

---

## 49.12 Failure modes

| # | Failure | What it looks like | The tell |
|---|---|---|---|
| **1** | **Headline quoting** | "Insurer X cut costs 90%" on a slide | No scope, no measure, no date |
| **2** | **Logo as deployment** | "Zurich uses it" because a vendor lists them | The word *production* is absent |
| **3** | **Wrong comparator** | A claims-registration figure used to justify an underwriting investment | The step measured is not the step proposed |
| **4** | **The unreproducible scale** | "Ping An does X" as a plan for a mid-size insurer | The ecosystem was not mentioned |
| **5** | **Planning on an announcement** | Citing IAG as a deployment | Delivery date is in the future |
| **6** | **Rolling a narrow result to the book** | "35%" read as a portfolio effect | "In the rollout area" dropped |
| **7** | **Trusting the vendor's evaluation** | A bench result the buyer cannot re-run | The test set is not in the client's account |
| **8** | **The unchecked secondary source** | A roadmap's figure repeated because it was tidy | §49.9 exists for this |
| **9** | **Dropping the human** | A case retold as "fully automated" | The sentence about who decides is gone |

---

## 49.13 Consulting lens

**This section is what answers the sceptical sponsor's first question, and it is what protects you from being the person who repeated a number.** The two uses are the same discipline.

| Situation | The move |
|---|---|
| **"Is anyone actually doing this?"** | Give **two or three cases for the pattern on the table** (§49.7), each with *what it does, who decides, and what the figure covers*. **Lead with the smallest, best-bounded** — Aviva, Nemo, Hiscox — before Ping An |
| **A board member quotes a headline** | *"Which part of the process, over what period, against what?"* — then offer the card. **The aim is a better question, not a rebuttal** |
| **A vendor's reference list** | Run the seven questions. **The fifth — who owns the evaluation set — is the one that decides the contract** |
| **A competitor's announcement** | Use the CEO drill in [§46.13](./46-choosing-the-pattern.md#4613-defense-drills): find out what was deployed, which rung, and whether anyone reports a holdout |
| **You are asked for a benchmark** | Offer the denominators, not a number. *"Here is what three insurers report, and here is what each of them does not tell us."* **A client with its own holdout is publishing something almost nobody does** ([§10.5.1](./10-ai-economics-value-realisation.md#1051-what-the-public-record-shows-about-value-realisation)) |

> **The line that earns credibility:** ***"I'd rather give you three things I'm sure of and say what each doesn't show, than ten that sound better."***

---

## 49.14 Defense drills

### Drill 1 — the CEO

> ***"Ping An underwrites 94% of its life policies in seconds. Why can't we?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"Three things are different, and I can quantify the first."** (1) *Straight-through share depends on the product and the data* — a simple, high-volume product on one estate. (2) *Their scale rests on an ecosystem we do not have.* (3) *"Within seconds" describes what is handled straight through, not the referred share.* Then: **"What we can copy is the foundation approach — and Aviva shows the cautious path for a complex product: summary only, human decides, eighteen months of testing."** | Disarms the comparison without dismissing it and offers a replicable case. Needs the cases at your fingertips |
| 2 | *"Their market and regulator are different."* | True, thin, and sounds like an excuse |
| 3 | *"Those numbers are probably marketing."* | ⚠️ May be partly true, cannot be shown, and lands as cynicism |

**What loses the room:** debunking. **A CEO who asks about the best-case benchmark wants to know the gap, not to be told the benchmark is false.**

### Drill 2 — the CFO

> ***"AIG says submit-to-bind improved 35%. Where is that in our plan?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"It's for one rollout area, so I'd treat 35% as a ceiling for the best-fit segment, not a plan."** *"I'd plan on the share of our submissions that look like that segment — and on measuring it against a holdout, because the reported figure doesn't describe one."* Offer to size the segment | Honest about the denominator, and gives a number the CFO can use |
| 2 | *"Let's plan on half."* | A haircut with no basis. It feels prudent and is arbitrary |
| 3 | *"We can't compare ourselves to AIG."* | ⚠️ True and unhelpful; it ends the useful conversation |

**What loses the room:** either extreme — importing 35% whole, or discarding it. **The right move is to find out what proportion of your book resembles the segment.**

### Drill 3 — the Chief Underwriting Officer

> ***"Hiscox went from three days to three minutes. Can you do that for us?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"For a slice, yes — and the slice is the lesson."** *"The three-days figure was their proof-of-concept projection; at go-live they said minutes. Hiscox started with renewals of existing risks on one line, in the US and Canada, leaving out New York and Chicago, with an underwriter reviewing the email. If we choose our equivalent slice well, minutes is plausible; for the whole book it isn't."* Offer to find the slice from your last year of submissions | Takes the claim seriously and turns it into a scoping exercise |
| 2 | *"Three minutes is for quoting; underwriting takes longer."* | Defensible, and loses the opportunity |
| 3 | *"That's an outlier."* | ⚠️ Dismissive, and the CUO knows the market |

**What loses the room:** promising the headline. **You will have set a number for the whole book on the strength of the best slice.**

---

## Exit checklist — Section 49

- [ ] I can give **two or three real, graded examples** for any pattern a CXO names
- [ ] I can rebuild a case in **twelve questions**, including the twelfth: *what the figure does not tell you*
- [ ] I mark every fact **insurer-reported, vendor-reported or inferred** — and never present inference as the owner's statement
- [ ] I can state **why the Evident 40% and 18% are not comparable**
- [ ] I can explain **what AIG's 35% covers** — and what it doesn't
- [ ] I can describe the **Aviva design** as the standard example of safe GenAI underwriting
- [ ] I can describe **Allianz's Nemo** as rungs in practice, with the human on the payment
- [ ] I can run the **seven reference-customer questions**, and know which decides the contract
- [ ] I can state the **nine cross-case findings** and the evidence that would falsify them
- [ ] I can say why a **vendor's customer logo is not a production deployment**
- [ ] I keep a **watch list** of figures that did not verify, and re-check it

---

## 49.15 Source ledger

*Every row: **no case was read at source**; insurer and trade domains were blocked. "Several outlets" means at least two independent search results agreed. All dated October 2026.*

| # | Claim | Grade | Basis |
|---|---|---|---|
| 1 | Evident Index: use cases +87%; agentic 5% → 25% of newly disclosed; 56% of agentic in claims; ~40% report outcomes, 77% of those productivity, 5% revenue | **B** | Trade coverage of Evident's index; `evidentinsights.com` pages seen, **not read** |
| 2 | Only 18% of new Q1-2026 use cases reported any outcome | **B** | As recorded in [§10.5.1](./10-ai-economics-value-realisation.md#1051-what-the-public-record-shows-about-value-realisation). **Different denominator from row 1** |
| 3 | AIG: 370,000+ Lexington submissions, +26%; 35% submit-to-bind improvement in Middle Market Property; 500,000 ambition; ontology extended to claims | **B** | AIG 2025 annual report as surfaced by several search results; document **not read**. Whether 35% is relative or absolute: **not stated** |
| 4 | AIG Assist built with Anthropic and Palantir technology | **C** | A single aggregator |
| 5 | Travelers: registration ~2 hours → ~2 minutes; AWS; Bond & Specialty; Gartner award | **B** | Travelers' award post and trade outlets |
| 6 | Travelers AI Claim Assistant, 18 Feb 2026, OpenAI, auto damage calls, digital handoff | **B** | Press release and several outlets |
| 7 | Hiscox: Gemini on Google Cloud; PoC Dec 2023, live Aug 2024; sabotage and terrorism renewals US/Canada ex-NY/Chicago; 3 days → 3 minutes projected at PoC; "minutes" at go-live; major property added 2025; underwriter review | **B** | Hiscox release and several outlets |
| 8 | Aviva: GP-report summaries; 90+ pages; 18 months of testing; ~1,000 test cases; 28 Nov 2025; extended to CI and IP | **B** | Aviva release and several outlets |
| 9 | Zurich: agentic principles; 218 prototypes, 1,000+ participants, 40+ countries, ten sponsored; Cytora collaboration | **B** | Zurich material and trade coverage |
| 10 | Allianz Nemo: seven agents; < AUD 500; July 2025; < 100 days; ~80%; human final payment | **B** | Several outlets; Evident |
| 11 | ICICI Lombard: claims co-pilot; ~20 → < 10 minutes | **B** | Microsoft customer story (vendor-authored) and Indian trade press |
| 12 | Tokio Marine UAE: −90%, 3× volume, exceptions −60%, up to 600 claims a day | **B** | Press release (Kodak Alaris) syndicated; Gulf News |
| 13 | Ping An 2025: 94%; ~1.7bn; RMB 10.51bn | **B** | Results coverage; `group.pingan.com` **not read** |
| 14 | IAG–OpenAI agentic voice, 27 Jul 2026 | **B** | Company release and trade coverage. **An announcement** |
| 15 | Tawuniya: pre-authorisation, SME pricing; 2024 bots/savings; SAS | **B** | Search summaries of annual reports and press |
| 16 | Emirates Insurance: 380 hours / 3 months; UAE hosting | **B** | Snowflake case study (vendor) |
| 17 | Vendor-reported outcomes (Sixfold, Cytora, Federato, CCC, Shift, ACORD Transcriber) | **C** | Vendor materials and comparison sites; **no independent verification** |
| 18 | Swiss Re Life Guide Scout / ClaimsGenAI | **C** | A single aggregator |
| 19 | The nine cross-case findings | **D — positions** | Drawn from the cases; each with a stated falsifier |
| 20 | The exclusions in §49.9 | **Recorded** | Each searched; each failed to verify |

---

## 49.16 Further reading

| Where | What it adds |
|---|---|
| [Section 27 §27.10.1](./27-end-to-end-agentic-claims.md#27101-what-insurers-publish--and-the-four-numbers-they-do-not) | The four numbers a CFO should ask for |
| [Section 10 §10.5.1](./10-ai-economics-value-realisation.md#1051-what-the-public-record-shows-about-value-realisation) | The four questions, and Evident's Q1 finding |
| [Section 46](./46-choosing-the-pattern.md) | The patterns these cases instantiate |
| [Section 22 §22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works) | The ladder the cases sit on |
| [Section 21](./21-life-health-economics.md) | Why Aviva's design is also a classification argument |
| [Section 34](./34-conversational-voice-cx-ai.md) | The voice boundary that Travelers' claim assistant respects |

---

→ Next: **[Section 50 — One Product, End to End](./50-specialty-submission-to-quote-end-to-end.md)** — one product, end to end, in underwriting
← Back to **[Learning Guide home](./README.md)**
