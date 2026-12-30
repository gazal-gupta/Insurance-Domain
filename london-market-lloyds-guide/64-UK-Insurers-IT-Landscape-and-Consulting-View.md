# UK insurers: IT landscape, funding and consulting view

Position as at 30 December 2026. This covers 16 major groups, not every UK insurer. It uses public sources only.

**Read this first**
- No insurer publishes its full system architecture. What follows is what each one has disclosed. [certain]
- No insurer in this list publishes a comparable yearly IT budget for five years. Funding shows only stated figures, and they measure different things. Do not rank insurers by them. [certain]
- "Challenges", "Opportunities" and "Consultant view" are my analysis, not company statements. [guessing] where no evidence is given.

## Common technology picture

```swimlane
title: How a UK insurer's systems usually connect
lanes: Customer or broker | Front end | Core systems | Data and AI | Outside partners
1 | Ask for a quote | Web, app, broker platform | The customer or broker enters the risk.
2 | Capture the request | Portal and comparison sites | The front end collects data and checks identity.
4 | Price the risk | Models and fraud checks | Pricing models use internal and bought data.
5 | Add outside data | Credit, property, vehicle | Data suppliers return information.
*3 | Issue the policy | Policy and billing system | The core system stores the policy and takes payment.
1 | Report a claim | Phone, web or broker | The customer reports a loss.
*3 | Manage the claim | Claims system | The claims system sets reserves and pays.
5 | Repair or assess | Garages, adjusters | Suppliers do the work.
4 | Report and learn | Data platform, returns | Data feeds finance, regulators and models.
```

This is a typical pattern, not one company's design. [likely]

## Summary

| Group | Disclosed core technology | Disclosed money | Main pressure |
|---|---|---|---|
| Aviva (including Direct Line) | About 70% of UK apps in cloud; Snowflake; AWS, Microsoft, OpenAI | £450m a year change budget, including AI and data | Direct Line integration |
| Admiral Group | Core policy and billing on Google Cloud; Guidewire | Not disclosed | Price competition in motor |
| Allianz UK (including former LV= General Insurance) | Guidewire Cloud; AI underwriting support tool | £200m in 2024 and £200m planned for 2025 | Cost reduction and adoption |
| RSA, now Intact Insurance UK | Guidewire claims in cloud; data centre closed | About £600m since 2021; over £150m a year | Migration from old platforms |
| AXA UK and Ireland | Group AI platform; document search assistant | Not disclosed | Scaling AI |
| Zurich UK and Beazley | Group cloud and interface platform; Beazley on Guidewire Cloud | Not disclosed for UK | Beazley integration |
| Ageas UK and esure | EIS platform | About £130m integration cost | One platform by 2028 |
| NFU Mutual | Guidewire, moving to Guidewire Cloud | Not disclosed | Cloud move |
| LV= (life, pensions, protection) | Not publicly described | Over £100m need stated in 2021 | Legacy and scale |
| Legal & General | IBM mainframe plus Microsoft Azure; AWS; Dynamics 365 contact centre | Not disclosed | Mainframe and service change |
| Standard Life (formerly Phoenix Group) | TCS BaNCS, run by Diligenta; Wipro | Savings target about £160m a year | Finishing migrations |
| M&G | Single heritage platform; FNZ | Group savings £250m | Cost to income ratio |
| Royal London | BlackRock Aladdin for investments | £61m (2023) and £71m (2024) development costs; £100m over three years | Scale in pensions |
| Hiscox | AI lead underwriting with Google Cloud; underwriter workbench | Savings target; cost to achieve $75m in 2026 | Simplifying core systems |

## 1. Aviva (including Direct Line)

**Architecture and landscape**
- About 70% of UK IT applications are cloud based. [certain]
- About 1 petabyte of customer data on Snowflake. Partners named: OpenAI, AWS, Microsoft, Snowflake. [certain]
- More than 250 machine learning models in personal lines pricing and claims, with £100m claims savings stated. [certain]
- Aviva's own supplier material says fragmented estates and legacy dependencies still slow change. [certain]
- Direct Line was acquired on 1 July 2025. It had built a cloud motor platform and used AWS data services. [certain]

**Funding, 2021 to 2026:** £450m a year of business change investment, including AI and data (2026). This is not only IT. [certain] Direct Line: £225m yearly cost savings ambition. [likely]

**Challenges** [likely]: Two sets of platforms and data; moving customers without harm; cost savings dates; reliance on a few cloud and AI suppliers.

**Opportunities** [likely]: Retire duplicate systems; one customer view; AI in claims and service.

**Consultant view** [guessing]: Sell to the Direct Line integration programme: data migration testing, decommissioning plan, benefit tracking. Large consultancies and system integrators are likely already there, so enter with a narrow specialist offer.

## 2. Admiral Group

**Architecture and landscape**
- Core policy administration, billing and digital systems run on Google Cloud. [certain]
- Guidewire used for personal motor. [certain]
- 2025 results report more investment in technology, data and AI, and More Than integration completed. [certain]

**Funding, 2021 to 2026:** No separate figure found. [certain]

**Challenges** [likely]: Proving value from generative AI; running price models safely under Consumer Duty; cloud cost.

**Opportunities** [likely]: AI in claims and service; strong data base for new products.

**Consultant view** [guessing]: Offer AI testing and model risk controls, and cloud cost management. Admiral builds much itself, so do not pitch core system replacement.

## 3. Allianz UK (including former LV= General Insurance)

**Architecture and landscape**
- First UK insurer to move a whole insurance line fully to Guidewire Cloud, as it states. [certain]
- LV= General Insurance earlier replaced its core systems with Guidewire. [certain]
- New underwriting workbench and an AI tool for underwriters. [certain]

**Funding, 2021 to 2026:** £400m transformation programme over 2024 and 2025, covering technology and operating changes. [certain]

**Challenges** [likely]: Getting the promised benefit; 650 role reductions announced in 2025; brokers adopting new digital trading.

**Opportunities** [likely]: Broker digital trading; AI in underwriting and claims.

**Consultant view** [guessing]: Offer benefit realisation and broker adoption work. The build money is largely committed, so sell outcomes.

## 4. RSA, now Intact Insurance UK

**Architecture and landscape**
- First UK insurer on Guidewire ClaimCenter in the cloud (2024), with Capgemini. [certain]
- Main legacy data centre closed, with about 75% moved to cloud. [likely]
- Policy platforms to be consolidated; new data platform. [certain]
- Left UK personal lines to focus on commercial and specialty. [certain]

**Funding, 2021 to 2026:** Intact's UK chief executive states about £600m invested since the RSA acquisition, at over £150m a year. [certain]

**Challenges** [likely]: Years of policy migration; brand change; combining NIG and other books.

**Opportunities** [likely]: Commercial underwriting workbench; claims AI, already in use.

**Consultant view** [guessing]: Offer policy migration assurance and data quality work.

## 5. AXA UK and Ireland

**Architecture and landscape**
- AXA Group reports more than 60 AI agent use cases in testing or partial use, and one shared platform for them. [certain]
- AXA UK and Ireland piloted a document search assistant (Secure GPT). [certain]
- I found no current public description of AXA UK core systems. [certain]

**Funding, 2021 to 2026:** No UK figure found. [certain]

**Challenges** [likely]: Turning pilots into daily use; aligning UK health and general insurance with group platforms.

**Opportunities** [likely]: Claims document handling; risk prevention services for business clients.

**Consultant view** [guessing]: Start with discovery. Ask what runs on group platforms and what the UK controls.

## 6. Zurich UK and Beazley

**Architecture and landscape**
- Zurich Group: over 75% of IT assets in cloud and over 2,600 interfaces on its exchange platform. [certain]
- Beazley acquisition completed on 2 October 2026. [certain]
- Beazley: Guidewire Cloud policy and billing, delivered with Capgemini, and a data platform. [certain]

**Funding, 2021 to 2026:** No UK IT figure found. [certain]

**Challenges** [likely]: Combining two underwriting and data estates, including Lloyd's systems new to Zurich; keeping specialists.

**Opportunities** [likely]: One specialty data model; underwriting intake with AI.

**Consultant view** [guessing]: A strong target for this guide's reader: Lloyd's reporting, delegated authority and Core Data Record knowledge are needed in the integration.

## 7. Ageas UK and esure

**Architecture and landscape**
- esure reports more than two million policies on the EIS platform. [certain]
- Ageas UK will move to the full EIS platform, including esure's claims module. [certain]
- Most integration is planned by the end of 2027 cycle, with benefits to 2028. [likely]

**Funding, 2021 to 2026:** About £130m cost to achieve integration, including IT, announced April 2025. [likely]

**Challenges** [likely]: Migrating Ageas and Saga business; keeping partner service during change.

**Opportunities** [likely]: Lower cost per policy (20% reduction targeted); price comparison site growth.

**Consultant view** [guessing]: Offer migration testing, data reconciliation and cutover planning.

## 8. NFU Mutual

**Architecture and landscape**
- Announced January 2026: move of on-premises Guidewire to Guidewire Cloud, with its data platform and digital tools. [certain]
- The agency office network is central to its model. [certain]
- Its annual report lists change delivery as a risk. [likely]

**Funding, 2021 to 2026:** No figure found. [certain]

**Challenges** [likely]: Migrating without disrupting agents; data quality; change capacity.

**Opportunities** [likely]: Commercial and high net worth growth; better agent tools.

**Consultant view** [guessing]: Offer migration assurance and agent adoption. Price for a mutual with long decision cycles.

## 9. LV= (life, pensions, protection)

**Architecture and landscape**
- A new Chief Transformation and Technology Officer has been appointed. [certain]
- I found no public description of current platforms. [certain]

**Funding, 2021 to 2026:** In 2021 LV= said over £100m of investment was needed in IT, operations, products and service. This is a stated need, not spend. [certain]

**Challenges** [likely]: Funding modernisation as a mutual of its size; old policy systems.

**Opportunities** [likely]: Adviser digital service; operational resilience.

**Consultant view** [guessing]: Offer a fixed-price IT option review: keep, replace or outsource.

## 10. Legal & General

**Architecture and landscape**
- Core pensions applications moved to Azure, linked to an IBM mainframe. [certain]
- AWS tools read pension documents in the retail retirement business. [certain]
- Multi-year Microsoft agreement for an AI contact centre (October 2025). [certain]

**Funding, 2021 to 2026:** No figure found. [certain]

**Challenges** [likely]: Three technology estates to run; mainframe skills; vulnerable customer duties.

**Opportunities** [likely]: Automation of paper requests; retirement guidance tools.

**Consultant view** [guessing]: Offer service journey redesign and AI controls for the contact centre.

## 11. Standard Life (formerly Phoenix Group)

**Architecture and landscape**
- Policy administration is being consolidated on TCS BaNCS. [certain]
- The Capita contracts are fully exited after migration of Phoenix Life customers. [certain]
- Wipro added as a second strategic partner in 2025. [certain]

**Funding, 2021 to 2026:** Investment figure not found. Cost savings run-rate target of about £160m for 2025 (all sources, not only IT). [likely]

**Challenges** [likely]: Remaining migrations; dependence on outsourcers; pensions dashboard duties.

**Opportunities** [likely]: Retire old platforms; digital self-service at scale.

**Consultant view** [guessing]: Offer supplier governance and exit planning, which regulators expect.

## 12. M&G

**Architecture and landscape**
- Nearly 80% of older policies were on one modern platform by mid 2024. [certain]
- PruFund integrated on FNZ technology for outside platforms. [certain]

**Funding, 2021 to 2026:** No IT figure found. Group transformation delivered £250m of savings by 2025. [certain]

**Challenges** [likely]: Remaining old policies; connecting to more adviser platforms.

**Opportunities** [likely]: New retirement products on modern platforms.

**Consultant view** [guessing]: Offer platform connection testing and legacy run-off design.

## 13. Royal London

**Architecture and landscape**
- Aladdin investment management system implemented in 2023. [certain]
- More client facing technology investment announced. [certain]
- I found no public description of policy administration platforms. [certain]

**Funding, 2021 to 2026:** Strategic development costs £61m in 2023 and £71m in 2024, not all technology. £100m over three years committed to workplace pensions from 2026. [certain]

**Challenges** [likely]: Older protection and pension systems, including 3.6 million long-standing policies.

**Opportunities** [likely]: Workplace pension digital service; acquisitions of closed books.

**Consultant view** [guessing]: Offer migration and integration work for acquired books.

## 14. Hiscox

**Architecture and landscape**
- AI supports lead underwriting in sabotage and terrorism and major property. [certain]
- Email classification and a reinsurance underwriter workbench in use. [certain]
- About 300 technology projects rather than one large programme. [certain]

**Funding, 2021 to 2026:** Group reports $29m savings in 2025 and expects $75m cost to achieve in 2026, with a $200m savings target for 2028. These are group figures. [likely]

**Challenges** [likely]: Old core systems in retail; control of many small projects.

**Opportunities** [likely]: Lower expense ratio; AI intake for brokers' emails.

**Consultant view** [guessing]: Offer portfolio governance and value tracking across the projects.

## Sector view

**What is common** [likely]
- Cloud core systems are now normal in general insurance. The work has moved from buying platforms to migrating data and getting benefit.
- Mergers drive much of the spend: Aviva and Direct Line, Ageas and esure, Zurich and Beazley.
- Life and pensions firms carry older systems and use outsourcers more.

**Regulator evidence on AI** [certain]: the Bank of England and FCA 2026 survey reports that 93% of responding insurers use AI, with a median of 18 systems in production. Across all financial firms, 53% of the most important AI systems come from third parties.

**Where I would sell first** [guessing]

| Order | Offer | Target | Why |
|---|---|---|---|
| 1 | Migration and data assurance | Ageas, Aviva, Zurich and Beazley | Dated deals and fixed savings targets |
| 2 | AI controls for third-party systems | Any insurer | The regulator survey shows a gap in understanding bought systems |
| 3 | Benefit tracking | Allianz UK, Hiscox | Large commitments that boards will test |

**Not covered:** Bupa, Vitality, Markel, QBE, Chubb, AIG, Markerstudy, Pension Insurance Corporation, Just Group and many smaller mutuals and brokers. Ask if you want any added.

**Before using with a client:** check each fact against the source. Many come from search extracts, supplier case studies and interviews, not audited accounts.

## Sources

- [Aviva strategy and priorities, supplier material](https://static.aviva.io/content/dam/microsites/supplier/all/documents/Aviva_Strategy_and_Priorities.pdf)
- [Aviva supplier architecture material](https://static.aviva.io/content/dam/microsites/supplier/all/documents/Architecture_Designing_for_Performance_at_Scale.pdf)
- [Aviva half year 2026 presentation](https://static.aviva.io/content/dam/aviva-corporate/documents/investors/pdfs/presentations/2026/aviva-plc-half-year-2026-presentation.pdf)
- [Admiral and Google Cloud](https://admiralgroup.co.uk/node/13031/pdf) and [Admiral 2025 results](https://admiralgroup.co.uk/node/14821/pdf)
- [Allianz UK technology spotlight](https://computing.co.uk/sponsored/2026/spotlight-allianz-uk-women-in-tech-excellence-awards-2026) and [£400m programme](https://insurancetimes.co.uk/news/allianz-uk-set-to-cut-650-jobs-by-end-of-2025/1455546.article)
- [RSA claims in the cloud](https://rsainsurance.co.uk/news/press-releases/2024/rsa-first-to-implement-claims-cloud-solution), [RSA CIO interview](https://diginomica.com/cio-interview-ollie-holden-prepares-rsas-intact-future), [Intact UK chief executive interview](https://sollers.com/en/insights/ceo-voices-interview-with-ken-norgrove-ceo-of-intact-insurance-uki)
- [AXA and AI](https://computing.co.uk/feature/2026/how-axa-using-ai-rewrite-insurance-model)
- [Zurich investor day 2026](https://zurich.com/-/media-assets/project/zurich/dotcom/investor-relations/docs/events/investor-day-presentation-2026.pdf), [Beazley completion](https://zurich.com/media/news-releases/2026/2026-1002-01), [Beazley Guidewire award](https://guidewire.com/about/press-center/press-releases/20261028/guidewire-congratulates-2026-innovation-award-winners)
- [Ageas and esure announcement](https://ageas.co.uk/press-releases/2025/ageas-reaches-agreement-with-bain-capital-to-acquire-esure-and-establish-a-top-3-uk-personal-lines-platform) and [investor presentation](https://assets.ctfassets.net/o6mf177wvfka/3UJBJU6hGyusIwZOWgKRq1/057e57bd5e4dbf2d8cf9a60ca41c5bb1/2025.04_esure_-_Investor_presentation_2.pdf)
- [NFU Mutual move to Guidewire Cloud](https://guidewire.com/about/press-center/press-releases/20260127/nfu-mutual-to-further-improve-customer-service-by-moving-to-guidewire-cloud-platform)
- [LV= technology officer](https://lv.com/about-us/press/lv-appoints-chief-transformation-and-technology-officer) and [2021 investment need](https://bbc.co.uk/news/business-59371978)
- [L&G and Microsoft](https://group.legalandgeneral.com/asset/49331d/globalassets/group/newsroom/press-releases/pdfs/2025/10/l-g-announces-collaboration-with-microsoft-to-drive-customer-focused-ai-transformation.pdf), [L&G on Azure](https://ibm.com/case-studies/legal-and-general), [L&G on AWS](https://aws.amazon.com/solutions/case-studies/legal-general)
- [Standard Life annual report 2025](https://library.standardlife.co.uk/annual-report-and-accounts-2025-spread.pdf) and [half year 2025](https://standardlifeplc.com/news-and-views/press-releases/article-page/2025-half-year-results)
- [M&G interim 2024](https://group.mandg.com/~/media/Files/M/mandg-corp/corp/documents/investors/results-and-announcements/financial-results-reports-and-presentations-archive/2024/mgplc-interim-report-hy24.pdf)
- [Royal London results 2024](https://royallondon.com/siteassets/site-docs/about-us/rl-2024-rns-results-announcement.pdf)
- [Hiscox report 2025](https://hiscoxgroup.com/sites/group/files/documents/2026-03/CHAPTER%201_Writing%20our%20next%20chapter.pdf) and [Hiscox CIO interview](https://insurancebusinessmag.com/uk/news/technology/hiscox-cio-why-digital-transformation-is-now-a-neverending-product-565893.aspx)
- [Bank of England and FCA AI survey 2026](https://bankofengland.co.uk/report/2026/artificial-intelligence-in-uk-financial-services-2026)
