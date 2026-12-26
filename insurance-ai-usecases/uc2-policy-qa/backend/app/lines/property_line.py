from app.lines.types import LineConfig

LINE = LineConfig(
    id="property",
    label="Commercial Property",
    short_label="Property",
    accent_color="#16A34A",
    category="primary",
    customer_facing=True,
    document_dir="property",
    glossary={
        "AOP": "All Risks of Physical Loss or Damage — the base peril grant",
        "BI": "Business Interruption — loss of income/increased cost of working following covered damage",
        "Flood zone": "Hazard classification used to apply flood sub-limits and deductibles",
        "Replacement cost": "Valuation basis paying to replace with new property of like kind, no depreciation deduction",
    },
    demo_questions=[
        "What is the flood sub-limit on this property policy?",
        "Is the building valued on a replacement cost or actual cash value basis?",
        "What is the business interruption indemnity period?",
    ],
    demo_followups=[
        ("What is the flood sub-limit on this property policy?", "Is that sub-limit annual aggregate or per occurrence?"),
    ],
    comparison_partners=["marine_cargo"],
)
