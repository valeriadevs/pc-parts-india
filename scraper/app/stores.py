"""Store registry — mirrors src/lib/stores.ts (keep the two in sync)."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Store:
    id: str
    name: str
    short: str
    domain: str
    url: str
    type: str  # "Dedicated retailer" | "Marketplace"
    note: str
    search_template: str
    # "http" = Scrapling Fetcher, "stealth" = StealthyFetcher (JS / anti-bot)
    fetch_mode: str = "http"


STORES: list[Store] = [
    Store("vedant", "Vedant Computers", "Vedant", "vedantcomputers.com",
          "https://www.vedantcomputers.com/", "Dedicated retailer",
          "Broad CPU/GPU/mobo/RAM/PSU/storage range",
          "https://www.vedantcomputers.com/index.php?route=product/search&search={q}"),
    Store("mdcomputers", "MDComputers", "MD", "mdcomputers.in",
          "https://mdcomputers.in/", "Dedicated retailer",
          "Often cheaper than Amazon on core components",
          "https://mdcomputers.in/index.php?route=product/search&description=true&search={q}"),
    Store("primeabgb", "PrimeABGB", "PrimeABGB", "primeabgb.com",
          "https://www.primeabgb.com/", "Dedicated retailer",
          "Long-running premium/reliability pick",
          "https://www.primeabgb.com/index.php?route=product/search&search={q}"),
    Store("elitehubs", "EliteHubs", "EliteHubs", "elitehubs.com",
          "https://elitehubs.com/", "Dedicated retailer",
          "Aggressive pricing, Mumbai/Bengaluru/Pune stores",
          "https://elitehubs.com/search?q={q}"),
    Store("pcstudio", "PC Studio", "PCStudio", "pcstudio.in",
          "https://pcstudio.in/", "Dedicated retailer",
          "Ankit Infotech, WooCommerce listings",
          "https://pcstudio.in/?s={q}&post_type=product"),
    Store("itdepot", "The IT Depot", "ITDepot", "theitdepot.com",
          "https://www.theitdepot.com/", "Dedicated retailer",
          "India's first dedicated online PC-components store (2000)",
          "https://www.theitdepot.com/index.php?route=product/search&search={q}"),
    Store("computech", "Computech Store", "Computech", "computechstore.in",
          "https://computechstore.in/", "Dedicated retailer",
          "Frequently listed alongside the other trusted stores",
          "https://computechstore.in/?s={q}&post_type=product"),
    Store("vishal", "Vishal Peripherals", "Vishal", "vishalperipherals.com",
          "https://www.vishalperipherals.com/", "Dedicated retailer",
          "Full component catalogue + prebuilt PCs (Shopify)",
          "https://www.vishalperipherals.com/search?q={q}"),
    Store("kryptronix", "Kryptronix Gaming", "Kryptronix", "kryptronix.in",
          "https://kryptronix.in/", "Dedicated retailer",
          "Nehru Place, New Delhi custom builds; also sells individual components",
          "https://kryptronix.in/?s={q}&post_type=product"),
    Store("amazon", "Amazon India", "Amazon", "amazon.in",
          "https://www.amazon.in/", "Marketplace",
          "Widest range; seller varies, hardest to scrape",
          "https://www.amazon.in/s?k={q}", fetch_mode="stealth"),
    Store("flipkart", "Flipkart", "Flipkart", "flipkart.com",
          "https://www.flipkart.com/", "Marketplace",
          "Marketplace seller variance applies",
          "https://www.flipkart.com/search?q={q}", fetch_mode="stealth"),
]

BY_ID = {s.id: s for s in STORES}


def search_url(store: Store, query: str) -> str:
    from urllib.parse import quote_plus

    return store.search_template.replace("{q}", quote_plus(query))
