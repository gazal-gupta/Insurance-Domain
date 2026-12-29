# Project Memory — The Insurance AI Product & Strategy Learning Guide

*This file auto-loads whenever a session works inside `docs/insurance-ai-learning-guide/`. It exists so a future session can extend the guide without re-deriving its structure, conventions or history. **Keep it updated whenever the guide changes materially.***

---

## What this is

A **64-section, ~316,000-word teaching guide** for one target: **AI Product Manager / AI Product Strategy & Transformation Leader, in insurance.** Built for the repo owner (Gazal Gupta, Principal Consultant, Insurance Analytics at ITC Infotech).

**Current state:** 64 sections · ~316,000 words · 189 Mermaid diagrams · 194 defense drills · 662 exit checkpoints · 168 indexed instruments · 20 graded exercises · 1 generated HTML page.

**These numbers are checked, not remembered.** `python3 check-guide.py` compares this line to `canonical_stats()` in `build-guide-html.py` and fails on a mismatch. **Definitions** — *words*: whitespace tokens containing a letter or digit, fenced code excluded (a plain `split()` counts table pipes and arrows and inflated every earlier published figure by ~20%); *drills*: `### Drill N` headings; *checkpoints*: `- [ ]` items under `## Exit checklist`; *instruments*: rows of the README instrument index; *diagrams*: ```` ```mermaid ```` fences.

**Where to start reading/learning:** [`curriculum.md` §0](./curriculum.md#0-start-here--and-how-to-keep-going) — track choice, day-by-day first five weeks, the log, the phase-closing questions and the re-entry rules. The published page's home links straight to it. **Entry point for reference:** [README.md](./README.md) — carries the build order, three reading paths, the instrument index, the drill index, the change log and the source-discipline warning.

**Branch:** work on `claude/insurance-ai-pm-roadmap-wslp42`, restarted from `main`. PR #5 is merged; open a new PR for further work. The live page links to files on `main`.

---

## The three layers this sits in

| Layer | File | Answers |
|---|---|---|
| **Register** | [`../insurance-ai-master-roadmap.md`](../insurance-ai-master-roadmap.md) | *What is in scope?* — 19 domains, ~400 topics. **Committed verbatim; corrections live in the README's errata table, never in the register** |
| **Teaching** | **This directory** | *What must I understand to do it?* |
| **Execution** | [`../insurance-ai-product-strategy-program/`](../insurance-ai-product-strategy-program/README.md) | *What do I do in week N?* |
| **Reference** | [`../ai-genai-insurance-roadmap/`](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/README.md) | The 39-module library. **Link to it; do not repeat it** |

---

## The through-line — do not break this

> **What may the model propose here, and what may only code decide?**

**Every section runs that one question through its domain.** It is the **Deterministic Boundary**, and it is what makes 64 sections a single argument rather than 64 essays. Its recurrences are deliberate and cross-referenced:

- A system may never determine its own regulatory status (§19)
- A judge may score but only code may gate (§04, §20)
- An agent may choose its path but never its powers (§22, §29)
- A system that decides when its own evaluation ends will end it favourably (§25)
- The agent's autonomy is inversely proportional to its proximity to the payment (§27)
- A model may read a document; it may never certify what it read (§33)
- A conversational agent may explain and may never commit (§34)
- You may assemble evidence; you may never attest to it (§18, §36)
- **You may absorb work; you may never absorb a control (§41)**
- The flywheel may propose a training set; only a validated release may change what decides (§42)
- The pipeline may run every check; only a named human may pass the gate — **automatic rollback, manual roll-forward** (§45)
- A capability may climb to orchestrate the work; **the commit never climbs with it** (§55–57)
- A screen that shows a proposal as a decision has moved the boundary without anyone signing for it; **a fallback may change which model answered, never which model the record says answered** (§58–60)
- **The decision that ends or reduces cover — a total loss, an exclusion, a pre-existing condition, a non-disclosure finding, a stopped annuity, a health denial — is taken by a named person who can quote the evidence; the model may only speed the decisions that say yes** (§61–63)
- **A model may draft a requirement from what people said; only the named owner may agree it, and the boundary rows are decided by risk and the SME, never drafted from a transcript** (§64)

**When adding a section, find its form of this question.** A section without one does not belong in this guide.

---

## The section template (master roadmap §18)

Fourteen parts, fixed order. **Where a part is missing it must be missing on purpose**, and the README records which and why.

1. What it is · 2. How it works (+ **mandatory Mermaid "Visual overview"**) · 3. Why it matters in insurance · 4. Use cases · 5. Worked example with real numbers · 6. Architecture *(omitted for craft domains — 07, 12, 15 — where there is no system to draw)* · 7. **The boundary** · 8. Metrics · 9. Failure modes · 10. Economics · 11. Governance · 12. Consulting lens · 13. **Defense drills** · 14. Further reading

**Plus, in every section:** a **T-shape stopping condition** in the banner (*"deep enough when… Too deep when…"*), an **Exit checklist** graded L1–L4, and a **Source ledger**.

### The four rules
1. **Every claim is measured, sourced, or labelled an assumption.** No exceptions.
2. **Three options, ranked, with trade-offs** — wherever a recommendation appears.
3. **Insurance-specific always.** A generic AI explanation with an insurance sentence appended is not the standard.
4. **Include what breaks.** Failure modes are what establish you have shipped something.

### Defense drills — the exact shape
`### Drill N — the <role>` → a blockquote of the hostile question → a **3-row table**: `| | Response | Trade-off |`, ranked 1–3, with **option 1 marked "Strongest"** and a ⚠️ on any option that is risky or best-not-said-first.

---

## How new sections get justified

**This is the single most important convention. Do not add a section because it feels missing.**

Every section after the sixteenth opens with a **measured gap table** — a `grep` count across the preceding sections proving the gap:

```bash
for t in "term one" "term two"; do
  printf "%-24s %2s\n" "$t" "$(grep -rilF "$t" [0-9]*.md | wc -l)"
done
```

**Examples that produced sections:** `evaluation harness` 0 → §20 · `life insurance` 0 → §21 · `IRDAI` 0 → §26 · `settlement authority` 0 → §27 · `Model Context Protocol` 0 → §29 · `time series` 0 → §35 · `burnout` 0 → §41 · `flywheel` 0 → §42 · `hands-on` 0 → §43 · `FAQ` 0 → §44 · `swimlane` 0 → §45 · `side project` 0 → §43 ex. 11.

⚠️ **Watch for false positives.** `MCP` returned 4 hits that were all **`LMCP`** (London Market Core Platform). `edge` and `graph` match inside `knowledge` and `paragraph`. `travel` matches travel insurance. **Always print the matching files and eyeball them.**

The README's **change log** section records all nineteen waves. **Add a row when you add a section.**

---

## Source discipline — the honest-grading system

**Almost no external claim in this guide is grade A.** It was written in an environment whose egress proxy blocks every consulting-firm, regulator, law-firm and vendor domain. **The one exception is §29.4.3** (the MCP release notes, read at the protocol's own blog through a summarising fetch tool). Every section's ledger grades its claims:

| Grade | Means |
|---|---|
| **✅ verified — repo** | Proven against CI output in this repository. **The strongest evidence here is not external** |
| **B** | Search-surfaced, corroborated across independent sources. **The ceiling for anything outside the repo** |
| **C** | Single secondary source — flagged, not for client use |
| **D** | ⚠️ **Argued positions and illustrative constructions.** Often the most useful content in the section |

**Worked examples are graded D and say so.** The £500m P&C insurer, the £3bn life book, the $1bn health plan, the claims arithmetic, the retention campaign, the deflection model — **all constructed to teach arithmetic, none quotable as market figures.**

**When you add content: grade it honestly, and grade your own best material D if that is what it is.** The guide's credibility rests on this more than on anything else.

---

## File naming and cross-linking

`NN-kebab-slug.md`, zero-padded. **Never renumber an existing section** — cross-links and anchors break. Always append the next number.

**Cross-link liberally.** It is what makes 64 sections feel like one system. Use relative links with explicit anchors: `[§27.2.2](./27-end-to-end-agentic-claims.md#2722-the-autonomy-ladder-for-a-claim)`.

---

## ⚠️ The verification pass — run this before every commit

```bash
cd docs/insurance-ai-learning-guide

# 1. Links and anchors — the strict checker (GitHub slug rules)
python3 /path/to/check.py        # see "The link checker" below

# 2. Mermaid: bare ampersands break rendering — must be &amp;
python3 - <<'PY'
import re, glob
for f in sorted(glob.glob("*.md")):
    inb=False
    for i,l in enumerate(open(f,encoding="utf-8"),1):
        if l.startswith("```mermaid"): inb=True; continue
        if inb and l.startswith("```"): inb=False; continue
        if inb and re.search(r"&(?!amp;|lt;|gt;|quot;|#\d+;|nbsp;)",l): print(f"{f}:{i}")
PY

# 3. Code fences balanced
for f in *.md; do c=$(grep -c '```' "$f"); [ $((c%2)) -ne 0 ] && echo "UNBALANCED: $f"; done

# 4. Regenerate the HTML page (reads checklists out of the markdown)
python3 build-guide-html.py
```

### GitHub anchor slug rules — the ones that actually bite
- Lowercase; **each space becomes its own hyphen** (so `A — B` → `a--b`, two hyphens)
- `&`, `"`, `'`, `.`, `,`, `?`, `(`, `)` are **dropped entirely** (`§4.7.1` → `471`)
- `{#custom-id}` is **not supported** — never use it
- Em-dashes are dropped, so `13.5 AI procurement & vendor strategy` → `#135-ai-procurement--vendor-strategy`

### The link checker
`python3 check-guide.py` (in this directory) is the checker. It resolves every relative link and `#anchor` using GitHub's own slug rules, rejects `{#id}`, balances code fences, rejects a bare `&` inside a guide mermaid block (use `&amp;`), verifies the `→ Next:` footer chain runs `01 → … → 64 → 01`, and fails if the **Current state** line above disagrees with `canonical_stats()`. It also runs three data-driven checks: `build-atlas.py --check` (the use-case atlas is its CSV, rendered), `build-problems.py --check` (the problem-statement matrix likewise, and a `partial` answer must name its residual), and `check_curriculum()` (every section and exercise is scheduled exactly once in `curriculum.md`, and each phase's reading fits its learning budget on both tracks). Exit status is non-zero on any defect. Expect **0 problems across 86 files**. `--stats` also prints the canonical counts. **Run it before every commit.** (It used to live in a session scratchpad and was lost twice when the environment reset.)

---

## `build-guide-html.py` — the generated page

**`guide.html` is generated. Never hand-edit it.**

It reads the section list, subsection headings and **exit checklists straight out of the markdown**, so the progress tracker cannot drift from what it tracks. The only hand-authored part is the `META` dict — short title, group, and a one-line promise per section.

**When you add a section:** add its `META` entry and re-run. The hero counts update themselves.

**Design constraint:** it deliberately mirrors [`../ai-genai-insurance-roadmap/roadmap.html`](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/roadmap.html) — same CSS tokens, same card/tier structure, theme-aware for light/dark/system. **Honour that existing system rather than inventing a new palette.** Since 28 Dec 2026 the page departs from it on type and edges (no uppercase labels, no coloured side bars, nothing under 12px, weight 700 at most), and the embed reader redraws diagrams from the page tokens: the dark `fill:` colours in the markdown are remapped to tints by the `HUE` table in `embed/embed.js`, so a new fill colour needs a row there.

**Home page (29 Dec 2026):** the "one idea" diagram is hand-drawn SVG in the diagram-design style, and the "By process" list hard-codes section numbers; both live in `TEMPLATE`, so update them if those sections move. Rendered diagrams never shrink below 75% of natural size (`embed/embed.js`).

**Published as a Claude Artifact:** `https://claude.ai/artifact/CMfxL9UQztMqeJ1jba38tA` (older form: `https://claude.ai/code/artifact/5bf7682a-48a4-4b2a-9914-f55b05e253b3` — same artifact). Pass it as `url` when publishing from a new session.

### ⚠️ Never publish `guide.html` as-is — build the embedded artifact copy

`guide.html` links each card to `./NN-slug.md`. That is right in a clone and on GitHub, and **wrong in a published artifact**, which is served from claude.ai where those files do not exist (this shipped with dead links for ten versions) — and the source repo is **private**, so even absolute GitHub links 404 for anyone without access. The publishing copy therefore **embeds the sections**:

```bash
pip install markdown-it-py            # only --embed needs it
python3 build-guide-html.py --embed \
  --link-base https://github.com/gazal-gupta/InsuranceAI_UseCases/blob/main/docs/insurance-ai-learning-guide \
  --out "$SCRATCHPAD/insurance-ai-guide-artifact.html"      # ~4.2 MB
```

Keep that file out of the repo and publish **it** with `url=`. What `--embed` does: renders all 64 sections plus the README **and six companion documents** (`COMPANIONS` in `build-guide-html.py`: the curriculum, asset index, problem-statement matrix, POV outlines, gap plan and requirements template pack — reachable as `#r/curriculum`, `#r/assets`, `#r/problems`, `#r/povs`, `#r/plan`, `#r/templates`, outside the 01→64 chain) to HTML (heading ids are GitHub's own slugs prefixed `h-`, so every anchor the checker validates resolves inside the page), adds a reader (`#r/NN/anchor` routing, contents rail that highlights the heading in view, a reading-progress bar, previous/next, section picker, `[` / `]` to change section and `/` to search, a light/dark/auto theme switch in the top bar), loads Mermaid 10.9.3 from `cdn.jsdelivr.net/npm` on first use (the diagram source is shown if it cannot load), wires the exit checklists into the same tracker as the cards, and adds full-text search. The reader's CSS, JS and markup are in `embed/`; edit them there. `--link-base` is still needed — it points the ~170 links to files that are *not* embedded (the master roadmap, programme documents, the 39-module library) at the repository, marked `↗`; those open only for people with repository access.

**Verified in a headless Chromium** (not in the live artifact runtime, which cannot be tested from here): home and reader render; all 189 diagrams render without a parse error (state and sequence diagrams included); ~3,950 in-page links across the 69 embedded documents resolve to a rendered heading; reader checkpoint counts equal the tracker's for all 64 sections; ticks in the reader appear on the cards; search opens the right heading; no horizontal scroll at 390 px; and the whole page works inside `<iframe sandbox="allow-scripts">` (opaque origin: no localStorage, `pushState` may throw — the test serves the page from a routed URL, because passing the 4 MB page as `srcdoc` crashes the renderer) with the CDN both reachable and blocked. Routing calls the handler directly and treats history as best-effort, which is why the sandbox case works.

**Run it with `verify-artifact.js`** (in this directory; usage in its header). It needs Playwright, a Chromium and a local copy of Mermaid 10.9.3 (`npm pack mermaid@10.9.3`). Like the checker, it was lost twice from a session scratchpad before it was committed.

**The page declares `utf-8` and a mobile viewport** (it shipped without both until 28 Dec 2026: opened as a file it showed `Â·` for `·`, and phones scaled it down from desktop width). **Limits that remain:** the `↗` links; the Mermaid CDN dependency; **the URLs name a branch** — re-point `--link-base` at `main` once PR #5 merges; progress is per-browser (`localStorage`, memory-only when blocked).

---

## Housekeeping checklist — whenever you add or change a section

1. Write the section to the template (**Visual overview diagram is mandatory**).
2. Add the **measured gap table** at the top, with real grep counts.
3. Add its row to **README §Build order**, and a wave row to **README §How this grew**.
4. Update README counts: sections · words · diagrams · drills · instruments · checkpoints.
5. Add its instruments to the **instrument index** and its drills to the **drill index** (and fix the "N further drills" line).
6. **Fix the navigation footers** — the chain must run `01 → … → NN → 01` unbroken. Script it; do not hand-edit 41 files.
7. Add the `META` entry and re-run `build-guide-html.py` (regenerates `guide.html`; rebuild the embedded artifact copy too).
8. **Run `python3 check-guide.py`** and update the **Current state** line it compares against.
9. Commit with a structured body (see `git log` for tone), push to `claude/insurance-ai-pm-roadmap-wslp42`, and **open or update the PR**.
10. Consider re-syncing the standalone repo (below) and rebuilding the Word export.
11. If the section list changed, re-check `curriculum.md` (the checker will say which section is unscheduled) and the knowledge-base crosswalk in `asset-index.md`.

### Data-driven pieces — edit the data, not the page

| Data | Generated | Builder | What its rules stop |
|---|---|---|---|
| `use-cases.csv` (17 columns) | the tables between the `atlas:` markers in §52 | `build-atlas.py` | An un-evidenced maturity grade; a pattern chain naming no catalogue pattern; a `taught_in` pointing at a section that does not exist |
| `problem-statements.csv` (20 columns) | `problem-statements.md` (whole file) | `build-problems.py` | A `partial` answer with no named residual; an evidence name the guide does not hold; a first option not marked *Strongest* |
| the phase table in `curriculum.md` | — (hand-written, machine-read) | `check_curriculum()` in `check-guide.py` | A section scheduled twice or never; an exercise unscheduled; weeks that do not sum to 78 / 28; a reading load over budget |

**Admission rule for new atlas rows and new problem statements:** a row is added on evidence (a case, a build, a client request). The matrix's `answered`/`residual` columns are the guide's **next gap table** — a residual is closed by a measured gap and a section, never speculatively.

### Reference data in the repository — the sanctions list (changed 3 Oct 2026)

UC5 screens insured names against the **UK Sanctions List** (`lib/bordereaux-workbench/screening/uksl.ts`, fetched by `scripts/fetch-uk-sanctions-list.ts`, `npm run fetch:sanctions`). The OFSI Consolidated List it used to read is reported (grade B) as no longer updated since 28 Jan 2026. The loader applies **two tests**: *freshness* (measured from the fetch, default 30 days, `SANCTIONS_MAX_AGE_DAYS`) and *source of record* (the fetch record must name the authority's URL and the CSV must carry the UK Sanctions List columns). The guide teaches this in §53.8 and §54.7 as the general rule that **a freshness check cannot detect a retired list**. **Unverified:** the live CSV's layout was taken from search-surfaced descriptions (gov.uk is blocked in the authoring environment); if CI's live-list gate fails on a parse/format error, fix the column names in `uksl.ts`, do not loosen the tests.

---

## Downstream artifacts that go stale

| Artifact | Where | Status discipline |
|---|---|---|
| **`guide.html`** | Here | Regenerate every time. Cheap |
| **Word export** | [`../exports/`](../exports/README.md) | ⚠️ **Currently several revisions behind** — no §27 onward. Rebuild needs Mermaid PNG rendering first; see that directory's README. **LibreOffice cannot open docx-js output in this environment, so verification is structural only** |
| **Standalone repo** | `gazal-gupta/AI_Product_Manager_Guide` | A **snapshot, not a mirror.** Re-sync copies this directory + the program + the register, then rewrites ~215 outbound links to absolute URLs against `InsuranceAI_UseCases`. **Currently in sync at 45 sections.** The re-sync procedure is below |
| **PR #5 description** | GitHub | Drifts every time sections are added. **Update it in the same push** |

### Re-syncing the standalone repo

It is a **copy-and-rewrite**, not a merge — never try to reconcile the two histories. `sync-snapshot.py` does all of it (it used to be a scratchpad script and was lost twice):

```bash
git clone --depth 1 https://github.com/gazal-gupta/AI_Product_Manager_Guide $SNAP     # or update an existing clone
python3 sync-snapshot.py $SNAP        # replaces the guide, programme and roadmap wholesale; rewrites ~214 links;
                                      # re-applies the CLAUDE.md banner; updates the numbers in the snapshot's root README
python3 $SNAP/insurance-ai-learning-guide/check-guide.py     # must print 0 problems
# review `git -C $SNAP diff --stat`, commit, push to main
```

Links to files the snapshot does not contain (the 39-module library, other specs) become absolute URLs on the source repo's `main`. **`BRANCH_ONLY` in the script** points one file at the branch it still lives on; delete that entry once the stacked branch merges.

**Two things the script deliberately leaves alone:** the snapshot's root `README.md` beyond its quoted numbers (it is its own file — update the "what is in the guide" table by hand if sections are added), and `exports/`.

---

## Design decisions worth knowing before extending

- **Depth is rationed on purpose.** The README's depth-tiering table (Full / Compressed / Entry / Link-only) is what makes the guide finishable. Its own predicted failure mode is that it **gets read rather than run**.
- **Every section states where it stops.** The twenty *"too deep when…"* conditions are the T-shape. **They are calibrated to "can decide and defend", not "can build"** — deliberately, and the README records this under *"What is deliberately not here"*.
- **§16 is now a routing layer.** §16.1, §16.3 and §16.6 were compressed because the 39-module library held the depth. That depth now lives in §28, §22, §24, §29, §35, §37, §38, §19, §26 and §36 — so those subsections are **index tables pointing there**. Do not re-expand them into duplicates.
- **The register is committed verbatim.** Five defects were found in it; they live in the README's errata table. **Do not silently fix the register.**
- **Worked examples are shared across sections on purpose.** The £500m insurer appears in §01, §27 and elsewhere so the numbers connect. **Reuse them rather than inventing new ones.**
- **§41 is the only section about the reader.** It carries a **non-clinical disclaimer in three places** — banner, ledger, footer. **Do not remove them, and do not let the section drift toward advice.**

---

## What is NOT here, deliberately

Recorded so a future session does not "helpfully" add it:

- **Build-level depth** — writing the eval harness, tuning retrievers, choosing loss functions, configuring VPCs, writing validation reports (§36.2 explains why you must not write that last one).
- **Generic product craft** — design systems, mobile, user research, accessibility as a discipline.
- **Engineering literacy below the specification layer** — SQL, webhooks, vector index types. §29 covers the tool *contract*, which is the product-management layer of the same question.
- **Anything clinical.** §41's five-stage curve is a practical checklist with **no diagnostic validity**, and says so.

**Do not start any of these speculatively — wait for the user to ask**, consistent with the guide's own philosophy of not over-building.
