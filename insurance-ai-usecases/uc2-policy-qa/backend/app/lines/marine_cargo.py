from app.lines.types import LineConfig

LINE = LineConfig(
    id="marine_cargo",
    label="Marine Cargo (Institute Cargo Clauses)",
    short_label="Marine Cargo",
    accent_color="#3B5BA5",
    category="primary",
    customer_facing=True,
    document_dir="marine_cargo",
    glossary={
        "ICC": "Institute Cargo Clauses — standard market wording (A, B, or C) defining scope of cargo cover",
        "GA": "General Average — shared loss contribution when sacrifice is made to save a voyage",
        "WAR": "War risks — excluded under ICC(A)/(B)/(C) unless held back-to-back with Institute War Clauses",
    },
    demo_questions=[
        "What is the warehouse-to-warehouse extension period on this cargo policy?",
        "Is theft of an entire container covered under ICC(B)?",
        "What is the deductible for the Marine Cargo MRC?",
    ],
    demo_followups=[
        ("What is the deductible for the Marine Cargo MRC?", "What about for machinery breakdown specifically?"),
    ],
    comparison_partners=["property"],
)
