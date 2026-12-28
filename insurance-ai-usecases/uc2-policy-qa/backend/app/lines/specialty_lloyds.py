from app.lines.types import LineConfig

LINE = LineConfig(
    id="specialty_lloyds",
    label="Specialty Lines (Lloyd's Syndicate Binder)",
    short_label="Specialty/Lloyd's",
    accent_color="#9333EA",
    category="primary",
    customer_facing=True,
    document_dir="specialty_lloyds",
    glossary={
        "Binder": "Binding authority delegating a syndicate's underwriting to a coverholder within stated terms",
        "K&R": "Kidnap & Ransom — specialty peril grant, response-consultant costs typically included",
        "Line slip": "Multi-syndicate agreement sharing a specialty risk under one set of terms",
    },
    demo_questions=[
        "What is the limit of liability under this Lloyd's specialty binder?",
        "Are response consultant fees included within or in addition to the K&R limit?",
        "What territories does this binding authority extend to?",
    ],
    demo_followups=[
        ("What is the limit of liability under this Lloyd's specialty binder?", "Is that limit inclusive of response consultant costs or separate?"),
    ],
    comparison_partners=["property"],
)
