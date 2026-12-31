# Are the process flows real? Review, 31 December 2026

## Verdict

These are **reference flows to validate**, not processes observed at an insurer. They were composed from the project blueprints, the playbook and web research. Do not present them to a client as the client's, or the market's, current process.

## Coverage

In India, 209 of 610 steps carry any reference, and 163 of those point to a blueprint, the playbook or "market practice". About 93 steps across all regions state a number or time limit. Only a small set of those has been checked.

## Checked against the official IRDAI circular

[Master Circular on Protection of Policyholders' Interests, 5 September 2024](https://irdai.gov.in/document-detail?documentId=5625747), read from the official English PDF.

| Rule | Limit |
|---|---|
| Survey compulsory (retail) | Motor ₹50,000 or more; other ₹1 lakh or more |
| Surveyor allocation | Within 24 hours of the claim being reported |
| Survey report | Within 15 days of allocation; ₹500 a day to the claimant if late |
| Claim decision | 7 days after the report, or after 15 days from allocation, whichever is earlier. Not for reinstatement-value property policies |
| Delayed settlement | Interest at bank rate plus 2% |
| Health cashless | Decision within 1 hour; discharge authorisation within 3 hours |
| Health claims other than cashless | 15 days |
| Complaints | 14 days |

## What insurers have actually tried

| Source | What was done | Reported result | Weight |
|---|---|---|---|
| [Suncorp with QUT](https://eprints.qut.edu.au/55502/19/55502.pdf) | Mined claim system logs (over 32,000 claims) to see why simple claims ran late | Repeated document follow-ups and several handlers per claim went with delay; [case summary](https://www.tf-pm.org/resources/casestudy/process-mining-at-suncorp-reduction-of-the-processing-time-of-claims-in-australia-s-largest-insurance-group.pdf) reports 30–60 days cut to 1–5 days | Research study; read as search extracts |
| [Aviva with McKinsey](https://www.mckinsey.com/capabilities/tech-and-ai/how-we-help-clients/rewired-in-action/aviva-rewiring-the-insurance-claims-journey-with-ai) | 80+ AI models across the whole claims journey; routing between digital and human handling | Liability assessment on complex claims 23 days faster; routing accuracy up 30%; complaints down 65% | Consultant case study |
| [Bain, unnamed insurer](https://www.bain.com/client-results/reinventing-insurance-claims-with-customer-centricity-analytics-and-supply-chain-excellence/) | Claims triage engine, straight-through simple claims, automatic repairer allocation, supplier rate review | About 4% run-rate savings in year 2, 7% expected in year 3; NPS up 20 points | Consultant case study, client not named |
| [McKinsey, underwriting](https://www.mckinsey.com/industries/financial-services/our-insights/insurance-blog/the-future-underwriting-operating-system-from-inbox-to-ai-nerve-center), June 2026 | Three routes by complexity: straight-through, assisted, expert | A proposed model, not a measured result | Opinion; read as search extracts |

Neither McKinsey nor Bain publishes step-by-step process maps in the pages read.

## Gaps this shows in our India claim flows

1. **No rework loop.** Motor own-damage, property and health reimbursement have no path for "documents missing, ask again". Suncorp's data points to this loop as a main cause of delay.
2. **No early triage.** Motor own-damage has no simple or complex route at first notice, and no straight-through route. Property has auto-approval only near the end.
3. **No repairer allocation.** Motor own-damage checks whether the garage is in the network but does not choose one.
4. **No handler rule.** No flow says who owns a claim from start to finish.

These are design questions for the claims team, so the flows have not been changed for them.

## Not done

- No comparison with the APQC Property and Casualty framework. The file needs a download under its licence, which was not completed.
- No validation with claim staff or closed claim files.
- Most non-India steps are still unverified.

## How to validate one flow

Take motor own-damage. Walk it with the claims team, then test it against 50 closed claim files: count follow-up requests, handlers per claim and days at each step. Mark every time limit as regulator rule, insurer practice or internal target.
