#!/usr/bin/env python3
"""Render use-cases.csv into Section 52 (the use-case atlas).

    python3 build-atlas.py            # rewrite the generated blocks in 52-*.md
    python3 build-atlas.py --check    # exit 1 if the section is out of date, or the CSV breaks a rule

use-cases.csv is the source of truth. The section's prose is hand-written; the
two blocks between the [//]: # (atlas:start/end) and (atlas-summary:start/end)
markers are generated, so a row can be added, corrected or retired in one place
and the section, the counts and the checker follow.

Rules the CSV must obey (each one stops a specific failure):
  - ids are unique;
  - lever, complexity and maturity come from fixed vocabularies;
  - rung_max is 1-6 (the reversibility ladder of section 22.5);
  - every pattern_chain names at least one pattern from the section 46 catalogue;
  - taught_in points only at sections that exist;
  - a maturity other than 'not assessed' must cite evidence -- no row is called
    'proven' on the strength of a guess.
"""
import csv
import glob
import os
import re
import sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
CSV = os.path.join(HERE, "use-cases.csv")
LEVERS = ["Loss", "Expense", "Growth", "Control"]
COMPLEXITY = ["Low", "Medium", "High"]
MATURITY = ["scaled", "proven", "emerging", "not assessed"]
PATTERNS = ["Rules", "Workflow", "ML", "Time series", "Anomaly", "Graph", "Causal", "Optimisation", "Vision",
            "DocAI", "RAG", "GenAI", "Agent", "Recommender", "Identity resolution"]
AREA_ORDER = ["Distribution", "Product", "Policy servicing", "Finance", "Actuarial", "Reinsurance", "Fraud", "Life and health"]


def sections():
    out = {}
    for f in sorted(glob.glob(os.path.join(HERE, "[0-9][0-9]-*.md"))):
        out[os.path.basename(f)[:2]] = os.path.basename(f)
    return out


def load():
    with open(CSV, encoding="utf-8", newline="") as fh:
        return list(csv.DictReader(fh))


def validate(rows):
    sec, errs, seen = sections(), [], set()
    for r in rows:
        i = r["id"]
        if i in seen:
            errs.append(f"{i}: duplicate id")
        seen.add(i)
        if r["area"] not in AREA_ORDER:
            errs.append(f"{i}: unknown area {r['area']!r}")
        if r["lever"] not in LEVERS:
            errs.append(f"{i}: lever {r['lever']!r} not in {LEVERS}")
        if r["complexity"] not in COMPLEXITY:
            errs.append(f"{i}: complexity {r['complexity']!r}")
        if r["maturity"] not in MATURITY:
            errs.append(f"{i}: maturity {r['maturity']!r}")
        if r["maturity"] != "not assessed" and not r["evidence"].strip():
            errs.append(f"{i}: maturity {r['maturity']!r} with no evidence")
        if not r["rung_max"].isdigit() or not 1 <= int(r["rung_max"]) <= 6:
            errs.append(f"{i}: rung_max {r['rung_max']!r} not 1-6")
        if not any(re.search(r"\b" + re.escape(p), r["pattern_chain"]) for p in PATTERNS):
            errs.append(f"{i}: pattern_chain names no catalogue pattern: {r['pattern_chain']!r}")
        for n in filter(None, r["taught_in"].split(";")):
            if n not in sec:
                errs.append(f"{i}: taught_in section {n} does not exist")
        for k, v in r.items():
            if "|" in v:
                errs.append(f"{i}: '|' in {k}")
    return errs


def links(taught):
    sec = sections()
    return ", ".join(f"[§{n}](./{sec[n]})" for n in filter(None, taught.split(";")) if n in sec)


def render(rows):
    out = []
    for area in AREA_ORDER:
        rs = [r for r in rows if r["area"] == area]
        if not rs:
            continue
        out.append(f"### {area} — {len(rs)} rows\n")
        out.append("| ID | Problem → decision | Pattern chain | Stays deterministic | Rung | Lever | Main risk · regulatory flag | Cx | Maturity | Taught in |")
        out.append("|---|---|---|---|:-:|---|---|---|---|---|")
        for r in rs:
            mat = r["maturity"] if r["maturity"] == "not assessed" else f"**{r['maturity']}** — {r['evidence']}"
            out.append(f"| **{r['id']}** | {r['problem']} → *{r['decision'].lower()}* | {r['pattern_chain']} | {r['deterministic']} | {r['rung_max']} | {r['lever']} | {r['risk']} · {r['regulatory']} | {r['complexity'][0]} | {mat} | {links(r['taught_in'])} |")
        out.append("")
    return "\n".join(out).rstrip("\n")


def summary(rows):
    n = len(rows)
    lever = Counter(r["lever"] for r in rows)
    rung = Counter(int(r["rung_max"]) for r in rows)
    mat = Counter(r["maturity"] for r in rows)
    pat = Counter()
    for r in rows:
        for p in PATTERNS:
            if re.search(r"\b" + re.escape(p), r["pattern_chain"]):
                pat[p] += 1
    lines = [f"**{n} rows, read across.**\n",
             "| By KPI lever | Rows | | By highest rung the AI side takes | Rows |",
             "|---|---:|---|---|---:|"]
    lv, rg = LEVERS, [1, 2, 3, 4, 5, 6]
    for k in range(max(len(lv), len(rg))):
        a = f"{lv[k]} | {lever[lv[k]]}" if k < len(lv) else " | "
        b = f"Rung {rg[k]} | {rung[rg[k]]}" if k < len(rg) else " | "
        lines.append(f"| {a} | | {b} |")
    lines.append("")
    lines.append("**Patterns that appear, most frequent first:** " + " · ".join(f"{p} ({c})" for p, c in pat.most_common()) + ".")
    lines.append("")
    lines.append(f"**Maturity assessed on evidence for {n - mat['not assessed']} of {n} rows** ({mat['proven']} proven, {mat['emerging']} emerging, {mat['scaled']} scaled); the rest are marked *not assessed* and stay that way until a case in [§49](./49-what-insurers-have-actually-deployed.md) or a build in this repository supports a grade.")
    return "\n".join(lines)


def splice(text, name, block):
    # A blank line must separate the block from each marker: a marker line that
    # directly follows a table row is swallowed by the table.
    pat = re.compile(r"(\[//\]: # \(" + name + r":start\)\n)(.*?)(\n*\[//\]: # \(" + name + r":end\))", re.S)
    if not pat.search(text):
        raise SystemExit(f"markers for {name} not found")
    return pat.sub(lambda m: m.group(1) + "\n" + block + "\n\n" + m.group(3).lstrip("\n"), text, count=1)


def main():
    rows = load()
    errs = validate(rows)
    if errs:
        print("\n".join(errs))
        sys.exit(1)
    target = glob.glob(os.path.join(HERE, "52-*.md"))
    if not target:
        print("no Section 52 yet; CSV valid")
        return
    p = target[0]
    old = open(p, encoding="utf-8").read()
    new = splice(splice(old, "atlas", render(rows)), "atlas-summary", summary(rows))
    if "--check" in sys.argv:
        if new != old:
            print(f"{os.path.basename(p)} is out of date with use-cases.csv: run python3 build-atlas.py")
            sys.exit(1)
        print(f"atlas: {len(rows)} rows, section up to date")
    else:
        open(p, "w", encoding="utf-8").write(new)
        print(f"atlas: wrote {len(rows)} rows into {os.path.basename(p)}")


if __name__ == "__main__":
    main()
