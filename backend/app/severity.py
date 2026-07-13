from datetime import date, timedelta

_WINDOWS = {"Critical": 60, "High": 60, "Medium": 90, "Low": 90}
DUE_SOON_DAYS = 14


def severity_from_cvss(score: float) -> str:
    if score >= 9.0:
        return "Critical"
    if score >= 7.0:
        return "High"
    if score >= 4.0:
        return "Medium"
    return "Low"


def sla_window_days(severity: str) -> int:
    try:
        return _WINDOWS[severity]
    except KeyError:
        raise ValueError(f"Unknown severity {severity!r}; expected one of {list(_WINDOWS)}")


def sla_due_date(published_date: date, severity: str) -> date:
    return published_date + timedelta(days=sla_window_days(severity))


def sla_state(due: date, status: str, today: date) -> str:
    if status == "Resolved":
        return "on_track"
    if today > due:
        return "overdue"
    if today >= due - timedelta(days=DUE_SOON_DAYS):
        return "due_soon"
    return "on_track"
