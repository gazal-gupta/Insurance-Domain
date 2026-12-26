"""Second grounding guardrail: does the cited wording actually say what the
answer says?

retrieval.grounded_passages already answers a different question -- which
passages did this answer really quote from, rather than which ones did the
model claim. That catches an invented citation. It does not catch the failure
that actually showed up in testing: llama3.2:3b answered a PI
subcontractor-liability question by quoting the policy correctly and then
dropping the coverage-grant half of a "covers X, except Y" clause. The quote
was real, the attribution was right, and the answer was wrong in the direction
that matters most -- it told the reader something was covered when the wording
said it was not.

Two layers, cheapest first. The deterministic checks look for the specific
shapes that failure takes in policy wording: a conditional clause answered
unconditionally, a figure that appears in no passage, a coverage polarity that
flips. Then an isolated model pass judges entailment, given only the answer and
the passages -- no question, no conversation history, nothing else it could use
to talk itself into agreeing.
"""

import json
import re

from app.llm import chat

# Wording that makes a passage conditional. An answer drawn from a passage
# containing any of these, which itself carries no qualification at all, has
# probably dropped it.
_CONDITION_MARKERS = (
    "unless",
    "except",
    "provided that",
    "provided the",
    "subject to",
    "does not apply",
    "shall not apply",
    "no cover",
    "not covered",
    "excluded",
    "exclusion",
    "only if",
    "only where",
    "save that",
    "save for",
    "but not",
    "other than",
)

# The same idea from the answer's side: any of these means the answer did carry
# a qualification through, whether or not it used the passage's own word.
_QUALIFIER_MARKERS = _CONDITION_MARKERS + (
    "however",
    "but ",
    "limited to",
    "up to",
    "does not",
    "do not",
    "is not",
    "are not",
    "cannot",
    "must",
    "required to",
    "condition",
    "caveat",
    "restrict",
)

_POSITIVE_COVER = ("is covered", "are covered", "will be covered", "does cover", "policy covers", "cover applies")
_NEGATIVE_COVER = ("is not covered", "are not covered", "excluded", "no cover", "does not cover", "not insured")


def _norm(s: str) -> str:
    return re.sub(r"\s+", " ", s.lower())


def _figures(s: str) -> set[str]:
    """Numeric tokens a reader would treat as a term of the policy: limits,
    excesses, periods, percentages."""
    return {m.replace(",", "").rstrip(".") for m in re.findall(r"\d[\d,]*(?:\.\d+)?", s)}


def check_support_deterministic(answer: str, passages: list[str]) -> list[str]:
    """Reproducible checks for an answer claiming more, or less, than its
    passages say. These only flag -- they are heuristics, and the cost of a
    heuristic silently suppressing a correct answer is higher than the cost of
    a caveat."""
    flags: list[str] = []
    a = _norm(answer)
    source = _norm(" ".join(passages))

    passage_is_conditional = any(m in source for m in _CONDITION_MARKERS)
    answer_is_qualified = any(m in a for m in _QUALIFIER_MARKERS)
    if passage_is_conditional and not answer_is_qualified:
        flags.append(
            "the cited wording is conditional (it carries an exception, exclusion or proviso) but the answer states "
            "the position without any qualification"
        )

    ungrounded = sorted(_figures(answer) - _figures(source))
    if ungrounded:
        flags.append(
            f"the answer states figure(s) {', '.join(ungrounded)} that appear in none of the cited passages"
        )

    answer_says_covered = any(m in a for m in _POSITIVE_COVER)
    answer_says_not = any(m in a for m in _NEGATIVE_COVER)
    source_says_covered = any(m in source for m in _POSITIVE_COVER)
    source_says_not = any(m in source for m in _NEGATIVE_COVER)

    if answer_says_covered and not answer_says_not and source_says_not and not source_says_covered:
        flags.append("the answer says the position is covered where the cited wording only says it is not")
    if answer_says_not and not answer_says_covered and source_says_covered and not source_says_not:
        flags.append("the answer says the position is not covered where the cited wording only says it is")

    return flags


_JUDGE_SYSTEM = (
    "You check whether an answer is supported by policy wording. You are given PASSAGES taken from an insurance "
    "policy and an ANSWER written from them. Decide only one thing: do the passages state the answer?\n\n"
    "You have not seen the question, the rest of the policy, or anything else, and you must not use general "
    "knowledge of insurance. If the passages do not say it, it is not supported -- however reasonable it sounds.\n\n"
    "Verdicts:\n"
    '- "supported": everything the answer asserts is stated in the passages.\n'
    '- "partial": the passages state part of it, but the answer drops a condition, exception or proviso the '
    "passages carry, or adds a limit, period, figure or consequence they do not.\n"
    '- "not_supported": the passages do not state the answer, or contradict it.\n\n'
    "Dropping half of a two-part clause is the most important failure to catch. If the wording says cover applies "
    'except in some circumstance, and the answer says only that cover applies, that is "partial" at best.\n\n'
    'Respond with a single JSON object: {"verdict": "...", "reason": "one short sentence naming exactly what the '
    'answer adds, drops or changes"}. No prose outside the JSON.'
)


def judge_support(answer: str, passages: list[str]) -> dict:
    """Isolated entailment check. Returns {"verdict", "reason"}; raises on
    provider failure so the caller can decide how to degrade.

    Note on model choice: this is a nuanced judgement and llama3.2:3b is not
    reliable at it -- in testing it returned "not_supported" on a faithful
    answer with the reason 'adds "a"'. That is why combine_support never lets
    an uncorroborated verdict withhold an answer. If the judge is to carry real
    weight, point it at a capable model even when answers are generated
    locally; it is one short call per question.
    """
    joined = "\n\n".join(f"PASSAGE {i + 1}:\n{p}" for i, p in enumerate(passages))
    raw = chat(_JUDGE_SYSTEM, f"{joined}\n\nANSWER:\n{answer}")
    return {"verdict": _parse_verdict(raw), "reason": _parse_reason(raw)}


def _parse_verdict(raw: str) -> str:
    """Small models emit reason strings containing unescaped quotes, which
    breaks a whole-object json.loads. The verdict is the field decisions rest
    on, so it is read directly and the reason is treated as best-effort prose."""
    try:
        match = re.search(r"\{.*\}", raw, re.DOTALL)
        if match:
            verdict = json.loads(match.group(0)).get("verdict")
            if verdict in ("supported", "partial", "not_supported"):
                return verdict
    except (json.JSONDecodeError, AttributeError):
        pass

    match = re.search(r'"verdict"\s*:\s*"(supported|partial|not_supported)"', raw)
    if match:
        return match.group(1)
    raise ValueError(f"judge returned no usable verdict: {raw[:200]}")


def _parse_reason(raw: str) -> str:
    match = re.search(r'"reason"\s*:\s*"(.*?)"\s*[,}]', raw, re.DOTALL)
    return match.group(1).strip() if match else ""


def combine_support(mode: str, flags: list[str], judged: dict | None) -> dict:
    """Decides what happens to the answer.

    Withholding requires corroboration. A "not_supported" verdict on its own
    does not suppress an answer, because the judge is a model and models are
    wrong: on llama3.2:3b this check rejected a faithful answer for adding the
    word "a". When the code layer also found something concrete -- a dropped
    condition, an invented figure, a flipped polarity -- the two agree and the
    answer goes. When only the judge objects, the answer is kept and marked.

    Mode matters, and for the same reason the confidence thresholds differ: an
    agent can read a caveat and weigh it; a policyholder reading "covered, but
    the wording is conditional" remembers the first word. So customer mode
    withholds anything less than fully supported, while agent mode shows it
    with the concern attached.

    A judge that could not run never causes a block -- a guardrail failing
    closed on a correct answer is its own kind of wrong answer -- but the
    answer is marked as un-rechecked so nothing appears more verified than it is.
    """
    notes = list(flags)
    if judged and judged["verdict"] != "supported" and judged["reason"]:
        notes.append(judged["reason"])

    verdict = judged["verdict"] if judged else None

    if verdict == "not_supported" and flags:
        return {"support": "unsupported", "withhold": True, "notes": notes}

    weak = verdict in ("partial", "not_supported") or bool(flags)
    if not weak:
        return {"support": "supported", "withhold": False, "notes": []}

    if verdict == "not_supported" and not flags:
        notes.append(
            "the wording check disputed this answer but no specific problem could be identified in it -- read the "
            "cited passages before relying on it"
        )
    if judged is None:
        notes.append("not independently re-checked -- the support check could not run")

    return {"support": "weak", "withhold": mode == "customer", "notes": notes}
