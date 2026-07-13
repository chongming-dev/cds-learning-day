from datetime import date
from fastapi.testclient import TestClient
from sqlalchemy.pool import StaticPool
from sqlmodel import create_engine
from app.db import init_db
from app.seed import load
from app.main import create_app


def _client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    init_db(engine)
    load(engine, n=50)
    return TestClient(create_app(engine))


def test_list_endpoint():
    c = _client()
    r = c.get("/api/cves?page=1&page_size=10")
    assert r.status_code == 200
    body = r.json()
    assert body["total"] == 50 and len(body["items"]) == 10


def test_detail_404():
    assert _client().get("/api/cves/CVE-NOPE").status_code == 404


def test_triage_legal_flow():
    c = _client()
    cid = c.get("/api/cves?page=1&page_size=1").json()["items"][0]["id"]
    r = c.patch(f"/api/cves/{cid}/triage", json={"status": "Triaging"})
    assert r.status_code == 200 and r.json()["status"] == "Triaging"


def test_triage_illegal_rejected():
    c = _client()
    cid = c.get("/api/cves?page=1&page_size=1").json()["items"][0]["id"]
    r = c.patch(f"/api/cves/{cid}/triage", json={"status": "Resolved"})
    assert r.status_code == 422


def test_false_positive_requires_reason():
    c = _client()
    cid = c.get("/api/cves?page=1&page_size=1").json()["items"][0]["id"]
    c.patch(f"/api/cves/{cid}/triage", json={"status": "Triaging"})
    r = c.patch(f"/api/cves/{cid}/triage", json={"status": "False Positive"})
    assert r.status_code == 422
    ok = c.patch(f"/api/cves/{cid}/triage",
                 json={"status": "False Positive", "false_positive_reason": "n/a config"})
    assert ok.status_code == 200


def test_summary_endpoint():
    r = _client().get("/api/summary")
    assert r.status_code == 200 and r.json()["total"] == 50


def test_bad_query_param_returns_400():
    c = _client()
    r = c.get("/api/cves?page=abc")
    assert r.status_code == 400
