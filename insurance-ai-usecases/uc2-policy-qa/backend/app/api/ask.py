import datetime as dt
import json
import time

from fastapi import APIRouter
from pydantic import BaseModel

from app.comparison import generate_comparison, resolve_two_lines
from app.db import db_session
from app.guardrails import ADVICE_BOUNDARY_MESSAGE, NO_INFO_ANSWER, allowed_line_ids, check_advice_language
from app.intent import classify_intent
from app.llm import rewrite_standalone_query
from app.qa import answer_qa

router = APIRouter()

CANNOT_RESOLVE_COMPARISON = (
    "I can compare two lines of business, but couldn't tell which two from your question -- "
    "try naming them directly, e.g. 'compare the Quota Share and XL treaties'."
)


class AskRequest(BaseModel):
    question: str
    conversation_id: int | None = None
    mode: str = "agent"  # "agent" | "customer"
    hybrid: bool = True


class AskResponse(BaseModel):
    conversation_id: int
    intent: str
    standalone_query: str
    answer: str
    confidence: float
    guardrail_triggered: bool
    retrieved_chunks: list[dict]
    passages_used: list[str]
    sources: list[str]
    latency_ms: int
    comparison: list[dict] | None = None


@router.post("/ask", response_model=AskResponse)
def ask(req: AskRequest) -> AskResponse:
    start = time.time()

    conversation_id = _ensure_conversation(req.conversation_id, req.mode)
    history = _get_history(conversation_id)
    standalone_query = rewrite_standalone_query(req.question, history)
    intent = classify_intent(standalone_query)

    _log_user_message(conversation_id, req.question)

    if intent == "compare":
        return _handle_compare(conversation_id, standalone_query, req.mode, start)

    result = answer_qa(standalone_query, req.mode, req.hybrid)

    latency_ms = int((time.time() - start) * 1000)
    _log_assistant(
        conversation_id, result["answer"], standalone_query, intent, result["retrieved_chunks"],
        result["passages_used"], result["confidence"], result["guardrail_triggered"], latency_ms,
    )

    return AskResponse(
        conversation_id=conversation_id, intent=intent, standalone_query=standalone_query, answer=result["answer"],
        confidence=result["confidence"], guardrail_triggered=result["guardrail_triggered"],
        retrieved_chunks=result["retrieved_chunks"], passages_used=result["passages_used"],
        sources=result["sources"], latency_ms=latency_ms,
    )


def _handle_compare(conversation_id: int, standalone_query: str, mode: str, start: float) -> AskResponse:
    allowed = set(allowed_line_ids(mode))
    resolved = resolve_two_lines(standalone_query, allowed)

    if not resolved:
        answer, comparison, confidence, guardrail_triggered = CANNOT_RESOLVE_COMPARISON, None, 0.0, False
    else:
        line_a_id, line_b_id = resolved
        rows, confidence, guardrail_triggered = generate_comparison(standalone_query, line_a_id, line_b_id)
        advice_blocked = not guardrail_triggered and mode == "customer" and _rows_contain_advice_language(rows)
        if advice_blocked:
            guardrail_triggered = True

        if guardrail_triggered:
            answer, comparison = (ADVICE_BOUNDARY_MESSAGE if advice_blocked else NO_INFO_ANSWER), None
        else:
            answer = f"Comparison across {len(rows)} dimension(s) -- see the table below."
            comparison = rows

    latency_ms = int((time.time() - start) * 1000)
    _log_assistant(conversation_id, answer, standalone_query, "compare", comparison or [], [], confidence, guardrail_triggered, latency_ms)

    return AskResponse(
        conversation_id=conversation_id, intent="compare", standalone_query=standalone_query, answer=answer,
        confidence=confidence, guardrail_triggered=guardrail_triggered, retrieved_chunks=[],
        passages_used=[], sources=[], latency_ms=latency_ms, comparison=comparison,
    )


def _rows_contain_advice_language(rows: list[dict]) -> bool:
    for row in rows:
        for field in ("doc_a_answer", "doc_b_answer", "difference"):
            _, blocked = check_advice_language("customer", row.get(field, ""))
            if blocked:
                return True
    return False


def _ensure_conversation(conversation_id: int | None, mode: str) -> int:
    with db_session() as conn:
        if conversation_id:
            row = conn.execute("SELECT id FROM conversations WHERE id=?", (conversation_id,)).fetchone()
            if row:
                return conversation_id
        cur = conn.execute(
            "INSERT INTO conversations (mode, created_at) VALUES (?, ?)",
            (mode, dt.datetime.now(dt.timezone.utc).isoformat()),
        )
        return cur.lastrowid


def _get_history(conversation_id: int) -> list[tuple[str, str]]:
    with db_session() as conn:
        rows = conn.execute(
            "SELECT role, content FROM messages WHERE conversation_id=? ORDER BY id", (conversation_id,)
        ).fetchall()
    return [(r["role"], r["content"]) for r in rows]


def _log_user_message(conversation_id: int, question: str) -> None:
    with db_session() as conn:
        conn.execute(
            "INSERT INTO messages (conversation_id, role, content, created_at) VALUES (?, 'user', ?, ?)",
            (conversation_id, question, dt.datetime.now(dt.timezone.utc).isoformat()),
        )


def _log_assistant(
    conversation_id: int, answer: str, standalone_query: str, intent: str, chunks: list[dict],
    passages_used: list[str], confidence: float, guardrail_triggered: bool, latency_ms: int,
) -> None:
    with db_session() as conn:
        conn.execute(
            "INSERT INTO messages (conversation_id, role, content, standalone_query, intent, "
            "retrieved_chunks_json, passages_used_json, confidence, guardrail_triggered, latency_ms, created_at) "
            "VALUES (?, 'assistant', ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (
                conversation_id, answer, standalone_query, intent, json.dumps(chunks), json.dumps(passages_used),
                confidence, 1 if guardrail_triggered else 0, latency_ms, dt.datetime.now(dt.timezone.utc).isoformat(),
            ),
        )
