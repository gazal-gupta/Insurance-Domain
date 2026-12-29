# Section 11 — AI Evolution & Strategic Anticipation

**Domain 16 · [Master roadmap §4.14](../insurance-ai-master-roadmap.md) · Eleventh in the §18 build order**

> **Deliberately shorter than the sections around it** — per §18 it is *"largely a method plus a watch list."* Its value is concentrated in two ideas rather than spread across a syllabus.
>
> **Why it exists:** a strategist advises on a moving target. **Advice calibrated to today's capability and today's prices is wrong within a year — in both directions.**
>
> **The T-shape stopping condition — medium-deep, not vertical:** deep enough when you can **say what becomes economic in 18 months that is not economic today, and sequence accordingly.** Too deep when you are predicting model releases or forecasting benchmarks.

Rated **2/5 against 5/5**. Read [Section 08](./08-frontier-future-agenda.md) for *what is coming*; this section is about *how to hold a moving view without becoming a news feed.*

---

## Visual overview — the two ideas that carry the section

```mermaid
flowchart TB
    subgraph A["IDEA 1 — build for the cost curve, not today's cost"]
        A1["A use case fails<br/>the business case<br/><b>today</b>"] --> A2{"Does it fail on<br/><b>cost</b>, or on<br/><b>boundary/blast radius</b>?"}
        A2 -->|"cost"| A3["<b>PAUSE</b><br/>with a written reopening<br/>condition and a date"]
        A2 -->|"structure"| A4["<b>KILL</b><br/>no curve fixes this"]
    end
    subgraph B["IDEA 2 — invest where the value is NOT commoditising"]
        B1["Model capability<br/>converges ·<br/>cost collapses"] --> B2["<b>The model is not the moat</b>"]
        B2 --> B3["Proprietary data &amp; rights ·<br/>distribution · workflow position ·<br/>trust · regulatory permission ·<br/><b>evaluation assets &amp; gold sets</b>"]
    end

    style A3 fill:#78350f,color:#fff
    style A4 fill:#7f1d1d,color:#fff
    style B3 fill:#14532d,color:#fff,stroke-width:3px
```

---

## 11.1 The curves that matter

Seven, and each has a *strategic* implication rather than a technical one. **The implication is the point; the curve is just the reason.**

| Curve | Direction | Strategic implication |
|---|---|---|
| **Inference cost per unit of capability** | Falling steeply and repeatedly | **Build for the cost curve, not today's cost.** Use cases that fail the business case today pass in 12–24 months. Sequencing must anticipate this or you kill things that were merely *early* |
| **Capability** — and whether scaling continues, plateaus, or shifts to test-time compute | Uncertain | Determines whether *"wait for the model to improve"* is a strategy or an excuse |
| **Context windows** | Growing | **Weakens retrieval-for-*fit*; does not weaken retrieval-for-*citation*.** Know the difference — it is the most commonly botched inference in insurance AI |
| **Small and on-device models** | Improving fast | Unlocks data-residency and privacy-constrained use cases currently blocked |
| **Open-weight vs. frontier** | Gap narrowing | Sovereignty, control, cost, and the EU/UK residency conversation |
| **Reasoning / test-time compute** | Emerging | Changes unit economics — pay more per query for a better answer. **A product decision, not an infrastructure one** ([Section 10 §10.3](./10-ai-economics-value-realisation.md#103-compute-strategy-and-ai-finops)) |
| **Agent reliability over long horizons** | Improving slowly | **The gating factor for autonomy rungs 4–5** ([Section 08 §8.2](./08-frontier-future-agenda.md#82-agentic-insurance-and-the-autonomy-ladder)) |

### The context-window point deserves expanding, because it is the one people get wrong

As context windows grow, a common inference is *"we won't need RAG."* That is right for one reason to retrieve and wrong for the other:

| Why you retrieve | Does a bigger context window remove the need? |
|---|---|
| **Fit** — the documents did not fit before | **Yes, increasingly** |
| **Citation** — the answer must point at the clause it rests on | **No.** Stuffing a whole wording into context does not tell you *which clause* the answer came from |
| **Cost** — you pay for every token | **No.** Retrieval is a cost-control mechanism |
| **Precision** — irrelevant material degrades the answer | **No, and it can get worse** |

**In insurance the dominant reason to retrieve is citation** ([Section 04 §4.2.2](./04-ai-evaluation-quality-assurance.md#422-citation-verification--the-pattern-to-teach-above-all-others)), which is the reason a growing context window does not remove. **Saying that cleanly in a technical review is a fast, cheap credibility marker.**

---

## 11.2 Where durable advantage sits when models commoditise

*Per the register, **the most important strategic question in this domain.***

If model capability converges and cost collapses, **the model is not the moat.** Durable advantage sits in the layers that are not commoditising:

| Layer | Why it holds | Insurance form |
|---|---|---|
| **Proprietary data — and the rights to use it** | Cannot be bought later; rights are contractual and sticky | Claims history, submission corpora, loss experience |
| **Distribution and customer access** | Structural | Broker relationships, panel positions, embedded partnerships |
| **Workflow integration** | Being *in* the system of record is defensible | The last mile into PAS and claims systems |
| **Trust and brand** | Slow to build, fast to lose | Particularly in claims |
| **Regulatory permission and licences** | Genuinely scarce | Carrier licences, delegated authority |
| **Evaluation assets and domain gold sets** | **Rare, expensive, defensible** | Authored by SMEs over years; cannot be scraped |
| **Talent and operating capability** | Slow to assemble | An AI PM function that actually works |

**The same seven layers, drawn as a stack — because the picture makes the argument faster than the table does:**

```mermaid
flowchart TB
    subgraph HOLD1["▲ HOLDS — closest to the customer"]
        direction LR
        A1["Distribution &amp;<br/>customer access"]
        A2["Trust &amp; brand"]
        A3["Regulatory permission<br/>&amp; licences"]
    end
    subgraph HOLD2["▲ HOLDS — closest to your operation"]
        direction LR
        B1["Workflow integration<br/><i>into PAS and claims</i>"]
        B2["<b>Evaluation assets<br/>&amp; domain gold sets</b>"]
        B3["Talent &amp; operating<br/>capability"]
        B4["<b>Proprietary data</b><br/>+ the rights to use it"]
    end
    COMM["<b>▼ COMMODITISING</b><br/>model capability · inference cost · context length<br/><i>converging fast, and priced by someone else</i>"]

    HOLD1 --- COMM
    COMM --- HOLD2

    style COMM fill:#7f1d1d,color:#fff,stroke-width:3px
    style HOLD1 fill:#14532d,color:#fff
    style HOLD2 fill:#14532d,color:#fff
```

> ### The consequence to tell clients plainly
> **An insurer investing heavily in *models* is investing in the layer that is commoditising. Investment belongs in the layers that are not.**

> **The stack is drawn with the commoditising band in the *middle* deliberately.** It is not the bottom of a pyramid you build on — it is a **squeezed layer with durable ground on both sides of it**, and value accrues outward in both directions. That is why "we need our own model" is almost always the wrong first move for an insurer, and why the two rows in bold are the ones a competitor genuinely cannot buy.

**Note where the evaluation row sits**, because it is the one that connects this section to the rest of the guide. [Section 04](./04-ai-evaluation-quality-assurance.md) argues gold sets are the centre of the AI PM role; here they turn out to be one of only seven durable advantages. **That is not a coincidence — it is why the register calls evaluation the capability you already have that competitors do not**, and why [Section 06](./06-ai-product-management.md#66-expansion--ai-ux--human-ai-interaction-design) argues for designing feedback capture into the product from day one. The gold set is a compounding asset disguised as a QA artifact.

### 11.2.1 Privacy-preserving computation — the unlock for inter-firm data

*Not in the register, and it belongs here because it changes **which** of the durable layers you can actually build.*

The constraint on insurance data has never been mainly technical — it is that the data with the most predictive power sits in **other firms**. Fraud is the obvious case: a ring visible across five insurers is invisible to each. Three techniques change what is possible:

| Technique | What it permits | Insurance form |
|---|---|---|
| **Federated learning** | Train across parties without moving the data | A fraud model learning from several books; no book leaves its owner |
| **Differential privacy** | Publish or share results with a bounded, stated disclosure risk | Industry benchmarks that cannot be reverse-engineered to a firm |
| **Confidential computing** | Compute on data the host cannot read | A neutral party running a match without seeing either side |

> **The strategic point is institutional rather than technical: insurance already has the pattern.** Fraud bureaux, industry loss data and claims-history registers are decades-old examples of firms pooling what they will not individually publish. **Privacy-preserving computation extends an existing habit rather than proposing a new one** — which is why it is more likely to land here than in industries with no such precedent.

**The question that makes it a strategy topic:** *who convenes the pool?* The convenor sets the schema, holds the relationships and sees the aggregate. That is a durable position, and it is available to whoever moves first — which is a genuinely different opportunity from building a better model.

**The caution:** every arrangement here is a competition-law question as well as a data-protection one. Pooled data among competitors requires counsel before architecture.

---

## 11.3 Anticipation as a method

**Signposts and indicators rather than predictions.** The discipline is the same one that makes [Section 08's](./08-frontier-future-agenda.md#89-taking-a-position--the-2030-ranking) 2030 ranking usable: an indicator is checkable and a prediction is not.

| Instrument | What it does |
|---|---|
| **Scenario sets with trigger conditions** | 2–4 futures, each with the indicator that would tell you it is arriving |
| **No-regrets moves** | Investments that pay off across *all* scenarios |
| **Option-preserving vs. option-foreclosing decisions** | Which moves keep your choices open, and which spend them |
| **The reversibility premium** | **Under uncertainty, pay for the ability to change your mind** |
| **Time-boxing bets** | An explicit review date, decided before the bet |
| **Defer vs. decide** | Which decisions gain from waiting, and which decay |

### The reversibility premium, made concrete

It sounds like an abstraction and it is a budget line. It justifies spend that looks like overhead on a spreadsheet:

- A **model gateway** costs more than calling one provider directly — and it is what makes switching possible ([Section 08 §8.3](./08-frontier-future-agenda.md#83-insuring-ai--the-strongest-thought-leadership-position-available)).
- **Keeping the deterministic path alive** costs maintenance — and it is the fallback rung that turns an outage into a degradation.
- **Version pinning and re-baselining** cost engineering time — and they are what let you tell whether a provider changed something.

**The argument to a CFO:** *"These three lines buy the option to change our mind. Under this much uncertainty, that option is worth more than the marginal quality we'd get by spending the same money on the model."*

### The no-regrets list for an insurer, as it stands

These pay off under continued augmentation, under an agentic breakthrough, under two-sided automation, and under a regulatory clampdown:

1. **Document intelligence** over unstructured input — the reading problem does not go away under any scenario
2. **A model gateway** preserving provider portability
3. **Evaluation assets and domain gold sets** — durable per [§11.2](#112-where-durable-advantage-sits-when-models-commoditise)
4. **Audit trails and override logging** — the licence to operate under the clampdown scenario, and the evidence base under all the others
5. **The deterministic path, kept alive**

**Why those five and not others — the no-regrets list is an *intersection*, not a wish list:**

```mermaid
flowchart TB
    S1["<b>SCENARIO A</b><br/>continued augmentation<br/><i>humans stay in the loop</i>"]
    S2["<b>SCENARIO B</b><br/>agentic breakthrough<br/><i>long-horizon autonomy works</i>"]
    S3["<b>SCENARIO C</b><br/>two-sided automation<br/><i>AI on both sides of the trade</i>"]
    S4["<b>SCENARIO D</b><br/>regulatory clampdown<br/><i>oversight requirements tighten</i>"]

    NR["<b>PAYS OFF IN ALL FOUR</b><br/>document intelligence · model gateway ·<br/>gold sets · audit trail &amp; override log ·<br/>the deterministic path, kept alive"]

    S1 --> NR
    S2 --> NR
    S3 --> NR
    S4 --> NR

    NR --> T["<b>Commit early</b>"]
    S2 -.->|"only here"| ST["<b>Stage it</b><br/>agent frameworks ·<br/>autonomy investment"]
    S4 -.->|"only here"| ST

    style NR fill:#14532d,color:#fff,stroke-width:3px
    style T fill:#0f172a,color:#fff
    style ST fill:#78350f,color:#fff
```

> **Notice what unites them:** every one is either a **data/evaluation asset** or an **optionality-preserving architecture choice**. Under genuine uncertainty those are the only two things worth committing to early. Everything else should be staged ([Section 02 §2.5.5](./02-ai-product-strategy.md#255-real-options-thinking)).

> **The diagram also shows the test to apply to anything not on the list.** If an investment only pays off under one or two scenarios, it is a **bet**, and a bet gets a time-box and a review date rather than a budget line. **The failure is not making bets — it is making them without noticing that is what you did.**

---

## 11.4 The technology watch list

Track these; do not chase them:

Multi-agent systems · long-horizon autonomy · memory and continual learning · multimodal and document-native models · world models and simulation · **synthetic media and the verification crisis** · AI-generated software and what it does to IT cost structures · compute geopolitics, export controls and sovereign AI · energy constraints on compute.

**The one with a direct loss-ratio consequence, and therefore the one to watch hardest:** **synthetic media and the verification crisis.** Deepfaked FNOL evidence and fabricated documentation are a claims-fraud problem arriving now, not a 2030 problem. It is the item on this list that turns into a use case rather than a briefing — and per [Section 01 §1.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide), claims fraud is a loss-ratio lever.

**The watch-list discipline:** one review per quarter, one page, and the only question that matters is *"has anything moved enough to change a sequencing decision?"* If nothing has, the review is one line long and that is a success, not a waste.

### 11.4.1 The dated position — the instrument that stops a watch list becoming a news feed

*This section's [stopping condition](#section-11--ai-evolution--strategic-anticipation) warns against becoming a news feed. **A watch list on its own is a news feed**, because it accumulates items and never resolves any. What resolves them is writing the position down in a form that can be wrong.*

> **A forecast without a date and a falsifier is an opinion. An opinion cannot be reviewed, so it is never revised — it is simply repeated with growing confidence until something embarrassing happens.**

**Four fields. One row per position. This is the whole instrument:**

| Field | Why it is there |
|---|---|
| **The position**, in one falsifiable sentence | *"Agents will not hold settlement authority in UK motor before 2028"* — not *"agents are coming"* |
| **The date it was written** | Positions decay. **An undated position is unreviewable**, and you will not remember whether you formed it before or after the thing that should have changed it |
| **What would falsify it** | ⚠️ **The field that does the work.** If you cannot name the observation that would change your mind, you are not holding a position — you are holding a preference |
| **What decision it currently supports** | Connects it to something real. **A position supporting no decision should be deleted, not tracked** |

**Worked, on a live one:**

> **Position.** Frontier model capability will continue to commoditise, so durable advantage will sit in proprietary data, workflow position and rights rather than in model access. *(Written: this quarter.)*
>
> **Falsifier.** A sustained capability gap between the leading model and the second tier, wide enough that a competitor's product is materially better *for the same use case and the same data* — persisting more than two quarters.
>
> **Decision it supports.** [Build the surrounding machinery](#112-where-durable-advantage-sits-when-models-commoditise) — evaluation sets, boundary specifications, integration, permission — and keep the model layer swappable behind a gateway ([§38](./38-reference-technology-architecture.md)). **Do not sign a multi-year exclusive with a model provider.**

**Three rules that make the ledger work:**

1. **Review on the falsifier, not on the calendar.** A quarterly review of everything is a chore that gets skipped. **A review triggered by *"has the falsifier been observed?"* is a two-minute check per row**, and it fires only when it matters.
2. **Record the change, and keep the original.** When a position is revised, write the new one beneath the old with a new date. **The sequence is the valuable artifact** — it shows how your judgement moves, which is the thing a client is actually buying ([§15's decision journal](./15-lead-strategist-craft.md) is the same instrument pointed at decisions rather than forecasts).
3. **Retire positions that support nothing.** A watch-list item that has been "interesting" for four quarters and has never changed a decision is a subscription, not a position. **Delete it and say you did.**

> **Why this earns its place in a consulting context:** *"here is what I said eighteen months ago, here is what would have changed my mind, and here is whether it happened"* is the single most credible thing you can put in front of a board — and almost nobody can produce it. **A strategist who can show a revised position with its reasoning is demonstrably thinking; one who has only ever been right is demonstrably not writing anything down.**

**And the honest limit:** this instrument makes you accountable, which is uncomfortable, and it will show you being wrong in writing. **That is the point.** The alternative — [§11.6's](#116-failure-modes) confident retrospective coherence, where you remember having predicted whatever happened — feels better and is worth nothing.

### 11.4.2 This guide's own dated positions — as of 2 October 2026

The instrument above is only credible if its author uses it. These are the positions this guide currently holds, written in the four-field form. **Every one is grade D — an argued position, not a finding — and each can be shown wrong.** Review a row when its falsifier is observed, not on a calendar.

| # | Position *(written 2 Oct 2026)* | Falsifier | Decision it supports |
|---|---|---|---|
| 1 | At **fixed capability**, price keeps falling steeply; **per-task cost at the frontier tier does not** — the 2026 evidence shows both at once ([§10.3.1](./10-ai-economics-value-realisation.md)) | Frontier-tier cost per completed task, on your own traces, falls for two consecutive quarters | Budget on **routing mix**, not on a price-decline assumption; keep the model layer behind a gateway |
| 2 | The EU high-risk dates will hold at **2 Dec 2027 (Annex III) / 2 Aug 2028 (Annex I)** and will not be pulled forward; the delay is *time to produce evidence*, not time to wait | Another amending act, or a Commission statement, moving either date | **Do not pause the evidence work** (inventory, classification, boundary spec, gold set); only re-sequence the conformity paperwork |
| 3 | Insurer agent deployments through 2027 will be **bounded workflows at rung ≤ 3 authority**; few will run unsupervised on money | A regulated insurer *publishes* settled-amount drift against a holdout for a rung-4 workflow across two quarters | Fund the rung-3 version first; treat rung 4 as a **bet with a review date** ([§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works)) |
| 4 | Disclosed outcome rates stay **below a third** of announced AI use cases through 2027 — firms announce faster than they measure | Evident's tracker shows more than a third of new use cases reporting an outcome | Make *"measured against a holdout"* a funding condition, so yours are in the third that report |
| 5 | The **MCP 2026-07-28 core is stable enough to standardise internal tool access on**; third-party servers in a regulated data path are not yet | A spec-level (not implementation-level) flaw in the new authorisation model | Build the [tool gateway](./20-tooling-and-the-steps-that-run-it.md#2021-the-tool-gateway--the-component-the-2026-protocol-changes-made-visible) and allow-list; defer third-party servers |
| 6 | **Silent-AI exclusions keep spreading** in general liability and D&O, while affirmative AI cover stays **niche (limits of tens of millions, not hundreds)** | A major carrier files a standard-form affirmative AI liability product with limits ≥ $100m | Treat AI liability as **contractual** (indemnity, caps) first and **insured** second |
| 7 | **US state insurance regulators remain the operative AI regulators** despite the Dec 2025 executive order — an order is not an Act of Congress, so McCarran-Ferguson holds | A federal statute, or a court ruling, preempting state insurance AI rules | Keep building to the NAIC model-bulletin shape; do not wait for a federal standard |
| 8 | For synthetic-media claims fraud, **provenance at capture beats detection after the fact** | Independent tests show detectors holding up against *new* generators for two quarters | Fund capture-time attestation (photo/video intake) ahead of a detector subscription |

> **Review log.** The next review of this table is triggered by its falsifiers; if none has been observed by the next quarter-end, record one line saying so. **When a row is revised, add the new row beneath the old one with a new date and keep both** — rule 2 above applies to this guide as to any client.

---

## 11.5 The boundary applied to anticipation

| Activity | Model may **propose** | Only humans may **decide** |
|---|---|---|
| Scanning | Digest sources, cluster, surface what is new | What is signal |
| Scenario generation | Propose futures **and their indicators** — a strong use | Which to plan against |
| Cost-curve reasoning | Assemble published pricing history | What it implies for sequencing |
| Forecasting | — | **Neither should.** Prefer indicators to predictions |
| Re-sequencing the portfolio | Flag that an indicator has tripped | The re-sequence |

> **The hazard, restated from [Section 07](./07-second-order-effects.md#78-the-boundary-applied-to-second-order-thinking):** a model will produce a confident, well-structured forecast on request, and forecasts are the one thing it cannot ground. **Ask for indicators, not predictions.**

---

## 11.6 Failure modes

| # | Failure | Shows up as | Cost |
|---|---|---|---|
| 1 | **Killing on today's cost** | A use case cut with no reopening condition | *"Right idea, wrong year"* — and it looks identical to "bad idea" unless someone names the difference |
| 2 | **Waiting for the model to improve** | Perpetual deferral | The excuse dressed as a strategy; the data and evaluation assets never start compounding |
| 3 | **Investing in the commoditising layer** | Heavy spend on model work, none on data rights or gold sets | The moat that was never a moat |
| 4 | **Retrieval abandoned on context-window growth** | Citation capability lost | The single most consequential technical misinference in insurance AI |
| 5 | **Predictions instead of indicators** | Dated forecasts, publicly | Reputational, permanently |
| 6 | **Watch list becomes a reading habit** | Quarterly review with no decision attached | Attention, which is the scarce resource |
| 7 | **Reversibility spend cut as overhead** | Single provider, deterministic path decommissioned | The option to change your mind, sold cheaply |

---

## 11.7 Consulting lens

**The question this domain answers for a client**, and almost nobody asks it:

> *"What becomes economic in eighteen months that is not economic today — and what are we sequencing as though that were not true?"*

**The three-question diagnostic:**

1. *"Show me something you killed on cost. Does it have a reopening condition?"*
2. *"If model capability and cost converged tomorrow, what would still be yours?"*
3. *"What would have to happen for you to re-sequence?"* — if there is no answer, there are no indicators

### Three ranked options — a client planning a three-year AI investment

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Re-classify the portfolio into structural kills and cost-curve pauses**, and give every pause a written reopening condition and date | Cheap, fast, and recovers use cases that were merely early. Usually finds two or three |
| **2** | **Shift investment from model work to the durable layers** — data rights, workflow position, evaluation assets | The strategically correct move; unpopular with teams who enjoy the model work |
| **3** | **Build the indicator set** — 3–4 scenarios with trigger conditions, reviewed quarterly | Lowest immediate value, highest compounding; converts strategy from an annual event into a monitored position |

---

## 11.8 Defense drills

### Drill 1 — the CIO

> *"Why build retrieval now when context windows will make it obsolete?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **Separate the four reasons to retrieve.** Fit — yes, that goes away. **Citation, cost and precision — no.** In insurance the dominant reason is citation, and a bigger window does not tell you which clause the answer rests on | Strongest and technically decisive |
| **2** | **Cost it.** Stuffing full wordings into context on every query at production volume, versus retrieving — show the two numbers | Concrete; wins the FinOps-minded |
| **3** | **Concede the direction, keep the architecture.** Retrieval will do less work over time; the citation layer stays either way | Least confrontational; preserves the design |

### Drill 2 — the CFO

> *"Why are we paying for a model gateway when we've picked a provider?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"It buys the option to change our mind, and here's what that option is worth."** Cost of migrating without one, versus the gateway's cost. Plus cost attribution per use case, which you need anyway | Strongest — prices optionality rather than asserting it |
| **2** | **Frame it as resilience.** Multi-provider failover is a degradation rung; without it, a provider outage is a business interruption | Reframes from strategy to operational resilience, which has its own budget |
| **3** | **Point at the regulatory expectation.** Supervisors ask what happens if a provider withdraws in thirty days; the gateway is part of the answer | Effective in regulated environments; slightly compliance-flavoured |

### Drill 3 — the board

> *"Should we wait for the technology to mature before committing?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **Split the decision.** Wait on things that get cheaper and easier — model choice, autonomy rungs. **Do not wait on things that compound** — data rights, workflow position, evaluation assets, audit trails. **Waiting on the second set costs a year you cannot buy back** | Strongest; converts a binary into a portfolio and gives them something to say yes to |
| **2** | **Quantify the delay** ([Section 03 §3.4](./03-trust-adoption-fear-barrier.md#34-the-economics-of-inaction)) — including the feedback data that cannot be acquired retrospectively | Makes waiting a priced choice rather than a neutral one |
| **3** | **Agree the trigger.** *"What would have to be true for us to start?"* Write it down with a review date | Respects their caution while preventing indefinite drift |

---

## Exit checklist — Section 11

- [ ] I can name the seven curves and give the strategic implication of each. **(L2/L3)**
- [ ] I can explain why growing context windows do not remove the need for citation. **(L3/L4)**
- [ ] I can list the durable layers and say why the model is not among them. **(L4)**
- [ ] I can distinguish a structural kill from a cost-curve pause, and write the reopening condition. **(L4)**
- [ ] I can price the reversibility premium as a budget line. **(L4)**
- [ ] I can build an indicator set instead of a forecast. **(L3/L4)**
- [ ] I can run a one-page quarterly watch-list review that ends in a decision or one line. **(L3)**
- [ ] **I can say what becomes economic in 18 months that is not economic today, and sequence accordingly. (L3/L4 — the stopping condition)**

---

## 11.9 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | Inference cost per unit of capability falling steeply and repeatedly | B — general market observation | Directionally robust and widely evidenced; **do not quote a specific curve or multiple without a primary source** |
| 2 | Context windows growing; the fit/citation distinction | **Position**, technically grounded | The distinction is an argument, and a strong one |
| 3 | Durable advantage sits outside the model layer | **Position** — the register's, and this guide's | Argued from where scarcity sits; not measured |
| 4 | Agent reliability over long horizons as the gate for autonomy rungs 4–5 | **Position**, supported | Consistent with the verified agentic-AI research in [Section 08](./08-frontier-future-agenda.md#814-source-ledger) |
| 5 | Synthetic media and deepfaked FNOL evidence as a live claims-fraud vector | B | Widely reported; **verify specifics before citing loss figures** |
| 6 | The eight dated positions in §11.4.2 | **D — argued positions**, each with a falsifier | Evidence behind each is graded in the cited sections ([§08](./08-frontier-future-agenda.md), [§10](./10-ai-economics-value-realisation.md), [§19](./19-regulatory-requirements-by-region.md), [§22](./22-agentic-ai-product-management.md), [§29](./29-tools-mcp-integration-layer.md), [§39](./39-emerging-tech-and-sustainability.md)). **The thresholds in the falsifiers (a third; $100m; two quarters) are chosen, not derived** |

---

## 11.10 Further reading

| Where | What it adds |
|---|---|
| [Master roadmap §4.14](../insurance-ai-master-roadmap.md) | The register entry this expands |
| [Section 08 — The Frontier](./08-frontier-future-agenda.md) | *What* is coming, and the 2030 ranking |
| [Section 02 §2.5.5](./02-ai-product-strategy.md#255-real-options-thinking) | Real options — the logic anticipation runs on |
| [Section 10 §10.3](./10-ai-economics-value-realisation.md#103-compute-strategy-and-ai-finops) | Model routing and the cost curve in the business case |
| [Module 12 — The Frontier & Future of AI](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-12-frontier-future-of-ai.md) | Reading the technical frontier soberly |
| [Module 32 — Agentic AI Infrastructure](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-32-agentic-ai-infrastructure-ecosystem.md) | Future-proofing architecture; abstracting the model |

---

*Positions here are argued, not settled. Technology and pricing claims decay faster than anything else in this guide — re-verify before client use.*

→ Next: **[Section 12 — Consulting, GTM & Executive Craft](./12-consulting-gtm-executive-craft.md)**
← Back to **[Learning Guide home](./README.md)**
