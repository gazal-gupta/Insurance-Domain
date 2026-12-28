from app.lines.types import LineConfig

LINE = LineConfig(
    id="directors_officers",
    label="Directors & Officers Liability",
    short_label="D&O",
    accent_color="#B45309",
    category="primary",
    customer_facing=True,
    document_dir="directors_officers",
    glossary={
        "Side A": "Cover for individual directors/officers when the company cannot indemnify them",
        "Side B": "Reimbursement to the company when it does indemnify a director/officer",
        "Side C": "Entity/securities cover for the company itself",
        "Presumptive indemnification": "Statutory or bylaw presumption that the company will indemnify its officers",
    },
    demo_questions=[
        "Does this D&O policy include Side A, B, and C cover?",
        "Is a regulatory investigation covered before formal charges are filed?",
        "What is the retention that applies to Side B claims?",
    ],
    demo_followups=[
        ("Does this D&O policy include Side A, B, and C cover?", "What's excluded from Side C entity cover specifically?"),
    ],
    comparison_partners=["professional_indemnity"],
)
