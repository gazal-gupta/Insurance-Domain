# Section 13 — Core Modernisation & Platform Strategy

**Domain 12 · [Master roadmap §4.9](../insurance-ai-master-roadmap.md) · Thirteenth in the §18 build order**

> **Rated 3/5 against a 4/5 target — the smallest gap in the guide, and the T-shape rates it *medium* depth rather than vertical.** It gets a correspondingly tighter treatment: the arguments you must be able to hold, not the engineering you must be able to do.
>
> **The T-shape stopping condition:** deep enough when you can **argue all three positions on the legacy question and recommend one with trade-offs.** Too deep when you are doing the code archaeology yourself.

---

## Visual overview — the three positions on the legacy question

```mermaid
flowchart TB
    Q["<b>Does AI reduce the business case for<br/>replacing legacy systems — or can AI agents<br/>make legacy systems programmable?</b>"]

    Q --> P1["<b>AI WEAKENS the<br/>replacement case</b><br/>agents and APIs wrap the core;<br/>capability without migration risk"]
    Q --> P2["<b>AI STRENGTHENS it</b><br/>AI value depends on clean,<br/>accessible, event-emitting data"]
    Q --> P3["<b>AI CHANGES ITS SHAPE</b><br/>progressive strangling, with AI<br/>generating the understanding,<br/>documentation, tests and mappings<br/>that made strangling too expensive"]

    P1 --> B1["<i>Breaks when:</i> the data model<br/>underneath is still wrong"]
    P2 --> B2["<i>Overstates it:</i> much AI value comes<br/>from documents the core never held"]
    P3 --> B3["<i>Requires discipline;</i><br/>risk of indefinite half-migration"]

    style Q fill:#1e3a5f,color:#fff,stroke-width:2px
    style P3 fill:#14532d,color:#fff
```

> **You must be able to argue all three.** A consultant who holds only one position on this question is holding an opinion, not an analysis — and the CIO across the table has heard the other two from vendors with an interest in each.

---

## 13.1 The three positions, and how to recommend among them

| Position | The argument | Where it breaks | Recommend it when |
|---|---|---|---|
| **AI weakens the replacement case** | Agents and APIs wrap the legacy core; you get capability without migration risk | **The data model underneath is still wrong** — you have automated access to bad structure | The core works, the data model is sound, and the pain is access rather than structure |
| **AI strengthens it** | AI value depends on clean, accessible, event-emitting data | **Overstates it.** Much AI value comes from *documents the core never held* — submissions, wordings, bordereaux | The use cases genuinely need core data, and the core cannot emit it |
| **AI changes its shape** | Progressive strangling, with AI generating the understanding, documentation, tests and mappings that made strangling too expensive | Requires discipline; **risk of indefinite half-migration** | Most of the time — but only with a named endpoint and a decommissioning date |

**The insurance-specific reason position 2 is usually overstated**, and it is worth saying in the room: the highest-value AI use cases in specialty and commercial are **document-intelligence** problems ([Section 01 §1.7](./01-insurance-economics.md#17-lines-of-business--and-what-makes-a-line-ai-friendly)). Submissions, slips, wordings and bordereaux were never in the PAS. **A core replacement does not improve them at all** — which means "we must modernise the core before we can do AI" is, for a large part of the portfolio, simply false. That single observation can unblock a two-year wait.

**The progression paths to know:**

```text
Legacy PAS → Modern PAS                                    (replace)
Legacy PAS → API / orchestration → AI                      (wrap)
Legacy → AI agents → APIs → decision services → modular capabilities   (strangle)
```

---

## 13.2 AI for modernisation itself

The reversal that makes position 3 credible: **AI is not only the thing you are trying to land on the legacy estate — it is also the tool that makes modernising it affordable.**

```mermaid
flowchart LR
    A["<b>Legacy PAS</b><br/>20-year-old code,<br/>no documentation,<br/>original authors gone"] --> B["AI reads and<br/><b>explains</b> the code"]
    B --> C["<b>Documentation</b><br/>generated"]
    C --> D["<b>Business rules</b><br/>mapped"]
    D --> E["APIs and<br/><b>tests</b> generated"]
    E --> F["Migration and<br/>reconciliation<br/>supported"]
    F --> G["<b>HUMAN VALIDATES</b>"]

    style A fill:#78350f,color:#fff
    style G fill:#1e3a5f,color:#fff,stroke-width:3px
```

**Topics:** AI coding agents · legacy code understanding · automated testing and test generation · code migration · documentation generation · data migration · reconciliation · cutover automation.

**The boundary here is unusually clear and worth stating plainly:** the model may **read, explain, document, map and draft**. **It may not certify that the migrated system behaves identically** — that is what the generated tests and human validation are for, and reconciliation is deterministic arithmetic. *The register's own framing ends the flow at "human validates" for exactly this reason.*

**The strategist's caution:** AI-generated documentation of a system nobody understands is *plausible* documentation of a system nobody understands. Its value is real but conditional on validation against behaviour, not against readability.

---

## 13.3 API economy → agent economy

**Yesterday** system-to-system APIs → **today** business ecosystem APIs → **tomorrow** agent-to-agent interaction.

**The chain:** Customer Agent ↔ Insurance Agent ↔ Broker Agent ↔ Carrier Agent ↔ Reinsurance Agent.

**Topics:** open APIs · event-driven architecture · ecosystems · **agent protocols** · agent identity · agent permissions · **machine-readable products** · agent-to-agent transactions.

**"Machine-readable products" is the item that matters most and is least discussed.** If an agent is to compare, quote or bind, the product — its coverages, eligibility, exclusions and rating questions — has to be expressible in a form a machine can consume. **Most insurers' products exist as PDF wordings and human-configured rating tables.** Making a product machine-readable is a product-management task, not an integration task, and it is a precondition for everything in the agent economy.

**The identity question this forces**, carried from [Section 08 §8.6](./08-frontier-future-agenda.md#86-embedded-insurance-20-and-the-agent-economy):

> *If an AI agent buys insurance on behalf of a customer, how does the insurer know the agent was authorised to act — and what happens to the contract if it was not?*

Digital identity, verifiable credentials, mandate scope and revocation are the preconditions. **The gating factor is legal architecture, not model capability** — which means it moves at the speed of regulation.

---

## 13.4 AI platform strategy

**Enterprise AI platform components:** model gateway · RAG platform · agent platform · prompt management · **evaluation** · guardrails · observability · security · identity · data · AI marketplace · reusable components.

**The three elements most reference architectures omit**, and the ones to check for:

1. **Deterministic engines as a first-class sibling of the LLM** — not an afterthought, not "legacy." The [boundary](./02-ai-product-strategy.md) requires them
2. **The model gateway** — provider abstraction, cost attribution, rate limiting, fallback, observability. It is the [reversibility premium](./11-ai-evolution-anticipation.md#113-anticipation-as-a-method) made concrete
3. **Observability and evaluation drawn as *cross-cutting*** — not a layer near the bottom, because they touch everything

**The consulting proposition the register names:** *the Insurance AI Orchestration Layer.*

**The platform test that matters** ([Section 09](./09-ai-transformation.md#94-the-transformation-roadmap--four-horizons), horizon 2): **can a second business unit build a use case on it without rebuilding?** If not, it is infrastructure for one project, whatever it is called.

### 13.4.1 The landscape, by archetype

*A CIO conversation about platforms is conducted in vendor names. You do not need to hold opinions on individual products — that is engineering, and past this section's [stopping condition](#section-13--core-modernisation--platform-strategy) — but you must be able to place a name in its archetype, because **the archetype predicts the trap**.*

| Archetype | Named examples | What you are actually buying | Wins when | The trap it carries |
|---|---|---|---|---|
| **Core suite AI modules** | Guidewire, Duck Creek, Sapiens, Majesco | AI features *inside the system of record* | The workflow already lives in the core — claims handling, policy servicing | Capability becomes **inseparable from the platform at renewal** (§13.5) |
| **API-first / low-code cores** | Socotra, EIS, InsureMO, eBao | A core **designed to be integrated with** | Greenfield lines, new product launch, APAC and Gulf expansion | It is still a core replacement, in a lighter costume — position 1 sold as position 3 |
| **Hyperscaler AI platforms** | AWS, Azure, GCP | Compute, model access, the gateway, region control | You want **model flexibility and clean data rights** | Nothing arrives insurance-shaped; the domain IP is yours to build and yours to staff |
| **Insurance AI point solutions** | Document intelligence, claims triage, subrogation identification | **A working use case, fast** | Time-to-first-value matters more than reuse | Fails the platform test by construction; and the extraction quality you funded often **leaves with the vendor** |
| **Horizontal AI platforms** | Evaluation, observability, agent and prompt platforms | The [§13.4](#134-ai-platform-strategy) layer, bought rather than built | A second business unit is genuinely coming | The [gold-set lock-in](./20-tooling-and-the-steps-that-run-it.md#204-build-buy-or-neither--the-decision-rule) — SME time crystallised inside a vendor account |

**Two placements worth getting right**, because they are the ones most often mis-argued in the room:

**API-first cores are a replacement decision, not a wrapping decision.** InsureMO, eBao and Socotra are frequently presented as the *modern* answer to the legacy question — and they are genuinely easier to integrate. But choosing one is choosing **position 1** from [§13.1](#131-the-three-positions-and-how-to-recommend-among-them): you are still migrating the book. The integration ease is real and it is not the same thing as avoiding the migration. **The honest framing is "a replacement with a cheaper integration surface," not "an alternative to replacement."**

**The APAC and Gulf placement is a live strategic fact**, not trivia. InsureMO and eBao carry deep positions in exactly the markets [Section 26](./26-regulatory-requirements-apac.md) covers and where the GCC substance of [Section 19 §19.4](./19-regulatory-requirements-by-region.md#194-middle-east) applies. If the growth thesis is APAC or the Gulf, the platform shortlist is **not the same shortlist** as a London Market or US book would produce — and a shortlist assembled from a Western analyst grid will quietly omit the incumbents.

> **The archetype question to ask before any product question:** *"Which of these five things are we buying?"* A shortlist that mixes archetypes without saying so is comparing a core decision against a point solution against a compute contract — three different decisions, three different reversal costs, one spreadsheet.

### 13.4.2 Platform moves in 2026 — the bundling thesis, in action

*Currency: 2 Oct 2026. Grade **B** for the transaction, **D** for the reading. Vendors are named as dated examples, not recommendations; **no product was evaluated.***

**The event.** On **3 July 2026 Duck Creek completed its acquisition of Send Technology Solutions**, an AI-native underwriting-orchestration company, and positions the result as an **agentic underwriting-to-core** platform; it also reported record bookings for its fiscal year 2026. *(Grade B: vendor press releases plus Insurance Journal's report.)* The broader pattern in buyer's-guide summaries is a market **in the middle of a generational replatforming** — from on-premises licences to vendor-run cloud, with generative and agentic AI being pushed into submission intake, underwriting and claims. *(Grade C.)*

**Why it belongs here:** it is [§13.5.3's](#1353-bundled-or-best-of-breed--the-comparison-as-normally-run-and-the-three-lines-it-omits) argument happening in the market. A core vendor **buying its way up the stack** is the bundling move, and the three lines that section says the usual comparison omits — **model change, capability exit, renewal position** — are exactly the ones a buyer is now being offered a bundle on. *"The industry's only agentic underwriting-to-core platform"* is **marketing language**; treat the superlative as carrying no information.

**Six questions for a core vendor after any AI acquisition** (the first is the supply-chain register from [§13.5.2](#1352-the-supply-chain-you-cannot-see) asked of a new component; the rest follow [§13.5.3's](#1353-bundled-or-best-of-breed--the-comparison-as-normally-run-and-the-three-lines-it-omits) three omitted lines):

1. **Which model provider and which hosting region sits behind the acquired component** — and was that the same before the acquisition?
2. **Can we use the acquired capability *without* the core?** If not, it is not a module; it is a renewal lever.
3. **Whose model-change roadmap governs it** — and what is our right to a different model?
4. **Does our data train anything?** Rights on submissions and claims documents, by contract ([§23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models)).
5. **What does the integration roadmap promise, against what is shipped today?** Acquisitions are announced as platforms and delivered as adjacent products for a while.
6. **What are the exit terms for the AI component specifically?**

**On certification.** Some vendors now hold **ISO/IEC 42001** (the certifiable AI management-system standard) — one core-platform vendor announced certification in June 2025. *(Grade B–C.)* **Treat it as a diligence input, not a conclusion:** it attests that the vendor runs a management system for AI, **not** that a particular product is fair, accurate or compliant for your use. It is worth asking for, and worth reading the scope statement.

---

## 13.5 AI procurement & vendor strategy

**Evaluate:** hyperscalers · foundation models · AI platforms · insurance platforms · InsurTechs · AI startups · SaaS.

**Criteria:** capability · **data rights** · security · integration · cost · **model flexibility** · regulatory posture · scalability · **vendor lock-in** · insurance-specific IP.

**The three criteria that decide the outcome five years out**, and the ones most evaluations under-weight:

| Criterion | The question nobody asks early enough |
|---|---|
| **Data rights** | Who owns the data, the embeddings, the fine-tune and the resulting model improvements? **Buying a capability whose vendor keeps all four is renting a commodity forever** |
| **Model flexibility** | Can you change the underlying model without changing the vendor? |
| **Exit** | Can you get your data back, in a usable form, on a stated timescale — and has anyone tested it? ([Section 14 §14.8](./14-ai-failure-exit-recovery.md#148-operational-resilience-third-party-risk-and-regulatory-exit)) |

**The insurance-specific trap:** core platform vendors sell AI features bundled into a system you already run. It looks cheapest because integration is free. **It is the most expensive option if it forecloses cross-vendor data or makes the capability inseparable from the platform at renewal** — which converts a feature decision into a lock-in decision nobody framed as one.

### 13.5.1 Two constraints that have hardened into strategy

*Neither is in the register. Both moved from procurement detail to strategic variable.*

**Sovereign and in-country inference as market access.** Data-residency requirements are usually taught as a *use-case unblocker* — some cases are impossible until you can process in-region. The stronger framing is that residency can be an **entry condition**: in some markets you cannot sell a data-processing capability at all without in-country inference. **That makes model deployment geography a market-access decision rather than an infrastructure one**, and it belongs in a where-to-play conversation ([Section 02 §2.5.1](./02-ai-product-strategy.md#251-where-to-play--how-to-win)) rather than in a hosting review.

**Compute access as a contractual constraint.** Capability is not the only thing you buy from a provider. You also buy **throughput** — rate limits, committed spend tiers, priority during contention. Three consequences:

| Consequence | Why it matters |
|---|---|
| **Capacity is a continuity question** | A rate limit hit at peak is an availability incident with no code defect ([Section 14 §14.2](./14-ai-failure-exit-recovery.md#142-the-failure-taxonomy--eleven-levels-each-with-a-different-fallback), level 7) |
| **Committed spend is a lock-in mechanism** | A discount tier that assumes volume is a switching cost wearing a commercial costume |
| **Priority tiers make capacity a competitive variable** | If contention is real, who gets served first is a procurement outcome |

**The question to add to any vendor evaluation:** *"What are our rate limits, what happens when we hit them, and what does the contract say about priority during contention?"* Most evaluations score capability and price and never ask it.

### 13.5.2 The supply chain you cannot see

*[Section 26](./26-regulatory-requirements-apac.md#263-australia--the-standards-that-never-say-ai) introduced an obligation this section did not previously answer. **APRA's CPS 230 requires visibility of third **and fourth** parties** — your provider's providers — and it is technology-agnostic, so it applies to an AI vendor the day the contract is signed. The UK's operational-resilience regime and the EU's DORA push in the same direction. **A vendor evaluation that stops at the first hop cannot satisfy any of them.***

An AI capability is almost never one supplier. The typical chain behind a single "AI vendor":

```mermaid
flowchart LR
    I["<b>INSURER</b><br/>accountable"] -->|"contracted"| V["<b>AI vendor</b><br/>third party"]
    V -->|"vendor's contract,<br/>not yours"| M["<b>Model provider</b><br/>fourth party"]
    V -->|"vendor's contract"| H["<b>Hyperscaler</b><br/>compute + region<br/>fourth party"]
    V -->|"vendor's contract"| L["<b>Labelling / BPO</b><br/>where humans read<br/>your data<br/>fourth party"]
    M --> H

    I -.->|"<b>you are answerable<br/>for all of it</b>"| L

    style I fill:#1e3a5f,color:#fff,stroke-width:2px
    style V fill:#14532d,color:#fff
    style L fill:#78350f,color:#fff
```

**Three findings that fall out of drawing it:**

1. **The model provider is a fourth party, and it is the hop most likely to change without telling you.** A vendor whose selling point is *"we always use the best available model"* is stating that **your fourth party is variable by design**. That is a reasonable product decision and an unmanaged regulatory one — and the two are not in tension until someone asks which model made a decision that is now being complained about.
2. **The labelling hop is where personal data physically reaches human eyes**, and it is the least-mapped one. If claims documents are being annotated to improve extraction, someone is reading them somewhere. [Section 23's rights register](./23-data-product-management.md#236-rights--the-constraint-nobody-models) asks whether you *may*; this asks **where**, and under whose employment contract.
3. **Concentration is invisible until you draw it.** Four vendors resolving to one hyperscaler in one region is a single point of failure that four separate procurement exercises each scored as diversified.

**The instrument — the AI supply chain register.** One row per hop, maintained per material capability:

| Hop | Party | What it touches | Where it runs | Can it change without our consent? | What breaks if it stops |
|---|---|---|---|---|---|
| 3rd | The vendor you contracted | — | — | No — contractual | — |
| 4th | Model provider | Prompt + retrieved content | Region | **Usually yes** | The capability |
| 4th | Compute / hosting | Everything | Region | Sometimes | The capability |
| 4th | Labelling / annotation | **Raw personal data** | Often offshore | Frequently unstated | Nothing immediately — quality decays later |
| 4th | Vector store / OCR / ancillary | Document content | Region | Usually yes | Retrieval, silently degraded |

> **The question that surfaces the whole chain, and the one to actually ask in the room:**
>
> ***"Name every party that processes this data, including the ones you contract rather than us — and tell me which of them you can change without telling us."***
>
> The second half is the one that matters. A vendor can usually answer the first half from a compliance pack. The answer to the second half is what you are actually buying.

**The boundary form:** a vendor may **change its own suppliers**; it may not **change yours without your knowledge**. The contractual expression is a notification and consent clause on material sub-processors — and its absence is a finding, not a formality.

### 13.5.3 Bundled or best-of-breed — the comparison as normally run, and the three lines it omits

*Illustrative construction. The numbers are chosen to teach the shape of the decision; they are not a benchmark and must not be quoted as one ([grade D](#1310-source-ledger)).*

A mid-size insurer buys claims document intelligence. Five-year view.

| Line | **A — bundled with the core vendor** | **B — best-of-breed on your own gateway** |
|---|---:|---:|
| Licence | £150k × 5 = **£750k** | £120k × 5 = **£600k** |
| Integration (year 1) | **£0** — in-platform | **£350k** |
| Internal run — MLOps, evaluation, monitoring | £40k × 5 = **£200k** | £90k × 5 = **£450k** |
| **Visible five-year total** | **£950k** | **£1,400k** |

**Bundled is £450k cheaper — 32%.** That is the comparison that gets presented, and on the lines shown, it wins fairly.

**The three lines it omits:**

| Omitted | A — bundled | B — best-of-breed |
|---|---|---|
| **Model change** — moving to a better or cheaper model mid-term | The vendor's roadmap, not yours. Free if they do it; **unbounded delay if they don't** | ~1 sprint, ≈£15k — the [gateway](#134-ai-platform-strategy) is what makes it cheap |
| **Capability exit** — removing and replacing it | ≈£400k re-integration **and nine months without the capability** | ≈£120k, three months |
| **Renewal position** — what the bundle does to the *core* negotiation | The £3m/yr core contract now renews with the AI capability captive | None. The core renews on its own merits |

**The arithmetic that decides it is the third line, and it is a single sentence:**

> **A 5% weaker position on a £3m core contract, for the three years remaining after renewal, is £450k — exactly the saving.**

So the bundled option's advantage is the size of one modest concession in a negotiation the bundle itself weakens. **That is the finding**: the decision is not about the AI module's price at all. It is about what the module does to a contract an order of magnitude larger.

**The rule to leave in the room.** Take the bundle when **all three** hold:

- [ ] the capability is genuinely commodity — you are not trying to be better at it than the market;
- [ ] the core contract does **not** renew inside the term;
- [ ] you would not want to change the underlying model even if a materially better one appeared.

**If any one is false, the saving is a payment on account against a larger bill.** And note what the rule does not say: bundled is often correct. Commodity capability, a core contract with five years to run, and a workflow already inside the system of record is a good bundled buy, and the analysis should say so rather than reflexively preferring best-of-breed.

---

### 13.5.4 After signature — the discipline nobody staffs

*Everything above is selection. **Selection is a week; the relationship is five years**, and the leverage you had at signature is the most you will ever have.*

| Cadence | What it is for | The item that is always missing |
|---|---|---|
| **Monthly — operational** | Incidents, tickets, performance against SLA | **Whether the SLA measures anything you care about.** Uptime is not accuracy |
| **Quarterly — business review** | Roadmap, volumes, spend, upcoming changes | **Their roadmap against your dependencies** — what are they deprecating? |
| **Annual — the position review** | Renewal posture, market alternatives, exit readiness | **Has the exit been tested, or only written?** |

**The four things to hold from signature, because retrofitting them is expensive:**

| Hold | Why |
|---|---|
| **A named relationship owner on your side** | A vendor with no counterpart manages you, not the reverse |
| **Your own measurement of their quality** | Their dashboard reports their SLA. **[§04's gold set](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) run against their output is the only independent number you will have** — and it is the whole of your renewal leverage |
| **The sub-processor notification clause, tested** | [§13.5.2](#1352-the-supply-chain-you-cannot-see). A clause never exercised is a clause you do not know works |
| **An exit that has been rehearsed** | Ask for a full data export annually and **actually load it somewhere.** An untested export is a promise |

> **The renewal asymmetry, and it is the reason to do any of this:** **at renewal the vendor knows exactly what you have integrated, how long a migration would take, and that nobody has tested the export.** *You* usually do not. **The annual export test and your own quality measurement are what close that gap** — and they cost a few days a year against a contract that runs into seven figures.

**The escalation ladder, agreed in advance rather than invented in an incident:** operational contact → named relationship owner → executive sponsor on both sides → contractual remedy. **Write down who occupies each rung on both sides at signature**, because the moment you need rung three is the moment nobody can find out who it is.

### 13.5.5 Build, buy or partner — nine criteria, and a three-option worked case

*[§20.4](./20-tooling-and-the-steps-that-run-it.md#204-build-buy-or-neither--the-decision-rule) decides build-or-buy for tooling. A capability that touches the book — claims triage, submission intake, fraud — has a third option that the tooling rule does not cover: **partner**, meaning a co-development or revenue-share arrangement in which the vendor's model is trained or tuned on your data under shared commercial terms.*

| # | Criterion | The question | Build tends to win when | Buy when | Partner when |
|---|---|---|---|---|---|
| 1 | **IP** | Who owns what is learned? | The learned asset is a competitive edge | It is commodity | You want the edge **and** cannot staff it — and the contract assigns you the derived assets |
| 2 | **Data** | Whose data trains it, and who may reuse it? | Data is restricted or special-category | Vendor uses only generic data | Pooled data is the product — then read the reuse clause twice ([§23](./23-data-product-management.md)) |
| 3 | **Model** | Can you inspect, version, pin and replace it? | You need that control | Vendor pins versions and gives release notes | Joint model governance is written into the agreement |
| 4 | **Integration** | How deep into core and workflow? | Deep and idiosyncratic | Standard connectors exist | Co-built connectors, vendor-maintained |
| 5 | **Cost** | Three-year cost, not year-one price | Volume high and stable | Volume uncertain | Revenue-share ties cost to value |
| 6 | **Time to market** | Months to first production decision | Never the reason to build | Fastest | Between the two |
| 7 | **Vendor dependency** | What happens if they change, fail or are acquired? | Dependency is unacceptable | Substitutes exist | Step-in rights, escrow, a rehearsed exit ([13.5.4](#1354-after-signature--the-discipline-nobody-staffs)) |
| 8 | **Regulatory accountability** | Who answers to the regulator? | **You do — always** | You do, with a vendor to evidence | You do. A partnership moves work, never accountability ([§36](./36-model-risk-management.md)) |
| 9 | **Exit** | Can you leave with your data, your evaluation assets and a working fallback? | Trivially | Only with a tested export | Only with a tested export **and** assigned derived models |

**Worked case, three options, ranked** *(graded D — constructed for the arithmetic, not a market quote; reuses the £500m insurer)*. Capability: a claims-triage assistant for a motor book, ~120,000 claims a year.

| Option | Year-1 / steady annual cost | Time to production | What you own at the end | Main risk |
|---|---|---|---|---|
| **1 — Buy a packaged claims-triage product** *(Recommended first)* | £0.4m licence + £0.2m integration; £0.45m/yr | ~4 months | Nothing reusable except your gold set | Renewal leverage sits with the vendor; the model cannot be tuned to your portfolio |
| **2 — Partner: co-develop with a vendor on your claims history** | £0.6m build share + revenue-share ~£0.3m/yr; £0.5m/yr | ~7 months | Derived model **if** the contract assigns it | Data-reuse clause; a partner that is bought out |
| **3 — Build on a foundation model with an internal team** | £1.4m year 1 (six FTE); £0.9m/yr | ~11 months | Everything | Key-person risk; you now run a model-risk programme for it |

**Reading the case.** At 120,000 claims a year the build option never repays itself against a buy — the break-even logic is the same as [§51's](./51-insurance-specific-models-build-adapt-or-buy.md) volume test. The decision flips only if criterion 1 or 2 is decisive: the learned asset is the edge, or the data cannot leave. **Recommend option 1, with an exit and an export test written into the contract, and revisit at the first renewal with eighteen months of your own override data** — which is exactly the leverage the vendor assumes you will not have.

---

## 13.6 The boundary applied to modernisation

| Activity | Model may **propose** | Only code / humans may **decide** |
|---|---|---|
| Legacy code understanding | Explain, document, map business rules | Whether the explanation is correct |
| Test generation | Draft tests | Whether coverage is sufficient |
| Data migration | Propose mappings | **Reconciliation — deterministic arithmetic** |
| Cutover | Draft the runbook | The go/no-go |
| Vendor evaluation | Structure the comparison; extract contract terms | The recommendation, and the contractual position |
| Architecture | Draft options and trade-offs | The ADR, and what is being traded away |
| **Supply chain mapping** | Extract named sub-processors from vendor documentation | **Whether the chain as declared is the chain as operated** — that is an assurance activity |
| **Platform selection** | Place products in archetypes; populate the comparison | **Which archetype the organisation is buying**, and what reversal costs it accepts |

> **The rule:** a model may **explain a legacy system**; it may not **certify a migrated one**. Equivalence is proven by reconciliation and tests, not by a model's assurance that the logic matches.
>
> **The procurement form of the same rule:** a model may **read a contract**; it may not **tell you what you agreed to**. Extraction is a drafting aid, and the contractual position is a human one.

---

## 13.7 Failure modes

| # | Failure | Cost |
|---|---|---|
| 1 | **"Modernise the core first"** applied to a document-intelligence portfolio | A two-year wait for value that did not depend on the core |
| 2 | **Indefinite half-migration** | Two systems, two costs, forever — position 3 without a decommissioning date |
| 3 | **AI-generated documentation trusted unvalidated** | Plausible documentation of a system nobody understands |
| 4 | **Data rights conceded at signature** | The capability is rented forever; the moat was never yours |
| 5 | **Bundled AI features chosen on integration cost** | A lock-in decision nobody framed as one |
| 6 | **Platform that serves one project** | Horizon-2 test fails; pilot purgatory cause 2 |
| 7 | **Deterministic engines treated as legacy** | The fallback rung is decommissioned ([Section 14](./14-ai-failure-exit-recovery.md#144-fallback-architecture--designed-not-improvised)) |
| 8 | **Products not machine-readable** | Every agent-economy ambition is blocked upstream of the technology |
| 9 | **Due diligence stops at the first hop** | Fourth parties unmapped — a regulatory finding under CPS 230 or DORA, and a concentration risk nobody priced |
| 10 | **Silent model substitution** | The system that made a decision under complaint no longer exists, and no one can say when it changed |
| 11 | **Archetypes mixed in one shortlist** | A core decision, a point solution and a compute contract compared on one spreadsheet — three reversal costs, one column |

---

## 13.8 Consulting lens

**The diagnostic questions:**

1. *"Which of your AI use cases actually need core data, and which need documents the core never held?"*
2. *"If you strangle, what is the decommissioning date, and who owns it?"*
3. *"Who owns the data, the embeddings and the model improvements under this contract?"*
4. *"Can a second business unit build on this platform without rebuilding?"*
5. *"Are your products machine-readable?"*
6. *"Name every party that processes this data, including the ones your vendor contracts — and which of them can change without telling you."*
7. *"Which of these five archetypes are we buying, and what does it cost to reverse?"*

**Question 1 is the unblocker** and usually the most valuable thing you say in the meeting — because it separates the portfolio into what genuinely waits on modernisation and what does not, and the second group is normally larger than anyone expects.

### Three ranked options — a client whose AI programme is blocked on core modernisation

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Split the portfolio by data dependency.** Ship the document-intelligence half now; sequence the core-dependent half behind modernisation | Delivers value immediately and de-risks the wait. Requires saying the core programme is not the blocker it was described as |
| **2** | **Progressive strangling with AI-assisted understanding**, with a named endpoint and decommissioning date | The right long answer; needs the discipline to avoid indefinite half-migration |
| **3** | **Wrap and defer.** APIs and orchestration over the existing core; revisit replacement in two years | Fastest, lowest risk, and accumulates debt if the data model is genuinely wrong |

---

## 13.9 Defense drills

### Drill 1 — the CIO

> *"We can't do AI until the core replacement finishes in 2029."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Some of it, yes. Most of it, no."** Split by data dependency: submissions, wordings, bordereaux and correspondence were never in the core, so a replacement does not improve them. Name three use cases that can ship this year | Strongest — falsifiable, immediate, and usually reclaims most of the portfolio |
| **2** | **Invert it.** AI can accelerate the replacement — code understanding, documentation, test generation, mapping. The programme may finish sooner *because* of AI | Reframes AI from a dependent into an accelerant |
| **3** | **Accept and sequence honestly.** If the priority use cases genuinely need core data, say so and use the wait to build data rights, evaluation assets and the accountability architecture | Concedes; keeps credibility; the compounding assets start now regardless |

### Drill 2 — procurement

> *"The core vendor's bundled AI module is half the price of a standalone platform."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Price the exit, then compare."** Who owns the data, embeddings and model improvements; can you change the underlying model; what does leaving cost at renewal? **The cheap option is often a lock-in decision nobody framed as one** | Strongest; converts a price comparison into a strategy decision |
| **2** | **Check the platform test.** Can a second business unit build on it without rebuilding? If not, you are buying a feature, not a platform | Concrete and quickly answered |
| **3** | **Buy it, and keep the gateway.** Take the bundled capability, retain provider abstraction elsewhere so the architecture is not captured | Pragmatic compromise; preserves optionality at some cost |

### Drill 3 — the COO

> *"If AI can read and write to our legacy system through the screen, why are we spending £40m replacing it?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Because the two solve different problems, and conflating them is how a replacement gets cancelled halfway."** AI at the interface fixes **access to** the system — reading, extracting, keying. It does nothing for what actually drives replacement: **product configuration speed, capital and regulatory reporting, vendor support ending, and the cost of every change.** Ask which of those the £40m was justified on, and check whether AI touches it | **Strongest.** It refuses the false trade and hands them a test they can apply themselves |
| **2** | **Reframe the sequencing rather than the decision.** AI at the interface **buys time and reduces the pressure to rush the replacement** — which usually improves the replacement. It is a complement with a real benefit, not a substitute | Constructive, and it is the position that survives contact with a board. Slightly softer |
| **3** | ⚠️ **Name the risk in the question.** Screen-level automation on a system you are replacing is **throwaway work with a maintenance cost**, and it breaks on every UI change. *"Build it where the replacement will not invalidate it — the document and decision layer, not the keystroke layer"* | The most technically honest answer, and the one that changes what gets built. Least satisfying as a direct reply to the question asked |

### Drill 4 — the Chief Risk Officer

> *"Our vendor is ISO 27001 certified and we hold their SOC 2. Due diligence is done."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"That covers the party we contracted. It says nothing about the three behind them."** Name the chain: model provider, hosting region, labelling. Then ask the one question the compliance pack cannot answer — ***which of them can the vendor change without telling us?*** Under CPS 230 and DORA the fourth party is explicitly in scope, so this is a gap in the file, not a preference | **Strongest** — it is specific, it is verifiable in an afternoon, and it converts a comfortable answer into a live action |
| **2** | **Make it concrete with the complaint scenario.** A customer disputes a decision from March. Which model made it? If the vendor upgraded in February and again in April, the system under complaint no longer exists — and that is an evidence problem before it is a compliance one | Lands hard with anyone who has handled a complaint file; slightly narrower than option 1 |
| **3** | **Test the concentration instead of the paperwork.** Map four AI vendors to their hosting; if they resolve to one provider in one region, four procurements each scored "diversified" and the portfolio is not | Quantitative and unarguable, but reframes to resilience rather than answering the due-diligence claim |

---

## Exit checklist — Section 13

- [ ] I can argue all three positions on the legacy question and say where each breaks. **(L3/L4 — the stopping condition)**
- [ ] I can split a portfolio by whether it genuinely depends on core data. **(L3)**
- [ ] I can explain why "modernise first" is false for document-intelligence use cases. **(L4)**
- [ ] I can name the three commonly-omitted reference-architecture elements. **(L2/L3)**
- [ ] I can run a vendor evaluation that weights data rights, model flexibility and exit. **(L3)**
- [ ] I can explain why machine-readable products gate the agent economy. **(L3/L4)**
- [ ] I can place a named platform in its archetype and say what trap the archetype carries. **(L2/L3)**
- [ ] I can map an AI supply chain to the fourth party and say which hops can change without consent. **(L3/L4)**
- [ ] I can show why a bundled AI module is a decision about the core contract, not about the module. **(L4)**
- [ ] I can state the boundary: explain a legacy system, never certify a migrated one. **(L4)**

---

## 13.10 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The three positions on the legacy question | **Position** — the register's framing | A structure for argument, not a finding |
| 2 | McKinsey: agentic AI as a core-modernisation catalyst | **⚠️ D — unverified, no URL** | Carried from the register's own §17 as unverified. **Do not attribute in a client room** |
| 3 | Much AI value comes from documents the core never held | **Position**, strongly supported by this repo's own use cases | UC2, UC4 and UC5 all operate on documents no PAS held |
| 4 | Data rights as the decisive long-run vendor criterion | **Position** | Consistent with [Section 11's](./11-ai-evolution-anticipation.md#112-where-durable-advantage-sits-when-models-commoditise) durable-advantage argument |
| 5 | The five platform archetypes, and the trap each carries | **Position** — a classification, not a market map | Vendors are named **for orientation only**. No product was evaluated, no vendor documentation was read at source, and placements reflect commonly-understood positioning. **Do not present as an assessment** |
| 6 | CPS 230 covers third **and fourth** parties; DORA and the UK operational-resilience regime push the same way | **B** — carried from [§26.3](./26-regulatory-requirements-apac.md#263-australia--the-standards-that-never-say-ai)'s ledger, where `apra.gov.au` was blocked | Re-verify at APRA before client use; the fourth-party point is the load-bearing half |
| 7 | The five-year bundled-vs-best-of-breed comparison | **⚠️ D — illustrative construction** | Every figure is chosen to teach the shape. **The £450k saving equals a 5% concession on a £3m core contract for three years** is arithmetic on invented inputs, not a market observation |
| 8 | "The model provider is the hop most likely to change without notice" | **Position**, strongly implied by vendor practice | A vendor selling *"always the best model"* is describing a variable fourth party. The inference is sound; the frequency is not measured |
| +1 | Duck Creek completed the acquisition of Send Technology Solutions on 3 Jul 2026; marketed as agentic underwriting-to-core | **B** | Duck Creek press releases (PR Newswire); Insurance Journal, 15 Jul 2026. Marketing superlatives not credited |
| +2 | Market in a generational replatforming — on-prem to vendor-run cloud; AI into intake, UW, claims | **C** | Single buyer's-guide summary (CIOPages) |
| +3 | An insurance core-platform vendor announced ISO/IEC 42001 certification (Jun 2025); certification attests to a management system, not product compliance | **B–C** | Vendor announcement (Insurance Edge, 26 Jun 2025); the standard's scope is the second half |
| +4 | The six post-acquisition questions | **D — argued position** | Applies §13.5.2–13.5.3 to a new event |
| 9 | Build / buy / partner — nine criteria and the three-option claims-triage case | **D** — argued construction | Costs and timelines are chosen for the arithmetic; not market quotes |

---

## 13.11 Further reading

| Where | What it adds |
|---|---|
| [Master roadmap §4.9](../insurance-ai-master-roadmap.md) | The register entry this expands |
| [Section 11 §11.2](./11-ai-evolution-anticipation.md#112-where-durable-advantage-sits-when-models-commoditise) | Why data rights and workflow position are the durable layers |
| [Section 14 §14.8](./14-ai-failure-exit-recovery.md#148-operational-resilience-third-party-risk-and-regulatory-exit) | Substitutability and regulator-expected exit plans |
| [Section 26 §26.3](./26-regulatory-requirements-apac.md#263-australia--the-standards-that-never-say-ai) | CPS 230 — the obligation behind the fourth-party register |
| [Section 23 §23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models) | Whether you *may* use the data; §13.5.2 asks *where* it goes |
| [Section 20 §20.4](./20-tooling-and-the-steps-that-run-it.md#204-build-buy-or-neither--the-decision-rule) | The same buy decision one layer down, at tool level |
| [Module 29 — Legacy Modernization & Core-System Integration](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-29-legacy-modernization-integration.md) | Guidewire/Duck Creek/mainframe, strangler-fig, anti-corruption layers |
| [Module 31 — Integration Architecture](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-31-integration-architecture-apis-events.md) | ACORD, open insurance, agent-ready APIs |
| [Module 19 — Insurtech & Vendor Ecosystem](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-19-insurtech-vendor-ecosystem.md) | Build/buy/partner and sourcing |
| [Appendix L — Reference Architecture Patterns](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-l-reference-architecture-patterns.md) | Seven reusable patterns |

---

*Nothing here is legal or contractual advice. Vendor terms, data rights and exit provisions require qualified counsel.*

→ Next: **[Section 14 — AI Failure, Exit, Fallback & Recovery](./14-ai-failure-exit-recovery.md)**
← Back to **[Learning Guide home](./README.md)**
