import json
from collections import Counter

from fastapi import APIRouter

from app.db import db_session

router = APIRouter()


@router.get("/analytics")
def get_analytics():
    with db_session() as conn:
        rows = conn.execute(
            "SELECT standalone_query, intent, retrieved_chunks_json, passages_used_json, "
            "confidence, guardrail_triggered, created_at FROM messages WHERE role='assistant'"
        ).fetchall()

    total = len(rows)
    question_counter: Counter = Counter()
    document_counter: Counter = Counter()
    line_counter: Counter = Counter()
    confidence_by_day: dict[str, list[float]] = {}
    escalations = 0

    for row in rows:
        question = (row["standalone_query"] or "").strip()
        if question:
            question_counter[question] += 1

        for document in _safe_json(row["passages_used_json"]):
            document_counter[document] += 1

        chunks = _safe_json(row["retrieved_chunks_json"])
        # Comparison-intent messages log comparison table rows in this same
        # column, which don't carry a product_line, so the by-line breakdown
        # only applies to qa-intent messages.
        if row["intent"] == "qa" and chunks and "product_line" in chunks[0]:
            line_counter[chunks[0]["product_line"]] += 1

        day = (row["created_at"] or "")[:10]
        if day:
            bucket = confidence_by_day.setdefault(day, [0.0, 0])
            bucket[0] += row["confidence"] or 0.0
            bucket[1] += 1

        if row["guardrail_triggered"]:
            escalations += 1

    return {
        "total_queries": total,
        "top_questions": [{"question": q, "count": c} for q, c in question_counter.most_common(10)],
        "most_cited_documents": [{"document": d, "count": c} for d, c in document_counter.most_common(10)],
        "most_asked_by_line": [{"line": l, "count": c} for l, c in line_counter.most_common()],
        "confidence_trend": [
            {"date": day, "avg_confidence": round(total_conf / count, 4)}
            for day, (total_conf, count) in sorted(confidence_by_day.items())
        ],
        "escalation_rate": round(escalations / total, 4) if total else 0.0,
    }


def _safe_json(raw: str | None) -> list:
    if not raw:
        return []
    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError:
        return []
    return parsed if isinstance(parsed, list) else []
