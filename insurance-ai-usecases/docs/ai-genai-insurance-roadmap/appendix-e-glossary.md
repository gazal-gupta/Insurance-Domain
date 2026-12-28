# Appendix E — Glossary

**Every key term, plain-English first, then the technical nuance and the insurance angle.** If you can define a term to a claims handler *and* to an ML engineer, you own it (the Feynman test). Grouped by theme for study; skim end-to-end once, then use as reference.

---

## Core AI/ML

- **Artificial Intelligence (AI)** — any technique that makes machines perform tasks that seem to require human intelligence. Includes rules/search, not just learning. *The outermost ring.*
- **Machine Learning (ML)** — systems that learn patterns from data instead of being explicitly programmed. *The ring inside AI.*
- **Deep Learning (DL)** — ML using many-layered neural networks; excels on text/images/audio. *Inside ML.*
- **Generative AI (GenAI)** — DL that *creates* new content (text, images, code). LLMs live here. *Inside DL.*
- **Supervised learning** — learning from labelled examples (input + known answer). Sub-types: classification, regression.
- **Unsupervised learning** — finding structure without labels (clustering, anomaly detection, dimensionality reduction).
- **Reinforcement learning (RL)** — learning by trial-and-error against a reward. Basis of RLHF.
- **Classification / Regression** — predicting a category (fraud/not) / predicting a number (£ claim cost).
- **Features (X) / Target (y)** — the inputs a model uses / the thing it predicts.
- **Feature engineering** — turning raw data into model-ready inputs; often the bulk of real ML work.
- **Overfitting / Underfitting** — memorizing the training data (fails on new data) / too simple to capture the pattern.
- **Bias–variance trade-off** — the tension between under- and over-fitting.
- **Regularization / Cross-validation** — techniques to prevent overfitting / to estimate real-world performance.
- **GLM (Generalized Linear Model)** — the actuary's transparent workhorse for pricing.
- **Gradient-boosted trees (XGBoost/LightGBM)** — ensemble tree models; still state-of-the-art on *tabular* insurance data.
- **SHAP** — a method to explain any model's prediction by attributing it to features; key for regulated use.
- **Confusion matrix** — table of true/false positives/negatives; the basis of precision/recall.
- **Precision / Recall / F1** — of flagged items, how many are right / of real cases, how many were caught / their harmonic mean.
- **ROC-AUC** — a threshold-independent measure of classifier quality.
- **Class imbalance** — when one class (e.g., fraud ~1%) is rare; accuracy becomes misleading.
- **Decision threshold** — the cut-off that turns a score into a yes/no; a *business/policy* choice, not a technical detail.
- **Data drift / Concept drift** — input distribution changes / the input→output relationship changes; degrades models over time.

---

## LLMs & GenAI internals

- **Token** — the sub-word unit an LLM actually processes (~0.75 words in English). The unit of context *and* billing.
- **Tokenization / BPE** — splitting text into tokens; explains poor arithmetic, character-counting failures, non-English inefficiency.
- **Context window** — the max tokens (input+output) a model can attend to at once. The key operational constraint.
- **Embedding** — a vector (list of numbers) representing meaning; similar meanings sit close together. Powers semantic search & RAG.
- **Cosine similarity** — the "closeness of meaning" measure between two embeddings.
- **Transformer** — the neural architecture (2017) behind modern LLMs.
- **Attention / Self-attention** — the mechanism letting each token weigh which other tokens matter; enables in-context learning *and* prompt injection.
- **Autoregression** — generating text one token at a time, each conditioned on all prior tokens.
- **Decoding / Sampling** — how the next token is chosen: greedy, temperature, top-p/top-k.
- **Temperature** — the "creativity/randomness" dial; ~0 for deterministic extraction, higher for varied drafting.
- **Hallucination** — confidently producing plausible but false content; *intrinsic* to next-token prediction, mitigated not eliminated.
- **Faithfulness / Groundedness** — whether an answer is actually supported by its provided source.
- **Calibration** — whether a model's confidence matches its accuracy (LLMs are often over-confident).
- **Foundation model / GPAI** — a large model pre-trained on broad data, adaptable to many tasks (Claude, GPT, Gemini, Llama).
- **Pre-training** — the massive self-supervised training that gives a model raw capability.
- **Fine-tuning / SFT** — further training on curated examples to teach *behavior/format* (not facts — use RAG for facts).
- **RLHF / DPO / alignment** — shaping model behavior toward helpful/harmless/honest; source of refusals and tone.
- **LoRA / PEFT** — parameter-efficient fine-tuning; cheaper adaptation.
- **Knowledge cutoff** — the date after which a model has no training knowledge; motivates RAG/tools.
- **Multimodal** — a model handling multiple input types (text + image + audio), e.g., reading a damage photo *and* the FNOL.
- **Structured output / JSON mode** — forcing machine-parseable, schema-conformant output; makes LLMs safe as system components.
- **Tool / function calling** — letting a model call your functions (lookup, calc, DB); the antidote to hallucinated arithmetic and the basis of agents.
- **Chain-of-thought (CoT)** — prompting step-by-step reasoning; improves multi-step tasks but is *reasoning, not verification*.
- **Self-consistency** — sampling multiple reasoning paths and taking the majority; more reliable, more costly.
- **Prompt caching** — reusing a cached static prompt/context to cut cost on repeated calls (major economics lever).
- **Small Language Model (SLM)** — a compact, cheaper, often on-device model; enables private, low-latency deployment.

---

## Prompting & agents

- **Prompt engineering** — specifying a task precisely and reliably for an LLM; production-grade = structured, evaluated, versioned, guard-railed.
- **System / User / Assistant messages** — the roles structuring a conversation; instructions vs. input vs. model output.
- **Zero-shot / Few-shot** — prompting with no examples / with a few in-context examples.
- **Delimiters** — separators (XML tags, `###`) isolating instructions from data; a reliability and security technique.
- **Prompt injection (direct / indirect)** — malicious instructions overriding intended behavior, typed directly / hidden in retrieved content (the dangerous kind for RAG/agents).
- **Jailbreak** — bypassing a model's safety guardrails.
- **Golden dataset / Eval / LLM-as-judge** — curated test cases / measuring quality / using an LLM to score outputs (with bias caveats).
- **Regression testing** — re-running evals after a change to catch silent quality loss.
- **Agent** — an LLM given tools, memory, and a loop, with autonomy over its own next step.
- **Workflow** — LLM steps orchestrated through *predefined* code paths (more reliable/auditable than an agent). *Prefer until you can't.*
- **ReAct / Plan-and-Execute / Reflection** — agent reasoning patterns: interleave think-act / plan-then-do / self-critique.
- **Orchestrator–worker** — a coordinator delegating sub-tasks to specialized agents (the repo's UC1/UC3/UC4 pattern).
- **Human-in-the-loop (HITL)** — a human approval/oversight step on consequential actions.
- **Guardrails** — input/output filters, action allow-lists, rate/spend limits, kill-switches.
- **Observability / Tracing** — logging every step/tool/token/decision for debugging, cost, and audit.
- **Least privilege / Blast radius** — giving an agent only the permissions it needs / limiting the damage it can do.

---

## RAG & data

- **RAG (Retrieval-Augmented Generation)** — retrieve relevant text from a trusted corpus, put it in the prompt, answer only from it with citations.
- **Chunking** — splitting documents into retrievable pieces; the make-or-break stage for retrieval quality.
- **Vector database** — stores embeddings + metadata for fast similarity search (Pinecone, Weaviate, Qdrant, `pgvector`, Chroma, FAISS).
- **ANN / HNSW** — approximate nearest-neighbor search / a popular index; trades exactness for speed.
- **Hybrid search** — combining keyword (BM25) + vector search; needed for exact terms (policy numbers, clause codes).
- **Reranking** — a cross-encoder re-scoring top results for precision.
- **Query transformation / HyDE** — rewriting/expanding a query to improve retrieval.
- **RAG triad** — context relevance → groundedness → answer relevance; localizes failures to retrieval vs. generation.
- **Abstention** — the system saying "I can't find that in your policy" instead of fabricating (safety-critical in insurance).
- **GraphRAG** — retrieval over a knowledge graph of entities/relationships (great for fraud rings, corporate structures).
- **Feature store** — a managed store of ML features for reuse and consistency.
- **Data mesh / Data product** — domain-owned, productized, contract-backed data.
- **Synthetic data** — artificial-but-realistic data for augmentation/testing/sharing (with fidelity/leakage caveats).
- **PETs (Privacy-Enhancing Technologies)** — differential privacy, federated learning, homomorphic encryption, SMPC.
- **Federated learning** — training across parties without moving raw data.
- **Data drift monitoring** — watching for input/quality changes that degrade models in production.

---

## Risk, ethics & regulation

- **EU AI Act** — the EU's risk-based AI law: Prohibited / High-risk / Limited (transparency) / Minimal tiers.
- **High-risk (Annex III)** — includes AI for risk-assessment & pricing in *life and health* insurance; triggers strict obligations.
- **Deployer vs. Provider** — the org using an AI system vs. the one that develops/places it on the market (insurers are usually deployers).
- **GDPR Article 22** — the right not to be subject to solely-automated decisions with legal/significant effect; basis of human-review gates.
- **Model Risk Management (MRM)** — the discipline of validating, governing, and monitoring models (SR 11-7 heritage).
- **Three lines of defense** — business ownership / risk & compliance oversight / independent audit.
- **Fairness metrics** — demographic parity, equalized odds, equal opportunity, calibration; *cannot all hold at once* (impossibility result).
- **Proxy discrimination** — a model using a permissible-looking feature (postcode, occupation) that stands in for a protected characteristic.
- **Explainability (intrinsic / post-hoc)** — transparent-by-design models / after-the-fact explanations (SHAP, counterfactuals).
- **Consumer Duty / Fair value / Price-walking** — UK FCA conduct rules; relevant to personalization and dynamic pricing.
- **Solvency II** — EU insurance capital/model-governance regime.
- **NIST AI RMF / ISO 42001** — voluntary AI risk-management framework / AI management-system standard.
- **Red-teaming** — adversarially testing a system to find failures before attackers/regulators do.
- **Automation bias** — humans over-trusting an AI's output, undermining "meaningful" human review.
- **Concentration / Third-party risk** — over-dependence on a few model providers.

---

## Economics, scaling & operating model

- **Combined ratio** — loss ratio + expense ratio; the core insurer profitability measure. *Route all GenAI value here.*
- **Loss ratio / Expense ratio** — claims cost ÷ premium / operating cost ÷ premium.
- **Cost-to-serve / Unit economics** — cost per business transaction (per claim, quote, policy).
- **TCO (Total Cost of Ownership)** — full cost incl. integration, oversight labor, validation, monitoring, maintenance — the 80% beyond the API bill.
- **ROI / NPV / IRR / Payback** — return on investment / discounted net value / internal rate of return / time to recoup.
- **Value-at-stake / Value-driver tree** — the total addressable value / its decomposition into levers.
- **Adoption S-curve** — the lag between deployment and value as usage ramps; the #1 ROI risk.
- **AI FinOps** — continuous cost attribution, budgeting, and optimization for AI workloads.
- **Model gateway / routing** — an abstraction routing requests to the right model (cost/quality/fallback).
- **LLMOps / MLOps** — the engineering discipline for deploying/monitoring/governing AI in production, repeatably.
- **Eval gate** — a CI check that blocks deployment if quality regresses against the golden set.
- **Platform (build-once-reuse-many)** — shared AI infrastructure amortized across many use cases; the scaling thesis.
- **Hub-and-spoke / CoE** — central platform+governance with federated delivery / a Center of Excellence.
- **Analytics translator** — the role bridging technical teams and P&L owners (the role this roadmap builds you into).
- **Pilot-to-production chasm** — the gap where most AI initiatives die (integration, reliability, governance, adoption).

---

## Innovation & product

- **Value ladder (L1–L4)** — Efficiency → Effectiveness → Growth → Transformation (how to classify and elevate AI value).
- **Prevention-as-a-service** — shifting from paying for losses to predicting/preventing them (repair → prevent).
- **Embedded insurance** — cover sold inside another product/journey via API at point of need.
- **Parametric insurance** — pays a fixed amount on a measurable trigger (rainfall, wind, quake), not assessed loss.
- **Usage-based insurance (UBI)** — pay-as-you-go pricing from behavioral/telematics data.
- **Basis risk** — mismatch between a parametric trigger and the actual loss (fires with no loss, or loss with no payout).
- **Ecosystem / platform play** — orchestrating services around the policy (health, mobility, home).
- **Accumulation / aggregation risk** — correlated losses (cyber, climate, AI-model failure) that breach the law of large numbers.
- **Jobs-to-be-Done (JTBD) / Ten Types of Innovation** — customer-need framing / innovation beyond product (profit model, channel, engagement).
- **Three Horizons** — run (H1) / extend (H2) / reinvent (H3) the business.

---

## Frontier & future

- **Reasoning model** — an LLM with extended inference-time "thinking"; better multi-step reasoning at higher cost.
- **Agentic AI** — increasingly autonomous, tool-using, multi-step AI systems.
- **World model** — an AI's internal model of how the environment works (a research frontier).
- **AGI (Artificial General Intelligence)** — hypothetical AI matching human breadth; contested definition and timeline.
- **Scenario planning** — structuring strategy across multiple plausible futures; identifying no-regret moves and hedges.
- **No-regret move** — a strategic action that pays off across *all* plausible scenarios (e.g., data foundation, governance).
- **Deepfake / synthetic media** — AI-generated fake content; a growing fraud/identity threat (and a new risk pool).

---

*If a term appears in a module and isn't here, add it — building your own glossary is itself a mastery exercise (Feynman in action).*

← Back to **[Roadmap Home](./README.md)**
