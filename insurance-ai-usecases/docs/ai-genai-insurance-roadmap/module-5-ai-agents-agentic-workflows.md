# Module 5 — AI Agents & Agentic Workflows

**Weeks 29–36 · Months 7–9 · The Orchestration Layer**

> **The single most important agent lesson, learned first:** an "agent" is not magic autonomy — it is **an LLM given tools, memory, and a loop, allowed to decide its own next step.** That autonomy is exactly what makes agents powerful *and* what makes them dangerous in insurance, where actions move money and trigger legal effects. The consulting-grade skill is not "build agents" — it's **knowing when to use a fixed workflow instead of an agent, and how to bound an agent's blast radius.** This repo is a masterclass in that restraint: its pipelines are mostly *deterministic workflows with LLM steps*, and the money/decision steps (STP, pricing, entity-linking) are **code, never a model.**
>
> **You already have the perfect lab:** UC1 (9-agent claims pipeline), UC3 (5-agent fraud pipeline), UC4 (config-driven underwriting agents). You will dissect, extend, and defend them.

---

## Visual overview — the workflow ↔ agent spectrum

```mermaid
flowchart LR
    S1["Single call"] --> S2["Prompt chain"] --> S3["Router"] --> S4["Workflow<br/>code-orchestrated"] --> S5["Autonomous<br/>agent"] --> S6["Multi-agent"]
```

*Left → right: more flexible, but less reliable, less auditable, more costly. For regulated insurance, prefer the leftmost design that clears the accuracy bar — this repo's UC1/UC3/UC4 are **workflows**, not autonomous agents, by deliberate choice.*

## Module goal

Master the full spectrum from **fixed prompt-chains → structured workflows → autonomous agents → multi-agent systems**, and the engineering that makes any of it safe: tool design, memory, orchestration, human-in-the-loop, observability, evaluation, and failure containment. Above all, master the *judgment* of where on that spectrum a given insurance problem belongs.

---

## Weekly plan

### Week 29 — Workflows vs. agents: the spectrum and the decisive distinction

**Theme:** Before building anything, learn the taxonomy that prevents the industry's #1 GenAI failure: over-agentifying.

**Objectives:**
- Place any solution on the spectrum: single call → chain → router → workflow → autonomous agent → multi-agent.
- Apply the "should this even be an agent?" test.

**Concepts to master:**
- **The spectrum:** single LLM call → **prompt chain** (fixed sequence) → **router** (classify then branch) → **orchestrator-workers / workflow** (predefined control flow) → **autonomous agent** (LLM plans its own steps in a loop) → **multi-agent** (specialized agents collaborate).
- **Agent = LLM + tools + memory + a loop + autonomy over control flow.** Remove autonomy and you have a *workflow* (more reliable, more auditable, cheaper).
- Anthropic's distinction: **"workflows"** (LLMs orchestrated through predefined code paths) vs. **"agents"** (LLMs dynamically direct their own process). *Prefer workflows until you can't.*
- **The core trade-off:** autonomy buys flexibility at the cost of reliability, predictability, cost, latency, and auditability — all the things insurance regulation prizes.

**Insurance application:**
- Classify the repo's pipelines: UC1/UC3/UC4 are **workflows** (fixed agent sequence, code orchestration, deterministic decision points) — *not* autonomous agents. Articulate *why the architects chose workflows*: audit trail, cost control, no runaway loops, regulatory determinism. This is the defense you'll reuse for a year.

**Consulting lens:**
- The **"agent vs. workflow" decision framework** is a high-value client artifact. Most enterprises are being sold "autonomous agents" they neither need nor can govern. Being the person who says "you want a workflow with two LLM steps, not an agent swarm" saves budgets and builds trust.

**Lab / build:**
- Diagram all three repo pipelines as workflows. Mark every node as `LLM`, `code/deterministic`, or `human gate`. Identify which nodes *could* be agentic and argue whether they *should* be.

**Weekly deliverable:**
- A "Workflow vs. Agent decision guide for insurance" with the spectrum, the test, and the three repo pipelines classified.

**Defense drill:**
- *"Let's replace the whole claims pipeline with one autonomous agent."* Give three reasons a fixed workflow is safer/cheaper/more auditable for claims, the one scenario where autonomy helps, and how you'd contain it.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 30 — Tool use / function calling: giving models hands (safely)

**Theme:** Tools are how an LLM affects the world — look up a policy, run a calc, write to a DB, send a letter. This is where power and danger both live.

**Objectives:**
- Design tools with clear schemas, and reason about read vs. write and least privilege.
- Explain the tool-use loop (model requests tool → code executes → result returned → model continues).

**Concepts to master:**
- **Function/tool calling** mechanics; tool schemas (name, description, typed params); how the model chooses and chains tools.
- **Tool design principles:** clear descriptions, typed/validated inputs, narrow scope, idempotency, and **read vs. write separation**.
- **Least privilege & the blast radius:** a retrieval tool is low-risk; a "send customer email" or "approve payment" tool is high-risk and needs human approval or hard rules.
- Tools as the antidote to LLM weaknesses: arithmetic → calculator/code tool; fresh facts → search/DB tool; exact rules → rules-engine tool. (This is *why* UC1's STP and UC4's pricing are tools/code, not model output.)

**Technical deep-dive:**
- Error handling: tool failures, timeouts, malformed args, retries, and how the loop degrades gracefully.
- Structured tool outputs feeding back into the model; validation on the way out.

**Insurance application:**
- Inventory the "tools" implicit in the repo: coverage-rules lookup, base-rate tables, evidence corpus (CISA KEV / CAT zones in UC4), the deterministic STP engine, the fraud entity-link/scenario matchers. Note that the high-stakes ones are *deterministic code*, exposed to (not decided by) the model.

**Consulting lens:**
- **"Tools define what the AI can do; permissions define what it can do wrong."** Frame agent risk to clients as a *tool-permission* design problem — a concrete, governable surface, not vague "AI risk."

**Lab / build:**
- Build a 3-tool mini-agent for a claims task: `lookup_coverage(policy_no)`, `calculate_reserve(inputs)` (deterministic), `draft_letter(context)`. Make the letter tool *require confirmation*. Show the model correctly routing arithmetic to the calculator instead of guessing.

**Weekly deliverable:**
- A "tool design & permission model" spec: each tool with schema, risk level, and required guard (auto / validate / human-approve).

**Defense drill:**
- *"Give the agent access to the payments API so it can settle claims automatically."* Give three reasons to gate write/payment tools behind rules + human approval, and a safe staged-autonomy path.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 31 — Agent architectures & reasoning loops (ReAct, Plan-and-Execute, Reflection)

**Theme:** The internal control patterns that let an agent plan, act, observe, and self-correct.

**Objectives:**
- Explain ReAct, Plan-and-Execute, Reflection/self-critique, and orchestrator-worker patterns.
- Choose a pattern for a given task and reason about its reliability cost.

**Concepts to master:**
- **ReAct** (Reason + Act) — interleave thinking, tool calls, and observations in a loop.
- **Plan-and-Execute** — plan the whole task first, then execute steps (more controllable, easier to audit).
- **Reflection / self-critique** — the agent reviews and revises its own output (a quality boost this repo uses implicitly via "Explain" panels and review gates).
- **Orchestrator–worker** — a coordinator delegates sub-tasks to specialized workers (UC1's 9 agents are workers under a fixed orchestrator).
- **Loop control:** max-iterations, stopping conditions, budgets — preventing runaway loops (a real cost and safety hazard).

**Technical deep-dive:**
- Failure modes of autonomous loops: getting stuck, oscillating, over-spending tokens, compounding errors across steps (reliability decays with step count — a key limitation to quantify).
- Why bounded, planned, auditable patterns suit insurance better than open-ended ReAct swarms.

**Insurance application:**
- UC4's config-driven pipeline as an orchestrator-worker system where the *config* (not the model) sets control flow — a pattern that gives flexibility (add a line = add a config) without ceding control-flow autonomy to a model. Study `lib/underwriting-workbench/agents/{run,pipeline,pricing}.ts`.

**Consulting lens:**
- **Reliability decays with autonomy and step count.** Present the "reliability vs. steps" intuition: a 95%-reliable step run 10× autonomously is ~60% reliable end-to-end. This maths is why bounded workflows dominate real insurance deployments — a powerful, defensible argument.

**Lab / build:**
- Implement the same task two ways: a fixed Plan-and-Execute workflow vs. an autonomous ReAct agent. Compare reliability (run 10×), cost, and auditability. Break the ReAct agent with an ambiguous input and watch it loop.

**Weekly deliverable:**
- A pattern-comparison memo (ReAct vs. Plan-Execute vs. orchestrator-worker) with the reliability-vs-steps argument and an insurance recommendation.

**Defense drill:**
- *"Autonomous agents will handle the whole underwriting file."* Use the reliability-decay maths to push back, then offer three bounded designs (orchestrator-worker, human-gated plan-execute, config-driven pipeline).

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 32 — Memory, state & context management

**Theme:** How agents remember — within a task, across a conversation, and across time — without blowing the context window or leaking data.

**Objectives:**
- Distinguish short-term (context), working, and long-term memory; design state for a multi-step insurance workflow.

**Concepts to master:**
- **Short-term / context memory** (the prompt), **working memory** (scratchpad/intermediate results), **long-term memory** (stored, retrieved via RAG — memory *is* RAG over past interactions).
- **State management** across pipeline steps (UC1 threads Agent 1's output into Agents 2–9; the claim record is the shared state).
- **Context-window management:** summarization, compaction, selective carry-forward when history exceeds the window.
- **Conversation memory** for copilots (UC1's per-claim chat) and its governance boundary ("I can only discuss this claim").

**Technical deep-dive:**
- The cost/latency of carrying long histories; when to summarize vs. retrieve.
- Memory as an *attack surface* and *privacy surface*: what an agent remembers about a customer, retention, and the right-to-erasure implication.

**Insurance application:**
- Design the state/memory model for a claims copilot that persists across a claim's lifecycle (New→Closed) while enforcing the per-claim scope and honoring data-retention/erasure rules.

**Consulting lens:**
- **Memory is a governance question, not just an engineering one.** What an AI remembers about customers touches GDPR, retention schedules, and consent. Framing memory design as a compliance artifact is a differentiator.

**Lab / build:**
- Add persistent, scoped memory to your Week-30 mini-agent (remembers prior turns for one claim, refuses cross-claim queries, supports "forget this claim"). Test the scope boundary and the erasure path.

**Weekly deliverable:**
- A memory & state design doc with the governance/retention/erasure treatment.

**Defense drill:**
- *"The copilot should remember everything about every customer forever."* Give three reasons that's a privacy/regulatory liability and a scoped, retention-aware alternative.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 33 — Multi-agent systems: orchestration, specialization & collaboration

**Theme:** Many agents, one outcome. When specialization helps and when it just multiplies failure.

**Objectives:**
- Design a multi-agent system (roles, orchestration, communication) and judge when it beats a single well-tooled agent.

**Concepts to master:**
- **Multi-agent patterns:** orchestrator-worker, hierarchical, sequential pipeline, debate/critique, blackboard.
- **Specialization** — each agent has a narrow role, prompt, and toolset (UC1's extraction/coverage/severity/fraud/subrogation/routing/comms agents).
- **Coordination costs** — communication overhead, error propagation, cost multiplication, harder debugging/observability.
- **Frameworks** — LangGraph, CrewAI, AutoGen, Anthropic/OpenAI agent SDKs; and the case for *rolling your own* orchestration (as this repo does) for control and auditability.

**Technical deep-dive:**
- Sequential pipelines (deterministic, auditable — the repo's choice) vs. dynamic multi-agent collaboration (flexible, harder to govern).
- Error propagation: one bad upstream extraction poisons every downstream agent — mitigations (validation between steps, confidence gating, the repo's `completeness_score`/`missing_fields`).

**Insurance application:**
- Dissect UC1's 9-agent design: why *these* nine roles, why this order, where deterministic nodes sit, where the human gate is. Then *extend* it: design a new agent (e.g., a "Litigation Risk Predictor" or "Vulnerable-Customer Screener") that fits the pattern, including its inputs, JSON schema, and guardrail.

**Consulting lens:**
- **Multi-agent ≠ better.** More agents = more cost, more failure surface, more to govern. The senior move is to justify *each* agent's existence against a simpler design. Present a "why not fewer agents?" analysis — clients rarely hear it and always value it.

**Lab / build:**
- Extend a repo pipeline with one new well-scoped agent (prompt + JSON schema + guardrail + a golden test). Or build a 3-agent orchestrator-worker system for a claims sub-task and measure cost/reliability vs. a single-agent version.

**Weekly deliverable:**
- A design doc for a new insurance agent that fits the repo's conventions, plus a "why this agent and not a simpler design" justification.

**Defense drill:**
- *"More agents means more intelligence."* Rebut (cost, error propagation, governance), give the test for when specialization is worth it, and three ways to keep a multi-agent system auditable.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 34 — Agent safety, human-in-the-loop & guardrails

**Theme:** The week that makes you trusted with agents in a regulated industry: containing autonomy.

**Objectives:**
- Design human-in-the-loop gates, guardrails, and permission boundaries for consequential insurance actions.
- Map agent risks to concrete controls.

**Concepts to master:**
- **Human-in-the-loop (HITL) patterns:** approval gates on consequential actions, confidence-based escalation, review queues, override/undo.
- **Guardrails:** input validation, output validation, action allow-lists, rate/spend limits, kill-switches, sandboxing.
- **Autonomy levels** (advisory → suggest-and-confirm → act-with-oversight → fully autonomous) and mapping each insurance action to the right level.
- **The "legal effect" line** — decisions that produce legal/financial effects on a person (Article 22 GDPR; EU AI Act) *require* human oversight. This is why UC1 puts an **Article 22 human-review gate** on every STP/decline.

**Technical deep-dive:**
- Designing meaningful (not rubber-stamp) human review; automation bias as a failure mode; making the AI's rationale reviewable (the repo's Explain panels + audit log).
- Containment for autonomous agents: least privilege, no irreversible actions without approval, full logging.

**Insurance application:**
- Map every consequential action across UC1/UC3/UC4 to an autonomy level and a control: STP auto-close → human-review gate; SIU referral → advisory; premium set → deterministic + underwriter sign-off; customer letter → drafted-then-reviewed. This mapping *is* a consulting deliverable.

**Consulting lens:**
- **"Autonomy is a dial you set per action, by consequence and reversibility."** Present an autonomy-level matrix keyed to consequence × reversibility × confidence. This reframes "is AI safe?" into a governable, defensible design — the essence of Module 6.

**Lab / build:**
- Add a HITL approval gate + a confidence-based escalation + an audit log to your mini-agent. Demonstrate that a low-confidence or high-consequence action *cannot* execute without human approval.

**Weekly deliverable:**
- An "agent autonomy & human-oversight matrix" for an insurer, mapping actions → autonomy level → control → logging.

**Defense drill (major):**
- *A regulator asks: "Does a machine decide to decline this customer's claim?"* Answer with the legal-effect line, the human-review gate, meaningful-review design, and the audit trail; name where automation bias could creep in and how you counter it.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 35 — Agent evaluation, observability & production operations

**Theme:** How to test, monitor, debug, and cost-control agentic systems in production — the operational reality most projects fail on.

**Objectives:**
- Evaluate agent trajectories (not just final answers), instrument observability, and manage cost/latency.

**Concepts to master:**
- **Agent evaluation:** end-to-end task success, **trajectory/step evaluation** (did it take sensible steps?), tool-call correctness, and regression testing on multi-step flows.
- **Observability/tracing:** logging every step, tool call, token, and decision (LangSmith/Langfuse/OpenTelemetry, or the repo's own `audit_log` pattern — every AI call logged regardless of success/failure).
- **Cost & latency control:** step budgets, model tiering per step (Haiku for extraction, Sonnet for reasoning), caching, parallelization.
- **Production reliability:** timeouts, retries, fallbacks, graceful degradation, idempotency.

**Technical deep-dive:**
- Why agents are *hard to test*: non-determinism, path explosion, compounding errors — hence golden trajectories and step-level asserts.
- Debugging via traces: localizing which agent/step failed (the repo's per-agent audit records make this possible — study them as best practice).

**Insurance application:**
- The repo already logs input→prompt→output→confidence per agent and exposes an Audit Trail page — recognize this as production-grade agent observability. Design a golden-trajectory eval for UC3's fraud pipeline and a cost dashboard across the 5 agents.

**Consulting lens:**
- **Observability is the precondition for trust, debugging, *and* audit.** "Every AI decision is logged, traceable, and replayable" is what unblocks risk committees. Position observability as the shared foundation for engineering, cost, and compliance — a triple-duty investment.

**Lab / build:**
- Add tracing + per-step cost accounting to a repo pipeline (or your mini-agent). Build a golden-trajectory test that asserts on the *sequence* of steps, not just the answer. Produce a cost-per-transaction breakdown by agent.

**Weekly deliverable:**
- An "agent observability & cost report" for one pipeline: traces, step-level eval, cost-per-transaction, and three optimization recommendations.

**Defense drill:**
- *"How do you debug it when the claims pipeline gives a wrong answer?"* Walk through trace-based localization, step-level evals, and the audit trail; give three ways you'd catch the failure before a customer does.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 36 — Module 5 capstone: architect & defend an agentic insurance workflow

**Theme:** Integrate everything — build/extend a governed agentic pipeline and defend its architecture end to end.

**Objectives:**
- Deliver a working, observable, human-gated agentic workflow and the architecture + governance case for it.

**Lab / build (capstone):**
- Extend one repo pipeline (UC1, UC3, or UC4) with a meaningful new capability built to the full standard: workflow-not-agent where appropriate, tool/permission design, memory/state, HITL gate on consequential actions, guardrails, tracing/observability, golden-trajectory eval, and a cost breakdown. (Example: add a "Complaint & Vulnerability" agent to UC1 with a human-escalation gate, or a "reinsurance-trigger" workflow to UC4.)

**Weekly deliverable (MODULE 5 CAPSTONE):**
- **"Designing a Governed Agentic Workflow for [Claims/Fraud/Underwriting]"** — architecture diagram (LLM vs. code vs. human nodes), tool-permission spec, autonomy matrix, observability/eval evidence, and cost model. Portfolio piece #5 and your strongest "systems architect" proof.

**Defense drill (module-level):**
- Full mock: an insurer's tech + risk + actuarial leaders attack — "why a workflow not an agent?", "why is pricing/STP code not model?", "prove a machine isn't deciding claims alone", "what happens when a step fails?", "cost per transaction and how you control it?", "add a line/agent — how much rework?" Three-option answers, evidence-backed. Score with [Appendix D](./appendix-d-defense-drills-and-assessment.md).

**Time budget:** Concept 1h · Capstone lab 6h · Synthesis 2h.

---

## Module 5 exit checklist

- [ ] I can place any solution on the workflow↔agent spectrum and justify the choice. **(L3/L4)**
- [ ] I design tools with schemas, risk levels, and least-privilege permissions. **(L2/L3)**
- [ ] I can quantify reliability decay with autonomy/steps and use it to argue for bounded designs. **(L4)**
- [ ] I map every consequential insurance action to an autonomy level + human-oversight control. **(L4)**
- [ ] I instrument agent observability, trajectory evals, and cost-per-transaction. **(L2/L3)**
- [ ] I built and defended a governed agentic workflow under multi-stakeholder challenge. **(L4)**

→ Next: **[Module 6 — AI Risk, Ethics & the EU AI Act](./module-6-ai-risk-ethics-eu-ai-act.md)**
