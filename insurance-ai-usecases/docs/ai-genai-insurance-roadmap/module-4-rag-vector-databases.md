# Module 4 — RAG & Vector Databases

**Weeks 21–28 · Months 5–7 · The Retrieval Core**

> **Why RAG is the centre of gravity in enterprise insurance AI:** LLMs don't know your policy wordings, your claims history, your underwriting guidelines, or last week's regulatory bulletin — and *fine-tuning them to memorize facts is the wrong tool* (Module 2, Week 11). Retrieval-Augmented Generation is how you give a model the *right facts at the right moment, with a citation* — which is precisely what a regulated industry demands. **If you master one technical thing this year to consulting depth, make it RAG.** UC2 (Policy Q&A) is a RAG system; UC1's copilot and UC4's evidence retrieval are RAG-adjacent.
>
> **The one-sentence definition to own:** *RAG = retrieve relevant text from a trusted corpus, put it in the prompt as grounding, and instruct the model to answer only from it, with citations.*

---

## Visual overview — the RAG pipeline

```mermaid
flowchart LR
    subgraph IDX["Indexing (offline)"]
      DOC["Policy docs"] --> CH["Chunk + metadata<br/>product / version / section"] --> EM["Embed"] --> VDB["Vector store"]
    end
    subgraph SRV["Retrieval + generation (online)"]
      Q["Query"] --> QE["Embed query"] --> HS["Hybrid search"] --> RR["Rerank"] --> AUG["Augment prompt"] --> GEN["Generate + cite"]
    end
    VDB --> HS
    GEN --> AB{"Grounded in<br/>retrieved text?"}
    AB -->|no| ABS["Abstain / escalate"]
    AB -->|yes| ANS["Answer + citation"]
```

*Retrieval quality is decided at chunk time; a wrong retrieval yields a confident wrong answer with a citation to the wrong clause.*

## Module goal

Design, build, evaluate, and *debug* production-grade retrieval over insurance documents. By the end you can stand up a RAG system, diagnose exactly *why a retrieval failed* (the skill 90% of people lack), quantify its quality with retrieval + generation metrics, and advise a client on architecture, cost, and governance. You'll build a real "Policy Q&A" system in the spirit of this repo's UC2.

---

## Weekly plan

### Week 21 — Why RAG exists: grounding, the knowledge problem, and the RAG pipeline

**Theme:** The full pipeline end to end, and the problems it solves (and creates).

**Objectives:**
- Draw the RAG pipeline from memory: ingest → chunk → embed → index → retrieve → (rerank) → augment → generate → cite.
- Explain what RAG fixes (stale/absent knowledge, hallucination, no citations) and what it doesn't.

**Concepts to master:**
- The **RAG pipeline** and its two halves: **indexing (offline)** — load, chunk, embed, store; and **retrieval+generation (online)** — embed query, search, assemble context, generate grounded answer.
- **Grounding & attribution** — answers cite the retrieved source, enabling verification and audit.
- **RAG vs. fine-tuning vs. long-context**: RAG for facts/freshness/citations; fine-tuning for behavior/format; long-context for small, whole documents. When each wins.
- The limits: RAG is only as good as retrieval; garbage retrieval → confident wrong answer *with a citation to the wrong thing* (a subtle, dangerous failure).

**Insurance application:**
- UC2 Policy Q&A: "Is subsidence covered under this wording?" must retrieve the exact clause and answer only from it, citing section and page. Map every pipeline stage to this query.
- Contrast with UC1 copilot (grounded on *one claim's* data — a scoped, tiny RAG) — same principle, different corpus boundary and governance.

**Consulting lens:**
- RAG **operationalizes trust**: it's the architecture that lets a regulated insurer say "the model answered from *this approved clause*, and here's the receipt." Position RAG as a *governance* technology as much as an accuracy one.

**Lab / build:**
- Build a minimal end-to-end RAG over 2–3 policy PDFs using a hosted embedding model + a simple vector store. Ask 10 coverage questions; note where it's right, wrong, and confidently-wrong.

**Weekly deliverable:**
- A labelled RAG-pipeline diagram + a one-page "RAG vs. fine-tuning vs. long-context: how to choose" decision guide.

**Defense drill:**
- *"Why not just fine-tune the model on all our policies?"* Give three reasons RAG beats fine-tuning here (freshness, citation/auditability, no PII-in-weights, cost) and the one case where you'd combine them.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 22 — Chunking: the make-or-break stage everyone underestimates

**Theme:** Retrieval quality is decided at chunk time. Get this wrong and nothing downstream saves you.

**Objectives:**
- Choose and justify a chunking strategy for structured insurance documents.
- Explain the chunk-size ↔ retrieval-precision ↔ context-cost trade-off.

**Concepts to master:**
- **Chunking strategies:** fixed-size, sliding-window/overlap, **semantic/recursive** (split on structure), **document-structure-aware** (by clause/section/heading), sentence/paragraph.
- **Chunk size trade-off:** too small → loses context, splits a clause; too big → dilutes relevance, costs tokens, buries the answer.
- **Overlap** to avoid cutting answers at boundaries; **metadata attachment** (source, section, page, product, version) — essential for citations *and* filtering.
- **Parent-document / hierarchical retrieval** — retrieve a small precise chunk but feed the model its larger parent for context.

**Technical deep-dive:**
- Why insurance documents are *hard*: nested clauses, definitions sections referenced elsewhere, tables of limits, endorsements that modify the base wording. Naive fixed-size chunking mutilates all of these.
- Handling tables and defined terms; keeping a clause with its heading and cross-references.

**Insurance application:**
- Design a clause-aware chunking scheme for a motor policy wording (sections, sub-clauses, definitions, exclusions, schedule). Attach metadata: `product`, `wording_version`, `section`, `page`. Version matters — customers are on *different* wording versions, and answering from the wrong version is a mis-selling risk.

**Consulting lens:**
- Chunking is where **domain expertise beats generic tooling**. The consulting insight: an insurer's RAG quality is bounded by how well the ingestion pipeline understands *insurance document structure* — a reason generic RAG demos impress and generic RAG products disappoint.

**Lab / build:**
- Re-ingest your Week-21 corpus with three chunking strategies (fixed, structure-aware, parent-document). Re-run the same 10 questions. Measure the retrieval-quality difference. This is the "aha" week.

**Weekly deliverable:**
- A chunking-strategy comparison memo with retrieval results, recommending an approach for policy wordings and justifying it.

**Defense drill:**
- *"Retrieval isn't finding the right clause."* Diagnose three likely chunking causes (split clauses, no structure-awareness, missing version metadata) and three fixes, before ever blaming the model.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 23 — Embeddings & vector databases in depth

**Theme:** The storage and search engine of RAG. How vector DBs actually find "nearest meaning" fast.

**Objectives:**
- Explain vector indexes (ANN/HNSW) and the recall-vs-latency trade-off.
- Choose an embedding model and a vector store for an insurance context.

**Concepts to master:**
- **Vector databases** (Pinecone, Weaviate, Qdrant, Milvis/Milvus, pgvector, Chroma, FAISS) — what they store (vectors + metadata) and do (fast similarity search).
- **Approximate Nearest Neighbor (ANN)** and **HNSW** — why you approximate (exact search doesn't scale) and the **recall vs. latency vs. memory** trade-off.
- **Distance metrics** (cosine, dot, Euclidean) and normalization.
- **Embedding model selection**: dimensionality, domain fit, cost, context length, multilingual; when a **domain/fine-tuned embedding** is worth it for insurance jargon.
- **Metadata filtering** (pre/post-filter by product, version, jurisdiction, customer) — often as important as the vector search itself.

**Technical deep-dive:**
- `pgvector` (Postgres) vs. dedicated vector DBs — this repo already runs Supabase/Postgres, so `pgvector` is the natural, low-ops choice; know when scale/features justify a dedicated store.
- Index tuning (HNSW `ef`/`M` parameters) and the ops implications.
- Re-embedding cost when you change embedding models or re-chunk — a real migration burden to flag to clients.

**Insurance application:**
- Architect the vector layer for UC2 on `pgvector` in the existing Supabase DB: table schema (chunk text, embedding, `product`, `version`, `section`, `page`), metadata filters so a customer only ever gets *their* wording version.

**Consulting lens:**
- **Build-vs-buy for the vector layer**: managed vector DB (fast, costs, another vendor) vs. `pgvector` (reuse existing DB, lower ops). Present as a TCO + data-residency + scale decision, not a tech-fashion choice.

**Lab / build:**
- Move your RAG to `pgvector` (or a real vector DB). Add metadata filtering by `wording_version`. Prove a query returns only the correct version's clauses.

**Weekly deliverable:**
- A vector-layer architecture doc: schema, embedding model choice, index params, metadata-filtering strategy, and a build-vs-buy recommendation with TCO drivers.

**Defense drill:**
- *"Just use [hot vector DB], everyone does."* Counter with three factors that might favor `pgvector`-on-Supabase for this repo (ops simplicity, data residency, reuse), and the two conditions under which a dedicated vector DB wins.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 24 — Retrieval quality: hybrid search, reranking & query transformation

**Theme:** Pure vector search is rarely enough. The techniques that turn "okay" retrieval into "production" retrieval.

**Objectives:**
- Apply hybrid (keyword + vector) search, reranking, and query rewriting.
- Explain why each fixes a specific failure mode.

**Concepts to master:**
- **Hybrid search** — combine sparse/keyword (BM25) with dense/vector; keyword nails exact terms (policy numbers, clause codes, "Section 4(b)"), vector nails meaning. **Reciprocal Rank Fusion** to merge.
- **Reranking** — a cross-encoder re-scores the top-K for relevance; a big precision boost, at some latency/cost.
- **Query transformation** — query rewriting, expansion, **HyDE** (hypothetical document embeddings), multi-query, step-back prompting; fixing the "user asked it badly" problem.
- **Retrieval parameters** — top-K, score thresholds, and abstaining when nothing clears the bar (retrieving *nothing* beats retrieving garbage).

**Technical deep-dive:**
- Why vector-only fails on exact identifiers and rare jargon (embeddings blur them) → hybrid is near-mandatory for insurance.
- Reranker cost/latency budget and where it's worth it (high-stakes coverage answers) vs. not.

**Insurance application:**
- A query like "excess for windscreen under section 3" needs *both* keyword ("section 3", "windscreen") and semantic ("excess"≈"deductible"). Build hybrid + rerank for UC2 and measure the lift over vector-only.

**Consulting lens:**
- Retrieval quality is a **dial with a cost**: each technique buys accuracy for latency/cost. The consulting artifact is a "retrieval quality vs. cost" curve that lets the client choose the operating point per use case (a customer-facing bot vs. an internal expert tool sit at different points).

**Lab / build:**
- Add hybrid search + a reranker to your RAG. Build a 25-question retrieval eval; measure hit-rate/MRR before and after. Quantify the accuracy gain and the latency/cost paid.

**Weekly deliverable:**
- A "retrieval optimization" report: vector-only → hybrid → +rerank → +query-rewrite, with a metrics table and a recommended operating point.

**Defense drill:**
- *"Semantic search should find anything."* Give three queries where pure vector search fails in insurance and the specific technique that fixes each.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 25 — Evaluating RAG: retrieval metrics, generation metrics & the RAG triad

**Theme:** How to *prove* a RAG system works — the discipline regulators and clients will demand.

**Objectives:**
- Measure retrieval quality (hit-rate, MRR, recall@k, precision@k) and generation quality (faithfulness, answer relevance, context precision/recall).
- Run the "RAG triad" and build a RAG eval harness.

**Concepts to master:**
- **Retrieval metrics:** recall@k, precision@k, MRR, hit-rate, nDCG.
- **Generation metrics:** **faithfulness/groundedness** (is the answer supported by retrieved context?), **answer relevance**, **context precision/recall**.
- **The RAG triad** (context relevance → groundedness → answer relevance) as a diagnostic that *localizes* failures to retrieval vs. generation.
- **Frameworks:** RAGAS, TruLens, DeepEval, or hand-rolled LLM-as-judge with a rubric.
- **Hallucination & abstention testing** — does it say "I can't find that in your policy" when the answer isn't there? (A safety-critical behavior in insurance.)

**Technical deep-dive:**
- Building a **golden RAG eval set** (question, ideal answer, ground-truth source chunk) across coverage/exclusions/limits/definitions and *adversarial* questions (things the policy doesn't cover).
- Using the triad to *localize*: bad answer + good context = generation problem (prompt); bad context = retrieval problem (chunking/search). This diagnostic skill is the module's crown jewel.

**Insurance application:**
- Evaluate your UC2 build: faithfulness on coverage answers, and correct abstention on out-of-scope questions ("does this cover flood?" when the wording is silent). Wrong-but-confident coverage answers are a *conduct* risk (Consumer Duty), so faithfulness is the metric that matters most.

**Consulting lens:**
- RAG eval is the **evidence pack** for a go-live decision and the model-risk file (Module 6). "We measured 96% faithfulness and 100% correct abstention on N adversarial cases" is what unblocks a nervous compliance officer.

**Lab / build:**
- Stand up a RAG eval harness (RAGAS or hand-rolled) with 30 golden + 10 adversarial cases. Report the triad. Use it to localize and fix your system's single worst failure.

**Weekly deliverable:**
- A RAG evaluation report (retrieval + generation metrics, triad breakdown, abstention results) formatted as a go-live evidence pack.

**Defense drill (major):**
- *A compliance officer asks: "How do you know it won't tell a customer they're covered when they're not?"* Present faithfulness + abstention metrics, the triad diagnostic, and a three-layer safeguard (retrieval threshold/abstain, faithfulness-checked generation, human review on low confidence + disclaimers).

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 26 — Advanced & agentic RAG, GraphRAG, and long-context trade-offs

**Theme:** The frontier of retrieval — and when a simpler design is the right answer.

**Objectives:**
- Explain agentic RAG, multi-hop/iterative retrieval, GraphRAG, and long-context RAG.
- Judge when advanced patterns earn their complexity vs. when they're over-engineering.

**Concepts to master:**
- **Agentic RAG** — the model decides *what/whether/how many times* to retrieve, reformulates, and iterates (bridge to Module 5).
- **Multi-hop / iterative retrieval** — questions needing several linked lookups ("does this endorsement change the exclusion referenced in section 4?").
- **GraphRAG / knowledge graphs** — retrieval over entities/relationships; powerful for connected data (fraud rings, corporate structures in commercial UW, reinsurance treaties).
- **Long-context RAG** — when huge context windows reduce (not remove) chunking pressure; the cost and "lost-in-the-middle" caveats.
- **Contextual retrieval** (prepend chunk-context before embedding) and other precision boosters.

**Technical deep-dive:**
- Cost/latency/complexity of agentic and multi-hop RAG; the reliability tax of loops.
- Why GraphRAG shines for UC3-style fraud (entity connections are *literally* a graph — this repo already computes `fraud_entity_connections` deterministically; GraphRAG is the retrieval analogue).

**Insurance application:**
- Map the right pattern to the problem: single-clause coverage Q → simple RAG; "trace this exclusion across base wording + 3 endorsements" → multi-hop; "find claims connected to this garage and these three claimants" → GraphRAG; "summarize this 4-page schedule" → long-context.

**Consulting lens:**
- **Complexity budget:** each advanced pattern adds failure surface, cost, and maintenance. The senior-consultant move is to *right-size* — recommend the simplest architecture that clears the accuracy bar, and reserve agentic/graph RAG for problems that genuinely need them. Over-engineering is a value-destroyer you can name.

**Lab / build:**
- Implement one multi-hop retrieval (base wording + endorsement) and sketch (design, not full build) a GraphRAG for fraud entity connections. Compare a long-context "stuff the whole wording" approach vs. your chunked RAG on cost and accuracy.

**Weekly deliverable:**
- A "RAG architecture decision guide" mapping insurance query types → the right (and simplest sufficient) retrieval pattern, with a complexity/cost note per pattern.

**Defense drill:**
- *"Let's build GraphRAG with agentic multi-hop for our policy bot."* Argue (three points) why that's over-engineered for single-clause Q&A, name the one use case where the complexity is justified, and give the simpler alternative.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 27 — Production RAG: security, PII, governance, monitoring & cost

**Theme:** Everything between "impressive demo" and "system a regulated insurer can run." This is where consulting money is.

**Objectives:**
- Design access control, PII handling, monitoring, and cost management for production RAG.
- Produce the operational and governance wrapper.

**Concepts to master:**
- **Access control & data governance** — row/document-level permissions so retrieval never crosses a boundary (a broker must not retrieve another broker's clients; a customer only their own data). Retrieval is an *authorization* problem, not just a search problem.
- **PII & data residency** — redaction, where embeddings/vectors live, whether document text leaves the tenancy; embeddings can leak information, so they're in-scope for privacy.
- **Freshness/ingestion pipelines** — versioning wordings, re-ingesting on updates, handling endorsements and withdrawn products; a stale index gives *wrong* answers with confidence.
- **Monitoring & observability** — logging queries/retrievals/answers/citations, drift detection, feedback capture, hallucination/abstention monitoring in production.
- **Cost management** — embedding cost, storage, retrieval + generation cost per query, **prompt caching** of retrieved context, model tiering.

**Technical deep-dive:**
- Indirect prompt injection *via retrieved documents* (a malicious instruction planted in an ingested file) — a RAG-specific security hole; defenses (treat retrieved text as data, output validation, least privilege).
- Citation integrity: ensuring the shown citation actually supports the answer (guard against citation-hallucination).

**Insurance application:**
- Wrap your UC2 build with: per-customer document filtering (auth), PII policy, wording-version freshness, query/answer logging into the existing audit pattern, and a cost dashboard. This is what makes it *deployable*, and it maps directly to this repo's `audit_log` discipline.

**Consulting lens:**
- This week *is* the consulting deliverable: a **RAG production-readiness checklist** across security, privacy, governance, ops, and cost. Most failed enterprise RAG projects die here, not at the demo — so this checklist is where you add the most client value. Direct hand-off to Module 6 (risk) and Module 7 (economics).

**Lab / build:**
- Add document-level access filtering + query/answer logging + a per-query cost estimate to your RAG. Demonstrate that user A cannot retrieve user B's documents. Plant a benign injection in an ingested doc and show your defense.

**Weekly deliverable:**
- A "Production RAG readiness checklist for insurers" (security/privacy/governance/ops/cost), with your build assessed against it.

**Defense drill:**
- *A CISO/DPO asks: "Where does our customer PII go, and can one customer's bot leak another's policy?"* Answer with the authorization model, PII/embedding handling, and residency controls; name the residual risk and how it's monitored.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 28 — Module 4 capstone: build & defend an insurance Policy Q&A RAG (UC2)

**Theme:** Ship a genuinely production-shaped RAG and defend it end to end.

**Objectives:**
- Deliver a working, evaluated, governed Policy Q&A system and a client-ready pitch for it.

**Lab / build (capstone):**
- Build a complete UC2-style Policy Q&A on this repo's stack (Next.js + Supabase/`pgvector` + Claude): structure-aware chunking with version metadata, hybrid search + rerank, grounded generation with citations and abstention, a 40-case eval (incl. adversarial), per-customer access filtering, audit logging, and a cost estimate per query. Integrate it as a new use case following the repo's namespacing convention (`app/(policy-qa)/`, `lib/policy-qa/`, etc.) if you want it to live in the codebase.

**Weekly deliverable (MODULE 4 CAPSTONE):**
- **"Policy Q&A: A Production RAG Reference for Insurers"** — the working system + an architecture doc + the eval evidence pack + the production-readiness checklist + a cost model. Portfolio piece #4 and your strongest technical proof point.

**Defense drill (module-level):**
- Full mock: an insurer's architecture-and-risk board attacks the system — "why not fine-tune?", "prove it won't hallucinate coverage", "show data isolation", "what's cost per query at 1M queries/month?", "which chunk answered this and can you show the clause?" Answer each with evidence and three-option framing. Score with [Appendix D](./appendix-d-defense-drills-and-assessment.md).

**Time budget:** Concept 1h · Capstone lab 6h · Synthesis 2h.

---

## Module 4 exit checklist

- [ ] I can draw and explain the full RAG pipeline and choose RAG vs. fine-tune vs. long-context. **(L2/L3)**
- [ ] I can diagnose *why* retrieval failed and localize it to chunking / search / generation. **(L4)**
- [ ] I built hybrid+rerank retrieval and measured the lift with real metrics. **(L2/L3)**
- [ ] I can prove faithfulness and correct abstention with an eval evidence pack. **(L3/L4)**
- [ ] I designed the production wrapper: access control, PII, freshness, monitoring, cost. **(L3/L4)**
- [ ] I built and defended a full Policy Q&A RAG under board-level challenge. **(L4)**

→ Next: **[Module 5 — AI Agents & Agentic Workflows](./module-5-ai-agents-agentic-workflows.md)**
