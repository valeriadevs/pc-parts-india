"""CLI entrypoint.

Live scrape one query:
    .venv\\Scripts\\python -m app.cli "RTX 5070" --store kryptronix --limit 3

Serve the API the web app talks to:
    .venv\\Scripts\\python -m app.cli serve --port 8000
"""

from __future__ import annotations

import argparse
import json

from .search import search
from .stores import BY_ID, STORES


def main() -> None:
    ap = argparse.ArgumentParser(prog="parthunt-scraper")
    ap.add_argument("query", nargs="?", help='Part to search, e.g. "RTX 5070"')
    ap.add_argument("--store", action="append", choices=list(BY_ID), dest="stores")
    ap.add_argument("--limit", type=int, default=3, help="Max offers per store")
    ap.add_argument("--serve", action="store_true", help="Run the FastAPI service")
    ap.add_argument("--port", type=int, default=8000)
    args = ap.parse_args()

    if args.serve:
        import uvicorn

        uvicorn.run("app.main:app", host="127.0.0.1", port=args.port, reload=False)
        return

    if not args.query:
        print("Stores:", ", ".join(s.id for s in STORES))
        ap.print_help()
        return

    result = search(args.query, args.stores, limit_per_store=args.limit)
    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
