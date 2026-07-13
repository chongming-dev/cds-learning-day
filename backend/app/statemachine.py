LEGAL_TRANSITIONS = {
    "New": {"Triaging"},
    "Triaging": {"Confirmed", "False Positive"},
    "Confirmed": {"In Progress"},
    "In Progress": {"Resolved"},
    "False Positive": set(),
    "Resolved": set(),
}


class TransitionError(Exception):
    def __init__(self, message: str):
        super().__init__(message)
        self.message = message


def next_states(current: str) -> list[str]:
    return sorted(LEGAL_TRANSITIONS.get(current, set()))


def validate_transition(current, new, false_positive_reason):
    if new not in LEGAL_TRANSITIONS.get(current, set()):
        raise TransitionError(f"Illegal transition {current} -> {new}")
    if new == "False Positive" and not (false_positive_reason or "").strip():
        raise TransitionError("false_positive_reason is required")
