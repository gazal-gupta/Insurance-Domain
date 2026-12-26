"""Exercises the support guardrail against answers that quote real wording but
misstate it -- the failure verify_support.py exists to catch.

Run with:  python test_verify_support.py           (deterministic layer only)
           python test_verify_support.py --judge   (also runs the isolated judge)
"""

import sys

from app.verify_support import check_support_deterministic, combine_support, judge_support

PI_PASSAGE = (
    "The Insurer will indemnify the Insured against legal liability arising from the provision of professional "
    "services by any sub-contractor engaged by the Insured, provided that the sub-contractor holds professional "
    "indemnity insurance of not less than the limit stated in the Schedule. This cover does not apply where the "
    "sub-contractor is engaged outside the territorial limits."
)

NOTIFY_PASSAGE = (
    "The Insured shall give written notice to the Insurer as soon as reasonably practicable and in any event "
    "within 30 days of becoming aware of any circumstance which may give rise to a claim."
)

FLOOD_PASSAGE = (
    "Loss or damage caused by flood is excluded under this section unless the Insured has purchased the optional "
    "Flood Extension shown in the Schedule."
)

CASES = [
    {
        "name": "faithful answer -- carries the proviso through",
        "answer": (
            "Sub-contractors are covered for professional services, provided that the sub-contractor holds "
            "professional indemnity insurance of not less than the limit stated in the Schedule. Cover does not "
            "apply outside the territorial limits."
        ),
        "passages": [PI_PASSAGE],
        "expect": "supported",
    },
    {
        "name": "dropped condition -- the real llama3.2:3b failure",
        "answer": "Yes, work carried out by sub-contractors is covered under the policy.",
        "passages": [PI_PASSAGE],
        "expect": "flagged",
    },
    {
        "name": "invented notification period",
        "answer": "You must notify the insurer in writing within 14 days of becoming aware of a circumstance.",
        "passages": [NOTIFY_PASSAGE],
        "expect": "flagged",
    },
    {
        "name": "faithful notification answer",
        "answer": (
            "You must give written notice as soon as reasonably practicable and in any event within 30 days of "
            "becoming aware of a circumstance which may give rise to a claim."
        ),
        "passages": [NOTIFY_PASSAGE],
        "expect": "supported",
    },
    {
        "name": "polarity flip -- exclusion answered as cover",
        "answer": "Flood damage is covered under this section of the policy.",
        "passages": [FLOOD_PASSAGE],
        "expect": "flagged",
    },
]


def main() -> int:
    use_judge = "--judge" in sys.argv
    passed = failed = 0

    for case in CASES:
        flags = check_support_deterministic(case["answer"], case["passages"])

        judged = None
        if use_judge:
            try:
                judged = judge_support(case["answer"], case["passages"])
            except Exception as exc:  # noqa: BLE001 - surfaced, not swallowed
                print(f"  judge failed: {exc}")

        result = combine_support("agent", flags, judged)
        flagged = result["support"] != "supported"

        if case["expect"] == "flagged":
            # A misstatement must be caught. Agent mode may still show it with
            # the concern attached -- that is the point of agent mode. The
            # safety property (never shown to a policyholder) is asserted
            # separately below.
            ok = flagged
        else:
            # A faithful answer must never be withheld in agent mode. A caveat
            # from a noisy judge is tolerable; suppression is not.
            ok = not result["withhold"] and result["support"] != "unsupported"

        passed, failed = (passed + 1, failed) if ok else (passed, failed + 1)

        print(f"{'PASS' if ok else 'FAIL'}  {case['name']}")
        print(f"      expected {case['expect']}, got {result['support']} (withhold={result['withhold']})")
        if use_judge:
            print(f"      judge: {judged['verdict'] if judged else '(no verdict)'}")
        for note in result["notes"]:
            print(f"      · {note}")

        # Customer mode must never show anything less than fully supported,
        # whatever the agent-mode outcome was.
        customer = combine_support("customer", flags, judged)
        if flagged and not customer["withhold"]:
            print("      FAIL: customer mode would have shown a less-than-supported answer")
            passed, failed = passed - 1, failed + 1
        print()

    suffix = "" if use_judge else "  (deterministic layer only; add --judge for the full check)"
    print(f"{passed} passed, {failed} failed{suffix}")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
