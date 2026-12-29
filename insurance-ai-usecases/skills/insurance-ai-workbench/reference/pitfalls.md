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

## Spreadsheets with no table in them

Header detection is the right reader for a sheet of records and the **wrong** one
for a summary sheet. A summary is a column of labels beside a column of values;
scoring picks whichever row looks most like a header and discards everything
above and below it, taking the declared totals with it. In UC4's sample pack the
entire Summary sheet reduced to one row, `["Currency", "USD"]`.

Read those as a raw grid (`sheet_to_json` with `header: 1`), match labels
positionally, and take the first numeric cell to the right, then below. Keep it
separate from the table reader rather than trying to make one reader do both.

## Composing an address

A schedule that lists `100 Main St` in one column and the town, state and country
in the next three leaves every downstream consumer with a street and no place.
Compose them at parse time. Then note that a length check does not test an
address: `"TX, USA"` is seven characters and locates nothing, and that row is the
one that reaches a catastrophe model as a guess at the state centroid. Require a
street number or several place components.

## Tests that assert on a file's absence

A reference corpus that is fetched rather than committed — a sanctions list, a
vulnerability feed, a rate table — is *absent* locally and *present* in CI,
because CI fetches it. A test that reproduces "corpus unavailable" by simply not
providing one therefore passes locally and fails in CI, and the failure looks
like a code regression when the code was right the whole time.

Inject the **source**, not the value: `loadRegister?: () => List` rather than
`list?: List`. A test can then hand in a loader that throws `Unavailable` or
`Stale` and get the same answer everywhere. This also buys the case you actually
care about — a corpus present but out of date — which no amount of deleting
files can simulate.

The same shape applies to the corpus *being* there: matching logic gated behind
a 17MB uncommitted file is only ever exercised where that file happens to exist,
which is not where most people run the suite.

## Substring matches in your own tests

`"concentrated".includes("rated")` is true. A test filtering insights by
`statement.includes("rated")` swept up a concentration finding and failed a
guardrail assertion that the code was actually satisfying. Anchor test filters on
a distinctive phrase, and read a failing assertion twice before "fixing" working
code.

## Classifying a document by a mention of another

A first notification of loss said "the loss adjuster's preliminary report … is attached", and a content
classifier looking for "loss adjuster" + "preliminary report" filed the notification *as* the report. Every
check keyed on the notification then failed (no date notified, "missing" FNOL). Classify on **headings and
labelled fields**, not on phrases the text merely mentions — the same over-broad-matching class as above, one
level up.

## A term that applies to one location

A policy condition about equipment in one building was tested on a loss at a different site and reported
"not evidenced", generating a request to the insured for a certificate that proved nothing. Give terms an
explicit scope (`appliesToLocation`) and a status of **not applicable**, and exclude that status everywhere
"outstanding" is computed.

## A model call with no timeout

A Gemini call neither answered nor errored for over a minute and the run sat on a spinner. Retry-on-503 does not
help a call that never returns. Race each attempt against a timer (and pass an abort signal so the request is
not left open), cap the total budget across the model chain, and treat a timeout like an unreachable provider:
the run degrades to the deterministic result and says which step did not run.

## Sample data dated in the future

Synthetic packs dated next year made every "days open" negative against today. Compute ageing as of a stated
date; when every case is in the future, default to shortly after the latest one **and say so on screen**.

## Module-level config read at import

A store that reads its directory from an env var when the module loads ignores an env var a test sets later,
because ES imports are hoisted. Set the variable first and `await import()` the modules that use it.

## Environment

- Supabase free projects **pause when idle** — `getaddrinfo ENOTFOUND` means resume it, not a code bug.
- Corporate proxy cert failures: `NODE_OPTIONS=--use-system-ca` (Node), `truststore.inject_into_ssl()` (Python).
- Terminal codepage mojibake on em-dashes is a *display* artifact. Verify with `ord(char)` before treating
  garbled non-ASCII as data corruption.
- Don't start dev servers from Bash — they orphan and hold the port. Use the harness preview with
  `"autoPort": true`.
- Bash heredocs (`cat <<'EOF'`, `python - <<'PY'`) fail with "unexpected EOF" when the content contains an
  apostrophe. Write patch scripts and file content with the editor tool instead.

## Concurrent sessions on the same repo

Another Claude session editing the same files is a live hazard in this repo.

- `git commit` with no pathspec sweeps up whatever else is staged, **including the other session's staged
  files**. Always commit with an explicit pathspec when the tree has concurrent uncommitted work, and check
  `git status` immediately after.
- Make only **surgical additive** edits to contended files (`page.tsx`, `app-header.tsx`).
- Build new features as **separate pages** rather than extending shared ones.
- Re-read a file immediately before editing it.

## Degradation that only covers the failure you imagined

The Submission-to-Quote pipeline caught `ProviderUnreachableError` and re-threw
everything else, so the documented "runs without a model" behaviour held for a
model that was **not running** and for nothing else. A missing key, an exhausted
free tier, a 429 that outlived its retries and a 503 all aborted the run — and
because a run streams NDJSON, the caller saw the connection tear with no reason
attached. The parsing, validation, exposure, loss and triage that had already
succeeded were discarded with it.

- **Catch the outcome, not the cause.** "No usable answer from the model" is one
  condition. Enumerating the ways a provider can fail guarantees you miss one.
- **Every long block that calls a model needs the guard, not just the first
  one.** The appetite block had none, so a free tier with enough quota for the
  extraction call and not for the eight scoring calls after it lost the run at
  step nine.
- Degrading is only safe because the reason is recorded and the artefact says
  it is partial. Those are the same change, not two.

## A test suite cannot reach a model that answers badly

Every check passed while three real defects sat in the model path, because they
all need a provider that is **reachable and unhelpful** — slow, rate-limited,
serving a retired model id. A suite that runs with no model configured proves
the no-model path and nothing else. Simulate a provider that answers with 404,
429 and a five-minute pause.

## Hosted model ids are not stable

A retired id answers **404**, not a deprecation warning, and a default pinned in
code keeps naming it. Treat the model id as configuration with a shelf life:
override it from the environment, and make the 404 say the id has been retired
and where to find a current one, or it reads as a bug in your own code.

## A client timeout looks exactly like a failed run

Node's `fetch` abandons a response body after five minutes of silence
(`UND_ERR_BODY_TIMEOUT`), and a local model on a laptop CPU passes that on a
single call — one measured run spent 300,846ms on extraction. The run was fine;
the client watching it had stopped, and reported `TypeError: terminated`.

- The real reason is on `err.cause`, which nothing prints by default. Unwrap it.
- The timeout is not configurable on `fetch` without the `undici` package. Where
  that is not a dependency, `node:http` has no timeout by default.
- For a deliberate, watched operation, waiting as long as the work takes is the
  correct behaviour.

## Two readers, one error string

The pipeline recorded the provider's message verbatim — right for an audit
trail — and the screens printed it, so a dossier told an underwriter
`Groq 404: {"error":{"message":"The model … does not exist"}}`. Translate for
the screen only, and hold two rules while doing it:

- **Never pass an unrecognised message through.** It is the one least likely to
  mean anything to a reader.
- **Never let a message drift toward the reassuring.** A step that did not run
  must not read as one that ran and found nothing.

## A setting that matches nothing, silently

`UC4_LLM_PROVIDER=grok` (for `groq`) resolved to the local model and said
nothing, so the run was merely slow and the setting looked honoured. A fallback
for an unparseable value is right; doing it silently is not. Report what was
ignored — and report, never correct: guessing what somebody meant is how the
wrong model ends up serving a submission.

## Numbering a record that has more than one run

A reference allocated per *run* breaks any screen that compares two runs of one
submission — they become unrelated records. Allocate per submission. And take
the next number from the **highest existing reference, not a row count**: a
deleted run must not hand its number to a different insured, because the
deleted row may still be cited in an email or a file note.

## Fabricated records under a real company's name

A demo pack carries invented loss histories, sanctions outcomes and prices. Put
a real company's name on it and you have produced a false record about that
business — in a workbench built to look authoritative enough to be believed, and
in screenshots that leave the room. Invented, realistic names cost nothing and
carry none of it.

## Getting the code onto someone else's machine

Guidance that ends in "download the ZIP, extract it, copy these three files"
fails on the second update — wrong folder, half-copied change, a fix tested
against a stale server. It cost several debugging cycles here, all of them
looking like product bugs.

Fix the distribution, not the instructions: a clone updates with one command.
Where a prerequisite is missing, installing it is the fast path, not the
detour.
