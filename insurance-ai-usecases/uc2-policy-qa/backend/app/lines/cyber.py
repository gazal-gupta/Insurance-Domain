from app.lines.types import LineConfig

LINE = LineConfig(
    id="cyber",
    label="Cyber Liability",
    short_label="Cyber",
    accent_color="#0891B2",
    category="primary",
    customer_facing=True,
    document_dir="cyber",
    glossary={
        "BI": "Business Interruption — loss of income following a covered network security failure",
        "PCI-DSS": "Payment Card Industry Data Security Standard — referenced in the compliance-costs sub-limit",
        "MFA": "Multi-Factor Authentication — a stated eligibility condition, not just an underwriting question",
        "Ransomware": "Malicious encryption of the insured's systems demanding payment for a decryption key",
    },
    demo_questions=[
        "Does this cyber policy cover ransomware payments?",
        "What is the waiting period before business interruption cover attaches?",
        "Is a social-engineering fraud loss covered or does it fall under crime cover?",
    ],
    demo_followups=[
        ("Does this cyber policy cover ransomware payments?", "Is there a sub-limit specifically for the ransom payment itself?"),
    ],
    comparison_partners=["professional_indemnity"],
)
