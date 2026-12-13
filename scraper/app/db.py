"""SQLite price-snapshot store. Every live scrape appends observations;
the frontend history charts read these back via /history."""

from __future__ import annotations

import sqlite3
import threading
from datetime import datetime, timezone
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent.parent / "observations.db"
_lock = threading.Lock()


def _conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS observations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            query TEXT NOT NULL,
            store_id TEXT NOT NULL,
            title TEXT NOT NULL,
            price INTEGER NOT NULL,
            mrp INTEGER,
            url TEXT,
            in_stock INTEGER NOT NULL DEFAULT 1,
            fetched_at TEXT NOT NULL
        )
        """
    )
    return conn


def save_offers(query: str, offers: list[dict]) -> int:
    if not offers:
        return 0
    now = datetime.now(timezone.utc).isoformat()
    with _lock, _conn() as conn:
        conn.executemany(
            "INSERT INTO observations (query, store_id, title, price, mrp, url, in_stock, fetched_at) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [
                (
                    query,
                    o["store_id"],
                    o["title"],
                    int(o["price"]),
                    int(o.get("mrp") or o["price"]),
                    o.get("url"),
                    1 if o.get("in_stock", True) else 0,
                    now,
                )
                for o in offers
            ],
        )
    return len(offers)


def history(query: str, store_id: str | None = None) -> list[dict]:
    sql = "SELECT store_id, price, fetched_at FROM observations WHERE lower(query) = lower(?)"
    params: list = [query]
    if store_id:
        sql += " AND store_id = ?"
        params.append(store_id)
    sql += " ORDER BY fetched_at ASC"
    with _lock, _conn() as conn:
        rows = conn.execute(sql, params).fetchall()
    return [dict(r) for r in rows]
