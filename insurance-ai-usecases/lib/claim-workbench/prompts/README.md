# Prompts

One file per agent (Claude.md section 4). Each exports a versioned system prompt string and a zod schema for the agent's JSON output.

All LLM agents run on Gemini (`lib/gemini.ts`, default `gemini-2.5-flash`).

| File | Agent | Model call |
|---|---|---|
| agent1_extraction.ts | FNOL Extraction | LLM, text |
| agent1b_vision.ts | Damage Vision Assessment | LLM, vision |
| agent2_coverage.ts | Coverage Review | LLM |
| agent3_severity.ts | Severity Triage | LLM |
| agent4_fraud.ts | Fraud Signal Review | LLM |
| agent5_subrogation.ts | Subrogation Detector | LLM |
| agent6_reserve.ts | Reserve Adequacy Monitor | LLM |
| agent7_stp.ts | STP Decision | rule engine (no LLM) — exports criteria + schema only |
| agent8_routing.ts | Handler Routing | LLM |
| agent9_communication.ts | Communication Drafter | LLM |

`shared.ts` holds the three ground rules injected into every prompt. Rule documents the agents cite live in `/data/rules`.
