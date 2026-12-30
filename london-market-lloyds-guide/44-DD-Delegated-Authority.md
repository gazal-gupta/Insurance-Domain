# Deep Dive 2.5 – Delegated Authority: Coverholders, Binders, Lineslips and Bordereaux

| | |
|---|---|
| **Roadmap reference** | Level 2, topic 2.5 |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 6 hours |
| **Related modules** | 05 Delegated authority, 28 Diagnostics, 37 DD Distribution |
| **Tags** | [certain] / [likely] / [guessing] |

---

## 1. Basic: underwriting at a distance

In delegated authority (DA), a syndicate lets a third party, the **coverholder**, bind risks for it. The coverholder must stay within agreed rules: classes, territories, limits, rates and aggregate caps. The syndicate does not see each risk before it is bound. It sees it afterwards, in **bordereaux** (reports listing the risks and claims) [certain].

About 40% of Lloyd's premium is written this way. Published estimates range from about 35% to 45% [likely]. At 31 December 2025 there were 3,015 approved coverholders and 409 service companies [certain]. DA suits high-volume, smaller risks in local markets, such as US small commercial property, Canadian homeowners or Australian professional indemnity.

| Structure | Who decides each risk | Typical use |
|---|---|---|
| **Binding authority (binder)** | The coverholder, within the binder's guidelines [certain] | Local books of many small risks |
| **Prior submit** | The coverholder prepares the risk, but the managing agent must approve it before binding [likely] | Risks just outside the binder's terms |
| **Lineslip** | A slip leader binds risks for the followers within agreed limits [certain] | Similar specialty risks placed from London |
| **Consortium** | One managing agent leads and writes for a group of syndicates [likely] | Specialist books, sometimes overseas |
| **Broker facility** | Pre-agreed capacity for a broker's clients, sometimes with automatic or algorithmic follow [likely] | Volume follow business |

---

## 2. Actors and what each one owns

| Actor | Role | Systems |
|---|---|---|
| **Coverholder / MGA** | Binds risks, issues documents, collects premium, sends bordereaux | Its own PAS and rating tools, bordereau production |
| **Sponsoring Lloyd's broker** (or Direct Deal Managing Agent) | Sponsors the coverholder's application. Places the binder. Passes bordereaux and premium [certain] | Broker systems, ATLAS |
| **Managing agent – DA team** | Due diligence, binder terms, oversight, audits, renewals | **DCOM**, **DDM**, Delegated Audit Manager, own DA tools [likely] |
| **Managing agent – underwriting** | Sets appetite, rates and authority. Reviews referrals | Workbench |
| **Managing agent – claims** | Oversees DCAs and TPAs. Handles referred claims | Claims system |
| **DCA / TPA** | Handles claims within authority | Its own claims system |
| **Lloyd's** | Approves coverholders on **ATLAS**. Sets the **v5.2** bordereau standards and the DA rules. Oversees DA risk [certain] | ATLAS, DA systems |
| **Auditor** | Audits the coverholder on behalf of the managing agents | Audit reports |

---

## 3. The binder lifecycle: Lloyd's workflow by actor

```swimlane
title: A binder, from coverholder approval to renewal
lanes: Coverholder | Sponsoring broker | Lloyd's (ATLAS) | Managing agent
1 | Seek capacity | Wants Lloyd's backing | A coverholder asks a broker, or a managing agent that deals direct, to sponsor it.
2 | Sponsor and apply | Start on ATLAS | The sponsoring broker starts the application on ATLAS, Lloyd's approval system. A direct-dealing managing agent starts it where there is no broker.
*4 | Do due diligence | Before approval | The managing agent checks people, controls, data and finance, then submits its decision paper to Lloyd's.
3 | Approve coverholder | Each branch | Lloyd's approves and the coverholder signs the Coverholder Undertaking. A binder must be registered within 12 months.
4 | Agree binder terms | Classes and limits | The managing agent and broker agree classes, territories, limits, rates and reporting.
4 | Register the binder | DCOM, before start | The binder is registered in the Delegated Contract and Oversight Manager (DCOM) before it starts.
1 | Bind risks | Within the guidelines | The coverholder binds risks and issues documents within the agreed limits.
*1 | Report every month | Bordereaux and premium | Risk, premium and claims bordereaux (data schedules) go through the broker to the managing agent.
4 | Check, audit, renew | Or terminate | The managing agent loads data to DDM, checks it against the binder, audits, then renews or ends it.
```

| Phase | Key steps | Key controls | Where it breaks |
|---|---|---|---|
| **1. Due diligence** | The managing agent reviews people, underwriting skill, claims set-up, systems, finance, sanctions and Consumer Duty where relevant | Due diligence checklist | Rushed reviews in a hard market |
| **2. Approval** | Application on ATLAS with a sponsoring broker or Direct Deal Managing Agent. A separate approval for each branch. If no contract of delegation is registered within 12 months of approval, the coverholder is deregistered [certain] | Fitness, finance, systems, compliance | Out-of-date ATLAS records block new binders [certain] |
| **3. Contract** | Binding authority agreement on standard market wordings, with a schedule: classes, territories, limits, rates, aggregate caps, referral rules, claims authority, reporting [likely] | Lloyd's registration before inception, in DCOM [likely] | Unclear referral rules |
| **4. Binding** | The coverholder binds within the guidelines and issues documents | The coverholder's own controls | Writing outside class or territory |
| **5. Reporting** | Monthly risk, premium and claims bordereaux to the **Lloyd's v5.2** standard [certain] | Data validation | Late, incomplete, inconsistent formats |
| **6. Premium remittance** | Premium collected locally, passed through the broker to the syndicate by agreed dates | Credit control, trust accounts | Premium held too long |
| **7. Oversight** | Audits, risk-based reviews, data monitoring, performance reviews | Delegated Audit Manager, DA tools | Too few audits for the highest-risk coverholders |
| **8. Renewal or termination** | Annual review of performance and compliance | Board-level DA oversight | Renewing poor performers for volume |

---

## 4. Bordereaux in depth

### 4.1 Types

| Bordereau | Contents | Uses |
|---|---|---|
| **Risk** | Each policy: insured, location, sums insured, limits, period | Exposure, aggregation, tax, sanctions |
| **Premium** | Premium, tax, commission, instalments | Accounting, cash, tax filing |
| **Claims** | Each claim: dates, cause, paid, reserve, status | Reserving, claims oversight |

### 4.2 The bordereaux process

```mermaid
flowchart LR
 A[Bordereau received] --> B[Format and schema check]
 B --> C[Map to Lloyd's v5.2 and own schema]
 C --> D[Validate against binder terms]
 D --> E[Tax and regulatory mapping]
 E --> F[Reconcile to cash]
 F --> G[Load to DDM, PAS and data warehouse]
```

### 4.3 Worked example: the real cost of late bordereaux [illustrative]

A managing agent has **150 binders**. Each sends monthly risk, premium and claims bordereaux, so **5,400 files a year**. On average 1.5 hours of cleaning per file gives **8,100 hours**, or about **5 people**.

The bigger costs:
- **Reserving lag**: claims data is on average 45 days late, so reserves are always 1.5 months behind.
- **Breach detection**: a coverholder writing outside its territory is found up to two months after the event.
- **Tax risk**: premium tax filings rely on late data.
- **Cash**: premium arrives late, so outstanding cash and credit risk grow.

A data-quality service level agreement (SLA) can cut 45 days to under 10 days. Then breaches are found within days, not months.

---

## 5. Intermediate: the economics of a binder

**Worked example** [illustrative]: a US small commercial property binder with $20m gross premium.

| Item | Rate | Amount |
|---|---|---|
| Coverholder commission | 25% | $5.0m |
| Retail commission (paid by the coverholder from its commission, or separately) | – | Included or extra |
| London broker brokerage | 5% | $1.0m |
| Net premium to syndicates | | $14.0m |
| Expected loss ratio (on gross) | 55% | $11.0m |
| Managing agent DA oversight and audit cost | 1% | $0.2m |
| **Margin before other syndicate costs** | | **$2.8m** |

A profit commission (for example 20% of profit above a loss-ratio level) can add to the coverholder's income in good years. Many binders are **profitable only if the loss ratio holds**. Weak oversight lets the loss ratio drift.

---

## 6. Expert: risk-based oversight and current rules

| Topic | Expert detail |
|---|---|
| **Risk-based oversight** | Rank coverholders by risk (class, size, performance, data quality, audit findings). Spend most oversight effort on the worst 20% [likely] |
| **Co-lead binders** | Lloyd's has specialist guidance for binders with more than one lead, covering who does oversight and how claims are agreed [certain] |
| **Consumer Duty** | UK binders that reach retail or SME customers need fair value assessments and outcome monitoring. Managing agents and coverholders may share manufacturer duties [likely] |
| **Sanctions** | The coverholder's screening must meet the managing agent's standards. The managing agent remains responsible [likely] |
| **Claims authority** | DCAs work within limits. Claims above the limit are referred. The managing agent audits claims handling and leakage [likely] |
| **Lloyd's rules** | Lloyd's DA requirements and the Code of Practice for delegated underwriting set the market standard [certain] |

---

## 7. KPIs and what good looks like

| KPI | Target direction [guessing on targets] |
|---|---|
| Bordereau timeliness (days after month end) | Under 10 days |
| Bordereau first-time pass rate | Over 90% |
| Breaches found within 7 days | High |
| Audits done on high-risk coverholders | 100% each year |
| Loss ratio vs plan, by coverholder | Within tolerance |
| Premium received within terms | High |
| Referral response time | Within the SLA |

---

## 8. Failure points and red flags

1. Bordereaux in many Excel formats, cleaned by hand every month.
2. Binder terms stored in PDFs, not structured in DCOM, so automatic checks are impossible.
3. Audit plans based on rotation, not risk.
4. Renewing coverholders with poor data because they bring volume.
5. No link between data quality and commission or authority.

---

## 9. Consultant's toolkit

| Ask the | Question | Why |
|---|---|---|
| Head of DA | "How many days after month end is your data clean?" | Speed of control |
| CUO | "Which binders would you not renew if you had perfect data?" | Hidden underperformance |
| Claims Director | "What leakage did your last DCA audits find?" | Claims cost |
| CFO | "How much premium is held by coverholders beyond terms?" | Cash and credit risk |
| CTO | "Are binder terms structured data in DCOM, or PDFs?" | Automation readiness |

**Recommendations that work** [likely]:
1. Automatic bordereau intake with validation at receipt.
2. Map to v5.2 and DDM. Check against structured binder terms in DCOM.
3. Data-quality SLAs in every binder, linked to commission, authority and renewal.
4. Risk-based audit planning.

---

## 10. Self-test

1. Which Lloyd's system approves coverholders?
2. What is the Lloyd's bordereau data standard version?
3. Name the three types of bordereau.
4. What is a prior-submit arrangement?
5. A $10m binder pays 25% commission and 5% brokerage. The loss ratio is 60% of gross. What is the margin before other costs?
6. Why does a late claims bordereau hurt the reserves?

**Answers**

1. ATLAS.
2. v5.2.
3. Risk, premium and claims.
4. The coverholder prepares a risk, but the managing agent must approve it before it is bound.
5. Net premium is $7m. Losses are $6m. The margin is $1m.
6. Reserves are based on claims data that is already weeks old, so they lag behind what is really happening.

---

## 11. Sources

- [Lloyd's – New coverholder applications](https://www.lloyds.com/market-resources/delegated-authorities/applications-and-processes/new-coverholder-applications)
- [Lloyd's – Coverholder Welcome Pack](https://assets.lloyds.com/media/eaca477b-048d-4c38-83d7-4eecb8b3259c/Coverholder%20Welcome%20Pack.pdf)
- [Lloyd's – Post-approval changes and ongoing oversight](https://www.lloyds.com/conducting-business/delegated-authorities/post-approval-changes-and-ongoing-oversight)
- [Lloyd's – Annual compliance](https://www.lloyds.com/market-resources/delegated-authorities/market-knowledge/annual-compliance)
- [Lloyd's – Code of practice for delegated underwriting](https://assets.lloyds.com/media/db0c59e8-453e-4553-a4c1-54571de9f4d3/pdf-code-of-practice-delegated-underwriting-v2.pdf)
- [Lloyd's – Specialist guidance: co-lead binders](https://assets.lloyds.com/media/b58df0d2-7ae7-46e2-b3ab-103e54f6e053/Specialist-Guidance-CoLead-Binders-010623.pdf)
- [Lloyd's – Delegated authority systems and tools](https://www.lloyds.com/market-resources/delegated-authorities/systems-and-tools)
- [Lloyd's – ATLAS user guide](https://assets.lloyds.com/assets/pdf-atlas-and-bar-user-guide/1/pdf-atlas-and-bar-user-guide.pdf)
- [Lloyd's – How the market works (market counts at 31 December 2025)](https://www.lloyds.com/about-lloyds/our-market/lloyds-market)
- [Lloyd's – Lapsing and coverholder deregistration (last updated 26 November 2026)](https://www.lloyds.com/market-resources/delegated-authorities/market-knowledge/lapsing)
