# Is the guide real? Evidence review, 30 December 2026

**Update:** the three citation errors in section 1 and the controls in section 3 have since been fixed in the guide. The sections below record what was found.

## Verdict

**The processes are real. Some citations are not reliable enough to repeat to a client without fixing.**

- The quote, submission, claims and London-market flows follow the stages that regulators, market bodies and consulting firms describe.
- The named insurer deployments that were checked exist.
- Two consulting figures are attributed to the wrong publication, and one projection is shown as an outcome.
- The volumes, times and pound values inside the worked examples are constructed. The guide labels them grade D. Treat them as teaching arithmetic, not benchmarks.

**Scope:** a sample, not an audit of all 65 sections. It covers the core process maps, the consulting figures in §01 and the deployments in §49. It is one AI-assisted review, not a McKinsey or Bain opinion.

## 1. Fix before client use

| # | Where | The guide says | What the source says |
|---|---|---|---|
| 1 | §01 (table and source ledger) | McKinsey, 8 June 2026 blog: quoting over a month to days; 1–2 hours vs 2–3 days | The [8 June blog](https://www.mckinsey.com/industries/financial-services/our-insights/insurance-blog/the-future-underwriting-operating-system-from-inbox-to-ai-nerve-center) has the "machine-first, human-governed" model but **not these figures**. They are in McKinsey's [4 February investor article](https://www.mckinsey.com/industries/financial-services/our-insights/ai-in-insurance-understanding-the-implications-for-investors), about MGAs. "Over a month to days" refers to risk engineering assessments |
| 2 | §01, §10 | BCG, March 2026: agentic AI adopters improve combined ratio 1–2.5 points | The [March deck](https://www.bcg.com/assets/2026/executive-perspectives-ai-first-companies-win-the-future-property-casualty-insurance.pdf) was searched and does not contain it. It is in BCG's [30 June portfolio management article](https://www.bcg.com/publications/2026/agentic-ai-pc-insurance-portfolio-management): an **estimate** of what adopters *stand to gain*, from a survey of executives, for portfolio management only |
| 3 | §49 Hiscox, repeated in §50 | Reported outcome: three days to three minutes | That was the [December 2023 proof of concept](https://www.hiscoxgroup.com/news/press-releases/2023/12-12-23): "**could** reduce". At [go-live](https://www.hiscoxgroup.com/news/press-releases/2024/12-08-24) Hiscox said "a matter of minutes". The scope is also out of date: Hiscox reports expansion to major property in 2025 |

## 2. Confirmed

| Claim | Source |
|---|---|
| Aviva: 80+ claims models; liability assessment 23 days faster; routing +30%; complaints −65% | [McKinsey case study](https://www.mckinsey.com/capabilities/tech-and-ai/how-we-help-clients/rewired-in-action/aviva-rewiring-the-insurance-claims-journey-with-ai) |
| Allianz Project Nemo: seven agents, food spoilage under AUD 500, about 80% faster, a person decides payment | [Allianz](https://www.allianz.com/en/mediacenter/news/articles/251103-when-the-storm-clears-so-should-the-claim-queue.html) |
| Travelers: submission registration two hours to two minutes | [Travelers](https://www.travelers.com/about-travelers/technology-analytics/2024-gartner-cio-100-award) |
| AIG: submit-to-bind up 35% in Lexington middle-market property | [The Insurer](https://www.theinsurer.com/bdbb44589559/ti/analysis/travelers-aig-among-insurers-boosting-ai-use-to-improve-underwriting-efficiency-2026-03-10/) |
| Bain 2026: cost of risk is the basis of competition; four levers | [Bain](https://www.bain.com/insights/strong-momentum-in-insurance-but-structural-challenges-remain/) |
| Capgemini 2026: +21% revenue growth, +51% share price; 61% of underwriters, 64% of adjusters | [Report](https://www.capgemini.com/wp-content/uploads/2026/05/WPCIR_2026_2MB-Weblock-1.pdf). Note the maturity is self-assessed, so this is correlation |
| London placing: submission, quote, negotiation, bind, processing, evidence of cover | [Lloyd's Europe guide](https://uks-pr-ctx1-07-cdn.azureedge.net/media-da897fcc-4277-4089-92d5-c7b1b4f427ef/3f5a7762-336a-4920-853e-3f7cabe052f4/Accessing%20Lloyds%20Europe_guide_May2025.pdf) |
| Claims: handle promptly and fairly, keep informed, do not unreasonably reject | [FCA ICOBS 8](https://handbook.fca.org.uk/handbook/icobs8?timeline=true) |

## 3. Gaps in the process maps (§55, §56)

A practitioner would notice these are missing. The words do not appear in either section:

| Missing control | Process | Why it matters |
|---|---|---|
| Sanctions screening | Bind and claim payment | A hard stop before money or cover moves. §62 covers it for marine only |
| CUE claims history check, Motor Insurance Database update | Motor quote and bind | Standard UK steps ([example insurer notice](https://www.hastingsdirect.com/legal/privacy-notice/)) |
| Product information document, cooling-off | Consumer sale | Required disclosures ([FCA ICOBS 6](https://handbook.fca.org.uk/handbook/icobs6)) |
| Subjectivities, contract certainty, Market Reform Contract | Commercial bind | A quote is often conditional; London slips must use the [MRC](https://www.lloyds.com/market-resources/requirements-and-standards/lloyds-requirements-of-the-council/operating-at-lloyds/performance-management/mr-contracts-certainty) |

## 4. What the wider evidence adds

- **McKinsey goes further on automation than a reader of this guide might.** Its underwriting model has a straight-through lane with little or no human involvement, inside set limits.
- **Research supports keeping decisions in code.** On a [claims benchmark](https://arxiv.org/abs/2610.09671), models scored about 95% on single rules but 47–73% on getting both decision and amount right. A [study of underwriting decisions](https://arxiv.org/abs/2607.07858) found 86.5% at best. These are benchmarks, not live books.
- **Disputes are real.** US health insurers face litigation over algorithm-led denials ([JAMA Forum](https://jamanetwork.com/journals/jama-health-forum/fullarticle/2816204)). The claims there are allegations, not findings.

## 5. Not checked

Regulation in §19 and §26, vendor figures, Ping An, Zurich, Tokio Marine, Tawuniya, Lemonade, Gartner and Evident figures, the frameworks in the strategy programme, and most of the other sections. Do not read silence as confirmation.

## Recommended next steps

1. Fix the three items in section 1.
2. Add the missing controls to the §55 and §56 maps.
3. Walk the maps with one underwriter and one claims handler. No desk research can show how a particular insurer really works.
