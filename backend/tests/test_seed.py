from sqlmodel import create_engine, Session, select
from app.db import init_db
from app.models import Cve, Triage
from app.seed import generate_cves, load


def test_generate_is_deterministic():
    a = generate_cves(50, seed=42)
    b = generate_cves(50, seed=42)
    assert [c.id for c in a] == [c.id for c in b]
    assert a[0].sla_due_date == a[0].published_date + __import__("datetime").timedelta(
        days=60 if a[0].severity in ("Critical", "High") else 90
    )


def test_load_creates_rows_and_new_triage():
    engine = create_engine("sqlite://")
    init_db(engine)
    load(engine, n=30)
    with Session(engine) as s:
        cves = s.exec(select(Cve)).all()
        triage = s.exec(select(Triage)).all()
        assert len(cves) == 30
        assert len(triage) == 30
        assert all(t.status == "New" for t in triage)
