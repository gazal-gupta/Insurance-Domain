# Module 33 — Responsible AI: Fairness, Bias & Explainability Engineering

**Part VIII · Advanced Practitioner Modules · Field reference**

> **[Module 6](./module-6-ai-risk-ethics-eu-ai-act.md) taught the *principles and regulation* of fairness and explainability. This module is the *engineering* — the hands-on techniques to actually measure bias, mitigate it, and produce truthful explanations.** In regulated insurance, "we take fairness seriously" is worthless without the technical capability to test disparate impact, apply mitigations, quantify the fairness-accuracy trade-off, and generate audience-appropriate explanations that stand up to a regulator. This module makes you the person who can *do* responsible AI, not just talk about it.
>
> **The reframe:** *fairness is not a checkbox — it's a measured, mitigated, monitored, and defended engineering property, involving an explicit value choice that the business (not the data scientist) must own.*

---

## Visual overview — the fairness engineering loop

```mermaid
flowchart LR
    D["Data + model"] --> M["Measure bias<br/>(multiple metrics, protected groups)"]
    M --> CH{"Disparity beyond threshold?"}
    CH -->|no| MON["Monitor in production"]
    CH -->|yes| MIT["Mitigate<br/>pre / in / post-processing"]
    MIT --> TO["Quantify fairness-accuracy trade-off"]
    TO --> OWN["Business owns the value choice"]
    OWN --> MON
    MON -->|drift| M
```

---

## Module goal

Command the practical toolkit of responsible AI: bias measurement (multiple fairness metrics and the impossibility result), proxy-discrimination detection, mitigation techniques (pre/in/post-processing), the fairness-accuracy trade-off, and explainability engineering (SHAP/LIME/counterfactuals for ML; grounding/citations for LLMs) — with audience-segmented explanations and a monitoring regime.

---

## 1. Measuring bias — the metrics and the impossibility

Fairness is measured, not asserted. Know the core metrics and *why they conflict* ([Module 6 W39](./module-6-ai-risk-ethics-eu-ai-act.md)):

| Fairness metric | Definition (plain) | Insurance tension |
|---|---|---|
| **Demographic parity** | Equal positive rates across groups | Conflicts with risk-based pricing (groups have different true risk) |
| **Equalized odds** | Equal true-positive *and* false-positive rates across groups | Hard when base rates differ |
| **Equal opportunity** | Equal true-positive rate across groups | Misses a class of claimants equally |
| **Calibration** | A score means the same thing across groups | Often what actuaries defend |
| **Disparate impact ratio** | Ratio of favorable outcomes (the US "80% rule" heuristic) | The US regulator's lens ([M17 W108](./module-17-global-ai-regulatory-landscape.md)) |

**The impossibility result:** when base rates differ across groups, you *cannot* satisfy calibration and equalized odds simultaneously. **Fairness is therefore a choice among trade-offs** — the practitioner surfaces the options and quantifies each; the *business and legal owners* pick the definition. Making that choice explicit (and documenting who made it) is the mature move.

---

## 2. Proxy-discrimination detection

The insurance-specific danger: a model uses no protected attribute but learns a *proxy* (postcode→ethnicity, occupation/name→gender). Detection techniques:
- **Correlation/mutual-information analysis** between features and protected attributes.
- **"Predict the protected attribute"** test — if a model can predict ethnicity from your features, those features encode it.
- **Feature-importance by group** — does a feature drive outcomes differently across groups?
- **Redlining tests** — geographic disparate impact analysis.

**Consulting insight:** removing the protected attribute is *not* debiasing — the proxies remain. You must test *outcomes*, not just inputs ([M13 W80](./module-13-line-of-business-deep-dives.md) health-algorithm lesson, [Appendix G](./appendix-g-failure-case-library.md)).

---

## 3. Mitigation techniques (pre / in / post-processing)

| Stage | Technique | What it does | Trade-off |
|---|---|---|---|
| **Pre-processing** | Reweighing, resampling, disparate-impact removal, learning fair representations | Fix the *data* before training | May reduce accuracy; changes the training distribution |
| **In-processing** | Fairness constraints/regularizers, adversarial debiasing, monotonic constraints | Fix the *model* during training | More complex; needs the protected attribute at train time |
| **Post-processing** | Group-specific thresholds, calibrated equalized odds, reject-option classification | Fix the *outputs* after training | Uses group membership at decision time — legally sensitive |

**The threshold is a policy lever** ([M1 W3](./module-1-ai-ml-dl-genai.md)): adjusting decision thresholds per group can equalize outcomes but *uses* the protected attribute — a legal/ethical decision, not a technical one.

---

## 4. The fairness-accuracy trade-off (quantify it, don't hide it)

Every mitigation costs something. The deliverable is a **frontier**: plot accuracy vs. each fairness metric across mitigation options, so the business can choose the operating point *knowingly*. "We can achieve demographic parity at a 3% accuracy cost, or equal-opportunity at 1% — here's the frontier, which do you choose and why?" This is peak responsible-AI consulting: turning an ethical question into an explicit, owned, documented business decision.

---

## 5. Explainability engineering

Different audiences need different explanations ([M6 W40](./module-6-ai-risk-ethics-eu-ai-act.md)):

| Technique | For | Audience |
|---|---|---|
| **Intrinsic** (GLM coefficients, rules, monotonic models) | Transparent-by-construction models | Regulator, actuary |
| **SHAP** | Feature attribution for any model (esp. tree ensembles) | Underwriter, model validator |
| **LIME** | Local approximation of a black box | Analyst |
| **Counterfactuals** | "What would change the decision?" | Customer ("if your excess were £X…"), appeals |
| **For LLMs** | Grounding + citations + the reasoning panel (SHAP doesn't apply) | All ([M4](./module-4-rag-vector-databases.md)) |

**The truthfulness trap:** a post-hoc explanation can be *plausible but not faithful* to the model's actual reasoning. Prefer intrinsically interpretable models for high-stakes decisions, and validate that explanations actually reflect the model ([Appendix G](./appendix-g-failure-case-library.md) G7). For LLMs, "explanation" = *what source grounded this*, not a generated rationalization.

---

## 6. The responsible-AI operating regime

- **Pre-deployment:** bias test battery (multiple metrics × protected groups), the trade-off frontier, the documented value choice, explainability validation.
- **In-production:** monitor disparity over time (drift can *introduce* bias), log decisions + explanations, capture appeals ([M27 G3](./module-27-risk-compliance-deployment-governance.md), [M30](./module-30-data-infrastructure-engineering.md)).
- **Governance:** an AI ethics lead signs off; the business owns the fairness definition; the whole thing feeds the model-risk file ([M6 W41](./module-6-ai-risk-ethics-eu-ai-act.md), [M27 G2](./module-27-risk-compliance-deployment-governance.md)).

---

## Worked example — fairness-testing UC3 (Fraud) or UC4 (Pricing)

For UC3 fraud scoring: (1) measure disparate impact across postcode-quintile and age-band (per [M26](./module-26-business-case-value-engineering.md)'s fraud KPI scorecard: <15% postcode variance, <20% age variance); (2) run the "predict the protected attribute" proxy test on the feature set; (3) if disparity exceeds threshold, apply reweighing (pre) or threshold adjustment (post) and quantify the recall cost; (4) present the trade-off frontier to the SIU/compliance owner; (5) monitor quarterly (the scorecard's bias-audit cadence). Note: a fraud model trained on *historical SIU referrals* risks learning who gets *investigated*, not who commits fraud — a label-bias trap ([Appendix G](./appendix-g-failure-case-library.md) G3).

---

## Practice drill

On a public dataset with a protected attribute: (1) train a model; (2) compute 4 fairness metrics and show they conflict; (3) run a proxy-detection test; (4) apply one mitigation from each stage and plot the fairness-accuracy frontier; (5) produce three explanations of one decision (customer / underwriter / regulator).

## Defense drill

*"Just remove race and postcode and the model is fair."* Explain why input-removal ≠ fairness (proxies, label bias, outcome disparity), present the multi-metric outcome test + impossibility result, name the value choice and who must own it, and give three mitigations with their accuracy costs.

---

## Module 33 exit checklist

- [ ] I can measure bias with multiple metrics and explain why they can't all hold. **(L4)**
- [ ] I can detect proxy discrimination via outcome and "predict-the-attribute" tests. **(L4)**
- [ ] I can apply pre/in/post-processing mitigations and quantify the fairness-accuracy frontier. **(L4)**
- [ ] I surface the fairness value choice and assign it to the business/legal owner. **(L4)**
- [ ] I produce faithful, audience-segmented explanations (and know when post-hoc explanations lie). **(L4)**

→ Next: **[Module 34 — AI Evaluation & QA Engineering](./module-34-ai-evaluation-qa-engineering.md)**
