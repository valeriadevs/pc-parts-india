export type StoreType = "Dedicated retailer" | "Marketplace";

export interface Store {
  id: string;
  name: string;
  short: string;
  domain: string;
  url: string;
  type: StoreType;
  city?: string;
  note: string;
  searchTemplate: string;
}

export const STORES: Store[] = [
  {
    id: "vedant",
    name: "Vedant Computers",
    short: "Vedant",
    domain: "vedantcomputers.com",
    url: "https://www.vedantcomputers.com/",
    type: "Dedicated retailer",
    city: "Kolkata",
    note: "Broad CPU/GPU/mobo/RAM/PSU/storage range",
    searchTemplate:
      "https://www.vedantcomputers.com/index.php?route=product/search&search={q}",
  },
  {
    id: "mdcomputers",
    name: "MDComputers",
    short: "MD",
    domain: "mdcomputers.in",
    url: "https://mdcomputers.in/",
    type: "Dedicated retailer",
    city: "Kolkata",
    note: "Often cheaper than Amazon on core components",
    searchTemplate:
      "https://mdcomputers.in/index.php?route=product/search&description=true&search={q}",
  },
  {
    id: "primeabgb",
    name: "PrimeABGB",
    short: "PrimeABGB",
    domain: "primeabgb.com",
    url: "https://www.primeabgb.com/",
    type: "Dedicated retailer",
    city: "Mumbai",
    note: "Long-running premium/reliability pick",
    searchTemplate:
      "https://www.primeabgb.com/index.php?route=product/search&search={q}",
  },
  {
    id: "elitehubs",
    name: "EliteHubs",
    short: "EliteHubs",
    domain: "elitehubs.com",
    url: "https://elitehubs.com/",
    type: "Dedicated retailer",
    city: "Mumbai",
    note: "Aggressive pricing, stores in Mumbai/Bengaluru/Pune",
    searchTemplate: "https://elitehubs.com/search?q={q}",
  },
  {
    id: "pcstudio",
    name: "PC Studio",
    short: "PCStudio",
    domain: "pcstudio.in",
    url: "https://pcstudio.in/",
    type: "Dedicated retailer",
    city: "Bengaluru",
    note: "Ankit Infotech — transparent shipping, WooCommerce listings",
    searchTemplate: "https://pcstudio.in/?s={q}&post_type=product",
  },
  {
    id: "itdepot",
    name: "The IT Depot",
    short: "ITDepot",
    domain: "theitdepot.com",
    url: "https://www.theitdepot.com/",
    type: "Dedicated retailer",
    city: "Bengaluru",
    note: "India's first dedicated online PC-components store (2000)",
    searchTemplate:
      "https://www.theitdepot.com/index.php?route=product/search&search={q}",
  },
  {
    id: "computech",
    name: "Computech Store",
    short: "Computech",
    domain: "computechstore.in",
    url: "https://computechstore.in/",
    type: "Dedicated retailer",
    note: "Frequently listed alongside the other trusted stores",
    searchTemplate: "https://computechstore.in/?s={q}&post_type=product",
  },
  {
    id: "vishal",
    name: "Vishal Peripherals",
    short: "Vishal",
    domain: "vishalperipherals.com",
    url: "https://www.vishalperipherals.com/",
    type: "Dedicated retailer",
    city: "Hyderabad",
    note: "Full component catalogue + prebuilt PCs (Shopify)",
    searchTemplate: "https://www.vishalperipherals.com/search?q={q}",
  },
  {
    id: "kryptronix",
    name: "Kryptronix Gaming",
    short: "Kryptronix",
    domain: "kryptronix.in",
    url: "https://kryptronix.in/",
    type: "Dedicated retailer",
    city: "New Delhi",
    note: "Nehru Place custom builds — now also sells individual components",
    searchTemplate: "https://kryptronix.in/?s={q}&post_type=product",
  },
  {
    id: "amazon",
    name: "Amazon India",
    short: "Amazon",
    domain: "amazon.in",
    url: "https://www.amazon.in/",
    type: "Marketplace",
    note: "Widest range; seller/model varies — hardest to scrape",
    searchTemplate: "https://www.amazon.in/s?k={q}",
  },
  {
    id: "flipkart",
    name: "Flipkart",
    short: "Flipkart",
    domain: "flipkart.com",
    url: "https://www.flipkart.com/",
    type: "Marketplace",
    note: "Marketplace seller variance applies",
    searchTemplate: "https://www.flipkart.com/search?q={q}",
  },
];

export const storeById = (id: string) =>
  STORES.find((s) => s.id === id) ?? STORES[0];

export function storeSearchUrl(store: Store, query: string): string {
  return store.searchTemplate.replace("{q}", encodeURIComponent(query));
}

export type Category =
  | "GPU"
  | "CPU"
  | "Motherboard"
  | "Memory"
  | "Storage"
  | "PSU"
  | "Case"
  | "Cooling";

export const CATEGORIES: Category[] = [
  "GPU",
  "CPU",
  "Motherboard",
  "Memory",
  "Storage",
  "PSU",
  "Case",
  "Cooling",
];

export interface Part {
  id: string;
  name: string;
  category: Category;
  /** Indicative street price used to seed demo offers (INR) */
  basePrice: number;
  mrp: number;
  blurb: string;
}

export const PARTS: Part[] = [
  { id: "rtx-5070", name: "NVIDIA RTX 5070 12GB", category: "GPU", basePrice: 62500, mrp: 74500, blurb: "1440p gaming sweet spot" },
  { id: "rtx-5060ti-16", name: "NVIDIA RTX 5060 Ti 16GB", category: "GPU", basePrice: 43500, mrp: 52000, blurb: "16GB for 1440p longevity" },
  { id: "rx-9070xt", name: "AMD RX 9070 XT 16GB", category: "GPU", basePrice: 68500, mrp: 79000, blurb: "High-end raster value" },
  { id: "rtx-4060", name: "NVIDIA RTX 4060 8GB", category: "GPU", basePrice: 29999, mrp: 37999, blurb: "Budget 1080p staple" },
  { id: "9800x3d", name: "AMD Ryzen 7 9800X3D", category: "CPU", basePrice: 47999, mrp: 55999, blurb: "Best gaming CPU" },
  { id: "7500f", name: "AMD Ryzen 5 7500F", category: "CPU", basePrice: 14499, mrp: 18999, blurb: "Budget AM5 gaming chip" },
  { id: "14600k", name: "Intel Core i5-14600K", category: "CPU", basePrice: 31499, mrp: 38999, blurb: "14-core hybrid workhorse" },
  { id: "b650m", name: "Gigabyte B650M DS3H AX", category: "Motherboard", basePrice: 13999, mrp: 17499, blurb: "AM5 DDR5 budget board" },
  { id: "b850-tomahawk", name: "MSI MAG B850 Tomahawk WiFi", category: "Motherboard", basePrice: 22999, mrp: 27499, blurb: "AM5 ATX, PCIe 5.0 ready" },
  { id: "ddr5-32-6000", name: "32GB (16×2) DDR5 6000 CL30", category: "Memory", basePrice: 12499, mrp: 15999, blurb: "Sweet-spot AM5/Raptor kit" },
  { id: "sn850x-1tb", name: "WD Black SN850X 1TB NVMe", category: "Storage", basePrice: 9499, mrp: 11999, blurb: "Gen4 flagship SSD" },
  { id: "p3-1tb", name: "Crucial P3 1TB NVMe", category: "Storage", basePrice: 6499, mrp: 8499, blurb: "Budget Gen3 speed-up" },
  { id: "rm750e", name: "Corsair RM750e 750W Gold", category: "PSU", basePrice: 8999, mrp: 10999, blurb: "ATX 3.0, PCIe 5.0 ready" },
  { id: "lancool216", name: "Lian Li LANCOOL 216", category: "Case", basePrice: 8999, mrp: 11499, blurb: "High-airflow mid-tower" },
  { id: "ak620", name: "DeepCool AK620 Air Cooler", category: "Cooling", basePrice: 5499, mrp: 6999, blurb: "Twin-tower air cooling" },
];

export type StockLevel = "in" | "low" | "out";

export interface Offer {
  partId: string;
  storeId: string;
  title: string;
  price: number;
  mrp: number;
  inStock: boolean;
  stockLevel: StockLevel;
  url: string;
  source: "demo" | "live" | "snapshot";
}

export const SNAPSHOT_DATE_LABEL = "14 Dec 2026";

/**
 * REAL scraped snapshot (2026-12-14, via the Scrapling CLI — not invented):
 * RTX 5070 offers from Vedant, MDComputers and Kryptronix. This is the only
 * preloaded pricing on the home screen; every other part/store starts empty
 * until a live scrape runs. Prices were verified against the store pages.
 */
export const SNAPSHOT_OFFERS: Offer[] = [
  { partId: "rtx-5070", storeId: "kryptronix", title: "Zotac RTX 5070 Solid OC 12GB GDDR7", price: 74990, mrp: 100000, inStock: false, stockLevel: "out", url: "https://kryptronix.in/product/zotac-rtx-5070-solid-oc-12gb-gddr7/", source: "snapshot" },
  { partId: "rtx-5070", storeId: "vedant", title: "INNO3D GeForce RTX 5070 Twin X2 12GB GDDR7", price: 108000, mrp: 188500, inStock: true, stockLevel: "in", url: "https://www.vedantcomputers.com/inno3d-rtx-5070-n50702-12d7-195064n", source: "snapshot" },
  { partId: "rtx-5070", storeId: "vedant", title: "PNY GeForce RTX 5070 Slim OC 12GB GDDR7", price: 109999, mrp: 206999, inStock: true, stockLevel: "in", url: "https://www.vedantcomputers.com/pny-rtx-5070-vcg507012dfsxpb1-o", source: "snapshot" },
  { partId: "rtx-5070", storeId: "vedant", title: "PNY GeForce RTX 5070 ARGB OC 12GB GDDR7", price: 115500, mrp: 246999, inStock: true, stockLevel: "in", url: "https://www.vedantcomputers.com/pny-rtx-5070-vcg507012tfxxpb1-o", source: "snapshot" },
  { partId: "rtx-5070", storeId: "mdcomputers", title: "Zotac RTX 5070 Twin Edge 12GB GDDR7 Graphics Card", price: 108824, mrp: 130000, inStock: true, stockLevel: "in", url: "https://mdcomputers.in/product/zotac-rtx-5070-twin-edge-graphics-card-zt-b50700e-10p", source: "snapshot" },
  { partId: "rtx-5070", storeId: "mdcomputers", title: "Zotac Gaming RTX 5070 Solid OC 12GB GDDR7 Graphics Card", price: 119656, mrp: 138000, inStock: true, stockLevel: "in", url: "https://mdcomputers.in/product/zotac-rtx-5070-solid-oc-graphics-card-zt-b50700j-10p", source: "snapshot" },
];

/** Kept name for call-site compatibility — returns the real snapshot above. No invented prices. */
export function generateDemoOffers(): Offer[] {
  return SNAPSHOT_OFFERS;
}

export interface HistoryPoint {
  date: Date;
  [storeId: string]: Date | number;
}

/**
 * Real history only: one point per store (its cheapest current offer) at the
 * snapshot date. Trend charts need scrapes on 2+ different days — the UI
 * shows an honest empty state until then instead of a fabricated series.
 */
export function generateHistory(
  part: Part,
  offers: Offer[],
): { points: HistoryPoint[]; series: { storeId: string; values: number[] }[] } {
  const byStore = new Map<string, number>();
  for (const o of offers.filter((x) => x.partId === part.id)) {
    byStore.set(o.storeId, Math.min(byStore.get(o.storeId) ?? Infinity, o.price));
  }
  const entries = [...byStore.entries()].sort((a, b) => a[1] - b[1]).slice(0, 4);
  if (!entries.length) return { points: [], series: [] };
  const point: HistoryPoint = { date: new Date("2026-12-14T00:00:00") };
  const series = entries.map(([storeId, price]) => {
    point[storeId] = price;
    return { storeId, values: [price] };
  });
  return { points: [point], series };
}

export const inr = (v: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(v);

export const inrCompact = (v: number) =>
  "₹" +
  new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(v);

export const discountPct = (o: Offer) =>
  Math.max(0, Math.round(((o.mrp - o.price) / o.mrp) * 100));
