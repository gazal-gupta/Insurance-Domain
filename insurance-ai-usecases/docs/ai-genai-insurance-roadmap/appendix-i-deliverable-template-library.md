# Appendix I — The Deliverable Template Library

**Knowledge becomes a *practice* when it's productized into reusable artifacts.** These are fill-in-the-blank skeletons for the deliverables you'll produce again and again — the ones the module capstones ask for. Copy a template, replace the `[bracketed]` placeholders, and you have a running start on a client-grade artifact. Over time, these become your signature "accelerators" (Module 15, 19).

> **Use answer-first structure throughout** (Pyramid Principle, Appendix A): lead every deliverable with the recommendation/answer, then the support. And obey the rule of three and the "name the residual risk" habit everywhere.

---

## Template 1 — AI Maturity & Readiness Diagnostic

```
AI MATURITY & READINESS DIAGNOSTIC — [Insurer]

1. HEADLINE (answer-first)
   Overall maturity: [Ad hoc / Opportunistic / Systematic / Industrialized]
   Top 3 gaps to close: [__], [__], [__]

2. ASSESSMENT (score each 1–5, with evidence)
   | Dimension              | Score | Evidence | Gap |
   | Strategy & ambition    |       |          |     |
   | Data foundation (M10)  |       |          |     |
   | Technology/platform(M11)|      |          |     |
   | Talent & operating model|      |          |     |
   | Governance & risk (M6) |       |          |     |
   | Use cases in production|       |          |     |
   | Adoption & value real. |       |          |     |

3. PEER BENCHMARK (where they sit vs. comparable carriers)
4. PRIORITIZED GAPS → REMEDIATION (the 3 that matter, sequenced)
5. RECOMMENDED NEXT STEP (one concrete action)
```

---

## Template 2 — EU AI Act (or multi-jurisdiction) Classification Memo

```
AI ACT CLASSIFICATION MEMO — [System name]

1. RECOMMENDATION (answer-first)
   Tier: [Prohibited / High-risk / Limited-transparency / Minimal]
   Rationale in one line: [__]

2. SYSTEM DESCRIPTION (purpose, users, decisions, autonomy, data)
3. CLASSIFICATION ANALYSIS
   - Which Annex III category (if any) applies + why (e.g., life/health pricing)
   - Deployer vs. provider role
   - [If multinational: per-jurisdiction table — EU / US-state / UK / APAC (M17)]
4. OBLIGATIONS TRIGGERED (risk mgmt, data governance, docs, logging,
   human oversight, transparency, accuracy/robustness, conformity)
5. GAP ANALYSIS (obligation → current control → gap)
6. REMEDIATION ROADMAP (with owners + timeline)
7. RESIDUAL RISK STATEMENT (honest)
   *Disclaimer: informed analysis, not legal advice — confirm with counsel.*
```

---

## Template 3 — AI Risk Register

```
AI RISK REGISTER — [System / Programme]

| ID | Risk | Category (M6) | Likelihood (1–5) | Impact (1–5) | Score | Owner | Control(s) | Residual | Regime |
|----|------|---------------|------------------|--------------|-------|-------|-----------|----------|--------|
| R1 | [Hallucinated coverage] | Accuracy | 3 | 5 | 15 | [__] | Grounding+HITL+audit | Low | Consumer Duty |
| R2 | [Proxy discrimination]  | Fairness  | 3 | 5 | 15 | [__] | Bias testing+monitoring | Med | AI Act/US |
| ...|      |               |                  |              |       |       |           |          |        |

Top risks (heat-map view): [__]
Escalations required: [__]
```

---

## Template 4 — GenAI Business Case (one-page summary)

```
GENAI BUSINESS CASE — [Use case]

1. RECOMMENDATION: [Invest / Pilot / Don't] — NPV [__], payback [__]
2. THE VALUE (top-down, tied to combined ratio — M7)
   - Lever: [loss ratio / expense ratio / growth]
   - Sizing: conservative [__] / base [__] / optimistic [__]
   - Gross vs. net-of-adoption: [__]
3. THE COST (bottom-up — M7)
   - Unit economics: [$/transaction] × [volume]
   - 3-yr TCO incl. integration, oversight, validation, maintenance
4. THE RETURN: NPV / IRR / payback + sensitivity (tornado on top 3 assumptions)
5. THE DOWNSIDE CASE (honest — what if adoption/benefit is half?)
6. RISKS & MITIGATIONS (three) + the ONE thing that kills the case
```

---

## Template 5 — Use-Case Prioritization (value × feasibility)

```
USE-CASE PORTFOLIO — [Insurer]

| Use case | Value (1–5) | Feasibility (1–5) | Risk tier | Quadrant | Sequence |
|----------|-------------|-------------------|-----------|----------|----------|
| [__]     |             |                   |           | Quick win / Big bet / Fill-in / Skip | |

2×2 map: [Quick wins → do now] [Big bets → sequence] [Fill-ins] [Skip]
Recommended sequence + rationale (quick wins fund the platform — M7/M11)
Platform-reuse note (marginal use case gets cheaper — M11)
```

---

## Template 6 — Target Operating Model (AI / Data / Governance)

```
TARGET OPERATING MODEL — [AI capability]

1. DESIGN PRINCIPLES (e.g., hub-and-spoke, build-your-moat)
2. ORGANIZATION (chart: CoE/platform + federated delivery)
3. ROLES & RACI (who owns what across the lifecycle)
4. GOVERNANCE SPINE (intake → risk-tier → validate → approve → monitor — M6)
5. FUNDING MODEL (product not project)
6. TALENT & RESKILLING PLAN (M15)
7. MATURITY ROADMAP (current → target, phased)
```

---

## Template 7 — Model / System Fact Sheet (for the model inventory)

```
AI SYSTEM FACT SHEET — [System name]   Owner: [__]   Risk tier: [__]

Purpose & decisions | Users | In-scope regimes (M6/M17)
Model(s) & provider | Data sources & permissibility (M10) | PII handling
Human oversight design (M5/M6) | Explainability approach (M6)
Eval results (accuracy, fairness, faithfulness — M3/M4) | Last validated
Monitoring & drift (M11) | Security posture (M18) | Incident playbook (G)
Known limitations & residual risk (honest)
```

---

## Template 8 — Defense-Drill Answer (verbal structure)

```
[Acknowledge] "That's a fair concern about [__]."
[Position]    "My view: [one-sentence answer]."
[Three]       "For three reasons / here are three options:
               1. [__] (trade-off: __)
               2. [__] (trade-off: __)
               3. [__] (trade-off: __)"
[Residual]    "The residual risk is [__], which we'd manage by [__]."
[Recommend]   "I'd recommend [__] as the next step."
```
*(The universal defense structure — Appendix A §15. Rehearse until reflexive.)*

---

## Template 9 — Weekly Learning Artifact (the publish habit)

```
[Concept] in [insurance context] — [date]

The one idea: [__ in plain English]
Why it matters for insurers: [__ tied to value chain / combined ratio]
The counter-argument / limit: [__]
The three-option takeaway: [__]
(Source(s): [__])
```
*(Feeds Module 8 publication + Module 12 sensing. One a week compounds into authority.)*

---

## Template 10 — Engagement One-Pager (the "why you" + approach)

```
[Insurer] — AI [Strategy / Transformation] — Proposed Approach

SITUATION → COMPLICATION → QUESTION → ANSWER (SCQA)
Our approach: Diagnose → Design → Deliver → Sustain (M15)
Workstreams (MECE): [__] [__] [__]
Key deliverables (from your portfolio): [__]
Why us (unique intersection — M15/M19): [__]
Timeline & milestones | Success metrics
```

---

**Build your own.** Each template is a starting point; adapt to the client and the situation. As you run capstones, refine these — a mature template library is a genuine consulting asset and a sign you've moved from *learner* to *practitioner*.

← Back to **[Roadmap Home](./README.md)** · Related: **[Appendix A — Consulting Toolkit](./appendix-a-consulting-toolkit.md)** · **[Module 15](./module-15-transformation-and-consulting-playbook.md)**
