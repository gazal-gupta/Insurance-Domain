# Module 17 — The Global AI Regulatory Landscape

**Part IV · Specialist Electives · Weeks 107–111 (elective — take when relevant)**

> **Module 6 gave you the EU AI Act in depth. But most insurers you'll advise operate across borders — and AI regulation is fragmenting fast into a patchwork of overlapping, sometimes-contradictory regimes.** A US-state insurer, a Lloyd's syndicate, and a Singapore bancassurer face utterly different rules for the *same* AI system. The advisor who can navigate this divergence — and design a governance approach that satisfies the strictest applicable regime without over-engineering for the others — is doing genuinely scarce, high-fee work. This module makes you the person who can answer "is this compliant *everywhere we operate*?"
>
> **Verify everything against current primary sources** — this is the fastest-moving area in the entire program. Treat specific provisions below as the shape of the landscape, not frozen fact; the *reasoning* is durable, the details churn.

---

## Visual overview — one system, many regimes

```mermaid
flowchart TD
    SYS["Same AI system"] --> EU["EU — AI Act<br/>risk-tiered, prescriptive"]
    SYS --> US["US — NAIC + states<br/>outcome / disparate-impact testing"]
    SYS --> UK["UK — principles-based<br/>Consumer Duty, SM&CR"]
    SYS --> AP["APAC — FEAT / PIPL<br/>guidance + data sovereignty"]
    EU --> STR["Strategy: strictest-applicable bar<br/>vs. localized compliance"]
    US --> STR
    UK --> STR
    AP --> STR
```

*The same system can be high-risk, permitted, or restricted depending on jurisdiction. Multinationals need the comparative view.*

## Module goal

Command the major global AI-regulatory regimes affecting insurance — EU, US, UK, and APAC — their philosophies, their insurance-specific rules, and how they diverge. Finish able to classify a system across multiple jurisdictions and design a multinational AI-compliance operating model that meets the strictest applicable bar efficiently.

---

## Weekly plan

### Week 107 — The global map: regulatory philosophies & how to navigate divergence

**Theme:** The lay of the land, and the meta-skill of operating under many regimes at once.

**Concepts to master:**
- **Regulatory philosophies:** **prescriptive/risk-based** (EU AI Act — horizontal, tiered), **principles-based/sectoral** (UK, Singapore — guidance over hard law), **fragmented/state-level** (US — no federal AI law; NAIC + states), **state-directed** (China). Each shapes how you comply.
- **Overlapping layers:** horizontal AI law + data protection (GDPR/CCPA/PDPA) + insurance conduct/prudential rules + anti-discrimination law — *simultaneously*.
- **Extraterritoriality & the "strictest-applicable" strategy:** the EU Act (and GDPR) reach beyond the EU; a common approach is to build to the strictest regime and localize down — but that can over-engineer, so it's a judgment call.
- **The divergence problem:** the *same* insurance AI system can be high-risk/prohibited/permitted depending on jurisdiction.

**Insurance application:** Take one system (e.g., UC4 pricing) and sketch how its treatment differs across EU / a US state / UK / Singapore.

**Consulting lens:** The **"strictest-applicable-bar vs. localized-compliance"** trade-off is the core multinational decision. Present it explicitly: one global standard (simpler, possibly over-compliant) vs. per-jurisdiction (efficient, complex). Recommend based on footprint and risk appetite.

**Defense drill:** *"We comply with the EU AI Act, so we're covered globally."* Explain why that's false (divergent regimes, US anti-discrimination testing, local data laws), and give three approaches to multinational compliance.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 108 — The United States: NAIC, state law & the anti-discrimination focus

**Theme:** No federal AI law, fifty-plus regulators, and a distinctive focus on *unfair discrimination* and disparate impact.

**Concepts to master:**
- **The structure:** insurance is state-regulated; no single federal AI statute. The **NAIC Model Bulletin on the Use of AI Systems by Insurers** (governance-focused, adopted state-by-state) is the closest to a common baseline.
- **Landmark state rules:** **Colorado SB21-169** and its life-insurance regulations (governance + testing for **external consumer data and algorithms**, quantitative bias testing); **NYDFS** guidance on external data & AI in underwriting/pricing; California, and a growing patchwork.
- **The distinctive lens:** **unfair discrimination / disparate impact** — US regulators focus heavily on *outcomes* testing (does the model produce discriminatory results, regardless of intent?), including proxy discrimination via external data.
- **Federal overlays:** FTC (unfair/deceptive practices, algorithmic accountability), fair-lending analogies, and sector-specific rules.

**Insurance application:** Design the bias-testing protocol a Colorado/NYDFS-style regime demands for a pricing or underwriting model (quantitative outcome testing across protected classes, external-data governance) — connecting to Module 6's fairness work.

**Consulting lens:** The US story is **"prove your outcomes aren't discriminatory," not "document your process."** For a US insurer, lead with quantitative bias testing and external-data governance — a different emphasis than the EU's documentation-heavy conformity approach.

**Defense drill:** *"Our model doesn't use race, so it can't discriminate."* Explain disparate-impact/proxy discrimination and the US outcome-testing expectation, and give three ways to test and mitigate.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 109 — The UK & the principles-based, pro-innovation approach

**Theme:** A deliberately different path from the EU — outcomes and existing regulators over a new AI statute.

**Concepts to master:**
- **The UK stance:** a **principles-based, pro-innovation, regulator-led** approach — no standalone AI Act; existing regulators (FCA, PRA, ICO) apply cross-sector AI principles within their remits.
- **The insurance-relevant rules:** **FCA Consumer Duty** (good outcomes, fair value — directly constrains AI pricing/personalization/claims), **fair-value/pricing rules** (the general-insurance pricing reforms banning loyalty penalties), **SM&CR** (senior-manager accountability — a *named human* is accountable for AI outcomes), and **ICO/data-protection** guidance on AI and automated decisions.
- **The Bank of England/PRA** focus on AI as a model-risk and financial-stability question.
- **Contrast with the EU:** outcomes/accountability vs. prescriptive classification — the same system, a different compliance posture.

**Insurance application:** Show how a claims-automation system (UC1) is governed under the UK approach: Consumer Duty outcomes, a named accountable senior manager, fair treatment of vulnerable customers, and ICO automated-decision rules — vs. the EU high-risk conformity route.

**Consulting lens:** The UK approach rewards **demonstrable good customer outcomes and clear human accountability** over paperwork. For a UK insurer, frame AI governance around Consumer Duty outcomes and SM&CR ownership — that's what the FCA will actually ask about.

**Defense drill:** *"The UK has no AI law, so we're less constrained there."* Rebut with Consumer Duty, SM&CR accountability, fair-value rules, and ICO guidance — the UK is *outcomes*-strict even without a dedicated AI Act.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 110 — APAC & emerging markets: Singapore, India, China & data divergence

**Theme:** The fast-growing, highly varied APAC regulatory scene — from Singapore's guidance-led model to China's state-directed regime.

**Concepts to master:**
- **Singapore (MAS):** the **FEAT principles** (Fairness, Ethics, Accountability, Transparency) and **Veritas** toolkit — an influential, guidance-led, industry-collaborative model widely emulated.
- **India (IRDAI):** a rapidly digitizing market, data-localization and emerging AI/data rules; huge inclusive-insurance/parametric opportunity (Module 13).
- **China:** **state-directed** AI regulation — algorithm registration, generative-AI rules, recommendation-algorithm provisions, data-security/PIPL — a distinctive, strict, fast-evolving regime.
- **Hong Kong (HKMA/IA), Japan, Australia (APRA)** and others — a spectrum from light-touch to prescriptive.
- **Data-sovereignty divergence:** localization and cross-border-transfer rules (PIPL, India, others) directly constrain where models/data/embeddings can live (Modules 10, 14 edge-AI link).

**Insurance application:** For a multinational with APAC operations, map the data-residency and AI-governance constraints on a shared GenAI platform (Module 11) — where must data/inference stay in-country?

**Consulting lens:** APAC is where **data sovereignty often dictates architecture** — the compliance constraint becomes a *platform-design* constraint (edge/in-region inference, federated approaches). Bring the regulatory-to-architecture translation; few advisors connect the two.

**Defense drill:** *"Run our global AI platform from one region to save cost."* Explain how data-localization/sovereignty rules (PIPL, India, etc.) forbid this, and give three compliant multi-region architectures.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 111 — Module 17 capstone: the multinational AI-compliance operating model

**Theme:** Design and defend a cross-jurisdiction AI-governance approach.

**Lab / build (capstone):** For a multinational insurer (say EU + US + UK + Singapore), produce a **multinational AI-compliance operating model**: a per-jurisdiction classification of the flagship systems, the strictest-applicable-bar vs. localized decision, the data-residency/architecture constraints, a unified governance spine with local overlays, and a horizon-scanning process for regulatory change.

**Weekly deliverable (MODULE 17 CAPSTONE):** **"Multinational AI Compliance for [Insurer]"** — a cross-jurisdiction governance operating model and classification matrix.

**Defense drill (module-level):** Mock global-CRO/GC panel: "are we compliant in every market?", "one global standard or local?", "where does data have to stay?", "how do we keep up as rules change?", "which market's rules bite hardest on this system?" Three-option, evidence-backed. Score with [Appendix D](./appendix-d-defense-drills-and-assessment.md).

**Time budget:** Concept 1h · Capstone lab 6h · Synthesis 2h.

---

## Module 17 exit checklist

- [ ] I can describe the EU/US/UK/APAC regulatory philosophies and how they diverge. **(L3)**
- [ ] I know the insurance-specific rules in each (NAIC/Colorado/NYDFS, Consumer Duty/SM&CR, FEAT/PIPL). **(L3/L4)**
- [ ] I can classify one system across multiple jurisdictions and spot which bites hardest. **(L4)**
- [ ] I can translate data-sovereignty rules into platform-architecture constraints. **(L4)**
- [ ] I built and defended a multinational AI-compliance operating model. **(L4)**

→ Next: **[Module 18 — AI Security Engineering & MLSecOps](./module-18-ai-security-mlsecops.md)**
