# Fraud detection — scoring, entity links, SIU

Reference builds: UC3, `lib/fraud-workbench/` (5-agent pipeline, `FraudLineConfig`), and the claim-level fraud
indicators in `lib/claim-workbench/nts/fraud.ts`.

Two different tools for two audiences. The **SIU pipeline** scores a claim against fraud dimensions and links it
to other claims through shared entities — it needs a model and a database. **Claim-level indicators** inside a
claims dossier need neither: they are facts about the claim's own documents, and their only job is to decide
whether a person must record an SIU decision before payment.

## The split

| Code | Model |
|---|---|
| Entity linking across claims (exact normalised names, phones, addresses, bank details — no fuzzy) | Extract parties, vehicles, timeline from the narrative |
| Scenario / archetype matching against the line's library | Score six qualitative fraud dimensions with reasons |
| Risk band from the score; referral threshold | Draft the SIU case file (only at MEDIUM and above) |
| Claim-level indicators: duplicate lines, early loss, open prior loss of the same cause at the same place, loss just after a lapsed deadline, payment pressure, under-declared values, conflicting accounts, no independent record | |

A model can never invent a fraud-ring connection or a scenario match — both are code.

## Patterns that belong to this domain

- **An indicator is a reason to look, never a finding.** Say on screen that most claims showing several are
  honest, that the score is not a probability, and what the score changes (one gate) and does not change.
- **Score = weight present / weight assessed.** Indicators that could not be assessed leave the denominator
  rather than counting as clear.
- **The SIU gate**: at or above threshold, payment is held until a person records referred-and-cleared, or not
  referred with a reason. The person who referred cannot clear. Deciding not to refer above threshold needs
  seniority and is logged as an override.
- **Hand-off narrative**: build the text an investigator takes into the SIU pipeline from the indicators present,
  rather than coupling the claims dossier to the SIU pipeline's database.
- **Bias testing and a gold set** with authored, labelled cases; seeded rows marked in the schema and excluded
  from every statistic. Backtests report on real decisions only.
- **Prefix every table** (`fraud_*`) to avoid colliding with other use cases' `audit_log` and `chat_messages`.
- **Config per line** (motor, property, liability): entity types, dimension weights, archetypes, gold cases,
  demo scenarios.

## Traps

Entity matching is the over-broad-matching bug class at its most expensive — a fuzzy match is an accusation.
Keep it exact, and record any widening on the finding so a reviewer can see why a link was drawn.
