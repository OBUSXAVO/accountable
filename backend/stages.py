"""Pipeline stages, their order and their default probability."""

STAGES = ["new", "qualified", "proposal", "negotiation", "won", "lost"]
OPEN_STAGES = ["new", "qualified", "proposal", "negotiation"]
CLOSED_STAGES = ["won", "lost"]
FUNNEL_STAGES = ["new", "qualified", "proposal", "negotiation", "won"]

NAMES = {
    "new": "Nuevo",
    "qualified": "Cualificado",
    "proposal": "Propuesta",
    "negotiation": "Negociación",
    "won": "Ganado",
    "lost": "Perdido",
}

PROBABILITY = {
    "new": 10,
    "qualified": 25,
    "proposal": 50,
    "negotiation": 75,
    "won": 100,
    "lost": 0,
}

INDUSTRIES = [
    "Software",
    "Manufactura",
    "Salud",
    "Retail",
    "Logística",
    "Finanzas",
    "Educación",
    "Energía",
]

CONTACT_STATUSES = ["lead", "qualified", "customer"]
ACTIVITY_TYPES = ["note", "call", "email"]


def is_open(stage: str) -> bool:
    return stage in OPEN_STAGES


def stage_change_text(from_stage: str, to_stage: str) -> str:
    return f"Movido de {NAMES[from_stage]} a {NAMES[to_stage]}"
