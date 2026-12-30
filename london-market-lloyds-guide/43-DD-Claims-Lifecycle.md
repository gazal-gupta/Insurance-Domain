# Deep Dive 2.4 – The End-to-End Claims Lifecycle at Lloyd's

| | |
|---|---|
| **Roadmap reference** | Level 2, topic 2.4 |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 6 hours |
| **Related modules** | 06 Claims and reinsurance, 21 Lloyd's end to end, 23 Process catalogue, 46 DD Reinsurance |
| **Tags** | [certain] / [likely] / [guessing] |

---

## 1. Basic: the four stages

```mermaid
flowchart LR
 A[1. First notification of loss] --> B[2. Triage and agreement route]
 B --> C[3. Investigation and reserving]
 C --> D[4. Settlement and recoveries]
```

A claim is the moment the insurance promise is tested. On a subscription slip, one loss can involve **many carriers**, each paying its signed share. So the market needs clear rules for **who decides** on the claim for everyone. These are:
- the **Claims Lead Arrangements (CLA)** for Lloyd's syndicates [certain];
- the **IUA Claims Agreement Practices** for company-market carriers [certain];
- **SCAP** for small, simple claims on slips that adopt it [certain].

---

## 2. Actors and what each one owns

| Actor | Role | Systems |
|---|---|---|
| **Insured** | Notifies the loss, gives evidence, mitigates the loss | Own records |
| **Retail broker** | First contact for the insured. Passes the claim to London | Retail broker system |
| **Claims broker** (at the Lloyd's broker) | Presents the claim to the market, advocates for the client, collects the money | Broker claims system, CLASS, ECF |
| **Lead claims handler** (lead managing agent) | Leads the claim for the Lloyd's followers under the CLA | Claims system, ECF |
| **Second lead** (second Lloyd's managing agent) | Agrees complex claims jointly with the lead [certain] | ECF |
| **Company-market lead or agreement party** | Leads the claim for the company followers under the IUA practices | Claims system |
| **Followers' claims teams** | Book their share. Act on large or special claims if required | Claims systems, ECF |
| **Loss adjuster, marine surveyor, defence counsel** | Investigate cause, quantum and coverage | Their own systems, reports into ECF |
| **Velonetic claims processing (XCS)** | Processes Lloyd's claims transactions and central claims settlement [certain]. Company-market claims follow IUA arrangements [likely] | Central claims systems |
| **Managing agent outwards reinsurance team** | Notifies and collects reinsurance recoveries | Reinsurance system |
| **Actuarial** | IBNR and reserve adequacy | Reserving tools |
| **Lloyd's** | Sets the CLA, oversees claims management (a hurdle Principle) [certain] | Oversight |

---

## 3. Stage 1 – First notification of loss (FNOL)

| Item | Detail |
|---|---|
| **How** | The broker notifies through **CLASS** (Claims Loss Advice and Settlement System) and the **Electronic Claims File (ECF)**, or by **ACORD ECOT** messages [likely] |
| **Data needed** | UMR and policy reference, date and place of loss, cause, first estimate, insured contact, documents (photos, reports) |
| **Controls** | Policy in force on the loss date? Premium paid? Notification within policy terms? Sanctions screening of the parties? |
| **Where it breaks** | The UMR is missing or wrong, so the claim cannot be matched to the policy. The first estimate is a guess, or missing |

---

## 4. Stage 2 – Triage and the agreement route

### 4.1 The Claims Lead Arrangements (CLA) for Lloyd's [certain]

- **In force from 1 June 2023**. They replaced the Lloyd's Claims Scheme (2010).
- **Scope**: claims on insurance written by **two or more syndicates**, unless all are managed by the same managing agent or a dispensation applies. Some satellite risk codes are excluded.
- **Standard claims**: the **managing agent of the leading Lloyd's syndicate** decides on behalf of the following Lloyd's syndicates.
- **Complex claims**: decided by the lead managing agent **in agreement with the managing agent of the second Lloyd's syndicate**.
- **Standard or complex?** A table of risk codes classifies claims as standard or complex. A claim can be **reassigned** to complex when its aggregate amount reaches the threshold for its risk code.
- **Advisers and disputes**: for complex claims, the lead can appoint professional advisers where needed. Disagreements between the two lead managing agents follow a set escalation procedure.

### 4.2 IUA Claims Agreement Practices [certain]

Parallel rules for company-market followers. The latest version is 2025.

### 4.3 SCAP – Single Claims Agreement Party [certain]

- For **non-complex claims of £250,000 or below** (or currency equivalent) where there are several London agreement parties.
- Adopted **at placement** through the clause **LMA9150**. Live since February 2018 [likely on date].
- One agreement party agrees the claim for all London followers, Lloyd's and company.
- Lloyd's told managing agents not to change the LMA9150 terms, including the £250,000 threshold, without Lloyd's agreement.

### 4.4 Triage decision flow

```mermaid
flowchart TD
 A[Claim notified with UMR] --> B{SCAP slip and non-complex claim up to 250k GBP?}
 B -->|Yes| C[Single agreement party agrees for all London followers]
 B -->|No| D{Complex under the CLA risk code table?}
 D -->|No| E[Lloyd's lead decides for Lloyd's followers]
 D -->|Yes| F[Lloyd's lead and second lead decide together]
 E --> G[Company followers act under IUA practices]
 F --> G
```

---

## 5. Stage 3 – Investigation and reserving

### 5.1 Investigation

| Expert | Used for | Output |
|---|---|---|
| **Loss adjuster** | Property, energy, construction and liability losses | Cause, coverage view, quantum (amount) |
| **Marine surveyor** | Hull, cargo and marine liability | Damage survey, cause, repair cost |
| **Defence counsel** | Liability claims and lawsuits | Legal strategy, likely outcome |
| **Forensic accountant** | Business interruption | Loss of profit calculation |

**Coverage letters** [likely]: if there is a coverage question, the lead sends a **reservation of rights** letter. This keeps defences open while the investigation continues. A **declinature** is a formal refusal, with reasons.

### 5.2 Reserving

| Reserve | Who sets it | What it covers |
|---|---|---|
| **Case reserve** | The lead claims handler, on the best estimate of the known claim. Followers book their share [likely] | Known claims |
| **IBNR** (incurred but not reported) | Each syndicate's actuaries | Claims that have happened but are not yet reported, plus development on known claims |
| **Reserve for adjuster and legal costs** | Claims team | Expenses to handle the claim |

**Expert point**: followers rely on the lead's case reserve, but each syndicate sets its own IBNR. Lloyd's oversees reserving as a hurdle Principle [certain]. A lead that reserves late distorts every follower's results.

---

## 6. Stage 4 – Settlement and recoveries

| Item | Detail |
|---|---|
| **Agreement** | The lead (and second lead or SCAP party where relevant) agrees the amount. Followers' shares are processed |
| **Central claims settlement** | Claims money moves through central settlement, netted with premiums for the broker (see Deep Dive 2.2) [likely] |
| **Payment checks** | Sanctions screening of the payee, fraud checks, authority limits [likely] |
| **Cash calls** | For a large loss, a syndicate can ask its reinsurers for prompt payment under the reinsurance contract, rather than waiting for normal accounts [likely] |
| **Salvage** | Value recovered from damaged property, for example a wreck |
| **Subrogation** | Recovering the claim from a third party who caused the loss |
| **Outwards reinsurance recoveries** | The syndicate claims its reinsurance (see Deep Dive 3.2) |

---

## 7. Lloyd's workflow: a complex claim, by actor

```swimlane
title: A complex claim, from loss to payment
lanes: Insured and claims broker | Lloyd's lead | Second lead and company | Loss adjuster | Outwards reinsurance
1 | Notify the loss | FNOL via CLASS and ECF | The insured tells the claims broker, who sends the first notification of loss (FNOL) with the UMR.
*2 | Check cover | Complex under CLA? | The Lloyd's lead checks coverage and whether the claim is complex under the Claims Lead Arrangements (CLA).
3 | Join as second lead | Complex claims only | The second Lloyd's lead receives the complex claim from the lead and reviews it with them.
4 | Investigate | Preliminary report | The lead tells the second lead who it plans to appoint. The second lead may object on reasonable grounds. The adjuster reports and advises a reserve.
2 | Inform the market | Followers and reinsurers | The lead shares findings with the company market lead. The reinsurance team is told of the large loss.
4 | Report the amount | Final report | The adjuster sends the final report with the value of the loss.
*3 | Agree settlement | Both Lloyd's leads | The two Lloyd's leads agree the amount. This binds the Lloyd's followers. Company insurers agree their own shares.
1 | Pay the insured | Through the broker | The broker is told the settlement is agreed and the claim is paid to the insured.
5 | Collect recoveries | Cash calls | The reinsurance team claims the reinsured share and makes cash calls.
```

---

## 8. Worked examples

### 8.1 A SCAP claim [illustrative]

- Marine cargo slip with 12 London carriers, SCAP adopted.
- Claim of £180,000. Non-complex.
- One agreement party agrees it for all 12 carriers.
- Without SCAP: the Lloyd's lead would agree for the Lloyd's followers, and the company followers would act under the IUA practices. That means more people, more emails and more days.

### 8.2 A complex property claim [illustrative]

- Factory fire. Total insured value $400m. The slip is 70% Lloyd's and 30% company.
- Adjuster's quantum: **$60m** property damage plus **$25m** business interruption = **$85m**.
- Syndicate A (signed line 15%) pays **$12.75m**.
- Syndicate A holds a **per-risk excess of loss** reinsurance of $10m xs $2.5m.
- Recovery = min(12.75 − 2.5, 10) = **$10m**. Syndicate A keeps **$2.75m** net.
- Adjuster fees of $1.5m are shared by signed lines, subject to the policy terms.

---

## 9. KPIs and what good looks like

| KPI | Why |
|---|---|
| FNOL to first reserve, in days | Reserving accuracy |
| FNOL to settlement, by complexity | Client experience |
| Share of SCAP-eligible claims that actually use SCAP | Friction removed |
| Reserve movements on closed claims | Reserving quality |
| Leakage found in claims audits | Claims cost |
| Reinsurance recoveries collected within 90 days | Cash |
| Complaints and disputes | Conduct and reputation |

---

## 10. Failure points and red flags

1. FNOL without the UMR, so matching is manual.
2. A slip that should have adopted SCAP but did not.
3. Case reserves that move up sharply late in a claim's life.
4. Reinsurers notified late, which delays recoveries.
5. Payees not screened for sanctions.
6. Calling the CLA the "Lloyd's Claims Scheme". It was replaced in 2023.

---

## 11. Consultant's toolkit

| Ask the | Question | Why |
|---|---|---|
| Claims Director | "What share of your claims could use SCAP, and what share did?" | Size of the gap |
| Head of Claims Operations | "How long from FNOL to first reserve?" | Speed and accuracy |
| Chief Actuary | "How much did case reserves on large claims move in the last two years?" | Lead reserving quality |
| Reinsurance manager | "What is the average time from loss to recovery?" | Cash |
| CFO | "How much claims leakage did the last audits find?" | Value case |

**AI and data levers**:
- FNOL intake that reads documents.
- Coverage check against the structured contract.
- Reserve suggestions with a human approving.
- Straight-through payment for simple claims within limits.
- Automatic reinsurance notification.

Set the automation target from the client's own claims mix. Do not quote unsourced "70%" claims.

---

## 12. Self-test

1. When did the CLA take effect, and what did it replace?
2. Who decides a complex claim under the CLA?
3. What is the SCAP threshold, and how is SCAP adopted?
4. Who sets IBNR: the lead or each syndicate?
5. A 10% signed line on an $85m loss. The reinsurance is $5m xs $1m. What is the net retained loss?
6. What is subrogation?

**Answers**

1. 1 June 2023. It replaced the Lloyd's Claims Scheme (2010).
2. The managing agent of the lead Lloyd's syndicate, in agreement with the managing agent of the second Lloyd's syndicate.
3. £250,000 or below for non-complex claims. It is adopted at placement through LMA9150.
4. Each syndicate's actuaries.
5. The gross share is $8.5m. The recovery is min(8.5 − 1, 5) = $5m. The net is $3.5m.
6. Recovering the claim paid from a third party who caused the loss.

---

## 13. Sources

- [Lloyd's – Claims Lead Arrangements](https://www.lloyds.com/market-resources/claims-for-market-participants/lloyds-claims-lead-arrangements)
- [Lloyd's – CLA rules (PDF)](https://assets.lloyds.com/media/fb046027-6fe3-4410-ada9-e5ff9e6039b0/Lloyds-Claims-Lead-Arrangements-0523.pdf)
- [Lloyd's – Guidance on the CLA (PDF)](https://assets.lloyds.com/media/722c1caa-960f-43c9-a210-3635038f25d7/Guidance-on-the-Lloyds-Claims-Lead-Arrangements-0523.pdf)
- [Lloyd's – CLA summary, December 2024](https://assets.lloyds.com/media/df8d4986-2246-4a88-b7fa-f5ed75232a2d/CLA%20summary%20December%202024.pdf)
- [Lloyd's – CLA scope](https://www.lloyds.com/market-resources/requirements-and-standards/lloyds-requirements-of-the-council/operating-at-lloyds/lloyds-claims-lead-arrangements/scope)
- [Lloyd's – Single Claims Agreement Party](https://www.lloyds.com/market-resources/claims-for-market-participants/single-claims-agreement-party)
- [Lloyd's – SCAP market bulletin Y5157](https://assets.lloyds.com/assets/y5157-single-claims-agreement-party/1/Y5157%20-%20Single%20Claims%20Agreement%20Party.pdf)
- [LMA – SCAP best practice](https://lmalloyds.com/wp-content/uploads/2026/03/SCAP_best_practice_May2018.pdf)
- [IUA – Claims Agreement Practices (Version 2025)](https://www.iua.co.uk/common/Uploaded%20files/IUA%20Circulars%202025/071_IUA%20Claims%20Agreement%20Practices%20(Version%202025).pdf)
- [Lloyd's – Specialist guidance: co-lead binders](https://assets.lloyds.com/media/b58df0d2-7ae7-46e2-b3ab-103e54f6e053/Specialist-Guidance-CoLead-Binders-010623.pdf)
