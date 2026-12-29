# UC1: Claims Triage & FNOL Workbench — v2 Specification
*The UC1 specification. This lived at the repo root as `docs/UC1-claims-fnol-spec.md`, where the
case meant Claude Code never loaded it as project memory on a case-sensitive
filesystem, and where it would collide with `CLAUDE.md` on a case-insensitive
one. It is a use-case spec rather than repo-wide memory, so it now sits with
the other specs in `docs/`; repo-wide memory is `CLAUDE.md` at the root.*

---

## 1. One-line pitch
An agentic workbench that takes a raw First Notice of Loss and, in under a second of model time, produces a coverage check, severity score, fraud signal review, STP decision, handler routing, and a compliant customer letter — now with photo damage assessment, a handler copilot, a live portfolio dashboard, and a full audit trail.

## 2. What's new vs the original playbook
- Photo upload + vision-based damage assessment (Claude vision) feeding the severity agent
- Two new agents: **Subrogation Opportunity Detector**, **Reserve Adequacy Monitor**
- **Handler Copilot Chat** — grounded Q&A over the specific claim's own data
- **Portfolio Dashboard** — every claim ever processed, with real KPI tiles
- **Explain Panel** on every agent, not just fraud
- **Article 22 human-review gate** on every STP/decline decision
- **Batch intake** — process a CSV of claims as a worklist
- Claim status workflow (New → Triaged → Assigned → In Review → Closed)

## 3. Users & job spec
- **Primary user**: claims handler / claims team leader
- **Job spec**: Input = raw FNOL text (+ optional photos) → Output = coverage flag, severity score, fraud signals, STP decision, handler assignment, customer letter → Constraint = must cite evidence for every flag, never fabricate policy facts → Human action = handler reviews, accepts routing, or requests human review

## 4. Agent / AI architecture

| # | Agent | Model call | Input | Output (JSON) |
|---|---|---|---|---|
| 1 | **FNOL Extraction** | Claude Sonnet, text | Raw FNOL text | claimant_name, policy_number, claim_type, vehicle_reg, property_address, incident_date/time/location/description, third_party info, injuries, property_damage_estimate, police info, witnesses, completeness_score, missing_fields[], broker_message |
| 1b | **Damage Vision Assessment** *(new)* | Claude Sonnet, vision | Uploaded photo(s) | damage_severity_band (minor/moderate/severe/total-loss), visible_damage_description, estimated_repair_cost_bracket, confidence |
| 2 | **Coverage Review** | Claude Sonnet | Agent 1 output + coverage_rules.txt | coverage_status, applicable_section, exclusions_to_check[], coverage_note, requires_human_review, review_reason |
| 3 | **Severity Triage** | Claude Sonnet | Agent 1 + 1b + triage_rules.txt | 4-dimension score (financial exposure, injury severity, complexity, reputational), each cited to a specific rule, overall band LOW/MEDIUM/HIGH/LARGE LOSS, reserve_min/recommended/max |
| 4 | **Fraud Signal Review** | Claude Sonnet | Agent 1 + fraud_scenarios.txt | fraud risk LOW/MEDIUM/HIGH + quoted signals from the FNOL text + SIU referral recommendation |
| 5 | **Subrogation Detector** *(new)* | Claude Sonnet | Agent 1 + 2 | subrogation_potential (none/possible/likely), responsible_third_party, recovery_estimate, recommended_action |
| 6 | **Reserve Adequacy Monitor** *(new)* | Claude Sonnet | Agent 3 + portfolio averages (from Supabase) | reserve_vs_portfolio_delta, flag_if_outlier, rationale |
| 7 | **STP Decision** | Rule engine (not LLM) | Agents 2–4 | STP YES/NO + which of the 7 criteria failed + reason codes |
| 8 | **Handler Routing** | Claude Sonnet | All above | handler_team, priority, reserve_recommendation, 6-point briefing |
| 9 | **Communication Drafter** | Claude Sonnet | All above | FCA ICOBS-compliant customer acknowledgement letter + internal briefing header |

All system prompts follow the same three rules used in your original build (extend, don't replace): only extract/state what's explicit; missing = null, never fabricated; return only valid JSON, no markdown fences. Store every prompt in `/lib/prompts/agentN.ts`, versioned.

## 5. Copilot chat (new)
A chat panel scoped to the currently open claim. Retrieval context = this claim's Agent 1–9 outputs + the three source rule files (triage_rules.txt, coverage_rules.txt, fraud_scenarios.txt). System prompt must refuse to answer anything outside the current claim's data ("I can only discuss this specific claim's data"). Example questions it must handle well: "Why was this scored HIGH severity?", "What should I ask the claimant to confirm coverage?", "Draft a follow-up email requesting the missing invoice."

## 6. Data model (Supabase / Postgres)

```sql
create table fnol_claims (
  id bigserial primary key,
  created_at timestamptz default now(),
  claim_ref text unique,
  status text default 'New', -- New, Triaged, Assigned, In Review, Closed
  claimant_name text, policy_number text, claim_type text,
  incident_date text, raw_fnol_text text,
  coverage_status text, severity_band text, severity_score numeric,
  reserve_min numeric, reserve_recommended numeric, reserve_max numeric,
  fraud_risk text, fraud_signals jsonb,
  subrogation_potential text, recovery_estimate numeric,
  stp_eligible boolean, stp_failed_criteria jsonb,
  handler_team text, priority text,
  reinsurance_required boolean,
  processing_time_ms integer, total_tokens integer, total_cost_usd numeric
);

create table fnol_photos (
  id bigserial primary key, claim_id bigint references fnol_claims(id),
  storage_path text, damage_severity_band text, damage_description text,
  estimated_repair_bracket text, confidence numeric
);

create table audit_log (
  id bigserial primary key, claim_id bigint references fnol_claims(id),
  agent_name text, input_summary text, prompt_sent text,
  model_output jsonb, confidence numeric, guardrail_triggered boolean,
  created_at timestamptz default now()
);

create table human_review_requests (
  id bigserial primary key, claim_id bigint references fnol_claims(id),
  reason text, requested_by text, status text default 'Open',
  created_at timestamptz default now()
);

create table chat_messages (
  id bigserial primary key, claim_id bigint references fnol_claims(id),
  role text, content text, created_at timestamptz default now()
);
```

## 7. UI screens

1. **Workbench (main screen)** — Panel A (FNOL input + photo upload + 3 demo scenario buttons + batch CSV upload), Panel B (agent result cards, one per agent, each with an Explain Panel toggle), Panel E (fraud signals with quoted evidence), Panel G (handler briefing), Panel H (customer letter, export as PDF), Panel T (claims timeline), new Panel S (subrogation), new Panel R (reserve adequacy vs portfolio).
2. **Handler Copilot** — slide-out chat panel, available from the workbench once a claim is loaded.
3. **Portfolio Dashboard** (`/portfolio`) — table of all claims (filter by status/severity/fraud risk), KPI tiles (STP rate, avg severity, avg processing time, fraud flag rate, total reserve outstanding), trend chart (claims per day).
4. **Audit Trail** (`/audit/[claimId]`) — full input→prompt→output→confidence record per agent for one claim, exportable.

## 8. Guardrails specific to UC1
- STP auto-close is an Article 22 "legal effect" decision — every STP=YES result must show a visible **"Request human review"** button that writes to `human_review_requests` and flips status to "In Review."
- Customer letter text passes an FSMA advice-language check before it's shown as "ready to send."
- Vulnerable-customer keyword screener on the raw FNOL text (Consumer Duty) — if triggered, route to a human handler regardless of STP score.

## 9. Non-functional
- Target: full 9-agent pipeline under 15s for demo purposes (can be shown with a step-by-step pipeline animation, as in the original).
- Cost budget: keep under ~$0.05 per claim at Sonnet pricing for the full pipeline (batch to Haiku for extraction-only calls if cost matters more than nuance for a given agent).
- Every AI call logged to `audit_log` regardless of success/failure.

## 10. Tech stack
Next.js 14 (App Router, TS), Tailwind + shadcn/ui, Supabase (Postgres + Storage for photos), Anthropic Claude API (Sonnet for reasoning agents, Haiku acceptable for pure extraction), Vercel deploy, `recharts` for the portfolio dashboard, `framer-motion` for the pipeline/ring/timeline animations.

## 11. Demo scenarios to keep
Reuse your three existing gold scenarios (Motor — James Richardson STP; Property — Watkins fraud; Meridian — Large Loss/reinsurance) and add a fourth: a claim with clear subrogation potential (e.g., rear-end collision, other party fully at fault) to showcase Agent 5.
