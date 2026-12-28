import re

from app.lines.registry import LINE_LIST, customer_facing_lines

AGENT_CONFIDENCE_THRESHOLD = 0.72
CUSTOMER_CONFIDENCE_THRESHOLD = 0.80

# Comparison retrieval is pre-scoped to a single line's own small document
# pool (via resolve_two_lines), not competing for relevance across the full
# 10-line corpus, so BM25/embedding scores run structurally lower than the
# open-corpus thresholds above -- the "is this the right document" question
# those thresholds answer is already resolved before comparison search runs.
COMPARISON_CONFIDENCE_THRESHOLD = 0.20

NO_INFO_ANSWER = "I don't have enough information in the loaded documents to answer that."
ADVICE_BOUNDARY_MESSAGE = "Please contact your broker or adviser for advice on this."

# Scoped to first-person recommendation framing ("I recommend", "you should"),
# not imperative policy conditions the model might legitimately paraphrase
# from a passage (e.g. "you must notify within 14 days") -- matching those
# too would refuse a large share of ordinary, correctly-grounded answers.
_ADVICE_PATTERN = re.compile(
    r"\b(i|we)\s+(recommend|suggest|advise)\b|\byou should\b|\bmy advice\b|\bour advice\b",
    re.IGNORECASE,
)


def check_advice_language(mode: str, text: str) -> tuple[str, bool]:
    """Customer-mode-only guardrail: replaces the whole answer, never just
    strips the offending phrase, so nothing partially-advice-adjacent ever
    reaches a policyholder."""
    if mode == "customer" and _ADVICE_PATTERN.search(text):
        return ADVICE_BOUNDARY_MESSAGE, True
    return text, False


def confidence_threshold(mode: str) -> float:
    return CUSTOMER_CONFIDENCE_THRESHOLD if mode == "customer" else AGENT_CONFIDENCE_THRESHOLD


def allowed_line_ids(mode: str) -> list[str]:
    # Customer mode never retrieves from reinsurance treaty lines -- enforced
    # here, at retrieval time, not just hidden in the UI, so a policyholder
    # can never pull treaty content by naming it directly in a question.
    if mode == "customer":
        return [line.id for line in customer_facing_lines()]
    return [line.id for line in LINE_LIST]
