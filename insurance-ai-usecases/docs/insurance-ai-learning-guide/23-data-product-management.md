# Section 23 — Data Product Management for AI

**Not in the master roadmap · Written from a gap analysis · Full treatment**

> **Why this section exists, stated honestly.** A search across the guide for the working vocabulary of data product management returned nothing:
>
> | Term | Occurrences across 22 sections |
> |---|---:|
> | `data contract` | **0** |
> | `lineage` | **0** |
> | `data catalog` · `master data` | **0** |
> | `data mesh` · `data fabric` | **0** |
>
> Data appears constantly in this guide — as a feasibility question, a readiness objection, a gold-set input — but **never as something you *manage*.** [§16.3](./16-reference-sections.md#163-domain-6--data--ai-architecture-compressed--45-at-target) gives the architecture in compressed form and stops there.
>
> **That leaves the capability chain with a second weak link** alongside [agents](./22-agentic-ai-product-management.md): *Insurance Domain → Consulting → Product Strategy → **AI/Data** → GenAI/RAG → Agents → Product Build → Evaluation → Governance → Transformation → Executive Value*.
>
> **The stopping condition:** deep enough when you can **say exactly what data a proposed AI product needs, whether the firm has it, whether it is *permitted* to use it, and what it would cost to make it usable** — and defend a "no" on any of the four.

---

## Visual overview — the constraint moved, and most programmes did not notice

```mermaid
flowchart TB
    subgraph CL["CLASSICAL ML — what data readiness meant"]
        direction TB
        C1["Structured rows"] --> C2["Clean features ·<br/>consistent schema ·<br/>historical depth"]
        C2 --> C3["<b>The blocker:</b><br/>data quality"]
    end
    subgraph GEN["GENAI / RAG — what it means now"]
        direction TB
        G1["<b>Documents</b><br/>slips · wordings · bordereaux ·<br/>loss runs · adjuster notes"] --> G2["Findable · parseable ·<br/>permissioned ·<br/><b>rights-cleared</b>"]
        G2 --> G3["<b>The blocker:</b><br/>accessibility and rights"]
    end

    CL --> Q["<b>Why the two-year data programme<br/>does not unblock the AI product</b><br/><i>it is fixing the left-hand column</i>"]
    GEN --> Q

    style C3 fill:#57534e,color:#fff
    style G3 fill:#7f1d1d,color:#fff
    style Q fill:#0f172a,color:#fff,stroke-width:3px
```

> **This is the finding to lead with, and it reframes the most common objection in insurance AI.** When a CIO says *"our data isn't ready"*, they are almost always describing **structured data quality** — the warehouse, the policy data model, the reconciliation backlog. That work is real and it is usually multi-year.
>
> **But a document-extraction or retrieval product does not consume that data.** It consumes **PDFs, emails, spreadsheets and scanned schedules**, and its blockers are entirely different: can you find them, can you parse them, are you allowed to use them, and can you attach permissions to them.
>
> **So the honest answer to "our data isn't ready" is a question: *ready for what?*** [§02's drill](./02-ai-product-strategy.md#213-defense-drills) answers the objection rhetorically. **This section is why the answer is true.**

---

## 23.1 What each kind of AI product actually needs

*The first thing to establish, because it determines whether the data programme is on your critical path at all.*

| Product type | Consumes | Binding constraint | On the data-warehouse critical path? |
|---|---|---|---|
| **Document extraction** | Source documents | **Parseability**, format variance | ❌ **No** |
| **Retrieval / knowledge assistant** | Document corpora + permissions | **Findability and access control** | ❌ **No** |
| **Summarisation of a case** | Records + attachments from operational systems | **API access**, not warehouse quality | ⚠️ Partly |
| **Classification / triage** | Labelled historical outcomes | **Label availability** — usually the real gap | ✅ Yes |
| **Risk scoring / pricing support** | Clean structured features, deep history | **Data quality and lineage** | ✅ **Yes, fully** |
| **Portfolio analytics** | Aggregated, reconciled exposure | **Reconciliation and master data** | ✅ **Yes, fully** |

> **The sequencing consequence is the whole strategic point.** The top two rows are the ones with the fastest time-to-value in most insurers — and they are **the two least dependent on the data programme**. An AI portfolio sequenced by data dependency looks completely different from one sequenced by enthusiasm, and it delivers years earlier.
>
> **The corollary for the strategist: do not let the AI roadmap be held hostage to a data programme it does not depend on.** That is one of the four causes of [pilot purgatory](./09-ai-transformation.md) with a respectable-sounding justification attached.

---

## 23.2 The data lifecycle, and the three places AI products break it

```mermaid
flowchart LR
    S["Source"] --> I["Ingestion"] --> ST["Storage"] --> T["Transformation"]
    T --> Q["<b>Quality</b>"] --> G["<b>Governance<br/>&amp; rights</b>"] --> F["Feature /<br/>knowledge"]
    F --> M["AI model"] --> D["<b>Decision</b>"] --> FB["<b>Feedback</b>"]
    FB -.->|"the loop most<br/>products never close"| S

    style Q fill:#78350f,color:#fff
    style G fill:#7f1d1d,color:#fff
    style D fill:#0f172a,color:#fff
    style FB fill:#14532d,color:#fff
```

**Three breakages, in the order they are usually discovered:**

| # | Break | Symptom | Why it happens |
|---|---|---|---|
| **1** | **Rights are checked after design** | A working prototype that cannot go live | Governance treated as a launch gate, not a [Stage-2 input](./18-ai-product-process-documentation.md#181-the-stage-model) |
| **2** | **Feedback never returns to source** | The model never improves; the same corrections recur | The loop is drawn on the architecture and not built |
| **3** | **Transformation destroys what the AI needed** | Pipelines built for BI drop the free text | **BI wanted the code; the AI wanted the note** |

> **Breakage 3 is the subtle one and it is common.** Insurance ETL has spent twenty years reducing rich inputs to reportable fields — a claim note becomes a cause code, a submission becomes twelve rating factors. **That transformation is lossy in precisely the direction GenAI needs.** The adjuster's narrative, the broker's covering email and the underwriter's referral comment are usually the most valuable text the firm owns, and the warehouse is where they went to die.
>
> **The practical instruction: for a GenAI product, go to the *source* system or the document store, not the warehouse.** The warehouse is a rear-view mirror built for a different question.

---

## 23.3 Data contracts — what turns a dataset into a product

**A data product is not a dataset with a nice name. It is a dataset with an *interface and a promise*.** The contract is that promise, written down.

| Field | What it states | Why an AI product needs it |
|---|---|---|
| **Schema** | Fields, types, cardinality | Breakage here breaks the product silently |
| **Semantics** | What each field *means* | ⚠️ *"Loss date"* differs between claims and finance. **This field prevents more incidents than any other** |
| **Freshness SLA** | How current, guaranteed | A retrieval index over stale documents is confidently wrong |
| **Quality thresholds** | Completeness, validity, agreed numerically | The AI's input floor |
| **Change policy** | Notice period; breaking-change process | **A silent upstream change is a production incident with no alert** |
| **Rights and permitted use** | What this may lawfully and **contractually** be used for | See [§23.6](#236-rights--the-constraint-nobody-models) |
| **Owner** | A named person, not a team | Someone to call |
| **Lineage reference** | Where it came from | Required for [provenance](./04-ai-evaluation-quality-assurance.md#412-provenance--what-each-kind-of-test-set-can-and-cannot-prove) claims |

> **The change-policy row is the one that saves an AI product from its most avoidable outage.** A model tested against a schema that changes without notice will not error — **it will quietly degrade**, because a missing field becomes an empty string and the model does its best with it. **A silent quality collapse is exactly the [time-to-detection](./14-ai-failure-exit-recovery.md#141-why-ai-failure-is-structurally-different) problem §14 warns about**, arriving through the data layer instead of the model.
>
> **The AI PM's ask is small and specific:** *"give me a notice period on breaking changes, and a test I can run in CI that fails when the contract is violated."* That is one conversation and it removes a class of incident permanently.

---

## 23.4 Quality — six dimensions, and which ones each AI actually needs

**Do not ask "is the data good?" It is unanswerable and it invites a two-year programme.** Ask which dimension this product is sensitive to.

| Dimension | Means | Most sensitive product |
|---|---|---|
| **Completeness** | Required values present | Risk scoring — missingness is itself signal |
| **Validity** | Conforms to rules and ranges | Anything feeding deterministic engines |
| **Accuracy** | Matches reality | **Hardest and most expensive to establish** |
| **Consistency** | Agrees across systems | Portfolio and exposure aggregation |
| **Timeliness** | Current enough for the decision | Retrieval and case summarisation |
| **Uniqueness** | No unmanaged duplicates | Claims, fraud, exposure — **duplicate claimants are a real defect** |

> **The reframe worth taking into a data-readiness workshop:** *"we do not need good data. We need data that is good enough **in the dimensions this product depends on** — and here are the two."* That converts an unbounded programme into a scoped, fundable piece of work, and it is the most useful sentence in this section.

**For document-based products, the quality dimensions are different again**, and standard frameworks do not cover them:

| Dimension | Question | Typical insurance reality |
|---|---|---|
| **Parseability** | Is the text extractable? | Scanned PDFs and image-only faxes are still common |
| **Format variance** | How many layouts? | Bordereaux: effectively **one per coverholder** |
| **Version certainty** | Is this the operative wording? | Endorsements supersede; the store often holds both |
| **Findability** | Can it be retrieved by case? | Documents filed by date rather than by risk |
| **Permission granularity** | Can access be scoped **per document**? | Usually **no** — the hardest one to fix |

---

## 23.5 Lineage, catalog and master data

| Capability | What it is | What it unlocks for AI |
|---|---|---|
| **Lineage** | Where a value came from, through every hop | **Impact analysis** — when a source changes, which models are affected? Without it, that question needs an archaeologist |
| **Catalog** | Findable inventory with owners and definitions | Stops the discovery phase being a hunt; **the fastest thing to fix on this list** |
| **Master data** | The single agreed record of an entity — party, policy, claim | **Entity resolution.** Whether two claims are the same claimant is a master-data question, not an AI one |
| **Reference data** | Agreed code lists — perils, causes, currencies, territories | The join keys that make aggregation possible |

> **Master data deserves the emphasis, because AI teams routinely try to solve it with a model.** *"Are these the same party?"* is entity resolution, and it is a **deterministic problem with a probabilistic assist** — never the reverse. A model may **propose** a match; the match itself belongs in a mastering process with a threshold, an audit trail and a human queue for the ambiguous band. **A fraud or aggregation product built on model-inferred identity has put a probabilistic component underneath a regulatory number**, which is the [boundary](./02-ai-product-strategy.md) violated at the data layer rather than the application layer.

---

## 23.6 Rights — the constraint nobody models

**This is the most under-managed data constraint in insurance, and it is contractual before it is regulatory.**

A general insurer holds data that arrived under **several different permission regimes at once**:

| Source | Who owns / controls use | The trap |
|---|---|---|
| **Direct policyholder data** | The insurer, within its privacy notice | Purpose limitation — was AI training in scope? |
| **Broker-supplied submission data** | ⚠️ Often **contractually restricted** | Frequently usable *for the quote* and not for model training |
| **Delegated authority / coverholder data** | ⚠️ Governed by the **binder agreement** | Terms vary per binder — there is no single answer |
| **Reinsurance / pool data** | Governed by treaty and bureau rules | Often explicitly bars secondary use |
| **Third-party enrichment** | The vendor's licence | **Per-use pricing and derived-data clauses** |
| **Industry / bureau data** | Bureau rules | Usually the strictest, and the most valuable |

> **The question to ask at Stage 2, and almost nobody does: *"may we use this data for this purpose, and where is that written?"*** Not *"do we have it?"* — possession and permission are different things, and in a delegated-authority book the permission may differ **per coverholder**, which is a product-scoping fact, not a legal footnote.
>
> **The failure mode is expensive and late:** a model trained on the full book, discovered at the launch gate to include data whose binder does not permit secondary use. **The remediation is retraining and re-evaluation** — weeks — and it is entirely avoidable with a one-hour rights review before build.

**The one artifact worth introducing: a data rights register** — one row per source, with the permitted purpose, the instrument that grants it, and the expiry or review date. It is a page, it lives with the [data sheet](./18-ai-product-process-documentation.md#182-the-documentation-set), and it is the fastest way to make this checkable rather than assumed.

---

## 23.7 Ground truth and the economics of labelling

**Labels are where AI programmes quietly overspend, and where they most often run out of the input they cannot buy: expert attention.**

| Source of truth | Cost | Reliability | Where it fits |
|---|---|---|---|
| **Historical outcomes** | ~Free | ⚠️ Reflects **past process**, including past errors | Triage, propensity |
| **Existing operational fields** | Free | ⚠️ Often filled for workflow, not accuracy | Weak labels, useful in bulk |
| **SME annotation** | **Expensive — the scarce input** | **Highest** | [Gold sets](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification), hard cases |
| **User corrections in production** | ~Free once built | High, and **biased toward what users notice** | The compounding source |
| **Synthetic** | Cheap | ⚠️ Only as good as its generator | Coverage of rare cases, **never the basis of a claim** |

> **The point that changes how a programme is planned: the binding constraint on AI quality in insurance is usually senior underwriter and claims-handler attention, not compute or model capability.** Those people are fully occupied doing the work the AI is meant to help with. **Booking their time is a scheduling decision made at [Stage 3](./18-ai-product-process-documentation.md#stage-3--definition), and it is the most common reason a launch gate slips.**
>
> **The design response is to make production corrections the primary label source.** Every override is a labelled example produced by an expert who was already going to do that work — which is why [§20](./20-tooling-and-the-steps-that-run-it.md#203-the-two-that-matter-more-than-the-rest) insists the override log is built rather than bought, and why the feedback loop in §23.2 is the highest-return thing on the diagram.

**Inter-rater agreement, stated once because it is routinely skipped:** if two experts disagree on 15% of cases, **no model can exceed 85% "accuracy" against either of them**, and a headline above that means the rubric is loose rather than the model excellent. **Measure agreement before you measure the model.**

---

## 23.8 Centralised, mesh, or something honest in between

| Model | Fits when | Fails when |
|---|---|---|
| **Centralised platform team** | Few sources, scarce data talent, strong central mandate | It becomes a queue; **domain meaning is lost in translation** |
| **Data mesh** — domains own their data products | Genuine domain teams with real capability and a funded platform | ⚠️ **Adopted as a label for "no central team"** — which is not mesh, it is abdication |
| **Hub-and-spoke** | Central platform, contracts and governance; domains own content | The pragmatic answer for most insurers |

> **The insurance-specific caution: mesh assumes domains that can staff a data product.** Underwriting, claims and finance in a mid-size insurer usually cannot, and calling the existing fragmentation "mesh" formalises the problem rather than solving it. **Hub-and-spoke, with data contracts as the interface, is what most firms actually need** — and the contract is what makes it work, because it is the thing that survives the org chart being redrawn.

---

## 23.9 Insurance data specifics

| Asset | Why it matters for AI | The catch |
|---|---|---|
| **Policy data across PAS generations** | The spine of everything | Multiple systems, multiple eras, **same field meaning different things** |
| **Claims notes and correspondence** | **The richest text the firm owns** | Least governed; full of personal and special-category data |
| **Submissions and slips** | The underwriting corpus | Unstructured, broker-formatted, **rights-restricted** |
| **Wordings and endorsements** | The authority for coverage answers | **Version certainty is the whole problem** |
| **Bordereaux** | Delegated authority exposure and claims | Format per coverholder; **the canonical insurance data problem** |
| **Loss runs** | Prior experience | Arrive as PDFs from other carriers |
| **Exposure data** | Aggregation and CAT | Geocoding quality drives everything downstream |
| **Reference: perils, causes, territories** | Join keys | Inconsistent across systems and eras |

> **Claims notes are the asset to think hardest about.** They contain the causal narrative that structured cause codes flatten away — and they are also where medical detail, third-party names and special-category data sit. **The highest-value text corpus in the firm is also its highest-sensitivity one**, which is precisely why [§20's point about the trace store](./20-tooling-and-the-steps-that-run-it.md#205-the-insurance-specific-constraints-on-tool-choice) matters: the moment those notes enter a prompt, they enter your observability platform too.

---

## 23.10 The boundary applied to data

| Decision | May a model propose? | Who decides |
|---|---|---|
| Flagging a data quality anomaly | ✅ Yes | **A rule fires; the threshold is code** |
| **Correcting a value in a system of record** | ❌ **Never** | A human, through the normal correction process |
| Suggesting an entity match | ⚠️ May propose with a score | **Deterministic threshold**; ambiguous band to a human queue |
| Inferring a missing field | ⚠️ May propose, **must be labelled inferred** | 🛑 **An inferred value must never become indistinguishable from a sourced one** |
| Classifying data sensitivity | ⚠️ May propose | **Data owner / DPO decides** |
| **Whether a use is permitted** | ❌ **Never** | **The rights register and, where unclear, counsel** |
| Generating synthetic records | ✅ Yes | ⚠️ **Provenance recorded**; never the basis of an accuracy claim |

> **The inferred-value row is the one that causes lasting damage.** An imputed value written back without a marker is indistinguishable from a measured one a year later — **and it will be used in a reserving or pricing exercise by someone who does not know.** Carry the marker in the schema, not in a comment. **This is the deterministic boundary applied at the data layer, and it is the version of the rule with the longest half-life**, because bad data outlives the product that created it.

---

## 23.11 Metrics

| Metric | Why | Healthy |
|---|---|---|
| **Data products with a signed contract** | The interface exists | **100%** of AI-consumed sources |
| **Contract violations caught in CI** | The test exists and runs | **> 0 caught** — zero means it is not testing |
| **Breaking changes with notice given** | The commitment held | **100%** |
| **Sources in the rights register** | The constraint is checkable | **100%**, reviewed annually |
| **Time from data request to access** | The real discovery bottleneck | **< 10 working days** |
| **Label sources: SME vs production correction** | Whether the loop is compounding | **Shifting toward corrections** over time |
| **Inter-rater agreement on the gold set** | The ceiling on measurable accuracy | **Measured before any accuracy claim** |
| **Inferred values marked as inferred** | The longest-lived boundary rule | **100%** |

---

## 23.12 Failure modes

| # | Failure | Detection | Cost |
|---|---|---|---|
| 1 | **AI roadmap blocked on a data programme it does not depend on** | Document products waiting on a warehouse | **Years of delay for no reason** |
| 2 | **Rights checked at the launch gate** | Working prototype, unusable in production | Retraining and re-evaluation |
| 3 | **Warehouse used as the source for a GenAI product** | The free text is gone | The most valuable input was dropped upstream |
| 4 | **No change policy on an upstream source** | Silent degradation, no alert | Quality collapse with a long time-to-detection |
| 5 | **"Is the data good?" asked unqualified** | Two-year programme proposed | Unbounded scope, unfundable |
| 6 | **Entity resolution solved with a model** | No deterministic threshold or queue | **Probabilistic identity under a regulatory number** |
| 7 | **Inferred values written back unmarked** | Schema has no provenance flag | **Corrupts downstream actuarial work, permanently** |
| 8 | **SME labelling time not booked** | Gold set waits on unavailable experts | The most common cause of a slipped gate |
| 9 | **Feedback loop drawn but not built** | No override log | The compounding label source never starts |
| 10 | **"Mesh" declared without capability** | No domain data teams exist | Fragmentation, formalised |
| 11 | **Field semantics undocumented** | Two systems disagree on "loss date" | Reconciliation disputes that look like AI defects |
| 12 | **Delegated-authority rights assumed uniform** | One answer given for all binders | Terms vary per coverholder; the answer is wrong somewhere |

---

## 23.13 Consulting lens

**Where this converts:** data readiness is the single most common stated blocker in insurance AI, and it is usually **mis-diagnosed**. Correctly re-diagnosing it in the first meeting is one of the fastest credibility wins available.

**Three ranked options — a client who says "we need to fix our data before we can do AI"**

| | Option | Trade-off |
|---|---|---|
| **1** | **Split the portfolio by data dependency.** Show that document and retrieval products do **not** depend on the warehouse, and start those now while the data programme continues for the products that genuinely need it | **Strongest.** Unblocks 12–24 months of delivery, and it is verifiable rather than rhetorical. Needs the candidate list to exist |
| **2** | **Scope quality to dimensions.** Replace *"is the data good?"* with the two dimensions each product actually depends on, and fund that instead | Converts an unbounded programme into a fundable one. **Narrower than option 1, and often the follow-on** |
| **3** | **Run the rights review first.** One page per source: permitted purpose, instrument, expiry | Cheap, fast, and it **finds the blocker that would otherwise appear at the gate**. Weakest as a standalone engagement |

> **The line that lands, because it is both a concession and a correction:** *"You are right that your data isn't ready — for pricing models. It is ready enough for the two products I would start with, and those don't touch the warehouse."*

---

## 23.14 Defense drills

### Drill 1 — the CDO

> *"You're proposing to bypass our data platform. We spent four years building it."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Not bypass — different consumer."** The platform serves reporting, pricing and exposure, and it is the right source for those. **A document-extraction product consumes PDFs, and those never enter the platform.** Then be specific about what the platform *does* unblock — the risk-scoring and portfolio products on the roadmap | **Strongest.** Refuses the framing, and gives the platform genuine credit where it earns it |
| **2** | **Raise the lossy-transformation point.** *"Your pipelines drop the adjuster narrative because BI never needed it — and that narrative is what this product reads"* | Precise and usually new information; **land it as a design fact, not a criticism** |
| **3** | **Propose the platform owns the documents too.** Corpus, permissions, lineage — extending the mandate rather than routing around it | Best long-term answer politically; **slowest, and it puts the platform on the critical path** |

### Drill 2 — the DPO

> *"Which of this training data were we actually permitted to use?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **Produce the rights register.** One row per source, the permitted purpose, the instrument granting it, the review date — **and the sources deliberately excluded, with the reason** | The only clean answer, and it **requires having done it at Stage 2**, which is why §23.6 sits before the build |
| **2** | **Segment the answer by regime.** Direct policyholder data, broker-supplied, delegated authority, third-party — different answers, stated separately, because a single answer is wrong somewhere | Strong when the register is partial; shows you know the terms vary per binder |
| **3** | **Escalate honestly with a remediation date.** *"Two sources are unconfirmed. We have excluded them from training pending review, and here is the date"* | Costs the timeline; **far better than an assurance you cannot evidence** |

### Drill 3 — the Head of Underwriting

> *"You want forty hours of my senior underwriters' time to label examples. They're my scarcest resource."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"They are, which is why we are asking for forty hours once rather than forty a month forever."** The gold set is the asset that lets the product be trusted, and after launch **the labels come from their ordinary corrections** — no extra time. Show the override log doing the work | **Strongest.** Bounds the ask, names the payoff, and shows the ask does not recur |
| **2** | **Reduce the ask by targeting.** Label only the **hard and disputed** cases; use historical outcomes for the easy bulk | Cuts the ask substantially; **flag that historical labels carry past process errors** |
| **3** | **Trade for their agenda.** Ask which decisions *they* find hardest, and build the gold set around those so the output serves them first | Slowest to start, and it converts a cost into their project — often the difference between adoption and indifference |

---

## Exit checklist — Section 23

- [ ] I can explain why **the binding data constraint differs** between classical ML and GenAI products. **(L4)**
- [ ] I can sequence a portfolio by **data dependency** and unblock the products that do not need the warehouse. **(L4)**
- [ ] I can name the eight fields of a **data contract** and say which prevents silent degradation. **(L3)**
- [ ] I can replace *"is the data good?"* with **two named dimensions**. **(L4)**
- [ ] I know the **five document-specific quality dimensions** structured frameworks omit. **(L3)**
- [ ] I ask **"may we use this, and where is that written?"** at Stage 2. **(L4)**
- [ ] I know why **delegated-authority rights vary per binder**. **(L4)**
- [ ] I can explain why **entity resolution is deterministic with a probabilistic assist**, never the reverse. **(L4)**
- [ ] I never let an **inferred value** be written back unmarked. **(L4)**
- [ ] I book **SME labelling time at Stage 3**, and design the correction loop to replace it. **(L3)**

---

## 23.15 Source ledger

**Grades:** **A** = read at primary source · **B** = search-surfaced, corroborated · **C** = single secondary source · **D** = inference, assumption or reasoned position.

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | Data contract, lineage, catalog and master data as standard data-management concepts | **B** — established practice | Terminology stable across DAMA-style frameworks; **no primary text read here** |
| 2 | Data mesh's premise of domain-owned data products | **B** | Widely documented; **the critique in §23.8 is mine** |
| 3 | The six quality dimensions | **B** — conventional | Names vary slightly by framework |
| 4 | **The binding constraint differs between classical ML and GenAI products** | **D** — **argued position**, and the section's central claim | Reasoning in §23.1 and §23.2. **Disagree with it on the reasoning** |
| 5 | The five document-specific quality dimensions | **D** — **constructed** | Not a standard framework. Offered because standard ones do not cover documents |
| 6 | Insurance data arrives under several distinct permission regimes; delegated-authority terms vary per binder | **D** — structural, from how binders work | ⚠️ **Confirm against actual binder wordings — do not assert generally to a client** |
| 7 | Inter-rater agreement bounds measurable model accuracy | **B** — follows from measurement theory | Carried from [§04](./04-ai-evaluation-quality-assurance.md) |
| 8 | Warehouse pipelines commonly discard free text | **D** — **reasoned observation** | Consistent with how BI-driven ETL is specified; **not measured** |

---

## 23.16 Further reading

- [Section 16 §16.3](./16-reference-sections.md#163-domain-6--data--ai-architecture-compressed--45-at-target) — the data architecture this section makes manageable
- [Section 04](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) — gold sets, provenance, and the labelling that feeds them
- [Section 22](./22-agentic-ai-product-management.md) — the other weak link in the capability chain
- [Section 18 §18.1](./18-ai-product-process-documentation.md#181-the-stage-model) — Stage 2, where the rights question belongs
- [Section 02](./02-ai-product-strategy.md#213-defense-drills) — the *"our data isn't ready"* drill, which this section supplies the substance for
- [Section 11 §11.2.1](./11-ai-evolution-anticipation.md#1121-privacy-preserving-computation--the-unlock-for-inter-firm-data) — inter-firm data, where the rights question becomes a strategy

---

→ Next: **[Section 24 — RAG & Retrieval Product Design](./24-rag-retrieval-product-design.md)**
← Back to **[Learning Guide home](./README.md)**
