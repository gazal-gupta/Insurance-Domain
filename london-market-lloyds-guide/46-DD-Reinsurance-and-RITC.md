# Deep Dive 3.2 – Reinsurance, Retrocession and RITC at Lloyd's

| | |
|---|---|
| **Roadmap reference** | Level 3, topic 3.2 |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 6 hours |
| **Related modules** | 06 Claims and reinsurance, 43 DD Claims, 47 DD Capital |
| **Tags** | [certain] / [likely] / [guessing] |

---

## 1. Basic: insurance for insurers

Reinsurance protects an insurer against losses that are too large, too frequent or too volatile to keep. London plays two roles:
- **Inwards**: Lloyd's syndicates and London companies **sell** reinsurance to insurers around the world. Reinsurance is a large share of Lloyd's premium.
- **Outwards**: every syndicate **buys** reinsurance to protect its own book.

| Term | Meaning |
|---|---|
| **Cedant** | The insurer that buys reinsurance and passes (cedes) risk |
| **Reinsurer** | The carrier that accepts it |
| **Retrocession** | Reinsurance bought by a reinsurer |
| **Facultative** | Reinsurance of a single risk, negotiated risk by risk [certain] |
| **Treaty** | Reinsurance of a whole portfolio, agreed in advance for a period [certain] |
| **Proportional** | The reinsurer takes a fixed share of premium and losses [certain] |
| **Non-proportional (excess of loss)** | The reinsurer pays losses above a retention, up to a limit [certain] |

---

## 2. The main structures, with worked examples

### 2.1 Quota share (proportional treaty)

The reinsurer takes a fixed percentage of every risk in the portfolio. It pays the cedant a **ceding commission** for acquisition and admin costs.

**Example** [illustrative]: a 40% quota share on a $100m book, with a 30% ceding commission.

| Item | Gross | Ceded 40% | Net 60% |
|---|---|---|---|
| Premium | $100m | $40m | $60m |
| Ceding commission received | | $12m (30% of $40m) | +$12m to the cedant |
| Losses at a 65% loss ratio | $65m | $26m | $39m |

**Why buy it**: capital relief (less net exposure), growth funding and sharing profit with a partner.

### 2.2 Surplus treaty (proportional)

The cedant keeps a fixed **line** (its retention) on each risk. It cedes the surplus in multiples of that line, up to a set number of lines.

**Example** [illustrative]: the retention is $2m (one line), and the treaty is 9 lines ($18m).
- A risk of $10m: the cedant keeps $2m (20%) and cedes $8m (80%). Premium and losses on that risk are shared 20/80.
- A risk of $25m: the cedant keeps $2m and the treaty takes $18m. That leaves **$5m above treaty capacity**, which needs facultative cover or more retention.

### 2.3 Per-risk excess of loss (non-proportional)

Pays losses on **any one risk** above a retention.

**Example**: $8m xs $2m. A single loss of $6m means the reinsurer pays $4m. A loss of $15m means the reinsurer pays $8m, and the cedant keeps $7m.

### 2.4 Catastrophe excess of loss (non-proportional)

Pays the total of losses from **one event** (such as a hurricane), above a retention, up to a limit. It is usually built in **layers**.

**Example programme** [illustrative]:

| Layer | Cover | Rate on line | Premium |
|---|---|---|---|
| 1 | $50m xs $25m | 20% | $10m |
| 2 | $100m xs $75m | 10% | $10m |
| 3 | $150m xs $175m | 5% | $7.5m |

**Rate on line (RoL)** = premium ÷ limit. A high RoL means a higher chance of loss.

**Reinstatements**: after a loss, the limit can be restored for an extra premium. The amount is usually **pro rata to the amount of the limit used**, and sometimes also to the time left.
- Example: layer 1 has one reinstatement at 100%. A $30m loss uses 60% of the limit.
- The reinstatement premium is 60% × $10m = **$6m**.

### 2.5 Aggregate and stop loss

- **Aggregate excess of loss**: pays when the total of losses over a year passes a threshold.
- **Stop loss**: pays when the loss ratio passes a threshold, for example 80%, up to 110%.

### 2.6 Hours clause and event definition [likely]

Cat treaties define **one event**, for example "all losses from windstorm within 72 consecutive hours". This decides how many retentions apply. It is one of the most disputed clauses after big catastrophes.

---

## 3. Lloyd's workflow: placing a cat XL treaty at the 1 January renewal

```swimlane
title: Cat XL treaty renewal, from exposure data to signed contract
lanes: Cedant | Reinsurance broker | Broker analytics | Lead reinsurer | Following reinsurers
1 | Send exposure data | Loss history and needs | The cedant (the insurer buying cover) sends exposure data, loss history and what it wants the programme to do.
3 | Model the portfolio | Loss by return period | The broker's analytics team models catastrophe losses, for example at 1 in 100 and 1 in 250 years.
2 | Submit to the lead | Losses and structure | The broker sends the modelled losses and a proposed layer structure to a lead reinsurer at Lloyd's.
*4 | Model and quote | Price for each layer | The lead runs its own model, checks capacity and quotes each layer: expected loss, capital load and margin.
2 | Recommend | Structure and price | The broker recommends a structure and price to the cedant.
*1 | Set firm order terms | Accept the terms | The cedant instructs the broker to place on the agreed firm order terms.
5 | Fill each layer | Written lines | Followers write lines layer by layer. Each layer is a separate subscription, and signing down applies to each.
2 | Confirm and sign | Contract and data | The cedant approves the signed lines and security. The broker then completes wording, signing and treaty data.
```

| Step | Expert detail |
|---|---|
| Submission | Exposure by peril and zone; vendor model results (for example Verisk or Moody's RMS) at return periods such as 1 in 100 and 1 in 250 [likely] |
| Lead pricing | The reinsurer's own model view, loss experience, **expected loss as a % of the layer**, a capital load and a margin |
| Firm order and following | Each layer is a separate subscription. Signing down applies per layer |
| Data | **CDR v3.3 (May 2026)** added proportional and non-proportional treaty data [certain] |
| Key renewal dates | 1 January (Europe and global), 1 April (Japan), 1 June (Florida), 1 July (Australia and others) [likely] |

---

## 4. Outwards reinsurance inside a syndicate

| Activity | Owner | Key points |
|---|---|---|
| **Programme design** | CUO, reinsurance manager, actuarial, capital | Protect the plan, the capital (SCR) and earnings volatility |
| **Purchase** | Reinsurance manager with a broker | Panel security rules: minimum rating, collateral |
| **Accounting** | Reinsurance accounting | Premium payments, adjustments, reinstatements |
| **Recoveries** | Claims and reinsurance teams | Notification of large losses, recovery collection, cash calls |
| **Bad debt** | Credit control, finance | Reinsurer credit risk: rating triggers, collateral, commutations |

**Expert point**: Lloyd's reviews each syndicate's reinsurance programme in business planning and capital setting. A syndicate's capital depends on its **net** risk, so reinsurance and capital are planned together [likely].

---

## 5. RITC – Reinsurance to Close

### 5.1 What it is [certain]

**Reinsurance to Close (RITC)** is how a Lloyd's **year of account closes**. Normally at the end of the third year, the members of the closing year pay a premium to the members of a later year (usually the next year of the same syndicate) or to another syndicate. In return, those members take on all the remaining liabilities of the closing year. The closing year's result becomes final, and profit or loss is distributed to its members.

### 5.2 Why it matters

- Members can leave a syndicate without staying exposed for decades.
- Capital can move freely at Lloyd's from year to year.
- The **RITC premium** must be a fair estimate of the remaining liabilities, plus a margin for uncertainty. Too high, and the closing members lose. Too low, and the accepting members lose.

### 5.3 RITC process flow

```mermaid
flowchart TD
 A[Year of account at month 36] --> B{Can liabilities be reliably estimated?}
 B -->|Yes| C[Actuaries set RITC premium]
 C --> D[Board approves, auditor reviews]
 D --> E[Closing year pays RITC to receiving year or syndicate]
 E --> F[Year closed, final result to members]
 B -->|No| G[Year left open: run-off year]
 G --> H[Reviewed each year until RITC is possible]
```

### 5.4 Worked example [illustrative]

- The 2023 year of account of Syndicate 9999 at the end of 2025 has:
  - premium received $500m;
  - claims paid $280m;
  - reserves for known claims $90m;
  - IBNR $40m.
- The RITC premium is set at $135m: reserves of $130m plus a $5m margin.
- Result = 500 − 280 − 135 − costs of 60 = **$25m profit**, distributed to the 2023 members.
- The 2024 year of account receives $135m and takes on all the 2023 liabilities.

### 5.5 Run-off years and legacy [likely]

- A year that cannot close stays **open** (a run-off year). This ties up members' capital and creates a governance burden.
- Syndicates can transfer open years to **legacy specialists** through an external RITC to a run-off syndicate, or through a Part VII transfer for company business.
- **Equitas** took over the pre-1993 liabilities of Lloyd's (Reconstruction and Renewal, 1996). Those liabilities were later reinsured by National Indemnity (Berkshire Hathaway) [certain].

---

## 6. Company market differences

| Area | Lloyd's | Company market |
|---|---|---|
| Closing results | RITC by year of account | No RITC. Continuous reserves in the company accounts |
| Legacy | External RITC to a run-off syndicate | Part VII transfer or loss portfolio transfer |
| Treaty capacity | Syndicates, often with large reinsurance units | Global reinsurers (Swiss Re, Munich Re and others) in London |

---

## 7. KPIs and what good looks like

| KPI | Why |
|---|---|
| Net vs gross combined ratio | What reinsurance adds or costs |
| Reinsurance spend as a % of GWP | Cost of protection |
| Recoveries outstanding older than 90 days | Cash and credit risk |
| Reinsurer panel by rating | Security |
| RITC margin vs later development | RITC accuracy |
| Number of open years | Legacy burden |

---

## 8. Failure points and red flags

1. Treaty event definitions that do not match the original policies, so the cedant has a basis gap.
2. Large losses notified late to reinsurers.
3. Weak reinsurer credit monitoring.
4. A RITC premium set too low to flatter the closing year.
5. Treaty data still in spreadsheets, despite CDR v3.3.

---

## 9. Consultant's toolkit

| Ask the | Question | Why |
|---|---|---|
| CFO | "What is your net combined ratio vs gross, and why?" | Value of reinsurance |
| Reinsurance manager | "What is your recovery collection time on large losses?" | Cash |
| Chief Actuary | "How have RITC margins developed in later years?" | Reserving quality |
| CRO | "What is your exposure to the weakest-rated reinsurers?" | Credit risk |
| CTO | "Are you ready for CDR v3.3 treaty data?" | Data |

**AI and data levers**:
- Automatic treaty wording comparison against the underlying policies.
- Recovery agents that match large losses to treaties.
- Exposure data cleaning before modelling.

---

## 10. Self-test

1. A 30% quota share with a 25% commission on a $50m book. What is the ceding commission?
2. A surplus with a $1m line and 5 lines. Risk of $4m. What share is ceded?
3. Cat layer $40m xs $10m with a $6m premium. What is the RoL?
4. One reinstatement at 100%. A loss uses $20m of the $40m limit. What is the reinstatement premium?
5. What is RITC, and when does it normally happen?
6. What happens when a year cannot be closed?

**Answers**

1. Ceded premium is $15m. The commission is 25% of that, $3.75m.
2. The cedant keeps $1m (25%) and cedes $3m (75%).
3. 6 ÷ 40 = 15%.
4. 50% × $6m = $3m.
5. The transfer of the remaining liabilities of a year of account to a later year, or another syndicate, for a premium. Normally at the end of the third year.
6. It stays open as a run-off year and is reviewed each year. It can be transferred to a legacy buyer.

---

## 11. Sources

- [LMG – CDR v3.3 for treaty reinsurance](https://lmg.london/news/data-council-launches-core-data-record-v3-3-supporting-treaty-reinsurance/)
- [Lloyd's – Reinsurance to close report](https://www.lloyds.com/market-resources/insights-hub/reinsurance-to-close-report)
- [Lloyd's – Guidelines for split RITC (March 2023)](https://assets.lloyds.com/media-651c0e64-c1d0-4f97-90f7-883c69fe2ef2/b8050028-2607-493f-bb50-d7149c84cacb/Guidelines%20for%20Split%20RITC%20-%20March%202023%20(updated)%20(1).pdf)
- [Lloyd's – Legacy reinsurance (third-party RITC)](https://www.lloyds.com/conducting-business/underwriting/legacy-reinsurance)
- [Berkshire Hathaway – Equitas reinsurance from National Indemnity (2006)](https://www.berkshirehathaway.com/news/oct2006.html)
- [CMS – Names relieved of 1992 and prior liabilities](https://cms.law/en/gbr/legal-updates/insurance-names-relieved-of-further-liabilities-for-1992-and-prior-non-life-business)
- [CII – Reinsurance (M97)](https://www.cii.co.uk/qualifications/reinsurance-m97/)
