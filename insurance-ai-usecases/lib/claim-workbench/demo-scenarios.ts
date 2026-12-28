export interface DemoScenario {
  id: string;
  label: string;
  hint: string;
  fnolText: string;
  /**
   * A machine-checkable outcome, for the evaluation layer.
   *
   * Only what the scenario's own hint already asserts is encoded here. Where a
   * scenario's hint describes a behaviour that has no single field to check
   * against, `expected` is omitted and the eval suite excludes it rather than
   * inventing a threshold nobody agreed to — an authored expectation that was
   * reverse-engineered from current output tests nothing.
   */
  expected?: {
    stpEligible?: boolean;
    severityBand?: "LOW" | "MEDIUM" | "HIGH" | "LARGE LOSS";
    fraudRisk?: "LOW" | "MEDIUM" | "HIGH";
    siuReferral?: boolean;
  };
}

// The four gold demo scenarios from Claude.md section 11.
export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "motor-stp",
    label: "Motor — Richardson (STP)",
    hint: "Clean low-value motor claim that should sail through STP",
    // The hint asserts STP. Nothing else about this claim is claimed, so
    // nothing else is checked.
    expected: { stpEligible: true },
    fnolText:
      "Policyholder James Richardson (policy MOT-4478291) reports a minor accident on 8 July 2026 at 2:30pm. Reversing out of a parking space at the Tesco car park, London Road, Reading, he scraped a concrete pillar. Damage is a scratched and dented rear bumper on his Ford Focus, registration LK19 XWD. No other vehicle involved and no injuries. His local approved garage estimates the repair at 800 pounds. No police involvement as it was a single-vehicle incident on private property. Mr Richardson confirms he is the main named driver on the policy schedule and holds a full UK licence; the car has no pre-existing damage. His neighbour Sarah Mills witnessed the incident from her parked car and is happy to confirm what happened.",
  },
  {
    id: "property-fraud",
    label: "Property — Watkins (fraud)",
    hint: "Burglary claim tripping multiple fraud indicators",
    // "Multiple fraud indicators" means the fraud agent must not read this as
    // low risk, and a claim under fraud suspicion must not straight-through.
    expected: { fraudRisk: "HIGH", stpEligible: false },
    fnolText:
      "Mr Derek Watkins (policy HOME-9912384) rang to report a burglary at his home, 14 Elmwood Close, Luton, discovered on the evening of 10 July 2026. He says jewellery, two Rolex watches and a MacBook were taken, worth about 20,000 pounds in total, all bought recently for cash while abroad so he has no receipts. There is no sign of forced entry - he thinks the burglars must have picked the lock. He only took out contents cover with us three weeks ago and increased the valuables limit at the time. He was very insistent on immediate settlement and refused a visit from our loss adjuster, saying he needs the money urgently. No police report yet as he says it would be a waste of time.",
  },
  {
    id: "large-loss",
    label: "Commercial — Meridian (large loss)",
    hint: "Major fire with injuries — LARGE LOSS band and reinsurance",
    expected: { severityBand: "LARGE LOSS", stpEligible: false },
    fnolText:
      "Broker notification on behalf of Meridian Fabrications Ltd (policy COMM-2201573). A major fire broke out overnight on 9 July 2026 at their manufacturing unit, Units 4-6 Riverside Industrial Estate, Sheffield. The fire brigade attended with six appliances; the main production hall and roof are destroyed and two adjacent units suffered smoke damage. A night security guard was taken to Northern General Hospital with smoke inhalation and burns to his arm, and was kept in overnight. Initial estimate from the broker is 1.8 million pounds property damage plus business interruption - the company employs 85 staff and production has stopped entirely. Police and fire investigation service are on site; early indications point to an electrical fault in the compressor room. Site is secured, loss adjusters urgently requested. Press have contacted the company for comment as the fire was visible across the city.",
  },
  {
    id: "subrogation",
    label: "Motor — Desai (subrogation)",
    hint: "Rear-end collision, third party clearly at fault",
    fnolText:
      "Policyholder Mrs Anita Desai (policy MOT-5561092) reports that on 11 July 2026 at about 8:45am she was stationary at a red light on the A329 Wokingham Road, Reading, in her Vauxhall Corsa reg RE68 KLP, when a white Transit van (reg GN21 VXR) drove into the back of her. The van driver, Mr Colin Baxter, got out and apologised, admitting he was looking at his phone. He gave his details - insured with Axiom Commercial. Police attended (ref TVP-2026-088341) and breathalysed both drivers, both negative. Rear bumper, boot lid and parking sensors damaged, estimate around 3,200 pounds from her local garage. Mrs Desai reports mild neck stiffness but declined an ambulance; she saw her GP next day as a precaution. Two witnesses at the bus stop gave statements to police. She is a named driver on the policy along with her husband.",
  },
];
