# Module 18 — AI Security Engineering & MLSecOps

**Part IV · Specialist Electives · Weeks 112–117 (elective — take when relevant)**

> **Module 3 gave you prompt-injection defense at the application layer. This module goes a full level deeper: the security of AI *systems* as an engineering discipline.** Insurance AI processes money, PII, medical data, and consequential decisions — it is a high-value target. Adversaries attack models the way they attack any other software, plus in ways unique to ML: poisoning the training data, extracting the model, inverting it to recover private data, evading it at inference. The advisor who understands AI security can (a) protect an insurer's own systems, and (b) *underwrite the risk* — this module is also the technical foundation for pricing cyber and AI-liability cover (Modules 9, 13, 14). Two revenue angles, one body of knowledge.
>
> **The framing that matters:** AI security is *defense-in-depth against a co-evolving adversary*, integrated into MLOps as **MLSecOps** — not a one-time audit. There is no "secure" checkbox; there is a continuously-maintained posture.

---

## Visual overview — defense-in-depth against a co-evolving adversary

```mermaid
flowchart TD
    ADV["Adversary"] --> ATT["Attacks<br/>evasion · poisoning · extraction · inversion · injection"]
    ATT --> L1["Layer 1 — input validation + instruction/data separation"]
    L1 --> L2["Layer 2 — least-privilege tools + human gates"]
    L2 --> L3["Layer 3 — output validation + monitoring / red-team"]
    L3 --> L4["Layer 4 — model supply-chain + infra security"]
    L4 --> CORE["Model + data — protected"]
```

*There is no 'secure' checkbox — only a continuously-maintained, layered posture (MLSecOps). Same knowledge underwrites cyber / AI-liability cover.*

## Module goal

Master the AI/ML threat landscape and the engineering that defends against it: adversarial ML, LLM/agent security, model-supply-chain and infrastructure security, red-teaming, and secure MLOps. Finish able to threat-model an insurance AI system, design its security program, and translate that expertise into underwriting AI/cyber risk.

---

## Weekly plan

### Week 112 — The AI threat landscape & MLSecOps foundations

**Theme:** Why AI security is its own discipline, and the frameworks that structure it.

**Concepts to master:**
- **The expanded attack surface:** traditional software vulns *plus* ML-specific attacks (on data, model, and inference) *plus* GenAI-specific attacks (prompts, agents).
- **Frameworks:** **OWASP Top 10 for ML** and **for LLM Applications**, **MITRE ATLAS** (adversarial-ML threat matrix), NIST's adversarial-ML taxonomy — your structured checklists.
- **MLSecOps:** security integrated across the ML lifecycle (data → training → deployment → monitoring), not bolted on; the CIA triad applied to models and data.
- **The insurance stakes:** PII/medical data, financial decisions, and regulated outcomes make insurance AI a high-value, high-consequence target.

**Insurance application:** Map the attack surface of one repo pipeline (UC1/UC3/UC4): data inputs, model calls, tools, outputs, storage — where could each be attacked?

**Consulting lens:** Reframe "is our AI secure?" into a **structured threat model** (ATLAS/OWASP) with a defense-in-depth posture — not a yes/no. Security-by-architecture, continuously maintained, is the message.

**Defense drill:** *"Our AI is behind the firewall, so it's secure."* Explain the ML-specific attack surface a firewall doesn't cover (poisoning, injection via data, extraction), and give three defense-in-depth layers.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 113 — Adversarial ML: evasion, poisoning, extraction & inversion

**Theme:** The four canonical attacks on machine-learning models — and why they matter for insurance.

**Concepts to master:**
- **Evasion (inference-time):** crafted inputs that fool a deployed model — e.g., adversarially-modified documents/images to evade a fraud or damage model.
- **Poisoning (training-time):** corrupting training data to implant a backdoor or degrade the model — a real risk when training on external/crowdsourced/feedback data.
- **Model extraction/stealing:** querying a model to replicate it (stealing IP / a pricing model).
- **Model inversion & membership inference:** recovering training data or determining if a record was in training — a **privacy attack** with direct GDPR/PII implications (customer data leaking from a model).
- **Defenses:** robust training, input sanitization/validation, data provenance, rate limiting, output perturbation, differential privacy, monitoring for anomalous query patterns.

**Insurance application:** Assess UC3 fraud for evasion (fraudsters probing the model) and poisoning (feedback-loop corruption), and any customer-data model for inversion/membership risk. Design the defenses.

**Consulting lens:** These attacks connect security to **model risk and privacy** (Modules 6, 10) — inversion/membership inference means a model itself is a PII surface. That reframing (the model *is* regulated data) is a sophisticated, defensible point.

**Defense drill:** *"How could someone attack our fraud model?"* Walk through evasion, poisoning, extraction, and inversion with an insurance example each, and the defense for each.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 114 — LLM & agent security, deep

**Theme:** The GenAI-specific threats — beyond Module 3's application-layer view, into agent and system security.

**Concepts to master:**
- **Injection, deep:** direct and **indirect/cross-domain** injection (malicious instructions in retrieved documents, emails, claim narratives — the unsolved-in-general problem), and why it's an *architecture* problem, not a prompt problem.
- **Jailbreaks, system-prompt leakage, sensitive-info disclosure, insecure output handling** (LLM output flowing unvalidated into code/SQL/actions).
- **Agent-specific threats:** excessive agency, tool-permission abuse, confused-deputy attacks, unbounded resource/spend, and cascading failures across a multi-agent system (Module 5).
- **Defenses:** instruction/data separation, least-privilege tool design, human-approval gates on consequential actions, output validation/sandboxing, allow-listing, spend/rate limits, and full audit logging.

**Insurance application:** Red-team UC1's claims pipeline: an injection hidden in an FNOL trying to force STP approval; an agent tricked into a consequential action. Show how the deterministic STP + human-review gate + validation contain it — and where a naive agentic design would be exploited.

**Consulting lens:** For agents, **security = bounding the blast radius by design** (Module 5). Present the tool-permission threat model; the message is that you contain what you can't fully prevent (indirect injection), via least privilege and human gates.

**Defense drill:** *"Give our claims agent write-access to speed things up."* Walk through the injection/excessive-agency risk, and give three containment designs (least privilege, human approval, output validation) plus the residual risk.

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 115 — Model supply chain & infrastructure security

**Theme:** Everything around the model — dependencies, third-party models, data, secrets, and deployment.

**Concepts to master:**
- **The AI supply chain:** third-party foundation models, open-weight models (provenance/tampering), pretrained components, datasets, and ML libraries/dependencies — each a supply-chain risk (a poisoned open model, a malicious package).
- **Model & data provenance:** model cards, signing/attestation, dataset lineage, and verifying what you deployed is what you built.
- **Secrets & PII handling:** API keys, no secrets in prompts/logs, PII redaction, data-at-rest/in-transit encryption, and *what the vector store / embeddings expose* (Module 4, 10).
- **Deployment/infra security:** access control, network isolation, tenancy isolation (one customer can't reach another's data — Module 4), and the self-host-vs-API security trade-off (data control vs. ops burden — this repo's UC4 Ollama-vs-Gemini choice has a security dimension).

**Insurance application:** Assess the supply chain and infra for a repo use case: third-party model risk (provider change/outage/security — Module 6 concentration risk), secrets handling, PII in embeddings, tenancy isolation.

**Consulting lens:** **Third-party/foundation-model dependence is a concentration *and* supply-chain risk** — connect to vendor management (Module 19) and governance (Module 6). The board question "what if our model provider is compromised?" needs a real answer.

**Defense drill:** *"We just call a foundation-model API — supply chain isn't our problem."* Explain provider/dependency/data risks that remain yours as deployer, and three supply-chain controls.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 116 — Red-teaming, testing & secure MLOps

**Theme:** Operationalizing AI security — testing, monitoring, and responding continuously.

**Concepts to master:**
- **AI red-teaming:** systematic adversarial testing (prompt attacks, adversarial inputs, jailbreaks, bias probes) before and after deployment; internal vs. external red teams; automated red-teaming.
- **Security testing in the pipeline:** security evals as CI gates (Module 11), fuzzing, dependency scanning, secrets scanning.
- **Monitoring & detection:** anomalous-query detection, drift/attack monitoring, output monitoring, and logging for forensics (the repo's audit_log as a security asset).
- **Incident response for AI** (bridges to Appendix G): playbooks for a security incident (model compromise, data leak, injection breach) — detect, contain, remediate, disclose.

**Insurance application:** Design a red-team + secure-MLOps program for the repo's pipelines: security eval gates, monitoring, and an AI-security incident playbook.

**Consulting lens:** **Continuous red-teaming + security monitoring is what "secure AI" actually means** — a posture, not a certificate. Position it as the security half of the LLMOps platform (Module 11), sharing the observability backbone.

**Defense drill:** *"We security-tested it at launch, so we're good."* Explain why AI security is continuous (evolving attacks, model/data changes, new capabilities), and give a three-part ongoing program.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 117 — Module 18 capstone: the AI security program (and underwriting the risk)

**Theme:** Build a security program — and turn the expertise into an underwriting capability.

**Lab / build (capstone):** Two-part. **(a)** An **AI security program** for an insurer's AI estate: threat model (ATLAS/OWASP), controls across data/model/agent/infra, red-team + monitoring + incident response. **(b)** Convert it into an **underwriting rubric for AI/cyber cover** (Module 9 W56): assess an insured's AI-security maturity as risk-rating dimensions — proving the dual use of this knowledge.

**Weekly deliverable (MODULE 18 CAPSTONE):** **"AI Security Program + AI-Risk Underwriting Rubric"** — defense and offense from one body of knowledge.

**Defense drill (module-level):** Mock CISO + underwriter panel: "prove our claims AI can't be manipulated," "what if the model provider is breached," "could our model leak customer data," "how would we detect an attack," and "how would you *price* this risk for a client buying AI cover?" Three-option, evidence-backed. Score with [Appendix D](./appendix-d-defense-drills-and-assessment.md).

**Time budget:** Concept 1h · Capstone lab 6h · Synthesis 2h.

---

## Module 18 exit checklist

- [ ] I can threat-model an insurance AI system using ATLAS/OWASP. **(L3/L4)**
- [ ] I understand evasion/poisoning/extraction/inversion and their insurance impact. **(L3)**
- [ ] I can design agent security that bounds the blast radius by architecture. **(L4)**
- [ ] I can secure the model supply chain and infrastructure, incl. PII in embeddings. **(L3)**
- [ ] I can stand up continuous red-teaming + secure MLOps + incident response. **(L3/L4)**
- [ ] I can turn AI-security expertise into an AI-risk underwriting rubric. **(L4)**

→ Next: **[Module 19 — The Insurtech, Vendor & Big-Tech Ecosystem](./module-19-insurtech-vendor-ecosystem.md)**
