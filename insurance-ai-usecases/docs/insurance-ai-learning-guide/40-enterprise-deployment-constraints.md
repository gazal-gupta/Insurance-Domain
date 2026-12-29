# Section 40 — Enterprise Deployment Constraints: What Actually Moves the Date

**The reality layer · Fortieth in the [build order](./README.md#build-order) · The quarter you lose if you ask these in month three**

> **[Section 38](./38-reference-technology-architecture.md) draws the architecture. This is the set of constraints an insurer imposes on where that architecture is allowed to run** — and it is the single most reliable cause of a slipped go-live in enterprise AI. Not the model. Not the data. **The security questionnaire, the architecture review board, and the sentence in a contract about where inference happens.**
>
> **The T-shape stopping condition:** deep enough to **ask the four questions in week one, read a security questionnaire without panic, and know which deployment model a constraint actually forces.** Too deep when you are configuring the VPC yourself.

**The measured gap this closes.** Against the thirty-nine sections before it:

| Term | Files, before this section |
|---|---:|
| `air-gapped` · `pen test` · `webhook` | **0** |
| `SOC 2` | 1 — a passing mention |
| `architecture review board` | 1 — my own week-one question in §31 |
| `VPC` · `on-prem` | 0 as deployment models |

[§31.2.2](./31-the-engagement-scoping-to-exit.md#3122-stakeholder-mapping--four-roles-and-the-one-that-stops-you) says *ask the blocker questions in week one*. **It never says what the answers mean.** This section is the answers.

---

## Visual overview — four deployment models, and what forces each

```mermaid
flowchart TB
    Q{"<b>What is the binding<br/>constraint?</b>"}

    Q -->|"none stated"| A["<b>VENDOR SaaS</b><br/>fastest · cheapest ·<br/>least control<br/><i>weeks</i>"]
    Q -->|"data must stay in<br/>our cloud tenancy"| B["<b>PRIVATE / VPC</b><br/>your account,<br/>your region, your keys<br/><i>months</i>"]
    Q -->|"data must not leave<br/>our data centre"| C["<b>ON-PREMISES</b><br/>you run the models<br/><i>quarters</i>"]
    Q -->|"no external network<br/>at all"| D["<b>AIR-GAPPED</b><br/>open weights only ·<br/>manual updates<br/><i>quarters, and a different product</i>"]

    A -.->|"<b>the trap</b>"| T["<b>Nobody asks until month three.</b><br/>The constraint was always there;<br/>it just had not been<br/>written down."]

    style Q fill:#1e3a5f,color:#fff,stroke-width:2px
    style A fill:#14532d,color:#fff
    style D fill:#78350f,color:#fff
    style T fill:#78350f,color:#fff,stroke-width:3px
```

> **The finding this section exists to deliver:** ***the deployment model is not an infrastructure decision made late. It is a product decision made first***, because it changes which models you can use, what they cost, how fast you ship, and — at the air-gapped end — **whether the product you designed is buildable at all.**

---

## 40.1 The four models, and what each costs you

| | **Vendor SaaS** | **Private / VPC** | **On-premises** | **Air-gapped** |
|---|---|---|---|---|
| Where inference happens | Vendor's infrastructure | **Your cloud tenancy** | Your data centre | Your data centre, **no egress** |
| Model choice | Full frontier range | Most, via your cloud's model garden | **Open-weight only, realistically** | **Open-weight only** |
| Capability | Highest | High | **A visible step down** | A further step down |
| Cost shape | Per token, variable | Per token **plus** infrastructure | **Capital + GPU + people** | Same, plus manual everything |
| Time to first deployment | **Weeks** | Months | Quarters | Quarters |
| Model updates | Automatic — **and see [§13.5.2](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see)** | Controlled | **Yours to schedule** | Manual, physical |
| Who it suits | Most insurers, most use cases | Regulated data at scale | Sovereignty or a hard policy | Defence, some government, rare in insurance |

**Three consequences product managers routinely discover late:**

**1. Capability is not constant across the row.** An on-premises deployment means open-weight models, and on complex reasoning that is **a real, measurable step down** — not a rounding error. **A product designed against a frontier model and then moved on-premises may simply not meet its acceptance criteria**, and the gold set will say so at the worst possible moment. **Re-run the evaluation against the model you will actually deploy, at Stage 2** ([§18](./18-ai-product-process-documentation.md#181-the-stage-model)).

**2. The cost shape inverts.** SaaS is variable cost with no floor; on-premises is a large fixed cost with near-zero marginal cost. **Below roughly a few million transactions a year, SaaS is almost always cheaper** — and the on-premises case is usually made on control, not economics. **Make sure everyone knows which case is being made**, because "it'll be cheaper at scale" is a claim with a break-even that should be on the paper.

**3. Air-gapped is a different product, not the same product with a firewall.** No model updates without physical media. No vendor telemetry, so no vendor support on quality. No external retrieval. **If someone says air-gapped, stop and re-scope** — do not treat it as a deployment variant.

---

## 40.2 The four questions for week one

*Ask these in the first meeting. Each has a follow-up that is the one that actually matters.*

| # | Question | The follow-up that matters |
|---|---|---|
| **1** | *"What deployment models are approved here today?"* | **"For AI specifically, or for software generally?"** — many insurers have an approved cloud posture that predates any AI policy, and the AI question has never been put |
| **2** | *"Which regions must data stay in — at rest, and in transit?"* | **"Does that include inference?"** Storage residency and processing residency are different, and the second is the one that constrains model choice ([§13.5.1](./13-core-modernisation-platform-strategy.md#1351-two-constraints-that-have-hardened-into-strategy)) |
| **3** | *"Who chairs the architecture review board, and when does it next sit?"* | **"What does it need from us, and how far ahead?"** — the answer is usually 4–6 weeks of lead time and a document set |
| **4** | *"What is your third-party security assessment process?"* | **"How long did the last AI vendor take to get through it?"** — the general answer is meaningless; the AI-specific one is a real number |

> **Question 4's follow-up is the highest-yield sentence in this section.** *"How long did the last one take?"* converts a process description into a date, and it is the number that goes into the plan. **If the answer is "you'd be the first", add a quarter and say why.**

---

## 40.3 The security questionnaire — what it is really testing

A vendor security questionnaire is 150–400 questions. **Most of it is standard software assurance and your engineering team can answer it.** The AI-specific portion is small, predictable, and where the delays come from:

| What they ask | What they are actually testing | The answer that unblocks |
|---|---|---|
| *"Is our data used to train your models?"* | **The single most important question in the pack** | A contractual **no**, with the clause reference — not a policy-page link |
| *"Where is data processed, and by whom?"* | The [fourth-party chain](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see) | The supply chain register. **Naming sub-processors before being asked is worth days** |
| *"What is your data retention on prompts and outputs?"* | Whether the trace store is a shadow copy of their book | A stated period, and **zero-retention where offered** |
| *"How do you isolate our data from other customers?"* | Multi-tenancy | Architecture, not assurance |
| *"Do you have SOC 2 Type II / ISO 27001?"* | A shortcut — a way to accept 200 answers at once | The report. **Type II, not Type I** — Type I is a point-in-time design opinion; Type II tests operation over a period, and that is the one they want |
| *"When was your last penetration test, and can we see it?"* | Whether security is practised or documented | A recent report and the remediation status. **Expect to share a summary, not the raw findings** |
| *"Can we perform our own penetration test?"* | Whether you will let them | Usually yes, scoped and scheduled — **and it needs contractual permission, which takes weeks to obtain** |
| *"How is the model monitored for drift and misuse?"* | Whether this is a product or a demo | [§27.7's Day-2 cadence](./27-end-to-end-agentic-claims.md#277-day-2--what-running-it-actually-looks-like) |

**Two things that shorten this materially:**

- **Answer the AI-specific eight above *before* the questionnaire arrives**, as a one-page pre-read. Security teams are not obstructive; they are under-resourced, and a pack that anticipates their questions moves to the front of the queue.
- **Never answer "no" to a control you do not have — answer "no, and here is the compensating control."** An unqualified "no" stops the review; a compensating control continues it.

### 40.3.1 What a 2026 questionnaire now adds — the agent and tool-layer questions

Security teams have started appending questions the older packs did not have, because the architecture changed under them ([§29](./29-tools-mcp-integration-layer.md), [§22](./22-agentic-ai-product-management.md)). Expect these, and answer them before they are asked:

| What they ask | What they are actually testing | The answer that unblocks |
|---|---|---|
| *"Which tools can the agent call, and with whose credentials?"* | The [confused-deputy](./29-tools-mcp-integration-layer.md#2962-the-confused-deputy--the-one-that-actually-happens-in-insurance) risk | A tool register: each tool, its scope, **the end-user's identity passed through** rather than a shared service account |
| *"Can untrusted content reach an agent that can also send data out?"* | The **lethal trifecta** — private data, untrusted input, and an outward channel in one agent ([§16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment)) | A diagram showing which of the three each agent holds. **If it holds all three, the answer is the human-approval step on the consequential action** |
| *"Do you use MCP servers, and who operates them?"* | Whether a third-party server sits in the data path | The list, the operator of each, the version of the protocol, and whether the servers are ones you run |
| *"What is logged when an agent acts?"* | Whether an action can be reconstructed afterwards | Trace plus tool-call audit, retention stated — and the note that the trace store holds personal data |
| *"How are agent permissions revoked?"* | Deprovisioning, again | The revocation path and its measured time |
| *"Is the AI system covered by your AI management certification?"* | A shortcut, like SOC 2 | ISO/IEC 42001 if held. **A vendor's certificate covers *their* management system, not your product's compliance** — say so before they do |

---

## 40.4 The architecture review board

**The ARB is the meeting that can add a quarter, and it is scheduled rather than requested.** It typically sits monthly, has an agenda cut-off two weeks before, and expects a document set.

| What they will ask | Where your answer already exists |
|---|---|
| What is the reference architecture? | [§38](./38-reference-technology-architecture.md) |
| Which data flows where, and across which boundaries? | The data flow diagram + [§37](./37-ai-ready-data-pipelines.md) lineage |
| What happens when the AI component fails? | [§14's fallback architecture](./14-ai-failure-exit-recovery.md#144-fallback-architecture--designed-not-improvised) |
| What is the exit plan if we drop the vendor? | [§13.5](./13-core-modernisation-platform-strategy.md#135-ai-procurement--vendor-strategy) |
| How does identity and authorisation work? | [§29.6.2](./29-tools-mcp-integration-layer.md#2962-the-confused-deputy--the-one-that-actually-happens-in-insurance) |
| What are the non-functional requirements — latency, availability, throughput? | ⚠️ **Usually the gap.** See below |

> **Non-functional requirements are where AI products embarrass themselves at ARB**, because the team has been optimising accuracy and has never written down a latency target, an availability target, or what happens at peak. **[§28.5's](./28-how-the-model-works.md#285-the-context-window--the-constraint-that-is-not-the-limit-printed-on-the-box) time-to-first-token and [§13.5.1's](./13-core-modernisation-platform-strategy.md#1351-two-constraints-that-have-hardened-into-strategy) rate limits are NFRs**, and an ARB will ask for them as numbers with a basis.

**The tactical point:** **get on the agenda early with a pre-read, and treat the first appearance as a consultation rather than an approval.** An ARB that sees a design once, at approval, will find something. An ARB consulted at design stage becomes a co-author, and co-authors approve.

### The path to production, as most insurers actually run it

```mermaid
flowchart LR
    UC(["Use case<br/>approved"]) --> DC["Data<br/>classification"]
    DC --> DP["Data protection<br/>impact assessment"]
    DC --> SQ["Security<br/>questionnaire"]
    DP --> AR{"Architecture<br/>review board"}
    SQ --> AR
    AR --> TI{"Second line:<br/>tier and<br/>validation"}
    AR --> VC["Vendor contract:<br/>data use, sub-processors,<br/>exit"]
    TI --> GL{"Go-live<br/>sign-off"}
    VC --> GL
    GL --> LV(["Live"])

    classDef human fill:#1e3a5f,color:#fff
    class AR,TI,GL human
```

> **Read it for the critical path, not the boxes.** The steps run in parallel where the diagram allows and in sequence where it does not; the long poles are usually the **impact assessment** and the **vendor contract**, which is why [§40.2](#402-the-four-questions-for-week-one)'s four questions belong in week one. A team that starts the security questionnaire after the build finishes has added a quarter to its plan.

---

## 40.5 Identity, access and the boring layer that blocks launches

| Requirement | What it means | Where it bites |
|---|---|---|
| **SSO** — federated login | Your product must federate with their identity provider | Non-negotiable, and a genuine build item. **Never a login form** |
| **SCIM** — automated provisioning | Users created and *deprovisioned* automatically | **The deprovisioning half is the audit finding.** A leaver with access is a control failure |
| **Role-based access** | Roles that map to *their* org, not yours | Design roles from their org chart, not your feature list |
| **Privileged access** | Who can change thresholds, prompts, authority caps | [§27's](./27-end-to-end-agentic-claims.md#273-who--accountability-before-build) *who may change the authority cap*, implemented |
| **Audit logging, exportable** | Every access and change, in their SIEM | Export format matters. **"We have logs" is not the requirement** |

> **The insurance-specific one, and it is the [confused deputy](./29-tools-mcp-integration-layer.md#2962-the-confused-deputy--the-one-that-actually-happens-in-insurance) again:** **the agent must act under the requesting user's entitlements, not a service account's.** In an insurer with brokers, coverholders and multiple business units on one platform, that is not a refinement — **it is the difference between a working product and a data breach with your name on it.**

---

## 40.6 Residency, egress and the sovereign question

**Three separate constraints that get conflated, and they force different things:**

| Constraint | What it forbids | What it forces |
|---|---|---|
| **Data residency at rest** | Storing data outside a region | Regional storage. **Easy** |
| **Processing residency** | *Inference* outside a region | **Model choice** — frontier models are not available in every region |
| **Sovereignty** | Any foreign-operated infrastructure, sometimes any foreign legal exposure | **Sovereign cloud or on-premises.** A different product |

**The middle row is the one that surprises people**, and it is worth stating carefully: *your data can be stored in-region and still be processed elsewhere*, and a residency clause written before AI often only contemplated storage. **Read the clause, and ask which one they meant** — the answer changes the model list.

**Egress control**, and this is the one that reaches your own build ([§30.6](./30-the-pm-build-stack.md#306-the-client-site-play--and-the-governance-line-that-comes-first)): many insurers restrict outbound network access from production and from managed laptops. **This is why the prototype you planned may not run on their machine**, and why "which domains are allowed?" is a week-one question and not an IT ticket.

---

## 40.7 The boundary applied to deployment

| Activity | Model / vendor may **propose** | Only the insurer may **decide** |
|---|---|---|
| Deployment model | Offer the options and their trade-offs | **Which is approved** |
| Model version | Suggest an upgrade | **Whether it may change** — the [change trigger](./36-model-risk-management.md#364-the-model-inventory-and-why-genai-breaks-it) |
| Data residency | State where it can run | **Where it must run** |
| Identity | Provide federation | **Who has access, and who removes it** |
| Retention | Offer a period | **The period, and whether zero-retention applies** |
| Sub-processors | Name them | ⚠️ **Whether they may change without notice** |

---

## 40.8 Metrics

| Metric | Why |
|---|---|
| **Elapsed days from first contact to security sign-off** | The real number for the next plan. Track it per client |
| **Questionnaire questions answered "no" without a compensating control** | Each one is a stall |
| **Days of ARB lead time consumed vs available** | Whether you are consulting or requesting |
| **Gold-set score on the deployment-model's actual model** | §40.1's step-down, measured rather than assumed |
| Deprovisioning latency — leaver to access removed | The audit finding waiting to happen |
| **Approved egress domains vs required** | Predicts whether anything will run |

---

## 40.9 Failure modes

| # | Failure | Cost |
|---|---|---|
| 1 | **Deployment model discovered in month three** | A quarter, in front of a sponsor |
| 2 | **Product designed on frontier, deployed on open-weight** | Acceptance criteria missed at the launch gate |
| 3 | **On-premises justified on cost with no break-even** | A capital case that does not survive finance |
| 4 | **Air-gapped treated as a variant** | A product that cannot be built as scoped |
| 5 | **Residency read as storage-only** | Model list collapses after the architecture is fixed |
| 6 | **"No" answered without a compensating control** | Review stalls; nobody tells you why |
| 7 | **SOC 2 Type I offered where Type II was asked** | Looks evasive; costs credibility and weeks |
| 8 | **NFRs never written** | ARB rejection on something the team never considered a requirement |
| 9 | **Service-account entitlement** | A breach across business units |
| 10 | **SCIM deprovisioning skipped** | Leavers retain access — a straightforward audit finding |
| 11 | **Egress restrictions unknown until the demo** | Nothing runs on the day |

---

## 40.10 Consulting lens

**Five questions that size the deployment problem in one meeting:**

1. *"What deployment models are approved for AI specifically?"*
2. *"Does your residency requirement cover inference, or only storage?"*
3. *"How long did your last AI vendor take to clear security?"* — **the number that goes in the plan.**
4. *"When does the ARB sit, and what is the agenda cut-off?"*
5. *"What can this laptop reach?"* — before you promise a prototype.

### Three ranked options — a client whose security review has stalled a launch by two months

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Get the blocking items listed explicitly, then answer each with a control or a compensating control.** A stalled review is almost always **three or four specific unanswered items**, not a general reluctance — and nobody has written them down in one place | **Strongest.** Usually unblocks in days, and it costs one meeting. Requires asking a question that sounds like impatience and is not |
| **2** | **Reduce the surface.** Narrow the pilot to synthetic or anonymised data and a bounded user group, so the review that must complete is materially smaller | Ships something while the full review continues; the full review still has to happen |
| **3** | ⚠️ **Change the deployment model** — move to their tenancy — if the blocker is genuinely processing location rather than assurance | Removes the objection entirely and **costs months and capability**. Only correct when the constraint is real, so establish that first |

---

## 40.11 Defense drills

### Drill 1 — the Head of Infrastructure

> *"Everything runs on-premises here. Your architecture assumes a cloud API."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Then let's establish what on-premises costs us before we commit to it, because it isn't only infrastructure."** It restricts us to open-weight models, and our acceptance criteria were set against a frontier model — **so the first thing I want to do is re-run the gold set on the model you'd actually host.** If it clears the bar, on-premises is fine and I'll design for it. If it doesn't, we have a product decision, not an infrastructure one | **Strongest.** It accepts the constraint, converts it into a measurable test, and reframes a hosting argument as a capability one |
| **2** | **Separate the constraint from the habit.** Is it a policy, a regulatory requirement, or how things have always been done? **Each has a different answer**, and only the middle one is immovable | Often finds room; can read as challenging their authority if it leads |
| **3** | **Offer the split.** Non-sensitive workloads via API, sensitive processing on-premises, with the classification written down | Pragmatic and common. **Adds a data-classification dependency** that must be real, not aspirational |

### Drill 2 — the CISO's team, mid-questionnaire

> *"You've answered 'no' to eleven controls. We can't proceed."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Those eleven need compensating controls rather than a 'no', and that's my error in how we answered."** Walk each one: what the control protects against, and what we do instead. **Then ask which of the eleven are actually blocking versus noted** — it is usually three | **Strongest.** It takes responsibility for the form of the answer, and the follow-up question is what converts a wall into a list |
| **2** | **Offer the architecture instead of the assurance.** For isolation and residency, a diagram answers better than a checkbox — **and diagrams can be reviewed in a meeting rather than a cycle** | Very effective with technical reviewers; does not help with procurement-driven packs |
| **3** | ⚠️ **Ask what the last approved AI vendor answered.** There is a precedent, and matching it is faster than arguing the principle | Pragmatic and fast. Can sound like gaming the process — use once the relationship is established |

### Drill 3 — your own sponsor

> *"Why is a security questionnaire on the critical path? Just fill it in."*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Because it isn't a form, it's an approval with a queue, and the queue has a length we can measure."** Their last AI vendor took eleven weeks. **We can compress it — pre-read, named sub-processors, architecture diagrams up front — but we cannot skip it, and pretending otherwise just moves the slip to a worse moment** | **Strongest.** It gives a number, offers compression, and refuses the premise without being obstructive |
| **2** | **Show the path.** Questionnaire, ARB, penetration-test permission and contract clauses run **partly in parallel** — the plan should show that, and most plans show them serially | Constructive and recovers real time |
| **3** | ⚠️ **Name the alternative.** We can start on synthetic data in a bounded environment now and clear the review in parallel — **which is the only genuine way to compress this** | The actual answer in most cases. Requires the sponsor to accept a smaller first step |

---

## Exit checklist — Section 40

- [ ] I can name the four deployment models and what forces each. **(L2/L3)**
- [ ] I can explain why deployment model is a product decision, not an infrastructure one. **(L4 — the section's spine)**
- [ ] I can state why on-premises changes the model list and therefore the acceptance criteria. **(L4)**
- [ ] I can ask the four week-one questions and each follow-up. **(L3)**
- [ ] I can answer the eight AI-specific questionnaire items without preparation. **(L3/L4)**
- [ ] I can explain SOC 2 Type I vs Type II. **(L1/L2)**
- [ ] I can distinguish storage residency, processing residency and sovereignty. **(L4)**
- [ ] I can bring NFRs to an ARB as numbers with a basis. **(L3)**
- [ ] I can explain why SCIM deprovisioning is the audit finding. **(L2/L3)**
- [ ] I can answer "no" to a control with a compensating control. **(L4)**

---

## 40.12 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The four deployment models and their trade-offs | **Position** — a classification | Standard enterprise practice, arranged for insurance AI. **Time estimates are indicative, not measured** |
| 2 | Open-weight models are a measurable step down on complex reasoning | **B** | Consistently reported and **narrowing over time**. ⚠️ **Do not quote a gap figure — re-test against your own gold set**, which is the section's actual recommendation |
| 3 | SaaS is cheaper below a few million transactions a year | **⚠️ D — illustrative** | The break-even depends entirely on volume, model, region and hardware. **The instruction to put the break-even on the paper is the durable part** |
| 4 | SOC 2 Type II tests operation over a period; Type I is point-in-time design | **B** | Standard definition. Confirm the current standard's wording before quoting it in a client document |
| 5 | Security questionnaires run 150–400 questions | **Position**, from common practice | Range is indicative. The **eight AI-specific items** are the useful part |
| 6 | ARBs sit monthly with ~2-week agenda cut-off | **Position** — indicative | Varies by firm. **The instruction to ask, in week one, is what matters** |
| 7 | Storage residency and processing residency are distinct | **B**, and a legal question | ⚠️ **Not legal advice.** The distinction is real; its application is contract-specific and needs counsel |
| 8 | Deprovisioning is the common audit finding | **Position**, widely observed | Not measured here |
| 9 | The 2026 additions (tool register, trifecta check, MCP inventory, agent audit, revocation) | **Position**, derived | Each follows from controls argued in [§16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment) and [§29](./29-tools-mcp-integration-layer.md). **Which questions a given security team adds varies**; this is a pre-read checklist, not a survey of questionnaires |
| 10 | ISO/IEC 42001:2023 is the first certifiable AI management-system standard; certification of a vendor does not establish compliance of a product | **B** | Core-platform vendors have announced certifications in 2025–26. Standard text not read |

---

## 40.13 Further reading

| Where | What it adds |
|---|---|
| [Section 38](./38-reference-technology-architecture.md) | The architecture these constraints are imposed on |
| [Section 31 §31.2.2](./31-the-engagement-scoping-to-exit.md#3122-stakeholder-mapping--four-roles-and-the-one-that-stops-you) | Where the week-one questions sit in an engagement |
| [Section 13 §13.5.1](./13-core-modernisation-platform-strategy.md#1351-two-constraints-that-have-hardened-into-strategy) | Residency and compute access as strategic variables |
| [Section 13 §13.5.2](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see) | The sub-processor register the questionnaire asks for |
| [Section 29 §29.6.2](./29-tools-mcp-integration-layer.md#2962-the-confused-deputy--the-one-that-actually-happens-in-insurance) | Why entitlement must follow the user |
| [Section 36](./36-model-risk-management.md) | The other approval body, and how it differs from the ARB |
| [Section 30 §30.6](./30-the-pm-build-stack.md#306-the-client-site-play--and-the-governance-line-that-comes-first) | Egress restrictions, arriving at your own laptop |
| [Module 28 — Enterprise & Solution Architecture](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-28-enterprise-solution-architecture.md) | NFRs and enterprise architecture in depth |

---

*Nothing here is legal, security or contractual advice. Residency, sovereignty and assurance obligations differ by jurisdiction and by firm; confirm with counsel and with the client's own security function before relying on any of it.*

→ Next: **[Section 41 — The Operating Rhythm: Sustaining the Person Who Runs This](./41-operating-rhythm-and-sustainability.md)**
← Back to **[Learning Guide home](./README.md)**
