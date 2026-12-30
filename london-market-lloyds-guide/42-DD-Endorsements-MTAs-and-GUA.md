# Deep Dive 2.3 – Post-Bind Changes: Mid-Term Adjustments, Endorsements and the GUA

| | |
|---|---|
| **Roadmap reference** | Level 2, topic 2.3 |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 3 hours |
| **Related modules** | 04 Placement, 23 Process catalogue, 39 DD Subscription, 41 DD Settlement |
| **Tags** | [certain] / [likely] / [guessing] |

---

## 1. Basic: why changes need rules

After bind, a client's needs change. They might add a vessel, extend a period, raise a limit, add a location, or change a named insured. On a slip with 15 carriers, getting 15 separate agreements for every small change would be slow and costly.

The **General Underwriters Agreement (GUA)** solves this. It is a market agreement that says **who must agree which kind of change** [certain]. It was developed in the London market reform work (LMP2001), with schedules for each class of business [likely].

| Term | Meaning |
|---|---|
| **MTA** (mid-term adjustment) | Any change to the contract during its period |
| **Endorsement** | The document that records the change |
| **AP / RP** | Additional premium / return premium from the change |
| **Agreement parties** | Named followers who must agree some changes with the leader |

---

## 2. The GUA tiers

Under the non-marine schedule there are three parts [certain, checked against the GUA and Schedules text]:

| Part | Who agrees | Examples | When it takes effect |
|---|---|---|---|
| **Part 1** | **Slip leader alone**, binding all followers for their own shares | Typographical errors; non-material changes to the insured's name; decreases in exposure and restrictions in cover; return premiums the slip provides for; premium adjustments at slip rates; extending the premium payment date by up to 5 working days | When the leader dates the endorsement |
| **Part 2** | **Slip leader plus the named agreement parties**, acting together | Changes delegated to them, and anything not listed in Part 1 or Part 3 | When the last required party agrees |
| **Part 3** | **All underwriters**, each for its own share | Limit increases above 10% of the signed line (full value); waiving a warranty or condition precedent; extending the period by more than one month or 30 days; widening the territory; any backdating | When each underwriter dates it for its own share |

**Important** [certain]:
- Part 1 gives no general power to waive warranties or extend the period.
- The slip can change the allocation. Always read the Subscription Agreement section of the MRC.
- Class schedules differ, for example marine vs non-marine. Check the current schedule for the class.

---

## 3. Lloyd's workflow: an endorsement from request to cash

```swimlane
title: An endorsement, from change request to cash
lanes: Client and retail broker | Placing broker | Slip leader | Other markets | Velonetic
1 | Request a change | Mid-term | The client asks to change the contract after it starts.
2 | Classify the change | Which GUA part? | The broker reads the General Underwriters Agreement (GUA) schedule and slip to decide who must agree.
2 | Raise the endorsement | With any premium change | The broker raises it on the placing platform with any additional premium (AP) or return premium (RP).
*3 | Review and agree | Leader decides | The slip leader reviews and agrees. Email agreement that is never recorded on the platform causes problems later.
4 | Agreement parties | Only for Part 2 changes | Part 2 changes also need the named agreement parties.
4 | Followers | Only for Part 3 changes | Part 3 changes need every follower. For Part 1 and 2 changes, followers are told only where the agreement schedule requires it.
*2 | Submit AP or RP | For processing | The broker submits the premium change to Velonetic. Additional premium must be collected and return premium paid.
5 | Send messages | All carriers updated | Velonetic sends updated signing messages. Each carrier must update its own policy system.
2 | Issue to client | Endorsement document | The broker issues the endorsement to the client.
```

| Step | Actor | Control | Where it breaks |
|---|---|---|---|
| Classify the change | Broker | GUA schedule and slip wording | Wrong part chosen. The change may then not bind the followers |
| Leader agreement | Slip leader | Authority, pricing of AP or RP | Agreed by email and never recorded on the platform |
| Agreement parties | Named followers | Timely response | Waiting days for one party |
| Followers (Part 3) | Each follower | Individual review | Some followers never respond |
| AP or RP processing | Broker and Velonetic | Matching to the endorsement | AP not collected, or RP not paid |
| Booking | Each carrier | PAS updated from signing messages | Follower systems not updated, so exposure is wrong |

---

## 4. Intermediate: pricing a change

**Worked example: pro rata AP** [illustrative]

- Annual premium is £1.2m for a 12-month policy.
- In month 7, a new location adds £100m to a £1bn total insured value, at the same rate.
- The rate is £1.2m ÷ £1bn = 0.12%.
- Annual AP for the location: £100m × 0.12% = £120,000.
- Pro rata for the 5 months left: £120,000 × 5 ÷ 12 = **£50,000 AP**.
- Each carrier receives its **signed line** share. A 20% signed line gets £10,000.

**Short-period scales** [likely]: some cancellations use a short-period scale rather than pro rata, so the insurer keeps more premium. The MRC sets which applies.

---

## 5. Expert: hard cases

| Case | Issue | How experts handle it |
|---|---|---|
| **Split leads** | The Lloyd's lead and the company lead disagree | Agree a clear protocol in the slip up front. Escalate early |
| **Layered towers** | A change affects several layers | Coordinate the endorsement across all layer slips |
| **Retroactive changes** | A change backdated after a loss | Very high risk. Must be disclosed, and usually needs all underwriters |
| **Change of control of the insured** | Can change the risk a great deal | Often a Part 3 change, or set by a policy condition |
| **Sanctions changes** | A new sanctioned party or territory | The sanctions clause applies. Compliance must review |
| **Delegated authority binders** | Changes to the binder itself, such as new classes or limits | Each managing agent's DA team agrees, with a binder endorsement |

---

## 6. KPIs and what good looks like

| KPI | Why |
|---|---|
| Endorsement cycle time, request to issue | Client experience |
| Share agreed on the platform vs by email | Audit trail |
| AP collected within terms | Cash |
| Endorsements open more than 30 days | Backlog |
| Follower booking lag | Accuracy of exposure data |

---

## 7. Failure points and red flags

1. Changes agreed by phone or email that never reach the platform.
2. A wrong GUA classification. The change then does not bind the followers.
3. AP not collected. This "leakage" goes unnoticed because nobody owns it.
4. Exposure systems that never get the change, so accumulation figures are wrong.

---

## 8. Consultant's toolkit

| Ask the | Question | Why |
|---|---|---|
| Head of Underwriting Operations | "How many endorsements did you process last year, and how many by email only?" | Control gap |
| CFO | "How much AP is outstanding beyond terms?" | Leakage |
| Exposure manager | "How fast does an endorsement reach your exposure data?" | Accuracy |
| Broker | "Which agreement parties are slowest?" | Friction |

**AI and data levers**:
- An agent that classifies each change into a GUA part from the slip wording and the class schedule.
- Automatic AP and RP calculation.
- Matching endorsements to signings.

---

## 9. Self-test

1. Who agrees a Part 1 change?
2. When does a Part 3 change take effect?
3. A £600k annual premium. An extension adds 25% more exposure at the same rate, with 6 months left. What is the AP?
4. Why is a retroactive change after a loss high risk?

**Answers**

1. The slip leader alone, binding the followers for their own shares.
2. When each underwriter dates it for its own share.
3. £600k × 25% × 6 ÷ 12 = £75,000.
4. It can create cover for a known loss. It must be disclosed, and usually needs all underwriters.

---

## 10. Sources

- [Open Exam Prep – Risk changes and the GUA](https://open-exam-prep.com/study-guides/cii-lm1/the-role-of-the-underwriter-in-the-london-market/risk-changes-and-gua)
- [Law Insider – GUA background (LMP2001)](https://lawinsider.com/contracts/similar/bnERGar4kFs)
- [PSC Insurance – General underwriting agreements and leading underwriter clauses](https://www.manula.com/manuals/paragon/psc-insurance-europe-ltd-v2/1/en/topic/4-9-general-underwriting-agreements-leading-underwriters-clauses)
- [LMG – General Underwriters Agreement and schedules](https://lmg.london/wp-content/uploads/2023/12/GUA-and-Schedules-2012.pdf)
