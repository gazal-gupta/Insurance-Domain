# Section 46 — Choosing the Pattern: Is This an AI Problem, and Which Kind?

**The decision front-end · Forty-sixth in the [build order](./README.md#build-order) · From a vague complaint to a pattern you can defend, in fifteen minutes**

> **Every section before this one teaches a technique, a control or a product. A client does not arrive with a technique. They arrive with a sentence — *"claims leakage is up"*, *"we need GenAI for underwriting"* — and the first fifteen minutes decide whether the next six months are spent on the right thing.**
>
> **The T-shape stopping condition:** deep enough to take an ambiguous problem and, **in fifteen minutes, produce four things — a root-cause decomposition, a verdict on whether AI is appropriate and why, a pattern or combination with its autonomy rung, and the three questions that would change the answer.** Too deep when you are choosing a vendor, a model or a framework.

**The measured gap this closes.** Against the forty-five sections before it:

| Term | Hits, before this section |
|---|---:|
| `AI pattern` · `pattern selection` · `AI or not AI` | **0** |
| `diagnostic engine` | **0** |
| `optimisation` as a technique (`solver`, `linear programming`, `operations research`) | **0** |
| `process problem` · `redesign the process` — the gate *before* any technology | **0** |
| `computer vision` | 3, none on a selection map |
| `data problem` | 4, in three unrelated places |

**What existed, and why it was not enough.** Selection guidance was spread across **four partial instruments that were never joined**: [§16.1](./16-reference-sections.md#the-boundary--the-model-selection-decision-tree)'s four-question model tree, [§16.2](./16-reference-sections.md)'s seven use-case questions, [§22.2](./22-agentic-ai-product-management.md#222-the-agent-or-not-decision)'s agent-or-not flow, and [§35.1](./35-model-families.md#351-the-mapping--problem-shape-to-family)'s map from problem shape to ML family. **None of them asks whether the problem is a data problem or a process problem first. None puts optimisation, computer vision, document AI or retrieval on the same map as the rest. And none is written in the words a client uses.** This section joins them and fills the gaps; it does not replace them.

---

## Visual overview — the chain, and the four gates that come before any pattern

```mermaid
flowchart TD
    A["<b>1 · OUTCOME</b><br/>which ratio, which KPI"] --> B["<b>2 · DECISION</b><br/>what is being decided,<br/>by whom, how often"]
    B --> C["<b>3 · PROCESS</b><br/>where the friction is"]
    C --> G0{"<b>GATE 0</b><br/>Is the stated problem<br/>the real one?"}
    G0 -->|"no — restate"| A
    G0 -->|"yes"| G1{"<b>GATE 1 · DATA</b><br/>Can an expert with this<br/>data decide consistently?"}
    G1 -->|"no"| FIXD["<b>Fix the data first</b><br/>§23 · §37"]
    G1 -->|"yes"| G2{"<b>GATE 2 · PROCESS</b><br/>Is the work needed<br/>at all?"}
    G2 -->|"no"| FIXP["<b>Redesign first</b><br/>§05"]
    G2 -->|"yes"| G3{"<b>GATE 3 · RULES</b><br/>Can deterministic rules<br/>or workflow do it?"}
    G3 -->|"yes"| RULE["<b>Rules · workflow ·<br/>integration</b>"]
    G3 -->|"no"| P["<b>4 · PATTERN</b><br/>predict · interpret · retrieve ·<br/>see · optimise · act"]
    P --> R["<b>5 · RUNG</b><br/>how much authority<br/>(§22.5)"]
    R --> K["<b>6 · CONTROL · ECONOMICS · SCALE</b><br/>§04 · §36 · §10"]

    style G0 fill:#1e3a5f,color:#fff
    style G1 fill:#1e3a5f,color:#fff
    style G2 fill:#1e3a5f,color:#fff
    style G3 fill:#1e3a5f,color:#fff
    style FIXD fill:#78350f,color:#fff
    style FIXP fill:#78350f,color:#fff
    style RULE fill:#14532d,color:#fff
    style P fill:#0f172a,color:#fff,stroke-width:3px
```

> **The organising claim, and the reason the gates are drawn before the pattern:**
>
> ***The commonest correct answer to "we need AI for this" is "not yet, and not first."*** A pattern chosen before the data and process gates is a solution to a problem nobody confirmed — and the pilot that follows will be judged on a result the technique was never able to produce.

---

## 46.1 The master chain

*One sequence, and a pointer to the section that owns each link. It is the order in which a problem should be interrogated, and the order in which a proposal should be defended.*

| Link | The question it answers | Owned by |
|---|---|---|
| **1 · Outcome** | Which ratio moves — loss, expense, growth, control? | [§01.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide), [§16.2](./16-reference-sections.md) |
| **2 · Decision** | What exactly is decided, by whom, how often, at what cost of error? | [§05.3](./05-process-decision-intelligence.md#53-decision-intelligence--and-the-question-that-reframes-an-entire-programme) |
| **3 · Process** | Where does the friction sit — and is the work needed at all? | [§05](./05-process-decision-intelligence.md) |
| **4 · Data** | What exists, in what state, with what rights? | [§23](./23-data-product-management.md), [§37](./37-ai-ready-data-pipelines.md) |
| **5 · Pattern** | Which technique, or which combination? | **This section** |
| **6 · Product** | What does the user do differently? | [§06](./06-ai-product-management.md) |
| **7 · Control** | What may it decide, what proves it works, what happens when it fails? | [§04](./04-ai-evaluation-quality-assurance.md), [§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works), [§36](./36-model-risk-management.md) |
| **8 · Economics** | What does it cost and return, honestly counted? | [§10](./10-ai-economics-value-realisation.md) |
| **9 · Scale** | How does one product become fifty without becoming fifty risks? | [§09](./09-ai-transformation.md), [§41](./41-operating-rhythm-and-sustainability.md) |

> **Note the position of data.** The chain puts it before the pattern, not after — because *what data exists* eliminates patterns, and discovering that in month four, after the pattern was sold, is the failure [§45](./45-the-end-to-end-build-pipeline.md) calls moving your dependencies behind a wall.

---

## 46.2 The diagnostic card — twelve questions, in order

*Run aloud, in this order, with the client in the room. Each question is answered by an instrument the guide already holds; the card's job is the sequence.*

| # | Ask | Why this position in the order | Where the answer is built |
|---|---|---|---|
| **1** | **What business outcome are we trying to change?** | A problem without a ratio is a preference | [§01.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) |
| **2** | **What decision is made today?** *(quote, decline, refer, pay, investigate, escalate)* | Technology attaches to decisions, not departments | [§05.3](./05-process-decision-intelligence.md#53-decision-intelligence--and-the-question-that-reframes-an-entire-programme) |
| **3** | **Who makes it?** | Determines the interface, the accountability and the adoption problem | [§03.2](./03-trust-adoption-fear-barrier.md) |
| **4** | **What makes it hard?** *(volume, unstructured input, missing data, inconsistency, rule complexity, cognitive load)* | **This is the question that selects the pattern** — the others constrain it | This section, §46.5 |
| **5** | **What type of problem is it?** *(predict · classify · generate · retrieve · reason · optimise · automate)* | Only now, after four, is the vocabulary useful | §46.4 |
| **6** | **What data exists — structured, unstructured, external?** | Eliminates patterns | [§23](./23-data-product-management.md) |
| **7** | **What accuracy is economically acceptable?** | "90%" is useless in one place and excellent in another | [§25.1](./25-the-ml-layer-under-the-product.md#251-why-95-accuracy-is-not-a-product-claim), [§04](./04-ai-evaluation-quality-assurance.md) |
| **8** | **What does being wrong cost, and can it be undone?** | Sets the rung, which sets the architecture | §46.6, [§16.2 Q4](./16-reference-sections.md) |
| **9** | **Does AI assist, recommend, decide or act?** | A design decision, not a description | [§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works) |
| **10** | **Which controls are mandatory?** *(approval, audit trail, explainability, thresholds, override)* | Controls are part of the product, not a review at the end | [§18](./18-ai-product-process-documentation.md), [§36](./36-model-risk-management.md) |
| **11** | **What is the measurable financial benefit, after the four corrections?** | "40% productivity" is a claim, not a benefit | [§10](./10-ai-economics-value-realisation.md) |
| **12** | **What happens if it is unavailable or wrong?** | A mature product always has a fallback | [§14.4](./14-ai-failure-exit-recovery.md#144-fallback-architecture--designed-not-improvised) |

> **Where this differs from the seven questions in [§16.2](./16-reference-sections.md):** those evaluate a *use case* already on the table (ratio, value density, boundary, blast radius, unit economics, proof, failure mode). The twelve here run earlier and wider: they begin with the complaint and end with the choice. **Questions 1, 8, 11 and 12 are the seven restated at the point of decision.**

### 46.2.1 A fifteen-minute run — "we need GenAI for underwriting"

*A worked pass, to show the card is a procedure and not a poster. **Everything quantitative below is chosen to show the shape (grade D).***

| Minutes | Question | What is established |
|---|---|---|
| **0–3** | 1–2 | The outcome is **quote capacity and response time on Specialty property**, not "GenAI". The decision is **quote / decline / refer / request information.** Today the broker waits three days for a first response |
| **3–6** | 3–4 | Underwriters decide. What makes it hard: **40–80-page submissions in six formats**, re-keyed into the rating system. Judgement is not the bottleneck; reading is |
| **6–9** | Gates 1–2 | Data: can two underwriters, given the same pack, extract the same four rating fields? *Test it.* If they disagree 20% of the time, the gold set is the first deliverable ([§04.1.4](./04-ai-evaluation-quality-assurance.md#414-ground-truth-where-experts-disagree)), not the model. Process: how much of the three days is **waiting for the broker's missing information**? If most, the fix is a completeness check at intake, and AI is the smaller lever |
| **9–12** | 5–7 | Reading and extracting is **document AI + a language model**; checking appetite is **deterministic rules** ([§16.2's value-density chart](./16-reference-sections.md)); pricing stays in the rating engine. **Not an agent** — the sequence of steps is knowable ([§22.2](./22-agentic-ai-product-management.md#222-the-agent-or-not-decision)) |
| **12–15** | 8–12 | Rung 3: it drafts and stages; the underwriter commits. KPI: time to first response and quotes per underwriter. Fallback: manual path stays live. **The three questions that would change the answer:** *what share of the delay is broker-side? do two underwriters agree on the extract? is appetite written down anywhere?* |

> **The output is one sentence:** *"This is a document-extraction and summarisation product feeding deterministic appetite rules, at rung 3, measured on time to first response — conditional on the broker-wait share being under half."* **It can be wrong, and it says what would show it.** That is the difference between a hypothesis and a pitch.

---

## 46.3 The AI-or-automation test — and why the two gates people skip come first

```mermaid
flowchart TD
    S(["A problem a client has stated"]) --> Q0{"<b>0 · Is it the real problem?</b><br/>Does fixing it move the ratio?"}
    Q0 -->|"no"| RS["<b>Restate it</b>"]
    Q0 -->|"yes"| Q1{"<b>1 · A data problem?</b><br/>Missing, unlinked, or experts<br/>disagree on the answer"}
    Q1 -->|"yes"| D["<b>Fix data · build ground truth</b><br/>then return"]
    Q1 -->|"no"| Q2{"<b>2 · A process problem?</b><br/>Rework, handoffs, steps that<br/>need not exist"}
    Q2 -->|"yes"| PR["<b>Redesign the process</b><br/>then return"]
    Q2 -->|"no"| Q3{"<b>3 · Deterministic?</b><br/>A rule or table gives<br/>the right answer"}
    Q3 -->|"yes"| RU["<b>RULES / WORKFLOW</b>"]
    Q3 -->|"no"| Q4{"<b>4 · Needs prediction?</b><br/>Labelled history,<br/>stable target"}
    Q4 -->|"yes"| ML["<b>ML</b><br/>classify · regress · rank ·<br/>survive · forecast"]
    Q4 -->|"no"| Q5{"<b>5 · Needs interpretation<br/>of unstructured input?</b>"}
    Q5 -->|"yes"| GE["<b>DOCUMENT AI / GenAI</b><br/>+ <b>RAG</b> if it needs<br/>current external knowledge"]
    Q5 -->|"no"| Q6{"<b>6 · Choosing among<br/>constrained options?</b>"}
    Q6 -->|"yes"| OP["<b>OPTIMISATION</b>"]
    Q6 -->|"no"| Q7{"<b>7 · Multi-step, variable path,<br/>detectable and reversible failure?</b>"}
    Q7 -->|"yes"| AG["<b>AGENT</b><br/>§22.2"]
    Q7 -->|"no"| NO["<b>NOT AN AI PROBLEM — yet</b>"]
    ML --> L["<b>THEN, for any of these:</b><br/>can the same outcome be had<br/>at lower risk and complexity?"]
    GE --> L
    OP --> L
    AG --> L

    style Q1 fill:#78350f,color:#fff,stroke-width:2px
    style Q2 fill:#78350f,color:#fff,stroke-width:2px
    style RU fill:#1e3a5f,color:#fff
    style NO fill:#7f1d1d,color:#fff
    style AG fill:#0f172a,color:#fff,stroke-width:3px
    style L fill:#14532d,color:#fff
```

**Why gates 1 and 2 are first, not last.** A common version of this test lists *"is it a data problem? a process problem?"* at the end, as a final sanity check. **That is the wrong end.** They are the two commonest correct answers, they are cheap to test, and every pattern below them inherits their failure:

| Gate | The cheap test | What failing it looks like | Where to go |
|---|---|---|---|
| **1 · Data** | Give two experts the same ten cases and the same data. Do they reach the same answer? Can the data even be joined? | Experts disagree on 20%+ of cases; the "label" is a downstream outcome that depends on the very decision under study | [§04.1.4](./04-ai-evaluation-quality-assurance.md#414-ground-truth-where-experts-disagree), [§23.7](./23-data-product-management.md#237-ground-truth-and-the-economics-of-labelling) |
| **2 · Process** | Map the last 200 cases. How many steps add information, and how many only move it? | A review step that never changes the outcome; the same data keyed three times; a handoff that exists because two systems do not talk | [§05.4](./05-process-decision-intelligence.md#54-intelligent-process-re-engineering) |

**A process problem solved with AI becomes an AI process nobody can remove.** Automating a step that should not exist makes it permanent — it now has a model, an owner, a validation cycle and a cost. [§05](./05-process-decision-intelligence.md) is the evidence base: the event log shows the step, and shows that nothing downstream changes when it is skipped.

> **The closing question applies to every branch, and it is the one that wins arguments:** ***can we achieve the same business outcome with lower risk and less complexity?*** A model that matches a rule's result is a worse product — less testable, less explainable, more expensive ([§35.6](./35-model-families.md#356-when-genai-is-the-wrong-tool--and-the-regulatory-reason)).

---

## 46.4 The pattern catalogue

*Thirteen patterns, ten fields each. The first table says what each is; the second says when to use it and what it risks. **Cards, not essays: the point is that you can recite a pattern's limits as fluently as its uses.***

### What each is

| Pattern | What it does | What it cannot do | An insurance example | Data it needs |
|---|---|---|---|---|
| **1 · Rules / decision tables** | Applies explicit logic the same way every time | Handle what nobody wrote down | Appetite screening; referral triggers; authority limits | A written rule, agreed |
| **2 · Workflow / RPA / API integration** | Moves work and data between systems | Interpret anything | Endorsement processing; bordereau routing | Stable interfaces |
| **3 · Supervised ML** *(classify · regress · rank)* | Estimates a probability or a number from history | Know why; extrapolate beyond its history | Claim severity; fraud referral ranking ([§25](./25-the-ml-layer-under-the-product.md)) | Labelled outcomes, a stable target |
| **4 · Survival / time series** | Answers *when*, or *how many next period* | Survive a regime change | Lapse timing; claim frequency ([§35](./35-model-families.md)) | Long history; censoring handled |
| **5 · Anomaly detection** | Finds what is unlike the past | Say whether it matters | Emerging fraud; data-quality breaks | A maintained definition of normal |
| **6 · Graph analytics** | Finds who is connected to whom | Work without clean identities | Fraud rings; repairer and broker networks ([§35.3](./35-model-families.md#353-graphs-and-why-a-per-claim-classifier-structurally-cannot-find-a-ring)) | Entity resolution first |
| **7 · Causal / uplift** | Estimates who would change *because* you acted | Be approximated by propensity | Retention offers ([§35.2](./35-model-families.md#352-propensity-is-not-uplift--the-most-expensive-substitution-in-insurance)) | A randomised holdout |
| **8 · Optimisation** | Chooses the best allocation under constraints | Define the objective for you | Reinsurance allocation; adjuster workload assignment; rate-change scenarios | A defined objective and constraints |
| **9 · Computer vision** | Reads images and video | Judge what the image is evidence *of* | Roof and vehicle damage ([§33.5](./33-document-and-multimodal-ai.md)) | Labelled images; capture standards |
| **10 · Document AI** | Turns documents into fields with confidence | Certify what it read | Submissions, loss runs, invoices ([§33](./33-document-and-multimodal-ai.md)) | A real mix of documents |
| **11 · RAG** | Answers from current, cited sources | Reason beyond what it retrieved | Wording and guideline Q&A ([§24](./24-rag-retrieval-product-design.md)) | A governed, versioned corpus |
| **12 · Generative AI** | Reads, summarises, drafts, classifies language | Calculate; be reproducible | Claim-file summary; correspondence drafts ([§28](./28-how-the-model-works.md)) | Documents and rights |
| **13 · Agent** | Plans and acts across steps and tools | Be trusted with irreversible acts | Propose-only investigation ([§22](./22-agentic-ai-product-management.md)) | Tools with scoped permissions |

### When to use it, and what it risks

| Pattern | Strength | Weakness | Main risk | Use when | Not when |
|---|---|---|---|---|---|
| **1 · Rules** | Deterministic, auditable | Brittle at the edges | Rule sprawl nobody owns | The answer is writable | Experts disagree on the rule |
| **2 · Workflow** | Cheap, reliable | Needs stable inputs | Automating a bad process | The steps are knowable | The input varies by case |
| **3 · ML** | Calibrated, fast, explainable with care | Needs outcomes; drifts | Leakage; discrimination by proxy | You have labelled history | The target changes under you |
| **4 · Survival / TS** | Answers the actual question | Assumes stability | Regime change | The question has a *when* | History is short or broken |
| **5 · Anomaly** | Needs no labels | Low precision | Alert fatigue | Fraud is novel | You need a verdict |
| **6 · Graph** | Sees what rows cannot | Entity-resolution bound | Wrongly linking innocents | The signal is in relationships | Identities are unresolved |
| **7 · Causal** | Targets the persuadable | Needs experiments | Confusing it with propensity | You will act on the score | You cannot hold out |
| **8 · Optimisation** | Provably best under its model | Only as good as the objective | Optimising the wrong thing, precisely | Constraints are real and written | Objectives are contested |
| **9 · Vision** | Scales a human judgement | Capture-dependent | Fraud in the photo itself | Images are the evidence | Capture is uncontrolled |
| **10 · Document AI** | Removes re-keying | Quality ceiling is set by input | Silent field errors | The document mix is known | Documents are free-form and rare |
| **11 · RAG** | Cites its sources | Retrieval errors look like fluency | Stale wording cited correctly | Knowledge changes | The corpus is ungoverned |
| **12 · GenAI** | Handles language | Non-deterministic | Hallucination; unsupported claims | Input is language | The output is a number or a decision |
| **13 · Agent** | Handles variable paths | Compound error; cost | Authority leaking up the ladder | Path varies *and* failure is detectable | A workflow would do |

> **Most real products are three or four of these in a chain.** The submission product in §46.2.1 is document AI → GenAI summary → deterministic rules → a human, with RAG behind the guidelines. **Naming the chain, and saying which links are code, is the design.**

---

## 46.5 Problem to pattern — in the words a client uses

*The table a client conversation actually needs. **Every row is a position (grade D): the pattern is the usual fit, not the only one.** "Rung" is the highest action the AI side takes ([§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works)); "regulatory flag" is a prompt to classify, not a classification ([§19.6.1](./19-regulatory-requirements-by-region.md#1961-the-eu-ai-act--the-reference-regime-for-a-multi-region-product)).*

| The client says | Usual pattern | What stays deterministic | Rung | Regulatory flag |
|---|---|---|---|---|
| *"We key data from submissions and claim forms"* | **Document AI** + validation | Field rules, referral thresholds | 2–3 | Personal and special-category data |
| *"Underwriters can't find the guideline"* | **RAG**, version-filtered | Effective-date filter, citations | 1–2 | Tier 1 if it answers coverage ([§36.5](./36-model-risk-management.md#365-tiering-by-materiality)) |
| *"Nobody has time to read the file"* | **GenAI summary**, grounded in the file | Everything that decides | 2–3 | Health data if medical |
| *"We can't predict claim cost early"* | **Regression / GBM** | Reserve rules, authority | 2 | Outcome testing by group |
| *"Customers are lapsing"* | **Survival**, then **uplift** if you will act | The offer | 2 | Pricing-practice rules |
| *"Some claims feel wrong"* | **Anomaly + classification** ranking | Investigation threshold (capacity) | 2–3 | Outside EU Annex III by scope; GDPR / UK Art. 22A–D if solely automated |
| *"We think there are rings"* | **Graph** after entity resolution | Referral decision | 2 | Wrongful linkage |
| *"Which action on this risk?"* | **ML score + rules + GenAI rationale** | Appetite, authority | 3 | **EU high-risk if life or health risk assessment or pricing** |
| *"The queue is badly ordered"* | **Ranking / optimisation** | SLAs | 3–4 | — |
| *"Investigations take days of looking things up"* | **Agent**, propose-only | Every rung ≥ 5 | 3 | Accountability of the named human |
| *"Endorsements are slow and error-prone"* | **Workflow** + deterministic tools; GenAI only to read the request | State changes in code | 4 | Audit trail |
| *"Allocate our reinsurance better"* | **Optimisation** | Treaty limits, appetite | 2–3 | Model risk tier by capital impact |
| *"Roof / vehicle damage by photo"* | **Computer vision** | Repair-cost rules | 2–3 | Capture and fraud-in-image |
| *"What is the right price?"* | **Actuarial GLM / GBM** | **The rate — never generated** | outside agent authority | Life/health pricing high-risk; P&C pricing is not Annex III |
| *"Is this covered?"* | **Rules + retrieval**, GenAI drafts the rationale | The decision | outside agent authority | Tier 1 |
| *"How much do we pay?"* | **Deterministic rules + analytics** | The amount | outside agent authority | Decision record |
| *"Draft the letter to the claimant"* | **GenAI** from templates | **Sending** | 3 (5 is human) | Consumer-communications rules |
| *"What should we offer next?"* | **Recommender + suitability rules** | Suitability | 3 | Unsuitable-product risk |
| *"How many claims next quarter?"* | **Time series** | — | 2 | — |
| *"Reconcile premium and commission"* | **Matching rules ± ML fuzzy match** | Posting | 4 | Financial-reporting controls |
| *"Customers ask the same things"* | **RAG + chat or voice**, with disclosure | Cover, price, offer — outside the turn | 1–3 | EU Art. 50(1); US TCPA for outbound ([§34.7.1](./34-conversational-voice-cx-ai.md#3471-what-moved-in-2026--and-what-has-not-as-of-2-october-2026)) |
| *"Decline this applicant / deny this claim"* | **None — a named human** | Everything | outside agent authority | GDPR Art. 22 / UK 22A–D; EU Annex III for life and health |

> **How to use the table.** Find the client's sentence, read across, then ask question 4 of the card (*what makes it hard?*) to test whether the usual pattern is really the fit. **The row is a hypothesis to be falsified in the next ten minutes, not an answer to be recited.**

---

## 46.6 How much autonomy — four vocabularies, one ladder

*The same idea has been given four names by four audiences. They are compatible, and a strategist should translate between them without hesitating.*

| Everyday verb | A five-level vocabulary | The guide's ladder ([§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works)) | Typical model tier ([§36.5](./36-model-risk-management.md#365-tiering-by-materiality)) | What must be evidenced |
|---|---|---|---|---|
| **Assist** | **L1** — human creates, AI assists | Rungs 1–2: read, compute | 3 | Quality of the assistance |
| **Recommend** | **L2** — AI recommends, human approves | Rung 3: draft, stage, propose | 2 | **That approval is real** — override rate, review time |
| **Decide** | **L3** — AI acts, human supervises | Rung 4: write to record | 1–2 | Deterministic validation + a named reviewer + sampling |
| **Act** | **L4** — bounded actions, human by exception | Rung 4–5, constrained | 1 | Exception rate, detection time, revocation tested |
| *(no everyday verb)* | **L5** — autonomous within policy | **Rung 6 — outside agent authority** | 1 | **This guide's design rules do not offer it to an agent** |

**Read the last row carefully.** Insurers do run decisions without a human in the loop — straight-through processing on a clean, low-value, rules-based claim is the standard example. **That is deterministic code holding the authority, with a model at most feeding it a score.** The guide's position is not that autonomy is wrong; it is that **commit authority sits with code or a named human, never with a probabilistic component** ([§02.1](./02-ai-product-strategy.md), [§27.2.3](./27-end-to-end-agentic-claims.md#2723-the-boundary-specification)). L5 as a label for "the model decides" is the one level to refuse.

**The level is chosen per decision, with evidence, and it can go down as well as up.** [§36.5](./36-model-risk-management.md#365-tiering-by-materiality) raises a system's tier when its human-in-the-loop is claimed without being measured — a reviewer who approves 99% of outputs in eight seconds is not supervising, so L2 is really L3 and must be validated as L3.

### 46.6.1 The question that sets the rung: what is the maximum damage if this is wrong?

*Not "how accurate is it", which has no answer without a cost attached. **Damage is the product of three things you can state:***

> **Maximum damage ≈ decisions per day it can take × average cost of one wrong decision × days until someone notices.**

An illustration, **every input chosen (grade D)**: an agent allowed to pay claims up to £2,000.

| Input | Value |
|---|---|
| Claims it can settle a day | 150 |
| Share wrong | 3% → **4.5 a day** |
| Average overpayment on a wrong one | £600 |
| **Daily exposure** | 4.5 × £600 = **£2,700** |
| Detected by a monthly QA sample (14 days to notice) | **£37,800** |
| Detected by a daily sample (2 days) | **£5,400** |

**Three levers fall straight out of the formula, and they are the three design controls:** cut the **authority cap** (a £500 limit shrinks the cost term), cut the **volume the agent touches** (a canary of 10% shrinks the first term), or cut the **time to detect** (the daily sample is a 7× reduction for the price of a reviewer's hour). **None of them touches model accuracy.** That is the point: autonomy is set by how bad and how long, not by how often.

---

## 46.7 LLM application, agent, autonomous process — three different things

*The three get collapsed in a conversation, and the collapse is how a summariser gets approved as if it were a workflow.*

| | **LLM application** | **Agent** | **Autonomous business process** |
|---|---|---|---|
| **What it is** | One model call (or a fixed chain) wrapped in a product | A goal-seeking loop that chooses its own steps and tools | A process that completes without a human in the loop |
| **Who sets the path** | The designer | The model, within scope | The process design |
| **Underwriting example** | Summarise the submission and list missing items | Receive the submission, classify the line, extract exposure, retrieve appetite, check completeness, enrich externally, draft a recommendation | Bind the policy |
| **Highest rung** | 2–3 | 3–4 (5–6 human) | 6 |
| **What it needs beyond a prompt** | Grounding, evaluation | Authority scoping, trajectory evaluation, step budget ([§22](./22-agentic-ai-product-management.md)) | Everything above, **plus accountability for the outcome** |
| **Typical tier** | 2–3 | 1–2 | 1 |

**The jump from the first column to the second is a change in the kind of risk** — compound error, cost per trajectory, tool permissions ([§22.2.2](./22-agentic-ai-product-management.md#2222-compound-error--why-95-per-step-is-not-95), [§22.4](./22-agentic-ai-product-management.md)). **The jump from the second to the third is a change in who is accountable.** Approving the first and assuming the others follow is the commonest governance error in agentic proposals.

---

## 46.8 The boundary applied to selection

| The model may | Only a named human may |
|---|---|
| Brainstorm candidate patterns for a stated problem | **Choose the pattern** |
| Draft the decomposition of a complaint into branches | **Decide which branch is the real one** |
| Propose a risk tier with reasoning | **Assign it** ([§36.5](./36-model-risk-management.md#365-tiering-by-materiality)) |
| Estimate the economics from stated inputs | **Sign the business case** |
| Argue for an agent | **Grant any rung above 3** |

> **The hazard specific to this section:** a model will produce a confident, well-structured recommendation that GenAI is the answer, because the question was asked of a GenAI system. **It has no stake in the data gate or the process gate, and it cannot see the event log.** Use it to widen the option list; never to close it.

---

## 46.9 Metrics

| Metric | Definition | Reads |
|---|---|---|
| **Gate-fail rate** | Proposals sent back at gates 1–2 | **Zero is a warning.** A front-end that never redirects is a rubber stamp |
| **Non-GenAI share of the portfolio** | Share of approved use cases on patterns 1–8 | A portfolio that is all language models was not selected, it was fashionable |
| **Pattern changed after discovery** | Cases where the pattern at kickoff differed from the pattern at proposal | The cost of choosing before looking |
| **Rung drift** | Use cases whose live rung exceeds the approved rung | **Authority leaking up the ladder** — [§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works) |
| **Time to first hypothesis** | Minutes from complaint to the four outputs | Target: under fifteen. Over an hour means the card is not being used |
| **Falsifier hit rate** | Hypotheses whose stated "would change my mind" evidence appeared | **Zero means falsifiers are decorative** ([§11.4.1](./11-ai-evolution-anticipation.md#1141-the-dated-position--the-instrument-that-stops-a-watch-list-becoming-a-news-feed)) |

---

## 46.10 Failure modes

| # | Failure | What it looks like | The tell |
|---|---|---|---|
| **1** | **Solution first** | *"We need GenAI for underwriting"* becomes the scope | Question 1 was never asked |
| **2** | **Pattern before gates** | A model built on a process that should not exist | The event log was never opened |
| **3** | **GenAI for a number** | A language model producing a rate, a reserve or a payment | Output is a figure and no one can reproduce it |
| **4** | **Agent for a workflow** | A loop where a fixed sequence would do | The steps are the same on every case |
| **5** | **One pattern for the whole problem** | A single model asked to read, decide and act | No chain was drawn |
| **6** | **Optimisation of the wrong objective** | A precise answer to a question nobody asked | The objective was inherited from a spreadsheet |
| **7** | **Rung chosen by accuracy** | *"It's 95% right, let it pay"* | The cost of the other 5% was never multiplied out |
| **8** | **The reusable pitch** | The same architecture proposed to every client | The slides do not mention the client's data |
| **9** | **Recommendation without a falsifier** | A confident answer that cannot be shown wrong | No "what would change my mind" line |

---

## 46.11 Consulting lens

**This section is what separates the person clients call when they have an AI problem that is not yet clearly an AI problem.** Most of the market opens with a technology; the opening here is a question, and the questions are the proof of seniority.

| Situation | The move |
|---|---|
| **"We need GenAI for X."** | Do not answer the technology. *"What would be different on the floor if it worked?"* — then run questions 1–4. **Say you will return with a pattern, not a platform** |
| **A pitch deck with the architecture on slide 2** | Ask for the decision on slide 1. A proposal that cannot name the decision cannot name the failure |
| **A client who has already bought** | Run gates 1–3 on what they bought, kindly. The commonest finding is **a right tool on a problem that needed the data fixed first** — and it is recoverable |
| **A hostile "why not RPA?"** | *"If the steps are knowable and the input is stable, RPA is right — and I'd say so. The case for AI is the part where the input is a document no two brokers format alike."* **Concede the first half out loud** |
| **Time-boxed discovery** | Run the §46.2.1 fifteen-minute pass in the first meeting. **The hypothesis, with its three falsifiers, is the first deliverable** |

> **The line that earns the follow-up:** ***"I'd rather tell you in the first hour that this is a data problem than in the sixth month that the model can't fix it."***

---

## 46.12 Defend your recommendation — sixteen questions

*The roadmap that this section absorbs ended with sixteen questions every recommendation must survive. They are reproduced as a drill bank: **each has a shape of strong answer and a place in the guide where the evidence lives.** Rehearse them aloud.*

| # | The question | The shape of a strong answer | Evidence in the guide |
|---|---|---|---|
| 1 | **Why AI?** | Name the friction that rules cannot reach: unstructured input, prediction, or variable paths | §46.3, [§05](./05-process-decision-intelligence.md) |
| 2 | **Why not automation?** | Concede what automation can do; isolate the interpretive remainder | §46.3 gate 3 |
| 3 | **Why GenAI?** | The dominant friction is reading and synthesis of language | [§35.6](./35-model-families.md#356-when-genai-is-the-wrong-tool--and-the-regulatory-reason) |
| 4 | **Why not ML?** | There is no labelled outcome, or the input is text | [§25](./25-the-ml-layer-under-the-product.md) |
| 5 | **Why an agent?** | The path varies **and** failure is detectable **and** reversible | [§22.2](./22-agentic-ai-product-management.md#222-the-agent-or-not-decision) |
| 6 | **Why not one agent — or why more than one?** | Authority boundaries and evaluation, not the org chart | [§22.7](./22-agentic-ai-product-management.md) |
| 7 | **Why this data?** | Rights, quality, ground truth — and what is excluded | [§23](./23-data-product-management.md) |
| 8 | **Why this model?** | Task fit, cost, determinism, residency — and a swap path | [§28](./28-how-the-model-works.md), [§38](./38-reference-technology-architecture.md) |
| 9 | **Why this level of autonomy?** | The maximum-damage arithmetic (§46.6.1) | [§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works) |
| 10 | **Why now?** | What changed: capability, cost, data, regulation, competitors | [§11](./11-ai-evolution-anticipation.md) |
| 11 | **Why this investment?** | Net of the four corrections and the full cost lines | [§10](./10-ai-economics-value-realisation.md) |
| 12 | **What happens when it is wrong?** | Detection, containment, fallback, named owner | [§14](./14-ai-failure-exit-recovery.md) |
| 13 | **Who is accountable?** | A named person, before build | [§03.2](./03-trust-adoption-fear-barrier.md), [§19](./19-regulatory-requirements-by-region.md) |
| 14 | **How do we know it is working?** | A holdout, not a before-and-after | [§10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it) |
| 15 | **How do we scale it?** | What is reused (gateway, evaluation, register) and what is not | [§09](./09-ai-transformation.md), [§38](./38-reference-technology-architecture.md) |
| 16 | **How do we stop it?** | The kill criteria and the exit, written before launch | [§02.4](./02-ai-product-strategy.md#24-the-kill-list-as-a-deliverable), [§14](./14-ai-failure-exit-recovery.md) |

> **Calm is the test.** The answers are short because the work is done; a recommendation that needs a long answer to *why AI?* has skipped a gate.

---

## 46.13 Defense drills

### Drill 1 — the CIO

> ***"Why AI? We already have RPA and a rules engine, and they're paid for."***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"Keep them — for everything they can do. The case for AI is the part they can't reach."** Name it: documents no two brokers format alike, language in claim notes. *"If a rule could do that I'd write the rule."* Then show the split: **rules for appetite and authority, a model only for reading, a human for the decision** | Concedes the point honestly, which is what makes the remainder credible. Requires you to have done the gate work |
| 2 | *"Prediction and interpretation are outside what deterministic automation can do."* | Correct, abstract. Lands with an architect, less with a sponsor |
| 3 | *"AI is where the industry is going."* | ⚠️ A fashion argument. Invites *"then we'll wait"*, and you have no reply |

**What loses the room:** treating the question as an attack on the new thing. **The CIO is defending a cost they already approved.**

### Drill 2 — the CEO

> ***"A competitor says they've deployed GenAI underwriting. We need it by Q2."***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"Let me find out what they actually deployed — the claim and the deployment are often different things — and give you a view in a week."** Then bring the decision it addresses, the rung, and whether they report a holdout ([§49](./49-what-insurers-have-actually-deployed.md)). *"Matching a headline is a cost; matching an outcome is a strategy."* | Buys a week and reframes from imitation to outcome. Needs real comparators to be convincing |
| 2 | *"We can have a pilot by Q2 if we narrow it to one line."* Offer the narrowed scope | Responsive, and good if the narrowing is the right one — but it accepts the framing that the date was the requirement |
| 3 | *"They're probably overstating it."* | ⚠️ Possibly true, unprovable, and it sounds like an excuse |

**What loses the room:** agreeing to the date before you know the decision. **You will deliver a demo on schedule and a problem unchanged.**

### Drill 3 — the Chief Actuary

> ***"Why isn't this just a GLM?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"For the pricing and the severity estimate, it is — and I'd keep it that way."** *"The model is doing something the GLM can't: reading the 60-page submission so the GLM gets its inputs sooner and more completely."* Draw the line: the language model never produces a number you rate on ([§35.6](./35-model-families.md#356-when-genai-is-the-wrong-tool--and-the-regulatory-reason)) | Agrees with the actuary on their ground, and locates the new thing upstream of it |
| 2 | *"GBMs beat GLMs on some tabular problems."* | True, and answers a different question. Invites a modelling debate you did not need |
| 3 | *"This is a different kind of AI."* | ⚠️ Vague. Actuaries hear it as *"I'm not going to tell you how it works"* |

**What loses the room:** claiming the language model improves the price. **It improves the inputs; the price stays where it was.**

---

## Exit checklist — Section 46

- [ ] I can state the **nine-link chain** and name the section that owns each link
- [ ] I run the **twelve-question card in order**, and know why question 4 selects the pattern
- [ ] I put the **data gate and the process gate first**, and can run each cheap test
- [ ] I can give a hypothesis in **fifteen minutes** — root cause, verdict, pattern and rung, three falsifiers
- [ ] I can recite **three patterns' limits** as fluently as their uses
- [ ] I can move from a client's sentence to a **pattern chain**, naming which links are code
- [ ] I can translate between **assist / recommend / decide / act**, **L1–L5** and **the six rungs**
- [ ] I can compute **maximum damage** and name its three levers, none of which is accuracy
- [ ] I can explain why **an LLM application, an agent and an autonomous process** are three different risks
- [ ] I can answer **all sixteen defend-your-recommendation questions** calmly and briefly
- [ ] I can concede what **rules, RPA and a GLM** do better, out loud, before making the case for AI

---

## 46.14 Source ledger

| # | Claim | Grade | Basis |
|---|---|---|---|
| 1 | The nine-link chain and its ordering (data before pattern) | **Position** — a constructed sequence | Assembled from [§01](./01-insurance-economics.md)–[§45](./45-the-end-to-end-build-pipeline.md); the ordering is argued, not measured |
| 2 | The twelve-question card | **Position**, derived | Questions 1, 8, 11, 12 restate [§16.2](./16-reference-sections.md); the sequence is this section's contribution. **A preparation aid, not a standard** |
| 3 | The fifteen-minute run in §46.2.1 | **⚠️ D — illustrative construction** | **Every figure and the scenario are invented** to show the procedure; not a case |
| 4 | Gates 1 and 2 belong first | **Position**, argued | Consistent with the guide's repeated finding that data and process are the commonest correct answer ([§05](./05-process-decision-intelligence.md), [§23](./23-data-product-management.md)). **Not measured** |
| 5 | The pattern catalogue's strengths, weaknesses and limits | **B** — standard technical practice | No single source; each limit is established in the section it links to |
| 6 | The problem → pattern table | **Position** — usual fits | **Offered as hypotheses.** The regulatory flags are prompts to classify, drawn from [§19](./19-regulatory-requirements-by-region.md); EU Annex III scope (life and health risk assessment and pricing) is grade **B** there, with EUR-Lex not read at source |
| 7 | The four-vocabulary crosswalk | **Position** | The five-level vocabulary is from the roadmap this section absorbs, not a standard. The tier mapping is typical, not fixed |
| 8 | Maximum damage = decisions × cost × days to detect; the £2,000 example | **Arithmetic**, exact given the inputs · inputs **⚠️ D** | 150 × 3% × £600 = £2,700; × 14 = £37,800; × 2 = £5,400. **Every input is chosen** |
| 9 | Straight-through processing is deterministic code holding the authority | **Position**, consistent with industry practice | Not measured; prevalence not claimed |
| 10 | The sixteen defend-your-recommendation questions | **Position** | Reproduced as a drill bank from the absorbed roadmap; the answers' shapes are this guide's |

---

## 46.15 Further reading

| Where | What it adds |
|---|---|
| [Section 16 §16.1–16.2](./16-reference-sections.md) | The four-question model tree and the seven use-case questions this section joins |
| [Section 22 §22.2](./22-agentic-ai-product-management.md#222-the-agent-or-not-decision) | The agent-or-not flow, the last link of the chain |
| [Section 35 §35.1](./35-model-families.md#351-the-mapping--problem-shape-to-family) | The ML family map, patterns 3–7 in depth |
| [Section 05](./05-process-decision-intelligence.md) | The evidence base for gates 1 and 2 |
| [Section 22 §22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works) | The ladder every pattern is placed on |
| [Section 44](./44-the-cxo-faq.md) | The executive questions this section's answers feed |

---

→ Next: **[Section 47 — The Insurance Data Model](./47-the-insurance-data-model.md)** — the insurance data model
← Back to **[Learning Guide home](./README.md)**
