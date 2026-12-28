# Module 25 — Insurance GenAI Solution Architecture & Build Playbook

**Part VI · Applied Consulting Playbooks · Field reference (the technical spec for every PoC)**

> **Once discovery ([Module 23](./module-23-discovery-playbook.md)) says "build," this is the playbook that turns a validated use case into a working PoC.** Every insurance GenAI application — regardless of use case — shares the same six-layer structure, the same 12-week build arc, and the same data prerequisites. Fill in each layer for your specific use case *before writing any code*; this document *is* the technical specification. It operationalizes the architecture concepts from [Module 4 (RAG)](./module-4-rag-vector-databases.md), [Module 5 (agents)](./module-5-ai-agents-agentic-workflows.md), and [Module 11 (platform)](./module-11-scaling-ai-platforms-llmops.md) into a repeatable insurance build kit.
>
> *Adapted and expanded from the ITC Infotech "GenAI Business Case Builder — Modules B & C."*
>
> **The rule:** the leading cause of PoC delay is not model quality — it's **data readiness**. Assess data before you architect (Module C below), and never skip the gold test set.

---

## Visual overview — the six-layer insurance GenAI architecture

```mermaid
flowchart TD
    L1["1 · Interface<br/>widget / portal / chat / API"] --> L2["2 · Orchestrator (the LLM)<br/>reads input, decides, generates"]
    L2 --> L3["3 · Retrieval (RAG)<br/>find + inject relevant knowledge"]
    L2 --> L4["4 · Tools / APIs<br/>act + fetch live data"]
    L2 --> L5["5 · Guardrails<br/>PII, citations, refusal, confidence"]
    L3 --> L6["6 · Telemetry<br/>monitoring, logging, cost, performance"]
    L4 --> L6
    L5 --> L6
```

*Every layer maps to a failure mode if skipped. Design all six before coding.*

---

## Playbook goal

Master the reusable insurance GenAI build kit: the six-layer reference architecture, the 12-week PoC-to-production build sequence, the model-selection-by-insurance-task matrix, and the source-data templates (data requirements, readiness scorecard, gold test set) that determine whether a PoC succeeds or stalls.

---

## B1 — The six-layer architecture (fill this in before coding)

| # | Layer | What it does | Key design questions | Failure if skipped |
|---|---|---|---|---|
| 1 | **Interface** | How users interact: embedded widget, portal, chat, API | Who are the users? Existing system or new UI? Mobile/desktop? | Users don't adopt; tool sits unused |
| 2 | **Orchestrator** | The LLM: reads input, decides what to retrieve/call, generates | Which model? System-prompt strategy? Tool-calling schema? | No control over behaviour; hallucinations |
| 3 | **Retrieval (RAG)** | Finds relevant knowledge, injects it into context | Chunking? Vector DB? Metadata tagging? Hybrid search? | Model uses training data, not *your* documents |
| 4 | **Tools / APIs** | External systems the model can call to act or fetch live data | Which systems? Read-only vs read-write? Mock vs live for PoC? | Model can't act; limited to text |
| 5 | **Guardrails** | Safety + quality controls on every input/output | PII redaction? Citation requirement? Refusal rules? Confidence threshold? | Hallucinations, PII leaks, regulatory exposure |
| 6 | **Telemetry** | Monitoring, logging, cost, performance | What metrics? Who reviews? What triggers an alert? | No evidence of value; can't prove ROI; audit gap |

**Integration note:** this app-level pattern *sits on top of* the enterprise platform reference architecture in [Module 11](./module-11-scaling-ai-platforms-llmops.md) — layers 3/5/6 here are the per-app expression of the platform's shared retrieval, guardrail, and observability services. Reuse platform services; don't rebuild them per app. This repo's UC1/UC3/UC4 already embody all six layers (UI panels, agent pipeline, rules/evidence data, guardrails, and `audit_log` telemetry).

---

## B2 — Solution build steps: 12-week PoC to production

Steps 1–4 = foundation; 5–8 = build; 9–12 = validate + launch.

| Step | Activity | Deliverable | Week |
|---|---|---|---|
| 1 | Define the GenAI **job spec**: Input → Output → Constraints → Human action | 1-page job specification | 1 |
| 2 | Assemble the **knowledge base**: collect, clean, chunk, metadata-tag source docs | Indexed doc library in vector DB | 1–2 |
| 3 | Design the **system prompt**: grounding rules, citation requirements, refusal conditions, output schema | System prompt v1 + JSON schema | 2 |
| 4 | Define **tool/function interfaces**: name, description, params per external call | Tool definition library | 2 |
| 5 | Build **extraction + validation**: structured-output parser + retry logic + PII redaction | Validated extraction pipeline | 3–4 |
| 6 | Build **RAG retrieval**: semantic + hybrid search, metadata filters, citation generation | RAG pipeline with citations | 3–4 |
| 7 | Integrate **guardrails**: confidence scoring, refusal rules, human-in-loop gates, audit logging | Guardrail layer + audit schema | 5–6 |
| 8 | Build **UI**: role-based views, evidence panel, savings ticker, approval buttons | Working UI prototype | 5–6 |
| 9 | Build **gold test set**: 50–200 human-validated cases across difficulty levels | Gold test set + eval harness | 7 |
| 10 | Run **shadow evaluation**: accuracy, grounding rate, latency, hallucination rate | Evaluation report v1 | 8 |
| 11 | **Bias testing** (if applicable): output distributions across demographic proxies | Bias test report; pass/fail | 8–9 |
| 12 | **Supervised pilot**: live with 5–10 users; measure business KPIs; collect feedback | Pilot dashboard; go/no-go | 10–12 |

*This build arc dovetails with the discovery roadmap ([Module 23](./module-23-discovery-playbook.md) Step 12) and the phased implementation roadmap ([Module 27](./module-27-risk-compliance-deployment-governance.md)).*

---

## B3 — Model selection framework (by insurance task)

Selecting the wrong model tier is the most common cost-management failure. Assign the correct tier to *each component* (this is the concrete, insurance-task version of [Module 2 W12](./module-2-how-llms-work.md) model selection + [Module 7](./module-7-genai-economics-roi.md) cost tiering).

| Insurance task | Complexity | Latency req. | Recommended tier | Rationale |
|---|---|---|---|---|
| Structured field extraction (standard forms) | Low | <2 s | Mid-tier (Haiku / GPT-4o-mini class) | JSON extraction only; no complex reasoning |
| Policy-wording Q&A with clause citation | High | <5 s | Frontier (Sonnet / GPT-4o class) | Multi-hop reasoning + citation over 100+ pages |
| FNOL narrative severity classification | Medium | <3 s | Mid-tier + few-shot | Classification + rationale; training data helps |
| Survey-report risk-factor extraction | High | <8 s | Frontier + vision | Unstructured 80-page PDFs; mixed content |
| Cyber threat-intelligence synthesis | Very High | <10 s | Frontier | Daily-changing knowledge; complex reasoning |
| Real-time embedded offer personalisation | Low | <200 ms | Small / fine-tuned | Latency-critical; pre-compute where possible |
| Fraud narrative-inconsistency detection | High | <5 s | Frontier | Subtle patterns; legal implications |
| Settlement-letter drafting | Medium | <6 s | Mid-to-frontier | Tone + compliance + completeness |
| Batch bordereaux anomaly detection | Low | Async (hrs) | Mid-tier via **batch API** | Pattern matching; batch pricing ~50% saving |

---

## C1 — Data requirements by use case (collect before any PoC)

Incomplete data-readiness assessment is the leading cause of PoC delays. Each row maps to an architecture layer. (Deepens [Module 10](./module-10-data-strategy-foundations.md) with a per-use-case checklist.)

| Data category | Required for | Format | Quality check | Risk if missing |
|---|---|---|---|---|
| Policy wordings + endorsements | Policy Q&A, coverage RAG, claims coverage check | PDF, text-searchable, tagged by version+product | <2% OCR error; all versions current; endorsements linked to base clauses | Model uses training data, not actual wording → hallucinated coverage |
| UW guidelines + appetite | UW workbench, appetite copilot | PDF/Word, tagged by line/class/limit | Single version of truth; no outdated parallel copies | Inconsistent appetite; document contradictions |
| Historical submission docs | Submission extractor, gold set | PDF (slips, emails, proposals); ≥200 examples | Representative of all broker formats; includes edge cases | Extractor fails on unfamiliar formats |
| Survey reports | Survey analyser | PDF 30–80 pp; scanned + digital | Covers top-10 surveyors; handwritten scans | Fails on non-standard formats; OCR needed |
| Historical FNOL records | Claims triage, reserve estimator, gold set | Structured export + unstructured notes | ≥1,000 labelled; severity gold standard by expert adjuster | Classifier trained on biased sample |
| Claims outcomes (settled) | Reserve estimator, fraud, performance | Structured, linked to FNOL, reserve timeline | ≥3 yrs history; complete outcomes; no survivorship bias | Inaccurate benchmarks; biased fraud model |
| Historical fraud outcomes | Fraud copilot | SIU confirmed + cleared, linked to FNOL | ≥500 confirmed + 500 legitimate; balanced | Model flags correlates of *investigation*, not fraud |
| Partner trigger-event data | Embedded trigger engine | API stream/batch; customer ID + trigger + context | Consent flags; GDPR-compliant; ≥3 mo | Can't personalise or check consent |
| Broker/customer comms logs | Policy Q&A, claims bot, sentiment | Email, transcripts, chat; anonymised | PII-redacted; transcription >85% word accuracy | Poor real-world query coverage |

---

## C2 — Data readiness scorecard (run at the start of every engagement)

**A total score below 60% means data-prep work is required before GenAI development can begin — budget 4–6 weeks for remediation.** Score each dimension 1–5, multiply by weight.

| Data dimension | Assessment question | Weight |
|---|---|---|
| **Availability** | Is all required data accessible and not locked in legacy systems? | 20% |
| **Completeness** | Are required fields populated at >95%? | 15% |
| **Quality / accuracy** | Sufficient for model use (<5% error on key fields)? | 20% |
| **Currency** | Current? (wordings <12 mo; claims <3 yr) | 15% |
| **Volume** | Large enough? (gold set >100 examples) | 15% |
| **Labelling** | For supervised cases: expert labels available? | 10% |
| **Privacy compliance** | PII handling compliant; GDPR basis documented? | 5% |

**Total readiness = Σ(score × weight) ÷ 5 × 100%.** Below 60% → remediate first (a defensible, credibility-building "not yet" — [Module 10](./module-10-data-strategy-foundations.md), [Module 23](./module-23-discovery-playbook.md) Step 7).

---

## C3 — Ground-truth / gold test set template

**Every GenAI application needs a gold test set before *any* performance claim.** (This is the evaluation backbone from [Module 2 W12](./module-2-how-llms-work.md), [Module 3 W16](./module-3-prompt-engineering.md), [Module 4 W25](./module-4-rag-vector-databases.md) — here as a fillable schema.) Minimum fields per test case:

| Field | Description | Required | Example |
|---|---|---|---|
| `test_id` | Unique identifier | Yes | QA-047 |
| `use_case` | Which application | Yes | Policy Q&A Bot — Home |
| `input` | Exact query/doc fed to the model | Yes | "Is accidental damage to my laptop covered?" |
| `correct_answer` | Expert-validated answer (structured) | Yes | `{covered:false, clause:'12.4.b', reason:'Customer property excluded'}` |
| `source_document` | Doc ID + version for the gold standard | Yes | Home Wording v4.1, Clause 12.4 |
| `category` | coverage / exclusion / endorsement / edge / adversarial | Yes | exclusion-test |
| `difficulty` | easy / medium / hard / adversarial | Yes | hard |
| `expert_annotator` | Domain expert who validated it | Yes | UW-Senior-042 |
| `date_validated` | When confirmed | Yes | 2024-11-14 |
| `notes` | Nuance, ambiguity, common error pattern | No | "Agents mistake this for EL/PL cover" |

**Sizing rule** (from [Module 24 C6](./module-24-hypothesis-experiment-design.md)): min 50 for any accuracy claim; 100 to publish; **200 for regulatory-grade evidence.** Always include the hardest and adversarial cases — they break systems in production.

---

## Worked example — mapping UC4 (Underwriting Workbench) onto the six layers

| Layer | UC4 realization |
|---|---|
| 1 Interface | The underwriting workbench UI (`app/(underwriting-workbench)/`), evidence panels, compare view |
| 2 Orchestrator | Config-driven agent pipeline (`lib/underwriting-workbench/agents/{run,pipeline,pricing}.ts`) — Claude/Ollama per `UC4_LLM_PROVIDER` |
| 3 Retrieval | Line-specific evidence corpus + matcher (CISA KEV for cyber, CAT/hazard for property) — *deterministic, not LLM* |
| 4 Tools/APIs | Base-rate tables, deterministic pricing engine (code, never a model) |
| 5 Guardrails | Zod schemas, "never invent an evidence ID or base rate," human sign-off on decisions |
| 6 Telemetry | Per-agent audit records, gold-test harness (`npm run gold-test:uw`) |

*Note how the high-stakes layers (pricing, evidence match) are deterministic code — the architecture exploits GenAI for extraction/reasoning and fences it off from arithmetic/decisions ([Module 1 W6](./module-1-ai-ml-dl-genai.md), [Module 5](./module-5-ai-agents-agentic-workflows.md)).*

---

## Practice drill

Pick a use case from [Module 23](./module-23-discovery-playbook.md)'s scope map. (1) Fill the six-layer table; (2) write the 1-page job spec (Input→Output→Constraints→Human action); (3) assign a model tier to each component using B3; (4) complete the data-readiness scorecard and state whether you'd proceed or remediate; (5) design 10 gold-test-set rows including 2 adversarial cases.

## Defense drill

*"The model gets 94% extraction accuracy in the demo — ship it."* Explain why demo accuracy ≠ production readiness (gold-set representativeness, data readiness score, guardrails/telemetry, the business-metric vs proxy-metric gap from [Module 24 C6](./module-24-hypothesis-experiment-design.md)), and give three things you'd verify before shipping.

---

## Module 25 exit checklist

- [ ] I can specify all six architecture layers for any insurance GenAI app before coding. **(L3/L4)**
- [ ] I can run the 12-week build arc from job spec to supervised pilot. **(L3)**
- [ ] I can assign the right model tier to each component by insurance task. **(L4)**
- [ ] I can run a data-readiness scorecard and defend "remediate first." **(L4)**
- [ ] I can design a gold test set sized and stratified for a credible performance claim. **(L4)**

→ Next: **[Module 26 — Business Case & Value Engineering Playbook](./module-26-business-case-value-engineering.md)**
