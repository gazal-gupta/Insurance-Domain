# Module 61 – Technology Connections: Lloyd's, Insurers and Reinsurers

This module answers one question: **how does data move between firms?** For the systems inside one firm, see [Module 08](08-Advanced-Modernisation-Data-Technology.md), [Module 24](24-Lloyds-Systems-Documents-Data-Flow.md) and [Module 25](25-Lloyds-IT-Landscape-Swimlanes.md).

Confidence tags: **[certain]** matched to a source, **[likely]** strong inference. Every firm's setup differs, so treat the diagrams as a starting pattern and confirm it with the client.

## 1. Who connects to whom

```mermaid
flowchart TD
  CL[Client and coverholders] --> BR[Broker]
  BR --> PP[Placing platforms]
  PP --> MA[Managing agents and insurers]
  BR --> VE[Velonetic central services]
  MA <--> VE
  MA --> LL[Lloyd's Corporation]
  LL --> RG[Regulators]
  MA --> RB[Reinsurance broker]
  RB --> RE[Reinsurers]
```

- **Lloyd's Corporation** collects returns and oversees the market. It does not run each syndicate's policy or claims system. [certain]
- **Velonetic** runs central processing: premium, claims, documents and settlement for Lloyd's and company insurers. [certain]
- **A Lloyd's syndicate** is run by a managing agent, so the technology belongs to the managing agent. [certain]
- **A reinsurer** usually receives data from a reinsurance broker, or directly from the insurer buying cover. [likely]

## 2. The connections

| From → to | What moves | How it connects | Status |
|---|---|---|---|
| Broker → insurer | Submission: values, loss history | Email and documents, sometimes platform or API | In use [likely] |
| Broker ↔ insurer | Contract, quote, written and signed lines | PPL or Whitespace placing platforms | In use [certain] |
| Broker → Velonetic | Premium advice (LPAN) and documents | IMR portal, or Document Repository Interoperability (DRI) from the broker's system | In use [certain] |
| Broker → Velonetic | Claim advice | ECF and CLASS claim systems, or EDI claim message | In use [likely] |
| Velonetic → insurer | Signings, settlements, claim movements | Electronic Data Interchange (EDI) messages | In use [certain] |
| Velonetic → insurer | Claim work alerts | Claims Workflow Triggers (CWT), batch files to the firm's file server | In use [certain] |
| Insurer → Velonetic | Claim agreement from the firm's own claim system | Write Back messages | In use by firms that adopted it [certain] |
| Coverholder → insurer | Risk, premium and claim bordereaux | Spreadsheet or CSV files, increasingly API | In use [likely] |
| Managing agent → Lloyd's | Plans, capital, returns | CMR, MDC and SecureShare web systems | In use [certain] |
| Managing agent → regulator | Company returns | BEEDS (PRA) and RegData (FCA) | In use [likely] |
| Broker ↔ reinsurer | Technical accounts, claim movements, cash settlement | ACORD messages (EBOT, ECOT), direct or through a hub | In use by adopting firms [certain] |
| Insurer → reinsurer | Exposure and loss data for pricing | Spreadsheet and model files | In use [likely] |

**Money moves separately from data.** Central settlement nets premiums and claims and moves the cash. A message saying a premium is signed is not proof that cash has arrived. [certain]

## 3. Four ways systems connect

| Method | How it works | Good for | Weak point |
|---|---|---|---|
| **Portal** | A person types or uploads on a website | Low volume | Data is typed twice |
| **File** | One system sends a file on a schedule | Bordereaux, bulk loads | Errors are found late |
| **Message** | Systems exchange a standard record (EDI, ACORD) | Accounting and claims | Both sides must map the same fields |
| **API** | One system asks another and gets an immediate answer | Quotes, checks, live data | Needs both firms to build and maintain it |

## 4. Insurer or managing agent architecture

```mermaid
flowchart TD
  CH[Channels: platform, API, email] --> IN[Intake and integration layer]
  IN --> UW[Underwriting workbench and pricing]
  UW --> PA[Policy administration]
  PA --> CM[Claims]
  PA --> TA[Technical accounting]
  PA --> RI[Outwards reinsurance]
  CM --> DP[Data platform]
  TA --> DP
  RI --> DP
```

A company insurer has the same layers. The difference is at the edges: it holds its own licences and capital, reports to regulators directly, and may process business outside the central bureau. [likely]

## 5. Reinsurer architecture

```mermaid
flowchart TD
  IN[Intake: broker messages, files, email] --> UW[Treaty underwriting and pricing]
  CAT[Catastrophe models] --> UW
  UW --> AD[Reinsurance administration]
  IN --> AD
  AD --> CR[Claims and recoveries]
  AD --> RT[Retrocession]
  AD --> FI[Finance and reserving]
  CR --> FI
```

| Layer | What it does | Example products [likely] |
|---|---|---|
| Reinsurance administration | Holds treaties, books accounts and claims | DXC Assure Reinsurance (built on SICS), Sapiens ReinsuranceMaster, Sequel Re (Verisk) |
| Catastrophe modelling | Estimates event losses | Moody's RMS, Verisk |
| Message handling | Turns ACORD messages into system entries | Vendor tools, or the ADEPT exchange hub |
| Retrocession | Reinsurance bought by the reinsurer | Often inside the administration system |

Large reinsurers may use their own systems instead. [likely]

## 6. One journey across firms: a treaty claim

This shows the message route used by firms that exchange ACORD messages. Others send the same content by email and spreadsheet. [likely]

```swimlane
title: A treaty claim, system to system
lanes: Insurer (cedant) | Reinsurance broker | Message route | Reinsurer
1 | Report the loss | From claim system | The insurer sends the loss to its reinsurance broker from its claim or reinsurance system.
2 | Build the message | Claim movement | The broker system creates an ACORD claim movement message (ECOT) for each reinsurer's share.
3 | Deliver and validate | Direct or through a hub | The message is checked for format and delivered.
*4 | Load and match | Find the treaty | The reinsurer's system loads it and matches it to the treaty. Mismatches are queried.
3 | Return the answer | Acknowledge or query | The answer goes back electronically to the broker.
*2 | Send the account | Cash request | The broker sends the settlement account (EBOT) for the amount due.
4 | Approve and pay | Claims and finance | The reinsurer approves and pays.
1 | Receive recovery | Reconcile | The insurer receives the cash through the broker and matches it to the claim.
```

## 7. Identifiers that join the systems

| Identifier | Joins | What breaks without it |
|---|---|---|
| **UMR** (Unique Market Reference) | Contract across broker, platform, bureau, insurer | Premium and claims cannot be matched to the contract |
| **UCR** (Unique Claims Reference) | A claim across broker, bureau, insurer | Duplicate or orphan claims |
| **Signing number and date** | A signed premium to later entries | Cash cannot be reconciled |
| **Catastrophe code** | Claims from one event | Reinsurance recoveries are missed |

## 8. What is changing

- Blueprint Two was closed in March 2026. Velonetic now changes the central systems in smaller steps. Do not plan on a new central platform by a set date. [certain]
- The **Core Data Record** remains the agreed set of data fields. Version 3.3 (May 2026) added treaty reinsurance, and a 1 October 2026 update added claims first notification and delegated authority. [certain]
- ACORD is moving its reinsurance standards towards JSON and APIs while keeping XML. [likely]

## 9. Consultant's questions

1. Which data is typed more than once, and by whom?
2. Which connections are portals or files today, and what volume goes through them?
3. Where is the UMR or claim reference changed or lost?
4. What share of premium and claim items need a manual query?
5. Which connection would stop the business if it failed for a week?

**Start here with a client:** draw their real version of section 1, and mark each line as portal, file, message or API. The portals and files with high volume are your first improvement cases. [likely]

## 10. Managing agent view

The same connections, seen from one managing agent. Each arrow shows how data travels: portal, file, message or API. Methods follow section 2. Owners and failure effects are typical patterns, so confirm them with the client. [likely]

### 10.1 What comes in

```mermaid
flowchart LR
  PP[Placing platforms] -->|API or export| MA[Managing agent]
  BR[Broker] -->|Email and files| MA
  VE[Velonetic] -->|Messages and files| MA
  CH[Coverholders and claims firms] -->|Bordereaux files| MA
  RB[Reinsurance broker] -->|Messages or email| MA
```

### 10.2 What goes out

```mermaid
flowchart LR
  MA[Managing agent] -->|Platform or API| PP[Placing platforms]
  MA -->|Claim messages| VE[Velonetic]
  MA -->|Web returns| LL[Lloyd's Corporation]
  MA -->|Web returns| RG[PRA and FCA]
  MA -->|Files| RB[Reinsurance broker]
```

### 10.3 Link by link

| Link | System inside the managing agent | Usual owner | If it fails for one week |
|---|---|---|---|
| Placing platforms | Underwriting workbench, policy administration | Underwriting operations | **High**: quotes slow down and contracts are keyed by hand |
| Broker submissions | Intake and email | Underwriting operations | **High**: new business is delayed |
| Velonetic premium messages | Technical accounting | Finance operations | **Medium**: reconciliation builds up; cash is checked by hand |
| Velonetic claim alerts and Write Back | Claims system | Claims operations | **High**: claim agreements are delayed and customers wait longer |
| Coverholder and claims firm bordereaux | Delegated authority data platform | Delegated authority team | **Medium**: data is late, so exposure and reserves are out of date |
| Reinsurance | Outwards reinsurance system | Reinsurance team | **Medium**, **High** after a large event because recoveries are delayed |
| Lloyd's and regulator returns | Data platform, finance | Finance and actuarial | **Low**, **High** in a week when a return is due |

### 10.4 How to use this in a client meeting

1. Mark each link with the client's real method and monthly volume.
2. For every **High** link, ask for the manual fallback and the date it was last tested.
3. Start improvements where volume is high and data is typed twice. Broker submissions and bordereaux are the usual first candidates. [likely]
4. Treat Velonetic and the placing platforms as important third parties in the operational resilience plan. [likely]

## Sources

- [Velonetic: Write Back](https://velonetic.co.uk/blueprint-two/resources/write-back)
- [Velonetic: phase one adoption guide](https://velonetic.co.uk/sites/default/files/2023-09/Phase%20One%20Digital%20-%20Adoption%20Guide_0.pdf)
- [ACORD: Ruschlikon eDeployment guide](https://acord.org/docs/default-source/ruschlikon-documents-newsletters/ruschlikon-member-resources/ruschlikon-edeployment-guide_may-2024-1.pdf)
- [ACORD: Ruschlikon FAQ](https://www.acord.org/standards-architecture/ruschlikon/faq)
- [DXC Assure Reinsurance](https://dxc.com/us/en/offerings/insurance-software-bps/dxc-insurance-software/dxc-assure-reinsurance)
