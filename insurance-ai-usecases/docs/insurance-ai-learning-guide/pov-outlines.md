# The Ten Executive POVs — Outlines

**The evangelism layer · Companion to [§15.1](./15-lead-strategist-craft.md#151-market-shaping) and the [curriculum](./curriculum.md) (phase P17) · Outlines, not essays**

> **A POV is tested by whether anyone argues with it.** Each outline below uses the structure from the first roadmap — *what is changing → why now → insurance impact → what leaders should do → where to start → risks → roadmap* — and adds the two parts the guide demands of a citable position, from [§15.1.1](./15-lead-strategist-craft.md#1511-the-pov-that-gets-argued-with--the-outline): **the falsifier** and **the concession**. A POV with neither reads as marketing.
>
> **Evidence rule.** Each outline points to the sections and the graded cases that support it. **Nothing here is a claim of fact beyond those sources**; the positions are grade D by design — offered to be argued with. Before publishing any, re-check the dated material in [§49](./49-what-insurers-have-actually-deployed.md) and [§19](./19-regulatory-requirements-by-region.md).

---

## POV 1 — The Future of AI-Enabled Underwriting

| Part | Outline |
|---|---|
| **The claim, in the first paragraph** | AI will first change what an underwriter reads, not what an underwriter decides. |
| **What is changing** | Submissions arrive as documents; reading and chasing consume the time that judgement needs. |
| **Why now** | Document extraction is cheap and good enough; capacity is the constraint in specialty. |
| **Insurance impact** | Faster first response and more risk seen per underwriter; the commit stays human. |
| **What leaders should do** | State the capacity decision before the build; keep the underwriter on every bind; hold authority limits in code. |
| **Where to start** | One class of business, one broker segment, extraction and triage only ([§50](./50-specialty-submission-to-quote-end-to-end.md)). |
| **Risks** | Ranking mistaken for declining; adverse selection if the declined set is never reviewed. |
| **Roadmap** | Pilot → shadow → assist → partial triage; widen only after the gold set holds by segment. |
| **The falsifier** | If underwriters with the tool write no more risk than those without, capacity was not the constraint. |
| **The concession** | In lines where the decision is mostly pricing arithmetic, the reading step is small and the thesis is weak. |
| **Evidence in this guide** | [§49.3](./49-what-insurers-have-actually-deployed.md#493-underwriting-in-production) AIG, Hiscox, Travelers; [§46](./46-choosing-the-pattern.md); [§50](./50-specialty-submission-to-quote-end-to-end.md) |

## POV 2 — From Claims Automation to Autonomous Claims Operations

| Part | Outline |
|---|---|
| **The claim, in the first paragraph** | Autonomy in claims is a ladder with a payment at the top, and the climb is limited by evidence, not by models. |
| **What is changing** | Agents can now run multi-step claims work; the question is how much authority they hold. |
| **Why now** | Agentic deployments cluster in claims because the lower rungs are practical there. |
| **Insurance impact** | Cycle time and consistency first; indemnity effects only when measured against a holdout. |
| **What leaders should do** | Publish the autonomy ladder per claim type; keep the payment behind a gate the agent cannot satisfy. |
| **Where to start** | Low-value, single-peril, clean-coverage claims, human on the payment ([§27](./27-end-to-end-agentic-claims.md)). |
| **Risks** | Fraud pressure rises with automation; surge events invite over-reach. |
| **Roadmap** | Assist → propose → approve → narrow autonomous tier, each rung gated by measured override and leakage. |
| **The falsifier** | A deployment that reports a signed settled-amount delta against a holdout while holding commit authority would weaken the ladder. |
| **The concession** | Where products are simple and customers want speed, narrow straight-through is already normal. |
| **Evidence in this guide** | [§49.4](./49-what-insurers-have-actually-deployed.md#494-claims-in-production) Allianz Nemo, Travelers; [§27](./27-end-to-end-agentic-claims.md); [§22](./22-agentic-ai-product-management.md) |

## POV 3 — Why Most Insurance GenAI Pilots Fail to Scale

| Part | Outline |
|---|---|
| **The claim, in the first paragraph** | Pilots stall because nobody can say what the system may decide, so nobody can sign it. |
| **What is changing** | Pilots proved the model can read; production needs an accountable owner. |
| **Why now** | Regulators and boards now ask for inventories and evidence, not demos. |
| **Insurance impact** | Stranded pilots, duplicated spend, scepticism that slows the next programme. |
| **What leaders should do** | Write the boundary, the gold set and the kill criterion before the pilot starts. |
| **Where to start** | Take one stalled pilot and draw its boundary in an afternoon ([§15.1.1](./15-lead-strategist-craft.md#1511-the-pov-that-gets-argued-with--the-outline)). |
| **Risks** | Blaming accuracy when accountability is the block. |
| **Roadmap** | Audit → boundary → gate → relaunch with a named signer. |
| **The falsifier** | If most stalled pilots turn out to be blocked on quality rather than accountability, the thesis is wrong. |
| **The concession** | Where capability or data is genuinely immature, the boundary is not the binding constraint. |
| **Evidence in this guide** | [§03](./03-trust-adoption-fear-barrier.md); [§18](./18-ai-product-process-documentation.md); [§49.8](./49-what-insurers-have-actually-deployed.md#498-what-the-cases-teach--nine-findings-to-test-against-any-new-example) |

## POV 4 — The Agentic Insurance Operating Model

| Part | Outline |
|---|---|
| **The claim, in the first paragraph** | An agent chooses its path and never its powers; the operating model is the powers table. |
| **What is changing** | Agents will sit between people, systems and customers. |
| **Why now** | Protocols such as MCP make connection cheap, so authority becomes the scarce design decision. |
| **Insurance impact** | New roles (agent owner, tool steward), new controls (tool classes), new failure modes (confused deputy). |
| **What leaders should do** | Class every tool READ, WRITE or TRANSACT; assign an owner per agent; rehearse rollback. |
| **Where to start** | One agent, three tools, read-only, in a back-office flow ([§29](./29-tools-mcp-integration-layer.md)). |
| **Risks** | An agent that holds private data, reads untrusted content and acts outwards. |
| **Roadmap** | Read-only → write with review → transact behind a gate. |
| **The falsifier** | If incidents arise from model reasoning rather than from granted powers, the powers framing is incomplete. |
| **The concession** | Multi-agent decompositions may be justified when roles genuinely differ in risk. |
| **Evidence in this guide** | [§22](./22-agentic-ai-product-management.md); [§29](./29-tools-mcp-integration-layer.md); [§49.4](./49-what-insurers-have-actually-deployed.md#494-claims-in-production) |

## POV 5 — AI in Specialty Insurance

| Part | Outline |
|---|---|
| **The claim, in the first paragraph** | Specialty is where AI pays first and where its failure is most expensive, because the data is documents and the authority is delegated. |
| **What is changing** | Specialty runs on emails, PDFs and spreadsheets and on delegated binders. |
| **Why now** | Standards and extraction now make the boundary between documents and structured data crossable. |
| **Insurance impact** | Capacity, binder control and accumulation visibility. |
| **What leaders should do** | Adopt the market standard at the boundary; keep rules for breaches; keep the model for free text. |
| **Where to start** | Bordereaux reconciliation (the UC5 pattern) before underwriting. |
| **Risks** | Learning the programme instead of the standard; training on a corpus that encodes today's leakage. |
| **Roadmap** | Reconcile → detect → triage → assist. |
| **The falsifier** | If specialty gains come from pricing rather than reading and chasing, the thesis moves. |
| **The concession** | Large accounts depend on relationships, not throughput. |
| **Evidence in this guide** | [§48](./48-ontology-knowledge-graphs-and-data-standards.md); [§50](./50-specialty-submission-to-quote-end-to-end.md); [§47](./47-the-insurance-data-model.md) |

## POV 6 — Insurance AI Governance Across US, UK, EU, Middle East and APAC

| Part | Outline |
|---|---|
| **The claim, in the first paragraph** | Regimes differ in vocabulary and converge on five asks: inventory, tiering, evidence, oversight, exit. |
| **What is changing** | Rules arrived in different forms and dates; some moved in 2026. |
| **Why now** | Multi-region insurers cannot run five programmes. |
| **Insurance impact** | A single control set with local deltas is cheaper than five. |
| **What leaders should do** | Build to the strictest common denominator and document the delta per region. |
| **Where to start** | The eight-question comparison ([§19.5](./19-regulatory-requirements-by-region.md#195-the-comparison--eight-questions-three-regions), [§26.4](./26-regulatory-requirements-apac.md#264-the-comparison--the-same-eight-questions-as-19)). |
| **Risks** | Treating dates as stable; confusing the instrument with the obligation. |
| **Roadmap** | Inventory → tier → evidence → region deltas → annual review. |
| **The falsifier** | If regimes diverge on the substance of controls rather than the form, one programme will not do. |
| **The concession** | Some sectors (health pricing in the EU) carry hard obligations that no common set absorbs. |
| **Evidence in this guide** | [§19](./19-regulatory-requirements-by-region.md); [§26](./26-regulatory-requirements-apac.md); [§36](./36-model-risk-management.md) |

## POV 7 — The Economics of AI in Insurance

| Part | Outline |
|---|---|
| **The claim, in the first paragraph** | AI value is indemnity, not hours; and a saved hour is not a saved pound until someone decides. |
| **What is changing** | Business cases count minutes saved. |
| **Why now** | Finance now asks for holdouts. |
| **Insurance impact** | Capacity becomes an option; leakage becomes the larger prize. |
| **What leaders should do** | Report value per AI-assisted transaction with a touch rate; state the capacity decision. |
| **Where to start** | Re-baseline one live pilot with a holdout ([§10](./10-ai-economics-value-realisation.md)). |
| **Risks** | Counting adoption-free benefits; ignoring run cost. |
| **Roadmap** | Baseline → holdout → value per transaction → portfolio view. |
| **The falsifier** | A deployment disclosing a signed settled-amount delta against a holdout. |
| **The concession** | Where the benefit is genuinely time, in high-cost labour markets, hours convert faster. |
| **Evidence in this guide** | [§10](./10-ai-economics-value-realisation.md); [§01](./01-insurance-economics.md); [§49.8](./49-what-insurers-have-actually-deployed.md#498-what-the-cases-teach--nine-findings-to-test-against-any-new-example) finding 7 |

## POV 8 — Human-in-the-Loop Is Becoming Human-on-the-Loop

| Part | Outline |
|---|---|
| **The claim, in the first paragraph** | Oversight that is not measured is a claim; the shift to supervision needs evidence of review. |
| **What is changing** | Volumes outgrow case-by-case approval. |
| **Why now** | Examiners ask for override evidence, not policies. |
| **Insurance impact** | Review becomes sampling; automation bias becomes the risk. |
| **What leaders should do** | Measure override rate with review duration; tier systems by what oversight actually is. |
| **Where to start** | Instrument one workflow's review times ([§03](./03-trust-adoption-fear-barrier.md)). |
| **Risks** | Eight-second approvals presented as oversight. |
| **Roadmap** | Measure → sample → threshold → supervise. |
| **The falsifier** | If oversight quality does not change error rates, the measure is wrong. |
| **The concession** | At rung 6 the human stays in the loop regardless. |
| **Evidence in this guide** | [§36.5](./36-model-risk-management.md#365-tiering-by-materiality); [§22.5](./22-agentic-ai-product-management.md#225-authority-scoping--the-control-that-actually-works); [§03](./03-trust-adoption-fear-barrier.md) |

## POV 9 — AI and Core Modernisation

| Part | Outline |
|---|---|
| **The claim, in the first paragraph** | The core does not have to change first; the documents and the data layer do. |
| **What is changing** | Cores are old; AI is at the edges. |
| **Why now** | Wrapping is cheaper than replacing. |
| **Insurance impact** | Value arrives before the core programme does. |
| **What leaders should do** | Wrap, extract, and fund modernisation on its own case. |
| **Where to start** | A read-only data layer for one line ([§13](./13-core-modernisation-platform-strategy.md)). |
| **Risks** | AI hiding core debt; duplicated stores. |
| **Roadmap** | Edge → data layer → selective core change. |
| **The falsifier** | If edge AI cannot reach the value without core change, the thesis fails. |
| **The concession** | Real-time decisions need the core. |
| **Evidence in this guide** | [§13](./13-core-modernisation-platform-strategy.md); [§38](./38-reference-technology-architecture.md); [§40](./40-enterprise-deployment-constraints.md) |

## POV 10 — The AI-Native Insurer

| Part | Outline |
|---|---|
| **The claim, in the first paragraph** | An AI-native insurer is defined by what it measures and stops, not by what it launches. |
| **What is changing** | New entrants and incumbents claim the label. |
| **Why now** | Maturity models are self-assessed. |
| **Insurance impact** | Fewer, better-governed use cases; retirement is routine. |
| **What leaders should do** | Judge maturity by evidence you can inspect: a retired use case, a published failure, a kill list. |
| **Where to start** | Run [Framework 3](../insurance-ai-product-strategy-program/frameworks.md#framework-3--ai-maturity-model) on a peer. |
| **Risks** | Label inflation. |
| **Roadmap** | Evidence → gaps → roadmap. |
| **The falsifier** | If native firms have no better evidence of stopping, the claim is marketing. |
| **The concession** | Some native firms may be better by structure rather than discipline. |
| **Evidence in this guide** | [§07](./07-second-order-effects.md); [§08](./08-frontier-future-agenda.md); [§09](./09-ai-transformation.md); [§39](./39-emerging-tech-and-sustainability.md) |

---

## Using the outlines

1. **Pick the one you can falsify with something you have built.** Exercises [11 and 12](./43-the-practice-set.md#432-the-exercise-map) are the raw material.
2. **Write the falsifier first.** If you cannot say what would prove you wrong, you do not yet have a point of view.
3. **Publish one, then count who argues back.** The exit criterion in §15 is a named position others cite.

**← [Guide home](./README.md)**
