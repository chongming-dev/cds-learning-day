from datetime import date
from sqlmodel import create_engine, Session
from app.db import init_db
from app.seed import load
from app.queries import list_cves, summary, get_detail

TODAY = date(2025, 1, 1)


def _session():
    engine = create_engine("sqlite://")
    init_db(engine)
    load(engine, n=100)
    return Session(engine)


def test_list_pagination_and_total():
    with _session() as s:
        rows, total = list_cves(s, page=1, page_size=10, search=None,
                                severity=None, status=None, overdue=None, sort="id")
        assert total == 100
        assert len(rows) == 10


def test_list_filter_severity():
    with _session() as s:
        rows, total = list_cves(s, page=1, page_size=200, search=None,
                                severity="Critical", status=None, overdue=None, sort="id")
        assert all(r["severity"] == "Critical" for r in rows)
        assert total == len(rows)


def test_summary_shape():
    with _session() as s:
        out = summary(s, TODAY)
        assert out["total"] == 100
        assert set(out["by_severity"]) <= {"Critical", "High", "Medium", "Low"}
        assert out["awaiting_triage"] == 100  # all New after seed


def test_get_detail_includes_next_states():
    with _session() as s:
        rows, _ = list_cves(s, page=1, page_size=1, search=None, severity=None,
                            status=None, overdue=None, sort="id")
        detail = get_detail(s, rows[0]["id"], TODAY)
        assert detail["next_states"] == ["Triaging"]
        assert "references" in detail
