#!/usr/bin/env python3
"""Strict consistency checker for the learning guide.

    python3 check-guide.py            # links, anchors, fences, mermaid, nav chain
    python3 check-guide.py --stats    # also print the canonical counts

Exit status is non-zero if any defect is found, so it can gate a commit or CI.

WHAT IT CHECKS
  1. Every relative link resolves to a file that exists.
  2. Every #anchor resolves to a heading in the target file, using GitHub's own
     slug rules (see slug()). Custom {#id} anchors are rejected: GitHub ignores
     them, so a link to one silently goes nowhere.
  3. Fenced code blocks are balanced (line-start fences only).
  4. No bare '&' inside a mermaid block -- it breaks rendering; use &amp;.
  5. The "→ Next:" footer chain runs 01 -> NN -> 01 without a break.
  6. CLAUDE.md's "Current state" line agrees with canonical_stats() in
     build-guide-html.py -- so the numbers quoted in prose cannot drift.
  7. use-cases.csv obeys the atlas rules and Section 52 is up to date with it
     (build-atlas.py --check).

This lived in a session scratchpad for most of the guide's life and was lost
twice when the environment reset. It is in the repo so that cannot happen again.
"""
import glob
import os
import re
import sys
import unicodedata
import urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.dirname(HERE)

# Files whose links and anchors are checked. Targets outside this set are only
# checked for existence (and for anchors, when they are markdown).
SCOPE = (
    sorted(glob.glob(os.path.join(HERE, "*.md")))
    + sorted(glob.glob(os.path.join(DOCS, "insurance-ai-product-strategy-program", "*.md")))
    + [os.path.join(DOCS, "insurance-ai-master-roadmap.md")]
)
SCOPE = [f for f in SCOPE if os.path.exists(f)]

FENCE = re.compile(r"^(`{3,}|~{3,})")
HEADING = re.compile(r"^(#{1,6})\s+(.*?)\s*#*\s*$")


# ── GitHub slugs ──────────────────────────────────────────────────────────────
def slug(text):
    """Mimic github-slugger: render the heading to text, lowercase, drop every
    character that is not a letter, mark, number, connector punctuation, hyphen
    or space, then turn each space into its own hyphen."""
    t = re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", text)      # links -> link text
    t = re.sub(r"<[^>]+>", "", t)                             # inline html
    t = t.replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")
    t = t.replace("`", "").replace("*", "")
    t = t.strip().lower()
    out = []
    for ch in t:
        cat = unicodedata.category(ch)
        if cat[0] in "LMN" or cat == "Pc" or ch in "- ":
            out.append("-" if ch == " " else ch)
    return "".join(out)


_cache = {}


def parse(path):
    """-> (lines, headings{slug}, link_sites[(lineno, target)], problems[])."""
    if path in _cache:
        return _cache[path]
    lines = open(path, encoding="utf-8").read().split("\n")
    slugs, seen, links, problems = set(), {}, [], []
    fence, fence_open = None, 0
    for i, line in enumerate(lines, 1):
        m = FENCE.match(line)
        if m:
            if fence is None:
                fence, fence_open = m.group(1)[0], i
            elif m.group(1)[0] == fence:
                fence = None
            continue
        if fence:
            continue
        h = HEADING.match(line)
        if h:
            raw = h.group(2)
            if re.search(r"\{#[^}]+\}", raw):
                problems.append((i, f"custom anchor {{#id}} in heading is ignored by GitHub: {raw[:60]}"))
            sl = slug(raw)
            n = seen.get(sl, 0)
            seen[sl] = n + 1
            slugs.add(sl if n == 0 else f"{sl}-{n}")
        # inline links, with balanced parentheses in the target
        pos = 0
        while True:
            j = line.find("](", pos)
            if j < 0:
                break
            k, depth = j + 2, 1
            while k < len(line) and depth:
                depth += (line[k] == "(") - (line[k] == ")")
                k += 1
            if depth == 0:
                links.append((i, line[j + 2:k - 1].strip()))
            pos = j + 2
    if fence:
        problems.append((fence_open, "code fence opened here is never closed"))
    _cache[path] = (lines, slugs, links, problems)
    return _cache[path]


def check_links():
    defects = []
    for f in SCOPE:
        rel = os.path.relpath(f, DOCS)
        _, _, links, problems = parse(f)
        for ln, msg in problems:
            defects.append(f"{rel}:{ln}: {msg}")
        for ln, target in links:
            target = target.split(" ")[0].strip("<>")
            if not target or re.match(r"^[a-z][a-z0-9+.-]*:", target, re.I):
                continue                                     # http:, mailto:, ...
            path_part, _, frag = target.partition("#")
            path_part = urllib.parse.unquote(path_part.split("?")[0])
            if "{#" in target:
                defects.append(f"{rel}:{ln}: link uses an unsupported {{#id}} anchor -> {target}")
                continue
            dest = f if not path_part else os.path.normpath(os.path.join(os.path.dirname(f), path_part))
            if not os.path.exists(dest):
                defects.append(f"{rel}:{ln}: missing file -> {target}")
                continue
            if frag and dest.endswith(".md"):
                if urllib.parse.unquote(frag).lower() not in parse(dest)[1]:
                    defects.append(f"{rel}:{ln}: missing anchor -> {target}")
    return defects


def check_mermaid():
    # The guide's own convention. The programme docs predate it and are a
    # separate document set, so they are not held to it here.
    defects = []
    for f in [x for x in SCOPE if os.path.dirname(x) == HERE]:
        inb = False
        for i, line in enumerate(open(f, encoding="utf-8"), 1):
            if line.startswith("```mermaid"):
                inb = True
            elif inb and line.startswith("```"):
                inb = False
            elif inb and re.search(r"&(?!amp;|lt;|gt;|quot;|nbsp;|#\d+;)", line):
                defects.append(f"{os.path.relpath(f, DOCS)}:{i}: bare '&' in mermaid (use &amp;)")
    return defects


def check_nav():
    secs = sorted(glob.glob(os.path.join(HERE, "[0-9][0-9]-*.md")))
    names = [os.path.basename(s) for s in secs]
    defects = []
    for idx, s in enumerate(secs):
        want = names[(idx + 1) % len(names)]
        nxt = [t for ln, t in parse(s)[2]
               if "→ Next:" in parse(s)[0][ln - 1]]
        if not nxt:
            defects.append(f"{names[idx]}: no '→ Next:' footer")
        elif os.path.basename(nxt[-1].split("#")[0]) != want:
            defects.append(f"{names[idx]}: Next points at {nxt[-1]}, expected {want}")
    return defects


def _generator():
    import importlib.util
    spec = importlib.util.spec_from_file_location("bgh", os.path.join(HERE, "build-guide-html.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def check_counts():
    """CLAUDE.md's 'Current state' line must match canonical_stats(). Words are
    rounded to the nearest 1,000 on that line, so allow half a thousand."""
    st = _generator().canonical_stats()
    path = os.path.join(HERE, "CLAUDE.md")
    m = re.search(r"\*\*Current state:\*\*(.*)", open(path, encoding="utf-8").read())
    if not m:
        return ["CLAUDE.md: no 'Current state:' line to check"]
    line, defects = m.group(1), []

    def num(pattern):
        x = re.search(pattern, line)
        return int(x.group(1).replace(",", "")) if x else None
    want = [("sections", r"(\d+) sections", st["sections"]),
            ("diagrams", r"(\d+) Mermaid diagrams", st["diagrams"]),
            ("drills", r"(\d+) defense drills", st["drills"]),
            ("checkpoints", r"(\d+) exit checkpoints", st["checkpoints"]),
            ("instruments", r"(\d+) indexed instruments", st["instruments"]),
            ("exercises", r"(\d+) graded exercises", st["exercises"])]
    for name, pat, expect in want:
        got = num(pat)
        if got != expect:
            defects.append(f"CLAUDE.md: Current state says {name}={got}, canonical_stats() says {expect}")
    w = num(r"~([\d,]+) words")
    if w is None or abs(w - st["words"]) > 500:
        defects.append(f"CLAUDE.md: Current state says ~{w} words, canonical_stats() says {st['words']:,}")
    return defects


def check_atlas():
    """use-cases.csv obeys its rules and Section 52 is the CSV, rendered."""
    import subprocess
    r = subprocess.run([sys.executable, os.path.join(HERE, "build-atlas.py"), "--check"],
                       capture_output=True, text=True)
    return [] if r.returncode == 0 else ["atlas: " + l for l in (r.stdout + r.stderr).strip().splitlines()]


def check_problems():
    """problem-statements.csv obeys its rules and problem-statements.md is the CSV, rendered."""
    import subprocess
    if not os.path.exists(os.path.join(HERE, "problem-statements.csv")):
        return []
    r = subprocess.run([sys.executable, os.path.join(HERE, "build-problems.py"), "--check"],
                       capture_output=True, text=True)
    return [] if r.returncode == 0 else ["problems: " + l for l in (r.stdout + r.stderr).strip().splitlines()]


def check_curriculum():
    """curriculum.md schedules every section once, every exercise once, and each phase fits its learning budget."""
    path = os.path.join(HERE, "curriculum.md")
    if not os.path.exists(path):
        return []
    text = open(path, encoding="utf-8").read()
    gen = _generator()
    rate_m = re.search(r"Reading budget used for the checker: ([\d,]+) words per hour", text)
    rate = int(rate_m.group(1).replace(",", "")) if rate_m else 5000
    sections = sorted(glob.glob(os.path.join(HERE, "[0-9][0-9]-*.md")))
    words = {int(os.path.basename(p)[:2]): gen.count_words(open(p, encoding="utf-8").read()) for p in sections}
    defects, seen_s, seen_e, wa, wb = [], [], [], 0, 0
    budget = {"A": 9 * 0.30, "B": 18 * 0.30}
    for line in text.splitlines():
        m = re.match(r"\| \*\*P(\d+)\*\* \| ([^|]+) \| (\d+) \| (\d+) \| ([^|]*) \| ([^|]*) \|", line)
        if not m:
            continue
        pn, _, a, b, secs, exs = m.groups()
        ss = [int(x) for x in re.findall(r"\[§(\d+)\]", secs)]
        es = [int(x) for x in re.findall(r"\[Ex (\d+)\]", exs)]
        seen_s += ss; seen_e += es; wa += int(a); wb += int(b)
        need = sum(words.get(x, 0) for x in ss) / rate
        for track, wk in (("A", int(a)), ("B", int(b))):
            if need > wk * budget[track]:
                defects.append(f"curriculum: P{pn} needs {need:.1f} h reading but track {track} budgets {wk*budget[track]:.1f} h")
    all_s = sorted(words)
    for x in all_s:
        n = seen_s.count(x)
        if n != 1:
            defects.append(f"curriculum: section {x:02d} is scheduled {n} times (must be exactly once)")
    for x in range(1, 21):
        n = seen_e.count(x)
        if n != 1:
            defects.append(f"curriculum: exercise {x} is scheduled {n} times (must be exactly once)")
    if wa != 78: defects.append(f"curriculum: track A weeks sum to {wa}, expected 78")
    if wb != 28: defects.append(f"curriculum: track B weeks sum to {wb}, expected 28")
    return defects


def main():
    defects = check_links() + check_mermaid() + check_nav() + check_counts() + check_atlas() + check_curriculum() + check_problems()
    sections = len(glob.glob(os.path.join(HERE, "[0-9][0-9]-*.md")))
    print(f"{len(SCOPE)} files in scope ({sections} sections), {len(defects)} problem(s)")
    for d in defects:
        print("  " + d)
    if "--stats" in sys.argv:
        for k, v in _generator().canonical_stats().items():
            print(f"  {k:<14} {v:,}")
    sys.exit(1 if defects else 0)


if __name__ == "__main__":
    main()
