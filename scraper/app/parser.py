"""Generic product-offer parser.

Primary path uses Scrapling's Selector with per-card CSS (``li.product``,
WooCommerce/OpenCart-style cards, Amazon search-result cards). A
position-aware regex fallback over the raw HTML covers version differences
and keeps the parser unit-testable offline (tests/test_parser.py).

Fallback heuristic: product anchors -> dedupe by href -> window from just
before the anchor to just before the *next* product anchor -> first
plausible ₹ prices in that window (selling price is the lower amount;
struck-through MRP is the higher one) + out-of-stock markers.
"""

from __future__ import annotations

import html as html_mod
import re
from urllib.parse import urljoin, urlparse

PRICE_RE = re.compile(r"(?:₹|Rs\.?|INR)\s*([\d,]{3,}(?:\.\d{1,2})?)", re.IGNORECASE)
TAG_RE = re.compile(r"<[^>]+>")
HREF_RE = re.compile(r'<a\b[^>]*\bhref=["\']([^"\']+)["\'][^>]*>(.*?)</a>', re.IGNORECASE | re.DOTALL)
ARIA_RE = re.compile(r'aria-label=["\']([^"\']{8,})["\']', re.IGNORECASE)
HEADING_RE = re.compile(r"<h[1-4][^>]*>(.*?)</h[1-4]>", re.IGNORECASE | re.DOTALL)

PRODUCT_HINTS = ("product/product", "/product/", "/products/", "gp/product", "/dp/", "/p/")

_NON_PRODUCT = ("product-category", "product-tag", "product_tag", "/cart", "/checkout")


def _query_tokens(query: str) -> set[str]:
    return {tok for tok in re.split(r"[^a-z0-9]+", (query or "").lower()) if len(tok) >= 3}


def _is_product_url(url: str, query_tokens: frozenset[str] = frozenset()) -> bool:
    low = url.lower()
    if any(x in low for x in _NON_PRODUCT):
        return False
    if any(h in low for h in PRODUCT_HINTS):
        return True
    # OpenCart SEO slugs (e.g. /zotac-rtx-5070-solid) carry the model in the slug.
    slug = re.sub(r"[^a-z0-9]+", "-", low)
    return bool(query_tokens) and sum(1 for tok in query_tokens if tok in slug) >= min(2, len(query_tokens))

CARD_SELECTORS = (
    "li.product, .product-item, .product-col, div.product, "
    "[class*='product-card'], [data-component-type='s-search-result'], "
    ".p-card, .item-container, .product-layout, .product-thumb, [data-product-id]"
)

OUT_OF_STOCK = ("out of stock", "currently unavailable", "notify me", "sold out")

BAD_TITLES = {"quickview", "add to cart", "buy now", "compare", "wishlist", "view all", "read more"}


def _clean(text: str) -> str:
    text = TAG_RE.sub(" ", text or "")
    return re.sub(r"\s+", " ", html_mod.unescape(text)).strip()


def _prices(text: str) -> list[int]:
    out = []
    for m in PRICE_RE.finditer(text):
        try:
            v = int(float(m.group(1).replace(",", "")))
        except ValueError:
            continue
        if 499 <= v <= 5_000_000:
            out.append(v)
    return out


def _get(handler) -> str:
    try:
        v = handler.get()
        return v or ""
    except Exception:
        try:
            vals = handler.getall()
            return vals[0] if vals else ""
        except Exception:
            return ""


def _card_offers(html_text: str, base_url: str, store_id: str, limit: int, query: str = "") -> list[dict]:
    """Scrapling per-card extraction; [] when Selector is unavailable/fails."""
    try:
        from scrapling import Selector  # type: ignore
    except Exception:
        return []
    try:
        page = Selector(html_text)
        cards = page.css(CARD_SELECTORS)
    except Exception:
        return []

    base_host = urlparse(base_url).netloc
    offers: list[dict] = []
    seen: set[str] = set()
    try:
        card_list = list(cards)
    except Exception:
        return []
    for card in card_list:
        try:
            hrefs = card.css("a::attr(href)").getall()
            href = next(
                (h for h in hrefs if h and _is_product_url(h, frozenset(_query_tokens(query)))),
                "",
            )
            if not href:
                continue
            abs_url = urljoin(base_url, href.strip())
            if base_host and urlparse(abs_url).netloc not in ("", base_host):
                continue
            title = ""
            for sel in ("h4 a::text", ".name a::text", "h2 a::text", "h3 a::text", "h4::text", "h2::text", "h3::text", "a::attr(title)", "a::attr(aria-label)"):
                title = _clean(_get(card.css(sel)))
                if len(title) >= 8 and title.lower() not in BAD_TITLES:
                    break
            if not title or title.lower() in seen or title.lower() in BAD_TITLES:
                continue
            card_text = " ".join(card.css("::text").getall())
            prices = _prices(card_text)
            if not prices:
                continue
            # Prefer explicit new/old price elements (OpenCart/WooCommerce).
            new_prices = _prices(_get(card.css(".price-new::text, .product-price-new::text, ins::text")))
            old_prices = _prices(_get(card.css(".price-old::text, .product-price-old::text, del::text")))
            price = new_prices[0] if new_prices else min(prices)
            mrp = old_prices[0] if old_prices else max(prices)
            if mrp < price:
                mrp = price
            seen.add(title.lower())
            offers.append(
                {
                    "store_id": store_id,
                    "title": title[:220],
                    "price": price,
                    "mrp": mrp,
                    "in_stock": not any(s in card_text.lower() for s in OUT_OF_STOCK),
                    "url": abs_url,
                }
            )
            if len(offers) >= limit:
                break
        except Exception:
            continue
    return offers


def _regex_offers(html_text: str, base_url: str, store_id: str, limit: int, query: str = "") -> list[dict]:
    # Inline base64 images (some stores embed them) would blow past the price
    # window; strip them before anchor/window arithmetic.
    html_text = re.sub(r"data:[^\s\"'<>]{0,60};base64,[^\s\"'<>]+", "data:,", html_text)
    base_host = urlparse(base_url).netloc

    # Collect product anchor positions (start offsets) in document order.
    anchors: list[tuple[int, str, str]] = []
    for m in HREF_RE.finditer(html_text):
        href = m.group(1).strip()
        if not href or href.startswith(("#", "javascript:")):
            continue
        abs_url = urljoin(base_url, href)
        if base_host and urlparse(abs_url).netloc not in ("", base_host):
            continue
        if not _is_product_url(abs_url, frozenset(_query_tokens(query))):
            continue
        anchors.append((m.start(), abs_url, _clean(m.group(2))))

    offers: list[dict] = []
    seen_titles: set[str] = set()
    seen_urls: set[str] = set()
    for i, (start, abs_url, hint) in enumerate(anchors):
        if abs_url in seen_urls:
            continue
        seen_urls.add(abs_url)
        end = start + 4000
        # Truncate at the next *different* product, or at this card's </li>.
        for nxt_start, nxt_url, _ in anchors[i + 1 :]:
            if nxt_url != abs_url and nxt_start > start + 300:
                end = min(end, nxt_start)
                break
        li_close = html_text.find("</li>", start)
        if li_close > start:
            end = min(end, li_close + 5)
        window = html_text[max(0, start - 200) : end]
        prices = _prices(_clean(window))
        if not prices:
            continue
        price, mrp = min(prices), max(prices)

        title = hint if len(hint) >= 12 else ""
        if not title:
            aria = ARIA_RE.search(window)
            title = aria.group(1).strip() if aria else ""
        if not title:
            head = HEADING_RE.search(window)
            title = _clean(head.group(1)) if head else ""
        if not title or len(title) < 8 or title.lower() in seen_titles:
            continue
        seen_titles.add(title.lower())

        low = _clean(window).lower()
        offers.append(
            {
                "store_id": store_id,
                "title": title[:220],
                "price": price,
                "mrp": mrp,
                "in_stock": not any(s in low for s in OUT_OF_STOCK),
                "url": abs_url,
            }
        )
        if len(offers) >= limit:
            break
    return offers


def parse_offers(html_text: str, base_url: str, store_id: str, limit: int = 5, query: str = "") -> list[dict]:
    if not html_text:
        return []
    offers = _card_offers(html_text, base_url, store_id, limit, query)
    if offers:
        return offers
    return _regex_offers(html_text, base_url, store_id, limit, query)
