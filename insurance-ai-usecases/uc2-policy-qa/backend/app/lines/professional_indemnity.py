from app.lines.types import LineConfig

LINE = LineConfig(
    id="professional_indemnity",
    label="Professional Indemnity",
    short_label="PI",
    accent_color="#7C3AED",
    category="primary",
    customer_facing=True,
    document_dir="professional_indemnity",
    glossary={
        "Claims-made": "Cover triggered by when a claim is first made against the insured, not when the act occurred",
        "Retroactive date": "The date before which no cover applies, even for claims made during the policy period",
        "ERP": "Extended Reporting Period (run-off cover) following non-renewal or cancellation",
    },
    demo_questions=[
        "What is the retroactive date on this PI policy?",
        "Does the policy cover claims arising from a subcontracted deliverable?",
        "What is the extended reporting period if the policy is not renewed?",
    ],
    demo_followups=[
        ("What is the retroactive date on this PI policy?", "And what's the run-off period if we don't renew?"),
    ],
    comparison_partners=["directors_officers"],
)
