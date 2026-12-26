# The Requirements Template Pack — an Insurance AI Product, Stage by Stage

**A companion to [Section 64](./64-requirements-gathering-phase-by-phase.md), which explains how to use it.** One template set for each stage of the lifecycle in [§18.1](./18-ai-product-process-documentation.md#181-the-stage-model), from the first intake request to retirement, plus three cross-stage templates that hold the whole thing together. **Copy a template into your own document or tracker, delete the guidance column once it is filled, and keep the IDs.**

> **How the pack works in one paragraph.** Every requirement, whatever stage finds it, is written in one shape ([T-X1](#t-x1--the-requirement-record)) and lands in one matrix ([T-X2](#t-x2--the-requirements-traceability-matrix)). The stage templates are the *instruments* that find requirements — intake forms, interview guides, data inventories, the boundary specification. The matrix is where each requirement is traced forward to the acceptance criterion that tests it, the gold-set slice that measures it, and the Day-2 metric that watches it. **A requirement that reaches the launch gate without all four is a requirement nobody verified.**

> **Right-size before you start.** The tier rule from [§18.3](./18-ai-product-process-documentation.md#183-right-sizing--the-rule-that-stops-this-becoming-bureaucracy) applies. [§64.6](./64-requirements-gathering-phase-by-phase.md#646-right-sizing--which-templates-each-tier-needs) lists which templates each tier needs. **Three are never dropped at any tier:** the boundary specification ([T3.2](#t32--boundary-specification)), the review standard ([T3.8](#t38--review-standard)) and the kill criteria ([T3.9](#t39--decision-rights-and-kill-criteria)).

---

## Contents

| Stage | Templates | Feeds |
|---|---|---|
| **Cross-stage** | [T-X1 requirement record](#t-x1--the-requirement-record) · [T-X2 traceability matrix](#t-x2--the-requirements-traceability-matrix) · [T-X3 change request](#t-x3--requirements-change-request) | Every gate |
| **0 — Intake and triage** | [T0.1 intake form](#t01--use-case-intake-form) · [T0.2 triage sheet](#t02--triage-scoring-sheet) | The portfolio decision |
| **1 — Discovery** | [T1.1 stakeholder register](#t11--stakeholder-register-and-elicitation-plan) · [T1.2 interview guides](#t12--interview-guides-by-role) · [T1.3 process and decision capture](#t13--current-state-process-and-decision-capture) · [T1.4 baseline request](#t14--baseline-metrics-request) · [T1.5 problem charter](#t15--problem-charter-and-value-hypothesis) | Gate A |
| **2 — Feasibility and data probe** | [T2.1 data requirements](#t21--data-requirements-and-inventory) · [T2.2 data access request](#t22--data-access-and-permissibility-request) · [T2.3 classification questionnaire](#t23--regulatory-classification-and-dpia-trigger-questionnaire) · [T2.4 spike brief](#t24--technical-spike-brief) · [T2.5 Gate A checklist](#t25--gate-a-checklist) | Gate A |
| **3 — Definition** | [T3.1 catalogue](#t31--requirements-catalogue) · [T3.2 boundary](#t32--boundary-specification) · [T3.3 AI stories](#t33--ai-user-story-and-probabilistic-acceptance-criteria) · [T3.4 NFRs](#t34--non-functional-requirements) · [T3.5 review screen](#t35--review-screen-requirements) · [T3.6 integrations](#t36--integration-and-tool-contract-requirements) · [T3.7 gold set](#t37--gold-set-and-evaluation-requirements) · [T3.8 review standard](#t38--review-standard) · [T3.9 decision rights and kill criteria](#t39--decision-rights-and-kill-criteria) · [T3.10 Gate B checklist](#t310--gate-b-checklist) | Gate B |
| **4 — Build and evaluate** | [T4.1 verification log](#t41--requirement-verification-log) · [T4.2 guardrail and red-team scope](#t42--guardrail-and-red-team-requirements) · [T4.3 Gate C checklist](#t43--gate-c-evidence-checklist) | Gate C |
| **5 — Controlled rollout** | [T5.1 rollout requirements](#t51--rollout-requirements) · [T5.2 training and change impact](#t52--training-needs-and-change-impact) · [T5.3 feedback capture](#t53--user-feedback-and-disagreement-capture) | Each widening step |
| **6 — Day 2** | [T6.1 monitoring](#t61--monitoring-requirements) · [T6.2 enhancement intake](#t62--enhancement-request-intake) · [T6.3 benefits review](#t63--benefits-realisation-review) | The cadence |
| **7 — Change and re-baseline** | [T7.1 change trigger assessment](#t71--change-trigger-assessment) | Re-baseline |
| **8 — Retirement** | [T8.1 retirement requirements](#t81--retirement-requirements) | Switch-off |

---

## Cross-stage templates

### T-X1 — The requirement record

**Every requirement, from every stage, in this shape.** A row in a tracker works as well as a document. **A "Must" without an acceptance criterion is not a requirement; it is a wish.**

| Field | What to write | Example (household escape-of-water claims pathway) |
|---|---|---|
| **ID** | `<product>-<type>-<nnn>`. Types: `BR` business · `UR` user · `BD` boundary · `FR` functional · `DR` data · `MR` model and evaluation · `UX` review screen · `NFR` non-functional · `RR` regulatory and control · `OR` operational | `EOW-BD-002` |
| **Statement** | One sentence a tester could check. **Never "accurately", "seamlessly", "user-friendly"** | *The system proposes a reinstatement scope; it never instructs a contractor without a surveyor's approval* |
| **Rationale** | The lever it serves (loss · expense · growth · control) and the problem it solves | Control: a wrong scope sent to a contractor commits spend the insurer must honour |
| **Source** | Where it came from: interview ID, document, regulation, incident | Interview `I-07` (claims technical manager); claims authority schedule v4 |
| **Owner** | **The named person who agrees it and will be held to it** — not the analyst who wrote it | Head of household claims |
| **Priority** | Must · Should · Could · Won't (this release) | Must |
| **Boundary** | Does this requirement let the system *propose* or *decide*? If decide, under which written rule? | Propose only |
| **Acceptance criterion** | Threshold + population + measurement + **what happens below threshold** ([§18.4.1](./18-ai-product-process-documentation.md#1841-user-stories-and-acceptance-criteria-for-an-ai-feature)) | 100% of contractor instructions carry a surveyor approval ID; 0 instructions without one in shadow or live |
| **Verification** | Gold-set slice · automated test · inspection · demonstration · audit sample | Automated test on the instruction API; weekly audit sample of 50 |
| **Day-2 monitor** | The metric that watches it after launch, its threshold and its owner | *Instructions without approval ID* — alert on any; owner: claims ops lead |
| **Status · version** | Captured → analysed → agreed → baselined → built → verified → monitored | Agreed · v1.2 |

### T-X2 — The requirements traceability matrix

**The spine of the pack.** One row per requirement; the columns are the evidence chain. Fill left to right as the stages pass. **Gate B reads columns 1–8; Gate C reads 1–11; Day 2 reads 12.**

| 1 ID | 2 Type | 3 Statement (short) | 4 Source | 5 Owner | 6 Priority | 7 Boundary | 8 Acceptance criterion | 9 Gold-set slice or test | 10 Result and date | 11 Verified by | 12 Day-2 monitor |
|---|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | | |
| | | | | | | | | | | | |

**Three checks to run on the matrix before every gate:**
1. **Every Must has columns 8, 9 and 12 filled.** A gap in 9 means nothing measures it; a gap in 12 means nobody will notice when it breaks.
2. **Every `BD` and `RR` row has an owner outside the build team** — risk, compliance or the business function that is accountable.
3. **Every gold-set slice in column 9 exists in the gold-set specification ([T3.7](#t37--gold-set-and-evaluation-requirements)).** A slice named here and missing there is the most common silent gap.

### T-X3 — Requirements change request

**Requirements change after baseline; the record of why is what keeps the matrix honest.**

| Field | What to write |
|---|---|
| Change ID · date · requester | |
| Requirement(s) affected | IDs from T-X2 |
| Change proposed | Old statement → new statement |
| Why now | New evidence, incident, regulation, provider change, business decision |
| Impact | On the boundary · acceptance criteria · gold set (cases to add or re-label) · cost · timeline · classification |
| **Does it move the boundary?** | **If yes, the boundary owner (risk + SME) must agree before anything else** |
| Decision · by whom · date | Accept · reject · defer — with the reason |
| Re-baseline needed? | Yes / no — if yes, raise a [T7.1](#t71--change-trigger-assessment) |

---

## Stage 0 — Intake and triage

### T0.1 — Use-case intake form

**One page, filled by the requester with the AI PM.** Its job is to let the portfolio owner say *build now, build when, or do not build — with a reason* ([§18.1 Stage 0](./18-ai-product-process-documentation.md#stage-0--intake-and-triage)).

| # | Question | Guidance | Answer |
|---|---|---|---|
| 1 | **The problem, in one sentence, in the user's words** | Not the solution. *"Handlers re-key submission data"*, not *"we need an extraction model"* | |
| 2 | Requester · sponsor · user population | Named people and roughly how many users | |
| 3 | **Line of business and value-chain stage** | Use the heat map in [§61.1.3](./61-lines-of-business-personal-lines.md#6113-the-heat-map--where-ai-value-concentrates-line-by-line) | |
| 4 | **The decision this touches** | Which decision in the process changes? Who takes it today? | |
| 5 | Volume and frequency | Cases a year, peak periods, seasonality (surge events) | |
| 6 | **The lever** | Loss · expense · growth · control — tick one primary ([§01](./01-insurance-economics.md)) | |
| 7 | Today's cost of the problem, if known | Time, leakage, complaints, lost business — and how it is known (measured or estimated) | |
| 8 | What happens if we do nothing for a year? | The cost of inaction ([§3.4](./03-trust-adoption-fear-barrier.md#34-the-economics-of-inaction)) | |
| 9 | Data you believe exists | Systems, documents, history — confidence high / medium / low | |
| 10 | **Early risk flags** | Customer-facing decision? Pricing, declinature or claims outcome? Health or other special-category data? Vulnerable customers? | |
| 11 | Who must agree before it could go live? | Risk, compliance, DPO, model risk, works council, a regulator | |
| 12 | Related work | Existing tools, vendors, past attempts and why they stopped | |

### T0.2 — Triage scoring sheet

**Scored by the portfolio owner, using the [Allocation Model](./02-ai-product-strategy.md#23-the-allocation-model): value and feasibility are gates, then four ranking dimensions.**

| Check | Pass? | Evidence |
|---|:-:|---|
| **Gate 1 — value:** the lever is real and the order of magnitude is worth the capacity | | |
| **Gate 2 — feasibility:** data plausibly exists and the decision is one a model can support | | |

| Ranking dimension | Score 1–5 | Anchor used |
|---|:-:|---|
| Value at stake | | |
| Time to *verifiable* value ([§2.3](./02-ai-product-strategy.md#time-to-verifiable-value--the-dimension-people-get-wrong)) | | |
| Strategic fit and reuse | | |
| Risk and classification burden | | |

| Verdict | Tick | Reason (mandatory for every verdict except build now) |
|---|:-:|---|
| Build now | | |
| Build when *(name the condition)* | | |
| Do not build — **kill list entry** ([§2.4](./02-ai-product-strategy.md#24-the-kill-list-as-a-deliverable)) | | |

---

## Stage 1 — Discovery

### T1.1 — Stakeholder register and elicitation plan

**Requirements gathered only from the sponsor describe the sponsor's view of the work.** Plan who you will hear from, by role, before the first meeting.

| Stakeholder (role, name) | Why they matter to the requirements | Influence · interest (H/M/L) | Technique | Session ID · date | Requirement types expected |
|---|---|---|---|---|---|
| Business sponsor | Value, scope, success | | Interview | | BR |
| Front-line users (at least three, different experience levels) | The real work and workarounds | | **Shadowing first**, then interview | | UR · UX · FR |
| Subject-matter expert (senior underwriter, claims technical) | Decision rules, edge cases, gold-set labelling | | Interview · case walkthrough | | BD · MR |
| Operations and MI | Volumes, baseline, peak load | | Data request · interview | | NFR · OR |
| Risk and compliance | Obligations, controls, classification | | Interview · document review | | RR · BD |
| DPO | Lawful basis, special-category data | | Questionnaire T2.3 | | DR · RR |
| IT, data and architecture | Systems, integration, constraints | | Workshop | | DR · NFR · FR |
| Model risk | Validation expectations | | Interview | | MR · RR |
| Customer voice (complaints, VoC, broker panel) | Outcomes and harms | | Complaint sample review | | UR · RR |

### T1.2 — Interview guides by role

**Non-leading questions only** ([§5.2.1](./05-process-decision-intelligence.md#non-leading-questions--the-discipline-that-stops-discovery-confirming-what-you-brought)): ask what happened, not whether a solution would help. Record each session with an ID; every requirement's *Source* field cites it.

**Header for every session:** session ID · date · interviewer · interviewee role · consent to record (and, if a transcription tool is used, consent to it processing the recording) · duration.

| Role | Questions — ask in this order |
|---|---|
| **Business sponsor** | 1. What outcome would make this worth doing in twelve months — and how would you know? · 2. Which number in the P&L or the operating plan should move? · 3. What have you already tried? · 4. What must not get worse while this changes? · 5. Who could stop this going live? · 6. **If it worked perfectly but nobody used it, what would that tell you?** |
| **Front-line user** | 1. Walk me through the last case you handled, from the moment it arrived. · 2. Where did you wait, and for what? · 3. What did you check twice, and why? · 4. What do you do when the information is missing or contradictory? · 5. Show me a case that went wrong — what would have caught it? · 6. **If a system suggested an answer here, what would you need to see before you relied on it?** |
| **Subject-matter expert** | 1. Which decisions in this process need judgement, and which follow a rule? · 2. For the judgement calls, what evidence do you look at, in what order? · 3. Where do two experienced colleagues disagree? · 4. What is the most expensive mistake, and how often does it happen? · 5. Which cases should never be decided without a senior person? · 6. **Could you label fifty past cases with the right answer — and how long would it take?** |
| **Operations and MI** | 1. Volumes by month for two years, and what drives the peaks? · 2. Handling time and wait time by step — measured or estimated? · 3. Which systems log each step (event log availability)? · 4. What service levels are promised, internally or to customers? · 5. What happens when a step backs up? |
| **Risk and compliance** | 1. Which obligations apply to this decision — conduct, fairness, disclosure, record-keeping? · 2. What must be explainable to a customer, an ombudsman or a regulator? · 3. Which decisions must a named person take? · 4. What evidence would you need to sign the launch? · 5. **What would make you stop it after launch?** |
| **IT, data and architecture** | 1. Where does each input live, who owns it, how fresh is it? · 2. What are the integration options — API, file, screen? · 3. Data residency, retention and access constraints? · 4. Which approved AI providers and hosting patterns exist? · 5. What is the change and release process? |

**Close every interview with the two questions that find the requirements nobody volunteers:** *"What does it do when it is wrong, and who finds out?"* and *"What would make you stop using it?"*

### T1.3 — Current-state process and decision capture

**Part A — SIPOC** ([§55](./55-process-atlas-prospect-to-policy.md)).

| Suppliers | Inputs | Process steps (5–9) | Outputs | Customers |
|---|---|---|---|---|
| | | | | |

**Part B — the decision inventory** ([§5.3](./05-process-decision-intelligence.md#the-decision-inventory)). **One row per decision; this is where the boundary is first drawn.**

| Decision | Taken by today | Evidence used | Rule or judgement? | Frequency | Cost of a wrong decision | Reversible? | **Proposed future: propose or decide?** | Who must agree that? |
|---|---|---|---|---|---|---|---|---|
| | | | | | | | | |

**Part C — pain points and workarounds.** Step · what goes wrong · how often · the workaround · the requirement it suggests (draft ID).

### T1.4 — Baseline metrics request

**The baseline is measured, not assumed** ([§18.1 Stage 1](./18-ai-product-process-documentation.md#stage-1--discovery)). Send this to operations and MI in week one; it is usually the longest wait.

| Metric | Definition | Period | Source system | Owner | Measured or estimated? | Value |
|---|---|---|---|---|---|---|
| Volume | Cases per month, by segment | 24 months | | | | |
| Handling time | Touch time per case, by step | | | | | |
| Cycle time | Arrival to decision, median and 90th percentile | | | | | |
| Quality | Error, rework or leakage rate — and how it is found | | | | | |
| Outcome | Loss ratio, conversion, complaints or recoveries — the lever's own number | | | | | |
| Capacity | Staff, hours, backlog | | | | | |

### T1.5 — Problem charter and value hypothesis

| Field | Entry |
|---|---|
| **Problem statement** — in the user's words, citing interview IDs | |
| **Who has the problem** — persona and population | |
| **Baseline** — the measured numbers from T1.4 | |
| **Value hypothesis** — *"If we [change], then [metric] moves from [baseline] to [target] within [time], measured by [method]"* | |
| Lever · financial statement where it shows ([§21](./21-life-health-economics.md) for life and health) | |
| **What is out of scope** | |
| **Decisions touched, marked propose / decide** — from T1.3 Part B | |
| Known risks and constraints | |
| Signed: sponsor · AI PM · date | |

---

## Stage 2 — Feasibility and data probe

### T2.1 — Data requirements and inventory

**One row per input the system needs** ([§47](./47-the-insurance-data-model.md) holds the insurance data model these map to).

| Data ID | Element | Needed for (requirement IDs) | Source system or document | Owner | Available? | Quality known? | History available | Personal or special-category? | Lawful basis | Retention | Residency | Gaps and workaround |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | | | |

**Rule:** an input marked *"available — quality unknown"* is a spike question for T2.4, not a yes.

### T2.2 — Data access and permissibility request

| Field | Entry |
|---|---|
| Data set(s) and fields requested — from T2.1 | |
| Purpose — exactly what the product will do with it | |
| **Is the purpose compatible with why the data was collected?** | |
| Environment — development, test, production; is masked or synthetic data enough for each? | |
| Who will see it — people and systems, including any AI provider | |
| **Sent to a third-party model provider?** Contract, data processing terms, retention and training-use position | |
| Retention and deletion | |
| Approvals: data owner · DPO · security · date | |

### T2.3 — Regulatory classification and DPIA trigger questionnaire

**Done now, not at the launch gate** ([§18.1 Stage 2](./18-ai-product-process-documentation.md#stage-2--feasibility-and-data-probe)). Regional detail is in [§19](./19-regulatory-requirements-by-region.md) and [§26](./26-regulatory-requirements-apac.md). ⚠️ *Obligations change and are jurisdiction-specific: compliance confirms every answer.*

| # | Question | Yes / No / Unsure | Consequence if yes |
|---|---|:-:|---|
| 1 | Does the output affect a **customer's price, eligibility, cover or claim outcome**? | | Highest tier of documentation; fairness testing; likely high-risk classification in some regimes |
| 2 | Is it used for **life or health insurance risk assessment or pricing** of natural persons? | | In the EU, listed as high-risk under the AI Act — confirm current scope |
| 3 | Does it process **special-category data** (health, genetic, criminal)? | | DPIA likely; explicit lawful basis; industry codes (for example the UK genetic testing code) |
| 4 | Does it make or support **solely automated decisions** with legal or similar effect? | | Rights to human review and explanation |
| 5 | Does it interact with **vulnerable customers** or handle complaints? | | Consumer-duty outcomes testing; human route |
| 6 | Is it used in a **US state** with rules on AI in insurance decisions or health coverage decisions? | | State requirements, including clinician review of denials in health ([§21.4.1](./21-life-health-economics.md#2141-us-health-the-2026-rules-on-ai-in-coverage-decisions)) |
| 7 | Does it **talk to customers** by voice or chat? | | Disclosure, recording and consent rules ([§34](./34-conversational-voice-cx-ai.md)) |
| 8 | Is a **third-party model** used, and where is it hosted? | | Outsourcing and third-party risk; residency |
| 9 | Will it **change over time** (retraining, provider model updates)? | | Change control and re-validation ([T7.1](#t71--change-trigger-assessment)) |

**Outcome:** classification · DPIA required (yes / no) · documentation tier (A / B / C) · signed by compliance and the DPO.

### T2.4 — Technical spike brief

**A spike answers one question with evidence, in a fixed time.** Write the pass mark before it starts.

| Field | Entry |
|---|---|
| Question — *"Can [approach] achieve [threshold] on [data] within [constraint]?"* | |
| Requirement IDs it de-risks | |
| Data used — real, masked or synthetic, and how many cases | |
| **Pass mark, written before the spike** | |
| Time box | |
| Result — the number, its provenance and what it cannot show ([§4.1.2](./04-ai-evaluation-quality-assurance.md#412-provenance--what-each-kind-of-test-set-can-and-cannot-prove)) | |
| Decision — proceed · change approach · stop | |

### T2.5 — Gate A checklist

| Check | ✔ | Evidence (template and version) |
|---|:-:|---|
| The problem is stated in the user's words and **the baseline is measured** | | T1.5 · T1.4 |
| Front-line users and an SME were interviewed, not only the sponsor | | T1.1 · T1.2 |
| The decisions are inventoried and each is marked propose or decide | | T1.3 |
| Data is **available and permissible**, or the gap has a plan | | T2.1 · T2.2 |
| **Classification is known** and its cost is in the business case | | T2.3 |
| The spike passed its pre-written mark | | T2.4 |
| It still fits the capacity constraint | | T0.2 |
| **Verdict:** persevere · pivot · pause · kill ([§14.3](./14-ai-failure-exit-recovery.md#143-kill-criteria--pre-committed-not-improvised)) — signed by | | |

---

## Stage 3 — Definition

### T3.1 — Requirements catalogue

**All requirements in [T-X1](#t-x1--the-requirement-record) shape, grouped by type.** Use the prompts below to find the ones a conventional BRD misses.

| Type | Prompt to find them | Typical count |
|---|---|---:|
| **BR** business | What must change in the number, by when? | 3–6 |
| **UR** user | What must the user be able to do, and what must they never have to do? | 8–20 |
| **BD** boundary | For each decision in T1.3: propose or decide, and under which rule? | 1 per decision |
| **FR** functional | What does the system do, including when it is not confident? | 15–40 |
| **DR** data | Which inputs, at what freshness, with what lineage? | 5–20 |
| **MR** model and evaluation | What threshold, on which population, measured how — and per segment? | 4–12 |
| **UX** review screen | What must the reviewer see to check rather than trust? | 5–10 |
| **NFR** non-functional | Latency, availability, cost, security, audit, residency | 8–15 |
| **RR** regulatory and control | Which obligation, which control, which evidence? | 5–15 |
| **OR** operational | Monitoring, rollback, support, degraded mode, retirement | 6–12 |

### T3.2 — Boundary specification

**One row per decision. The single most important template in the pack** ([§18.4](./18-ai-product-process-documentation.md#184-the-three-documents-that-do-the-most-work-and-are-most-often-missing)).

| Decision | The system may | The system may never | Threshold for proposing | **Below threshold, the system** | Who decides | Evidence shown to the decider | Written rule, if the system decides | Agreed by (risk + SME) |
|---|---|---|---|---|---|---|---|---|
| | | | | | | | | |

**Three tests before it is signed:**
1. **Every decision that ends or reduces cover, commits money or refuses a customer is a named person's** — unless a written rule, agreed by risk, says otherwise ([§61.7](./61-lines-of-business-personal-lines.md#617-the-boundary-across-personal-lines)).
2. **The below-threshold behaviour is specified** — blank and flagged, route to a person, ask the user — never "best guess".
3. **A tester could check it**: the "may never" column is written as something a test can catch.

### T3.3 — AI user story and probabilistic acceptance criteria

**Use the AI story format in [§18.4.1](./18-ai-product-process-documentation.md#1841-user-stories-and-acceptance-criteria-for-an-ai-feature)**: the usual three parts plus confidence and volume, the wrong-answer path, and the boundary.

| Field | Entry |
|---|---|
| Story ID · linked requirement IDs | |
| **As a** · **I want** · **so that** | |
| **For** — the population and volume it must hold for | |
| **Given / when / then** — the confident path | |
| **When not confident** — the wrong-answer path | |
| **Never** — the boundary in one line | |
| Acceptance: threshold · gold-set slice · segment floor ([§6.3](./06-ai-product-management.md#63-probabilistic-acceptance-criteria)) | |
| Ready check: *"What does the system do when it is wrong, and who finds out?"* — answered? | |

### T3.4 — Non-functional requirements

**The ones AI products most often ship without** ([§60](./60-ai-prototyping-cost-and-reliability.md)).

| NFR | Question | Requirement (number and measurement) |
|---|---|---|
| **Latency** | Within what time must the user see a result — median and 95th or 99th percentile? Does a person wait on it, or does a batch? | |
| **Availability SLO and error budget** | What share of requests must succeed in a month, and what does the product do when the budget is spent? ([§60.7](./60-ai-prototyping-cost-and-reliability.md#607-service-levels-for-an-ai-feature--slos-and-the-error-budget)) | |
| **Degraded mode** | When the model is unavailable or refuses, what still works? ([§60.10](./60-ai-prototyping-cost-and-reliability.md#6010-degraded-mode--what-the-product-does-when-the-model-says-no)) | |
| **Throughput and peak** | Normal and surge volume (storm, renewal season, month end) | |
| **Cost** | **Cost per correctly handled case** ceiling, including review time ([§60.6](./60-ai-prototyping-cost-and-reliability.md#606-the-unit-cost-model--from-tokens-to-cost-per-correct-case)) | |
| **Audit and record** | What is recorded for every decision: inputs, model and version, prompt version, output, reviewer, action ([§47.10](./47-the-insurance-data-model.md#4710-layers-9-and-10--the-decision-record-and-the-systems-own-telemetry)) | |
| **Explainability** | What must be explainable, to whom (user, customer, ombudsman, regulator), and in what form? | |
| **Security** | Prompt-injection exposure, tool permissions, tenant isolation ([§29.6](./29-tools-mcp-integration-layer.md#296-the-tool-layer-is-an-attack-surface)) | |
| **Data residency and retention** | Where data and logs may be stored, and for how long | |
| **Model provider** | Approved providers; fallback chain; what the record shows when a fallback served | |
| **Accessibility** | The standard the review screen must meet | |

### T3.5 — Review screen requirements

**What the person checking the system's proposal must be able to see and do** ([§59.2](./59-ai-ux-and-model-intuition.md#592-the-ai-ux-pattern-library--nine-patterns-each-with-its-boundary)).

| Requirement | Entry |
|---|---|
| Every proposed value shown **beside its source** (page, region, field) | |
| Proposals visibly different from decisions — the record changes only on the reviewer's action | |
| How uncertainty is shown — **not a confidence percentage** ([§59.4](./59-ai-ux-and-model-intuition.md#594-why-there-is-no-confidence-percentage--and-what-replaces-it)) | |
| Edit, reject and escalate — each one click, each logged with a reason | |
| What the reviewer must check versus may rely on — from the review standard (T3.8) | |
| How the screen tells the reviewer the system is in degraded mode | |
| Error-first usability test planned — seeded errors and the catch rate target ([§59.5](./59-ai-ux-and-model-intuition.md#595-error-first-usability-testing--and-the-metrics-that-show-oversight-is-real)) | |

### T3.6 — Integration and tool contract requirements

**One row per system the product reads from or writes to** ([§29.2](./29-tools-mcp-integration-layer.md#292-the-tool-contract--the-instrument)).

| Tool or interface | System | Read or write | Inputs and outputs (schema) | Who authorises a write | Failure behaviour | Rate and volume | Owner |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

**Rule:** any **write** to a system of record (policy, claim, payment, reserve) names the person or written rule that authorises it — the read/write line is the boundary in tool form ([§29.2.1](./29-tools-mcp-integration-layer.md#2921-the-readwrite-line-is-the-boundary-in-tool-form)).

### T3.7 — Gold-set and evaluation requirements

**The gold set opens the launch gate; booking the experts who build it is a Stage 3 decision** ([§4.1.6](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification)).

| Field | Entry |
|---|---|
| The claim the gold set supports — *"on [population], the system achieves [threshold]"* | |
| Slices — one per requirement in T-X2 column 9, plus each segment floor | |
| Size per slice and why ([§4.1.3](./04-ai-evaluation-quality-assurance.md#413-sizing--how-big-does-the-set-need-to-be)) | |
| The six case classes covered ([§4.1.7](./04-ai-evaluation-quality-assurance.md#417-six-classes-of-case--what-a-gold-set-must-contain-before-its-size-matters)) | |
| Labellers — named SMEs, **hours booked, dates** | |
| Disagreement rule — how two experts' different answers are settled ([§4.1.4](./04-ai-evaluation-quality-assurance.md#414-ground-truth-where-experts-disagree)) | |
| Scoring method per output ([§4.2.1](./04-ai-evaluation-quality-assurance.md#421-scoring--matching-the-method-to-the-output)) | |
| **What this gold set cannot detect** | |
| Where it runs — CI, pre-release, monitoring | |

### T3.8 — Review standard

**What the human reviewer checks, may rely on and must escalate** ([§3.2](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture)). Signed by the reviewer's function and legal.

| Section | Entry |
|---|---|
| Reviewer role and population | |
| **Must check** — every time | |
| **May rely on** — and the evidence that makes reliance reasonable | |
| **Must escalate** — conditions and to whom | |
| **If a "may rely on" item is wrong, that is a system failure, not the reviewer's** — agreed and signed | |
| Time allowed per case, and what happens when the queue exceeds it | |
| Signed: reviewer function head · legal · date | |

### T3.9 — Decision rights and kill criteria

**Part A — decision rights (RACI).** Rows: agree requirements · move the boundary · approve the gold set · pass Gate B · pass Gate C · widen rollout · roll back · retire. Columns: AI PM · sponsor · SME · risk · compliance · model risk · engineering lead · operations.

**Part B — kill criteria, written before the numbers are known** ([§14.3](./14-ai-failure-exit-recovery.md#143-kill-criteria--pre-committed-not-improvised)).

| Criterion | Measured by | Threshold | By when | Decision-maker | Verdict if breached |
|---|---|---|---|---|---|
| | | | | | Pivot · pause · kill |

### T3.10 — Gate B checklist

| Check | ✔ | Evidence |
|---|:-:|---|
| Every Must in T-X2 has an owner and an acceptance criterion (columns 5 and 8) | | |
| **The boundary specification is signed** by risk and the SME | | T3.2 |
| **Below-threshold behaviour is defined** for every AI output | | T3.2 · T3.3 |
| NFRs include latency, availability, degraded mode and cost per correct case | | T3.4 |
| The gold set is designed and **SME time is booked** | | T3.7 |
| The review standard has a named signer | | T3.8 |
| **Kill criteria are written** | | T3.9 |
| The failure and recovery plan is drafted ([§14.10](./14-ai-failure-exit-recovery.md#1410-framework-11--the-ai-failure--recovery-plan)) | | |

---

## Stage 4 — Build and evaluate

### T4.1 — Requirement verification log

**The matrix's columns 9–11, filled as evidence arrives.**

| Requirement ID | Verification method | Test or slice ID | Result | Pass? | Provenance (which data, which version) | Date | Verified by |
|---|---|---|---|:-:|---|---|---|
| | | | | | | | |

### T4.2 — Guardrail and red-team requirements

| Guardrail or attack | Requirement | Proven to execute? (test ID) | Owner |
|---|---|:-:|---|
| Input validation and size limits | | | |
| Prompt injection from documents, emails and tool output | | | |
| Write actions blocked without authorisation | | | |
| Personal data in logs and prompts | | | |
| Output schema and value-range checks in code | | | |
| Abstention when evidence is missing | | | |
| Fairness test — metric chosen and why | | | |

### T4.3 — Gate C evidence checklist

**The [four launch conditions](./04-ai-evaluation-quality-assurance.md#431-continuous-evaluation-and-the-launch-gate), plus the regulated extras.**

| Check | ✔ | Evidence |
|---|:-:|---|
| Every Must verified, with provenance (T4.1) | | |
| Threshold met on the gold set, per segment | | |
| Guardrails live **and proven to have run** (T4.2) | | |
| Escalation path staffed with real capacity | | |
| Rollback ready and tested | | |
| Classification documentation complete; DPIA signed if triggered | | |
| Independent model-risk validation ([§36](./36-model-risk-management.md)) | | |
| Model inventory entry created | | |
| Monitoring for every row of T-X2 column 12 is built and has an owner | | T6.1 |
| A named accountable person has read the review standard | | T3.8 |

---

## Stage 5 — Controlled rollout

### T5.1 — Rollout requirements

| Step | Population | Entry criteria | **Advance criteria — evidence, not dates** | Rollback trigger | Owner |
|---|---|---|---|---|---|
| Shadow — nobody acts on output | | | Adjudicated disagreement set reviewed; threshold holds on live cases | | |
| Limited — one team or segment | | | Override rate and escalation rate stable for N weeks | | |
| Scale | | | Capacity, adoption and complaints within limits | | |

### T5.2 — Training needs and change impact

| User group | What changes in their day | What they must learn — **train on the override, not the happy path** | Format | Owner | Done |
|---|---|---|---|---|:-:|
| | | | | | |

### T5.3 — User feedback and disagreement capture

**Built into the review screen, not a separate survey.** Every override is a requirement signal and a future gold-set case ([§4.3.3](./04-ai-evaluation-quality-assurance.md#433-the-override-log-as-an-evaluation-signal)).

| Field | Captured how |
|---|---|
| Case ID · field or decision · system proposal · user action | Automatically |
| Reason for override — from a short fixed list plus free text | One click plus optional text |
| Adjudicated outcome — who was right | SME, weekly sample |
| Gold-set candidate? | SME tick |
| Suggests a requirement change? | Raise T-X3 |

---

## Stage 6 — Day 2

### T6.1 — Monitoring requirements

**Each metric with a threshold, an owner and what happens on breach** ([§6.8](./06-ai-product-management.md#68-expansion--day-2-the-post-go-live-operating-picture)). One row for every T-X2 column-12 entry.

| Metric | Linked requirements | Threshold | Window | Owner | On breach | Cadence |
|---|---|---|---|---|---|---|
| | | | | | | Weekly · monthly · quarterly |

### T6.2 — Enhancement request intake

**Day-2 requests re-enter the lifecycle.** Small changes go through T-X3; new capability goes back to T0.1.

| Field | Entry |
|---|---|
| Request · requester · date | |
| Problem it solves (in the user's words) | |
| Evidence — override reasons, incidents, volumes | |
| Does it change the boundary, the data or the classification? | **If yes → T0.1 and T2.3, not a backlog ticket** |
| Route — backlog (T-X3) · new intake (T0.1) · reject with reason | |

### T6.3 — Benefits realisation review

| Field | Entry |
|---|---|
| The value hypothesis from T1.5 | |
| Baseline (T1.4) · target · actual | |
| **Attribution** — holdout or comparison group used ([§10.5](./10-ai-economics-value-realisation.md#105-value-realisation--proving-the-ai-caused-it)) | |
| Costs — build, run, review time, model spend | |
| Verdict — continue · improve · re-scope · retire | |
| Signed: benefit owner · finance · date | |

---

## Stage 7 — Change and re-baseline

### T7.1 — Change trigger assessment

| Trigger | Ticked? | Requirements affected | Gold-set re-run needed? | Re-validation needed? | Owner |
|---|:-:|---|:-:|:-:|---|
| Provider model change or retirement | | | | | |
| Prompt or configuration change | | | | | |
| Underwriting guideline, appetite or claims authority change | | | | | |
| New document format, broker or channel | | | | | |
| Regulatory change | | | | | |
| Incident | | | | | |

**Rule:** run the gold set against the candidate and **diff at case level, not aggregate**; record the re-baseline; every incident becomes a permanent gold-set case ([§18.1 Stage 7](./18-ai-product-process-documentation.md#stage-7--change-and-re-baseline)).

---

## Stage 8 — Retirement

### T8.1 — Retirement requirements

| Requirement | Done | Evidence |
|---|:-:|---|
| The reason, with evidence (benefits review, supersession, cost) | | |
| The fallback path is confirmed as the primary path and staffed | | |
| Users, dependent systems and owners notified | | |
| Audit trail archived for the retention period | | |
| **Gold set preserved** — it is a durable asset | | |
| Model inventory updated; provider contracts and data access closed | | |
| Signed: business owner · AI PM · date | | |

---

← Back to **[Section 64 — Requirements Gathering, Phase by Phase](./64-requirements-gathering-phase-by-phase.md)** · **[Learning Guide home](./README.md)**
