# Section 10 — AI Economics & Value Realisation

**Domain 7 · [Master roadmap §4.6](../insurance-ai-master-roadmap.md) · Tenth in the §18 build order**

> **Written tenth because it depends on two earlier sections.** [Section 01](./01-insurance-economics.md) supplies what a point of combined ratio is worth; [Section 04](./04-ai-evaluation-quality-assurance.md) supplies the mechanism that makes a claimed benefit provable. **This section builds the model and defends it.**
>
> **The T-shape stopping condition — vertical:** deep enough when you can **survive a CFO auditing your numbers line by line.** Too deep when you are building the actuarial model yourself.
>
> Rated **3/5 against 5/5.** The division of labour with Section 01 is worth stating up front so the two do not blur: **Section 01 is *size of prize*. This section is *the model, the cost side, and the proof*.**

---

## Visual overview — the shape of a defensible case

```mermaid
flowchart TB
    subgraph B["BENEFIT SIDE"]
        B1["Gross addressable"] --> B2["<b>× 4 corrections</b><br/>capacity≠cost · adoption ·<br/>ramp · non-uniform<br/>compressibility"] --> B3["<b>Risk-adjusted benefit</b>"]
    end
    subgraph C["COST SIDE — the half usually truncated"]
        C1["Platform &amp; licences"] --> C9["<b>Full TCO</b>"]
        C2["<b>Inference @ 3× volume</b>"] --> C9
        C3["Integration &amp; implementation"] --> C9
        C4["<b>Data remediation</b>"] --> C9
        C5["Change &amp; training"] --> C9
        C6["Governance &amp; model risk"] --> C9
        C7["Monitoring, eval, drift"] --> C9
        C8["<b>Funded fallback capacity</b>"] --> C9
    end
    B3 --> N["<b>3-year NPV · payback ·<br/>3 risk-adjusted scenarios</b>"]
    C9 --> N
    N --> P{"<b>PROOF</b><br/>baseline agreed <i>before</i> build ·<br/>attribution method chosen ·<br/>review date in the diary"}
    P --> V["<b>Booked benefit</b>"]
    P -.->|"missing"| U["<b>Real value,<br/>unprovable</b><br/><i>commercially the same<br/>as no value</i>"]

    style C8 fill:#78350f,color:#fff
    style C2 fill:#78350f,color:#fff
    style P fill:#1e3a5f,color:#fff,stroke-width:3px
    style U fill:#7f1d1d,color:#fff
```

---

## 10.1 The benefit side — beyond the four corrections

[Section 01 §1.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) applies the four corrections to the underwriting-copilot case and lands at £0.6–0.9m from a £1.5m headline. Two things to add here.

### The six benefit categories, and which ones a CFO will actually book

| Category | Bookable? | What it takes to book it |
|---|---|---|
| **Productivity** | **Only via a second decision** | Headcount out, or new business written |
| **Revenue uplift** | Yes | Conversion measured against a control |
| **Cost avoidance** | Sometimes | A cost that was *budgeted* and is now not spent |
| **Capacity release** | **No, on its own** | It is an *option*, not a benefit, until exercised |
| **Risk reduction** | Rarely as £ | Expressed as reduced expected loss or capital, needs actuarial sign-off |
| **Loss-ratio improvement** | Yes, and it is the big one | Controlled evaluation over a development period ([§10.5](#105-value-realisation--proving-the-ai-caused-it)) |

> **The single most useful distinction to bring to a CFO: capacity release is an *option*, not a benefit.** It has value — optionality genuinely does — but it does not appear in a P&L until someone exercises it. Presenting it as a booked saving is the fastest way to lose a finance audience, and presenting it correctly is a fast way to win one.

### Segmenting before applying a percentage

The fourth correction — *administrative time is not uniformly compressible* — is the one most often waved through. Do it properly:

| Component of "30% admin time" | Compressible by AI? |
|---|---|
| Reading and extracting from documents | **Highly** — this is the core of the value |
| Chasing brokers for missing information | Partly — gap *detection* helps; the chase still happens |
| Re-keying between systems | **Highly**, but often an integration fix is cheaper |
| Context-switching and interruption | Barely |
| Thinking, and judgement in progress | **Not at all — and it should not be** |

**Applying 50% to the whole 30% is the error.** Applying 70% to the two highly-compressible components and 10% to the rest lands somewhere quite different — and it is a number that survives a line-by-line audit, which is the stopping condition for this domain.

---

## 10.2 The cost side in full

**This is the half most business cases truncate**, and it is where a CFO audit finds the holes.

| Cost | Frequently missed because |
|---|---|
| AI platform and licences | — |
| **Inference cost per transaction, stressed at 3× volume** | Modelled at pilot volume; success is what breaks it |
| Integration | Assumed to be "just an API" |
| Implementation | — |
| **Data remediation** | Discovered mid-build, unbudgeted |
| Change management and training | Treated as a soft cost |
| **Governance and model-risk overhead** | Validation, documentation, independent review are real FTE |
| **Monitoring, evaluation and drift response** | Standing SME cost, not a one-off ([Section 04](./04-ai-evaluation-quality-assurance.md#48-economics-of-evaluation)) |
| **Re-work on model or vendor change** | The provider updates; you re-baseline. This recurs |
| **Funded fallback capacity** | **The line no other calculator carries** |

### 10.2.1 Contribution per user — the decomposition that answers "can this scale to 10 million?"

**The cost table above is a programme view. A product that serves customers directly needs the same arithmetic per unit**, because a feature can be strongly NPV-positive as a programme and structurally loss-making per user — and the two questions get answered with the same slide.

> **Revenue or benefit per active user** **−** inference **−** retrieval **−** tools and third-party calls **−** infrastructure **−** *the human support the AI generates* **= contribution**

| Line | Why it is usually wrong on first pass |
|---|---|
| **Benefit per active user** | Often a portfolio benefit divided by users. **Check it is attributable per user, not allocated** ([§10.5](#105-value-realisation--proving-the-ai-caused-it)) |
| **Inference** | Modelled on the happy path. **Retries, re-prompts and agent trajectories multiply it** — an agent averaging six model calls is six times this line ([§22](./22-agentic-ai-product-management.md)) |
| **Retrieval** | Embedding and vector search per query, plus re-ranking. Small per call and the call count is large |
| **Tools and third-party calls** | Per-lookup charges — bureau, sanctions, address, vehicle. **Frequently the largest variable line, and frequently omitted because it predates the AI** |
| **Infrastructure** | Gateway, storage, observability. Largely fixed, so it *improves* with scale — the only line that does |
| **⚠️ Support cost generated** | **The line that inverts cases.** A feature that produces one extra contact per twenty uses has added a human cost that scales linearly with success ([§34](./34-conversational-voice-cx-ai.md)) |

**Two properties worth holding, because they point in opposite directions:**

- **Inference and per-lookup costs scale linearly with users; infrastructure does not.** So contribution improves with scale **only if the linear lines are already below the benefit.** If they are not, **scale makes the loss bigger**, and no volume forecast rescues it.
- **The support line is the one that turns a demo into a bad business.** It is invisible at pilot volume, where the pilot team absorbs it ([§41](./41-operating-rhythm-and-sustainability.md)), and it appears at scale as a headcount request nobody connected to the AI launch.

> **The question to ask of any consumer-facing AI feature, in the room:** ***"At ten million users, is the marginal user profitable — and which line did we forget?"*** The answer is almost always *the third-party lookups* or *the support contacts*, and both are checkable in an afternoon.

### The two lines to fight for

**Inference stressed at 3× volume.** Unit economics that work at pilot volume can invert at production volume, and the failure is silent until the invoice. High-volume, low-value-per-transaction domains — personal-lines claims above all — are where this bites ([Section 01 §1.11](./01-insurance-economics.md#111-failure-modes--the-economics-specific-ones)).

**Funded fallback capacity.** Per the register's capacity-atrophy argument: *you cannot fall back to humans you have made redundant, or to skills that have decayed.* If the business case assumes the AI works and the operating model assumes it always will, those are the same document — and that is the problem. **The line that lands with a COO:** *"Your AI business case assumes the AI works. Your operating model should assume it sometimes doesn't. Right now those are the same document."*

---

## 10.3 Compute strategy and AI FinOps

**The decision that makes this product strategy rather than infrastructure:**

> *"A frontier model on every claim, or a small model on 90% with the frontier model reserved for exceptions?"*

```mermaid
flowchart TD
    T["An incoming transaction"] --> R{"<b>Router</b><br/>complexity · value ·<br/>confidence · severity"}
    R -->|"~90% routine"| S["<b>Small / cheap model</b><br/>low cost · low latency"]
    R -->|"~10% complex,<br/>high-value or<br/>low-confidence"| F["<b>Frontier model</b>"]
    S --> CK{"Confidence<br/>below threshold?"}
    CK -->|yes| F
    CK -->|no| OUT["Output"]
    F --> OUT

    style R fill:#1e3a5f,color:#fff,stroke-width:2px
    style S fill:#14532d,color:#fff
    style F fill:#78350f,color:#fff
```

**Why this is a *product* decision.** The routing threshold trades cost against quality, and where you set it depends on the acceptable error profile for the decision underneath ([Section 06 §6.3](./06-ai-product-management.md#63-probabilistic-acceptance-criteria)). That is a PM judgement informed by evaluation data, not an infrastructure default — and it should be revisited as the cost curve moves ([Section 11](./README.md#build-order)).

**The FinOps disciplines that matter:** cost per transaction as a tracked metric with an alert threshold · cost attribution per use case (needs the model gateway) · prompt-bloat monitoring — context grows silently and cost grows with it · retry-storm detection — a failure mode that is a *cost* event before it is a quality event · caching where outputs are stable.

**The honest framing for a client:** inference cost is falling steeply, so a use case that fails the business case on cost today may pass in 12–24 months. **That is a *pause with a reopening condition*, not a kill** ([Section 02 §2.9](./02-ai-product-strategy.md#29-failure-modes)) — and the condition should be written down with a number and a review date.

### 10.3.1 The 2026 cost curve — capability gets cheap while the frontier gets dearer

*Currency: 2 Oct 2026. Grade **B–C**: Epoch AI's own page was not fetchable, so these are search-reported. The ledger above says not to quote a curve without a primary source — **so model a range, do not assert a number.***

Two findings sit side by side, and they answer different questions:

| Finding | Reported by | Reading |
|---|---|---|
| The **price of reaching a fixed capability level** falls at a median of roughly **50× a year**, in a range of **9× to 900×**, and about **200×** for models released since 2024 | Epoch AI (as reported) | For a **fixed task**, cost collapses — fast, and unpredictably |
| The price of reaching a given **benchmark score** fell **5–10× a year** *while the cost of running the frontier rose 3–18×* | A 2026 benchmark-pricing study, arXiv 2603.28576 *(abstract-level, not read)* | If you keep buying **the best available model**, your bill can go **up** |

> **Both are true, and a business case has to say which one it is exposed to.** A use case that needs *a fixed capability* rides the falling curve. A product that always routes to the frontier — or an agent whose [trajectory](./22-agentic-ai-product-management.md#224-trajectory-economics--where-escalating-cost-actually-comes-from) grows longer as the model gets more capable — rides the rising one. **Price per token falling and cost per claim rising can both be happening in the same programme.**

**The practical use: set the reopening condition as a price, not a date.** §10.3 already says a case that fails on cost is a *pause with a reopening condition*. Here is why the condition must not be a calendar date:

| Illustration ⚠️ **D — constructed** | |
|---|---|
| Inference cost per claim at pilot | £0.60 |
| Break-even cost per claim | £0.35 — a **1.71×** reduction needed |
| If cost falls **10×/yr** | passes in **~2.8 months** |
| If cost falls **5×/yr** | passes in **~4.0 months** |
| If cost falls **2×/yr** | passes in **~9.3 months** |
| If cost does not fall for this task | **never** |

The same case reopens in under three months or in nearly ten, depending on a curve nobody can forecast. **So write the condition as *"reopen when a model at or above capability X is available at or below £0.35 per claim"***, review it quarterly, and **test on the cheaper tier first** — the capability that failed the case at £0.60 may well be delivered by a smaller model at £0.30.

**Three things not to do with this:** quote "50× a year" in a board paper without its range; assume a falling price per token means a falling cost per transaction; or hold a *kill* decision on the curve when a *pause* is the honest status.

### 10.3.2 Value per AI-assisted transaction — the unit that survives a change of model

*[§10.2.1](#1021-contribution-per-user--the-decomposition-that-answers-can-this-scale-to-10-million) divides by user. A finance partner will ask the other question: **what does one AI-assisted transaction earn or save, net of what it costs?*** — because a user count says nothing about whether volume is good news.*

**Value per AI-assisted transaction = (benefit per transaction − cost per transaction) × the share of transactions the AI actually touched.**

| Term | Components | Where it comes from |
|---|---|---|
| **Benefit per transaction** | Handling minutes saved × loaded cost **+** leakage avoided **+** conversion or retention uplift **+** error cost avoided | Measured against a holdout ([§10.5](#105-value-realisation--proving-the-ai-caused-it)) |
| **Cost per transaction** | Inference + retrieval + human review minutes + monitoring + a share of the fixed run cost | [§10.2](#102-the-cost-side-in-full) |
| **Touch rate** | Transactions where the AI output was used, ÷ all eligible transactions | The override log — an abandoned suggestion earns nothing |

**Worked illustration** *(graded D — constructed)*: a claims-triage assistant saves 9 minutes at a loaded £0.55 a minute (£4.95), avoids £1.80 of leakage and £0.40 of rework — £7.15 benefit. Cost: £0.35 inference and retrieval, £1.10 for the human check on the 30% reviewed, £0.30 monitoring and run-cost share — £1.75. Net **£5.40**. If the touch rate is 55%, the realised value is **£2.97 per eligible transaction**, not £5.40. At 120,000 transactions that is ~£356,000 a year, not £648,000 — **the gap is adoption, and it is the number a sponsor most often forgets to put in the case.**

**Three uses.** Compare use cases on one axis (a high-benefit, low-touch item can lose to a modest, high-touch one). Set the **price floor** of a vendor pricing per transaction: above benefit minus your own cost, you are subsidising the vendor. And watch the trend — **cost per transaction falls with the model curve, benefit per transaction rises with adoption; the lines crossing early is the real go/no-go signal.**

---

## 10.4 Building the model — outputs and scenarios

**Outputs:** ROI · NPV · payback · TCO (3-year and 5-year) · cost per transaction · net benefit · sensitivity analysis.

**Three risk-adjusted scenarios, always** — a single number signals you have never had one audited:

| Scenario | Adoption | Quality | Cost | Use |
|---|---|---|---|---|
| **Conservative** | Low, slow ramp | Threshold barely met | Stressed at 3× | **The one to lead with** |
| **Expected** | Planned | As evaluated | As modelled | The plan |
| **Optimistic** | High | Above threshold | Cost curve helps | The upside, clearly labelled |

**Lead with the conservative case.** A sponsor who sees the conservative number first and finds it still positive is convinced. One who sees the optimistic number first spends the rest of the meeting discounting everything you say.

### Sensitivity — test the two variables that actually move it

Most sensitivity analysis varies everything by ±10% and learns nothing. Vary the two that dominate:

1. **Adoption rate** — because benefits scale linearly with it and it is the variable you control least
2. **Volume** — because it drives inference cost *and* benefit, in opposite directions on margin

If the case is only positive at >80% adoption, that is not a business case, it is a bet on change management — and it should be presented as one.

---

### 10.4.1 The worked business case — submission extraction, three years

*The stopping condition for this domain is surviving a CFO auditing your numbers line by line. Here is the case for the [Section 06 PRD](./06-ai-product-management.md#631-the-worked-prd--submission-extraction-in-full), at the [Section 01 insurer](./01-insurance-economics.md#the-worked-example-used-throughout-this-guide) — built to be audited rather than admired.*

**Step 1 — segment before applying a percentage.** The fourth correction, done properly rather than waved through:

| Component of the 30% admin time | Share | Compressible | Contribution |
|---|---:|---:|---:|
| Reading and extracting from documents | 40% | 70% | 0.280 |
| Re-keying between systems | 15% | 70% | 0.105 |
| Chasing brokers for missing information | 20% | 30% | 0.060 |
| Context-switching and interruption | 15% | 10% | 0.015 |
| Thinking and judgement in progress | 10% | **0%** | 0.000 |
| **Weighted compressible fraction** | | | **0.460** |

`100 UWs × 30% admin × £100k = £3.0m addressable × 0.46 = £1.38m at full capability`

**Note what just happened.** A flat 50% assumption would have given £1.5m. Segmentation gives **£1.38m** — and, more importantly, it gives a number you can defend component by component when the CFO asks which part of an underwriter's day you are proposing to remove.

**Step 2 — adoption and ramp.** Adoption 72%, taken from the observed override and usage data rather than hoped for. Run-rate benefit **£0.99m**. Ramp 65% / 90% / 100%.

**Step 3 — the full case.**

| £000 | Year 1 | Year 2 | Year 3 |
|---|---:|---:|---:|
| **BENEFIT** — capacity released (expense) | **640** | **890** | **990** |
| *Growth from speed-to-quote* | *instrumented, **not claimed*** | | |
| **COSTS** | | | |
| Platform and licences | 120 | 120 | 120 |
| **Inference, stressed at 3× volume** | 45 | 45 | 45 |
| Integration and implementation | 280 | — | — |
| **Data remediation** | 60 | — | — |
| Change management and training | 90 | 25 | 25 |
| Governance and model-risk overhead | 70 | 70 | 70 |
| Monitoring, evaluation, drift response | 85 | 85 | 85 |
| Re-work on model or vendor change | 40 | 40 | 40 |
| **Funded fallback capacity** | **110** | **110** | **110** |
| **Total cost** | **900** | **495** | **495** |
| **Net** | **(260)** | **395** | **495** |
| **Cumulative** | **(260)** | **135** | **630** |

**3-year NPV at 10%: ≈ £462k. Payback: during year 2.**

**Step 4 — the three scenarios**, leading with the conservative one:

| Scenario | Adoption | Ramp | 3-yr NPV | Read |
|---|---:|---|---:|---|
| **Conservative** | 55% | Slower | **≈ (£90k)** | **Marginal. Lead with this** — a sponsor who sees it and still funds is committed |
| **Expected** | 72% | As modelled | **≈ £462k** | The plan |
| **Optimistic** | 80% | Faster, **growth arrow proven** at +1.5% bound premium | **≈ £1.9m** | Clearly labelled; the growth arrow is where the upside lives |

**Step 5 — sensitivity on the two variables that dominate.** Not everything ±10%:

> **Adoption is the break-even variable. The run-rate benefit must cover £495k of ongoing cost, so `£1.38m × adoption = £495k` → adoption must exceed ~36%.**
>
> **Below roughly 36% adoption this product never covers its own run rate, regardless of how good the model is.** That single line reframes the whole programme: **the binding risk is not quality, it is [permission and adoption](./03-trust-adoption-fear-barrier.md)** — and it tells you where to spend the next pound.

**Step 6 — the attribution plan, agreed before the build.** Baseline from the event log ([Section 05](./05-process-decision-intelligence.md)); comparison by **staged rollout**, each team its own before/after; the growth arrow tested against a holdout, because it is the assumption that converts an expense case into a growth one.

---

**The honest summary to give a CFO**, and it is the point of the whole exercise:

> *"At run rate this is worth about £1m of released capacity — **0.2 of a point of combined ratio, before cost**. It pays back in year two and returns roughly £460k of NPV over three. It is a real, provable, modest expense-ratio play. **It is not the loss-ratio initiative, and I would not present it as one** — that is a separate case, worth several times this, and slower to prove."*

**Three things that make this auditable rather than impressive:** the compressibility is segmented and each component is arguable · the cost side carries all ten lines including the two nobody else carries · and the growth benefit is **instrumented but excluded from the base case**, so the number cannot be accused of counting a hope.

---

## 10.5 Value realisation — proving the AI caused it

**The hardest and most credible thing you can bring to a value conversation**, and per the register the discipline that turns capability into *proven, booked* value.

| Element | The requirement |
|---|---|
| **Pre-agreed baseline** | Measured **before** the build, from the client's own systems ([Section 05](./05-process-decision-intelligence.md)) |
| **Attribution method** | Chosen before launch, not reconstructed after |
| **Controlled impact evaluation** | A comparison that isolates the AI from seasonality, mix and market |
| **Benefits realisation review** | **Scheduled before the build starts**, with a named owner |
| **Outcome-based commercial models** | Only where the evidence base supports the risk transfer |

### Choosing an attribution method

```mermaid
flowchart TD
    S(["Need to prove the AI caused it"]) --> Q1{"Can we <b>randomise</b><br/>or hold back<br/>a segment?"}
    Q1 -->|Yes| AB["<b>A/B or holdout</b><br/><i>strongest evidence</i>"]
    Q1 -->|No| Q2{"Is there a comparable<br/><b>untreated group</b>?<br/>another region, team,<br/>product line"}
    Q2 -->|Yes| DID["<b>Difference-in-differences</b><br/><i>controls for market-wide<br/>movement</i>"]
    Q2 -->|No| Q3{"Was rollout <b>staged</b><br/>across units over time?"}
    Q3 -->|Yes| SR["<b>Staged rollout</b><br/><i>each cohort its own<br/>before/after</i>"]
    Q3 -->|No| BA["<b>Before/after only</b><br/><i>weakest — confounded by<br/>seasonality, mix and market.<br/><b>Say so explicitly</b></i>"]

    style AB fill:#14532d,color:#fff
    style DID fill:#1e3a5f,color:#fff
    style BA fill:#7f1d1d,color:#fff
```

**Shadow mode is a free holdout.** During shadow running the model produces output nobody acts on — which is exactly a control group, generated at no operational risk. Per [Section 03 §3.5](./03-trust-adoption-fear-barrier.md#35-safe-to-fail-design) it is already the highest-value trust instrument; **it is also the cheapest attribution instrument you will ever get, and almost nobody uses it for that.**

### The loss-ratio attribution problem, stated honestly

Expense-ratio gains are measurable, attributable and quick. Loss-ratio gains are slow, noisy and contested — you may wait a full development period, and the actuary will reasonably argue it was the market, not your model.

**That is a measurement problem, not a value problem** — but commercially they are indistinguishable unless you solve it. **The only reliable solution is designing the comparison before the build**, which is why value realisation belongs in the PRD and not in a post-launch review.

### 10.5.1 What the public record shows about value realisation

*Currency: 2 Oct 2026. Grade **B–C** — Evident's findings as surfaced in search results; the underlying reports were not read.*

If this section's method is right — attributed, holdout-backed, touching the loss ratio — then **peer numbers should be rare, and they are.** The most systematic public tracker, the **Evident AI Index for Insurance**, covers 30 of the largest insurers in North America and Europe. Its 2026 findings, as reported:

- **AI-specialist roles grew 32% year on year** and now make up almost **one in fifty employees**.
- **Allianz overtook AXA** at the top of the ranking, and only three of the previous year's top five kept their place.
- In the first quarter of 2026, **only 18% of new use cases reported any outcome** — and **four in five of those were productivity gains.** No revenue uplift, customer-satisfaction or risk figures were reported for new Q1 deployments.

> **Read that last line carefully: public reporting is overwhelmingly about *activity and productivity*.** Value in the sense this section builds — attributed to the AI, against a holdout, in the ratio that matters — is almost never published. [§27.10.1](./27-end-to-end-agentic-claims.md#27101-what-insurers-publish--and-the-four-numbers-they-do-not) shows the same gap in the claims figures insurers *do* quote.

**So before you cite, or accept, a peer number — four questions:**

1. **What was measured?** Time, automation rate, complaints, or money paid.
2. **Against what?** A holdout, a prior period, or nothing stated.
3. **Over how long?** Cycle time moves in week one; settled amount takes quarters ([§4.3.5](./04-ai-evaluation-quality-assurance.md#435-offline-online-and-the-experiment-design-that-connects-them)).
4. **Who reported it?** The insurer, the vendor, or an independent tracker.

**And the opportunity this implies:** a client that can report its AI results **with the method** is publishing something almost nobody in the sector does. That is a credible, low-risk differentiator — and a reason to build the holdout in at the start.

---

## 10.6 The boundary applied to economics

| Activity | Model may **propose** | Only code / humans may **decide** |
|---|---|---|
| Baseline extraction | Narrate and summarise | **The figures** — deterministic from the event log |
| Benefit modelling | Draft the narrative; surface comparable cases | **All arithmetic**, and every assumption |
| Cost modelling | Enumerate cost categories you may have missed — a genuinely good use | The figures |
| Sensitivity | Suggest which variables dominate | The ranges |
| Attribution | Explain a variance in plain language | **The method, and the conclusion** |
| Booking a benefit | — | **Finance. Always** |

> **The rule, unchanged from [Section 01 §1.9](./01-insurance-economics.md#19-the-boundary-applied-to-economics):** the model may **read, summarise, draft and flag**; it may not **calculate anything that lands in a financial statement, a rate filing or a regulatory return.** A business case is on its way to becoming one of those.

---

## Metrics — running the case after it is approved

*Every other full-treatment section carries a metrics block and this one did not, which was an odd gap in the section about **numbers**. The reason it matters: a business case is approved once and then, in most organisations, **never checked again**. These are the metrics that make it checkable.*

| Metric | Why | Healthy | Reads against |
|---|---|---|---|
| **Adoption rate** vs. the case's assumption | The [break-even finding](#1041-the-worked-business-case--submission-extraction-three-years) makes this **the** number — below ~36% the product never covers its run rate | **Tracking to plan by month 6** | The adoption curve in the model |
| **Cost per transaction**, actual vs. modelled | Unit economics drift as volume and prompts grow | **Within 20%** of model | The cost side, [§10.2](#102-the-cost-side-in-full) |
| **Total run rate** vs. budget | The ten cost lines, actual | **Within 15%** | The full cost side |
| **Benefit realisation** vs. the four corrections | Whether claimed value appeared **after** compressibility, adoption, ramp and leakage | **Reported quarterly, by a finance owner** | [§10.1](#101-the-benefit-side--beyond-the-four-corrections) |
| **Attribution confidence** | Whether you can still say the AI caused it | **A holdout or staged comparison still exists** | [§10.5](#105-value-realisation--proving-the-ai-caused-it) |
| **Model-mix cost** | Routing drift toward expensive models is silent and common | **Mix stable, or moving deliberately** | [§10.3](#103-compute-strategy-and-ai-finops) |
| **Time to first realised benefit** | The gap between launch and money is where cases die | **Measured, and stated in the next case** | The ramp assumption |
| **Cases re-forecast after month 12** | The discipline metric | **100% of material cases** | — |

### The three that change a decision

> **Adoption, cost per transaction, and attribution confidence.** Everything else is reporting.
>
> - **Adoption below plan** is the signal to work on [permission](./03-trust-adoption-fear-barrier.md), not on model quality — and it is the most commonly misdiagnosed number in this guide, because a team looking at a quality dashboard will always find something to improve.
> - **Cost per transaction rising** while volume rises means the unit economics were wrong, not the forecast — and it compounds.
> - **Attribution confidence lost** — the holdout dissolved, the process changed underneath you — means every later benefit claim is an assertion. **Protect it deliberately; it decays by default.**

**The discipline that makes all of this real:** the business case names a **date and an owner for the first re-forecast**, in the case itself, before approval. A case with no re-forecast date is a case nobody intends to check.

---

## 10.7 Failure modes

| # | Failure | Detection | Cost |
|---|---|---|---|
| 1 | **Capacity counted as cost saved** | Which P&L line changes, and who owns it? | The whole benefit at the first review |
| 2 | **Cost side truncated** | Are all ten lines present? | The case inverts on audit |
| 3 | **Inference modelled at pilot volume** | Was it stressed at 3×? | Margin inverts on success |
| 4 | **Fallback capacity unfunded** | Is it on the cost side? | An outage becomes business interruption |
| 5 | **Single number, no scenarios** | — | Signals no number of yours has been audited |
| 6 | **Baseline reconstructed after the fact** | When was it measured? | Attribution is contestable and will be contested |
| 7 | **No attribution method chosen** | Was it in the PRD? | Real value, unprovable |
| 8 | **Case only positive above 80% adoption** | Sensitivity on adoption | A change-management bet presented as a business case |
| 9 | **Benefits review unscheduled** | Is there a date and an owner? | Nobody owns the number at twelve months |
| 10 | **Killed on today's inference cost** | Is there a reopening condition? | "Right idea, wrong year" — indistinguishable from a bad idea |

---

## 10.8 Consulting lens

**This is [AI Value Assurance](../ai-product-strategy-consultant-strategy.md) (offer ④), ongoing, CFO/CDO** — and the winning answer to the hostile objection *"prove the value."*

**The diagnostic questions:**

1. *"What was the baseline, and when was it measured?"*
2. *"What's on the cost side?"* — count the lines
3. *"At what adoption rate does this stop being positive?"*
4. *"How will you know the AI caused it rather than the market?"*
5. *"Who owns this number in twelve months?"*

**Question 1 does most of the work.** If the baseline was estimated after the build started, everything downstream is contestable — and the honest fix is to say so and rebuild it, not to defend it.

### Three ranked options — a client who cannot prove their AI value

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Establish the baseline retrospectively from the event log**, then design a forward comparison — staged rollout or holdout on the next cohort | Recovers attribution for the *next* increment; cannot fully fix the last one |
| **2** | **Re-scope the claim to what is provable.** Drop the loss-ratio claim, prove the expense and growth ones properly | Smaller number, defensible. Usually the right call |
| **3** | **Instrument and wait.** Set the comparison up now, report at the next development period | Most rigorous, slowest; only viable with a patient sponsor |

---

## 10.9 Defense drills

### Drill 1 — the CFO

> *"Walk me through this line by line. Start with the £2.4m."*

| | Response | Trade-off |
|---|---|---|
| **1** | **Lead with the corrections, unprompted.** *"Gross addressable is £3m. I've segmented the 30% because only two components are genuinely compressible, applied 72% adoption from the observed override rate, and ramped over eighteen months. That's £0.8m in year one, £1.6m at run rate. The cost side has ten lines including inference at 3× volume and funded fallback capacity."* | Strongest. Auditing your own number before they do is the whole stopping condition |
| **2** | **Offer the conservative scenario first** and let them find it still positive | Effective; slightly less impressive than option 1 |
| **3** | **Concede what is weak.** *"The loss-ratio line is the soft one — here's the attribution plan and when you'll know."* | Costs a little; buys credibility on every other line |

### Drill 2 — the sponsor

> *"Finance rejected the case. Can we just show the productivity number without all the caveats?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"They rejected it because the caveats were missing the first time."** A number with its corrections shown survives; one without them gets rejected twice, and the second rejection costs the programme | Direct; correctly locates the problem |
| **2** | **Re-scope to the provable.** Lead with growth or cost-avoidance, where attribution is clean and fast | Practical; usually gets a yes |
| **3** | **Ask finance what would convince them.** Frequently a smaller, verified claim with a named owner | Cheapest, and often the actual answer |

### Drill 3 — the Chief Actuary

> *"You're claiming two points of loss ratio. Prove the model caused it and not the rate increase we took in the same quarter."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"We can't, from before-and-after — which is why we built a comparison."** Present the holdout or diff-in-diff design agreed before launch, and the cohort definition | Only answer that survives. Requires the design to pre-exist |
| **2** | **Decompose.** Separate rate, mix and selection effects; show the selection component on a segment where rate did not move | Analytically honest; needs their cooperation, which asking for it usually earns |
| **3** | **Withdraw the claim and re-scope.** *"Then we don't claim it yet. Here's what we do claim, and here's when we'll know about the rest."* | Loses the headline; wins the actuary, who will be in every future room |

---

## Exit checklist — Section 10

- [ ] I can apply all four corrections and segment before applying a percentage. **(L3)**
- [ ] I can list all ten cost lines including inference at 3× and funded fallback. **(L3)**
- [ ] I can explain why capacity release is an option, not a benefit. **(L4)**
- [ ] I can design a model-routing threshold as a product decision. **(L3/L4)**
- [ ] I can build a 3-year NPV with three risk-adjusted scenarios. **(L3)**
- [ ] I can choose an attribution method and say why the weaker ones are weak. **(L4)**
- [ ] I can use shadow mode as a free holdout. **(L4)**
- [ ] I can distinguish a pause-on-cost-curve from a kill. **(L4)**
- [ ] **I can survive a CFO auditing my numbers line by line. (L4 — the stopping condition)**

---

## 10.10 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The £3m → £1.5m worked example and the four corrections | **Illustrative** | From the register; arithmetic chosen for clarity, not a benchmark |
| 2 | Inference cost falling steeply and repeatedly | B — general market observation | Directionally robust; **do not quote a specific curve without a primary source** |
| 3 | Model routing as a cost-control pattern | Practice | Widely used; the *thresholds* are always use-case specific |
| 4 | Capacity atrophy and funded fallback | **Position** — the register's | Argued, not measured. The strongest line in the section and the least evidenced |
| 5 | BCG estimate (30 June 2026, portfolio management only): agentic AI could improve combined ratio 1%–2.5% | C | Useful as a benchmark to interrogate, per [Section 01](./01-insurance-economics.md#113-defense-drills) |
| 6 | Epoch AI: price to reach a fixed capability falls 9×–900×/yr, median ~50×, ~200× for post-2024 models | **B–C** ⚠️ | `epoch.ai/data-insights/llm-inference-price-trends` — **blocked**; reported consistently across several 2026 summaries. **Model a range; do not assert the median** |
| 7 | A 2026 study: benchmark-level price fell 5–10×/yr while the cost of running the frontier rose 3–18× | **C** | arXiv 2603.28576 — **abstract-level, not read** |
| 8 | The £0.60 → £0.35 reopening arithmetic (2.8 / 4.0 / 9.3 months) | **D — constructed** | The arithmetic is exact (12·ln(1.714)/ln k); the inputs are chosen |
| 9 | Evident AI Index for Insurance 2026: roles +32%, ~1 in 50 employees; Allianz leads; 3 of top 5 retained | **B–C** | `evidentinsights.com/insights/insurance-ai-index-2026-report` — as surfaced in search |
| 10 | Evident Q1 2026: 18% of new use cases reported an outcome; 4 in 5 of those productivity | **B–C** | `evidentinsights.com/insights/insurance-use-case-trends-q1-2026` — as surfaced in search |
| 11 | "Public reporting is about activity, not attributed value" | **D — argued reading** | Follows from row 10, and from the §27.10.1 table |
| 12 | Value per AI-assisted transaction formula and the £2.97 illustration | **D** — constructed | Every input chosen; the structure (benefit − cost, scaled by touch rate) is the durable part |

---

## 10.11 Further reading

| Where | What it adds |
|---|---|
| [Master roadmap §4.6](../insurance-ai-master-roadmap.md) | The register entry this expands |
| [Section 01 — Insurance Economics](./01-insurance-economics.md) | Size of prize; what a point is worth |
| [Section 04 — Evaluation](./04-ai-evaluation-quality-assurance.md) | The proof mechanism this section spends |
| [Section 05 — Process Intelligence](./05-process-decision-intelligence.md) | Where the baseline comes from |
| [Framework 5 — AI Business Case Calculator](../insurance-ai-product-strategy-program/frameworks.md#framework-5--ai-business-case-calculator) | The runnable instrument |
| [Module 26 — Business Case & Value Engineering](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-26-business-case-value-engineering.md) | The 3-year NPV model, worked |
| [Module 35 — Causal AI](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-35-causal-ai-advanced-analytics.md) | Diff-in-diff, RDD, IV, uplift modelling |

---

*All figures are illustrative. Nothing here is legal, regulatory, accounting or actuarial advice.*

→ Next: **[Section 11 — AI Evolution & Strategic Anticipation](./11-ai-evolution-anticipation.md)**
← Back to **[Learning Guide home](./README.md)**
