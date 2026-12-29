# Section 19 — Regulatory Requirements by Region: UK, Middle East, US

**Not in the master roadmap · Written from a gap analysis · Full treatment · Refreshed 2 Oct 2026**

> **Why this section exists, stated honestly.** [Section 16 §16.6](./16-reference-sections.md#166-domain-8--responsible-ai--regulation-compressed--45-at-target) carries the entire regulatory treatment in **a five-row table**. One of those rows is "UK · FCA · PRA · ICO · UK AI framework · Consumer Duty" — five acronyms and no obligations. One is "US · NAIC model bulletin · state regulators". **The Middle East does not appear at all.**
>
> That is enough to *name* a regime. It is not enough to classify a use case, tell a sponsor what changes, or answer a regulator. And [Section 18](./18-ai-product-process-documentation.md) puts **regulatory classification at Stage 2** — before anyone writes code — which only works if you know what you are classifying against.
>
> **The stopping condition:** deep enough when you can **take one use case, place it in all three regions, name what changes in the product design, and name which documents each region adds** — without opening a browser.

> ### ⚠️ Read this before quoting anything below
>
> **Every primary regulator domain is blocked by this environment's egress proxy** — `fca.org.uk`, `bankofengland.co.uk`, `content.naic.org` and `difc.com` were all attempted and all refused. Everything here is **search-surfaced and corroborated across independent secondary sources**, which under this guide's [source discipline](./README.md#source-discipline) caps it at **grade B**. **No claim in this section is grade A.**
>
> **Regulatory claims decay faster than anything else in this guide** — §19.3 contains a worked example of a law that was passed, delayed, then repealed and replaced inside two years. **Re-verify at primary source before client use.** [§19.13](#1913-source-ledger) names the primary source for each claim so the check is a lookup, not a research project.

> ### 🗓 Currency — what moved, as of 2 October 2026
>
> This section was last brought fully up to date in mid-2026. **These are the changes since, and the one structural gap closed.** Every row is grade **B** (search-surfaced, corroborated; **no primary regulator or law-firm page could be fetched** — see the ledger).
>
> | When | What happened | Where it lands |
> |---|---|---|
> | 5 Feb 2026 | UK **Data (Use and Access) Act** automated-decision provisions commence — UK GDPR Art. 22 becomes **Arts. 22A–22D** | [UK — what moved](#uk--what-moved-in-2026) |
> | 6 Jul 2026 | FCA publishes the **Mills Review** on AI in retail financial services to 2030 | [UK — what moved](#uk--what-moved-in-2026) |
> | 27 Jul 2026 | **EU Digital Omnibus on AI** (Reg. 2026/1744) in force — high-risk dates **deferred** | [§19.6.1](#1961-the-eu-ai-act--the-reference-regime-for-a-multi-region-product) |
> | 2 Aug 2026 | EU AI Act **Art. 50 transparency** applies; Commission enforcement over GPAI providers begins | [§19.6.1](#1961-the-eu-ai-act--the-reference-regime-for-a-multi-region-product) |
> | 31 Aug 2026 | NAIC exposes **v5.0 of its AI evaluation tool**; comments closed 29 Sep | [US — what moved](#us--what-moved-in-2026) |
> | Mid-Sep 2026 | IRDAI AI working group's three-month remit **expired**; no published recommendations found by 2 Oct | [Section 26](./26-regulatory-requirements-apac.md) |
>
> **The structural gap:** this section covered UK, Gulf and US and treated the **EU AI Act as a passing mention** in three other sections, though it is the regime a multi-region insurer is most likely to design toward. [§19.6.1](#1961-the-eu-ai-act--the-reference-regime-for-a-multi-region-product) closes it.

> **→ [Section 26](./26-regulatory-requirements-apac.md) covers APAC** — India, Singapore and Australia — using **the same eight questions** as [§19.5](#195-the-comparison--eight-questions-three-regions), so one table can carry all six jurisdictions. It adds a second organising question this section did not need: **not just where the obligation attaches, but how finished the regime is.** Two of the three APAC regimes are being written now.

---

## Visual overview — three regions, three different animals

```mermaid
flowchart TB
    subgraph UK["🇬🇧 UNITED KINGDOM"]
        direction TB
        U1["<b>No AI-specific rulebook</b>"] --> U2["Existing frameworks<br/>do the work"]
        U2 --> U3["Consumer Duty · SM&amp;CR<br/>op-resilience · UK GDPR"]
        U3 --> U4["<b>Named senior manager<br/>is personally accountable</b>"]
    end
    subgraph US["🇺🇸 UNITED STATES"]
        direction TB
        A1["<b>No federal framework</b>"] --> A2["NAIC model bulletin<br/><i>guidance, adopted state by state</i>"]
        A2 --> A3["<b>Divergent state regimes</b><br/>CO · NY · CA · TX go their own way"]
        A3 --> A4["<b>Obligation follows your<br/>licensing footprint</b>"]
    end
    subgraph ME["🇦🇪 MIDDLE EAST"]
        direction TB
        M1["<b>Two regimes per country</b>"] --> M2["Onshore<br/><i>central bank</i>"]
        M1 --> M3["Financial free zone<br/><i>DIFC · ADGM</i>"]
        M2 --> M4["<b>Data residency is<br/>the binding constraint</b>"]
        M3 --> M4
    end

    UK --> Q["<b>The question that survives all three</b><br/>who is accountable, on what evidence,<br/>and can you show it?"]
    US --> Q
    ME --> Q

    style Q fill:#0f172a,color:#fff,stroke-width:3px
    style U4 fill:#1e3a5f,color:#fff
    style A4 fill:#1e3a5f,color:#fff
    style M4 fill:#1e3a5f,color:#fff
```

> **The single most useful thing to know about all three regions at once:** none of them asks you to prove the model is accurate. **All three ask who is accountable and whether your oversight is real.** That is the same question the [review standard](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) and the [override rate](./03-trust-adoption-fear-barrier.md#33-trust-engineering) already answer — which means a well-built product is most of the way to compliance in every region, and a compliance-first product is usually neither.

---

## 19.1 The structural difference that explains everything else

Before any instrument, understand the **shape** of each regime. Get this wrong and you will prepare the wrong artifact in the wrong quarter.

| | **UK** | **US** | **Middle East** | *(EU, for contrast)* |
|---|---|---|---|---|
| **Regulatory style** | Principles-based, outcomes-focused, **technology-neutral** | Fragmented — federal gap filled by states | **Data-protection-led**, plus new central-bank guidance | Rules-based, **ex ante**, risk-tiered |
| **Is there an AI-specific law for insurers?** | **No** — and by stated intent | **No federal one.** NAIC bulletin is guidance; some states legislate | **Emerging** — free zones first, onshore following | **Yes** — the AI Act |
| **What actually binds you** | Existing conduct + governance rules | **State insurance law** on unfair discrimination | **Data protection law**, plus residency rules | The Act, by risk classification |
| **Unit of obligation** | The **named senior manager** | The **state you are licensed in** | The **jurisdiction the data sits in** | The **system's risk class** |
| **How you get caught** | Consumer outcome testing, supervisory review | Market-conduct exam, AG enforcement | Data-protection audit, certification | Conformity assessment |
| **The trap** | *"There's no AI rule, so we're fine"* | *"We adopted the NAIC bulletin, so we're done"* | *"We're compliant onshore, so the free zone is fine"* | *"We'll classify at launch"* |

**Read the "unit of obligation" row twice.** It is the row that changes your operating model:

- In the **UK**, compliance attaches to **a person**. Your deliverable is evidence that a named individual understood and controlled the system.
- In the **US**, it attaches to **a licence**. Your deliverable is a matrix of states × lines of business, and the obligation is the union of them.
- In the **Middle East**, it attaches to **where the bytes are**. Your deliverable is an architecture diagram, and the constraint arrives before any product decision.

> **This is why "what are the AI regulations?" is the wrong opening question with a client.** The right one is **"which entities, in which jurisdictions, writing which lines?"** — because the answer determines which of the three shapes above you are in, and therefore what the work is.

---

## 19.2 United Kingdom

### The regulators and what each one owns

| Body | Owns | What it will ask you |
|---|---|---|
| **FCA** | Conduct, consumer outcomes, market integrity | *"Show me the Consumer Duty outcome testing for this AI journey."* |
| **PRA** | Prudential soundness, model risk, governance | *"Where is this in your model inventory, and who validated it independently?"* |
| **ICO** | Data protection, automated decision-making, DPIAs | *"Where is the DPIA, and what is the lawful basis?"* |
| **DSIT + sector regulators** | The cross-economy AI framework | Sets principles; **delegates enforcement to the regulators above** |

### The four instruments that actually bite

**1 · Consumer Duty — the one most underestimated.** It is not an AI rule, which is exactly why it reaches AI so completely. It requires firms to deliver **good outcomes** for retail customers, which converts directly into product requirements:

| Duty outcome | What it demands of an AI product | The artifact |
|---|---|---|
| **Products & services** | The product must suit the target market — including customers the model performs **worst** on | Segment-level evaluation, not headline accuracy |
| **Price & value** | AI-driven pricing must deliver fair value; a model that prices on proxies for vulnerability fails here | Fairness report + pricing rationale |
| **Consumer understanding** | Communications must be clear — an AI-generated explanation must be **accurate and comprehensible** | Output review standard; readability testing |
| **Consumer support** | AI must not make it harder to complain, claim or leave | **Escalation path, staffed** — the same one Gate C checks |

> **The strategic reading: Consumer Duty is already an AI regulation, and it already applies.** A firm waiting for the FCA's AI rulebook before acting has misread the position — the FCA's stated approach is that it does **not** currently plan AI-specific rules, relying instead on existing frameworks. There is no future starting gun. *(Grade B.)*

**2 · SM&CR — where accountability becomes personal.** The senior managers regime attaches responsibility to named individuals. The reported supervisory expectation is that **a senior manager should understand the systems they deploy, and a lack of understanding is no defence.** *(Grade B — corroborated across independent commentary, not read at primary source.)*

> **This single expectation is the strongest argument in this guide for the [review standard](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture).** A named person must sign that they understand what the system does, where it can be wrong, and what happens then. That is not a compliance document — **it is the only form in which the accountability can actually be held.** A senior manager who cannot describe the boundary has accepted a liability they cannot discharge.

**3 · Model risk — and a precision point almost everyone gets wrong.**

⚠️ **SS1/23 — the PRA's model risk management supervisory statement — is titled and scoped for *banks*.** It applies to UK-incorporated banks, building societies and PRA-designated investment firms. **It is not, on its face, binding on insurers.** *(Grade B.)*

**Do not tell an insurance client they must comply with SS1/23.** Tell them this instead, which is both accurate and more useful:

- Insurers' model governance obligations come from **Solvency II** — internal model approval, validation, and the [actuarial function's](./01-insurance-economics.md#14-reserving--and-the-trap-that-catches-ai-programmes) standing — plus general PRA governance expectations.
- **SS1/23 is nonetheless the clearest published articulation of what a supervisor considers good model risk management**, and its five principles — inventory with risk tiering, board-level governance, documented development, **independent validation with effective challenge**, and mitigants for models not fully validated — are what an insurance supervisor is likely to look for by analogy.
- **So adopt it as a standard, not as a compliance obligation.** The distinction matters: one is a choice you can right-size, the other is a bar you must clear.

**4 · UK GDPR / DPA 2018 and the ICO** *(⚠️ materially changed on 5 Feb 2026 — read [UK — what moved](#uk--what-moved-in-2026) before relying on the next sentence)*. DPIAs where triggered, lawful basis, purpose limitation, and the automated-decision-making provisions that bite hardest where **a decision is made with no meaningful human involvement** — which is precisely what the [propose/decide boundary](./02-ai-product-strategy.md) is drawn to prevent. See also [Section 17](./17-ai-product-craft-what-changed.md) on what an erasure request means when the fact is in an agent's memory.

### What the UK is doing next

The FCA has signalled **practical guidance on how existing consumer-protection rules apply to AI**, including clarity on senior-manager accountability, and **a review of how firms use AI in underwriting, claims and consumer services** — including barriers to adoption. *(Grade B.)*

> **Note the second half of that: "barriers to adoption."** A supervisor asking what is stopping firms adopting AI is not a supervisor preparing to restrict it. For a strategist, that is a **market-shaping window** — see [Section 15 §15.1.2](./15-lead-strategist-craft.md#1512-regulatory-consultations--the-cheapest-market-shaping-available) on why consultation responses are the cheapest influence available.

### UK — what moved in 2026

**1 · The "review of barriers to adoption" flagged above has landed: the Mills Review (6 July 2026).** Led by Sheldon Mills and described by the FCA as the first work of its kind initiated by a regulator, it looks to **2030** and identifies four shifts — **firm transformation, new consumer journeys, reshaped competition and market power, and amplified fraud and cyber risk.** It makes **seven recommendations to the FCA Board**, including securing the regulatory perimeter, monitoring the shift towards autonomous models, expanding the FCA's **AI Lab**, laying groundwork for **agentic finance**, and building an **AI-enabled agentic supervisory model**. *(Grade B.)*

> **Read it for what it is: recommendations to the regulator's own board, not rules.** Nothing in it changes a firm's obligations today. What it changes is **where the supervisor's attention is heading** — and two of its themes land directly on insurers: consumers increasingly interacting through **AI agents rather than directly with firms** (see [§08](./08-frontier-future-agenda.md)), and **fraud amplified by synthetic evidence** (see [§33.5](./33-document-and-multimodal-ai.md#335-photographs-of-damage--a-different-problem-wearing-the-same-hat)).

**2 · AI Live Testing is a route to the regulator, not just a programme to read about.** Launched in **September 2025** with technical partner Advai, a second cohort of eight firms was announced in **April 2026**. The FCA's stated stance is unchanged — technology-neutral and outcomes-focused, no AI-specific rulebook. *(Grade B.)* **Whether and when another cohort opens is not something this research could establish — verify on the FCA's AI Lab pages.**

**3 · The automated-decision rule was loosened, and the safeguards are now the control.** From **5 February 2026** (SI 2026/82), UK GDPR Article 22 was replaced by **Articles 22A–22D**. Solely automated decisions with a significant effect are **no longer prohibited by default**: they may rest on any Article 6 lawful basis except *recognised legitimate interests*, **provided** the person is given information, can make representations, can obtain human intervention, and can contest the decision. *(Grade B.)*

| | Before 5 Feb 2026 | From 5 Feb 2026 |
|---|---|---|
| **Default** | Prohibited unless an exception applied | **Permitted** on a lawful basis, with safeguards |
| **What triggers it** | A decision based solely on automated processing with legal or similarly significant effect | **Unchanged** — still *no meaningful human involvement* |
| **What you must build** | Avoid the trigger, or fit an exception | **Four working safeguards**: information, representations, human intervention, contest |
| **Special-category data** | Tighter conditions | ⚠️ *Reported to retain tighter conditions — health data in health and life underwriting is exactly this; **confirm scope with counsel*** |

> **The practical reading, and it is the opposite of what most teams assume:** the rule getting looser does **not** make the human-in-the-loop optional — it makes the **safeguards** mandatory *instead of* the prohibition. A firm that relied on "we avoid solely automated decisions" can now do more, but only if it can **demonstrate a staffed, working route to human intervention and contest** — which is [§45's](./45-the-end-to-end-build-pipeline.md) review-standard owner and [§17.2.2's](./17-ai-product-craft-what-changed.md#1722-the-vulnerability-exception--the-one-case-where-remembering-is-the-obligation) vulnerability routing under another name. **An unstaffed contest route is not a safeguard.**

**4 · The ICO has started to say what "meaningful human involvement" means in practice.** It published a coordinated package on solely automated decision-making on **31 March 2026** (recruitment-focused) and consulted on draft ADM-and-profiling guidance. *(Grade B; the final guidance was not located.)* **Watch the definition of meaningful** — [§27's](./27-end-to-end-agentic-claims.md) rubber-stamp finding (override falling while review duration collapses) is exactly the evidence that separates *meaningful* from *nominal*.

**5 · The ombudsman is seeing AI on the customer's side, and it is changing complaint handling.** The Financial Ombudsman Service, responding to the Mills Review in February 2026, reports consumers increasingly using AI to write complaints — frequently **citing laws and rulings that do not exist** — and estimates from a **small sample** that AI contributed to up to a third of responses to initial assessments. *(Grade B–C; small sample, FOS's own estimate.)* **The design consequence runs both ways:** plan complaints operations for inbound AI-assisted volume and fabricated citations, and **keep the decision and the final response with a trained handler** — AI to detect, log, acknowledge and route.

**6 · The PRA:** AI is reported as a named 2026 supervisory priority. **SS1/23 remains scoped to banks** — the precision point in item 3 above still holds. *(Grade B.)*

### UK — obligation to design consequence

| Obligation | What changes in the product | Document it adds ([§18](./18-ai-product-process-documentation.md#182-the-documentation-set)) |
|---|---|---|
| Consumer Duty | **Segment-level** performance reporting, not a headline number | Fairness report · evaluation results by segment |
| SM&CR | A named signer who can describe the boundary | **Review standard** · decision-rights record |
| Model risk (by analogy) | Inventory entry; **independent** validation | Model inventory · model-risk validation report |
| UK GDPR | Lawful basis; meaningful human involvement | DPIA · data sheet |
| Op resilience | Tested fallback for an important business service | **Framework 11** · runbook |

---

## 19.3 United States

### The three-layer structure

```mermaid
flowchart TB
    F["<b>FEDERAL</b><br/>no comprehensive AI framework for insurance<br/><i>preemption contested</i>"]
    N["<b>NAIC MODEL BULLETIN</b> (Dec 2023)<br/>guidance — <b>binds nobody until a state adopts it</b><br/>~25+ states and DC adopted"]
    S["<b>STATE LAW</b><br/>unfair discrimination statutes · market conduct exams<br/><b>CO · NY · CA · TX run their own frameworks</b>"]
    P["<b>YOUR OBLIGATION</b><br/>= the union across every state you are licensed in,<br/>for every line you write there"]

    F -.->|"gap"| N
    N --> S
    S --> P

    style F fill:#57534e,color:#fff
    style S fill:#78350f,color:#fff
    style P fill:#0f172a,color:#fff,stroke-width:3px
```

**The US is not one jurisdiction and insurance is regulated at state level.** This is the structural fact that makes the US the most operationally expensive of the three regions — not because any single requirement is harsh, but because **you must satisfy the union of fifty-plus regimes**, and they are diverging rather than converging.

### The NAIC Model Bulletin — what it actually requires

Adopted December 2023, it is **guidance and binds nobody until a state adopts it**; reporting as of 2026 puts adoption at roughly **25+ states plus the District of Columbia**, with more in progress. *(Grade B — counts move; verify.)*

Its substance, and it is more demanding than "guidance" suggests:

| Requirement | The product consequence |
|---|---|
| **A written AI Systems Program** | Documentation is the deliverable — this is [§18](./18-ai-product-process-documentation.md#182-the-documentation-set)'s set, by another name |
| **Senior-management and board accountability** | A named signer, again |
| **Risk controls proportionate to use** | The [right-sizing tiers](./18-ai-product-process-documentation.md#183-right-sizing--the-rule-that-stops-this-becoming-bureaucracy) |
| **Validation and testing for bias and errors** | Gold set + [fairness report](./16-reference-sections.md#165-fairness--bias-in-an-insurance-context--full-treatment) |
| **Oversight of third-party AI — you remain responsible** | **Vendor models inside your risk framework, not outside it** |

> **The third-party clause is the one that catches people.** *You remain fully responsible for the AI's behaviour* means a bought model, an embedded vendor feature, or a foundation-model API is **your** model for accountability purposes. If your model inventory lists only what you built, it is incomplete — and [Section 16 §16.6](./16-reference-sections.md#166-domain-8--responsible-ai--regulation-compressed--45-at-target) already flags "vendor models outside the risk framework" as a failure mode. This is the regulation that makes it expensive.

### The four states that go their own way

| State | Instrument | The distinguishing requirement |
|---|---|---|
| **Colorado** | SB21-169 + adopted regulations | **Quantitative testing** for unfair discrimination from ECDIS, algorithms and predictive models. First bit **for life insurers**, with a compliance date reported as **1 Dec 2024** — line-of-business scope matters |
| **New York** | DFS Insurance Circular Letter No. 7 (11 Jul 2024) | **Proxy assessment** — evaluate whether external data correlates with protected-class status, in **underwriting and pricing** |
| **California** | State framework | Own regime; verify current instruments |
| **Texas** | TRAIGA (HB 149), effective 1 Jan 2026 | **Intent-based** prohibitions; AI Council; **regulatory sandbox**; AG enforcement |

*(All grade B.)*

**ECDIS — external consumer data and information sources — is the term of art to learn.** Both Colorado and New York build their regimes around it. If your product enriches a submission or a claim with third-party data, **you are in scope of the thing these regimes are about**, whether or not a model is involved.

> **The Colorado and New York requirements are not "explain your model."** They are: **prove the outcome is not unfairly discriminatory, quantitatively.** That is a *testing* obligation, and it lands on the gold set and the fairness report — not on the model card. A team that has invested in explainability and not in outcome testing has built the wrong artifact for these states.

### The decay exhibit — why this whole section carries a warning

The Colorado AI Act is the cleanest illustration of why regulatory content dates faster than anything else here:

| When | What happened |
|---|---|
| May 2024 | **SB24-205** passed — comprehensive AI act, effective **1 Feb 2026** |
| Aug 2025 | Implementation **postponed** to 30 Jun 2026 |
| May 2026 | **SB26-189** signed — substantially **repeals and replaces** it, effective **1 Jan 2027**, pivoting to disclosure and transparency for automated decision-making in consequential decisions |

*(Grade B.)*

> **A guide written in 2024 citing SB24-205 as the coming standard would now be wrong twice over — wrong on the date, then wrong on the law.** This is not an argument against writing regulatory content. It is an argument for **writing it with the date, the grade and the primary source attached**, so a reader can tell in ten seconds whether it still holds. That is the discipline in [§19.13](#1913-source-ledger).

### US — what moved in 2026

**1 · The federal government has tried to pre-empt state AI law — and insurance has a specific defence.** **Executive Order 14365** (11 December 2025, *Ensuring a National Policy Framework for Artificial Intelligence*) seeks a "minimally burdensome national standard" and to deter conflicting state laws; in **March 2026** the White House followed with legislative-framework recommendations calling for pre-emption of "unduly burdensome" state rules. *(Grade B.)*

The insurance-specific wrinkle: under the **McCarran-Ferguson Act**, state laws regulating the business of insurance generally prevail over federal law **unless Congress specifically legislates otherwise** — and **an executive order is not an Act of Congress**. The NAIC called the order a source of legal uncertainty and, in March 2026, issued an issue brief reaffirming state authority over insurer AI. *(Grade B.)*

> **The design consequence is to do nothing differently.** "Wait for federal pre-emption" is not a strategy: it has not happened, it needs Congress to be effective for insurance, and the state regimes that bite today (CO, NY, TX, the bulletin states) are in force. **Build to the state obligations; treat any federal change as upside.**

**2 · The NAIC is moving from principles to examination tools.** The **AI Systems Evaluation Tool** has been renamed the **AI Risk Evaluation Supplement**; a **12-state pilot** launched on **2 March 2026**, and **v5.0 was exposed on 31 August 2026** with comments due 29 September. The Big Data and AI Working Group is also working through responses to a **request for information on an AI model law**, with uniformity, consumer protection and third-party vendors the recurring themes, and a separate Third-Party Data and Models Working Group has **exposed a proposed framework for vendors of data and models used in P&C pricing and underwriting**, under which the insurer would file the vendor's data or model. *(Grade B; the filing mechanics were truncated in the source and should be read at the NAIC.)*

| What the NAIC is signalling | What to do before an examiner asks |
|---|---|
| Regulators are building a **standard questionnaire** for insurer AI governance | Be able to produce, on one day's notice: the **model inventory (including vendor and foundation models)**, the written AI Systems Program, validation evidence, and the named accountable executive — [§36's](./36-model-risk-management.md) set |
| Insurers remain accountable for vendor models — *"we don't have access to the model internals"* is **not an accepted answer** in an examination | Put **testing, documentation and audit rights** in vendor contracts now ([§13.5.4](./13-core-modernisation-platform-strategy.md#1354-after-signature--the-discipline-nobody-staffs)) |
| A move towards **vendor registration or filing** is being explored; first state implementations are a late-2026 or 2027 prospect on one summary | Treat a vendor that **cannot or will not disclose** how its model works as a **procurement risk**, not an inconvenience |

**3 · New York restated its position in public.** On **16 December 2025** the Acting Superintendent told the Assembly's insurance committees that DFS applies existing, **technology-neutral** law to AI — *"the core regulatory obligations are the same for manual processes as they are for AI models"* — and has built review of new AI systems and datasets into its examinations. *(Grade B.)* **Circular Letter No. 7 (2024) remains the operative instrument for ECDIS and AI in underwriting and pricing.**

**4 · States are legislating the human-decision rule in health claims — fast.** Between **4 March and 5 May 2026** six states enacted limits on health insurers' use of AI in coverage decisions — **Indiana** (HB 1271, effective 1 July 2026: no downcoding on AI output alone), **Washington** (SB 5395: no sole reliance on AI to deny, delay or limit care in prior authorisation), **Utah** (SB 319: disclose AI use in prior authorisation; adverse determinations on independent clinical judgement), plus **Alabama, Georgia and Maryland**. *(Grade B for the six enactments.)* **The unifying principle is the guide's boundary in statute form: AI may assist; it may not be the sole basis for a denial.** [§21](./21-life-health-economics.md) takes the health consequences.

### US — obligation to design consequence

| Obligation | What changes in the product |
|---|---|
| NAIC AI Systems Program | The documentation set becomes **mandatory, not proportionate** |
| Third-party responsibility | **Vendor and foundation models enter the model inventory** |
| CO / NY testing | **Quantitative outcome testing by protected class**, held as evidence |
| State divergence | **A licensing-footprint matrix**, maintained — and a decision about whether to build to the strictest or to gate by state |

---

## 19.4 Middle East

### The structural fact: two regimes inside one country

**This is the thing that most often surprises teams arriving from London or New York.** The UAE runs **onshore** regulation (Central Bank of the UAE) alongside **financial free zones** — the **DIFC** in Dubai and **ADGM** in Abu Dhabi — which have their **own** civil and commercial law, their own data protection law, and their own regulators.

> **An entity in the DIFC and an entity onshore in Dubai are, for these purposes, in different jurisdictions.** A group operating both does not have one compliance position; it has two, and the data flows between them are a regulated matter rather than an internal transfer. **Establish this on day one of any Gulf engagement** — it changes the architecture, not just the paperwork.

### UAE — the instruments

**DIFC Data Protection Regulation 10 — the most specific AI instrument in the region.** Enacted September 2023, reported as entering **full enforcement on 1 January 2026**. It governs processing of personal data by **autonomous and semi-autonomous systems**, and it is unusual in what it demands:

| Requirement | Why it is different from everything else in this section |
|---|---|
| **Certification** — general and system-specific | Most regimes ask you to document. This one contemplates **being certified** |
| **Enhanced obligations for high-risk systems** | A risk-tiered structure, EU-style, inside a data protection law |
| **An appointed Autonomous Systems Officer** for commercial high-risk deployment | **A named role in your org chart** — an organisational design consequence, not a document |

*(Grade B. General certification requirements were reported as awaiting further guidance — **verify current status before relying on this**.)*

> **The Autonomous Systems Officer is the detail to carry into a client conversation.** Every other regime in this section can be satisfied by existing people producing new artifacts. This one requires **a person who does not currently exist in most insurers' org charts**, and hiring or designating them has a lead time. It belongs in a Stage-2 feasibility assessment, not a Gate-C checklist.

**CBUAE guidance for the onshore financial sector.** A Guidance Note reported as issued **February 2026** sets expectations for licensed financial institutions — including insurance — on governing AI and machine learning affecting consumers: **board accountability, model governance, fairness, transparency, human oversight, monitoring and consumer redress.** *(Grade B.)*

**Note how closely that list tracks this guide's spine.** Board accountability is the review standard's signer; human oversight is the override rate; monitoring is the [Day-2](./06-ai-product-management.md#67-expansion--the-ai-product-lifecycle--ai-product-ops) register; consumer redress is [Framework 11](./14-ai-failure-exit-recovery.md#1410-framework-11--the-ai-failure--recovery-plan)'s remediation section. **A team that has built well has most of this already.**

**Data residency — the constraint that dominates architecture.** Reporting on the CBUAE outsourcing framework describes a requirement that a bank's **"Master System of Record", including confidential data, be continuously maintained and stored within the UAE**, with movement requiring both Central Bank approval and the customer's prior written consent. *(Grade B — banking framework; **confirm the equivalent insurance-sector position** before designing to it.)*

> **If residency of that kind applies to your entity, it decides the architecture before any product question is asked.** It is the difference between calling a frontier model API in another region and needing in-country inference — which is exactly [Section 13 §13.5.1](./13-core-modernisation-platform-strategy.md#1351-two-constraints-that-have-hardened-into-strategy)'s point that **sovereign inference is a market-access question, not a use-case unblocker.** In the Gulf it is the most common reason a design that works in London does not survive contact with the region.

### Saudi Arabia — the instruments

| Instrument | Status | What it means |
|---|---|---|
| **PDPL** | In full force since Sep 2023; grace period ended Sep 2024; **enforcement decisions issued** | Data protection is live and enforced, not aspirational |
| **SDAIA AI Ethics Principles** (2023) | Issued | Fairness, transparency, accountability, inclusivity |
| **Generative AI guidelines** (2024) | Issued | Content authenticity, **watermarking** |
| **AI Adoption Framework** (2024) | Issued | Four maturity levels |
| **Draft Responsible AI Policy** | Reported to public consultation **Apr 2026** | **Four risk tiers — critical, high, limited, low** — with proportionate documentation, testing and monitoring obligations |

*(All grade B.)*

> **Two strategist-grade observations.** First, the draft policy's **four-tier risk structure** means the Gulf is converging on risk-tiering as the organising idea — the same shape as the EU AI Act and DIFC Reg 10. **The classification work you do for one region is largely portable**, even where the obligations differ. Second, a **draft in consultation is the cheapest moment to influence a regime** ([§15.1.2](./15-lead-strategist-craft.md#1512-regulatory-consultations--the-cheapest-market-shaping-available)) — and a firm that engaged with the consultation has a credibility asset when the final version lands.

> **The Saudi ecosystem move (August 2026) — a framing the instruments table above does not capture.** Saudi Arabia's *National Insurance Sector Strategy* carries a dedicated **technology, data and AI programme**, aimed at modernising digital infrastructure, improving data availability, enabling **secure sharing of data** and using AI across the sector. On **31 August 2026** the Insurance Authority signed a cooperation agreement with **HUMAIN** (a Public Investment Fund company) to support AI adoption in the sector — exploring its AI computing and ecosystem, **secure access to insurance-sector data**, a **sector-wide data and AI strategy** covering data quality, advanced analytics and digital governance, and **priority use cases**. *(Grade **B**: several outlets; `ia.gov.sa` not read.)*
>
> **What that changes for a strategist.** The Saudi conversation is not only *compliance* (the PDPL, the SDAIA instruments, the draft four-tier policy). It is **ecosystem and infrastructure**: shared sector data, sovereign compute, and use cases chosen at sector level. A proposal that arrives as a single insurer's productivity project is addressing the wrong layer. *Ask first what the sector-level data and compute arrangement will provide, and what the insurer must still own* ([§47](./47-the-insurance-data-model.md), [§40](./40-enterprise-deployment-constraints.md)).

### Middle East — obligation to design consequence

| Obligation | What changes in the product |
|---|---|
| Onshore vs. free zone | **Two compliance positions**; cross-border data flow becomes a design decision |
| DIFC Reg 10 high-risk | Certification path; **an Autonomous Systems Officer appointed** — a hiring lead time |
| CBUAE guidance | Board accountability, human oversight, **consumer redress** — Framework 11 by another name |
| Data residency | **In-region inference and storage**; possibly a different model than elsewhere in the group |
| Saudi risk tiering *(draft)* | Classification at Stage 2, proportionate obligations by tier |

---

## 19.5 The comparison — eight questions, three regions

*Ask the same eight questions of any region and you have a working position. This is the table to reproduce on a whiteboard.*

| | **UK** | **US** | **Middle East (UAE/KSA)** |
|---|---|---|---|
| **1 · Is there an AI-specific instrument for insurers?** | No, by intent | No federal; state-level yes | **Free zones yes** (DIFC Reg 10); onshore guidance |
| **2 · What binds you today?** | Consumer Duty · SM&CR · UK GDPR | State unfair-discrimination law; NAIC where adopted | Data protection law; central-bank guidance |
| **3 · Who is accountable?** | **A named senior manager** | The licensed entity; board + senior management | Board; **plus a designated officer** for high-risk in DIFC |
| **4 · Risk-tiered?** | No — outcomes-based | Not federally; **line- and state-specific** | **Yes** — DIFC now, KSA in draft |
| **5 · Testing obligation?** | Outcome testing via Consumer Duty | **Explicit quantitative testing** (CO, NY) | Fairness expectations; testing per tier |
| **6 · Data residency pressure?** | Low | Low | **High — often decisive** |
| **7 · Third-party models in scope?** | Yes, via outsourcing + model risk | **Yes, explicitly** | Yes, via outsourcing rules |
| **8 · Where does it hurt most?** | Proving oversight is real | **Multi-state divergence** | **Architecture and residency** |

> **Row 8 is the row to lead with in a client conversation**, because it tells them where the money goes. UK spend is on evidence and governance craft. US spend is on testing and jurisdictional coverage. Gulf spend is on **infrastructure** — and that is a capital decision with a lead time, not a documentation exercise.

---

## 19.6 The multi-region product — what actually varies

Most insurers with a Gulf presence also have UK or US operations, so the real question is rarely one region. It is: **build once, or build three times?**

### The design-to-the-strictest fallacy

The instinct is to take the union of all requirements and build to it. **That is usually wrong, for two reasons.**

1. **The strictest requirement in each row belongs to a different region**, so the union is a product no single regulator asked for — and you pay for all of it everywhere.
2. **Some requirements are structurally incompatible with a single build.** Data residency is the clearest: you cannot satisfy in-country storage *and* a single global data platform by being strict. It is an architecture fork, not a stricter setting.

### What is common, and what genuinely forks

| Layer | Common across all three? | Why |
|---|---|---|
| The **boundary specification** | ✅ **Fully reusable** | Every regime wants to know what the model decides |
| The **review standard** | ✅ **Fully reusable** | Every regime wants oversight evidence |
| **Framework 11** | ✅ **Fully reusable** | Every regime wants incident and redress handling |
| Gold set + evaluation | ✅ Mostly | Same asset; US may need **added protected-class slices** |
| Model card / data sheet | ✅ Mostly | Same content, different presentation |
| **Fairness testing** | ⚠️ **Forks** | US demands specific quantitative tests; UK reads it through outcomes |
| **DPIA / privacy** | ⚠️ **Forks** | Different laws, different triggers, different regulators |
| **Named roles** | ⚠️ **Forks** | Senior manager (UK) ≠ board (US) ≠ Autonomous Systems Officer (DIFC) |
| **Data architecture** | ❌ **Hard fork** | Residency is not a configuration |

> **The finding worth putting in front of an executive: roughly the top half of that table is the product, and it is reusable.** The three documents [§18](./18-ai-product-process-documentation.md#183-right-sizing--the-rule-that-stops-this-becoming-bureaucracy) never drops — boundary spec, review standard, Framework 11 — are **the same three artifacts in all three regions**. That is not a coincidence. They encode *what the system may decide, who checks it, and what happens when it is wrong*, and **no regulator anywhere is uninterested in those three questions.**
>
> **Build those once, well, and you are carrying most of a multi-region compliance position in three pages.** The forks are real, but they are narrower than a compliance-led programme will tell you.

### 19.6.1 The EU AI Act — the reference regime for a multi-region product

**Why it sits here and not as a fourth region.** This section is organised by *unit of obligation* in the UK, Gulf and US. The EU AI Act is different in kind: it is a horizontal law that **reaches outputs used in the EU wherever the system sits**, and it is the regime a multi-region insurer is most likely to **design its governance towards**. It belongs in the "what actually varies" discussion.

⚠️ **A grade note before the detail.** The dates below are corroborated across several secondary sources (Lewis Silkin, White & Case, Freshfields and others on the omnibus; no primary page could be fetched). **The Annex III wording is named from the Act as I know it and was cross-checked against search results, not re-read at source.**

**The timeline — and note that one date moved by 16 months.**

| Date | What applies | Status |
|---|---|---|
| 2 Feb 2025 | Prohibited practices; AI literacy duty | In force |
| 2 Aug 2025 | General-purpose AI (GPAI) model obligations | In force |
| **2 Aug 2026** | **Art. 50 transparency** (say you are an AI; label deepfakes; mark synthetic content) · **national authorities and the Commission can enforce** · Commission enforcement powers over GPAI providers | **In force** |
| **2 Dec 2026** | Art. 50(2) machine-readable marking applies to systems **already on the market** on 2 Aug 2026 (new systems must comply from the start) | Upcoming |
| ~~2 Aug 2026~~ → **2 Dec 2027** | **Annex III stand-alone high-risk systems** — which is where life and health insurance sits | **Deferred by the Omnibus** |
| ~~2 Aug 2027~~ → **2 Aug 2028** | **Annex I** high-risk (AI embedded in regulated products) | **Deferred by the Omnibus** |

*The Digital Omnibus on AI is **Regulation (EU) 2026/1744**: proposed 19 Nov 2025, provisional agreement 6 May 2026, adopted by Parliament 16 Jun and the Council 29 Jun, published in the Official Journal 24 Jul, **in force 27 Jul 2026**.* The AI literacy duty survives in softened form: providers and deployers must **take measures to support** staff AI literacy, without guaranteeing any individual's level. *(Grade B.)*

**What it means for an insurer, use case by use case.**

| Use case | Classification under the Act | What applies, and when |
|---|---|---|
| **Life or health — risk assessment and pricing** | **High-risk** — Annex III point 5(c) | Full high-risk obligations from **2 Dec 2027**. Deployers of this category are also expected to carry out a **fundamental-rights impact assessment** *(from the Act as I read it — verify the scope)* |
| **P&C — pricing and underwriting** | **Not** an Annex III head | Not "high-risk" under the Act. **Still bound** by GDPR Art. 22, the IDD, DORA, national unfair-discrimination law and the EIOPA opinion below |
| **Claims triage, settlement, handling** (any line) | Not listed in Annex III | Not high-risk **by listing**. Consumer-protection and GDPR duties unchanged — the [§27](./27-end-to-end-agentic-claims.md) boundary applies regardless |
| **Claims fraud detection** | Outside 5(c) **by scope** — it is not risk assessment or pricing | ⚠️ **Not by exemption.** The fraud carve-out in the Act sits in the *credit* head (5(b)); **insurance 5(c) has none.** A fraud score that feeds life or health risk assessment or pricing can be pulled in |
| **Customer chatbot or voice agent** | Transparency obligation | **From 2 Aug 2026**: people must be told they are interacting with an AI system unless obvious — see [§34](./34-conversational-voice-cx-ai.md) |
| **Generated customer-facing content** (synthetic voice, image, video) | Transparency obligation | Marking and deepfake-disclosure duties — **mostly on the model or system provider**, with deployer disclosure duties; check what your vendor does |
| **Foundation-model API behind any of the above** | GPAI | The **model provider** carries the GPAI duties; you carry the deployer's. Commission enforcement power over providers is live from 2 Aug 2026 |

> **The finding worth carrying: the EU Act is narrower for insurers than its reputation.** Of the insurance use cases in this guide, **only life and health risk assessment and pricing is high-risk by listing.** A P&C carrier's claims, fraud and pricing AI is *not* — and is nonetheless regulated, by instruments that already exist. A team that answers "is it high-risk under the AI Act?" with *no* and stops has missed the other four laws.

**The supervisory lens — EIOPA's opinion (6 August 2025).** EIOPA published an **Opinion on AI governance and risk management** after a consultation that opened 12 Feb 2025. It is addressed to **national supervisors**, covers insurers **and intermediaries**, and **adds no new rules**: it explains how **Solvency II, the IDD, DORA and the GDPR** should be read alongside the AI Act, using a **risk-based and proportionate** approach whose factors include **scale of data processing, sensitivity of the data, and the system's degree of autonomy.** *(Grade B.)* **That third factor is the [autonomy ladder](./27-end-to-end-agentic-claims.md#2722-the-autonomy-ladder-for-a-claim) as a supervisory criterion** — a claims agent that can pay is treated differently from one that can draft.

**DORA sits underneath all of it.** In force for financial entities since **17 January 2025**, it requires contractual guarantees on **data location, audit access and exit rights** for ICT third parties — which is how a foundation-model API becomes a regulated outsourcing relationship ([§13](./13-core-modernisation-platform-strategy.md), [§40](./40-enterprise-deployment-constraints.md)).

**The decay lesson, again.** The high-risk date moved **16 months** four weeks before it would have applied. A team that planned its conformity work to the date was wrong; a team that built the **boundary specification, logging and human-oversight evidence** was not — those artifacts are what every version of the law asks for. **The delay buys time, not an exemption.** Design to the control; treat the date as a project constraint.

**What to do this quarter — five actions, none of which waits for 2027.**

1. **Classify every EU-facing use case** against Annex III at [Stage 2](./18-ai-product-process-documentation.md) — and write down the reasoning for each *not* high-risk call.
2. **Add the AI-interaction disclosure** to every EU-facing chatbot and voice agent now. It applies from 2 Aug 2026 and is the cheapest compliance win in the table.
3. **Inventory your third-party and GPAI dependencies** — the same register [§13](./13-core-modernisation-platform-strategy.md) builds, which the NAIC's third-party direction also wants.
4. **For any EU life or health pricing model:** start the logging design and the impact-assessment work. 2 Dec 2027 is roughly **14 months** from this section's date, and evidence has a lead time.
5. **Map EIOPA's three factors onto your [model-risk tiering](./36-model-risk-management.md#365-tiering-by-materiality)** — scale, sensitivity, autonomy — so one tier scheme serves both.

> **The boundary, applied:** as in every region, **a system may never determine its own classification.** The Act's own structure makes the point sharply — the same model can be high-risk or not depending on whether it is used for *pricing a life policy* or *triaging a claim*. Classification is a human, documented, per-use-case decision made before build.

---

## 19.7 The boundary applied to regulation

*What may the model propose here, and what may only code — or a person — decide?*

| Decision | May a model propose? | Who decides |
|---|---|---|
| **Which regime applies to this entity** | ⚠️ May draft the analysis | **Compliance — human, named** |
| **Regulatory risk classification** | ⚠️ May draft with reasoning | **Compliance signs.** [Stage 2](./18-ai-product-process-documentation.md#181-the-stage-model) |
| **Routing by classification at runtime** | ❌ **Never** | **Deterministic code**, from a stored classification field |
| **Whether a DPIA is triggered** | ✅ May flag the trigger | DPO decides |
| **Drafting the model card / technical file** | ✅ Assemble from real artifacts | **AI PM reviews; the signer signs** |
| **Whether a case is unfairly discriminatory** | ❌ **Never** | **Deterministic statistical test**, specified in advance |
| **Whether this incident is reportable** | ⚠️ May flag | **Compliance decides**, on a clock |

**Two rules carried from [§18](./18-ai-product-process-documentation.md#186-the-boundary-applied-to-documentation), and they matter more here than anywhere:**

> **1 · A model may assemble evidence; it may never attest to it.** A model card drafted by a model is fine. A model card *signed* by a model is not a document — it is a liability.
>
> **2 · A system may never determine its own regulatory status.** The classification is an **input** to the system, stored as a field and enforced by code. The moment a model is asked "am I high-risk?", the control has become part of the thing it controls.

> **The runtime row is the one engineers push back on**, because a classifier that routes by inferred risk looks elegant. It is the single most dangerous design in this section: **a probabilistic component deciding which deterministic controls apply to it.** Classification is set once, by a person, at Stage 2, and read by code thereafter.

---

## 19.8 Documentation deltas by region

*Against [§18's 37-document set](./18-ai-product-process-documentation.md#182-the-documentation-set) — what each region adds or sharpens.*

| Region | Adds | Sharpens |
|---|---|---|
| **UK** | Consumer Duty outcome-testing pack; **fair value assessment** where AI touches pricing | Review standard → **named senior manager**; model inventory → validation with **effective challenge** |
| **US** | **Written AI Systems Program**; quantitative discrimination-testing evidence (CO/NY); **state applicability matrix** | Model inventory → **must include third-party and foundation models**; fairness report → **specified tests, not chosen metrics** |
| **Middle East** | **Data residency and cross-border transfer record**; DIFC certification evidence; **Autonomous Systems Officer appointment** | DPIA → the applicable local law; architecture decision records → **residency as a recorded constraint** |

> **Every one of these is a *delta*, not a new set.** If the base set exists, adding a region is days of work. If it does not, entering a region is a programme. **That is the argument for §18 that a compliance function will make for you.**

---

## 19.9 Metrics

| Metric | Why | Healthy |
|---|---|---|
| **Classification lead time** — Stage 2 to signed classification | The Stage-2 discipline only works if compliance can turn it around | **< 10 working days** |
| **Classification stability** | Classifications changing late means Stage 2 was done badly | **> 90%** unchanged from Stage 2 to Gate C |
| **Third-party model inventory coverage** | The NAIC clause people miss | **100%** of vendor and foundation models listed |
| **Regional delta completion at Gate C** | Whether region-specific work is done or deferred | **100%** for regions at launch |
| **Regulatory horizon items tracked** | Consultations and draft laws — [§15.1.2](./15-lead-strategist-craft.md#1512-regulatory-consultations--the-cheapest-market-shaping-available) | Reviewed **quarterly**, with an owner |
| **Primary-source re-verification age** | This section's own failure mode | **No cited instrument older than 6 months unchecked** |

---

## 19.10 Failure modes

| # | Failure | Detection | Cost |
|---|---|---|---|
| 1 | **"There is no AI regulation here, so we are unconstrained"** | Nobody can name the Consumer Duty consequence | The rules applied all along; findings are retrospective |
| 2 | **Classification at launch, not Stage 2** | Gate C surprises | Re-design at the most expensive moment |
| 3 | **Third-party models outside the inventory** | Inventory lists only in-house builds | **Explicit NAIC exposure**; unowned vendor risk |
| 4 | **SS1/23 cited as binding on an insurer** | A compliance lead corrects you in the room | **Credibility, immediately** — see drill 2 |
| 5 | **Onshore/free-zone distinction missed** | Discovered when data cannot move | Architecture rework |
| 6 | **Residency discovered after architecture** | Late infrastructure spend request | Capital decision with a lead time, taken late |
| 7 | **Designing to the union of all regimes** | Cost with no regulator asking for it | Over-build; slower everywhere |
| 8 | **Explainability built where testing was required** | CO/NY ask for quantitative results, you have SHAP plots | **Wrong artifact**; the obligation is unmet |
| 9 | **Regulatory content not re-verified** | A cited law has been repealed | The [Colorado exhibit](#the-decay-exhibit--why-this-whole-section-carries-a-warning) |
| 10 | **A model classifying its own risk tier** | Nobody can say who set the tier | The control is inside the thing it controls |
| 11 | **Named-role obligations treated as paperwork** | An officer is required and nobody is appointed | **Hiring lead time**, discovered at the gate |
| 12 | **Compliance-led product design** | Every requirement built as a separate feature | A product nobody wants that satisfies everyone |

---

## 19.11 Consulting lens

**Where this converts:** regulatory readiness is one of the few AI topics with a **budget line already attached**. It is also where a lot of low-value work gets sold — a landscape deck that reads like a law-firm summary, from a firm that will not sign it.

**Three ranked options — a multi-region insurer asking "what do we need to do about AI regulation?"**

| | Option | Trade-off |
|---|---|---|
| **1** | **Classify the portfolio, then produce the delta.** Run the eight questions ([§19.5](#195-the-comparison--eight-questions-three-regions)) across the entity/jurisdiction/line matrix, then produce the **regional delta list** against the existing document set. Output: what to build once, what forks, what a region costs | **Strongest.** Bounded, produces a decision, and the reusable-core finding is usually a genuine relief. Requires access to the licensing footprint |
| **2** | **Fix the three that travel.** Build the boundary specification, review standard and Framework 11 to a standard that holds in all three regions, and treat everything else as later delta work | Fast, cheap, defensible. **Under-scopes if residency applies** — that cannot wait |
| **3** | **Regulatory landscape assessment** — the map, the instruments, the gaps | Honest and often what is asked for. **Weakest**: it informs without changing anything, and a law firm does the legal half better. Sell it only as a wedge to option 1 |

> **The positioning that separates you from a law firm:** they will tell the client **what the law says**. You tell them **what it means for the product design and the operating model** — which document, which named role, which architecture fork, which stage of the process. **Neither is a substitute for the other, and saying so out loud earns more trust than claiming the whole territory.**

---

## 19.12 Defense drills

### Drill 1 — the General Counsel

> *"You are not lawyers. Why are you advising us on regulation?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"We are not, and we would not."** Draw the line explicitly: *legal interpretation is yours; what it means for the product design and operating model is ours.* Then demonstrate the difference — DIFC Reg 10 requires an appointed officer, which is **an org-chart and hiring decision** before it is a legal one | **Strongest.** Concedes the point fully and shows the distinct value in one example |
| **2** | **Show the delta table** ([§19.8](#198-documentation-deltas-by-region)). *"You tell us the obligation; we tell you which of the 37 documents changes and who signs it"* | Concrete, and positions you as downstream of counsel rather than parallel to them |
| **3** | **Invite them in.** Propose they own classification and you own the design consequence, jointly at Stage 2 | Slower; builds the relationship that makes every later gate easier |

### Drill 2 — the Chief Risk Officer

> *"Our consultant told us SS1/23 applies to us. You are saying it does not. Which is it?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"It is not binding on you, and you should adopt it anyway — those are different statements and the difference is worth money."** SS1/23 is scoped to banks; your model obligations run through Solvency II and PRA governance. But it is the clearest published statement of what a supervisor considers good model risk management, so **use it as a standard you right-size, not a bar you must clear** | **Strongest.** Corrects without embarrassing the other adviser, and converts a compliance cost into a choice |
| **2** | **Answer with the five principles instead of the instrument.** Inventory with tiering, board governance, documented development, **independent validation**, mitigants for unvalidated models — *"can you evidence these five? That is the real question, whichever document names them"* | Sidesteps the dispute; goes straight to the gap |
| **3** | **"Let us check it at source together."** Read the scope paragraph in the room | Slowest, and unbeatable when the room is genuinely split |

### Drill 3 — the COO, on a Gulf expansion

> *"We are live in the UK. How long to launch the same product in Dubai?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Three questions decide it, and only one of them is about documents."** Onshore or DIFC? Does residency apply to your entity? Is it high-risk under Reg 10 — because that needs **an appointed officer, which is a hiring lead time**? The paperwork delta is weeks; **residency is a capital decision and the officer is a recruitment cycle** | **Strongest.** Reframes the timeline question from compliance to infrastructure and hiring, which is where it actually lives |
| **2** | **"Your boundary spec, review standard and Framework 11 travel unchanged."** Start from what is reusable, then price the fork | Good news first, and true — but risks under-selling the residency problem if you stop there |
| **3** | **"Run a two-week Stage-2 feasibility for the region before committing to a date."** Classification, residency, entity structure | The honest answer when the footprint is unclear, and it is a saleable piece of work |

---

### Drill 4 — the CEO, after the EU delay

> *"The EU pushed the AI Act back to 2027. Can we pause the compliance work?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Pause the date, not the work — and here is why the work is mostly not Act-specific."** The deferral covers Annex III high-risk. It does **not** move the Art. 50 disclosure (live since 2 Aug 2026), GDPR, the IDD, DORA, or the EIOPA opinion — and the artifacts the Act asks for (boundary spec, logging, oversight evidence) are the ones every regulator in this section asks for. **"What changes is the deadline on one workstream, for life and health pricing only."** | **Strongest.** It concedes the true part, narrows the scope to what actually moved, and reframes "compliance" as reusable product work |
| **2** | **"Re-sequence it."** Move life and health conformity work behind the disclosure fix and the inventory, but keep it on the plan for a 2 Dec 2027 date with 14 months of lead time | Practical and CFO-friendly; risks sounding like a pause if the sequencing is not shown |
| **3** | **"The delay may not hold — the Omnibus was agreed after a failed round."** | ⚠️ True and speculative. It invites a forecasting argument you cannot win and does not address the question |

**What loses the room:** treating the deferral as a verdict on the law. A date moved four weeks before it applied is a reason to **build to the control**, not to stop.

---

## Exit checklist — Section 19

- [ ] I can state the **unit of obligation** in each region — person, licence, data location — and what each implies. **(L4)**
- [ ] I can explain why **Consumer Duty is already an AI regulation** without an AI rulebook existing. **(L3)**
- [ ] I know that **SS1/23 is scoped to banks**, and what to tell an insurer instead. **(L4)**
- [ ] I can name the NAIC clause that pulls **vendor and foundation models** into the inventory. **(L3)**
- [ ] I can explain the **onshore vs. free zone** split and why it forks an architecture. **(L4)**
- [ ] I know which **named role** DIFC Reg 10 requires, and why it has a lead time. **(L3)**
- [ ] I can say which artifacts are **fully reusable across all three regions** and why those three. **(L4)**
- [ ] I can explain why a model must **never determine its own regulatory classification**. **(L4)**
- [ ] I can defend the difference between **quantitative outcome testing** and explainability. **(L4)**
- [ ] I can place a **life/health pricing model** and a **P&C claims agent** under the EU AI Act and say which dates and duties apply to each. **(L4)**
- [ ] I can state what the **Digital Omnibus changed** (Annex III/I dates) and what it **did not** (Art. 50, GPAI, GDPR, EIOPA). **(L3)**
- [ ] I can explain why the UK's looser **Art. 22A–22D** makes the human-intervention *safeguards* mandatory rather than the human optional. **(L4)**
- [ ] I can explain why **federal pre-emption is not a reason to wait** for an insurer. **(L3)**
- [ ] **I re-verify at primary source before quoting any of this.** **(L2 — and non-negotiable)**

---

## 19.13 Source ledger

**Grades:** **A** = read at primary source · **B** = search-surfaced, corroborated across independent sources · **C** = single secondary source · **D** = inference or assumption.

⚠️ **There is no grade A in this section.** Every primary regulator domain was attempted and blocked by this environment's egress proxy.

| # | Claim | Grade | Primary source to check |
|---|---|---|---|
| 1 | FCA does not currently plan AI-specific rules; relies on Consumer Duty, SM&CR, op resilience | **B** | `fca.org.uk/firms/innovation/ai-approach` |
| 2 | Senior managers expected to understand systems they deploy; lack of understanding no defence | **B** | FCA/PRA SM&CR materials |
| 3 | FCA guidance on AI + review of AI in underwriting, claims, consumer services signalled | **B** | FCA regulatory priorities publications |
| 4 | **SS1/23 is scoped to banks, building societies and PRA-designated investment firms** | **B** | `bankofengland.co.uk` SS1/23 §1 scope |
| 5 | SS1/23 effective 17 May 2024; five principles incl. independent validation | **B** | SS1/23 |
| 6 | NAIC Model Bulletin adopted Dec 2023; guidance, adopted state by state | **B** | `content.naic.org` AI topic page |
| 7 | ~25+ states and DC adopted as of 2026; CA, CO, NY, TX run own frameworks | **B** ⚠️ *count moves* | NAIC legal adoption map (PDF) |
| 8 | NAIC requires written AIS Program, board accountability, validation, **third-party responsibility** | **B** | Model Bulletin text |
| 9 | Colorado SB21-169; quantitative testing regulation; **life insurers**, 1 Dec 2024 | **B** | Colorado DOI regulations |
| 10 | NY DFS Insurance Circular Letter No. 7, 11 Jul 2024; **proxy assessment** | **B** | `dfs.ny.gov` circular letters |
| 11 | Colorado SB24-205 → postponed to 30 Jun 2026 → **replaced by SB26-189, effective 1 Jan 2027** | **B** | `leg.colorado.gov` |
| 12 | Texas TRAIGA (HB 149) effective 1 Jan 2026; AI Council; sandbox; AG enforcement | **B** | Texas legislature |
| 13 | DIFC Reg 10 enacted Sep 2023; **full enforcement 1 Jan 2026** | **B** | `difc.com` Commissioner of Data Protection |
| 14 | Reg 10: certification, high-risk obligations, **Autonomous Systems Officer** | **B** ⚠️ *general certification guidance pending* | DIFC Regulation 10 text |
| 15 | CBUAE Guidance Note on AI/ML for licensed financial institutions, **Feb 2026** | **B** | `rulebook.centralbank.ae` |
| 16 | CBUAE "Master System of Record" residency requirement | **B** ⚠️ **banking outsourcing framework — confirm insurance-sector position** | CBUAE Outsourcing Regulation |
| 17 | Saudi PDPL in force Sep 2023, grace expired Sep 2024, enforcement decisions issued | **B** | `sdaia.gov.sa` |
| 18 | SDAIA AI Ethics Principles (2023), GenAI guidelines (2024), Adoption Framework (2024) | **B** | SDAIA publications |
| 19 | SDAIA draft Responsible AI Policy to consultation Apr 2026; **four risk tiers** | **B** ⚠️ **draft — may change or not proceed** | SDAIA consultation |
| 20 | UAE onshore vs DIFC/ADGM are distinct legal jurisdictions | **B** — structural, uncontested | DIFC / ADGM founding law |
| 21 | Digital Omnibus on AI = **Reg. (EU) 2026/1744**; OJ 24 Jul 2026; **in force 27 Jul 2026** | **B** | `eur-lex.europa.eu` OJ L; Lewis Silkin 27 Jul 2026, White & Case, Freshfields *(none fetched)* |
| 22 | Annex III high-risk deferred to **2 Dec 2027**; Annex I to **2 Aug 2028** | **B** | Reg. 2026/1744 amending Art. 113 |
| 23 | Art. 50 transparency applies **2 Aug 2026**; Art. 50(2) marking for already-on-market systems **2 Dec 2026** | **B** | Reg. 2026/1744; Commission Art. 50 guidelines |
| 24 | Art. 4 AI literacy softened to a duty to *support* literacy | **B–C** | Reg. 2026/1744 |
| 25 | Annex III 5(c) = life and health risk assessment and pricing; P&C not covered; **no fraud carve-out in 5(c)** (carve-out is in 5(b)) | **B** — wording from the Act as known, cross-checked in three results | AI Act Annex III, points 5(b)–(c) |
| 26 | EIOPA Opinion on AI governance and risk management, **6 Aug 2025**; interpretative, no new rules | **B** | `eiopa.europa.eu` |
| 27 | DORA applies to financial entities from **17 Jan 2025** | **B** | Reg. (EU) 2022/2554 |
| 28 | DUAA principal data-protection provisions commence **5 Feb 2026** (SI 2026/82); Art. 22 → 22A–22D | **B** | `legislation.gov.uk` SI 2026/82 |
| 29 | Special-category data keeps tighter ADM conditions | **C** ⚠️ *single-source, unverified* | UK GDPR Art. 22B as amended — **confirm with counsel** |
| 30 | ICO ADM package 31 Mar 2026; draft ADM/profiling guidance consulted | **B** | `ico.org.uk` |
| 31 | FCA **Mills Review** published 6 Jul 2026; four shifts; seven recommendations | **B** | `fca.org.uk` press release; CMS, Freshfields summaries |
| 32 | FCA AI Live Testing launched Sep 2025; second cohort Apr 2026 (eight firms); technical partner Advai | **B** | `fca.org.uk` press releases |
| 33 | FOS: rising AI-written complaints with fabricated citations; up to a third of initial-assessment responses (**small sample**) | **B–C** | FOS response to the Mills Review, Feb 2026 |
| 34 | **EO 14365**, 11 Dec 2025; Mar 2026 White House legislative-framework recommendations | **B** | `whitehouse.gov` presidential actions |
| 35 | NAIC response; McCarran-Ferguson reverse pre-emption uncertain for an executive order | **B** | NAIC statement; DLA Piper, Carlton Fields analysis |
| 36 | NAIC AI Systems Evaluation Tool → **AI Risk Evaluation Supplement**; 12-state pilot from 2 Mar 2026; v5.0 exposed 31 Aug 2026, comments due 29 Sep | **B** | `content.naic.org` BDAI WG materials; Willkie summary |
| 37 | NAIC third-party data and models framework exposed; filing/registry direction | **B–C** ⚠️ *source text truncated* | NAIC Third-Party Data and Models (H) WG |
| 38 | NY DFS Acting Superintendent testimony, 16 Dec 2025 | **B** | NY Assembly Insurance committee record |
| 39 | Six 2026 state laws on AI in health coverage decisions (IN, WA, UT, AL, GA, MD), 4 Mar–5 May 2026 | **B** | State legislatures; Holland & Knight, Becker's summaries |
| 40 | PRA names AI a 2026 supervisory priority | **B–C** | PRA supervisory priorities letter |
| 41 | Saudi National Insurance Sector Strategy: technology, data and AI programme | **B** | `ia.gov.sa` surfaced by search; not read |
| 42 | Insurance Authority–HUMAIN cooperation agreement, **31 Aug 2026**: AI computing and ecosystem, secure sector-data access, sector-wide data and AI strategy, priority use cases | **B** | Several outlets; `ia.gov.sa` not read |
| 43 | **CBUAE Guidance Note date:** sources give both **11 and 23 February 2026** | **B — discrepancy recorded, not resolved** | Row 15 stands; the date should be read from `rulebook.centralbank.ae` before citing |

**Added in the 2 Oct 2026 refresh (rows 21–40):** none of these was read at a primary source — regulator and law-firm domains were refused by the egress proxy. Rows marked **B** rest on **two or more independent search results agreeing**; **C** on one. One correction made during the refresh is worth recording: an early note wrongly recorded the AI Act's fraud carve-out as applying to insurance. It does not — it sits in the credit head only — and row 25 is the corrected version.

**Not claimed anywhere in this section:** that any of this constitutes legal advice; that the state adoption count is current; that the CBUAE residency requirement applies to insurers in the form described; that the Saudi draft policy will be adopted as drafted.

---

## 19.14 Further reading

- [Section 16 §16.6](./16-reference-sections.md#166-domain-8--responsible-ai--regulation-compressed--45-at-target) — the regulatory map this section expands, and the reframe it inherits
- [Section 18](./18-ai-product-process-documentation.md) — the 37 documents these deltas apply to, and **why classification sits at Stage 2**
- [Section 16 §16.5](./16-reference-sections.md#165-fairness--bias-in-an-insurance-context--full-treatment) — the fairness mechanics behind the US testing obligations
- [Section 13 §13.5.1](./13-core-modernisation-platform-strategy.md#1351-two-constraints-that-have-hardened-into-strategy) — sovereign inference, which residency makes concrete
- [Section 15 §15.1.2](./15-lead-strategist-craft.md#1512-regulatory-consultations--the-cheapest-market-shaping-available) — consultations as the cheapest market shaping
- [Module 17](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-17-global-ai-regulatory-landscape.md) · [Module 6](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-6-ai-risk-ethics-eu-ai-act.md) · [Module 27](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-27-risk-compliance-deployment-governance.md)

---

→ Next: **[Section 20 — The Tool Stack, and the Steps That Run It](./20-tooling-and-the-steps-that-run-it.md)**
← Back to **[Learning Guide home](./README.md)**
