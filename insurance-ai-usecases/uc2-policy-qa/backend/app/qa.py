"""Core single-question QA answering logic, shared by the conversational
/ask endpoint (qa intent) and the batch QA runner."""

from app.guardrails import NO_INFO_ANSWER, allowed_line_ids, check_advice_language, confidence_threshold
from app.lines.registry import LINE_LIST
from app.llm import chat
from app.retrieval import grounded_chunks, grounded_passages, hybrid_search
from app.verify_support import check_support_deterministic, combine_support, judge_support

UNSUPPORTED_ANSWER = (
    "I found relevant wording but could not confirm that it supports a clear answer to that question. "
    "Please read the cited passages directly, or ask your broker or adviser."
)


def answer_qa(standalone_query: str, mode: str, hybrid: bool = True) -> dict:
    allowed = allowed_line_ids(mode)
    glossary_terms = [term for line in LINE_LIST if line.id in allowed for term in line.glossary]

    chunks = hybrid_search(standalone_query, allowed_lines=allowed, hybrid=hybrid, top_k=6, glossary_terms=glossary_terms)
    confidence = chunks[0]["combined_score"] if chunks else 0.0
    guardrail_triggered = not chunks or confidence < confidence_threshold(mode)

    support = "supported"
    support_notes: list[str] = []

    if guardrail_triggered:
        answer, passages_used, sources = NO_INFO_ANSWER, [], []
    else:
        answer, passages_used, sources = generate_answer(standalone_query, chunks)
        answer, advice_blocked = check_advice_language(mode, answer)
        if advice_blocked:
            guardrail_triggered = True
            passages_used, sources = [], []
        else:
            # The answer quotes real wording. Separately: does that wording say
            # what the answer says?
            support, support_notes, withheld = _check_support(mode, answer, chunks)
            if withheld:
                answer = UNSUPPORTED_ANSWER
                guardrail_triggered = True
                passages_used, sources = [], []

    return {
        "answer": answer,
        "confidence": confidence,
        "guardrail_triggered": guardrail_triggered,
        "retrieved_chunks": chunks,
        "passages_used": passages_used,
        "sources": sources,
        "support": support,
        "support_notes": support_notes,
    }


def _check_support(mode: str, answer: str, chunks: list[dict]) -> tuple[str, list[str], bool]:
    """Runs both support layers over the wording the answer actually rests on."""
    used = grounded_chunks(answer, chunks)
    passages = [c["text"] for c in used]
    if not passages:
        return "supported", [], False

    flags = check_support_deterministic(answer, passages)

    judged = None
    try:
        judged = judge_support(answer, passages)
    except Exception:
        # Provider down or quota exhausted. combine_support degrades to a
        # caveat rather than withholding a possibly-correct answer.
        judged = None

    result = combine_support(mode, flags, judged)
    return result["support"], result["notes"], result["withhold"]


def generate_answer(standalone_query: str, chunks: list[dict]) -> tuple[str, list[str], list[str]]:
    numbered = "\n\n".join(f"[{i + 1}] ({c['product_line']}/{c['document_name']}) {c['text']}" for i, c in enumerate(chunks))
    system = (
        "You are an insurance policy Q&A assistant. Answer ONLY using the numbered passages "
        "below -- never use outside knowledge, never guess. Quote or closely paraphrase the "
        "exact wording you rely on. If the passages don't answer the question, say so plainly. "
        "The passage numbers (e.g. [1], [2]) are for your reference only -- never include them "
        "or any other bracketed citation marker in your answer text."
    )
    user = f"Passages:\n{numbered}\n\nQuestion: {standalone_query}\n\nAnswer:"
    answer_text = chat(system, user).strip()

    # Small local models are unreliable at self-reporting which numbered
    # passage they used, so citations are grounded independently: a passage
    # counts as used only if the answer verbatim-quotes a chunk of its text.
    passages_used = grounded_passages(answer_text, chunks)
    sources = list(dict.fromkeys(passages_used))
    return answer_text, passages_used, sources
