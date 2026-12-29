# Section 39 — Emerging Technology Convergence & the Sustainability Line

**The horizon layer · Thirty-ninth in the [build order](./README.md#build-order) · What arrives with AI, and what arrives because of it**

> **AI does not arrive alone.** It arrives alongside telematics, satellite imagery, wearables and parametric triggers — and the combinations are where new insurance products actually come from. It also arrives with a cost line nobody put in the business case, and a set of risks it creates rather than solves.
>
> **The T-shape stopping condition:** deep enough to **say which convergences are real, which are marketing, and what each does to a product's economics and risk.** Too deep when you are evaluating sensor hardware or writing a consensus protocol.

**The measured gap this closes.** Against the thirty-eight sections before it:

| Term | Files, before this section |
|---|---:|
| `blockchain` · `wearable` · `ESG` · `green AI` · `carbon` | **0** |
| `parametric` · `geospatial` · `satellite` | 1 each |
| `digital twin` · `deepfake` · `IoT` | 2, 2, 1 |

[Section 08](./08-frontier-future-agenda.md) covers the AI frontier. **Nothing covers what AI converges *with*** — and in insurance that convergence is where the genuinely new products are, because insurance is the business of pricing information about the physical world.

---

## Visual overview — convergence, and the two directions it runs

```mermaid
flowchart TB
    subgraph IN["<b>NEW DATA REACHES INSURANCE</b> — the risk becomes observable"]
        direction LR
        T["Telematics<br/>· driving<br/>· fleet"] --- G["Geospatial<br/>· satellite<br/>· aerial"] --- W["Wearables<br/>· health<br/>· workplace"] --- S["Sensors<br/>· property<br/>· marine"]
    end

    IN --> AI["<b>AI MAKES IT USABLE</b><br/>the data was always there;<br/>reading it at scale was not"]

    AI --> OUT1["<b>NEW PRODUCTS</b><br/>parametric · usage-based ·<br/>prevention-led"]
    AI --> OUT2["<b>NEW RISKS TO UNDERWRITE</b><br/>deepfake fraud ·<br/>synthetic identity ·<br/>model liability"]
    AI --> OUT3["<b>NEW COSTS TO CARRY</b><br/>inference energy ·<br/>an ESG line"]

    style IN fill:#1e3a5f,color:#fff
    style AI fill:#14532d,color:#fff,stroke-width:2px
    style OUT2 fill:#78350f,color:#fff
    style OUT3 fill:#78350f,color:#fff
```

> **The organising idea, and the reason this section is not a technology list:** ***every one of these converges by making a previously unobservable risk observable.*** Insurance prices uncertainty. **A technology that removes uncertainty does not improve the product — it changes what the product is**, and sometimes removes the reason to buy it.

---

## 39.1 The convergences that are real

*Ranked by whether an insurer can act on them now, with the honest verdict on each.*

| # | Convergence | What AI adds | Insurance reality | Verdict |
|---|---|---|---|---|
| **1** | **Telematics** — motor, fleet | Behaviour scoring from raw signal; crash detection; FNOL triggered by the vehicle | **Established.** UBI is a mature product in several markets | ✅ **Real, and the maturity benchmark for everything below** |
| **2** | **Geospatial & satellite** — property, agriculture, cat | Automated peril scoring, change detection, post-event damage assessment at portfolio scale | **Real and accelerating.** Roof condition, flood proximity, wildfire fuel load | ✅ **Real.** The highest-value underexploited data in property |
| **3** | **Property & marine sensors** — IoT | Leak, fire, temperature, container condition — prevention rather than indemnity | Real, and **adoption-limited, not technology-limited** | ⚠️ **Real, blocked on incentives** — [§39.3](#393-prevention-and-the-business-model-problem-it-creates) |
| **4** | **Parametric triggers** | Index construction, basis-risk modelling, automated settlement | Real in cat, agriculture, travel delay, energy | ✅ **Real, and the natural home of the deterministic boundary** |
| **5** | **Wearables & health data** | Continuous risk signal, engagement, early intervention | Real in life and health, **and the most regulated** | ⚠️ Real, and consent and anti-discrimination law bind hardest here |
| **6** | **Digital twins** | Simulation of a modelled asset — building, fleet, plant | Genuine in large commercial property and energy; **marketing everywhere else** | ⚠️ **Narrow.** Ask what is actually being simulated |
| **7** | **Blockchain / DLT** | Nothing, mostly | See [§39.5](#395-blockchain--the-honest-position) | 🛑 **Largely not real for insurance AI.** Say so |
| **8** | **Quantum** | Nothing yet — **except the risk it creates**, which is real and datable | Post-quantum cryptography is a live operational-resilience item | ⚠️ **Not a capability. A risk with a timeline** |

---

## 39.2 Parametric — where the boundary is cleanest in the whole guide

**A parametric policy pays on a *trigger*, not on an assessed loss.** Rainfall below a threshold, wind speed above one, a flight delayed past a stated time, an earthquake above a magnitude at a location.

**Why it belongs in this guide rather than in a product catalogue:** it is the purest instance of the argument the guide has been making for thirty-eight sections.

| Activity | Who does it |
|---|---|
| Construct the index; model basis risk; price it | **AI and actuarial** — genuinely hard modelling |
| Detect the trigger | **A data feed** |
| **Decide the trigger fired** | ⚠️ **Deterministic code, against a named authoritative source** |
| Pay | **Code, automatically** |

> **The model may design the trigger. It may never determine that the trigger fired.** The moment a judgement enters trigger determination, the product stops being parametric and becomes an indemnity product with a fast-sounding name — and it loses the thing customers bought it for.

**Basis risk is the whole product problem**, and it is where AI genuinely helps. Basis risk is the gap between *the trigger paying* and *the customer actually suffering a loss*. Two failures, and they are not symmetric:

| Failure | Consequence |
|---|---|
| **Trigger fires, no loss** | The insurer pays for nothing. Priced-for, survivable |
| **Loss occurs, trigger does not fire** | ⚠️ **The customer had insurance and got nothing.** A complaint, a reputational event, and in a consumer context a [Consumer Duty](./19-regulatory-requirements-by-region.md) question about whether the product was ever fit for purpose |

**So the design rule is asymmetric:** *tune the index toward the first failure, and disclose the second one plainly.* AI's contribution is modelling the correlation between index and actual loss across a portfolio — which is a **regression and geospatial problem** ([§35](./35-model-families.md)), not a GenAI one.

### 39.2.1 Parametric in 2026 — and why you should never quote a market size without its definition

*Currency: 2 Oct 2026. Grade **C** — commercial market-research reports, which disagree.*

Market-size figures for parametric insurance vary enormously: one 2026 report puts the market at **$21–24 billion** with growth around **12–13% a year**; another headline forecasts **under $8 billion by 2031**. That is a spread of **more than threefold on definition alone** — what counts as parametric (retail micro-policies, index-based reinsurance, cat bonds, embedded covers). **A figure without its definition is not a figure.** What the sources do agree on: demand is rising with climate losses (Swiss Re Institute is reported to project insured catastrophe losses of roughly **$148bn in 2026, rising to $186bn by 2030**), trigger accuracy is improving with satellite, remote-sensing and IoT data, and **basis risk remains the leading barrier to adoption** — the gap between the trigger and the buyer's actual loss. That last point is [§39.2's](#392-parametric--where-the-boundary-is-cleanest-in-the-whole-guide) trade stated by the market itself: parametric moves the model risk from *deciding the claim* to *basis risk*, and the buyer notices.

---

## 39.3 Prevention, and the business-model problem it creates

Sensors and telematics enable a genuine shift: **from paying for losses to preventing them.** A leak detector that shuts off a water supply prevents an escape-of-water claim, which is one of the largest frequency perils in household.

**And this is where the second-order thinking of [Section 07](./07-second-order-effects.md) bites hardest**, because prevention has an uncomfortable arithmetic:

| | |
|---|---|
| A prevented claim | **Saves the indemnity** |
| A prevented claim | **Also removes the reason the customer values the policy** |
| Sustained prevention across a book | **Reduces the risk, therefore the premium, therefore the revenue** |

> **The finding, and it is not an argument against prevention:** ***a successful prevention programme shrinks the market it operates in.*** That is fine — it is a genuinely better outcome for everyone — but it means **the business case cannot be written as "we save the claims and keep the premium."** It has to be written as a competitive-position case: you shrink the loss cost faster than the market reprices, and you hold the customer for longer.

**Two structural consequences worth holding:**

- **Whoever owns the sensor owns the relationship.** If the device is the manufacturer's or the utility's, the insurer becomes a payment mechanism attached to someone else's customer — the [embedded insurance](./08-frontier-future-agenda.md#86-embedded-insurance-20-and-the-agent-economy) risk, arriving through hardware.
- **Prevention data is evidence, and it points both ways.** A sensor that shows the alert was sent and ignored is a coverage argument. **Decide before launch whether you will use it that way**, because deciding afterwards, on a claim, is how a prevention product becomes a mis-selling complaint.

---

## 39.4 The risks AI creates rather than solves

*Section 08 covers AI as a capability. This is AI as a peril — the part underwriters need and product managers usually skip.*

| Risk | What it is | What it breaks |
|---|---|---|
| **Deepfake evidence** | Synthetic images, audio and video submitted as claim support | **Photographic evidence stops being self-authenticating** — which is the assumption most claims processes rest on ([§33.5](./33-document-and-multimodal-ai.md#335-photographs-of-damage--a-different-problem-wearing-the-same-hat)) |
| **Synthetic identity** | Fabricated but coherent identities built from mixed real and false attributes | KYC and application fraud controls tuned for stolen identities, not invented ones |
| **Voice cloning** | Impersonation in a contact centre | **Voice biometrics as an authentication factor** ([§34](./34-conversational-voice-cx-ai.md)) |
| **Automated application fraud** | Fraud at machine scale and machine consistency | Rules tuned to human sloppiness |
| **Model liability as an insurable risk** | Your *customers* deploy AI and cause loss | A new exposure inside existing E&O, D&O, cyber and product liability wordings — **often unpriced and sometimes unintended** |

**Two defensive positions worth stating plainly:**

**Detection is not the durable answer.** Deepfake detection is an arms race with an attacker who iterates faster than your procurement cycle. **The durable controls are provenance and corroboration** — capture images through your own app with device attestation and metadata rather than accepting uploads; corroborate against telematics, third-party reports and repairer inspection; and treat an uncorroborated image as an *input*, never as proof.

**The last row is a strategist's item, not a technologist's.** *"What do our wordings say about loss caused by a customer's AI system?"* is a question with a real answer in your existing book, today, whether or not anyone has asked it. That is the [§07 second-order](./07-second-order-effects.md) question applied to your own portfolio — and it is a very good thing to raise in front of a Chief Underwriting Officer.

### 39.4.1 What the 2026 survey evidence says about synthetic claims evidence

*Currency: 2 Oct 2026. Grade **B–C** — a vendor-sponsored insurer survey (published May 2026) and Verisk research as reported. Treat the percentages as indicative of direction.*

- **99%** of surveyed insurers had already encountered AI-manipulated documents in claims handling, and **98%** said AI editing tools are driving more digital fraud.
- Only **32%** were highly confident they could detect deepfakes, and fewer than **43%** were confident verifying digital evidence at scale.
- Verisk research found that **people identify sophisticated AI-generated insurance images with only about 50% accuracy** — no better than a coin toss.
- The greatest exposure is **personal-property claims** — a single party, no witnesses, and so none of the natural friction that exposes inconsistency.

> **The 50% figure is the one to carry: a human looking at a photograph is not a control.** It is a ritual that *feels* like one. The reviewer's value shifts from "does this look real?" to "does this **agree with something independent?**" — which is exactly the *provenance and corroboration* position above, now with a number behind it.

**What it changes in the product.**

1. **Tier the corroboration requirement by evidence structure, not by suspicion.** A single-party, no-witness, photo-only claim needs independent corroboration in proportion to its value; a claim with a repairer's report and telematics needs less. This is [§33.4's](./33-document-and-multimodal-ai.md#334-confidence-and-the-gate-that-has-to-be-per-field) per-field gate applied to *evidence*.
2. **Capture, don't accept.** Guided in-app capture with device attestation and metadata beats an upload box ([§33.5.1](./33-document-and-multimodal-ai.md#3351-video--what-the-extra-dimension-actually-buys-and-what-it-costs)). It moves the control to where an attacker has the least room.
3. **A "likely synthetic" score is a referral, never a determination.** The boundary is the same as for damage assessment — and it matters more here, because a false positive accuses a genuine customer of fraud. A growing list of state laws now bars sole-AI adverse decisions ([§19.3](./19-regulatory-requirements-by-region.md#us--what-moved-in-2026)), and the Mills Review names **amplified fraud** as one of its four shifts ([§19.2](./19-regulatory-requirements-by-region.md#uk--what-moved-in-2026)).
4. **Measure the defence the way you measure the attack:** the share of high-value single-party claims that received independent corroboration, and the false-referral rate by customer segment.

---

## 39.5 Blockchain — the honest position

**In insurance AI, blockchain is almost always the wrong answer, and saying so is more useful than hedging.**

The test is one question: **do you have multiple parties who need a shared record and do not trust a common operator?** In most insurance workflows the answer is no — a shared database with a trusted administrator is cheaper, faster, easier to fix and easier to explain to a regulator.

| Claimed use | Honest assessment |
|---|---|
| Smart-contract parametric settlement | The **trigger source** is the hard part, and it is off-chain. The payment mechanism was never the constraint |
| Fraud data sharing between insurers | Real problem. Solved by an **industry bureau** in most markets, which already exists |
| Reinsurance and delegated-authority settlement | The genuine multi-party case — and progress has been slow for **commercial and standardisation reasons**, not technical ones |
| Provenance of AI training data | **Interesting and unproven.** Watch it; do not fund it |

> **The consulting value here is the refusal.** Being able to say *"the multi-party trust condition isn't met, so this is a database"* — and then naming the one case where it might be — is worth more than an enthusiastic answer, and it is the kind of thing that gets you asked back.

---

## 39.6 The sustainability line — two different questions

**These get conflated constantly, and they belong to different people.**

### 39.6.1 AI's own footprint — a cost line, not just an ethic

Inference consumes energy, and at scale it appears in three places an insurer actually tracks: **the cloud bill, the ESG disclosure, and increasingly the procurement questionnaire.**

**Three product decisions that move it, all of which also cut cost:**

| Decision | Effect |
|---|---|
| **Model right-sizing** | A smaller model on a routing task uses a fraction of the energy and money of a frontier model ([§35.6](./35-model-families.md#356-when-genai-is-the-wrong-tool--and-the-regulatory-reason)) |
| **Caching and retrieval scope** | Not re-sending a 60,000-token wording twelve times ([§28.5](./28-how-the-model-works.md#285-the-context-window--the-constraint-that-is-not-the-limit-printed-on-the-box)) |
| **Not using a model at all** | The deterministic fast path ([§27.2.1](./27-end-to-end-agentic-claims.md#2721-is-it-even-agent-shaped)) is the greenest option available |

> **The useful framing for a steering committee:** **every efficiency lever in this guide is also a carbon lever, and they were already justified on cost.** You do not need a separate sustainability programme to move this number — you need the [FinOps](./20-tooling-and-the-steps-that-run-it.md) discipline you should have had anyway. **Report it; do not build a second workstream for it.**

⚠️ **And be careful with figures.** Per-query energy estimates vary by orders of magnitude across published sources, and vendor-reported numbers are not comparable. **Report your own consumption from your own billing and region data; do not quote industry averages.**

### 39.6.2 AI for the underwriting of climate and ESG risk

**The larger opportunity, and it belongs to underwriting rather than to a sustainability function:**

| Application | What AI adds |
|---|---|
| **Physical climate risk in pricing** | Geospatial and catastrophe modelling at property level rather than postcode level |
| **Transition risk in commercial lines** | Reading disclosures, filings and supply-chain documents at portfolio scale — a [§33](./33-document-and-multimodal-ai.md) document problem |
| **Portfolio emissions attribution** | Insurance-associated emissions across an underwriting book — a data-lineage problem before it is a modelling one |
| **Greenwashing exposure** | An emerging D&O and securities-litigation driver, readable from disclosures |

> **The insurance-specific point that reframes the conversation:** **climate is not primarily an ESG-reporting problem for an insurer. It is a pricing and reserving problem** — and it arrives through [§35's](./35-model-families.md#355-time-series-and-the-regime-change-trap) regime-change trap, because a catastrophe model calibrated on twenty years of history is a statement that the climate did not change. **Say that in a sustainability meeting and the conversation improves immediately.**

---

## 39.7 The boundary applied to convergence

| Activity | Model may **propose** | Only code / a named human may **decide** |
|---|---|---|
| Telematics behaviour scoring | A score and its drivers | **The pricing impact, and its fairness review** ([§16.5](./16-reference-sections.md#165-fairness--bias-in-an-insurance-context--full-treatment)) |
| Geospatial peril assessment | A hazard rating with imagery | Whether it overrides an inspection |
| **Parametric trigger** | Design the index; model basis risk | ⚠️ **That the trigger fired — deterministic, against a named source** |
| Sensor alert | Raise it; propose an intervention | Whether ignoring it affects cover — **decided at launch, not at claim** |
| Deepfake suspicion | Flag an image as uncorroborated | **Repudiation. Never from a detector alone** |
| Climate risk | Model exposure | **The rate, the reserve, and the appetite** |

---

## 39.8 Metrics

| Metric | Why |
|---|---|
| **Basis-risk realisation** — losses with no trigger, per period | The parametric product's true quality measure |
| Sensor alert → intervention → prevented-loss rate | Whether prevention is actually preventing |
| **Data-supply concentration** — % of signal from one provider | A [fourth-party](./13-core-modernisation-platform-strategy.md#1352-the-supply-chain-you-cannot-see) exposure wearing a telemetry costume |
| Uncorroborated-image share on settled claims | Deepfake exposure, measurable today |
| **Inference energy per transaction** | From your own billing, per §39.6.1 |
| Portfolio exposure to customer-deployed AI | The unpriced accumulation in §39.4 |

---

## 39.9 Failure modes

| # | Failure | Cost |
|---|---|---|
| 1 | **Prevention business case written as "save claims, keep premium"** | It shrinks its own market and the case collapses in year 2 |
| 2 | **Trigger determination given judgement** | The product stops being parametric and nobody notices until a dispute |
| 3 | **Basis risk undisclosed** | A customer with insurance and no payout — the worst outcome in the section |
| 4 | **Sensor data used against a customer at claim, undecided at launch** | A prevention product becomes a mis-selling complaint |
| 5 | **Deepfake detection funded instead of provenance** | An arms race you lose on your procurement cycle |
| 6 | **Customer-AI liability unexamined in existing wordings** | Accumulation nobody priced |
| 7 | **Blockchain funded without the multi-party trust condition** | A slow, expensive database |
| 8 | **Industry-average energy figures quoted** | Numbers that vary by orders of magnitude, in a disclosure |
| 9 | **Cat model treated as stationary** | [§35.5](./35-model-families.md#355-time-series-and-the-regime-change-trap), with a balance sheet attached |
| 10 | **Device owned by the manufacturer** | You become a payment mechanism on someone else's customer |

---

## 39.10 Consulting lens

**Five questions that separate real convergence from a slide:**

1. *"What previously unobservable thing does this make observable, and what is that worth per policy?"*
2. *"For a parametric product — who determines the trigger fired, and from which named source?"*
3. *"If prevention works, what happens to the premium?"* — **the one nobody has answered.**
4. *"What do your wordings say about loss caused by your customer's AI?"*
5. *"Do you have multiple parties who need a shared record and distrust a common operator?"* — the blockchain test.

### Three ranked options — an insurer with a sensor-led prevention pilot and no business case that survives year two

| Rank | Option | Trade-off |
|---|---|---|
| **1** | **Rewrite the case as competitive position, not cost saving.** Loss cost falls faster than the market reprices; retention rises; the book improves relative to peers. **Model the premium erosion explicitly rather than hoping nobody asks** | **Strongest.** It is the only version that survives the second-order question, and stating the erosion is what makes the rest credible |
| **2** | **Reposition as a retention and engagement product**, with prevention as the mechanism and loss-cost improvement as a secondary benefit | Often the truer product. Harder to fund from a claims budget |
| **3** | ⚠️ **Keep it as a claims-cost initiative and cap the scope** — one peril, one segment, explicitly time-boxed | Honest containment. **Do not scale it without answering option 1's question** |

---

## 39.11 Defense drills

### Drill 1 — the Chief Underwriting Officer

> *"Everyone's selling us parametric. What's the catch?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Basis risk, and it is asymmetric."** Trigger-fires-no-loss is priced and survivable. **Loss-occurs-no-trigger is a customer who bought insurance and got nothing** — a complaint, and in a consumer line a Consumer Duty question about whether the product was ever fit for purpose. **So tune the index toward over-payment and disclose the gap in plain language** | **Strongest.** It names the real risk, quantifies the asymmetry, and gives a design rule rather than a warning |
| **2** | **Go to trigger governance.** Who determines the trigger fired, from which named source, and what happens when the source is disputed or restated? **If a human judges it, it is not parametric** | Excellent second question; more operational than strategic |
| **3** | **Point at where it genuinely wins** — speed, low handling cost, and coverage where indemnity assessment is impractical. **Then say where it does not**: anything where the loss is idiosyncratic | Balanced and useful; less memorable as an opener |

### Drill 2 — the Chief Risk Officer

> *"Our fraud team says claim photos can't be trusted any more. Is that true?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"Yes, and detection is the wrong response."** Photographic evidence has stopped being self-authenticating, and a detector is an arms race against someone who iterates faster than our procurement. **The durable controls are provenance and corroboration** — capture through our own app with device attestation, corroborate against telematics and inspection, and treat an uploaded image as an input rather than proof | **Strongest.** It confirms the concern, refuses the obvious answer, and replaces it with controls that do not decay |
| **2** | **Quantify it first.** What share of settled claims rest on an uncorroborated uploaded image? **That number is available today and it sizes the exposure before anyone spends** | Disciplined and evidence-first; slower |
| **3** | ⚠️ **Widen it.** The same technology reaches voice authentication in the contact centre and identity at application. **Photos are the visible half** | Important and can read as alarmism unless option 1 landed first |

### Drill 3 — the Sustainability Officer

> *"What is the carbon footprint of our AI programme?"*

| | Response | Trade-off |
|---|---|---|
| **1** | **"I can give you ours from our own billing and region data — and I would not quote an industry figure, because published per-query estimates vary by orders of magnitude."** Then the useful part: **every lever that reduces it is one we already justified on cost** — right-sizing the model, caching, and the deterministic path that uses no model at all | **Strongest.** It is honest about measurement, refuses a bad number, and shows the work is already funded |
| **2** | **Redirect to the larger number.** Our inference footprint is small against the **underwriting** footprint — the emissions associated with what we insure. **That is where AI's real sustainability contribution sits**, and it is an underwriting programme | The more valuable conversation; risks sounding like deflection if it leads |
| **3** | ⚠️ **Name the reporting risk.** Publishing a figure derived from vendor averages is a greenwashing exposure in a disclosure that carries D&O implications | Sharp and correct; use once, not as the opener |

---

## Exit checklist — Section 39

- [ ] I can rank the eight convergences and say which are real, narrow or marketing. **(L3)**
- [ ] I can explain why every convergence makes an unobservable risk observable — and why that changes the product. **(L4)**
- [ ] I can state the parametric boundary and why judgement destroys the product. **(L4)**
- [ ] I can explain asymmetric basis risk and the design rule that follows. **(L4)**
- [ ] I can state why a successful prevention programme shrinks its own market. **(L4 — the section's sharpest second-order point)**
- [ ] I can name the five AI-created risks and say why detection is not the durable control. **(L4)**
- [ ] I can apply the blockchain test and refuse cleanly. **(L3/L4)**
- [ ] I can separate AI's own footprint from AI for climate underwriting. **(L3)**
- [ ] I can explain why a catastrophe model is a stationarity assumption. **(L4)**

---

## 39.12 Source ledger

| # | Claim | Grade | Note |
|---|---|---|---|
| 1 | The eight convergences and their maturity ranking | **Position** — a constructed assessment | **No vendor or market report was read at source** (egress-blocked). Rankings are argued from mechanism and adoption logic, not measured |
| 2 | Telematics/UBI as an established product | **B** | Uncontested in several markets; penetration varies enormously and **no figure is quoted** |
| 3 | Basis risk is asymmetric, and the design rule that follows | **Position**, and structurally sound | The asymmetry follows from the customer outcome, not from data. **The Consumer Duty link is carried from [§19](./19-regulatory-requirements-by-region.md)'s grade-B ledger** |
| 4 | Prevention shrinks its own market | **Position** — the section's strongest argument and its least sourced | Arithmetically necessary if prevention works and pricing is competitive. **Offered as an argument to test, not a finding** |
| 5 | Blockchain fails the multi-party trust test in most insurance workflows | **Position**, argued | A deliberate, falsifiable stance. The reinsurance/delegated-authority exception is named honestly |
| 6 | Deepfake detection is an arms race; provenance is durable | **Position**, mechanically grounded | Consistent with [§16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment). **Rates and prevalence not measured** |
| 7 | Per-query inference energy estimates vary by orders of magnitude | **B**, and the reason the section quotes none | ⚠️ **This is itself the finding.** Do not resolve it by picking a number |
| 8 | Customer-deployed AI as an unpriced exposure in existing wordings | **Position** | A question to ask of a real book, not a claim about one |
| 9 | Catastrophe models embed a stationarity assumption | **B** | Carried from [§35.5](./35-model-families.md#355-time-series-and-the-regime-change-trap). Widely accepted; the magnitude is contested |
| +1 | Parametric market size $21–24bn (2026), ~12–13% CAGR, vs a forecast under $8bn by 2031 — a >3× spread on definition | **C** ⚠️ | Commercial market-research press releases (GlobeNewswire, Research & Markets). **Do not quote a size without its definition** |
| +2 | Swiss Re Institute projects insured cat losses ~$148bn (2026) → $186bn (2030) | **C** | Single summary; `swissre.com` not fetched |
| +3 | Basis risk and trigger mismatch remain the leading barrier to parametric adoption | **B** | Consistent across several 2026 reports |
| +4 | 99% of insurers encountered AI-manipulated documents; 98% say AI editing drives digital fraud; 32% confident detecting deepfakes; <43% confident verifying evidence at scale | **B–C** ⚠️ | SAS-published insurer survey press release, May 2026 — **vendor-sponsored** |
| +5 | Humans identify sophisticated AI-generated insurance images at ~50% accuracy | **B–C** | Verisk research as reported; **study not read** |
| +6 | "A human looking at a photograph is not a control"; the four product consequences | **D — argued position** | Follows from row +5 |

---

## 39.13 Further reading

| Where | What it adds |
|---|---|
| [Section 08](./08-frontier-future-agenda.md) | The AI frontier itself, and the 2030 position |
| [Section 07](./07-second-order-effects.md) | The second-order method §39.3 applies to prevention |
| [Section 35 §35.5](./35-model-families.md#355-time-series-and-the-regime-change-trap) | Regime change, which is the climate-modelling problem |
| [Section 33 §33.5](./33-document-and-multimodal-ai.md#335-photographs-of-damage--a-different-problem-wearing-the-same-hat) | Why photographic evidence was already fragile |
| [Section 16 §16.4](./16-reference-sections.md#164-ai-security--adversarial-robustness--full-treatment) | The adversarial treatment behind §39.4 |
| [Section 01 §1.7](./01-insurance-economics.md#17-lines-of-business--and-what-makes-a-line-ai-friendly) | Which lines these convergences actually touch |
| [Module 14 — Emerging Technology Convergence](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-14-emerging-tech-convergence.md) | The technology detail, at greater depth |
| [Module 37 — Sustainability, Green AI & ESG](https://github.com/gazal-gupta/AI_Product_Manager_Guide/blob/main/ai-genai-insurance-roadmap/module-37-sustainability-green-ai-esg.md) | The sustainability treatment in full |

---

*Nothing here is legal, actuarial or regulatory advice. Parametric product design, telematics pricing and the use of health data are regulated activities that differ by jurisdiction; confirm before designing around any of it.*

→ Next: **[Section 40 — Enterprise Deployment Constraints](./40-enterprise-deployment-constraints.md)**
← Back to **[Learning Guide home](./README.md)**
