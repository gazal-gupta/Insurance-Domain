# Pitfalls — bugs that cost real time across UC1–UC4

Read before writing any matcher, chunker, or audit write.

## Over-broad matching — the recurring bug class

Hit three separate times. Whenever you write a matcher, ask what the *loosest* thing that satisfies it is.

1. **Vendor-only evidence matching.** A mention of "Microsoft 365" pulled every Microsoft CVE in the catalogue.
   → Require vendor **and** product overlap.
2. **Substring keyword matching.** `"build"` matched `"building"` and `"lock"` matched `"blockwork"`, routing
   the fire section into construction. → Word-**prefix** matching, and delete keywords that are prefixes of
   unrelated words (`"build"`, `"sea"`).
3. **Cross-cutting sections tagged everywhere.** A recommendations block names every risk it touches, so
   keyword tagging routed it into all six categories and duplicated findings 4×. → Confine it to one pass.

## Audit rows that can't be joined

Agents run *before* the submission row is inserted, so `submission_id` is null at write time and the trail is
orphaned from its decision. Stamp a `run_id` per pipeline run, thread it through every `runAgent` call, backfill
after insert — **and check every agent got it.** The first fix linked 3 of 4; `agent5_broker_query` was missed.

## Model-chain retry that never advances

`callLlm` was fixed to advance through `GEMINI_MODEL_CHAIN` on 429/503; `callLlmChat` had the identical gap and
took both copilots down when one model's quota ran out. **Grep for every call site, not just the one that
failed.**

## Your own guardrails have a false-positive rate too

Both of these came from running the support check over a real document and reading every flag it raised.

- **Scaffolding leaks into every model-authored field, not just quotes.** `stripChunkScaffolding` cleaned the
  quote; nothing cleaned the *finding*, so the model's own extract marker rode along — "…lacks sprinkler
  coverage (c2)". Cosmetic until the figure check read the `2` in `(c2)` as a number the survey never states
  and flagged five sound findings. Strip scaffolding from every field the model writes, and tell it in the
  prompt not to emit markers into prose.
- **Heuristic vocabulary must come from the domain's own wording, not yours.** A "does this quote indicate a
  defect?" check built from words like *defect*, *expired*, *non-compliant* misses how surveyors actually
  write: "cameras were **inoperative**", "valve found **chained** in the partially closed position",
  "combustible chipboard **rather than** the composite decking specified". Build the list from real documents
  and keep a regression case for every false positive you fix.

## Chunking

- Numbered body lines parsed as headings: `"8.1 The sprinkler certification is overdue and…"` became a section
  heading, shredding the deficiencies section. → Cap numbered headings at 60 chars / 8 words.
- Chunk scaffolding leaked into quotes, so verbatim verification failed on text the model had actually copied
  correctly. → `stripChunkScaffolding` before the model sees it, plus explicit prompt rules against quoting
  metadata.

## Rule misapplication by small models

- A rule for *total* absence of a control fired on *partial* presence (AD-5, partial vs total MFA).
- A rule for unremediated prior losses never checked `prior_losses[].remediated === false` (AD-2, missed).

→ A `sanitize*Rules` code pass that cross-checks each fired rule against the extraction. Don't re-prompt.

## Next.js

- **Route-group collision.** Parenthesized folders don't create URL segments, so two route groups with a root
  `page.tsx` both resolve to `/`. Give each use case a distinct segment.
- `serverComponentsExternalPackages` (Next 14) vs `serverExternalPackages` (Next 15) — 14.2 rejects the new key.
  Needed for `pdf-parse`/`pdfjs-dist` or webpack throws `Object.defineProperty called on non-object`.
- Stream writes after client disconnect crash with `ERR_INVALID_STATE`. Guard enqueue/close with a `closed`
  flag set in `cancel()`.
- Passing `active="workbench"` to the header on every page — four pages highlighted the wrong tab. Pass it
  explicitly per page.

## TypeScript

Spreading a `Set` needs `downlevelIteration` under this tsconfig. Use `Array.from(set)` / `set.forEach()`.

## Python / RAG (UC2)

- ChromaDB's default **L2** space gives unusable near-zero similarity scores. Create the collection with
  `metadata={"hnsw:space": "cosine"}`.
- `rank_bm25`'s IDF goes negative on small per-line corpora, dragging the combined score below zero. Clamp
  `max(0.0, score)` after normalising.
- Ingestion used plain `INSERT`, so re-running after editing a wording duplicated rows. `DELETE ... WHERE
  name=? AND product_line=?` first.
- Glossary terms that never appear in their own document's text (typos, terms filed under the wrong line, real
  abbreviations never written into the wording) silently break the hybrid-search demo. Audit every line's
  glossary against its document text before trusting it.

## Environment

- Supabase free projects **pause when idle** — `getaddrinfo ENOTFOUND` means resume it, not a code bug.
- Corporate proxy cert failures: `NODE_OPTIONS=--use-system-ca` (Node), `truststore.inject_into_ssl()` (Python).
- Terminal codepage mojibake on em-dashes is a *display* artifact. Verify with `ord(char)` before treating
  garbled non-ASCII as data corruption.
- Don't start dev servers from Bash — they orphan and hold the port. Use the harness preview with
  `"autoPort": true`.

## Concurrent sessions on the same repo

Another Claude session editing the same files is a live hazard in this repo.

- `git commit` with no pathspec sweeps up whatever else is staged, **including the other session's staged
  files**. Always commit with an explicit pathspec when the tree has concurrent uncommitted work, and check
  `git status` immediately after.
- Make only **surgical additive** edits to contended files (`page.tsx`, `app-header.tsx`).
- Build new features as **separate pages** rather than extending shared ones.
- Re-read a file immediately before editing it.
