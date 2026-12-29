# Agent design — contract, schemas, verification, guardrails

## The agent runner

One function wraps every LLM call. It owns:

- **Schema enforcement** — zod, passed to the provider natively (Ollama `format`, Gemini `responseJsonSchema`),
  then re-validated on the response. A model that can't produce the schema fails loudly.
- **Retry across the model chain** — advance `modelIndex` through `GEMINI_MODEL_CHAIN` on 429/503.
  Write this once and route *every* variant through it (`callLlm`, `callLlmChat`, `callLlmVision`).
- **Timing, token count, provider** captured per call.
- **One audit row per call**, with `run_id`.

Deterministic agents make no model call and write no audit row. List them explicitly on the audit page
with where their output is stored, so a reader isn't left wondering whether a step was skipped.

## Reference pipeline (UC4, 8 agents)

Execution order matters — the decision is made *in code, mid-pipeline*, and later agents consume it.

| # | Agent | Kind |
|---|---|---|
| 1 | Submission extraction — facts, risk factors present/absent/unknown, prior losses, missing info, confidence | LLM |
| 2 | Evidence retrieval — match against a real corpus (CVE/KEV, CAT zones) | **code** |
| 3 | Risk scoring per dimension, with reasons | LLM |
| — | **Appetite decision** — auto-decline rules, mandatory-control failures, composite thresholds | **code** |
| 4 | Pricing — base rate table × loadings | **code** |
| 6 | Straight-through-quote eligibility — 9 criteria, each failure recording the causing fact | **code** |
| 7 | Referral routing — target/priority in code, briefing prose by LLM | **hybrid** |
| 5 | Broker query drafting | LLM |
| 8 | Feedback loop — statistics in code, calibration interpretation by LLM | **hybrid** |

The decision itself, in code:

```ts
if (adRules.length > 0 || agent3.triggered_mc_failures.length >= 2) return "Decline";
if (composite >= 80) return "Accept";
if (composite >= 40) return "Refer";
return "Decline";
```

Analogues in other use cases: UC1 nine-agent claims triage with FSMA advice-language and vulnerable-customer
screeners; UC3 fraud with entity-link analysis, a seeded gold set and **bias testing**; UC2 RAG with
per-mode confidence thresholds.

## Extraction schema shape

Generic enough to reuse across lines:

```
applicant_name, industry, key_facts[],
risk_factors_present[], risk_factors_absent[], risk_factors_unknown[],
prior_losses[{ description, amount, remediated }],
missing_info[], extraction_confidence
```

The three-way present/absent/**unknown** split matters. Collapsing "unknown" into "absent" makes the engine
decline risks for controls the broker simply didn't mention.

## Citation verification — two guardrails, not one

These answer different questions and you need both. The first is where most implementations stop, and it leaves
the more dangerous failure wide open.

### 1. Is the citation real?

1. The model returns a `chunk_id` **and a verbatim quote**.
2. Code checks the quote against that chunk: exact containment, or a consecutive in-order word run of at least
   `max(6, 60% of quote length)`.
3. Fails → the finding is **blocked**, not shown with a warning.
4. Page numbers, document names and chunk IDs come from your own metadata. The model never supplies a location.

Same shape for rule citations: check every rule ID the model mentions against the parsed guidelines and flag
invented ones.

### 2. Does that real quote actually say the claim?

A quote copied perfectly from the source, attached to a claim the quote does not make, passes guardrail 1
completely. *"Sprinkler certificate dated 2019"* is real text; *"the certification has lapsed and the system is
unreliable"* adds a lapse, a consequence and a severity the surveyor never wrote. The reader sees supporting
text under the finding and moves on. Reference: `lib/underwriting-workbench/survey/verify-support.ts`,
`uc2-policy-qa/backend/app/verify_support.py`.

**Code layer** — reproducible, free, runs always. These only *flag*; a heuristic that blocks a valid finding
is the same class of error it exists to catch:

- **Severity escalation** — a claim graded "deficiency" whose quote contains no defect/expiry/required-action
  wording.
- **Ungrounded figures** — numbers, years, periods or limits in the claim that appear nowhere in the cited
  section. Catches the derived quantity ("inspected 6 years ago" from "inspected some years ago").
- **Polarity flip** — the claim asserts absence of a term the quote mentions without negation, or the reverse.
- For policy Q&A specifically: **dropped conditions** — the passage carries an exception/proviso and the answer
  carries no qualification at all. This is the single highest-value check for RAG over wordings.

**Isolated judge** — one batched call given *only* the (claim, quote) pairs. No document, no headings, no
category, no question. Stripping the context is the point: during extraction the model can justify a claim
from surrounding text, and here it has nothing to justify it with. Verdicts: supported / partial / not_supported.

**Combining them**, and the outcomes:

| Signal | Outcome |
|---|---|
| judge not_supported **and** code flagged something | **blocked** — invention |
| judge not_supported, code found nothing wrong | **weak** — likely a *mis-citation*: right section, wrong sentence |
| judge partial, or code flags only | **weak** — shown with the specific reason attached |
| judge could not run | **weak**, never blocked, marked "not re-checked" |

That second row matters, and it is not a nicety. **Withholding requires corroboration**: the judge is a model
and models are wrong. On `llama3.2:3b` this check rejected a faithful policy answer with the reason `adds "a"`.
If an uncorroborated verdict could suppress an answer, the guardrail becomes a new way to be wrong. The two
layers also see different things — the judge sees only the quote, the code sees the whole section — so their
disagreement is itself a signal.

Never let a guardrail that failed to run delete evidence; degrade to a caveat.

**The judge needs a capable model.** It is one short call per item and it is doing the most nuanced work in the
pipeline. Point it at Gemini/Anthropic even when answers are generated locally — a weak judge is worse than no
judge, because its verdicts look identical to a good one's. Parse its output defensively: small models emit
reason strings with unescaped quotes that break `json.loads` on the whole object, so read the verdict field
directly and treat the reason as best-effort prose.

**Where the block lands can be audience-dependent.** UC2 withholds anything less than fully supported from a
policyholder but shows it to an agent with the concern attached — same reasoning as its split confidence
thresholds. An agent can weigh a caveat; a customer reading "covered, but the wording is conditional" remembers
the first word.

**Downstream, carry the verdict with the finding.** A weak finding must not drive a score below the midpoint,
trigger a rule, or lead a referral briefing. Pass `support` into the prompt and filter on it in code.

### 3. Prose the model drafts for a person

Commentary, file notes and wording answers are not findings, so they carry no quote — but they still need
guarding, and two cheap code checks catch most of what goes wrong. Reference:
`lib/claim-workbench/nts/assessment.ts`, `wording.ts`.

- **Figure guard.** Collect every figure of four or more digits (with `m`/`million`/`k` units resolved) from the
  source documents and the computed results. Any figure in the drafted prose outside that set → withhold the
  prose and say how many figures failed. A model asked to "summarise the quantum" will happily produce a
  plausible reserve nobody computed.
- **Outcome guard.** A regex for language that states the decision the human owns — "cover is declined", "the
  claim will be paid", "insurers should repudiate". Withhold and point at the computed checks instead. The
  prompt asks it not to; the regex is what makes that true.
- **Held to the context it was given.** For retrieval answers, every citation must name a clause that was
  actually retrieved, and its quote must be inside that clause. Retrieval stays in code and the clauses are
  always shown, so a withheld answer still leaves the person with the evidence.
- **A quote with no named source is not "found elsewhere".** If the schema lets the model omit the document, a
  quote found anywhere in the pack is simply verified; labelling it a mis-citation tells the reader something
  false.

## Marking data that isn't real signal

Any table whose rows are later *counted* — feedback decisions, gold cases, backtest results — needs a `source`
column from day one, defaulting to the real value and constrained by a check. Seeded rows are inserted to
exercise the code, and once they are in the table nothing distinguishes them.

The failure is not that test data exists; it is that a metric computed from it reads exactly as authoritative
as the real thing. A precision figure with a Wilson interval beside it looks like a measurement. An override
rate looks like calibration signal. A bias suite that passes looks like a fairness clearance. None of those
claims are available from authored data.

So: compute statistics over real rows only, report the excluded count on screen, and **gate expensive or
consequential analysis on a real-data threshold** before spending a token. State the basis on every stored
result, not just in the UI, so it survives export.

## Document analyser (survey / report / wording)

The pattern that made UC4's survey analyser work, and generalises to any long structured document:

1. **Chunk on topic boundaries** (headings), not fixed windows. Cap what counts as a numbered heading —
   `MAX_CHARS = 60`, `MAX_WORDS = 8` — or numbered body lines get parsed as section headings and shred the
   section.
2. **Tag chunks to categories by keyword**, using **word-prefix** matching, never substring.
3. **Confine cross-cutting sections.** A "recommendations" block names every risk it touches, so tagging routes
   it into every category and duplicates findings. Confine it to one pass.
4. **One grounded extraction pass per category**, over only that category's chunks.
5. **Strip chunk scaffolding** before the model sees the text, and forbid quoting metadata in the prompt —
   otherwise quotes come back containing your own `[chunk 4, p.3]` markers.
6. Scanned documents route through a vision model first.

Verified on a real 6-page report: 10 sections → 29 findings, 0 blocked, all page-cited.

Feed the findings into the main pipeline as **first-hand evidence weighted above broker narrative**. That is
where the value shows: a broker said "sprinkler system installed"; the survey showed its certification had
lapsed 4 years earlier; protection_systems dropped to 40.

## Sanitising rule application

Small models misapply rules. Rather than trusting or re-prompting, cross-check in code — a `sanitizeAdRules`
step that re-reads the extraction and drops rules the facts don't support:

- A rule for *total* absence of a control must not fire on *partial* presence.
- A rule for unremediated prior losses must actually check `prior_losses[].remediated === false`.

## Gold set and bias testing

Keep a seeded gold set of cases with expected outcomes and a script that runs the pipeline against it
(`scripts/verify-*.ts`, `scripts/seed-*-gold-set.ts`). For any use case touching individuals (fraud, claims),
add bias testing across protected characteristics — UC3 has `lib/fraud-workbench/bias-testing.ts`.

Wire these into CI. In the reference repo they are still run by hand.
