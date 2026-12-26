import json
import re

from app.guardrails import COMPARISON_CONFIDENCE_THRESHOLD
from app.lines.registry import LINE_LIST, get_line
from app.llm import chat
from app.retrieval import grounded_passages, hybrid_search


def _line_mentions(query: str) -> list[str]:
    ql = query.lower()
    mentioned = []
    for line in LINE_LIST:
        candidates = {line.label.lower(), line.short_label.lower(), line.id.replace("_", " ")}
        if any(c in ql for c in candidates if c):
            mentioned.append(line.id)
    return mentioned


def resolve_two_lines(query: str, allowed_ids: set[str]) -> tuple[str, str] | None:
    mentioned = [m for m in dict.fromkeys(_line_mentions(query)) if m in allowed_ids]
    if len(mentioned) >= 2:
        return mentioned[0], mentioned[1]
    if len(mentioned) == 1:
        line = get_line(mentioned[0])
        for partner_id in line.comparison_partners:
            if partner_id in allowed_ids:
                return mentioned[0], partner_id
    return None


def generate_comparison(standalone_query: str, line_a_id: str, line_b_id: str) -> tuple[list[dict], float, bool]:
    chunks_a = hybrid_search(standalone_query, allowed_lines=[line_a_id], top_k=4)
    chunks_b = hybrid_search(standalone_query, allowed_lines=[line_b_id], top_k=4)

    conf_a = chunks_a[0]["combined_score"] if chunks_a else 0.0
    conf_b = chunks_b[0]["combined_score"] if chunks_b else 0.0
    confidence = min(conf_a, conf_b)
    if not chunks_a or not chunks_b or confidence < COMPARISON_CONFIDENCE_THRESHOLD:
        return [], confidence, True

    line_a, line_b = get_line(line_a_id), get_line(line_b_id)
    numbered_a = "\n\n".join(f"[A{i + 1}] {c['text']}" for i, c in enumerate(chunks_a))
    numbered_b = "\n\n".join(f"[B{i + 1}] {c['text']}" for i, c in enumerate(chunks_b))

    system = (
        "You are an insurance policy comparison assistant. You are given passages from two "
        "documents, A and B, and a question. Identify 3-5 relevant comparison dimensions and "
        "for each, state what A says and what B says, quoting or closely paraphrasing their "
        "exact wording -- never use outside knowledge. Respond with ONLY a JSON array, no other "
        'text, in exactly this shape: [{"dimension": "...", "doc_a_answer": "...", '
        '"doc_b_answer": "...", "difference": "..."}]'
    )
    user = (
        f"Document A ({line_a.label}) passages:\n{numbered_a}\n\n"
        f"Document B ({line_b.label}) passages:\n{numbered_b}\n\n"
        f"Question: {standalone_query}\n\nJSON array:"
    )
    raw = chat(system, user)
    rows_raw = _parse_json_array(raw)

    rows = []
    for r in rows_raw:
        dimension = str(r.get("dimension", "")).strip()
        if not dimension:
            continue
        doc_a_answer = str(r.get("doc_a_answer", "")).strip()
        doc_b_answer = str(r.get("doc_b_answer", "")).strip()
        rows.append(
            {
                "dimension": dimension,
                "doc_a_line": line_a.short_label,
                "doc_a_answer": doc_a_answer,
                "doc_a_sources": grounded_passages(doc_a_answer, chunks_a) if doc_a_answer else [],
                "doc_b_line": line_b.short_label,
                "doc_b_answer": doc_b_answer,
                "doc_b_sources": grounded_passages(doc_b_answer, chunks_b) if doc_b_answer else [],
                "difference": str(r.get("difference", "")).strip(),
            }
        )

    return rows, confidence, len(rows) == 0


def _parse_json_array(raw: str) -> list[dict]:
    match = re.search(r"\[.*\]", raw, re.DOTALL)
    if not match:
        return []
    try:
        parsed = json.loads(match.group(0))
    except json.JSONDecodeError:
        return []
    return parsed if isinstance(parsed, list) else []
