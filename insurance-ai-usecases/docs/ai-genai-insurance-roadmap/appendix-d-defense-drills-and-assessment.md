# Appendix D — Defense Drills & Assessment

**This appendix is the engine of your stated goal:** *"so deep that I can defend against any AI-related problem and suggest multiple solutions."* Defending well is a *trained skill*, not a byproduct of knowing things. This is the training ground: a question bank of hostile challenges, a scoring rubric, and the drill protocol.

> **The one rule of every drill:** never give a single answer. Acknowledge → position → **three options/reasons with trade-offs** → name the residual risk → recommend. (The universal defense structure from [Appendix A §15](./appendix-a-consulting-toolkit.md).) If you gave one answer, you failed the drill even if the answer was right.

---

## How to run a defense drill

1. **Solo mode (weekly):** pick 3 questions from the current module's bank. Set a 90-second timer per question. Answer *out loud*, recorded. Then score yourself against the rubric and note the weakest dimension.
2. **Panel mode (monthly/capstone):** recruit peers/mentors (or role-play multiple personas yourself). They pick 5–7 questions across modules, interrupt, and push back on your answers ("that's not good enough — what if…"). 30+ minutes. Score against the full rubric.
3. **Adversarial escalation:** for any answer, the challenger must attack it once more ("but that mitigation costs too much / the regulator won't accept it"). You must hold or gracefully update. *Updating on good evidence scores higher than stubbornly defending a weak position.*

---

## The scoring rubric (score each 1–5; target ≥4 to pass a module)

| Dimension | 1 (novice) | 3 (competent) | 5 (consulting-grade) |
|---|---|---|---|
| **Correctness** | Factually shaky | Mostly right | Precise, current, nuanced |
| **Structure** | Rambling | Some order | Answer-first, MECE, rule-of-three |
| **Multiple solutions** | One answer | Two options | 3+ options with clear trade-offs |
| **Insurance grounding** | Generic | Some domain link | Specific to value chain, regs, P&L |
| **Commercial framing** | No $ | Vague value | Quantified, tied to combined ratio |
| **Risk honesty** | Overclaims | Notes some risk | Names residual risk + mitigation |
| **Composure under fire** | Defensive/flustered | Holds | Calm, updates on evidence, reframes |

**Passing a module = averaging ≥4 across its capstone panel drill.** Log your scores; the trend is your progress.

---

## The universal challenge patterns (memorize — every hard question is one of these)

1. **The hype attack:** "Isn't this all overblown?" → separate signal from hype, cite what's real *and* what's not.
2. **The over-reach attack:** "Why not use GenAI/agents for everything?" → right-tool-for-the-job; simpler alternative.
3. **The reliability attack:** "How do you guarantee it won't [hallucinate/err]?" → you can't guarantee; you *contain* (grounding + determinism + HITL + monitoring).
4. **The regulator attack:** "This breaches [Act/Duty/Art. 22]." → classify, cite controls, name residual risk + remediation.
5. **The fairness attack:** "This discriminates." → legitimate differentiation vs. proxy discrimination; fairness metrics + the value choice + who owns it.
6. **The cost attack:** "This costs too much at scale." → per-transaction economics; the levers; options at different cost/quality points.
7. **The build-vs-buy attack:** "Why build/buy this?" → differentiator vs. commodity; TCO; concentration risk.
8. **The "why won't it fail like last time" attack:** → operating model, adoption, governance, kill-gates.
9. **The cross-domain attack (hardest):** "Your cheap-model choice vs. your fairness requirement — reconcile them." → hold two constraints at once, find the design that satisfies both or name the trade-off explicitly.

---

## Question bank by module

### Module 1 — AI/ML/DL/GenAI
- Use GenAI to set motor premiums — good idea? (3 alternatives)
- "Our fraud model is 96% accurate." Tear it apart.
- "Deep learning is the future — use a neural net for pricing." Rebut.
- "We have 10 years of data, so we can build a fraud model." What must hold first?
- When should an insurer *not* use AI at all? Give the test.

### Module 2 — How LLMs work
- Guarantee the claims AI never invents a policy term. (You can't say "it won't.")
- "Just paste the whole claims file into the prompt." Why not?
- "Our competitor fine-tuned their model, so we must too." Rebut.
- "It explained its reasoning, so we can trust it." Separate reasoning from verification.
- Which model tier for which of our use cases, and why not just always use the best?

### Module 3 — Prompt Engineering
- "Prompting is just typing questions." Defend it as engineering.
- "How do we stop the model returning garbage that breaks our claims system?"
- "This LLM will get us breached." (injection) — layered defense + the class you can't fully eliminate.
- "How do you *know* your prompt works — did you eyeball a few?"
- "Can we let AI read the medical report and set the reserve?"

### Module 4 — RAG & Vector DBs
- "Why not just fine-tune on all our policies?"
- "Prove it won't tell a customer they're covered when they're not."
- "Retrieval isn't finding the right clause." Diagnose before blaming the model.
- "Just use [hot vector DB], everyone does." When does `pgvector`/Postgres win?
- "Let's build GraphRAG + agentic multi-hop for our policy bot." Over-engineered?

### Module 5 — Agents
- "Replace the whole claims pipeline with one autonomous agent." Why a workflow instead?
- "Give the agent the payments API so it can settle claims." Contain it.
- "More agents means more intelligence." Rebut.
- "Autonomous agents will handle the whole underwriting file." (reliability-decay maths)
- "Does a machine decide to decline this claim?" (Art. 22, human-review gate)

### Module 6 — Risk, Ethics & EU AI Act
- "Your pricing AI — is it high-risk, and are you compliant?"
- "Your AI charges minority postcodes more." (proxy discrimination + fairness evidence)
- "A customer demands to know why the AI declined them."
- "Who is accountable if the AI causes harm, and how would we even know?"
- "AI is just software — our existing controls cover it." Rebut.

### Module 7 — Economics & ROI
- "This will cost a fortune at scale." (per-transaction + levers + options)
- "The vendor says it's just $X/month." (missing TCO lines)
- "Show me this moves the combined ratio, not just 'productivity.'"
- "Walk me through NPV/payback — and what if you're wrong?"
- "Let's launch ten pilots and see what sticks." (platform vs. pilots)

### Module 9 — Innovation
- "Prevention cannibalizes our premium — why reduce our own book?"
- "Parametric has basis risk — a mis-selling nightmare." Mitigate.
- "Personalized pricing = charging the max each person will pay." Distinguish.
- "Insuring AI failures is uninsurable — correlated and unmodelable." Respond.
- "We're an insurer, not a tech platform — ecosystems are a distraction."

### Module 10 — Data Strategy
- "Big tech will out-data us." (moat defense)
- "Just build the model, we'll fix the data later." Rebut.
- "This external dataset boosts pricing 5% — let's use it." (permissibility first)
- "Let's just synthesize training data — no privacy problem." (leakage/bias)
- "We hired great data scientists — why isn't AI delivering?"

### Module 11 — Scaling
- "We've done 15 pilots — why no enterprise value?"
- "Just build each use case standalone — faster." (platform economics)
- "The vendor updated the model overnight and outputs changed." Prevent it.
- "What happens when the AI provider goes down mid-day, and cost spiraling?"
- "Centralize AI or embed it in the BUs?" (hub-and-spoke + workforce)

### Module 12 — Frontier & Future
- "Reasoning models/agents will fully automate underwriting next year." Temper it.
- "Is AGI coming, and should we bet the company on it?" (sober + robust strategy)
- "If AI makes everything safer, doesn't insurance shrink to nothing?"
- "How do you keep your AI advice current when it changes monthly?"
- Defend a specific prediction — then defend *changing* it.

### Module 13 — Line-of-Business Deep Dives
- "Accelerated underwriting just denies cover to sick people faster." (life; fairness + high-risk)
- "Automate coverage denials to cut medical spend." (health; denial-of-care third rail — refuse the framing)
- "Use AI to charge each customer the maximum they'll pay." (personal lines; fair-value/price-walking)
- "AI submission automation will cut out our brokers." (commercial; enablement vs. disintermediation)
- "AI can't handle our bespoke risks — every slip is unique." (specialty; augmentation framing)
- "AI cat models will let us price climate risk precisely." (reinsurance; tail-risk humility)
- "Microinsurance can't be profitable — premiums are tiny." (inclusive; AI unit economics)

### Module 14 — Emerging Tech Convergence
- "Slap sensors on everything and prevention pays for itself." (IoT barriers)
- "Underwrite every property from satellite images — no surveys." (geospatial gating)
- "We need a blockchain strategy — everyone's doing it." (the when-does-blockchain-add-value test)
- "Build digital twins for our whole portfolio." (right-sizing vs. over-engineering)
- "Real-time telematics = uploading everyone's location — privacy disaster." (edge/federated alternative)
- "Buy a deepfake detector and we're protected." (arms race; layered defense)

### Module 15 — Transformation & Consulting Playbook
- "Won't this AI put half our underwriters out of work?" (augmentation + responsible transition)
- "We built a great AI tool but nobody uses it." (adoption failure diagnosis)
- "AI transformation means layoffs — just be honest." (responsible-transition case)
- "Where would you even start with our AI ambition?" (diagnose→design→deliver lifecycle)
- "Why you? There are a hundred AI consultants." (the unique-intersection pitch)
- Rapid-fire cross-functional panel on one recommendation (CEO/CFO/CRO/CIO simultaneously) — hold the room.

### Module 16 — Actuarial Science × AI
- "AI will replace actuaries." (control cycle, accountability, augmentation)
- "Just use the most accurate GBM for pricing." (interpretability/filing/fairness; hybrid)
- "Let AI set our reserves automatically." (financial-statement materiality, validation, HITL)
- "AI can speed up our capital modeling." (defensible plays vs. the third rail)
- "Use AI to optimize price to what each customer will pay." (legitimate vs. exploitative line)

### Module 17 — Global AI Regulatory Landscape
- "We comply with the EU AI Act, so we're covered globally." (divergence)
- "Our model doesn't use race, so it can't discriminate." (US disparate-impact/proxy)
- "The UK has no AI law, so we're less constrained there." (Consumer Duty/SM&CR)
- "Run our global AI platform from one region to save cost." (data sovereignty → architecture)
- "One global standard or per-jurisdiction?" (strictest-applicable vs. localized)

### Module 18 — AI Security & MLSecOps
- "Our AI is behind the firewall, so it's secure." (ML-specific attack surface)
- "How could someone attack our fraud model?" (evasion/poisoning/extraction/inversion)
- "Give our claims agent write-access to speed things up." (agent security, blast radius)
- "We just call a foundation-model API — supply chain isn't our problem." (deployer risks)
- "We security-tested it at launch, so we're good." (continuous red-teaming)
- "How would you *price* AI-failure risk for a client buying cover?" (security→underwriting)

### Module 19 — Insurtech, Vendor & Big-Tech Ecosystem
- "There are hundreds of insurtech vendors — how do we make sense of them?" (layered map)
- "Should we build our own AI or buy a vendor?" (differentiator vs. commodity)
- "Let's acquire an insurtech to jump-start our AI." (buy vs. partner/invest risks)
- "Will Amazon/Google put us out of business?" (moats; partner without lock-in)

### Module 20 — AI Product Management
- "The business wants an 'AI assistant' — build it." (problem-first discovery)
- "The AI needs to be 100% accurate or we can't use it." (acceptable-error-profile)
- "The model works in testing — just turn it on for everyone." (shadow→scale rollout)
- "We launched the AI product — the project's done." (lifecycle ownership)

### Module 21 — Conversational, Voice & CX AI
- "Replace the whole contact center with an AI voice bot." (assist-first, selective automation)
- "Voice AI is just chat with a microphone." (latency/ASR/turn-taking/handoff)
- "Let the bot answer everything to maximize deflection." (advice boundary, vulnerability, abstention)
- "AI deflection will cut our contact-center cost 50%." (temper; assist + auto-QA + measured deflection)

### Module 22 — Program Lifecycle & Value Realization
- "We have 20 AI initiatives and no idea which are working." (gated lifecycle + value assurance)
- "The CEO wants a GenAI project — just pick something and start." (discovery discipline)
- "We'll figure out how to measure success once it's live." (baseline + success/kill criteria up front)
- "The tool saves 20 minutes per claim — that's our ROI." (booked benefit vs. soft saving)
- "Loss ratio improved after we deployed — so it's working, right?" (attribution; controlled evaluation)
- "The vendor wants to be paid on outcomes — less risk for us, great." (measurement/gaming/attribution)

### Module 23 — 12-Step Discovery Playbook
- "Skip discovery — we know we want a GenAI UW tool, just build it." (charter, suitability, baseline)
- "Why present non-AI options? We're here to do AI." (rigor, credibility, the suitability screen)
- "The biggest time sink is broker submission prep — automate that with AI." (where AI actually helps)
- "Everyone wants their pet use case built first." (value×feasibility×risk scoring as neutral ground)

### Module 24 — Hypothesis Engineering & Experiment Design
- "The pilot hit 88% vs a 90% target — basically success, let's scale." (moving goalposts, sample size)
- "Loss ratio fell after go-live, so the AI works." (attribution; shadow/A-B/diff-in-diff)
- "We'll define success once we see how the demo goes." (criteria before data; falsifiability)
- "A 10-case pilot showed 90% accuracy." (sample size; one error = 10pp swing)
- "The model is 94% accurate — that's the business case." (proxy vs business metric)

### Module 25 — Solution Architecture & Build Playbook
- "The demo gets 94% accuracy — ship it." (gold-set representativeness, data readiness, guardrails)
- "Just build the model, the data's fine." (data-readiness scorecard; remediate first)
- "Use the best frontier model everywhere." (model tiering by task; cost)
- "Why do we need a gold test set — we can eyeball it?" (no claim without one; sizing)

### Module 26 — Business Case & Value Engineering
- "872% ROI? That's a vendor fantasy." (benefits-from-baselines vs costs-from-quotes; conservative case)
- "Just show me the Year-1 payback." (EY: Year-3 NPV, not Year-1 payback)
- "Give me one ROI number." (three scenarios; separate benefits/costs; risk-adjust)
- "Present the optimistic case — it's more exciting." (conservative case is more credible)

### Module 27 — Risk, Compliance & Deployment Governance
- "This claims-STP tool will get us FCA + ICO enforcement." (Art-22 gate, DPIA, Consumer Duty controls)
- "We're not in the EU, so the AI Act doesn't apply." (five frameworks; Lloyd's, FCA, PRA still bite)
- "Compliance can catch up after we launch." (pre-deployment hard gates; BCG 'build trust')
- "Let's build the full workbench in the PoC to impress them." (think big, start small; prove one hypothesis)

### Module 28 — Enterprise & Solution Architecture
- "We picked the model and built a demo — we're basically done." (the ~80%: integration, data, NFRs, DR)
- "Why do we need to specify latency/availability targets?" (NFRs decide production-readiness)
- "Build real-time streaming for everything." (sync/async/batch/streaming is an architecture decision)
- "Just let the AI write to the core system automatically." (system of record; wrap vs replace)

### Module 29 — Legacy Modernization & Integration
- "We must replace our policy-admin system before any AI." (wrap-first; document/dark-data unlock)
- "There's no API, so we can't get the data." (batch/CDC/RPA/doc-extraction options)
- "The AI tool is separate from the claims desktop — fine." (the last mile; adoption = 0 otherwise)
- "Rip and replace the mainframe — it's the blocker." (strangler fig; AI accelerates modernization)

### Module 30 — Data Infrastructure & Engineering
- "Our RAG quoted an out-of-date wording to a customer." (stale index/no version metadata/no freshness job)
- "Build streaming pipelines for everything." (batch vs real-time; complexity/cost)
- "The model works in test but not live." (training/serving skew; stale index; data observability)
- "Data governance is a policy doc." (catalog/lineage/access/PII/residency as infrastructure)

### Module 31 — Integration Architecture: APIs, Microservices, Events
- "Build 15 microservices + Kafka for the first pilot." (right-size; modular monolith; premature complexity)
- "Our AI tool is its own island." (API-led; event-driven; agent-ready APIs)
- "What's ACORD?" (insurance interoperability standards; GenAI maps to/from them)
- "Point-to-point integrate the AI to each system." (three-tier API model; iPaaS/gateway)

### Module 32 — Agentic AI Infrastructure & Ecosystem
- "Build an autonomous multi-agent system to run underwriting end-to-end." (bounded autonomy; foundations)
- "Hard-wire it to [today's hot model/framework]." (model abstraction; lock-in; MCP/standards)
- "On whose authority does this agent act?" (agent identity, scoped permissions, confused-deputy)
- "The model will be obsolete in a year — why build now?" (future-proofing; durable foundations)

### Module 33 — Responsible AI: Fairness & Explainability Engineering
- "Just remove race and postcode and the model is fair." (proxies, label bias, outcome testing)
- "Which fairness metric should we hit?" (impossibility result; value choice; who owns it)
- "The AI explained its decision, so it's transparent." (post-hoc explanations can be unfaithful)
- "Fairness testing will slow us down." (it's a regulatory + reputational necessity; frontier trade-off)

### Module 34 — AI Evaluation & QA Engineering
- "We tested a few examples and it looked great — ship it." (pyramid; sizing; taxonomy; gate)
- "The model is 94% accurate." (faithfulness/abstention/fairness; slice analysis; business metric)
- "Let an LLM grade the outputs." (LLM-as-judge bias; calibration against humans)
- "We evaluated it at launch." (regression gates; model-version change management)

### Module 35 — Causal AI & Advanced Analytics
- "Discounted customers retain better, so discounts work." (confounding; uplift; RCT)
- "Sensor customers have fewer claims — the app works." (selection bias; diff-in-diff)
- "The model is very accurate, so we can act on it." (prediction vs causation for interventions)
- "The LLM said X causes Y." (LLMs are bad at causation; need causal evidence)

### Module 36 — AI for the Insurer's Own Enterprise
- "Internal back-office AI is a distraction from competitive advantage." (fast/safe ROI; capability; reuse)
- "Where do we start with AI?" (internal quick wins de-risk and fund customer-facing bets)
- "Internal means we can skip governance." (PII/IP/security still apply)
- "Automate hiring with AI." (employment-discrimination risk; human decides)

### Module 37 — Sustainability, Green AI & AI for ESG
- "Sustainability is a distraction — we're here to make money." (Green AI = FinOps; PRA; commercial)
- "AI is bad for the environment, so we shouldn't scale it." (inference levers; measure + optimize)
- "Let AI write our climate disclosures." (greenwashing risk; grounding + human sign-off)
- "Green AI costs more." (the levers reduce cost AND carbon together)

### Module 38 — AI Contracting, Procurement & Commercial Models
- "Outcome-based deal = no risk for us." (measurement/attribution/gaming; who designs measurement)
- "The vendor owns whatever the AI produces, right?" (IP/output ownership; negotiate explicitly)
- "Who's liable when the AI errs?" (allocate liability; probabilistic systems fail)
- "The provider can update the model whenever." (model-change notice/pinning; broken evals)

### Module 39 — Human-AI Interaction, Trust & UX
- "The AI is accurate, so auto-approve its outputs." (automation bias; meaningful review vs adoption)
- "They saw it err once and now ignore it." (algorithm aversion; trust calibration)
- "Just show the answer — users don't need the evidence." (verify/override; the UX of uncertainty)
- "Same interface for underwriters and customers." (expert vs vulnerable-customer design)

---

## The cross-domain gauntlet (final-capstone level — the true test)

These force you to hold *multiple modules in tension* at once. This is the definition of mastery.

- "Your cheapest-model choice (M2/M7) — does it survive the fairness test (M6)?"
- "Your platform ROI (M7/M11) assumes an adoption rate — defend it against your own change-management caveat."
- "Your agent design (M5) — is it EU AI Act high-risk (M6), and does that break your cost case (M7)?"
- "Your prevention thesis (M9) shrinks your premium base — reconcile with the growth story you just sold."
- "Your frontier bets (M12) vs. your governance caution (M6) — you can't have both. Choose, and defend it."
- "You recommended RAG over fine-tuning (M4), a workflow over an agent (M5), and `pgvector` over a vector DB (M4). Aren't you just always picking the conservative option to avoid blame?"

**If you can walk into these calmly, structure an answer, offer options, quantify, name the residual risk, and update gracefully when pushed — you have achieved the goal of this entire program.**

---

## Monthly self-assessment log (template)

```
Month: __   Modules covered: __
Weekly self-grades (L1–L4): W_: __  W_: __  W_: __  W_: __
Capstone/panel drill rubric scores (1–5):
  Correctness __ Structure __ Multiple-solutions __ Insurance __ Commercial __ Risk-honesty __ Composure __
  Average: __ (≥4 to advance)
Weakest dimension this month: ______  → drill focus next month: ______
Portfolio artifact produced: ______
One thing I can now defend that I couldn't last month: ______
```

Keep this log for every module (all 15 across the three tiers). At the end it *is* your evidence of mastery — and a genuine talking point in any consulting interview.

← Back to **[Roadmap Home](./README.md)**
