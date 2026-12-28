# Module 27 — Insurance AI Risk, Compliance & Deployment Governance Playbook

**Part VI · Applied Consulting Playbooks · Field reference (the gates every UK/EU insurance deployment must clear)**

> **A GenAI solution that isn't compliant isn't deployable — in a Lloyd's or FCA-regulated environment it gets pulled by the regulator.** This playbook operationalizes [Module 6 (Risk & EU AI Act)](./module-6-ai-risk-ethics-eu-ai-act.md) and [Module 17 (Global Regulation)](./module-17-global-ai-regulatory-landscape.md) into the *specific*, artifact-level controls a UK insurer needs — Lloyd's Blueprint Two model risk management, FCA Consumer Duty controls, the GDPR Article-22 per-use-case trigger table, PRA climate requirements — plus the pre-deployment hard-gate checklist and the phased PoC→scale implementation roadmap that carries a build safely to production. It also carries the 5-minute CXO demo script that wins the mandate.
>
> *Adapted and expanded from the ITC Infotech "GenAI Business Case Builder — Modules G & H" and the "Consulting-Grade Discovery Module — Part B."* **Informed analysis, not legal advice — confirm with counsel and your compliance function.**
>
> **The reality:** the UK insurance market has the most complex AI regulatory environment globally — **five overlapping frameworks**, each with specific AI requirements. A deployment that doesn't address all five is not deployable in a Lloyd's/FCA environment. BCG's rule: *"move fast but build trust"* — the compliance gate is the foundation of scalable deployment, not bureaucracy.

---

## Visual overview — the five overlapping UK/EU frameworks + the deployment gate

```mermaid
flowchart TD
    SYS["Insurance GenAI system"] --> FCA["FCA Consumer Duty (PS22/9)"]
    SYS --> EU["EU AI Act (high-risk?)"]
    SYS --> GDPR["GDPR / UK GDPR (Art. 22)"]
    SYS --> LL["Lloyd's Blueprint Two (MRM)"]
    SYS --> PRA["PRA (SS3/19, SS1/23 climate)"]
    FCA --> GATE{"Pre-deployment<br/>hard-gate checklist"}
    EU --> GATE
    GDPR --> GATE
    LL --> GATE
    PRA --> GATE
    GATE -->|all gates pass| GO["Go-live"]
    GATE -->|any hard gate fails| STOP["Blocked — remediate"]
```

---

## Playbook goal

Command the specific UK/EU insurance-AI regulatory controls and carry a deployment through the gated implementation roadmap: classify the applicable frameworks, apply Lloyd's MRM and Consumer Duty controls, map GDPR Article-22 triggers per use case, complete the pre-deployment hard-gate checklist, and run the six-phase (P0–P5) rollout with milestone gates, resourcing, and budget — then pitch it in a 5-minute CXO demo.

---

## G1 — The five overlapping frameworks

| Framework | Regulator | Applies to | Key GenAI requirements | Risk of non-compliance |
|---|---|---|---|---|
| **FCA Consumer Duty (PS22/9)** | FCA | All FCA-authorised insurers & distributors | Outcomes monitoring for AI-influenced decisions; vulnerable-customer identification; fair-value for embedded AI pricing; clear, non-misleading AI comms | FSMA s.55 enforcement; supervisory letter; business restriction; reputational damage |
| **EU AI Act (2024)** | EU / UK alignment | AI systems in scope for high-risk | High-risk classification for UW/claims AI; human oversight; technical documentation; post-market monitoring; EU-database registration | €30M or 6% global turnover (high-risk); market-access restriction |
| **GDPR / UK GDPR** | ICO | All processing of personal data | Art. 22 DPIA for solely-automated decisions with legal/significant effect; right to explanation; legitimate-interest assessment for fraud; data minimisation in prompts | £17.5M or 4% global turnover; enforcement notice; reputational damage |
| **Lloyd's Blueprint Two** | Lloyd's of London | All Lloyd's market participants | Model-risk-management framework covering LLMs; pre-deployment approval; ongoing monitoring; change control; data standards | Market-access restriction; performance-management action; syndicate enforcement |
| **PRA Climate Risk (SS3/19 + SS1/23)** | PRA / Bank of England | All PRA-regulated insurers | CAT-exposure AI models meet PRA stress-testing; climate risk systematically assessed in UW AI; ORSA integration | Supervisory action; capital-requirement uplift; board enforcement |

---

## G2 — Lloyd's Blueprint Two model risk management (LLMs must comply by 2025)

Every AI model used in underwriting or claims decisions must meet these MRM requirements (the operational, Lloyd's-specific expression of [Module 6 W41](./module-6-ai-risk-ethics-eu-ai-act.md)):

| MRM requirement | What's required | GenAI-specific consideration | Evidence |
|---|---|---|---|
| **Model inventory** | All models registered before deployment | LLMs registered as "judgement models"; base-model version recorded | Model ID, purpose, tier, owner, status |
| **Pre-deployment validation** | Independent validation of design, tests, controls before go-live | Report includes gold-test results, hallucination rate, bias results, guardrail effectiveness | Signed validation report from an *independent* reviewer (not the build team) |
| **Business approval** | Formal sign-off from business owner + compliance | CUO/CCO signature for UW/claims models; DPO sign-off if processing personal data | Approval memo: signatories, scope, conditions, review date |
| **Ongoing monitoring** | Performance tracked vs validated baseline | Monthly: accuracy, hallucination, override rate, demographic disparity; alert thresholds | Monitoring dashboard; alert log; escalation record |
| **Change control** | Material changes to model/prompt/data require re-validation | Prompt version control; regression test on every change; material change → full re-validation | Prompt version log; change-assessment form; re-validation report |
| **Periodic review** | Annual minimum vs original validation | Compare current accuracy/bias/hallucination to baseline; continue/amend/retire | Annual review; Model Risk Committee decision; board MRM summary |
| **Model retirement** | Formal decommissioning when replaced/retired | Data retention post-retirement; audit-trail preservation; transition plan | Decommissioning form; retention schedule; successor registration |

---

## G3 — FCA Consumer Duty compliance controls

Mandatory for any consumer-facing or consumer-affecting GenAI (ties to [Module 6 W40](./module-6-ai-risk-ethics-eu-ai-act.md), [Module 17 W109](./module-17-global-ai-regulatory-landscape.md), [Module 21](./module-21-conversational-voice-cx-ai.md)):

| Consumer Duty requirement | Control | Implementation in GenAI | Evidence |
|---|---|---|---|
| Good-outcomes monitoring | Systematic monitoring of AI-influenced outcomes | Weekly: sample AI-influenced decisions; monthly: outcomes by segment | Outcome dashboard; quarterly board report |
| Vulnerable-customer identification | Identify + appropriately serve | Vulnerability screener in all customer-facing AI; any indicator routes to a human | Vulnerability-flag log; handler review rate; supervisory evidence pack |
| Fair, clear, not misleading comms | Meet ICOBS clarity standards | All AI text reviewed vs ICOBS plain-language; consumer-panel test before deployment | Panel results; legal sign-off; complaint monitoring |
| Price & value assessment | Embedded AI pricing = fair value | Annual fair-value assessment; partner commission caps | Fair-value report; commission disclosure; product-governance minutes |
| FSMA regulated-advice boundary | No AI provides regulated advice | Guardrail detects + blocks recommendation language in customer-facing output — no exceptions | Guardrail tests (100% detection required); mystery shopping; attestation |
| Complaints handling | AI-influenced decisions have a documented human-review path | All declined/delayed/disputed decisions have a human escalation path; audit trail preserved | Complaints report; escalation rate; FOS trend; AI-attribution tagging |

---

## G4 — GDPR Article 22 — automated-decision triggers by use case

Article 22 applies when an automated system makes/significantly influences a decision with legal or similarly significant effect. Know *which* insurance use cases trigger it (this is the operational version of [Module 6 W40](./module-6-ai-risk-ethics-eu-ai-act.md)'s Art. 22 material):

| Use case | Art. 22 trigger? | DPIA? | Right to explanation | Human review | Consent basis |
|---|---|---|---|---|---|
| Claims STP (auto-close) | **YES** — legal effect on outcome | **Mandatory before deployment** | Customer can request explanation; AI must produce human-readable rationale | Customer can request human review of any STP decision | Legitimate interest (contract performance) + Art. 22 contract-necessity exception |
| Fraud scoring | **YES** — significant effect on claim | **Mandatory** | SIU must produce written score rationale on request | All fraud decisions made by a human SIU investigator; score is supporting evidence only | Legitimate interest (fraud prevention) + explicit DPO documentation |
| Coverage pre-assessment (FNOL) | **PARTIAL** — if relied on without human review | DPIA advised | Adjuster explains coverage with clause citations | Human adjuster makes the coverage decision; AI = pre-assessment only | Contract performance |
| UW appetite pre-screening | **PARTIAL** — if automated decline | DPIA required for automated decline | Broker can request written appetite rationale + citations | Automated decline requires human UW review before action; AI flags only | Contract performance + legitimate interest |
| Embedded offer personalisation | **NO** — commercial, not legal effect | DPIA advised (marketing) | Not required; good practice to provide product rationale | None for offer presentation; human involved in issuance | Explicit consent (PECR) + legitimate interest |
| Policy Q&A bot (agent-facing) | **NO** — informational | Not required | N/A — human agent decides | Agent makes all coverage decisions; bot = knowledge support | Legitimate interest |

**The pattern (from [Module 5](./module-5-ai-agents-agentic-workflows.md)/[Module 6](./module-6-ai-risk-ethics-eu-ai-act.md)):** the more a use case *decides* (vs *informs*), the harder the Article-22 obligations bite — which is exactly why this repo's UC1 puts an Article-22 human-review gate on every STP decision.

---

## G5 — Pre-deployment compliance checklist (no item incomplete at go-live)

| Compliance item | Framework | Gate | Owner |
|---|---|---|---|
| DPIA completed & signed by DPO | GDPR Art. 22 | **Hard** (automated decisions) | DPO |
| Lloyd's model-inventory registration | Blueprint Two | **Hard** (all models) | Model Risk Officer |
| Independent validation report | Blueprint Two | **Hard** (before business approval) | Independent reviewer |
| Bias-test battery passed (all 4 tests) | Consumer Duty + Equality Act | **Hard** (consumer-affecting) | AI Ethics lead |
| FSMA guardrail active & tested | FSMA + FCA ICOBS | **Hard** (customer-facing) | Compliance Officer |
| Vulnerability screener active | Consumer Duty | **Hard** (customer-facing) | Head of Customer Ops |
| Hallucination rate <2% | Lloyd's MRM + FCA | **Hard** | AI Engineering lead |
| Human-in-loop gates functional | EU AI Act + GDPR Art. 22 | **Hard** (high-risk) | Product Owner |
| Audit trail complete & queryable | All frameworks | **Hard** | Engineering + Compliance |
| Fair-value assessment complete | Consumer Duty | **Hard** (embedded) | Product Governance |
| Customer right-to-explanation documented | GDPR Art. 22 | **Hard** (automated decisions) | Legal + DPO |
| PRA climate-risk assessment (if applicable) | PRA SS3/19 | **Hard** (UW AI) | Chief Actuary |
| CCO/CUO business approval signed | Blueprint Two | **Hard** | CCO or CUO |
| Incident-response plan documented | All frameworks | Soft (90 days post go-live) | COO |

---

## H — Implementation roadmap: 6-week PoC → 18-week scale-up

**BCG's three most common failure modes:** (1) over-scoping the PoC (building the full system before proving the core hypothesis); (2) under-investing in change management; (3) skipping the compliance gate. This phased roadmap avoids all three. **McKinsey principle: "Think big, start small, scale fast."** The PoC proves *one* hypothesis on *one* use case for *one* team — the fatal mistake is building the full workbench in the PoC (spend 6 weeks, not 18 months, to learn the hypothesis fails).

```mermaid
flowchart LR
    P0["P0 · Foundation<br/>wk 1-4 · non-AI prereqs"] --> P1["P1 · PoC<br/>wk 5-10 · prove core hypothesis"]
    P1 -->|"GATE: KPIs pass + DPIA signed + bias pass"| P2["P2 · Pilot<br/>wk 11-16 · human scale"]
    P2 -->|"GATE: KPI up vs control + adoption >70% + no breach"| P3["P3 · Rollout<br/>wk 17-24 · full team"]
    P3 -->|"GATE: stable 4wk + Lloyd's approval"| P4["P4 · Scale<br/>wk 25-36 · production + adjacent"]
    P4 --> P5["P5 · Optimise & govern<br/>mo 9+ · sustain value"]
```

| Phase | Weeks | Focus (selected activities) | Exit gate |
|---|---|---|---|
| **P0 Foundation** | 1–4 | Standardised templates; consolidate KB (single source of truth); standard classification framework; CAT/postcode integration; DPIA first draft + Lloyd's inventory registration; assemble & label gold set (≥100 cases); appoint model/prompt/compliance owners *before any code* | Gold set complete; DPIA draft; model in inventory |
| **P1 PoC** | 5–10 | Build MVP of the *primary* component only; shadow-mode eval on 100–200 cases; bias battery (all 4) before any live user; usability test (3–5 experts); DPIA final + DPO signature; Evaluation Report v1 + go/no-go; present to CUO/CCO | All primary KPIs ≥ threshold **AND** DPIA signed **AND** bias passed |
| **P2 Pilot** | 11–16 | Deploy to 5–10 real users; supervised (human reviews every output); A/B vs control; weekly check-ins; telemetry live day 1; change-management plan; submit Lloyd's validation | Business KPIs up vs control (significant) **AND** adoption >70% **AND** no guardrail breach |
| **P3 Rollout** | 17–24 | Full user population; progressive human-in-loop reduction (auto-approve where confidence >0.92 **AND** severity LOW / limit <£5M); add secondary components; formal change mgmt; Lloyd's approval + CCO/CUO sign-off; activate AI operating model | Rollout KPIs stable 4 wks **AND** Lloyd's approval **AND** operating model active |
| **P4 Scale** | 25–36 | Full production all teams; begin adjacent use case (Claims→Fraud; UW→CAT); continuous improvement; broker/customer self-service; actual-vs-projected ROI report; annual MRM review | Actual ROI within 20% of projected; no regulatory findings |
| **P5 Optimise & govern** | Mo 9+ | Quarterly bias monitoring to Risk Committee; continuous A/B of prompt variants; model-tier refresh as costs fall; scale to new lines/geos; internal case study; annual fair-value + Consumer Duty board attestation | Sustained value; governance performing |

### Milestone gating, resourcing & budget (planning anchors)

- **Gating schedule:** each phase has a named gate owner and a "if gate fails" action (e.g., P1 fail → *stop and investigate; redesign; re-test before any pilot budget*; P2 fail → *root-cause; don't scale a broken tool*). Never wave a phase through.
- **Resource by phase (FTE, peaks at PoC):** AI/prompt engineer 0.2→**2**→1.5→1→0.5; domain expert 0.3→0.5→0.3→0.2→0.1; BA/PM 0.5→1→1→1→0.5; compliance/DPO 0.3→0.3→0.2→0.1→0.1; data engineer 0.5→1→0.5→0.3→0.2; UI/UX 0→0.5→0.5→0.3→0.1; exec sponsor ~0.05 throughout. **Total ≈ 1.8 → 5.35 (PoC) → 4.05 → 3.0 → 1.55.**
- **Budget by phase (illustrative):** P0 £53k · P1 PoC £143k · P2 Pilot £110k · P3 Rollout £114k → **cumulative to end of rollout ≈ £420k** (this is the "build cost" in the [Module 26](./module-26-business-case-value-engineering.md) ROI model); annual steady-state ≈ £143k/yr (the "annual run cost"). Present break-even from *project start* (Mo 6–8 conservative), noting benefits begin at P2 (pilot).

---

## The 5-minute CXO demo script (Cyber UW Workbench showcase)

The artifact that converts discovery + business case into a signed mandate. Structure: cost of inaction → live wow moment → trust/evidence → compliance win → ROI + the ask.

| Minute | What you show | What you say (essence) |
|---|---|---|
| 0:00–0:40 | Slide: the cost of slow cyber UW | "Cyber premium is £18B, growing 25%/yr; your capacity hasn't. Every 90-min submission is one a competitor quotes faster. Here's the bottleneck." |
| 0:40–2:00 | **Live demo:** company + threat-intel lookup | "I submit a cyber questionnaire for a UK retailer. [Submit]. In 8 seconds: breach history, sector threat-actor profile, current ransomware exposure, controls-gap analysis vs their answers. That replaced 35 minutes." |
| 2:00–3:00 | Evidence panel + controls-gap report | "Every answer is **cited** — threat actors from live MITRE ATT&CK, controls gaps mapped to ISO 27001/CIS. Nothing invented. If it can't cite a source, it says so and escalates to you." |
| 3:00–4:00 | Warranty enforcement in the quote drafter | "On quote generation it checks all 14 mandatory cyber warranties and *won't generate the letter* until they're confirmed — eliminating the omission that caused your last two coverage disputes." |
| 4:00–5:00 | Slide: ROI + the ask | "Shadow test on 50 submissions: decision time −68%, threat research 20→<2 min, zero warranty omissions. Projected £935k/yr. **I need 6 underwriters, 90 days, and your cyber-questionnaire library. Can we agree that today?**" |

*(The ask is specific and forces a decision — the antithesis of "let us review and come back," per [Module 26](./module-26-business-case-value-engineering.md)'s 7-slide deck.)*

---

## Practice drill

For one repo use case: (1) classify which of the five frameworks apply and why; (2) fill the GDPR Art. 22 row (trigger? DPIA? explanation? human review? consent basis?); (3) complete the pre-deployment hard-gate checklist with owners; (4) lay out the P0–P5 roadmap with the exit gate for each phase; (5) draft a 5-minute CXO demo script for it.

## Defense drill

*A CRO: "This claims-STP tool will get us an FCA and ICO enforcement action."* Respond with the specific controls: Article-22 human-review gate + DPIA + right-to-explanation; Consumer Duty outcomes monitoring + vulnerability screener; Lloyd's MRM validation + monitoring; the hard-gate checklist that blocks go-live until all are green. Name the residual risk and how it's monitored — then give three mitigation options if any gate can't yet be met.

---

## Module 27 exit checklist

- [ ] I can classify which of the five UK/EU frameworks apply to any insurance AI system. **(L4)**
- [ ] I can apply Lloyd's Blueprint Two MRM (inventory → validation → approval → monitor → change control → review → retire). **(L4)**
- [ ] I can map GDPR Article-22 triggers per use case and design the required controls. **(L4)**
- [ ] I can complete the pre-deployment hard-gate checklist and block go-live until green. **(L4)**
- [ ] I can run the P0–P5 implementation roadmap with gates, resourcing, and budget. **(L4)**
- [ ] I can deliver a 5-minute CXO demo that ends in a specific ask. **(L4)**

---

## Part VI complete

Five applied playbooks — **Discovery → Hypothesis & Experiment Design → Solution Architecture & Build → Business Case & Value Engineering → Risk, Compliance & Deployment Governance** — give you the *repeatable consulting delivery kit* for any insurance AI/GenAI engagement, from a client's first "AI could help" to a governed, value-proven, regulator-ready production system. Combined with Parts I–V, you now hold both the *knowledge* and the *operating instruments* of a top-tier insurance AI advisor.

← Back to **[Roadmap Home](./README.md)**
