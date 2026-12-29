# Section 32 — Generalization: Turning Field Work into Product

**The compounding layer · Thirty-second in the [build order](./README.md#build-order) · The section that decides whether a practice scales**

> **[Section 31](./31-the-engagement-scoping-to-exit.md) ends on a number: days-to-same-outcome, engagement over engagement.** If the third deployment costs what the first one did, nothing generalised — and a practice that does not generalise is a body shop with a good story. This section is the discipline that moves that number.
>
> **The T-shape stopping condition:** deep enough when you can **decide whether a piece of field work should become config, a service, or product — and defend it against the person who wants all three.** Too deep when you are writing the component yourself.

**The measured gap this closes.** Against the thirty-one sections before it:

| Term | Files, before this section |
|---|---:|
| `reusable asset` · `product feedback` | **0** |
| config vs service vs product | **0** |
| the generalization decision | **0** |

[Section 13](./13-core-modernisation-platform-strategy.md#135-ai-procurement--vendor-strategy) answers *build or buy*. This answers the question one layer earlier and one layer harder: **you already built it, for one customer — should it exist for everyone?**

---

## Visual overview — three destinations, and the cost of choosing wrong

```mermaid
flowchart TB
    F["<b>SOMETHING YOU BUILT<br/>IN THE FIELD</b><br/>for one customer,<br/>under deadline"]

    F --> Q{"<b>Seen it how<br/>many times?</b>"}

    Q -->|"once"| S["<b>LEAVE IT</b><br/>a solved problem,<br/>written down"]
    Q -->|"twice"| N["<b>NOTE IT</b><br/>record the pattern,<br/>build nothing"]
    Q -->|"three times +"| G{"<b>Is the variation<br/>real or habit?</b>"}

    G -->|"habit —<br/>names, order, layout"| C["<b>NORMALISE IT</b><br/>one implementation,<br/>a mapping at the edge"]
    G -->|"real —<br/>jurisdiction, LOB,<br/>data model"| P["<b>CONFIGURE IT</b><br/>an explicit,<br/>tested dimension"]

    style F fill:#78350f,color:#fff
    style Q fill:#1e3a5f,color:#fff,stroke-width:2px
    style G fill:#1e3a5f,color:#fff,stroke-width:3px
    style C fill:#14532d,color:#fff
    style P fill:#14532d,color:#fff
```

> **The second decision is the one that decides whether the product survives its third customer** — and [§32.3](#323-real-differences-and-habit-differences--the-inversion-that-kills-platforms) is the finding this whole section exists to deliver.

---

## 32.1 The three destinations

Every repeated piece of field work has exactly three honest endings, and they carry very different obligations:

| Destination | What it is | Who owns it | Cost to maintain |
|---|---|---|---|
| **Configuration** | The existing product already does it; this customer's variant is a setting | Product | Low — **if** the setting is tested |
| **Service** | Deliberately delivered by people, every time | The practice | Linear in headcount, **forever** |
| **Product** | Built once, shipped to everyone, versioned and supported | Product engineering | High up front; **falls per customer** |

**The failure is almost never choosing the wrong one deliberately.** It is choosing by default — building the same thing a fourth time because nobody counted, or promoting a one-off into a "platform capability" because it demoed well.

> **The honest test for the middle row, and it is the one that gets skipped:** *is this a service because judgement is genuinely required, or because nobody has generalised it yet?* **The first is a business model. The second is a backlog** — and calling the second the first is how a practice stops scaling while everybody feels busy.

---

## 32.2 The generalization test — four inputs, one decision

**Frequency alone is not enough**, which is why "we've done it three times" produces bad platform decisions. Score four:

| Input | Question | Weight |
|---|---|---|
| **Frequency** | How many customers, independently, needed this? | **Necessary, not sufficient.** Three is the floor |
| **Adjacency** | Is it close to what the product already does, or a new axis? | High adjacency = cheap. A new axis is a new product |
| **Architectural cost** | What does supporting it forever cost — surface, tests, upgrade paths? | **The most under-weighted input.** Every option is a permanent obligation |
| **Strategic direction** | Does it take the product where it is meant to go? | A capability that pulls against the roadmap is a fork with a friendly name |

**The rule of three, with the correction that makes it work in insurance:**

| Occurrence | Action |
|---|---|
| **First** | **Solve it.** Ship the customer's outcome; do not abstract |
| **Second** | **Note it.** Record it in the ledger with the variation. **Build nothing** — two could be coincidence, and in a market of thirty carriers, two is a small sample |
| **Third** | **Generalise it** — after running [§32.3](#323-real-differences-and-habit-differences--the-inversion-that-kills-platforms) on the variation |

> **Generalising at the second occurrence is the most common and most expensive error in this section.** You abstract against a sample of two, discover at the third customer that your abstraction was the wrong shape, and now you have a component with dependants and a design you cannot change. **Waiting costs one duplicated build. Being wrong costs the component's whole lifetime.**

**The instrument — the generalization ledger.** One row per candidate, maintained during delivery rather than reconstructed afterwards:

| Field | Example |
|---|---|
| Pattern | Bordereau column-mapping to a canonical schema |
| Customers seen at | 3 — two MGAs, one carrier |
| Effort each time | 6, 5, 4 days |
| Variation observed | Column names and order; **one had a genuinely different premium basis** |
| Real or habit? | **Habit**, except the premium basis |
| Destination | Normalise the mapping; **configure the premium basis** |
| Owner / status | Product · in roadmap Q3 |

**Maintained by the field, read by product.** Reconstructing it at planning time produces recollection, and recollection systematically over-weights the most recent customer.

---

## 32.3 Real differences and habit differences — the inversion that kills platforms

> ### The finding
>
> **Teams configure the habits and hard-code the reals. It is exactly backwards, and it is why insurance AI platforms collapse under their third customer.**

Every insurer believes it is different. **Most of what they point at is habit; a smaller, harder set is real** — and the two demand opposite treatment.

| | **Habit differences** | **Real differences** |
|---|---|---|
| **Examples** | Field names for the same concept · the order of review steps · report layouts · local vocabulary (`excess` / `deductible`) · which team does the handoff | **Regulatory jurisdiction** ([§19](./19-regulatory-requirements-by-region.md), [§26](./26-regulatory-requirements-apac.md)) · **line-of-business economics** ([§01](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) vs [§21](./21-life-health-economics.md)) · **carrier / MGA / broker / delegated authority** — who owns the data and the rights · **core data model** ([§13.4.1](./13-core-modernisation-platform-strategy.md#1341-the-landscape-by-archetype)) · distribution channel |
| **What they are** | Local convention, historically accreted, defended sincerely | **Structural.** They change what the product must *do*, not what it must *look like* |
| **Correct treatment** | **Normalise.** One canonical model, a thin mapping at the edge | **Configure explicitly**, as a named, tested dimension |
| **What happens if you invert it** | A configuration option per customer per field — **a combinatorial surface nobody can test**, and every upgrade is a regression hunt | A fork per jurisdiction or per line, and **the second jurisdiction costs what the first one did** |

**Why the inversion happens, and it is not stupidity.** Habit differences are **visible, immediate and voiced by the person in front of you** — an operator who wants the column called `Insured` rather than `Policyholder` is present, credible, and easy to satisfy with a setting. Real differences are **structural, silent, and surface at the launch gate** — nobody stands up in a workshop to say *"our regulatory classification differs"*, so it is discovered by an architecture that assumed it away.

**The test that separates them, and it takes one question:**

> ***"If this were different, would the product have to behave differently — or just present differently?"***

Presentation is habit; **behaviour is real.** A different field name is presentation. A different rule about who may sign a settlement is behaviour. **The first belongs in a mapping table nobody thinks about; the second belongs in a configuration dimension with its own test suite** and, per [§19.8](./19-regulatory-requirements-by-region.md#198-documentation-deltas-by-region), its own documentation delta.

**The insurance-specific list worth memorising**, because these five are the real ones and everything else is usually habit:

1. **Jurisdiction** — what must be documented, who is accountable, what may be automated
2. **Line of business** — the economics, and therefore the metric the product is optimising
3. **Position in the chain** — carrier, MGA, broker, coverholder: decides data ownership and rights
4. **Core data model** — what can be read, written and emitted
5. **Whether a human must sign** — which is [the boundary](./02-ai-product-strategy.md), and varies by jurisdiction and by line

---

## 32.4 High-signal product input — and why feature requests get ignored

**A feature request tells product what to build. It is the weakest possible input**, because it arrives as a solution from someone who saw one customer, and product cannot fund a sample of one.

| | A feature request | High-signal input |
|---|---|---|
| Says | *"We need bulk upload"* | What was **observed**, how **often**, what it **cost**, what they **did instead** |
| Evidence | One customer, one meeting | The [ledger](#322-the-generalization-test--four-inputs-one-decision) — frequency across customers, effort each time |
| Fundable? | No — it is an anecdote with a verb | **Yes** — it is a frequency with a cost attached |

**The five-field format that gets funded:**

| Field | Example |
|---|---|
| **Observation** | Handlers re-key bordereau columns before upload |
| **Frequency** | 3 of 4 delegated-authority customers; every monthly cycle |
| **Cost** | 4–6 consultant days per customer per engagement, plus ~2 customer days monthly, ongoing |
| **Workaround today** | A per-customer mapping script we hand-maintain |
| **What it unblocks** | Removes the largest single manual step; makes the pipeline demonstrable in pre-sales |

> **The rule:** ***product teams cannot fund anecdotes; they can fund frequencies.*** The field's job is not to propose the solution — it is to supply the **frequency and the cost**, which are the two things product genuinely cannot see from where it sits. Proposing the solution as well is optional, and often counter-productive, because it invites an argument about the design instead of a decision about the problem.

---

## 32.5 The asset ladder — and the rung everyone claims to be on

Reusable output is not one thing. It is five rungs, each roughly **three to five times** the cost of the one below, each requiring an owner:

| Rung | What it is | Owner | Failure if unowned |
|---:|---|---|---|
| **1** | **A note** — someone wrote down what they learned | Whoever wrote it | Goes stale silently; harmless |
| **2** | **A template** — fill-in-the-blanks | The practice | Mild drift |
| **3** | **A reference implementation** — working code, meant to be copied and modified | The practice | People copy the bugs too |
| **4** | **A component** — installed, versioned, supported | **Engineering** | ⚠️ **Worse than nothing.** People depend on it and nobody maintains it |
| **5** | **A product** — sold, with a roadmap and an SLA | Product | A commitment you cannot quietly withdraw |

> **"We have a platform" almost always means "we have a folder of rung-2 templates."** The claim is not dishonest; the ladder is just invisible until someone asks who patches it.
>
> **And rung 4 is the dangerous one.** A component with dependants and no owner is strictly worse than the templates it replaced, because the templates failed visibly at copy time and the component fails silently at upgrade time. **Do not create a rung-4 asset without a named engineering owner and a maintenance budget** — the correct answer is often to stop at rung 3 deliberately, and say so.

**The honest promotion rule:** *an asset moves up a rung when someone is funded to own it at the higher rung* — **not when it feels mature enough.**

---

## 32.6 The loop, and the five places it breaks

**Customer → field → product → roadmap → deployment.** It fails at every joint, and the fixes are different:

| # | Break | Looks like | Fix |
|---|---|---|---|
| 1 | **The field never writes it down** | Product "doesn't listen" | The ledger, maintained **during** delivery — five minutes weekly, not a retro |
| 2 | **Written as a feature request** | Triaged into a backlog and never seen again | The [five-field format](#324-high-signal-product-input--and-why-feature-requests-get-ignored) |
| 3 | **Product has no frequency data** | Roadmap driven by the loudest account | The ledger aggregated across engagements |
| 4 | **It ships and the field is not told** | Consultants still deploying the workaround | A release note aimed at the field, naming the ledger row it closes |
| 5 | **It ships and the field keeps the workaround** | The costliest and most invisible | The workaround is **deleted**, not deprecated. If it still exists, it is still used |

> **Break 5 is the one that quietly negates the whole discipline.** The generalisation was funded, built and shipped, and days-to-same-outcome did not move — because the people it was built for kept using the thing they trusted. **The ledger row is not closed when the feature ships. It is closed when the next engagement uses it and the effort figure falls.**

---

## 32.7 The boundary applied to generalization

| Activity | AI may **propose** | Only a named human may **decide** |
|---|---|---|
| Pattern detection across engagements | Cluster the ledger; surface repetition | **Whether a repetition is a pattern** |
| Real vs habit classification | Draft the split | **The call** — it depends on regulation and economics, not on text similarity |
| Roadmap input | Assemble frequency and cost evidence | **What gets funded** |
| Asset promotion | — | **Whether an owner exists.** No owner, no promotion |

> **The rule, in this section's form:** *a model may find the repetition; only a person can say whether the difference was real.* Real-versus-habit is a judgement about regulation, economics and accountability — and it is exactly the kind of judgement that looks like a text-similarity problem and is not.

---

## 32.8 Metrics

| Metric | Why |
|---|---|
| **Days-to-same-outcome** ([§31.7](./31-the-engagement-scoping-to-exit.md#317-pricing-margin-and-the-number-that-decides-whether-the-practice-scales)) | The outcome metric. Everything else is a leading indicator |
| **Ledger rows opened per engagement** | Whether the field is capturing at all |
| **Rows closed by a shipped capability** | Whether the loop completes |
| **Effort on a repeated pattern, engagement over engagement** | The only proof a generalisation worked |
| **Configuration options per customer** | ⚠️ **Rising means [§32.3](#323-real-differences-and-habit-differences--the-inversion-that-kills-platforms) is being inverted.** The best early warning available |
| **Rung-4 assets without a named owner** | Should be zero |

---

## 32.9 Failure modes

| # | Failure | Cost |
|---|---|---|
| 1 | **Generalised at the second occurrence** | Wrong abstraction, with dependants |
| 2 | **Habit differences configured** | Combinatorial option surface; every upgrade a regression hunt |
| 3 | **Real differences hard-coded** | A fork per jurisdiction; the second costs what the first did |
| 4 | **Service that is really an ungeneralised backlog** | Margin never improves; everyone is busy |
| 5 | **Rung-4 asset with no owner** | Silent breakage, worse than the template it replaced |
| 6 | **Feature requests instead of frequencies** | Field feels unheard; product cannot fund it |
| 7 | **Ledger reconstructed at planning time** | Recency bias — the loudest recent customer sets the roadmap |
| 8 | **Shipped, and the workaround survives** | The generalisation is paid for and not realised |
| 9 | **Everything generalised** | A configurable platform that fits nobody, and a demo that needs a consultant |

---

## 32.10 Consulting lens

**Five questions that assess whether a practice compounds:**

1. *"What did your third deployment of this cost, against your first?"* — **the whole section in one question.**
2. *"Where is the list of things you have built more than once?"*
3. *"How many configuration options does your product have, and how many are used by exactly one customer?"*
4. *"Which of your reusable assets has a named owner and a maintenance budget?"*
5. *"When product ships something the field asked for, how does the field find out?"*

**Question 3 is the diagnostic.** A high count of single-customer options is [§32.3](#323-real-differences-and-habit-differences--the-inversion-that-kills-platforms) inverted, visible in a config file, and it is measurable in an afternoon.

### Three ranked options — a practice at engagement four with nothing reusable

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Start the ledger now, retrospectively, across the four.** Two hours per engagement with the people who did them. **Then generalise only what appears three or more times, real-vs-habit tested** | **Strongest.** Cheap, evidence-based, and it produces a fundable roadmap input rather than an argument about platforms |
| **2** | **Extract the single highest-frequency asset** — usually the evaluation harness or the document pipeline — and fund an owner for it. One rung-4 asset, properly | Concrete, fast, and it risks picking on recollection rather than evidence |
| **3** | ⚠️ **Build the platform.** Abstract across all four now | Feels decisive; abstracts against a sample of four engagements chosen by sales rather than by pattern. **Usually the option that produces the platform that fits nobody** |

---

## 32.11 Defense drills

### Drill 1 — the practice lead

> *"We've built document extraction four times. Build it properly once and stop wasting money."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Agreed on the principle — and the question is which parts were the same."** Four builds, and the variation was column names in three of them and a **genuinely different premium basis** in the fourth. **Normalise the first, configure the second, and don't build a platform that treats them alike.** Then show the ledger rows | **Strongest.** Accepts the direction, supplies the discrimination, and prevents the version of "properly" that produces option overload |
| **2** | **Name the owner question first.** Building it properly makes a rung-4 component. Who maintains it, on whose budget? **Without that answer we are choosing a worse failure than the one we have** | Uncomfortable and correct; can read as obstruction if it leads |
| **3** | **Fund the extraction of one layer** — the evaluation harness — and measure days-to-same-outcome on engagement five before extracting more | Evidence-generating and slow; good when the lead is willing to be shown |

### Drill 2 — the customer

> *"Our process is different. We need it configured our way."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Some of it genuinely is, and I want to separate the two."** If it were different, would the product have to **behave** differently, or **present** differently? Presentation we map at the edge, this week. **Behaviour we configure properly, and that is a real conversation about your regulatory position and your line of business** | **Strongest.** It takes their difference seriously, delivers the easy half immediately, and moves the hard half to where it belongs |
| **2** | **Show the cost of the alternative.** Every per-customer option is one they inherit forever — slower upgrades, more regression risk, **their own future changes harder.** Frame it as their cost, not yours | Effective with a technical sponsor; can sound like refusal to a business one |
| **3** | ⚠️ **Configure it, and record it in the ledger as a habit difference** to be normalised later | Sometimes commercially necessary. **Only acceptable if it is actually written down** — otherwise it is the inversion, one customer at a time |

### Drill 3 — the product director

> *"The field keeps asking for things. None of it is fundable."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Because it arrives as requests rather than frequencies — that's our failure, not yours."** Here is the same ask in the fundable form: observed in 3 of 4 customers, 4–6 consultant days each, workaround is a hand-maintained script, and closing it removes the largest manual step. **Then ask what else they need to fund it** | **Strongest.** Takes the fault, supplies the fix in the same breath, and converts a standing grievance into a decision |
| **2** | **Offer the ledger as a standing input** — maintained during delivery, aggregated across engagements, reviewed at planning | Systemic and slower; the right second move after option 1 lands |
| **3** | ⚠️ **Ask what happens to shipped items.** If the field is not told, requests will keep arriving for things that already exist — **which looks like an unfundable field and is a broken loop** | Sharp, and it can land as blame-shifting unless option 1 has gone first |

---

## Exit checklist — Section 32

- [ ] I can place field work into config, service or product, and defend it. **(L3/L4)**
- [ ] I can run the four-input generalization test. **(L3)**
- [ ] I can explain why generalising at the second occurrence is the expensive error. **(L4)**
- [ ] I can separate real differences from habit differences with one question. **(L4 — the section's core)**
- [ ] I can name the five real differences in insurance. **(L3/L4)**
- [ ] I can convert a feature request into fundable product input. **(L3)**
- [ ] I can place an asset on the ladder and say who must own it. **(L3)**
- [ ] I can name the five places the loop breaks, and why break 5 is worst. **(L4)**
- [ ] I can spot the inversion in a configuration file. **(L3)**

---

## 32.12 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | Config / service / product as the three destinations | **Position** — a classification | Standard in services-to-product businesses; framed here for insurance AI |
| 2 | The rule of three, and generalising at two as the expensive error | **Position**, argued | A long-standing engineering heuristic. **The insurance justification — thirty carriers make two a small sample — is an argument, not a measurement** |
| 3 | **Real vs habit, and the inversion** | **Position** — the section's central claim and its least sourced | Derived from the guide's own regulatory ([§19](./19-regulatory-requirements-by-region.md), [§26](./26-regulatory-requirements-apac.md)) and economic ([§01](./01-insurance-economics.md), [§21](./21-life-health-economics.md)) treatments. **Offered as a diagnostic, and it is the part to argue with first** |
| 4 | The five real differences in insurance | **Position** | Each is defensible from a named section of this guide; **the claim that the list is complete is not made** |
| 5 | The asset ladder and "3–5× per rung" | **⚠️ D — illustrative** | The multiplier is a **rule of thumb, not a measurement**. The ownership argument is the durable part |
| 6 | Configuration-option count as an early warning | **Position**, and cheaply testable | Any practice can check it in an afternoon; that is what makes it worth stating |
| 7 | Break 5 — shipped capability, surviving workaround | **Position**, from the general adoption literature | Consistent with [§09.6](./09-ai-transformation.md#96-expansion--change-management-the-method). **Frequency not measured** |

---

## 32.13 Further reading

| Where | What it adds |
|---|---|
| [Section 31 §31.7](./31-the-engagement-scoping-to-exit.md#317-pricing-margin-and-the-number-that-decides-whether-the-practice-scales) | Days-to-same-outcome — the metric this section moves |
| [Section 13 §13.4](./13-core-modernisation-platform-strategy.md#134-ai-platform-strategy) | The platform test: can a second business unit build on it? |
| [Section 19 §19.8](./19-regulatory-requirements-by-region.md#198-documentation-deltas-by-region) | The documentation delta — a real difference, priced |
| [Section 21](./21-life-health-economics.md) | Why line of business is a real difference, not a habit |
| [Section 02 §2.3](./02-ai-product-strategy.md#23-the-allocation-model) | The portfolio view that funding decisions land in |
| [Section 09 §9.6](./09-ai-transformation.md#96-expansion--change-management-the-method) | Why break 5 happens, and what actually closes it |
| [Module 15 — Transformation & Consulting Playbook](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-15-transformation-and-consulting-playbook.md) | The engagement lifecycle this feeds back into |

---

*Nothing here is legal or commercial advice. Generalisation decisions carry contractual implications where customer-funded work is reused; confirm your position before productising anything built under a client engagement.*

→ Next: **[Section 33 — Document &amp; Multimodal AI: Getting the Text Out](./33-document-and-multimodal-ai.md)**
← Back to **[Learning Guide home](./README.md)**
