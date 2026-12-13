import { NextResponse } from "next/server";

/**
 * BFF proxy to the Python Scrapling service (scraper/).
 * Run it with:  cd scraper && .venv\Scripts\python -m app.cli serve
 * Override its address with SCRAPER_API_URL.
 */
const SCRAPER_URL = process.env.SCRAPER_API_URL ?? "http://127.0.0.1:8000";

// Vercel serverless cap: the Python scraper service must answer within this.
export const maxDuration = 60;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const stores = searchParams.get("stores") ?? "";
  if (!q.trim()) {
    return NextResponse.json({ error: "Missing ?q=" }, { status: 400 });
  }
  const url = new URL("/search", SCRAPER_URL);
  url.searchParams.set("q", q);
  if (stores) url.searchParams.set("stores", stores);

  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(55_000),
      cache: "no-store",
    });
    const body = await res.json().catch(() => ({ error: "Bad response from scraper" }));
    return NextResponse.json(body, { status: res.ok ? 200 : 502 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          "Scraper service unreachable — start it with: cd scraper && .venv\\Scripts\\python -m app.cli serve",
        detail: err instanceof Error ? err.message : String(err),
        offers: [],
        stores: [],
      },
      { status: 502 },
    );
  }
}
