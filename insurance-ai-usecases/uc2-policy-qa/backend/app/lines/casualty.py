from app.lines.types import LineConfig

LINE = LineConfig(
    id="casualty",
    label="General Casualty / Liability",
    short_label="Casualty",
    accent_color="#DC2626",
    category="primary",
    customer_facing=True,
    document_dir="casualty",
    glossary={
        "CGL": "Commercial General Liability — the base bodily injury/property damage peril grant",
        "Occurrence basis": "Cover triggered by when the injury/damage happened, regardless of when claimed",
        "Products-completed operations": "Cover for injury/damage arising from products or completed work after handover",
    },
    demo_questions=[
        "What is the products liability limit under this casualty policy?",
        "Is this policy written on an occurrence or claims-made basis?",
        "What is the self-insured retention per occurrence?",
    ],
    demo_followups=[
        ("What is the products liability limit under this casualty policy?", "Does that limit apply per occurrence or in the aggregate?"),
    ],
    comparison_partners=["property"],
)
