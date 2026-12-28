# Appendix J — End-to-End Worked Case Studies

**The whole roadmap, applied.** Each case study runs *one* insurance AI use case through the entire journey — discovery → hypothesis → build → evaluation → ROI → compliance → architecture → adoption — showing how the 39 modules connect into a single coherent engagement. Where the modules teach the *parts*, these show the *flow*. Use them as worked templates for your own engagements and as the narrative spine of your portfolio.

> **How to read:** each case follows the same 10-beat arc and cross-references the module that owns each beat. The numbers are illustrative (replace with real client baselines). The point is the *sequence and connective logic*, not the specific figures.

---

## The 10-beat engagement arc (every case)

1. **Charter** (the decision in one sentence) — [M23](./module-23-discovery-playbook.md)
2. **Current-state + baseline** — [M23](./module-23-discovery-playbook.md)
3. **Root cause + suitability** (do you even need GenAI?) — [M1](./module-1-ai-ml-dl-genai.md), [M23](./module-23-discovery-playbook.md)
4. **Hypotheses + pilot design** — [M24](./module-24-hypothesis-experiment-design.md)
5. **Solution architecture + build** — [M25](./module-25-solution-architecture-build-playbook.md), [M4](./module-4-rag-vector-databases.md)/[M5](./module-5-ai-agents-agentic-workflows.md), [M28](./module-28-enterprise-solution-architecture.md)–[M32](./module-32-agentic-ai-infrastructure-ecosystem.md)
6. **Evaluation** (prove it works) — [M34](./module-34-ai-evaluation-qa-engineering.md)
7. **Business case + value realization** — [M26](./module-26-business-case-value-engineering.md), [M22](./module-22-program-lifecycle-value-realization.md)
8. **Risk & compliance** — [M6](./module-6-ai-risk-ethics-eu-ai-act.md), [M27](./module-27-risk-compliance-deployment-governance.md), [M33](./module-33-responsible-ai-fairness-explainability-engineering.md)
9. **Adoption + interaction design** — [M15](./module-15-transformation-and-consulting-playbook.md), [M39](./module-39-human-ai-interaction-trust-ux.md)
10. **Roadmap + measured outcome** — [M22](./module-22-program-lifecycle-value-realization.md), [M27](./module-27-risk-compliance-deployment-governance.md)

```mermaid
flowchart LR
    C["1 Charter"] --> B["2 Baseline"] --> R["3 Root cause + suitability"] --> H["4 Hypotheses + pilot"] --> A["5 Architecture + build"] --> E["6 Evaluation"] --> V["7 Business case"] --> K["8 Risk & compliance"] --> D["9 Adoption"] --> O["10 Roadmap + outcome"]
```

---

## Case Study 1 — UC1: Claims Triage & FNOL Automation

1. **Charter:** *"Should we deploy a GenAI FNOL triage agent for personal-lines claims to raise STP from 12%→40% and cut FNOL handling 35→8 min, without automating adverse decisions?"* Sponsor: Chief Claims Officer.
2. **Baseline:** 85,000 FNOLs/yr; handling 35 min; STP 12%; missing-info follow-up 38%; coverage-check miss 48%; CSAT 3.8.
3. **Root cause + suitability:** intake manual, coverage lookup manual, no severity framework. GenAI **suitable** (unstructured FNOL text, coverage synthesis, drafting) — but STP *decision* must be deterministic + gated ([M1 W6](./module-1-ai-ml-dl-genai.md), [M23 Step 7](./module-23-discovery-playbook.md)).
4. **Hypotheses:** H1 (extraction 35→<8 min, shadow test on 200); H2 (coverage RAG, 48%→<5% miss); guardrails: hallucination <2%, zero auto-adverse-decisions ([M24](./module-24-hypothesis-experiment-design.md)).
5. **Architecture + build:** 9-agent workflow (extraction→coverage→severity→fraud→…→comms), deterministic STP engine, human gate; six-layer app ([M25](./module-25-solution-architecture-build-playbook.md)); wraps the legacy claims core via facade + write-back with review ([M29](./module-29-legacy-modernization-integration.md)); event-driven ("FNOL created"→pipeline) ([M31](./module-31-integration-architecture-apis-events.md)).
6. **Evaluation:** 200-case gold set; faithfulness on coverage, extraction field-accuracy, hallucination rate, correct abstention; regression gate ([M34](./module-34-ai-evaluation-qa-engineering.md)).
7. **Business case:** ~£2.7M Yr-1 net benefit; £7.6M 3-yr NPV; break-even ~Mo 5–6; risk-adjusted ([M26 D3](./module-26-business-case-value-engineering.md)). Value *realized* via controlled A/B vs. control team ([M22 W138](./module-22-program-lifecycle-value-realization.md)).
8. **Risk & compliance:** Article-22 human-review gate on every STP; DPIA; Consumer Duty vulnerability screener + FSMA advice check on customer letters; bias test on severity routing ([M6](./module-6-ai-risk-ethics-eu-ai-act.md), [M27 G3/G4](./module-27-risk-compliance-deployment-governance.md), [M33](./module-33-responsible-ai-fairness-explainability-engineering.md)).
9. **Adoption:** embedded in the handler desktop; confidence + evidence panels; easy override; meaningful review on STP; assist-first rollout to one team ([M15](./module-15-transformation-and-consulting-playbook.md), [M39](./module-39-human-ai-interaction-trust-ux.md)).
10. **Outcome/roadmap:** P0→P5; measured STP 12→38% and handling 35→9 min in pilot vs. control; scale to all teams, then adjacent (fraud) ([M27 H](./module-27-risk-compliance-deployment-governance.md)).

**The lesson:** the value is in extraction/coverage/drafting; the *decision* stays deterministic + human-gated. That architecture is what makes it compliant *and* valuable.

---

## Case Study 2 — UC2: Policy Q&A (RAG)

1. **Charter:** *"Should we deploy a RAG Policy Q&A assistant for agents/customers to cut coverage-query handling 12→4 min and raise first-call resolution 54→80%, answering only from the customer's own wording?"* Sponsor: Customer Ops Director.
2. **Baseline:** handling 12 min; FCR 54%; citation accuracy 28%; endorsement omission 41%; FOS complaints 0.8/1k.
3. **Root cause + suitability:** answers buried in 120-page wordings + endorsements across versions; **strongly GenAI-suitable** (unstructured, synthesis, citations needed) — *not* fine-tuning (facts change per version) ([M4 W21](./module-4-rag-vector-databases.md), [M23 Step 7](./module-23-discovery-playbook.md)).
4. **Hypotheses:** citation accuracy 28→95%; correct-abstention on out-of-scope 100%; guardrail: never state coverage unsupported by source ([M24](./module-24-hypothesis-experiment-design.md)).
5. **Architecture + build:** structure-aware chunking with version metadata; hybrid search + rerank; grounded generation with citations + abstention; `pgvector` on Supabase; per-customer access filter; embedding-freshness pipeline on wording updates ([M4](./module-4-rag-vector-databases.md), [M30](./module-30-data-infrastructure-engineering.md)).
6. **Evaluation:** 200 golden + 30 adversarial (things the wording doesn't cover); faithfulness + citation accuracy + 100% correct abstention as the go-live gate ([M34](./module-34-ai-evaluation-qa-engineering.md), [M4 W25](./module-4-rag-vector-databases.md)).
7. **Business case:** ~£1.06M Yr-1; £3.1M 3-yr NPV; break-even ~Mo 7–8 ([M26 D4](./module-26-business-case-value-engineering.md)).
8. **Risk & compliance:** FSMA regulated-advice guardrail (100% detection); disclose it's AI; vulnerability handoff; FOS-complaint monitoring; a wrong "you're covered" = conduct breach, so faithfulness is the primary metric ([M6](./module-6-ai-risk-ethics-eu-ai-act.md), [M21 W130](./module-21-conversational-voice-cx-ai.md), [M27 G3](./module-27-risk-compliance-deployment-governance.md)).
9. **Adoption:** agent-assist widget first; evidence panel with exact clause; escalation on low confidence; customer self-service only for low-risk queries ([M21](./module-21-conversational-voice-cx-ai.md), [M39](./module-39-human-ai-interaction-trust-ux.md)).
10. **Outcome/roadmap:** citation accuracy 28→96%, FCR 54→78% in pilot; scale to self-service; reuse the RAG service for claims coverage checks (platform reuse — [M11](./module-11-scaling-ai-platforms-llmops.md)).

**The lesson:** RAG over fine-tuning; faithfulness + abstention are the whole game; the data-infra freshness pipeline is what keeps it from quoting stale wordings.

---

## Case Study 3 — UC3: Fraud Detection Copilot

1. **Charter:** *"Should we deploy a fraud-detection copilot to raise pre-settlement detection 61→82% and cut false positives 21→<8%, with SIU investigators making every decision?"* Sponsor: Head of Claims Fraud/SIU.
2. **Baseline:** detection 61%; FP 21%; SIU referral-to-confirmation 24%; entity-link discovery 38%; time-to-first-flag 9.2 days.
3. **Root cause + suitability:** manual narrative review, no network analysis, inconsistent scoring. Hybrid: GenAI for narrative anomaly + summaries; **deterministic** entity-linking and scenario-matching (never let a model invent a fraud-ring connection) ([M1](./module-1-ai-ml-dl-genai.md), [M5](./module-5-ai-agents-agentic-workflows.md)).
4. **Hypotheses:** narrative-inconsistency detection 34→80%; entity-link 38→70%; guardrails: fraud decision always human, bias disparity <15% (postcode)/<20% (age) ([M24](./module-24-hypothesis-experiment-design.md), [M26 E](./module-26-business-case-value-engineering.md)).
5. **Architecture + build:** 5-agent pipeline + deterministic entity/scenario matchers; GraphRAG-style entity view; real-time scoring at FNOL (event-driven) ([M5](./module-5-ai-agents-agentic-workflows.md), [M4 W26](./module-4-rag-vector-databases.md), [M31](./module-31-integration-architecture-apis-events.md)).
6. **Evaluation:** balanced gold set (500 confirmed fraud + 500 legitimate); precision/recall at the SIU-capacity operating point; **fairness audit** (the label-bias trap: learn fraud, not who gets investigated) ([M34](./module-34-ai-evaluation-qa-engineering.md), [M33](./module-33-responsible-ai-fairness-explainability-engineering.md), [Appendix G](./appendix-g-failure-case-library.md) G3).
7. **Business case:** highest ROI in the portfolio (~£3.6M Yr-1) — fraud loss avoided × detection uplift − investigation cost; causal check that flags *reduce* net loss ([M26 D4](./module-26-business-case-value-engineering.md), [M35 §5](./module-35-causal-ai-advanced-analytics.md)).
8. **Risk & compliance:** GDPR Art-22 (fraud scoring significantly affects the claim) → DPIA, human SIU decision, written rationale on request; legitimate-interest basis; **fairness the top concern** ([M27 G4](./module-27-risk-compliance-deployment-governance.md), [M33](./module-33-responsible-ai-fairness-explainability-engineering.md)).
9. **Adoption:** SIU copilot with cited evidence + generated investigation summary; score is *supporting evidence*, never a verdict; override tracked ([M39](./module-39-human-ai-interaction-trust-ux.md)).
10. **Outcome/roadmap:** detection 61→79%, FP 21→11% in pilot; scale + add deepfake/synthetic-evidence defense ([M14 W92](./module-14-emerging-tech-convergence.md)).

**The lesson:** fence off the fraud *decision* and the ring-connection logic from the model; fairness/label-bias is the make-or-break; the score assists, the human decides.

---

## Case Study 4 — UC4: Underwriting Workbench (Cyber)

1. **Charter:** *"Should we deploy a cyber underwriting workbench to cut decision time 90→30 min and raise consistency (inter-rater 67→85%), with live threat intelligence and warranty enforcement?"* Sponsor: Chief Underwriting Officer.
2. **Baseline:** decision 90–140 min; threat-intel lookup 20 min; questionnaire completeness 35%; inter-rater 67%; warranty omission 12%.
3. **Root cause + suitability:** knowledge work with a *daily-changing* risk landscape (model cutoff unacceptable → needs live feeds); **strongly suitable** for RAG + copilots, with deterministic base rates/pricing ([M23 Part B](./module-23-discovery-playbook.md), [M13 W83](./module-13-line-of-business-deep-dives.md)).
4. **Hypotheses:** CY-H1 threat-research 15→<2 min (live threat-intel RAG — the demo wow); CY-H2 controls copilot → inter-rater 67→85%; CY-H3 warranty-enforcer → omission 12→<1% ([M24](./module-24-hypothesis-experiment-design.md)).
5. **Architecture + build:** config-driven pipeline; live threat-intel RAG (MITRE ATT&CK + feeds); controls copilot (ISO 27001/CIS/NIST); deterministic evidence match + base rates; warranty-enforced drafter; model-gateway + MCP-style tool access for future-proofing ([M25](./module-25-solution-architecture-build-playbook.md), [M32](./module-32-agentic-ai-infrastructure-ecosystem.md)).
6. **Evaluation:** gold set per field; grounding/citation accuracy on threat intel; controls inter-rater reliability; warranty-completeness = 100% gate ([M34](./module-34-ai-evaluation-qa-engineering.md)).
7. **Business case:** ~£935k Yr-1; £2.7M 3-yr NPV; break-even ~Mo 8–9; the 5-minute CXO demo closes it ([M26 D4](./module-26-business-case-value-engineering.md), [M27 demo](./module-27-risk-compliance-deployment-governance.md)).
8. **Risk & compliance:** EU AI Act high-risk assessment; automated-decline needs human UW review (Art-22 partial); Lloyd's Blueprint Two MRM; DORA/NIS2 for the threat-data pipeline ([M6](./module-6-ai-risk-ethics-eu-ai-act.md), [M27 G1/G2/G4](./module-27-risk-compliance-deployment-governance.md)).
9. **Adoption:** augment the underwriter (never replace the artisan); confidence + cited evidence; deterministic pricing labeled as such; warranty enforcement makes omission structurally impossible ([M13 W83](./module-13-line-of-business-deep-dives.md), [M39](./module-39-human-ai-interaction-trust-ux.md)).
10. **Outcome/roadmap:** decision 90→31 min, threat-research to <2 min, zero warranty omissions in shadow; add a new line by writing a `LineConfig`, not new code — the platform-reuse thesis ([M11](./module-11-scaling-ai-platforms-llmops.md), [M9](./module-9-insurance-innovation-value-creation.md)).

**The lesson:** the live-threat-intel differentiator + warranty enforcement + deterministic pricing; config-driven design makes the next line nearly free; augment the expert.

---

## Using these case studies

- **As portfolio spine:** each is a complete engagement narrative — expand any one into a full deck + working prototype for your portfolio.
- **As a template:** drop the 10-beat arc on any new use case and fill it in.
- **As a teaching tool:** trace each beat back to its module to see the roadmap as one connected system.
- **As defense prep:** for any beat, be ready to defend the choice and offer three alternatives ([Appendix D](./appendix-d-defense-drills-and-assessment.md)).

**The meta-lesson across all four:** the winning pattern is always the same — *exploit GenAI for extraction/synthesis/drafting; fence off decisions, arithmetic, and connections into deterministic code; gate consequential actions behind meaningful human review; prove value with controlled evaluation; and land it into the existing workflow.* Master that pattern and you can architect any insurance AI use case.

← Back to **[Roadmap Home](./README.md)**
