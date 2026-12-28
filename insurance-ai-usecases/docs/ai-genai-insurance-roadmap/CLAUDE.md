# Project Memory — AI & GenAI in Insurance Mastery Roadmap

*This file auto-loads as context whenever a session works inside `docs/ai-genai-insurance-roadmap/`. It exists so any future session (mine or another) can extend this roadmap without re-deriving its structure, conventions, or history from scratch. Keep it updated whenever the roadmap changes materially.*

---

## What this is

A ~103,000-word, 39-module learning roadmap taking a learner from **intermediate AI/ML knowledge** to **McKinsey/BCG-grade insurance AI consulting and solution engineering**. Built for the repo owner (Gazal Gupta, Principal Consultant, Insurance Analytics at ITC Infotech) as a structured, weekly-cadence program. Governing philosophy: *be able to defend any AI-related position and offer at least three solutions with trade-offs* — every module ends in a defense drill.

Lives entirely under `docs/ai-genai-insurance-roadmap/`. Entry point: **[README.md](./README.md)**. Visual overview: **[roadmap.html](./roadmap.html)** (published as a Claude Artifact; also committed to the repo). Progress log: **[progress-tracker.md](./progress-tracker.md)**.

**Current state (as of last update): 55 files, 39 modules across 8 tiers, 12 appendices, 55 Mermaid diagrams, 1 HTML visual overview, 1 progress tracker. All committed and pushed to branch `claude/ai-genai-insurance-roadmap-8mk69a`, PR #1 on `gazal-gupta/InsuranceAI_UseCases` (draft).**

---

## How the program is structured (tiers → modules)

| Tier | Modules | Theme |
|---|---|---|
| **Part I — Core** | M1–M8 | AI/ML/DL/GenAI foundations → LLMs → prompting → RAG → agents → AI risk/EU AI Act → GenAI economics → synthesis/publication. The original 12-month program as requested. |
| **Part II — Advanced & Innovation** | M9–M12 | Insurance innovation & new value creation, data strategy, scaling AI/LLMOps, the frontier & future. |
| **Part III — Domain Depth & Transformation** | M13–M15 | Line-of-business deep dives, emerging-tech convergence, transformation & consulting playbook. |
| **Part IV — Specialist Electives** | M16–M21 | Actuarial×AI, global AI regulation, AI security/MLSecOps, insurtech/vendor ecosystem, AI product management, conversational/voice CX. |
| **Part V — Program Leadership** | M22 | The AI/GenAI program lifecycle: discovery→delivery→value realization (incl. controlled impact evaluation / causal attribution, outcome-based commercial models). |
| **Part VI — Applied Consulting Playbooks** | M23–M27 | 12-step discovery, hypothesis & experiment design, solution architecture & build, business case & value engineering, risk/compliance & deployment governance. **Incorporates and expands two ITC Infotech source documents** (see below). |
| **Part VII — Enterprise Architecture & Solution Engineering** | M28–M32 | Enterprise/solution architecture & NFRs, legacy modernization & core-system integration, data infrastructure & pipelines, integration architecture (APIs/microservices/events/standards), agentic AI infrastructure & the emerging ecosystem (MCP/A2A). |
| **Part VIII — Advanced Practitioner Modules** | M33–M39 | Responsible AI/fairness engineering, AI evaluation & QA engineering, causal AI & advanced analytics, AI for the insurer's own enterprise (back office), sustainability/green AI & ESG, AI contracting/procurement/commercial models, human-AI interaction/trust/UX design. |

**Appendices A–L** (all in this folder, `appendix-*.md`): A Consulting Toolkit · B Insurance Value-Chain Case Library (50+ use cases) · C Reading & Resource Library · D Defense Drills & Assessment (the full question bank + rubrics — extended every time a new module is added) · E Glossary · F Line-of-Business Cheat-Sheets · G Failure Case Library (real AI disasters dissected) · H Numbers Every Expert Knows (benchmark ranges) · I Deliverable Template Library · J End-to-End Worked Case Studies (UC1–UC4 run through the full 10-beat arc) · K Prompt & Agent Library (concrete example prompts) · L Reference Architecture Pattern Library (7 reusable patterns).

## File naming convention
`module-<N>-<kebab-slug>.md` and `appendix-<letter>-<kebab-slug>.md`. Never renumber existing modules/appendices — always append new ones with the next number/letter to avoid breaking existing cross-links.

---

## The fixed module template (every module follows this)

1. **Title + tier/week header** with a one-paragraph framing blockquote (why this module matters, how it connects to the rest of the roadmap).
2. **"Visual overview"** — a Mermaid diagram (flowchart/decision-tree/quadrant) immediately after the header, before "## Module goal". **Every module has exactly one.** This is a hard convention — do not add a new module without one.
3. **Module goal** paragraph.
4. **Weekly (or numbered) sections**, each with: objectives → concepts to master → technical deep-dive → insurance application → consulting lens → lab/build → weekly deliverable → **defense drill** → time budget. (Field-reference-style modules in Parts VI–VIII use numbered sections instead of weeks, since they're meant to be consulted, not paced.)
5. **Capstone** at the end of multi-week modules, with its own defense drill.
6. **Module exit checklist** — a checkbox list graded against the L1–L4 mastery scale.
7. **`→ Next:`** link to the following module (or `← Back to Roadmap Home` on the last module of a Part).

**Cross-linking discipline:** every module liberally cross-references others by relative link (`[Module 6](./module-6-ai-risk-ethics-eu-ai-act.md)`) wherever a concept was taught elsewhere — this is what makes the 39 modules feel like one system rather than 39 essays. When adding content, follow this pattern.

## The four mastery levels (used everywhere)
**L1 Explain** (teach it on a whiteboard) → **L2 Apply** (build it) → **L3 Advise** (frame it as a client recommendation with a value case) → **L4 Defend** (survive a hostile challenge, offer 3 alternatives). Every defense drill and exit checklist is graded against this scale. Full rubric in Appendix D.

## Cross-cutting threads (apply to every module's labs, not just their own module)
Red-team vs. blue-team · post-mortem discipline · steelman-the-alternatives — introduced in the README §2 operating-system section, meant to run through everything.

---

## Source material already incorporated

Two confidential ITC Infotech Word documents were uploaded and fully incorporated (not just referenced) into **Part VI**:
1. **"Consulting-Grade Discovery Module"** (12-step hypothesis-driven framework, Part A general insurance + Part B cyber underwriting showcase + Part C hypothesis/experiment-design methodology) → became **Module 23** (discovery) and **Module 24** (hypothesis/experiment design).
2. **"GenAI Business Case Builder"** (7 modules: problem discovery, solution architecture, data templates, ROI model, KPI scorecard, before/after flows, risk & compliance, implementation roadmap) → became **Module 25** (architecture/build), **Module 26** (business case/ROI), **Module 27** (risk/compliance/deployment).

The original `.docx` files were **not** committed to the repo (they were confidential uploads) — only the adapted, expanded, integrated *methodology* was written into the roadmap in Claude's own words, cross-linked with the rest of the program. If asked to incorporate more source documents in future, follow the same pattern: extract → gap-check against existing modules → write new/expanded modules that integrate (don't just append) the source content, with full cross-linking — and don't commit the raw source files.

---

## Design decisions worth knowing before extending

- **This repo's own use cases (UC1 Claims/FNOL, UC2 Policy Q&A, UC3 Fraud, UC4 Underwriting) are the "living lab."** Nearly every module references them for worked examples — e.g., "UC1's Article-22 human-review gate," "UC4's config-driven `LineConfig` pattern," "the repo's deterministic STP/pricing engines." Appendix J has four full end-to-end case studies built on them. Keep doing this — it's what makes the roadmap concrete rather than generic.
- **The recurring architectural lesson (stated explicitly in Appendix J's closing "meta-lesson"):** exploit GenAI for extraction/synthesis/drafting; fence off decisions, arithmetic, and connections (fraud rings, pricing, STP) into deterministic code; gate consequential actions behind meaningful human review; prove value with controlled evaluation; land it into the existing workflow. Nearly every module reinforces some facet of this pattern — stay consistent with it.
- **Tiering is deliberately honest, not hype-inflated:** the README explicitly says Part I alone is "the complete 12-month program" and Parts II–VIII are an "ambition tier," with Part IV/VI/VII explicitly framed as "pull-when-needed" rather than a forced sequential slog. Preserve this framing — it's core to the roadmap's credibility (a roadmap about anti-over-engineering that itself over-engineers would be self-defeating).
- **All specific numbers (ROI %, £ figures, regulatory penalty amounts, benchmark ranges) are explicitly flagged as illustrative/indicative** with "verify against current primary sources" caveats (see Appendix H and Module 26). Don't strip these caveats when editing.
- **Verification is not legal/actuarial/regulatory advice** — Module 6/17/27 all carry disclaimers to that effect. Preserve them.

---

## Housekeeping checklist — follow this whenever adding a new module or appendix

1. Write the module file following the template above (Visual overview Mermaid diagram is mandatory).
2. Add its row to the relevant Part's table in **README.md** (§3), and to the mermaid tier-map diagram if a new Part is created.
3. Update the portfolio-count sentence and the "twenty-two/twenty-seven/thirty-two/thirty-nine flagship pieces" line in README.md §5 (deliverable cadence).
4. Add its defense-drill questions to **appendix-d-defense-drills-and-assessment.md**'s per-module question bank.
5. Add its row(s) to **progress-tracker.md** (module log table + portfolio checklist).
6. If it changes the total module/tier/appendix count, update the root-level `/home/user/InsuranceAI_UseCases/README.md` one-line pointer too.
7. If it's visually significant, consider adding a card to **roadmap.html** (tier grid) — re-publish via the Artifact tool (same file path) to update the hosted visual.
8. **Always run the verification pass before committing:**
   ```bash
   cd docs/ai-genai-insurance-roadmap
   # missing link targets:
   grep -rhoE '\]\(\./[a-zA-Z0-9._-]+\.(md|html)' *.md | sed -E 's/\]\(\.\/(.*)/\1/' | sort -u | while read -r f; do [ -f "$f" ] || echo "MISSING: $f"; done
   # unbalanced code fences:
   for f in *.md; do c=$(grep -c '```' "$f"); [ $((c % 2)) -ne 0 ] && echo "UNBALANCED: $f ($c)"; done
   ```
9. Commit with a descriptive message (see recent git log in this folder for style/tone — long, structured bullet-point bodies, no AI-model-name mentions, `Co-Authored-By: Claude Opus 4.8` + session link trailer), push to `claude/ai-genai-insurance-roadmap-8mk69a`, and update PR #1's description via `mcp__github__update_pull_request` (title + body reflecting new totals).

---

## What's NOT yet done (possible future extensions, not committed to)

- A slide-deck (.pptx) version of the flagship capstone pitch (Module 8/15 mention this as a deliverable the *learner* produces — the roadmap itself doesn't ship one).
- Anki-importable flashcard decks (mentioned as a learner habit, not built as an asset).
- Filled-in (not blank) versions of every Appendix I template using a specific worked client scenario (Appendix J's case studies partially cover this narratively but don't include literal filled spreadsheets).
- Quizzes/answer keys per module.
- Further source-document gap-checks if the user uploads more ITC Infotech or other consulting materials — follow the "Source material already incorporated" pattern above.

**Do not start any of these speculatively — wait for the user to ask, per their explicit direction to keep the roadmap's own philosophy of not over-building.**
