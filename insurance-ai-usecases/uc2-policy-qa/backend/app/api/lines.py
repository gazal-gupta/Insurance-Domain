from fastapi import APIRouter, Query

from app.lines.registry import LINE_LIST, customer_facing_lines

router = APIRouter()


@router.get("/lines")
def list_lines(mode: str = Query("agent")):
    lines = customer_facing_lines() if mode == "customer" else LINE_LIST
    return [
        {
            "id": line.id,
            "label": line.label,
            "short_label": line.short_label,
            "accent_color": line.accent_color,
            "category": line.category,
            "customer_facing": line.customer_facing,
            "demo_questions": line.demo_questions,
            "demo_followups": line.demo_followups,
            "comparison_partners": line.comparison_partners,
        }
        for line in lines
    ]
