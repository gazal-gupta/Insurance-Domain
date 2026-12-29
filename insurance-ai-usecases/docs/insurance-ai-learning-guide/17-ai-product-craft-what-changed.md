# Section 17 — AI Product Craft: What Changed After the Register

**Not in the master roadmap · Written from a gap analysis against it · Full treatment**

> **Why this section exists.** The register was collated from five source plans, and it is excellent on *what to know about AI*. But five things in the AI PM's daily craft have **consolidated or changed shape** since those plans were written, and the register's framing of them is now the most out-of-date material in it — not wrong, but decomposed into line items that have since become single disciplines.
>
> This is the one section with **no register entry to expand.** It is written from the delta, and it is written for the **AI Product Manager** first — these are things you spec, budget and get asked about this quarter, not horizon items.
>
> **The stopping condition, by analogy with [Section 06](./06-ai-product-management.md):** deep enough when you can **specify each of the five in a PRD and defend the choice at a design review.**

**A caution stated up front, and it applies to this section more than any other:** this material moves fastest. Everything below is written as **mechanism and principle**, not as vendor feature, precisely so it survives the next release cycle. Re-verify specifics before client use.

---

## Visual overview — five line items that became disciplines

```mermaid
flowchart LR
    subgraph OLD["THE REGISTER'S FRAMING<br/><i>separate line items</i>"]
        direction TB
        O1["prompt engineering"]
        O2["context construction"]
        O3["memory"]
        O4["structured outputs"]
        O5["provider change control"]
        O6["human-in-the-loop"]
    end
    subgraph NEW["WHAT THEY BECAME<br/><i>disciplines you spec and budget</i>"]
        direction TB
        N1["<b>1 · Context engineering</b>"]
        N2["<b>2 · Memory &amp; state</b><br/><i>incl. erasure</i>"]
        N3["<b>3 · Deprecation as a<br/>scheduled product event</b>"]
        N4["<b>4 · Output reliability<br/>as an SLA</b>"]
        N5["<b>5 · Mid-trajectory<br/>handoff</b>"]
    end
    O1 --> N1
    O2 --> N1
    O3 --> N2
    O4 --> N4
    O5 --> N3
    O6 --> N5

    style N1 fill:#1e3a5f,color:#fff
    style N2 fill:#78350f,color:#fff
    style N3 fill:#7c2d12,color:#fff
    style N4 fill:#14532d,color:#fff
    style N5 fill:#4a044e,color:#fff
```

---

## 17.1 Context engineering — what replaced prompt engineering

**The register lists "prompt engineering" and "context construction" as separate topics.** In practice they have merged, and the merged discipline is larger than either: **deciding what information is in front of the model at the moment it acts, in what order, at what cost, and what happens when it does not all fit.**

**Why the reframe matters to a PM rather than only to an engineer:** prompt engineering sounds like wordsmithing, which sounds like something a build team does after the spec is written. Context engineering is an *architecture and budget* decision that belongs in the PRD, because it determines cost per transaction, latency, and the failure modes you will be explaining later.

### The four decisions

| Decision | The question | Insurance consequence |
|---|---|---|
| **Selection** | What goes in, and by what retrieval or rule? | Determines whether the answer is grounded in *this* submission's wording or a similar one |
| **Ordering** | Where in the window does each piece sit? | Material placed in the middle of a long context is attended to less reliably than material at the ends — so the **binder clause you are checking against belongs at a position you chose, not wherever the loop appended it** |
| **Compaction** | What happens when the work exceeds the window? | Summarise, drop, or externalise — and **each choice loses something specific.** Compaction that discards the audit trail is the dangerous one |
| **Isolation** | What must *not* be in context together? | Multi-tenant work: two coverholders' data in one window is a leakage incident waiting for a prompt that surfaces it |

### The insurance-specific rule

> **In a system whose output must be cited, context engineering is not an optimisation — it is the control that makes citation possible.** You cannot cite a clause you did not put in front of the model, and you cannot verify a citation against a context you did not record.

**The practical consequence for the PRD:** specify **what is retained in the audit trail alongside the output.** If you record the answer but not the context that produced it, you cannot reconstruct why the system said what it said — which defeats the audit trail's purpose at exactly the moment you need it ([Section 14 §14.7](./14-ai-failure-exit-recovery.md#147-remediation-and-redress--the-forgotten-cost)).

### 17.1.1 What did *not* dissolve — the prompt as product logic

**The reframe above is right and is routinely misread as "prompts stopped mattering".** They did not. Three things survived the merge intact, and all three are **product artifacts that change system behaviour without a code change** — which makes them the least-governed high-leverage surface in most AI products.

> **The property that should worry a PM, stated plainly:** ***the system prompt is the only part of a regulated insurance product that can be rewritten by someone who cannot code, in a text box, with no diff, no test and no release note.*** That is either the feature or the incident, and which one it is depends entirely on whether it sits under change control.

#### The four layers, and the rule that governs them

*"Prompt" collapses four things with different owners, lifetimes and risk. Separating them is the whole discipline.*

| Layer | Contains | Changes | Owner | Trust |
|---|---|---|---|---|
| **1 · System prompt** | Role, scope, **authority limits**, refusal conditions, tone, output contract, escalation triggers | Rarely, by release | **The PM**, with the same signer as any behaviour change | Trusted |
| **2 · Task template** | The instruction for *this* use case, with slots | Per use case, versioned | The PM / build team | Trusted |
| **3 · Few-shot examples** | Two to eight worked cases | Rarely; **treat as data, not text** — below | The PM with an SME | Trusted, and **see the leakage warning** |
| **4 · Retrieved context and user input** | The submission, the clause, the customer's words | Every single call | Nobody — it arrives | ⚠️ **Untrusted. Always** |

> **The rule that keeps the layers meaningful:** ***authority is declared in layer 1 and enforced in code.*** A system prompt saying *"never approve above £10,000"* is a useful instruction and **is not a control** — layer 4 is adversarial by construction, and an instruction in prose can be argued with ([§16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment), [§29](./29-tools-mcp-integration-layer.md)). The prompt states the intent so the model behaves well; **the gateway enforces the limit so the product is safe when it does not.** The two are not redundant — they fail in different circumstances, which is why both exist.

#### The system prompt is a regulated document, and nobody treats it as one

**In a claims or complaints context, the sentence *"be warm and reassuring"* is an instruction about how your firm communicates with customers in distress.** That is squarely within the FCA's Consumer Duty and the vulnerability expectations ([§17.2.2](#1722-the-vulnerability-exception--the-one-case-where-remembering-is-the-obligation), [§19](./19-regulatory-requirements-by-region.md)) — and unlike every other customer-communication artifact in an insurer, it usually reaches production without compliance ever reading it.

**Four instructions to look for, because each carries a regulatory consequence:**

| Instruction pattern | What it actually commits the firm to |
|---|---|
| *"Be reassuring / positive / confident"* | A tone stance in complaints and claims. **Reassurance about an outcome you have not decided is a misleading-communication exposure** |
| *"Do not mention…"* | A disclosure decision, made in prose, by whoever last edited the file |
| *"If unsure, give your best estimate"* | **The single most damaging line in a claims prompt.** It converts abstention into fabrication ([§04](./04-ai-evaluation-quality-assurance.md)) |
| *"Act as an experienced underwriter"* | An implied competence claim, and in some contexts an implied advice relationship |

> **The instrument, and it costs one meeting:** **the system prompt goes through the same review as any customer-facing wording.** Compliance reads it once at [Stage 3](./18-ai-product-process-documentation.md#stage-3--definition) and again on material change. **Most firms discover they should have done this when a prompt line appears in a complaint file.**

#### Prompts are deployable artifacts — the change-control table

| Property | The discipline | The anti-pattern it prevents |
|---|---|---|
| **Versioned** | In source control, with a semantic version recorded **on every logged transaction** | *"Which prompt produced this output in March?"* being unanswerable — the same question [§13](./13-core-modernisation-platform-strategy.md) asks about model versions, arriving from inside |
| **Diffed and reviewed** | A prompt change is a pull request | A word changed in a config table at 4pm on a Friday |
| **Evaluated** | Run against the [gold set](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) before release; a prompt change is a **behaviour change** | Regression discovered by customers |
| **Released and rollback-able** | Deployed with the release, revertible in minutes | *"We think we changed something last week"* |
| **Editable in production by nobody** | Live editing is the fastest incident in this section | A hot-fix that fixes one complaint and breaks the other 400 cases silently |

> **The one genuine advantage to protect:** a prompt change is **fast and completely reversible**, which makes it the cheapest lever you have when something is wrong in production. **That is a reason to make rollback excellent, not a reason to skip the gate** — the identical argument [§42.5](./42-the-data-flywheel.md#425-the-boundary-applied-to-the-flywheel) makes about threshold changes.

#### Few-shot examples are training data wearing a prompt's clothing

**Examples are the highest-leverage and least-governed content in the stack**, because they look like text and behave like a training set.

- **They encode the judgement of whoever picked them.** Four examples chosen by one senior adjuster install that adjuster's reserving instincts into every decision the system makes. That may be exactly what you want — **it should be a decision, made by name, not an artefact of who was free that afternoon.**
- ⚠️ **Never draw examples from the evaluation set.** An example in the context is an answer given to the model. Scoring it on that same case measures nothing, and it is the [leakage](./25-the-ml-layer-under-the-product.md) failure in a form the leakage audit does not look for, because nobody thinks of the prompt as training data. **Keep an explicitly excluded example pool.**
- **More is not better past a point** — examples consume the window on every call, so they are a recurring cost ([§28.5](./28-how-the-model-works.md#285-the-context-window--the-constraint-that-is-not-the-limit-printed-on-the-box)), and a long example set crowds out the retrieved evidence the answer is supposed to be grounded in.
- **Cover the boundary, not the centre.** Examples of routine cases teach little. **Examples of the near-miss — the case that looks approvable and is not — are where the leverage is**, and they come from the same hard-case pool that makes a gold set worth having.

> **The T-shape line for this subsection:** deep enough to **own the system prompt as a product artifact, specify its layers, put it under change control, and choose the examples.** Too deep when you are tuning phrasing for a benchmark score — that is optimisation against a metric, and [§04](./04-ai-evaluation-quality-assurance.md) explains why it stops predicting the product.

### Compaction is where the silent failures live

Long-running agent work exceeds any window eventually. When it does, something is discarded, and **the discard is usually invisible in the output.**

```mermaid
flowchart TB
    W["Work exceeds<br/>the context window"] --> C{"What gets<br/>discarded?"}
    C -->|"oldest turns"| R1["Loses the <b>original instruction</b><br/><i>the agent drifts from its brief</i>"]
    C -->|"summarised"| R2["Loses <b>specific figures</b><br/><i>the limit becomes 'a high limit'</i>"]
    C -->|"retrieved docs"| R3["Loses the <b>citation source</b><br/><i>the claim survives, its evidence does not</i>"]
    R1 --> D["<b>All three fail silently.</b><br/>The output is fluent and<br/>the loss is invisible"]
    R2 --> D
    R3 --> D

    style R3 fill:#7f1d1d,color:#fff
    style D fill:#7c2d12,color:#fff,stroke-width:3px
```

**R3 is the one that matters in insurance**, and it is the specific mechanism behind a class of "the model hallucinated a citation" reports. Frequently the model did not invent the citation — **it retained the claim after the supporting document was compacted away.** The control is the [deterministic citation re-read](./04-ai-evaluation-quality-assurance.md#422-citation-verification--the-pattern-to-teach-above-all-others), which catches it regardless of why it happened, and that is precisely why that control earns its place.

---

## 17.2 Memory and state — including the erasure problem

**The register lists "memory" as one bullet in the agentic topic list.** For a PM shipping anything that persists across sessions, memory is a set of product decisions with legal consequences.

### The four kinds, and who owns each

| Kind | Holds | Lifetime | The product question |
|---|---|---|---|
| **Working** | The current task's context | One task | What survives compaction ([§17.1](#171-context-engineering--what-replaced-prompt-engineering)) |
| **Session** | This conversation with this user | Hours | What the user sees, and can correct |
| **Persistent user** | Preferences, corrections, history | Indefinite | **Consent, correction, and erasure** |
| **Organisational** | Learned patterns across all users | Indefinite | **Whose data trained it, and who may benefit from it** |

### The mechanics — where memory physically lives, and who may write to it

*The four kinds above are a product taxonomy. Underneath them sit two storage tiers, and knowing which is which is what lets you answer "can we delete that?" without a meeting.*

| Tier | Where it lives | Size | Read cost | Who writes to it |
|---|---|---|---|---|
| **Core** — always present | **Inside the context window**, every call | Small — a paragraph or two | Free; it is already there | Usually the agent itself |
| **Archival** — fetched when needed | An external store, retrieved on demand | Unbounded | A retrieval, per use | The agent, the application, or both |

The system prompt is core memory by another name. Everything else is archival, and **the boundary between them is a budget decision** — core memory is charged on every single call ([§28.5](./28-how-the-model-works.md#285-the-context-window--the-constraint-that-is-not-the-limit-printed-on-the-box)), so a paragraph promoted into it is a recurring cost, not a one-off.

**Three mechanisms sit on top, and each is a product control point:**

| Mechanism | What it does | The decision it forces |
|---|---|---|
| **Compaction** | When context fills, summarise the older part and continue | **What must survive verbatim.** A summary of a claims conversation that drops the reserve figure is a defect that appears twenty turns later |
| **Just-in-time retrieval** | Fetch the fact at the moment of use rather than carrying it | Almost always correct in insurance — **the system of record stays the source of truth**, and the memory holds a pointer rather than a copy |
| **Self-editing memory** | The agent decides what to promote into core memory and what to discard | ⚠️ **The one that needs a boundary.** An agent choosing what to remember about a customer is making a retention decision |

> **The boundary applied to memory, and it is sharper than it first looks:** an agent may **propose** what is worth remembering; it may not **decide what is retained about a person.** Self-editing memory is a genuine capability and it is also an agent quietly setting its own retention policy — which is a thing your DPO believes is written down somewhere and signed.
>
> **The safe default in insurance:** core memory holds *process state* — where we are in the task, what has been checked. **Personal facts stay archival, in the system of record, retrieved per task and never promoted.** That single rule makes the erasure problem below tractable instead of architectural.

### The erasure problem — the one almost nobody has answered

> **What does a GDPR Article 17 erasure request mean when the fact about the data subject is embedded in an agent's persistent memory?**

Deleting a row in a database is well-understood. **Deleting a fact from a memory store that has been summarised, embedded, and used to shape subsequent behaviour is not** — and an insurer will be asked, because insurers process special-category data and receive erasure requests as routine business.

**The design positions available, and each has a real cost:**

| Position | How it works | Cost |
|---|---|---|
| **Don't persist personal data in memory at all** | Memory holds process state only; personal facts stay in the system of record and are retrieved per task | Loses the personalisation benefit. **Usually the right answer in insurance** |
| **Persist with provenance** | Every memory item is tagged to a source record, so erasing the record erases the derived memory | Real engineering cost; must be designed in from the start |
| **Segregate and rebuild** | Per-subject memory partitions that can be dropped and reconstructed | Expensive; workable for high-value relationships |
| **Assert that summarised memory is anonymised** | | **A legal position, not a technical one. Do not take it without counsel** |

**The PM's job here is to force the decision at definition time.** Retrofitting erasure into a memory architecture that assumed permanence is one of the most expensive rebuilds in this section — and per [Section 06](./06-ai-product-management.md#62-the-ai-product-canvas--15-fields), field 7 (data: *available, permissible*) is where it should surface.

### 17.2.1 Personalisation — deciding *what* the AI should remember about a person

*The tiers above say where memory lives. They do not say what belongs in it. That is a product decision with a regulatory edge, and in insurance the edge is closer than in almost any other industry.*

**Start from the value ladder, because the first two rungs deliver most of the benefit and carry almost none of the risk.**

| Rung | What is remembered | Value | Risk | Verdict |
|---|---|---|---|---|
| **1 · Process state** | Where we are in this task; what has been verified | High — removes re-authentication and repetition, the top two complaints in service AI | ~None | **Always build this.** Most of what customers call "it remembered me" is this rung |
| **2 · Declared preferences** | Contact channel, language, accessibility needs, communication timing | High | Low — the customer stated it | **Build.** Store as a stated preference with a date and a source |
| **3 · Interaction history** | Previous claims, prior contacts, unresolved issues | Moderate–high | Moderate — it is personal data with a retention clock | **Build with provenance**, per the table above |
| **4 · Inferred characteristics** | *"Appears to be a landlord"* · *"likely price-sensitive"* · *"probably a new parent"* | Moderate, and usually overestimated | **High** | ⚠️ **The boundary.** See below |
| **5 · Inferred vulnerability** | *"Shows signs of financial difficulty"* · *"may be bereaved"* | High **for the customer**, if acted on correctly | **Highest** | **Special case — §17.2.2** |

> **The asymmetry that governs rungs 1–4, and it is not a legal rule but it predicts complaints better than one:**
>
> ***Customers accept a firm remembering what they told it. They react badly to a firm remembering what it worked out.***
>
> The same fact lands completely differently depending on provenance. *"You told us you prefer email"* is service. *"We noticed you always open our emails at night"* is surveillance, and it is the same data class. **The design rule that follows: personalisation should be traceable to a statement the customer made, and where it is not, it should be invisible in the interface even if it is used internally.**

**The insurance-specific inversion, and the reason this cannot be lifted from consumer-tech practice:**

| In a consumer product | In insurance |
|---|---|
| Personalisation improves relevance | Personalisation that **changes the price or the terms is rating**, and is regulated as rating |
| Inferred segments are a growth tool | Inferred segments that correlate with protected characteristics are a **fairness exposure** ([§16.5](./16-reference-sections.md#165-fairness--bias-in-an-insurance-context--full-treatment)), whether or not you intended them as rating factors |
| More memory is better | More memory is a **larger erasure surface** and a longer retention justification |

> **The single sentence to hold:** ***the moment personalisation touches price, eligibility, or claim outcome, it stops being a UX feature and enters the pricing and model-risk regime*** — [§19](./19-regulatory-requirements-by-region.md), [§36](./36-model-risk-management.md), and the fairness treatment in §16.5. **Personalising *how* you serve someone is a product decision. Personalising *what* they are offered is an actuarial and regulatory one**, and the two get confused because the same memory store powers both.

**Four questions that settle a personalisation proposal in one meeting:**

1. **Did the customer state this, or did we infer it?** If inferred, can we show them what we hold and let them correct it?
2. **Does it change the price, the cover, the eligibility or the claim outcome?** If yes, this is not personalisation — route it to the pricing governance path.
3. **Would the customer be comfortable seeing it on screen?** If the honest answer is no, the value is probably not worth the complaint.
4. **What happens on erasure?** If the answer needs a meeting, the design is wrong ([§17.2](#172-memory-and-state--including-the-erasure-problem)).

### 17.2.2 The vulnerability exception — the one case where remembering is the obligation

**Rung 5 inverts every rule above, and it deserves its own treatment because getting it wrong fails a customer at the worst moment of their year.**

Under the FCA's Consumer Duty and the associated vulnerability guidance, a firm is expected to respond to a customer's circumstances. **A customer who disclosed a bereavement on Tuesday and has to disclose it again on Thursday has been failed by a system design decision** — and that failure is precisely the one that memory would fix.

**And yet it is the most sensitive category to store**: it is frequently special-category data, it is often inferred rather than declared, and a wrong flag persisting for years is its own harm.

**The workable position, stated as four rules:**

| Rule | Why |
|---|---|
| **Record the *disclosure*, not the *diagnosis*** | *"Customer stated they are recently bereaved on 12 March"* is a fact about a conversation. *"Customer is vulnerable"* is a classification the model should not be making alone |
| **Route on it, do not price on it** | It may change how the interaction is handled — warm transfer, extra time, no automated chase. **It may never change the commercial terms** ([§34](./34-conversational-voice-cx-ai.md)) |
| **Give it a review date, not a permanent flag** | Circumstances change. A flag without an expiry becomes a permanent label applied by a system to a person |
| **A human sets and clears it** | The model may **surface** a signal for a person to consider. It may not **write** the flag. This is the guide's boundary, at its sharpest |

> **The design test:** if your memory architecture can hold "prefers email" but cannot hold "told us about a bereavement, handle gently, review in 90 days", **it is optimised for the easy case and absent for the one that matters.**

---

### Organisational memory and the data-rights question

Memory learned across all users is a **[durable asset](./11-ai-evolution-anticipation.md#112-where-durable-advantage-sits-when-models-commoditise)** — and if you are using a vendor, the contract decides whether it is *your* asset or theirs. The clause to look for is not "who owns the data" but **"who owns the improvements derived from the data."** Those are different, and the second is the one that compounds.

---

## 17.3 Model deprecation as a scheduled product event

**The register has "provider change control" as a governance topic.** The stronger framing is a planning one:

> **Your product will be forcibly migrated to a different model on a timetable you do not control. That is not an incident. It is a recurring, schedulable event — and it belongs in the roadmap and the cost model.**

### What it means in practice

| Reality | Product consequence |
|---|---|
| Models are deprecated on the provider's schedule | Migration work recurs. Budget it as run-rate, not project |
| Behaviour changes between versions even when quality improves | **A "better" model can fail your gold set** because your prompts encode the old one's quirks |
| Notice periods are finite and sometimes short | Your re-baselining capacity must fit inside them |
| Pinning buys time, not exemption | Pinned versions are eventually withdrawn |

### The migration runbook — specify it once, reuse it every time

1. **Pin and record.** Model, version, prompt version, retrieval index version — the whole stack ([Section 04 §4.1.5](./04-ai-evaluation-quality-assurance.md#415-offline-vs-online-and-regression-for-probabilistic-systems))
2. **Run the gold set against the candidate** before switching. This is the entire reason the gold set exists
3. **Diff at case level, not aggregate.** An unchanged headline score can hide reversals in both directions
4. **Re-baseline deliberately**, and record that you did, so the next comparison is against the right reference
5. **Keep the previous version live** until the new one clears — the rollback rung must be real

> **The strategic point, which is why this belongs in the guide rather than in a runbook:** the migration cost is a **switching cost**, and switching costs are what vendor lock-in is made of. A team that has never rehearsed a migration does not know its own switching cost, and therefore cannot answer [Section 14's](./14-ai-failure-exit-recovery.md#148-operational-resilience-third-party-risk-and-regulatory-exit) thirty-day provider-withdrawal question. **Rehearsing migration is how you find out what the model gateway is actually worth.**

---

## 17.4 Output reliability as an SLA

**The register lists "structured outputs" and "function/tool calling" as capabilities.** The product framing is different: these are the mechanisms by which a probabilistic component acquires a **contract** with the deterministic systems around it.

| Old framing | Product framing |
|---|---|
| "The model returns JSON" | **The system guarantees a schema, or fails loudly** |
| "The model calls tools" | **The model requests an action; code decides whether to honour it** |
| "Sometimes it returns malformed output" | **Malformed output is a handled state with a defined behaviour** |

### Why this is the boundary, mechanised

The [Deterministic Boundary](./02-ai-product-strategy.md) is a design principle. Schema validation and tool-permission scoping are **how it is enforced at runtime**:

```mermaid
flowchart LR
    M["Model output"] --> V{"<b>Schema validation</b><br/>deterministic"}
    V -->|invalid| H["<b>Handled state</b><br/>retry · repair · escalate ·<br/><i>never pass through</i>"]
    V -->|valid| P{"<b>Permission check</b><br/>is this action in scope<br/>for this agent?</b>"}
    P -->|no| B["<b>Refused and logged</b>"]
    P -->|yes| A["Action executes"]

    style V fill:#1e3a5f,color:#fff
    style P fill:#1e3a5f,color:#fff
    style H fill:#78350f,color:#fff
    style B fill:#7f1d1d,color:#fff
```

**Both gates are code.** That is the point — and it is also the [primary defence against agent hijacking](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment), because an agent that cannot invoke an action is not made able to by any prompt.

**The acceptance criterion this produces**, in the [Section 06 form](./06-ai-product-management.md#63-probabilistic-acceptance-criteria): *"Every model output is schema-validated before use. Validation failure triggers one repair attempt, then routes to human review. **Invalid output is never passed through unvalidated, and the failure rate is monitored with an alert threshold.**"*

---

## 17.5 Mid-trajectory human handoff

**The register has "human-in-the-loop vs human-on-the-loop."** Both frames assume the human arrives at a **decision point**. Multi-step agent work breaks that assumption: the human is now asked to intervene *part-way through a trajectory they did not observe.*

### What the human needs, and almost never gets

| Need | Why | The failure without it |
|---|---|---|
| **What was I asked to look at, in one line** | They have no context | The reviewer reconstructs, slowly, or approves blind |
| **What has already happened** | Steps taken, tools called, what changed | They cannot tell what is reversible |
| **What is pending** | What executes if they approve | **They approve an action whose scope they do not know** |
| **What the system is unsure about** | The reason it stopped | They answer the wrong question |
| **What their options are** | Approve, amend, reject, escalate — **and what each does to the trajectory** | Reject becomes the safe default, and the value evaporates |

> **The accountability question this forces**, and it is a genuine extension of [Section 03's](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) review standard: **is the human accountable for the whole trajectory, or only for the step they were shown?**
>
> If the whole trajectory, they must be able to inspect it — which caps how long a trajectory may run before a checkpoint. **If only the step, that must be written down**, or the reviewer has been handed unbounded liability for work they never saw.

**The design rule that follows:** *trajectory length is bounded by reviewability, not by capability.* An agent that can run forty steps unsupervised should not, if the human asked to intervene at step thirty-nine cannot reconstruct the first thirty-eight. **Checkpoint frequency is an accountability decision, and it belongs to the PM.**

---

## 17.6 The boundary applied

| Activity | Model may **propose** | Only code / humans may **decide** |
|---|---|---|
| Context selection | Retrieve candidates, rank relevance | **What must be present** for a citable answer; what must never co-occur |
| Compaction | Summarise | **What may be discarded** — never the audit trail or the citation source |
| Memory writes | Propose what is worth remembering | **What persists about a person**, and for how long |
| Erasure | Identify candidate records | **The erasure decision and its legal sufficiency** |
| Migration | Diff gold-set results between versions | **Whether to migrate**, and when |
| Output validation | — | **Always deterministic.** A model must not validate its own schema |
| Handoff | Assemble the trajectory summary | **The intervention**, and what the human is accountable for |

> **The rule this section adds to the through-line:** the five disciplines above are all **mechanisms for enforcing the boundary at runtime** rather than merely stating it at design time. Schema validation, permission scoping, compaction rules and checkpoints are the boundary made executable — **and a boundary that exists only in a document is not a control.**

---

## 17.7 Metrics

| Metric | Reads | Warning |
|---|---|---|
| **Context utilisation** | How close to the window you run | Consistently near the limit → compaction is firing, and you may not know what it drops |
| **Compaction frequency** | How often work exceeds the window | Rising with no cost change is suspicious |
| **Citation-source retention rate** | Whether evidence survives compaction | **Below 100% on cited outputs is a defect, not a tuning issue** |
| **Schema-validation failure rate** | Output reliability | Rising after a model change is the migration signal |
| **Repair-attempt success rate** | Whether the handled state works | Falling means escalation volume is about to rise |
| **Handoff resolution time** | Whether reviewers can act | Rising → they cannot reconstruct the trajectory |
| **Handoff reject rate** | Whether reject is the safe default | High → the interface is not giving them enough to say yes |
| **Migration lead time** | Your real switching cost | Longer than a typical deprecation notice |
| **Memory erasure SLA** | Whether you can honour Article 17 | Undefined is the common answer, and it is not a safe one |

---

## 17.8 Failure modes

| # | Failure | Shows up as | Cost |
|---|---|---|---|
| 1 | **Citation source compacted away** | "Hallucinated" citations that were once real | Trust, and a governance claim |
| 2 | **Audit trail discarded in compaction** | Cannot reconstruct why the system acted | **Remediation becomes unbounded** ([Section 14 §14.7](./14-ai-failure-exit-recovery.md#147-remediation-and-redress--the-forgotten-cost)) |
| 3 | **Tenant data co-resident in context** | Cross-customer leakage | An incident, and a notifiable one |
| 4 | **Memory architecture assumes permanence** | Erasure request arrives; no mechanism | Expensive rebuild; regulatory exposure |
| 5 | **Deprecation treated as an incident** | Scramble, unbudgeted, under time pressure | Rushed migration ships an unvalidated model |
| 6 | **Prompts encode a specific model's quirks** | A better model fails the gold set | Migration cost multiplies |
| 7 | **Invalid output passed through** | Malformed data reaches a downstream system | Silent corruption of the system of record |
| 8 | **Model validates its own output** | Circularity | It passes on the day it fails |
| 9 | **Trajectory longer than reviewability** | Reviewers approve blind | Oversight is nominal — [Section 03's](./03-trust-adoption-fear-barrier.md#33-trust-engineering) rubber stamp, at agent scale |
| 10 | **Reject is cheaper than approve** | High reject rate, no value captured | The product runs and delivers nothing |

---

## 17.9 Consulting lens

**These five are diagnostic questions no generic AI consultant asks**, which makes them disproportionately useful in a technical review — each is short, specific, and separates teams that have shipped from teams that have demoed:

1. *"When the context window fills, what gets dropped — and does the citation source survive it?"*
2. *"An erasure request arrives for a customer your agent has memory of. Walk me through what happens."*
3. *"When did you last rehearse a model migration, and how long did it take?"*
4. *"What happens to a malformed model output — specifically?"*
5. *"Your agent stops at step thirty of forty. What does the human see?"*

**Question 2 is the one that most often produces silence**, and it is a live regulatory exposure rather than a hypothetical — which makes it a strong opening for a governance conversation with a DPO or CRO.

### Three ranked options — a team shipping agents with none of this specified

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Specify compaction and citation retention first.** It is the one with a silent, governance-relevant failure mode and the cheapest fix | Highest value per hour. Unglamorous |
| **2** | **Rehearse a model migration on a non-critical use case** — it prices your switching cost and validates the gold set at the same time | Two answers for one exercise |
| **3** | **Bound trajectory length to reviewability** and write the handoff interface spec | Reduces capability on paper; makes oversight real |

---

## 17.10 Defense drills

### Drill 1 — the DPO

> *"We've had an erasure request. Your AI has been remembering this customer for eight months. Delete it."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Here is exactly what we persist about a customer, and here is the mechanism."** If memory is provenance-tagged to source records, erasing the record erases the derived memory, and you can evidence it | Only clean answer. **Requires having designed it that way** |
| **2** | **"We don't persist personal data in agent memory."** Memory holds process state; personal facts are retrieved per task from the system of record, which already has an erasure path | The strongest *design* answer, and usually the right choice in insurance. Costs personalisation |
| **3** | **Escalate honestly.** *"We cannot cleanly guarantee this today. Here is what we can delete, what we cannot, and the remediation plan with a date."* | Uncomfortable, and far better than an assurance you cannot evidence. **Never assert that summarised memory is anonymised without counsel** |

### Drill 2 — the architect

> *"Why are you spending sprint capacity on schema validation? The model returns valid JSON almost always."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"'Almost always' is the problem, and validation is how the boundary becomes executable."** It is also the primary control against a malformed or injected structure reaching a system of record | Strongest — connects a small engineering task to the governance position the whole programme rests on |
| **2** | **Cost it.** One corrupted record in the system of record versus a day of work | Concrete; wins the pragmatic |
| **3** | **Point at migration.** Validation failure rate is the earliest signal that a model change broke something | Reframes it as monitoring rather than defence |

### Drill 3 — the sponsor

> *"The agent can handle the whole workflow end to end. Why are you adding checkpoints that slow it down?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Because trajectory length is bounded by reviewability, not by capability."** If the reviewer at step thirty-nine cannot reconstruct steps one to thirty-eight, they will approve blind — and we will have oversight on paper and none in fact | Strongest; makes the checkpoint an accountability decision rather than a performance tax |
| **2** | **Tie it to blast radius.** Checkpoint before the consequential steps only; the reversible ones run unsupervised | Practical compromise, usually the right shape |
| **3** | **Make it evidence-driven.** Start checkpointed, widen the interval as the disagreement data supports it — earned autonomy ([Section 08 §8.2](./08-frontier-future-agenda.md#82-agentic-insurance-and-the-autonomy-ladder)) | Slowest to full speed, strongest governance story |

---

## Exit checklist — Section 17

- [ ] I can explain why context engineering is an architecture decision, not wordsmithing. **(L3)**
- [ ] I can specify what survives compaction — and why the citation source must. **(L3/L4)**
- [ ] I can name the four kinds of memory and who owns each. **(L2)**
- [ ] I can walk an erasure request through an agent memory architecture. **(L4)**
- [ ] I can treat deprecation as a scheduled event with a rehearsed runbook. **(L3)**
- [ ] I can explain how schema validation and permission scoping make the boundary executable. **(L4)**
- [ ] I can specify a mid-trajectory handoff interface and say what the human is accountable for. **(L4)**
- [ ] I can argue that trajectory length is bounded by reviewability. **(L4)**
- [ ] **I can specify all five in a PRD and defend the choices at a design review. (L4 — the stopping condition)**

---

## 17.11 Source ledger

**This section has no register entry and no firm research behind it.** It is written from mechanism and from the patterns in this repository's own systems, and it is graded accordingly.

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | Context engineering has consolidated prompt engineering and context construction into one discipline | **Position** | A framing argument, not a finding. Argue it; do not cite it |
| 2 | Material in the middle of a long context is attended to less reliably than material at the ends | **B — general, widely reported** | Directionally robust and repeatedly observed; **magnitude varies by model — do not quote a figure** |
| 3 | Compaction discarding the citation source explains a class of "hallucinated citation" reports | **Position**, mechanistically argued | Plausible mechanism, not a measured attribution. **Say "frequently," not "usually"** |
| 4 | GDPR Article 17 erasure applied to agent memory is unresolved in practice | **Position** | **Nothing here is legal advice.** The four design positions must be reviewed by counsel; the fourth explicitly so |
| 5 | Deterministic citation re-read; guardrails that report `not_run`; deterministic verification of consequential claims | **✅ Verified — repo** | This repository's CI output |
| 6 | Deprecation cadence and notice periods | **B — general market practice** | **Varies by provider and changes. Verify against current provider terms** |

---

## 17.12 Further reading

| Where | What it adds |
|---|---|
| [Section 06 — AI Product Management](./06-ai-product-management.md) | The PRD and acceptance criteria these five feed into |
| [Section 04 — Evaluation](./04-ai-evaluation-quality-assurance.md) | Version pinning, the gold set as the migration instrument |
| [Section 14 — Failure & Recovery](./14-ai-failure-exit-recovery.md) | Provider withdrawal, switching cost, the audit trail |
| [Section 16 §16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment) | Permission scoping as the confused-deputy defence |
| [Section 11 §11.2](./11-ai-evolution-anticipation.md#112-where-durable-advantage-sits-when-models-commoditise) | Why organisational memory is a data-rights question |
| [Module 32 — Agentic AI Infrastructure](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-32-agentic-ai-infrastructure-ecosystem.md) | Orchestration, registry, identity, memory, observability |

---

*This section moves faster than any other in the guide. Everything is written as mechanism rather than vendor feature so it survives release cycles, but specifics must be re-verified before client use. Nothing here is legal or data-protection advice — the erasure positions in [§17.2](#172-memory-and-state--including-the-erasure-problem) require qualified counsel.*

→ Next: **[Section 18 — The AI Product Development Process & the Documentation Set](./18-ai-product-process-documentation.md)**
← Back to **[Learning Guide home](./README.md)**
