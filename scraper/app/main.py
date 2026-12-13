"""FastAPI service consumed by the Next.js BFF at /api/search.

Run:  .venv\\Scripts\\python -m app.cli serve   (or: uvicorn app.main:app --port 8000)
"""

from __future__ import annotations

from fastapi import FastAPI, Query

from . import db
from .search import search as run_search
from .stores import STORES

app = FastAPI(title="PartHunt India — Scrapling service", version="0.1.0")


@app.get("/health")
def health() -> dict:
    version = "unknown"
    try:
        import scrapling

        version = str(getattr(scrapling, "__version__", "installed"))
    except Exception:
        version = "not installed"
    return {"status": "ok", "scrapling": version, "stores": len(STORES)}


@app.get("/stores")
def stores() -> list[dict]:
    return [
        {
            "id": s.id,
            "name": s.name,
            "short": s.short,
            "domain": s.domain,
            "url": s.url,
            "type": s.type,
            "note": s.note,
            "fetch_mode": s.fetch_mode,
        }
        for s in STORES
    ]


@app.get("/search")
def search(
    q: str = Query(..., min_length=1),
    stores: str | None = None,
    limit_per_store: int = 3,
) -> dict:
    ids = [s.strip() for s in stores.split(",")] if stores else None
    return run_search(q, ids, limit_per_store=min(max(limit_per_store, 1), 10))


@app.get("/history")
def price_history(q: str, store: str | None = None) -> dict:
    rows = db.history(q, store)
    series: dict[str, list[dict]] = {}
    for r in rows:
        series.setdefault(r["store_id"], []).append(
            {"date": r["fetched_at"], "price": r["price"]}
        )
    return {"query": q, "points": rows, "series": series}
