from dataclasses import dataclass, field
from typing import Literal

Category = Literal["primary", "reinsurance_treaty"]


@dataclass
class LineConfig:
    """Everything a product line needs to plug into the generic RAG
    pipeline. Adding an 11th line means writing one of these and a folder
    of wordings under data/documents/<id>/ -- ingestion, retrieval,
    comparison, and the frontend line picker are all driven by this
    registry, never touched per line."""

    id: str
    label: str
    short_label: str
    accent_color: str  # hex, badge color in doc list / Explain Panel
    category: Category
    customer_facing: bool  # False => never retrievable/visible in Customer mode
    document_dir: str  # relative to backend/data/documents/

    glossary: dict[str, str] = field(default_factory=dict)
    demo_questions: list[str] = field(default_factory=list)
    demo_followups: list[tuple[str, str]] = field(default_factory=list)
    comparison_partners: list[str] = field(default_factory=list)
