# Module 21 — Conversational, Voice & Customer-Experience AI

**Part IV · Specialist Electives · Weeks 128–132 (elective — take when relevant)**

> **Servicing is one of the biggest cost pools in insurance, and conversational AI — especially voice — is where a large share of near-term GenAI spend is going.** Contact centers, claims hotlines, policy queries, renewals: millions of interactions, most of them expensive and human-handled. GenAI can deflect, assist, and transform them — but insurance conversations carry money, regulated advice, vulnerable customers, and compliance duties, so "just deploy a chatbot" is how you get a Consumer Duty breach or a viral failure. This module gives you the specialist depth to design conversational and voice experiences that are genuinely useful *and* safe in a regulated setting — closing a gap only lightly touched in Modules 5 and 9.
>
> **The distinction that governs the module:** *assist* (AI helps a human agent) is lower-risk and often higher-ROI than *automate* (AI talks to the customer directly). Know which to deploy where.

---

## Visual overview — assist vs. automate vs. human

```mermaid
flowchart TD
    INT["Customer interaction"] --> Q{"Complexity / risk?"}
    Q -->|"low, high-volume"| AUTO["Automate<br/>self-service bot"]
    Q -->|medium| ASSIST["Agent-assist<br/>AI helps the human"]
    Q -->|"high / vulnerable / advice"| HUMAN["Human<br/>with AI notes"]
    AUTO --> SAFE["Safety layer<br/>grounding · advice boundary · escalation · vulnerability"]
    ASSIST --> SAFE
```

*Assist-first is lower-risk and often higher-ROI than full automation. In insurance, conversation design is risk design.*

## Module goal

Master conversational and voice AI for insurance: the technology (chat, voice, real-time agents), conversation design for a regulated context, contact-center transformation (assist vs. automate), and the CX operating model and economics. Finish able to design a compliant, valuable conversational/voice solution and its business case.

---

## Weekly plan

### Week 128 — The conversational AI landscape & the insurance CX opportunity

**Theme:** The technology spectrum and where it creates value across insurance servicing.

**Concepts to master:**
- **The spectrum:** rule-based bots → retrieval chatbots (RAG — Module 4) → LLM-powered conversational agents → autonomous voice agents; text vs. voice; sync vs. async.
- **The insurance CX opportunity:** the cost pool (contact-center volume/cost), the touchpoints (quote, service, claims/FNOL, renewal, complaints), and the CX/retention/conduct upside.
- **Assist vs. automate:** agent-assist/copilot (AI helps the human — lower risk, fast ROI) vs. full self-service automation (AI handles the customer — higher risk/reward). The single most important design choice.
- **Building on prior modules:** conversational AI = RAG (grounding) + agents (actions) + prompt engineering (tone/safety) + guardrails (Modules 3–5) applied to dialogue.

**Insurance application:** Map the servicing journey and place assist-vs-automate on each touchpoint (e.g., automate a simple policy query, assist on a complex claim, human-only on vulnerability/complaint).

**Consulting lens:** Lead with **assist-first** for fast, safe ROI, then selectively automate low-risk, high-volume interactions. The touchpoint-by-touchpoint assist/automate/human map is the consulting artifact.

**Defense drill:** *"Replace the whole contact center with an AI voice bot."* Give three reasons to start with assist and selective automation (risk, complexity, vulnerable customers, trust), and the map of what to automate vs. not.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 129 — Voice AI deep: ASR, TTS & real-time voice agents

**Theme:** The voice stack — harder than text, and where the newest capability is landing.

**Concepts to master:**
- **The voice pipeline:** **ASR** (speech→text), NLU/LLM, dialogue management, **TTS** (text→speech); increasingly *speech-native* real-time models that collapse the pipeline.
- **The hard parts:** latency (real-time conversation is unforgiving), interruptions/turn-taking, accents/noise/telephony quality, and error compounding across ASR→LLM→TTS.
- **Telephony & integration:** connecting to contact-center/IVR/telephony systems, call routing, warm handoff to humans, and capturing/logging calls (compliance).
- **Emerging capability:** real-time multimodal voice agents (natural, low-latency) — the frontier making voice self-service viable (Module 12).

**Insurance application:** Design a voice-FNOL (first-notice-of-loss by phone) flow: ASR of the caller, LLM extraction/triage (UC1), grounded responses, and warm handoff on complexity/vulnerability — with call logging for audit.

**Consulting lens:** Voice is **higher-value and higher-difficulty** than text — the latency/accuracy/handoff engineering is the real work, not the LLM. Set realistic expectations; voice self-service is maturing fast but the failure modes (mishearing, latency, dead-ends) are unforgiving in a customer moment.

**Defense drill:** *"Voice AI is just chat with a microphone."* Explain the added hard parts (latency, ASR errors, turn-taking, telephony, compounding errors) and three design choices that make voice actually work.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 130 — Designing insurance conversations: grounding, escalation, tone & vulnerability

**Theme:** Conversation design for a regulated, high-stakes, human context — the craft that separates safe from dangerous.

**Concepts to master:**
- **Grounding & accuracy:** RAG-grounded responses (Module 4), abstention ("I'll connect you to a colleague" rather than guessing), and *never* fabricating coverage/advice — the same faithfulness discipline, now conversational.
- **The regulated-advice boundary:** the hard line between *information* and *regulated financial advice* (Modules 6, 9); the bot must not advise where it isn't permitted, and must disclose it's AI (transparency duty).
- **Escalation design:** confidence/complexity/sentiment-based handoff to humans, and *meaningful* escalation (not a dead-end loop).
- **Vulnerable customers:** detecting and appropriately routing vulnerability (Consumer Duty) — a mandatory, high-stakes design requirement; AI must recognize distress/vulnerability signals and hand to a human.
- **Tone, empathy & multilingual:** appropriate tone for claims/bereavement/complaints; multilingual servicing (Module 2 embeddings/tokenization caveats); consistency with brand.

**Insurance application:** Design the conversation-safety layer for a servicing bot: grounding + abstention, the advice boundary, escalation triggers, vulnerability detection/routing, and tone guidelines — the guardrails that make it deployable.

**Consulting lens:** **Conversation design in insurance is risk design** — vulnerability handling, the advice boundary, and escalation are compliance requirements, not UX niceties. Presenting them as first-class design requirements is what makes a conversational deployment survive Consumer Duty scrutiny.

**Defense drill:** *"Let the bot answer everything to maximize deflection."* Explain the advice-boundary, vulnerability, and abstention requirements, and three ways over-automation creates conduct risk (with the safer design).

**Time budget:** Concept 3h · Lab 4h · Synthesis 1h · Artifact 1h.

---

### Week 131 — Contact-center transformation: assist, QA & the CX operating model

**Theme:** Transforming the whole servicing function — and the economics that justify it.

**Concepts to master:**
- **Agent-assist (the fast ROI):** real-time knowledge/answer suggestions (RAG), call summarization, next-best-action, automated after-call work/notes — augmenting human agents (Module 15's augmentation thesis).
- **Automated QA & analytics:** AI reviewing 100% of interactions (vs. sampling) for quality, compliance, and Consumer-Duty outcomes; complaint/theme mining (Module 2 embeddings).
- **Deflection & self-service:** shifting simple interactions to AI, measured properly (containment *with* satisfaction, not deflection-at-all-costs).
- **The CX operating model:** new agent roles (handling escalations/complex cases), training, QA-by-AI, and the economics — cost-to-serve reduction *plus* CX/retention upside (Module 7).

**Insurance application:** Design a contact-center transformation: agent-assist rollout, automated QA/compliance monitoring, selective self-service deflection, the new agent operating model, and the value case (cost-to-serve + CX + conduct).

**Consulting lens:** The **assist + auto-QA + selective-deflection** package is a concrete, high-ROI, lower-risk transformation — and auto-QA (100% coverage) is a genuine Consumer-Duty *compliance* upgrade, not just cost-cutting. That dual framing (cost + conduct) is compelling to both COO and CRO.

**Defense drill:** *"AI deflection will cut our contact-center cost 50%."* Temper the number with adoption/complexity/CX-quality reality, and present the assist-first, measured-deflection, auto-QA package with a defensible value range.

**Time budget:** Concept 3h · Lab 3h · Synthesis 2h · Artifact 1h.

---

### Week 132 — Module 21 capstone: the conversational CX solution & operating model

**Theme:** Design and defend an end-to-end conversational/voice CX solution.

**Lab / build (capstone):** Produce a **conversational CX solution + operating model** for an insurer: the assist/automate/human touchpoint map, a designed flow (e.g., voice-FNOL or a servicing bot) with the full safety layer (grounding, advice boundary, escalation, vulnerability), the contact-center transformation (assist + auto-QA), the CX operating model, and the value case. Ground the technical flow in UC1/UC2.

**Weekly deliverable (MODULE 21 CAPSTONE):** **"Conversational & Voice CX Transformation for [Insurer]"** — solution design + safety layer + operating model + value case.

**Defense drill (module-level):** Mock COO/CRO/CX panel: "assist or automate?", "how does it handle a vulnerable customer in distress?", "will it give regulated advice or fabricate cover?", "what's the real deflection and CX impact?", "what happens when the voice bot fails mid-call?" Three-option, evidence-backed. Score with [Appendix D](./appendix-d-defense-drills-and-assessment.md).

**Time budget:** Concept 1h · Capstone lab 6h · Synthesis 2h.

---

## Module 21 exit checklist

- [ ] I can map assist vs. automate vs. human across the servicing journey. **(L3/L4)**
- [ ] I understand the voice stack (ASR/LLM/TTS) and its hard parts (latency, handoff, errors). **(L3)**
- [ ] I can design the conversation-safety layer: grounding, advice boundary, escalation, vulnerability. **(L4)**
- [ ] I can design a contact-center transformation with assist + auto-QA + measured deflection. **(L4)**
- [ ] I built and defended a conversational/voice CX solution + operating model + value case. **(L4)**

---

## Part IV complete

Six specialist electives — actuarial science, global regulation, AI security, the vendor ecosystem, AI product management, and conversational/voice CX — each a deep vertical a top-tier insurance-AI advisor is expected to command. With Parts I–IV plus the appendices, you have **21 modules** spanning foundations to frontier, strategy to delivery, and every major specialist domain in between.

← Back to **[Roadmap Home](./README.md)**
