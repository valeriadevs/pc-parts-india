"""Orchestrates one search across stores: fetch (Scrapling) -> parse -> snapshot."""

from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone

from . import db
from .fetcher import fetch_html
from .parser import parse_offers
from .stores import BY_ID, STORES, search_url


def scrape_store(store_id: str, query: str, limit: int = 3) -> dict:
    store = BY_ID[store_id]
    url = search_url(store, query)
    try:
        html_text = fetch_html(url, store.fetch_mode)
        offers = parse_offers(html_text, url, store_id, limit=limit, query=query)
        return {"store": store_id, "status": "ok", "count": len(offers), "offers": offers}
    except Exception as e:  # noqa: BLE001 - per-store isolation for the UI
        return {"store": store_id, "status": "error", "count": 0, "error": str(e)[:300], "offers": []}


def search(query: str, store_ids: list[str] | None = None, limit_per_store: int = 3) -> dict:
    ids = [s.id for s in STORES] if not store_ids else [i for i in store_ids if i in BY_ID]
    results: list[dict] = []
    with ThreadPoolExecutor(max_workers=4) as ex:
        futures = {ex.submit(scrape_store, sid, query, limit_per_store): sid for sid in ids}
        for fut in as_completed(futures):
            results.append(fut.result())

    by_id = {r["store"]: r for r in results}
    ordered = [by_id[s] for s in ids if s in by_id]
    offers = [o for r in ordered for o in r.get("offers", [])]
    saved = 0
    try:
        saved = db.save_offers(query, offers)
    except Exception:  # noqa: BLE001 - history is best-effort
        saved = 0
    return {
        "query": query,
        "fetched_at": datetime.now(timezone.utc).isoformat(),
        "offers": offers,
        "stores": [
            {"store": r["store"], "status": r["status"], "count": r.get("count", 0), "error": r.get("error")}
            for r in ordered
        ],
        "snapshots_saved": saved,
    }
