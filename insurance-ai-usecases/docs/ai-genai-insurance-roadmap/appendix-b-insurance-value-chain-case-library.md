# Appendix B — Insurance Value-Chain Case Library

**50+ AI/GenAI use cases mapped to the insurance value chain, each tagged with technique, value lever, risk tier, and mastery level.** This is your idea bank and your diagnostic: drop it on any insurer to locate opportunities, and use it to ground every module's exercises in concrete, insurance-specific applications.

**Legend:**
- **Technique:** ML (classic) · DL · GenAI · RAG · Agent · Rules · Vision · Multimodal
- **Value lever:** LR (loss ratio) · ER (expense ratio) · Growth · Capital · CX/Conduct · Risk-new
- **Value level:** L1 Efficiency · L2 Effectiveness · L3 Growth · L4 Transformation (see Module 9)
- **EU AI Act tier (indicative):** High / Limited-transparency / Minimal — *always classify per-deployment (Module 6)*

---

## 1. Distribution & Marketing

| # | Use case | Technique | Value lever | Level | Notes / risk |
|---|---|---|---|---|---|
| 1 | Lead scoring & propensity-to-buy | ML | Growth | L2 | Fairness in targeting |
| 2 | Hyper-personalized offers / next-best-action | ML+GenAI | Growth, CX | L3 | Fair-value limits (M9) |
| 3 | Generative marketing content at scale | GenAI | Growth, ER | L1/L3 | Brand/accuracy review |
| 4 | Conversational quote-and-advise assistant | RAG+Agent | Growth, CX | L3 | Regulated-advice boundary |
| 5 | Embedded insurance (point-of-sale, API) | Agent+Rules | Growth, Risk-new | L4 | New market access (M9) |
| 6 | Broker/agent copilot (submission help, appetite) | RAG+GenAI | ER, Growth | L2 | Grounding on appetite docs |
| 7 | Churn/lapse prediction & retention actions | ML | Growth, CX | L2 | Fairness in retention pricing |
| 8 | Synthetic-audience campaign testing | GenAI | ER | L2 | Validity of synthetic signal |

---

## 2. Underwriting (see repo UC4)

| # | Use case | Technique | Value lever | Level | Notes / risk |
|---|---|---|---|---|---|
| 9 | Submission triage & prioritization | GenAI+Agent | ER | L1 | UC4 pattern |
| 10 | Automated data/evidence gathering | Agent+RAG | ER | L2 | Deterministic evidence match (UC4) |
| 11 | Risk assessment / appetite matching | GenAI+Rules | LR, ER | L2 | **High-risk if life/health (M6)** |
| 12 | Augmented underwriter workbench | Agent+Multimodal | LR, ER | L2 | Human-in-the-loop (M5) |
| 13 | Document extraction (ACORD, schedules, MRC) | GenAI+Vision | ER | L1 | Validate numeric fields (M3 W19) |
| 14 | Continuous / portfolio underwriting | ML+Agent | LR, Capital | L3 | Real-time risk steering |
| 15 | Generative underwriting guidelines/config | GenAI | ER | L2 | UC4 `LineConfig` authoring |
| 16 | Cyber exposure assessment (threat-data driven) | ML+RAG | LR, Risk-new | L2 | UC4 CISA-KEV evidence |
| 17 | Geospatial/CAT risk scoring (property) | DL+ML | LR, Capital | L2 | UC4 property line |

---

## 3. Pricing & Actuarial

| # | Use case | Technique | Value lever | Level | Notes / risk |
|---|---|---|---|---|---|
| 18 | Risk pricing (GLM / GBM + SHAP) | ML | LR | L2 | **High-risk (life/health); interpretability (M1,M6)** |
| 19 | Dynamic / real-time pricing | ML | LR, Growth | L3 | Fair-value / price-walking limits (M6,M9) |
| 20 | AI-augmented reserving | ML+GenAI | LR, Capital | L2 | Model governance (Solvency II) |
| 21 | Scenario & stress generation | GenAI+ML | Capital, Risk | L2 | Validation of synthetic scenarios |
| 22 | Experience analysis acceleration | GenAI | ER | L1 | Actuary-plus-AI operating model |
| 23 | Usage-based/telematics pricing (UBI) | ML+DL | LR, Growth | L3 | Behavioral data ethics (M10) |
| 24 | Parametric trigger design & pricing | ML+Rules | Risk-new, Growth | L4 | Basis risk (M9 W54) |

---

## 4. Policy Administration & Servicing (see repo UC2)

| # | Use case | Technique | Value lever | Level | Notes / risk |
|---|---|---|---|---|---|
| 25 | Policy Q&A over wordings (customer/agent) | RAG | ER, CX | L2 | **UC2**; faithfulness + abstention (M4) |
| 26 | Generative policy summaries / plain-language cover | GenAI+RAG | CX, Conduct | L2 | Consumer Duty clarity |
| 27 | Automated endorsements / MTAs | Agent+Rules | ER | L1 | Human gate on changes |
| 28 | Proactive lifecycle engagement | ML+GenAI | CX, Growth | L2 | Consent/timing |
| 29 | Voice/chat self-service (Tier-1 deflection) | RAG+Agent | ER, CX | L2 | Transparency: disclose AI (M6) |
| 30 | Coverage-gap analyzer / personal risk manager | RAG+GenAI | CX, Growth | L3 | Advice-boundary (M9 W55) |
| 31 | Complaint triage & Consumer-Duty theme mining | GenAI+ML | Conduct | L2 | Embeddings clustering (M2) |

---

## 5. Claims & FNOL (see repo UC1)

| # | Use case | Technique | Value lever | Level | Notes / risk |
|---|---|---|---|---|---|
| 32 | FNOL extraction & triage | GenAI+Agent | ER, LR | L1 | **UC1**; missing=null discipline (M3) |
| 33 | Coverage check against wording | GenAI+RAG | LR | L2 | UC1 Agent 2; grounding |
| 34 | Severity scoring & reserving | GenAI+ML | LR, Capital | L2 | UC1 Agent 3; CoT-cited (M3) |
| 35 | Straight-through processing (STP) decision | **Rules** | ER | L1 | **UC1 Agent 7 — deterministic + Art. 22 gate (M5,M6)** |
| 36 | Vision-based damage assessment | Vision+Multimodal | LR, ER | L2 | UC1 vision agent; confidence gate (M3 W19) |
| 37 | Subrogation opportunity detection | GenAI | LR (recovery) | L2 | UC1 Agent 5 |
| 38 | Reserve adequacy monitoring | ML+GenAI | LR, Capital | L2 | UC1 Agent 6 |
| 39 | Claims handler copilot (scoped Q&A) | RAG | ER | L2 | UC1 copilot; per-claim scope (M4,M5) |
| 40 | Generative customer correspondence | GenAI | CX, Conduct | L1 | ICOBS/advice check (UC1 Agent 9) |
| 41 | Touchless / proactive claims | Agent+Rules | ER, CX | L3 | Autonomy gating (M5) |
| 42 | Litigation-risk prediction | ML+GenAI | LR | L2 | Fairness scrutiny |

---

## 6. Fraud & SIU (see repo UC3)

| # | Use case | Technique | Value lever | Level | Notes / risk |
|---|---|---|---|---|---|
| 43 | Fraud scoring (supervised + anomaly) | ML+DL | LR | L2 | **UC3**; class imbalance, threshold=policy (M1) |
| 44 | Network / graph fraud-ring detection | Graph/**Rules** | LR | L2 | **UC3 deterministic entity-link (M5)**; GraphRAG (M4 W26) |
| 45 | Scenario/archetype matching | **Rules** | LR | L2 | UC3 deterministic matcher |
| 46 | Real-time fraud scoring at FNOL | ML+Agent | LR | L2 | Fairness / proxy-discrimination (M6) |
| 47 | Generative investigation summaries for SIU | GenAI+RAG | ER | L1 | Grounding on case data |
| 48 | Deepfake / synthetic-evidence detection | DL+Vision | LR, Risk-new | L3 | AI-fraud arms race (M12 W76) |

---

## 7. Reinsurance, Finance, Risk & Compliance

| # | Use case | Technique | Value lever | Level | Notes / risk |
|---|---|---|---|---|---|
| 49 | Treaty analysis & portfolio steering | GenAI+ML | Capital, LR | L2 | Grounding on treaty docs |
| 50 | Accumulation / aggregation risk modeling | ML+DL | Capital, Risk | L2 | Cyber/climate systemic risk |
| 51 | Regulatory reporting & horizon scanning | RAG+GenAI | ER, Risk | L1 | Grounding + human sign-off |
| 52 | Controls testing / internal audit copilot | RAG+Agent | ER, Risk | L2 | Least-privilege (M5,M6) |
| 53 | Model risk management / AI governance tooling | Agent+Rules | Risk | L2 | The M6 operating model, productized |
| 54 | ESG / climate disclosure drafting | GenAI+RAG | ER, Conduct | L1 | Accuracy/greenwashing risk |

---

## 8. New / Transformational (Module 9) — L4 plays

| # | Use case | Technique | Value lever | Level | Notes / risk |
|---|---|---|---|---|---|
| 55 | Prevention-as-a-service (IoT + coaching) | ML+GenAI+IoT | LR, CX, Growth | L4 | Repair→prevent shift (M9 W53) |
| 56 | Parametric climate/agri cover + auto-payout | ML+Rules | Risk-new, Growth | L4 | Basis risk; instant payout |
| 57 | On-demand / micro-insurance | Agent+Rules | Growth | L4 | Near-zero UW/claims cost |
| 58 | **Insuring AI itself (GenAI E&O / algo-liability)** | New product | Risk-new, Growth | L4 | **UW = your M6 maturity model (M9 W56)** |
| 59 | Ecosystem orchestration (health/mobility/home) | Agent+ML | Growth, CX | L4 | Platform strategy (M9 W57) |
| 60 | Autonomous-system / AV liability products | ML+New | Risk-new | L4 | Shifting liability landscape (M12 W76) |

---

## How to use this library

- **As an idea bank (Module 9):** scan by value chain to generate options for a client; ladder them L1–L4.
- **As a diagnostic (Modules 7, 11):** score an insurer's current vs. potential coverage of this map; the gaps are your roadmap.
- **As a study anchor (all modules):** every module's labs should target one of these; the repo already implements #9–17, #25, #32–39, #43–45.
- **As a defense prep:** for any use case, be able to state its technique, value lever, EU AI Act tier, top risk, and *the simpler alternative* — that's the L4 mastery test.

**The pattern to notice:** the highest-value entries (#55–60) are *transformational* and mostly *don't exist yet at scale*. That is where your cross-training (tech + insurance + risk + economics + innovation) makes you uniquely valuable. Optimizing #32 is a job; inventing #58 is a career.

← Back to **[Roadmap Home](./README.md)**
