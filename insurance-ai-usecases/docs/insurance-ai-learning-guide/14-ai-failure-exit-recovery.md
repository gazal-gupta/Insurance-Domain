# Section 14 — AI Failure, Exit, Fallback & Recovery

**Domain 19 · [Master roadmap §4.17](../insurance-ai-master-roadmap.md) · Written out of numeric order — §18 says write it alongside [Section 04](./04-ai-evaluation-quality-assurance.md), because the two are the same discipline seen before and after the event**

> **The register's framing, and it is the sharpest justification for any domain in the document:** *"Every plan in this document describes how AI succeeds. None describes what happens when it does not. That omission is not a detail — **it is the question a CRO, a COO and a regulator will each ask first**, and the inability to answer it is a common reason a business case is refused."*
>
> **The T-shape stopping condition — vertical:** rated **2/5 against 5/5**. You are deep enough when you can produce and defend a [Framework 11](#1410-framework-11--the-ai-failure--recovery-plan) plan for a system you did not build.

**A terminology correction carried through, because the two senses get confused constantly:**

| Term | Meaning |
|---|---|
| **Program exit criteria** | How you know the *learning programme* is complete |
| **Initiative kill criteria** | The pre-agreed conditions under which an *AI initiative is stopped* — [§14.3](#143-kill-criteria--pre-committed-not-improvised) |

---

## 14.1 Why AI failure is structurally different

*The single most important idea in this domain, and the reason fallback deserves more attention for AI than for conventional automation.*

> ### Human errors are random, varied and self-limiting.
> ### AI errors are correlated, systematic and unbounded.

An underwriter having a bad day misprices a handful of risks, differently each time, and a colleague notices. **A model with a subtly wrong prompt misprices *every* risk it touches, *identically*, until someone detects it.** The same property that makes AI valuable — consistency at scale — is exactly what makes its failures scale too.

```mermaid
flowchart LR
    subgraph H["HUMAN ERROR"]
        H1["Random"] --- H2["Varied"] --- H3["Self-limiting<br/><i>a colleague notices</i>"]
    end
    subgraph A["AI ERROR"]
        A1["<b>Correlated</b>"] --- A2["<b>Systematic</b>"] --- A3["<b>Unbounded</b><br/><i>runs until detected</i>"]
    end
    H --> C["The design consequence"]
    A --> C
    C --> D["<b>TIME-TO-DETECTION</b><br/>is the metric to<br/>design against —<br/>not accuracy"]

    style A1 fill:#7c2d12,color:#fff
    style A2 fill:#7c2d12,color:#fff
    style A3 fill:#7f1d1d,color:#fff
    style D fill:#1e3a5f,color:#fff,stroke-width:3px
```

**Four consequences that should shape every design:**

1. **Silent systematic failure is the dominant risk, not loud failure.** Loud failures get fixed within hours. **A model quietly extracting the wrong field on 3% of submissions can run for a year.**
2. **Detection matters more than prevention.** You cannot prevent all failure; you *can* decide how long it runs before you notice. **Time-to-detection is the metric to design against.**
3. **The blast radius is the whole population**, not one transaction — which is why [Section 02's](./02-ai-product-strategy.md#23-the-allocation-model) allocation model scores blast radius and reversibility as first-class dimensions.
4. **Remediation cost scales with undetected duration**, and it is *superlinear* once redress, interest, complaints handling and regulatory attention are included.

---

## 14.2 The failure taxonomy — eleven levels, each with a different fallback

*Failure is not one event. Teaching it as one is why fallback plans are usually inadequate.*

| # | Level | Example | Fallback that applies |
|---|---|---|---|
| 1 | **Request** | Timeout, malformed output, refusal | Retry with backoff · schema validation · repair prompt |
| 2 | **Transaction** | One submission extracted wrongly | Confidence threshold → human review queue |
| 3 | **User / session** | The user cannot complete their work | **Manual path always reachable; never a dead end** |
| 4 | **Model** | Drift, degradation, silent provider update | Version pinning · continuous eval · rollback to last-good |
| 5 | **Component** | Vector index corrupt, retrieval returning nothing | Health checks · degrade to no-retrieval **with a warning**, never to silent no-citation |
| 6 | **System** | The workbench is down | Deterministic/legacy path · documented manual procedure |
| 7 | **Provider** | Outage, rate limit, deprecation, price or T&C change | Model gateway · multi-provider failover · cached responses |
| 8 | **Product** | It works but nobody uses it | Adoption diagnosis ([Section 03](./03-trust-adoption-fear-barrier.md)) → pivot or kill |
| 9 | **Program** | Pilots never scale | Turnaround ([§14.8.1](#1481-program-level-turnaround)) |
| 10 | **Strategic** | The vendor is acquired; regulation changes; the bet was wrong | Exit plan · reversibility · un-adoption |
| 11 | **Reputational / regulatory** | An incident becomes public or supervised | Crisis response · redress · remediation programme |

> **The teaching point: most "AI resilience" conversations only address levels 1–2. Levels 8–11 are where the money and the careers are lost.**

**Use the taxonomy diagnostically.** Ask a team to describe their fallback plan, then map what they say onto the eleven levels. The gap is almost always the same shape — thorough at 1–2, absent from 8 upward — and showing them that gap is a two-minute demonstration of why they need this work.

---

## 14.3 Kill criteria — pre-committed, not improvised

*Judgement in flight is unreliable, because sunk cost, sponsor ego and career exposure all push one way. **The only reliable moment to define failure is before you start.***

**Define at initiation, in writing:**

| Element | Example |
|---|---|
| **Value tripwires** | *"If human override exceeds 40% after eight weeks of live use, we stop"* |
| **Time and budget boxes** | With a **hard** review, not a soft one |
| **Technical floors** | The gold-set threshold below which it does not ship — **agreed before the number is known** |
| **Adoption floors** | Usage below which value cannot be realised regardless of quality |
| **The named decision-maker** | Who has authority to kill — **and who explicitly does not** |
| **The review cadence** | And what evidence is presented at it |

**The four verdicts** — force a choice among all four, never just continue/stop ([Section 02 §2.4](./02-ai-product-strategy.md#24-the-kill-list-as-a-deliverable)): **persevere · pivot · pause · kill.**

**Five pathologies, named so they can be countered:** escalation of commitment · the zombie project · success theatre · **pilot purgatory as a decision** (refusing to kill *or* scale is itself a choice, and the most expensive one) · the unfalsifiable business case.

> **A consultant who writes the kill criteria into the plan is trusted more, not less.** It is the clearest possible signal that you are not selling hours.

---

## 14.4 Fallback architecture — designed, not improvised

### The degradation ladder

**Every AI-touched process should have an explicit, tested path down:**

```mermaid
flowchart TB
    A["<b>FULL AI PATH</b>"] -->|"confidence below threshold,<br/>or component unhealthy"| B["<b>AI + MANDATORY HUMAN REVIEW</b>"]
    B -->|"model or provider unavailable"| C["<b>DETERMINISTIC RULES /<br/>LEGACY ENGINE</b>"]
    C -->|"system unavailable"| D["<b>DOCUMENTED MANUAL PROCEDURE</b>"]
    D -->|"capacity exhausted"| E["<b>EXPLICIT SERVICE SUSPENSION<br/>+ COMMS</b>"]

    style A fill:#14532d,color:#fff
    style C fill:#1e3a5f,color:#fff
    style E fill:#7f1d1d,color:#fff
```

### The five design rules

1. **Every rung must be tested, not assumed.** An untested fallback is a hope.
2. **Degrade loudly, never silently.** A system that quietly stops citing sources is more dangerous than one that stops working.
3. **Never degrade into a dead end** — the user must always have a path to complete the work.
4. **Keep the deterministic path alive.** The rules engine the AI replaced is your fallback; **decommissioning it converts a degradation into an outage.**
5. **Fail closed on consequential actions, fail open on advisory ones.** A pricing engine that cannot verify itself must stop; a summarisation aid can degrade to "unavailable."

**Rule 2 is the one that gets violated by accident.** A retrieval component failing silently means the model answers *without* its evidence — fluently, confidently and ungrounded. **That is worse than an outage**, because an outage is visible and a confident ungrounded answer is not. Design the warning first.

**Mechanisms:** circuit breakers · feature flags and kill switches **per use case, not global** · confidence thresholds and routing · human review queues **with real capacity** · multi-provider failover via the model gateway · cached and **stale-but-labelled** responses · queueing and backpressure · rate-limit handling · timeout budgets · **schema validation on every model output**.

**Why kill switches must be per use case:** a global switch is never pulled, because pulling it is too expensive. A switch nobody will use is not a control.

---

## 14.5 The capacity atrophy trap

*The insurance-specific failure mode, and the one **no business case in the register — or any the author has seen — funds.***

> ### You cannot fall back to humans you have made redundant, or to skills that have decayed.

If AI handles 80% of submissions and the team is cut accordingly, then the day the AI fails **you have 100% of the work and 20% of the capacity.** The fallback exists on paper and not in the building. Worse, it degrades quietly through four mechanisms:

| Mechanism | What decays |
|---|---|
| **Headcount atrophy** | The capacity is gone and cannot be rehired at short notice |
| **Skill atrophy** | Underwriters who only *review* AI output for two years lose the ability to *originate* the judgement |
| **Knowledge atrophy** | The manual procedure is undocumented, because everyone knew it |
| **Automation bias compounding** | Reviewers who have never seen the system be wrong stop genuinely reviewing ([Section 03](./03-trust-adoption-fear-barrier.md#33-trust-engineering)) |

**The answer, and all five parts are needed:**

1. **Fallback capacity is a funded line item**, not an assumption — and it belongs on the **cost side of the business case** ([Section 10 §10.2](./10-ai-economics-value-realisation.md#102-the-cost-side-in-full)), where no other calculator puts it
2. **Deliberate practice** — route a sample to full manual handling to keep skills live. **Treat it as a training cost, not waste**
3. **Documented procedures kept current** and periodically exercised
4. **Retain judgement on the hardest segment** rather than automating top-down
5. **Phase capacity reduction behind demonstrated *resilience*, not demonstrated *accuracy*** — two different thresholds, routinely confused

> **The line that lands with a COO:** *"Your AI business case assumes the AI works. Your operating model should assume it sometimes doesn't. Right now those are the same document, and that is the problem."*

---

## 14.6 Recovery mode — the incident lifecycle

**Detect → Triage → Contain → Remediate → Recover → Learn.**

| Stage | Content |
|---|---|
| **Detect** | Monitoring and alerting thresholds · drift signals · **override-rate spikes as an early warning** · complaint and escalation patterns · the deliberately hard question: *what would this look like if it were failing right now?* |
| **Triage** | Severity classification · **is it wrong, or just degraded?** · scope: how many transactions, over what period · **is it still running?** |
| **Contain** | Kill switch · feature flag off · route to a fallback rung · **stop the bleeding before diagnosing** |
| **Remediate** | Roll back model/prompt/index version · fix forward **only when the fix is verifiable** · re-run the gold set before restoring |
| **Recover** | Backlog reprocessing · queue drain · **decisions already made** ([§14.7](#147-remediation-and-redress--the-forgotten-cost)) · restore service in stages |
| **Learn** | Blameless post-mortem · root cause · **add the failure to the gold set as a permanent regression test** · re-baseline · update the risk register |

> **The discipline that separates good from adequate: every incident produces a new gold-set case.** *A failure that cannot recur is worth what it cost; a failure that can recur was wasted.*

**"Stop the bleeding before diagnosing" is the instruction most often violated**, because engineers want to understand before acting. With a correlated, systematic failure, every minute of diagnosis is more affected transactions. **Contain first, diagnose from the logs.**

### 14.6.1 Severity, communication, and the RCA

*The lifecycle above says what to do. This says how hard to run and who to tell — the two questions actually argued at 2am.*

**Severity, classified by consequence rather than by cause.** The insurance-specific move is that **an AI incident's severity is set by what left the building**, not by how broken the system is:

| Sev | Definition | Response | Insurance instance |
|---|---|---|---|
| **1** | **Wrong output reached a customer or a third party**, or money moved incorrectly | Immediate containment; named executive informed within the hour; regulatory notification assessed **that day** | A decline letter sent on a wrong coverage reading; a payment at the wrong figure |
| **2** | Wrong output reached an internal decision-maker and **may have been acted on** | Contain; quantify scope; reprocess | Underwriters quoted off a mis-extracted schedule for a week |
| **3** | Degraded quality, contained by human review | Fix in hours; no external notification | Extraction accuracy fell; reviewers caught it |
| **4** | Availability or latency only, no wrong output | Standard operational response | Rate limits hit at peak ([§14.2](#142-the-failure-taxonomy--eleven-levels-each-with-a-different-fallback), level 7) |

> **The line between Sev 2 and Sev 1 is [rung 5](./22-agentic-ai-product-management.md#the-reversibility-ladder-for-agent-actions) — did it leave the building?** That is the same boundary the whole guide runs on, arriving as an incident-classification rule. **Write these four rows before you need them**, because at 2am the argument is always about whether it is "really" a Sev 1, and the answer should already be on paper.

**Communication — three audiences, three clocks:**

| Audience | Needs | When |
|---|---|---|
| **The accountable executive** | Scope, containment status, whether it is still running | **Sev 1: within the hour.** Not when you understand it — when you know it is happening |
| **Affected operational teams** | What to stop trusting, and what to do instead | Immediately, and **before** they discover it themselves |
| **Compliance / regulator** | Whether a notification obligation is engaged | Assessed on day one. **The assessment is recorded even when the answer is no** |

**The single most common communication failure is waiting for diagnosis before telling anyone.** The executive does not need the root cause; they need to know it is contained and how far it reached. **"We don't know why yet" is an acceptable sentence. Silence is not.**

**The RCA, and the two questions that make it worth writing.** A root-cause analysis that ends at *"the model was wrong"* has found the symptom. Push to:

1. **Why did the control not catch it?** There was a guardrail, a threshold, a review step — **or there was supposed to be.** The interesting finding is nearly always in the control layer, not the model.
2. **How long was it running before we knew?** Time-to-detection is the number that predicts the next incident's cost, and it is the one metric an RCA should never omit.

> **Every RCA closes with a gold-set case and a control change.** A root cause with no change attached is a description, and it will be read again after the recurrence.

---

## 14.7 Remediation and redress — the forgotten cost

*The tail risk that turns an incident into a balance-sheet event, and the part nobody models.*

When an AI has been wrong for a period, **the wrong decisions have already reached customers.** In insurance that means:

| Detriment | The consequence |
|---|---|
| **Wrongly declined submissions** | Lost business, and potentially unfair-treatment exposure |
| **Wrongly priced policies** | Refunds, re-rating, and a reserving question |
| **Wrongly denied or underpaid claims** | Redress, interest, complaints, ombudsman referrals |
| **Wrongly flagged fraud** | Customer harm — and **discrimination exposure if the error is patterned** |
| **Wrong breach allegations against a coverholder** | Commercial relationship damage that no refund repairs |
| **Wrong regulatory returns** | Reporting failures compounding the original error |

**The work this triggers:** identifying every affected case — **which requires the audit trail to have existed *in advance*** · quantifying detriment · a redress methodology · customer and regulator notification · complaints capacity · provisioning · and a public explanation.

### The systemic scenario to teach

**Because AI errors are correlated ([§14.1](#141-why-ai-failure-is-structurally-different)), insurance has a plausible path to a mass-redress event** — one model, one wrong assumption, applied uniformly across a book for months.

That is a **materially different risk shape** from the same error made by a hundred humans, and it is the **single strongest argument for the audit trail, the citation guardrail and the human gate being design requirements rather than nice-to-haves.**

> **Use this argument when governance features are being cut for schedule.** It is the one that reaches a CRO, because it converts a feature request into a balance-sheet exposure.

### 14.7.1 The litigation exhibit: what a plaintiff measures

*Currency: 2 Oct 2026. Grade **B**. ⚠️ **Everything here is either a procedural fact or an allegation in civil litigation. None of it is a finding of liability, and this is not legal advice.** Dockets move — check them.*

The **UnitedHealth nH Predict** class action is the clearest public view of an AI claims system from the other side of the table. The **procedural facts**: filed 14 November 2023 against UnitedHealth Group, UnitedHealthcare and naviHealth, alleging an AI tool was used to deny post-acute care to Medicare Advantage patients; in discovery; in **March 2026** a magistrate judge ordered the defendants to disclose **how nH Predict was built, whether it was designed to replace doctors, who sat on its internal AI review board, and what cost savings drove the naviHealth acquisition**; moving towards class certification over the summer; trial readiness set for **February 2028**. A separate case against **Cigna** concerns a system called PxDx, alleged to let doctors deny claims in batches.

**What the plaintiffs measure is not model accuracy.** The central statistics in the pleadings are **alleged**: that more than **90%** of the AI-linked denials were **reversed on appeal**, that only about **0.2%** of affected enrollees appealed at all, and, in the Cigna complaint, roughly an **80%** reversal rate. Both are computed from data the insurer already holds.

| What the case shows | Why it matters to a product team |
|---|---|
| **Reversal-on-appeal is a metric you can compute today** | Compute it for your AI-assisted decisions against the human-only baseline **before anyone else does.** A materially higher reversal rate is the signal, whatever your offline accuracy says |
| **A tiny appeal rate is not reassurance** | If ~0.2% appeal, the appealed cases are a **small, self-selected slice** of the errors — the same selection effect as [§42.4](./42-the-data-flywheel.md#424-the-bias-that-decides-what-a-flywheel-may-be-used-for). *Few complaints* does not mean *few errors*; **fund the random audit sample** |
| **Discovery asks questions your documentation set already answers — or doesn't** | See the table below |
| **The business case is discoverable** | A case that counts *denials* as the benefit reads very differently in front of a judge than one that counts cycle time and leakage. *(An observation, not advice — take it to counsel.)* This is [§10's](./10-ai-economics-value-realisation.md#101-the-benefit-side--beyond-the-four-corrections) attribution discipline with a second audience |

**The four things the court ordered disclosed, and where each lives in this guide.**

| The court's question | The document that answers it | Section |
|---|---|---|
| *How was it built?* | Development record, data sheet, model card | [§18.2](./18-ai-product-process-documentation.md#182-the-documentation-set) |
| *Was it designed to replace clinicians?* | The **boundary specification** and **review standard** — what it proposes vs what a named person decides | [§27.2.3](./27-end-to-end-agentic-claims.md#2723-the-boundary-specification), [§3.2](./03-trust-adoption-fear-barrier.md#32-the-accountability-architecture) |
| *Who sat on the AI review board?* | The governance record: decision rights, named accountable executives, minutes | [§36](./36-model-risk-management.md) |
| *What savings drove the decision?* | The business case as approved | [§10](./10-ai-economics-value-realisation.md) |

> **The practical exercise: build the discovery file now, while it is cheap.** For each AI system in production, can you hand over within a week: its build record, its boundary and review standard, the minutes of whoever approved it, and the case that justified it? **If a court would have to order you to produce them, you do not yet have a documentation set — you have a reconstruction project.** [§45's](./45-the-end-to-end-build-pipeline.md) point that evidence should be a by-product of the build, not retrofitted, is the same argument with a deadline.

[§21.4.1](./21-life-health-economics.md#2141-us-health-the-2026-rules-on-ai-in-coverage-decisions) takes the health-insurance consequences; [§19.3](./19-regulatory-requirements-by-region.md#us--what-moved-in-2026) the state laws now codifying the boundary.

---

## 14.8 Operational resilience, third-party risk and regulatory exit

Important business services and **impact tolerances** · mapping AI into critical business services · **model providers as critical third parties** · concentration risk · **substitutability — can you actually switch, and have you proved it?** · regulator-expected exit plans for material outsourcing · contractual rights (notice of model change, audit, data return, continuity of service) · BCP and DR for AI components · **severe-but-plausible scenario testing**.

> **The question a supervisor will ask, and most insurers cannot answer:**
> ### *"If your model provider withdrew this service in thirty days, what would happen to this business process?"*

**This question is [offer ⑥](./12-consulting-gtm-executive-craft.md#123-the-offer-ladder)**, and its commercial strength is that it requires no belief in any AI thesis. Operational-resilience obligations mean somebody has to answer it eventually.

### 14.8.1 Program-level turnaround

Diagnosing *why* an AI program stalled — capability, data, adoption, sponsorship, governance, or **value that was never real** · the four causes of pilot purgatory ([Section 09](./09-ai-transformation.md)) · restart vs. recover vs. terminate · **salvaging value from a failed program** (data assets, evaluation sets, reusable components, genuine learning) · communicating failure upward without either minimising or catastrophising · **protecting the credibility of the *next* initiative, which is usually the real casualty.**

---

## 14.9 Testing your failure paths

> **A fallback that has never been exercised is a belief, not a control.**

Failure injection and chaos testing for AI components · provider-outage drills · **tabletop exercises with the business, not just IT** · red-team exercises on the model itself · **testing the human fallback at realistic volume** · rehearsing the kill switch · verifying rollback actually restores prior behaviour · periodically running the manual procedure end to end.

**The two most-skipped tests, and both are cheap:**

- **The human fallback at realistic volume.** A review queue that works at 5 cases/day collapses at 400. Test the volume, not the mechanism.
- **Rollback actually restoring prior behaviour.** Rolling back a prompt while the retrieval index moved forward does not restore the prior system. **Version the whole stack together, and prove it.**

---

## 14.10 Framework 11 — the AI Failure & Recovery Plan

**A one-page artifact attached to every AI product canvas**, and a strong standalone offer because almost nobody has one.

| § | Section | Content |
|---|---|---|
| 1 | **Failure modes** | What can go wrong, at which of the eleven levels |
| 2 | **Detection** | How we would know — **and how long it would take** |
| 3 | **Blast radius** | Who is affected, how visibly, how reversibly |
| 4 | **Degradation ladder** | The tested path down, rung by rung |
| 5 | **Fallback capacity** | Who does the work — and **is that capacity funded and current?** |
| 6 | **Kill switch** | What turns it off, who may pull it, how fast |
| 7 | **Rollback** | To what version, verified how |
| 8 | **Remediation** | How affected decisions are found and fixed |
| 9 | **Notification** | Customers, regulators, partners — thresholds and owners |
| 10 | **Kill criteria** | The pre-agreed conditions for stopping altogether |
| 11 | **Exit plan** | Provider substitutability and un-adoption path |
| 12 | **Test schedule** | **When each of the above was last exercised** |

**Section 12 is the one that makes it real.** A plan with every section filled and no test dates is a document. A plan with dates is a control.

---

## 14.11 The boundary applied to failure

| Activity | Model may **propose** | Only code / humans may **decide** |
|---|---|---|
| Detection | Cluster anomalies; summarise patterns | **Thresholds and alerting** — deterministic |
| Triage | Draft the incident summary | Severity, and whether it is still running |
| Containment | — | **The kill switch. Always human, always fast** |
| Root cause | Propose hypotheses — a genuinely good use | The finding |
| Remediation scope | Help identify affected cases from logs | **The affected-case list** — deterministic from the audit trail |
| Notification | Draft the notice | **Whether, when and to whom** |
| Kill decision | Assemble the evidence against the tripwires | **The kill** |

> **The rule with the sharpest teeth in this guide:** a model must **never** be the mechanism that decides a model is healthy. Health signals must come from deterministic telemetry and from humans. **A system that self-certifies is a system with no detection at all** — and it will pass its own check on the day it fails.

---

## 14.12 Metrics

| Metric | Reads | Warning |
|---|---|---|
| **Time-to-detection** | **The meta-signal.** If unmeasured, you are not running Day 2 — you are hoping | Not measured |
| **Mean time to containment** | Whether the kill switch is usable | Longer than detection |
| **Fallback exercise recency** | Whether the ladder is a control or a belief | Any rung untested in 6 months |
| **Rollback success rate** | Whether rollback restores prior behaviour | Untested |
| **Override-rate spike frequency** | Early warning | Spikes not investigated |
| **Incidents converted to gold-set cases** | The learning loop | Below 100% |
| **Fallback capacity funded** | Binary | Not on the cost side |
| **Provider substitutability proven** | Binary | Intended but never tested |

---

## 14.13 Failure modes (of failure management itself)

| # | Failure | Cost |
|---|---|---|
| 1 | **Fallback plan covers levels 1–2 only** | Levels 8–11 are where money and careers are lost |
| 2 | **Untested ladder** | A belief presented as a control |
| 3 | **Silent degradation** | Confident ungrounded answers — worse than an outage |
| 4 | **Deterministic path decommissioned** | A degradation becomes an outage |
| 5 | **Global kill switch only** | Never pulled, because too expensive |
| 6 | **Fallback capacity unfunded** | 100% of the work, 20% of the capacity |
| 7 | **No audit trail before the incident** | Affected cases cannot be identified — remediation becomes unbounded |
| 8 | **Kill criteria improvised** | Escalation of commitment, zombies, success theatre |
| 9 | **Diagnosing before containing** | Every minute is more affected transactions |
| 10 | **Incidents not folded into the gold set** | The same failure twice |
| 11 | **Blame culture** | Failure hidden — and hidden failure is the expensive kind |

---

## 14.14 Consulting lens

**[Offer ⑥ — AI Resilience & Exit Review](./12-consulting-gtm-executive-craft.md#123-the-offer-ladder), 2–3 weeks, CRO/COO.**

**The pitch, in one question:**

> *"If your model provider withdrew this service in thirty days, what would happen to this business process? Most firms can't answer that, and operational-resilience obligations mean somebody has to eventually. Three weeks, and you'll have the answer in writing — including which of your fallbacks have actually been tested and which are assumptions."*

**The diagnostic questions:**

1. *"What's your time-to-detection, and how do you know?"*
2. *"When was the fallback last exercised?"*
3. *"Is fallback capacity on the cost side of the business case?"*
4. *"If it had been wrong for three months, could you identify every affected case?"*
5. *"Who can pull the kill switch, and how fast?"*

**Question 4 is the one that changes the conversation**, because it converts an abstract resilience discussion into a concrete audit-trail requirement with a redress number attached.

### Three ranked options — a client with AI in production and no failure plan

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Framework 11 for the highest-blast-radius system**, with the test schedule populated | Highest value, smallest scope; creates the template |
| **2** | **Measure time-to-detection first.** Inject a known fault in a controlled window and see how long it takes | Cheap, fast, uncomfortable, and the most persuasive artifact you can produce |
| **3** | **Fund and document the fallback capacity** — the line no business case carries | Least glamorous; the one a COO will thank you for |

---

## 14.15 Defense drills

### Drill 1 — the CRO

> *"What happens when this is wrong, how long before we know, and who is affected in the meantime?"*

**A strong answer leads with time-to-detection, not accuracy.**

| | Response | Trade-off |
|---|---|---|
| **1** | **Answer in the register's order.** Why AI failure is structurally different → time-to-detection with the number and the signal → the degradation ladder → **remediation of decisions already made** → the notification threshold | The answer a CRO is actually asking for; almost nobody gives it |
| **2** | **Show the taxonomy gap.** Map current fallbacks onto the eleven levels and show the shape — thorough at 1–2, absent from 8 up | Diagnostic rather than reassuring; earns the follow-on work |
| **3** | **Concede and scope.** *"We can't answer question two today. That's the first thing I'd fix, and here's how."* | Honest; costs the meeting, wins the engagement |

### Drill 2 — the COO

> *"We're cutting 20 FTE on the back of this. You're saying we shouldn't?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Cut them behind demonstrated *resilience*, not demonstrated *accuracy*."** Different thresholds. Accuracy says it works; resilience says you survive it not working. Phase the reduction against tested fallback, and fund a retained core for deliberate practice | Strongest; does not oppose the saving, sequences it |
| **2** | **Price the exposure.** What does one week of the AI being unavailable cost at 20% capacity? Compare to the retained cost | Converts judgement into arithmetic |
| **3** | **Retain judgement on the hardest segment.** Automate top-down and the humans lose origination skill; automate bottom-up and they keep it | Preserves both the saving and the capability |

### Drill 3 — the board, after an incident

> *"How did this run for four months without anyone noticing?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Because we measured accuracy and not detection."** Silent systematic failure is the dominant AI risk; the control is time-to-detection, and we did not have one. Here is the instrumentation, the drill schedule, and this failure as a permanent gold-set case | Honest, structural, and points at a fix rather than a person |
| **2** | **Show the remediation plan first** if customers are affected — affected cases, detriment, redress method, notification | Correct ordering when there is customer harm; the "why" follows |
| **3** | **Name the design decision that caused it.** Usually a component that degraded silently | Specific and credible; risks sounding like blame unless framed as design |

---

## Exit checklist — Section 14

- [ ] I can explain why AI failure is correlated, systematic and unbounded. **(L1/L2)**
- [ ] I can map a fallback plan onto the eleven levels and show the gap. **(L3)**
- [ ] I can write kill criteria at initiation, including a named decision-maker. **(L3/L4)**
- [ ] I can design a degradation ladder and apply all five rules. **(L3/L4)**
- [ ] I can explain the capacity atrophy trap and put fallback capacity on the cost side. **(L4)**
- [ ] I can run detect → triage → contain → remediate → recover → learn, containing first. **(L3/L4)**
- [ ] I can scope a remediation and say why the audit trail had to exist in advance. **(L4)**
- [ ] I can answer the thirty-day provider-withdrawal question. **(L4)**
- [ ] **I can produce and defend a Framework 11 plan for a system I did not build. (L4 — the stopping condition)**

---

## 14.16 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | AI errors correlated, systematic and unbounded vs. human errors random and self-limiting | **Position**, structurally argued | The register's central claim here; argue it, do not cite it as a finding |
| 2 | The eleven-level taxonomy | **Position** — the register's | A teaching structure, not a standard |
| 3 | Capacity atrophy and unfunded fallback | **Position** | The strongest line in the section and the least evidenced. Say so |
| 4 | Mass-redress as a plausible insurance scenario | **Position**, structurally supported | Follows from correlated error; **no precedent cited — do not imply one** |
| 5 | Operational-resilience expectations, impact tolerances, exit plans for material outsourcing | B — regulatory framing | **Jurisdiction-specific. Verify current requirements before client use** |
| 6 | Provider concentration threatening correlated losses | **✅ Verified** | arXiv:2607.11999, per the program's [verification record](../insurance-ai-product-strategy-program/sources.md) |
| 7 | Guardrails that report `not_run` rather than a pass; evidence preserved when a check cannot run | **✅ Verified — repo** | This repository's CI output |
| +1 | UnitedHealth nH Predict class action: filed 14 Nov 2023; in discovery; Mar 2026 order to disclose build, design intent, AI review board, cost-savings drivers; trial-ready Feb 2028 | **B** | Court reporting and law-firm trackers (Business & Human Rights Resource Centre, others). **Dockets not read**; procedural status as reported |
| +2 | Alleged >90% appeal reversal and ~0.2% appeal rate (nH Predict); ~80% reversal and batch denials (Cigna PxDx) | **B — as ALLEGATIONS only** | Complaints as reported. **Not findings; not tested in court** |
| +3 | "A tiny appeal rate is not reassurance"; "the business case is discoverable" | **D — argued reading** | Follows from selection effects ([§42.4](./42-the-data-flywheel.md#424-the-bias-that-decides-what-a-flywheel-may-be-used-for)); **the second is an observation, not legal advice** |

---

## 14.17 Further reading

| Where | What it adds |
|---|---|
| [Master roadmap §4.17](../insurance-ai-master-roadmap.md) | The register entry this expands, including §4.17.12 — the career plan's own fallback |
| [Framework 11](../insurance-ai-product-strategy-program/frameworks.md) | The runnable one-page plan |
| [Section 04 — Evaluation](./04-ai-evaluation-quality-assurance.md) | The same discipline before the event |
| [Section 03 — Trust & the Fear Barrier](./03-trust-adoption-fear-barrier.md) | Safe-to-fail design; blameless review |
| [Section 10 §10.2](./10-ai-economics-value-realisation.md#102-the-cost-side-in-full) | Fallback capacity as a funded cost line |
| [Appendix G — Failure Case Library](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/appendix-g-failure-case-library.md) | Real AI disasters, root causes, controls |
| [Module 27 — Risk, Compliance & Deployment Governance](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-27-risk-compliance-deployment-governance.md) | Pre-deployment hard gates |

---

*Regulatory expectations on operational resilience, outsourcing and exit planning are jurisdiction-specific and change. Nothing here is legal, regulatory or actuarial advice.*

→ Next: **[Section 15 — Lead Strategist Craft](./15-lead-strategist-craft.md)**
← Back to **[Learning Guide home](./README.md)**
