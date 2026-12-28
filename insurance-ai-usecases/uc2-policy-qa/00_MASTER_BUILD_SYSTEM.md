# ITC Infotech Insurance Practice — GenAI POC Build System
### Master reference for building all four use-case POCs in Claude Code

---

## 0. What this is

Your four use cases (UC1 Claims/FNOL, UC2 Policy Q&A, UC3 Fraud Detection, UC4 Cyber UW) were originally written as **Bolt.new "vibe coding" playbooks** — single mega-prompts for a non-coder to paste into a chat-based app builder. That was right for phase 1: fastest path to a clickable demo.

This build kit is the **phase 2 upgrade**, written for **Claude Code** — a real coding agent with file system and terminal access. That changes what's possible: instead of one screen and one mock pipeline, each POC becomes a small, real, multi-feature application with persistent data, a copilot chat layer, an operational dashboard, and an explainability/audit trail. This is the difference between "a demo that impressed leadership for six minutes" and "an artefact a CUO could imagine actually deploying."

Every use case now follows the same shape:

```
UCx_SPEC.md            → the complete specification (save as CLAUDE.md in the repo root)
UCx_BUILD_PROMPTS.md   → a phased sequence of prompts to paste into Claude Code, in order
```

Read this master file once. It defines everything shared across all four builds so the per-use-case files don't have to repeat it.

---

## 1. How to actually run this with Claude Code

1. **Create the repo.** New GitHub repo, clone locally (or let Claude Code do it — `gh repo create`).
2. **Drop in context.** Copy the relevant `UCx_SPEC.md` into the repo root and rename it `CLAUDE.md`. Claude Code reads this file automatically at the start of every session — you no longer need to re-explain the use case each time you open a terminal.
3. **Open Claude Code in the repo folder** (`claude` in the terminal, or the desktop/IDE extension).
4. **Paste prompts from `UCx_BUILD_PROMPTS.md` one phase at a time — never all at once.** Each phase is scoped so Claude Code can implement it, you can verify it, then move on. This is the single biggest quality difference versus the old Bolt.new one-shot-mega-prompt approach: Bolt.new rewards one giant prompt because it has no memory of a real codebase; Claude Code rewards small, checkpointed steps because it's operating on a real, growing codebase and can run tests, `npm run build`, and `git commit` between them.
5. **After each phase**: run the app locally, click through the new feature, then tell Claude Code to fix anything broken before you move to the next prompt. If a phase touches the database, ask Claude Code to also write the Supabase migration file, not just to tell you the SQL.
6. **Commit after every working phase.** `git add -A && git commit -m "Phase N: <what it does>"`. This gives you a rollback point and, incidentally, a commit history that itself looks like solid engineering practice if anyone in leadership asks to see the repo.
7. **Deploy early, not at the end.** Connect the repo to Vercel (or run the Python backend locally for UC2) after Phase 1 so you have a public URL that updates on every push — you'll want this the first time someone asks "can I see it" with no notice.

### Prompt-writing principles baked into every BUILD_PROMPTS.md
- Each prompt states **what to build**, **where it lives in the repo**, and **what "done" looks like** (a concrete acceptance check).
- Prompts reference the SPEC/CLAUDE.md instead of re-pasting schemas — Claude Code already has that file in context.
- Prompts ask for tests or a manual verification step at the end, not just "build this."
- Prompts are additive: each one assumes the previous phases exist and are working.

---

## 2. Shared technical stack

| Use case | Stack | Why |
|---|---|---|
| UC1 Claims/FNOL, UC3 Fraud, UC4 Cyber UW | Next.js 14 (App Router) + TypeScript + Tailwind + shadcn/ui, Supabase (Postgres + Auth), Anthropic Claude API, deployed on Vercel | Same three cloud accounts you already set up; moving the *build tool* from Bolt.new to Claude Code doesn't change the runtime stack, so nothing you configured before is wasted |
| UC2 Policy Q&A | Python 3.11 + FastAPI backend, ChromaDB (local vector store), Ollama (local LLM) **or** Anthropic Claude API, static HTML/Tailwind frontend | Stays fully local-capable by design — this is the one use case where "no data leaves the laptop" is itself the pitch (privacy-safe RAG for policy wordings) |

Common libraries across the Next.js apps: `@anthropic-ai/sdk`, `@supabase/supabase-js`, `recharts` (charts/KPIs), `lucide-react` (icons), `framer-motion` (the animated rings/timelines your original playbooks already used).

### Repo convention (Next.js use cases)
```
/app
  /api/agents/<agent-name>/route.ts      → one route per AI agent/call
  /api/chat/route.ts                     → copilot chat endpoint
  /(dashboard)/page.tsx                  → main workbench screen
  /(dashboard)/portfolio/page.tsx        → operational/portfolio dashboard
  /(dashboard)/audit/[id]/page.tsx       → explainability & audit trail view
/components/ui                          → shadcn primitives
/components/panels                      → the domain-specific panels (per use case)
/lib/prompts                            → every system prompt, one .ts file per agent, versioned
/lib/supabase                           → client + typed queries
/lib/guardrails                         → confidence thresholds, refusal checks, PII redaction
/supabase/migrations                    → SQL migration files (never hand-edit via dashboard only)
CLAUDE.md                               → the SPEC for this use case
```

---

## 3. Shared design system

Keep the identity that already reads as "ITC Infotech Insurance Practice" across every artefact — this consistency is itself a credibility signal.

| Token | Value |
|---|---|
| Primary navy | `#0D2B54` |
| Primary teal | `#0A7A8C` |
| Background | `#F8FAFC` (light), panels on white |
| Success / low risk | `#16A34A` |
| Warning / medium risk | `#D97706` |
| Danger / high risk | `#DC2626` |
| Font | System UI stack or Inter — no display fonts, this is a workbench not a marketing site |

Use-case accent (layered on top of the shared navy/teal base so each POC is instantly recognisable in a portfolio review):

| Use case | Accent |
|---|---|
| UC1 Claims/FNOL | Teal (existing) |
| UC2 Policy Q&A | Slate blue `#3B5BA5` (RAG/knowledge feel) |
| UC3 Fraud Detection | Amber/red `#B91C1C` accent on alerts (investigative feel) |
| UC4 Cyber UW | Cyan `#0891B2` (security/tech feel) |

Shared component patterns to reuse across all four (build once, in `/components/panels`, share via a private npm-free copy-paste or a shared package if you want to go further):
- **Explain Panel** — collapsible card showing: input received → retrieved evidence/context → exact prompt sent → model output → confidence/guardrail status. UC2 already has this; every use case gets one now.
- **Animated score ring** (SVG, 0→final value over 2s)
- **Confidence/reserve band** (horizontal min–recommended–max bar)
- **Agent performance strip** (per-call latency, tokens, cost — collapsible, off by default)
- **Status badge system** (LOW/MEDIUM/HIGH/CRITICAL, colour-coded, consistent across use cases)

---

## 4. The AI Capability Menu

Ten reusable AI function patterns. Every use case's "more AI functions" upgrade is built by mixing and matching from this menu rather than inventing bespoke patterns per POC — this is what makes the whole practice look like a coherent methodology rather than four unrelated demos.

| # | Capability | What it does | Where it shows up |
|---|---|---|---|
| 1 | **Structured Extraction** | Unstructured text/image → strict JSON schema, null for anything not stated | Agent 1 in every use case |
| 2 | **Multi-Dimension Scoring** | Score a case across N weighted dimensions with a cited rationale per dimension | Severity (UC1), fraud score (UC3), risk score (UC4) |
| 3 | **RAG Retrieval with Citations** | Chunk → embed → retrieve → answer only from retrieved text, always cite the source | UC2 core; also policy-check step in UC1, appetite-check in UC4 |
| 4 | **Multi-Agent Pipeline Orchestration** | Sequential agents where each passes structured output to the next as context | UC1 (7 agents), UC3 (5 agents), UC4 (2–4 agents) |
| 5 | **Entity / Graph Linking** | Cross-reference extracted entities against history to surface hidden connections | UC3 network graph |
| 6 | **Anomaly / Outlier Detection** | Flag a case that deviates from a learned or rule-based baseline | UC3 batch triage, UC4 portfolio view |
| 7 | **Generative Drafting** | Produce a compliant, ready-to-send artefact: letter, memo, email, briefing | UC1 customer letter, UC3 SIU memo, UC4 broker query email |
| 8 | **Conversational Copilot** | Grounded follow-up chat scoped to one case's own data — not open-domain | New in all four use cases |
| 9 | **Explainability / Audit Trail** | Full input→evidence→prompt→output→confidence record, persisted per case | New shared panel, all four |
| 10 | **Confidence Calibration & Escalation Gate** | Model states a confidence score; below threshold, auto-routes to a human review queue | New in all four (ties directly to GDPR Article 22 requirements below) |

---

## 5. Shared guardrail & compliance layer

Every POC should visibly implement the controls your Business Case Builder already commits to on paper (Module G). Building them into the POC — not just describing them in the business case — is what separates a "toy demo" from something a compliance officer would actually let near real customer data.

Bake these into every use case's Phase "Guardrails" prompt:

- **Citation requirement**: any answer that references policy/appetite/rule text must show the exact source passage (Explain Panel).
- **Confidence threshold + escalation**: below a stated confidence, the UI shows "Escalate to human review" instead of an automated decision (Article 22).
- **Human-review pathway**: every automated decision (STP close, decline, fraud flag) has a visible "Request human review" action, logged.
- **Refusal / advice boundary guardrail**: customer-facing text is checked for regulated-advice language (FSMA boundary) before display.
- **PII redaction on display**: any panel showing raw claimant/broker text should offer a "redact PII" toggle.
- **Audit log**: every AI call — inputs, outputs, model, timestamp, confidence — written to a `audit_log` table (see each SPEC's schema).

---

## 6. Shared operational layer

Turn each single-case demo into a small operational tool:

- **Persistence**: every processed case is saved to Supabase (already true in your originals) — don't lose this.
- **Portfolio/queue dashboard**: a second screen listing every case processed, with KPI tiles (STP rate / average score / escalation rate / average processing time) computed from real rows, not hardcoded.
- **Batch mode**: accept a CSV of N cases and process them in a loop, producing a ranked worklist — this is what makes a demo look like it could run a real queue rather than one claim at a time.
- **Cost/latency telemetry**: sum of tokens and $ per case, visible in the (collapsible) agent performance panel — this is your ROI evidence made literal instead of a business-case slide.

---

## 7. What's new, per use case (at a glance)

| Use case | Original | New in this version |
|---|---|---|
| UC1 Claims/FNOL | 7-agent pipeline, single-claim demo | + photo damage vision assessment, subrogation & reserve-adequacy agents, handler copilot chat, portfolio dashboard, full audit trail, Article 22 human-review gate |
| UC2 Policy Q&A | Single-turn RAG + Explain Panel | + multi-turn conversation, cross-policy comparison, user-uploaded documents, agent/customer mode split, batch QA testing, analytics dashboard |
| UC3 Fraud Detection | 5-agent pipeline, single-claim demo | + interactive entity network graph, investigator copilot chat, batch triage worklist, scenario-library matching visual, backtest/precision-recall panel |
| UC4 Cyber UW | 2-call pipeline + CISA KEV lookup | + explicit threat-intel retrieval agent, underwriter copilot chat, premium/pricing indicator, portfolio risk-accumulation view, renewal year-over-year comparison |

Proceed to the relevant `UCx_SPEC.md` + `UCx_BUILD_PROMPTS.md` pair.
