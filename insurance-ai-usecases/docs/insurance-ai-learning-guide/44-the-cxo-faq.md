# Section 44 — The CXO FAQ: The Questions You Will Actually Be Asked

**The reference layer · Forty-fourth in the [build order](./README.md#build-order) · Every section, from the other side of the table**

> **The defense drills rehearse the hostile question. This is the ordinary one.** Most of what a CXO asks is not an attack — it is a routine question asked in a routine meeting, and answering it *well* is what earns the room before any hostile question arrives. This section carries the two-to-four questions that actually come up per domain, with the short answer, the number that supports it, and where the depth lives.
>
> **The T-shape stopping condition:** deep enough to **answer in two sentences and know which section to open if pressed.** Too deep when you are reciting a section back — the answer that wins a steering committee is short, numeric, and volunteers its own limit.

**The measured gap this closes.** Against the forty-three sections before it:

| Term | Hits, before this section |
|---|---:|
| `FAQ` · `frequently asked` · `board question` | **0** |
| `the questions you will be asked` | **0** |

The guide has **137 defense drills** — one hostile question per section, three ranked responses. **What it did not have is the routine register**: the question asked without hostility, in a status meeting, where a long answer is itself the failure.

---

## Visual overview — who asks what, and why they are asking it

```mermaid
flowchart TB
    subgraph MONEY["<b>ASKING ABOUT MONEY</b>"]
        CFO["<b>CFO</b><br/>· is this real ·<br/>· when ·"]
        COO["<b>COO</b><br/>· does my<br/>operation change ·"]
    end
    subgraph PERM["<b>ASKING FOR PERMISSION</b>"]
        CRO["<b>CRO</b><br/>· what breaks ·<br/>· who is accountable ·"]
        CCO["<b>Compliance</b><br/>· can we defend<br/>this to the FCA ·"]
        CISO["<b>CISO</b><br/>· what if someone<br/>attacks it ·"]
    end
    subgraph BUILD["<b>ASKING ABOUT DELIVERY</b>"]
        CIO["<b>CIO / CTO</b><br/>· can we run it ·"]
        CDO["<b>CDO</b><br/>· is the data ready ·"]
    end
    subgraph GROW["<b>ASKING ABOUT THE FUTURE</b>"]
        CEO["<b>CEO</b><br/>· are we behind ·"]
        CUO["<b>CUO / Actuary</b><br/>· is the number right ·"]
    end

    MONEY --> A["<b>ONE ANSWER SHAPE</b><br/>the number · its limit ·<br/>the date you will know more"]
    PERM --> A
    BUILD --> A
    GROW --> A

    style A fill:#14532d,color:#fff,stroke-width:2px
    style PERM fill:#1e3a5f,color:#fff
```

> **The organising observation, and it is the reason this section is short rather than long:**
>
> ***Nine executives ask about forty domains, and almost every answer has the same three parts — the number, the thing it does not cover, and when you will know more.*** An answer missing the second part is the one that gets re-asked, with less patience, in front of more people.

**The three rules that govern every answer below:**

| Rule | Why |
|---|---|
| **Two sentences, then stop** | A CXO question is a bandwidth allocation. Spending it establishes you do not know which part mattered |
| **Volunteer the limit** | *"…and what this does not tell us is X."* It is the single highest-return habit in this guide ([§36](./36-model-risk-management.md)) — it converts an interrogation into a conversation |
| **Never answer a permission question with a technology answer** | *"Is it accurate enough?"* is a question about accountability. Answering with an F1 score is how the meeting ends without a decision |

---

## 44.1 The nine askers, and what they are really asking

| Asker | The stated question is usually about | **What they are actually asking** |
|---|---|---|
| **CEO** | Competitors, speed | *Am I going to be embarrassed — by moving too slowly, or by an incident?* |
| **CFO** | The business case | *Is this a cost I can plan, and is the benefit one I can book?* |
| **COO** | Headcount, process | *Does my operation change, and do I carry the risk of it?* |
| **CRO** | Failure, controls | *Who is accountable when it is wrong, and will I hear about it in time?* |
| **Chief Actuary / CUO** | The numbers | *Is the technical basis sound, and does it move my reserves or my rates?* |
| **CIO / CTO** | Architecture | *Can we run this on what we have, and who supports it at 3am?* |
| **CDO** | Data | *Are you about to tell the board my data isn't ready?* |
| **CISO** | Attack surface | *What is the new way in, and did anyone tell me before it was built?* |
| **Compliance / GC** | Regulation | *Can we explain this to a regulator or an ombudsman, on paper, next year?* |

---

## 44.2 The FAQ, by section

*Each block: the questions that actually get asked, a two-sentence answer, and the section that holds the depth. **Answers are compressed on purpose** — they are what you say, not what you know.*

### Economics and value — §01, §10, §21, §42

| Q | Asked by | The short answer | Depth |
|---|---|---|---|
| **"What's the actual return on this?"** | CFO | *"It reduces expense by £X and touches indemnity, which is 5–7× larger and which we are not yet measuring. I'd rather show you the smaller number I can defend than the larger one I can't."* | [§1.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) |
| **"You're saving 11 FTE. Why isn't that in the P&L?"** | CFO | *"Because a saved hour isn't a removed cost until someone removes it or we write more business on the same base. The saving is real; the accounting event is a separate decision — yours."* | [§1.3](./01-insurance-economics.md#13-the-three-levers--the-most-important-arithmetic-in-this-guide) |
| **"Can this scale to our whole book without the cost running away?"** | CFO | *"Inference and per-lookup costs scale linearly, infrastructure doesn't. I've stressed it at 3× volume — the line that moves fastest is third-party lookups, not the model."* | [§10.2.1](./10-ai-economics-value-realisation.md#1021-contribution-per-user--the-decomposition-that-answers-can-this-scale-to-10-million) |
| **"How will you prove the AI caused the improvement?"** | CFO, CEO | *"A holdout — a slice that doesn't get it, compared over the same period. It costs us some of the benefit and it is the only thing that turns a correlation into a claim you can put in a results statement."* | [§10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it) |
| **"Does it get better the more we use it?"** | CEO, CFO | *"Only if we build the mechanism that captures corrections as labels — usage on its own produces storage. That mechanism is about 20 engineering days and it isn't in most vendor products."* | [§42](./42-the-data-flywheel.md) |
| **"This works in motor. Does the case hold in life?"** | CFO | *"No — the arithmetic inverts. In fully-insured health the MLR floor means claims savings return to customers, so the same reduction produces the same retained profit."* | [§21](./21-life-health-economics.md) |

### Strategy and portfolio — §02, §05, §11, §32, §39

| Q | Asked by | The short answer | Depth |
|---|---|---|---|
| **"Everyone's doing AI. Are we behind?"** | CEO | *"On deployment, we're mid-pack. On the thing that actually compounds — evaluation assets and data rights — almost nobody is ahead, because the model layer is commoditising and that isn't."* | [§11.2](./11-ai-evolution-anticipation.md#112-where-durable-advantage-sits-when-models-commoditise) |
| **"Why these three and not the other twelve?"** | CEO, CFO | *"Value traced to the combined ratio, feasibility against the data we actually have, and permission — who has to say yes. The third kills more good ideas than the first two."* | [§2.3](./02-ai-product-strategy.md#23-the-allocation-model) |
| **"What are we NOT doing?"** | CEO | *"Here's the kill list, with the condition that reopens each one. A strategy without one is a wish list."* | [§2.4](./02-ai-product-strategy.md#24-the-kill-list-as-a-deliverable) |
| **"How do we know this has product-market fit?"** | CEO | *"Not by usage — usage can be mandated. The signal is someone else asking for it before we offer, and it surviving a budget cycle without me in the room."* | [§2.6.1](./02-ai-product-strategy.md#261-product-market-fit-for-an-ai-product--and-why-the-usual-test-does-not-apply) |
| **"Can we sell this to other insurers?"** | CEO | *"Only once we can name which of our differences are real and which are habits. Teams usually configure the habits and hard-code the regulation, which is exactly backwards and is what kills platform plays."* | [§32.3](./32-generalization-field-to-product.md#323-real-differences-and-habit-differences--the-inversion-that-kills-platforms) |
| **"Should we be doing something with blockchain / parametric / IoT?"** | CEO | *"Parametric, yes — it's the cleanest boundary available and it trades model risk for basis risk. Blockchain, no: the problems it's proposed for here are contract and governance problems."* | [§39](./39-emerging-tech-and-sustainability.md) |

### Trust, adoption and the operation — §03, §09, §07, §41

| Q | Asked by | The short answer | Depth |
|---|---|---|---|
| **"My handlers won't trust it. How do you fix that?"** | COO | *"Trust follows accountability, not accuracy. Give the reviewer a written standard for what they're responsible for and what they aren't, and the rubber-stamping and the refusals both stop."* | [§3.2](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) |
| **"Are you taking my people's jobs?"** | COO | *"Not in this design — it removes typing, not judgement. And I need six of them for review, which is a cost line in the case, not a saving."* | [§3](./03-trust-adoption-fear-barrier.md), [§9](./09-ai-transformation.md) |
| **"You want review capacity AND a headcount saving. Which is it?"** | COO | *"You can't have both in year one, and I'd rather say so now. Here's the trade with its consequences — the decision is yours, and I'll build to whichever you pick."* | [§43 ex. 10](./43-the-practice-set.md#exercise-10--the-stage-3-pack-and-the-defence) |
| **"What happens to the skills if the machine does it for three years?"** | COO, CRO | *"They decay, and then the fallback we've promised the CRO doesn't exist. Funded fallback capacity is a line in the business case for exactly this reason."* | [§10.2](./10-ai-economics-value-realisation.md#102-the-cost-side-in-full) |
| **"Your team looks stretched. Is that a problem?"** | COO, sponsor | *"Yes, and the failure mode isn't missed deadlines — it's judgement drift on approvals. Here's the utilisation number and what I'd stop."* | [§41](./41-operating-rhythm-and-sustainability.md) |

### Evaluation, quality and monitoring — §04, §25, §36

| Q | Asked by | The short answer | Depth |
|---|---|---|---|
| **"Is it accurate enough?"** | Everyone | *"Accurate enough for what decision, and at what cost of being wrong? For this one the answer is 94% on the fields that matter, with abstention below that — and 'accurate enough' isn't a property of the model, it's a property of the decision."* | [§6.3](./06-ai-product-management.md#63-probabilistic-acceptance-criteria) |
| **"You said 92%. Is that good?"** | Chief Actuary | *"It's an average, and averages hide segments. On broker PDFs of household escape-of-water it's 64% — which is why the gate has a per-segment floor, not just an overall number."* | [§4.6.1](./04-ai-evaluation-quality-assurance.md#461-conditional-performance--for-whom-and-under-what-conditions) |
| **"How do you test it before it touches a customer?"** | CRO, Compliance | *"Three stages: a frozen test set in CI, then shadow mode on live traffic where nobody sees the output, then a controlled rollout. Shadow is nearly free and most programmes skip it."* | [§4.3.5](./04-ai-evaluation-quality-assurance.md#435-offline-online-and-the-experiment-design-that-connects-them) |
| **"How will you know when it stops working?"** | CRO, CIO | *"Drift monitoring on inputs and outputs, plus the override log — every override is a handler telling us we were wrong, and it's the strongest free signal we have."* | [§4.3.3](./04-ai-evaluation-quality-assurance.md#433-the-override-log-as-an-evaluation-signal) |
| **"Who checks your work?"** | CRO | *"Second-line validation, and they don't report to me. If our own data science team is the only reviewer, that fails the independence test and a regulator will say so before I do."* | [§36.2](./36-model-risk-management.md#362-what-independent-validation-actually-means) |
| **"Does this need to go through model risk?"** | CRO, Chief Actuary | *"Yes, and I'd rather tier it now than argue later. The awkward part is that a GenAI system can change behaviour without a release, which a standard inventory has no field for."* | [§36.4](./36-model-risk-management.md#364-the-model-inventory-and-why-genai-breaks-it) |

### The technology — §16, §22, §24, §28, §29, §33, §34, §35, §37, §38

| Q | Asked by | The short answer | Depth |
|---|---|---|---|
| **"Why does it sometimes give a confidently wrong answer?"** | CEO, CRO | *"It predicts plausible text, not true text — plausibility and truth aren't the same target. That's why we verify citations by re-reading the source rather than asking the model whether it was right."* | [§28](./28-how-the-model-works.md), [§4.2.2](./04-ai-evaluation-quality-assurance.md#422-citation-verification--the-pattern-to-teach-above-all-others) |
| **"Should we build our own model?"** | CEO, CIO | *"Almost certainly not. The model layer is commoditising fastest; our advantage is in the evaluation assets and the data rights, which no one can buy."* | [§20.4](./20-tooling-and-the-steps-that-run-it.md#204-build-buy-or-neither--the-decision-rule) |
| **"Do we need to fine-tune it on our data?"** | CIO, CDO | *"Usually no — retrieval solves most of what people reach for fine-tuning to fix, and it's reversible. Fine-tuning earns its place for format and tone, not for facts."* | [§28.7.1](./28-how-the-model-works.md), [§24](./24-rag-retrieval-product-design.md) |
| **"How much autonomy are you giving it?"** | CRO, COO | *"Autonomy is inversely proportional to proximity to the payment. It can gather, summarise and propose; it cannot move money or close a claim."* | [§27.2.2](./27-end-to-end-agentic-claims.md#2722-the-autonomy-ladder-for-a-claim) |
| **"Can it just read our documents?"** | COO | *"It can read a clean digital PDF well and a scanned fax badly, and 38% of our inbound is the second kind. The input mix is the specification — I'd want to see the real mix before quoting a number."* | [§33.1](./33-document-and-multimodal-ai.md#331-the-document-zoo--and-why-the-input-mix-is-the-specification) |
| **"Can it assess damage from photos?"** | COO, Claims Director | *"It can estimate severity. It cannot determine repair-versus-total-loss, because the photograph doesn't contain what's behind the panel — that's a limit of the input, not of the model."* | [§33.5](./33-document-and-multimodal-ai.md#335-photographs-of-damage--a-different-problem-wearing-the-same-hat) |
| **"Why not a chatbot for everything?"** | CEO, CMO | *"Because containment as a metric rewards customers giving up. Assist beats automate for most insurance conversations and keeps the accountability intact for free."* | [§34](./34-conversational-voice-cx-ai.md) |
| **"Is GenAI the right tool for pricing?"** | Chief Actuary | *"No. Pricing wants a model you can explain to a regulator, and model choice there is partly a regulatory choice — two points of accuracy you can't explain may be worth less than one you can."* | [§35.6](./35-model-families.md#356-when-genai-is-the-wrong-tool--and-the-regulatory-reason) |
| **"Can it run in our environment?"** | CIO, CISO | *"Depends which of four topologies you need — and each strips one capability we're relying on. That's a product decision to make now, not an infrastructure one to discover in month four."* | [§40](./40-enterprise-deployment-constraints.md) |

### Data — §23, §37, §42

| Q | Asked by | The short answer | Depth |
|---|---|---|---|
| **"Our data isn't ready. Should we fix that first?"** | CDO, CIO | *"'Ready' means three different things and only one of them blocks us. Retrieval needs findable documents, not a clean warehouse — I'd rather start where readiness already exists."* | [§37.1](./37-ai-ready-data-pipelines.md#371-ai-ready-is-not-one-standard) |
| **"We have eleven million claims records. Why do you need labelling budget?"** | CDO | *"Because those are transactions, not labels — a record says what was paid, not what the model should have proposed at notification. Some of it works as weak labels and I'll take those."* | [§23.7](./23-data-product-management.md#237-ground-truth-and-the-economics-of-labelling) |
| **"Are we allowed to use this data?"** | CDO, GC | *"That's the rights register, and it's the row people leave blank. I'd rather answer it now in a paragraph than at model-risk review as a project."* | [§23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models) |
| **"Where does our data actually go?"** | CISO, GC | *"Model provider, hosting region, and the labelling hop — which is the one where personal data reaches human eyes and the one nobody maps."* | [§13](./13-core-modernisation-platform-strategy.md) |

### Regulation, governance and security — §16, §19, §26, §36

| Q | Asked by | The short answer | Depth |
|---|---|---|---|
| **"Are we compliant with the AI regulations?"** | CEO, Compliance | *"There's no single AI rulebook that binds us. What binds us is Consumer Duty, SM&CR accountability and the existing outsourcing rules — most of which never say 'AI' and all of which are already in force."* | [§19](./19-regulatory-requirements-by-region.md) |
| **"Do we need to tell the FCA?"** | Compliance | *"Not as an AI notification. The obligation attaches to the outcome and the accountable person, which is why we've named the SMF before build rather than after."* | [§19](./19-regulatory-requirements-by-region.md) |
| **"Can we explain a decision to an ombudsman in two years?"** | Compliance, GC | *"Only if we record the inputs, the version and the evidence at the time — the output alone won't do it. That's a design decision now; it can't be added later."* | [§17.1](./17-ai-product-craft-what-changed.md#171-context-engineering--what-replaced-prompt-engineering) |
| **"Is it fair? We don't use protected characteristics."** | Chief Actuary, Compliance | *"Not using them isn't sufficient — proxies do the work regardless. We test outcome rates by group, which is measurement rather than intent."* | [§16.5](./16-reference-sections.md#165-fairness--bias-in-an-insurance-context--full-treatment) |
| **"What's the security exposure?"** | CISO | *"Untrusted input is the whole business — every submission and FNOL comes from outside. Indirect prompt injection is our default threat model, and the control is the agent's credentials, not a text filter."* | [§16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment) |
| **"What's the worst it can do when nothing is broken?"** | CRO | *"That's the safety question rather than the security one, and it's the one with no owner in most programmes. Here's the harm, who it lands on, and how we'd detect it — which is a sample, not a complaint."* | [§16.4.0](./16-reference-sections.md#1640-safety-is-not-security--and-confusing-them-leaves-one-of-them-unowned) |
| **"Are we exposed in India / Singapore / Australia?"** | Compliance, CRO | *"CPS 230 is the binding one and it never says 'AI' — it's technology-agnostic, in force, and reaches third and fourth parties."* | [§26](./26-regulatory-requirements-apac.md) |

### Delivery, vendors and failure — §13, §14, §18, §20, §30, §31, §45

| Q | Asked by | The short answer | Depth |
|---|---|---|---|
| **"How long will this take?"** | CEO, COO | *"Twelve weeks to a shadow-mode pilot, and the critical path isn't the model — it's the gold set and the security questionnaire. Both start in week one."* | [§45](./45-the-end-to-end-build-pipeline.md) |
| **"The demo worked. Why is production six months?"** | CEO, CFO | *"The demo proved it can work on cases we chose. Production is everything else — the failure paths, the review interface, the evidence trail — and that's roughly where the effort is."* | [§30](./30-the-pm-build-stack.md) |
| **"Why is a security questionnaire on the critical path? Just fill it in."** | Sponsor | *"It's answered by an architecture, not by a form. If we start it in month four we redesign; if we start it in week one we don't."* | [§40](./40-enterprise-deployment-constraints.md) |
| **"The vendor says they handle all of this."** | CIO, Procurement | *"Then three questions: which of their suppliers can change without telling us, who owns the labels our handlers produce, and do we get them back if we leave."* | [§13](./13-core-modernisation-platform-strategy.md), [§42.10](./42-the-data-flywheel.md#4210-consulting-lens) |
| **"What happens if it goes wrong?"** | CRO, CEO | *"Detection, containment, then three clocks — regulator, customer, board — that run at different speeds. It's a page, it's written, and it's what I'd want to have before we need it."* | [§14](./14-ai-failure-exit-recovery.md) |
| **"How do we get out if this fails?"** | CFO, CIO | *"Exit is designed at signature, not at failure. The test is whether we can run the process without the system on the day we turn it off."* | [§14](./14-ai-failure-exit-recovery.md) |
| **"Why so much documentation?"** | COO, engineering | *"Three of them do most of the work and each is a page: what it may decide, what the reviewer is accountable for, and what happens when it's wrong. Those three are what actually unblock go-live."* | [§18.4](./18-ai-product-process-documentation.md#184-the-three-documents-that-do-the-most-work-and-are-most-often-missing) |

### What changed in 2026 — the questions that are new — §08, §10, §16, §19, §20, §22, §33, §34, §36

*These did not get asked in 2024. Each answer is dated; **re-check the date before you say it in a room**.*

| Q | Asked by | The short answer | Depth |
|---|---|---|---|
| **"I heard the EU delayed the AI Act. Can we relax?"** | CEO, Compliance | *"The high-risk dates moved to December 2027 for the life and health pricing case and August 2028 for product-embedded systems. What did not move is the evidence — inventory, classification, a boundary specification, a gold set — and that is most of the work. We re-sequence the paperwork, not the engineering."* | [§19.6.1](./19-regulatory-requirements-by-region.md) |
| **"Is our claims-fraud model high-risk under the Act?"** | Compliance, CRO | *"Not under the insurance head — that head covers risk assessment and pricing in life and health. It is outside by scope, not by exemption, so anything that feeds a pricing or eligibility decision pulls it back in. I'd want that written down and signed."* | [§19.6.1](./19-regulatory-requirements-by-region.md) |
| **"Do we have to tell customers they're speaking to an AI?"** | Compliance, CX | *"In the EU, from August 2026, yes unless it's obvious — and a human-sounding voice is the case where it isn't. We put it in the first two seconds and log that it played."* | [§34.7.1](./34-conversational-voice-cx-ai.md#3471-what-moved-in-2026--and-what-has-not-as-of-2-october-2026) |
| **"The vendor's model got 95% on a benchmark. Why are we testing again?"** | CIO, CFO | *"Benchmarks measure the benchmark. On real submissions with scan damage and odd layouts the reported drops are large and vary by vendor. Our gold set is the only number that describes our documents."* | [§33](./33-document-and-multimodal-ai.md) |
| **"Can we let another AI check the first one?"** | CRO, Chief Actuary | *"As a second opinion, yes. Not as the only check: judges confirm good answers better than they catch bad ones. With one we'd measure — on an illustration with a judge that catches 60% of bad outputs, 3.5% of what it approves is still wrong, and the 90% 'pass rate' hides that."* | [§4.2.3.1](./04-ai-evaluation-quality-assurance.md#4231-the-calibration-protocol--and-what-a-906-pass-rate-actually-tells-you) |
| **"Model prices are falling — why isn't our AI bill?"** | CFO | *"Price at a fixed capability is falling fast; we keep buying the newest tier, whose cost per task has gone up. The lever is routing: which cases genuinely need the frontier model."* | [§10.3.1](./10-ai-economics-value-realisation.md) |
| **"Are agents safe to connect to our systems?"** | CISO, CIO | *"An agent that holds private data, reads untrusted content and can send things out is the dangerous combination. We hold at most two of the three, and a human approves the consequential step if the task needs all three. Tools go through a gateway with an allow-list."* | [§16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment), [§20.2.1](./20-tooling-and-the-steps-that-run-it.md#2021-the-tool-gateway--the-component-the-2026-protocol-changes-made-visible) |
| **"Gartner says 40% of agent projects get cancelled. Why would ours not?"** | CEO, CFO | *"The reasons given were cost, unclear value and weak risk controls — management failures, not model failures. Ours has a holdout, a named owner for the benefit, and a kill criterion with a date."* | [§22.1.1](./22-agentic-ai-product-management.md) |
| **"Will our liability policy cover an AI error?"** | CFO, GC | *"Increasingly, no by default: standard-form exclusions for generative AI took effect in 2026. Affirmative cover exists but at limits of tens of millions. So the first protection is the contract, then the insurance."* | [§8.3.1](./08-frontier-future-agenda.md#831-2026-the-market-answered--in-both-directions-at-once) |
| **"What is the regulator going to ask us?"** | CRO, Compliance | *"For an inventory and an owner before a metric: what AI you run, how it is tiered, who validated it, when. In the US, examiners are being given a standard tool to ask exactly that."* | [§36.7.1](./36-model-risk-management.md#3671-what-examiners-are-being-equipped-to-ask--2026) |
| **"Customers are sending AI-written complaints. Can we ignore the fake citations?"** | COO, Compliance | *"No — the clock starts when the complaint is made, whatever it cites. We triage on the substance and handle the citations in the response."* | [§34.7.1](./34-conversational-voice-cx-ai.md#3471-what-moved-in-2026--and-what-has-not-as-of-2-october-2026) |

### The four questions executives now ask first — §13, §20, §22, §35, §46

*These arrive before any of the above. Each is a sceptic's question and each has an honest answer that is not "yes".*

| Q | Asked by | The short answer | Depth |
|---|---|---|---|
| **"Why not just give everyone ChatGPT or Copilot?"** | CEO, CFO | *"For drafting and summarising, we should — it is cheap and it works. It stops working where the answer must come from our policy, our claim file or our authority limits, because a general assistant does not know them and cannot be held to them. So: give people the assistant, and build only where we need grounded, auditable, governed answers."* | [§46.3](./46-choosing-the-pattern.md#463-the-ai-or-automation-test--and-why-the-two-gates-people-skip-come-first) |
| **"Should we use one big LLM or several models?"** | CIO, CTO | *"Several, routed. A frontier model for the hard minority, a small one for the high-volume simple work, a classical model where the task is a score. One model is simpler to explain and costs more, and it ties us to one supplier."* | [§35](./35-model-families.md) |
| **"Do we need agents?"** | CEO, COO | *"Only where the path through the work genuinely varies and a person currently decides it case by case. Where the steps are known, a workflow is cheaper, safer and easier to audit. An agent chooses its path, never its powers."* | [§22.2](./22-agentic-ai-product-management.md), [§46.7](./46-choosing-the-pattern.md#467-llm-application-agent-autonomous-process--three-different-things) |
| **"Will it replace our underwriters?"** | CEO, CHRO, the underwriters | *"It will change what they spend time on — less keying and chasing, more judgement on the harder risks. Where it replaces anyone, it is the rework, not the decision. The authority to bind stays with a named person, and the capacity we release is a decision we take on purpose, not a by-product."* | [§10](./10-ai-economics-value-realisation.md), [§41](./41-operating-rhythm-and-sustainability.md) |

**And the question behind all of them — "when do we go to production?"** When the pre-agreed scorecard is met, the second line has signed, rollback has been rehearsed and a named person owns the outcome. The checklist is [§45](./45-the-end-to-end-build-pipeline.md); the scorecard is [4.6.2](./04-ai-evaluation-quality-assurance.md#462-the-ten-layer-evaluation-map-and-the-standard-poc-scorecard).

### Answering any question in the room — the flow behind every row above

```mermaid
flowchart TB
    Q(["A question"]) --> W{"Who is asking,<br/>and what are they<br/>really asking?<br/>44.1"}
    W --> N{"Is there a<br/>number behind<br/>the answer?"}
    N -->|yes| S["Say the number<br/>with its grade"]
    N -->|no| A["Say it is a position,<br/>and what would<br/>change it"]
    S --> B{"Does it touch<br/>a decision only code<br/>or a person may make?"}
    A --> B
    B -->|yes| BD["State the boundary<br/>in one sentence"]
    B -->|no| TR["Give three options,<br/>ranked"]
    BD --> TR
    TR --> D["Point to the depth:<br/>the section, the case,<br/>the instrument"]
```

> **The two moves that keep an answer honest:** *grade the number* (B, C, or "a position") before the asker grades it for you, and *name the boundary* whenever the question drifts toward "can the AI just decide". Everything else is the content of the row.

---

## 44.3 The five answers that lose the room, whoever asked

| The answer | Why it fails | Say instead |
|---|---|---|
| **"It's 94% accurate."** *(to a permission question)* | Answers a technical question nobody asked. The room wanted to know who is accountable | *"94% on the fields that matter, and here's what happens on the other 6%."* |
| **"The model decides that."** | In a regulated firm **no model decides anything**; a person is accountable for a system's output. This sentence ends the meeting badly | *"The model proposes; the decision sits with X, and here is what they see."* |
| **"We'll monitor it."** | Unfalsifiable. Every failed programme said this | *"Threshold X, owner Y, and on breach we do Z."* |
| **"That's a technical detail."** | It is never a technical detail when a CXO asks it — they are checking whether you know | *"Short version: … Do you want the long one?"* |
| **"Trust me, it works."** | The one sentence that cannot be recovered from in a risk forum | *"Here's what would make me wrong, and how we'd find out."* |

> **The pattern across all five:** the failure is not being wrong. **It is answering a question about accountability with a fact about technology** — and the guide's through-line is the fix, because *"the model proposes, code disposes, and a named human is accountable"* answers the accountability question directly, in one sentence, for any domain.

---

## 44.4 The boundary applied to answering

| You may | You may not |
|---|---|
| Give a range, a direction, and a date you will know more | **Give a number you cannot source when asked twice** |
| Say *"I don't know, I'll have it Thursday"* | Say *"I don't know"* and stop — the date is the professional half |
| Disagree with a CXO's premise, once, with evidence | Relitigate a decision they have made and communicated |
| Volunteer a limitation nobody asked about | **Volunteer a limitation you have not told your own sponsor about first** |

> **The last row is the one people get wrong.** Volunteering limitations is the highest-return habit in this guide — **and doing it to a client CRO before your own delivery lead has heard it is not candour, it is an ambush of your own team.** Tell your sponsor first. The same day.

---

## 44.5 Metrics — whether the answers are working

| Signal | Reads |
|---|---|
| **Questions re-asked in a later meeting** | Your answer did not land, or did not include the limit. **The best single diagnostic in this section** |
| **Ratio of questions you answer with a number** | Below ~half and you are describing rather than managing |
| **Who asks you things outside the meeting** | The strongest adoption signal available for *you*, and it maps to §2.6.1's third fit signal |
| **Time from a question to a written answer** | Not the answer's speed — the *written* answer's. Verbal answers do not survive to the next forum |

---

## 44.6 Failure modes

| # | Failure | The tell |
|---|---|---|
| **1** | **Answering the drill instead of the question** | You deliver a three-part rebuttal to a person who was making conversation. **The register is wrong and the room notices** |
| **2** | **The long answer** | You are still talking at sentence four and someone has looked at their phone |
| **3** | **Different answers to different executives** | The CFO's number and the CRO's number don't reconcile, and they talk to each other |
| **4** | **Number without provenance** | *"Where's that from?"* and you cannot say. **One occurrence costs more than ten good answers earn** |
| **5** | **Never saying "I don't know"** | Everything gets an answer, so nothing is trusted |
| **6** | **Answering for a function that isn't yours** | You answer the model-validation question on behalf of second line. **They will contradict you, correctly** |

---

## 44.7 Consulting lens

**This section is a preparation instrument, not a script.** Before any steering committee, take the four blocks matching the domains on the agenda and check you can answer each in two sentences with a number. It takes ten minutes and it is the highest-return ten minutes available before a governance meeting.

| Situation | Use |
|---|---|
| **First meeting with a new CXO** | Read their row in §44.1. **Answer the question they are actually asking**, not the one they said |
| **Steering committee prep** | The two-sentence answer plus the number, for every agenda item |
| **A question you cannot answer** | *"I don't know — Thursday."* Then Thursday, in writing. **Two of those build more credibility than a quarter of good news** |
| **Preparing a client's own PM** ([§31.6](./31-the-engagement-scoping-to-exit.md)) | Hand them this section, then ask the questions yourself. **This is the capability-transfer test** |

> **The line worth carrying:** ***"A CXO isn't testing whether you know the answer. They're testing whether you'll tell them when you don't."***

---

## 44.8 Defense drills

### Drill 1 — the CEO, in a corridor

> ***"Give me one sentence. Is this working?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"Extraction is live on 60% of documents and handlers have stopped re-typing; the number I don't have yet is whether it changed cycle time, and I'll have that on the 14th."** One thing that worked, one thing unknown, one date | **Strongest.** It is one sentence, it is specific, and the volunteered unknown is what makes the next corridor answer believable |
| 2 | *"Yes — 94% accuracy, ahead of plan."* | ⚠️ Answers with a model metric. **A CEO cannot do anything with 94%**, and it invites *"is that good?"* which you will now answer standing up |
| 3 | *"It's complicated — can I get twenty minutes?"* | Sometimes correct, usually a miss. **The corridor question is an opportunity; deferring it spends credibility you could have earned** |

**What loses the room:** a status update. **They asked a yes/no and got a project plan**, and the next corridor question goes to someone else.

### Drill 2 — the CFO, at the quarterly review

> ***"Last quarter you said £1.8m. This quarter you're saying £1.1m. Which is it?"***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **"£1.1m, and the reason is worth thirty seconds."** Name it precisely — the corrections repeat, so the labelling benefit is smaller than modelled. **"I'd rather correct it now than defend £1.8m at year end."** Then give the new number's own sensitivity | **Strongest.** A number that moves *down* with a stated cause is far more credible than one that never moves. **This is the answer that gets your next number believed** |
| 2 | *"£1.1m — we've refined the model."* | ⚠️ True and evasive. *"Refined"* is the word that invites the follow-up you don't want |
| 3 | *"Both are within the range we gave."* | ⚠️ Only if you actually gave a range. **If you did not, this is a retrofit and it will be checked** |

**What loses the room:** defending the original number. **You will lose, publicly, and every subsequent figure is discounted.**

### Drill 3 — the CRO, three weeks before go-live

> ***"Tell me what you're most worried about."***

| Rank | Response | What it trades |
|---|---|---|
| **1** | **Answer honestly and specifically, with what you have done about it.** *"That review becomes a rubber stamp. Override rate looks fine, but review duration is falling, and those two together are the signal. I've added it to the weekly pack and there's a threshold that pauses us."* | **Strongest.** The question is a **trust test, not a risk question.** A real answer with a control attached is the only thing that passes it |
| 2 | *"The residual risks are in the Framework 11 document."* Then walk the top one | Correct, complete, and slightly bureaucratic — it answers the process question rather than the one asked |
| 3 | *"Nothing significant — we've mitigated the main risks."* | ⚠️ **The worst available answer.** No CRO believes it, and it converts a supporter into a supervisor for the rest of the programme |

**What loses the room:** *"nothing keeps me up at night."* **It is heard as either dishonest or inattentive, and there is no third reading.**

---

## Exit checklist — Section 44

- [ ] I can name what each of the nine executives is **actually** asking, behind the stated question
- [ ] I can answer *"is it accurate enough?"* without giving an accuracy number
- [ ] I can answer *"what's the return?"* with the expense figure **and** the larger unmeasured one
- [ ] I can say why *"our data isn't ready"* is usually the wrong sequencing question
- [ ] I can answer the compliance question **without** claiming an AI-specific rulebook binds us
- [ ] I can distinguish the safety question from the security question when a CRO asks
- [ ] I know the five answers that lose the room, and why all five fail the same way
- [ ] I have a **date** ready whenever I say "I don't know"
- [ ] I tell my own sponsor a limitation **before** I volunteer it to a client
- [ ] I can prepare for a steering committee from this section in under ten minutes

---

## 44.9 Source ledger

| # | Claim | Grade | Basis |
|---|---|---|---|
| 1 | The nine askers and what each is *actually* asking | **Position** — a constructed classification | Built for this section from the role incentives described across the guide. **Not survey data.** Its use is preparation, not prediction |
| 2 | The questions themselves | **Position** | Assembled as the *routine* register corresponding to the guide's hostile drills. **Which questions get asked varies by firm and by executive** — treat this as a starting set to edit, not a canonical list |
| 3 | Every short answer | **Compressions of sourced material** | Each answer's substance is graded in the section it points to. **The compression is this section's contribution; the evidence is elsewhere.** Where the underlying claim is grade D there, it is grade D here |
| 4 | The five answers that lose the room | **Position**, argued | Consistent with [§03](./03-trust-adoption-fear-barrier.md) on accountability and [§36](./36-model-risk-management.md) on volunteering limitations. **Argued, not measured** |
| 5 | *"Questions re-asked is the best diagnostic"* | **Position** | An observation offered to be tested against your own meetings. **Not measured** |
| 6 | *"Tell your sponsor first"* — the ambush rule | **Position**, and a normative one | A professional-conduct judgement, not a finding. Stated because the alternative reading of *volunteer the limitation* causes real damage |
| 7 | The eleven "what changed in 2026" answers | **Compressions of sourced material, dated 2 Oct 2026** | Each inherits the grade of the section it points to — mostly **B** for regulation (secondary sources; primary domains egress-blocked) and **D** for the illustrations. **Dates decay: re-check before use** |
| 8 | The four executive-first questions and their answers | **D** — argued positions | Answers are positions to adapt to the room, not facts |

---

## 44.10 Further reading

| Where | What it adds |
|---|---|
| [The drill index](./README.md#the-drill-index--every-hostile-question-by-asker) | The **hostile** register — one question per drill, three ranked responses each |
| [Section 12](./12-consulting-gtm-executive-craft.md) | Executive communication as a craft, not a list of answers |
| [Section 03 §3.2](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) | Why the accountability answer works on every asker |
| [Section 43 ex. 10](./43-the-practice-set.md#exercise-10--the-stage-3-pack-and-the-defence) | Where you rehearse four of these against a live person |
| [Section 36](./36-model-risk-management.md) | Volunteering limitations, and why it changes a validation's outcome |
| [Section 45](./45-the-end-to-end-build-pipeline.md) | The pipeline behind the "how long will this take?" answer |

---

→ Next: **[Section 45 — The End-to-End Build Pipeline](./45-the-end-to-end-build-pipeline.md)** — what actually happens between the idea and Day 2
← Back to **[Learning Guide home](./README.md)**
