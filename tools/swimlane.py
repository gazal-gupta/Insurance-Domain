"""Render a ```swimlane block as an SVG: one column per actor, one row per step, time runs down.

Rules follow the diagram-design skill: orthogonal connectors, at most 5 lanes and 9 steps, 1-2 focal steps.
Block format:  `title:`, `lanes: A | B`, then `lane | label | second line | what happens` per step
(lane counts from 1; a leading * marks a focal step).
"""
import html

LANE, ROW, BOX_W, BOX_H, HEAD = 200, 88, 176, 56, 56
INK, MUTED, RULE, PAPER = "#14243A", "#4E5A6B", "#D8DEE6", "#FFFFFF"
ACCENT, TINT = "#85610F", "#F4E9CC"
FONT = 'font-family="Arial, Helvetica, sans-serif"'


def text(x, y, s, size=13, fill=INK, weight="400", extra=""):
    return (f'<text x="{x}" y="{y}" text-anchor="middle" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" {FONT}{extra}>{html.escape(s, quote=False)}</text>')


def parse(block):
    lines = [l.strip() for l in block.strip().split("\n") if l.strip()]
    title = lines[0].removeprefix("title:").strip()
    lanes = [x.strip() for x in lines[1].removeprefix("lanes:").split("|")]
    steps = []
    for l in lines[2:]:
        lane, label, sub, note = [x.strip() for x in l.split("|")]
        focal = lane.startswith("*")
        lane = int(lane.lstrip("*"))
        assert 1 <= lane <= len(lanes), f"no lane {lane}: {l}"
        assert len(label) <= 24 and len(sub) <= 28, f"text too long for the box: {l}"
        steps.append((lane - 1, label, sub, note, focal))
    assert len(lanes) <= 5 and len(steps) <= 9, f"{title}: over 5 lanes or 9 steps, split it"
    assert sum(s[4] for s in steps) <= 2, f"{title}: more than 2 focal steps"
    return title, lanes, steps


def connector(x1, y1, x2, y2):
    """Down, across in the gap between rows, down. Rounded corners, never through a box."""
    if x1 == x2:
        return f"M{x1} {y1}V{y2}"
    mid, r = (y1 + y2) // 2, 8
    d = r if x2 > x1 else -r
    return f"M{x1} {y1}V{mid - r}Q{x1} {mid} {x1 + d} {mid}H{x2 - d}Q{x2} {mid} {x2} {mid + r}V{y2}"


def render(block, uid):
    title, lanes, steps = parse(block)
    w, h = LANE * len(lanes), HEAD + ROW * len(steps) + 8
    at = [(lane * LANE + LANE // 2, HEAD + 16 + i * ROW) for i, (lane, *_) in enumerate(steps)]
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" role="img" aria-labelledby="{uid}-t">',
           f'<title id="{uid}-t">{html.escape(title, quote=False)}</title>',
           f'<defs><marker id="{uid}-a" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">'
           f'<path d="M0 0L8 4L0 8Z" fill="{MUTED}"/></marker></defs>',
           f'<rect width="{w}" height="{h}" fill="{PAPER}"/>']
    for i, name in enumerate(lanes):
        out.append(f'<rect x="{i * LANE + 4}" y="4" width="{LANE - 8}" height="40" rx="6" fill="#F3F5F8"/>')
        out.append(text(i * LANE + LANE // 2, 29, name, 13, INK, "600"))
        if i:
            out.append(f'<path d="M{i * LANE} 0V{h}" stroke="{RULE}"/>')
    # faded lane names so the owner stays visible while scrolling a tall drawing
    for y in range(HEAD + 400, h - 200, 400):
        row = (y - HEAD) // ROW
        for i, name in enumerate(lanes):
            if i != steps[row][0]:
                out.append(f'<g aria-hidden="true" opacity="0.3">{text(i * LANE + LANE // 2, at[row][1] + 32, name, 14, MUTED)}</g>')
    for (x1, y1), (x2, y2) in zip(at, at[1:]):
        out.append(f'<path d="{connector(x1, y1 + BOX_H, x2, y2)}" fill="none" stroke="{MUTED}" '
                   f'stroke-width="1.5" marker-end="url(#{uid}-a)"/>')
    for n, ((x, y), (_, label, sub, _, focal)) in enumerate(zip(at, steps), 1):
        out.append(f'<rect x="{x - BOX_W // 2}" y="{y}" width="{BOX_W}" height="{BOX_H}" rx="6" '
                   f'fill="{TINT if focal else PAPER}" stroke="{ACCENT if focal else INK}" stroke-width="{2 if focal else 1}"/>')
        out.append(text(x, y + 24, f"{n}. {label}", 13, INK, "600"))
        out.append(text(x, y + 42, sub, 11.5, MUTED))
    out.append("</svg>")
    notes = "".join(f"<li><b>{html.escape(lanes[lane])}:</b> {html.escape(note, quote=False)}</li>"
                    for lane, _, _, note, _ in steps)
    return (f'<div class="diagram" data-kind="swim"><div class="dbar"><b class="dtitle">{html.escape(title)}</b>'
            f'<span class="dlegend">One column per actor, read downwards. Highlighted steps matter most.</span>'
            f'<button type="button" class="btn small enlarge">Enlarge</button></div>'
            f'<div class="dwrap">{"".join(out)}</div><ol class="swim-notes">{notes}</ol></div>')
