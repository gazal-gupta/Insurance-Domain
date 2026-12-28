# UC2: Policy Q&A Workbench — v2 Specification
*Save this file as `CLAUDE.md` in your repo root. Read `00_MASTER_BUILD_SYSTEM.md` first for shared conventions — this file only covers what's specific to UC2. Unlike UC1/UC3/UC4, this use case stays on its local-first stack: Python + FastAPI + ChromaDB + Ollama/Claude API.*

---

## 1. One-line pitch
A fully-local, privacy-safe RAG workbench over complex commercial and specialty insurance wordings — now conversational, cross-document, user-extensible, and instrumented with usage analytics — with an Explain Panel that shows the exact retrieved passage behind every answer.

## 2. What's new vs the original playbook
- **Multi-turn conversation** — follow-up questions use prior turns as retrieval context, not just the latest message
- **Cross-policy comparison mode** — "compare coverage between X and Y" retrieves from both documents and returns a structured comparison table
- **User document upload** — drop in a new PDF, it's chunked/embedded into ChromaDB immediately and becomes queryable
- **Agent mode vs Customer mode toggle** — different guardrail strictness and disclaimer requirements per FCA Consumer Duty
- **Batch QA testing** — upload a CSV of questions, get a filled answer sheet with citations (for compliance QA / regression testing of the RAG pipeline itself)
- **Analytics dashboard** — most-asked questions, most-cited documents, average confidence, escalation rate
- **Hybrid search toggle** — keyword (BM25) + semantic, shown side by side so you can demonstrate why hybrid beats pure-semantic on defined terms like "XL" or specific clause numbers

## 3. Users & job spec
- **Primary users**: underwriters, brokers, claims handlers, and — in Customer mode — policyholders via a constrained self-service widget
- **Job spec**: Input = natural-language question (+ optional document upload) → Output = grounded answer with citation to the exact clause → Constraint = never answer from model memory, only from retrieved text; refuse or escalate below confidence threshold → Human action = handler reviews low-confidence or advice-adjacent answers before relaying to a customer

## 4. Architecture (six-layer mapping, per Business Case Builder Module B1)
1. **Interface**: static HTML/Tailwind frontend, mode toggle (Agent/Customer), chat-style conversation view
2. **Orchestrator**: FastAPI backend, Claude API (or Ollama/llama3 for zero-cost local mode) — decides intent (single-doc Q&A vs comparison vs batch), builds the prompt
3. **Retrieval (RAG)**: ChromaDB, documents chunked ~500 tokens with overlap, metadata-tagged by document name/product line/version; hybrid BM25 + embedding retrieval, top-k=6, confidence threshold 0.72
4. **Tools/APIs**: none required for PoC (read-only RAG); document upload endpoint is the one write path
5. **Guardrails**: citation requirement, confidence threshold + escalation, FSMA advice-language check (stricter in Customer mode), PII redaction on any uploaded document containing personal data
6. **Telemetry**: every query logged (question, intent, retrieved chunks + scores, passages used, confidence, latency) to a local SQLite table for the analytics dashboard

## 5. Conversation & comparison logic
- **Multi-turn**: on each new user message, first run a lightweight "contextualize" call that rewrites the question using chat history into a standalone query (e.g. "what about the XL layer instead?" → "What is the retention on the XL reinsurance treaty?"), then retrieve using the standalone query.
- **Comparison intent detection**: if the orchestrator classifies intent as `compare`, extract the two (or more) document names mentioned, retrieve top-k separately for each against the same underlying question, and prompt the model to return a structured `{dimension, doc_a_answer, doc_b_answer, difference}[]` table, each cell citation-backed.

## 6. Data model (SQLite, local — keeps the "no cloud required" pitch intact)

```sql
CREATE TABLE documents (
  id INTEGER PRIMARY KEY, name TEXT, product_line TEXT, version TEXT,
  uploaded_at TEXT, chunk_count INTEGER
);

CREATE TABLE conversations (
  id INTEGER PRIMARY KEY, mode TEXT, -- 'agent' or 'customer'
  created_at TEXT
);

CREATE TABLE messages (
  id INTEGER PRIMARY KEY, conversation_id INTEGER, role TEXT, content TEXT,
  standalone_query TEXT, intent TEXT, retrieved_chunks_json TEXT,
  passages_used_json TEXT, confidence REAL, guardrail_triggered INTEGER,
  latency_ms INTEGER, created_at TEXT
);

CREATE TABLE batch_qa_runs (
  id INTEGER PRIMARY KEY, filename TEXT, run_at TEXT
);
CREATE TABLE batch_qa_results (
  id INTEGER PRIMARY KEY, run_id INTEGER, question TEXT, answer TEXT,
  citation TEXT, confidence REAL
);
```

## 7. UI screens
1. **Workbench** (existing 3-column layout, extended): left panel = question box + mode toggle (Agent/Customer) + document upload + hybrid-search toggle + demo scenario buttons; centre = conversation thread (chat bubbles, not single Q&A); right = Explain Panel per message (intent, retrieved passages with scores, passages used vs excluded, exact prompt sent, guardrail status, sources, timing).
2. **Comparison view** — triggered automatically when intent=compare; renders as a side-by-side table instead of a chat bubble.
3. **Batch QA runner** — upload CSV, progress bar, results table with per-row confidence and citation, downloadable as CSV.
4. **Analytics dashboard** — top 10 questions asked, top cited documents, average confidence trend, escalation rate, query volume over time.

## 8. Guardrails specific to UC2
- Customer mode: stricter confidence threshold (e.g. 0.8 vs 0.72 in Agent mode), and any advice-adjacent phrasing ("you should", "I recommend") is stripped/blocked before display, replaced with "Please contact your broker/adviser for advice on this."
- Every answer must show at least one citation; if retrieval returns nothing above threshold, the answer must be "I don't have enough information in the loaded documents to answer that" — never a best-guess.

## 9. Tech stack
Python 3.11, FastAPI, ChromaDB (local persistent client), sentence-transformers or Ollama embeddings for local mode, Anthropic Claude API as the faster/higher-quality alternative, SQLite for telemetry, single-file HTML/Tailwind/vanilla-JS frontend (kept as one file per your original design — this is a deliberate "no build step" simplicity feature, don't over-engineer it into a SPA framework unless you want to).

## 10. Demo scenarios to keep
Reuse your six existing wordings (Marine Cargo MRC, Cyber, PI, D&O, Quota Share Treaty, XL treaty) and add two new demo prompts: one multi-turn follow-up sequence, one comparison query ("compare the retention terms between the Quota Share and XL treaties").
