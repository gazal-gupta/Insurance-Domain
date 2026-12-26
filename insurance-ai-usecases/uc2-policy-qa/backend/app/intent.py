_COMPARE_PATTERNS = (" vs ", " versus ", "compare", "difference between", "differences between")


def classify_intent(standalone_query: str) -> str:
    q = f" {standalone_query.lower()} "
    if any(p in q for p in _COMPARE_PATTERNS):
        return "compare"
    return "qa"
