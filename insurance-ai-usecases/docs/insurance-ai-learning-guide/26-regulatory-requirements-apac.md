# Section 26 — Regulatory Requirements: APAC

**Not in the master roadmap · Written from a gap analysis · Full treatment · Status-checked 2 Oct 2026**

> **Why this section exists, stated honestly.** [Section 19](./19-regulatory-requirements-by-region.md) covers the UK, Middle East and US — the three regions it was asked for. A search across the guide's twenty-five sections for everything east of the Gulf returns nothing:
>
> | Term | Files, across 25 sections |
> |---|---:|
> | `IRDAI` · `DPDP` · `India` | **0** |
> | `APAC` · `Asia` | **0** |
> | `MAS` · `Singapore` | **0** |
> | `APRA` · `Australia` | **0** |
>
> That is a hole against the stated positioning rather than an omission of detail. A profile framed for **Lloyd's / London Market, GCC and APAC** cannot answer an Indian or Singaporean regulator from a guide that has never named one.
>
> **The stopping condition:** deep enough when you can **place a use case in India, Singapore and Australia, say what each regime demands of the product design, and say which of the three will change under you while you build.**

> ### ⚠️ This section decays faster than anything else in the guide
>
> **India's insurance AI framework is being written as this is read.** IRDAI convened an AI working group in **June 2026** with a three-month mandate; its recommendations are expected to become the sector's first formal AI governance framework. Singapore's AI Risk Management guidelines closed consultation in **January 2026** and are expected to finalise during 2026. **Two of the three regimes below are in motion.**
>
> Every primary regulator domain is blocked by this environment's egress proxy, so everything here is **search-surfaced and grade B at best**. [§26.10](#2610-source-ledger) names the primary source per claim. **Re-verify before any client use — and for India, assume the position has moved.**

> ### 🗓 Status check — 2 October 2026
>
> | Regime | Where it stood in mid-2026 | **What a search on 2 Oct 2026 found** |
> |---|---|---|
> | **India — IRDAI AI working group** | Constituted 17–18 Jun 2026; seven members; three-month remit | The remit **expired in mid-September.** **No published recommendations or draft framework were found.** Treat it as *overdue, not absent* — working-group reports often surface as an exposure draft rather than a finished framework |
> | **Singapore — MAS AI Risk Management Guidelines** | Consultation closed 31 Jan 2026; expected to finalise in 2026 | **No final version was found.** The **AI Risk Management Toolkit** was published on **20 Mar 2026** (see below) |
> | **Australia — CPS 230** | In force since 1 Jul 2025 | Unchanged; no new AI-specific instrument found |
>
> *(Grade B for the dated events; the "none found" rows are a **negative result from search**, which is weaker than a positive one — a document can exist and not surface. Check the regulators' pages directly.)*

---

## Visual overview — three regimes at three different stages

```mermaid
flowchart TB
    subgraph IN["🇮🇳 INDIA — being written now"]
        direction TB
        I1["<b>IRDAI AI working group</b><br/><i>convened Jun 2026</i>"] --> I2["DPDP Act +<br/>Apr 2026 cyber guidelines<br/><b>already bite</b>"]
        I2 --> I3["<b>Build for a rule<br/>that does not exist yet</b>"]
    end
    subgraph SG["🇸🇬 SINGAPORE — telegraphed years ahead"]
        direction TB
        S1["FEAT 2018 → Veritas →<br/>MindForge"] --> S2["<b>AI Risk Management<br/>guidelines</b><br/><i>+ 12-month transition</i>"]
        S2 --> S3["<b>No excuse for<br/>being surprised</b>"]
    end
    subgraph AU["🇦🇺 AUSTRALIA — already applies, unnamed"]
        direction TB
        A1["CPS 230 · CPS 234 ·<br/>CPG 235 · CPS 510"] --> A2["<b>None of them says<br/>“artificial intelligence”</b>"]
        A2 --> A3["<b>Captured the moment it<br/>underpins a critical operation</b>"]
    end

    IN --> Q["<b>§19 asked: what is the unit of obligation?</b><br/>APAC asks a second question —<br/><b>what stage is the regime at,<br/>and what posture does that demand?</b>"]
    SG --> Q
    AU --> Q

    style I3 fill:#78350f,color:#fff
    style S3 fill:#14532d,color:#fff
    style A3 fill:#7f1d1d,color:#fff
    style Q fill:#0f172a,color:#fff,stroke-width:3px
```

> **The organising difference, and it is not the one §19 used.** The UK, US and Middle East differ in **where the obligation attaches** — a person, a licence, a jurisdiction. India, Singapore and Australia differ in **how finished the regime is**, and each stage demands a different posture:
>
> | Stage | Posture it demands |
> |---|---|
> | **Being written** *(India)* | **Design for auditability you cannot yet specify.** Build what any plausible framework will ask for |
> | **Telegraphed** *(Singapore)* | **Use the runway.** The requirements are public years ahead; arriving unprepared is a choice |
> | **Already applying, unnamed** *(Australia)* | **Assume you are in scope.** The trap is reading a standard that never says "AI" and concluding it is not about you |

---

## 26.1 India — building while the rules are being written

### What is in motion

**IRDAI convened a seven-member AI working group in June 2026 with a three-month mandate**, expected to produce the sector's first formal AI governance framework. Reporting indicates the group will map current AI deployment across regulated entities and propose an **ethical, explainable AI framework**, with **claims processing and fraud detection named as priority areas**. *(Grade B.)*

### What already binds you, framework or not

**This is the part that gets missed.** The absence of an AI-specific framework is not an absence of obligation:

| Instrument | What it demands |
|---|---|
| **DPDP Act** *(Digital Personal Data Protection)* | Consent, purpose limitation, data-principal rights, breach notification — **the personal-data spine** |
| **IRDAI information & cyber security guidelines** *(Apr 2026)* | Technical and organisational measures, with compliance beginning in the current financial year |
| **Existing conduct and product regulation** | Policyholder protection, claims settlement timelines, product filing |

> **The combination is the point.** Reporting characterises insurers deploying AI in India as operating under **real audit-trail obligations rather than vague best-practice guidance** — because DPDP and the cyber guidelines together already require evidence, even before an AI framework names it. *(Grade B.)*

### What to build now, before the framework lands

**The strategist's move in a regime under construction is to build what *any* plausible framework will ask for**, and every one of these is already in this guide:

| Build now | Because any framework will ask for it | Where |
|---|---|---|
| **A model inventory** including vendor models | No regime has ever asked for less | [§18](./18-ai-product-process-documentation.md#182-the-documentation-set) |
| **Explainability for adverse decisions** | IRDAI's mandate names *explainable* explicitly | [§16.5](./16-reference-sections.md#165-fairness--bias-in-an-insurance-context--full-treatment) |
| **Contemporaneous audit trail** | The DPDP + cyber combination already implies it | [§18 architecture](./18-ai-product-process-documentation.md#architecture--the-document-plane-and-the-runtime-plane) |
| **A review standard with a named signer** | Accountability is in every regime on earth | [§03](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) |
| **Fairness testing on claims and fraud** | The two areas IRDAI named as priorities | [§16.5](./16-reference-sections.md#165-fairness--bias-in-an-insurance-context--full-treatment) |

> **The claims-and-fraud emphasis is a planning signal worth acting on.** A regulator naming those two as priority areas is telling you where the first supervisory attention will land. **An Indian insurer sequencing its AI portfolio should expect its fraud model to be examined before its submission extractor** — which changes what you evidence first, not what you build.

**And the honest caution for a consultant:** in a regime being written, **do not tell a client what the rule will say.** Tell them what every plausible version will require, and that the difference is worth a quarterly re-check. Confident prediction here is how advisers lose credibility six months later.

---

## 26.2 Singapore — the most telegraphed regime in the world

### The lineage matters, because it is why nothing here is a surprise

```mermaid
flowchart LR
    F["<b>FEAT</b> 2018<br/><i>fairness · ethics ·<br/>accountability ·<br/>transparency</i>"] --> V["<b>Veritas</b><br/><i>fairness assessment<br/>methodology</i>"]
    V --> M["<b>Project MindForge</b><br/><i>GenAI risk</i>"]
    M --> G["<b>AI Risk Management<br/>guidelines</b><br/><i>consulted to Jan 2026</i>"]
    G --> T["<b>+12-month<br/>transition</b>"]

    style G fill:#1e3a5f,color:#fff
    style T fill:#14532d,color:#fff
```

**MAS published the FEAT principles in 2018** — fairness, ethics, accountability, transparency — then built the **Veritas** initiative around fairness assessment methodology, then **Project MindForge** for generative AI risk. The **Consultation Paper on Guidelines on Artificial Intelligence Risk Management** was released in November 2025 with comments closing 31 January 2026. *(Grade B.)*

**What the proposed guidelines cover**, per the consultation: supervisory expectations on **oversight of AI risk management**, **risk management systems, policies and procedures**, **AI life-cycle controls**, and **the capability and capacity** needed to use AI. They are proposed to apply to **all financial institutions**, insurers included. *(Grade B.)*

### The two features that change how you plan

| Feature | Consequence |
|---|---|
| **Supervisory expectation, not statute** | Enforced through **inspection and supervisory review** rather than penalty in the first instance — so the question is *"can you show us"*, continuously |
| **A 12-month transition on finalisation** | ⚠️ **A deadline you can schedule against.** Reported as the industry's adjustment window once promulgated |

**A practical thing exists now: the MAS AI Risk Management Toolkit (20 March 2026).** Launched for the financial sector and described as developed collaboratively by a consortium of leading institutions and industry partners. *(Grade B.)* **Its status matters and is easy to get wrong:** a toolkit that supports the proposed guidelines is **not** the guidelines, and it is not a safe harbour. Use it as **a working template for the controls the guidelines are expected to ask for** — which turns "the requirements are public; the work is scheduling" from an argument into a start date.

> **The strategic reading, and it is the opposite of India's.** Singapore has told the market what it will ask for, in stages, since 2018. **A Singaporean insurer that is unprepared when the guidelines finalise has not been ambushed — it has declined a seven-year runway.** For a consultant that is a usable and non-insulting framing: *"the requirements are public; the work is scheduling, not discovery."*
>
> **And "capability and capacity" is the clause to read twice.** A regime that asks whether you have the *people* to run AI risk management is asking an operating-model question, not a documentation one — which puts [§09's talent and operating-model work](./09-ai-transformation.md#97-expansion--talent-and-the-ai-workforce) on the regulatory critical path rather than beside it.

---

## 26.3 Australia — the standards that never say "AI"

**This is the section's sharpest finding, and it has a direct parallel in [§19's Consumer Duty point](./19-regulatory-requirements-by-region.md#192-united-kingdom).**

APRA-regulated banks, insurers and superannuation trustees are governed by a **Letter to Industry on Artificial Intelligence (April 2026)** and the prudential standards it flags: **CPS 230** (operational risk management), **CPS 234** (information security), **CPG 235** (data risk) and **CPS 510** (governance). *(Grade B.)*

> **CPS 230 is deliberately technology- and vendor-agnostic. It never mentions artificial intelligence — and it captures an AI system the moment that system underpins a critical operation or exposes the entity to material operational risk.** *(Grade B.)*
>
> **So the Australian trap is precise: reading a standard that does not name AI and concluding it does not apply.** An AI that triages claims, scores applications or answers customers is in scope by function, not by label. **There is no "AI is not covered yet" position available in Australia**, and a firm operating as though there is has an unmanaged operational-risk exposure with a regulator that has already written to the industry about it.

### The obligation §19 never had to deal with

| Requirement | Why it is harder than anything in §19 |
|---|---|
| **Map and maintain visibility over the full AI supply chain — including material, third-party and *fourth*-party dependencies** | ⚠️ **Fourth party.** Not just your vendor, but **your vendor's model provider and their infrastructure** |

**Work through what that actually means for an insurance AI product.** You buy a claims-triage tool (third party). It calls a foundation model (fourth party). That model runs on a cloud region (arguably fifth). **CPS 230 asks you to see that chain and keep seeing it** — which turns [§20's procurement question](./20-tooling-and-the-steps-that-run-it.md#205-the-insurance-specific-constraints-on-tool-choice) from good practice into a supervised obligation:

> ***"Does this product contain a model — which one, whose, and running where?"***

**Add to the vendor questionnaire, and require notification on change.** A vendor silently switching model provider is, under this standard, a change to your operational risk profile that you were supposed to have visibility of.

**Also in scope:** **ASIC** for AFS licensees and market participants, including Report 798 *"Beware the Gap"* and a May 2026 open letter warning that frontier AI models have changed the cyber threat landscape. *(Grade B — ASIC's reach is conduct and licensing; APRA's is prudential. An insurer will usually face both.)*

---

### 26.3.1 Japan and China — two regimes the section's title leaves out

*Added in the October 2026 plan to cover the roadmap's APAC list. Grade **B** from search summaries; `fsa.go.jp`, `nfra.gov.cn` and the law-firm pages were not read at source. **A pointer, not a treatment** — enough to classify an engagement, not to advise on one.*

| | **Japan** | **China** |
|---|---|---|
| **AI-specific instrument for insurers?** | **No binding one.** The FSA's *AI Discussion Paper* (Japanese edition March 2025, English April 2025, **version 1.1 in March 2026**) is **exploratory and explicitly not a rule set**; Japan's AI Promotion Act is promotion-oriented | **Yes, and recent.** The NFRA issued *Guiding Opinions on the Secure Development and Application of AI in the Banking and Insurance Industries* on **18 June 2026**, its first dedicated framework for the two sectors |
| **What it expects** | Accountability, verifiability and fairness; AI risk folded into the **existing three-lines-of-defence** model; explainability in automated decisions; model-risk control and data quality; internal-audit coverage of algorithmic models | **Underwriting and claims settlement are named as high-risk applications**, needing **approval from the institution's risk-management committee before deployment**, with reporting to the regulator; **human oversight at key decision points**; a **prohibition on using sensitive personal data such as names and identification numbers to train or optimise generative models** |
| **Beside it** | Existing sector law and supervisory dialogue | The 2023 *Interim Measures* for generative AI services and the **labelling rules in force from 1 September 2025** (explicit and implicit labels on AI-generated content) |
| **The shape** | **Maturity-of-dialogue regime**, like Singapore before its guidelines: expectations are signalled, not enforced | **A prescriptive regime**: closer to the EU's classification-first logic than to the outcomes-based UK |

> **Two readings for a strategist.** (1) **Japan changes nothing about how you build, and a great deal about what you can show.** The three-lines model is what [§36](./36-model-risk-management.md) already assumes; a Japanese client's question will be *"show us the second line"* more than *"show us the rule"*. (2) **China is the only regime in this section that names underwriting and claims as high-risk by *line of activity* and bars a class of training data outright** — which bears directly on [§51.5](./51-insurance-specific-models-build-adapt-or-buy.md#515-training-data--the-part-that-is-a-legal-and-privacy-decision-first). A group that trains a model on Chinese claims notes has a rule, not a risk-appetite choice.

## 26.4 The comparison — the same eight questions as §19

*Deliberately the same eight, so a single table can carry six regions. This is the page to reproduce on a whiteboard.*

| | **India** | **Singapore** | **Australia** |
|---|---|---|---|
| **1 · AI-specific instrument for insurers?** | ⚠️ **Being written** — IRDAI working group, 2026 | **Guidelines in finalisation** | **No — and none needed** |
| **2 · What binds you today?** | DPDP · IRDAI cyber guidelines · conduct rules | FEAT + supervisory expectation | **CPS 230/234/510 · CPG 235** |
| **3 · Who is accountable?** | Board and regulated entity | Board and senior management | **Board — CPS 510 governance** |
| **4 · Risk-tiered?** | ⚠️ Expected; not yet specified | Life-cycle and risk-based | **By criticality of operation** |
| **5 · Testing obligation?** | Fairness expected — claims, fraud named | Fairness via Veritas methodology | Operational-risk controls and testing |
| **6 · Data residency / localisation pressure?** | ⚠️ **Confirm current DPDP cross-border position** | Moderate | Moderate |
| **7 · Third-party models in scope?** | Yes, via outsourcing and cyber guidelines | Yes | ✅ **Yes — and fourth-party too** |
| **8 · Where does it hurt most?** | **Moving target** — plan for change | **Capability and capacity**, not paperwork | **Supply-chain visibility** |

> **Row 8 is again the row to lead with**, because it says where the money goes. **India spends on adaptability. Singapore spends on people. Australia spends on knowing what is inside its vendors.** Three different budget lines from the same capability.

### And the labelling fix §19 needed

**"GCC" appears nowhere in this guide, though the substance does.** [§19.4](./19-regulatory-requirements-by-region.md#194-middle-east) covers the UAE — onshore CBUAE, and the DIFC and ADGM free zones — plus Saudi Arabia. **A Gulf client will say "GCC"; the guide says "Middle East".** Same territory, and worth knowing both labels are in play, along with Qatar, Bahrain, Kuwait and Oman, which §19 does not reach.

---

## 26.5 The boundary applied

*Mostly carried from [§19.7](./19-regulatory-requirements-by-region.md#197-the-boundary-applied-to-regulation) — the rule does not change by region, which is itself the finding. Three rows are APAC-specific.*

| Decision | May a model propose? | Who decides |
|---|---|---|
| Which regime applies to this entity | ⚠️ May draft | **Compliance — human, named** |
| **Whether a framework-in-progress applies yet** | ❌ **Never** | **Compliance, re-checked quarterly** |
| **Whether an operation is "critical" under CPS 230** | ⚠️ May propose | **The board, via the operational-risk framework** |
| **Mapping the fourth-party chain** | ✅ May assemble from vendor disclosures | ⚠️ **A human verifies.** A model's guess about what is inside a vendor is not visibility |
| Drafting the AI systems documentation | ✅ Assemble from real artifacts | The signer signs |
| Whether a use is permitted under DPDP | ❌ **Never** | **The rights register and counsel** ([§23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models)) |

> **The fourth-party row is the one worth stating carefully, because it is tempting to automate.** An agent that reads vendor documentation and produces a dependency map is genuinely useful — and **what it produces is a draft, not visibility.** Visibility means someone can attest that the chain is what the map says. **A supply-chain map assembled by a model and never verified is exactly the "documentation that isn't evidence" failure [§18](./18-ai-product-process-documentation.md#186-the-boundary-applied-to-documentation) warns about**, arriving through procurement instead of engineering.

---

## 26.6 Metrics

| Metric | Why | Healthy |
|---|---|---|
| **Regulatory horizon items tracked per market** | Two of three regimes are in motion | **Reviewed quarterly**, with a named owner |
| **Days since the India position was re-checked** | The framework is being written now | **< 90** |
| **Fourth-party dependencies mapped and verified** | The CPS 230 obligation | **100%** of material services, human-verified |
| **Vendor contracts requiring model-change notification** | A silent provider switch changes your risk profile | **100%** of AI-containing products |
| **Time from guideline finalisation to compliance plan** | Singapore's 12-month transition is schedulable | **Plan exists before finalisation** |
| **Explainability coverage on adverse decisions** | IRDAI's named priority | **100%** of declines, denials, cancellations |
| **Critical-operation classification for AI systems** | CPS 230 scope determination | **Documented**, board-approved |

---

## 26.7 Failure modes

| # | Failure | Detection | Cost |
|---|---|---|---|
| 1 | **"India has no AI framework, so we are unconstrained"** | Nobody can name the DPDP obligation | DPDP and the cyber guidelines applied all along |
| 2 | **Predicting what IRDAI will say** | A slide stating future requirements as fact | **Credibility, when it lands differently** |
| 3 | **Singapore treated as a surprise** | No plan at finalisation | A seven-year runway declined |
| 4 | **Reading CPS 230 and concluding AI is out of scope** | The standard does not say "AI" | ⚠️ **Unmanaged operational risk, with a regulator already engaged** |
| 5 | **Fourth-party chain unmapped** | Vendor known; their model provider not | Direct CPS 230 exposure |
| 6 | **No model-change notification clause** | Vendor switches provider silently | Risk profile changes without your knowledge |
| 7 | **One APAC compliance position** | A single answer for three markets | Wrong in at least two |
| 8 | **Capability read as documentation** | Policies written, nobody to run them | Fails Singapore's capability-and-capacity test |
| 9 | **Fairness testing deferred in India** | Claims and fraud models untested | **The two areas the regulator named first** |
| 10 | **Regional content not re-verified** | A cited position has moved | **Two of three regimes are in motion** |

---

## 26.8 Consulting lens

**Where this converts:** APAC is where the least good advice is currently being sold, because most advisers carry a UK or US mental model east and translate the vocabulary. **The differentiated move is to lead with regime maturity**, which reorders the work before any instrument is discussed.

**Three ranked options — a group insurer with UK, Gulf and APAC operations**

| | Option | Trade-off |
|---|---|---|
| **1** | **Score every market on the eight questions** ([§26.4](#264-the-comparison--the-same-eight-questions-as-19) and [§19.5](./19-regulatory-requirements-by-region.md#195-the-comparison--eight-questions-three-regions)), then produce **one reusable core and a per-market delta**. The finding is usually that the [three never-dropped artifacts](./18-ai-product-process-documentation.md#183-right-sizing--the-rule-that-stops-this-becoming-bureaucracy) hold in all six | **Strongest.** Turns six compliance positions into one product plus five deltas, and the reuse finding is a genuine relief |
| **2** | **Start with Australia**, because it is the only one where the obligation is fully in force today and the supply-chain requirement takes the longest to satisfy | Pragmatic sequencing; **defer India deliberately** rather than by accident |
| **3** | **Set up a regulatory horizon watch** — one page per market, quarterly, with a named owner | Cheapest, and the right standing answer for India. **Weakest alone** — it monitors without building anything |

> **The line that separates you from an adviser carrying a Western model east:** *"Two of your three APAC regimes will change under you this year. The question is not what they will say — it is which of your artifacts survive whatever they say. I can tell you that now."*

---

## 26.9 Defense drills

### Drill 1 — the India country head

> *"There's no IRDAI AI regulation. Why are we spending on governance for it?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Because you're already regulated, and the framework is being written this quarter."** DPDP and the April 2026 cyber guidelines impose audit-trail obligations today. And IRDAI convened a working group in June 2026 that named **claims and fraud** as priorities — *"those are your two largest AI investments"* | **Strongest.** Replaces a hypothetical with two live obligations and a dated signal |
| **2** | **Frame it as no-regret spend.** Model inventory, audit trail, explainability on adverse decisions and a review standard are required by **every** plausible framework — *"none of this is a bet on what IRDAI says"* | Very strong for a budget conversation; **connects to [§11's no-regrets logic](./11-ai-evolution-anticipation.md#113-anticipation-as-a-method)** |
| **3** | **Offer the cheaper path.** *"Then let's do the three that travel and re-check quarterly"* | Right answer when the budget genuinely is not there; keeps the option open |

### Drill 2 — the Australian CRO

> *"CPS 230 doesn't mention AI anywhere. Are you sure it applies?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"That's exactly why it applies."** CPS 230 is deliberately technology- and vendor-agnostic — it captures anything underpinning a **critical operation** or creating **material operational risk**, by function rather than by label. *"Our claims triage does both. And APRA wrote to the industry about AI in April 2026, so the position is not ambiguous"* | **Strongest.** Turns the absence of the word into the argument, and cites the letter |
| **2** | **Go straight to the hardest clause.** *"The one that will cost us time is supply-chain visibility — third **and fourth** party. Can we currently name what model sits inside our vendor's product?"* | Moves from scope debate to the real gap. **Usually the answer is no**, and that lands |
| **3** | **Ask the classification question.** *"Which of our AI systems have we classified as underpinning a critical operation, and who approved that?"* | Precise, and it puts the board's own framework to work |

### Drill 3 — the group CIO

> *"Can we run one AI governance framework across UK, Gulf and APAC?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"One core, five deltas — and the core is smaller than you'd expect."** The boundary specification, review standard and Framework 11 hold in **all six** jurisdictions, because every regime asks what the system may decide, who checks it and what happens when it's wrong. **What forks is narrow: named roles, fairness testing, supply-chain depth, and data residency** | **Strongest.** Answers yes and no precisely, and the reusable-core finding is verifiable |
| **2** | **Name the two that cannot be centralised.** Australia's fourth-party mapping and the Gulf's residency **are local by construction** — everything else can be group-run | Concrete, and it protects you from promising uniformity you cannot deliver |
| **3** | **"Yes, and expect to re-baseline India within a year."** Build the common framework; diarise the change | Honest about the moving target; **weakest if said without the core/delta split** |

---

## Exit checklist — Section 26

- [ ] I can name the **maturity stage** of each APAC regime and the posture it demands. **(L4)**
- [ ] I know what binds an Indian insurer **today**, framework or not. **(L4)**
- [ ] I never **predict** what IRDAI's framework will say. **(L3)**
- [ ] I can explain why Singapore's regime is **scheduled, not surprising**. **(L3)**
- [ ] I know that **"capability and capacity"** is an operating-model test, not a documentation one. **(L4)**
- [ ] I can explain why **CPS 230 captures AI without naming it**. **(L4)**
- [ ] I can state the **fourth-party** obligation and what it asks of procurement. **(L4)**
- [ ] I ask *"does this product contain a model — whose, and running where?"* **(L3)**
- [ ] I can run the **same eight questions** across all six jurisdictions in this guide. **(L4)**
- [ ] I re-verify the India position at least **quarterly**. **(L2 — and non-negotiable)**

---

## 26.10 Source ledger

**Grades:** **A** = read at primary source · **B** = search-surfaced, corroborated · **C** = single secondary source · **D** = inference or reasoned position.

⚠️ **No grade A in this section.** Every primary regulator domain is blocked by this environment's egress proxy.

| # | Claim | Grade | Primary source to check |
|---|---|---|---|
| 1 | IRDAI convened a seven-member AI working group, **June 2026**, three-month mandate | **B** ⚠️ *in motion* | `irdai.gov.in` |
| 2 | Mandate includes mapping AI adoption and an ethical, explainable framework; **claims and fraud** named priorities | **B** ⚠️ | IRDAI announcement |
| 3 | IRDAI information & cyber security guidelines, **April 2026**, compliance beginning this financial year | **B** | IRDAI circulars |
| 4 | DPDP Act imposes personal-data obligations on insurers using AI | **B** — structural | DPDP Act text |
| 5 | DPDP **cross-border / localisation** position | **C** ⚠️ **Not established here — confirm before relying on it** | DPDP rules |
| 6 | MAS FEAT principles, 2018; Veritas; Project MindForge | **B** | `mas.gov.sg` |
| 7 | MAS AI Risk Management consultation, Nov 2025, closing **31 Jan 2026**; expected to finalise 2026 | **B** ⚠️ *in motion* | MAS consultation page |
| 8 | Guidelines apply to **all FIs**; cover oversight, systems, life-cycle controls, **capability and capacity** | **B** | Consultation paper |
| 9 | **12-month transition** on promulgation | **B** ⚠️ | MAS media release |
| 9a | **MAS AI Risk Management Toolkit published 20 Mar 2026**, industry-developed | **B** | MAS media release; Allen & Gledhill note |
| 9b | **No final MAS guidelines found** as of 2 Oct 2026 | **C** ⚠️ *negative search result* | Check `mas.gov.sg` directly |
| 9c | **IRDAI working group remit expired mid-Sep 2026; no published recommendations found** | **C** ⚠️ *negative search result* | Check `irdai.gov.in` directly |
| 10 | APRA **Letter to Industry on AI, 30 April 2026**, flagging CPS 230/234/510 and CPG 235 | **B** | `apra.gov.au` |
| 11 | **CPS 230 is technology- and vendor-agnostic and never mentions AI**; captures systems underpinning critical operations | **B** — the section's sharpest claim | CPS 230 text |
| 12 | CPS 230 requires visibility over **third- and fourth-party** dependencies | **B** | CPS 230 / APRA letter |
| 13 | ASIC Report 798 *"Beware the Gap"*; May 2026 open letter on frontier-model cyber risk | **B** | `asic.gov.au` |
| 14 | The **maturity-stage** framing and the postures it implies | **D** — **argued position**, the section's organising idea | Reasoning is in §26 opening |
| 15 | "Build what any plausible framework will ask for" list | **D** — **reasoned**, assembled from this guide | — |
| 16 | Japan FSA *AI Discussion Paper*: Japanese edition March 2025, English April 2025, version 1.1 March 2026; exploratory, non-binding; accountability, verifiability, fairness; three lines of defence | **B** | `fsa.go.jp` |
| 17 | Japan's AI Promotion Act is promotion-oriented | **B/C** | Law-firm summaries; the enactment date was not confirmed in what was found |
| 18 | China NFRA *Guiding Opinions* on secure development and application of AI in banking and insurance, 18 June 2026: underwriting and claims settlement high-risk; pre-deployment risk-committee approval and reporting; human oversight; no sensitive personal data to train or optimise generative models | **B** | A national news outlet and a law-practice summary; `nfra.gov.cn` **not read**. Treat the exact wording of the training-data rule as unverified until read |
| 19 | China's 2023 Interim Measures for generative AI and the labelling rules effective 1 Sep 2025 | **B** | Several law-firm trackers |

**Not claimed:** that IRDAI's framework will contain any specific requirement; that MAS's guidelines are final; that the DPDP localisation position is as described; that this section covers APAC beyond these three markets. **Japan, Korea, Hong Kong, China and the ASEAN markets other than Singapore are not addressed.**

---

## 26.11 Further reading

- [Section 19](./19-regulatory-requirements-by-region.md) — the UK, Middle East and US, and the eight questions this section reuses
- [Section 18 §18.1](./18-ai-product-process-documentation.md#181-the-stage-model) — Stage 2, where regulatory classification belongs in every one of these regimes
- [Section 20 §20.5](./20-tooling-and-the-steps-that-run-it.md#205-the-insurance-specific-constraints-on-tool-choice) — the vendor-model question that CPS 230 turns into an obligation
- [Section 23 §23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models) — the rights register, which DPDP makes load-bearing
- [Section 11 §11.3](./11-ai-evolution-anticipation.md#113-anticipation-as-a-method) — no-regrets investment, which is the correct posture toward a regime being written
- [Section 15 §15.1.2](./15-lead-strategist-craft.md#1512-regulatory-consultations--the-cheapest-market-shaping-available) — consultations as market shaping, and **Singapore and India are both consulting now**

---

→ Next: **[Section 27 — One Product, End to End: Agentic Claims Settlement](./27-end-to-end-agentic-claims.md)**
← Back to **[Learning Guide home](./README.md)**
