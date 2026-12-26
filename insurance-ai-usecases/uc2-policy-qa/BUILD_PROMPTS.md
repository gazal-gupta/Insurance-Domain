# UC2 Policy Q&A — Claude Code Build Prompt Sequence
*Paste one phase at a time. `CLAUDE.md` (= UC2_SPEC.md) must already be in the repo root.*

---

### Phase 0 — Project scaffold
```
Set up a Python 3.11 project in this repo: a /backend folder with FastAPI,
chromadb, python-dotenv, anthropic, and (optionally) ollama client library;
a /frontend folder with a single index.html using Tailwind via CDN as in
the original design. Create a virtualenv setup script, requirements.txt,
and a .env.example with ANTHROPIC_API_KEY and an EMBEDDING_MODE flag
(ollama | anthropic). Set up /backend/app/main.py with a health check
endpoint and CORS enabled for the frontend. Commit as "Phase 0: scaffold."
```

### Phase 1 — Document ingestion & ChromaDB
```
Build /backend/app/ingest.py: given a folder of .txt policy wordings
(recreate the six sample documents from CLAUDE.md section 10 — Marine
Cargo MRC, Cyber, PI, D&O, Quota Share Treaty, XL treaty — with realistic
40-80 line content each, including specific numbers like retentions,
limits, and exclusions so retrieval has real material to find), chunk each
into ~500-token overlapping chunks, tag each chunk with document name and
product line metadata, and embed them into a persistent ChromaDB
collection. Also implement the SQLite schema from CLAUDE.md section 6 in
/backend/app/db.py. Provide a CLI command `python -m app.ingest` that
processes /backend/data/documents/*.txt on demand.
```

### Phase 2 — Core RAG endpoint
```
Build POST /backend/app/api/ask in FastAPI: accepts
{question, conversation_id, mode}. If conversation_id has prior messages,
first call Claude to rewrite the question into a standalone query using
chat history (per CLAUDE.md section 5). Classify intent as 'qa' or
'compare'. For 'qa': retrieve top-6 chunks via hybrid BM25+embedding
search, apply the confidence threshold from CLAUDE.md section 8 (stricter
in customer mode), build the system prompt requiring citation-only
answers, call Claude, and log everything to the messages table (retrieved
chunks, passages used, confidence, guardrail flags, latency). Return the
full Explain Panel payload plus the answer.
```

### Phase 3 — Comparison mode
```
Implement the 'compare' intent branch in the /ask endpoint per CLAUDE.md
section 5: detect the two document names mentioned, retrieve separately
against each, and prompt Claude to return a structured JSON table of
{dimension, doc_a_answer, doc_b_answer, difference}, each field citing its
source chunk. Return this as a distinct response type the frontend can
render as a table instead of a chat bubble.
```

### Phase 4 — Frontend conversation UI
```
Rebuild frontend/index.html as a conversation thread instead of single
Q&A: chat bubbles for user/assistant, a mode toggle (Agent/Customer) in
the header, the existing left panel for question input + demo scenario
buttons, and a document upload button that POSTs to a new /backend/app/api/
upload endpoint (accepts a .txt or .pdf, extracts text if PDF, chunks and
embeds it into ChromaDB, inserts a documents row). Keep the existing
Explain Panel design (retrieved passages, passages used vs excluded,
prompt sent, guardrail status, sources, timing) per message, collapsible.
When intent is 'compare', render the side-by-side table instead.
```

### Phase 5 — Hybrid search toggle
```
Add a toggle in the frontend for "semantic only" vs "hybrid (semantic +
keyword)" retrieval. Wire it through to the /ask endpoint as a query
parameter, implement BM25 keyword scoring alongside the embedding
similarity in the retrieval function, and combine scores with a simple
weighted sum. Show both score components in the Explain Panel so a demo
can visibly show hybrid winning on a query containing an exact clause
number or defined term like "XL" that pure-semantic search under-ranks.
```

### Phase 6 — Batch QA runner
```
Add POST /backend/app/api/batch endpoint: accepts a CSV upload of
questions, runs each through the same /ask logic (qa mode only), stores
results in batch_qa_runs/batch_qa_results, and returns a downloadable CSV
of question/answer/citation/confidence. Add a frontend screen (new tab)
with a CSV upload, a progress indicator, and a results table.
```

### Phase 7 — Analytics dashboard
```
Add GET /backend/app/api/analytics returning: top 10 most-asked questions
(grouped/counted from messages), most-cited documents, average confidence
over time (daily buckets), and escalation rate (% of messages where
confidence fell below threshold). Build a frontend analytics tab using
Chart.js (via CDN, consistent with the no-build-step frontend philosophy)
to visualize these four metrics.
```

### Phase 8 — Guardrails
```
Implement the guardrail differences between Agent and Customer mode from
CLAUDE.md section 8: raise the confidence threshold in customer mode,
add a regex/keyword check that strips or blocks advice-adjacent phrasing
before the answer is returned to the frontend in customer mode, and ensure
any answer with zero passages above threshold returns the fixed
"I don't have enough information..." response rather than a generated
guess. Surface guardrail_triggered clearly in the Explain Panel.
```

### Phase 9 — Polish & run instructions
```
Polish the frontend to match the design tokens in
00_MASTER_BUILD_SYSTEM.md (navy header, slate-blue UC2 accent), add a
loading state while retrieval/generation runs, and add a README.md with
exact steps to: create the venv, install requirements, run `python -m
app.ingest` once, start the backend with uvicorn, and open frontend/
index.html directly in a browser (or serve it via a simple static server
if CORS requires it). Include both the Ollama-only fully-offline run path
and the Anthropic-API run path as two clearly separated instruction
blocks.
```
