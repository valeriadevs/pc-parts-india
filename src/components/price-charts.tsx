"use client";

import { Area, AreaChart } from "@/components/charts/area-chart";
import { Bar } from "@/components/charts/bar";
import { BarChart } from "@/components/charts/bar-chart";
import { BarXAxis } from "@/components/charts/bar-x-axis";
import { Gauge } from "@/components/charts/gauge";
import { Grid } from "@/components/charts/grid";
import { Line } from "@/components/charts/line";
import { LineChart } from "@/components/charts/line-chart";
import { PieCenter } from "@/components/charts/pie-center";
import { PieChart } from "@/components/charts/pie-chart";
import { PieSlice } from "@/components/charts/pie-slice";
import { RadarArea } from "@/components/charts/radar-area";
import { RadarAxis } from "@/components/charts/radar-axis";
import { RadarChart } from "@/components/charts/radar-chart";
import type { RadarData, RadarMetric } from "@/components/charts/radar-context";
import { RadarGrid } from "@/components/charts/radar-grid";
import { RadarLabels } from "@/components/charts/radar-labels";
import { ChartTooltip } from "@/components/charts/tooltip";
import { XAxis } from "@/components/charts/x-axis";
import { YAxis } from "@/components/charts/y-axis";
import { inrCompact, type Offer, storeById } from "@/lib/stores";
import { useEffect, useState } from "react";

/** Viewport width (1024 during SSR/prerender) so fixed-size charts shrink on phones. */
function useViewportWidth() {
  const [w, setW] = useState(1024);
  useEffect(() => {
    const onResize = () => setW(window.innerWidth);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return w;
}

const fitSize = (vw: number, max: number, min: number) =>
  Math.max(min, Math.min(max, vw - 96));

export const SERIES_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

export function PriceByStoreChart({ offers }: { offers: Offer[] }) {
  const cheapest = Math.min(...offers.map((o) => o.price));
  const data = offers.map((o) => ({
    store: storeById(o.storeId).short,
    price: o.price,
    color: o.price === cheapest ? "var(--chart-1)" : "var(--chart-2)",
  }));
  return (
    <BarChart
      data={data}
      xDataKey="store"
      margin={{ top: 36, right: 16, bottom: 8, left: 8 }}
      aspectRatio="2 / 1"
    >
      <Grid horizontal />
      <Bar
        dataKey="price"
        colorKey="color"
        lineCap={6}
        showValue
        valueLabelFormatter={(v: number) => inrCompact(v)}
        valueLabelPosition="top"
      />
      <YAxis formatValue={(v: number) => inrCompact(v)} numTicks={4} />
      <BarXAxis maxLabels={{ base: 5, sm: 7, md: 11 }} />
      <ChartTooltip />
    </BarChart>
  );
}

export function HistoryLineChart({
  points,
  storeIds,
}: {
  points: Record<string, unknown>[];
  storeIds: string[];
}) {
  return (
    <LineChart
      data={points}
      margin={{ top: 24, right: 16, bottom: 8, left: 8 }}
      aspectRatio="2 / 1"
    >
      <Grid horizontal />
      {storeIds.map((id, i) => (
        <Line key={id} dataKey={id} stroke={SERIES_COLORS[i % SERIES_COLORS.length]} strokeWidth={2.5} />
      ))}
      <YAxis formatValue={(v: number) => inrCompact(v)} numTicks={4} />
      <XAxis numTicks={{ base: 3, md: 5 }} />
      <ChartTooltip />
    </LineChart>
  );
}

export function CheapestAreaChart({
  points,
  cheapestKey,
  medianKey,
}: {
  points: Record<string, unknown>[];
  cheapestKey: string;
  /** tolerated for future overlay; median rendered as second Area below */
  medianKey?: string;
}) {
  return (
    <AreaChart
      data={points}
      margin={{ top: 24, right: 16, bottom: 8, left: 8 }}
      aspectRatio="2 / 1"
    >
      <Grid horizontal />
      <Area dataKey={cheapestKey} fill="var(--chart-1)" fillOpacity={0.4} stroke="var(--chart-1)" />
      {medianKey ? (
        <Area dataKey={medianKey} fill="var(--chart-2)" fillOpacity={0.14} stroke="var(--chart-2)" />
      ) : null}
      <YAxis formatValue={(v: number) => inrCompact(v)} numTicks={4} />
      <XAxis numTicks={{ base: 3, md: 5 }} />
      <ChartTooltip />
    </AreaChart>
  );
}

export function StorePieChart({
  data,
}: {
  data: { label: string; value: number; color: string }[];
}) {
  const vw = useViewportWidth();
  return (
    <PieChart data={data} innerRadius={0.62} size={fitSize(vw, 250, 180)} cornerRadius={4} padAngle={0.02}>
      {data.map((_, i) => (
        <PieSlice key={i} index={i} />
      ))}
      <PieCenter defaultLabel="listings" />
    </PieChart>
  );
}

export function DiscountGauge({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  const vw = useViewportWidth();
  const width = fitSize(vw, 260, 190);
  return (
    <Gauge
      value={clamped}
      centerValue={clamped}
      defaultLabel="off MRP (cheapest)"
      suffix="%"
      activeFill="var(--chart-1)"
      width={width}
      height={Math.round(width * 0.65)}
    />
  );
}

export function StoreRadar({ data }: { data: RadarData[] }) {
  const metrics: RadarMetric[] = [
    { key: "value", label: "Value" },
    { key: "discount", label: "Discount" },
    { key: "stock", label: "Stock" },
    { key: "stability", label: "Stability" },
  ];
  const vw = useViewportWidth();
  const size = fitSize(vw, 300, 220);
  return (
    <RadarChart data={data} metrics={metrics} size={size} margin={size < 260 ? 48 : 64}>
      <RadarGrid />
      <RadarAxis />
      <RadarLabels />
      {data.map((d, i) => (
        <RadarArea key={d.label} index={i} showGlow />
      ))}
    </RadarChart>
  );
}
