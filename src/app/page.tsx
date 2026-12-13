"use client";

import {
  AreaSparkline,
  BarSparkline,
} from "@/components/charts/sparkline";
import {
  CheapestAreaChart,
  DiscountGauge,
  HistoryLineChart,
  PriceByStoreChart,
  SERIES_COLORS,
  StorePieChart,
  StoreRadar,
} from "@/components/price-charts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CATEGORIES,
  PARTS,
  STORES,
  discountPct,
  generateDemoOffers,
  generateHistory,
  inr,
  storeById,
  type Category,
  type Offer,
  type Part,
} from "@/lib/stores";
import {
  ArrowDownWideNarrow,
  ArrowUpRight,
  Cpu,
  ExternalLink,
  Gauge,
  Loader2,
  Radar,
  RefreshCw,
  Search,
  TrendingDown,
} from "lucide-react";
import { useMemo, useState } from "react";

interface LiveStoreStatus {
  store: string;
  status: string;
  count?: number;
  error?: string;
}

const stockBadge = (o: Offer) =>
  o.stockLevel === "in" ? (
    <Badge className="bg-lime-400/15 text-lime-300 hover:bg-lime-400/15">In stock</Badge>
  ) : o.stockLevel === "low" ? (
    <Badge className="bg-amber-400/15 text-amber-300 hover:bg-amber-400/15">Low stock</Badge>
  ) : (
    <Badge variant="destructive">Out of stock</Badge>
  );

export default function Home() {
  const demoOffers = useMemo(() => generateDemoOffers(), []);
  const [offersByPart, setOffersByPart] = useState<Record<string, Offer[]>>(() =>
    Object.fromEntries(
      PARTS.map((p) => [p.id, demoOffers.filter((o) => o.partId === p.id)]),
    ),
  );
  const [selectedPartId, setSelectedPartId] = useState("rtx-5070");
  const [category, setCategory] = useState<Category | "All">("All");
  const [text, setText] = useState("");
  const [activeStores, setActiveStores] = useState<Set<string>>(
    () => new Set(STORES.map((s) => s.id)),
  );
  const [scraping, setScraping] = useState(false);
  const [liveMsg, setLiveMsg] = useState<string | null>(null);
  const [liveErr, setLiveErr] = useState<string | null>(null);
  const [storeStatus, setStoreStatus] = useState<LiveStoreStatus[]>([]);

  const part: Part = PARTS.find((p) => p.id === selectedPartId) ?? PARTS[0];

  const filteredParts = PARTS.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      (text.trim() === "" ||
        p.name.toLowerCase().includes(text.trim().toLowerCase())),
  );

  const offers = useMemo(
    () =>
      (offersByPart[part.id] ?? []).filter((o) => activeStores.has(o.storeId)),
    [offersByPart, part.id, activeStores],
  );
  const sorted = useMemo(() => [...offers].sort((a, b) => a.price - b.price), [offers]);
  const cheapest = sorted[0];
  const isLive = cheapest?.source === "live";

  const history = useMemo(
    () => generateHistory(part, offersByPart[part.id] ?? []),
    [part, offersByPart],
  );
  const historyStores = history.series
    .map((s) => s.storeId)
    .filter((id) => activeStores.has(id));

  const areaPoints = useMemo(() => {
    const byDate = new Map<string, { date: Date; cheapest: number; median: number }>();
    for (const pt of history.points) {
      const vals = historyStores
        .map((id) => pt[id] as number)
        .filter((v) => typeof v === "number");
      if (!vals.length) continue;
      const sortedVals = [...vals].sort((a, b) => a - b);
      byDate.set(pt.date.toISOString(), {
        date: pt.date,
        cheapest: sortedVals[0],
        median: sortedVals[Math.floor(sortedVals.length / 2)],
      });
    }
    return [...byDate.values()];
  }, [history.points, historyStores]);

  const cheapestHistory = areaPoints.map((p) => ({ v: p.cheapest }));
  const storePriceBars = sorted.map((o) => ({ v: o.price }));

  const pieData = useMemo(() => {
    const inCategory = demoOffers.filter(
      (o) =>
        (category === "All" ||
          PARTS.find((p) => p.id === o.partId)?.category === category) &&
        activeStores.has(o.storeId) &&
        o.stockLevel === "in",
    );
    const counts = new Map<string, number>();
    for (const o of inCategory) counts.set(o.storeId, (counts.get(o.storeId) ?? 0) + 1);
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([storeId, value], i) => ({
        label: storeById(storeId).short,
        value,
        color: SERIES_COLORS[i % SERIES_COLORS.length],
      }));
  }, [category, activeStores, demoOffers]);

  const radarData = useMemo(() => {
    const maxPrice = Math.max(...sorted.map((o) => o.price), 1);
    const minPrice = Math.min(...sorted.map((o) => o.price), 1);
    return sorted.slice(0, 4).map((o, i) => {
      const storeOffers = demoOffers.filter((d) => d.storeId === o.storeId);
      const inStockPct =
        (storeOffers.filter((d) => d.inStock).length / Math.max(storeOffers.length, 1)) * 100;
      const series = generateHistory(part, offersByPart[part.id] ?? []).series.find(
        (s) => s.storeId === o.storeId,
      );
      const vols = series?.values ?? [];
      const mean = vols.reduce((a, b) => a + b, 0) / Math.max(vols.length, 1);
      const sd = Math.sqrt(
        vols.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(vols.length, 1),
      );
      const stability = Math.max(30, 100 - (mean ? (sd / mean) * 100 * 4 : 0));
      return {
        label: storeById(o.storeId).short,
        color: SERIES_COLORS[i % SERIES_COLORS.length],
        values: {
          value:
            minPrice === maxPrice
              ? 90
              : Math.round(100 - ((o.price - minPrice) / (maxPrice - minPrice)) * 70),
          discount: discountPct(o),
          stock: Math.round(inStockPct),
          stability: Math.round(stability),
        },
      };
    });
  }, [sorted, demoOffers, part, offersByPart]);

  const toggleStore = (id: string) =>
    setActiveStores((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next.size === 0 ? prev : next;
    });

  async function runLiveScrape() {
    setScraping(true);
    setLiveMsg(null);
    setLiveErr(null);
    try {
      const qs = new URLSearchParams({
        q: part.name,
        stores: [...activeStores].join(","),
      });
      const res = await fetch(`/api/search?${qs.toString()}`);
      const body = await res.json();
      setStoreStatus(Array.isArray(body.stores) ? body.stores : []);
      if (!res.ok) {
        setLiveErr(body.error ?? `Scraper returned ${res.status}`);
        return;
      }
      const liveOffers: Offer[] = (body.offers ?? []).map((o: Record<string, unknown>) => {
        const storeId = String(o.store_id ?? o.storeId ?? "");
        const price = Number(o.price ?? 0);
        const mrp = Number(o.mrp ?? price);
        const inStock = Boolean(o.in_stock ?? o.inStock ?? true);
        return {
          partId: part.id,
          storeId,
          title: String(o.title ?? part.name),
          price,
          mrp: Math.max(mrp, price),
          inStock,
          stockLevel: inStock ? "in" : "out",
          url: String(o.url ?? storeById(storeId).url),
          source: "live" as const,
        };
      });
      const fresh = liveOffers.filter((o) => o.price > 0 && activeStores.has(o.storeId));
      if (fresh.length === 0) {
        setLiveErr(
          "Live scrape finished but returned no priced offers — see per-store status below. Demo snapshot kept.",
        );
        return;
      }
      setOffersByPart((prev) => ({ ...prev, [part.id]: fresh }));
      setLiveMsg(`Live via Scrapling: ${fresh.length} offers from ${new Set(fresh.map((f) => f.storeId)).size} stores (${new Date().toLocaleTimeString("en-IN")}). History below is still the seeded sample until snapshots accrue.`);
    } catch (e) {
      setLiveErr(e instanceof Error ? e.message : String(e));
    } finally {
      setScraping(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-zinc-950 text-zinc-100">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(900px 500px at 15% -10%, rgba(163,230,53,.16), transparent 60%), radial-gradient(900px 600px at 90% 0%, rgba(167,139,250,.18), transparent 55%), radial-gradient(700px 500px at 50% 110%, rgba(34,211,238,.10), transparent 60%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-7xl px-4 pb-28 sm:px-6 sm:pb-16">
        {/* Header */}
        <header className="sticky top-0 z-40 -mx-4 border-b border-white/10 bg-zinc-950/80 px-4 backdrop-blur sm:-mx-6 sm:px-6">
          <div className="flex h-16 items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-lime-400 text-zinc-950">
              <Cpu className="size-5" />
            </div>
            <div className="leading-tight">
              <p className="font-semibold tracking-tight">PartHunt India</p>
              <p className="text-xs text-zinc-400">PC parts · 11 stores · prices in ₹</p>
            </div>
            <Badge className={`ml-auto sm:hidden ${isLive ? "bg-lime-400 text-zinc-950" : "bg-violet-500/20 text-violet-200"}`}>
                {isLive ? "Live" : "Demo"}
              </Badge>
            <div className="ml-auto hidden items-center gap-2 sm:flex">
              <Badge variant="outline" className="border-white/15 text-zinc-300">
                Scrapling · D4Vinci/Scrapling
              </Badge>
              <Badge variant="outline" className="border-white/15 text-zinc-300">
                Bklit charts
              </Badge>
              <Badge className={isLive ? "bg-lime-400 text-zinc-950" : "bg-violet-500/20 text-violet-200"}>
                {isLive ? "Live snapshot" : "Demo snapshot"}
              </Badge>
            </div>
          </div>
        </header>

        {/* Hero / search */}
        <section className="pt-10">
          <h1 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
            Find the cheapest PC part in India,{" "}
            <span className="text-lime-300">without opening 11 tabs.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-zinc-400">
            Compare GPUs, CPUs, boards, RAM, SSDs and more across Vedant, MDComputers,
            PrimeABGB, EliteHubs, PC Studio, IT Depot, Computech, Vishal,{" "}
            <span className="text-zinc-200">Kryptronix Gaming</span>, Amazon and Flipkart —
            then run a live Scrapling crawl to refresh the numbers.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
              <Input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Search parts — e.g. RTX 5070, 9800X3D, DDR5…"
                className="h-12 border-white/15 bg-white/5 pl-10 text-base placeholder:text-zinc-500"
              />
            </div>
            <Button
              onClick={runLiveScrape}
              disabled={scraping}
              className="h-12 w-full bg-lime-400 px-6 font-semibold text-zinc-950 hover:bg-lime-300 sm:w-auto"
            >
              {scraping ? <Loader2 className="animate-spin" /> : <RefreshCw />}
              {scraping ? "Crawling stores…" : "Live scrape with Scrapling"}
            </Button>
          </div>
          {liveMsg && (
            <p className="mt-3 rounded-xl border border-lime-400/30 bg-lime-400/10 px-4 py-2 text-sm text-lime-200">{liveMsg}</p>
          )}
          {liveErr && (
            <p className="mt-3 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-2 text-sm text-red-200">{liveErr}</p>
          )}
          {storeStatus.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {storeStatus.map((s) => (
                <Badge
                  key={s.store}
                  variant="outline"
                  className={
                    s.status === "ok"
                      ? "border-lime-400/40 text-lime-200"
                      : "border-red-400/40 text-red-200"
                  }
                  title={s.error ?? ""}
                >
                  {storeById(s.store).short}: {s.status === "ok" ? `${s.count ?? 0} offers` : "failed"}
                </Badge>
              ))}
            </div>
          )}
        </section>

        {/* Category + part picker */}
        <section className="mt-8">
          <div className="flex flex-wrap gap-2">
            {(["All", ...CATEGORIES] as const).map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={
                  category === c
                    ? "min-h-10 rounded-full bg-lime-400 px-4 py-2 text-sm font-semibold text-zinc-950"
                    : "min-h-10 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-zinc-300 hover:bg-white/10"
                }
              >
                {c}
              </button>
            ))}
          </div>
          <div className="mt-4 flex snap-x gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {filteredParts.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPartId(p.id)}
                className={
                  p.id === selectedPartId
                    ? "shrink-0 rounded-2xl border border-lime-400/60 bg-lime-400/10 px-4 py-3 text-left"
                    : "shrink-0 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left hover:bg-white/10"
                }
              >
                <span className="block whitespace-nowrap text-sm font-semibold">{p.name}</span>
                <span className="block whitespace-nowrap text-xs text-zinc-400">
                  {p.category} · {p.blurb}
                </span>
              </button>
            ))}
            {filteredParts.length === 0 && (
              <p className="text-sm text-zinc-500">No catalog parts match — live scrape still works for the selected part.</p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm text-zinc-400">Stores:</span>
            {STORES.map((s) => {
              const on = activeStores.has(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() => toggleStore(s.id)}
                  title={`${s.name} (${s.domain}) — ${s.note}`}
                  className={
                    on
                      ? "min-h-9 rounded-full bg-violet-500 px-3.5 py-1.5 text-xs font-semibold text-white"
                      : "min-h-9 rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-zinc-400 hover:bg-white/10"
                  }
                >
                  {s.short}
                </button>
              );
            })}
          </div>
        </section>

        {/* KPI cards */}
        <section className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <Card className="border-white/10 bg-white/5">
            <CardHeader className="p-4 pb-1 sm:p-6 sm:pb-1">
              <CardTitle className="text-sm font-medium text-zinc-400">Cheapest · {part.name}</CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <p className="text-2xl font-bold tracking-tight sm:text-3xl text-lime-300">
                {cheapest ? inr(cheapest.price) : "—"}
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                {cheapest ? storeById(cheapest.storeId).name : "no offers"} · {cheapest ? discountPct(cheapest) : 0}% off MRP
              </p>
              <div className="mt-3 h-10">
                {cheapestHistory.length > 1 && (
                  <AreaSparkline data={cheapestHistory} dataKey="v" color="var(--chart-1)" height={40} />
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-white/5">
            <CardHeader className="p-4 pb-1 sm:p-6 sm:pb-1">
              <CardTitle className="text-sm font-medium text-zinc-400">Average across stores</CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <p className="text-2xl font-bold tracking-tight sm:text-3xl">
                {sorted.length ? inr(Math.round(sorted.reduce((a, o) => a + o.price, 0) / sorted.length)) : "—"}
              </p>
              <p className="mt-1 text-xs text-zinc-400">{sorted.length} stores tracked for this part</p>
              <div className="mt-3 h-10">
                {storePriceBars.length > 1 && (
                  <BarSparkline data={storePriceBars} dataKey="v" color="var(--chart-2)" height={40} />
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-white/5">
            <CardHeader className="p-4 pb-1 sm:p-6 sm:pb-1">
              <CardTitle className="text-sm font-medium text-zinc-400">Price spread</CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <p className="flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl">
                <TrendingDown className="size-6 text-lime-300" />
                {cheapest && sorted.length > 1
                  ? `${Math.round(((sorted[sorted.length - 1].price - cheapest.price) / cheapest.price) * 100)}%`
                  : "—"}
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                dearest {sorted.length ? inr(sorted[sorted.length - 1].price) : "—"} vs cheapest{" "}
                {cheapest ? inr(cheapest.price) : "—"}
              </p>
              <p className="mt-3 text-xs text-zinc-500">Switching stores is literally free money.</p>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-white/5">
            <CardHeader className="p-4 pb-1 sm:p-6 sm:pb-1">
              <CardTitle className="text-sm font-medium text-zinc-400">Availability</CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <p className="text-2xl font-bold tracking-tight sm:text-3xl">
                {sorted.filter((o) => o.inStock).length}
                <span className="text-lg text-zinc-500">/{sorted.length} in stock</span>
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                {sorted.filter((o) => o.stockLevel === "low").length} low-stock ·{" "}
                {sorted.filter((o) => o.stockLevel === "out").length} out
              </p>
              <div className="mt-3 flex gap-1.5">
                {sorted.map((o) => (
                  <span
                    key={o.storeId}
                    title={storeById(o.storeId).name}
                    className={
                      "h-2.5 flex-1 rounded-full " +
                      (o.stockLevel === "in" ? "bg-lime-400" : o.stockLevel === "low" ? "bg-amber-400" : "bg-red-400/70")
                    }
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Charts */}
        <section className="mt-6 grid gap-4 lg:grid-cols-3">
          <Card className="border-white/10 bg-white/5 lg:col-span-2">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="flex items-center gap-2">
                <ArrowDownWideNarrow className="size-4 text-lime-300" /> Price by store
              </CardTitle>
              <p className="text-sm text-zinc-400">
                {part.name} — cheapest highlighted, ₹ compact labels
              </p>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              {scraping ? (
                <Skeleton className="h-56 w-full bg-white/10" />
              ) : sorted.length ? (
                <PriceByStoreChart offers={sorted} />
              ) : (
                <p className="py-10 text-center text-sm text-zinc-500">No offers for the selected stores.</p>
              )}
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-white/5">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="flex items-center gap-2">
                <Gauge className="size-4 text-lime-300" /> Deal depth
              </CardTitle>
              <p className="text-sm text-zinc-400">Cheapest offer vs its MRP</p>
            </CardHeader>
            <CardContent className="flex justify-center">
              {cheapest ? <DiscountGauge value={discountPct(cheapest)} /> : <p className="text-zinc-500">—</p>}
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-white/5">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle>Price history — top stores</CardTitle>
              <p className="text-sm text-zinc-400">
                Weekly seeded sample (12w). Live snapshots replace this as you scrape repeatedly.
              </p>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <HistoryLineChart points={history.points as unknown as Record<string, unknown>[]} storeIds={historyStores} />
              <div className="mt-2 flex flex-wrap gap-3">
                {historyStores.map((id, i) => (
                  <span key={id} className="flex items-center gap-1.5 text-xs text-zinc-400">
                    <span className="size-2.5 rounded-full" style={{ background: SERIES_COLORS[i % SERIES_COLORS.length] }} />
                    {storeById(id).short}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-white/5">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle>Cheapest vs median</CardTitle>
              <p className="text-sm text-zinc-400">Area = cheapest store, faint = median store price</p>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <CheapestAreaChart points={areaPoints as unknown as Record<string, unknown>[]} cheapestKey="cheapest" medianKey="median" />
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-white/5">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle>Where&apos;s actually in stock?</CardTitle>
              <p className="text-sm text-zinc-400">
                In-stock listings by store {category === "All" ? "(whole catalog)" : `(${category})`}
              </p>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <StorePieChart data={pieData} />
              <div className="mt-2 flex flex-wrap justify-center gap-3">
                {pieData.map((d) => (
                  <span key={d.label} className="flex items-center gap-1.5 text-xs text-zinc-400">
                    <span className="size-2.5 rounded-full" style={{ background: d.color }} />
                    {d.label} · {d.value}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-white/5 lg:col-span-2">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="flex items-center gap-2">
                <Radar className="size-4 text-lime-300" /> Store radar — top 4 cheapest for this part
              </CardTitle>
              <p className="text-sm text-zinc-400">Value · Discount · Stock health · Price stability (0–100)</p>
            </CardHeader>
            <CardContent className="flex justify-center">
              {radarData.length ? <StoreRadar data={radarData} /> : <p className="text-zinc-500">—</p>}
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-white/5">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle>Tracked stores</CardTitle>
              <p className="text-sm text-zinc-400">Click a store above to filter every chart + table</p>
            </CardHeader>
            <CardContent className="space-y-2">
              {STORES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => toggleStore(s.id)}
                  className="flex w-full items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left hover:bg-white/10"
                >
                  <span
                    className={"size-2 rounded-full " + (activeStores.has(s.id) ? "bg-lime-400" : "bg-zinc-600")}
                  />
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{s.name}</span>
                    <span className="block text-xs text-zinc-500">
                      {s.domain} · {s.type}
                      {s.city ? ` · ${s.city}` : ""}
                    </span>
                  </span>
                  <ArrowUpRight className="size-4 text-zinc-500" />
                </button>
              ))}
            </CardContent>
          </Card>
        </section>

        {/* Offers table */}
        <section className="mt-6">
          <Card className="border-white/10 bg-white/5">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle>Offers for {part.name}</CardTitle>
              <p className="text-sm text-zinc-400">
                {isLive
                  ? "Live Scrapling crawl — verify price/stock on the store page before buying."
                  : "Demo snapshot (deterministic seed). Hit “Live scrape” for fresh data per store."}
              </p>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              {scraping ? (
                <div className="space-y-2">
                  {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-10 w-full bg-white/10" />
                  ))}
                </div>
              ) : (
                <>
                  {/* Mobile: stacked offer cards (a 7-column table is unusable on a phone) */}
                  <div className="space-y-3 md:hidden">
                    {sorted.map((o, i) => {
                      const store = storeById(o.storeId);
                      return (
                        <div key={o.storeId + o.title} className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-medium">
                              {store.name}
                              {i === 0 && <Badge className="ml-2 bg-lime-400 text-zinc-950">cheapest</Badge>}
                            </p>
                            {stockBadge(o)}
                          </div>
                          <p className="mt-1 line-clamp-2 text-sm text-zinc-400">{o.title}</p>
                          <div className="mt-3 flex flex-wrap items-baseline gap-2">
                            <span className="text-2xl font-bold text-lime-300">{inr(o.price)}</span>
                            <span className="text-sm text-zinc-500 line-through">{inr(o.mrp)}</span>
                            <Badge variant="outline" className="border-white/15 text-zinc-200">−{discountPct(o)}%</Badge>
                          </div>
                          <a href={o.url} target="_blank" rel="noreferrer" className="mt-3 flex h-11 items-center justify-center gap-2 rounded-xl bg-lime-400 font-semibold text-zinc-950">
                            View deal <ExternalLink className="size-4" />
                          </a>
                        </div>
                      );
                    })}
                    {sorted.length === 0 && <p className="text-sm text-zinc-500">No offers for the selected stores.</p>}
                  </div>
                  <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10 hover:bg-transparent">
                      <TableHead className="text-zinc-400">Store</TableHead>
                      <TableHead className="text-zinc-400">Listing</TableHead>
                      <TableHead className="text-right text-zinc-400">Price</TableHead>
                      <TableHead className="text-right text-zinc-400">MRP</TableHead>
                      <TableHead className="text-zinc-400">Deal</TableHead>
                      <TableHead className="text-zinc-400">Stock</TableHead>
                      <TableHead className="text-right text-zinc-400">Buy</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sorted.map((o, i) => {
                      const store = storeById(o.storeId);
                      return (
                        <TableRow key={o.storeId + o.title} className="border-white/10 hover:bg-white/5">
                          <TableCell className="font-medium">
                            {store.name}
                            {i === 0 && (
                              <Badge className="ml-2 bg-lime-400 text-zinc-950">cheapest</Badge>
                            )}
                          </TableCell>
                          <TableCell className="max-w-72 truncate text-zinc-300">{o.title}</TableCell>
                          <TableCell className="text-right font-semibold text-lime-200">{inr(o.price)}</TableCell>
                          <TableCell className="text-right text-zinc-500 line-through">{inr(o.mrp)}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="border-white/15 text-zinc-200">
                              −{discountPct(o)}%
                            </Badge>
                          </TableCell>
                          <TableCell>{stockBadge(o)}</TableCell>
                          <TableCell className="text-right">
                            <a
                              href={o.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-sm text-lime-300 hover:underline"
                            >
                              View <ExternalLink className="size-3.5" />
                            </a>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </section>

        <Separator className="my-10 bg-white/10" />
        <footer className="flex flex-col gap-2 text-xs leading-relaxed text-zinc-500 sm:flex-row sm:items-center">
          <p className="flex-1">
            Prices are indicative demo data until you run the scraper; always confirm final
            price, stock and seller on the store page. Stores tracked:{" "}
            {STORES.map((s) => s.name).join(" · ")}.
          </p>
          <p>
            Frontend: Next.js + shadcn/ui + Bklit · Backend: Python + Scrapling (
            <a className="underline" href="https://github.com/D4Vinci/Scrapling" target="_blank" rel="noreferrer">
              D4Vinci/Scrapling
            </a>
            )
          </p>
        </footer>
      </div>

      {/* Mobile sticky action bar: cheapest price + live scrape, thumb-reachable */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-zinc-950/90 backdrop-blur sm:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-zinc-400">{part.name}</p>
            <p className="text-base font-bold text-lime-300">
              {cheapest ? inr(cheapest.price) : "—"}
              {cheapest ? <span className="text-xs font-normal text-zinc-500"> @ {storeById(cheapest.storeId).short}</span> : null}
            </p>
          </div>
          <Button
            onClick={runLiveScrape}
            disabled={scraping}
            className="h-11 shrink-0 bg-lime-400 px-4 font-semibold text-zinc-950 hover:bg-lime-300"
          >
            {scraping ? <Loader2 className="animate-spin" /> : <RefreshCw />}
            {scraping ? "Crawling" : "Live scrape"}
          </Button>
        </div>
      </div>
    </div>
  );
}
