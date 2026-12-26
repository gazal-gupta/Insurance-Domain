# Section 48 — Ontology, Knowledge Graphs and Data Standards: Where Meaning Lives, and What Crosses the Boundary

**The data foundation, continued · Forty-eighth in the [build order](./README.md#build-order) · When retrieval is enough, when it is not, and which standard to adopt at the edge**

> **[Section 47](./47-the-insurance-data-model.md) draws the entities. This section asks two further questions a chief data officer will raise in the same meeting: *"AIG has built an ontology — do we need a knowledge graph?"* and *"which of the industry data standards should we adopt?"* Both are answered badly when the vocabulary is loose, and the vocabulary is very loose.**
>
> **The T-shape stopping condition:** deep enough to **say what an ontology, a knowledge graph, a semantic layer and a data standard each are and are not; decide whether retrieval alone is enough for a given product; and place ACORD and the Lloyd's reporting standards correctly relative to a canonical model.** Too deep when you are writing OWL, SPARQL or a graph schema.

**The measured gap this closes.** Against the forty-seven sections before it (and before [§47](./47-the-insurance-data-model.md)):

| Term | Hits, before this pair of sections |
|---|---:|
| `ontology` | **0** |
| `knowledge graph` | 1, one clause in §16 |
| `GRLC` · `Core Data Record` · `Coverholder Reporting Standards` | **0** |
| `ACORD` | 4, one line each |
| `data standard` | **0** |

**The guide taught retrieval in depth ([§24](./24-rag-retrieval-product-design.md)) and a semantic layer in a paragraph ([§38.1.1](./38-reference-technology-architecture.md#3811-the-semantic-layer-and-why-insurance-needs-it-more-than-most)) — and said nothing about the layer between them, where the best-resourced insurers report spending the foundation effort.**

---

## Visual overview — five things that are not the same thing

```mermaid
flowchart TB
    S["<b>DATA STANDARD</b><br/>the message that crosses a boundary<br/><i>ACORD · Lloyd's reporting standard</i>"]
    C["<b>CANONICAL MODEL</b><br/>what you hold inside<br/><i>§47 — entities, keys, time, version</i>"]
    O["<b>ONTOLOGY</b><br/>what the terms mean and how they relate<br/><i>concepts · relationships · constraints · actions</i>"]
    G["<b>KNOWLEDGE GRAPH</b><br/>the instances, linked<br/><i>this account · these locations · these losses</i>"]
    R["<b>RETRIEVAL + RULES + MODEL</b><br/>vector search over clauses · graph traversal ·<br/>deterministic rules · a language model"]
    S -->|"mapped once"| C
    C -->|"given meaning"| O
    O -->|"populated"| G
    G --> R
    R --> D["<b>EVIDENCED RECOMMENDATION</b><br/>→ a named human"]

    style S fill:#1e3a5f,color:#fff
    style C fill:#14532d,color:#fff
    style O fill:#78350f,color:#fff
    style G fill:#78350f,color:#fff
    style D fill:#0f172a,color:#fff,stroke-width:2px
```

> **The organising claim:**
>
> ***A standard fixes the shape of a message. A canonical model fixes the shape of what you keep. An ontology fixes what the words mean. A graph holds the facts those words describe. Retrieval, rules and a model then work on all of it.*** Buying or building one of the five does not give you the other four — and the commonest strategic error is to expect the layer you have to do the job of the layer you don't.

---

## 48.1 Five words, five different jobs

| | The question it answers | Who owns it | Insurance example | How it fails |
|---|---|---|---|---|
| **Data standard** | *How do two organisations exchange this?* | An industry body (ACORD; Lloyd's) | A placing message from broker to carrier; a bordereau from coverholder to managing agent | Used as an internal model; frozen while the business moves |
| **Canonical model** | *What do we hold, with which keys, as at when?* | The insurer's data function | The party, policy and submission entities of [§47](./47-the-insurance-data-model.md) | A vendor's schema adopted by default |
| **Semantic layer** | *What is the one definition of this business term, and where is it computed?* | Data and finance, jointly | *Loss ratio*, *written premium*, *exposure* defined once ([§38.1.1](./38-reference-technology-architecture.md#3811-the-semantic-layer-and-why-insurance-needs-it-more-than-most)) | Two dashboards, two definitions |
| **Ontology** | *What kinds of thing exist, how do they relate, what must be true of them, and what can be done to them?* | A business–data partnership, with named owners | *An account has policies; a policy has locations; a location has a building with an occupancy exposed to perils* | Never owned; drifts from the business |
| **Knowledge graph** | *What is connected to what, for this account, right now?* | Whoever runs the platform | The specific account, its locations, its losses, the guideline that applies | A second system of record nobody reconciles |

> **"Ontology" is the most overloaded word in the table, and a strategist should ask which one is meant.** Three meanings circulate:
>
> 1. **A formal ontology** — concepts, relations and logical constraints in a standard language (RDF/OWL), able to support automated reasoning.
> 2. **A platform object model** — the layer of *objects, links and actions* a data platform provides over an enterprise's data, so that applications and agents work on business concepts rather than tables. AIG's "ontology" is reported as this, built on Palantir's platform (§48.4).
> 3. **A glossary with ambition** — an agreed list of terms and definitions.
>
> **All three are useful. They are not interchangeable, and a proposal that says "we'll build an ontology" without saying which has not yet said what it will build.**

---

## 48.2 What a graph adds that retrieval does not

**Retrieval finds the passage. A graph answers the question that joins across things.** Three questions, in increasing need of structure:

| Question | What answers it | Why |
|---|---|---|
| *"What does the wording say about escape of water?"* | **RAG** over versioned clauses ([§24](./24-rag-retrieval-product-design.md)) | One passage, one document. A vector index is the right tool |
| *"Which of this account's locations are in the flood zone, carry a water sublimit below their insured value, and had a water loss in the last three years?"* | **Graph traversal + rules** | It joins four entity types. A paragraph cannot hold the answer; a path through the account, location, coverage and loss can |
| *"Who is connected to these three claims?"* | **Graph analytics** ([§35.3](./35-model-families.md#353-graphs-and-why-a-per-claim-classifier-structurally-cannot-find-a-ring)) | The answer is in the relationships, not in any row |

The traversal that matters most in commercial underwriting runs along the structure of the account:

> **Account → Policy → Location → Building → Occupancy → Perils → Historical losses → Underwriting guidance → Decision.**

Each arrow is a relationship that either exists in a governed model or is reconstructed, badly, by a language model reading text. **A language model asked a multi-hop question over unstructured text answers it fluently and, when a hop is missing, invents the missing link.** The graph makes the hop explicit, so it can be checked and cited.

**Three further things a graph gives that retrieval cannot:**

- **Aggregation.** Accumulation — how much do we have exposed in this flood zone, across all accounts and lines? — is a graph and arithmetic question, never a language one.
- **Explanation by path.** *"Referred because this location links to a building with a combustible occupancy and an open fire loss"* is a path a human can read and an auditor can replay.
- **A constraint surface for the model.** The ontology says which entity types are allowed, so an extraction that produces something outside it is rejected rather than stored.

---

## 48.3 The architecture — RAG, ontology, graph and rules together

```mermaid
flowchart LR
    Q["<b>QUESTION OR TASK</b><br/>from a user or an agent"] --> RT{"<b>ROUTER</b><br/>deterministic:<br/>what kind of question?"}
    RT -->|"passage"| V["<b>VECTOR RETRIEVAL</b><br/>clauses · guidelines<br/>version-filtered"]
    RT -->|"joins entities"| GR["<b>GRAPH TRAVERSAL</b><br/>along ontology<br/>relationships"]
    RT -->|"decision or number"| RU["<b>RULES ENGINE</b><br/>appetite · authority ·<br/>referral · pricing"]
    V --> CX["<b>CONTEXT ASSEMBLY</b><br/>each item with its source"]
    GR --> CX
    RU --> CX
    CX --> LL["<b>LANGUAGE MODEL</b><br/>drafts · summarises"]
    LL --> VF["<b>VERIFY</b><br/>every claim re-read<br/>against its source"]
    VF --> H["<b>NAMED HUMAN</b>"]

    style RT fill:#1e3a5f,color:#fff,stroke-width:2px
    style RU fill:#14532d,color:#fff
    style VF fill:#14532d,color:#fff
    style LL fill:#78350f,color:#fff
    style H fill:#0f172a,color:#fff,stroke-width:2px
```

**Where each component is the authority:**

| Component | Authoritative for | Never allowed to |
|---|---|---|
| **Vector retrieval** | Finding candidate passages | Decide that a passage is in force (the effective-date filter does) |
| **Graph** | Which things are related, and how | Hold a value that is not also in the system of record |
| **Rules engine** | Appetite, authority, referral, price | Be overridden by the model's fluency |
| **Language model** | Reading, drafting, summarising | Produce a number, a status or a link the other three did not supply |
| **Verifier** | Whether a claim matches its source | — (it is code; it can say *not found*) |

**The ontology constrains four things**, which is its practical value: *extraction* (only entity types in the model), *retrieval* (filter by version, jurisdiction and line), *generation* (cite a node or a clause, not a recollection) and *validation* (a link that violates a constraint is a defect, not a finding).

### When it is worth the cost — an honest comparison

| Worth building when… | Retrieval alone is enough when… |
|---|---|
| Several AI products will share the same context ([§47.11](./47-the-insurance-data-model.md#4711-one-model-many-products--and-where-a-standard-fits)) | One product answers questions from one corpus |
| Questions routinely **join across entities** (account, location, loss, guidance) | Questions are answered by a passage |
| **Accumulation or portfolio views** are needed | Exposure is analysed elsewhere |
| Decisions must be **explained by path** to a regulator or a reinsurer | A cited quotation is explanation enough |
| The insurer will run **agents** that act across systems ([§22](./22-agentic-ai-product-management.md)) | The product is a copilot with a human on every action |

**The costs, which are the reason not to start with it:**

| Cost | What it looks like |
|---|---|
| **Mapping debt** | Every source system needs a mapping into the ontology; each source change breaks one |
| **Ownership** | An ontology with no owner is a second glossary that drifts |
| **Entity resolution** | The graph is only as good as identity ([§47.2](./47-the-insurance-data-model.md#472-layer-1--party-and-relationship)); a wrong merge is a privacy event |
| **A second system** | Another thing to secure, version, back up and keep in step with the system of record |
| **Skills** | Few teams have built one; the people who have are scarce and expensive |

> **The decision rule:** ***start with the canonical model ([§47](./47-the-insurance-data-model.md)) and retrieval; add the ontology when the second product needs the first product's context; add the graph store when a multi-hop question is business-critical and cannot be answered by joins.*** Skipping straight to a knowledge graph because a leading insurer has one is the data equivalent of buying an agent platform before the workflow exists.

---

## 48.4 The reference case — AIG's ontology (grade B, insurer-reported)

*The most-cited example of the layer, and a good test of how to read one. Facts as reported; the document itself was not read ([§49](./49-what-insurers-have-actually-deployed.md)).*

| | |
|---|---|
| **What AIG says it is** | An "AIG ontology" — **a digital twin of the business**, representing, in its CEO's description, *"all key data, processes, business logic and a map of relationships across businesses and functions"*; a shared framework of defined concepts, processes, data elements and workflows |
| **What it is built on** | Palantir's platform (the ontology layer of Foundry), expanded through 2025; the AI assistants sit above it. Trade sources add Anthropic models and the AWS and Google clouds |
| **What it is used for** | Underwriting submission review, extended in 2025 to **claims**; **orchestration** of multiple AI agent teams against core systems; **portfolio analytics** |
| **Specific uses reported** | An ontology for the **Everest renewal-rights portfolio** — a digital twin used to evaluate account limits, attachment points and pricing; an ontology that gives models access to **more than four million industry data points** |
| **Related move** | A Lloyd's syndicate launched with Amwins and Blackstone using the same platform (December 2025) |

**What the case teaches, and what it does not.**

- **The foundation is reported beside the AI, not after it.** *(My reading.)* That is the finding [§49.8](./49-what-insurers-have-actually-deployed.md#498-what-the-cases-teach--nine-findings-to-test-against-any-new-example) records across cases.
- **It is a platform object model, so "do we need an ontology?" is partly "do we need that kind of platform?"** — a build/buy/partner question ([§13.5](./13-core-modernisation-platform-strategy.md#135-ai-procurement--vendor-strategy)) with an exit cost.
- **Causal attribution is not supported.** AIG's reported 35% submit-to-bind improvement is attributed to the underwriting assistant in one rollout area; **nothing reported isolates what the ontology contributed.** The ontology is a plausible enabler, not a measured one.
- **The scale of the effort is the lesson for a smaller insurer:** a digital twin of a global commercial book is a multi-year programme. **A Specialty MGA needs the ontology of its own three lines, not AIG's.**

---

## 48.5 The standards — a map, and where each sits

*Grade **B** throughout: the standards bodies' own pages were not read ([§48.11](#4811-source-ledger)). The point is the map, not the technical detail.*

| Standard | Body | Covers | Format | Where an AI product meets it |
|---|---|---|---|---|
| **ACORD Property & Casualty** | ACORD | Personal, commercial and specialty lines, surety, claims and accounting transactions | **AL3** (one-way batch, policy and commission data) and **XML** (real-time request/response) | Policy and claim messages between carrier, agent, broker and vendors; the vocabulary a policy-admin integration speaks |
| **ACORD Life & Annuity** | ACORD | Life, disability, annuities, long-term care and health products; new business to claims | XML (the TXLife family), plus DTCC EDI specification files | New-business and servicing messages; the intake side of accelerated underwriting |
| **ACORD GRLC** *(Global Reinsurance and Large Commercial)* | ACORD | **Placing** (ePlacing / the Unified Placing Standard), **Contract, Risk and Pre-accounting (CRP)**, **Accounting and Settlement (EBOT)** and **Claims (ECOT)** — treaty and facultative | XML and **JSON** | The London-market flow from placement to settlement; the target format for document-ingestion products |
| **ACORD GRLC Generation 2.0** | ACORD | The above, rebuilt as a lightweight, technology-agnostic, JSON-based set suited to microservices and APIs; released **April 2025**; the Unified Placing Standard data file and JSON schema updated **March 2026** | JSON, with XML implementations | Where new integrations should start |
| **Lloyd's Coverholder Reporting Standards v5.2** | Lloyd's | The **core regulatory, tax, premium and claims** information coverholders and delegated claims administrators report to the market; released **20 August 2019** | Defined fields and requirement levels; **ACORD XML can be used to meet it** | Bordereaux checks — the subject of UC5 in this repository |
| **Generic** | — | Event-driven messages, REST/JSON APIs, industry code sets (country, currency, class, risk and UMR codes) | — | The plumbing under all of the above |

**What sits where, in one rule** (the one of [§47.11](./47-the-insurance-data-model.md#4711-one-model-many-products--and-where-a-standard-fits)): ***adopt the standard at the boundary, map it once into the canonical model, and keep the standard's own content apart from your additions.***

> **On the Lloyd's position.** Lloyd's moved away from **Blueprint Two** as a named initiative in March 2026 ([§08](./08-frontier-future-agenda.md)), and the repository's own research notes that the v5.2 reporting standard has not changed since 2019. **The reading for a strategist: the programme that was meant to modernise the market's data is not arriving on a timetable — but the standards it chose to build on are alive.** ACORD's GRLC Generation 2.0 continues to be released, and Lloyd's has worked with ACORD so that ACORD XML can satisfy the coverholder standard. *Do not wait for a central fix; adopt the standard at the edge and own the mapping.*

---

## 48.6 Standards and AI — how they meet

**Four places a standard earns its keep in an AI product:**

| Use | How | Example |
|---|---|---|
| **A target for extraction** | A document-ingestion product maps messy documents *into* the standard's fields | ACORD's own **Transcriber**, an AI-native ingestion product in its ADEPT platform, converts non-standard documents into validated GRLC messages (vendor-reported) |
| **A validation dictionary** | The standard supplies the field list, the requirement level per context, and the patterns | UC5's CRS dictionary: field IDs, names, requirement levels and source pages **extracted from Lloyd's published guide**, with types, patterns and header aliases **authored separately** |
| **A comparability layer** | The same field means the same thing across partners | Bordereau checks across coverholders in different layouts |
| **A boundary contract** | What an agent may emit to a counterparty is a standard message, validated in code | The send action stays a human's ([§22.5 rung 5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works)); the *format* is the standard's |

**What this repository shows about the AI step (verified — repo).** UC5 treats column mapping — turning a coverholder's header row into the standard's fields — as **"the one genuinely AI-shaped step"**: the model sees only the header row and about five sample values per column; **every proposed mapping is run through the target field's own validator over those samples; and a human confirms the map before anything downstream runs.** Rows never go to a model. *The model proposes; the standard's validator checks; a person disposes.*

**What standards do not do, which is where the ontology comes in:**

- **They carry shape, not meaning or rules.** A field called `limit` does not say which limit, in which currency, for which coverage — the ontology and the semantic layer do.
- **They lag.** v5.2 is seven years old; a business changes faster. Extensions are the norm, so keep them in a separate overlay.
- **They are not a canonical model.** They define what is *sent*; you still decide what you *keep*, with keys, time and version.

---

## 48.7 Building the ontology without boiling the ocean

*A sequence that has a deliverable at every step, and stops when the next step would not pay.*

| Step | What you produce | Stop when |
|---|---|---|
| **1 · Glossary** | One definition for each business term, in one place ([§38.1.1](./38-reference-technology-architecture.md#3811-the-semantic-layer-and-why-insurance-needs-it-more-than-most)) | Two teams quote the same figure |
| **2 · Entities and relations for one slice** | The [§47](./47-the-insurance-data-model.md) entities for one line, with the relationships that carry risk | The first product can read and write them |
| **3 · Constraints and actions** | What must be true (a location belongs to one account at a time) and what may be done (refer, request information) | The agent can only act through declared actions |
| **4 · Mappings** | Source → ontology, and ontology → standard | Each source change is a diff in one place |
| **5 · Ownership and change** | A named owner, a change process, versions | A concept can be retired deliberately |
| **6 · Evaluation** | A set of graph questions with expected answers, run on every change | Regressions are caught before users find them |

**A minimum viable ontology for one Specialty property line** *(grade D — a constructed starting set; adapt it to the line)*:

| Concepts (about a dozen) | Relationships (about a dozen) |
|---|---|
| Account · Submission · Broker · Location · Building · Occupancy · Peril · Coverage · Limit · Loss · Guideline · Decision | account **has** submission · submission **from** broker · account **has** location · location **contains** building · building **has** occupancy · location **exposed to** peril · policy **provides** coverage · coverage **has** limit · location **suffered** loss · guideline **applies to** occupancy and peril · decision **cites** guideline · decision **concerns** submission |

**Treat it as a product:** it has users (underwriters, agents, analysts), a backlog, a quality bar (the question set), a release process and a retirement policy ([§06](./06-ai-product-management.md)). **An ontology built as a one-off project decays at the rate the business changes.**

---

## 48.8 The boundary applied to ontology and standards

| The model may | Only code or a named human may |
|---|---|
| Propose a mapping from a source column to an ontology concept or a standard field | **Approve the mapping** — after the field's validator has run on a sample |
| Suggest a new concept or relationship | **Admit it to the ontology** — through the change process |
| Propose a link between two entities | **Write it to the graph** — through identity rules |
| Draft a message in a standard's format | **Send it** — a counterparty-facing act |
| Summarise what a path means | **Treat the path as the evidence** — it is the path that is cited, not the summary |

> **A language model may use the ontology; it may never edit it on its own authority.** The ontology is the thing every other control assumes is stable.

---

## 48.9 Metrics, and failure modes

**Metrics**

| Metric | Reads |
|---|---|
| **Graph question pass rate** | Share of the authored multi-hop questions answered correctly, per release |
| **Mapping coverage and drift** | Sources mapped; mappings broken by upstream change per quarter |
| **Concept ownership** | Concepts with a named owner — target 100% |
| **Unmapped-field rate** at the boundary | Standard fields the canonical model cannot hold |
| **Wrong-merge rate** | Sampled false merges in the graph — the expensive error |
| **Cost per answered multi-hop question** | Against the join-based alternative — the honest test of the graph |

**Failure modes**

| # | Failure | What it looks like | The tell |
|---|---|---|---|
| **1** | **Ontology as a one-off project** | A beautiful model, a year old, wrong | No owner, no change log |
| **2** | **Word confusion** | A glossary delivered as "the ontology" | The word was never defined |
| **3** | **The graph as a second system of record** | Two answers to "what is the TIV?" | Values live in the graph and nowhere else |
| **4** | **Standard as canonical model** | Every product speaks ACORD XML internally | A change in the standard breaks everything |
| **5** | **Waiting for the market** | A programme paused for a central fix | The fix was cancelled or delayed (Blueprint Two) |
| **6** | **Platform lock-in by ontology** | The business model exists only in one vendor's objects | Export is not in the contract |
| **7** | **Model edits the ontology** | Concepts appear because an agent needed one | No change process for concepts |
| **8** | **Graph before need** | A knowledge graph for a single-corpus Q&A | Retrieval would have answered every question |
| **9** | **Attributing the result to the ontology** | A headline benefit credited to the foundation | No holdout isolates the layer |

---

## 48.10 Consulting lens, drills and checklist

**Consulting lens.** *This section is what lets you answer "AIG has one" without either copying it or dismissing it.*

| Situation | The move |
|---|---|
| **"We need an ontology."** | *"Which of three things — a formal ontology, a platform object model or a glossary?"* Then: *"Which product needs it first?"* The word is the first diagnosis |
| **A vendor selling a knowledge graph** | Ask for the **multi-hop questions it answers that joins and retrieval cannot**, and for the owner of each concept. **A graph without a question set is a hobby** |
| **A Lloyd's or MGA client** | Teach **ACORD at the edge, canonical inside, CRS for bordereaux**. Do not wait for a market-wide fix |
| **A CFO asking for the return on the foundation** | Be honest: the foundation is an enabler whose value shows up as the **second product's reduced cost**, not as its own line. Offer the canonical-reuse metric ([§47.13](./47-the-insurance-data-model.md#4713-metrics)) |

> **The line that earns the architecture conversation:** ***"Don't start by choosing a graph database. Start by writing down the five questions that join across things and that your underwriters currently answer by hand."***

### Drill 1 — the Chief Data Officer

> ***"AIG has built an ontology and says it's the foundation of their AI. Do we need a knowledge graph?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"Possibly — first tell me which of the five questions you need answered that retrieval can't."** *"AIG's is a platform object model across a global commercial book; the reported result isn't attributed to the ontology. Let's write the multi-hop questions, and if there are five that matter, we build the smallest model that answers them."* | Takes the reference case seriously and converts it to a scoping exercise |
| 2 | *"Not yet — start with retrieval."* | Often right, but dismisses a real need if one exists |
| 3 | *"Everyone is building one."* | ⚠️ Fashion, not argument |

**What loses the room:** either mimicry or dismissal. **The CDO is asking whether to start a multi-year programme; answer with a test, not an opinion.**

### Drill 2 — the CIO

> ***"Why not just put everything in a vector database?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"For passages, we should — it's the right tool for 'what does the wording say'."** *"It can't answer 'which of these locations are in a flood zone with a low sublimit and a prior water loss' — that joins four things and needs a path, not a paragraph. And a model asked it from text will invent the missing link."* Show one such question | Concedes the strong case and shows the weak one |
| 2 | *"Graphs are better for relationships."* | True, abstract |
| 3 | *"Vector databases hallucinate."* | ⚠️ Imprecise; the failure is in the join, not the index |

**What loses the room:** a graph-versus-vector contest. **They are for different questions.**

### Drill 3 — the Head of Delegated Authority

> ***"Blueprint Two is dead. Should we wait for whatever replaces it before we touch our bordereaux data?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"No — the programme moved, the standards didn't."** *"ACORD's standards are still being released, and Lloyd's has made sure ACORD XML can satisfy the coverholder standard. Adopt it at the edge, map it once into our model, and a future central fix becomes one new connector rather than a re-key."* | Gives a no-regret path and protects against the next announcement |
| 2 | *"We can't know what the market will do."* | True and paralysing |
| 3 | *"We'll build our own format."* | ⚠️ The way to be the only participant nobody can exchange data with |

**What loses the room:** treating a cancelled programme as a reason to stand still. **Delegated authority is over 40% of Lloyd's premium; waiting is a decision with a cost.**

---

## Exit checklist — Section 48

- [ ] I can distinguish **standard, canonical model, semantic layer, ontology and knowledge graph**, and ask which "ontology" a client means
- [ ] I can state the **three meanings of "ontology"** and which one AIG's is reported to be
- [ ] I can give a **multi-hop question** retrieval cannot answer, and the path that does
- [ ] I can draw the **RAG + ontology + graph + rules** architecture and say where each is the authority
- [ ] I can state **when the graph is worth its cost** and when retrieval is enough
- [ ] I can **read the AIG case** without crediting the ontology with a result nothing isolates
- [ ] I can name the **ACORD P&C, Life & Annuity and GRLC** standards and the **Lloyd's coverholder standard**, and what each covers
- [ ] I can say **where a standard sits** relative to a canonical model, and keep the standard's content apart from our overlay
- [ ] I can explain the **UC5 pattern**: model proposes a mapping, the field's validator checks it, a human confirms
- [ ] I can sequence **six steps** to an ontology with a deliverable at each
- [ ] I can answer *"should we wait for the market's data fix?"*

---

## 48.11 Source ledger

| # | Claim | Grade | Basis |
|---|---|---|---|
| 1 | The five-way distinction (standard, canonical model, semantic layer, ontology, graph) | **Position** — a clarifying classification | Standard terminology, arranged here for insurance decisions |
| 2 | Three senses of "ontology" (formal, platform object model, glossary) | **B** — widely observed usage | Not from a single source; the platform sense is AIG's reported usage |
| 3 | AIG's ontology: "digital twin"; the CEO's description; Palantir platform; extended to claims; Everest ontology; 4 million data points; orchestration; portfolio analytics | **B** | AIG's 2025 annual report and CEO commentary as reported by several outlets (`aig.com`, `sec.gov` pages seen, **not read**) |
| 4 | Anthropic, AWS and Google as AIG partners; the Lloyd's syndicate with Amwins and Blackstone on the same platform | **B / C** | Trade coverage; the syndicate item (Dec 2025) reported by Insurance Journal |
| 5 | That nothing reported isolates the ontology's contribution | **Position** — absence of evidence | Based on the sources found; **not a claim that none exists** |
| 6 | ACORD P&C (AL3 and XML), Life & Annuity (XML, DTCC EDI), GRLC (ePlacing, CRP, EBOT, ECOT) | **B** | `acord.org` pages surfaced by search; **not read** |
| 7 | GRLC Generation 2.0, April 2025; Unified Placing Standard data file and JSON schema Gen 2-1.5, March 2026; JSON-based | **B** | Several trade outlets; `acord.org` not read |
| 8 | Lloyd's Coverholder Reporting Standards v5.2, 20 August 2019; Lloyd's worked with ACORD so ACORD XML can satisfy it | **B** | Lloyd's published guide as surfaced by search; **not read**; the ACORD relationship from ACORD/Lloyd's statements |
| 9 | Lloyd's moved away from Blueprint Two (March 2026) | **B** | As in [§08](./08-frontier-future-agenda.md), [§01](./01-insurance-economics.md) ledgers |
| 10 | The v5.2 standard unchanged since 2019 | **C** | Stated in this repository's README; **not independently confirmed** |
| 11 | ACORD Transcriber / ADEPT converting documents to GRLC messages | **C** | Vendor-reported |
| 12 | UC5's mapping design: header and ~5 samples to the model, validator on each proposed mapping, human confirms; extracted-versus-authored dictionary | **Verified — repo** | `lib/bordereaux-workbench/`, the repository README |
| 13 | The architecture, the decision rule, the six steps and the minimum viable ontology | **⚠️ D — argued designs / constructed examples** | The reasoning is the contribution; the concept list is a starting set |
| 14 | Delegated authority is over 40% of Lloyd's premium | **B** | As stated in the repository's UC5 documentation and trade reports |

---

## 48.12 Further reading

| Where | What it adds |
|---|---|
| [Section 47](./47-the-insurance-data-model.md) | The entities this section gives meaning to |
| [Section 24](./24-rag-retrieval-product-design.md) | Retrieval — the layer a graph complements |
| [Section 35 §35.3](./35-model-families.md#353-graphs-and-why-a-per-claim-classifier-structurally-cannot-find-a-ring) | Graph analytics and entity resolution |
| [Section 38 §38.1.1](./38-reference-technology-architecture.md#3811-the-semantic-layer-and-why-insurance-needs-it-more-than-most) | The semantic layer |
| [Section 49](./49-what-insurers-have-actually-deployed.md) | The AIG case and the evidence rules |
| [Section 13 §13.5](./13-core-modernisation-platform-strategy.md#135-ai-procurement--vendor-strategy) | Build, buy or partner for the platform layer |

---

→ Next: **[Section 49 — What Insurers Have Actually Deployed](./49-what-insurers-have-actually-deployed.md)** — what insurers have actually deployed
← Back to **[Learning Guide home](./README.md)**
