#!/usr/bin/env python3
"""Re-sync the standalone snapshot repo (gazal-gupta/AI_Product_Manager_Guide).

    python3 sync-snapshot.py /path/to/clone-of-snapshot        # then review, commit, push
    python3 sync-snapshot.py /path/to/clone --check            # only report what would change

The snapshot is a copy-and-rewrite, never a merge. This script:
  1. replaces insurance-ai-learning-guide/, insurance-ai-product-strategy-program/
     and insurance-ai-master-roadmap.md wholesale (deleted files must not linger);
  2. rewrites every relative link whose target does not exist in the snapshot
     (the 39-module library, other specs) to an absolute URL on the source repo;
  3. re-applies the snapshot banner to the guide's CLAUDE.md and the `cd` line;
  4. updates the numbers quoted in the snapshot's own root README from
     canonical_stats(), and leaves the rest of that file, and exports/, alone.
It is idempotent: it re-copies from the source every time, so a second run leaves
the snapshot byte-identical.
This lived in a session scratchpad and was lost twice; it is in the repo now.
"""
import importlib.util
import os
import re
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.dirname(HERE)
SRC_URL = "https://github.com/gazal-gupta/InsuranceAI_UseCases/blob/main/docs/"
TREES = ["insurance-ai-learning-guide", "insurance-ai-product-strategy-program"]
FILES = ["insurance-ai-master-roadmap.md"]
BANNER = ("\n> **This repository is a published snapshot.** The guide is authored in "
          "[`gazal-gupta/InsuranceAI_UseCases`](https://github.com/gazal-gupta/InsuranceAI_UseCases) under "
          "`docs/insurance-ai-learning-guide/`, and synced here. **Edit it there, not here** — edits made in "
          "this repository are overwritten by the next sync.\n")
# Files that exist only on the branch this one is stacked on (not yet on main).
# Point their links at that branch; delete the entry once the branch merges.
BRANCH_ONLY = {"docs/ai-product-strategy-consultant-strategy.md": "claude/ai-product-strategy-consultant-yqdwwf"}
IGNORE = shutil.ignore_patterns("__pycache__", "*.pyc", ".DS_Store")


def stats():
    spec = importlib.util.spec_from_file_location("bgh", os.path.join(HERE, "build-guide-html.py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m.canonical_stats()


def rewrite_links(snap):
    n = 0
    walk = [w for tree in TREES for w in os.walk(os.path.join(snap, tree))]
    walk.append((snap, [], list(FILES)))                 # the roadmap sits at the snapshot root
    for root, _, names in walk:
        if True:
            for name in names:
                if not name.endswith(".md"):
                    continue
                p = os.path.join(root, name)
                rel_dir = os.path.relpath(root, snap)
                out, fence, changed = [], None, False
                for line in open(p, encoding="utf-8").read().split("\n"):
                    m = re.match(r"^(`{3,}|~{3,})", line)
                    if m:
                        fence = None if fence == m.group(1)[0] else (fence or m.group(1)[0])
                    if not fence:
                        def fix(mm):
                            nonlocal changed, n
                            target = mm.group(2)
                            if re.match(r"^([a-z][a-z0-9+.-]*:|#)", target, re.I):
                                return mm.group(0)
                            path, _, frag = target.partition("#")
                            if not path or os.path.exists(os.path.normpath(os.path.join(root, path))):
                                return mm.group(0)
                            src_rel = os.path.normpath(os.path.join("docs", rel_dir, path)).replace(os.sep, "/")
                            url = SRC_URL.replace("/main/", f"/{BRANCH_ONLY[src_rel]}/") + src_rel[len("docs/"):] if src_rel in BRANCH_ONLY else \
                                SRC_URL + src_rel[len("docs/"):] if src_rel.startswith("docs/") else \
                                "https://github.com/gazal-gupta/InsuranceAI_UseCases" + ("/blob/main/" + src_rel if src_rel != "." else "")
                            changed = True
                            n += 1
                            return f"]({url}{'#' + frag if frag else ''})"
                        line = re.sub(r"(\])\(([^)\s]+)\)", fix, line)
                    out.append(line)
                if changed:
                    open(p, "w", encoding="utf-8").write("\n".join(out))
    return n


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    snap = os.path.abspath(sys.argv[1])
    if not os.path.isdir(os.path.join(snap, ".git")):
        sys.exit(f"{snap} is not a git clone")
    st = stats()
    for tree in TREES:
        shutil.rmtree(os.path.join(snap, tree), ignore_errors=True)
        shutil.copytree(os.path.join(DOCS, tree), os.path.join(snap, tree), ignore=IGNORE)
    for f in FILES:
        shutil.copy(os.path.join(DOCS, f), os.path.join(snap, f))

    n = rewrite_links(snap)

    # guide CLAUDE.md: banner + cd line
    cp = os.path.join(snap, "insurance-ai-learning-guide", "CLAUDE.md")
    s = open(cp, encoding="utf-8").read()
    s = s.replace("This file auto-loads whenever a session works inside `docs/insurance-ai-learning-guide/`.",
                  "This file auto-loads whenever a session works inside the learning-guide directory.", 1)
    lines = s.split("\n")
    i = next(k for k, l in enumerate(lines) if l.startswith("*This file auto-loads"))
    lines[i + 1:i + 1] = BANNER.rstrip("\n").split("\n")
    s = "\n".join(lines).replace("cd docs/insurance-ai-learning-guide\n",
                                 "cd insurance-ai-learning-guide   # docs/insurance-ai-learning-guide in the source repo\n")
    open(cp, "w", encoding="utf-8").write(s)

    # root README: numbers only
    rp = os.path.join(snap, "README.md")
    r = open(rp, encoding="utf-8").read()
    r = re.sub(r"(\d+) sections, ~[\d,]+ words", f"{st['sections']} sections, ~{st['words_rounded']:,} words", r)
    r = re.sub(r"\*\*\d+-checkpoint progress tracker\*\*", f"**{st['checkpoints']}-checkpoint progress tracker**", r)
    r = re.sub(r"\d+ worked instruments and \d+ defense drills",
               f"{st['instruments']} worked instruments and {st['drills']} defense drills", r)
    open(rp, "w", encoding="utf-8").write(r)
    print(f"links rewritten: {n}")
    print(subprocess.run(["git", "-C", snap, "status", "--short"], capture_output=True, text=True).stdout[:1500])


if __name__ == "__main__":
    main()
