"""Offline parser tests — runnable directly: python tests/test_parser.py
(or under pytest). Uses fixture HTML shaped like WooCommerce/OpenCart cards."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.parser import parse_offers  # noqa: E402

FIXTURE_WOO = """
<html><body>
  <ul class="products">
    <li class="product">
      <a href="https://kryptronix.in/product/nvidia-rtx-5070-12gb/">
        <h2>NVIDIA RTX 5070 12GB Graphics Card</h2>
      </a>
      <span class="price"><del>₹74,500</del> <ins>₹61,990</ins></span>
      <a href="https://kryptronix.in/product/nvidia-rtx-5070-12gb/" class="button">Add to cart</a>
    </li>
    <li class="product">
      <a href="https://kryptronix.in/product/amd-rx-9070-xt/"><h2>AMD RX 9070 XT 16GB</h2></a>
      <span class="price">₹68,499</span>
      <span>Out of stock</span>
    </li>
    <li><a href="https://kryptronix.in/cart/">Cart</a> ₹999 shipping</li>
  </ul>
</body></html>
"""

FIXTURE_MARKETPLACE = """
<html><body>
  <div data-component-type="s-search-result">
    <h2><a href="https://www.amazon.in/AMD-Ryzen-7-9800X3D/dp/B0DCJ2EA2R">
      <span>AMD Ryzen 7 9800X3D Processor</span></a></h2>
    <span class="a-price"><span class="a-offscreen">₹47,499</span></span>
  </div>
</body></html>
"""


def test_woo_fixture():
    offers = parse_offers(FIXTURE_WOO, "https://kryptronix.in/?s=rtx&post_type=product", "kryptronix")
    assert len(offers) >= 1, offers
    first = offers[0]
    assert "RTX 5070" in first["title"], first
    assert first["price"] == 61990, first  # selling price, not struck MRP
    assert first["mrp"] == 74500, first
    assert first["in_stock"] is True, first
    assert first["url"] == "https://kryptronix.in/product/nvidia-rtx-5070-12gb/", first


def test_out_of_stock_fixture():
    offers = parse_offers(FIXTURE_WOO, "https://kryptronix.in/?s=rx&post_type=product", "kryptronix")
    xt = [o for o in offers if "9070" in o["title"]]
    assert xt and xt[0]["in_stock"] is False, offers


def test_marketplace_fixture():
    offers = parse_offers(FIXTURE_MARKETPLACE, "https://www.amazon.in/s?k=9800x3d", "amazon")
    assert offers and offers[0]["price"] == 47499, offers
    assert "9800X3D" in offers[0]["title"], offers


FIXTURE_OPENCART_SEO = """
<html><body>
  <div class="product-layout">
    <div class="product-thumb">
      <div class="image"><a href="https://www.vedantcomputers.com/zotac-rtx-5070-solid-12gb"><img src="x.jpg"></a></div>
      <div class="caption"><h4><a href="https://www.vedantcomputers.com/zotac-rtx-5070-solid-12gb">Zotac RTX 5070 SOLID 12GB</a></h4>
      <p class="price"> <span class="price-new">₹63,499</span> <span class="price-old">₹74,999</span></p></div>
    </div>
  </div>
</body></html>
"""


def test_opencart_seo_slug_needs_query():
    offers = parse_offers(
        FIXTURE_OPENCART_SEO,
        "https://www.vedantcomputers.com/index.php?route=product/search&search=RTX+5070",
        "vedant",
        query="RTX 5070",
    )
    assert offers and offers[0]["price"] == 63499, offers
    assert offers[0]["mrp"] == 74999, offers


def test_empty():
    assert parse_offers("", "https://example.in/", "vedant") == []


if __name__ == "__main__":
    test_woo_fixture()
    test_out_of_stock_fixture()
    test_marketplace_fixture()
    test_opencart_seo_slug_needs_query()
    test_empty()
    print("parser tests passed")
