# Section 54 — One Product, End to End: Reinsurance Placement-to-Recovery

**The reinsurance integration section · Fifty-fourth in the [build order](./README.md#build-order) · One cedant's product, from the exposure data to the money collected, with dates, signers and the arithmetic that decides whether it pays**

> **[Section 27](./27-end-to-end-agentic-claims.md) runs claims through every discipline in the guide, and [Section 50](./50-specialty-submission-to-quote-end-to-end.md) does the same for underwriting. Reinsurance has the same problem in a third form: [§53](./53-reinsurance-and-ai.md) teaches the contract, the market and the use cases, and nothing yet shows one of them built from the first meeting to the first dispute.**
>
> **The T-shape stopping condition:** deep enough that you can **stand up a reinsurance recoveries-and-placement programme from this section alone — name the stages, the artifacts, the signers, the arithmetic, the calendar constraint and the kill criteria — without looking anything up.** Too deep when you are drafting treaty wording, structuring a programme, or tuning the extraction of a single clause.

**The measured gap this closes.** Against the fifty-three sections before it:

| Term | Files that contain it, before this section |
|---|---:|
| A worked **layer recovery** and **reinstatement premium** | **0** (the first is in §53.2.3, written alongside this section) |
| `hours clause` · `event definition` as a reinsurance term | **0** |
| `notice` as a reinsurance obligation · `late notice` | **0** |
| `renewal calendar` · `1 January` as a reinsurance date | 0 |
| A worked case for a **cedant's** reinsurance function | **none** (the only reinsurance cases were delegated-authority bordereaux, §50.6) |
| A worked economic case where the deciding number is a **rare, large, deterministic computation** | **none** |

> **Read §53 first.** This section assumes the two chairs, the shapes of cover and the parameters; it chooses the **cedant's** chair and one product for it. It is *shorter* where claims and underwriting are the same and *different* in two places: **the calendar is set by the market, not by the team, and the number that decides the case is a computation that matters once in a decade.**

---

## Why this product

A cedant's reinsurance function is small, specialised and high-stakes: a handful of people, a few treaties, a handful of events a year that touch a layer — and, when one does, a recovery of tens of millions that depends on reading a contract correctly, computing a figure exactly, and giving notice in time. **Two things in that job are unusually well suited to a product that reads and a program that calculates: assembling the exposure and loss data that goes into a placement, and working out what the programme owes after a loss.**

This section builds the second first, because it is the one where the case is auditable, the work is not on the market's calendar, and a mistake is expensive and visible.

---

## Visual overview — the recovery journey, and who holds each decision

```mermaid
flowchart LR
    CL["<b>CLAIMS</b><br/>claim files<br/>and events"] --> EV["<b>EVENT SET</b><br/>group losses by cause<br/><i>proposed by a model,<br/>fixed by a person</i>"]
    CT["<b>TREATY RECORD</b><br/>parameters + clauses<br/>read once, confirmed<br/>by a named person"] --> CALC
    EV --> CALC["<b>COMPUTE</b><br/>apply layer terms,<br/>hours clause, share,<br/>reinstatement<br/><i>deterministic</i>"]
    CALC --> WIN["<b>WINDOW OPTIONS</b><br/>every allowed event window<br/>and its recovery<br/><i>deterministic</i>"]
    WIN --> DEC{"<b>CHOOSE</b><br/>window and<br/>whether to claim"}
    DEC --> NOT["<b>NOTICE AND CLAIM</b><br/>drafted by a model,<br/>sent by a person"]
    NOT --> CASH["<b>COLLECT</b><br/>reconcile to the<br/>reinsurer's response"]
    CALC --> CLK["<b>NOTICE CLOCK</b><br/>deterministic"]
    CLK --> NOT

    style CALC fill:#14532d,color:#fff
    style WIN fill:#14532d,color:#fff
    style CLK fill:#14532d,color:#fff
    style CT fill:#7c2d12,color:#fff
    style EV fill:#7c2d12,color:#fff
    style NOT fill:#7c2d12,color:#fff
    style DEC fill:#1e3a5f,color:#fff,stroke-width:2px
    style CASH fill:#0f172a,color:#fff
```

> **The design rule this diagram encodes:**
>
> ***The model reads the treaty once and drafts the notice. Everything between — the grouping rules, the arithmetic, every allowed window, the notice clock — is code. The choice of window and the decision to claim belong to a named person.***
>
> This is §53.9's boundary turned into an architecture, and it is why this product is **mostly deterministic**: the value of the language model is at the two ends, and the risk is entirely in the middle.

---

## 54.1 WHY — the value case, and the number it omits

*Stage 0 and Stage 1 work ([§18.1](./18-ai-product-process-documentation.md#181-the-stage-model)). It happens before anyone writes a prompt.*

### 54.1.1 The worked cedant

*The guide's usual constructed insurer — a **£500m P&C insurer** (§01, §27) — with a property and motor book and a three-treaty programme. **Every figure is chosen to teach the shape of the decision (grade D); none is a market benchmark.***

| | |
|---|---:|
| Gross written premium | **£500m** |
| Programme | Quota share on a motor sub-book · per-risk excess of loss on property · **catastrophe excess of loss**, working layer **£50m xs £25m** |
| Ceded premium a year (all treaties) | **£18m**, of which the working cat layer **£4.0m** (rate on line 8.0%) |
| Reinsurance recoveries a year, all treaties | **£60m** |
| Reinsurance team | **5 people**, working in spreadsheets and the claims system |
| Events a year that touch a layer | ~**0–2** |

### 54.1.2 The case as it is normally built

The pitch has two parts. **Placement:** "an assistant that builds the pack faster and presents better data, so we get a better price." **Recoveries:** "an assistant that finds recoverable losses we miss and chases the money faster."

The placement part is, by §53.7, the weaker one today: the market is soft, price is falling whatever the cedant does, and *"better data lowers your rate"* is a plausible claim with no measurement behind it. **Build the case on the recovery side, where it can be audited.**

Suppose an audit of three years of recoveries finds that **1.5% of recoveries were missed or filed late** (£60m × 1.5% = **£0.9m** a year), and that the average recovery sat unclaimed for 40 days after it became collectable (at a 5% cost of money on £60m: **£0.33m**). That is the slide: **about £1.2m a year**, against a run cost of about £0.45m.

### 54.1.3 The number the case omits, and why it decides everything

It is the computation that matters **once**: **the event window**.

For the §53.2.3 event, the same windstorm produces different totals depending on when the 72-hour period is deemed to begin — because losses land over several days.

| Window start chosen | Losses inside the window | Recovery (min(L − 25, 50)) | Reinstatement premium (at £4.0m, 100% pro rata) | Net recovery after reinstatement |
|---|---:|---:|---:|---:|
| A — the first day of the storm | £61m | **£36m** | £2.88m | **£33.12m** |
| B — one day later (also allowed by the clause) | £68m | **£43m** | £3.44m | **£39.56m** |
| **Difference** | **£7m** | **£7m** | **£0.56m** | **£6.44m** |

> **The wording governs which windows are allowed.** In the usual form the cedant chooses when its 72 hours begin; this table is constructed on that assumption. **The point is not the number. It is that the maximum is a calculation over a finite set of options, and a person who is not shown every option, or who is shown a model's "most likely reading" instead, will pick the first one that looks right.**

Two things follow.

1. **This is rare and large.** With perhaps a 10% chance a year that this layer is hit, the *expected* value of getting the window right is of the order of **£0.3m a year** (10% × a typical £3m uplift) — small in the annual case, **£6.44m on the day it matters.** A case built on the average hides the value; a case built on the event hides the cost of the build.
2. **The failure is silent.** A recovery of £36m looks like a good recovery. Nothing on a dashboard says that £43m was available. **It is the underwriting form of [§50.1.3](./50-specialty-submission-to-quote-end-to-end.md#5013-the-number-the-case-omits-and-why-it-decides-everything) and the claims form of [§27's 4.8% drift](./27-end-to-end-agentic-claims.md#2713-the-number-the-case-omits-and-why-it-decides-everything):** the metric that decides the case is not on the screen the team watches.

### 54.1.4 The case, netted

| Line | £ a year |
|---|---:|
| Missed or late recoveries avoided (1.5% of £60m) | 900,000 |
| Cost of delay avoided (40 days at 5% on £60m) | 330,000 |
| Expected value of correct window selection | 300,000 |
| **Benefit** | **1,530,000** |
| Run cost (model use, hosting, support) | (450,000) |
| Review time (people confirming parameters and computations) | (250,000) |
| **Net** | **830,000** |
| Build cost (once) | 600,000 → payback **~9 months after go-live** |

**Sensitivity — the number to check first.** If the audit finds **0.5%** missed, not 1.5%, benefit falls to £0.93m, net to **£0.23m**, and payback to **~2.6 years**. **The audit of the last three years' recoveries comes before the build**, and it is the cheapest piece of work in the programme.

> **What reported cases show, and do not.** No reinsurer or cedant in [§53.6](./53-reinsurance-and-ai.md#536-what-reinsurers-and-brokers-have-reported--and-what-the-figures-do-not-say) reports a recovery uplift. **That is not a criticism; it is what reported deployments cannot yet say.** The case here is constructed, and it is built to be tested with the cedant's own recoveries.

---

## 54.2 WHAT — the product, and the boundary drawn precisely

### 54.2.1 Is it even agent-shaped?

[§22.2](./22-agentic-ai-product-management.md#222-the-agent-or-not-decision)'s flow, applied. The sequence is knowable in advance — read treaty, group losses, compute, check clock, draft notice — so the answer is **workflow with two model steps**, and a fixed pipeline is cheaper, safer and easier to audit than an agent.

| Step | Pattern ([§46](./46-choosing-the-pattern.md)) | Code or model |
|---|---|---|
| Read a treaty into parameters and clauses | **Document AI + language model** | Model proposes, with the clause beside each parameter; **a named person confirms once per treaty and per endorsement** |
| Group claims into candidate events | Rules, with a model to propose ambiguous cases | **Code** applies the cause and date rules; ambiguous cases go to a person |
| Compute recovery, reinstatement, share | Rules | **Code** — never a generated number |
| Enumerate every allowed event window | Rules | **Code** |
| Notice clock | Rules | **Code** |
| Draft notice and claim narrative | Generative AI | Model drafts |
| Send, claim, accept, dispute | — | **A person** |
| Reconcile receipts to the claim | Rules > Anomaly | Code proposes matches; a person approves differences |

### 54.2.2 The autonomy ladder for a recovery

[§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works)'s ladder, mapped to this product:

| Rung | Action | Who |
|---|---|---|
| **1 Read** | Retrieve treaties, endorsements, claims, events | System |
| **2 Compute** | Group, compute recoveries and reinstatements, list windows, run the clock | System — all of it **code** |
| **3 Write to scratch** | Draft notice, claim summary, query to the reinsurer | System; shown to a reinsurance accountant |
| **4 Write to record** | Save the confirmed treaty parameters and the computed recovery to the reinsurance ledger | System, after validation; a named reviewer for any figure that moves a balance |
| **5 Notify an external party** | **Send notice and the claim** | **A person, always** |
| **6 Commit the firm** | **Accept or settle a recovery; commute; dispute** | **The Head of Reinsurance (and the CFO above a limit)** |

**There is no straight-through version of rung 5 or 6 in this product, and that is a decision, not a gap.** Unlike a small, clean claim in §27, a recovery is rare, large and contractually sensitive; the volume does not justify the risk of an automated send.

### 54.2.3 The boundary specification

| The system may | Only code may | Only a named person may |
|---|---|---|
| Read a treaty into parameters, citing the clause | Compute any recovery, share or premium · list every allowed window · run the notice clock · screen counterparties | **Confirm** the parameters · **choose** the window · **send** notice · **accept or dispute** a recovery |
| Draft the narrative and the query | Enforce that **an ambiguous clause blocks computation until a person resolves it** | Decide how to read an ambiguous clause (with legal advice) |
| Propose a grouping of claims into an event | Reject a grouping that violates the treaty's cause or date rules | Decide that two events are one for claiming |

---

## 54.3 WHO — accountability before build

| Role | Accountable for | Signs |
|---|---|---|
| **Head of Reinsurance (product owner)** | The recovery and placement outcome; the window and claim decisions | Treaty-parameter confirmation; each recovery claim; Gate A–C |
| **CFO** | The reinsurance balance and the value case | The benefit register; recoveries above a limit |
| **Chief Actuary** | The event and exposure definitions the product uses | Event-grouping rules |
| **Claims Director** | Claim and event data quality | Data contract for claim feeds |
| **Legal / reinsurance counsel** | The reading of ambiguous clauses | Any interpretation recorded in the treaty record |
| **Second line (CRO / model risk)** | Tiering, validation, independent challenge | Tier, validation report, change control |
| **Reinsurance broker** | Contract wording history; market contact | Not a signer of the product; a **source** and a counterparty |
| **Engineering / data** | The pipeline, evidence and rollback | Release gate |

**Decision rights, mapped.** Who decides, who may override, who is consulted, who is merely informed — [§03.2](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) — written down for *the window* and *the decision to dispute* **before** the build, because those are the two decisions an auditor, a reinsurer or a board will ask about.

---

## 54.4 WHEN — the plan, with dates

*Eight stages ([§18.1](./18-ai-product-process-documentation.md#181-the-stage-model)), set against a calendar the team does not control.*

### 54.4.1 The calendar constraint

Reinsurance renews on market dates. In the usual pattern, **1 January** is the largest renewal for many programmes, with others at **1 April**, **1 June** and **1 July**; placement work, data submission and negotiation fill the preceding **three to four months**. **The reinsurance team is at its least available exactly when a placement assistant would be most wanted.**

| Constraint | Consequence for the plan |
|---|---|
| **No go-live inside a renewal's peak weeks** | Do not release a placement tool in October–December for a 1 January programme |
| **Recoveries are not on the market's calendar** | Build and shadow the recovery product first; it can run through Q1–Q3 |
| **Events are unscheduled** | Gate the recovery product's release on a **replay of historical events**, not on waiting for a live one |
| **Treaty wordings are renewed together** | Confirmed parameters are valid per treaty-year; re-confirm at every renewal and endorsement |

### 54.4.2 The stages (a fourteen-month shape; grade D)

| Stage | Weeks | What happens | Gate |
|---|---|---|---|
| 0 · Problem | 1–2 | Audit three years of recoveries (§54.1.4's sensitivity); confirm the benefit owner | **A** — the audit supports the case |
| 1 · Definition | 3–6 | Boundary, decision rights, data contracts, regulatory tier | |
| 2 · Treaty record | 7–14 | Extract the current treaties' parameters; confirm each with the Head of Reinsurance; build the record | |
| 3 · Compute | 15–22 | Grouping rules, computation, window enumeration, notice clock; independent re-computation | **B** — replay of historical events matches two accountants' computations |
| 4 · Shadow | 23–34 | Run beside the team through the Q1–Q3 events; compare, don't act | |
| 5 · Assist | 35–44 | Draft notices and claim narratives; people send | **C** — the second line signs |
| 6 · Placement pack, shadow | 45–56 | Data assembly and narrative for the next renewal, **in shadow** before the peak weeks | |
| 7–8 · Day 2, change, retire | 57+ | Operate; re-confirm at renewal; retirement plan for the tool | |

**Three scheduling decisions that decide the outcome.**

1. **Replay before live.** Because live events are rare, the gate is a replay of every historical event the team can reconstruct. A product that has never been run on an event cannot be trusted with one.
2. **Confirm the treaty record at the beginning of every renewal, not the end.** An endorsement agreed in the negotiation and not entered is the most common source of an old-terms recovery (§53.11, mode 1).
3. **Placement last.** It is the part the calendar governs and the market's softness weakens; it is also built on the treaty record and exposure data the first stages create.

---

## 54.5 HOW — evaluation, and the trap in the training data

### 54.5.1 What "correct" means for a recovery

**A recovery is correct when it equals what the contract entitles the cedant to** — not what was eventually settled. Those can differ: settled amounts include negotiation, compromise, goodwill and disputes. **The standard is therefore a contractual computation by two independent reinsurance accountants, reconciled, and signed.**

### 54.5.2 The gold set, and the trap

**The trap.** The obvious gold set is "past events with their settled recoveries". It is wrong for the reason in [§50.5.2](./50-specialty-submission-to-quote-end-to-end.md#5052-the-gold-set-and-the-trap), in a stronger form: **settled recoveries encode the compromises of past disputes.** A model, or a pipeline tuned to match them, learns the habit of the negotiation and not the clause — and will quietly reproduce an old concession.

**The right set — six classes ([§04.1.7](./04-ai-evaluation-quality-assurance.md#417-six-classes-of-case--what-a-gold-set-must-contain-before-its-size-matters)), about 120 cases:**

| Class | What it holds |
|---|---|
| **Normal** | Single-peril events well inside one layer, on clean treaties |
| **Edge** | Loss at exactly the retention; exactly at the limit; first loss at hour 0 and last at hour 72; an event split by midnight; a reinstatement exhausted |
| **Difficult** | Multi-peril sequences; losses straddling two treaty years; two layers hit with different reinstatement terms |
| **Adversarial** | A wording with two defensible readings of the event definition; an endorsement that appears only in an email; a claim file that mis-states the date of loss |
| **Regulatory** | A reinsurer on a sanctions list; a collateral shortfall; personal data in a claim file |
| **Failure** | The feed is late; a treaty record is missing an endorsement; the clock source is unavailable |

**Negative controls**: events that do **not** reach a layer must produce **zero** recoveries; a treaty year with no event must produce nothing.

**The gate.** 100% agreement with the accountants' computation on the **normal** and **edge** classes (a computation is exact or it is wrong); on the **adversarial** class, 100% of cases must be *blocked and referred*, never resolved by the system; a **zero-tolerance** list of failures (any recovery paid or claimed on a superseded endorsement; any window not in the allowed set).

### 54.5.3 Evaluating the path, not just the answer

[§04.2.5](./04-ai-evaluation-quality-assurance.md#425-agent-trajectory-evaluation): evaluate the **trace** — did the computation use the confirmed parameters; did it list every window; did the clock run; did the draft cite only computed numbers? A correct total from an unconfirmed treaty parameter is a pass that should fail.

---

## 54.6 What this repository already builds — UC5, read from the reinsurer's side

**UC5 (the bordereaux workbench) is the nearest working piece, and it is not this product.** Read honestly:

| What UC5 does | What it shows for this section |
|---|---|
| Maps a coverholder bordereau to the Lloyd's reporting standard; **every row-level judgement is code**; findings carry cell coordinates; the human confirms the column map | The **deterministic-core pattern** this product uses for the computation; the same "model proposes the map, code applies it" boundary |
| Screens names against the UK Sanctions List with **two tests** — a freshness limit measured from the fetch, and a source-of-record test | The control design for the counterparty check, and the reason a freshness test alone was not enough (§54.7) |
| Has a gold set with a negative-control file that must produce zero findings | The shape of §54.5.2's negative controls |

| What UC5 does **not** do | Why it matters |
|---|---|
| Hold a **treaty record**: layers, shares, reinstatements, clauses | The centre of this product; it would be new |
| Compute a **recovery**, group events, enumerate windows, or run a notice clock | The deterministic core here is a different engine |
| Cover the cedant's side of the pipe | It validates what a coverholder reports *to* a capacity provider |

> **So the honest build statement is: UC5 is a reference implementation of the pattern, not a head start on the product.** About a third of this product — the evidence discipline, the guardrails, the gold-set shape — can be reused; the treaty record and the recovery engine are new.

---

## 54.7 The regulatory overlay

| Area | Position |
|---|---|
| **Capital credit for reinsurance** | Depends on the reinsurer's security and the contract's validity; a mistaken recovery or a lapsed notice is a capital and disclosure matter, not only a cash one |
| **Operational resilience / outsourcing** | The product, a model provider and any broker platform are third-party dependencies ([§13.5](./13-core-modernisation-platform-strategy.md#135-ai-procurement--vendor-strategy)) |
| **Data protection** | Claim files carry personal data; the product's tracing and index are derived data ([§37](./37-ai-ready-data-pipelines.md)) |
| **EU AI Act** | Classification is a decision recorded by the second line; reinsurance recoveries are not a listed high-risk use as such ([§53.8](./53-reinsurance-and-ai.md#538-regulation-counterparties-and-the-reference-data-that-goes-stale)) |
| **Sanctions** | Counterparties and, via bordereaux, insureds — **and the reference list itself must be the right list (below)** |

### The reference-data lesson, applied

[§53.8](./53-reinsurance-and-ai.md#538-regulation-counterparties-and-the-reference-data-that-goes-stale) records that the UK moved to a single sanctions list on 28 January 2026 and that the OFSI Consolidated List is reported as no longer updated. **For this product, that turns "refuse a stale list" into a two-part control:**

1. **A freshness test** — the copy of the list was fetched within a set age (UC5 has this, measured from the fetch).
2. **A source-of-record test** — the list is still the one the authority publishes. UC5 now does the mechanical part in code (the fetch record must name the authority's URL and the file must carry its columns). The part code cannot do is an *owned, dated duty*: someone is named to confirm each quarter that the authority has not moved the list again, and the confirmation is an artifact (a dated entry in the model inventory), not a comment in a script.

**A control that passes because the file it reads is recent, while that file is no longer the list, is the sanctions equivalent of a model that is 95% accurate on the wrong set.**

---

## 54.8 Day 2 — what running it actually looks like

| Cadence | Activity | Owner |
|---|---|---|
| **Per event** | Run the grouping and computation; list the windows; start the clock; the Head of Reinsurance chooses; notice goes out | Head of Reinsurance |
| **Daily** | Late-feed and missing-endorsement checks; clock status | Reinsurance accountant |
| **Monthly** | Reconcile computed to collected; review override and rework | Product owner |
| **Quarterly** | Source-of-record check on reference lists; gold-set and drift review | Second line |
| **Per renewal and endorsement** | **Re-confirm the treaty record** | Head of Reinsurance |
| **Annually** | Replay all events of the year; tier review | Second line |

### 54.8.1 The feedback loop that quietly poisons it

If the product learns from **which windows people chose**, it learns the habit of the people — including the cautious or lazy choice. **The product must keep enumerating all allowed windows whatever the history says**, and the audit must compare the chosen window against the maximum. A tool that "learns the preferred window" is a tool that will, one day, recommend the first one.

---

## 54.9 The documentation set for this product

[§18.2](./18-ai-product-process-documentation.md#182-the-documentation-set), right-sized ([§18.3](./18-ai-product-process-documentation.md#183-right-sizing--the-rule-that-stops-this-becoming-bureaucracy)): this is a **Tier 1** product by value and by contract consequence, so the full set — **with these additions:**

| Document | Contents | Signer |
|---|---|---|
| **Treaty record and confirmation log** | Each treaty's parameters, the clause beside each, who confirmed and when | Head of Reinsurance |
| **Event-grouping rules** | Cause and date rules by peril | Chief Actuary |
| **Window and decision record** | Every window computed, the one chosen, who chose and why | Head of Reinsurance |
| **Notice policy** | The clock, who sends, the evidence | Head of Reinsurance |
| **Gold-set specification and replay report** | §54.5.2 and results | Second line |
| **Reference-data register** | The sanctions and credit sources; the dated source-of-record check | CRO delegate |
| **Rollback and fallback plan** | Manual computation procedure and who runs it | Head of Reinsurance |

---

## 54.10 Metrics

| Metric | Why it counts | Watch for |
|---|---|---|
| **Computation agreement** with the accountants' reference, by event | The product's core claim | Weighted averages hiding the large event |
| **Window gap** — chosen vs maximum allowed | The silent loss of §54.1.3 | Reported only when positive |
| **Late-notice incidents; notice lead time** | Prejudiced recoveries | A single incident hidden by a good average |
| **Recoveries collected ÷ computed; days to collect** | The money | Counting partial payments as complete |
| **Treaty-record currency** — confirmed this renewal | The most common root cause | Confirmations signed without reading |
| **Review time and override rate** | Oversight evidence | Eight-second confirmations |
| **Cost per recovery claim** | [§10.3.2](./10-ai-economics-value-realisation.md#1032-value-per-ai-assisted-transaction--the-unit-that-survives-a-change-of-model) | Ignoring the review time |
| **Reference-data source check** | §54.7 | Freshness without source |

---

## 54.11 Failure modes

| # | Failure | Shows up as | Detection | Cost |
|---|---|---|---|---|
| 1 | **Old terms** — an endorsement not in the record | Recovery computed on the wrong retention | Record diff at each renewal; broker confirmation | A disputed or reduced recovery |
| 2 | **First window taken** | A good-looking recovery that is not the maximum | Window-gap metric | §54.1.3: millions |
| 3 | **Event split or merged wrongly** | Two events where the clause says one (or the reverse) | Independent re-run of grouping | Wrong layer hit |
| 4 | **Late notice** | A reinsurer reserves its rights | The clock, with the evidence of sending | A lost or contested recovery |
| 5 | **Silent endorsement change** | The same treaty, new parameters | Hash of the confirmed record | Wrong computation |
| 6 | **A model resolves an ambiguity** | A confident reading of a two-reading clause | Boundary tests: ambiguous cases must be blocked | A dispute |
| 7 | **Spreadsheet fallback diverges** | The manual process disagrees with the product | Quarterly dual run | Distrust of both |
| 8 | **Reference list retired** | Clean screening against a dead list | Source-of-record check | Compliance breach |
| 9 | **Broker platform dependence** | The cedant cannot reconstruct a placement | Export and rehearsal ([§13.5.4](./13-core-modernisation-platform-strategy.md#1354-after-signature--the-discipline-nobody-staffs)) | Lock-in |
| 10 | **Gold set built from settled recoveries** | Excellent scores that reproduce old concessions | §54.5.2 | A confident, wrong product |
| 11 | **Over-trust after a quiet year** | Review time falls with no events | Replay drills | The first event is the first test |

---

## 54.12 Consulting lens

**Open with the audit, not the assistant.**

| Situation | The move |
|---|---|
| **A CFO who wants a placement tool** | *"Price is a market outcome right now. Let's first measure what you leak on the recovery side — three years of recoveries, a re-read by two accountants."* |
| **A Head of Reinsurance** | Offer the **window table** (§54.1.3) built from their own last event. It shows the value in their numbers and in their language |
| **A broker's platform pitch** | Ask what they keep, what you can export, and whether the platform's computation can be reproduced outside it |
| **A vendor with "treaty AI"** | The three questions in §53.12; plus: *show me the window enumeration* |
| **A board asking about AI in reinsurance** | The answer is the SCOR sequence — a narrow, rules-friendly start first, the large-capital line next, with a date |
| **A sceptical actuary** | Agree: the model must not touch the number. That is the design |

> **The line that earns the Head of Reinsurance's attention:** ***"I'd like to show you what the last event would have recovered under every window the clause allows, and what we claimed."***

### Three ranked options — the cedant wants "AI across reinsurance" for the next 1 January

| Rank | Option | What it trades |
|---|---|---|
| **1** | **Start with the audit and the treaty record; build recoveries and the notice clock; place the pack assistant in shadow for the following renewal** | Visibly slower than a placement tool; the only path that produces a number a CFO can check before the peak weeks |
| 2 | **Placement pack assistant for this renewal, human-written narrative, every figure from the system of record** | Visible and on the calendar; the benefit is time, weak in a soft market, and it is built before the treaty record that would make it reliable |
| 3 | **An agent that reads wordings, computes, drafts and sends** | ⚠️ Compresses four decisions into one and ships an automated send in the one workflow where a wrong notice is the cost |

---

## 54.13 Defense drills

### Drill 1 — the CFO

> ***"The expected value of your window thing is £300k a year. Why would I fund a £600k build for it?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"On its own I wouldn't — it is a fraction of the case. The case is the recoveries audit, and the window table is the control that stops a £6m miss."** *"Expected value understates a rare, large event. And the build is mostly the treaty record and the computation, which also gives you the recoveries and the notice clock."* | Concedes the small number; reframes to the control and the shared build |
| 2 | *"It's insurance against a bad event."* | True; reads as a request for faith without the audit |
| 3 | *"Competitors are doing it."* | ⚠️ No competitor reports a recovery uplift ([§53.6](./53-reinsurance-and-ai.md#536-what-reinsurers-and-brokers-have-reported--and-what-the-figures-do-not-say)) |

**What loses the room:** claiming the annual average is the point. **The rare-event case is a control case and should be argued as one.**

### Drill 2 — the Head of Reinsurance

> ***"I've been choosing the window for twenty years. Why do I need a system to enumerate it?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"You don't need it to choose — you need it to show every option, and to keep the record of what you chose and why."** *"On a quiet day you'll pick the maximum. The record is for the day you're away, the auditor asks, or the reinsurer disputes it. You still choose."* | Respects the expertise; sells the record and the cover for absence |
| 2 | *"The system is more accurate than people."* | ⚠️ Untrue as a general claim and insulting; the system is exact only on arithmetic |
| 3 | *"The regulator expects it."* | Not as stated; avoid |

**What loses the room:** implying the product replaces the judgement. It replaces the spreadsheet and the memory.

### Drill 3 — the Chief Risk Officer

> ***"A model reads our treaties. What stops it reading one wrong and nobody noticing?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"Nothing is used until a named person has confirmed it against the clause, once per treaty and per endorsement, and the confirmed record is hashed."** *"The model proposes; the person confirms; the code computes from the confirmed record only. A changed endorsement changes the hash and blocks the next computation until it is confirmed."* | Adds a confirmation step; makes an unnoticed misreading structurally impossible to compute from |
| 2 | *"We tested it on 100 treaties."* | Necessary, not sufficient ([§04](./04-ai-evaluation-quality-assurance.md)) |
| 3 | *"The model is very accurate on clauses."* | ⚠️ "Very accurate" is a one-in-twenty claim on the clause that costs £6m |

**What loses the room:** relying on accuracy rather than on a confirmation the system cannot proceed without.

---

## Exit checklist — Section 54

- [ ] I can draw the **recovery journey** and mark which steps are model, which are code, and who commits
- [ ] I can compute a **layer recovery, a reinstatement premium and two event windows** and the gap between them
- [ ] I can explain why the case is built on **recoveries first** and why **placement is last**
- [ ] I can state why the expected value of the window is small and the **control value** large
- [ ] I can run the **sensitivity** that shows the case depends on the leakage audit, and say why the audit comes first
- [ ] I can explain why **settled recoveries are not a gold set**
- [ ] I can design a **six-class gold set** with negative controls and an "ambiguous clauses are blocked" gate
- [ ] I can say why **no part of rung 5 or 6 is straight-through** here
- [ ] I can explain the **calendar constraint** and the three scheduling decisions
- [ ] I can say what **UC5 is** and what it **is not** for this product
- [ ] I can describe the **two-part control** for a sanctions list: freshness and source-of-record
- [ ] I can answer *"why not just use the spreadsheet we have?"* with the record, the clock and the window table

---

## 54.14 Source ledger

| # | Claim | Grade | Basis |
|---|---|:-:|---|
| 1 | The £500m insurer, the programme, £60m of recoveries, the 1.5% missed and 40 days' delay, the £0.45m run cost and £0.25m review cost, £0.6m build | **⚠️ D — illustrative** | Every input chosen to teach; not market figures |
| 2 | The £50m xs £25m layer, windows A and B, the recoveries and reinstatement premiums | **⚠️ D — illustrative** | Arithmetic exact and recomputed; inputs chosen |
| 3 | In the usual form, the cedant chooses when the event period begins | **B** | Common market form; **the treaty governs** |
| 4 | The 10% chance of attaching and the £3m typical uplift | **⚠️ D — assumptions** | Replace with the cedant's own event history |
| 5 | Placement season runs for three to four months before the main renewal dates; 1 Jan, 1 Apr, 1 Jun, 1 Jul | **B** | Common market practice; Florida and mid-year renewals reported in [§53.7](./53-reinsurance-and-ai.md#537-the-markets-state-changes-the-case) |
| 6 | Soft-market conditions weaken a price-based case | **B** | As §53.7 |
| 7 | No reported reinsurer or broker deployment discloses a recovery or loss-ratio uplift | **B** | The absence in the sources read in §53.6 |
| 8 | UC5 behaviours (row-level code, cell coordinates, human-confirmed column map, two-test sanctions loader, negative-control file) | **Verified — repo** | `lib/bordereaux-workbench/`, `scripts/fetch-uk-sanctions-list.ts`, the repository README |
| 9 | UC5 has no treaty record, no recovery engine and no cedant-side flow | **Verified — repo** | Read from the workbench's modules and spec |
| 10 | UK single sanctions list from 28 January 2026; OFSI Consolidated List reported as no longer updated | **B** | As [§53.14 row 13](./53-reinsurance-and-ai.md#5314-source-ledger); `gov.uk` not readable here |
| 11 | The six-class gold set of ~120 cases and its gate | **⚠️ D — illustrative design** | Class counts chosen; the classes and the gate are the contribution |
| 12 | The fourteen-month stage plan | **⚠️ D — illustrative construction** | As [§45.10](./45-the-end-to-end-build-pipeline.md): shape, not estimate |
| 13 | "Learning the preferred window" as a poisoning loop | **⚠️ D — argued position** | An application of [§42.4](./42-the-data-flywheel.md#424-the-bias-that-decides-what-a-flywheel-may-be-used-for) |

---

## 54.15 Further reading

| Where | What it adds |
|---|---|
| [Section 53](./53-reinsurance-and-ai.md) | The contract, the two chairs, the use cases and the evidence |
| [Section 27](./27-end-to-end-agentic-claims.md) | The claims twin: the template and the omitted-number method |
| [Section 50](./50-specialty-submission-to-quote-end-to-end.md) | The underwriting twin; UC5 as a reference implementation |
| [Section 47](./47-the-insurance-data-model.md) | The claims and policy entities this product reads |
| [Section 48](./48-ontology-knowledge-graphs-and-data-standards.md) | GRLC and the standard-at-the-boundary rule |
| [Section 14 §14.4](./14-ai-failure-exit-recovery.md#144-fallback-architecture--designed-not-improvised) | The fallback architecture behind the manual procedure |
| [Section 04 §4.1.7](./04-ai-evaluation-quality-assurance.md#417-six-classes-of-case--what-a-gold-set-must-contain-before-its-size-matters) | The six classes of case |

---

→ Next: **[Section 55 — The Process Atlas I](./55-process-atlas-prospect-to-policy.md)** — the front office, mapped as-is and AI-enabled
← Back to **[Learning Guide home](./README.md)**
