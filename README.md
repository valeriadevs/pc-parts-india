# PartHunt India

PC-parts price comparison across 11 Indian stores, powered by
[Scrapling](https://github.com/D4Vinci/Scrapling) crawls and visualized with
[Bklit UI](https://github.com/bklit/bklit-ui) charts (shadcn registry) on a
Next.js + shadcn/ui frontend.

## Stores tracked

| Store | Domain | Type |
|---|---|---|
| Vedant Computers | vedantcomputers.com | Dedicated |
| MDComputers | mdcomputers.in | Dedicated |
| PrimeABGB | primeabgb.com | Dedicated |
| EliteHubs | elitehubs.com | Dedicated |
| PC Studio (Ankit Infotech) | pcstudio.in | Dedicated |
| The IT Depot | theitdepot.com | Dedicated |
| Computech Store | computechstore.in | Dedicated |
| Vishal Peripherals | vishalperipherals.com | Dedicated |
| **Kryptronix Gaming** | **kryptronix.in** | Dedicated — Nehru Place, New Delhi custom builds; now also sells individual components |
| Amazon India | amazon.in | Marketplace (stealth fetcher) |
| Flipkart | flipkart.com | Marketplace (stealth fetcher) |

## Architecture

```
Next.js dashboard ──/api/search──▶ FastAPI (scraper/) ──▶ Scrapling ──▶ store search pages
       ▲                                  │
       │ demo snapshot (seeded)           └─▶ SQLite observations.db (price history)
       └─ live offers replace the selected part
```

- `src/lib/stores.ts` — store registry + deterministic demo offers/history so the
  dashboard is alive before any crawl. Live results replace the selected part.
- `src/components/price-charts.tsx` — Bklit compositions: bar (price by store),
  line (history), area (cheapest vs median), pie/donut (in-stock share),
  gauge (discount vs MRP), radar (store value/stock/stability), sparklines (KPIs).
- `scraper/app/` — `stores.py` registry, `fetcher.py` (Scrapling `Fetcher` /
  `StealthyFetcher`), `parser.py` (Scrapling Selector + regex fallback),
  `search.py` (concurrent per-store crawl), `db.py` (SQLite snapshots),
  `main.py` (FastAPI), `cli.py` (CLI + server).

## Run it

Frontend (terminal 1):

```powershell
npm install
npm run dev        # http://localhost:3000
```

Scraper service (terminal 2, first time only for the venv):

```powershell
cd scraper
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m scrapling install   # browser deps for StealthyFetcher (Amazon/Flipkart)
.venv\Scripts\python -m app.cli serve --port 8000
```

Then hit **“Live scrape with Scrapling”** in the UI, or from the CLI:

```powershell
cd scraper
.venv\Scripts\python -m app.cli "RTX 5070" --store kryptronix --limit 3
.venv\Scripts\python -m app.cli "Ryzen 7 9800X3D"            # all stores, 4-way concurrent
.venv\Scripts\python tests\test_parser.py                    # offline parser tests
```

Env: `SCRAPER_API_URL` (server-side, default `http://127.0.0.1:8000`).

## Deploy (phone-first)

The UI is mobile-first: KPI cards go 2-up on phones, offers become stacked
cards under `md:`, charts use responsive label counts + viewport-sized
pie/radar/gauge, and a sticky bottom bar keeps cheapest-price + “Live scrape”
thumb-reachable. Desktop keeps the full table/grid.

**Split deployment** — Vercel runs only the Next.js app; the Python/Scrapling
service needs a normal Python host (browser deps, long requests):

1. **GitHub:** push this folder as the repo root (`pc-parts-india/`) — `.gitignore`
   already excludes `.next/`, `node_modules/`, `scraper/.venv/`, `observations.db`.
2. **Scraper host (optional but recommended):** Render Blueprint (`render.yaml`
   at repo root, service root `scraper/`) or Railway/Fly with `scraper/Dockerfile`.
   Note your service URL, e.g. `https://parthunt-scraper.onrender.com`.
   Free tiers sleep — first live scrape after idle may take ~30–60s to wake.
3. **Vercel:** Import the GitHub repo (root = repo root; `vercel.json` pins the
   `bom1`/Mumbai region, closest to the stores). Add env var
   `SCRAPER_API_URL=https://<your-scraper-host>` (Project → Settings → Environment Variables).
4. Done — the Vercel URL works on your phone immediately. Without
   `SCRAPER_API_URL` it still works, showing the demo snapshot and a
   “scraper unreachable” notice when you hit Live scrape.

Known limits: `/api/search` is capped at 60s on Vercel, so a cold 11-store
crawl can partially time out — per-store failures are reported in the UI and
the demo snapshot stays as fallback.

## Notes / next steps

- Per-store selectors in `parser.py` are heuristic (anchor + price window).
  Tune for a store by adding a dedicated CSS card selector first, generic fallback second.
- Amazon/Flipkart use `StealthyFetcher`; expect occasional CAPTCHA/block pages —
  per-store failures are reported in the UI, demo data stays as fallback.
- Repeated live scrapes append SQLite snapshots; `/history?q=...` on the scraper
  service returns the accumulating real series for the history charts.
- Scraping etiquette: keep concurrency low, respect robots/ToS of each store,
  and cache aggressively (the DB already records every observation).
