from app.lines.types import LineConfig
from app.lines import (
    marine_cargo,
    cyber,
    professional_indemnity,
    directors_officers,
    quota_share_treaty,
    xl_treaty,
    property_line,
    casualty,
    energy,
    specialty_lloyds,
)

# Adding an 11th product line means writing one of these modules and
# registering it here -- no other pipeline/API/frontend code needs to change.
LINES: dict[str, LineConfig] = {
    m.LINE.id: m.LINE
    for m in (
        marine_cargo,
        cyber,
        professional_indemnity,
        directors_officers,
        quota_share_treaty,
        xl_treaty,
        property_line,
        casualty,
        energy,
        specialty_lloyds,
    )
}

LINE_LIST: list[LineConfig] = list(LINES.values())


def get_line(line_id: str) -> LineConfig:
    line = LINES.get(line_id)
    if line is None:
        raise KeyError(f"Unknown product line: {line_id}")
    return line


def customer_facing_lines() -> list[LineConfig]:
    return [line for line in LINE_LIST if line.customer_facing]
