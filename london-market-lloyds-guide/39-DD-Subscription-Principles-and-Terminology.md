# Deep Dive 1.3 – Subscription Market Principles and Core Terminology

| | |
|---|---|
| **Roadmap reference** | Level 1, topic 1.3 |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 4 hours |
| **Related modules** | 04 Placement, 15 LM1 notes, 16 LM2 notes, 40 DD Open market placement |
| **Tags** | [certain] / [likely] / [guessing] |

---

## 1. Basic: why London shares risks

A large or volatile risk can be too big for one carrier. Examples include an oil platform, a satellite launch, an airline fleet, a cyber programme for a bank, or a museum's art collection. So the broker splits the risk into shares, called **lines**, and places them with many carriers. This is the **subscription market** [certain].

| Approach | How it works | When used |
|---|---|---|
| **100% placement** | One carrier takes the whole risk | Smaller or standard risks, or a carrier with large appetite |
| **Subscription** | Many carriers each take a percentage of the same risk on one contract | Large, complex, high-severity risks |
| **Layered tower** | The risk is split into layers by amount (primary, first excess, second excess). Each layer is its own subscription | Very large limits, for example $500m of property cover |

**Why carriers like subscription**: each one limits its exposure to any single loss, spreads its capital across more risks, and can rely on a specialist leader for the hardest decisions.

---

## 2. The roles on a subscription slip

| Role | Who | What they do | Decision rights |
|---|---|---|---|
| **Slip leader (lead underwriter)** | The first underwriter, chosen by the broker for expertise and market respect | Sets price, terms, conditions and wording. Agrees routine changes and often leads claims [certain] | GUA Part 1 changes. Lead role under the CLA and claims agreements |
| **Agreement parties** | Named followers, often the second Lloyd's lead or the company-market lead | Join the leader on some changes and claims | GUA Part 2. Second lead on complex claims under the CLA [certain] |
| **Followers** | All other carriers | Accept the leader's terms for their own share [certain] | GUA Part 3 changes for their own share |
| **Placing broker** | The Lloyd's broker | Chooses the lead, presents the risk, fills the slip, manages signing [certain] | Placement strategy, within client instructions |

**Types of follow** [likely]:
1. **Traditional follow**: each follower reviews the risk and decides.
2. **Facility or portfolio follow**: the follower has agreed in advance to follow a lead or a broker facility for a class, within limits.
3. **Algorithmic (smart) follow**: a model or rule set quotes the follow line by API in seconds, for example Ki at Lloyd's.

---

## 3. Lloyd's workflow: from lead to signed lines

```mermaid
sequenceDiagram
  participant LB as Placing broker
  participant LD as Slip leader
  participant AP as Agreement party
  participant FL as Followers
  participant CL as Client
  LB->>LD: Presents the risk and the draft MRC
  LD->>LB: Quote with terms and written line
  LB->>CL: Recommends terms
  CL->>LB: Firm order
  LB->>AP: Seeks agreement party line on the leader's terms
  AP->>LB: Written line
  LB->>FL: Approaches followers to complete the slip
  FL->>LB: Written lines, some marked to stand
  LB->>LB: Applies signing provisions if over 100 percent
  LB->>LD: Confirms signed lines and contract certainty
  LB->>CL: Confirms final security and shares
```

---

## 4. Intermediate: lines, signing down and over-placement

### 4.1 Written line vs signed line

- **Written line**: the share the underwriter writes on the slip, for example 20% [certain].
- **Signed line**: the final share after signing down, for example 16% [certain].
- **Premium, claims and exposure are all based on the signed line** [certain].

### 4.2 Signing down: the method

The MRC signing provisions say [certain]:
1. Lines marked **"to stand"** are kept in full.
2. All other lines are reduced in **equal proportion**, so that the total comes to 100%.
3. Factor = (100% − the "to stand" lines) ÷ (total written − the "to stand" lines).

**Worked example 1: oversubscribed, with a line to stand**

Written lines: Lead 30%, A 30%, B 20% (to stand), C 40%. Total 120%.

| Carrier | Written | To stand? | Calculation | Signed |
|---|---|---|---|---|
| Lead | 30% | No | 30 × 80 ÷ 100 | 24% |
| A | 30% | No | 30 × 0.8 | 24% |
| B | 20% | Yes | kept | 20% |
| C | 40% | No | 40 × 0.8 | 32% |
| **Total** | **120%** | | | **100%** |

Here 80 is the remaining share (100 − 20) and 100 is the other lines' written total (120 − 20), so the factor is 0.8.

**Worked example 2: undersubscribed**

Written lines total 85%. The risk is **not fully placed**. The client is uninsured for 15% of any loss unless the broker places the gap or the client agrees to keep it. Lines are not increased automatically [certain].

### 4.3 Why over-placement exists [likely]

- Brokers over-place to make sure the risk is fully covered, and to give the client a choice of security.
- Underwriters accept being signed down as normal practice. Some mark their line "to stand" because they want a set share.
- **Expert point**: heavy over-placement shows strong demand. That is a sign the price may be too soft. Lead underwriters watch it.

---

## 5. Core terminology in depth

| Term | Plain meaning | Expert detail |
|---|---|---|
| **The Room** | The underwriting floor at One Lime Street [certain] | Still important for complex leads and relationships. Most follow business is now electronic |
| **The Box** | An underwriter's desk in the Room [certain] | Brokers queue to see the lead underwriter at the box |
| **Stamp capacity** | The maximum premium, **net of acquisition costs**, a syndicate may accept in a year of account. Lloyd's approves it each year [certain] | Do not confuse it with GWP. A syndicate that writes beyond its capacity breaks Lloyd's rules |
| **UMR – Unique Market Reference** | The single reference for the contract across its whole life. It starts with "B", followed by the broker's four-character code and the broker's own reference [likely] | Placement, premium, claims and changes all link back to the UMR. Weak UMR discipline breaks matching |
| **MRC – Market Reform Contract** | The standard London contract format (now v3) [certain] | Sections: Risk Details, Information, Security Details, Subscription Agreement, Fiscal and Regulatory, Broker Remuneration and Deductions |
| **Contract certainty** | All terms agreed, and the document issued, at or before inception [certain] | Came from an FSA challenge in 2004. Lloyd's and the market met it by the end of 2006 |
| **Subjectivity** | A condition that must be met for the cover to attach or continue, for example a survey [likely] | Untracked subjectivities are a common cause of claims disputes |
| **Firm order** | The client's instruction to bind on the agreed terms [certain] | Must be recorded |

---

## 6. Legal principles: the duty of fair presentation and good faith

### 6.1 Duty of fair presentation (Insurance Act 2015, section 3) [certain]

For non-consumer insurance, the insured must, before the contract is made:
1. Disclose every **material circumstance** it knows or ought to know. Or, failing that, give enough information to put a prudent insurer on notice that it needs to ask more.
2. Make the disclosure in a way that is **reasonably clear and accessible**. A "data dump" is not fair presentation.
3. Make sure every material statement of fact is **substantially correct**, and every statement of belief is made in good faith.

**Knowledge**: the insured "knows" what its senior management and the people responsible for its insurance know. It "ought to know" what a reasonable search would reveal [certain].

### 6.2 Remedies for breach (proportionate, Schedule 1) [certain]

| Type of breach | Remedy |
|---|---|
| **Deliberate or reckless** | The insurer may avoid the contract, refuse all claims and keep the premium |
| **Other**, and the insurer would not have written the risk at all | The insurer may avoid the contract, but must return the premium |
| **Other**, and the insurer would have written it on different terms (other than premium) | The contract is treated as if those terms applied |
| **Other**, and the insurer would have charged more | Claims are reduced in proportion. Example: the insurer charged £100k but would have charged £150k, so it pays 100 ÷ 150 = 66.7% of each claim |

### 6.3 Utmost good faith

- Section 17 of the Marine Insurance Act 1906 still says insurance is based on utmost good faith. But the Insurance Act 2015 **removed avoidance as the remedy** for breach of that duty [certain].
- **Expert point**: in a client room, talk about the **duty of fair presentation** and its proportionate remedies. Do not treat "uberrimae fidei" as the working legal test.

### 6.4 Related changes from the Insurance Act 2015 [certain]

- **Warranties** now **suspend** cover while breached, rather than ending it. Cover restarts once the breach is remedied (section 10).
- If a term is aimed at reducing a particular kind of loss, a breach that could not have increased the risk of the loss that happened does not defeat the claim (section 11).
- Non-consumer contracts can contract out of some provisions, but only if the term is clear and the insured is made aware of it (sections 16–17).

---

## 7. Expert: complex placement structures

| Structure | What it means | Consulting issue |
|---|---|---|
| **Split leads** | One lead for the Lloyd's followers, another for the company market | Two claims and change routes for one risk |
| **Layered tower** | Primary layer, first excess, second excess, each with its own slip | Which layer does a loss reach? Which lead agrees? |
| **Quota share vs layered** | Every carrier takes a share of the whole risk, or each takes a layer | Data and claims handling differ |
| **Line slips and facilities** | Pre-agreed capacity across many risks | See Deep Dive 2.5 |
| **Multinational programmes** | A master policy in London plus local policies (fronting) | Licence, tax and claims coordination; Crystal+ checks |

---

## 8. KPIs and what good looks like

| KPI | Why |
|---|---|
| Average over-placement % by class | Shows market demand and price softness |
| Share of lines marked "to stand" | Shows appetite and how much signed lines can be predicted |
| Contract certainty rate at inception | Regulatory and claims risk |
| Time from firm order to full slip | Broker and follow-market speed |
| Unplaced share at inception | Client protection |

---

## 9. Common mistakes and red flags

1. Pricing or reserving on written lines instead of signed lines.
2. Increasing lines when the slip is undersubscribed. That needs each underwriter's agreement.
3. Treating "utmost good faith" as the current legal test, instead of fair presentation.
4. Losing track of subjectivities after bind.
5. Mixing up stamp capacity and GWP.

---

## 10. Consultant's toolkit

| Ask the | Question | Why |
|---|---|---|
| CUO | "How often do you lead, and what share of your premium comes from following?" | Strategy and expertise |
| Head of Underwriting Operations | "How do you track subjectivities after bind?" | Claims and contract certainty risk |
| Placing broker | "What is your average over-placement in this class?" | Market demand |
| CFO | "Is your capacity use reported on signed or written lines?" | Planning accuracy |

**AI and data levers**: a structured MRC that feeds the CDR, automatic signed-line calculation, subjectivity tracking agents, and smart follow for small lines.

---

## 11. Self-test

1. Written lines total 125%, with no "to stand" lines. What does a 40% line become?
2. Written lines total 115%. One 15% line is to stand. What does a 50% line become?
3. What happens if a slip is placed at 90%?
4. An insured made a careless non-disclosure. The insurer would have charged 25% more. A claim of £1m is made. What does the insurer pay?
5. What is stamp capacity?
6. Who agrees a GUA Part 1 change?

**Answers**

1. 40 × 100 ÷ 125 = 32%.
2. The others share 85%, and they wrote 100%. 50 × 0.85 = 42.5%.
3. 10% of each loss is uninsured unless the gap is placed or the client agrees to keep it.
4. 100 ÷ 125 = 80% of the claim, so £800,000.
5. The premium, net of acquisition costs, a syndicate may write in a year of account, approved by Lloyd's.
6. The slip leader alone, on behalf of all followers.

---

## 12. Sources

- [Insurance Act 2015 (legislation.gov.uk)](https://www.legislation.gov.uk/ukpga/2015/4/contents)
- [Lloyd's – Contract certainty](https://www.lloyds.com/market-resources/requirements-and-standards/lloyds-requirements-of-the-council/operating-at-lloyds/performance-management/mr-contracts-certainty)
- [Open Exam Prep – Risk changes and the GUA](https://open-exam-prep.com/study-guides/cii-lm1/the-role-of-the-underwriter-in-the-london-market/risk-changes-and-gua)
- [Lloyd's – Claims Lead Arrangements](https://www.lloyds.com/market-resources/claims-for-market-participants/lloyds-claims-lead-arrangements)
