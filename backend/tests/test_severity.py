from datetime import date

import pytest

from app.severity import severity_from_cvss, sla_window_days, sla_due_date, sla_state


def test_severity_from_cvss_bands():
    assert severity_from_cvss(9.5) == "Critical"
    assert severity_from_cvss(9.0) == "Critical"
    assert severity_from_cvss(7.0) == "High"
    assert severity_from_cvss(4.0) == "Medium"
    assert severity_from_cvss(0.1) == "Low"


def test_sla_window_days():
    assert sla_window_days("Critical") == 60
    assert sla_window_days("High") == 60
    assert sla_window_days("Medium") == 90
    assert sla_window_days("Low") == 90


def test_sla_window_days_unknown_severity_raises():
    with pytest.raises(ValueError):
        sla_window_days("Bogus")


def test_sla_due_date():
    assert sla_due_date(date(2024, 1, 1), "Critical") == date(2024, 3, 1)  # +60d


def test_sla_state():
    due = date(2024, 1, 10)
    assert sla_state(due, "In Progress", date(2024, 1, 20)) == "overdue"
    assert sla_state(due, "In Progress", due) == "due_soon"                # on the due date
    assert sla_state(due, "In Progress", date(2024, 1, 5)) == "due_soon"   # within 14d
    assert sla_state(due, "In Progress", date(2023, 12, 1)) == "on_track"
    assert sla_state(due, "Resolved", date(2024, 1, 20)) == "on_track"     # resolved never overdue
