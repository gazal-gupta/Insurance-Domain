# Deep Dive 2.1 – Open Market Placement and Binding: The Full Lloyd's Workflow by Actor

| | |
|---|---|
| **Roadmap reference** | Level 2, topic 2.1 |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 6 hours |
| **Related modules** | 04 Placement, 21 Lloyd's end to end, 23 Process catalogue, 24 Systems, 25 IT swimlanes, 39 DD Subscription |
| **Tags** | [certain] / [likely] / [guessing] |

---

## 1. Basic: the six steps in one picture

```mermaid
flowchart LR
 A[1. Risk capture and submission] --> B[2. MRC slip construction]
 B --> C[3. Licence, tax and sanctions checks]
 C --> D[4. Lead quote and negotiation]
 D --> E[5. Firm order and following market]
 E --> F[6. Bind, sign down, contract certainty]
```

**Open market** means each risk is placed one by one, with the underwriter deciding on that specific risk. About 60% of Lloyd's premium is open market, and about 40% comes through delegated authority [likely].

---

## 2. Actors and what each one owns

| Actor | Role in placement | Main systems | Main outputs |
|---|---|---|---|
| **Insured** | Gives information. Owes the duty of fair presentation | Its own risk and finance systems | Data, firm order |
| **Retail broker** | Gathers the submission and advises the client | Retail broker system | Submission pack |
| **Lloyd's placing broker** | Designs the placement, builds the MRC, manages the market | Broker placing system, PPL or Whitespace, document management | MRC, UMR, placing record |
| **Broker compliance** | KYC, sanctions and licence checks | Screening tools, Crystal+ | Clearance records |
| **Managing agent operations** | Takes in the submission and creates the risk record | Submission ingestion, policy admin system (PAS) | Structured risk data |
| **Lead underwriter** | Assesses, prices, sets terms, writes the line | Underwriting workbench, pricing model, exposure tools | Quote, terms, written line |
| **Pricing actuary** | Technical price and rate monitoring | Pricing models | Technical price, rate change |
| **Exposure management** | Aggregation, catastrophe and realistic disaster scenario checks | Cat models, exposure tools | Accumulation view |
| **Peer reviewer** | Second check above set thresholds | Workbench referral | Approval or challenge |
| **Follow underwriters** | Accept the lead's terms for their share | Placing platform, own workbench, smart-follow APIs | Written lines |
| **Lloyd's (Corporation)** | Provides the rules and tools: Crystal+, contract certainty requirements | Crystal+ | Guidance |

---

## 3. Step by step, Lloyd's specific

```swimlane
title: Open market placement, from client need to bound contract
lanes: Client and retail broker | Placing broker | Lead underwriter | Following market
1 | Share the risk | Values and loss history | The insured gives information to the retail broker, who builds the submission pack.
2 | Screen and open file | Sanctions check, UMR | The placing broker screens the insured and its owners and creates the Unique Market Reference (UMR).
2 | Draft the slip | Market Reform Contract | The broker drafts the MRC v3. Structured fields avoid retyping later.
2 | Check the rules | Licence, tax, sanctions | Broker and managing agent check in Crystal+ whether Lloyd's can write this risk and which taxes apply.
*3 | Assess and quote | Price, terms and line | The lead checks appetite, technical price and exposure, then quotes price, terms and its line.
1 | Give a firm order | Instruction to bind | The client instructs the brokers in writing to bind on the quoted terms.
4 | Write their lines | On the lead's terms | Followers write lines on PPL or Whitespace, at the box, or by automated smart follow.
*2 | Bind and sign down | Lines total 100% | If lines exceed 100%, lines marked to stand are kept and the others are reduced in equal proportions.
2 | Issue documents | Then send premium | The broker issues the contract and evidence of cover, then submits the premium to Velonetic.
```


### Step 1 – Risk capture and submission

```mermaid
sequenceDiagram
  participant IN as Insured
  participant RB as Retail broker
  participant LB as Lloyd's placing broker
  participant CMP as Broker compliance
  IN->>RB: Risk information, values, loss history
  RB->>RB: Builds the submission pack
  RB->>LB: Submission with placing instructions
  LB->>CMP: KYC and sanctions screening of the insured and its owners
  CMP-->>LB: Cleared, or escalated
  LB->>LB: Creates the UMR and opens the placing file
```

| Item | Detail |
|---|---|
| **Typical submission** | Proposal or broker presentation; schedule of values (SOV) for property and energy; 5–10 years of loss runs; engineering or risk surveys; financials for D&O and FI; security assessments for cyber [likely] |
| **Key data** | Insured name and owners, locations, values, limits and deductibles wanted, inception date, prior terms, claims history |
| **Controls** | Completeness checklist, KYC, sanctions screening, conflict check |
| **Where it breaks** | SOVs in many spreadsheet formats; missing loss history; PDFs that must be retyped. **This is the starting point of most rekeying in London** [likely] |

### Step 2 – Slip construction (MRC v3)

The placing broker drafts the **Market Reform Contract**. Its sections and what each one holds [certain on sections; likely on content]:

| MRC section | What it contains | Data that should flow to the CDR |
|---|---|---|
| **Risk Details** | UMR, type, insured, period, interest, limits, deductibles, territory, conditions, choice of law and jurisdiction, premium, taxes, recording and transmitting of information | Insured, period, limits, premium, territory, class |
| **Information** | Information presented to underwriters (a summary of material facts) | Usually free text |
| **Security Details** | Each insurer's written line, reference and signature. The signing provisions for over-placement | Carrier, line, references |
| **Subscription Agreement** | Slip leader, basis of agreement to changes (GUA), claims agreement (CLA, IUA practices, SCAP where adopted), rules for premium and claims processing | Claims and change arrangements, settlement due date |
| **Fiscal and Regulatory** | Tax payable by insurers, country of origin, regulatory classification, allocation of premium to coding | Tax and regulatory data |
| **Broker Remuneration and Deductions** | Brokerage and other deductions | Brokerage percentage |

**Expert point**: when key fields are entered as free text, the CDR cannot be built automatically, and data must be retyped at signing. **Structured MRC v3 data is the most valuable data fix in the market** [likely].

### Step 3 – Licence, tax and sanctions checks

| Check | Who | Tool | What it answers |
|---|---|---|---|
| **Licence or trading status** | Broker and managing agent | **Crystal+**, Lloyd's guide to regulatory and tax rules by territory and class [certain] | Can a Lloyd's syndicate write this class for an insured in this country, and on what basis (licensed, non-admitted, reinsurance only, not allowed)? |
| **Tax** | Broker and managing agent | Crystal+, tax teams | Which premium taxes apply (for example UK insurance premium tax, US surplus lines tax) and who pays them |
| **Sanctions** | Broker and managing agent | Screening tools, sanctions clauses in the wording | Is any party, vessel, cargo or territory sanctioned (UK, US, EU, UN)? |
| **Multinational** | Broker | Crystal+, local fronting partners | Does the programme need local policies? |

**Where it breaks**: risks spread across many countries, where the answer differs by location and class. Missing local policies can make cover unenforceable or illegal in a country [likely].

### Step 4 – Lead quote and negotiation (inside the managing agent)

```mermaid
sequenceDiagram
  participant LB as Placing broker
  participant OPS as Managing agent operations
  participant UW as Lead underwriter
  participant PR as Pricing actuary or model
  participant EX as Exposure management
  participant PEER as Peer reviewer
  LB->>OPS: Submission by email or placing platform
  OPS->>UW: Risk record created, data extracted
  UW->>UW: Appetite and authority check
  UW->>PR: Requests technical price
  PR-->>UW: Technical price and rate adequacy
  UW->>EX: Checks aggregation and disaster scenarios
  EX-->>UW: Capacity available in zone
  UW->>PEER: Referral if above threshold
  PEER-->>UW: Approved or challenged
  UW->>LB: Quote: price, terms, subjectivities, line
```

| Control | What it is | Lloyd's angle |
|---|---|---|
| **Underwriting authority** | Each underwriter has limits by class, line size and premium | A managing agent requirement, tested by Lloyd's oversight [likely] |
| **Technical price** | The modelled price the risk should carry | Lloyd's expects pricing discipline and monitors rate adequacy [likely] |
| **Rate change monitoring** | Change in price for the same risk year on year, adjusted for changes in cover | Lloyd's publishes market rate change. For example, risk-adjusted rates fell 6.7% in H1 2026 [certain] |
| **Exposure management** | Checks against aggregation limits and Lloyd's realistic disaster scenarios (RDS) | RDS returns are a Lloyd's requirement [likely] |
| **Peer review** | A second underwriter checks large or unusual risks | Part of the managing agent's controls framework |
| **Subjectivities** | Conditions attached to the quote | Must be tracked to satisfaction |

**Where it breaks**: lead underwriter capacity is the bottleneck. In soft markets, rates fall faster than technical price, so peer review and rate monitoring matter most.

### Step 5 – Firm order and the following market

| Sub-step | Actor | Detail |
|---|---|---|
| Firm order | Client, through the brokers | Written instruction to bind on the quoted terms |
| Agreement party | Placing broker | The broker secures the second Lloyd's lead or the company-market lead where needed |
| Following market | Placing broker | Approaches followers on PPL or Whitespace, at the box, or by API for smart follow |
| Written lines | Followers | Each writes its line on the lead's terms. Some mark the line "to stand" |

**Smart follow** [likely]: a follower's model reads the lead terms and the risk data from the platform, and quotes a follow line in seconds within set portfolio limits. This cuts **admin cost per follow line**. It does not cut brokerage.

### Step 6 – Bind, sign down and contract certainty

| Sub-step | Detail |
|---|---|
| **Signing down** | If lines total over 100%, apply the signing provisions: "to stand" lines are kept, the others are reduced in equal proportions (see Deep Dive 1.3) [certain] |
| **Contract certainty** | All terms are agreed before inception, and the contract document is issued promptly [certain] |
| **Documents** | Final MRC, and the policy or evidence of cover issued to the client |
| **Hand-off** | Premium submission to Velonetic (see Deep Dive 2.2) and booking in each carrier's PAS |

---

## 4. Full-cycle worked example: a £250m onshore energy risk

| Day | Event | Actor | Systems |
|---|---|---|---|
| −45 | Renewal pack from the US retail broker: SOV for 12 sites, 10-year loss runs, engineering survey | Retail broker | Email |
| −40 | UMR created, KYC and sanctions cleared, MRC drafted | Lloyd's broker | Placing system |
| −38 | Crystal+ check: US surplus lines basis, surplus lines tax by state | Broker, managing agent | Crystal+ |
| −35 | Submission to three potential leads | Lloyd's broker | PPL |
| −30 | Lead A: technical price $4.2m. Market rate falling 5%. Exposure check on Gulf windstorm zone OK. Peer review needed because the line is above $20m | Managing agent A | Workbench, pricing, cat model |
| −25 | Quote: $4.0m for a 15% line, survey subjectivity within 60 days | Lead A | PPL |
| −20 | Client firm order | Client | Email to broker |
| −20 to −5 | Followers write lines totalling 130%. Two lines (10% and 5%) marked to stand | Followers | PPL, smart follow API for 6 small lines |
| −3 | Signing down: factor (100 − 15) ÷ (130 − 15) = 0.739. Lead A's 15% becomes 11.09% | Broker | Placing system |
| 0 | Inception. Contract certainty achieved | All | |
| +10 | Premium advice submitted to Velonetic | Broker | LPAN |
| +45 | Survey received, subjectivity cleared | Lead A | Workbench |

**Expert reading**: the lead priced 5% below technical price ($4.0m against $4.2m) in a falling market. The 130% over-placement shows strong demand, which is a sign the price could have held. A consultant would raise both points in a rate adequacy review.

---

## 5. Company market differences

| Area | Lloyd's | Company market |
|---|---|---|
| Who writes | Underwriter at the managing agent, for the syndicate | Underwriter at the company |
| Plan limits | Lloyd's-approved syndicate plan and capacity | The company's own plan, within PRA rules |
| Licence checks | Crystal+ | The company's own licences or a fronting partner |
| Security details | Syndicate numbers and pseudonyms | Company names and codes |

---

## 6. KPIs and what good looks like

| KPI | Definition | Why |
|---|---|---|
| Submission to quote time | Days from submission received to quote issued | Broker experience, hit ratio |
| Hit ratio | Bound ÷ quoted | Pricing and appetite fit |
| Rate adequacy | Charged price ÷ technical price | Profitability |
| Peer review rate and override rate | Share referred, share changed | Control strength |
| Subjectivities cleared on time | Share cleared by the due date | Claims risk |
| Contract certainty rate | Share with all terms agreed and documents issued on time | Regulatory requirement |
| Rekeying touchpoints per risk | Times the same data is typed again | Admin cost |

---

## 7. Failure points and red flags

1. Submission data retyped three or more times between broker and carrier.
2. Quotes issued without technical price in a soft market.
3. Subjectivities tracked in personal inboxes.
4. Smart follow lines with no portfolio limits or drift monitoring.
5. Crystal+ checks not recorded on the file.
6. Free text in MRC fields that should be structured.

---

## 8. Consultant's toolkit

| Ask the | Question | What you learn |
|---|---|---|
| CUO | "What share of quotes are below technical price, and by how much?" | Rate discipline |
| Head of Underwriting Operations | "How many systems does a submission touch before a quote?" | Rekeying |
| Lead underwriter | "How much of your week goes on submissions you decline?" | Triage opportunity |
| Exposure manager | "How fast can you tell an underwriter the remaining capacity in a zone?" | Speed of control |
| Compliance | "How do you evidence licence and sanctions checks per risk?" | Audit readiness |

**AI and data levers**:
- Submission extraction plus appetite scoring.
- Automatic technical price on receipt.
- Agents that track subjectivities.
- Structured MRC that feeds the CDR.
- Smart follow with portfolio limits.

See Deep Dive 4.1.

---

## 9. Self-test

1. Name the six MRC v3 sections.
2. What does Crystal+ tell an underwriter?
3. Give three controls inside the managing agent before a quote.
4. Written lines total 130%, with 15% to stand. What does a 20% line become?
5. Why does smart follow cut admin cost but not acquisition cost?
6. What does contract certainty require?

**Answers**

1. Risk Details; Information; Security Details; Subscription Agreement; Fiscal and Regulatory; Broker Remuneration and Deductions.
2. Whether, and on what basis, a syndicate can write a class in a territory, and which tax and regulatory rules apply.
3. Any three of: underwriting authority, technical price, exposure and RDS check, peer review, subjectivity tracking.
4. 20 × 85 ÷ 115 = 14.78%.
5. It removes manual work on follow lines. Brokerage is set by the market and paid either way.
6. All terms agreed before inception, and the contract document issued promptly.

---

## 10. Sources

- [Lloyd's – Contract certainty](https://www.lloyds.com/market-resources/requirements-and-standards/lloyds-requirements-of-the-council/operating-at-lloyds/performance-management/mr-contracts-certainty)
- [Lloyd's – Half year results 2026 (rate change)](https://www.lloyds.com/insights/media-centre/press-releases/lloyds-announces-half-year-results-2026)
- [Reinsurance News – Lloyd's launches new API to enhance electronic placement](https://www.reinsurancene.ws/lloyds-launches-new-api-to-enhance-electronic-placement/)
- [LMG – CDR v3.3](https://lmg.london/news/data-council-launches-core-data-record-v3-3-supporting-treaty-reinsurance/)
- [Guidewire – London Market Tech Barometer 2026](https://www.guidewire.com/about/press-center/london-market-tech-barometer-2026)
- [Hiscox – GenAI lead underwriting model goes live](https://hiscoxgroup.com/node/50821)
