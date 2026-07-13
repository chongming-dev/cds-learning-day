import json
import random
from datetime import date, timedelta
from sqlmodel import Session
from app.models import Cve, Triage
from app.severity import severity_from_cvss, sla_due_date

_PRODUCTS = ["nginx", "openssl", "log4j", "django", "curl", "kernel", "postgres"]
_BASE = date(2023, 1, 1)


def generate_cves(n: int, seed: int = 42) -> list[Cve]:
    rng = random.Random(seed)
    out = []
    for i in range(n):
        cvss = round(rng.uniform(0.1, 10.0), 1)
        sev = severity_from_cvss(cvss)
        pub = _BASE + timedelta(days=rng.randint(0, 900))
        cid = f"CVE-2024-{1000 + i}"
        prods = rng.sample(_PRODUCTS, rng.randint(1, 3))
        out.append(Cve(
            id=cid,
            description=f"Vulnerability in {prods[0]} allowing impact ({sev}).",
            cvss_score=cvss,
            severity=sev,
            published_date=pub,
            sla_due_date=sla_due_date(pub, sev),
            affected_products=json.dumps(prods),
            references=json.dumps([f"https://nvd.nist.gov/vuln/detail/{cid}"]),
        ))
    return out


def load(engine, n: int = 2000):
    with Session(engine) as s:
        for cve in generate_cves(n, seed=42):
            s.add(cve)
            s.add(Triage(cve_id=cve.id, status="New"))
        s.commit()
