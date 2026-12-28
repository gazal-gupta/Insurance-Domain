"""Split a Mermaid diagram with more than LIMIT steps into an overview and detail views."""
import math
import re

LIMIT, SIZE = 9, 8
ARROW = re.compile(r"\s*(-- [^>]*?-->|-\. [^>]*?\.->|(?:<-->|-->|-\.->|==>|---)(?:\|[^|]*\|)?)\s*")
MSG = re.compile(r"^\s*(\w+?)\s*(?:-->>|->>|-->|->|--x|-x|--\)|-\))[+-]?\s*(\w+)\s*:\s*(.*)$")
SHAPE = re.compile(r"\[\[.*?\]\]|\[[^\]]*\]|\{[^}]*\}|\(\(.*?\)\)|\([^()]*\)")
BLOCKS = ("alt ", "else", "loop ", "opt ", "par ", "and ", "critical ", "break ", "rect ", "box ")


def chunks(items):
    k = math.ceil(len(items) / SIZE)
    return [items[len(items) * i // k:len(items) * (i + 1) // k] for i in range(k)]


def short(text, n=34):
    text = re.split(r"<br\s*/?>", text)[0].strip(' "[]{}()').replace('"', "'")
    return text if len(text) <= n else text[:n - 1].rstrip() + "…"


def edge_text(op):
    m = re.search(r"\|([^|]*)\||^(?:--|-\.) (.*?) (?:-->|\.->)$", op)
    return f" ({m.group(1) or m.group(2)})" if m else ""


def full(text):
    text = re.sub(r"\s*<br\s*/?>\s*", " ", text).strip(' "[]{}()')
    return text.rstrip(" :,;-")


def cross_links(i, edges, part_of, defs):
    """One line per source box and neighbouring detail, worded from detail i."""
    lines = {}
    for a, op, b in edges:
        if part_of[a] != part_of[b]:
            where = f"To detail {part_of[b]}" if part_of[a] == i else f"From detail {part_of[a]}"
            lines.setdefault((where, a), []).append(full(defs[b] or b) + edge_text(op))
    return [f"{where}: {full(defs[a] or a)} → {'; '.join(t)}" for (where, a), t in lines.items()]


def overview(init, labels, links):
    out = [init, "flowchart TD"] + [f'  P{i}["{t}"]' for i, t in enumerate(labels, 1)]
    return "\n".join(out + [f"  P{a} --> P{b}" for a, b in links]) + "\n"


def split_sequence(init, lines):
    parts = [l for l in lines if l.strip().startswith(("participant ", "actor "))]
    body = [l for l in lines[1:] if l not in parts and l.strip() and l.strip() != "autonumber"]
    if any(l.strip().startswith(BLOCKS) or l.strip() == "end" for l in body):
        return None
    msgs = [i for i, l in enumerate(body) if MSG.match(l)]
    if len(msgs) <= LIMIT:
        return None
    views, labels, start, at = [], [], 1, 0
    groups, kept = chunks(msgs), []
    for n, g in enumerate(groups):
        end = len(body) if n == len(groups) - 1 else g[-1] + 1
        seg, at = body[at:end], end
        kept += seg
        used = set()
        for l in seg:
            m = MSG.match(l)
            note = re.match(r"\s*Note\s+(?:over|left of|right of)\s+([\w, ]+):", l)
            used.update(m.group(1, 2) if m else re.split(r",\s*", note.group(1).strip()) if note else [])
        head = [p for p in parts if p.split()[1] in used]
        last = start + len(g) - 1
        views.append((f"steps {start} to {last}",
                      "\n".join([init, "sequenceDiagram", f"  autonumber {start}"] + head + seg) + "\n", "sequence"))
        labels.append(f"Steps {start} to {last}<br/>{short(MSG.match(body[g[0]]).group(3), 48)}")
        start = last + 1
    assert kept == body, "sequence lines lost"
    k = len(views)
    return [("Overview", overview(init, labels, [(i, i + 1) for i in range(1, k)]), "overview", [])] + [
        (f"Detail {i} of {k}: {t}", c, kind, []) for i, (t, c, kind) in enumerate(views, 1)]


def split_flow(init, lines):
    defs, group, titles, edges, classes, extra, current = {}, {}, {}, [], {}, [], None
    for l in lines[1:]:
        s = l.strip()
        if not s or s.startswith(("%%", "direction")):
            continue
        if s.startswith("subgraph"):
            current = s[len("subgraph"):].strip()
            titles[current] = short(re.sub(r"^\w+\s*(?=\[)", "", current), 30)
        elif s == "end":
            current = None
        elif s.startswith("classDef"):
            extra.append(l)
        elif s.startswith("class "):
            _, ids, name = s.split()
            classes.update({i: name for i in ids.split(",")})
        else:
            tok = ARROW.split(s)
            ids = []
            for seg in tok[::2]:
                m = re.match(r"^([A-Za-z]\w*)(.*)$", seg.strip())
                nid, shape = m.groups() if m else ("", "?")
                if shape and not SHAPE.fullmatch(shape):
                    return None  # "&", style lines and other syntax
                if nid in titles or any(t.startswith(nid + "[") for t in titles):
                    return None  # edges to a whole subgraph: keep the diagram whole
                defs.setdefault(nid, "")
                defs[nid] = shape or defs[nid]
                group.setdefault(nid, current)
                if current and group[nid] is None:
                    group[nid] = current
                ids.append(nid)
            edges += [(a, op, b) for a, op, b in zip(ids, tok[1::2], ids[1:])]
    if len(defs) <= LIMIT:
        return None
    subs = list(titles)

    def rank(n):
        num = re.match(r'^\W*(\d+)[.\s]', defs[n])
        return (subs.index(group[n]) if group[n] else len(subs), int(num.group(1)) if num else 0)

    groups = chunks(sorted(defs, key=rank))
    part_of = {n: i for i, g in enumerate(groups, 1) for n in g}
    k, views, labels, notes = len(groups), [], [], []
    for i, g in enumerate(groups, 1):
        mine = [e for e in edges if i in (part_of[e[0]], part_of[e[2]])]
        out = [init, "flowchart TD"]
        for sub in subs + [None]:
            nodes = [n for n in g if group[n] == sub]
            if nodes and sub:
                out += [f"  subgraph {sub}"] + [f"    {n}{defs[n]}" for n in nodes] + ["  end"]
            else:
                out += [f"  {n}{defs[n]}" for n in nodes]
        out += [f"  {a} {op} {b}" for a, op, b in mine if part_of[a] == part_of[b]] + extra
        out += [f"  class {n} {classes[n]}" for n in g if n in classes]
        views.append("\n".join(out) + "\n")
        notes.append(cross_links(i, mine, part_of, defs))
        names = list(dict.fromkeys(titles[group[n]] for n in g if group[n]))
        label = short(" · ".join(names), 60) if names else f"{short(defs[g[0]] or g[0])}<br/>to {short(defs[g[-1]] or g[-1])}"
        labels.append(f"Part {i}: {label}")
    assert set(part_of) == set(defs), "nodes lost"
    for a, op, b in edges:
        inside = f"  {a} {op} {b}" in views[part_of[a] - 1]
        assert inside if part_of[a] == part_of[b] else any(
            x.startswith(f"To detail {part_of[b]}: {full(defs[a] or a)}") and full(defs[b] or b) in x for x in notes[part_of[a] - 1]), f"edge lost: {a} {b}"
    links = sorted({(part_of[a], part_of[b]) for a, _, b in edges if part_of[a] != part_of[b]})
    return [("Overview", overview(init, labels, links), "overview", [])] + [
        (f"Detail {i} of {k}", c, "flow", notes[i - 1]) for i, c in enumerate(views, 1)]


def split(code):
    """Return [(title, code, kind, links to other details), ...] for a large diagram, else None."""
    lines = code.rstrip("\n").split("\n")
    init, lines = lines[0], lines[1:]
    first = lines[0].strip()
    if first.startswith("sequenceDiagram"):
        return split_sequence(init, lines)
    if first.startswith(("flowchart", "graph")):
        return split_flow(init, lines)
    return None
