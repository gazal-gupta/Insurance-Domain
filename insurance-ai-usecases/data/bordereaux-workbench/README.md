# `data/bordereaux-workbench` — UC5 reference data

Spec: [`docs/UC5-bordereaux-spec.md`](../../docs/UC5-bordereaux-spec.md).
**Phase 1 — folder claimed. Contents arrive in Phase 3.**

Planned layout:

```
data/bordereaux-workbench/
  crs/
    fields-v5.2.json         CRS v5.2 core field dictionary (real, public standard)
    classes.json             class-of-business codes and their mandatory field sets
  screening/
    uk-sanctions-list.csv    UK Sanctions List (real, public download; fetched, never committed)
    uk-sanctions-list.fetch.json  where the copy came from and when (the freshness and source-of-record tests)
    ipt-rates.json           insurance premium tax rates by territory (real, public)
  binders/<programme>/
    binder-schedule.pdf      SYNTHETIC specimen schedule in MRC style
    terms-expected.json      the terms Agent 1 should extract, for the gold set
  demo/<programme>/
    *.xlsx                   SYNTHETIC bordereaux, including one clean file
```

## What is real and what is authored

The CRS field dictionary, the UK Sanctions List and the IPT rates are **real public
reference data** — that is what makes the deterministic agents worth anything.

Everything under `binders/` and `demo/` is **synthetic**. No client binder wording goes in
this repo. Specimen schedules are written from scratch in MRC style.

Anything authored that is later *counted* — gold cases, expected findings, seeded coverholder
history — carries `source: "seed"` so a metric computed from it can never read as
measurement. Per the method: the failure is not that test data exists, it is that a precision
figure derived from it looks exactly as authoritative as a real one.

## The clean file matters as much as the defective ones

The demo set must include a bordereau with **no defects at all**, and the gold test asserts
that it produces zero findings. Without a false-positive control, a validator that flags
everything scores perfectly on recall and is useless.
