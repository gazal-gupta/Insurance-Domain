# UC2 Policy Q&A Workbench — Multi-Line Design Addendum

*Read alongside `CLAUDE.md` (= `UC2_SPEC.md`, to be copied into this folder). This document covers the one thing the base spec leaves flat: making the RAG workbench holistic across lines of business, the same way UC3/UC4 became config-driven engines instead of single-line demos.*

## 1. Where this lives

`InsuranceAI_UseCases/uc2-policy-qa/` — a self-contained Python subfolder inside the shared repo, deliberately **not** following the Next.js `app/lib/components/data` namespacing convention documented in the repo root `README.md`, because UC2 stays on its own local-first stack (Python 3.11 + FastAPI + ChromaDB + Ollama/Claude API) per `UC2_SPEC.md` §1 and the master build system's stack table. This is the one exception to the repo convention, and should be called out in the root `README.md`.

```
uc2-policy-qa/
  CLAUDE.md                        # = UC2_SPEC.md
  DESIGN.md                        # this file
  README.md                        # run instructions (Ollama-only + Anthropic paths)
  requirements.txt
  .env.example
  backend/
    app/
      main.py                      # FastAPI app, health check, CORS
      db.py                        # SQLite schema + connection (UC2_SPEC.md §6)
      ingest.py                    # CLI: python -m app.ingest [--line <id>]
      retrieval.py                 # hybrid BM25 + embedding search
      guardrails.py                # confidence thresholds, advice-language filter, mode/line gating
      telemetry.py                 # per-query logging to SQLite
      api/
        ask.py                     # POST /ask  (qa + compare intents)
        upload.py                  # POST /upload
        batch.py                   # POST /batch
        analytics.py               # GET /analytics
        lines.py                   # GET /lines  (drives frontend line selector)
      lines/
        types.py                   # LineConfig dataclass — the multi-line contract
        registry.py                # LINES dict, get_line(), customer_facing_lines()
        marine_cargo.py
        cyber.py
        professional_indemnity.py
        directors_officers.py
        quota_share_treaty.py
        xl_treaty.py
        property.py
        casualty.py
        energy.py
        specialty_lloyds.py
    data/
      documents/<line_id>/*.txt    # sample wordings, one subfolder per line
      chroma/                      # persistent ChromaDB store (gitignored)
      uc2.db                       # SQLite (gitignored)
  frontend/
    index.html                    # single file, no build step, per spec
```

## 2. The multi-line contract: `LineConfig`

UC3 (`lib/fraud-workbench/lines/`) and UC4 (`lib/underwriting-workbench/lines/`) both prove the same pattern: one pipeline, N product-line configs, adding a line is writing a config file, not touching pipeline code. UC2's RAG pipeline doesn't score or extract, so its `LineConfig` is lighter, but the same idea — retrieval, chunking, guardrails, and demo scenarios are all driven by config, not hardcoded per document.

```python
@dataclass
class LineConfig:
    id: str                                # "quota_share_treaty"
    label: str                             # "Quota Share Reinsurance Treaty"
    short_label: str                       # "Quota Share"
    accent_color: str                      # hex, badge color in doc list / Explain Panel
    category: Literal["primary", "reinsurance_treaty"]
    customer_facing: bool                  # False => never retrievable/visible in Customer mode
    document_dir: str                      # data/documents/<id>/
    glossary: dict[str, str]               # defined term -> definition/synonyms
    demo_questions: list[str]              # single-turn demo prompts
    demo_followups: list[tuple[str, str]]  # multi-turn sequences (spec §10)
    comparison_partners: list[str]         # other line ids this one is typically compared against
```

Registry (`lines/registry.py`) mirrors the TS pattern exactly:

```python
LINES: dict[str, LineConfig] = {
    "marine_cargo": marine_cargo_line,
    "cyber": cyber_line,
    "professional_indemnity": pi_line,
    "directors_officers": do_line,
    "quota_share_treaty": quota_share_line,
    "xl_treaty": xl_treaty_line,
    "property": property_line,
    "casualty": casualty_line,
    "energy": energy_line,
    "specialty_lloyds": specialty_line,
}

def get_line(id: str) -> LineConfig: ...
def customer_facing_lines() -> list[LineConfig]: ...
```

**LOB set** (per your answer): the spec's 6 demo wordings (Marine Cargo, Cyber, PI, D&O, Quota Share Treaty, XL Treaty) plus Property, Casualty, Energy & Power, and Specialty/Lloyd's Syndicate — matching the line set already registered in UC3/UC4, so the practice's LOB story is consistent across all four POCs. Quota Share and XL Treaty are `category="reinsurance_treaty"`, `customer_facing=False`; everything else is `category="primary"`, `customer_facing=True`.

## 3. What changes vs the flat spec

**Ingestion (`ingest.py`)** iterates `LINES` instead of a flat list of six files: for each line, reads `document_dir`, chunks ~500 tokens with overlap, embeds into **one shared persistent ChromaDB collection** (not one collection per line — keeps cross-line comparison simple), tagging each chunk with `{document_name, product_line: line.id, category, version}`. One shared collection + metadata filtering is enough for both same-line and cross-line comparison queries, so there's no need for N collections.

**Retrieval (`retrieval.py`)** — hybrid BM25 + embedding scoring already in the spec; the multi-line addition is that each line's `glossary` feeds the BM25 side: defined terms like "XL", "AGCL", "ROL", "AOA" get boosted when they appear verbatim in the query, which is exactly the demo case the spec's hybrid-search toggle (§2, §5) wants to show off, generalized across all 10 lines instead of hand-tuned for one.

**Mode/line gating (`guardrails.py`)** — a guardrail beyond what the flat spec states in §8: in Customer mode, `customer_facing=False` lines (the two reinsurance treaties) are excluded from retrieval entirely, not just from the UI line-picker. If a customer-mode question resolves to a treaty by name, the answer is the fixed "I don't have enough information in the loaded documents to answer that" — never partial treaty content. This matters once there are 10 lines instead of 6 curated demo docs: nothing stops a real user from asking about a reinsurance instrument in the self-service widget, so the exclusion has to be enforced server-side, not just hidden in the UI.

**Comparison mode** — `comparison_partners` on each `LineConfig` powers the "compare X vs Y" demo buttons generically (e.g. Quota Share ↔ XL Treaty, Marine Cargo ↔ Property for a cross-primary-line demo) instead of the spec's single hardcoded comparison prompt.

**Frontend** — the line selector and demo-scenario buttons in the left panel are populated from `GET /lines` (registry-driven, accent-colored badges per line) instead of six hardcoded buttons; Customer mode calls the same endpoint with a flag so treaty lines never render as selectable.

**Analytics** — add a "most-asked by line" breakdown alongside the spec's top-10 questions (§7), since with 10 lines the "which LOB drives Q&A volume" cut is part of the ROI story.

## 4. Build sequence (delta from `UC2_BUILD_PROMPTS.md`)

- **Phase 0** — same scaffold, rooted at `uc2-policy-qa/` instead of a repo root.
- **Phase 1** — becomes "registry + ingestion": write `lines/types.py`, `lines/registry.py`, and all 10 `LineConfig`s (with realistic wordings — retentions, limits, exclusions, defined terms — for each), then ingest driven by the registry, not a flat file list.
- **Phase 2** — add the customer-mode line-exclusion check before retrieval.
- **Phase 3** — comparison intent uses `comparison_partners` to validate/suggest the two document names, still returns the same structured table.
- **Phase 4** — frontend line selector and demo buttons read `GET /lines`.
- **Phases 5–7** — unchanged from the base build prompts (hybrid toggle, batch QA, analytics), plus the "most-asked by line" analytics cut.
- **Phase 8** — explicitly implement and test the treaty/customer_facing exclusion as its own guardrail check, not folded silently into confidence thresholding.
- **Phase 9** — unchanged (polish, README, dual run paths).

## 4b. Phase 5 finding: hybrid search, verified and a known limitation

Confirmed live (real Ollama embeddings + BM25 + glossary boost, no mocking) that hybrid retrieval
corrects semantic-only's wrong top pick on defined-term queries, e.g. *"What does Side A cover that
Side B does not?"* — semantic-only wrongly ranks `specialty_lloyds` top (0.547); hybrid correctly
promotes `directors_officers` (0.737), the actual right document. Also confirmed on full-sentence
queries mentioning "XL"/"AGCL"/"retention" during Phase 2 testing (0.44 semantic → 0.87 hybrid on
the correct document).

**Known nuance**: with the sample corpus at only ~20 chunks total (2 per document), BM25's raw
term-frequency statistics are noisy on very short queries dominated by stopwords (e.g. *"What does
CGL mean here?"*) — the flat glossary-term boost doesn't always overcome generic word-overlap noise
at this corpus size. This is a corpus-size artifact of the demo dataset, not a defect in the
retrieval logic; a larger real-world corpus (more chunks per document) would give BM25 more stable
statistics. Demo queries should favor full sentences over bare abbreviations for reliable hybrid-win
results.

**Authoring gap caught and fixed**: an earlier version of the line-config glossaries defined several
abbreviations (`AOG`, `QS`, `ROL` on the wrong line, `ELR` instead of `ERP`, `ST&P` instead of `S&P`,
`AOP`/`CGL`/Side A/B/C) that never actually appeared in their own document's text — meaning the
glossary boost could never fire for them. Audited every line's glossary against its document text
and fixed each: corrected typos, moved `ROL` to the line that actually uses it (XL Treaty), dropped
unused terms, and added the missing abbreviations into the wording text itself (e.g. `(AOP)`, `(CGL)`,
`(Side A)`) since the abbreviation genuinely is standard market terminology for that clause.

## 5. Open items before Phase 0

- Confirm the 10-line wording content is enough for a convincing demo (realistic numbers per line) or whether some lines should start as lighter stubs (mirroring UC4's `isFullyWired` flag) and get fleshed out later.
- Decide embedding backend default: Ollama `nomic-embed-text` (already pulled locally per your Ollama setup) vs Anthropic-API-adjacent embeddings — recommend defaulting to Ollama for the free local iteration loop, same as UC1/UC3/UC4 testing preference, with Claude API reserved for output-quality passes.
