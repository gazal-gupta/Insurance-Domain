#!/usr/bin/env python3
"""Draws the at-a-glance process diagrams (diagram-design style). Edit the data, run, commit the SVGs."""
import os
from html import escape as e

# step: (who, title) plus optional: focal, wait (label on the arrow in), exit=(label, line1, line2),
# loop=(label, line1, line2) a side step that rejoins at the next step
FLOWS = {
 "quote-to-bind": ("Personal lines: quote to bind", [
   dict(who="CUSTOMER", title="Asks for a quote"),
   dict(who="CODE", title="Checks claims, ID, sanctions"),
   dict(who="CODE", title="Does a referral rule apply?", focal=True, loop=("YES", "Underwriter:", "hours to days")),
   dict(who="CODE", title="Prices the policy", wait="NO"),
   dict(who="CUSTOMER", title="Decides whether to buy", exit=("NO", "Sale lost", "")),
   dict(who="CODE", title="Discloses terms, takes payment", wait="YES"),
   dict(who="", title="Live: cooling-off starts")]),
 "broker-submission-to-bind": ("Commercial and specialty: submission to bind", [
   dict(who="BROKER", title="Emails a submission"),
   dict(who="OPERATIONS", title="Logs it: already quoting?", wait="QUEUE 1-3 DAYS", exit=("YES", "Decline the", "second broker")),
   dict(who="UNDERWRITER", title="Is it in appetite?", wait="NO", focal=True, exit=("NO", "Decline", "")),
   dict(who="UNDERWRITER", title="Assesses the risk", wait="CHASING 2-10 DAYS"),
   dict(who="UNDERWRITER", title="Prices: within authority?", loop=("NO", "Refer to senior", "1-5 days")),
   dict(who="BROKER AND CLIENT", title="Quote, negotiate, firm order", wait="YES"),
   dict(who="CODE", title="Screens for sanctions"),
   dict(who="UNDERWRITING", title="Binds, tracks subjectivities")]),
 "claim-to-settlement": ("Claims: first notice to payment", [
   dict(who="CUSTOMER", title="Reports a loss"),
   dict(who="CLAIMS INTAKE", title="Takes details, finds policy"),
   dict(who="HANDLER", title="Is it covered?", focal=True, exit=("NO", "Decline", "letter")),
   dict(who="HANDLER", title="Collects documents, assesses", wait="YES, THEN 3-14 DAYS"),
   dict(who="HANDLER", title="Fraud or complexity?", exit=("YES", "Fraud team", "(see 56.2)")),
   dict(who="HANDLER", title="Reserve within authority?", wait="NO", loop=("NO", "Team leader", "queue")),
   dict(who="CODE", title="Screens for sanctions", wait="YES"),
   dict(who="CODE", title="Pays the customer")]),
}
STYLE = """.pd{--i:var(--ink,#191F2B);--m:var(--muted,#5c6675);--p:var(--panel,#fff);--a:var(--accent,#0f7b83);display:block;width:100%;max-width:480px;height:auto;margin:16px auto;font-family:system-ui,sans-serif}
@media (prefers-color-scheme:dark){.pd{--i:var(--ink,#E9EBEF);--m:var(--muted,#98A2B3);--p:var(--panel,#171b23);--a:var(--accent,#3fb4bd)}}
.pd rect{fill:var(--p);stroke:var(--m)}.pd .focal{stroke:var(--a);stroke-width:2}.pd .side{stroke-dasharray:4 3}
.pd .ln{fill:none;stroke:var(--m)}.pd .head{fill:var(--m)}.pd text{fill:var(--i);text-anchor:middle}
.pd .t{font-size:15px;font-weight:700}.pd .s{font-size:14px}.pd .tag{font:12px ui-monospace,Menlo,monospace;fill:var(--m)}.pd .l{text-anchor:start}"""

def draw(slug, name, steps):
    W, H, GAP, out = 264, 64, 48, []
    height = len(steps) * (H + GAP) - GAP + 16
    def txt(x, y, s, cls): out.append(f'<text class="{cls}" x="{x}" y="{y}">{e(s)}</text>')
    def box(x, y, w, cls, rx=8): out.append(f'<rect{" class=%s" % chr(34)+cls+chr(34) if cls else ""} x="{x}" y="{y}" width="{w}" height="{H}" rx="{rx}"/>')
    def line(d): out.append(f'<path class="ln" d="{d}" marker-end="url(#{slug}-a)"/>')
    for n, st in enumerate(steps):
        y = 8 + n * (H + GAP)
        if n:
            line(f"M156 {y-GAP}V{y}")
            if st.get("wait"): txt(168, y - 20, st["wait"], "tag l")
        box(24, y, W, "focal" if st.get("focal") else "", 32 if n == len(steps) - 1 else 8)
        if st["who"]:
            txt(156, y + 24, st["who"], "tag"); txt(156, y + 48, st["title"], "t")
        else:
            txt(156, y + 38, st["title"], "t")
        side = st.get("exit") or st.get("loop")
        if side:
            label, a, b = side
            line(f"M288 {y+32}H344")
            txt(316, y + 24, label, "tag")
            box(344, y, 128, "side")
            txt(408, y + (28 if b else 38), a, "s")
            if b: txt(408, y + 48, b, "s")
            if st.get("loop"):  # rejoin the spine at the next step
                ny = y + H + GAP + 32
                line(f"M408 {y+H}V{ny-8}Q408 {ny} 400 {ny}H288")
    said = ". ".join(s["title"] for s in steps)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" class="pd" viewBox="0 0 480 {height}" width="480" height="{height}" role="img" aria-labelledby="{slug}-title {slug}-desc">\n'
            f'<title id="{slug}-title">{e(name)}</title>\n<desc id="{slug}-desc">{e(said)}.</desc>\n<style>{STYLE}</style>\n'
            f'<defs><marker id="{slug}-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path class="head" d="M0 0L8 4L0 8z"/></marker></defs>\n'
            + "\n".join(out) + "\n</svg>\n")

if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    for slug, (name, steps) in FLOWS.items():
        open(os.path.join(here, slug + ".svg"), "w", encoding="utf-8").write(draw(slug, name, steps))
        print(slug + ".svg")
