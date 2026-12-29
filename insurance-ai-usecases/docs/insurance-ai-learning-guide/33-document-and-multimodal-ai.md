# Section 33 — Document & Multimodal AI: Getting the Text Out

**The layer beneath retrieval · Thirty-third in the [build order](./README.md#build-order) · Where insurance AI actually starts**

> **This guide has argued for thirty-two sections that the highest-value insurance AI use cases are document problems** — [§13.1](./13-core-modernisation-platform-strategy.md#131-the-three-positions-and-how-to-recommend-among-them) uses it to unblock a core-modernisation wait, [§23](./23-data-product-management.md) uses it to redefine data readiness, [§24](./24-rag-retrieval-product-design.md) builds retrieval on top of it. **And none of them explain how the text gets out of the document.**
>
> **The T-shape stopping condition:** deep enough when you can **specify an extraction product, read its confidence output, and say what caps its accuracy.** Too deep when you are choosing between vision backbones.

**The measured gap this closes.** Against the thirty-two sections before it:

| Term | Files, before this section |
|---|---:|
| `document AI` · `handwriting` · `table extraction` | **0** |
| `OCR` | 2 — both in passing |
| `multimodal` | 2 |
| `computer vision` | 1 |

[Section 24](./24-rag-retrieval-product-design.md) begins at *"you have text, now chunk it."* **This is everything before that sentence** — and in a market that runs on PDFs, scans, photographs and handwriting, it is where most of the accuracy is won or lost.

---

## Visual overview — the pipeline, and where the ceiling is set

```mermaid
flowchart LR
    A["<b>WHAT ARRIVES</b><br/>born-digital PDF ·<br/>scan · photo of a scan ·<br/>email chain · handwriting"] --> B["<b>LAYOUT</b><br/>pages, columns,<br/>tables, reading order"]
    B --> C["<b>CHARACTERS</b><br/>OCR, or a<br/>vision-language model"]
    C --> D["<b>STRUCTURE</b><br/>fields, with<br/>confidence and spans"]
    D --> E["<b>VALIDATION</b><br/>deterministic checks"]
    E --> F["<b>DOWNSTREAM</b><br/>retrieval · decisions ·<br/>everything in §24"]

    C -.->|"<b>the ceiling is set here</b>"| G["<b>Nothing downstream<br/>can exceed extraction quality.</b><br/>Retrieval, reasoning and<br/>the model cannot recover<br/>a character that was<br/>never read."]

    style A fill:#78350f,color:#fff
    style D fill:#14532d,color:#fff
    style G fill:#1e3a5f,color:#fff,stroke-width:3px
```

> **The sentence this section exists to deliver:** ***"the model got it wrong" is, in an insurance document pipeline, usually "the page was never read properly"*** — and the two have completely different fixes, different owners and different costs.

---

## 33.1 The document zoo — and why the input mix *is* the specification

Insurance does not have *documents*. It has eight kinds, and they fail differently:

| What arrives | Share, typically | Its failure mode |
|---|---|---|
| **Born-digital PDF** | The easy case | Almost none — text is already there. **Extract it directly; never OCR a born-digital PDF** |
| **Clean scan** | Common | Skew, speckle, low DPI on small print — exactly where limits and excesses live |
| **Photograph of a document** | Rising fast, mobile-driven | Perspective, shadow, partial crop, glare. **The fastest-growing input and the least tested** |
| **Email chain with the answer buried** | Very common in broking | Reading order, quoted history, the signature block that looks like content |
| **Spreadsheet used as a document** | Bordereaux, schedules | Merged cells, multi-row headers, a total row that looks like data |
| **Handwritten or part-handwritten** | Proposal forms, adjuster notes | See [§33.6](#336-handwriting-and-the-tail-you-do-not-automate) |
| **Fax-lineage documents** | Still real in specialty | Degraded generations of the same page |
| **Photographs of damage** | Claims | A different problem entirely — [§33.5](#335-photographs-of-damage--a-different-problem-wearing-the-same-hat) |

> ### The finding
>
> **The input distribution is the product specification, and almost nobody measures it.**
>
> A pipeline evaluated on born-digital PDFs and deployed against a stream that is 30% phone photographs has not been evaluated. **The first artifact of any extraction product is a counted sample of what actually arrives** — 200 documents pulled at random from the real inbox, classified by the table above. It takes a day, it is the cheapest de-risking available, and its absence is the single most common cause of an extraction product that demos well and misses its accuracy target.

**The insurance-specific reason this bites harder here than elsewhere:** your input mix is **not under your control.** It is set by brokers, coverholders, claimants and repairers — parties you do not manage — and it **changes without notice** when one of them changes their process. [§27's Day-2 cadence](./27-end-to-end-agentic-claims.md#277-day-2--what-running-it-actually-looks-like) needs a row for it: *the mix has shifted* is a real drift class, distinct from model drift, and it is invisible unless someone is counting.

---

## 33.2 Layout is meaning

Text without layout is a bag of words in the wrong order, and in insurance the layout **is** the semantics:

| Structure | What is lost when layout is lost |
|---|---|
| **A schedule table** | Which limit belongs to which section. `£5,000,000` and `Public Liability` become two unrelated strings |
| **Multi-column wordings** | Reading order collapses; a sentence from column 2 continues one from column 1 |
| **Headers and footers** | Repeated on every page, so a naive extractor sees the policy number forty times and the section heading never |
| **Footnotes and endorsements** | The exclusion that modifies the clause above it is severed from it |
| **Sub-limits and provisos** | Indentation carries the scope. Flattened, a sub-limit reads as a limit |

> **This is why [§24.2's chunking](./24-rag-retrieval-product-design.md#242-chunking--the-decision-that-quietly-determines-quality) cannot be fixed downstream.** Chunking operates on whatever structure it is handed; if the schedule became a word soup at extraction, no chunking strategy recovers the row. **Layout-aware extraction is a precondition for good retrieval, not an optimisation of it.**

**The practical rule for tables**, which is where most insurance value sits: **a table must survive as a table.** Extract it to rows and columns with the header preserved, and keep it addressable — `schedule.row[3].limit` — rather than flattening it into prose. A schedule rendered as a sentence is a schedule you cannot validate.

---

## 33.3 OCR or a vision-language model — the two roads

Two architectures, and the choice is a product decision with an audit consequence:

| | **OCR + layout model** | **Vision-language model, direct** |
|---|---|---|
| How | Detect layout → recognise characters → assemble → extract fields | Give it the page image, ask for the fields |
| **Confidence** | **Per character and per field, from the recogniser** | **None that means anything** — see below |
| Handwriting | Weak to moderate | **Materially better** |
| Poor photographs | Brittle | **More robust** |
| Cost / latency | Low, predictable | Higher, variable |
| Determinism | High — same image, same text | **Sampled** ([§28.6](./28-how-the-model-works.md#286-sampling--why-the-same-question-gets-two-answers)) |
| Auditability | The characters were *read* | The answer was *produced* |

> ### The distinction that decides the architecture
>
> **An OCR engine that cannot read a character tells you so. A vision-language model that cannot read a character produces a plausible one.**
>
> This is [§28.8](./28-how-the-model-works.md#288-why-hallucination-is-intrinsic-and-what-that-licenses) arriving in the extraction layer, and it is sharper here than anywhere else in the guide — because a hallucinated *sentence* usually reads oddly, while a hallucinated **policy number, sum insured or date of loss** looks exactly like a correct one. There is nothing in the output to inspect.

**The design that works in practice is neither road alone:**

1. **Born-digital → parse directly.** No recognition step at all.
2. **Scans and clean images → OCR with layout**, keeping per-field confidence.
3. **Low-confidence regions, handwriting and photographs → a vision model**, *as a second pass on the region*, not on the whole page.
4. **Every field, from either road → deterministic validation** ([§29.2.2](./29-tools-mcp-integration-layer.md#2922-structured-output--the-seam-where-the-model-meets-the-workflow)) and a **span pointing back at the pixels it came from.**

**Point 4 is the one that makes the whole thing auditable.** A field with a bounding box can be shown to a human, checked in a second, and disputed. A field without one is an assertion.

---

## 33.4 Confidence, and the gate that has to be per field

**Document-level confidence is nearly useless.** A submission where the insured name is crisp and the sum insured is smudged has one number that describes neither.

**The routing design:**

| Field confidence | Behaviour |
|---|---|
| **High** | Straight through |
| **Medium** | **Present to a human with the field highlighted and the span shown** — a two-second check, not a re-key |
| **Low** | Route the document to full manual handling |
| **Absent** | ⚠️ Treat as low. **A model that returns no confidence is not returning high confidence** |

**And weight by consequence, not by uncertainty alone.** The sum insured at 94% and the broker's reference at 94% are not the same risk. [§27's](./27-end-to-end-agentic-claims.md#2723-the-boundary-specification) rule applies: **the threshold is set by what the field does downstream**, so a field feeding a payment carries a higher bar than one feeding a search index.

> **The instrument — the field criticality table.** One row per extracted field: *name · type · downstream use · consequence if wrong · confidence threshold · validation rule.* It is a page long, it is the thing engineering actually builds from, and writing it is a product-management afternoon.

### The extraction pipeline, with the per-field gate drawn in

```mermaid
flowchart LR
    IN(["Inbound file"]) --> CL["Classify<br/>document type"]
    CL --> TL{"Text layer<br/>present?<br/>code"}
    TL -->|yes| PA["Parse text<br/>and layout"]
    TL -->|no| OC["OCR or vision<br/>model reads<br/>the image"]
    PA --> EX["Extract fields,<br/>each with page<br/>and position"]
    OC --> EX
    EX --> GT{"Per-field gate<br/>confidence x<br/>consequence<br/>code"}
    GT -->|"low consequence,<br/>high confidence"| WR["Write to the<br/>record with<br/>evidence"]
    GT -->|"critical field<br/>or low confidence"| HQ["Review queue:<br/>person confirms"]
    HQ --> WR
    HQ --> LB["Correction kept<br/>as a label"]

    classDef model fill:#7c2d12,color:#fff
    classDef code fill:#14532d,color:#fff
    classDef human fill:#1e3a5f,color:#fff
    class CL,OC,EX model
    class TL,GT,WR code
    class HQ human
```

> **Simple to advanced, on this one diagram.** *L1:* a person reads the summary. *L2:* every field goes to the review queue, pre-filled. *L3:* the gate sends low-consequence, high-confidence fields straight to the record. *L4:* the pipeline runs on every inbound pack unasked. **The gate is the same object at every level — what moves is the threshold, and only on the evidence of the corrections the queue produces** ([§42](./42-the-data-flywheel.md)).

---

## 33.5 Photographs of damage — a different problem wearing the same hat

Damage assessment gets grouped with document extraction because both are "vision". **They are not the same problem**, and treating them alike is how a claims product acquires a liability:

| | Document extraction | Damage assessment |
|---|---|---|
| Ground truth | **Exists.** The document says what it says | **Contested.** Two adjusters disagree |
| Verifiable | Yes — read the page | Only by physical inspection |
| Failure | A wrong character | **A wrong valuation, or a missed structural issue** |
| Boundary | Extract, then validate | **Estimate only. Never determine** |

**The boundary here is the sharpest in the guide, and it should be stated plainly in any specification:**

> **A model may estimate severity and propose a repair category. It may never determine repair-versus-total-loss, and it may never close an assessment on a vehicle or a property it has only seen photographs of.** The reason is not model quality — it is that **the photograph does not contain the information**. Structural damage behind a panel, water behind a wall, and pre-existing damage are not in the image, and no improvement in the model puts them there.

**Two failure modes worth naming**, both of which have real-world analogues:

- **Pre-existing damage attributed to the incident** — the model cannot date a scratch, and a claimant photographing their car has an incentive.
- **Same-image reuse across claims** — an image-hash and duplicate check is a *deterministic* fraud control, cheap, and routinely absent. It belongs in [§25's](./25-the-ml-layer-under-the-product.md) fraud stack, not in the vision model.

### 33.5.1 Video — what the extra dimension actually buys, and what it costs

**Video is arriving in insurance through three doors** — guided capture in a claims app, live video assessment with a handler, and dashcam or bodycam footage — and it is usually specified as *"photographs, but more"*. It is not.

| | Photographs | Video |
|---|---|---|
| **What the extra dimension adds** | — | **Continuity and motion**: that these images are of *one* vehicle at *one* time; a walk-around that cannot be assembled from unrelated stock images; and audio — the customer narrating, which is often the highest-value channel in the file |
| **The fraud position** | Individually substitutable; needs a hash check | **Materially harder to fabricate consistently** today, and [§39](./39-emerging-tech-and-sustainability.md) is the reason not to build a control that depends on that staying true |
| **Cost shape** | Per image | **Per sampled frame.** A 90-second clip at 1 fps is 90 images. **Frame sampling is the whole cost decision**, and naive processing of every frame is how a video feature's unit economics collapse ([§10.2.1](./10-ai-economics-value-realisation.md#1021-contribution-per-user--the-decomposition-that-answers-can-this-scale-to-10-million)) |
| **Latency** | Seconds | Upload dominates, and it happens on a customer's mobile connection at the roadside. **The product constraint is bandwidth, not inference** |
| **Evidence and retention** | An image | A far larger object, frequently containing **bystanders, other vehicles, addresses and speech** — a materially wider data-protection surface than the claim requires |

**Three product rules that follow:**

1. **Guided capture beats free video, decisively.** A structured prompt sequence — *"now the front nearside, now the VIN plate"* — produces a small number of known-purpose frames instead of 90 seconds of unstructured footage. It improves quality and cuts cost at the same time, which is rare.
2. **Sample deliberately, and record the sampling policy.** Which frames were assessed is part of the audit trail; *"we looked at the video"* is not reconstructable.
3. **The §33.5 boundary is unchanged and this is the section's point.** Video adds continuity, not sub-surface information. **A model may still only estimate; it still may never determine total loss.** More pixels of the outside of a panel is not information about the inside of it.

> **The honest verdict:** video's strongest current use in insurance is **not better damage assessment — it is better evidence and better first-notification capture**, plus the audio narration. Specify it for that and it pays. Specify it as an accuracy upgrade to photo assessment and it will disappoint at a cost per claim that is hard to defend.

---

## 33.6 Handwriting, and the tail you do not automate

Handwriting recognition has improved considerably and **it is still the place to stop.** Proposal forms, adjuster field notes, medical practitioner reports and older claim files carry accuracy far below printed text, with **wide variance by writer** — which means a per-document average conceals a per-writer catastrophe.

**The honest product positions, in order:**

1. **Do not automate it.** Route handwritten documents to humans and automate the other 80%. **Usually correct**, and the one most teams skip past.
2. **Automate the printed fields, human the handwritten ones**, on the same form. Most insurance forms are mixed, and this splits the work along the accuracy boundary rather than the document boundary.
3. **Assist the human** — surface a best guess with the image beside it, so the operator confirms rather than transcribes. **Genuine savings, no accuracy claim.**

> **Position 3 is the one that survives contact with reality**, and it is worth noting that it is not really extraction — **it is [human-AI interaction design](./06-ai-product-management.md#66-expansion--ai-ux--human-ai-interaction-design)**, and its value is measured in seconds saved per field rather than in accuracy.

---

### 33.6.1 Arabic — right-to-left, cursive, mixed-script, and a dialect problem on the voice side

*Added in the October 2026 plan: a Gulf client's documents are not a translation exercise. Grade **B/C** from search summaries; no benchmark figure is quoted, because they vary by engine, font and handwriting and **must be re-measured on the client's own mix** ([§33.8](#338-evaluating-extraction)).*

| What is different | Why it breaks an English-first pipeline | The control |
|---|---|---|
| **Cursive script, letters change shape by position, ligatures and dots** | Character segmentation that works for Latin text fails; a single dot changes a letter | Evaluate on **Arabic-native** documents, not translated samples; modern vision-language models are reported to beat traditional OCR engines on Arabic by a wide margin, **but still need domain tuning and human review for high accuracy** |
| **Right-to-left flow, mixed with left-to-right numbers and Latin names** | Layout analysis and reading order go wrong on bilingual forms; a sum insured can be read in the wrong order | Layout is meaning ([§33.2](#332-layout-is-meaning)): test **bilingual forms** specifically; validate every number in code |
| **Handwriting and stamps** | The tail you do not automate ([§33.6](#336-handwriting-and-the-tail-you-do-not-automate)) is longer | Route to a person by confidence; do not average it away |
| **Diacritics and spelling variation** | The same name has several valid transliterations | **Entity resolution on names is harder** ([§47.2](./47-the-insurance-data-model.md#472-layer-1--party-and-relationship)): do not merge on a Latin-script match alone |
| **Dialects (Gulf, Levantine, Egyptian, Maghrebi) differ from Modern Standard Arabic** | Speech recognition and chat trained on formal text underperform on a caller's dialect ([§34](./34-conversational-voice-cx-ai.md)) | Test voice on the **client's customer dialect mix**, per channel |
| **Mixed Arabic and English in one sentence** | Code-switching defeats single-language models | Evaluate mixed utterances as their own stratum ([§04.6.1](./04-ai-evaluation-quality-assurance.md#461-conditional-performance--for-whom-and-under-what-conditions)) |

> **The acceptance test for a Gulf deployment is conditional performance by language, script and dialect.** An aggregate 94% across a bilingual mix can hide 70% on handwritten Arabic claim forms — the conditional-performance finding of [§04.6.1](./04-ai-evaluation-quality-assurance.md#461-conditional-performance--for-whom-and-under-what-conditions), applied to a population where it bites hardest. The existing Gulf evidence in [§49.5](./49-what-insurers-have-actually-deployed.md#495-the-middle-east--what-verified-and-what-did-not) (Tokio Marine UAE document automation; Emirates Insurance's in-country platform) does not report language-stratified results.

## 33.7 The quality ceiling — the arithmetic that governs everything

**Downstream accuracy cannot exceed extraction accuracy, and extraction accuracy compounds across fields.** If a decision needs *n* fields all correct, and each is independently right with probability *p*:

| Per-field accuracy | 5 fields | 8 fields | 12 fields |
|---:|---:|---:|---:|
| **94%** | 73% | **61%** | 48% |
| **96%** | 82% | **72%** | 61% |
| **99%** | 95% | **92%** | 89% |
| **99.5%** | 98% | **96%** | 94% |

> ### The finding
>
> **Moving per-field accuracy from 96% to 99% moves an eight-field document from 72% to 92% — a three-point gain that is worth twenty points of product.**
>
> This is [§22.2.2's compound error](./22-agentic-ai-product-management.md#2222-compound-error--why-95-per-step-is-not-95) in the extraction layer, and it has three consequences that reorder a roadmap:
>
> 1. **Extract fewer fields.** Every field added to the required set multiplies the failure rate. *Do we actually need all twelve, or do eight decide the outcome?* is a product question with a large, immediate return.
> 2. **Per-field effort beats end-to-end effort.** Fixing the two worst fields does more than any general model upgrade.
> 3. **The headline accuracy number is nearly always per-field**, and the number that matters to the business is per-document. **Ask which one you are being shown.** They differ by twenty points and both are honestly reported.

---

## 33.8 Evaluating extraction

[Section 04's](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) discipline, with four extraction-specific requirements:

| Requirement | Why |
|---|---|
| **Stratified by input type**, per §33.1 | Otherwise the score is a weighted average of a mix you did not choose and will not keep |
| **Field-level scoring, and a document-level "all correct" rate** | Report both. §33.7 |
| **Normalisation rules agreed in advance** | Is `£1,250,000.00` equal to `1250000`? Is `J. Smith` equal to `John Smith`? **These are adjudication rules, and unwritten they become arguments** |
| **A span for every extracted field** | Makes a disagreement resolvable by looking, rather than by opinion |

**Table extraction needs its own metric.** A table is right when **every cell is right and the structure is right** — a schedule with correct values in shifted rows is completely wrong and scores well on any cell-level average. Score tables as whole objects.

> **A 2026 caution on published benchmarks (Grade C — vendor sources; do not quote the numbers).** Vendor-published comparisons repeatedly report that models scoring **95% or more on public document benchmarks fall to roughly 70–80% on real insurance submissions**, because public sets exclude **layout variability, scan degradation and multi-page context**. The *direction* is exactly [§33.7's](#337-the-quality-ceiling--the-arithmetic-that-governs-everything): per-field accuracy compounds, and [the input mix is the specification](#331-the-document-zoo--and-why-the-input-mix-is-the-specification). **So never accept a benchmark score as a launch number.** Run a bake-off on your own last 200 broker PDFs, stratified by channel ([§43, exercise 7](./43-the-practice-set.md#exercise-7--build-buy-or-neither)) — the only figure that predicts your production accuracy is one measured on your documents.

---

## 33.9 The boundary applied to document AI

| Activity | Model may **propose** | Only code / a named human may **decide** |
|---|---|---|
| Reading characters | The transcription | **Whether it is legible enough to use** — the confidence gate |
| Identifiers, sums, dates | Extract them | **Validate them** — checksum, range, cross-field ([§28.2](./28-how-the-model-works.md#282-tokens--the-unit-you-are-billed-in-and-the-unit-that-breaks-your-document)) |
| Tables | Reconstruct rows and columns | Whether the structure survived |
| Missing values | **Say `unknown`** | **Never invent one to complete a schema** ([§29.2.2](./29-tools-mcp-integration-layer.md#2922-structured-output--the-seam-where-the-model-meets-the-workflow)) |
| Damage severity | Estimate, with a range | **Repair vs total loss — an adjuster or engineer** |
| Pre-existing damage | Flag a suspicion | **Never attribute causation from an image** |
| Handwriting | Offer a best guess beside the image | **The operator confirms** |

> **The rule:** *a model may read a document; it may never certify what it read.* Certification is a confidence gate plus a validation rule plus, above a threshold, a person — which is the same shape as [§13.6's](./13-core-modernisation-platform-strategy.md#136-the-boundary-applied-to-modernisation) *explain a legacy system, never certify a migrated one.*

---

## 33.10 Metrics

| Metric | Why |
|---|---|
| **Per-field accuracy, and per-document all-correct** | §33.7. Report both, always |
| **Input mix, tracked over time** | The drift class nobody watches. A shift toward phone photos degrades everything silently |
| **Straight-through rate by confidence band** | Where the routing thresholds actually sit |
| **Human correction rate per field** | Ranks the fields worth fixing — the highest-return list in the product |
| **Seconds per human check** | Whether the assisted mode is actually assisting |
| **Unknown/abstain rate** | Should be non-zero. **A fall is the alarm** |
| **Table structural accuracy** | Separate from cell accuracy |

---

## 33.11 Failure modes

| # | Failure | How it presents | Cost |
|---|---|---|---|
| 1 | **Evaluated on a mix that isn't the real one** | Great pilot, missed target | The commonest cause of extraction disappointment |
| 2 | **OCR run on born-digital PDFs** | Slower, worse, more expensive | Errors introduced into text that was already perfect |
| 3 | **Layout discarded before chunking** | Retrieval "underperforms" | A §24 problem created in §33 |
| 4 | **Vision model with no confidence** | Clean output, no gate | A plausible policy number that nobody can question |
| 5 | **Document-level confidence only** | Coarse routing | Good documents held; bad fields released |
| 6 | **Twelve fields required where eight would do** | Low all-correct rate | 61% instead of 72%, for no product benefit |
| 7 | **Damage model determines total loss** | Fast decisions | A liability, and a regulatory problem |
| 8 | **Schema forces a value where none exists** | No nulls in the data | Invented figures downstream of nothing |
| 9 | **Duplicate-image fraud check absent** | Nothing, until it is found | A deterministic control that was never built |
| 10 | **Handwriting automated to hit a coverage target** | Average accuracy looks fine | Per-writer failures concentrated on the oldest files |

---

## 33.12 Consulting lens

**Five questions that assess an extraction product in one meeting:**

1. *"What is your input mix, counted — not estimated?"* **Lead with this.** Most teams cannot answer it, and the answer usually explains the accuracy shortfall on the spot.
2. *"Is that accuracy per field or per document?"*
3. *"What does the system do with a field it cannot read?"*
4. *"Can you show me the pixels a given field came from?"*
5. *"Which two fields cause the most human corrections?"* — the highest-return backlog in the product, and it is nearly always already in the data.

### Three ranked options — a client whose extraction pilot hit 94% per field and is judged a failure at 61% per document

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Cut the required field set, and fix the worst two fields.** Establish which fields actually decide the downstream outcome; drop the rest to best-effort. **Then attack the two highest-correction fields specifically** | **Strongest.** Both moves are cheap, and together they typically move all-correct further than a model change would. Requires the business to say which fields really matter |
| **2** | **Re-band the routing.** Keep the model; route medium-confidence fields to a two-second human check with the span shown rather than treating the document as failed | Delivers value immediately and concedes that full automation is not close. Needs the review capacity to exist |
| **3** | ⚠️ **Improve the model.** A better recogniser, or a vision second pass on low-confidence regions | Legitimate and the slowest of the three. **Do it after 1 and 2**, or you will pay for a model gain that a field-count reduction would have given you free |

---

## 33.13 Defense drills

### Drill 1 — the COO

> *"You told us 94% accuracy. Operations say a third of documents come back wrong. Which is it?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Both are true, and I should have given you the second number first."** 94% is per field; the workflow needs eight fields right, and 0.94⁸ is 61%. **Then give them the lever immediately: cutting to the five fields that decide the outcome takes it to 73%, and fixing the two worst fields takes it further** — neither needs a new model | **Strongest.** It owns the reporting failure, explains it in one line of arithmetic, and arrives with a fix rather than an apology |
| **2** | **Show the correction data.** Two fields cause most of the rework. Fix those and the all-correct rate moves without touching anything else | Concrete and immediately actionable; slightly evasive as a direct answer to "which is it" |
| **3** | **Re-scope to assisted.** Stop claiming straight-through; present every document to a human with fields highlighted and confidence shown. **Savings become seconds-per-document rather than documents-avoided** | Honest and often correct. It is a smaller claim, and it holds |

### Drill 2 — the Head of Claims

> *"The vision model can assess damage from photos. Why are we still paying engineers?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Because the information isn't in the photograph."** Structural damage behind a panel, water behind a wall, and whether a scratch pre-dates the incident are not in the image, and **no model improvement puts them there.** The model estimates severity and triages; the determination stays with someone who can look behind the panel | **Strongest.** It is a statement about the input, not about model quality, so it does not age with the technology |
| **2** | **Show where it does pay.** Triage, routing, early reserve indication and duplicate-image detection are real savings — **and none of them require the model to be the decision-maker** | Constructive; redirects to value without conceding the determination |
| **3** | ⚠️ **Name the exposure.** A total-loss call made from photographs, wrong, on a customer's only vehicle, is a complaint with a regulatory tail. **Ask who signs that decision today** | Effective with anyone who has handled the complaint; reads as fear-selling if it leads |

### Drill 3 — the broker relationship lead

> *"Our accuracy dropped this quarter and nothing changed on your side."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Something did change — the documents."** Show the input mix over time. A shift toward phone photographs or a broker changing their template moves accuracy with no model change at all. **This is a drift class we track precisely because we do not control the input** | **Strongest** when the data exists — which is why §33.1's counted sample and the ongoing mix metric are worth the day they cost |
| **2** | **Segment by source.** Accuracy by broker often localises the change to one counterparty, which turns a product conversation into a very short relationship conversation | Highly actionable; requires source tagging to have been designed in |
| **3** | **Re-baseline honestly.** If the mix has permanently shifted, the old number described an input that no longer arrives — **restate the target rather than defend the old one** | The right long answer; weakest as an opener because it sounds like conceding |

---

## Exit checklist — Section 33

- [ ] I can name the eight document types and the failure mode of each. **(L1/L2)**
- [ ] I can explain why the input mix is the specification, and produce a counted sample. **(L3/L4)**
- [ ] I can explain why layout must survive to make chunking work. **(L4)**
- [ ] I can state the difference between an OCR confidence and a vision model's silence. **(L4 — the section's sharpest point)**
- [ ] I can design field-level routing weighted by consequence. **(L3)**
- [ ] I can compute the compound quality ceiling and use it to cut a field set. **(L4)**
- [ ] I can state the boundary on damage assessment and why it does not age. **(L4)**
- [ ] I can say when not to automate handwriting. **(L3)**
- [ ] I can specify an extraction gold set with normalisation rules and spans. **(L3/L4)**
- [ ] I can tell per-field from per-document accuracy in someone else's number. **(L4)**

---

## 33.14 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The eight document types and their failure modes | **Position** — a constructed taxonomy | Drawn from the shape of insurance document flows. **Share estimates are deliberately omitted** because they vary enormously by line and market |
| 2 | Layout loss degrades downstream retrieval | **B**, mechanically clear | Follows from [§24.2](./24-rag-retrieval-product-design.md#242-chunking--the-decision-that-quietly-determines-quality). Magnitude not measured here |
| 3 | OCR gives per-character confidence; a VLM does not | **B** | A property of the architectures, not of any product. **Some vendors expose proxy scores; treat those as calibrated only if they have been checked** ([§25.2](./25-the-ml-layer-under-the-product.md#252-calibration--the-property-that-makes-a-confidence-score-honest)) |
| 4 | The compound accuracy table (0.94ⁿ etc.) | **Arithmetic**, exact | ⚠️ **It assumes field errors are independent, which they are not** — a bad scan degrades all fields together. **So the real all-correct rate is usually somewhat better than the table, and the ordering and the lever are unaffected** |
| 5 | Handwriting accuracy varies widely by writer | **B** | Well established. **No figure quoted, deliberately** |
| 6 | Photographs do not contain sub-surface damage | **Position**, and physically obvious | The durable form of the argument: it is a statement about the input, so it does not age with model capability |
| 7 | Duplicate-image detection as a deterministic fraud control | **Position** | Cheap, standard practice, and frequently absent. Frequency not measured |
| 8 | Input-mix drift as a distinct drift class | **Position** | Consistent with [§25.5](./25-the-ml-layer-under-the-product.md#255-day-2--drift-and-what-to-actually-do-about-it). Named here because the insurance input is supplied by third parties |
| +1 | Models scoring 95%+ on public document benchmarks fall to ~70–80% on real insurance submissions | **C** ⚠️ | Vendor benchmark write-ups (2026). **Directionally consistent with §33.7; the figures must not be quoted** |

---

## 33.15 Further reading

| Where | What it adds |
|---|---|
| [Section 24](./24-rag-retrieval-product-design.md) | Everything downstream of this section |
| [Section 28 §28.2](./28-how-the-model-works.md#282-tokens--the-unit-you-are-billed-in-and-the-unit-that-breaks-your-document) | Why identifiers and numbers must be validated in code |
| [Section 29 §29.2.2](./29-tools-mcp-integration-layer.md#2922-structured-output--the-seam-where-the-model-meets-the-workflow) | Schemas, explicit unknowns, and spans |
| [Section 22 §22.2.2](./22-agentic-ai-product-management.md#2222-compound-error--why-95-per-step-is-not-95) | The same compounding argument, one layer up |
| [Section 06 §6.6](./06-ai-product-management.md#66-expansion--ai-ux--human-ai-interaction-design) | The assisted-review interface §33.6 depends on |
| [Section 04 §4.16](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) | The gold-set method this section specialises |
| [Module 13 — Line of Business Deep Dives](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-13-line-of-business-deep-dives.md) | Which documents matter in which line |

---

*Nothing here is legal, regulatory or engineering advice. Damage assessment and total-loss determination are regulated activities in several markets; confirm the position before designing automation around them.*

→ Next: **[Section 34 — Conversational, Voice &amp; CX AI](./34-conversational-voice-cx-ai.md)**
← Back to **[Learning Guide home](./README.md)**
