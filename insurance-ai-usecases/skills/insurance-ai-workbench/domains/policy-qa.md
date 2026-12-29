# Policy wording Q&A — RAG over wordings

Reference builds: UC2, `uc2-policy-qa/` (Python 3.11, FastAPI, ChromaDB; local-first because "no data leaves the
laptop" is the pitch), and the in-process clause lookup in `lib/claim-workbench/nts/wording.ts` for use inside
another workbench.

## The split

| Code | Model |
|---|---|
| Retrieval: hybrid BM25 + embedding, or clause-number matching for a single wording | Write a short answer over the retrieved passages |
| Grounding: every citation located independently by verbatim matching | |
| Confidence threshold and escalation | |
| Customer-facing filtering (e.g. reinsurance treaties never shown to customers), enforced at retrieval | |
| Advice-language guard | |

## Patterns that belong to this domain

- **Retrieval stays in code and the passages are always shown.** A withheld answer must still leave the person
  with the clauses.
- **Citations are located by you, not reported by the model.** Small models cite the wrong passage even when the
  answer quotes the right one; ground by verbatim window matching against what was retrieved.
- **Hold the answer to its context**: every cited clause must be one that was retrieved and every quote must be
  inside it; otherwise withhold.
- **Dropped conditions** are the highest-value check: the passage carries an exception or proviso and the answer
  carries no qualification. "Covers X, except Y" read as "covers X".
- **Audience-dependent thresholds**: stricter for policyholders than for agents (UC2: 0.80 customer, 0.72 agent);
  an agent can weigh a caveat, a customer remembers the first word.
- **Advice-language boundary**: flag first-person recommendation framing ("I recommend", "you should"), not the
  imperative conditions a wording legitimately contains ("you must notify within 14 days").
- **Never state the decision the person owns**: an answer that says this claim is or is not covered is withheld
  inside a claims workbench.
- **Config per line** with a glossary — and audit every glossary term against its own document's text; terms
  that never appear there silently break hybrid search.

## Mechanics

ChromaDB collections must use cosine space; clamp BM25 scores at zero on small corpora; re-ingestion deletes
before inserting; always pass your own query embeddings (the default embedder downloads a model and fails
behind a proxy). `llama3.2:3b` handles single facts but drops halves of two-part clauses — demo on a capable
model.
