from app.lines.types import LineConfig

LINE = LineConfig(
    id="energy",
    label="Energy & Power",
    short_label="Energy",
    accent_color="#EA580C",
    category="primary",
    customer_facing=True,
    document_dir="energy",
    glossary={
        "OEE": "Operator's Extra Expense — cover for control-of-well and redrilling costs after a blowout",
        "S&P": "Sudden and Accidental Pollution — pollution peril grant, gradual pollution excluded",
        "CBI": "Contingent Business Interruption — loss following damage to a named dependency such as a pipeline",
    },
    demo_questions=[
        "Does the energy policy cover control-of-well costs after a blowout?",
        "What is the sub-limit for sudden and accidental pollution cleanup?",
        "Is business interruption cover contingent on damage to a specific named pipeline?",
    ],
    demo_followups=[
        ("Does the energy policy cover control-of-well costs after a blowout?", "What's the sub-limit specifically for redrilling expense?"),
    ],
    comparison_partners=["property"],
)
