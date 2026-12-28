from app.lines.types import LineConfig

LINE = LineConfig(
    id="quota_share_treaty",
    label="Quota Share Reinsurance Treaty",
    short_label="Quota Share",
    accent_color="#334155",
    category="reinsurance_treaty",
    customer_facing=False,
    document_dir="quota_share_treaty",
    glossary={
        "Ceding commission": "Commission the reinsurer pays the cedant to cover acquisition/admin costs",
        "AOA": "Acceptance of Authority — the cedant's binding authority limits under the treaty",
    },
    demo_questions=[
        "What is the cession percentage under the Quota Share treaty?",
        "What is the ceding commission rate?",
        "What is the retention the cedant keeps net of the quota share cession?",
    ],
    demo_followups=[
        ("What is the cession percentage under the Quota Share treaty?", "What about the ceding commission on that same book?"),
    ],
    comparison_partners=["xl_treaty"],
)
