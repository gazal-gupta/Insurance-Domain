# Section 30 — Building It Yourself: The PM's Build Stack

**The craft layer · Thirtieth in the [build order](./README.md#build-order) · You direct; you do not type**

> **You should have built one. You should not have hand-written it.** The judgement this section exists to buy — why tool calls fail, why context leaks, why a demo lies — arrives only from shipping something. But the typing is no longer the price of entry: you write the brief, an agentic tool writes the implementation, and you review, interrogate and break what comes back.
>
> **The T-shape stopping condition:** deep enough when you can **take a blank folder to a working demo on a client's own documents inside a day**, and say honestly what that demo does and does not prove. Too deep when you are optimising the code rather than the specification.

**The measured gap this closes.** Against the twenty-nine sections before it:

| Term | Files, before this section |
|---|---:|
| `Claude Code` · `Cursor` · `n8n` | **0** |
| `vibe cod` · agentic IDE | **0** |
| demo-to-production · the "last 20%" | **0** |
| [Section 20](./20-tooling-and-the-steps-that-run-it.md) covers | the **product's** stack — eval harness, trace store, gateway |
| Nothing covers | the **PM's own** stack |

Those are different estates. §20 answers *"what does the product run on?"* This answers *"what do **you** build with, on a Tuesday, in front of a client?"*

---

## Visual overview — four tool shapes, and the question that picks one

```mermaid
flowchart TB
    Q{"<b>What are you making?</b>"}

    Q -->|"changing a real<br/>codebase that exists"| A["<b>TERMINAL AGENT</b><br/>reads the repo, edits files,<br/>runs commands<br/><i>Claude Code</i>"]
    Q -->|"a new app or<br/>prototype, locally"| B["<b>AGENTIC IDE</b><br/>plans and executes<br/>multi-file changes<br/><i>Cursor · Antigravity</i>"]
    Q -->|"a demo link,<br/>today, no setup"| C["<b>BROWSER BUILDER</b><br/>describe → deployed URL<br/><i>Replit</i>"]
    Q -->|"connecting systems<br/>on a schedule"| D["<b>WORKFLOW AUTOMATION</b><br/>wire the boxes<br/><i>n8n</i>"]

    D -.->|"<b>and ask first:</b>"| E["<b>Does this need a model<br/>at all?</b><br/>Half of every 'we need an agent'<br/>request is a workflow<br/>with a schedule"]

    style Q fill:#1e3a5f,color:#fff,stroke-width:2px
    style A fill:#14532d,color:#fff
    style E fill:#78350f,color:#fff,stroke-width:3px
```

> **The fourth branch is the one that pays.** [Section 22's agent-or-not test](./22-agentic-ai-product-management.md#222-the-agent-or-not-decision) applies to your own builds first. **If you can draw it as a flowchart with no branch that requires judgement, it is a workflow** — and building it as a workflow makes it cheaper, faster, auditable and immune to [everything in Section 28](./28-how-the-model-works.md).

---

## 30.1 What actually changed, and why it belongs in this guide

The claim is not that PMs are now engineers. It is narrower and more useful:

> **The bottleneck moved from typing to specification — and specification was always the job.**

Everything [Section 06](./06-ai-product-management.md#63-probabilistic-acceptance-criteria) teaches about writing a requirement that cannot be misread now has a **ninety-second feedback loop** instead of a sprint-long one. Write an ambiguous brief and you see the ambiguity immediately, in the shape of something wrong being built. That is the fastest specification training available anywhere.

**And there is a second-order benefit that is specific to this guide's subject.** When you direct an agentic coding tool, you are:

| Doing this | Which is exactly |
|---|---|
| Writing a brief the agent cannot misread | [Probabilistic acceptance criteria](./06-ai-product-management.md#63-probabilistic-acceptance-criteria) |
| Approving or refusing each action it proposes | [Authority scoping](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works) |
| Setting which commands need asking about | **Designing permission tiers** — [§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works) from the inside |
| Watching it loop on a wrong assumption | [Trajectory economics](./22-agentic-ai-product-management.md#224-trajectory-economics--where-escalating-cost-actually-comes-from), billed to you |
| Losing quality as the session grows long | [Context degradation](./28-how-the-model-works.md#285-the-context-window--the-constraint-that-is-not-the-limit-printed-on-the-box), felt rather than read |

> **You are the product manager of an agentic product and simultaneously its user.** No amount of reading substitutes for having been on both sides of an approval prompt at 6pm with a deadline — which is when you discover exactly how a rubber stamp forms, and why [§27's](./27-end-to-end-agentic-claims.md#277-day-2--what-running-it-actually-looks-like) override-rate-with-review-duration metric exists.

---

## 30.2 The four shapes, and when each is right

| Shape | Use it when | Avoid it when | The insurance job it fits |
|---|---|---|---|
| **Terminal agent** — reads a project, edits files, runs commands | There is **an existing codebase**, or the work spans many files and needs running and testing | You want a hosted URL for a stakeholder in an hour | Extending an existing extraction pipeline; adding an evaluation harness |
| **Agentic IDE** — plan-and-execute inside an editor | Building something new locally where you want to **watch the diff** | The audience is non-technical and needs a link | A working bordereau checker you will iterate on for a week |
| **Browser builder** — describe it, get a deployed URL | **A demo is due and your laptop is locked down.** Nothing to install, hosting included | The thing must touch internal systems or real data | The stakeholder demo on a synthetic submission set |
| **Workflow automation** — wire the boxes | The logic is **deterministic**, scheduled, and connects systems | Genuine judgement is required at a branch | Bordereau arrives → validate → route exceptions → post to a channel |

**The corporate-laptop reality is worth naming.** In most insurers you cannot install a terminal agent on a managed device inside a day. **That single constraint decides the tool more often than any technical property does** — which is why the browser builder earns its place, and why the first question on a client site is *"what am I actually allowed to run?"* rather than *"what is best?"*

---

## 30.3 The brief an agent cannot misread — the instrument

This is the section's core artifact, and it is a PRD with the fat removed.

| Field | Why |
|---|---|
| **What it does, in one sentence** | If you cannot write this, the build will wander |
| **Inputs** — with a real example | An abstract description of a bordereau produces an imagined bordereau |
| **Outputs** — with a real example | The single highest-yield field. **Show the exact shape you want back** |
| **Rules that must always hold** | These become code. State them as invariants, not preferences |
| **Explicitly out of scope** | The field everyone omits and everyone needs. Agents are eager |
| **What "working" looks like** | The check you will run. If you cannot name it, you cannot review the result |
| **Constraints** | Language, libraries, no network calls, no new dependencies |

### 30.3.1 A worked brief — the bordereau exception checker

> **What it does.** Reads a delegated-authority bordereau (CSV), checks each row against the binder's terms, and outputs the rows that breach them, with the reason.
>
> **Input.** A CSV with columns: `policy_ref, inception, expiry, insured_name, territory, gross_premium, limit, class`. Sample attached — 200 rows, including deliberate breaches.
>
> **Output.** A CSV: `policy_ref, breach_type, expected, actual`. One row per breach; a policy with two breaches produces two rows. Empty file if clean.
>
> **Rules that must always hold.**
> 1. `limit` above the binder maximum is a breach. **Compare as numbers, never as strings.**
> 2. `territory` outside the permitted list is a breach.
> 3. `class` outside the permitted list is a breach.
> 4. `inception` before the binder start or `expiry` after binder end is a breach.
> 5. **A row that cannot be parsed is reported as `unparseable`, never skipped and never guessed.**
>
> **Out of scope.** No premium recalculation. No fetching anything over the network. No database. No UI — a command-line script.
>
> **What working looks like.** Run against the sample; it finds all 14 seeded breaches and reports no others.
>
> **Constraints.** Python, standard library plus `csv` only. One file.

**Three things that brief does, which the version everyone writes first does not:**

- **Rule 1 says "compare as numbers."** [§28.2](./28-how-the-model-works.md#282-tokens--the-unit-you-are-billed-in-and-the-unit-that-breaks-your-document) explains why: `"1,250,000"` compares as a string perfectly happily and wrongly. **Every string-vs-number trap in insurance data is a limit, a premium or an excess.**
- **Rule 5 forbids silent skipping.** Left unstated, an agent will handle the unparseable row gracefully — which in a compliance context means **a breach that never appeared**. The most dangerous default in data processing is politeness.
- **"What working looks like" names 14 seeded breaches.** That is a [gold set](./04-ai-evaluation-quality-assurance.md#416-the-worked-gold-set-specification) with a sample size of one file, and it turns review from an opinion into a check.

> **The transferable rule:** ***every place your brief is silent, the agent will make a reasonable choice you did not make.*** That sentence is also the whole of AI product specification, which is why this is worth practising on your own builds before you specify one for a team.

---

## 30.4 Explore → plan → build → review, and why the plan is the gate

The failure mode of an eager agent is building immediately, confidently, in the wrong direction. The discipline that prevents it is one extra step:

| Step | What you do | Why |
|---|---|---|
| **Explore** | Ask it to read and **describe back** what exists | Its description reveals its misunderstanding before that costs anything |
| **Plan** | Ask for the approach **before any code** | **The gate.** Reading a wrong plan takes two minutes; reading wrong code takes an hour |
| **Build** | Let it work | Small, reviewable steps |
| **Review** | Read the diff. Run the check from the brief | The check is why you wrote it |

> **The plan step is the highest-leverage habit in this section**, and it is [Section 18's Gate B](./18-ai-product-process-documentation.md#181-the-stage-model) at a two-minute scale: *is this defined well enough that building it is sensible?* **Same question, same value, five orders of magnitude cheaper.**

**Two habits that compound:**

- **Keep a project context file.** Most tools read a standing instructions file — conventions, what not to touch, how to run the tests. It is **a product brief the agent actually obeys**, and it is the difference between re-explaining your standards every session and never explaining them again.
- **Restart when it thrashes.** A long session accumulates a wrong assumption and defends it ([§28.5](./28-how-the-model-works.md#285-the-context-window--the-constraint-that-is-not-the-limit-printed-on-the-box)). **Two failed corrections is the signal**: start fresh with a better brief rather than arguing. Recognising that moment is the same skill as setting an agent's step budget.

---

## 30.5 Permission tiers — designing a guardrail on yourself

Every one of these tools asks what it may do unsupervised. That setting is **guardrail design**, and you are the guinea pig:

| Tier | Example | The product lesson |
|---|---|---|
| **Auto** | Read files, search, run tests | Reversible. High autonomy is correct — this is [§27's ladder](./27-end-to-end-agentic-claims.md#2722-the-autonomy-ladder-for-a-claim) rung 1 |
| **Ask** | Edit a file, install a dependency | Cheap to reverse, worth seeing |
| **Ask, always** | Delete, force-push, touch credentials, call an external service | **Rung 5.** Unrecallable, or visible outside the building |
| **Never** | Anything against production | The line that is not negotiated at 6pm |

> **Watch what you do when you are tired.** Somewhere in hour three you start approving without reading. **That is the rubber stamp forming, in yourself, with full knowledge of the risk** — and it is the most persuasive possible argument for why [§27](./27-end-to-end-agentic-claims.md#2710-metrics) reads override rate *and review duration together*, and why a control routed to an unstaffed queue is not a control. You cannot un-learn having done it.

---

## 30.6 The client-site play — and the governance line that comes first

The forward-deployed pattern is real and valuable: **a scrappy working thing on the client's own material, by the end of day one**, beats a deck by an order of magnitude. But in insurance the prototype touches personal data, and this is exactly where governance gets skipped because it is a demo.

> ### The rule, before the laptop opens
>
> **A prototype is a processing activity.** It does not become one at launch.
>
> - **Synthetic or anonymised data by default.** Ask for a redacted extract, or build a synthetic set from the schema. It is nearly always sufficient to prove the shape.
> - **If real data is genuinely required**, it needs the same three answers as a product: **on whose authority, under what basis, and deleted when?** ([Section 23 §23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models).)
> - **No client data into a tool nobody has cleared.** Which tool, which provider, which region, and whether it trains on input — this is [§13.5.2's](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see) supply chain question, arriving on day one at your own hands.
> - **Say the retention answer out loud**, in the room, before you ingest anything. It takes fifteen seconds and it is the difference between a prototype and an incident.

**What to build on day one, in order of value:**

1. **The narrowest end-to-end slice.** One document in, one structured output, one check. Not a UI.
2. **On their vocabulary.** Their classes of business, their wording, their field names. Generic output reads as a template; **their words read as understanding.**
3. **With the failure visible.** Show the case where it abstains or gets it wrong, and say so. [Section 03](./03-trust-adoption-fear-barrier.md#33-trust-engineering) — a demo that only succeeds teaches the room that you are selling.
4. **With the boundary drawn on it.** *"This proposes; that would be a code decision; here is what a human signs."* Twelve seconds, and it is the single thing most demos never do.

---

## 30.7 The demo-to-production cliff — quantified

The prototype is done by Thursday. Someone asks when it can go live. **The honest answer is a year, and this is why.**

Map it onto [Section 18's eight stages](./18-ai-product-process-documentation.md#181-the-stage-model):

| | Stage | Does the prototype have it? |
|---|---|---|
| 0 | Intake and triage | ❌ No allocation score, no kill-band record |
| 1 | Discovery | ❌ No measured baseline |
| 2 | Feasibility, permissibility, **regulatory classification** | ❌ None |
| — | **Gate A** | ❌ |
| 3 | Definition — boundary spec, PRD, acceptance criteria, **gold set**, review standard, kill criteria | ❌ None of it |
| — | **Gate B** | ❌ |
| 4 | **Build and evaluate** | ⚠️ **Build, partly. Evaluate, not at all** |
| — | **Gate C — the launch gate** | ❌ |
| 5 | Controlled rollout | ❌ |
| 6 | Day 2 — monitoring, drift, ownership | ❌ |

> **A working prototype completes part of one stage out of eight, and zero of the three gates.** Of the Tier A documentation set ([§27.8](./27-end-to-end-agentic-claims.md#278-the-documentation-set-for-this-product)) it produces **none** — no boundary specification, no gold set, no DPIA, no kill criteria, no named accountable human.

**Which is why the last 20% takes 80% of the time**, and why the number sounds like an excuse to anyone who has just watched it work. The remaining work is not *polish*. **It is everything that makes it a product rather than a demonstration** — and, usefully, it is the entire preceding twenty-nine sections of this guide.

> **The sentence that keeps a sponsor on side:** *"What you're looking at proves the hard technical question is answerable. It proves nothing about whether it's correct often enough, safe to run unattended, or legal to deploy — and those three are the year."*

---

## 30.8 What actually breaks

*The honest list. Every item here is a thing that will happen to you, not a hypothetical.*

| # | What breaks | Why | What to do |
|---|---|---|---|
| 1 | **Confident wrong code** | Plausibility is what it optimises ([§28.8](./28-how-the-model-works.md#288-why-hallucination-is-intrinsic-and-what-that-licenses)). Working-looking code is the default output | Run it. **Reading is not verification** |
| 2 | **Silent scope creep** | An eager agent adds a UI, a database, error handling you did not ask for | The out-of-scope field in the brief |
| 3 | **Long-session decay** | Wrong assumptions accumulate and get defended | Restart after two failed corrections |
| 4 | **Invented libraries** | A plausible package name that does not exist | Check the install actually resolved |
| 5 | **The 80% wall** | The last cases are the hard ones — that is why they are last | Expect it. It is not a tooling failure |
| 6 | **Approval fatigue** | Hour three | Set tiers **before** you are tired |
| 7 | **Data leaks into a demo** | Convenience under time pressure | §30.6, decided before the laptop opens |
| 8 | **The prototype gets promoted** | It works; someone wants it live | §30.7, said early and in writing |

---

## 30.9 The boundary applied to building with agents

| Activity | The agent may **propose** | Only you / code may **decide** |
|---|---|---|
| Approach | The plan | Whether it is the right plan |
| Implementation | Write it | Whether it runs and passes the check |
| Dependencies | Suggest them | What enters the project |
| Scope | Offer more | **What is out of scope** |
| Destructive commands | Ask | **Always yours** |
| Anything touching production or real data | **Nothing** | **You, in advance, in writing** |
| Whether the prototype is a product | — | **The gates. Not the demo** |

> **The rule:** *the agent may write the code; it may never decide the specification.* And the specification is the part that was always your job — which is why the tools change the typing and leave the profession intact.

---

## 30.10 Metrics — for your own practice

| Signal | What it tells you |
|---|---|
| **First-pass keep rate** | How much of the first output survives review. Low means the brief was ambiguous — **a brief metric, not a tool metric** |
| **Clarifying rounds to working** | Falls as your briefs improve. The clearest measure that this skill is compounding |
| **Time to first running thing** | The one that matters on a client site |
| **Restarts per build** | Rising means sessions are running long past useful |
| **Approvals read vs approvals granted** | Your own rubber-stamp rate. Uncomfortable and instructive |

---

## 30.11 Consulting lens

**Four questions when a client says they have built something:**

1. *"Can I see it run on a case you didn't pick?"* — separates a prototype from a demo path.
2. *"What does it do when it doesn't know?"* — [abstention](./24-rag-retrieval-product-design.md#244-abstention--the-behaviour-nobody-designs); usually nothing.
3. *"What data was it built on, and where is that data now?"*
4. *"Which of the eight stages have you actually done?"* — §30.7, and the most useful thing you will say.

### Three ranked options — a sponsor who wants Thursday's prototype in production next month

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Keep the prototype as the specification, and run the stages.** It has answered the feasibility question, which is genuinely valuable — now it becomes the reference for the PRD, the gold set and the boundary spec, and the build is redone properly | **Strongest.** Honours the work, banks the learning, and does not pretend the gates are optional. Requires saying "next month" is not available |
| **2** | **Ship it to a bounded internal audience** with no customer impact, as an assisted tool with a human on every output — while the stages run behind it | Real value in weeks, real risk contained. Needs genuine discipline that "internal only" holds |
| **3** | ⚠️ **Ship it as proposed, and name what is being accepted** — no evaluation, no classification, no kill criteria, no named owner — in writing, signed by the sponsor | Sometimes the honest option when the decision is not yours. **The written acceptance is the whole value of this answer** |

---

## 30.12 Defense drills

### Drill 1 — the engineering lead

> *"You're a PM. Why are you writing code in my repository?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"I'm not committing to your repository — I'm building the specification in a form you can execute."** A prototype resolves the ambiguity that would otherwise reach you as a vague ticket. **Then offer the actual trade: you get a brief with a worked example of the output shape and a check that passes, instead of three paragraphs of prose** | **Strongest.** It reframes from territory to input quality, and it offers them something they want |
| **2** | **Invite the review.** The prototype is a throwaway artifact; if it is useful, they own the production build entirely | Defuses immediately, concedes early; fine when the relationship matters more than the point |
| **3** | ⚠️ **Name the failure it prevents.** The alternative is a specification nobody validated until sprint three. **This is the cheapest place to find out we were wrong** | True and slightly combative — best after option 1 has landed |

### Drill 2 — the CISO, on day one at a client

> *"You want to put our submission documents through a tool on your laptop?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"No — I want a redacted extract or a synthetic set built from your schema."** It proves the same shape. If real data is genuinely required, we do it under your basis, in your environment, with a stated retention period, and I'll put that in writing before anything is ingested | **Strongest.** It is the right answer, it is what you should have planned anyway, and volunteering it converts a challenge into credibility |
| **2** | **Name the chain.** Which tool, which provider, which region, whether it trains on input — the same [fourth-party question](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see) you would ask a vendor, asked of yourself | Excellent with a security audience; shows the discipline is not situational |
| **3** | **Move the build.** Run it in their environment on their tooling, slower and entirely inside their boundary | Sometimes the only option; costs the day-one speed the whole play depends on |

### Drill 3 — the sponsor

> *"It worked in the demo. Why is this a year?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Because the demo answered the technical question, and that was never the risky one."** Walk the eight stages: **it completes part of one, and none of the three gates.** No gold set, no classification, no kill criteria, no named accountable human. **Then be specific about which stages could compress** — some genuinely can | **Strongest.** It is concrete, it does not diminish the achievement, and offering compression makes it a plan rather than a refusal |
| **2** | **Offer the bounded internal deployment.** Value in weeks for a small audience with a human on every output, while the stages run | Constructive, keeps momentum, and needs the "internal only" line to actually hold |
| **3** | ⚠️ **Invert to the risk.** Ask what happens if it is wrong on a customer, in month two, with no evaluation and no kill criteria — and who answers that | Effective with a sponsor who has been through an incident; reads as fear-selling with one who has not |

---

## Exit checklist — Section 30

- [ ] I have built one working thing by directing an agentic tool. **(L2 — the section's precondition)**
- [ ] I can pick between terminal agent, agentic IDE, browser builder and workflow automation, and say why. **(L3)**
- [ ] I can write a brief with all seven fields, including out-of-scope and a check. **(L2/L3)**
- [ ] I can explain why the plan step is Gate B at a two-minute scale. **(L4)**
- [ ] I can set permission tiers by reversibility — and have caught myself rubber-stamping. **(L4)**
- [ ] I can state the data rule for a client-site prototype before opening the laptop. **(L4)**
- [ ] I can quantify the demo-to-production gap against the eight stages. **(L4 — the highest-yield item)**
- [ ] I can name five things that break, from having had them break. **(L2/L3)**
- [ ] I can tell a sponsor why it is a year without diminishing what was built. **(L4)**

---

## 30.13 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The four tool shapes and their fit | **Position** — a classification | Vendors named for orientation only. **No tool was evaluated; capabilities change monthly.** Verify current behaviour before recommending |
| 2 | Explore → plan → build → review | **B** — vendor-documented practice | `anthropic.com` and `docs.cursor.com` were **not reachable** from this environment; the pattern is consistently described across secondary sources and matches [§18's](./18-ai-product-process-documentation.md#181-the-stage-model) gate logic |
| 3 | Long sessions accumulate and defend wrong assumptions | **Position**, mechanically grounded | Follows from [§28.5](./28-how-the-model-works.md#285-the-context-window--the-constraint-that-is-not-the-limit-printed-on-the-box). **"Two failed corrections" is a heuristic, not a measurement** |
| 4 | The demo-to-production stage mapping | **Position** — the section's strongest argument | Derived from [§18](./18-ai-product-process-documentation.md#181-the-stage-model)'s own model. The **shape** is defensible; "80% of the time" is folklore and is used here as a figure of speech, not a statistic |
| 5 | The worked bordereau brief | **⚠️ D — illustrative construction** | Written to teach brief structure. The seeded-breach count and schema are invented |
| 6 | "Half of every 'we need an agent' request is a workflow" | **Position**, and deliberately unquantified | Consistent with [§22.2](./22-agentic-ai-product-management.md#222-the-agent-or-not-decision). **The proportion is rhetorical — do not present it as data** |
| 7 | Prototypes are a processing activity requiring a lawful basis | **B** — follows from data-protection principles | Not legal advice. Confirm with counsel and the client's DPO; the *discipline* is the durable point |

---

## 30.14 Further reading

| Where | What it adds |
|---|---|
| [Section 28](./28-how-the-model-works.md) | Why long sessions decay and confident wrong output is the default |
| [Section 29](./29-tools-mcp-integration-layer.md) | Tool contracts — what you will be specifying once the prototype grows up |
| [Section 22 §22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works) | Authority scoping, which permission tiers are a personal instance of |
| [Section 18 §18.1](./18-ai-product-process-documentation.md#181-the-stage-model) | The eight stages §30.7 measures a prototype against |
| [Section 06 §6.3](./06-ai-product-management.md#63-probabilistic-acceptance-criteria) | Acceptance criteria — the brief's grown-up form |
| [Section 20](./20-tooling-and-the-steps-that-run-it.md) | The product's stack, as distinct from yours |
| [Section 23 §23.6](./23-data-product-management.md#236-rights--the-constraint-nobody-models) | The rights question §30.6 applies to a prototype |
| [Module 25 — Solution Architecture & Build](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-25-solution-architecture-build-playbook.md) | The engineering build arc in full |

---

*Nothing here is legal or data-protection advice. Prototyping on client material is a processing activity; confirm the lawful basis, location and retention with qualified advice before ingesting anything.*

→ Next: **[Section 31 — The Engagement: Qualifying, Scoping, Delivering and Leaving](./31-the-engagement-scoping-to-exit.md)**
← Back to **[Learning Guide home](./README.md)**
