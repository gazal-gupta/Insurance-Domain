# Module 25 – Lloyd's IT Landscape by Stage: Swimlane Process Views

| | |
|---|---|
| **Level** | Advanced – functional and technical |
| **Use it for** | Explaining the IT landscape to executives; current-state walkthroughs; requirements; integration design; target architecture |
| **Prerequisites** | [Module 23](23-Lloyds-Process-Catalogue.md) (process steps) and [Module 24](24-Lloyds-Systems-Documents-Data-Flow.md) (applications, documents, data) |

**How to read the swimlanes.** Each column is a party. Read the numbered boxes downwards. The second line of a box names the system, document or control used. The list under each drawing explains every step. Below it, a table shows how each system is used at that stage, with its data in and data out.

**Tags.** Lloyd's systems CMR, MDC and ATLAS are confirmed on Lloyd's pages **[certain]**. Bureau component names (IMR, ECF, CLASS), Crystal+, BEEDS and RegData are **[likely]**. Product names for firm-level systems are examples of the type only **[likely]**.

---

## 1. The landscape in seven layers

| Layer | Applications | Owner | Stages where used |
|---|---|---|---|
| **1. Client and distribution** | Client files; retail broker systems; Lloyd's broker placing and accounting systems; broker document management | Clients, brokers | 2, 4, 5, 8 |
| **2. Placement platforms** | PPL Next Gen, Whitespace **[likely]** | Market / vendors | 2, 4, 6, 10 |
| **3. Core insurance (managing agent)** | Submission ingestion; underwriting workbench; pricing; exposure and cat models; policy administration (PAS); claims; outwards reinsurance; sanctions screening; document management | Managing agent | 2–5, 8–10 |
| **4. Delegated authority** | Coverholder rating and policy systems; DCA claims systems; MA DA and bordereaux platform (specialist or in-house); Lloyd's DCOM for binder registration **[certain]** | Coverholders, DCAs, MA | 6, 7, 9 |
| **5. Market utilities** | Velonetic premium processing and signing; Insurers' Market Repository; central accounting and settlement; ECF and CLASS claims **[likely]** | Velonetic (via LIMOSS) | 5, 8, 9 |
| **6. Finance, risk and actuarial** | Technical accounting; general ledger; IFRS 17 / UK GAAP; reserving tools; capital model | Managing agent | 1, 5, 11 |
| **7. Data, AI and reporting** | Data platform; MI; AI services; Lloyd's CMR, MDC, SecureShare; ATLAS; Crystal+; BoE BEEDS; FCA RegData | MA, Lloyd's, regulators | All |

### Lloyd's insurance stages used in this module

```mermaid
flowchart LR
  S1[1 Plan and capital] --> S2[2 Onboard and place]
  S2 --> S3[3 Underwrite]
  S3 --> S4[4 Bind and document]
  S4 --> S5[5 Premium and settlement]
  S2 --> S6[6 Coverholder set-up]
  S6 --> S7[7 Bordereaux and oversight]
  S5 --> S8[8 Open market claims]
  S7 --> S9[9 Delegated and cat claims]
  S8 --> S10[10 Reinsurance]
  S9 --> S10
  S10 --> S11[11 Reserve, close, report]
  S11 --> S1
```

---

## Stage 1 – Plan and capital

```swimlane
title: Stage 1: Plan and capital
lanes: MA underwriting | MA finance | MA actuarial | MA board | Lloyd's and members
1 | Build class plans | Planning models | The CUO and class underwriters send Finance their plans: premium, rate change and loss ratio.
2 | Prepare plan data | Ledger and data platform | Finance sends draft plan data to Actuarial for capital modelling.
3 | Run capital model | SCR and uSCR | Actuarial runs the model and produces the capital requirement (SCR) and ultimate capital requirement (uSCR).
4 | Approve the plan | Board papers | Finance sends the plan and capital papers to the board, which approves them.
2 | Submit returns | SBF and capital return | Finance submits the Syndicate Business Forecast and Lloyd's Capital Return through CMR and MDC.
*5 | Review and approve | May cap growth | Lloyd's reviews plan and capital, may cap growth or add loadings, then approves the plan and capacity.
5 | Set member capital | ECA = uSCR x 1.35 | Lloyd's tells members their capital requirement, the Economic Capital Assessment (ECA).
5 | Lodge funds | Coming into Line | Members place Funds at Lloyd's to support their share.
```

| Lane | System | How it is used | Data in | Data out |
|---|---|---|---|---|
| CUO / class UW | Planning models (spreadsheets or planning tools) | Build class plans | Prior results, rate trends, market guidance | Class plans |
| Actuarial | Capital model; reserving tools | Calculate SCR/uSCR | Plan, exposures, reserves, RI | Capital results |
| Finance | Ledger; data platform | Consolidate plan; prepare returns | Actuals, plans | SBF, LCR |
| Lloyd's | CMR, MDC | Collect plans, capital, quarterly data | Returns | Approvals, feedback |
| Members | Members' agent systems | Track participations and FAL | Capital statements | FAL deposits |

**Watch points:** plan data built in spreadsheets with weak lineage; plan and capital data inconsistent; late Lloyd's challenges.

---

## Stage 2 – Onboard client and place the risk

```swimlane
title: Stage 2: Onboard the client and place the risk
lanes: Client and retail broker | Lloyd's broker | Broker compliance | Placing platform | MA ops and lead
1 | Send instructions | SOV and loss runs | The client and retail broker send instructions, the schedule of values and loss history.
3 | Screen the client | Sanctions and KYC tool | Broker compliance screens the client and its owners and clears them.
2 | Open file and draft | UMR and MRC | The Lloyd's broker creates the Unique Market Reference and drafts the contract in its placing system.
2 | Send submission | Email or platform | The broker sends the submission pack to the managing agent.
*5 | Ingest the data | Structured risk data | MA operations turns the pack into structured data for the underwriting workbench.
4 | Present the risk | Electronic MRC | The broker sends the electronic contract to PPL Next Gen or Whitespace.
5 | Receive at the lead | Underwriting workbench | The lead underwriter receives the risk. The underwriting decision follows in Stage 3.
```

| Lane | System | How it is used | Data in | Data out |
|---|---|---|---|---|
| Client / retail broker | Client files; retail broker system | Provide risk information | Client data | Instructions, SOV, loss runs |
| Lloyd's broker | Placing system; document management | Build submission and MRC; create UMR | Client documents | UMR, draft MRC, submission |
| Broker compliance | Screening service | KYC and sanctions | Party names, owners | Clearance record |
| Placing platform | PPL Next Gen / Whitespace | Share the MRC with underwriters | Draft MRC | Platform record |
| MA operations | Submission ingestion (AI-assisted) | Turn documents into data | Emails, PDFs, spreadsheets | Structured submission |
| Lead underwriter | Workbench | Receive and prioritise | Structured data | Work queue |

**Watch points:** the same risk data is keyed by broker and by each insurer; SOV quality decides cat model quality.

---

## Stage 3 – Underwrite

```swimlane
title: Stage 3: Underwrite
lanes: Lead underwriter | Compliance | Exposure and pricing | CUO | Placing platform
2 | Check the rules | Crystal+ and screening | The workbench sends parties, territory and class. Compliance returns the sanctions result and licensing and tax rules.
3 | Model the exposure | Cat models | The exposure team receives locations and values and returns modelled losses and remaining aggregate capacity.
*3 | Price the risk | Pricing models | Pricing returns the technical price and whether the rate is adequate.
4 | Approve referral | If outside authority | The CUO reviews referrals and approves with conditions.
1 | Decide and record | File note | The lead underwriter saves the decision and the reason for it.
*5 | Send the quote | Terms, rate and line | The quote goes to the placing platform with terms, rate, line and subjectivities (conditions).
```

| Lane | System | How it is used | Data in | Data out |
|---|---|---|---|---|
| Lead underwriter | Workbench | Orchestrates checks; records decision | Submission data | Quote; file note |
| Compliance | Sanctions screening; Crystal+ **[likely]** | Screen parties; check licences and tax | Party, territory, class | Clear / refer; rules |
| Exposure | Cat models (e.g., Moody's RMS, Verisk) **[likely]** | Model event losses and aggregates | Geocoded locations, values | AAL, PML, aggregate use |
| Pricing | Pricing models | Technical price; RARC | Exposure, experience | Technical price; adequacy |
| CUO | Referral workflow | Approve outside-authority risks | Referral | Decision |
| Platform | PPL / Whitespace | Communicate quote | Terms | Quote record |

**Watch points:** checks done in separate tools without a single decision record; exposure checks monthly rather than at bind.

---

## Stage 4 – Bind, document and change

```swimlane
title: Stage 4: Bind, document and change
lanes: Client | Lloyd's broker | Placing platform | Underwriters | MA operations
1 | Give firm order | Instruction to bind | The client gives the broker a firm order.
2 | Request lead line | Placing system | The broker asks the lead underwriter for its line on the platform.
*4 | Stamp the lead line | Lead workbench | The lead writes and stamps its line.
2 | Show the followers | Led MRC | The broker shows the led contract to the followers.
4 | Write follow lines | Follower workbenches | Followers write their lines.
*2 | Sign down | Total 100% | The broker signs the lines down to 100%.
3 | Distribute final MRC | Signed lines and UMR | The platform sends the final contract and signed lines to MA policy administration and to followers.
2 | Issue evidence | Contract documents | The broker sends evidence of cover and contract documents to the client.
5 | Handle changes | Endorsement under GUA | A mid-term change is agreed under the General Underwriters Agreement. Any added or returned premium is processed.
```

| Lane | System | How it is used | Data in | Data out |
|---|---|---|---|---|
| Lloyd's broker | Placing system | Firm order; signing down; documentation | Lines | Final MRC; policy documents |
| Platform | PPL / Whitespace | Record lines, stamps and audit trail | Quotes, lines | Final electronic MRC |
| Lead / follow underwriters | Workbenches | Accept lines | Final terms | Written lines |
| MA operations | PAS (e.g., Sequel Eclipse, DXC Genius/Assure, Guidewire) **[likely]** | Book contract, lines, endorsements | Final MRC | Policy record; postings |

**Watch points:** PAS updated by re-keying rather than from the platform; written line booked and never corrected to signed line.

---

## Stage 5 – Premium accounting and central settlement

```swimlane
title: Stage 5: Premium accounting and central settlement
lanes: Client | Lloyd's broker | Velonetic | MA accounting | MA finance
1 | Pay gross premium | To the broker | The client pays the gross premium.
2 | Upload documents | Repository (IMR) | The broker uploads the contract and supporting documents to the Insurers' Market Repository.
2 | Send premium advice | Premium, tax, brokerage | The broker sends premium, tax, brokerage and lines to premium processing.
*3 | Validate and query | Checked against MRC | Velonetic checks the advice against the contract and queries the broker if data is wrong.
3 | Sign the entries | Signing number and date | Signed entries with the signing number and date (SND) go to MA technical accounting.
2 | Pay net premium | Settlement cycle | The broker pays net premium in the central settlement cycle.
3 | Send statement | By syndicate | Central settlement sends each syndicate its settlement statement.
*4 | Reconcile three ways | Policy, bureau, cash | Technical accounting matches the policy system, bureau entries and cash. Aged debt is chased and the premium payment clause enforced.
5 | Post to ledger | General ledger | The entries are posted to the general ledger.
```

| Lane | System | How it is used | Data in | Data out |
|---|---|---|---|---|
| Lloyd's broker | Broker accounting | Collect premium; submit to bureau; settle | Debit notes, MRC | Premium advice; payments |
| Velonetic IMR **[likely]** | Document repository | Store MRC and supporting documents | Documents | Linked documents |
| Velonetic premium processing | Bureau processing | Validate and sign | Premium advice | SND, signed entries |
| Velonetic settlement | Central settlement | Net cash between brokers and syndicates | Signed entries | Settlement statements |
| MA technical accounting | Accounting and reconciliation tools | Match bureau, PAS and cash | Signings, settlements, cash | Reconciled items; aged debt |
| MA finance | General ledger | Post premium | Reconciled entries | Accounts |

**Watch points:** bureau queries from data errors; written vs signed line breaks; FX differences; non-bureau insurers on the same contract processed separately.

---

## Stage 6 – Coverholder approval and binding authority set-up

```swimlane
title: Stage 6: Coverholder approval and binder set-up
lanes: Coverholder | Lloyd's broker | MA DA team | Lloyd's (ATLAS) | Platform and lead
2 | Introduce coverholder | Prospective partner | The broker introduces the coverholder to the delegated authority (DA) team.
3 | Request due diligence | DA platform | The DA team asks for financials, systems, staff and compliance information.
1 | Send the evidence | Own systems | The coverholder returns the information.
2 | Start the application | On ATLAS | The sponsoring broker starts the application. A direct-dealing managing agent starts it where there is no broker.
3 | Submit decision paper | After due diligence | The managing agent completes its checks and submits its decision to Lloyd's.
*4 | Approve coverholder | Each location | Lloyd's approves and the coverholder signs the undertaking. It is deregistered if no binder follows within 12 months.
5 | Place the binder | MRC format, lines | The broker puts the binding authority on the platform, and the lead and followers write lines.
*3 | Register the binder | In DCOM, pre-start | The binder is registered in the Delegated Contract and Oversight Manager (DCOM) before it starts.
3 | Load the terms | Contract register | The DA team loads the binder terms as structured data.
```

| Lane | System | How it is used | Data in | Data out |
|---|---|---|---|---|
| Coverholder | Own systems | Provide due diligence data; sign undertaking | Requests | Evidence, undertaking |
| Lloyd's broker | Placing system | Introduce; place binder | Proposal | Binder MRC |
| MA DA team | DA platform | Due diligence; contract register | Evidence, BAA | Structured binder terms |
| Lloyd's | ATLAS | Coverholder applications, approvals, records | Applications | Approval, permissions |
| Lloyd's | DCOM | Binder registration | Binder terms | Registered contract |
| Platform / lead UW | PPL / Whitespace; workbench | Agree binder terms and lines | Binder MRC | Bound binder |

**Watch points:** binder terms left in PDF; registration after inception; ATLAS or DCOM records not maintained.

---

## Stage 7 – Delegated binding, bordereaux and oversight

```swimlane
title: Stage 7: Delegated binding, bordereaux and oversight
lanes: Coverholder | Lloyd's broker | MA DA team | MA exposure and TA | Auditor
1 | Rate and bind | Rating and policy system | The insured asks for cover through a retail agent. The coverholder rates, binds within authority and issues a certificate.
1 | Send bordereaux | Monthly risk and premium | The coverholder sends monthly risk and premium data schedules, usually through the broker.
*3 | Validate the data | Against binder terms | The DA team maps the data to a standard model, checks it and sends queries back to the coverholder.
4 | Load exposure | Cat models and premium | Checked locations and values go to exposure models. Premium rows go to technical accounting (TA) by binder.
1 | Remit net premium | To the broker | The coverholder sends net premium to the Lloyd's broker.
2 | Settle via bureau | Broker accounting | The broker settles with the syndicate through the bureau.
4 | Match rows to cash | Technical accounting | Technical accounting matches premium rows to cash received.
5 | Audit coverholder | Risk-based audit | The auditor audits the coverholder and reports findings. Audits shared between Lloyd's leads are planned in Delegated Audit Manager.
*3 | Oversee performance | Management information | The DA team tracks timeliness, data quality, gross premium income (GPI) used against the limit, loss ratio and breaches.
```

| Lane | System | How it is used | Data in | Data out |
|---|---|---|---|---|
| Coverholder | Rating and policy system | Bind within authority; produce bordereaux | Customer data | Certificates; bordereaux |
| MA DA team | Specialist or in-house DA platform; binder terms from Lloyd's DCOM **[likely]** | Ingest, map, validate; oversight MI | Bordereaux; binder terms | Validated rows; exceptions; MI |
| MA exposure | Cat models | Update aggregates and RDS | Validated locations | Aggregates |
| MA technical accounting | Accounting tools | Book and reconcile DA premium | Premium rows; cash | Reconciled premium |
| Auditor | Audit tools | Audit coverholder | Files, systems | Audit report |

**Watch points:** each coverholder layout different; each carrier on the binder processes the same file; exposure weeks out of date.

---

## Stage 8 – Open market claims

```swimlane
title: Stage 8: Open market claims
lanes: Insured and broker | Velonetic claims | Lead handler | Second lead, experts | MA accounting
1 | Notify the loss | Broker claims system | The insured tells the Lloyd's broker about the loss.
2 | Create claim record | ECF and CLASS, UCR | The broker sends claim advice linked to the UMR. A Unique Claims Reference (UCR) is created and the lead can see it.
*3 | Triage and check | Cover and sanctions | The lead decides whether the claim is standard or complex and checks cover and sanctions.
4 | Investigate | Adjusters and lawyers | The lead appoints experts, who send their reports.
4 | Agree if complex | Second lead | The second lead's agreement is needed for complex claims.
*3 | Agree claim | Claim and reserve | The lead records the agreed claim and reserve.
1 | Request settlement | From the broker | The broker sends a settlement request.
5 | Book the payment | Entries by syndicate | Claim payment entries go to each syndicate, and funds reach the broker through settlement.
1 | Pay the claim | To the insured | The broker pays the insured.
```

| Lane | System | How it is used | Data in | Data out |
|---|---|---|---|---|
| Lloyd's broker | Broker claims system | Notify; present; request settlement | Client notice | Claim advice |
| Velonetic | ECF, CLASS **[likely]** | Share documents; record agreements and movements | Advices, agreements | UCR, TR, movements |
| Lead / second lead | MA claims systems | Triage, coverage, reserve, agree | Claim file | Agreement, reserve |
| Experts | Own tools | Investigate | Instructions | Reports |
| MA accounting | Accounting tools | Book payments | Claim entries | Postings |

**Watch points:** follower claims systems updated manually; complex/standard triage not recorded; sanctions check missed at payment.

---

## Stage 9 – Delegated and catastrophe claims

```swimlane
title: Stage 9: Delegated and catastrophe claims
lanes: Insured | DCA or TPA | MA DA and claims | Exposure and RI | Lloyd's
1 | Report the claim | To the claims firm | The insured reports the claim to a delegated claims administrator (DCA or TPA) that Lloyd's has approved.
2 | Handle within authority | Paid from loss fund | The DCA handles and pays claims within its authority.
2 | Refer and report | Monthly bordereau | The DCA refers large or complex claims to the managing agent and sends a monthly claims schedule.
3 | Validate the rows | With event code | The DA platform checks claim rows, adds the catastrophe event code and passes them to the claims system.
*4 | Estimate event loss | Cat models | When a catastrophe happens, Lloyd's issues an event code and the exposure team sends a modelled loss estimate to claims.
*5 | Receive estimates | Major loss reporting | The claims team reports initial loss estimates to Lloyd's.
4 | Recover from RI | RI system | Claims coded to the event go to the reinsurance (RI) system for recoveries.
```

| Lane | System | How it is used | Data in | Data out |
|---|---|---|---|---|
| DCA / TPA | DCA claims system | Handle claims; loss fund accounting | Claims | Payments; claims bordereaux |
| MA DA platform | Bordereaux platform | Validate claims rows | Claims bordereaux | Validated claims |
| MA claims | Claims system | Referred claims; reserves; event coding | Referrals, rows | Reserves; event-coded claims |
| MA exposure | Cat models | Event loss estimates | Exposure, event footprint | Loss estimates |
| Lloyd's | Market reporting | Major loss estimates **[likely]** | Estimates | Market view |
| MA reinsurance | RI system | Recoveries | Event-coded claims | Collections |

---

## Stage 10 – Reinsurance

```swimlane
title: Stage 10: Reinsurance
lanes: MA actuarial and admin | MA reinsurance | RI broker | Platform and RI firms | MA accounting
1 | Share model results | Capital and RDS | Actuarial sends capital results and Realistic Disaster Scenario (RDS) results to the reinsurance team.
2 | Design programme | RI system | The team designs the reinsurance programme and sends it to the reinsurance broker.
3 | Draft contracts | Reinsurance MRCs | The broker puts the contracts on the placing platform.
*4 | Write lines | Bound treaties | Reinsurers write lines. The bound treaties go to the RI system.
1 | Send inwards risks | Policy administration | Policy administration sends the insured risks so that cessions can be calculated.
5 | Book ceded premium | Accounting | The RI system sends ceded premium to accounting.
2 | Raise collections | Recoverable claims | The team sends collection notes for claims the reinsurers must pay.
*3 | Collect from RI | Broker systems | The broker collects from the reinsurers.
5 | Receive recoveries | Cash in | Reinsurers pay the recoveries to the managing agent.
```

| Lane | System | How it is used | Data in | Data out |
|---|---|---|---|---|
| Actuarial | Capital model | Value capital benefit of cover | Exposures | uSCR change |
| MA reinsurance | RI system (e.g., specialist reinsurance administration systems) **[likely]** | Programme, cessions, recoveries | Treaties, risks, claims | Cessions, collections |
| Reinsurance broker | Broker systems; platforms | Place programme | Programme | Bound treaties |
| Reinsurers | Own systems | Accept and pay | Submissions, collections | Lines, payments |
| PAS / accounting | PAS; accounting | Feed risks; account for RI | Policy data | RI postings |

---

## Stage 11 – Reserve, close the year and report

```swimlane
title: Stage 11: Reserve, close the year and report
lanes: MA claims and actuarial | Signing actuary | MA finance and data | Lloyd's | Members, regulators
1 | Estimate reserves | Claims and reserving | Claims gives paid and outstanding amounts by year of account and class. Actuarial estimates claims not yet reported (IBNR) and final totals.
*2 | Give actuarial opinion | Reserve analysis | The signing actuary reviews the analysis and sends the Statement of Actuarial Opinion to Lloyd's.
3 | Book the reserves | IFRS 17 and UK GAAP | Finance receives the booked reserves from Actuarial.
*3 | Close the year | RITC at 36 months | Finance normally closes the year of account at 36 months by reinsurance to close (RITC). A year can stay open.
5 | Receive results | Distribution or cash call | Members receive profit distributions or are asked for more cash.
3 | Prepare returns | Data platform | The data team supplies reporting data to Finance.
4 | Receive returns | CMR, MDC, SecureShare | Finance files quarterly and annual returns with Lloyd's.
5 | Receive filings | Company returns only | The managing agent files its own company returns with the regulators. Syndicate solvency data goes to Lloyd's, which reports to the PRA.
```

| Lane | System | How it is used | Data in | Data out |
|---|---|---|---|---|
| MA claims | Claims system | Provide claims data | Claims | Triangles input |
| Actuarial | Reserving tools (e.g., ResQ, Arius) **[likely]** | Reserve analysis | Triangles | Reserves, RITC pricing |
| Signing actuary | Own tools | Independent opinion | Reserve analysis | SAO |
| Finance | Ledger; IFRS 17 / UK GAAP | Accounts; YOA closure | Reserves, premium | Accounts, RITC, member results |
| Data platform | Data platform | Single reporting data | All domains | Reporting datasets |
| Lloyd's | CMR, MDC, SecureShare | Collect returns | Returns | Market oversight |
| Regulators | BEEDS, RegData **[likely]** | Collect returns | Returns | Supervision |

---

## 2. Application × stage matrix

● = main use; ○ = supporting use.

| Application | 1 Plan | 2 Place | 3 UW | 4 Bind | 5 Premium | 6 CH set-up | 7 BDX | 8 Claims | 9 DA/cat claims | 10 RI | 11 Report |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Broker placing and accounting | — | ● | ○ | ● | ● | ○ | ○ | ● | — | ○ | — |
| PPL / Whitespace | — | ● | ○ | ● | — | ● | — | — | — | ● | — |
| Submission ingestion | — | ● | ○ | — | — | — | — | — | — | — | — |
| Underwriting workbench | ○ | ○ | ● | ● | — | ○ | — | — | — | — | — |
| Pricing models | ● | — | ● | — | — | — | — | — | — | ○ | — |
| Exposure and cat models | ● | — | ● | — | — | — | ● | — | ● | ● | ○ |
| Policy administration | ○ | — | — | ● | ● | — | ○ | ○ | — | ● | ○ |
| DA and bordereaux platform | ○ | — | — | — | ○ | ● | ● | — | ● | — | ○ |
| Coverholder systems | — | — | — | — | — | ○ | ● | — | ○ | — | — |
| Velonetic premium, IMR, settlement | — | — | — | — | ● | — | ○ | ○ | — | ○ | — |
| ECF and CLASS | — | — | — | — | — | — | — | ● | ○ | ○ | — |
| MA claims system | — | — | — | — | — | — | — | ● | ● | ○ | ○ |
| DCA claims systems | — | — | — | — | — | — | — | — | ● | — | — |
| Outwards RI system | ○ | — | — | — | — | — | — | ○ | ○ | ● | ○ |
| Technical accounting | — | — | — | — | ● | — | ● | ○ | ○ | ● | ○ |
| Reserving tools | ○ | — | — | — | — | — | — | — | — | — | ● |
| Capital model | ● | — | — | — | — | — | — | — | — | ● | ○ |
| General ledger / IFRS 17 | ○ | — | — | — | ● | — | — | — | — | ○ | ● |
| Data platform and MI | ● | ○ | ○ | ○ | ○ | ○ | ● | ○ | ○ | ○ | ● |
| Sanctions screening | — | ● | ● | — | — | ○ | ○ | ● | ○ | — | — |
| ATLAS | — | — | — | — | — | ● | ● | — | — | — | — |
| Crystal+ | — | — | ● | — | ○ | — | ○ | — | — | — | — |
| CMR / MDC / SecureShare | ● | — | — | — | — | — | — | — | ○ | — | ● |
| BEEDS / RegData | — | — | — | — | — | — | — | — | — | — | ● |

---

## 3. How to use these views with a client

| Situation | How to use the swimlanes |
|---|---|
| Executive briefing | Show the seven layers and one stage swimlane; point to the hand-offs where cost and errors build up |
| Current-state workshop | Replace generic lanes with the client's real systems; mark each arrow as automated, manual or re-keyed |
| Target architecture | Redraw each stage with integrations replacing manual arrows; name golden sources |
| Vendor selection | Script demos from the swimlanes (e.g., Stage 4 signing down; Stage 7 bordereaux validation) |
| AI use cases | Look for arrows carrying unstructured documents (submissions, bordereaux, claims reports) – these are the best AI candidates |

---

## 4. Partner's lens

1. **One stage, one slide.** Executives absorb one swimlane at a time. Lead with the stage that hurts most (often Stage 5 or Stage 7) and show the cost of its manual arrows.
2. **Colour the arrows.** In workshops, colour each hand-off green (integrated), amber (file transfer) or red (re-keyed). The red arrows are the business case.
3. **Separate market from firm.** Lanes owned by Velonetic, platforms and Lloyd's change on the market's timetable; lanes owned by the client change on theirs. Prioritise what the client controls.
4. **Keep it current.** Bureau services and platforms are changing after Blueprint Two. Date every landscape diagram and refresh it at least once a year.

---

## 5. Practice tasks

1. Redraw Stage 5 and Stage 7 with a real client's applications and colour every arrow.
2. Pick one stage and write the target-state version with integrations and golden sources.
3. Identify five red arrows across all stages and size the value of automating each (method in [Module 11 §5](11-Consulting-Playbook.md)).

---

## 6. Sources

- [Lloyd's – Core Market Returns](https://www.lloyds.com/market-resources/tools/core-market-returns)
- [Lloyd's – Market Data Collections](https://www.lloyds.com/market-resources/tools/market-data-collections)
- [Lloyd's – new coverholder applications (ATLAS)](https://www.lloyds.com/market-resources/delegated-authorities/coverholders/new-coverholder-applications)
- [Keoghs – Lloyd's Claims Lead Arrangements](https://keoghs.co.uk/keoghs-insight/keoghs-guide-to-lloyds-claims-lead-arrangements)
- [Crunchbase – Velonetic profile](https://crunchbase.com/organization/velonetic)
- [Insurance Insider – PPL Next Gen goes live](https://www.insuranceinsider.com/article/2bd65d4pn7amg8t7mmadc/london-market-section/ppl-next-gen-platform-goes-live-after-delays)
