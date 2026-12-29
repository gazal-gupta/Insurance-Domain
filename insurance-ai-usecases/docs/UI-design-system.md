# The workbench UI

Built from a product concept mockup ("Harborline / Lumen Workbench"). This
records what was taken from it, what was deliberately not, and where the pieces
live — so the next screen looks like this one without anyone re-deriving it.

## What the concept gets right, and we keep

A **command rail** carrying the operating mode (underwriting, claims, delegated
authority, portfolio, controls), a **context bar** that keeps workspace and
region visible at all times, and a **cool paper canvas under a deep-navy rail** rather than clinical
grey. Three regions on the page, in the order an underwriter reads them:

1. **What the book looks like** — four metric tiles.
2. **What is queued** — the priority work queue, ranked.
3. **Why the top item is where it is** — the rationale rail.

A single terracotta accent, reserved for the one action the screen wants. Status
carried in low-saturation pastel surfaces, because a screen that shouts on every
row is the opposite of the concept's own stated principle that trust is a
product behaviour rather than a compliance footer.

## What the concept gets wrong for a real product, and we changed

The concept captions its figures *"illustrative workbench metric"*. A caption is
not a control: at two metres, in a boardroom, an illustrative number and a
measured one look identical. Three specific departures:

| Concept | Here | Why |
|---|---|---|
| `73.6%` AI recommendations accepted | Tile reports **not measured**, with the reason | Needs underwriter decisions recorded against recommendations. The capture exists; the decisions do not yet. |
| `87% CONFIDENT` badge on the recommendation | Data quality score and triage band, plus a line saying no model confidence is shown | Nothing in this pipeline produces a **calibrated** confidence. A number that looks calibrated and is not is worse than none — it is the figure a reviewer leans on. |
| `2h 18m` average time to bind | Machine time to quote (measured) *and* manual baseline (labelled `assumption`) as separate tiles | The saving is the difference between a measured number and a number somebody chose. Collapsing them into one figure hides which half is real. |

`MetricTile` **cannot render without a provenance**, one of four: `observed`
(measured from real runs — the only kind that supports a claim), `synthetic`
(measured from the shipped sample pack; demonstrates, proves nothing),
`assumption` (a number somebody chose), `unavailable` (with the reason, never a
plausible zero). `npm run verify:decision-centre` asserts this holds with no
database configured, which is where a tile is most tempted to fill itself.

`StatusPill` has a distinct grey `unknown` tone so **"not established" can never
borrow the visual language of "passed"** — the same rule that makes `NOT_RUN`
outrank `PASS` in compliance.

## Where things live

| | |
|---|---|
| Palette | `app/globals.css`, `--wb-*` block — named by role, not colour. Mirrored into Tailwind as `wb-*`. **No raw hex in a component.** |
| Shell | `components/workbench/shell.tsx` — rail, context bar, canvas |
| Pieces | `components/workbench/primitives.tsx` — `MetricTile`, `StatusPill`, `RationaleBar`, `Panel`, `HumanCheckpoint`, `ProvenanceTag` |
| Screen | `app/(underwriting-workbench)/underwriting/decisions/page.tsx` |
| Data | `app/api/underwriting-workbench/decision-centre/route.ts` — one call, provenance already attached |
| Checks | `scripts/verify-decision-centre.ts` |

The rail shows a count for a mode **only when it was measured**. A badge reading
`7` beside a screen that does not exist yet is the cheapest possible way to lose
a room.

## Building the next screen

1. Wrap it in `WorkbenchShell` with the right `active` mode and breadcrumb.
2. Use `Panel` for every bordered region; do not hand-roll a card.
3. Any number goes in a `MetricTile` with its provenance, or it does not go on
   the screen.
4. Explain a ranking with `RationaleBar` fed from the deterministic engine that
   produced it — the bar shows the component's score and prints its weight,
   because "this scored 80" and "this counts for 20% of the band" are different
   facts and an underwriter challenging a referral needs both.
5. Anything that stops the workbench gets a `HumanCheckpoint`, carrying the
   rule's **full text**. Never a bare rule code.

## Screens on the shell

| Route | Question it answers |
|---|---|
| `/underwriting/decisions` | What needs my judgement today? |
| `/underwriting/runs` | What has been run, and what did it cost? |
| `/underwriting/runs/new` | Run one, and watch each agent's turnaround land |
| `/underwriting/runs/[id]` | What happened on this one transaction? |

The run detail is **four tabs over one payload**, not four pages, because four
people ask four different questions of the same run — the underwriter wants the
position, the auditor wants which step produced it, the CFO wants the cost, and
model governance wants which model saw what. One payload means they cannot drift
apart.

Two things it always renders before anything else, when they apply: that a run
was **computed rather than saved**, and that a dossier is **partial and which
steps did not run**. Both sit above the position, not below it.

## Still to do

- The remaining UC4 pages (`/underwriting`, `/underwriting/stq`, worklist,
  intake, KPI) still use the older `AppHeader`. They work; they have not been
  migrated to the shell yet. Migrate them screen by screen rather than in one
  sweep, so a regression is attributable.
- Claims, Delegated Authority and Portfolio rail entries point at existing pages
  that are not yet on the shell.
- The queue currently ranks Submission-to-Quote runs. `lib/underwriting-workbench/agents/worklist.ts`
  holds a richer, tested ranking over `uw_submissions`; the two want merging.

## The what-if panel

It sits beside the decision, because "what would it take to quote this?" is the
question asked immediately before making one. Three things stay visible, each
of which a result like this makes easy to forget:

- **The assumption sits with the number**, not in a tooltip. The assumption is
  the part somebody has to agree with before the premium means anything.
- **The levers the rating cannot answer for are shown before anyone asks.**
  Deductible, limit and wording are listed under "what this cannot tell you".
- **Nothing was recorded**, said on every answer. A what-if is a calculation,
  not a revised quote.

A scenario that a decline rule blocks says so in the alert tone, and names the
rule, because that refusal comes from the documents rather than from a score.

## The pipeline board

On a live run, the ten steps are drawn **before the first event lands** and
fill in as they report. A board that only grows tells you what has happened; a
board drawn up front tells you what is coming, which is what lets a room follow
a run rather than read it afterwards.

- **Waves come from the catalogue**, not from a list in the component. Steps
  that run at the same time are grouped by `parallelWith`, so a step that gains
  or loses a partner moves on the board without anybody remembering.
- **Nothing is marked running once the run has stopped.** A spinner left behind
  on a finished run is a lie about where the time went.
- **Code and model are on the face of every card**, because "could this step
  have made that up" is the question behind every other question.
- It wraps rather than scrolls sideways. The last wave decides the outcome, and
  a horizontal scroll on a laptop is exactly where it goes to hide.
