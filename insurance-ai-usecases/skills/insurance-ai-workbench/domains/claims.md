# Claims — FNOL triage to settlement

Reference builds: UC1 triage and disposition (`lib/claim-workbench/agents/`, route `/`), and the commercial
property Notification-to-Settlement workbench (`lib/claim-workbench/nts/`, routes under
`/notification-to-settlement`). NTS is the more complete pattern; start there.

A claim is the moment an underwriting assumption is tested. So the claims workbench does not keep its own copy
of the policy: it opens the underwriting file the policy was bound from, through the underwriting parsers, and
measures the claim against it.

## The flow

Email / pack intake → facts from labelled fields → open the underwriting file → **validation ∥ coverage ∥
quantum ∥ underwriting trigger points** → controls → fraud indicators ∥ market split ∥ reserve benchmark →
triage → one drafting step → dossier → **human gates**.

## The split

| Code | Model |
|---|---|
| Classify documents by headings and labelled fields; read the estimate's lines and its declared total | Read prose for a required fact only when no labelled field supplies it |
| Validation: same policy/date/location in every document, estimate reconciles, duplicate and unallocated lines | Draft the coverage *questions*, issues with verbatim quotes, recovery view, file note |
| Coverage: period, insured location (the SOV row), peril, exclusions, notification, each bound term | Summarise policy clauses that code retrieved |
| Quantum: each head against the declared value at that location, sub-limits, average, deductible, a recommended reserve and a ceiling | |
| Trigger points, fraud indicators, sanctions, authority, reinsurance, handling clock, triage | |
| Every gate decision rule | |

## Patterns that belong to this domain

- **Underwriting trigger points.** Each asks one question where the claim tests what underwriting relied on —
  location on the schedule, loss from an outstanding survey recommendation, protection credited vs how it
  behaved, declared value vs value at risk, repeat loss against the loss run, a declared control the documents
  do not bear out. Each names the appetite rule, carries evidence from **both** files, and routes to claims
  technical, the underwriter, or both.
- **A breached term is a question, never a decline.** Under English law report two things separately: was the
  term complied with, and is it connected with this loss (Insurance Act 2015 s.11 indicator). Fair
  presentation (s.3, Schedule 1) for a representation the documents do not bear out. Indicators, not findings.
- **Terms carry scope.** A condition about one location returns *not applicable* for a loss elsewhere.
- **Two reserves**: what the documents support, and the ceiling if every query resolves for the insured. The gap
  is the amount in question, shown as a number. Show the arithmetic line by line.
- **Gates** (see SKILL.md): coverage decision with computed override; reserve proposed by one person and
  approved by another with authority for the amount; payment gated on confirmed cover, approved reserve, payee
  sanctions screen, interim cap, and every side gate; recovery decision; feedback to underwriting; closure only
  when nothing is open. Repudiation needs two people. The system never moves money.
- **Settlement figures are internal.** Customer and broker letters never carry a reserve or a coverage view —
  enforce by not passing the data, not only by a prompt.
- **Living case**: versioned dossiers, a diff when a document arrives, decisions survive, an approved reserve the
  new evidence no longer supports is flagged, not changed.
- **Email intake**: provider-agnostic webhook with a shared token; policy reference found in subject, body or
  attachment and checked against binding records; the deterministic pipeline pre-runs on receipt; no case
  until a person opens it; acknowledgement drafted against the clock, never sent.
- **UK handling regime**: ICOBS 8.1.1R (prompt and fair handling), Insurance Act 2015 s.13A (payment within a
  reasonable time), OFSI sanctions. Service-standard day counts are the carrier's configuration, not the law —
  say so on the check.
- **Recipient-scoped instruction packs** for counsel, forensic engineer and loss adjuster.
- **Loop back**: released trigger findings are filed against the underwriting submission with the loss as the
  next loss-run line.

## London market specifics

Subscription lines (each insurer several, not joint); followers' agreement recorded above a threshold before a
payment binds them; outward reinsurance recovery on the insurer's own share with loss advice drafted; claims
co-operation clauses; a claims-bordereau row built from the approved reserve and confirmed payments, not the
recommendation.

## Sample data

Synthetic packs whose defects are the demo: a duplicated estimate line, an unallocated line, under-declared
contents against the value at risk, a term due eight days before the loss and not met, an origin matching an
outstanding survey recommendation, a repeat loss, a certificate held back to arrive later. Plus a cleaner claim
at another location so the "not applicable" and repeat-loss paths are exercised.

## Traps seen here

A notification that *mentions* the adjuster's report classified as the report; a model call that hangs with no
timeout; future-dated samples making ageing negative; a quote with no named document labelled "found
elsewhere"; an engineer's chronology leaking the coverage term's due date.
