# Appendix C — Reading & Resource Library

**Curated, sequenced, and free-first.** You don't need to read everything — you need the *right* thing at the *right* time. This library is organized to match the modules. Prioritize primary sources (provider docs, original explainers) over secondary hot-takes. Always verify anything regulatory or fast-moving (models, pricing, the EU AI Act timeline) against the *current* primary source — this field changes monthly.

> **How to read for mastery, not consumption:** for each resource, extract (1) the one core idea, (2) an insurance application, (3) a counter-argument. Make 10 Anki cards. If you can't teach it (Feynman), you haven't finished it.

---

## Foundational books (read across the year)

- **Andriy Burkov — *The Hundred-Page Machine Learning Book*** — the fastest rigorous grounding in ML (Modules 1–2). Also his *Machine Learning Engineering* for production discipline.
- **Chip Huyen — *Designing Machine Learning Systems*** and ***AI Engineering*** — the best bridge from models to *production systems*; core for Modules 3–5, 11.
- **Melanie Mitchell — *Artificial Intelligence: A Guide for Thinking Humans*** — conceptual clarity and healthy skepticism (Module 1, 12).
- **Stuart Russell — *Human Compatible*** — AI safety/alignment reasoning (Modules 6, 12).
- **Barbara Minto — *The Pyramid Principle*** — the consultant's writing bible (Modules 8, Appendix A).
- **Ethem Alpaydın — *Machine Learning: The New AI* (MIT Essential Knowledge)** — short, sober overview.
- **Cathy O'Neil — *Weapons of Math Destruction*** — algorithmic harm, directly relevant to insurance fairness (Module 6).

---

## Module 1 — AI/ML/DL/GenAI foundations

- **Google — Machine Learning Crash Course** + **"Introduction to ML Problem Framing"** (free).
- **StatQuest (Josh Starmer, YouTube)** — the single best intuition-builder for classic ML (bias/variance, ROC/AUC, gradient descent, trees, XGBoost). Watch relevant clips weekly.
- **3Blue1Brown — Neural Networks series** (YouTube) — essential visual intuition for Weeks 5–6.
- **elements of AI** (free online course) — gentle, well-structured.
- **SHAP documentation** — model explainability intro (Week 4).

---

## Module 2 — How LLMs work

- **3Blue1Brown — "Transformers / Attention" videos** — the best conceptual explainer of the architecture.
- **Jay Alammar — "The Illustrated Transformer" / "Illustrated GPT-2"** — canonical visual walkthroughs.
- **Andrej Karpathy — "Let's build GPT" / "Intro to LLMs" (YouTube)** — build-from-scratch intuition; "Deep Dive into LLMs" for a broader mental model.
- **Anthropic docs** — tokenization, context windows, models overview; **"Building effective agents"** (also Module 5).
- **Ars Technica — "A jargon-free explanation of how LLMs work."**
- **Original papers (abstracts + skim):** "Attention Is All You Need" (2017); an LLM-hallucination survey (for the taxonomy).
- **Hugging Face — LLM Course** (free) — for the training/fine-tuning conceptual sections (Week 11).

---

## Module 3 — Prompt Engineering

- **Anthropic — Prompt Engineering guide** (the house style for this repo's stack) and the **Prompt Library**.
- **OpenAI — Prompt engineering / "GPT best practices."**
- **Google — Prompting guides.**
- **DAIR.AI — Prompt Engineering Guide** (promptingguide.ai) — comprehensive, technique-by-technique (CoT, self-consistency, ReAct).
- **OWASP — Top 10 for LLM Applications** — prompt injection & security (Week 17).
- Papers (skim): Chain-of-Thought; Self-Consistency; ReAct.

---

## Module 4 — RAG & Vector Databases

- **Anthropic — "Contextual Retrieval"** (excellent, practical) and RAG guidance.
- **Pinecone — Learn / "RAG" and vector-DB explainers**; **Weaviate** and **Qdrant** docs/blogs.
- **`pgvector`** documentation (the natural fit for this repo's Supabase stack).
- **RAGAS**, **TruLens**, **DeepEval** docs — RAG evaluation (Week 25).
- **Microsoft — GraphRAG** materials (Week 26).
- **LangChain / LlamaIndex** conceptual docs (patterns, not lock-in) — chunking, hybrid search, rerankers.
- Papers (skim): original RAG; HyDE; "Lost in the Middle."

---

## Module 5 — AI Agents & Agentic Workflows

- **Anthropic — "Building Effective Agents"** (the definitive workflows-vs-agents piece; anchor of Module 5) and the **Claude Agent SDK / tool-use docs**.
- **OpenAI — "A practical guide to building agents"** and function-calling docs.
- **LangGraph**, **CrewAI**, **AutoGen** docs — multi-agent patterns (know them; you may still roll your own like this repo).
- **LangSmith / Langfuse** — agent observability & tracing (Week 35).
- Papers (skim): ReAct; Reflexion; Toolformer.

---

## Module 6 — AI Risk, Ethics & EU AI Act

- **The EU AI Act — the official text & the European Commission's summary pages**; the **EU AI Act Explorer / "high-level summary" (artificialintelligenceact.eu)** for navigation. *Verify the current implementation timeline — it phases in.* Note **Annex III** (high-risk: incl. life & health insurance risk-assessment/pricing).
- **NIST AI Risk Management Framework (AI RMF)** — the practical risk-management backbone.
- **UK regulators:** FCA/PRA/Bank of England materials on **AI in financial services**; **FCA Consumer Duty**; **ICO guidance on AI & data protection** and **Article 22** (automated decisions).
- **EIOPA** — AI governance principles for insurance; **fair pricing / differential-pricing** materials.
- **ISO/IEC 42001** (AI management systems) — the emerging AI-governance standard.
- **The "Fairness and Machine Learning" book (Barocas, Hardt, Narayanan — fairmlbook.org, free)** — the rigorous treatment for Week 39, incl. the impossibility results.
- **Federal Reserve SR 11-7** — model-risk-management foundations (adapted for AI in Week 41).

---

## Module 7 — GenAI Economics & ROI

- **Provider pricing pages** (Anthropic/OpenAI/Google) — always check *current* per-token prices; **prompt-caching** docs (a major cost lever).
- **McKinsey — "The economic potential of generative AI" / State of AI reports**; **BCG**, **Bain**, and **Gartner** GenAI value/adoption research.
- **a16z / Sequoia** essays on GenAI unit economics and the enterprise stack.
- **FinOps Foundation** — cost-governance principles (adapt to "AI FinOps," Module 11).
- Insurance-specific: **McKinsey/BCG/Deloitte/EY "AI in insurance"** POVs; **Swiss Re Institute** and **Geneva Association** research.

---

## Module 8 — Synthesis & Publication

- **Minto — *The Pyramid Principle*** (again) and **"The Minto Pyramid" summaries.**
- **HBR — "How to Write a Great Op-Ed" / thought-leadership guides.**
- Study exemplary POVs: **McKinsey QuantumBlack**, **BCG X**, **Bain** insurance-AI articles — for structure and tone, not to copy.
- **Consulting deck craft:** *"Say It With Charts" (Zelazny)*; SlideDocs principles.

---

## Module 9 — Insurance Innovation

- **Doblin — Ten Types of Innovation** (book/framework); **Clayton Christensen — *Competing Against Luck* (JTBD)** and *The Innovator's Dilemma*.
- **Insurtech coverage:** *The Digital Insurer*, *Coverager*, *InsurTech Insights*, *Instech* (parametric/embedded deep-dives).
- Case studies: **Lemonade, Root, Ping An (ecosystem), Descartes/Arbol/FloodFlash (parametric), bolttech/Cover Genius (embedded).**
- **Geneva Association / Swiss Re Institute** — future-of-insurance and new-risk-pool reports (cyber, climate, intangibles).
- **Munich Re / Munich Re's aiSure / Relm / Chaucer** — early **AI-liability / GenAI insurance** products (Week 56).

---

## Module 10 — Data Strategy

- **Zhamak Dehghani — *Data Mesh*** and the original data-mesh articles.
- **DAMA-DMBOK** — data management/governance body of knowledge (reference).
- **Chip Huyen — feature stores / data for ML** (in *Designing ML Systems*).
- **Synthetic data & PETs:** the **Royal Society "Protecting privacy in practice" (PETs)** report; **OpenMined / federated-learning** primers; vendor explainers (Gretel, MOSTLY AI) read critically.
- **ICO — anonymization & data-sharing codes.**

---

## Module 11 — Scaling AI

- **McKinsey — "Scaling AI" / "AI factory" / "Rewired" (the book)**; **BCG — "AI at Scale" / "10-20-70" (algorithm-tech-people)**.
- **Google — MLOps / "MLOps: Continuous delivery and automation pipelines"**; **Microsoft/AWS well-architected ML** guidance.
- **Chip Huyen — *AI Engineering*** (production, platforms, evaluation) — the strongest single technical source for this module.
- **Martin Fowler / ThoughtWorks** — LLMOps and engineering-practice essays.
- **State of AI / enterprise-adoption surveys** (a16z "16 changes," Menlo Ventures, McKinsey State of AI) for the pilot-to-production failure data.

---

## Module 12 — Frontier & Future

- **AI Index Report (Stanford HAI)** — annual, data-rich, sober (the antidote to hype).
- **State of AI Report (Nathan Benaich, annual)** — frontier trends.
- **Epoch AI** — trends in compute/scaling/capabilities (rigorous).
- **Lab research blogs:** Anthropic, OpenAI, Google DeepMind — read *primary* announcements, not takes.
- **Karpathy, Simon Willison's blog, Ethan Mollick ("One Useful Thing")** — high-signal practitioner sensing (Week 74–77).
- **Scenario planning:** Shell scenarios methodology; *"The Art of the Long View" (Schwartz)*.
- Insurance-future: **Swiss Re Institute, Geneva Association, Lloyd's futures/emerging-risk reports.**

---

## Ongoing sensing system (Module 12, Week 77) — curated feeds

- **Weekly (high-signal):** Simon Willison's blog; Ethan Mollick; one lab blog; Import AI / relevant newsletters.
- **Monthly:** an insurance-AI source (Digital Insurer / Coverager / a big-4 POV); a regulatory check (EU AI Act / FCA / EIOPA updates).
- **Quarterly:** AI Index / State of AI deep-reads; refresh your frontier radar and scenarios.
- **Always hands-on:** build with each major new capability — the fastest path to real understanding.

---

## A note on the tools you'll build with

This repo's stack is a great learning environment and is referenced throughout: **Next.js + TypeScript**, **Supabase (Postgres, + `pgvector` for RAG)**, **Anthropic Claude** (Sonnet/Haiku) with strict-JSON/zod outputs, **Ollama** (local, zero-cost testing — UC4), **recharts / framer-motion** (UI), and the **gold-test** harnesses (evaluation discipline). You can do most labs here; use hosted notebooks (Colab/Kaggle) for the classic-ML exercises in Modules 1–2.

← Back to **[Roadmap Home](./README.md)**
