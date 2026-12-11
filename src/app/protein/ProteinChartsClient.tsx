"use client";

import * as echarts from "echarts";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ProteinIndexItem } from "./ProteinTableClient";

const CAT_COLOR: Record<ProteinIndexItem["category"], string> = {
  Plant: "#059669",
  Animal: "#2563eb",
  Dairy: "#d97706",
};

interface EnrichedItem extends ProteinIndexItem {
  label: string;
  protKcalPct: number | null;
  openProtCost: number | null;
  smProtCost: number | null;
  smMarkupPct: number | null;
}

function fmtLkr(v: number | null): string {
  if (v === null || !Number.isFinite(v)) return "—";
  return `Rs. ${Math.round(v).toLocaleString("en-US")}`;
}

export default function ProteinChartsClient({
  items,
}: {
  items: ProteinIndexItem[];
}) {
  const router = useRouter();
  const [barMode, setBarMode] = useState<"ranked" | "channel">("ranked");
  const scatterRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  const enriched = useMemo<EnrichedItem[]>(() => {
    return items.map((it) => {
      const protKcalPct =
        it.caloriesPer100g && it.caloriesPer100g > 0
          ? +Math.min(
              ((it.proteinPer100g * 4) / it.caloriesPer100g) * 100,
              100,
            ).toFixed(1)
          : null;
      const openProtCost = it.openMarketPricePerKg
        ? Math.round((it.openMarketPricePerKg / (10 * it.proteinPer100g)) * 100)
        : null;
      const smProtCost = it.supermarketPricePerKg
        ? Math.round(
            (it.supermarketPricePerKg / (10 * it.proteinPer100g)) * 100,
          )
        : null;
      const smMarkupPct =
        it.openMarketPricePerKg && it.supermarketPricePerKg
          ? +(
              ((it.supermarketPricePerKg - it.openMarketPricePerKg) /
                it.openMarketPricePerKg) *
              100
            ).toFixed(1)
          : null;
      const label = it.name.replace(/\b\w/g, (c) => c.toUpperCase());
      return {
        ...it,
        label,
        protKcalPct,
        openProtCost,
        smProtCost,
        smMarkupPct,
      };
    });
  }, [items]);

  const byLabel = useMemo(
    () => Object.fromEntries(enriched.map((i) => [i.label, i])),
    [enriched],
  );

  // Scatter Quadrant Chart
  useEffect(() => {
    const el = scatterRef.current;
    if (!el || !enriched.length) return;

    const chart = echarts.init(el);
    const valid = enriched.filter((i) => i.protKcalPct !== null);
    const byCat: Record<
      ProteinIndexItem["category"],
      Array<{
        name: string;
        value: [number, number, number];
        raw: EnrichedItem;
      }>
    > = { Plant: [], Animal: [], Dairy: [] };

    for (const it of valid) {
      byCat[it.category].push({
        name: it.label,
        value: [it.lkrPer100gProtein, it.protKcalPct ?? 0, it.proteinPer100g],
        raw: it,
      });
    }

    const maxX = Math.max(...valid.map((i) => i.lkrPer100gProtein), 1800);
    const xCeiling = Math.ceil((maxX + 150) / 500) * 500;

    chart.setOption({
      backgroundColor: "transparent",
      grid: { left: 56, right: 24, top: 38, bottom: 48 },
      legend: {
        top: 0,
        right: 8,
        textStyle: { color: "#475569", fontSize: 11.5, fontWeight: 600 },
      },
      tooltip: {
        backgroundColor: "#ffffff",
        borderColor: "#cbd5e1",
        textStyle: { color: "#0f172a", fontSize: 12 },
        formatter: (p: unknown) => {
          const data = (p as { data?: { raw?: EnrichedItem } })?.data?.raw;
          if (!data) return "";
          const gapLine =
            data.smMarkupPct !== null
              ? `<div style="color:#475569;margin-top:3px">DCS: <b>${fmtLkr(data.openMarketPricePerKg)}</b>/kg · SM: <b>${fmtLkr(data.supermarketPricePerKg)}</b>/kg (${data.smMarkupPct > 0 ? "+" : ""}${data.smMarkupPct}%)</div>`
              : `<div style="color:#475569;margin-top:3px">Best Retail: <b>${fmtLkr(data.bestPricePerKg)}</b>/kg (${data.bestChannel})</div>`;
          return `
            <div style="font-weight:800;font-size:13px;margin-bottom:4px">${data.label} <span style="font-weight:600;color:${CAT_COLOR[data.category]};font-size:11px">(${data.category})</span></div>
            <div style="font-family:monospace;font-weight:700;color:#0f172a">${fmtLkr(data.lkrPer100gProtein)} / 100g protein</div>
            <div style="color:#0f766e;font-weight:600;margin-top:2px">${data.protKcalPct}% of calories from protein (${data.proteinPer100g}g / ${data.caloriesPer100g} kcal)</div>
            ${gapLine}
            ${data.note ? `<div style="color:#64748b;font-size:11px;margin-top:4px;max-width:250px;white-space:normal">${data.note}</div>` : ""}
            <div style="color:#2563eb;font-size:11px;font-weight:600;margin-top:6px">Click bubble to view ingredient →</div>
          `;
        },
      },
      xAxis: {
        type: "value",
        name: "Cost per 100g Protein (LKR) →",
        nameLocation: "middle",
        nameGap: 28,
        nameTextStyle: { color: "#475569", fontSize: 11, fontWeight: 600 },
        min: 0,
        max: xCeiling,
        splitLine: { lineStyle: { color: "#f1f5f9" } },
        axisLine: { lineStyle: { color: "#cbd5e1" } },
        axisLabel: {
          color: "#475569",
          fontSize: 10.5,
          formatter: (v: number) => `Rs.${v}`,
        },
      },
      yAxis: {
        type: "value",
        name: "Protein Density (% of kcal)",
        nameTextStyle: {
          color: "#475569",
          fontSize: 11,
          fontWeight: 600,
          padding: [0, 0, 4, 82],
        },
        min: 0,
        max: 100,
        interval: 20,
        splitLine: { lineStyle: { color: "#f1f5f9" } },
        axisLine: { lineStyle: { color: "#cbd5e1" } },
        axisLabel: {
          color: "#475569",
          fontSize: 10.5,
          formatter: (v: number) => `${v}%`,
        },
      },
      series: (["Plant", "Animal", "Dairy"] as const).map((cat, idx) => ({
        name: cat,
        type: "scatter",
        cursor: "pointer",
        symbolSize: (val: number[]) =>
          Math.max(12, Math.min(34, Math.sqrt(val[2] ?? 10) * 4.2)),
        itemStyle: {
          color: CAT_COLOR[cat],
          opacity: 0.86,
          borderColor: "#ffffff",
          borderWidth: 1.5,
          shadowBlur: 5,
          shadowColor: "rgba(15,23,42,0.12)",
        },
        label: {
          show: true,
          formatter: (p: unknown) =>
            (p as { data?: { name?: string } })?.data?.name ?? "",
          position: "top",
          distance: 4,
          color: "#1e293b",
          fontSize: 10,
          fontWeight: 600,
        },
        labelLayout: { hideOverlap: true },
        emphasis: {
          focus: "self",
          label: { show: true, fontWeight: 800, fontSize: 11.5 },
        },
        markArea:
          idx === 0
            ? {
                silent: true,
                data: [
                  [
                    {
                      name: "SWEET SPOT\nCheap & Lean",
                      xAxis: 0,
                      yAxis: 45,
                      itemStyle: { color: "rgba(5, 150, 105, 0.06)" },
                      label: {
                        color: "#047857",
                        fontSize: 10,
                        fontWeight: 700,
                        position: "insideTopLeft",
                        offset: [8, 8],
                      },
                    },
                    { xAxis: 800, yAxis: 100 },
                  ],
                ],
              }
            : undefined,
        markLine:
          idx === 0
            ? {
                silent: true,
                symbol: "none",
                lineStyle: { color: "#cbd5e1", type: "dashed", width: 1.2 },
                label: { show: false },
                data: [{ xAxis: 800 }, { yAxis: 45 }],
              }
            : undefined,
        data: byCat[cat],
      })),
    });

    chart.on("click", (params: unknown) => {
      const slug = (params as { data?: { raw?: EnrichedItem } })?.data?.raw
        ?.slug;
      if (slug) router.push(`/ingredient/${slug}`);
    });

    const onResize = () => chart.resize();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      chart.dispose();
    };
  }, [enriched, router]);

  // Right Ranked Bar / Channel Dumbbell Chart
  useEffect(() => {
    const el = barRef.current;
    if (!el || !enriched.length) return;

    const chart = echarts.init(el);

    if (barMode === "ranked") {
      const sorted = [...enriched].sort(
        (a, b) => b.lkrPer100gProtein - a.lkrPer100gProtein,
      );
      chart.setOption({
        backgroundColor: "transparent",
        grid: { left: 108, right: 60, top: 12, bottom: 28 },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          backgroundColor: "#ffffff",
          borderColor: "#cbd5e1",
          textStyle: { color: "#0f172a", fontSize: 12 },
          formatter: (params: unknown) => {
            const arr = params as Array<{ dataIndex: number }>;
            const it = sorted[arr[0]?.dataIndex ?? 0];
            if (!it) return "";
            return `
              <div style="font-weight:800">${it.label} (${it.category})</div>
              <div style="font-family:monospace;font-weight:700;color:${CAT_COLOR[it.category]};margin-top:3px">${fmtLkr(it.lkrPer100gProtein)} / 100g protein</div>
              <div style="color:#475569;margin-top:2px">Best: ${fmtLkr(it.bestPricePerKg)}/kg (${it.bestChannel})</div>
              <div style="color:#475569">Protein: ${it.proteinPer100g}g / 100g (${it.protKcalPct}% of kcal)</div>
              <div style="color:#2563eb;font-size:11px;font-weight:600;margin-top:5px">Click to view ingredient →</div>
            `;
          },
        },
        xAxis: {
          type: "value",
          splitLine: { lineStyle: { color: "#f1f5f9" } },
          axisLabel: {
            color: "#475569",
            fontSize: 10,
            formatter: (v: number) => `Rs.${v}`,
          },
        },
        yAxis: {
          type: "category",
          triggerEvent: true,
          data: sorted.map((i) => i.label),
          axisLine: { lineStyle: { color: "#cbd5e1" } },
          axisTick: { show: false },
          axisLabel: { color: "#1e293b", fontSize: 10.5, fontWeight: 600 },
        },
        series: [
          {
            type: "bar",
            cursor: "pointer",
            barMaxWidth: 14,
            data: sorted.map((i) => ({
              value: i.lkrPer100gProtein,
              raw: i,
              itemStyle: {
                color: CAT_COLOR[i.category],
                borderRadius: [0, 5, 5, 0],
              },
            })),
            label: {
              show: true,
              position: "right",
              formatter: (p: unknown) =>
                `Rs. ${Number((p as { value?: number })?.value ?? 0).toLocaleString("en-US")}`,
              color: "#334155",
              fontSize: 10,
              fontFamily: "monospace",
              fontWeight: 700,
            },
          },
        ],
      });
    } else {
      const dual = enriched
        .filter((i) => i.openProtCost !== null && i.smProtCost !== null)
        .sort(
          (a, b) =>
            (a.smProtCost ?? 0) -
            (a.openProtCost ?? 0) -
            ((b.smProtCost ?? 0) - (b.openProtCost ?? 0)),
        );

      chart.setOption({
        backgroundColor: "transparent",
        grid: { left: 108, right: 28, top: 34, bottom: 28 },
        legend: {
          top: 0,
          right: 8,
          textStyle: { color: "#475569", fontSize: 11, fontWeight: 600 },
          data: ["Open Market (DCS)", "Supermarket Median"],
        },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          backgroundColor: "#ffffff",
          borderColor: "#cbd5e1",
          textStyle: { color: "#0f172a", fontSize: 12 },
          formatter: (params: unknown) => {
            const arr = params as Array<{ dataIndex: number }>;
            const it = dual[arr[0]?.dataIndex ?? 0];
            if (!it) return "";
            const diff = (it.smProtCost ?? 0) - (it.openProtCost ?? 0);
            const sgn = diff > 0 ? "+" : "";
            return `
              <div style="font-weight:800;margin-bottom:4px">${it.label}</div>
              <div style="color:#0f766e;font-family:monospace;font-weight:700">Open Market (DCS): ${fmtLkr(it.openProtCost)} / 100g (${fmtLkr(it.openMarketPricePerKg)}/kg)</div>
              <div style="color:#d97706;font-family:monospace;font-weight:700;margin-top:2px">Supermarket: ${fmtLkr(it.smProtCost)} / 100g (${fmtLkr(it.supermarketPricePerKg)}/kg)</div>
              <div style="color:${diff > 0 ? "#e11d48" : "#059669"};font-weight:700;margin-top:4px">Gap: ${sgn}${fmtLkr(diff)} / 100g (${(it.smMarkupPct ?? 0) > 0 ? "+" : ""}${it.smMarkupPct}%)</div>
              <div style="color:#2563eb;font-size:11px;font-weight:600;margin-top:5px">Click to view ingredient →</div>
            `;
          },
        },
        xAxis: {
          type: "value",
          splitLine: { lineStyle: { color: "#f1f5f9" } },
          axisLabel: {
            color: "#475569",
            fontSize: 10,
            formatter: (v: number) => `Rs.${v}`,
          },
        },
        yAxis: {
          type: "category",
          triggerEvent: true,
          data: dual.map((i) => i.label),
          axisLine: { lineStyle: { color: "#cbd5e1" } },
          axisTick: { show: false },
          axisLabel: { color: "#1e293b", fontSize: 10.5, fontWeight: 600 },
        },
        series: [
          {
            type: "custom",
            silent: true,
            renderItem: (
              params: { dataIndex: number },
              api: {
                coord: (v: [number, number]) => [number, number];
                value: (idx: number) => number;
              },
            ) => {
              const y = api.coord([0, params.dataIndex])[1];
              const x1 = api.coord([api.value(0), params.dataIndex])[0];
              const x2 = api.coord([api.value(1), params.dataIndex])[0];
              return {
                type: "line",
                shape: { x1, y1: y, x2, y2: y },
                style: {
                  stroke: api.value(1) < api.value(0) ? "#10b981" : "#cbd5e1",
                  lineWidth: 3,
                },
              };
            },
            data: dual.map((i) => [i.openProtCost ?? 0, i.smProtCost ?? 0]),
          },
          {
            name: "Open Market (DCS)",
            type: "scatter",
            cursor: "pointer",
            symbolSize: 10,
            itemStyle: {
              color: "#0f766e",
              borderColor: "#ffffff",
              borderWidth: 1.5,
            },
            data: dual.map((i) => ({ value: i.openProtCost ?? 0, raw: i })),
          },
          {
            name: "Supermarket Median",
            type: "scatter",
            cursor: "pointer",
            symbolSize: 10,
            itemStyle: {
              color: "#d97706",
              borderColor: "#ffffff",
              borderWidth: 1.5,
            },
            data: dual.map((i) => ({ value: i.smProtCost ?? 0, raw: i })),
          },
        ],
      });
    }

    chart.on("click", (params: unknown) => {
      const p = params as {
        data?: { raw?: EnrichedItem };
        componentType?: string;
        value?: string;
      };
      const slug =
        p?.data?.raw?.slug ||
        (p?.componentType === "yAxis" && p.value
          ? byLabel[p.value]?.slug
          : undefined);
      if (slug) router.push(`/ingredient/${slug}`);
    });

    const onResize = () => chart.resize();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      chart.dispose();
    };
  }, [enriched, barMode, byLabel, router]);

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-foreground">
            Interactive Protein Value &amp; Channel Explorer
          </h2>
          <p className="text-xs text-muted-foreground">
            Click any bubble, bar, or label to jump straight to its ingredient
            page.
          </p>
        </div>

        <div className="inline-flex rounded-full border border-border bg-card p-0.5 text-xs font-semibold shadow-xs">
          <button
            type="button"
            onClick={() => setBarMode("ranked")}
            className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${
              barMode === "ranked"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Ranked Cost (Rs./100g)
          </button>
          <button
            type="button"
            onClick={() => setBarMode("channel")}
            className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${
              barMode === "channel"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Open Market vs. Supermarket
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-xl border border-border bg-white p-4 shadow-xs">
          <div className="text-sm font-bold text-slate-900">
            Protein Value vs. Lean-ness Quadrant
          </div>
          <div className="text-xs text-slate-500 mb-2">
            Left = cheaper per 100g protein · Up = leaner (% calories from
            protein) · Size = g protein / 100g
          </div>
          <div ref={scatterRef} className="w-full h-[480px]" />
        </div>

        <div className="lg:col-span-5 rounded-xl border border-border bg-white p-4 shadow-xs">
          <div className="text-sm font-bold text-slate-900">
            {barMode === "ranked"
              ? "Cheapest to Priciest (LKR / 100g Protein)"
              : "Open Market (DCS) vs. Supermarket Gap"}
          </div>
          <div className="text-xs text-slate-500 mb-2">
            {barMode === "ranked"
              ? "Sorted by best retail channel · Color = Plant / Animal / Dairy"
              : "Cost per 100g protein across both channels"}
          </div>
          <div ref={barRef} className="w-full h-[480px]" />
        </div>
      </div>
    </section>
  );
}
