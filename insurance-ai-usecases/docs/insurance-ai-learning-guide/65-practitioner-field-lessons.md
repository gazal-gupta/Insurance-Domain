# Section 65 — Field Lessons from AI Product Practitioners

**The evidence layer · Sixty-fifth in the [build order](./README.md#build-order) · Twelve lessons that people who shipped AI products reported in public LinkedIn posts, each turned into something to do on an insurance product**

> **Why this section exists.** The guide argues from method. This section sets that method against what practitioners say happened to them, so you can see where real projects broke.
>
> **The T-shape stopping condition:** deep enough when you can name, for your own product, which of these twelve failures you have a test or a control for. Too deep when you are collecting more posts instead of reading your own system's outputs.

**The measured gap this closes.** Against the sixty-four sections before it:

| Term | Files that contain it, before this section |
|---|---:|
| `LinkedIn` | 0 |
| `error analysis` | 0 |
| `reference answer` | 0 |
| `time-travel` | 0 |

**How to read the evidence.** Every lesson below is **grade C**: a self-report by one person or team, not audited, sometimes written to attract an audience. The figures are theirs. The posts were found by web search on 29 December 2026 chosen for concrete detail, and re-read the same day to check each figure against the post. They are **not** a ranking of "top" product managers, and several authors are engineers, founders or designers. What to do about each lesson is this guide's own view (**grade D**).

---

## Visual overview — the lessons form one loop

```mermaid
flowchart TD
    R["Read real outputs<br/>lessons 1, 2"] --> D["Define good<br/>lessons 3, 4"]
    D --> T["Test what production does<br/>lessons 5, 6"]
    T --> S["Ship narrow, with fallbacks<br/>lessons 7, 8, 9"]
    S --> W["Watch what people correct<br/>lessons 10, 11, 12"]
    W --> R
```

---

## 65.1 Reading outputs

**1. Read the failures yourself, as a group.** A LinkedIn research leader ran [error analysis as a workshop](https://www.linkedin.com/posts/jeffrey-javed-ph-d-12a9aa16_i-never-thought-of-error-analysis-as-a-form-activity-7494186393175318528-qmkW) with product and subject experts; the themes became the quality principles. A product leader [describes the method](https://www.linkedin.com/posts/aksheywalia_productmusings-buildinpublic-ai-activity-7476257968095666177-1BEk): about 100 real outputs, one note each on the first thing that went wrong, group and count.
**Do:** before automating any evaluation, sit a claims handler or underwriter beside the PM for 100 real cases. The largest failure group is the next piece of work.

**2. Look at the shape of failures, not the pass rate.** A Microsoft product manager reports that [the distribution of failures mattered most](https://www.linkedin.com/posts/aselig_what-2000-tests-taught-us-about-judging-activity-7519528172858826752-fVv9): twenty of one kind is a bug, twenty of twenty kinds is a design problem.
**Do:** report failures by category and by line of business beside any accuracy figure.

## 65.2 Defining good

**3. Judge yes or no before you score out of ten.** A founder found that [ten-point scores drifted between scorers](https://www.linkedin.com/posts/nihitnirmal_as-we-started-building-with-llms-at-yuuki-activity-7439483182325919744-DOdu) until the team switched to binary questions with a line of commentary.
**Do:** write checks as questions ("does it cite the policy clause?"), and calibrate any model judge against human labels first. See [§04](./04-ai-evaluation-quality-assurance.md).

**4. Your experts and your rules may disagree with each other.** An insurtech product lead found that [four underwriting rules, written at different times, did not agree](https://www.linkedin.com/posts/stevenbeauchem_the-model-didnt-break-the-process-got-real-activity-7523114390951391234-JboM), and that agreement ranged from 70% to 90% depending on who was paired.
**Do:** measure expert-to-expert agreement before you set a model target, and have the rule owner resolve conflicting rules. A model cannot be asked to beat a standard that does not exist.

## 65.3 Testing what production does

**5. An offline test can leak the answer.** A machine learning engineer's claims assistant [scored 0.91 on retrieval offline and 0.52 in production](https://www.linkedin.com/posts/vasilii-anshin-225332442_i-showed-a-client-recall5-091-meanwhile-activity-7538148357966483456-IB_I): the test index held documents written after the questions were asked, including the adjuster's own resolution.
**Do:** index only what existed when each question was asked, remove near-duplicates, and fail the pipeline if the embedding setup changes. See [§24](./24-rag-retrieval-product-design.md).

**6. A missing fact must stay missing.** On broker emails, a forward-deployed engineer's system [invented a property subclass the email never stated](https://www.linkedin.com/posts/kyle-bartlett_exchange-triage-what-my-eval-caught-and-activity-7517951356888899584-L3bn), after scoring 100% on 26 test cases.
**Do:** make blank the default, require the source text for every extracted field, and add each production miss to the test set.

## 65.4 Shipping

**7. The written process is not the real process.** A CTO replayed real cases and found [the operations team diverged from the documented process in about 30%](https://www.linkedin.com/posts/samuel-rossille-9621301b_how-to-build-ai-agents-that-actually-work-activity-7501543677308145664-Q6-9).
**Do:** replay past cases before writing requirements. See [§64](./64-requirements-gathering-phase-by-phase.md).

**8. Show the reason.** A programme manager reports that [adding a two-line reasoning field took adoption from 40% to 87%](https://www.linkedin.com/posts/raktim-nath-aws-tpm_the-model-is-the-easy-part-shipping-llms-activity-7474057197333839872-EK3q) on an incident triage tool (not insurance).
**Do:** put the reason and its source beside each recommendation. See [§59](./59-ai-ux-and-model-intuition.md).

**9. Bring legal, compliance and policy in before design is fixed.** A first-time agent builder [reworked large parts of a workflow](https://www.linkedin.com/posts/sugatnayak_mistakes-while-shipping-ai-agents-activity-7488451315203801088-cCg4) because their feedback arrived late.
**Do:** name them as requirement owners at intake.

## 65.5 Watching

**10. Corrections are the roadmap.** The same CTO's reviewers [accepted 60% of 659 proposals, corrected 35% and rejected 5%](https://www.linkedin.com/posts/samuel-rossille-9621301b_how-to-build-ai-agents-that-actually-work-activity-7501543677308145664-Q6-9), and logged each correction by action type. When a template placeholder slipped past a human, the check moved into code.
**Do:** log every edit by field and action. Anything a tired reviewer can miss and code can catch belongs in code. This is the guide's Deterministic Boundary, met in production.

**11. Users often fail silently.** A [comment on a Confluence AI quality post](https://www.linkedin.com/posts/anupamjindal_the-biggest-thing-ive-learned-running-ai-activity-7492610377302626305-G0Zg) suggests comparing each accepted draft with its state a day later, since people rarely complain.
**Do:** track edit-after-accept on claim letters and summaries, along with how often staff stop using the tool.

**12. Price the busy day before launch.** One team reports [a monthly bill four times its estimate](https://www.linkedin.com/posts/nachiketh-murthy_we-shipped-an-agent-to-production-fifteen-activity-7436063111423602688-PfOa); another, [inputs far longer than any test case](https://www.linkedin.com/posts/pranay-mahendrakar-84bb3b197_productlaunch-aiproducts-machinelearning-activity-7483162857229176832-5f0W).
**Do:** cost a storm surge, cap input length and retries, and keep a kill switch. See [§60](./60-ai-prototyping-cost-and-reliability.md).

---

## 65.6 One page to use on Monday

| # | Question to ask your team | If the answer is no |
|---|---|---|
| 1–2 | Have we read 100 real failures and grouped them? | Do that before changing the model |
| 3–4 | Do two experts agree on the right answer? | Fix the rule first |
| 5–6 | Does the test see only what production would see? | Distrust the score |
| 7–9 | Have we replayed real cases with the control functions present? | Requirements are incomplete |
| 10–12 | Do we log corrections, silent drop-off and cost per case? | Not ready to widen rollout |

---

## Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | All twelve lessons and their figures | **C** | Public self-reports, linked above; not independently verified; posts can be edited or removed |
| 2 | The "Do" lines and the one-page table | **D — argued** | This guide's view, not the authors' |

*Parts of the section template omitted on purpose: architecture, worked arithmetic, drills and exit checklist. This is a reading list with actions, not a new domain.*

---

→ Next: **[Section 01 — Insurance Business &amp; Economic Fundamentals](./01-insurance-economics.md)**
← Back to **[Learning Guide home](./README.md)**
