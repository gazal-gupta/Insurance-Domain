# Module 6 — AI Risk, Ethics & the EU AI Act

**Weeks 37–42 · Months 9–10 · The Governance Moat**

> **Why this is where consultants get paid the most:** Any competent engineer can build an insurance chatbot. Almost none can stand in front of a regulator, a Chief Risk Officer, and a board and say *"here is exactly how this system is classified under the EU AI Act, here is the risk file, here are the controls, here is the residual risk, and here is why it's defensible"* — and mean it. That is the scarce, high-margin skill. Insurance is one of the most regulated industries on earth; AI regulation is arriving fast; and the people who can navigate both command premium fees. **This module turns you from "AI-literate" into "AI-defensible."**
>
> **Disclaimer to internalize (and to say to clients):** you are becoming a highly informed advisor, *not* a lawyer. The consulting move is to structure the problem rigorously and know when to pull in legal counsel — never to give legal advice you're not qualified to give. Knowing that boundary is itself a mark of seniority.

---

## Visual overview — EU AI Act risk-tier classification

```mermaid
flowchart TD
    SYS["AI system"] --> Q1{"Unacceptable use?<br/>social scoring, manipulation"}
    Q1 -->|yes| P["PROHIBITED"]
    Q1 -->|no| Q2{"Annex III high-risk?<br/>e.g. life/health pricing"}
    Q2 -->|yes| H["HIGH-RISK<br/>full obligations"]
    Q2 -->|no| Q3{"Interacts with people?<br/>chatbot, generated content"}
    Q3 -->|yes| L["LIMITED<br/>transparency duties"]
    Q3 -->|no| M["MINIMAL<br/>no specific duties"]
```

*Classification before recommendation — again. Life & health risk-assessment/pricing lands in HIGH-RISK, which reframes an insurer's whole AI portfolio.*

## Module goal

Be able to (1) classify any insurance AI system under the EU AI Act and adjacent regimes, (2) run a model-risk assessment and build a risk file, (3) reason through fairness, bias, transparency, and accountability with rigor, and (4) *defend a design to a hostile regulator or risk committee* with three mitigation options for every objection. This module is the connective tissue that makes everything in Modules 1–5 deployable in the real, regulated world.

---

## Weekly plan

### Week 37 — The AI risk landscape & why insurance is special

**Theme:** The full taxonomy of AI risk, and the specific regulatory gravity of insurance.

**Objectives:**
- Enumerate the categories of AI risk and map each to an insurance consequence.
- Explain why insurance sits under multiple overlapping regimes at once.

**Concepts to master:**
- **AI risk taxonomy:** accuracy/reliability, hallucination, bias/discrimination, privacy/data protection, security (injection, exfiltration), transparency/explainability, accountability, robustness/drift, third-party/model-supply-chain, systemic/concentration, and conduct/customer-harm risk.
- **The regulatory stack over an EU/UK insurer:** the **EU AI Act** (horizontal AI law) *plus* **GDPR** (data + automated decisions, Art. 22) *plus* insurance conduct rules (EU IDD; UK FCA **Consumer Duty**, ICOBS; **Solvency II** model governance; **Senior Managers & Certification Regime/SM&CR**) *plus* anti-discrimination law. AI governance in insurance is the *intersection* of all of these.
- **Model risk** as a discipline (long predating GenAI — actuaries and banks have SR 11-7 / model-risk-management frameworks; GenAI extends them).

**Insurance application:**
- For each repo use case, list the top three risks and which regime governs each: UC1 claims decisions → Art. 22 + Consumer Duty + EU AI Act; UC3 fraud → fairness/discrimination + data protection; UC4 pricing → fairness + Solvency II model governance.

**Consulting lens:**
- **The risk register as an engagement artifact.** Introduce the risk register (risk → likelihood × impact → owner → control → residual). This single document is the backbone of every AI-governance engagement.

**Lab / build:**
- Build a risk register for UC1 (or UC3): 10+ risks, scored, with mapped regimes and current repo controls.

**Weekly deliverable:**
- An "AI risk taxonomy for insurance" one-pager + a populated risk register for one use case.

**Defense drill:**
- *"AI is just software, our existing controls cover it."* Give three ways AI risk differs from traditional software risk (non-determinism, emergent behavior, drift, data-driven bias) and three governance additions needed.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 38 — The EU AI Act, deeply

**Theme:** The world's most consequential AI law, decoded for insurance. This is the week that most differentiates you.

**Objectives:**
- Classify any AI system into the Act's risk tiers and state the obligations that follow.
- Identify which insurance uses are **high-risk** and what that triggers.

**Concepts to master:**
- **Risk-based structure:** **Prohibited** (unacceptable risk — e.g., social scoring, certain manipulative/biometric uses), **High-risk** (strict obligations), **Limited/transparency-risk** (disclosure duties, e.g., "you're talking to AI"), **Minimal** (unregulated).
- **The insurance high-risk trigger:** **AI used for risk assessment and pricing in life and health insurance is explicitly listed as high-risk** in Annex III. Know this cold — it's the fact that reframes an insurer's whole AI portfolio. Creditworthiness/credit-scoring is likewise high-risk (relevant to some insurance-adjacent flows).
- **High-risk obligations:** risk management system, data governance (quality, bias mitigation), technical documentation, record-keeping/logging, transparency to users, **human oversight**, accuracy/robustness/cybersecurity, conformity assessment, registration.
- **GPAI (general-purpose AI / foundation model) rules** and obligations flowing to model providers vs. **deployers** (insurers are usually *deployers* — know your obligations in that role).
- **Timeline & phasing:** prohibitions first, GPAI obligations, then high-risk obligations phasing in; penalties (up to the higher of a large % of global turnover or a fixed cap). Know it's *staged*, not all-at-once.
- **Extraterritoriality** — it applies if your AI's output is used in the EU, even from outside.

**Insurance application:**
- Classify each repo use case: UC4 underwriting/pricing (for life/health) → **high-risk**; UC1 claims → assess against Annex III and Art. 22; UC2 policy chatbot → **transparency-risk** (must disclose it's AI) unless it strays into high-risk decisions; UC3 fraud → assess (fundamental-rights impact). For the high-risk ones, list the obligations and check them against the repo's existing controls (audit log, human-review gate, deterministic decisions, explainability panels).

**Consulting lens:**
- **The classification memo** is the flagship deliverable: system → tier → obligations → gap analysis → remediation plan. Producing a defensible one for a client is a five-figure piece of work. This week you learn to produce it.

**Lab / build:**
- Write a full EU AI Act classification memo for UC4 (underwriting/pricing): tier, rationale (Annex III), obligations, gap analysis vs. repo controls, and a remediation roadmap.

**Weekly deliverable:**
- **The EU AI Act classification memo** for one high-risk repo use case. A cornerstone portfolio piece.

**Defense drill (major):**
- *A regulator: "Your pricing AI — is it high-risk, and are you compliant?"* Answer with the Annex III classification, the obligations, your evidence of compliance (data governance, human oversight, logging, documentation), and honest gaps with a remediation timeline.

**Time budget:** Concept 4h · Lab 3h · Synthesis 1h · Artifact 1h.

---

### Week 39 — Fairness, bias & discrimination in insurance AI

**Theme:** The hardest, most consequential ethics problem in insurance — because insurance *is* legalized discrimination (by risk), and the line to *illegal* discrimination is subtle.

**Objectives:**
- Distinguish legitimate risk-based differentiation from unlawful/proxy discrimination.
- Measure bias with multiple fairness metrics and explain why they can't all be satisfied at once.

**Concepts to master:**
- **The insurance paradox:** pricing by risk is the business model and is lawful; discriminating by protected characteristics (or proxies for them) is not. Postcode as a proxy for ethnicity; occupation/name as proxies; the **proxy-discrimination** problem that AI *amplifies* by finding subtle correlations.
- **Fairness definitions:** demographic parity, equalized odds, equal opportunity, calibration — and the **impossibility result** (you cannot satisfy all simultaneously when base rates differ). Fairness is a *choice among trade-offs*, not a switch.
- **Bias sources:** biased training data (historical claims reflect historical inequity), sampling, label bias, feedback loops, aggregation.
- **Mitigations:** pre-processing (reweighing, debiasing data), in-processing (fairness constraints), post-processing (threshold adjustment); protected-attribute handling; **fairness–accuracy trade-off**.
- **Legal frame:** anti-discrimination law, the EU AI Act's data-governance/bias duties, and *price-walking / fair-value* rules (FCA) — bias in *inertia pricing*, not just risk pricing.

**Insurance application:**
- Interrogate UC4 pricing and UC3 fraud for proxy-discrimination risk: could a fraud model learn to over-flag a demographic because historical SIU referrals were biased? Design a fairness-testing protocol (metrics, protected groups, thresholds, monitoring).

**Consulting lens:**
- **Reframe "is it fair?" into "fair by which definition, at what accuracy cost, defensible to whom?"** Present a fairness-metric dashboard and force the *business/legal* owner (not the data scientist) to choose the definition. This move — surfacing an unavoidable value choice and assigning ownership — is peak consulting maturity.

**Lab / build:**
- On a public dataset with a protected attribute, train a model and compute 3–4 fairness metrics; show they conflict; apply one mitigation and quantify the accuracy cost. Feel the impossibility result.

**Weekly deliverable:**
- A "fairness testing & monitoring protocol for insurance pricing/fraud models," including the metric-choice governance step.

**Defense drill (major):**
- *A journalist/regulator: "Your AI charges minority postcodes more."* Separate legitimate risk-differentiation from proxy discrimination, present your fairness testing evidence, name the trade-off you chose and who owns it, and give three remediation options.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 40 — Explainability, transparency & accountability

**Theme:** "The AI decided" is never an acceptable answer in insurance. How to make decisions explainable, contestable, and owned.

**Objectives:**
- Provide model- and decision-level explanations appropriate to the audience.
- Design accountability: who owns an AI decision, and how a customer contests it.

**Concepts to master:**
- **Explainability techniques:** intrinsic (GLMs, rules — transparent by construction) vs. post-hoc (**SHAP**, LIME, counterfactuals); global vs. local explanations; **for LLMs**, explanation = grounding + citations + the reasoning/Explain panel, not SHAP.
- **Transparency duties:** telling customers they're dealing with AI (EU AI Act limited-risk; Consumer Duty), meaningful information about automated decisions (GDPR Art. 13–15, 22), and a **right to human review / to contest**.
- **Accountability & governance:** clear ownership (SM&CR-style senior accountability), model inventories, sign-off, change control, incident response.
- **The right explanation for the right audience:** a customer needs "here's why and how to appeal"; an underwriter needs feature attributions; a regulator needs the risk file and audit trail.

**Insurance application:**
- The repo's Explain panels + audit log + human-review gate *are* an accountability architecture — map them to the GDPR Art. 22 "meaningful information + right to human review" requirement. Design the customer-facing "why was my claim/quote decided this way, and how do I appeal?" explanation for UC1/UC4.

**Consulting lens:**
- **Explainability is audience-segmented and is a design requirement, not an afterthought.** Present an "explainability matrix": audience × decision type × explanation form × regulatory driver. This is a reusable, high-value artifact.

**Lab / build:**
- Produce three explanations of one automated decision (a declined claim or a loaded premium): one for the customer, one for the underwriter/handler, one for the regulator/audit file — each drawn from the same underlying evidence.

**Weekly deliverable:**
- An "explainability & accountability design" for one use case, including the customer appeal path and the senior-accountability mapping.

**Defense drill:**
- *"A customer demands to know why the AI declined them."* Provide the layered explanation, the human-review/appeal path, the accountable owner, and three ways you ensure the explanation is truthful (not a plausible-sounding post-hoc story).

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 41 — Model risk management, MLOps/LLMOps governance & the AI risk operating model

**Theme:** From per-model controls to an enterprise-wide AI governance operating model — the CRO's agenda.

**Objectives:**
- Design an end-to-end AI/model-risk lifecycle and governance operating model for an insurer.

**Concepts to master:**
- **Model lifecycle governance:** intake/inventory → risk-tiering → development standards → validation (independent) → approval → deployment → monitoring (drift, performance, fairness) → periodic review → decommissioning. (The banking **three-lines-of-defense** + independent model validation, adapted for GenAI.)
- **LLMOps/GenAI-specific additions:** prompt versioning & testing, eval gates before deploy, hallucination/faithfulness monitoring, red-teaming, vendor/model-change management (a provider silently updating a model = uncontrolled change).
- **AI governance operating model:** an AI risk committee, roles/RACI, policy, standards, an approved-use catalogue, a model/AI inventory, incident response, and board reporting.
- **Third-party & concentration risk:** dependence on a few foundation-model providers; contractual, exit, and continuity considerations.

**Insurance application:**
- Design the target AI governance operating model for a mid-size insurer running UC1–UC4: committee, RACI, tiering policy, eval/red-team gates, monitoring, inventory, incident playbook. Show how the repo's audit-log/eval/human-gate patterns become *organizational* controls, not just code.

**Consulting lens:**
- This *is* the flagship transformation engagement: **stand up AI governance.** Present a maturity model (ad-hoc → managed → governed → optimized) and a 12-month roadmap to move a client up it. Extremely sellable.

**Lab / build:**
- Draft the AI governance operating model: an org chart, a RACI, a one-page AI risk policy, a model-intake/risk-tiering template, and a deployment gate checklist.

**Weekly deliverable:**
- An "AI Governance Operating Model & Maturity Roadmap" for an insurer. Cornerstone portfolio piece.

**Defense drill:**
- *A board asks: "Who is accountable if our AI causes harm, and how would we even know?"* Present the operating model, the accountable owner, the monitoring/incident path, and three governance gaps you'd close first.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 42 — Module 6 capstone: the AI Risk & Compliance File + regulator defense

**Theme:** Assemble a complete, defensible governance file for a real system and defend it live.

**Objectives:**
- Produce a full risk-and-compliance file for one high-risk repo use case and survive a regulator-panel grilling.

**Lab / build (capstone):**
- For UC4 (pricing/underwriting — the clearest high-risk case) assemble the complete file: EU AI Act classification memo, risk register, data-governance & bias-testing evidence, explainability & accountability design, human-oversight design, model-risk lifecycle controls, monitoring plan, incident playbook, and a residual-risk statement. Cross-reference the actual repo controls that satisfy each requirement, and flag every gap with a remediation plan.

**Weekly deliverable (MODULE 6 CAPSTONE):**
- **"AI Risk & Compliance File: [Underwriting/Pricing System]"** — a board- and regulator-ready governance dossier. This is arguably your single most valuable portfolio artifact for consulting credibility.

**Defense drill (module-level):**
- Full mock regulatory/risk-committee hearing: five-to-seven hostile questions — classification, bias evidence, Art. 22 human review, explainability truthfulness, monitoring/drift, incident response, residual risk. Every answer structured, evidence-backed, and offering options where judgment is involved. This is the ultimate "defend against any AI problem" rehearsal. Score with [Appendix D](./appendix-d-defense-drills-and-assessment.md).

**Time budget:** Concept 1h · Capstone lab 6h · Synthesis 2h.

---

## Module 6 exit checklist

- [ ] I can classify any insurance AI system under the EU AI Act and state its obligations. **(L3/L4)**
- [ ] I know insurance pricing/underwriting for life & health is high-risk (Annex III) and what that triggers. **(L1/L3)**
- [ ] I can measure bias with multiple metrics, explain the impossibility result, and assign the value-choice. **(L4)**
- [ ] I can produce audience-segmented explanations and a customer appeal path. **(L3)**
- [ ] I can design an AI governance operating model and maturity roadmap. **(L3/L4)**
- [ ] I built a full risk-and-compliance file and survived a mock regulator hearing. **(L4)**

→ Next: **[Module 7 — GenAI Economics & ROI](./module-7-genai-economics-roi.md)**
