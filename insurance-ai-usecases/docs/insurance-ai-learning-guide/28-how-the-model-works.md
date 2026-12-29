# Section 28 — How the Model Works: The Mechanics You Must Hold

**The foundations layer · Twenty-eighth in the [build order](./README.md#build-order) · Written for the person who specifies, not the person who trains**

> **Why this section exists.** Everything before it teaches what to build, how to govern it and how to prove it. None of it teaches **what the thing actually does** — and there is a class of meeting you cannot survive without that. When an engineer says *"that's a context limit, not a prompt problem,"* you need to know whether to believe them. When a vendor says *"we'll fine-tune it on your data,"* you need to know whether that is the right instrument or an expensive way to solve a retrieval problem.
>
> **The T-shape stopping condition:** deep enough when you can **tell a data problem from a model problem from a product-framing problem, in the room, without adjourning.** Too deep when you are reading attention-head visualisations or arguing about optimiser schedules.

**The measured gap this closes.** Against the twenty-seven sections before it:

| Term | Files containing it, before this section |
|---|---:|
| `transformer` | 1 |
| `chain-of-thought` · `few-shot` · `ReAct` | **0** |
| `scaling law` | **0** |
| `non-determinis` | **0** |
| `temperature` (sampling) | **0** |

The guide has been arguing *"citation, not accuracy"* and *"the model proposes, code disposes"* for twenty-seven sections without ever explaining **why the model must be treated that way.** This section supplies the mechanism. It is the only place in the guide where the subject is the model itself.

---

## Visual overview — the five layers where a product decision is actually made

```mermaid
flowchart TB
    A["<b>TOKENS</b><br/>the unit you are billed in,<br/>and the unit that splits<br/>your policy number"] --> B["<b>EMBEDDINGS</b><br/>meaning as geometry —<br/>why 'excess' finds 'deductible'"]
    B --> C["<b>ATTENTION</b><br/>every token weighs every other —<br/>cost and quality both<br/>degrade with length"]
    C --> D["<b>SAMPLING</b><br/>the answer is drawn,<br/>not computed"]
    D --> E["<b>NEXT TOKEN</b><br/>the only thing<br/>it ever does"]

    E -.->|"<b>therefore</b>"| F["<b>Hallucination is intrinsic.</b><br/>Determinism is not available.<br/>Both are product problems,<br/>not model defects."]

    style A fill:#1e3a5f,color:#fff
    style E fill:#14532d,color:#fff
    style F fill:#78350f,color:#fff,stroke-width:3px
```

> **The single sentence the rest of this section unpacks:** *a language model predicts the next token, repeatedly, by sampling from a probability distribution.* **Every property that makes these systems hard to govern falls out of that one sentence** — and so does the reason the [deterministic boundary](./02-ai-product-strategy.md) is not a stylistic preference but a structural necessity.

---

## 28.1 The one-sentence machine, and the four things that follow

A language model takes a sequence of tokens and produces a probability distribution over what the next token should be. It then picks one, appends it, and repeats. That is the whole mechanism.

Four consequences, and each one is a product constraint you will have to defend:

| Because it… | …the product must |
|---|---|
| **predicts, rather than retrieves** | Never rely on the model to *know* a fact. Facts come from retrieval, with a citation ([Section 24](./24-rag-retrieval-product-design.md)) |
| **produces the *likely* next token, not the *true* one** | Treat fluent wrongness as the expected failure, not the rare one. **Confidence and correctness are separate axes** |
| **samples**, rather than computes | Accept that the same input can produce different outputs. Determinism, where it is required, comes from code ([§28.6](#286-sampling--why-the-same-question-gets-two-answers)) |
| **has no state between calls** | Supply everything it needs, every time. Memory is a thing you build, not a thing it has ([Section 17](./17-ai-product-craft-what-changed.md)) |

**The insurance form of the second row**, and the one worth saying out loud in a governance meeting: *a model asked whether a policy covers escape of water will produce a well-formed, confident, plausible answer whether or not it has ever seen the wording.* It is not lying and it is not broken. **It is doing exactly what it does**, and the product's job is to make sure it was given the wording and required to cite it.

### The request, end to end — where each consequence in this section arises

*Simple version: a question goes in, text comes out. The version a product leader needs shows the six places a product decision is hidden.*

```mermaid
sequenceDiagram
    autonumber
    participant U as User or workflow
    participant AP as Application (code)
    participant TK as Tokenizer
    participant M as Model
    participant SM as Sampler
    participant V as Validation and guardrails (code)
    U->>AP: Question, plus the case it is about
    AP->>AP: Assemble prompt: instructions, retrieved context, the question
    AP->>TK: Text
    TK->>M: Tokens (you pay per token, in and out)
    loop One token at a time
        M->>SM: Probabilities for the next token
        SM->>M: Chosen token (temperature decides how)
    end
    M-->>AP: Generated text
    AP->>V: Check schema, citations, policy
    alt Passes
        V-->>U: Answer, with its evidence
    else Fails
        V-->>U: Abstain or route to a person
    end
```

| Step | The consequence | Where the guide treats it |
|---|---|---|
| Prompt assembly | What the model knows is what you put in — the context is the product | [§17.1](./17-ai-product-craft-what-changed.md#171-context-engineering--what-replaced-prompt-engineering) |
| Tokens | Cost and context limits are counted here, not in words | §28.2 |
| One token at a time | The model cannot plan an answer it has not generated — it commits as it goes | §28.4, §28.8 |
| Sampler | The same question can produce two answers | §28.6, §28.11 |
| Validation | **The only step that may decide** — code checks what the model proposed | §28.12 |

---

## 28.2 Tokens — the unit you are billed in, and the unit that breaks your document

A token is a fragment of text — roughly ¾ of a word in English prose. The model never sees characters or words; it sees token IDs.

**Three consequences that bite specifically in insurance:**

**1. Structured identifiers fragment.** Prose tokenises efficiently because common words are single tokens. **Policy numbers, ACORD codes, scheme references and vehicle registrations do not** — they split into many tokens along boundaries that carry no meaning. A reference like `MOT/2024/GB/0098871` may become eight or more tokens, none of which corresponds to a meaningful unit. This is why models miscopy reference numbers far more often than they misquote sentences, and it is why **any product that moves an identifier must validate it in code** rather than trusting transcription.

**2. Money and dates are not primitives.** `£1,250,000` is several tokens. The model has no numeric type; it is pattern-matching digit fragments. **Arithmetic performed inside the model is imitation of arithmetic.** [Section 01's](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) combined-ratio calculation, a premium computation, a reserve — none of these may be produced by a model. This is the most concrete instance of the boundary in the entire guide: **arithmetic is a code activity, always.**

**3. Your bill and your latency are token counts.** Both input and output are priced per token, and generation is sequential, so output length drives latency roughly linearly.

**Worked: what a commercial property wording actually costs to read.**

| | Tokens | Cost at $3 / M input |
|---|---:|---:|
| Full wording (≈40,000 words) | ≈55,000 | **$0.165** |
| Schedule + endorsements | ≈8,000 | $0.024 |
| **Whole-document prompt** | **≈63,000** | **$0.19** |
| Retrieved: 5 chunks + instructions | ≈5,000 | **$0.015** |

**An order of magnitude, and here is the part that is usually argued wrongly.** At 180,000 queries a year the difference is roughly $32,000 — real money, and **not the reason to retrieve.** A mid-size insurer will not restructure a product for $32,000.

> **The reason to retrieve is quality, not cost.** Accuracy on a specific question degrades as irrelevant context grows ([§28.5](#285-the-context-window--the-constraint-that-is-not-the-limit-printed-on-the-box)). *"Just put the whole policy in the prompt"* is a decision to accept worse answers in exchange for a simpler pipeline — and the business case built on token savings is arguing the weakest available case for the right conclusion.

---

## 28.3 Embeddings — meaning as geometry, and where it fails on insurance language

An embedding maps a piece of text to a vector, positioned so that texts with similar meanings sit close together. This is what makes semantic search possible: a query about *"damage from a burst pipe"* retrieves a clause about *"escape of water"* even though they share no words.

**Where it earns its place in insurance:** the same concept has different names across markets and eras. **UK `excess` and US `deductible` are the same instrument**; `bordereau` and `premium statement`; `subsidence` and `ground movement`. Keyword search fails on all of these. Embeddings do not.

**Where it fails, and these are the failures you will actually meet:**

| Failure | What it looks like |
|---|---|
| **Negation collapses** | *"Flood is covered"* and *"Flood is excluded"* sit very close together. The whole meaning is in one word that carries almost no distributional weight. **This is the single most dangerous property of embeddings in a coverage product** |
| **Version blindness** | The 2021 wording and the 2024 wording of the same clause are near-identical vectors. Retrieval cannot tell them apart, which is why [version certainty](./24-rag-retrieval-product-design.md#245-version-certainty--the-insurance-specific-failure) must be a **filter**, not a ranking signal |
| **Numbers are decorative** | A £5,000 excess and a £50,000 excess embed almost identically. Any limit or threshold comparison is a code activity |
| **Rare terms are weak** | A scheme-specific term used by one MGA is under-represented in training data and embeds poorly. This is why [hybrid retrieval](./24-rag-retrieval-product-design.md#243-retrieval--hybrid-and-why-pure-vector-search-under-performs-on-insurance-text) — keyword *and* vector — outperforms either alone on insurance text |

> **The product rule that falls out of this:** **embeddings are good at finding the topic and bad at determining the answer.** Use them to get the right clause in front of the model; never use similarity as evidence that cover responds.

---

## 28.4 Attention and the transformer — what it computes, and what it costs

Attention is the operation that lets the model weigh every token in its input against every other when deciding what comes next. It is why these models handle long-range structure — why a definition on page 3 of a wording can govern an interpretation on page 40.

**You do not need the mathematics. You need two properties:**

**1. Cost grows faster than length.** Attention compares every token with every other, so the work grows roughly with the *square* of the input, not linearly. Modern implementations soften this considerably, but the shape holds: **doubling the context more than doubles the cost of processing it.** This is why "just send more" has a ceiling that arrives sooner than the advertised context window suggests.

**2. There is no privileged position — but there is an observed one.** In principle every token is equally visible. In practice, models attend most reliably to material at the **beginning and end** of a long context, and least reliably to material in the middle — commonly called *lost in the middle*. The instruction you put at the top and the question you put at the bottom get attended to. **The critical exclusion buried on page 22 of a 60-page wording does not.**

> **The specification consequence, and it is a real one:** if a product depends on the model noticing one clause among many, **the retrieval layer must surface that clause into a short context** rather than trusting the model to find it in a long one. "The model missed the exclusion" is nearly always a retrieval defect being reported as a reasoning defect.

---

## 28.5 The context window — the constraint that is not the limit printed on the box

The context window is the maximum number of tokens the model can consider at once — input and output together. Vendors advertise large numbers.

**Treat the advertised window as a hard ceiling, not a working budget.** Three separate limits sit below it:

| Limit | Why it binds first |
|---|---|
| **The quality limit** | Accuracy on a specific retrieval degrades well before the window fills (§28.4). The usable window is a fraction of the stated one |
| **The latency limit** | Time-to-first-token grows with input length. A 60,000-token prompt has a noticeable wait *before anything appears* — which is a UX decision, not an infrastructure one |
| **The cost limit** | Every turn of a conversation re-sends the history. A ten-turn conversation over a long document pays for that document ten times unless caching is in place |

**The third row is the one that surprises people, and it is worth working.** A claims-handling assistant holding a 20,000-token case file across a twelve-turn conversation re-sends the file every turn: 240,000 tokens for one case, when the file itself is 20,000. **Prompt caching and [compaction](./17-ai-product-craft-what-changed.md) exist precisely for this**, and whether they are in place is a question to ask at Stage 2, not at the first invoice.

---

## 28.6 Sampling — why the same question gets two answers

Having produced a probability distribution over next tokens, the model must choose one. It does not take the most likely token every time; it **samples**. Two controls shape that:

| Control | What it does | Where to set it in insurance |
|---|---|---|
| **Temperature** | Flattens or sharpens the distribution. Higher = more varied, more surprising | **Low** for extraction, classification and coverage reasoning. Higher only for genuinely generative work — drafting alternatives, brainstorming |
| **Top-p / top-k** | Restricts sampling to the most probable candidates | Tighten alongside low temperature for anything decision-adjacent |

> ### The finding that matters, and it is routinely got wrong
>
> **Temperature 0 reduces variance. It does not give you determinism.**
>
> Identical inputs at temperature 0 can still produce different outputs — because requests are batched differently, floating-point arithmetic on parallel hardware is not perfectly associative, and the provider may change the model underneath you without changing its name ([§13.5.2](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see)).
>
> **So a product that requires reproducibility must obtain it from code, not from a sampling parameter.** If a regulator asks *"would this decision be the same tomorrow?"*, the answer is only yes for the parts a deterministic engine decided. This is the deterministic boundary derived from first principles rather than asserted.

---

## 28.7 Pre-training, fine-tuning and RLHF — and the diagnosis table

Three distinct stages produce the thing you call from an API:

| Stage | What happens | What it gives you |
|---|---|---|
| **Pre-training** | Next-token prediction over a very large text corpus | Language, world knowledge, latent reasoning. Enormously expensive; you will never do this |
| **Fine-tuning** | Further training on a curated set of examples | **Form, format, tone and task shape.** Makes a model behave like an assistant, or like *your* assistant |
| **RLHF / preference tuning** | Training against human preference signals | Helpfulness, refusal behaviour, the "voice" of the assistant |

**The question you will actually be asked is which instrument to reach for.** This table is the section's most useful artifact and belongs on a wall:

| Symptom | Almost never fixed by | Actually fixed by |
|---|---|---|
| *"It doesn't know our 2024 wording"* | Fine-tuning | **Retrieval.** Facts belong in context, not weights |
| *"It doesn't know our new product launched last month"* | Fine-tuning | **Retrieval.** Anything that changes cannot live in weights |
| *"Its output format is inconsistent"* | Retrieval | **Prompting first**, then structured output constraints, then fine-tuning if the format is complex and stable |
| *"It doesn't sound like our claims team"* | Retrieval | **Fine-tuning**, or a strong style exemplar in the prompt |
| *"It's wrong about coverage"* | Either, alone | **Retrieval + citation + [abstention](./24-rag-retrieval-product-design.md#244-abstention--the-behaviour-nobody-designs)** — and a human for the determination |
| *"It's too slow / too expensive"* | Prompting | Model size, caching, retrieval scope — an architecture decision |
| *"Users don't trust it"* | Anything technical | **[Section 03](./03-trust-adoption-fear-barrier.md).** This is not a model problem |

> **The single most expensive misdiagnosis in enterprise AI is treating a retrieval problem as a fine-tuning problem.** Fine-tuning to teach facts is slow, costly, and stale the moment the fact changes — and in insurance the facts change every renewal. **Fine-tuning changes how the model says things. Retrieval changes what it knows.** A vendor proposing to fine-tune on your policy wordings is proposing to bake a document into a model that will be superseded, and it is a question worth asking directly.

---

### 28.7.1 Fine-tuning, worked — what it actually does, and what it costs

*§28.7's table says when to reach for it. This says what happens when you do — because "we'll fine-tune it" is a sentence that gets agreed in a meeting by people who have not priced it.*

**What full fine-tuning does.** Continue training the model on your examples, updating **every weight**. Expensive, requires substantial data, and produces a model you now own and must host. **For almost every insurer, the wrong instrument.**

**What parameter-efficient fine-tuning (LoRA and its relatives) does instead.** Freeze the original weights entirely and train a **small set of additional parameters** alongside them — typically well under 1% of the model's size. At inference the two are combined.

| | Full fine-tune | LoRA / PEFT |
|---|---|---|
| Weights changed | All | **A small added set** |
| Training cost | Very high | **Hours on modest hardware** |
| Artifact you hold | An entire model | **A small adapter file** |
| Multiple variants | A model each | **Many adapters, one base** |
| Reversible? | Rebuild required | **Detach the adapter** |

> **The product consequence of that last row is the one worth carrying:** **an adapter is a swappable, versionable, removable component.** That makes fine-tuning a reversible decision rather than a permanent commitment — which changes its risk profile completely, and is why it is now reachable for a use case that could not have justified full training.

**What it needs from you.** The realistic requirements, and each is a project:

| Requirement | Reality |
|---|---|
| **Examples of the task, done well** | Hundreds to a few thousand — **not millions**. Quality dominates volume |
| **Consistency across examples** | ⚠️ **The binding constraint.** Contradictory examples teach contradiction. Two handlers with different styles produce a model that is fluent in neither |
| **The rights to use them** | [§23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models). Customer correspondence used as training data is a **purpose** question, not a storage one |
| **A held-out evaluation set** | Built **before** the fine-tune, or you cannot tell whether it worked |
| **A base-model plan** | The base is deprecated eventually ([§17.3](./17-ai-product-craft-what-changed.md#173-model-deprecation-as-a-scheduled-product-event)) — **and the adapter does not transfer to a new base.** You will re-train |

**Where it genuinely wins in insurance**, and the list is shorter than most proposals assume:

- **House style and tone** in customer correspondence — a genuine, stable format need, and the clearest win.
- **A consistent structured output shape** that resists prompting, particularly on a bespoke internal schema.
- **A domain vocabulary the base model handles poorly** — specialty and Lloyd's market terminology, scheme-specific language.
- **Latency and cost at very high volume**, where a smaller fine-tuned model matches a larger prompted one.

**Where it loses, restated because it is the expensive error:** anything that **changes** — wordings, rates, products, regulation. Those belong in retrieval. **A model fine-tuned on 2024 wordings is a 2024 artefact**, and the renewal cycle is annual.

**And the evaluation trap specific to fine-tuning:** it will score better on data that looks like its training set, because that is exactly what it was optimised for. **A held-out set drawn from the same pool is not a real test.** Evaluate on cases the fine-tune has never seen *and* that differ in shape — a different line, a different broker, a later period — or you are measuring memorisation ([§25.3](./25-the-ml-layer-under-the-product.md#253-data-leakage--the-defect-that-looks-like-success)).

> **The one-line version for a steering committee:** ***fine-tuning teaches the model how to say things; retrieval teaches it what is true.*** Most insurance requests are the second, arriving in the language of the first.

---

## 28.8 Why hallucination is intrinsic, and what that licenses

A model trained to produce the most plausible continuation will produce a plausible continuation **whether or not a true one is available.** There is no internal flag distinguishing *recalled* from *constructed*; both are the same operation. Fluency is what it optimises; truth is not a variable it holds.

**Therefore hallucination is not a defect to be fixed. It is a property to be designed around** — and this is what licenses three positions the guide has taken repeatedly:

1. **Citation over accuracy** ([§16.1](./16-reference-sections.md#161-domain-1--ai--genai-technology-compressed--45-at-target)). You cannot verify a claim by asking the model whether it is confident. You verify by requiring it to point at the source, then checking that the source says that.
2. **Abstention as a designed success state** ([§24.4](./24-rag-retrieval-product-design.md#244-abstention--the-behaviour-nobody-designs)). A model has no natural "I don't know" — silence is not a likely continuation. **It must be built, rewarded and measured**, or the system will always answer.
3. **The boundary itself.** If the mechanism cannot distinguish knowing from inventing, then consequential decisions cannot rest on its output alone. Not as a matter of caution — as a matter of what the mechanism is.

> **The line for the room:** *"It didn't lie to you. It doesn't have the concept. It produced the most plausible sentence, and plausible is all it optimises for — which is why the product cites, and why a human signs."*

---

## 28.9 Scaling laws, and the strategist's consequence

Performance improves predictably with more data, more parameters and more compute — smoothly and measurably, which is why capability roadmaps have been broadly forecastable while individual capabilities have not.

**Two consequences, in different seats:**

**For the product manager:** *capability arrives on someone else's schedule.* A thing that does not work today may work in a year with no change from you. That argues for **building the surrounding machinery** — evaluation sets, boundary specifications, integration, permission — because that machinery survives a model swap and is the part that takes eighteen months to earn. This is the [reversibility premium](./11-ai-evolution-anticipation.md#113-anticipation-as-a-method) argued from mechanism.

**For the strategist:** *the model layer commoditises.* If everyone's capability improves together, then capability is not where advantage accumulates. It accumulates in **proprietary data, workflow position, rights and distribution** — which is precisely [Section 11's](./11-ai-evolution-anticipation.md#112-where-durable-advantage-sits-when-models-commoditise) argument, now with a mechanism behind it rather than an assertion.

---

## 28.10 Prompting as specification — the four techniques, and what each costs

Prompting is not a trick vocabulary. **It is the specification language for a probabilistic component**, and a PM should be able to read one the way they read an API contract.

| Technique | What it is | Cost | Use it in insurance for |
|---|---|---|---|
| **Zero-shot** | Instruction only | Cheapest, fastest | Simple classification where the task is unambiguous |
| **Few-shot** | Instruction plus worked examples | More input tokens | **Format and edge-case control.** Three examples of a correctly extracted schedule beat a paragraph describing one |
| **Chain-of-thought** | Ask for reasoning before the answer | **More output tokens, higher latency** — reasoning is generated | Multi-step coverage logic, liability reasoning, anything with conditions |
| **ReAct** — reason + act | Interleave reasoning with tool calls: think, act, observe, repeat | Highest and **variable** — the loop length is not fixed | Agentic work. This is the loop underneath [Section 22](./22-agentic-ai-product-management.md) |

**Three things worth knowing about chain-of-thought**, because it is the one most often misapplied:

- **It genuinely improves multi-step accuracy**, and it does so by giving the model more computation before committing to an answer.
- **It costs you twice** — the reasoning tokens are billed, and they are generated sequentially, so latency rises. On a high-volume, low-complexity task this is a poor trade.
- **The reasoning it produces is a plausible account, not a transcript.** It is generated by the same mechanism as everything else. **It is useful for debugging and it is not an audit trail** — a distinction that matters enormously the first time someone proposes showing it to a regulator.

> **The boundary applied to prompting:** a prompt may **instruct**; it may not **constrain**. *"Never settle above £5,000"* in a prompt is a strong request that will usually be honoured. A cap in the payment service is a control that cannot be talked out of it ([§27.2.2](./27-end-to-end-agentic-claims.md#2722-the-autonomy-ladder-for-a-claim)). **Every rule that must hold has to exist outside the prompt**, and reviewing a prompt for rules that ought to be code is a five-minute product-management activity with a very high yield.

---

## 28.11 Non-determinism, and the stakeholder problem nobody schedules

Every stakeholder who has bought software before brings one assumption: **the same input gives the same output.** It is so basic that nobody states it, which is why its absence is discovered rather than discussed — usually in a demo, in front of the wrong people.

**The three moments it surfaces, and what to have ready:**

| Moment | What they say | The answer that works |
|---|---|---|
| **Second demo** | *"You showed this yesterday and it said something different."* | *"It will. It samples. What is fixed is the boundary — the same evidence produces a decision within the same tolerance, and anything that must be identical every time is computed in code, not by the model."* |
| **UAT** | *"The testers can't agree whether it passed."* | Binary pass/fail was the wrong instrument. [Probabilistic acceptance criteria](./06-ai-product-management.md#63-probabilistic-acceptance-criteria) against a [gold set](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) — a rate, a threshold, a sample size |
| **Audit** | *"Reproduce the decision of 14 March."* | You reproduce **the inputs, the retrieved evidence, the model version and the deterministic decision** — not the sampled prose. Which is why the trace store exists ([Section 20](./20-tooling-and-the-steps-that-run-it.md)) |

> **Say it at kickoff, not at UAT.** Non-determinism is a *property to be introduced in week one* alongside the boundary, in the same breath as the accuracy target. Discovering it in front of a steering committee converts a known property into a perceived defect — and the perception is much more expensive to fix than the explanation would have been.

---

## 28.12 The boundary applied to model mechanics

| Activity | Model may **propose** | Only code / a named human may **decide** |
|---|---|---|
| Arithmetic | Show a calculation as explanation | **Every number that leaves the system.** Tokens are not numerals |
| Identifiers, references | Read and quote them | **Validate them** — checksum, lookup, format |
| Which document version applies | Surface candidates | **The filter.** Version is metadata, not similarity |
| Confidence | Emit a score | **What the threshold is, and what happens below it** |
| Reasoning shown to a user | Draft the explanation | **Whether it is an audit record** — it is not |
| Reproducibility | — | **Code. Sampling cannot provide it at any temperature** |

> **The rule, in the form this section proves rather than asserts:** *the model is a plausibility engine.* **Everything that must be true rather than plausible belongs outside it.**

---

## 28.13 Metrics

| Metric | Why it belongs on the dashboard |
|---|---|
| **Tokens per transaction, p50 and p95** | The p95 is the budget-breaker; the median hides the long conversations |
| **Context utilisation** — % of window used | Rising utilisation predicts quality decay before users report it |
| **Time to first token** | The number users experience as "slow"; distinct from total latency |
| **Output token count** | Drives latency almost linearly. Chain-of-thought moves this sharply |
| **Cache hit rate** | On repeated-document workloads this is the difference between two cost curves |
| **Model version in every trace** | Not a metric — a **precondition**. Without it, nothing above is attributable after a silent upgrade |

---

## 28.14 Failure modes

| # | Failure | How it presents | Cost |
|---|---|---|---|
| 1 | **Arithmetic done in the model** | Correct-looking, occasionally wrong | The one wrong number is a payment, a premium or a reserve |
| 2 | **Fine-tuning to teach facts** | Six-month programme, good demo | Stale at the next renewal; a retrieval problem paid for at training prices |
| 3 | **Whole document in the prompt** | Simple pipeline, plausible answers | Buried clauses missed — reported as a reasoning defect |
| 4 | **Temperature 0 treated as determinism** | "It's reproducible" | Fails the first audit that actually re-runs it |
| 5 | **Chain-of-thought shown as an audit trail** | Reassuring transparency | It is generated prose, not a record of computation |
| 6 | **Identifiers trusted without validation** | Rare, silent | A payment against the wrong policy |
| 7 | **Non-determinism surfaced at UAT** | Testers disagree; confidence collapses | A property becomes a defect, at the worst moment |
| 8 | **Embedding similarity treated as evidence** | Confident coverage answers | Negation collapse — *covered* and *excluded* retrieve alike |

---

## 28.15 Consulting lens

**Five questions that locate a client's real problem in one meeting:**

1. *"Is this a prompting, retrieval, fine-tuning or product-framing problem?"* — **the diagnosis of [§28.7](#287-pre-training-fine-tuning-and-rlhf--and-the-diagnosis-table), and the highest-yield question in this section.** Most stated model problems are one of the other three.
2. *"Where does arithmetic happen?"*
3. *"What is your context utilisation at p95?"*
4. *"Is your model version recorded on every transaction?"*
5. *"What does the system do when it does not know?"*

**Question 1 is the one to lead with**, because it usually reframes a proposed six-month fine-tuning programme into a six-week retrieval one — and that is the most valuable sentence you will say that day.

### Three ranked options — a client convinced they need to fine-tune on their policy wordings

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Reframe to retrieval.** Facts that change belong in context, not weights; wordings change every renewal. Build retrieval with version filtering and citation; keep fine-tuning on the table for *format* if it proves necessary | **Strongest.** Cheaper, faster, and it stays correct after the next renewal. Requires telling them the programme they have budgeted is the wrong shape |
| **2** | **Split it.** Retrieval for facts, a small fine-tune for house style and output structure — the two instruments doing what each is good at | The right answer when there is a genuine, stable format need. More moving parts |
| **3** | ⚠️ **Run the comparison.** Build the retrieval version in three weeks and evaluate both against the same gold set | Slowest, and unarguable. Use when the fine-tuning conviction is political rather than technical |

---

## 28.16 Defense drills

### Drill 1 — the CTO

> *"Our engineers say we need to fine-tune on ten years of claims files. Sign off the GPU budget."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"What are we trying to teach it — facts, or form?"** If facts, fine-tuning is the wrong instrument: it bakes in something that changes every renewal and cannot be cited. If form, it is right, and it needs far less data than ten years. **The question separates a six-week retrieval build from a six-month training programme** | **Strongest** — it is diagnostic rather than oppositional, and it hands them the distinction rather than a refusal |
| **2** | **Ask what the evaluation is.** If there is no gold set, the budget cannot be justified either way, because nothing will tell you whether it worked | Redirects to the gap that is usually real; slightly evasive as a direct answer |
| **3** | **Price the staleness.** Fine-tuned on 2024 wordings, what happens at the 2026 renewal — retrain, or accept drift? **Ask for the retraining line in the run-rate** | Concrete and financial; lands well with a CFO in the room, less so with the engineers |

### Drill 2 — the Head of Compliance

> *"Show me that this system gives the same answer to the same question every time."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"It doesn't, and no system of this type does — so we built the parts that must be identical in code."** The coverage determination, the authority check and the arithmetic are deterministic and reproducible. The *prose* varies. **Then show which is which**, because the honest split is more reassuring than a claim they will later find is false | **Strongest.** It is true, it is demonstrable, and a compliance function that discovers this later will discount everything else you told them |
| **2** | **Reframe to what audit needs.** Reproducing a *decision* means reproducing inputs, retrieved evidence, model version and the deterministic outcome — all recorded. Word-for-word text reproduction is not what the obligation asks for | Precise and usually correct; risks sounding like lawyering if said first |
| **3** | ⚠️ **Offer the bounded demonstration.** Run the same case 100 times, show the decision is stable and the wording varies, and put the variance in the evidence pack | Most convincing, and it commits you to a number — run it before you offer it |

### Drill 3 — the frontline underwriter

> *"It missed an exclusion on page 22. If it can't read a policy properly, why would I use it?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"That's a fair test and it failed it — but the cause isn't reading, it's what we handed it."** With sixty pages in context, material in the middle is attended to least reliably. The fix is retrieval that puts the exclusion in front of it, not a better model. **Then ask them for the five clauses that get missed most, and use them as gold-set rows** | **Strongest.** It takes the criticism seriously, explains without excusing, and converts a complaint into the most valuable evaluation data you can get |
| **2** | **Show the abstention path.** The system should have said it was not confident about exclusions rather than answering. If it didn't, that is the defect — and it is fixable | Honest and specific; concedes a real fault, which is usually the right move with a sceptical frontline |
| **3** | **Reposition the product.** If exclusions are the risk, the product finds and surfaces candidate exclusions for a human rather than answering coverage questions | Sometimes the correct product decision. Weakest as an immediate reply — it sounds like retreat unless the reframe is genuinely better |

---

## Exit checklist — Section 28

- [ ] I can explain next-token prediction and derive four product constraints from it. **(L1/L4 — the section's spine)**
- [ ] I can say why arithmetic and identifiers must be handled in code. **(L4)**
- [ ] I can name three ways embeddings fail on insurance language. **(L3)**
- [ ] I can explain why a buried clause gets missed, and place the fix in retrieval. **(L4)**
- [ ] I can diagnose prompting vs retrieval vs fine-tuning vs product framing. **(L4 — the highest-yield item)**
- [ ] I can explain why temperature 0 is not determinism. **(L4)**
- [ ] I can state why hallucination is intrinsic and what that licenses. **(L4)**
- [ ] I can price chain-of-thought in latency and tokens, and say when not to use it. **(L3)**
- [ ] I can introduce non-determinism to a stakeholder at kickoff without losing the room. **(L4)**
- [ ] I can say why the model layer commoditises and what that means for strategy. **(L3/L4)**

---

## 28.17 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | Next-token prediction; sampling; the transformer and attention | **B** — foundational, uncontested | Standard across every reference treatment. **No primary paper was read at source here** (egress-blocked); the mechanism is not in dispute |
| 2 | Attention cost grows ~quadratically with sequence length | **B** | True of the base operation; modern implementations reduce the constant substantially. **The shape is the teaching point, not the exponent** |
| 3 | "Lost in the middle" — degraded recall for mid-context material | **B** | Widely reproduced across models and studies. Magnitude varies by model and task; do not quote a figure |
| 4 | Temperature 0 does not guarantee identical outputs | **B**, and repeatedly observed | Batching, floating-point non-associativity on parallel hardware, and silent model updates. **The product consequence is the durable part** |
| 5 | Chain-of-thought improves multi-step accuracy | **B** | Well established. The corollary — that emitted reasoning is generated prose rather than a computation transcript — is a **Position**, and load-bearing |
| 6 | Scaling laws — smooth, predictable capability gains | **B** | The strategist consequence in §28.9 is a **Position** carried from [§11.2](./11-ai-evolution-anticipation.md#112-where-durable-advantage-sits-when-models-commoditise) |
| 7 | Token counts, costs and the £/query arithmetic in §28.2 | **⚠️ D — illustrative construction** | Word-to-token ratios and per-token prices are **chosen, and both move**. Re-derive against your own provider's pricing before quoting |
| 8 | Insurance tokenisation examples; embedding failures on negation, version and number | **Position**, mechanically sound | The mechanisms are established; the specific insurance instances are constructed to teach and were not measured |
| 9 | The prompting / retrieval / fine-tuning / framing diagnosis table | **Position** — the section's most useful artifact and its least sourced | Consistent with practice and with [§23's](./23-data-product-management.md) constraint argument. **Offered as a diagnostic, not a finding** |

---

## 28.18 Further reading

| Where | What it adds |
|---|---|
| [Section 24](./24-rag-retrieval-product-design.md) | The retrieval machinery this section says most problems belong in |
| [Section 25](./25-the-ml-layer-under-the-product.md) | The classical ML layer — calibration, leakage, confusion matrices |
| [Section 17](./17-ai-product-craft-what-changed.md) | Context engineering, memory and erasure — the layer above the window |
| [Section 22 §22.10](./22-agentic-ai-product-management.md#2210-metrics) | Where ReAct becomes a product with a cost distribution |
| [Section 16 §16.1](./16-reference-sections.md#161-domain-1--ai--genai-technology-compressed--45-at-target) | The compressed technology domain this section expands |
| [Section 11 §11.2](./11-ai-evolution-anticipation.md#112-where-durable-advantage-sits-when-models-commoditise) | Why commoditisation follows from scaling |
| [Module 2 — How LLMs Work](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-2-how-llms-work.md) | The engine-room treatment, at greater technical depth |
| [Module 3 — Prompt Engineering](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-3-prompt-engineering.md) | The applied prompting craft, with worked patterns |

---

*Nothing here is legal, regulatory or actuarial advice. Model behaviour varies by provider and version; verify against your own provider's current documentation before relying on any specific figure.*

→ Next: **[Section 29 — Tools, MCP &amp; the Integration Layer](./29-tools-mcp-integration-layer.md)**
← Back to **[Learning Guide home](./README.md)**
