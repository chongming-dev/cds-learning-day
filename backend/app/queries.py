from __future__ import annotations

import json
from datetime import date
from sqlmodel import select
from app.models import Cve, Triage
from app.severity import sla_state
from app.statemachine import next_states

_SORTS = {
    "id": Cve.id, "cvss_score": Cve.cvss_score,
    "published_date": Cve.published_date, "sla_due_date": Cve.sla_due_date,
}


def _row(cve: Cve, tr: Triage, today: date) -> dict:
    return {
        "id": cve.id, "description": cve.description, "cvss_score": cve.cvss_score,
        "severity": cve.severity, "published_date": cve.published_date,
        "sla_due_date": cve.sla_due_date,
        "sla_state": sla_state(cve.sla_due_date, tr.status, today),
        "status": tr.status, "owner": tr.owner,
    }


def list_cves(session, *, page, page_size, search, severity, status, overdue, sort):
    today = date.today()
    q = select(Cve, Triage).join(Triage, Triage.cve_id == Cve.id)
    if search:
        like = f"%{search}%"
        q = q.where((Cve.id.like(like)) | (Cve.description.like(like)))
    if severity:
        q = q.where(Cve.severity == severity)
    if status:
        q = q.where(Triage.status == status)
    if overdue:
        q = q.where(Cve.sla_due_date < today).where(Triage.status != "Resolved")
    col = _SORTS.get(sort, Cve.id)
    q = q.order_by(col)
    all_rows = session.exec(q).all()
    total = len(all_rows)
    start = (page - 1) * page_size
    page_rows = all_rows[start:start + page_size]
    return [_row(c, t, today) for c, t in page_rows], total


def summary(session, today: date) -> dict:
    rows = session.exec(select(Cve, Triage).join(Triage, Triage.cve_id == Cve.id)).all()
    by_sev, by_status = {}, {}
    overdue = due_soon = awaiting = 0
    for c, t in rows:
        by_sev[c.severity] = by_sev.get(c.severity, 0) + 1
        by_status[t.status] = by_status.get(t.status, 0) + 1
        st = sla_state(c.sla_due_date, t.status, today)
        if st == "overdue":
            overdue += 1
        elif st == "due_soon":
            due_soon += 1
        if t.status in ("New", "Triaging"):
            awaiting += 1
    return {"total": len(rows), "by_severity": by_sev, "by_status": by_status,
            "overdue": overdue, "due_soon": due_soon, "awaiting_triage": awaiting}


def get_detail(session, cve_id, today: date) -> dict | None:
    row = session.exec(
        select(Cve, Triage).join(Triage, Triage.cve_id == Cve.id).where(Cve.id == cve_id)
    ).first()
    if not row:
        return None
    c, t = row
    d = _row(c, t, today)
    d["affected_products"] = json.loads(c.affected_products)
    d["references"] = json.loads(c.references)
    d["notes"] = t.notes
    d["false_positive_reason"] = t.false_positive_reason
    d["next_states"] = next_states(t.status)
    return d
