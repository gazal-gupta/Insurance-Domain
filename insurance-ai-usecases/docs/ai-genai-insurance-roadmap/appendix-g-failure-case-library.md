# Appendix G — The Failure Case Library

**You learn more from dissecting disasters than from admiring successes.** This library collects real, publicly-reported AI/algorithmic failures relevant to insurance and financial services, each dissected into: *what happened → root cause → the control that would have prevented it → the roadmap lesson.* Study these until the failure patterns are reflexive — because in a defense drill, "here's the failure mode we designed against, and here's the real case where it went wrong" is the most powerful, credible thing you can say.

> **Sourcing & framing note:** these are drawn from public reporting, academic studies, litigation, and regulatory actions, and are used here for educational analysis. Details are summarized; some are simplified or presented as illustrative patterns. Always check the primary source before citing specifics to a client — and describe them as *lessons*, not as accusations. The *pattern* is the durable asset.

---

## How to use this library

- **Map each failure to a roadmap module** — every one traces to a control you learned (grounding, fairness testing, human oversight, monitoring, governance).
- **Run each as a defense drill** (Appendix D): "how would you prevent this?" → three-layer answer.
- **Add your own** — when a new AI failure hits the news, dissect it in this format. Building this library is an ongoing mastery exercise (and a frontier-sensing habit, Module 12).

---

## Part 1 — Bias & discrimination failures

### G1. Health-care algorithm that under-served Black patients
- **What happened:** A widely-used US health-care risk-prediction algorithm (studied in a 2019 *Science* paper) systematically under-referred Black patients to care-management programs relative to equally-sick white patients.
- **Root cause:** It used *health-care cost* as a proxy for *health need*. Because less money was historically spent on Black patients (for reasons including access inequity), the model learned they were "lower need" — a textbook **proxy-discrimination / label-bias** failure.
- **Control that would have prevented it:** Choosing the *right* target variable (actual health need, not cost); outcome-based fairness testing across protected groups *before* deployment (Modules 6, 17).
- **Roadmap lesson:** The label is a design choice with fairness consequences (Module 1, 6). A model can discriminate badly while using no protected attribute at all.

### G2. Alleged gender disparity in credit-limit decisions
- **What happened:** A major card product faced a public/regulatory storm (2019) over allegations that women received lower credit limits than men with similar profiles.
- **Root cause (as reported):** Opaque algorithmic decisions with no adequate explanation available to customers or, apparently, front-line staff — an **explainability + governance** failure, whatever the underlying statistics.
- **Control:** Explainability (SHAP/reason codes), a customer-facing "why" + appeal path, and pre-deployment disparate-impact testing (Modules 6, 40, 17-US).
- **Roadmap lesson:** *Even if* a model is defensible, the inability to *explain* a decision is itself a fatal, headline-making failure. Explainability is a requirement, not a nice-to-have.

### G3. Automated hiring tools that discriminated (age/gender)
- **What happened:** Recruiting AI tools have repeatedly been found to disadvantage protected groups (a large retailer scrapped a résumé-screener that penalized women; a tutoring firm settled a regulator claim over age-based auto-rejection).
- **Root cause:** Training on historically-biased outcomes; the model learned to replicate past discrimination.
- **Control:** Bias testing, careful target/feature selection, and *not* automating consequential decisions without oversight (Modules 6, 15).
- **Roadmap lesson (insurance):** Any model trained on historical human decisions (SIU referrals, declines, claims outcomes) risks laundering past bias — a direct warning for UC3/UC4-type systems.

---

## Part 2 — Automated-decision & denial-of-care failures

### G4. Automated claim / care-denial systems under litigation
- **What happened:** Multiple US health insurers faced lawsuits alleging that algorithms were used to deny claims or post-acute care at scale, with little individualized human review (reported cases involving a care-prediction tool and a rapid claims-review system).
- **Root cause:** Automating a **consequential, legal-effect decision** (denying care/claims) without meaningful human review — the exact thing GDPR Art. 22 / EU AI Act human-oversight rules (and basic conduct sense) forbid.
- **Control:** Meaningful human-in-the-loop on every adverse decision; the "legal effect" line (Modules 5, 6); UC1's Article-22 human-review gate is the *positive pattern*.
- **Roadmap lesson:** This is the **denial-of-care / denial-of-claim third rail** (Module 13 health). Automate the paperwork; never autonomously automate the adverse decision. The single most important insurance-AI failure pattern to internalize.

### G5. Government automated debt/fraud systems (Robodebt; welfare-fraud algorithms)
- **What happened:** Large-scale automated debt-recovery and welfare-fraud-detection programs (in Australia and the Netherlands) wrongly accused thousands, caused severe harm, and were ruled unlawful/discriminatory.
- **Root cause:** Flawed logic + reversed burden of proof + no adequate human review + discriminatory targeting — automation of high-stakes decisions at scale with inadequate governance and appeal.
- **Control:** Human oversight, contestability/appeal, fairness testing, and *not* scaling a flawed automated decision (Modules 6, 17).
- **Roadmap lesson:** Scale multiplies harm. A wrong automated decision run at population scale is a catastrophe, not a bug ticket — the reliability-decay-at-scale argument made real (Module 5).

---

## Part 3 — Hallucination & conversational-AI failures

### G6. Chatbot gives wrong info; company held liable
- **What happened:** A tribunal (2024) held an airline responsible for its customer-service chatbot giving a passenger incorrect information about bereavement fares; "the chatbot said it" was not a defense.
- **Root cause:** An ungrounded conversational agent fabricated/misstated policy; no guardrail against confidently-wrong answers.
- **Control:** RAG grounding + abstention, the advice/accuracy boundary, and accepting that **you are liable for your bot's statements** (Modules 4, 21).
- **Roadmap lesson (insurance):** A servicing bot that misstates coverage is a *conduct* and *liability* event (Modules 4, 21). Grounding + abstention isn't optional; the company owns every word the bot says.

### G7. Professional use of hallucinated content (fake legal citations)
- **What happened:** Professionals (notably lawyers, 2023 onward) submitted GenAI-produced documents containing fabricated citations/facts, with sanctions and reputational damage.
- **Root cause:** Trusting ungrounded LLM output as fact; no verification (Module 2 — hallucination is intrinsic).
- **Control:** Grounding, human verification of any factual/consequential output, and "reasoning ≠ verification" discipline (Modules 2, 3).
- **Roadmap lesson:** For any factual/regulated output (coverage, legal, medical, numeric), grounding + human verification is mandatory. Fluency is not accuracy.

---

## Part 4 — Overconfidence, automation & operational failures

### G8. Algorithmic pricing/valuation overconfidence (iBuying write-down)
- **What happened:** A major home-buying business wound down its algorithmic house-buying arm (2021) after model-driven overpaying led to large losses and inventory write-downs.
- **Root cause:** Over-trusting a predictive pricing model in a shifting market; **data/concept drift** and insufficient humility about model error (Module 1).
- **Control:** Drift monitoring, human guardrails on high-stakes automated pricing, conservative error margins, and scenario stress-testing (Modules 1, 7, 16).
- **Roadmap lesson (insurance):** Directly analogous to automated underwriting/pricing — a confident model in a changing risk landscape can underwrite the business into a loss. Monitor drift; keep human guardrails on high-stakes pricing (Module 16).

### G9. Automated-system blast-radius (algorithmic trading glitch)
- **What happened:** A trading firm (2012) lost ~$440M in ~45 minutes due to a runaway automated system — not AI, but the canonical *automation blast-radius* case.
- **Root cause:** An automated system acting fast at scale with inadequate kill-switches/controls.
- **Control:** Rate/spend limits, kill-switches, human circuit-breakers, and bounded autonomy (Module 5 agent safety; Module 18).
- **Roadmap lesson:** As insurers give agents more autonomy and tools (payments, communications), the blast-radius discipline (least privilege, limits, kill-switches) is existential. Bound what moves fast.

---

## Part 5 — Trust, transparency & reputational failures

### G10. Insurer's AI-claims messaging backlash
- **What happened:** An insurtech faced public backlash (2021) after describing AI that analyzed video/"signals" from claimants; it retracted and clarified amid privacy/bias concerns.
- **Root cause:** A **transparency + trust** failure — messaging that suggested opaque, biometric-ish AI judgment on customers, without the trust groundwork; also a reminder that certain biometric/behavioral inferences carry acute regulatory and ethical risk.
- **Control:** Transparency, careful communication, avoiding creepy/biometric inference, and the disclose-it's-AI duty (Modules 6, 12, 21).
- **Roadmap lesson:** *Perception* is a real risk. How you talk about AI to customers matters as much as what it does; trust, once lost, torpedoes adoption (Module 15).

---

## The meta-patterns (memorize these)

Across every failure, a small set of root causes recur. If you can name and design against these, you can prevent most AI harms:

1. **Wrong target/label** → bias, misaligned optimization (G1, G3).
2. **No meaningful human review on consequential decisions** → the denial-of-care/claim third rail (G4, G5).
3. **Ungrounded output trusted as fact** → hallucination harm & liability (G6, G7).
4. **No fairness/outcome testing** → proxy discrimination (G1, G2, G3).
5. **No explainability / appeal** → indefensible, headline-making decisions (G2).
6. **Over-trust + no drift monitoring** → confident models fail as the world shifts (G8).
7. **Unbounded automation** → blast-radius catastrophes at scale (G5, G9).
8. **Transparency/trust neglected** → reputational failure & non-adoption (G10).

**Every one maps to a control you learned. That mapping — failure → root cause → control → three-layer defense — is the essence of "defend against any AI problem."**

← Back to **[Roadmap Home](./README.md)** · Related: **[Appendix D — Defense Drills](./appendix-d-defense-drills-and-assessment.md)** · **[Module 6](./module-6-ai-risk-ethics-eu-ai-act.md)**
