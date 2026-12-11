"use client";

import * as echarts from "echarts";
import { MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";

export interface HeatmapItemMeta {
  key: string;
  label: string;
  unit: string;
}

export interface DistrictHeatmapPoint {
  name: string;
  shortName: string;
  value: number;
  asOf: string;
}

export interface DecOverlayPin {
  slug: string;
  name: string;
  fullName: string;
  district: string;
  lat: number;
  lng: number;
  date: string;
  count: number;
}

export interface DistrictHeatmapResponse {
  asOf: string | null;
  items: HeatmapItemMeta[];
  heatmap: Record<string, DistrictHeatmapPoint[]>;
  decs: DecOverlayPin[];
}

const PALETTES = {
  blue: ["#eff6ff", "#bfdbfe", "#60a5fa", "#2563eb", "#1e3a8a"],
  amber: ["#fffbeb", "#fde68a", "#fbbf24", "#d97706", "#78350f"],
  teal: ["#f0fdfa", "#99f6e4", "#2dd4bf", "#0d9488", "#115e59"],
} as const;

type PaletteKey = keyof typeof PALETTES;

let sriLankaMapRegistered = false;

function formatVal(key: string, v: number): string {
  return key === "basket"
    ? v.toFixed(1)
    : `Rs. ${Math.round(v).toLocaleString()}`;
}

export default function SriLankaMarketHeatmap({
  data,
}: {
  data: DistrictHeatmapResponse;
}) {
  const router = useRouter();
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const chartInstanceRef = useRef<echarts.ECharts | null>(null);

  const defaultKey = data.items[0]?.key ?? "basket";
  const [currentKey, setCurrentKey] = useState<string>(defaultKey);
  const [palette, setPalette] = useState<PaletteKey>("blue");
  const [showDecs, setShowDecs] = useState<boolean>(true);
  const [mapReady, setMapReady] = useState<boolean>(sriLankaMapRegistered);

  const meta = useMemo(
    () =>
      data.items.find((i) => i.key === currentKey) ??
      data.items[0] ?? {
        key: "basket",
        label: "25-District Basket Index",
        unit: "Index (100 = avg)",
      },
    [data.items, currentKey],
  );

  const sortedRows = useMemo(() => {
    const raw = data.heatmap[currentKey] ?? [];
    return [...raw].sort((a, b) => a.value - b.value);
  }, [data.heatmap, currentKey]);

  const stats = useMemo(() => {
    if (sortedRows.length === 0) return null;
    const minRow = sortedRows[0];
    const maxRow = sortedRows[sortedRows.length - 1];
    const avg =
      sortedRows.reduce((sum, r) => sum + r.value, 0) / sortedRows.length;
    const spreadPct =
      minRow.value > 0
        ? (((maxRow.value - minRow.value) / minRow.value) * 100).toFixed(1)
        : "0.0";
    return { minRow, maxRow, avg, spreadPct };
  }, [sortedRows]);

  // Load & register Sri Lanka 25-district GeoJSON once
  useEffect(() => {
    let cancelled = false;
    if (sriLankaMapRegistered) {
      setMapReady(true);
      return;
    }

    fetch("/geo/sri-lanka-districts.json")
      .then((res) => res.json())
      .then((geoJson) => {
        if (cancelled) return;
        echarts.registerMap("sri_lanka", geoJson);
        sriLankaMapRegistered = true;
        setMapReady(true);
      })
      .catch((err) => {
        console.error("Failed to load Sri Lanka district GeoJSON:", err);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Initialize & dispose ECharts instance
  useEffect(() => {
    if (!mapReady || !chartContainerRef.current) return;

    const instance = echarts.init(chartContainerRef.current);
    chartInstanceRef.current = instance;

    const handleClick = (params: any) => {
      if (params?.seriesName === "Economic Centres" && params?.data?.slug) {
        router.push(`/markets/${params.data.slug}`);
      }
    };
    instance.on("click", handleClick);

    const handleResize = () => instance.resize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      instance.off("click", handleClick);
      instance.dispose();
      chartInstanceRef.current = null;
    };
  }, [mapReady, router]);

  // Update ECharts option whenever commodity, palette, or DEC overlay changes
  useEffect(() => {
    const chart = chartInstanceRef.current;
    if (!chart || !mapReady || !stats) return;

    const series: echarts.SeriesOption[] = [
      {
        name: meta.label,
        type: "map",
        map: "sri_lanka",
        geoIndex: 0,
        data: sortedRows,
      },
    ];

    if (showDecs && data.decs.length > 0) {
      series.push({
        name: "Economic Centres",
        type: "scatter",
        coordinateSystem: "geo",
        symbolSize: 9,
        cursor: "pointer",
        itemStyle: {
          color: "#0f172a",
          borderColor: "#ffffff",
          borderWidth: 1.8,
          shadowBlur: 6,
          shadowColor: "rgba(15,23,42,0.28)",
        },
        emphasis: {
          scale: 1.35,
          itemStyle: {
            color: "#7c3aed",
            borderColor: "#ffffff",
            borderWidth: 2,
          },
        },
        label: {
          show: true,
          position: "right",
          distance: 6,
          formatter: "{b}",
          color: "#0f172a",
          fontSize: 10.5,
          fontWeight: 700,
          textBorderColor: "#ffffff",
          textBorderWidth: 3,
        },
        labelLayout: { hideOverlap: true },
        data: data.decs.map((d) => ({
          name: d.name,
          slug: d.slug,
          fullName: d.fullName,
          district: d.district,
          count: d.count,
          date: d.date,
          value: [d.lng, d.lat, d.count],
        })),
      });
    }

    chart.setOption(
      {
        backgroundColor: "transparent",
        tooltip: {
          trigger: "item",
          backgroundColor: "#ffffff",
          borderColor: "#cbd5e1",
          borderWidth: 1,
          textStyle: { color: "#0f172a", fontSize: 12.5 },
          formatter: (p: any) => {
            if (p.seriesName === "Economic Centres" && p.data) {
              return `<div style="font-weight:700">${p.data.fullName}</div>
                <div style="color:#475569;font-size:11.5px;margin-top:2px">${p.data.district} · ${p.data.count} items tracked</div>
                <div style="color:#2563eb;font-size:11px;margin-top:4px;font-weight:600">Click to view market prices →</div>`;
            }
            if (p.value == null || Number.isNaN(p.value)) {
              return `<div style="font-weight:700">${p.name}</div><div style="color:#64748b">No data</div>`;
            }
            const diff = (((p.value - stats.avg) / stats.avg) * 100).toFixed(1);
            const sign = Number(diff) > 0 ? "+" : "";
            return `
              <div style="font-weight:700;font-size:13px">${p.name}</div>
              <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#2563eb;font-weight:700;margin-top:4px">${formatVal(currentKey, p.value)} (${sign}${diff}% vs avg)</div>
              <div style="color:#475569;font-size:11px;margin-top:3px">${meta.label} · ${meta.unit}</div>
            `;
          },
        },
        visualMap: {
          min: stats.minRow.value,
          max: stats.maxRow.value,
          left: 14,
          bottom: 20,
          calculable: true,
          text: ["Priciest", "Cheapest"],
          textStyle: { color: "#475569", fontSize: 11 },
          inRange: {
            color: [...PALETTES[palette]],
          },
          seriesIndex: 0,
        },
        geo: {
          map: "sri_lanka",
          aspectScale: 0.99,
          roam: true,
          zoom: 1.15,
          itemStyle: {
            areaColor: "#f1f5f9",
            borderColor: "#ffffff",
            borderWidth: 1.2,
          },
          emphasis: {
            label: {
              show: true,
              color: "#0f172a",
              fontSize: 11,
              fontWeight: 700,
              textBorderColor: "#ffffff",
              textBorderWidth: 3,
            },
            itemStyle: {
              areaColor: "#93c5fd",
              borderColor: "#1d4ed8",
              borderWidth: 1.6,
            },
          },
        },
        series,
      },
      true,
    );
  }, [
    mapReady,
    sortedRows,
    stats,
    meta,
    currentKey,
    palette,
    showDecs,
    data.decs,
  ]);

  const handleRowEnter = (geoName: string) => {
    const chart = chartInstanceRef.current;
    if (!chart) return;
    chart.dispatchAction({ type: "highlight", seriesIndex: 0, name: geoName });
    chart.dispatchAction({ type: "showTip", seriesIndex: 0, name: geoName });
  };

  const handleRowLeave = (geoName: string) => {
    const chart = chartInstanceRef.current;
    if (!chart) return;
    chart.dispatchAction({ type: "downplay", seriesIndex: 0, name: geoName });
    chart.dispatchAction({ type: "hideTip" });
  };

  if (!stats || data.items.length === 0) return null;

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
              25-District Retail Price Heatmap
            </span>
            {data.asOf && (
              <Badge variant="outline" className="text-[10px] font-mono">
                Snapshot: {data.asOf}
              </Badge>
            )}
          </div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
            {currentKey === "basket"
              ? `Retail food basket varies ${stats.spreadPct}% across Sri Lanka's 25 districts`
              : `${meta.label} retail prices range ${formatVal(currentKey, stats.minRow.value)} – ${formatVal(currentKey, stats.maxRow.value)} (+${stats.spreadPct}%)`}
          </h2>
          <p className="text-xs text-muted-foreground">
            Hover any district or row to compare against the islandwide average.
            Click any Economic Centre pin to open its live wholesale price
            sheet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-full border border-border bg-background p-0.5">
            {(["blue", "amber", "teal"] as PaletteKey[]).map((pal) => (
              <button
                key={pal}
                type="button"
                onClick={() => setPalette(pal)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                  palette === pal
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {pal}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground cursor-pointer select-none hover:text-foreground">
            <input
              type="checkbox"
              checked={showDecs}
              onChange={(e) => setShowDecs(e.target.checked)}
              className="accent-primary cursor-pointer"
            />
            <MapPin className="w-3 h-3" />
            <span>{data.decs.length} Hubs</span>
          </label>
        </div>
      </div>

      {/* Commodity Pills */}
      <div className="flex flex-wrap gap-1.5">
        {data.items.map((item) => {
          const active = item.key === currentKey;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setCurrentKey(item.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                active
                  ? "bg-primary text-primary-foreground border-primary shadow-xs"
                  : "bg-background text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Map + Ranked District Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-border bg-slate-50/70 p-2 h-[540px] relative">
          {!mapReady && (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
              Loading Sri Lanka 25-district map…
            </div>
          )}
          <div ref={chartContainerRef} className="w-full h-full" />
        </div>

        <div className="lg:col-span-5 rounded-xl border border-border bg-background p-4 flex flex-col gap-3 max-h-[540px]">
          <div className="grid grid-cols-2 gap-2.5 pb-3 border-b border-border">
            <div className="rounded-lg border border-border bg-card p-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Cheapest District
              </div>
              <div className="text-sm font-bold text-emerald-600 mt-0.5 truncate">
                {stats.minRow.shortName}
              </div>
              <div className="text-xs font-mono text-muted-foreground">
                {formatVal(currentKey, stats.minRow.value)}
              </div>
            </div>
            <div className="rounded-lg border border-border bg-card p-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Priciest District
              </div>
              <div className="text-sm font-bold text-rose-600 mt-0.5 truncate">
                {stats.maxRow.shortName}
              </div>
              <div className="text-xs font-mono text-muted-foreground">
                {formatVal(currentKey, stats.maxRow.value)}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto -mx-1 px-1">
            <table className="w-full text-xs border-collapse">
              <thead className="sticky top-0 bg-background z-10">
                <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left pb-2 font-semibold">District</th>
                  <th className="text-right pb-2 font-semibold">{meta.unit}</th>
                  <th className="text-right pb-2 font-semibold">vs Avg</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {sortedRows.map((row) => {
                  const diffNum = ((row.value - stats.avg) / stats.avg) * 100;
                  const diffStr = `${diffNum > 0 ? "+" : ""}${diffNum.toFixed(1)}%`;
                  const diffColor =
                    diffNum <= -4
                      ? "text-emerald-600"
                      : diffNum >= 4
                        ? "text-rose-600"
                        : "text-muted-foreground";
                  return (
                    <tr
                      key={row.name}
                      onMouseEnter={() => handleRowEnter(row.name)}
                      onMouseLeave={() => handleRowLeave(row.name)}
                      className="hover:bg-primary/5 transition-colors cursor-pointer"
                    >
                      <td className="py-1.5 font-medium text-foreground">
                        {row.shortName}
                      </td>
                      <td className="py-1.5 text-right font-mono font-semibold tabular-nums text-foreground">
                        {formatVal(currentKey, row.value)}
                      </td>
                      <td
                        className={`py-1.5 text-right font-mono font-semibold tabular-nums ${diffColor}`}
                      >
                        {diffStr}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-muted-foreground">
            Drag the scale handle on the map to filter districts by price range.
            Geometry: geoBoundaries LKA ADM2 (25/25 Districts).
          </p>
        </div>
      </div>
    </section>
  );
}
