"""State machine for store approval transitions."""

ALLOWED_TRANSITIONS = {
    "pending": {"approved", "rejected"},
    "rejected": {"pending"},
    "approved": set(),
}


def can_transition(current: str, target: str) -> bool:
    return target in ALLOWED_TRANSITIONS.get(current, set())
