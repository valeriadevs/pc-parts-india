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
  source: "demo" | "live";
}

function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic demo snapshot so the dashboard is alive before the
 * Scrapling service is run. Live scrape replaces these per part.
 */
export function generateDemoOffers(): Offer[] {
  const offers: Offer[] = [];
  for (const part of PARTS) {
    for (const store of STORES) {
      const rnd = mulberry32(hashSeed(`${part.id}:${store.id}`));
      const jitter = 0.93 + rnd() * 0.16;
      const marketplaceBump = store.type === "Marketplace" ? 1.02 : 1;
      const price = Math.round((part.basePrice * jitter * marketplaceBump) / 10) * 10 - 1;
      const mrp = Math.round((part.mrp * (0.97 + rnd() * 0.08)) / 10) * 10 - 1;
      const r = rnd();
      const stockLevel: StockLevel = r < 0.76 ? "in" : r < 0.9 ? "low" : "out";
      offers.push({
        partId: part.id,
        storeId: store.id,
        title: part.name,
        price,
        mrp: Math.max(mrp, price + 500),
        inStock: stockLevel !== "out",
        stockLevel,
        url: storeSearchUrl(store, part.name),
        source: "demo",
      });
    }
  }
  return offers;
}

export interface HistoryPoint {
  date: Date;
  [storeId: string]: Date | number;
}

/** Sampled weekly history (seeded) — replaced by SQLite snapshots as live scrapes accrue. */
export function generateHistory(
  part: Part,
  offers: Offer[],
): { points: HistoryPoint[]; series: { storeId: string; values: number[] }[] } {
  const stores = offers
    .filter((o) => o.partId === part.id)
    .sort((a, b) => a.price - b.price)
    .slice(0, 4);
  const weeks = 12;
  const points: HistoryPoint[] = [];
  const series = stores.map((o) => ({ storeId: o.storeId, values: [] as number[] }));
  // Fixed reference date: Next.js Cache Components forbids `new Date()` during prerender.
  const today = new Date("2026-12-14T00:00:00");

  for (let w = weeks - 1; w >= 0; w--) {
    const d = new Date(today);
    d.setDate(d.getDate() - w * 7);
    const point: HistoryPoint = { date: d };
    for (const s of series) {
      const rnd = mulberry32(hashSeed(`${part.id}:${s.storeId}:w${w}`));
      const offer = offers.find(
        (o) => o.partId === part.id && o.storeId === s.storeId,
      )!;
      const walk = 1 + (rnd() - 0.48) * 0.045 * (w / weeks) + w * 0.004;
      const v = Math.round(offer.price * walk);
      s.values.push(v);
      point[s.storeId] = v;
    }
    points.push(point);
  }
  return { points, series };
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
