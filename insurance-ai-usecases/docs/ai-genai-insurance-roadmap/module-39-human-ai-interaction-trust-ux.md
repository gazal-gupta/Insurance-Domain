# Module 39 — Human-AI Interaction, Trust & Experience Design

**Part VIII · Advanced Practitioner Modules · Field reference**

> **The interface often matters more than the model. A 95%-accurate AI that underwriters don't trust, can't understand, or find awkward to use delivers a fraction of its value — because adoption, not accuracy, determines ROI ([M7](./module-7-genai-economics-roi.md), [M15](./module-15-transformation-and-consulting-playbook.md)).** This module is the human-factors and UX discipline of AI: how to design the human-AI interaction so people appropriately *trust* it (neither blindly nor reflexively), can *verify* it, can *correct* it, and are *protected* from its errors. In insurance — where users are expert professionals (underwriters, adjusters) and vulnerable customers — getting this right is the difference between a tool that's used and one that's abandoned.
>
> **The governing principle:** *design for the human + AI as a team, calibrated for appropriate trust — countering both automation bias (over-trust) and algorithm aversion (under-trust).*

---

## Visual overview — designing for appropriate trust

```mermaid
flowchart LR
    LOW["Under-trust<br/>(algorithm aversion)<br/>tool ignored → 0 ROI"] --- CAL["Appropriate trust<br/>(calibrated)<br/>verify · override · escalate"]
    CAL --- HIGH["Over-trust<br/>(automation bias)<br/>rubber-stamping → errors slip through"]
    CAL -.->|"design levers: confidence · evidence · explanation · friction on high-stakes"| CAL
```

*Both extremes fail. The design goal is *calibrated* trust — the human trusts the AI exactly as much as it deserves for this decision.*

---

## Module goal

Command human-AI interaction design for insurance: trust calibration (countering automation bias and algorithm aversion), the UX of uncertainty (confidence, evidence, explanation), correction and override design, meaningful human-in-the-loop, designing for expert users *and* vulnerable customers, and the patterns that drive adoption. This deepens [Module 20](./module-20-ai-product-management.md) (product) and [Module 21](./module-21-conversational-voice-cx-ai.md) (conversational) with the human-factors layer.

---

## 1. The trust-calibration problem

Two opposite failure modes, both fatal:
- **Automation bias / over-trust** — users rubber-stamp AI outputs, so errors slip through and "human review" becomes theater. Undermines the very human-in-the-loop that regulation requires ([M5 W34](./module-5-ai-agents-agentic-workflows.md), [M6](./module-6-ai-risk-ethics-eu-ai-act.md), [Appendix G](./appendix-g-failure-case-library.md) G4/G5).
- **Algorithm aversion / under-trust** — users distrust and ignore the AI (often after seeing it err once), so adoption and ROI collapse ([M7](./module-7-genai-economics-roi.md), [M15 W95](./module-15-transformation-and-consulting-playbook.md)).

**The design goal is *appropriate* (calibrated) trust:** the human trusts the AI as much as it deserves *for this specific decision* — high for a well-grounded routine extraction, low (with scrutiny) for a novel high-stakes call.

---

## 2. The UX of uncertainty (design levers)

| Lever | What it does | Insurance pattern |
|---|---|---|
| **Confidence display** | Signal how sure the AI is | Show confidence per field/decision; low confidence → prompt scrutiny/escalation ([M3 W19](./module-3-prompt-engineering.md)) |
| **Evidence / citations** | Let users verify | The "evidence panel" — every AI claim linked to its source clause/data ([M4](./module-4-rag-vector-databases.md), the repo's Explain panels) |
| **Explanation** | Show the *why*, audience-appropriate | Reason codes for underwriters; plain-language for customers ([M33](./module-33-responsible-ai-fairness-explainability-engineering.md)/[M6 W40](./module-6-ai-risk-ethics-eu-ai-act.md)) |
| **Provenance / "I'm AI"** | Set expectations, meet transparency duty | Disclose AI; distinguish AI-drafted vs. human-confirmed ([M6](./module-6-ai-risk-ethics-eu-ai-act.md), [M27 G3](./module-27-risk-compliance-deployment-governance.md)) |
| **Graceful uncertainty** | Abstain rather than fabricate | "I can't find that — escalating" beats a confident wrong answer ([M4 W25](./module-4-rag-vector-databases.md)) |

---

## 3. Correction, override & meaningful human-in-the-loop

- **Easy correction/override** — users must be able to fix AI output quickly, and those corrections should feed back to improve the system ([M20 W126](./module-20-ai-product-management.md), [M34](./module-34-ai-evaluation-qa-engineering.md)).
- **Track override rate** — a key signal ([M24 C3](./module-24-hypothesis-experiment-design.md)): high override = distrust or systematic error; near-zero override on high-stakes = possible rubber-stamping (automation bias).
- **Meaningful review, not rubber-stamp** — design *friction* into high-consequence decisions so review is genuine: surface the evidence, require the human to engage with it, don't pre-check the "approve" box. This is what makes the Article-22 human gate *real* ([M6](./module-6-ai-risk-ethics-eu-ai-act.md), [M27 G4](./module-27-risk-compliance-deployment-governance.md)).
- **Right friction for the right stakes** — remove friction on low-risk/high-confidence (speed); add friction on high-consequence (safety). The autonomy dial ([M5 W34](./module-5-ai-agents-agentic-workflows.md)) expressed in UX.

---

## 4. Designing for two very different insurance users

| User | Design implications |
|---|---|
| **Expert professionals** (underwriters, adjusters, actuaries) | Respect their expertise (augment, don't replace — [M15 W94](./module-15-transformation-and-consulting-playbook.md)); make AI a fast, verifiable *second opinion*; fit their existing workflow ([M29](./module-29-legacy-modernization-integration.md) last mile); avoid cognitive overload; let them stay in control |
| **Customers** (incl. vulnerable) | Plain language; disclose AI; easy path to a human; **vulnerability detection → human handoff** ([M21 W130](./module-21-conversational-voice-cx-ai.md), [M27 G3](./module-27-risk-compliance-deployment-governance.md)); never cross the regulated-advice line; protect against confusion/harm (Consumer Duty) |

---

## 5. Adoption-driving design patterns

- **Fit the workflow** — AI in the tools people already use, not a separate app ([M29](./module-29-legacy-modernization-integration.md)).
- **Show the value** — a "time saved / savings ticker," visible wins ([M25 B2](./module-25-solution-architecture-build-playbook.md) UI).
- **Start assistive** — assist before automate ([M21 W128](./module-21-conversational-voice-cx-ai.md)) to build trust.
- **Fast, reliable, low-latency** — >5s and users revert to manual ([M28 §3](./module-28-enterprise-solution-architecture.md)).
- **Progressive disclosure** — simple by default, evidence/detail on demand.
- **Close the loop** — corrections visibly improve the tool (builds trust and data).

---

## Worked example — designing the UC4 underwriter workbench interaction

- **Trust calibration:** each extracted field shows a confidence score; low-confidence fields are flagged for review, high-confidence pre-filled.
- **Evidence:** every appetite/risk assessment cites the guideline section (the repo's evidence panel); pricing is deterministic and labeled as such.
- **Override:** the underwriter can edit any field/assessment in one click; edits feed the gold set.
- **Meaningful review:** the decision requires the underwriter to engage with the evidence, not just click approve; sign-off is explicit.
- **Workflow fit:** embedded in the underwriting desktop, not a side tool.
- **Result:** underwriters treat it as a trusted, verifiable copilot they control — the adoption that makes the [M26](./module-26-business-case-value-engineering.md) ROI real.

---

## Practice drill

Design the **human-AI interaction** for one repo use case: the confidence/evidence/explanation display, the correction/override flow, the friction design for its high-stakes step (meaningful review), the vulnerable-customer path (if customer-facing), and the two metrics you'd track (override rate + one adoption metric). Sketch the key screen with the evidence panel.

## Defense drill

*"The AI is accurate, so we'll auto-approve its outputs to save time."* Explain automation bias and why rubber-stamping breaks the human-in-the-loop regulators require ([Appendix G](./appendix-g-failure-case-library.md) G4), *and* the opposite risk (over-frictioning kills adoption). Give a three-tier design: auto for low-risk/high-confidence, meaningful review for high-stakes, human-only for the most consequential — with the UX that makes review genuine.

---

## Module 39 exit checklist

- [ ] I can design for *calibrated* trust, countering both automation bias and algorithm aversion. **(L4)**
- [ ] I can design the UX of uncertainty (confidence, evidence, explanation, graceful abstention). **(L4)**
- [ ] I can design correction/override and *meaningful* (non-rubber-stamp) human review. **(L4)**
- [ ] I can design for expert users and vulnerable customers differently and correctly. **(L4)**
- [ ] I know the interaction patterns that drive adoption (and therefore ROI). **(L4)**

---

## Part VIII complete

Seven modules — **responsible-AI engineering, evaluation & QA, causal AI, enterprise/back-office AI, sustainability & green AI, AI contracting & commercials, and human-AI interaction** — fill the practitioner-depth gaps across the roadmap. Combined with Parts I–VII, the program now spans the full arc: understand → strategize → specialize → prove → deliver → architect → and master the practitioner disciplines that make it all work in the real world.

← Back to **[Roadmap Home](./README.md)**
