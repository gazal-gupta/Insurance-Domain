# Module 2 — How LLMs Work (Conceptual)

**Weeks 7–12 · Months 2–3 · The Engine Room**

> **Why this module is non-negotiable:** Everything from here on — prompting, RAG, agents, risk, cost — is downstream of *how an LLM actually produces a token*. Consultants who skip this give advice that sounds right and is subtly, expensively wrong ("just fine-tune it," "it can't hallucinate if we give it the document," "tokens don't matter"). You will understand the machine well enough to predict its failure modes *before* they cost a client money.
>
> **Depth target (intermediate → expert):** Conceptual rigor, not equations. You will not derive attention; you *will* be able to explain, defend, and cost every consequence of how it works.

---

## Visual overview — the LLM pipeline

```mermaid
flowchart LR
    T["Text in"] --> TOK["Tokens"] --> EMB["Embeddings"] --> ATT["Attention<br/>builds context"] --> NTP["Next-token<br/>probabilities"] --> SMP["Sampling<br/>temperature / top-p"] --> OUT["Token out"]
    OUT -.->|append and repeat| TOK
```

*Every LLM behavior you must explain — cost, context limits, hallucination, non-determinism — is a consequence of this loop.*

## Module goal

Build a precise, equation-free mental model of the transformer/LLM pipeline: **text → tokens → embeddings → attention (context) → next-token probabilities → sampling → text**. Then use that model to *derive* — not memorize — why LLMs hallucinate, why context windows and tokens drive cost, why the same prompt gives different answers, and why "temperature," "context," and "grounding" are the three levers you'll pull for the rest of your career.

---

## Weekly plan

### Week 7 — Tokens, the vocabulary, and why "it can't count the r's in strawberry"

**Theme:** The LLM does not see words. It sees tokens. Almost every weird behavior starts here.

**Objectives:**
- Explain tokenization (BPE) and predict where token-blindness causes errors.
- Convert between tokens, words, and cost — the arithmetic you'll use in every business case.

**Concepts to master:**
- **Tokenization** — text is split into sub-word tokens (~4 chars / ~0.75 words each in English). Numbers, rare words, and non-English text tokenize inefficiently.
- The **vocabulary** (~50k–200k tokens) and why the model literally cannot "see" spelling inside a token.
- **Context window** — the maximum tokens (input + output) a model can attend to at once. The single most important operational constraint in RAG and agents.
- Tokens as the **unit of billing** — input tokens and output tokens priced separately; output usually costs more.

**Technical deep-dive:**
- Why tokenization explains: poor arithmetic, character-counting failures, degraded non-English performance, and prompt-injection via unusual tokens.
- **Context-window mechanics:** attention cost grows roughly with the square of sequence length — why "just stuff everything in the prompt" hits a wall and why long-context is expensive.

**Insurance application:**
- A 60-page policy wording is ~40k tokens. A full claims file with correspondence can blow any context window — *this is the reason RAG exists* (Module 4). Estimate the token footprint of UC2 Policy Q&A over a real wording.
- Non-English or scanned documents (common in claims) tokenize badly and inflate cost — a real operational risk.

**Consulting lens:**
- **Unit economics primer:** cost/query = (input tokens × input price) + (output tokens × output price). Memorize it; you'll build a full TCO model in Module 7. Being fluent in token math in a client meeting is an instant credibility signal.

**Lab / build:**
- Use a tokenizer tool (e.g., an online BPE tokenizer or `tiktoken`/Anthropic token counter) on a policy excerpt and a claim narrative. Measure tokens; compute cost at published Claude prices. Try a number-heavy string and watch tokenization go weird.

**Weekly deliverable:**
- A "token & cost cheat-sheet for insurance documents" (tokens per page for wordings, FNOL, medical reports; cost per document at current model prices).

**Defense drill:**
- *"Let's paste the entire claims file into the prompt for every query."* Attack it (context limit, cost, latency, attention dilution) and give three alternatives (RAG, summarization/compression, chunk-and-route).

**Resources:** Anthropic tokenization docs; `tiktoken` / Anthropic token-counting; the "strawberry" tokenization explainers.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 8 — Embeddings & vector space: how machines represent meaning

**Theme:** The idea that meaning can be a *location in space*. This is the conceptual key to both LLMs and vector databases.

**Objectives:**
- Explain embeddings as learned coordinates where "closeness = similarity of meaning."
- Explain cosine similarity intuitively and why it powers semantic search.

**Concepts to master:**
- **Embeddings** — every token/word/sentence/document mapped to a vector (a list of numbers, e.g. 768–3072 dimensions). Learned so that similar meanings sit near each other.
- **Semantic vs. keyword** matching: "car crash" ≈ "vehicle collision" in embedding space though they share no words. This is why search got smart.
- **Cosine similarity / distance** — the ruler for "how close in meaning."
- The distinction between **token embeddings inside the LLM** and **standalone embedding models** used for retrieval (foreshadows Module 4).

**Technical deep-dive:**
- What dimensions "mean" (they don't map to human concepts cleanly — a caution against over-explaining).
- Embedding a whole document vs. chunks; why chunking strategy determines retrieval quality (deep-dive in Module 4).
- Multilingual and domain-specific embeddings — an insurer's jargon ("subrogation," "ex gratia," "peril") may embed poorly with a generic model.

**Insurance application:**
- Semantic search over policy clauses, claims notes, complaint logs. "Find claims *similar* to this one" for reserving and fraud (UC3 entity/scenario matching is a cousin of this idea).
- Deduplicating and clustering complaint themes for Consumer Duty reporting.

**Consulting lens:**
- Embeddings turn *unstructured text into an analyzable asset*. Frame this to a client as "unlocking the 80% of insurance data that's trapped in documents." That one line has sold many engagements.

**Lab / build:**
- Generate embeddings for 20 short insurance phrases; compute a similarity matrix; cluster them. See "flood," "escape of water," "burst pipe" cluster together while "theft" sits apart.

**Weekly deliverable:**
- A visual (2D projection via PCA/UMAP) of insurance-term embeddings, annotated with what clusters emerged and one surprising near-miss.

**Defense drill:**
- *"Semantic search will just work on our documents."* Give three reasons it might fail on insurance text (domain jargon, chunking, mixed languages/tables) and three mitigations (domain-tuned embeddings, hybrid keyword+vector, better chunking).

**Resources:** "Word2Vec/embeddings intuition" explainers; cosine-similarity visualizations; embedding-model docs.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 9 — The Transformer & attention: why context is king

**Theme:** The 2017 idea ("Attention Is All You Need") that made modern AI. Conceptual mastery, no matrices.

**Objectives:**
- Explain self-attention as "each token looks at every other token and decides what's relevant."
- Explain why transformers replaced RNNs (parallelism + long-range context).

**Concepts to master:**
- **Self-attention** — the mechanism that lets "it" in a sentence figure out which noun it refers to; lets a model weigh *which parts of the context matter* for the next token.
- **Query/Key/Value** intuition (a lookup: "what am I looking for, what's on offer, what do I take").
- **Multi-head attention** (look at relationships from several angles at once) and **layers** (build meaning up hierarchically).
- **Positional encoding** — how order gets injected (tokens have no inherent order otherwise).
- **Encoder vs. decoder**; why chat LLMs are **decoder-only, autoregressive** (predict next token, append, repeat).

**Technical deep-dive:**
- Why attention's cost is quadratic in sequence length → the economic and engineering pressure behind long-context tricks, and why "context is expensive" is a permanent truth.
- How attention *both* enables in-context learning (the basis of prompting/RAG) *and* enables prompt injection (the model attends to malicious instructions in retrieved text — a Module 6 risk).

**Insurance application:**
- In-context learning is *why RAG works*: put the right policy clause in context and attention will use it. This is the mechanistic justification for Module 4's entire architecture.
- It's also why UC1's copilot must be scoped to one claim: attention doesn't know your data-governance boundaries — you enforce them.

**Consulting lens:**
- Reframe "context window" from a spec-sheet number into a **strategic constraint**: it bounds how much grounding you can supply, which bounds accuracy, which bounds automatable use cases. This chain of reasoning is what a principal-level consultant does reflexively.

**Lab / build:**
- Use an attention-visualization tool (e.g., BertViz-style demo) on a short insurance sentence; observe which words attend to which. Then demonstrate in-context learning: give the model 3 labelled FNOL examples and watch it classify a 4th.

**Weekly deliverable:**
- A one-page "How attention works, for executives" explainer, using the pronoun-resolution example, ending with "and this is why RAG works."

**Defense drill:**
- *"If it has attention, it understands our policies."* Separate *attending to* text from *understanding/verifying* it; give three failure cases (contradictory clauses, tables, cross-references) and three mitigations.

**Resources:** 3Blue1Brown transformer/attention videos (essential); Jay Alammar "The Illustrated Transformer"; the original paper's abstract only.

**Time budget:** Concept 4h · Lab 2h · Synthesis 2h · Artifact 1h.

---

### Week 10 — Next-token prediction, sampling, temperature, and why LLMs hallucinate

**Theme:** The single most important week for risk-aware consulting. Derive hallucination from first principles.

**Objectives:**
- Explain autoregressive generation and decoding (greedy, temperature, top-p).
- **Derive** why hallucination is intrinsic — not a bug to be fully patched — and enumerate mitigations.

**Concepts to master:**
- **Autoregression:** the model outputs a probability distribution over the next token, samples one, appends it, repeats. Text is generated one token at a time, each conditioned on all prior tokens.
- **Decoding strategies:** greedy (always most likely — repetitive), **temperature** (flatten/sharpen the distribution — creativity vs. determinism), **top-p / top-k** (sample from the plausible set).
- **Why hallucination is intrinsic:** the model optimizes for *plausible next tokens*, not *true statements*. With no grounding, it will confidently fabricate a policy clause, a case citation, or a number because the fabrication is *statistically plausible*.
- **Calibration** — LLMs are often confidently wrong; fluency ≠ accuracy.

**Technical deep-dive:**
- The taxonomy of hallucination: **intrinsic** (contradicts the source) vs. **extrinsic** (unverifiable), factual vs. faithfulness errors.
- The mitigation stack, in order of leverage: **grounding/RAG > constrained output/tool use > prompting for citations & abstention > temperature control > fine-tuning > human review**. You will reference this stack all year.
- Determinism: why temperature 0 is *more* but not *perfectly* reproducible, and why this matters for auditability in regulated decisions.

**Insurance application:**
- The nightmare scenario: an LLM invents a coverage clause or a claim limit and it reaches a customer. Trace exactly which repo guardrails prevent this (UC1: "only state what's explicit; missing = null, never fabricated"; deterministic STP/pricing; audit log of every call).
- Temperature choice by use case: near-0 for extraction/coverage checks; higher only for drafting *tone* in customer letters, then human-reviewed.

**Consulting lens:**
- Position hallucination not as a reason to avoid GenAI but as a **design constraint that dictates architecture**. The consulting deliverable is a *use-case-by-use-case risk-and-grounding matrix*, not a blanket "yes/no."

**Lab / build:**
- Take one prompt; run it at temperature 0, 0.7, and 1.0 several times each. Log variance. Then ask the model an unanswerable insurance question (a clause that doesn't exist) with and without a grounding document; observe fabrication vs. abstention.

**Weekly deliverable:**
- A "Hallucination: causes, taxonomy, and the mitigation stack" briefing — the document you'd hand a CRO. Include the temperature-by-use-case table.

**Defense drill (major):**
- *A regulator asks: "How do you guarantee your claims AI never invents a policy term?"* You cannot say "it won't." Give a three-layer defensible answer (grounding + deterministic decision boundary + human-in-the-loop/audit) and name the residual risk honestly.

**Resources:** Anthropic "why models hallucinate" / decoding docs; sampling/temperature explainers; survey abstract on LLM hallucination taxonomy.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 2h.

---

### Week 11 — Training an LLM: pre-training, fine-tuning, RLHF, and the adaptation ladder

**Theme:** How these models are made and adapted — so you can advise build-vs-buy and "should we fine-tune?" with authority.

**Objectives:**
- Explain pre-training, SFT, and RLHF/alignment at a conceptual level.
- Choose correctly among prompting / RAG / fine-tuning / continued pre-training for a given insurance need.

**Concepts to master:**
- **Pre-training** — self-supervised next-token prediction over trillions of tokens; where raw capability comes from; astronomically expensive (foundation-model labs only).
- **Supervised fine-tuning (SFT)** — teach a base model to follow instructions/format with curated examples.
- **RLHF / preference alignment (incl. constitutional / DPO-style methods)** — shape behavior toward helpful/harmless/honest; where "refusals" and tone come from.
- **The adaptation ladder (revisited, now mechanistically):** prompting (change the input) → RAG (add knowledge at inference) → fine-tuning (change the weights for *style/format/narrow tasks*) → continued pre-training (rare). Crucial nuance: **fine-tuning teaches *behavior/format*, not *facts*; for facts you use RAG.** This is the most misunderstood point in enterprise AI and a signature "defend" opportunity.

**Technical deep-dive:**
- **Parameter-efficient fine-tuning (LoRA/adapters)** — why fine-tuning got cheaper, and what it does/doesn't buy you.
- **Catastrophic forgetting** and data requirements — why casual fine-tuning often *degrades* a model.
- **Knowledge cutoff** and why models don't "know" your policies or today's regulations — motivates RAG and tool use.

**Insurance application:**
- "Should we fine-tune an LLM on our claims data?" — usually **no** as a first move: RAG gets you facts with auditability and no retraining; fine-tune only for *consistent output format/house style/a narrow classification* once RAG is in place. Cost, data-governance (PII in weights!), and drift arguments all support this.

**Consulting lens:**
- The **"prompt → RAG → fine-tune" decision framework** as a client artifact, with cost, time-to-value, maintainability, and data-privacy on the axes. Position fine-tuning as the *last* resort, not the first — contrarian, correct, and credibility-building.

**Lab / build:**
- No training run required. Instead, produce a decision memo for a realistic ask ("fine-tune on our underwriting guidelines") that recommends RAG first, with the three conditions under which fine-tuning becomes justified.

**Weekly deliverable:**
- A one-page decision tree: "Prompt vs. RAG vs. Fine-tune vs. Pre-train" for insurance leaders, with a worked example.

**Defense drill:**
- *"Our competitor fine-tuned their model, so we must too."* Counter with three reasons RAG likely beats fine-tuning for their stated goal, the one scenario where fine-tuning wins, and the hidden risk of PII baked into weights.

**Resources:** Hugging Face LLM course (fine-tuning sections, conceptual); explainers on RLHF/DPO; LoRA overview.

**Time budget:** Concept 3h · Lab 2h · Synthesis 2h · Artifact 2h.

---

### Week 12 — Model landscape, evaluation, capabilities & limits + Module 2 capstone

**Theme:** Know the models, know how to *evaluate* them, and consolidate the engine-room knowledge into a defensible model-selection framework.

**Objectives:**
- Compare the model landscape (frontier vs. open-weight; the Claude/GPT/Gemini/Llama/Mistral families) on the axes that matter to an insurer.
- Design a model-evaluation approach beyond leaderboards.

**Concepts to master:**
- The landscape: **frontier closed models** (Claude, GPT, Gemini) vs. **open-weight** (Llama, Mistral, Qwen); **model tiers** (a small/fast model like Haiku vs. a flagship) and routing between them for cost.
- **Benchmarks and their limits** (MMLU, etc.) — why leaderboards mislead and why *task-specific eval on your data* is the only truth. Contamination, gaming, and the "vibes vs. eval" trap.
- **Capabilities vs. reliability** map: strong at drafting/extraction/summarization/classification; weak at exact arithmetic, fresh facts, multi-step exact logic without tools.
- **Multimodality, tool use, and structured output (JSON)** as the features that make LLMs usable in real pipelines (all four repo use cases rely on strict JSON output).

**Technical deep-dive:**
- **How to build an eval set:** golden examples, rubric/LLM-as-judge, regression testing on prompt changes. Note this repo's `gold-test` harnesses (UC3/UC4) as a real example of eval discipline.
- Latency, throughput, rate limits, and context length as selection criteria alongside quality and price.
- Open-weight self-hosting trade-offs: data residency/PII control vs. ops burden (this repo's UC4 Ollama-vs-Gemini note is a concrete instance).

**Insurance application:**
- Build a **model-selection matrix** for the four repo use cases: which tier for extraction (Haiku-class), which for reasoning (Sonnet-class), where open-weight/self-hosted matters (PII-sensitive lines, data residency), where deterministic code replaces the model entirely.

**Consulting lens:**
- Model choice is a **portfolio decision, not a single pick**: route cheap models for easy steps, premium for hard ones, code for deterministic ones. This "right model for the right task" architecture is the core of GenAI unit economics (Module 7).

**Lab / build (capstone):**
- Build a small **eval harness**: 15 golden insurance Q&A/extraction cases, run two model tiers, score with a rubric, and produce a quality-vs-cost table. Mirror the pattern used by this repo's gold-test scripts.

**Weekly deliverable (MODULE 2 CAPSTONE):**
- **"How LLMs Work — and Why It Matters for Insurance Architecture"**: a 10-page briefing + a model-selection matrix + the mitigation stack for hallucination + your eval harness results. Portfolio piece #2.

**Defense drill (module-level):**
- Mock technical due-diligence: a skeptical CIO grills you on tokens/cost, context limits, hallucination guarantees, fine-tune-vs-RAG, and model selection. Five questions, 90 seconds each, three options where relevant. Score against [Appendix D](./appendix-d-defense-drills-and-assessment.md).

**Resources:** Model provider docs (Claude/OpenAI/Google) capabilities pages; "Chatbot Arena / benchmark caveats" reading; Hugging Face eval guides; this repo's `scripts/` gold-test harnesses.

**Time budget:** Concept 3h · Capstone lab 4h · Synthesis 2h.

---

## Module 2 exit checklist

- [ ] I can explain the full pipeline text→tokens→embeddings→attention→next-token→sampling→text. **(L1)**
- [ ] I can compute token cost for an insurance document and defend a context strategy. **(L3)**
- [ ] I can *derive* why hallucination is intrinsic and recite the mitigation stack in order. **(L4)**
- [ ] I can tell a client, correctly, that RAG (not fine-tuning) is usually the first move — and defend it. **(L4)**
- [ ] I built an eval harness and produced a quality-vs-cost model-selection matrix. **(L2/L3)**
- [ ] I survived the technical due-diligence defense drill. **(L4)**

→ Next: **[Module 3 — Prompt Engineering](./module-3-prompt-engineering.md)**
