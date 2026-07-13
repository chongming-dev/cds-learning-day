from __future__ import annotations

from datetime import date, datetime
from sqlmodel import SQLModel, Field


class Cve(SQLModel, table=True):
    id: str = Field(primary_key=True)
    description: str
    cvss_score: float
    severity: str
    published_date: date
    sla_due_date: date
    affected_products: str = "[]"   # JSON-encoded list
    references: str = "[]"          # JSON-encoded list


class Triage(SQLModel, table=True):
    cve_id: str = Field(primary_key=True, foreign_key="cve.id")
    status: str = "New"
    owner: str | None = None
    false_positive_reason: str | None = None
    notes: str | None = None
    updated_at: datetime = Field(default_factory=datetime.utcnow)
