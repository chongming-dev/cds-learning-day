from datetime import date, datetime
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlmodel import Session
import app.db as db
from app.models import Triage
from app.queries import list_cves, summary, get_detail
from app.statemachine import validate_transition, TransitionError


class TriageUpdate(BaseModel):
    status: str | None = None
    owner: str | None = None
    notes: str | None = None
    false_positive_reason: str | None = None


def create_app(engine=None) -> FastAPI:
    # Use the passed engine directly in a closure so in-memory test engines work.
    # db._engines is a dict cache keyed by URL — setting db._engine won't work.
    # Instead we capture the engine in the session dependency.
    _engine = engine  # captured by the closure below

    app = FastAPI(title="CVE Management")

    @app.exception_handler(RequestValidationError)
    async def _query_param_error(request, exc):
        has_query = any(e["loc"][0] == "query" for e in exc.errors())
        return JSONResponse(
            status_code=400 if has_query else 422,
            content={"detail": exc.errors()},
        )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_methods=["*"],
        allow_headers=["*"],
    )

    def session():
        resolved = _engine if _engine is not None else db.get_engine()
        with Session(resolved) as s:
            yield s

    @app.get("/api/cves")
    def cves(
        page: int = Query(1, ge=1),
        page_size: int = Query(25, ge=1, le=200),
        search: str | None = None,
        severity: str | None = None,
        status: str | None = None,
        overdue: bool | None = None,
        sort: str = "id",
        s: Session = Depends(session),
    ):
        items, total = list_cves(
            s,
            page=page,
            page_size=page_size,
            search=search,
            severity=severity,
            status=status,
            overdue=overdue,
            sort=sort,
        )
        return {"items": items, "total": total, "page": page, "page_size": page_size}

    @app.get("/api/cves/{cve_id}")
    def detail(cve_id: str, s: Session = Depends(session)):
        d = get_detail(s, cve_id, date.today())
        if d is None:
            raise HTTPException(status_code=404, detail="CVE not found")
        return d

    @app.patch("/api/cves/{cve_id}/triage")
    def triage(cve_id: str, body: TriageUpdate, s: Session = Depends(session)):
        tr = s.get(Triage, cve_id)
        if tr is None:
            raise HTTPException(status_code=404, detail="CVE not found")
        if body.status is not None and body.status != tr.status:
            try:
                validate_transition(tr.status, body.status, body.false_positive_reason)
            except TransitionError as e:
                raise HTTPException(status_code=422, detail=str(e))
            tr.status = body.status
        if body.owner is not None:
            tr.owner = body.owner
        if body.notes is not None:
            tr.notes = body.notes
        if body.false_positive_reason is not None:
            tr.false_positive_reason = body.false_positive_reason
        tr.updated_at = datetime.utcnow()
        s.add(tr)
        s.commit()
        return get_detail(s, cve_id, date.today())

    @app.get("/api/summary")
    def summary_ep(s: Session = Depends(session)):
        return summary(s, date.today())

    return app


app = create_app()
