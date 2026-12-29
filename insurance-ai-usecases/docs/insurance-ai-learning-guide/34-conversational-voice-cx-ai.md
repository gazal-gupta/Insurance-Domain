# Section 34 — Conversational, Voice & CX AI

**The real-time layer · Thirty-fourth in the [build order](./README.md#build-order) · Where the customer is the evaluator**

> **Every product in this guide so far has a human between the model and the consequence.** [§27's](./27-end-to-end-agentic-claims.md) claims agent recommends and a handler reviews. [§33's](./33-document-and-multimodal-ai.md) extraction routes low confidence to a person. **A conversational product has no such gap.** The output goes to a customer, in real time, and the first reviewer is the person it was wrong to.
>
> **The T-shape stopping condition:** deep enough when you can **choose between deflect, assist and automate, draw the boundary for each, and name the metric that will lie to you.** Too deep when you are tuning acoustic models.

**The measured gap this closes.** Against the thirty-three sections before it:

| Term | Files, before this section |
|---|---:|
| `conversational` · `chatbot` · `speech` | 1 each — all in passing |
| IVR · deflection · containment | **0** |
| `accessibility` | 1 |

Contact handling is one of the two or three largest AI spends in insurance, and the guide had a single sentence about it.

---

## Visual overview — three postures, and the gap that closes

```mermaid
flowchart TB
    subgraph SAFE["<b>A HUMAN IS IN THE LOOP</b>"]
        direction LR
        D["<b>DEFLECT</b><br/>self-serve answers<br/>before a queue"] --- A["<b>ASSIST</b><br/>agent-facing:<br/>suggest, summarise,<br/>retrieve"]
    end

    SAFE --> AU["<b>AUTOMATE</b><br/>customer-facing,<br/>no human in the turn"]

    AU --> R{"<b>REAL TIME</b>"}
    R --> R1["no review step"]
    R --> R2["no undo — it was said"]
    R --> R3["the customer<br/>is the evaluator"]
    R --> R4["latency is a<br/>product requirement"]

    style SAFE fill:#14532d,color:#fff
    style AU fill:#78350f,color:#fff,stroke-width:2px
    style R fill:#1e3a5f,color:#fff,stroke-width:3px
```

> **The three postures are not a maturity ladder.** Assist is not a stepping stone to automate; it is a different product with different economics, and **for most insurance conversations it is the correct final destination.**

---

## 34.1 Deflect, assist, automate

| | **Deflect** | **Assist** | **Automate** |
|---|---|---|---|
| Who talks to the model | The customer, in self-serve | **The handler** | The customer |
| Where the value is | Contacts that never enter a queue | Handle time, consistency, onboarding speed | Full contacts removed |
| Risk | A wrong answer with no handler present | **Low — a human filters everything** | **Highest in the guide** |
| Boundary | Answer general questions; **never account-specific ones without authentication** | Draft and retrieve; the handler commits | Narrow scope, hard-gated |
| Best insurance fit | Policy Q&A, *"how do I…"*, document requests | **Claims and service handling — the default answer** | Status queries, simple FNOL capture, appointment booking |

> **Assist is under-sold because its business case is unglamorous**, and it is where most of the realisable value in insurance sits. It keeps [§03's accountability architecture](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) intact for free — a named human is already on every interaction — and it reaches production months earlier because the governance conversation is a fraction of the size.

**The routing rule, which is really the whole design:**

> **Automate what is *bounded and checkable*. Assist what requires *judgement*. Deflect what is *general*. And authenticate before anything becomes account-specific.**

---

## 34.2 What changes when it is real time and spoken

Four properties, and every one of them invalidates a control the rest of this guide relies on:

| Property | What it breaks |
|---|---|
| **No review step** | [§27's](./27-end-to-end-agentic-claims.md#2722-the-autonomy-ladder-for-a-claim) escalation gate assumes a queue. There is no queue between the model and the caller |
| **No undo** | Everything the model says is at **[rung 5](./22-agentic-ai-product-management.md#the-reversibility-ladder-for-agent-actions) — it has left the building** the moment it is spoken. A conversational product is *entirely* above rung 4 |
| **The customer is the evaluator** | Your first quality signal is a complaint, unless you build one deliberately |
| **Latency is correctness** | A two-second pause in text is fine. In speech it is a broken turn, and the caller talks over it |

> **The consequence for the boundary, stated plainly:** because there is no reviewer inside the turn, **the constraint must be inside the scope.** You cannot review a conversational agent's output before it reaches the customer, so **what it is capable of saying is the only control you have** — retrieval restricted to approved content, no ability to quote or commit, and hard topic exits.

---

## 34.3 The voice stack, and the compounding underneath it

**Speech is not text with a microphone.** Five stages, each adding error and latency:

```text
speech → ASR → understanding → retrieval/policy → generation → TTS → speech
```

| Stage | Adds |
|---|---|
| **ASR** — speech to text | Errors on names, postcodes, policy numbers, accents, background noise |
| **Understanding** | Intent, entities — on already-imperfect text |
| **Retrieval / policy** | [Everything in §24](./24-rag-retrieval-product-design.md), including version certainty |
| **Generation** | [Everything in §28](./28-how-the-model-works.md) |
| **TTS** | Mispronounced names and reference numbers; prosody that reads as impatience |

**The compounding is the same arithmetic as [§22.2.2](./22-agentic-ai-product-management.md#2222-compound-error--why-95-per-step-is-not-95) and [§33.7](./33-document-and-multimodal-ai.md#337-the-quality-ceiling--the-arithmetic-that-governs-everything):** three stages at 95% is **86%**, not 95% — before the answer is even judged.

> **And the insurance-specific one that will find you: ASR is weakest on exactly the tokens that matter.** Postcodes, registration numbers, policy references, surnames and dates of birth are **the identifiers used to authenticate and to route** — and they are the strings ASR handles worst. **Never authenticate on a raw ASR transcription.** Confirm digit-by-digit, or authenticate out of band, and validate in code ([§28.2](./28-how-the-model-works.md#282-tokens--the-unit-you-are-billed-in-and-the-unit-that-breaks-your-document)).

---

## 34.4 The four insurance conversations, and their different boundaries

| Conversation | What makes it hard | The boundary |
|---|---|---|
| **FNOL by phone** | The caller may be shaken, injured or at the roadside. Information arrives out of order and incomplete | **Capture, confirm, reassure. Never assess liability, never indicate cover, never suggest a settlement figure** |
| **Policy Q&A** | The answer depends on *their* wording, at *their* renewal, with *their* endorsements | **Answer with a citation from the in-force wording, or abstain.** [Version certainty](./24-rag-retrieval-product-design.md#245-version-certainty--the-insurance-specific-failure) is the failure mode here |
| **Renewal and retention** | Outbound, commercial incentive, price-sensitive | **May explain; may not negotiate.** Any price or term is a code decision, and an offer is a [rung 6 commitment](./22-agentic-ai-product-management.md#the-reversibility-ladder-for-agent-actions) |
| **Complaints** | Regulated, timebound, and the customer is already unhappy | **Recognise and route. Never handle.** A complaint entering an automated flow is a second complaint |

> **The FNOL row carries the sharpest line in the section.** *"That sounds like it would be covered"* is a sentence a helpful model will produce, a distressed caller will rely on, and an insurer will be held to. **Coverage indication must be structurally impossible** — not discouraged in a prompt.

### A voice notification, as a sequence — and the handoff that has to be warm

```mermaid
sequenceDiagram
    autonumber
    participant C as Caller
    participant VA as Voice agent (speech, model, speech)
    participant ID as Identity and policy lookup (code)
    participant RU as Rules (code)
    participant H as Claims handler
    VA->>C: Discloses it is an automated assistant
    C->>VA: "A tree came down on my car"
    VA->>ID: Verify caller, find policy (READ)
    ID-->>VA: Policy in force
    VA->>C: Structured questions, one at a time
    C-->>VA: Answers, and "I can't get to work, I care for my mum"
    VA->>RU: Notification plus vulnerability cue
    RU-->>VA: Route to a person now
    VA->>H: Warm transfer with summary, so the caller does not repeat themselves
    H->>C: Takes over the call
    Note over VA,C: The assistant explains and collects. It never<br/>confirms cover, names an amount or promises a hire car
```

> **The design rule in one line:** *the voice agent's job ends where judgement or commitment begins* — and a vulnerability cue is a reason to hand over sooner, not to complete the call faster.

---

## 34.5 Vulnerability, in real time

[§27.6.1](./27-end-to-end-agentic-claims.md#2761-vulnerability--the-requirement-that-inverts-the-metric) establishes the rule: **optimise for recall, not precision**, because the cost asymmetry is enormous. In conversation it is harder and more urgent:

| Difference | Consequence |
|---|---|
| The signal arrives **mid-turn** | There is no batch to review. Detection must run continuously |
| Signals are **acoustic as well as lexical** | Distress, crying, long pauses, a third party speaking for the caller |
| There is **no time to deliberate** | The system must act on a suspicion, immediately |

> **The design rule: a vulnerability signal is an *immediate transfer*, not a flag for later.** Warm-transfer to a human, with what has been gathered, and **do not ask the caller to repeat it.** Making a distressed person tell their story twice is the failure the transfer was meant to prevent.

**And bereavement deserves its own path.** It is common in life, health and motor, it is detectable from very few words, and it is the single interaction most damaging to handle automatically. **A dedicated exit, triggered on low evidence, is correct** — this is precisely the case where a high false-positive rate is the right trade.

**Accessibility belongs here too**, and is usually missed: speech-impaired callers, deaf and hard-of-hearing customers, non-native speakers, and callers using relay services. **A voice-only channel with no equivalent path is an exclusion**, and under [Consumer Duty](./19-regulatory-requirements-by-region.md) an outcome that is good on average and bad for a cohort is not a good outcome.

---

## 34.6 The metric that will lie to you

**Containment rate — the share of contacts that never reached a human — is the industry's headline metric, and it rewards exactly the failure it should prevent.** It is [§27's straight-through-processing trap](./27-end-to-end-agentic-claims.md#2710-metrics) in a different channel: *a customer who gave up is contained.*

**Worked, on a mid-size personal lines insurer:**

| | |
|---|---:|
| Contacts per year | **1,200,000** |
| Fully-loaded cost per handled contact | **£4.50** |
| Total | **£5.4m** |
| Deflected by the assistant | **35% = 420,000** |
| **Reported saving** | **£1.89m** |

Now the number the dashboard does not carry:

| Repeat contact within 7 days | Returning contacts | Cost back at 1.4× handling | Real saving |
|---:|---:|---:|---:|
| 10% | 42,000 | £265k | £1.63m |
| **22%** | **92,400** | **£582k** | **£1.31m — the reported figure is overstated by 31%** |
| 40% | 168,000 | £1.06m | £0.83m |

> ### The finding
>
> **Deflection does not usually destroy value — it silently overstates it.** At a 22% repeat rate the saving is a third smaller than reported, and *it is reported at the moment of deflection*, before the return is knowable. The break-even is a repeat rate around **71%**, which is why this failure is invisible: the product is genuinely working, and the number is genuinely wrong.
>
> **The honest metric pair is resolution rate and 7-day repeat contact rate, read together** — and the 1.4× multiplier matters, because a customer returning after a failed self-serve attempt arrives later, more annoyed and more expensive than one who reached a human first.

**The metric set that does not lie:**

| Metric | Why |
|---|---|
| **Resolution rate** | Did the contact end with the customer's need met? |
| **7-day repeat contact rate** | The correction to containment |
| **Escalation quality** | Did the human receive context, or did the customer start again? |
| **Abstention / hand-off rate** | Should be non-zero. **A fall is the alarm** |
| **Vulnerability transfer recall** | The [§34.5](#345-vulnerability-in-real-time) obligation |
| **Time to first token / first word** | The one customers experience as competence |
| **Complaint rate vs the human baseline** | The outcome test |

---

## 34.7 The regulatory overlay

| Requirement | What it changes in the product |
|---|---|
| **Recording and consent** | Calls are recorded; the customer must know, and the recording is personal data with a retention period. **The transcript store is a processor** ([§4.3.1.1](./04-ai-evaluation-quality-assurance.md#4311-traces-and-spans--the-unit-you-actually-debug)) |
| **Consumer Duty** (UK) | Good outcomes for **every** cohort, not the average. Cohort-level reporting, not a headline CSAT |
| **Complaints handling** | Statutory timescales start when a complaint is *made*, not when it is *recognised*. **A missed complaint signal starts a clock nobody is watching** |
| **Automated decision-making** | If the conversation *decides* rather than *informs*, [GDPR Art. 22](./19-regulatory-requirements-by-region.md) engages. Keep decisions in code with a human path |
| **Accessibility** | An equivalent non-voice path, and support for relay services |
| **Disclosure** | Several regimes expect a customer to be told they are speaking to a machine. **Assume it, and design the disclosure line rather than retrofitting it** |

### 34.7.1 What moved in 2026 — and what has not (as of 2 October 2026)

| Item | Position now | What it changes in the product |
|---|---|---|
| **EU AI Act Art. 50(1)** — telling people they are talking to a machine | Applies from **2 Aug 2026**. A system that interacts directly with people must say so unless it is obvious from the context | **The disclosure line is a compliance requirement in the EU, not a courtesy.** "Obvious from the context" is a defence you would be arguing after the fact; a voice agent with a human-sounding voice is the case least likely to win it |
| **EU AI Act Art. 50(2)** — machine-readable marking of synthetic audio | New systems placed on the market after 2 Aug 2026 must comply from the start; systems already on the market have until **2 Dec 2026** | Ask the voice vendor which side of that date their product sits on, **in writing**. Marking is a vendor capability you cannot add yourself |
| **US — FCC, 8 Feb 2024** | AI-generated or cloned voices are an "artificial or prerecorded voice" under the TCPA, so **prior express consent** is required for such calls (written consent for marketing). A federal "this call uses AI" disclosure rule was still only a proposal in mid-2026 | **Outbound is the exposure, not inbound.** A renewal-reminder campaign run by a voice agent is a TCPA question before it is an AI question |
| **UK — UK GDPR Arts 22A–22D** (in force 5 Feb 2026) | Solely-automated significant decisions are no longer prohibited by default; they need safeguards — information, a way to make representations, **human intervention, and a way to contest** | The "keep decisions in code with a human path" rule above is now the *statutory shape* of the safeguard rather than only good practice |
| **Complaints now arrive written by AI** | The Financial Ombudsman Service told the Mills Review that consumers increasingly use AI to write complaints, and that these often cite laws or rulings that do not exist | Complaint triage must not treat a confident legal citation as evidence the complaint is well-founded **or** as a reason to deprioritise it. **The clock starts either way** |

> **Design consequence.** Disclosure, consent and contest are three separate jobs and the voice stack does not do any of them by default. **Put the disclosure in the first two seconds of the script, record that it was played, and make "speak to a person" available at every turn** — those three choices satisfy the strictest of the regimes above and cost almost nothing before build.

> **Language is a performance variable, not a feature.** For a Gulf deployment, speech recognition and chat must be tested on the customer base's **actual dialect mix and on Arabic–English code-switching**, per channel; Modern Standard Arabic results do not transfer. See [§33.6.1](./33-document-and-multimodal-ai.md#3361-arabic--right-to-left-cursive-mixed-script-and-a-dialect-problem-on-the-voice-side) for the document side and the conditional-performance test.

---

## 34.8 The boundary applied to conversation

| Activity | Model may **propose** | Only code / a named human may **decide** |
|---|---|---|
| Answering a general question | The answer, with a citation | Whether the source is in-force |
| Identifying the customer | Capture what was said | **Authentication — in code, never on raw ASR** |
| Indicating cover | **Nothing** | **A human, or a deterministic rules engine** |
| Quoting a price or terms | **Nothing** | **The rating engine** |
| Making an offer | **Nothing** | Rung 6 — outside agent authority |
| Recognising vulnerability | **Raise it** | **Immediate transfer. Never cleared by the model** |
| Recognising a complaint | Flag it | **Route it. Never handle it** |
| Ending the conversation | Propose a close | Whether the need was met |

> **The rule:** ***a conversational agent may explain, and may never commit.*** Everything that binds the insurer — cover, price, terms, an offer, an admission — is outside the turn.

---

## 34.9 Failure modes

| # | Failure | How it presents | Cost |
|---|---|---|---|
| 1 | **Containment optimised** | Excellent dashboard | Customers who gave up, counted as successes |
| 2 | **Coverage indicated in an FNOL call** | Helpful, fluent | An insurer held to a sentence it did not authorise |
| 3 | **Authentication on raw ASR** | Works in testing, quiet accents | Wrong account, or a security incident |
| 4 | **Vulnerability flagged for later review** | A working queue | The distress was in the call that already ended |
| 5 | **Complaint not recognised** | Nothing visible | A statutory clock running unattended |
| 6 | **Escalation without context** | Handled contacts | The customer repeats everything; the transfer made it worse |
| 7 | **Latency treated as infrastructure** | Good accuracy scores | Callers talk over it and abandon |
| 8 | **Voice-only, no equivalent path** | Fine on average | A cohort excluded, and a Consumer Duty finding |
| 9 | **Assist skipped in favour of automate** | Ambitious roadmap | Months of governance for value assist would have delivered in weeks |
| 10 | **Abstention rate falling, unwatched** | Automation rate improving | The product stopped handing off |

---

## 34.10 Consulting lens

**Five questions that assess a conversational programme in one meeting:**

1. *"What is your 7-day repeat contact rate on deflected contacts?"* — **lead with this.** Most cannot answer it, and the answer resets the business case.
2. *"What stops it saying 'that sounds covered'?"* — prompt, or architecture.
3. *"How do you authenticate, and on what text?"*
4. *"What happens the moment someone says they've been bereaved?"*
5. *"Show me outcomes by cohort, not the average."*

### Three ranked options — a client whose deflection programme reports a 35% containment rate and rising complaints

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Instrument the repeat rate, then re-baseline the claim.** Measure 7-day returns on deflected contacts and restate the saving honestly. **In parallel, add the two exits that cause most complaints — vulnerability and complaint recognition** | **Strongest.** It fixes the measurement and the two highest-harm paths together, and the restated number is one that survives scrutiny |
| **2** | **Shift the centre of gravity to assist.** Keep deflection for general questions; move everything account-specific to agent-facing support | Delivers real, durable value and concedes the automation ambition. Often the correct final answer |
| **3** | ⚠️ **Narrow the automated scope hard** — status, appointments and document requests only, everything else transferred | Fastest way to stop the complaints, and it will read internally as a retreat. **Sometimes exactly right** |

---

## 34.11 Defense drills

### Drill 1 — the Customer Services Director

> *"We're containing 35% of contacts. That's £1.9m. Why are you telling me the business case is wrong?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Because containment is counted at the moment of deflection, and a third of it comes back."** At a 22% seven-day repeat rate — and those contacts arrive longer and angrier — the real saving is about £1.31m. **It is still a good number. It is just not that number, and I'd rather you heard it from me than from finance** | **Strongest.** It concedes the win, corrects the measurement, and does not require them to abandon the programme |
| **2** | **Reframe to resolution.** Ask what share of deflected customers had their need met — that is the number that predicts the repeat rate and it is the one worth optimising | Constructive; needs the instrumentation to exist before it means anything |
| **3** | ⚠️ **Name the counted failure.** A customer who gave up is contained. **Ask whether they would call that a success if it were their claim** | Lands hard and personally; use after option 1, not instead of it |

### Drill 2 — the Chief Risk Officer

> *"An AI is talking to claimants unsupervised. What stops it telling someone they're covered?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"It has no ability to say it."** The assistant retrieves from an approved content set and has no access to the policy decision service at all — **coverage is not a thing it can reach, so it is not a thing it can indicate.** A prompt asking it not to would be a request; this is an architecture | **Strongest.** It answers the actual question with a structural control, and it is verifiable in an afternoon |
| **2** | **Walk the exits.** Vulnerability, complaint, coverage question and anything account-specific without authentication all transfer. **Name them, because a short list is more convincing than a long assurance** | Excellent supporting answer; shows a designed position |
| **3** | **Offer the transcript review.** Sample a hundred real conversations against the boundary and put the result in the evidence pack | Concrete and unarguable — run it before you offer it |

### Drill 3 — the frontline team leader

> *"You've automated the easy calls. My team now gets nothing but hard ones, back to back, and the same headcount."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"That's a real consequence and it wasn't in the business case — it should have been."** Removing the simple contacts raises average handling time and average difficulty for everyone left. **The fix is capacity and mix, not a better assistant** — and I'd rather resize the team properly than discover it through attrition | **Strongest.** It validates a genuine, predictable and routinely ignored second-order effect ([§07](./07-second-order-effects.md)) and puts the fix where it belongs |
| **2** | **Bring assist to them.** The value they should get from this programme is summarisation, retrieval and drafting on the hard calls — **which is the posture that should have led** | Turns a complaint into a roadmap item they want; needs to be actually funded |
| **3** | **Fix the escalation quality.** Transferred contacts should arrive with context so the hard call does not start from zero | Narrower, immediately deliverable, and does not address the workload point on its own |

---

## Exit checklist — Section 34

- [ ] I can distinguish deflect, assist and automate, and say why assist is often the destination. **(L3/L4)**
- [ ] I can name the four things real time breaks, and why the constraint must sit in the scope. **(L4)**
- [ ] I can walk the voice stack and compute its compounding. **(L3)**
- [ ] I can explain why ASR is weakest on exactly the tokens used to authenticate. **(L4)**
- [ ] I can state the boundary for FNOL, policy Q&A, retention and complaints. **(L4)**
- [ ] I can design vulnerability as an immediate transfer, and justify the false-positive rate. **(L4)**
- [ ] I can explain why containment overstates the saving, and give the honest metric pair. **(L4 — the section's core)**
- [ ] I can name the regulatory obligations that change the product, including accessibility. **(L3)**
- [ ] I can anticipate the frontline second-order effect of removing the easy contacts. **(L4)**

---

## 34.12 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The deflect / assist / automate framing | **Position** — a classification | Standard in contact-centre practice, framed here for insurance risk |
| 2 | ASR performs worst on names, postcodes, alphanumerics and accented speech | **B** | Consistently reported; **no figure quoted, because it varies enormously by engine, channel and accent** |
| 3 | The voice-stack compounding (0.95³ ≈ 86%) | **Arithmetic**, exact given the inputs | ⚠️ **The 95% per-stage figures are chosen.** Stages are also not fully independent. The *shape* is the teaching point |
| 4 | The deflection worked example — 1.2m contacts, £4.50, 35%, 22%, 1.4× | **⚠️ D — illustrative construction** | **Every input is invented.** The overstatement finding and the ~71% break-even follow from them arithmetically and must not be quoted as market figures |
| 5 | Containment rewards abandonment | **Position**, and structurally true | Identical in form to [§27's](./27-end-to-end-agentic-claims.md#2710-metrics) STP argument |
| 6 | Consumer Duty requires cohort-level outcomes; complaints timescales are statutory | **B** — carried from [§19](./19-regulatory-requirements-by-region.md)'s ledger, `fca.org.uk` egress-blocked | Re-verify before client use |
| 7 | Disclosure that the customer is speaking to a machine | **B/C** — varies by jurisdiction | **Assume it applies; confirm locally.** Do not present as a single global rule |
| 8 | Removing simple contacts raises average difficulty for remaining staff | **Position**, and arithmetically obvious | Consistent with [§07](./07-second-order-effects.md). Magnitude not measured |
| 9 | EU AI Act Art. 50(1) applies from 2 Aug 2026; Art. 50(2) marking for already-on-market systems from 2 Dec 2026 | **B** — several secondary summaries agree; EUR-Lex and the Commission's pages egress-blocked | The Digital Omnibus (Reg. (EU) 2026/1744) left Art. 50 timing in place per the summaries read. **Read the Act and the Commission's Art. 50 guidelines before a client document** |
| 10 | FCC Declaratory Ruling of 8 Feb 2024 — AI voices are "artificial or prerecorded" under the TCPA | **B** — consistently reported by law-firm and trade sources | `fcc.gov` not read. A federal AI-disclosure rule was reported as proposed only; **re-check** |
| 11 | UK GDPR Arts 22A–22D in force from 5 Feb 2026 (Data (Use and Access) Act 2025; SI 2026/82) | **B** | `legislation.gov.uk` egress-blocked. Cross-checked with [§19](./19-regulatory-requirements-by-region.md) ledger |
| 12 | FOS observation that complaints are increasingly AI-written and cite non-existent authority | **B/C** — secondary reports of the FOS response to the Mills Review | The FOS's own "up to 35%" estimate rests on a small sample and is **deliberately not quoted** in the text |

---

## 34.13 Further reading

| Where | What it adds |
|---|---|
| [Section 27 §27.6.1](./27-end-to-end-agentic-claims.md#2761-vulnerability--the-requirement-that-inverts-the-metric) | The recall-over-precision argument in full |
| [Section 24 §24.5](./24-rag-retrieval-product-design.md#245-version-certainty--the-insurance-specific-failure) | Why policy Q&A is a version problem |
| [Section 22 §22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works) | The reversibility ladder this section sits entirely above |
| [Section 07](./07-second-order-effects.md) | Second-order effects, including the frontline workload shift |
| [Section 03 §3.2](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) | Why assist preserves accountability for free |
| [Section 33](./33-document-and-multimodal-ai.md) | The other modality, and the same compounding argument |
| [Module 21 — Conversational, Voice & CX AI](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-21-conversational-voice-cx-ai.md) | The technical stack in greater depth |

---

*Nothing here is legal or regulatory advice. Call recording, disclosure, complaints handling and accessibility obligations vary by jurisdiction; confirm locally before deployment.*

→ Next: **[Section 35 — The Model Families, and What Each Is For](./35-model-families.md)**
← Back to **[Learning Guide home](./README.md)**
