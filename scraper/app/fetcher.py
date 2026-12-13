"""Fetch pages with Scrapling (D4Vinci/Scrapling).

- http    -> Fetcher (fast, TLS-fingerprint impersonation, stealthy headers)
- stealth -> StealthyFetcher (headless browser, JS + anti-bot/CAPTCHA solving)

Returns raw HTML. Falls back http->stealth on failure, and tolerates
Scrapling API shape differences across versions by probing attributes.
"""

from __future__ import annotations


def _page_html(page) -> str:
    for attr in ("html_content", "html", "body", "content", "text"):
        val = getattr(page, attr, None)
        if isinstance(val, str) and "<" in val:
            return val
        if callable(val):
            try:
                out = val()
            except Exception:
                continue
            if isinstance(out, str) and "<" in out:
                return out
    return str(page)


def _fetch_http(url: str) -> str:
    from scrapling.fetchers import Fetcher

    try:
        page = Fetcher.get(url, stealthy_headers=True, timeout=30)
    except TypeError:
        page = Fetcher.get(url)
    return _page_html(page)


def _fetch_stealth(url: str) -> str:
    from scrapling.fetchers import StealthyFetcher

    try:
        page = StealthyFetcher.fetch(
            url, headless=True, network_idle=True, timeout=60_000
        )
    except TypeError:
        page = StealthyFetcher.fetch(url, headless=True)
    return _page_html(page)


def fetch_html(url: str, mode: str = "http") -> str:
    """Fetch with the requested mode; fall back to the other on failure."""
    attempts = [mode, "stealth" if mode == "http" else "http"]
    last_err: Exception | None = None
    for m in attempts:
        try:
            html_text = _fetch_stealth(url) if m == "stealth" else _fetch_http(url)
            if html_text and "<" in html_text:
                return html_text
        except Exception as e:  # noqa: BLE001 - surface after both attempts
            last_err = e
    raise RuntimeError(f"Failed to fetch {url}: {last_err}")
