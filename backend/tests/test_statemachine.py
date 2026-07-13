import pytest
from app.statemachine import validate_transition, next_states, TransitionError


def test_legal_transitions_pass():
    validate_transition("New", "Triaging", None)
    validate_transition("Triaging", "Confirmed", None)
    validate_transition("Triaging", "False Positive", "not exploitable in our config")
    validate_transition("Confirmed", "In Progress", None)
    validate_transition("In Progress", "Resolved", None)


def test_illegal_transition_rejected():
    with pytest.raises(TransitionError):
        validate_transition("New", "Resolved", None)


def test_false_positive_requires_reason():
    with pytest.raises(TransitionError):
        validate_transition("Triaging", "False Positive", "")
    with pytest.raises(TransitionError):
        validate_transition("Triaging", "False Positive", None)


def test_next_states():
    assert set(next_states("Triaging")) == {"Confirmed", "False Positive"}
    assert next_states("Resolved") == []
