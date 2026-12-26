# Module 23 — The 12-Step Insurance AI Discovery Playbook

**Part VI · Applied Consulting Playbooks · Field reference (practice against real/mock engagements, not calendar weeks)**

> **This is the repeatable playbook you run at the *start* of every insurance AI/GenAI engagement** — the hypothesis-driven, MECE, value-backed method McKinsey, BCG, and Bain use *before* recommending any technology. Modules 1–22 taught you what AI is and how to build, govern, and prove it. This module gives you the **step-by-step discovery instrument** that turns a client's vague "AI could help us" into a specific, bounded, measurable, funded problem — with all the artifacts a top-tier consultant walks out of week one holding.
>
> *Adapted and expanded from the ITC Infotech Insurance Practice "Consulting-Grade Discovery Module" and "GenAI Business Case Builder — Module A," integrated with the rest of this roadmap.*
>
> **The governing rule (memorize):** *If you can't write the decision in one sentence, you're not ready to build anything.* Every slide, every recommendation, every line of code must trace back to the Problem Charter.

---

## Visual overview — the 12-step discovery flow

```mermaid
flowchart TD
    subgraph D["DISCOVERY (weeks 1-2)"]
      S1["1 · Problem Charter"] --> S2["2 · Current-state map + time"]
      S2 --> S3["3 · Baseline metrics"]
      S3 --> S4["4 · Pain points (5 lenses)"]
    end
    subgraph V["VALIDATION (week 3)"]
      S5["5 · MECE root-cause tree"] --> S6["6 · Solution options (AI + non-AI)"]
      S6 --> S7["7 · GenAI suitability screen"]
      S7 --> S8["8 · Prioritise (value x feasibility x risk)"]
    end
    subgraph F["FINALISATION (weeks 4-5)"]
      S9["9 · Hypotheses"] --> S10["10 · Test / pilot design"]
      S10 --> S11["11 · Business case (3 scenarios)"]
      S11 --> S12["12 · Recommendation + roadmap"]
    end
    D --> V --> F
```

*Steps 1–4 discover, 5–8 validate, 9–12 finalise. The output is a signed charter, a ranked hypothesis backlog, a pilot design, a business case, and a PoC→scale roadmap.*

---

## Playbook goal

Run a rigorous 4–5 week discovery that produces: a signed **Problem Charter**, a **current-state + baseline** evidence base, a **MECE root-cause tree**, a screened set of **AI + non-AI solution options**, a **prioritized backlog**, testable **hypotheses**, a **pilot design**, and a **business case + roadmap** — everything an executive needs to fund (or correctly decline) the build. This module hands off hypotheses to **[Module 24](./module-24-hypothesis-experiment-design.md)**, the business case to **[Module 26](./module-26-business-case-value-engineering.md)**, and deployment governance to **[Module 27](./module-27-risk-compliance-deployment-governance.md)**.

---

## The 12 steps

### Step 1 — Define the decision & objective (Problem Charter)
**Output: 1-page Problem Charter (signed by the sponsor).**

The single most important document in the engagement. It forces clarity before analysis. When scope drifts mid-engagement, you return to the charter and renegotiate it.

**Problem Charter template** (worked example: general-insurance commercial-lines underwriting):

| Charter field | Content |
|---|---|
| **Decision to be made** | Should we implement a GenAI-assisted underwriting workbench for commercial-lines submission intake and quote prep? |
| **Problem in one sentence** | Submission handling takes 45 min and quote TAT 5.2 days, causing lost business and broker frustration, because intake/extraction/lookup are manual. |
| **Primary objective** | Cut submission handling 60% and quote TAT from 5→2 days *without reducing underwriting quality or hit ratio.* |
| **Scope** | Commercial lines (SME + mid-market); property, liability, cyber; UK; broker-submitted business only. |
| **Out of scope** | Personal lines, direct, Lloyd's specialty, claims, actuarial pricing. |
| **Constraints (non-negotiables)** | FCA Consumer Duty, GDPR/PII, Model Risk Management policy, explainability for declines, Lloyd's minimum standards. |
| **Success metrics (3–5, baseline→target)** | Handling time 45→18 min; quote TAT 5.2→2.0 days; data-quality ≥95%; UW throughput +35%; hit ratio maintain ≥28%. |
| **Time horizon** | PoC 8 wks · Pilot 12 wks · Scale decision Wk 20. |
| **Sponsor** | Chief Underwriting Officer (primary) + CTO (technical). |

**Consulting rule:** every field must be completable. If any can't be filled, the problem isn't defined enough to invest.

---

### Step 2 — Map the current-state process + where time goes
**Output: swimlane flow + time-per-step analysis.**

Not a pretty diagram — a diagnostic for *where time is lost, where handoffs break, where rework loops exist.* Build a swimlane by actor (Broker → UW Inbox/Triage → UW Assistant → Underwriter → Referral Mgr → Pricing → Output), marking ⚠ pain points and ⏱ time consumed. Then a **time-per-step table**:

| Process step | Current time | % of total TAT | Pain category |
|---|---|---|---|
| Broker submission prep | 2–4 days | 40–55% | External — controllable via templates |
| Triage / registration / routing | 45–75 min | 8% | Volume hotspot + rework |
| Data extraction & re-keying | 25–40 min | 7% | **High automation potential** |
| Missing-info follow-up cycle | 2–3 days | 30–40% | **Rework hotspot — biggest TAT driver** |
| Appetite & guideline lookup | 15–25 min | 4% | Knowledge-complexity hotspot |
| Risk assessment (underwriter) | 20–40 min | 6% | **Core value-add — protect this time** |
| Referral (when triggered, ~35%) | 1–2 days | 15–20% | Exception hotspot |
| Quote letter prep | 20–30 min | 4% | Drafting-automation opportunity |

*Insight: the biggest TAT drivers (broker prep, follow-up loop, referrals) are mostly **not** the "sexy" AI targets — surfacing that is consulting value.*

---

### Step 3 — Baseline metrics ("what is true today?")
**Output: baseline KPI sheet.**

Your before-state. **Without a baseline you cannot claim ROI** (this is the same discipline as [Module 22](./module-22-program-lifecycle-value-realization.md), W135 — set the baseline *before* the pilot). Push the client to *commit* to a baseline. Each KPI: baseline value, source/method, target, delta.

| KPI | Baseline | Source | Target | Delta |
|---|---|---|---|---|
| Avg submission handling time | 45 min | Time-motion study | 18 min | −60% |
| Quote TAT | 5.2 days | Policy-admin report | 2.0 days | −62% |
| Missing-info follow-up rate | 58% | Email log | <15% | −74% |
| Referral rate | 35% | Referral queue data | <25% | −29% |
| Re-keying error rate | 7.3% | Data-quality audit (200 recs) | <1% | −86% |
| UW throughput | 8.2 subs/day | Productivity report | 11.0/day | +34% |
| Hit ratio (quote→bind) | 28% | Bound vs quote count | 30%+ | +2pp |
| Broker completeness on arrival | 42% | Triage log | >85% | +43pp |

---

### Step 4 — Identify pain points using 5 consulting lenses
**Output: pain-point inventory ranked by frequency × impact.**

Every team sees its pain through *one* lens (usually volume). Consulting value = surfacing the pain they *don't* see. Run all five:

```mermaid
flowchart LR
    P["Process"] --> L1["Volume hotspot<br/>where does work pile up?"]
    P --> L2["Complexity hotspot<br/>where is knowledge hard?"]
    P --> L3["Rework hotspot<br/>where is work redone?"]
    P --> L4["Exception hotspot<br/>where do edge cases break flow?"]
    P --> L5["Risk hotspot<br/>where does compliance/quality fail?"]
```

| Lens | Example pain point | Freq | Impact | Priority |
|---|---|---|---|---|
| Volume | Missing-info follow-up loop — 58% of subs trigger a chase | Very High | Very High | P1 |
| Complexity | Unstructured PDFs — every broker's format differs | Very High | High | P1 |
| Rework | Data re-keying PDF→admin: 25 min, 7.3% error | Very High | High | P1 |
| Exception | Late referrals identified only at UW review stage | Medium | Very High | P1 |
| Risk | Missing pricing rationale in 12% of quotes (FCA finding) | Medium | Very High | P1 |

---

### Step 5 — Root-cause analysis (MECE issue tree)
**Output: driver tree (not a symptom tree).**

**MECE** = Mutually Exclusive (no two branches explain the same thing), Collectively Exhaustive (together they explain everything). See [Appendix A §1–2](./appendix-a-consulting-toolkit.md). **The test:** if you fixed all the leaves, would the root problem disappear? If fixing branch A also fixes B, they're not mutually exclusive — restructure.

Example — *"Why is quote TAT 5.2 days?"*:

| L1 driver | L2 driver | L3 root cause | Evidence |
|---|---|---|---|
| Intake is slow | Subs arrive incomplete | No standardised broker template enforced | 58% trigger follow-up |
| Intake is slow | Data extraction manual | UW assistants read + re-key, no automation | 25–40 min, 7.3% error |
| Intake is slow | Routing slow | No rules-based routing | 30–60 min peak queue |
| Assessment too long | Guideline lookup inefficient | Appetite guides in multiple disconnected docs | 15 min/sub |
| Assessment too long | Referrals late-identified | No pre-screen at intake | 35% referral rate |
| Output poor | Rationale not captured | No structured decision logging | FCA finding: 12% missing |

---

### Step 6 — Generate solution options (AI + non-AI)
**Output: options list + quick screen.**

**Top firms always present non-AI options alongside AI ones** — this is rigor, not weakness. It proves AI is the *right* answer, not the fashionable one, and builds credibility with skeptical clients. List each option: type, what it addresses, est. impact, complexity, recommended?

| Option | Type | Addresses | Impact | Complexity | Recommend? |
|---|---|---|---|---|---|
| Standardised broker submission template + field validation | Process+Tech | Completeness, follow-up | High | Low | **YES — do regardless** |
| Intake SLAs + automated chase emails | Process | Follow-up cycle | Med | Low | YES — quick win |
| Routing rules engine in CRM | Rules | Triage speed | Med | Med | YES — complements AI |
| Restructure appetite guidelines into searchable KB | Content | Lookup time | Med | Low | YES — enables RAG |
| **GenAI submission extractor (PDF→JSON)** | GenAI | Re-keying, completeness | High | Med | **YES — primary build** |
| **GenAI appetite copilot (RAG)** | GenAI | Lookup, assessment | High | Med | **YES — primary build** |
| GenAI referral pre-screener (rule+LLM) | GenAI | Late referrals | High | Med | YES — phase 2 |
| ML pricing optimisation | ML | Hit ratio | High | High | Later — out of scope now |

---

### Step 7 — GenAI suitability screen (the critical gate)
**Output: justified AI recommendation OR "not required" verdict.**

This step prevents the most common consulting failure: recommending AI because it's exciting, not because it's justified. This is the operational, insurance-specific version of Module 1's *"do you even need AI?"* test. **A use case must pass ≥5 of 8 criteria to justify GenAI** over simpler automation.

| # | GenAI IS the right answer when ✓ | GenAI is NOT the right answer when ✗ |
|---|---|---|
| 1 | Long, unstructured documents (PDFs, emails, narratives) | Solvable with deterministic rules / decision trees |
| 2 | Context and nuance required | Inputs already structured and clean in a DB |
| 3 | Answer requires synthesising multiple sources | Main issue is integration / workflow routing |
| 4 | Evidence and citations must accompany output | Speed-critical, <50ms needed (use smaller/traditional) |
| 5 | Repetitive but inputs vary significantly | Simple classification at high accuracy (use classic ML) |
| 6 | Domain knowledge that changes frequently | Purely numerical / actuarial calculations |
| 7 | Human-quality writing / explanation needed | Purely transactional, no knowledge component |
| 8 | Volume high enough to justify per-query cost | Data insufficient to build a reliable gold test set |

**Apply per candidate** (a verdict grid): e.g., *Submission Extractor* → STRONG FIT (build first); *Appetite Copilot (RAG)* → STRONG FIT (build second); *Referral Pre-screener* → FIT (phase 2); *Quote Drafter* → MODERATE FIT (phase 2).

---

### Step 8 — Prioritise opportunities (impact × feasibility × risk)
**Output: 2×2 matrix + ranked backlog.**

Scoring gives an *objective* rationale for sequencing — and neutral ground when someone advocates for their pet project. Score each opportunity Value (1–5) × Feasibility (1–5) × Risk (1=high, 5=low), average, rank.

| Opportunity | Value | Feasibility | Risk | Score | Rank |
|---|---|---|---|---|---|
| Standardised submission template (non-AI) | 4 | 5 | 5 | 4.7 | 1 — do immediately |
| GenAI submission extractor | 5 | 4 | 4 | 4.3 | 2 — first AI build |
| GenAI appetite copilot (RAG) | 5 | 4 | 4 | 4.3 | 2 — first AI build |
| Quote-letter templates (non-AI) | 3 | 5 | 5 | 4.3 | 3 — quick win |
| Routing rules engine | 3 | 4 | 5 | 4.0 | 4 — phase 1 complement |
| GenAI referral pre-screener | 4 | 3 | 4 | 3.7 | 5 — phase 2 |
| ML pricing optimisation | 5 | 2 | 2 | 3.0 | 6 — later/separate |

**2×2 placement:** top-right (high value, high feasibility) = build first; top-left (high value, low feasibility) = plan for later; bottom-right = quick wins/complements; bottom-left = exclude. (See [Appendix A §5](./appendix-a-consulting-toolkit.md).)

---

### Step 9 — Form hypotheses
**Output: ranked hypothesis backlog (5–10).** *Full methodology in [Module 24](./module-24-hypothesis-experiment-design.md).*

A hypothesis is a **specific, testable, falsifiable** statement connecting an action to a measurable outcome — never a wish. Structure: *IF (intervention) THEN (measurable outcome) BECAUSE (mechanism)*, plus **Assumption** and **Test**.

Example — **H1 (CRITICAL, test first):** *"If we implement a GenAI submission extractor for commercial-lines PDFs, then average data-extraction time will fall from 25 min to under 5 min per submission, because the model can extract 25 standard fields from unstructured docs at >90% accuracy, eliminating manual re-keying."*
- **KPI:** extraction time; field-level accuracy.
- **Assumption:** >90% field accuracy across all top-20 broker formats incl. non-standard layouts.
- **Test:** shadow mode on 200 historical submissions vs human-verified gold standard.

---

### Step 10 — Design tests & experiments (pilot plan)
**Output: experiment design per hypothesis.** *Full methodology in [Module 24](./module-24-hypothesis-experiment-design.md).*

The test must be designed *before* the build. A test designed after the build is a demonstration, not an experiment. Each pilot specifies: mode (shadow → supervised live), population, acceptance criteria, measurement method, control, risk controls, go/no-go trigger, timeline.

---

### Step 11 — Build the business case (risk-adjusted, 3 scenarios)
**Output: ROI one-pager.** *Full model in [Module 26](./module-26-business-case-value-engineering.md).*

Conservative enough to be credible, detailed enough to be specific, simple enough to grasp in 90 seconds. **Always three scenarios** (conservative/expected/optimistic); risk-adjust the expected case with a 20% haircut. Separate benefits (from operational baselines) from costs (from quotes/estimates).

---

### Step 12 — Recommendation & roadmap (PoC → scale)
**Output: staged roadmap with milestones + exit KPIs.** *Full 6-phase version in [Module 27](./module-27-risk-compliance-deployment-governance.md).*

| Stage | Duration | Activities | Exit KPIs |
|---|---|---|---|
| **0: Foundation (non-AI)** | Wks 1–4 | Broker-template mandate; intake SLAs; appetite KB; quote templates | Completeness >60%; routing <15 min |
| **1: PoC** | Wks 5–12 | Build extractor + appetite RAG; shadow on 200; gold-test eval | Extraction >90%; grounding >95% |
| **2: Controlled pilot** | Wks 13–24 | Live with 1 UW team; supervised; A/B vs control; change mgmt | TAT ≤3.5 days; follow-up <25%; UW satisfaction >4/5 |
| **3: Rollout** | Mths 7–12 | All teams; add referral pre-screener + quote drafter; AI operating model | TAT ≤2.0 days; follow-up <15%; throughput +30% |
| **4: Optimise & scale** | Mth 13+ | Continuous improvement; new lines; hit-ratio impact; annual MRM review | Hit ratio ≥30%; defect <3% |

---

## Strategic overlays

### McKinsey Three-Horizon prioritization
Sequence GenAI across three horizons, each with a distinct risk/return profile (ties to [Appendix A §6](./appendix-a-consulting-toolkit.md), [Module 9](./module-9-insurance-innovation-value-creation.md)):

| Horizon | Timeline | Character | Insurance examples | Expected 3-yr ROI |
|---|---|---|---|---|
| **H1 Quick wins** | 0–6 mo | Low risk, clear ROI, existing data, minimal integration | Policy Q&A bot, FNOL summary, quote drafter, completeness checker | Break-even 4–8 mo; 200–400% |
| **H2 Intelligent decisioning** | 6–18 mo | Medium; needs data integration + change mgmt; decision support | Claims triage, UW workbench, fraud copilot, submission extractor | Break-even 8–12 mo; 400–900% |
| **H3 Autonomous operations** | 18+ mo | High; autonomous actions; needs mature data/governance/trust | Embedded trigger engine, agentic underwriting, autonomous simple claims | Break-even 12–18 mo; 800%+ |

### The Insurance Use-Case Universe (discovery scope map)
Before shortlisting, ensure discovery covers the *whole* value chain (complements [Appendix B](./appendix-b-insurance-value-chain-case-library.md)):

| Value-chain stage | High-priority GenAI opportunities | Horizon | Typical annual value |
|---|---|---|---|
| Distribution & marketing | Embedded trigger engine, personalised renewal, lead qualification | H3 | £5–15M |
| Underwriting — intake | Submission extractor, completeness checker, appetite copilot | H1–H2 | £400k–2M |
| Underwriting — assessment | Survey-report analyser, cyber threat-intel RAG, risk-score generator | H2 | £600k–3M |
| Policy servicing | Policy Q&A bot, endorsement drafter, renewal-comparison agent | H1 | £300k–1.5M |
| Claims — FNOL | FNOL intake agent, coverage pre-assessment, severity classifier | H2 | £800k–4M |
| Claims — assessment | Large-loss briefing, reserve estimator, subrogation identifier | H2–H3 | £500k–2M |
| Fraud | Narrative anomaly detector, entity-link copilot, SIU briefing | H2 | £2–6M |
| Reinsurance | Treaty reader, bordereaux extractor, cedant data processor | H2 | £300k–1M |
| Actuarial / finance | Reserve commentary, ORSA narrative, SFCR support | H1–H2 | £200k–800k |
| Compliance & audit | Regulatory-change monitor, control-evidence summariser, FCA-response drafter | H1 | £200k–600k |

---

## Worked showcase — Cyber Underwriting Workbench (why cyber is your ideal first demo)

Cyber is the fastest-growing commercial line, document- and knowledge-intensive, with a **daily-changing** risk landscape — everything GenAI is strongest at, and uniquely differentiated because a workbench can incorporate *live threat intelligence* no legacy competitor can match. Run the same 12 steps; the standout artifacts:

- **Cyber Problem Charter:** decision-time 90→30 min; threat-intel lookup 20→2 min; questionnaire completeness 35→80%; inter-rater reliability >85%. Constraint: *model knowledge-cutoff is unacceptable — architecture must ingest live threat feeds* (DORA/NIS2/EU-AI-Act considerations).
- **Cyber current-state:** 140 min without referral; the cyber-specific time sinks are company research (20 min), threat-actor lookup (15 min), controls assessment (20 min) — all knowledge work.
- **Cyber solution components:** completeness checker; company-intelligence RAG; **live threat-intelligence RAG (MITRE ATT&CK + threat feeds) — the biggest differentiator**; controls-assessment copilot (ISO 27001/CIS/NIST CSF); ransomware exposure scorecard; risk-narrative generator; warranty-enforced quote drafter; reinsurance pre-screener.

*(Its business case and the 5-minute CXO demo script live in [Module 26](./module-26-business-case-value-engineering.md) and [Module 27](./module-27-risk-compliance-deployment-governance.md).)*

---

## Practice drill

Run the full 12-step discovery on **one** of this repo's use cases (UC1 Claims/FNOL, UC2 Policy Q&A, UC3 Fraud, or UC4 Underwriting): produce all 12 artifacts (charter → roadmap). Reuse the tables above as templates. Target: a discovery pack an executive would fund from.

## Defense drill

*"Skip the discovery — we know we want a GenAI underwriting tool, just build it."* Give three reasons discovery de-risks the investment (wrong problem, non-AI options ignored, no baseline = no provable ROI), the one situation where a lightweight discovery suffices, and how you'd compress 12 steps into a 1-week rapid discovery without losing the charter, suitability screen, and baseline.

---

## Module 23 exit checklist

- [ ] I can produce a signed 1-page Problem Charter and hold scope to it. **(L4)**
- [ ] I can map current-state, find where time goes, and set a committed baseline. **(L3/L4)**
- [ ] I can run the 5-lens pain scan and build a MECE root-cause tree that passes the "fix-the-leaves" test. **(L4)**
- [ ] I always generate non-AI options and run the 8-criteria GenAI suitability screen. **(L4)**
- [ ] I can prioritize with value×feasibility×risk and sequence across three horizons. **(L4)**
- [ ] I produced a full 12-step discovery pack for a real use case. **(L4)**

→ Next: **[Module 24 — Hypothesis Engineering & Experiment Design](./module-24-hypothesis-experiment-design.md)**
