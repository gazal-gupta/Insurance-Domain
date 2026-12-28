# UC2 Policy Q&A Workbench

Local-first RAG workbench over multi-line insurance policy wordings. See
[`CLAUDE.md`](CLAUDE.md) for the full spec and [`DESIGN.md`](DESIGN.md) for
the multi-line architecture (10 lines of business, config-driven).

## Status

All 9 build phases complete and verified against real infrastructure (no
mocking): registry-driven ingestion across 10 lines of business, hybrid
BM25+embedding retrieval, multi-turn conversation, cross-line comparison
mode, document upload, batch QA, an analytics dashboard, and the full
guardrail set (citation requirement, confidence threshold + escalation,
refusal-over-guessing, advice-language boundary, reinsurance-treaty
exclusion in Customer mode). See [`DESIGN.md`](DESIGN.md) for the
architecture and [`BUILD_PROMPTS.md`](BUILD_PROMPTS.md) for the phase-by-
phase build log.

## Setup

```bash
bash setup_venv.sh          # creates .venv, installs requirements, copies .env.example -> .env
```

Edit `.env` to choose providers (defaults to fully local: Ollama for both
embeddings and answers, zero API cost) — see **Run paths** below.

## One-time: ingest the sample wordings

```bash
source .venv/Scripts/activate        # Windows Git Bash
# source .venv/bin/activate          # macOS/Linux
cd backend
python -m app.ingest                 # embeds all 10 lines' sample wordings into ChromaDB
# python -m app.ingest --line cyber  # or just one line
```

Re-run this any time a wording file under `backend/data/documents/` changes
— it's idempotent (re-ingesting a line replaces its old chunks/SQLite row
rather than duplicating them).

## Run

```bash
source .venv/Scripts/activate        # Windows Git Bash
# source .venv/bin/activate          # macOS/Linux
uvicorn app.main:app --reload --app-dir backend --port 8000
```

Then open `frontend/index.html` directly in a browser, or serve it with
`python -m http.server 5500 --directory frontend` if your browser blocks
the `fetch` calls from a `file://` origin (recommended — this is what was
used for verification throughout the build).

Health check: `curl http://localhost:8000/health` → `{"status": "ok"}`.

## Run paths

- **Local testing** (default): `EMBEDDING_MODE=ollama`, `LLM_PROVIDER=ollama`
  — fully offline, zero cost, use for iterating on prompts/retrieval logic.
  Requires Ollama running locally with `llama3.2:3b` and `nomic-embed-text`
  pulled (`ollama pull llama3.2:3b`, `ollama pull nomic-embed-text`).
  `llama3.1:8b` also works but is much slower on modest hardware
  (mostly-CPU inference observed at up to ~4 min per short answer vs.
  ~15-100s for `llama3.2:3b`) — prefer the 3b model unless you specifically
  need it.
- **Demo**: `LLM_PROVIDER=gemini` with `GEMINI_API_KEY` set — same free-tier
  Gemini account already used for UC1/UC4 in this repo works here (embeddings
  stay on Ollama; only answer generation moves to Gemini). Meaningfully
  faster than local Ollama in testing (~15-20s vs. 15-100s+ per answer) and
  demonstrably better at multi-clause conditional reasoning. Falls through a
  model chain (`gemini-3.5-flash` → `gemini-3-flash-preview` →
  `gemini-3.1-flash-lite` → `gemini-flash-lite-latest`) on 429/503 errors,
  same pattern as `lib/gemini.ts` — each model caps at ~20 requests/day on
  the free tier, so don't run a large batch against it repeatedly in one day.
  **Windows/corporate-network note**: if you see `CERTIFICATE_VERIFY_FAILED`
  calling Gemini, it's a corporate proxy CA not in certifi's bundle — already
  patched in `main.py` via `truststore.inject_into_ssl()` (Python equivalent
  of the Node `NODE_OPTIONS=--use-system-ca` fix used elsewhere in this repo).
- **Quality-critical passes**: `LLM_PROVIDER=anthropic` with
  `ANTHROPIC_API_KEY` set — highest quality, paid, still keeps
  documents/embeddings local.

Switching providers is just one `.env` line (`LLM_PROVIDER=ollama|gemini|anthropic`)
— no other config or restart-order dependency.

## What's in the UI

Three tabs in the header, alongside the Agent/Customer mode toggle:

- **Workbench** — the main conversation view. Left panel: hybrid-search
  toggle, registry-driven line chips and demo-question buttons (auto-filtered
  by mode — reinsurance treaties never appear in Customer mode), a demo
  comparison button, and document upload. Center: chat thread with a
  collapsible Explain Panel per message (intent, standalone query, latency,
  guardrail status, sources, and a used/excluded passage table with
  embed/BM25/combined scores). Comparison-intent answers render as a
  structured table instead of a chat bubble.
- **Batch QA** — upload a CSV with a `question` column, results render as a
  table with per-row citation and confidence, downloadable as CSV.
- **Analytics** — total queries, escalation rate, latest-day average
  confidence, and four charts: top 10 most-asked questions, most-cited
  documents, query volume by line of business, and confidence trend over
  time.

## Known limitations (real findings from live testing, not guesses)

- Small local models (`llama3.2:3b`) reliably extract single facts and apply
  simple exclusions correctly, but can fail to synthesize two-part
  conditional clauses ("covers X, except Y") — verified on a real PI
  subcontractor-liability question where the local model dropped the
  coverage grant half of the clause. Gemini/Claude handled the same
  question correctly. See `DESIGN.md` for the full write-up.
- BM25 on this sample corpus's small size (~20 chunks) gets noisy on bare
  abbreviation queries dominated by stopwords — prefer full-sentence demo
  questions over bare acronyms for reliable hybrid-search-wins-on-defined-terms
  demos.
- Local model self-reported citation indices are unreliable — citations are
  independently grounded (verbatim-quote matching against retrieved
  passages) rather than trusted from the model's own "Sources: [n]" output.
