# Deep Dive 3.1 – Specialty Classes: What London Insures, How, and What Drives Losses

| | |
|---|---|
| **Roadmap reference** | Level 3, topic 3.1 |
| **Path** | Basic → Intermediate → Expert → Consultant |
| **Time** | 6 hours (about 1 hour per class family) |
| **Related modules** | 03 Lines of business, 27 Benchmark, 29 Account profiles |
| **Tags** | [certain] / [likely] / [guessing] |

---

## 1. Basic: London's flagship lines

London is strongest where risks are **large, complex, international or unusual**. These are risks that local markets cannot price or absorb alone.

| Family | Main products | Main placement route |
|---|---|---|
| **Marine, aviation and transport (MAT)** | Hull and machinery, cargo, P&I reinsurance, war, aviation hull and liability, space | Mostly open market. Cargo also through open covers and binders |
| **Energy and construction** | Upstream and downstream oil and gas, renewables, construction all risks | Open market |
| **Property and casualty** | US E&S, D&F property, D&O, financial institutions, cyber | Open market and heavy delegated authority (US E&S) |
| **Political risk, terrorism and specialty** | Trade credit, political violence, kidnap and ransom, contingency, parametric | Open market, some facilities |
| **Reinsurance** | Property catastrophe, casualty, specialty treaty | See Deep Dive 3.2 |

**Performance in 2025** [certain]: the market combined ratio was 87.6%, but MAT ran at **103.5%** and primary casualty at **100.8%**. Class mix matters.

---

## 2. Marine, aviation and transport

| Product | What it covers | Key London features | What drives losses |
|---|---|---|---|
| **Hull and machinery** | Physical damage to ships | Standard wordings such as the Institute Time Clauses (Hulls). Usually a lead-follow subscription [likely] | Collisions, groundings, fire, engine damage, repair cost inflation |
| **Cargo** | Goods in transit | Institute Cargo Clauses A (widest), B and C [certain]. Often written on **open covers**: the trader declares each shipment | Theft, weather, port accumulation (many cargoes in one port) |
| **P&I** | Shipowners' liability (crew, pollution, wreck removal) | Mostly written by mutual P&I clubs. The International Group of P&I clubs buys a large reinsurance programme, much of it placed in London [likely] | Large casualties, pollution, wreck removal |
| **War and strikes** | War, piracy and terrorism risks to ships | The **Joint War Committee** (an LMA and IUA committee) publishes **listed areas**. A ship entering one needs notice and extra premium [likely] | Conflict zones (Red Sea, Black Sea) |
| **Aviation** | Hull, liability, airports, products | Standard aviation wordings and war exclusions [likely] | Rare but very large losses. Aircraft trapped in conflict zones |
| **Space** | Launch and in-orbit | Small specialist market, very high severity | Launch failures |

**Lloyd's workflow: cargo open cover with declarations**

```mermaid
sequenceDiagram
  participant TR as Trader or shipper
  participant BR as Broker
  participant LD as Lead underwriter
  participant FL as Followers
  participant MA as Managing agent operations
  TR->>BR: Needs cover for all shipments this year
  BR->>LD: Open cover terms: routes, goods, limits per conveyance, rates
  LD->>BR: Agrees the open cover
  BR->>FL: Followers subscribe to the open cover
  TR->>BR: Declares each shipment
  BR->>MA: Monthly declarations bordereau with premium
  MA->>MA: Checks accumulation by port and vessel
  TR->>BR: Notifies a cargo claim
  BR->>LD: Claim handled under CLA or SCAP
```

**Expert points**:
- Port **accumulation** is the hidden risk. Many shipments, from many insureds, sit in one port at the same time. Exposure managers must model ports.
- Sanctions are critical in marine: vessel ownership, flag, route and cargo all need screening.

---

## 3. Energy and construction

| Product | What it covers | Expert notes |
|---|---|---|
| **Upstream energy** | Offshore platforms, rigs, **control of well** (blowout), removal of wreck | Very high severity. Specialist leads. Engineering surveys are key data |
| **Downstream energy** | Refineries, petrochemical plants: property damage and business interruption | BI is often the largest part of the loss |
| **Construction / engineering** | Contractors' all risks (CAR), erection all risks (EAR), delay in start-up | Long periods. Defects and testing risk |
| **Renewables** | Offshore and onshore wind, solar, battery storage, carbon capture | Short loss histories, new technology. Serial losses (one design fault across many turbines) [likely] |

**Expert point** [likely]: in renewables, **serial loss** clauses (how one defect across many assets is treated) and **testing and commissioning** periods decide most large disputes. Data on component makers and models is as important as location data.

---

## 4. Property and casualty

| Product | What it covers | London features | Loss drivers |
|---|---|---|---|
| **US E&S (excess and surplus lines)** | US risks that admitted US insurers will not write | Lloyd's writes as an eligible **non-admitted** insurer. Much of it comes through US coverholders [likely]. Surplus lines tax and state rules apply | Catastrophe (US windstorm, wildfire), social inflation in liability |
| **D&F (direct and facultative) property** | Large property risks and facultative reinsurance of single risks | Open market, layered towers | Catastrophe, large fires |
| **D&O** | Directors' and officers' liability: Side A (directors not indemnified), Side B (company reimbursement), Side C (entity securities claims) [certain] | Large towers, many layers | Securities class actions, insolvency |
| **Financial institutions** | Crime (bankers' blanket bonds), professional indemnity, D&O for banks and asset managers | Specialist wordings | Fraud, cyber crime, mis-selling |
| **Cyber** | First-party loss (business interruption, data restoration, ransomware) and third-party liability | **Lloyd's required all policies to state clearly whether they cover or exclude cyber**, phased in from 1 January 2020 under bulletin Y5258 [likely]. Since **31 March 2023** (bulletin Y5381), Lloyd's has required standalone cyber-attack policies to exclude state-backed cyber attacks, at the inception or renewal of each policy [certain]. The LMA model clauses for this were issued in LMA21-043-PD [certain]. Do not confuse them with **LMA5400**, which is the property cyber and data exclusion used for "silent cyber" on property policies [likely] | Ransomware, systemic events (one cloud provider or software failure hitting many insureds) |

**Silent vs affirmative cyber** [certain on concept]:
- **Affirmative**: cyber is clearly covered, in a cyber policy or by a clear grant in another policy.
- **Silent**: a non-cyber policy (property, marine, D&O) does not say whether cyber is covered or excluded, so cyber loss may be covered without being priced.

**Systemic aggregation**: one event can hit thousands of cyber insureds at once. Syndicates must model cyber scenarios and set aggregate limits. Lloyd's requires cyber realistic disaster scenarios [likely].

---

## 5. Political risk, terrorism and specialty

| Product | What it covers | Expert notes |
|---|---|---|
| **Trade credit** | Buyer non-payment | Linked to the economic cycle. Often written for banks |
| **Political risk (CPRI)** | Confiscation, expropriation, currency inconvertibility, contract frustration | Long-tail, low frequency, very large losses (for example Russia from 2022) [likely] |
| **Political violence and terrorism** | Terrorism, sabotage, riots, war on land | Hiscox and Google Cloud use AI for sabotage and terrorism lead quotes (live from August 2024) [certain] |
| **Kidnap and ransom** | Ransom, crisis consultants, losses | Strict confidentiality. Policy terms often restrict disclosure that cover exists [likely] |
| **Contingency** | Event cancellation, non-appearance, weather | COVID-19 showed pandemic accumulation [likely] |
| **Parametric** | Pays a fixed amount when an index passes a trigger (wind speed, earthquake magnitude, rainfall) | Fast payment, but **basis risk**: the payment may not match the actual loss [certain] |

**Lloyd's workflow: a parametric claim**

```mermaid
flowchart LR
 A[Event happens] --> B[Independent data agent publishes index]
 B --> C{Index above trigger?}
 C -->|Yes| D[Payout amount set by contract table]
 C -->|No| E[No payment]
 D --> F[Lead confirms, payment within days]
```

**Expert point**: parametric products need agreed data sources and calculation agents in the contract. The claims process is simple, but the contract design is hard.

---

## 6. Expert: what drives class choice for a syndicate

| Factor | Question |
|---|---|
| **Expertise** | Do we have a recognised lead underwriter in this class? |
| **Volatility vs capital** | How much capital does the class use per £ of expected profit? |
| **Correlation** | Does it add catastrophe or cyber accumulation to what we already hold? |
| **Distribution** | Open market, DA or facilities? |
| **Market cycle** | Where is the rate cycle? In H1 2026, the market-wide price change was −6.7% [certain] |
| **Data** | Can we price it with data we hold, or buy? |

---

## 7. KPIs by class

| KPI | Why |
|---|---|
| Combined ratio by class and year of account | Profitability |
| Rate change vs loss trend | Margin direction |
| Accumulation by zone, port or cyber scenario | Capital use |
| Lead share vs follow share | Influence and expertise |
| Large loss frequency | Volatility |

---

## 8. Consultant's toolkit

| Ask the | Question | Why |
|---|---|---|
| CUO | "Which classes earn their capital, and which are kept for broker relationships?" | Portfolio strategy |
| Exposure manager | "How do you model port, cyber and serial-loss accumulation?" | Hidden risk |
| Head of Cyber | "How do your wordings meet the Lloyd's state-backed exclusion rules?" | Compliance |
| Marine CUO | "How fast do you react when the JWC adds a listed area?" | Agility |

**AI and data levers by class**:
- Marine: vessel tracking (AIS) and sanctions screening.
- Energy: engineering survey extraction.
- Property: cat model enrichment.
- Cyber: outside-in security scans.
- Political violence: AI lead-quote tools.
- Parametric: index data feeds.

---

## 9. Self-test

1. What were the 2025 combined ratios for MAT and primary casualty?
2. What are Institute Cargo Clauses A, B and C?
3. Who publishes the marine war listed areas?
4. What is silent cyber?
5. What did Lloyd's require for state-backed cyber attacks from March 2023?
6. What is basis risk in parametric cover?

**Answers**

1. MAT 103.5%, primary casualty 100.8%.
2. Standard cargo wordings. A is the widest (all risks with exclusions). B and C are narrower, named-peril covers.
3. The Joint War Committee.
4. Cyber loss that a non-cyber policy may cover because the wording does not address cyber.
5. Standalone cyber-attack policies must exclude state-backed cyber attacks (bulletin Y5381, from 31 March 2023), for example using the LMA model clauses in LMA21-043-PD. LMA5400 is a different clause: the property cyber and data exclusion.
6. The fixed payout may differ from the insured's real loss.

---

## 10. Sources

- [Lloyd's – Full year results 2025 (class results)](https://www.lloyds.com/insights/media-centre/press-releases/lloyds-announces-full-year-results-2025)
- [S&P Global – Lloyd's 2025 results by class](https://www.spglobal.com/market-intelligence/en/news-insights/articles/2026/3/lloyd-s-profits-premiums-rise-but-keeping-weather-eye-on-underwriting-99874821)
- [Lloyd's – Half year results 2026](https://www.lloyds.com/insights/media-centre/press-releases/lloyds-announces-half-year-results-2026)
- [Hiscox – GenAI lead underwriting model goes live](https://hiscoxgroup.com/node/50821)
- [Lloyd's – Market Bulletin Y5433: state-backed cyber-attack wordings (clause types)](https://assets.lloyds.com/media/6335bcb0-e2a2-4378-8328-1ddf54828f2f/Y5433.pdf)
- [LMA – Cyber war clauses](https://lmalloyds.com/specialist-areas/underwriting/wordings/cyber-war-clauses/)
- [Lloyd's – State-backed cyber attack exclusions, market bulletin Y5381](https://assets.lloyds.com/media/35926dc8-c885-497b-aed8-6d2f87c1415d/Y5381%20Market%20Bulletin%20-%20Cyber-attack%20exclusions.pdf)
