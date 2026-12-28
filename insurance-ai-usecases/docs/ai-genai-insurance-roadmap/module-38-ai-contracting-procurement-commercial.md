# Module 38 — AI Contracting, Procurement & Commercial Models

**Part VIII · Advanced Practitioner Modules · Field reference**

> **Every AI initiative eventually becomes a *contract* — with a model provider, an SI, a data vendor, or a client. The commercial terms decide who owns the outputs, who's liable when the AI errs, whether you're locked in, and how value is shared.** [Module 19](./module-19-insurtech-vendor-ecosystem.md) covered build/buy/partner *strategy*; [Module 22](./module-22-program-lifecycle-value-realization.md) covered outcome-based *value*; this module covers the *contractual and commercial* layer that makes them real — the terms a consultant must understand to advise a deal, and that a delivery firm must get right to be paid. Getting these wrong exposes an insurer to liability, lock-in, and IP loss; getting them right aligns incentives and protects the downside.
>
> **The insight:** *AI contracts are different from traditional software contracts — output ownership, model-change risk, liability for probabilistic errors, and data rights have no clean precedent. Know the AI-specific clauses.*

---

## Visual overview — the AI commercial landscape

```mermaid
flowchart TD
    INS["Insurer"] --> MP["Model provider<br/>(Anthropic/OpenAI/cloud)"]
    INS --> SI["SI / consultancy<br/>(delivery)"]
    INS --> DV["Data vendor<br/>(external data)"]
    INS --> IT["Insurtech / SaaS<br/>(off-the-shelf)"]
    MP -.->|"tokens/subscription · data rights · model-change"| INS
    SI -.->|"T&M · fixed · outcome/gain-share · IP"| INS
    DV -.->|"licensing · permissibility · usage rights"| INS
    IT -.->|"SaaS · SLAs · exit/portability"| INS
```

---

## Module goal

Command the commercial and contractual dimension of AI: the pricing/engagement models, the AI-specific contract clauses (IP/output ownership, liability, model-change, data rights, exit), vendor-contract essentials, and outcome-based/gain-share structures — so you can advise or negotiate an AI deal that aligns incentives and protects the downside.

---

## 1. Commercial / pricing models

| Model | How it works | When it fits | Risk |
|---|---|---|---|
| **Time & materials (T&M)** | Pay for effort | Uncertain scope, discovery/PoC | Client bears delivery risk |
| **Fixed price** | Agreed scope for a fixed fee | Well-defined scope | Scope disputes; over-buffering |
| **Subscription / license** | Per-seat or per-usage SaaS | Off-the-shelf products | Lock-in; cost scales with use |
| **Consumption / per-token / per-transaction** | Pay for what you use | Model APIs, variable volume | Cost unpredictability at scale ([M7](./module-7-genai-economics-roi.md)) |
| **Outcome-based / gain-share** | Paid on delivered results (loss-ratio pts, cost/claim ↓) | Mature, measurable value; aligned incentives | Measurement/attribution disputes — needs [M22 W139](./module-22-program-lifecycle-value-realization.md)/[M24](./module-24-hypothesis-experiment-design.md) rigor |
| **Managed service** | Ongoing run-and-maintain | Post-build operations | Lock-in |

**Trend** ([M22 W139](./module-22-program-lifecycle-value-realization.md)): insurers increasingly push vendors/SIs toward **outcome-based** deals — which *only* work if impact is credibly measurable. The measurement design ([M24](./module-24-hypothesis-experiment-design.md)) is what makes an outcome-based contract contractible and dispute-proof.

---

## 2. The AI-specific contract clauses (no clean precedent)

| Clause | The AI-specific question | Why it matters |
|---|---|---|
| **IP / output ownership** | Who owns AI-generated outputs? Fine-tuned models? Prompts? | Ambiguous for GenAI; negotiate explicitly |
| **Training-data rights** | Can the vendor train on *your* data? Is it used to improve their model? | PII/competitive leakage; usually restrict |
| **Liability for AI errors** | Who's liable when the AI hallucinates/errs and causes loss? | Probabilistic systems fail — allocate this explicitly ([M6](./module-6-ai-risk-ethics-eu-ai-act.md), [Appendix G](./appendix-g-failure-case-library.md) G6) |
| **Model-change management** | What if the provider silently updates/deprecates the model? | Uncontrolled change breaks your evals ([M11 W69](./module-11-scaling-ai-platforms-llmops.md), [M34](./module-34-ai-evaluation-qa-engineering.md), [M27 G2](./module-27-risk-compliance-deployment-governance.md)) — require notice/pinning |
| **Data residency & processing** | Where is data processed/stored? | GDPR/PIPL ([M17](./module-17-global-ai-regulatory-landscape.md)) |
| **SLAs** | Availability, latency, support | NFRs become contractual ([M28 §3](./module-28-enterprise-solution-architecture.md)) |
| **Exit / portability** | Can you leave with your data/prompts/embeddings? | Avoid lock-in ([M19 W121](./module-19-insurtech-vendor-ecosystem.md), [M32](./module-32-agentic-ai-infrastructure-ecosystem.md)) |
| **Indemnities** | IP-infringement indemnity for model outputs (copyright) | Emerging provider offerings; ask for it |
| **Confidentiality & security** | Handling of your data/prompts | ([M18](./module-18-ai-security-mlsecops.md)) |
| **Audit rights** | Can you inspect for compliance/MRM? | Lloyd's/FCA evidence ([M27 G2](./module-27-risk-compliance-deployment-governance.md)) |

---

## 3. Vendor-contract essentials (the checklist)

When contracting a model provider, SI, data vendor, or insurtech:
- **Differentiator vs. commodity** ([M19 W119](./module-19-insurtech-vendor-ecosystem.md)) drives build-vs-buy and how hard you negotiate.
- **Concentration/exit** — avoid single-provider lock-in; keep a multi-model gateway and a documented exit path ([M11](./module-11-scaling-ai-platforms-llmops.md), [M19 W121](./module-19-insurtech-vendor-ecosystem.md)).
- **Data permissibility** for data vendors — predictive value is *not* enough; consent, licensing, and non-discrimination must hold ([M10 W63](./module-10-data-strategy-foundations.md), [M33](./module-33-responsible-ai-fairness-explainability-engineering.md)).
- **Total cost** including the hidden TCO ([M7 W44](./module-7-genai-economics-roi.md)) — not just the headline fee.

---

## 4. Structuring an outcome-based deal (done right)

For an outcome/gain-share contract to work:
1. **A credible baseline** ([M22 W135](./module-22-program-lifecycle-value-realization.md), [M23 Step 3](./module-23-discovery-playbook.md)).
2. **A controlled measurement design** ([M24 C4](./module-24-hypothesis-experiment-design.md)) — champion-challenger/diff-in-diff, so the outcome is *attributable* to the AI (not seasonality). This is the referee that prevents disputes.
3. **A defined metric, window, and share formula** — what's measured, over what period, split how.
4. **Guardrails** — caps/floors, anti-gaming provisions, and what happens if the outcome is ambiguous.

Outcome-based deals *shift risk to the vendor and align incentives* — but only if both sides trust the measurement. **The party who can design the measurement holds the power** ([M22](./module-22-program-lifecycle-value-realization.md)/[M24](./module-24-hypothesis-experiment-design.md)).

---

## Worked example — negotiating a GenAI claims-automation deal

An insurer engages an SI to build UC1-style claims automation. Key commercial moves: (1) **T&M for discovery/PoC** (uncertain), fixed-or-outcome for build; (2) **IP:** insurer owns the prompts/config/outputs and any fine-tune on its data; (3) **liability:** SI liable for delivery defects, insurer retains decision liability (with human gates), provider indemnifies IP; (4) **model-change:** provider must give notice + version-pinning so evals don't silently break; (5) **exit:** insurer can export data, prompts, gold sets; (6) optionally a **gain-share** on STP-rate improvement, refereed by a champion-challenger measurement the insurer's team designs.

---

## Practice drill

For one repo use case, draft a **commercial term sheet**: the pricing model (with rationale), the top-6 AI-specific clauses (IP, liability, data rights, model-change, exit, SLAs) with your negotiating position on each, and — if outcome-based — the baseline + measurement + share formula + anti-gaming guardrails.

## Defense drill

*"The vendor offered a great outcome-based deal — we only pay if it works, so there's no risk."* Expose the hidden risks (measurement/attribution disputes, gaming, who designs the measurement, ambiguous outcomes, still-owned decision liability), and give three conditions that must hold — plus the IP/model-change/exit clauses you'd still insist on regardless.

---

## Module 38 exit checklist

- [ ] I can choose and justify the right pricing/engagement model. **(L4)**
- [ ] I know the AI-specific contract clauses (IP, liability, data rights, model-change, exit) and how to negotiate them. **(L4)**
- [ ] I can run a vendor-contract checklist incl. concentration/exit and data permissibility. **(L4)**
- [ ] I can structure an outcome-based deal that's contractible and dispute-proof. **(L4)**

→ Next: **[Module 39 — Human-AI Interaction, Trust & Experience Design](./module-39-human-ai-interaction-trust-ux.md)**
