#!/usr/bin/env python3
"""Render problem-statements.csv into problem-statements.md (the CXO problem-statement matrix).

    python3 build-problems.py            # rewrite problem-statements.md
    python3 build-problems.py --check    # exit 1 if the page is stale, or the CSV breaks a rule

problem-statements.csv is the source of truth; the page is entirely generated.
This is the guide's mastery test: each statement is a CXO's words, answered with
the diagnostic path, a pattern, a boundary, evidence, a KPI, controls and three
ranked options -- from the guide alone. The 'answered' column is the result of
the adversarial pass: 'yes' means the guide held everything the answer needed;
'partial' means an external fact or a whole section is missing, and the
'residual' column says which. The residual list is the guide's next gap table.

Rules the CSV must obey:
  - ids are unique; lever, rung and the yes/no, yes/partial columns come from fixed vocabularies;
  - every pattern_chain names a catalogue pattern (same list as the atlas);
  - taught_in points only at sections that exist;
  - evidence names only cases the guide actually holds (or 'none' / a UC);
  - 'answered = partial' must say what is missing -- a gap is never silent.
"""
import csv
import glob
import importlib.util
import os
import re
import sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
CSV = os.path.join(HERE, "problem-statements.csv")
OUT = os.path.join(HERE, "problem-statements.md")
spec = importlib.util.spec_from_file_location("atlas", os.path.join(HERE, "build-atlas.py"))
atlas = importlib.util.module_from_spec(spec)
spec.loader.exec_module(atlas)
PATTERNS, LEVERS = atlas.PATTERNS, atlas.LEVERS
UW = ["AIG", "Travelers", "Hiscox", "Aviva", "Zurich"]
CL = ["Allianz Nemo", "ICICI Lombard", "Tokio Marine UAE", "Ping An", "IAG"]
EVIDENCE = UW + CL + ["Vendors", "UC1", "UC2", "UC3", "UC4", "UC5", "none"]
LINES = ["Cross-line", "Personal lines", "Commercial", "Specialty", "Life", "Health", "Reinsurance"]
S49 = "./49-what-insurers-have-actually-deployed.md"


def load():
    with open(CSV, encoding="utf-8", newline="") as fh:
        return list(csv.DictReader(fh))


def validate(rows):
    sec, errs, seen = atlas.sections(), [], set()
    for r in rows:
        i = r["id"]
        if i in seen:
            errs.append(f"{i}: duplicate id")
        seen.add(i)
        if r["lever"] not in LEVERS:
            errs.append(f"{i}: lever {r['lever']!r}")
        if r["line"] not in LINES:
            errs.append(f"{i}: line {r['line']!r}")
        if not r["rung_max"].isdigit() or not 1 <= int(r["rung_max"]) <= 6:
            errs.append(f"{i}: rung_max {r['rung_max']!r}")
        if r["piloted"] not in ("yes", "no"):
            errs.append(f"{i}: piloted {r['piloted']!r}")
        if r["answered"] not in ("yes", "partial"):
            errs.append(f"{i}: answered {r['answered']!r}")
        if r["answered"] == "partial" and not r["residual"].strip():
            errs.append(f"{i}: answered=partial with no residual -- a gap must be named")
        if r["answered"] == "yes" and r["residual"].strip():
            errs.append(f"{i}: answered=yes but a residual is recorded")
        if not any(re.search(r"\b" + re.escape(p), r["pattern_chain"]) for p in PATTERNS):
            errs.append(f"{i}: pattern_chain names no catalogue pattern: {r['pattern_chain']!r}")
        for e in r["evidence"].split(";"):
            if e.strip() not in EVIDENCE:
                errs.append(f"{i}: evidence {e!r} is not a case the guide holds")
        for n in filter(None, r["taught_in"].split(";")):
            if n not in sec:
                errs.append(f"{i}: taught_in section {n} does not exist")
        for k, v in r.items():
            if "|" in v:
                errs.append(f"{i}: '|' in {k}")
        for k in ("statement", "diagnostic", "boundary", "kpi", "controls", "opt1", "opt2", "opt3"):
            if not r[k].strip():
                errs.append(f"{i}: {k} is empty")
        if "(Strongest)" not in r["opt1"]:
            errs.append(f"{i}: opt1 must be marked (Strongest)")
    return errs


def ev_links(ev):
    out = []
    for e in (x.strip() for x in ev.split(";")):
        if e in UW:
            out.append(f"[{e}]({S49}#493-underwriting-in-production)")
        elif e in CL:
            out.append(f"[{e}]({S49}#494-claims-in-production)")
        elif e == "Vendors":
            out.append(f"[vendor cases]({S49}#496-vendor-solutions-in-production--and-how-to-read-their-numbers)")
        elif e.startswith("UC"):
            out.append(f"{e} (this repository)")
        else:
            out.append("*no insurer case*")
    return " · ".join(out)


def card(r):
    t = atlas.links(r["taught_in"])
    res = "**Answered from the guide alone: yes.**" if r["answered"] == "yes" else f"**Answered from the guide alone: partly.** *What is missing:* {r['residual']}"
    return f"""### {r['id']} · {r['role']} · {r['line']}

> *“{r['statement']}”*

| | |
|---|---|
| **First moves** (the diagnostic card) | {r['diagnostic']} |
| **Pattern chain · highest rung** | {r['pattern_chain']} · rung {r['rung_max']} |
| **The boundary** | {r['boundary']} |
| **Evidence** | {ev_links(r['evidence'])} |
| **KPI · lever** | {r['kpi']} · {r['lever']} |
| **Controls** | {r['controls']} |
| **Regulatory** | {r['regulatory']} |

| Rank | Answer |
|:-:|---|
| **1** | {r['opt1']} |
| **2** | {r['opt2']} |
| **3** | {r['opt3']} |

**Taught in:** {t}. {res}
"""


def render(rows):
    n = len(rows)
    pil = [r for r in rows if r["piloted"] == "yes"]
    part = [r for r in rows if r["answered"] == "partial"]
    pil_part = [r for r in pil if r["answered"] == "partial"]
    roles = sorted({r["role"] for r in rows})
    cnt = Counter(r["line"] for r in rows)
    lever = Counter(r["lever"] for r in rows)
    pat = Counter()
    for r in rows:
        for p in PATTERNS:
            if re.search(r"\b" + re.escape(p), r["pattern_chain"]):
                pat[p] += 1
    out = []
    out.append("""# The Problem-Statement Matrix — Forty-Two Things a CXO Will Actually Say

**The mastery test · Companion to [§46](./46-choosing-the-pattern.md) and the [curriculum](./curriculum.md) · Generated from `problem-statements.csv` — do not edit this page**

> **The test of this guide is not whether you can explain a section. It is whether you can hear a CXO say one sentence and answer it.** Each statement below is in a CXO's words; each is answered with the first moves of the diagnostic card, a pattern, the highest rung, the boundary, evidence, a KPI, the controls, the regulatory flag and **three ranked options** — using the guide alone.""")
    out.append(f"""
> **Run it:** pick a statement at random, give yourself fifteen minutes, answer it aloud, then read the card. The first twelve (**PS01–PS12**) are the *piloted* set: they were answered from the guide alone, and each place the guide ran out is recorded below.

---

## The result of the adversarial pass

**{len(pil)} piloted statements. {len(pil)} of {len(pil)} were answered** — with a pattern, a boundary, evidence, controls and three ranked options — **but {len(pil_part)} of {len(pil)} needed something the guide does not hold.** That is the finding that matters: the guide answers the *method* every time, and runs out on *external facts and whole domains* (a benchmark, a reserving case, a fraud section, a retention deployment).

| ID | Role | Statement | Answered | What the guide did not hold |
|---|---|---|---|---|""")
    for r in pil:
        out.append(f"| {r['id']} | {r['role']} | {r['statement']} | {'yes' if r['answered']=='yes' else '**partly**'} | {r['residual'] or '—'} |")
    out.append(f"""
**Across all {n} statements:** {n - len(part)} answered fully from the guide, {len(part)} partly. The residual column is the guide's **next gap table**: every entry names why a section, a case or a benchmark might be added. **None is added speculatively:** the guide's rule is that a gap is measured with a grep before it becomes a section.

**What the residuals have in common:**

""")
    out.append("- **Most are missing real-world evidence** — the guide has the method and no verified insurer case (retention, reserving, bodily injury, SME, life claims, an AI-native product). This is §49 finding 7 seen from the other side: speed is reported, money paid is not.")
    out.append("- **Some are missing a domain section** — fraud (no dedicated section), reinsurance and accumulation (no section), actuarial practice (taught as model families only). Each is a candidate; none is added until a grep measures the gap.")
    out.append("- **One is a legal-currency problem** — the guide records positions on liability and cover wording, gives no legal advice, and ages quickly.\n")
    out.append("---\n")
    out.append(f"## The matrix, read across\n\n**{n} statements · {len(roles)} roles · {len(cnt)} lines of business.** Levers: " + " · ".join(f"{k} {lever[k]}" for k in LEVERS) + ". Patterns most often reached for: " + " · ".join(f"{p} ({c})" for p, c in pat.most_common(8)) + ".\n")
    out.append("| ID | Role | Line | The statement | First pattern | Rung | Taught in | Piloted | Full answer |")
    out.append("|---|---|---|---|---|:-:|---|:-:|:-:|")
    for r in rows:
        first = r["pattern_chain"].split(">")[0].strip()
        out.append(f"| [{r['id']}](#{r['id'].lower()}--{re.sub(r'[^a-z0-9 -]', '', r['role'].lower()).replace(' ', '-')}--{re.sub(r'[^a-z0-9 -]', '', r['line'].lower()).replace(' ', '-')}) | {r['role']} | {r['line']} | {r['statement']} | {first} | {r['rung_max']} | {atlas.links(r['taught_in'])} | {'●' if r['piloted']=='yes' else ''} | {'✔' if r['answered']=='yes' else '◐'} |")
    out.append("\n*● = in the piloted set. ✔ = answered fully from the guide. ◐ = answered, with a named residual.*\n")
    out.append("---\n\n## The twelve piloted statements, answered\n")
    for r in pil:
        out.append(card(r))
    out.append("---\n\n## The further thirty\n")
    for r in rows:
        if r["piloted"] == "no":
            out.append(card(r))
    out.append("""---

## How to extend this page

1. **Add a row to `problem-statements.csv`** — the statement in the CXO's own words first.
2. **Answer it from the guide alone before you look anything up.** If you had to leave the guide, set `answered` to `partial` and write the residual. That is the point of the exercise.
3. Run `python3 build-problems.py`, then `python3 check-guide.py`. The checker refuses an evidence name the guide does not hold, a section that does not exist, a `partial` with no residual, and a first option not marked *Strongest*.

**What this page is not:** it is not a library of answers to recite. Every card is a worked example of the *shape* of an answer; a client's statement will differ in the one detail that changes the pattern. The cards are graded **D** — constructed positions, offered to be argued with.

**← [Guide home](./README.md)**
""")
    return "\n".join(out)


def main():
    rows = load()
    errs = validate(rows)
    if errs:
        print("\n".join(errs))
        sys.exit(1)
    new = render(rows)
    if "--check" in sys.argv:
        old = open(OUT, encoding="utf-8").read() if os.path.exists(OUT) else ""
        if old != new:
            print("problem-statements.md is out of date with problem-statements.csv: run python3 build-problems.py")
            sys.exit(1)
        return
    open(OUT, "w", encoding="utf-8").write(new)
    print(f"wrote problem-statements.md ({len(rows)} statements)")


if __name__ == "__main__":
    main()
