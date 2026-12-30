# Deep Dive 2.2 – Accounting, Settlement and Bureau Processing

| | |
|---|---|
| **Roadmap reference** | Level 2, topic 2.2 |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 5 hours |
| **Related modules** | 06 Accounting and claims, 24 Systems, 25 IT swimlanes, 30 Cost of a transaction, 38 DD Infrastructure |
| **Tags** | [certain] / [likely] / [guessing] |

---

## 1. Basic: what happens to the money after bind

When a risk is bound, three things must happen:
1. **Record it**: each carrier books its signed share of the premium, tax and brokerage.
2. **Check it**: the bureau checks that the data is complete and the tax and regulatory coding is right.
3. **Pay it**: cash moves from the broker to each carrier, netted with claims and other items.

For Lloyd's and most subscription company business, Velonetic does this centrally. This is called **bureau processing** [certain]. Some company-market carriers handle their own accounting and settlement directly with brokers. This is **non-bureau** processing [likely].

---

## 2. Actors and what each one owns

| Actor | Role | Systems |
|---|---|---|
| **Placing broker (accounts team)** | Submits premium advice and documents. Pays premium. Receives claims money | Broker accounting system, bureau interface |
| **Velonetic** | Validates, signs and processes premium. Runs central settlement for Lloyd's and company bureau business | Central processing and settlement systems |
| **Lloyd's** | Rules, tax and regulatory coding. Runs the PC settlement part of central accounting | Lloyd's systems, Crystal+ |
| **Managing agent (technical accounts and credit control)** | Reconciles signing messages to its own records. Chases unpaid premium | PAS, ledger, reconciliation tools |
| **Company-market carrier** | As above for its share. Bureau or direct | PAS, ledger |
| **Settlement banks** | Move the cash. Company bureau settlement uses the LIPS participating banks [certain] | Banking systems |

---

## 3. The Core Data Record (CDR): the data that drives it all

| Aspect | Detail |
|---|---|
| **What** | The minimum standard set of transaction data captured at bind. It drives tax, regulatory reporting, premium processing and claims matching [certain] |
| **Owner** | LMG Data Council. Definitions in the LIMOSS Market Business Glossary. Aligned to ACORD [certain] |
| **Version** | v3.3 (May 2026) extended it to proportional and non-proportional treaty reinsurance. An October 2026 update covers the full lifecycle [certain] |
| **Typical fields** [likely] | UMR, insured, period, class and risk codes, territory, limits, premium and currency, instalments, settlement due date, brokerage, each carrier's line and reference, tax data, regulatory classification |
| **Why it matters** | If the CDR is complete at bind, processing can be automatic. If not, someone retypes data from the MRC, and queries go back and forth |

---

## 4. Lloyd's workflow: premium from bind to cash

```swimlane
title: Premium from bind to syndicate cash
lanes: Broker accounts | Velonetic and Lloyd's | Central settlement | Managing agent
1 | Send premium advice | LPAN and documents | The broker sends the London Premium Advice Note (LPAN) with documents. Electronic EBOT messages were planned for central processing but are not the standard route.
2 | Apply tax and coding | Lloyd's rules | Tax, regulatory and risk coding rules are applied to the transaction.
*2 | Check against contract | Query if wrong | Wrong or missing data goes back to the broker as a query. The broker corrects and resubmits. Queries drive most cost.
2 | Sign the premium | Signing number and date | The signed transaction gets a signing number and date.
2 | Send messages | USM and BSM | Each carrier gets an Underwriter Signing Message (USM). The broker gets a Broker Signing Message (BSM).
*3 | Net and settle cash | By broker and carrier | Premiums, claims and other items are netted. Net cash goes into each syndicate's premium trust fund.
4 | Reconcile and chase | Credit control | The managing agent matches each USM to its own booking and chases unpaid items.
```

**The business problem:** the Lloyd's Market Association reported in April 2026 that only 43% of premium payments were made on time [likely].

| Step | Actor | What happens | Output | Where it breaks |
|---|---|---|---|---|
| 1 | Broker | Submits the premium advice. **LPAN** is the London Premium Advice Note, the route used today [likely]. **EBOT** is the ACORD electronic message. Velonetic planned it for a later Blueprint Two phase [certain] | Submission | Data missing or different from the MRC |
| 2 | Velonetic and Lloyd's | Apply tax, regulatory and coding rules | Coded transaction | Wrong risk codes or tax treatment |
| 3 | Velonetic | Checks data against the contract | Pass or query | **Queries are the main cost driver**: each one adds days and manual work [likely] |
| 4 | Velonetic | Signs the transaction and gives it a **signing number and date** [likely] | Signed transaction | |
| 5 | Velonetic | Sends **USMs** to carriers and **BSMs** to the broker [likely] | Messages | Carriers' systems that cannot read messages automatically |
| 6 | Central settlement | Nets and settles cash | Cash movement | Settlement due dates missed |
| 7 | Managing agent | Reconciles and runs credit control | Matched items, aged debt list | USM not matched to own booking |

---

## 5. Intermediate: settlement in depth

### 5.1 Netting: worked example [illustrative]

In one settlement run, Broker Z has:

| Item | Direction | Amount |
|---|---|---|
| Premiums due to Syndicates A, B and C | Broker → syndicates | £10.0m |
| Return premiums due from syndicates | Syndicates → broker | £0.5m |
| Claims due from syndicates | Syndicates → broker | £4.0m |
| **Net** | **Broker → market** | **£5.5m** |

Each syndicate's premium trust fund receives its own net amount. Netting cuts the number of cash payments and the cash in transit.

### 5.2 Settlement due date and premium payment terms [likely]

- The MRC sets the **settlement due date** or **premium payment terms**, for example "premium due within 60 days of inception".
- **Premium payment clauses** can set what happens if premium is not paid on time, for example notice of cancellation.
- **Instalments** need several due dates, each tracked separately.

### 5.3 Settlement identities [certain]

- Every bureau firm has a **Central Settlement Number (CSN)** from Velonetic, linked to its bank mandates.
- Company bureau business settles through the **LIPS** participating banks.

### 5.4 Disruption [certain]

Lloyd's **Urgent Settlement Framework** sets out how urgent settlements are handled manually during a disruption of up to 10 working days.

---

## 6. Non-bureau (direct) processing

| Aspect | Bureau | Non-bureau (direct) |
|---|---|---|
| Who validates | Velonetic, with Lloyd's rules | The carrier itself |
| Who settles | Central settlement, netted | Bilateral payment between broker and carrier |
| Messages | USM, BSM | The carrier's own statements, or APIs |
| Pros | One process for all carriers on the slip; netting; market standards | Control, speed for the carrier's own book, possibly lower central charges |
| Cons | Central charges; dependence on the bureau timetable | The broker must deal with each carrier separately; more reconciliation for brokers |
| Who uses it | All Lloyd's business; much company subscription business | Some company carriers, especially for non-subscription or delegated business [likely] |

**Expert point**: on a mixed slip, a broker may settle the Lloyd's shares centrally and some company shares directly. Two processes for one contract mean more reconciliation, so the choice affects broker experience.

---

## 7. Expert: the accounting inside a managing agent

| Process | What happens | Common problems |
|---|---|---|
| **Technical accounting** | Booking premium, brokerage, tax and claims at signed-line level by year of account | Booked on written lines and then corrected |
| **USM reconciliation** | Matching bureau signings to the carrier's own bookings | Unmatched items building up over months |
| **Credit control** | Chasing overdue premium from brokers | Long aged debt in delegated business |
| **Premium trust fund management** | Making sure cash sits in the right fund and currency | Currency mismatches |
| **Year of account reporting** | Results by year of account for members, and UK GAAP accounts annually | Late signings distort early results |

**Worked example: the cost of signing lag** [illustrative]

A syndicate writes £500m a year. Average time from inception to cash is 120 days, against a target of 60 days.
- Extra cash outstanding: £500m × (60 ÷ 365) ≈ **£82m**.
- At a 4% investment yield, the lost income is about **£3.3m a year**.
- Add the credit risk of broker failure on £82m and the cost of chasing.

This is why CFOs care about bind-to-cash time.

---

## 8. KPIs and what good looks like

| KPI | Definition | Why |
|---|---|---|
| Bind to submission | Days from inception to the broker's premium submission | Broker discipline |
| Submission to signing | Days from submission to signing | Bureau speed and data quality |
| Query rate | Queries per 100 submissions | Data quality cost |
| Premium days outstanding | Average days from inception to cash | Cash and credit risk |
| Unmatched USMs | Count and value older than 30 days | Reconciliation backlog |
| Share by message (EBOT) | Electronic vs LPAN or paper | Automation progress |

---

## 9. Failure points and red flags

1. Premium advice data that differs from the MRC, causing queries.
2. Carriers that cannot load USMs automatically.
3. Aged debt reported in total, not by broker and year of account.
4. Instalments not tracked separately.
5. No tested workaround if central settlement is disrupted.

---

## 10. Consultant's toolkit

| Ask the | Question | Why |
|---|---|---|
| CFO | "What is your average time from inception to cash, by channel?" | Cash and credit risk |
| Head of Technical Accounts | "How many unmatched signing messages do you hold, and how old are they?" | Backlog |
| Broker COO | "What share of your premium submissions get a query?" | Data quality |
| CTO | "Can your PAS read and post USMs automatically?" | Automation |
| CRO | "What is your plan if central settlement stops for a week?" | Resilience |

**AI and data levers**:
- CDR-complete data at bind.
- EBOT messaging, where the counterparty and service support it.
- Automatic USM matching.
- An agent that predicts and prevents queries by checking a submission against the MRC before it is sent.

---

## 11. Self-test

1. What is the difference between an LPAN and an EBOT?
2. What do USM and BSM stand for, and who gets each one?
3. Premiums of £8m and claims of £3m flow between one broker and the market in the same run. What is the net settlement?
4. Give two reasons a company carrier might choose non-bureau processing.
5. What does the CDR do?

**Answers**

1. An LPAN is the London Premium Advice Note, used for central processing today. An EBOT is the ACORD electronic premium message, used by some firms directly and planned for central processing.
2. USM is the Underwriter Signing Message, sent to carriers. BSM is the Broker Signing Message, sent to the broker.
3. £5m from the broker to the market.
4. Control and speed for its own book; possibly lower central charges.
5. It is the minimum standard data at bind that drives tax, regulatory reporting, premium processing and claims matching.

---

## 12. Sources

- [Lloyd's – Urgent Settlement Framework process flow](https://www.lloyds.com/USF-process-flow.pdf)
- [Lloyd's – Company Market Playbook 2023](https://assets.lloyds.com/media/2e10a57a-5a2c-4b80-b8f6-d7a3b7350c98/Company%20Market%20Playbook%202023%20v2.0.pdf)
- [Lloyd's – Broker application form 2026 (CSN)](https://assets.lloyds.com/media-651c0e64-c1d0-4f97-90f7-883c69fe2ef2/445eae40-d248-4a2a-bdec-7de2d82582f6/Lloyd's%20broker%20application%20form%202026%20v2.docx)
- [Clyde & Co – New Velonetic Central Services Agreement](https://www.clydeco.com/en/insights/2026/09/new-velonetic-central-services-agreement)
- [LMG – CDR v3.3](https://lmg.london/news/data-council-launches-core-data-record-v3-3-supporting-treaty-reinsurance/)
- [Insurance Business – CDR covers full lifecycle](https://www.insurancebusinessmag.com/uk/news/breaking-news/london-markets-cdr-now-covers-full-insurance-lifecycle-after-five-years-591925.aspx)
- [Lloyd's – Market VAT arrangements](https://www.lloyds.com/market-resources/tax/vat/lloyds-market-vat-arrangements)
