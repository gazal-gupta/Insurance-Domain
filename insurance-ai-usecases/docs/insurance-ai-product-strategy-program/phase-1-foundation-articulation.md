# Phase 1 — Foundation & Articulation

**Weeks 1–2 · Domain 1 (AI/GenAI Technology, target 4/5, current 4/5)**

> Both source plans allocate four weeks to AI foundations. This program allocates two, and reframes them: the objective is **not to learn this material but to prove you can articulate it under pressure**, then write down the one position that makes you different. You built RAG in UC2, five agent pipelines across UC3–UC5, and an eval layer with drift detection. The knowledge is present; the *articulation* is untested.

```mermaid
flowchart LR
    W1["Week 1<br/>Articulation audit"] --> G{"Any concept<br/>you cannot explain<br/>in 3 minutes?"}
    G -->|Yes| F["Fix that hole only.<br/>Do not redo the syllabus."]
    G -->|No| W2
    F --> W2["Week 2<br/>The Deterministic Boundary POV<br/>+ model-selection decision tree"]
    W2 --> OUT["Signature POV, written.<br/>Domain 1 closed."]
    style OUT fill:#efe,stroke:#0a0
```

---

## Week 1 — The articulation audit

**Objective.** Find out what you can actually explain, cold, to a non-technical executive. Fix only what fails.

**Pull from library.** [M1](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-1-ai-ml-dl-genai.md), [M2](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-2-how-llms-work.md), [M4](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-4-rag-vector-databases.md), [M5](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-5-ai-agents-agentic-workflows.md) — **as reference only, consulted after a failed item**, not read front to back.

**The audit.** Set a 3-minute timer. Explain each item aloud, no jargon, as if to a claims director. Score L1–L4 ([the mastery scale](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/progress-tracker.md)). Anything below L3 is a hole.

| Cluster | Items |
|---|---|
| **Classical ML** | AI vs ML vs DL · supervised/unsupervised/reinforcement · classification vs regression vs clustering · features & feature engineering · training vs inference · precision/recall/F1 · model drift · explainability |
| **GenAI** | LLM architecture · transformers · tokens · context windows · embeddings · vector databases · prompt engineering · RAG · fine-tuning · function/tool calling · structured outputs · multimodal · synthetic data |
| **Agentic** | agents vs workflows · planning · tool use · memory · multi-agent systems · human-in-the-loop · orchestration · agent evaluation · guardrails · permissions · observability · agent identity |

**Where your builds already answer the question** — use these as the worked examples, they are far stronger than textbook ones:

| Concept | Your evidence |
|---|---|
| RAG end-to-end | UC2's local-first stack — ingestion, chunking, embeddings, retrieval, grounding, citation |
| Citation & hallucination control | UC4's rule citations parsed from the real guidelines doc; UC5's cell-coordinate citations re-read before display |
| Agent orchestration | UC5's 10-agent pipeline, 6 of them deterministic |
| Evaluation & drift | the eval layer — one runner across UC3/UC4/UC5, prompt versioning, gold sets |
| Human-in-the-loop | UC4's inbound-email queue: nothing auto-processes, ever |

**Consulting artifact.** A one-page "explain it in three minutes" crib sheet for the 12 concepts most likely to come up in an executive room — written in *your* words, with an insurance example each, drawn from the table above.

**Defense drill.** A CIO says: *"My team tells me RAG is obsolete now that context windows are huge — we should just paste the whole policy wording in."* Give three responses with trade-offs. (Cost per inference at scale; retrieval as an auditability and citation mechanism, not just a context-fitting trick; and the fact that grounding failure modes change but do not disappear.)

**Time.** 9.5 hrs.

---

## Week 2 — The Deterministic Boundary, written down

**Objective.** Convert the design principle every one of your five builds independently arrived at into a written, defensible point of view — your signature IP.

**Pull from library.** [`skills/insurance-ai-workbench/SKILL.md`](../../skills/insurance-ai-workbench/SKILL.md) (the packaged method), [Appendix J](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-j-end-to-end-case-studies.md) (the meta-lesson), [Appendix G](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-g-failure-case-library.md) (why others failed).

**The thesis.**

> The question is not *"where can we apply AI?"* It is *"where does the line fall between what the model may propose and what only code may decide?"* Draw it wrong and you build either a toy that cannot go live, or a liability that cannot be defended to a regulator.

**The evidence base — already in this repo.** State each as a decision with a reason, because the reasons are the argument:

| Build | The boundary | The reason |
|---|---|---|
| UC3 Fraud | Entity-link and scenario matching are code | A model must never invent a fraud-ring connection |
| UC4 Underwriting | Evidence retrieval and pricing are code | A model must never invent an evidence ID or a base rate |
| UC5 Bordereaux | 6 of 10 agents deterministic, **including breach detection** | A breach allegation against a coverholder must be reproducible, clause-cited and identical on every re-run |
| UC5 Column mapping | The one genuinely AI-shaped step — and every proposal is run through the target field's own validator before a human confirms it | Confidence never overrides the validator |
| All five | Citations re-read from source before display; consequential actions behind human review | Explainability is a build-time property, not a bolt-on |

**Build.** Write the POV: ~1,200 words, four sections — the claim, the evidence (the table above), why stalled pilots stall (they let a model decide something it could not be held to), and the four questions it answers for a buyer. This is the seed of your first published piece in [Phase 7](./phase-7-consolidation-gtm.md).

**The companion artifact — the model-selection decision tree.** Plan B correctly identifies *"when should an insurer use traditional ML vs GenAI vs an agent?"* as a key interview question. Answer it as a diagram, not a paragraph:

```mermaid
flowchart TD
    S["A step in an insurance process"] --> Q1{"Is the output a<br/>decision, a number,<br/>or a connection?"}
    Q1 -->|Yes| DET["<b>Deterministic code</b><br/>pricing · breach · eligibility ·<br/>entity link · aggregation"]
    Q1 -->|No| Q2{"Is there a labelled<br/>history and a stable<br/>target variable?"}
    Q2 -->|Yes| ML["<b>Classical ML</b><br/>propensity · severity ·<br/>fraud score · churn"]
    Q2 -->|No| Q3{"Is the input unstructured<br/>language or documents?"}
    Q3 -->|No| DET
    Q3 -->|Yes| Q4{"Is the task a single<br/>transform, or a goal<br/>needing multiple steps<br/>and tool calls?"}
    Q4 -->|Single transform| GEN["<b>GenAI call</b><br/>extract · summarise ·<br/>draft · classify"]
    Q4 -->|Multi-step goal| Q5{"Can every step's<br/>failure be detected<br/>and reversed?"}
    Q5 -->|No| GEN2["<b>GenAI + fixed workflow</b><br/>agentic framing is<br/>not yet earned"]
    Q5 -->|Yes| AG["<b>Agent</b><br/>with guardrails,<br/>eval harness and<br/>human gate"]
    style DET fill:#e8f0ff,stroke:#369
    style AG fill:#fee,stroke:#c00
```

The load-bearing node is the last one. **"Agentic" is a claim you earn by being able to detect and reverse failure — not a default architecture.** That single line will separate you from most people pitching agents in 2026.

**Consulting artifact.** The POV (1,200 words) + the decision tree, both in presentable form.

**Defense drill.** A Chief Data Officer says: *"This 'deterministic boundary' just sounds like you don't trust AI. Our competitors are shipping autonomous claims settlement while you're proposing spreadsheets with a chatbot on top."* Three responses, ranked. (Reframe: the boundary is what *permits* autonomy in the reversible zone; the blast-radius and reversibility argument; and the observation that "shipping" and "in production at scale, defended to a regulator" are different claims worth testing.)

**Time.** 9.5 hrs.

---

## Phase 1 exit checklist

- [ ] Every concept in the Week 1 audit scored L3 or above; holes fixed
- [ ] The 3-minute crib sheet exists, in your own words, with insurance examples
- [ ] The Deterministic Boundary POV is written (~1,200 words) and survives the Week 2 drill
- [ ] The model-selection decision tree is presentable and you can defend the "agentic is earned" node
- [ ] Domain 1 closed — you do not return to foundations for the rest of the program

**→ Next: [Phase 2 — AI Product Management & Product Strategy](./phase-2-ai-product-management-strategy.md)**
