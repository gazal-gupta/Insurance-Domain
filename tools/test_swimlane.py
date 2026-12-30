"""Run: python3 tools/test_swimlane.py"""
import re

from swimlane import render

spec = "title: T\nlanes: A | B\n1 | a | x | one\n*2 | b | y | two\n1 | c | z | three"
out = render(spec, "s")
assert out.count("<li>") == 3 and out.count('stroke-width="1.5" marker-end') == 2
for d in re.findall(r'<path d="(M[^"]+)" fill="none"', out):
    assert not re.search(r"[LlCcSsA]", d), f"connector must be orthogonal: {d}"
for bad in ("title: T\nlanes: A\n" + "1 | a | x | n\n" * 10, "title: T\nlanes: A\n2 | a | x | n", "title: T\nlanes: A\n1 | " + "a" * 30 + " | x | n"):
    try:
        render(bad, "s")
    except AssertionError:
        continue
    raise SystemExit(f"accepted: {bad[:60]}")
print("ok")

# a drawing is never stretched beyond its natural size
assert 'style="--w:600px"' in render("title: t\nlanes: a | b | c\n1 | x | y | z", "u")
print("ok")
