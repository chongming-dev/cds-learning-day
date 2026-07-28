# CVE Management

A dashboard for browsing a local dataset of CVEs, viewing their details, and
driving a remediation workflow. It triages each CVE, identifies false positives
with justification, and tracks severity-based SLA deadlines so vulnerabilities
are resolved within a stipulated window.

## Summary

The app lets you browse, search, and filter a paginated list of CVEs, drill into
a single CVE, and move it through an explicit triage workflow. The **backend is
authoritative** for all workflow rules — a single state-machine function is the
source of truth for legal status transitions, the false-positive-reason
requirement, and SLA date computation. The UI only ever offers the *legal* next
actions; the backend rejects anything illegal regardless of what the UI sends.

**Features**

- Browse / search / filter a paginated, sortable list of CVEs (server-side).
- View full detail for a single CVE (description, affected products, references,
  dates).
- Triage workflow with an explicit false-positive decision (reason required).
- Severity-based SLA deadlines with overdue / due-soon tracking.
- Dashboard summary tiles (totals, counts by severity and status, overdue,
  awaiting triage).

**Workflow (state machine)**

```
New → Triaging → (Confirmed | False Positive)
Confirmed → In Progress → Resolved
```

Illegal transitions (e.g. `New → Resolved`) are rejected. `False Positive`
requires a non-empty reason and keeps the CVE on record while removing it from
the active workplan.

**SLA windows** (clock starts at the CVE's published date):

| Severity          | Window  |
| ----------------- | ------- |
| Critical / High   | 60 days |
| Medium / Low      | 90 days |

A CVE is **overdue** when `now > sla_due_date` and its status is not `Resolved`.

### Architecture

- **Backend:** Python + FastAPI, SQLite via SQLModel/SQLAlchemy. Filtering,
  pagination, and sorting run against the database so the dataset stays fast.
- **Frontend:** React + Vite + TanStack Query. A small API client module talks to
  the backend; after a triage update, the list and summary refresh.
- **Data:** a deterministically generated sample dataset (fixed seed) loaded into
  SQLite. Triage state is persisted durably across sessions.

```
backend/          FastAPI app + SQLite
  app/
    main.py       API routes (create_app factory)
    models.py     Cve + Triage SQLModel tables
    queries.py    list / detail / summary queries
    statemachine.py  legal transitions + FP-reason rule (source of truth)
    severity.py   CVSS → severity + SLA due date
    seed.py       deterministic sample-data generator
  tests/          pytest (backend, 22 tests)
frontend/         React + Vite
  src/
    components/   dashboard, table, detail drawer, triage panel
    api/          API client
    lib/          formatting / SLA helpers
```

### API

- `GET  /api/cves` — paginated, filterable list. Params: `page`, `page_size`,
  `search`, `severity`, `status`, `overdue`, `sort`.
- `GET  /api/cves/{id}` — full detail including triage state.
- `PATCH /api/cves/{id}/triage` — update status / owner / notes; validates the
  transition and enforces the false-positive reason.
- `GET  /api/summary` — counts by status and severity, plus overdue / due-soon.

Errors: `404` unknown CVE, `422` illegal transition or missing FP reason, `400`
bad query params.

## Built with Superpowers SDD

This project was built end-to-end using the **Superpowers spec-driven
development (SDD)** workflow — a sequence of skills that take a rough idea to a
reviewed, merge-ready branch through explicit design, planning, and per-task
review checkpoints rather than ad-hoc coding.

The flow used here:

1. **Brainstorming** — Socratic refinement of the idea into an agreed design.
   → [`docs/superpowers/specs/2026-07-13-cve-management-design.md`](docs/superpowers/specs/2026-07-13-cve-management-design.md)
2. **Writing plans** — the design broken into a detailed, ordered implementation
   plan of independent tasks.
   → [`docs/superpowers/plans/2026-07-13-cve-management.md`](docs/superpowers/plans/2026-07-13-cve-management.md)
3. **Subagent-driven development** — each task implemented with test-driven
   development, then a two-stage review (spec compliance, then code quality)
   before its commit.
4. **Requesting / receiving code review** — a whole-branch review at the end;
   fixes applied before the branch was declared merge-ready.

The artifacts of the run — per-task briefs, reports, per-commit review diffs, and
the running progress log — live under [`.superpowers/sdd/`](.superpowers/sdd/)
(git-ignored). The design and plan are checked in under
[`docs/superpowers/`](docs/superpowers/).

Result of the run: **backend 22/22 tests, frontend 8/8 tests, clean production
build**, workflow / SLA / error-code behaviour verified end-to-end.

The skills used are summarized in [`superpowers.md`](superpowers.md).

## Running the project

**Prerequisites:** Python 3.11+ and Node.js 18+.

The app has two processes: the FastAPI backend on port `8000` and the Vite dev
server on port `5173`. The frontend proxies `/api` to the backend, so open the
**frontend** URL in your browser.

### 1. Backend

```bash
cd backend

# create a virtualenv and install deps (first time only)
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# seed the SQLite database (first time only — cve.db is not committed)
python -c "from app.db import get_engine, init_db; from app.seed import load; e = get_engine(); init_db(e); load(e)"

# run the API (http://127.0.0.1:8000, docs at /docs)
uvicorn app.main:app --reload --port 8000
```

The seed step generates a deterministic dataset of 2000 CVEs into
`backend/cve.db`. Skip it on later runs — the database persists.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install                         # first time only
npm run dev                         # http://localhost:5173
```

Then open **http://localhost:5173** in your browser.

### Tests

```bash
# backend
cd backend && source .venv/bin/activate && pytest

# frontend
cd frontend && npm test
```
