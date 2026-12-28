"""Run: python3 tools/test_split_diagrams.py"""
from split_diagrams import split

INIT = "%%{init}%%\n"


def chain(a, b):
    return "".join(f"  N{i}[s{i}] --> N{i + 1}[s{i + 1}]\n" for i in range(a, b))


# a return link keeps its direction, and is listed under the detail views instead of as extra boxes
views = split(INIT + "flowchart TD\n" + chain(0, 5) + chain(6, 11) + "  N11[s11] -- retry --> N0\n")
assert "P2 --> P1" in views[0][1] and "P1 --> P2" not in views[0][1]
assert views[1][3] == ["From detail 2: s11 → s0 (retry)"]
assert views[2][3] == ["To detail 1: s11 → s0 (retry)"]
assert "N11" not in views[1][1]

# syntax the splitter does not handle leaves the diagram whole
for extra in ("  N0 & N1 --> N2\n", "  style N1 fill:#fff\n"):
    assert split(INIT + "flowchart TD\n" + chain(0, 11) + extra) is None, extra
msgs = "".join(f"  A->>B: m{i}\n" for i in range(12))
head = "sequenceDiagram\n  participant A\n  participant B\n"
assert split(INIT + head + "  alt yes\n" + msgs + "  end\n") is None

# every message survives, once, in order
views = split(INIT + head + msgs)
assert [l for v in views[1:] for l in v[1].split("\n") if "->>" in l] == msgs.rstrip("\n").split("\n")
print("ok")
