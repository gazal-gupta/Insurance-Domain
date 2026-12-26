# Section 24 — RAG & Retrieval Product Design

**Not in the master roadmap · Written from a gap analysis · Full treatment**

> **Why this section exists, stated honestly.** The guide has argued from [§16.1](./16-reference-sections.md#the-three-questions-this-domain-must-answer) onward that **the insurance answer to "RAG or fine-tune?" is citation, not accuracy** — and it has never shown the machinery that produces a citation.
>
> | Term | Files, across 23 sections |
> |---|---:|
> | `query rewriting` · `abstention` | **0** |
> | `metadata` · `hybrid retrieval` · `GraphRAG` | **1** each |
> | `rerank` | 2 |
> | `chunk` | 3 |
>
> **No section has retrieval as its subject.** [§4.2.4](./04-ai-evaluation-quality-assurance.md#424-retrieval-and-groundedness) evaluates it; [§6](./06-ai-product-management.md) chooses it; [§11](./11-ai-evolution-anticipation.md#111-the-curves-that-matter) defends it against longer context windows. **Nobody explains it.**
>
> That is a hole in a guide written for **a document industry where a verifiable source pointer is a regulatory requirement** rather than an engineering nicety.
>
> **The stopping condition:** deep enough when you can **take a failing RAG product and say which of seven layers broke** — and design abstention rather than hoping for it.

---

## Visual overview — the pipeline, and where the seven failures live

```mermaid
flowchart TB
    SRC["<b>SOURCES</b><br/>slips · wordings · endorsements ·<br/>bordereaux · loss runs · notes"]
    ING["<b>1 · INGESTION</b><br/>parse · OCR · structure"]
    CHK["<b>2 · CHUNKING</b><br/>+ metadata attached"]
    EMB["<b>3 · EMBEDDING</b><br/>&amp; indexing"]
    RET["<b>4 · RETRIEVAL</b><br/>vector + keyword,<br/><b>filtered by permission</b>"]
    RNK["<b>5 · RERANKING</b><br/>precision over recall"]
    CTX["<b>6 · CONTEXT ASSEMBLY</b><br/>what actually enters<br/>the window"]
    GEN["<b>7 · GENERATION</b><br/>grounded, cited"]
    VER["<b>✅ CITATION RE-READ</b><br/><i>deterministic — the source is<br/>fetched and checked</i>"]
    OUT["Answer <b>or abstention</b>"]

    SRC --> ING --> CHK --> EMB --> RET --> RNK --> CTX --> GEN --> VER --> OUT

    ING -.->|"unparseable scan"| F1["🛑 silent gap"]
    CHK -.->|"clause split<br/>across chunks"| F2["🛑 wrong answer,<br/>right-looking"]
    RET -.->|"permission filter<br/>applied after"| F3["🛑 leakage"]
    CTX -.->|"stale version<br/>retrieved"| F4["🛑 confidently<br/>out of date"]
    GEN -.->|"synthesis across<br/>two sources"| F5["🛑 unsupported<br/>claim"]

    style VER fill:#14532d,color:#fff,stroke-width:3px
    style OUT fill:#0f172a,color:#fff
    style F1 fill:#7f1d1d,color:#fff
    style F2 fill:#7f1d1d,color:#fff
    style F3 fill:#7f1d1d,color:#fff
    style F4 fill:#7f1d1d,color:#fff
    style F5 fill:#7f1d1d,color:#fff
```

> **The single most important thing an AI PM can know about RAG: when it fails, the model is usually not the problem.** Six of the seven layers sit *before* generation, and in practice most production failures are **layer 2 or layer 4** — chunking that split a clause, or retrieval that returned the superseded wording.
>
> **So "the model hallucinated" is very often a misdiagnosis.** The model faithfully summarised the wrong chunk. That distinction decides whether you spend the next sprint on prompts or on the ingestion pipeline, and teams get it wrong in the expensive direction routinely.

---

## 24.1 Ingestion — the layer that decides what is even possible

**Layer 1 gets the least attention and sets the ceiling for everything after it.** A passage that was never extracted cannot be retrieved, cannot be ranked and cannot be cited — and the failure is **silent**, because the system answers from what it does have.

| Input | Reality in insurance | What it needs |
|---|---|---|
| **Digital PDF** | The good case | Layout-aware extraction, reading order preserved |
| **Scanned PDF / fax** | ⚠️ Still common on loss runs and older wordings | **OCR**, with a quality score per page |
| **Tables** — bordereaux, schedules, SOVs | ⚠️ **The hardest and most valuable** | Table-structure extraction; a flattened table is worse than no table |
| **Email + attachments** | The submission channel | Thread handling, attachment recursion, signature stripping |
| **Spreadsheets** | Bordereaux, exposure data | **Cell coordinates preserved** — the citation needs them |
| **Images in documents** | Site photos, diagrams, damage | Either described or explicitly marked as not ingested |

> **The table row is where insurance differs most from a generic corpus.** A bordereau flattened into prose loses the row-column relationship that *is* the meaning — and a model reading it will confidently associate the wrong premium with the wrong risk. **A cell reference is the only citation that lets a human verify a number**, which is why this repository's own bordereaux work carries cell-coordinate traceability rather than page-level citation.

**The two measurements to take before building anything downstream:**

| Measure | Question | Why it comes first |
|---|---|---|
| **Ingestion coverage** | Of the documents that *should* be in the corpus, how many are? | Usually the surprise. A retrieval system over 70% of the corpus has a hard 70% ceiling and no way to know |
| **Parse quality by type** | What fraction of each format extracts cleanly? | Tells you where the effort goes, and **whether OCR is a prerequisite or an edge case** |

> **The instruction that saves a quarter: measure ingestion coverage before tuning anything.** Teams routinely optimise retrieval against a corpus that is missing a third of its documents, and every quality number they produce is measured against the wrong denominator.

---

## 24.2 Chunking — the decision that quietly determines quality

**Chunking is where more insurance RAG products are won or lost than anywhere else, and it is almost never discussed at product level.**

The problem stated plainly: **a policy wording is not a bag of paragraphs.** It is a structured legal instrument where meaning depends on position — an exclusion belongs to a section, a sub-limit belongs to a peril, a definition governs every later use of the term.

| Strategy | How it works | Insurance verdict |
|---|---|---|
| **Fixed-size** | N tokens, fixed overlap | ⚠️ **Splits clauses mid-sentence.** Fast to build, and the default cause of confident wrong answers |
| **Recursive / structural** | Split on headings, then paragraphs | ✅ **The sane default** for wordings and schedules |
| **Semantic** | Split where meaning shifts | Better on narrative text — adjuster notes, correspondence |
| **Document-aware** | Respects the document's own structure — section, clause, endorsement | ✅ **Best for policy documents**, and the most work |
| **Parent-child** | Retrieve a small chunk, return its larger parent for context | ✅ **Often the winning pattern** — precise retrieval, sufficient context |

> **The insurance-specific rule worth stating as a design principle: never split a clause from the thing that qualifies it.** An exclusion retrieved without its section heading, or a limit retrieved without its peril, will produce an answer that is **fluent, cited and wrong** — which is worse than an obvious failure, because it survives review.

### Metadata is not optional — it is where the product logic lives

**Every chunk should carry the fields that make filtering, permissioning and versioning possible.** For insurance that means, minimally:

| Field | Enables |
|---|---|
| **Document type** — wording, endorsement, schedule, slip | Filtering the retrieval scope to what the question is about |
| **Policy / risk reference** | ⚠️ **Scoping to the case.** Without it you retrieve across the whole book |
| **Version and effective dates** | **Answering "as at" a date** — see [§24.4](#245-version-certainty--the-insurance-specific-failure) |
| **Section / clause path** | Producing a citation a human can actually verify |
| **Permission scope** | ✅ **Filtering *before* retrieval, not after** |
| **Source system + ingest date** | Provenance, and staleness detection |

> **The permission field is the one with a security consequence.** Filtering after retrieval means the content was already fetched, ranked and possibly summarised before being suppressed — and any leak of intermediate state leaks data the user was never entitled to. **Filter in the query, not in the response.**

---

## 24.3 Retrieval — hybrid, and why pure vector search under-performs on insurance text

**Semantic search is very good at *"find me passages about flood damage exclusions"* and surprisingly bad at *"find me clause 4.2(b)"*.**

| Method | Strong on | Weak on |
|---|---|---|
| **Vector / semantic** | Paraphrase, concept, synonym | ⚠️ **Exact identifiers** — clause numbers, policy numbers, named perils, codes |
| **Keyword / BM25** | Exact terms, identifiers, rare tokens | Paraphrase and concept |
| **Hybrid** — both, fused | ✅ **Both** | More moving parts to tune and evaluate |

> **Insurance text is unusually full of exact identifiers** — policy references, clause numbers, UCR/UMR, peril codes, territory codes, named storms. **That is precisely the material vector search handles worst**, and it is why a demo that impressed on conceptual questions disappoints on the real workload. **Hybrid retrieval is the default for insurance, not an optimisation.**

**Two more retrieval-layer techniques worth knowing by name:**

| Technique | What it does | When it earns its place |
|---|---|---|
| **Query rewriting** | Expands or reformulates the question before searching — resolving pronouns, expanding acronyms, splitting multi-part questions | ⚠️ **Insurance is acronym-dense.** *"What's the PD limit on this UMR?"* retrieves badly verbatim and well rewritten |
| **Reranking** | A second, more expensive model reorders the top-N | **Retrieve broadly, rerank tightly.** Usually the cheapest quality win available once the pipeline works |

**The one structural choice worth understanding:** **GraphRAG** builds an explicit entity/relationship graph over the corpus rather than relying on similarity alone. In insurance the honest verdict is **narrow but real**: it helps where the question is inherently relational — *which endorsements amend this section*, *which policies share this insured*, *what does this treaty cede* — and it is expensive overhead where the question is a lookup. **Do not start there.**

---

## 24.4 Abstention — the behaviour nobody designs

**This is the gap within the gap, and it is the most product-relevant idea in the section.**

Every RAG product will receive questions its corpus cannot answer. **The default behaviour of an ungoverned system is to answer anyway**, because a language model asked a question produces language. The correct behaviour is to decline — and declining well is a design problem, not a prompt.

```mermaid
flowchart TD
    Q(["A question arrives"]) --> R{"Did retrieval return<br/>anything above the<br/><b>relevance floor</b>?"}
    R -->|"No"| A1["<b>ABSTAIN</b><br/><i>“I don't have a source for this”</i><br/>+ what would answer it"]
    R -->|"Yes"| C{"Do the retrieved passages<br/><b>actually contain</b><br/>the answer?"}
    C -->|"No"| A1
    C -->|"Partial"| A2["<b>PARTIAL ANSWER</b><br/>state what is covered<br/><b>and what is not</b>"]
    C -->|"Yes"| G{"Does the draft answer<br/><b>survive the deterministic<br/>citation re-read</b>?"}
    G -->|"No"| A3["<b>SUPPRESS + ESCALATE</b><br/>this is the dangerous case"]
    G -->|"Yes"| OK["<b>ANSWER, cited</b>"]

    style A1 fill:#78350f,color:#fff
    style A2 fill:#78350f,color:#fff
    style A3 fill:#7f1d1d,color:#fff,stroke-width:3px
    style OK fill:#14532d,color:#fff
```

**Three things follow, and each is a product requirement rather than a nicety:**

| # | Requirement | Why |
|---|---|---|
| **1** | **Abstention is [§06's below-threshold behaviour](./06-ai-product-management.md#63-probabilistic-acceptance-criteria)**, made concrete | The third property of a probabilistic acceptance criterion *is* this. Without it the criterion is incomplete |
| **2** | **The abstention rate is a metric with a target band**, not a failure count | ⚠️ **Zero abstentions on a real corpus means the system is guessing.** A falling abstention rate is not automatically good news |
| **3** | **A good abstention says what would answer the question** | *"No wording on file for policy X after the 2023 endorsement"* is actionable. *"I don't know"* is not |

> **The gold-set consequence, and it is the one teams miss: your evaluation suite must contain questions that *should* be refused.** If every case in the suite is answerable, you have measured willingness and called it accuracy — and you will ship a system that never says no. **[§04's gold set](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) needs an unanswerable-question class, with the correct answer being the refusal.**

---

## 24.5 Version certainty — the insurance-specific failure

**Most RAG failure taxonomies are written for corporate knowledge bases where "the current version" is well defined. Insurance does not work that way.**

A policy is a **wording plus every endorsement**, effective on **specific dates**, and the answer to a coverage question depends on **the date of loss** rather than today's date.

| Question | Naive RAG answers with | Correct answer requires |
|---|---|---|
| *"Is flood covered?"* | Whatever chunk ranked highest | **The wording as at the date of loss**, with endorsements applied |
| *"What's the limit?"* | The base wording's limit | The **schedule**, plus any mid-term adjustment |
| *"Is this exclusion in force?"* | The exclusion, if retrieved | Whether a **later endorsement removed it** |

> **This is why the metadata fields in [§24.1](#242-chunking--the-decision-that-quietly-determines-quality) include effective dates, and why they are not optional.** A retrieval system without temporal filtering will confidently answer coverage questions using superseded terms — **and the failure is invisible, because the citation is real.** It points at a genuine document that was genuinely in the corpus and was simply not the operative one.
>
> **The design response: date is a filter, not a ranking signal.** Never hope the right version ranks highest. **Constrain the retrieval to documents in force at the relevant date, deterministically, before similarity is computed at all.**

---

## 24.6 The seven failure modes, and how to tell them apart

*The diagnostic table. This is the instrument to take into a failing project.*

| # | Failure | Symptom | Test that identifies it |
|---|---|---|---|
| **1** | **Not ingested** | Answer says the information does not exist, but it does | Search the index for a known string from the document |
| **2** | **Bad chunking** | Answer is fluent, cited, and **subtly wrong** | Read the retrieved chunk — is the qualifying clause present? |
| **3** | **Retrieval miss** | Right chunk exists, was not returned | Query the index directly with the ideal query |
| **4** | **Ranking failure** | Right chunk returned but ranked below the cut | Inspect top-N; **fix with reranking, not prompting** |
| **5** | **Permission/scope leak or over-filter** | Cross-case content, or nothing found | Check filters run **pre-retrieval** |
| **6** | **Stale or superseded version** | Confidently out of date | Check effective-date filtering |
| **7** | **Generation error** | Chunks were right; the answer synthesised beyond them | **Deterministic citation re-read catches this** |

> **Run the tests in order.** Teams reliably start at 7 — rewriting prompts — because it is the layer they control most easily. **In practice failures cluster at 2, 3 and 6**, and every hour spent on prompt engineering against a chunking defect is wasted twice: once in the effort, and once because it teaches the team the wrong lesson about what went wrong.

---

## 24.7 Evaluating retrieval separately from generation

**The rule that makes RAG debuggable: score the retriever and the generator on separate scales.** A single end-to-end accuracy number tells you the product is at 76% and nothing about why.

| Layer | Metric | Asks |
|---|---|---|
| **Retrieval** | **Context recall** | Was the needed passage retrieved *at all*? |
| **Retrieval** | **Context precision** | How much of what was retrieved was relevant? |
| **Ranking** | **Hit-rate @ k / MRR** | Was it high enough to survive the cut? |
| **Generation** | **Groundedness** | Is every claim supported by the retrieved context? |
| **Generation** | **Citation correctness** | Does the citation point at the passage that supports it? |
| **Behaviour** | **Abstention correctness** | Did it refuse when it should, and only then? |
| **Product** | Answer correctness | The end-to-end number — **last, not first** |

> **Context recall is the diagnostic king.** If recall is 60%, no amount of prompt work can exceed 60% — **the answer is not in the room.** Reporting only end-to-end accuracy hides that completely, and it is why a team can spend a quarter tuning generation against a ceiling set three layers upstream.
>
> **And note the boundary, carried from [§20](./20-tooling-and-the-steps-that-run-it.md#208-the-boundary-applied-to-tooling): groundedness may be scored by a judge, but citation correctness is checked deterministically** — fetch the cited passage, confirm it contains the supporting text. **A model asked whether it cited correctly is not evidence.**

### 24.7.1 The arithmetic — computing recall@k, and the ceiling it sets

*The metrics above are named everywhere and computed almost nowhere. This is how, and what the number means.*

**The retrieval gold set is a different artifact from the answer gold set**, and cheaper to build:

| Column | Example |
|---|---|
| Query | *"Is escape of water covered under the 2024 household wording?"* |
| **Relevant passage IDs** | `HH2024-§4.2`, `HH2024-§4.2.1` |
| Wording version | 2024 |

**That is all it needs** — a query, and the identifiers of the passages that genuinely answer it. **No model output, no adjudication of prose.** 200 rows takes an SME a day or two, against the [several weeks](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) an answer gold set needs, which is why retrieval evaluation is the cheapest high-yield measurement in a RAG product.

**Recall@k** — for each query, did the retrieved top *k* contain at least one relevant passage? Average across the set:

```text
recall@k  =  queries where a relevant passage appeared in top k
             ─────────────────────────────────────────────────
                            total queries
```

**Worked, on a 200-query set:**

| k | Queries with a hit | recall@k | What it means |
|---:|---:|---:|---|
| 1 | 108 | **0.54** | Top result is right just over half the time |
| 3 | 131 | 0.66 | |
| **5** | **144** | **0.72** | ⚠️ **The product cannot exceed 72% end-to-end** |
| 10 | 167 | 0.84 | |
| 20 | 182 | **0.91** | The passage is *findable*; it is not being ranked |

> ### The ceiling, stated as a rule
>
> **End-to-end answer correctness ≤ recall@k, always.** If the passage is not in the context, no prompt, no model upgrade and no reasoning technique recovers it — **the answer is not in the room.**
>
> So the first number to compute on any RAG product is recall@k at your production *k*. **If it is 0.72 and your target is 90%, the target is unreachable and no amount of generation work changes that** — which is a fact worth establishing before a quarter is spent.

**The gap between recall@5 and recall@20 is the diagnosis.** 0.72 versus 0.91 says the passage *is* being retrieved — it is sitting at position 8 or 14 and being cut. **That is a ranking problem, not a retrieval problem**, and the two have completely different fixes:

| recall@5 | recall@20 | Diagnosis | Fix |
|---:|---:|---|---|
| Low | **Low** | The passage is not being found at all | **Ingestion, chunking or embedding** — [§24.1](#241-ingestion--the-layer-that-decides-what-is-even-possible)–[§24.3](#243-retrieval--hybrid-and-why-pure-vector-search-under-performs-on-insurance-text) |
| **Low** | High | Found, but ranked too low | **Re-ranking**, or hybrid weighting |
| High | High | Retrieval is healthy | The problem is downstream — generation or abstention |

> **This is what a re-ranker is actually for, and it is worth saying precisely:** ***a re-ranker converts recall@20 into precision@5.*** It lets you retrieve widely and then present narrowly — which matters because [§28.5](./28-how-the-model-works.md#285-the-context-window--the-constraint-that-is-not-the-limit-printed-on-the-box) says accuracy degrades as irrelevant context grows. **Raising *k* to chase recall trades a retrieval problem for a context problem.** The re-ranker exists so you do not have to make that trade.

**On MRR and NDCG:** both measure *how well ranked* the results are, and both are useful to engineers tuning a retriever. **For a product manager, recall@k is the one that sets the ceiling** — and it is the one to ask for. A team reporting NDCG but not recall@k has reported the refinement and omitted the constraint.

**One insurance-specific adjustment.** Compute recall@k **per document version, not just overall** ([§24.5](#245-version-certainty--the-insurance-specific-failure)). A retriever that finds the right clause in the wrong year's wording has scored a hit on a naive measure and produced a wrong answer with a real citation. **Score the version as part of the match, or the metric flatters exactly the failure that matters most.**

---

## 24.8 The boundary applied to retrieval

| Decision | May a model propose? | Who decides |
|---|---|---|
| Which query to run | ✅ Yes — query rewriting is legitimate | Within the permitted scope |
| **Which documents it may see** | ❌ **Never** | **Permission filter, in code, pre-retrieval** |
| **Which version is operative** | ❌ **Never** | **Effective-date filter, deterministic** |
| Which passages are most relevant | ✅ Yes — that is retrieval | Ranking is a model's job |
| Drafting the answer from context | ✅ Yes | With guardrails on output shape |
| **Whether a citation is valid** | ❌ **Never** | **Deterministic re-read of the source** |
| Whether to abstain | ⚠️ May abstain freely | **It may never *decline* to abstain** when the floor is not met — that is a rule |
| **Whether coverage applies** | ❌ **Never** | **A human, on cited evidence.** Retrieval informs; it does not decide |

> **The last row is the one that keeps a policy-wording assistant inside the boundary.** A retrieval product answers *"what does the wording say?"* — **it never answers *"is this claim covered?"***, because the second is a coverage decision with a customer on the other end of it. **The distinction sounds pedantic and it is the whole product scope**, and a UI that blurs it has moved a decision across the line without anyone signing for it.

---

## 24.9 Metrics

| Metric | Why | Healthy |
|---|---|---|
| **Context recall** | The ceiling on everything downstream | **> 90%** on the gold set |
| **Context precision** | Noise entering the window | **> 70%**, rising with reranking |
| **Citation verification pass rate** | Deterministic, not judged | **> 98%** — failures suppressed, not shown |
| **Abstention rate** | Designed behaviour | **In band** — a target range, not a minimum |
| **False-answer rate on unanswerable questions** | The one that matters most | **< 2%** |
| **Stale-version answer rate** | Insurance-specific | **0** — it is a filter, not a probability |
| **Permission-filter application** | Pre-retrieval, always | **100%** |
| **Ingestion coverage** | Documents in corpus ÷ documents that should be | **Measured** — usually the surprise |

---

## 24.10 Failure modes

| # | Failure | Detection | Cost |
|---|---|---|---|
| 1 | **Prompt-tuning against a chunking defect** | Weeks of prompt work, flat quality | Effort wasted, and the wrong lesson learned |
| 2 | **Fixed-size chunking on policy wordings** | Clauses split from qualifiers | **Fluent, cited, wrong** — survives review |
| 3 | **Pure vector search** | Fails on clause and policy numbers | Poor performance on the actual workload |
| 4 | **Permission filtering after retrieval** | Filter in the response path | **Data leak surface** |
| 5 | **No effective-date filtering** | Superseded wording answers | **Confidently wrong on coverage**, invisibly |
| 6 | **No abstention design** | System never says "I don't know" | It guesses, and users learn to trust guesses |
| 7 | **No unanswerable questions in the gold set** | Suite is all answerable | **Willingness measured as accuracy** |
| 8 | **Only end-to-end accuracy reported** | No recall/precision split | Cannot locate the failing layer |
| 9 | **Citation validity judged by a model** | No deterministic re-read | The check is as fallible as the thing checked |
| 10 | **GraphRAG adopted first** | Complexity before the basics work | Expensive, slow, and it does not fix chunking |
| 11 | **Ingestion coverage unmeasured** | Nobody knows what is missing | Silent gaps that look like model failures |
| 12 | **Coverage decisions made in the UI** | Product answers "is it covered?" | **The boundary crossed at the interface** |

---

## 24.11 Consulting lens

**Where this converts:** almost every insurer has a stalled or disappointing RAG pilot. **The differentiated move is diagnostic** — most advisers respond by proposing a better model or a bigger context window, and the fault is nearly always upstream.

**Three ranked options — a client with a knowledge assistant that "doesn't work well enough"**

| | Option | Trade-off |
|---|---|---|
| **1** | **Run the seven-layer diagnostic** ([§24.5](#246-the-seven-failure-modes-and-how-to-tell-them-apart)) on their failing cases, then split evaluation into retrieval and generation. Produce a finding that names the layer | **Strongest.** Days of work, an unambiguous answer, and it usually shows the model was never the problem |
| **2** | **Fix chunking and add hybrid retrieval**, which are the two highest-yield changes in most insurance corpora, then re-measure | Fast and usually effective. **Skips the diagnostic** — right most of the time, occasionally wrong |
| **3** | **Design abstention and add unanswerable cases to the suite** — if the system never refuses, quality numbers are not measuring what they claim | Cheapest of the three, and it **changes what "working" means**. Best when the client's real complaint is trust rather than accuracy |

> **The sentence that reframes the room:** *"Before we change the model — what percentage of the time is the right passage even retrieved? If it's sixty, no model can get you past sixty."*

---

## 24.12 Defense drills

### Drill 1 — the underwriter

> *"It quoted the exclusion but missed that we'd endorsed it out last year. How do I trust anything it says?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"You shouldn't have had to catch that, and the fix isn't the model."** This is an **effective-date filtering** defect — the system retrieved a genuine document that was no longer operative. Date becomes a **hard pre-retrieval filter**, not a ranking hope; and until it ships, the product is scoped to *"what does this wording say"* rather than *"what is in force"* | **Strongest.** Names the defect precisely, and the interim scope reduction is what makes it credible |
| **2** | **Add the endorsement chain to the citation.** Every coverage answer shows the wording **and** the amendment history it was read against | Concrete and visible; **turns an invisible failure into a checkable one** |
| **3** | **Escalate honestly.** *"Coverage-in-force questions are out of scope until versioning ships — here is the date"* | Costs capability now; **protects the trust that a second failure would destroy** |

### Drill 2 — the CIO

> *"Context windows keep growing. Why are we building a retrieval pipeline instead of just sending the documents?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Because the requirement is citation, not fit."** A long context can *hold* the documents; it does not produce **a verifiable pointer to the passage that supports the answer**, and in a regulated coverage decision that pointer is the requirement. **Retrieval earns its place on auditability, not on capacity** | **Strongest** — concedes the technically true half and moves to the binding constraint |
| **2** | **Permissions and versioning.** *"Sending everything means sending documents this user may not see, and versions that are no longer in force"* — both of which retrieval filters handle structurally | Often the more immediate blocker; **lands with anyone who owns access control** |
| **3** | **Cost at volume**, and let the arithmetic speak | True, secondary, and **model economics keep moving** — weakest alone |

### Drill 3 — the sponsor

> *"Your accuracy is 76%. The vendor demo was 94%. Why the gap?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Different denominators, and I can show you."** Split it: **context recall is X, groundedness is Y.** If recall is the constraint, the model was never the difference — the vendor's corpus was curated and yours is the real one. **Then give the recall number as the honest ceiling** | **Strongest.** Converts a comparison into a diagnosis, and it is checkable |
| **2** | **Ask what the demo's suite contained.** *"Did it include questions the corpus cannot answer? Ours does, and refusing correctly counts as a pass"* — [provenance](./04-ai-evaluation-quality-assurance.md#412-provenance--what-each-kind-of-test-set-can-and-cannot-prove), applied to someone else's number | Strong and fair; **exposes the comparison without attacking the vendor** |
| **3** | **Commit to the gap plan.** Name the two layers you are fixing and the re-measure date | Least satisfying immediately, and it is **what the sponsor actually needs** |

---

## Exit checklist — Section 24

- [ ] I can name the **seven pipeline layers** and run the diagnostic in order. **(L4)**
- [ ] I know why **fixed-size chunking breaks policy wordings**, and what to use instead. **(L4)**
- [ ] I can state the rule: **never split a clause from what qualifies it**. **(L3)**
- [ ] I know the six **metadata fields** and which one has a security consequence. **(L4)**
- [ ] I can explain why **hybrid retrieval is the default for insurance**, not an optimisation. **(L4)**
- [ ] I can design **abstention**, and say why zero abstentions is a warning. **(L4)**
- [ ] My gold set contains **questions that should be refused**. **(L4)**
- [ ] I treat **effective date as a filter, not a ranking signal**. **(L4)**
- [ ] I report **context recall separately** from answer correctness. **(L4)**
- [ ] I can hold the line between *"what does the wording say"* and *"is this covered"*. **(L4)**

---

## 24.13 Source ledger

**Grades:** **A** = read at primary source · **B** = search-surfaced, corroborated · **C** = single secondary source · **D** = inference, assumption or reasoned position.

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The RAG pipeline stages and their standard names | **B** — established practice | Terminology stable across the field |
| 2 | Chunking strategies incl. parent-child retrieval | **B** | Widely documented patterns |
| 3 | Hybrid retrieval outperforms pure vector on exact identifiers | **B** — follows from how each method works | **The insurance framing in §24.2 is mine** |
| 4 | Reranking as a high-yield, low-cost quality improvement | **B** | Commonly reported; **not measured here** |
| 5 | The seven failure modes and the ordered diagnostic | **D** — **constructed instrument** | Assembled for this section; **the ordering claim is a reasoned position** |
| 6 | Version certainty as insurance's distinctive RAG failure | **D** — **argued position** | Follows from how policies and endorsements work |
| 7 | Abstention as a designed behaviour with a target band | **D** — **argued position**, and the section's most useful claim | Reasoning in §24.3. **Disagree with it on the reasoning** |
| 8 | Deterministic citation re-read defeats a class of failures | **✅ verified — repo** | This repository's own CI output |
| 9 | Retrieval and generation must be scored separately | **B** — standard evaluation practice | The *context recall as ceiling* framing is arithmetic |

---

## 24.14 Further reading

- [Section 04 §4.2.4](./04-ai-evaluation-quality-assurance.md#424-retrieval-and-groundedness) — retrieval evaluation, which this section supplies the mechanism for
- [Section 11 §11.1](./11-ai-evolution-anticipation.md#111-the-curves-that-matter) — context windows vs citation, the argument this section makes concrete
- [Section 23](./23-data-product-management.md) — the corpus, its rights and its parseability
- [Section 16 §16.4](./16-reference-sections.md#the-attack-path-and-where-the-boundary-cuts-it) — retrieved content as untrusted input
- [Section 17](./17-ai-product-craft-what-changed.md) — context engineering, and the compaction failure that mimics hallucination
- [Section 25](./25-the-ml-layer-under-the-product.md) — the measurement layer beneath all of this

---

→ Next: **[Section 25 — The ML Layer Under the Product](./25-the-ml-layer-under-the-product.md)**
← Back to **[Learning Guide home](./README.md)**
