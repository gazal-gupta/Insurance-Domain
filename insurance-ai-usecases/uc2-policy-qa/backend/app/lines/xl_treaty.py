from app.lines.types import LineConfig

LINE = LineConfig(
    id="xl_treaty",
    label="Excess of Loss (XL) Reinsurance Treaty",
    short_label="XL Treaty",
    accent_color="#1E293B",
    category="reinsurance_treaty",
    customer_facing=False,
    document_dir="xl_treaty",
    glossary={
        "XL": "Excess of Loss — reinsurer pays losses above the cedant's retention up to the treaty limit",
        "Retention": "The layer of loss the cedant retains before the XL treaty responds",
        "Reinstatement": "Restoring treaty limit after a loss erodes it, usually at an additional premium",
        "AGCL": "Aggregate Loss Limit — total ceded losses the reinsurer will pay across all events in a period",
    },
    demo_questions=[
        "What is the retention on the XL reinsurance treaty?",
        "How many reinstatements does the treaty provide?",
        "What is the annual aggregate limit under the XL treaty?",
    ],
    demo_followups=[
        ("What is the retention on the XL reinsurance treaty?", "How does that compare to the retention on the property XL layer specifically?"),
    ],
    comparison_partners=["quota_share_treaty"],
)
