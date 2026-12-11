"use client";

import { Building2, Store, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface MarketPriceObservation {
  id: string;
  marketId: string;
  marketSlug: string;
  marketName: string;
  marketType: string;
  district: string | null;
  sourceName: string;
  channel: string;
  tradeType: "wholesale" | "retail" | "farm_gate" | string;
  periodType: string;
  priceDate: string;
  rawItemName: string;
  unit: string;
  priceAvg: number | null;
  normalizedPrice: number | null;
  currency: string;
}

export interface IngredientMarketPricesPayload {
  ingredient?: { id: string; name: string };
  asOf?: string | null;
  summary?: {
    wholesaleMin: number | null;
    wholesaleMax: number | null;
    wholesaleAvg: number | null;
    retailMin: number | null;
    retailMax: number | null;
    retailAvg: number | null;
    polaMin: number | null;
    polaMax: number | null;
    polaAvg: number | null;
    spreadWholesaleToRetailPct: number | null;
    marketCount: number;
  };
  latestByMarket?: MarketPriceObservation[];
}

function fmtLkr(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  return `Rs. ${Math.round(v).toLocaleString("en-US")}`;
}

export default function OpenMarketPricesCard({
  marketPrices,
}: {
  marketPrices: IngredientMarketPricesPayload | null;
}) {
  const rawRows = marketPrices?.latestByMarket ?? [];
  if (!marketPrices || rawRows.length === 0) return null;

  // Strict freshness guard: never compare stale/archived rows to today's prices.
  // Daily rows must be within 2 days of `asOf`; weekly bulletins (DCS) within 10 days; monthly archives excluded.
  const anchorMs = marketPrices.asOf
    ? new Date(marketPrices.asOf).getTime()
    : Date.now();
  const baseMs = Number.isFinite(anchorMs) ? anchorMs : Date.now();

  const rows = rawRows.filter((r) => {
    if (r.periodType === "monthly" || /wfp/i.test(r.sourceName)) return false;
    const t = new Date(r.priceDate).getTime();
    if (!Number.isFinite(t)) return false;
    const maxAgeDays = r.periodType === "weekly" ? 10 : 2;
    return baseMs - t <= maxAgeDays * 86_400_000;
  });
  if (rows.length === 0) return null;

  const summary = marketPrices.summary;
  const dcsRow = rows.find((r) => /dcs/i.test(r.sourceName));

  // Sort: DCS Colombo Retail first, then other retail, then wholesale; newest date first within each tier
  const sortedRows = [...rows].sort((a, b) => {
    const score = (r: MarketPriceObservation) => {
      if (/dcs/i.test(r.sourceName)) return 0;
      if (r.tradeType === "retail") return 1;
      if (r.tradeType === "wholesale") return 2;
      return 3;
    };
    const diff = score(a) - score(b);
    if (diff !== 0) return diff;
    const dateDiff = b.priceDate.localeCompare(a.priceDate);
    if (dateDiff !== 0) return dateDiff;
    return (a.normalizedPrice ?? 0) - (b.normalizedPrice ?? 0);
  });

  const displayUnit = dcsRow?.unit || rows[0]?.unit || "kg";

  return (
    <section className="rounded-xl border border-border bg-card text-card-foreground p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold tracking-tight flex items-center gap-2">
              <Store className="h-4 w-4 text-emerald-600" />
              Live Open Market &amp; Economic Centre Prices
            </h2>
            {marketPrices.asOf && (
              <Badge variant="secondary" className="font-mono text-[11px]">
                As of {marketPrices.asOf}
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Direct official Sri Lankan market &amp; DEC wholesale prices (never
            substitute pricing). Used alongside supermarket medians on the{" "}
            <a
              href="/protein"
              className="underline underline-offset-2 hover:text-foreground font-medium"
            >
              Protein Index
            </a>
            .
          </p>
        </div>

        <Badge
          variant="outline"
          className="text-[11px] border-emerald-600/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-400"
        >
          Direct Market Data · {rows.length}{" "}
          {rows.length === 1 ? "Feed" : "Feeds"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {dcsRow && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3.5 space-y-0.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Colombo Open Market (DCS)
            </div>
            <div className="font-mono text-lg font-extrabold text-foreground">
              {fmtLkr(dcsRow.normalizedPrice ?? dcsRow.priceAvg)} /{" "}
              {dcsRow.unit}
            </div>
            <div className="text-[11px] text-muted-foreground truncate">
              {dcsRow.rawItemName} · Weekly bulletin · {dcsRow.priceDate}
            </div>
          </div>
        )}

        {summary?.retailAvg !== null && summary?.retailAvg !== undefined && (
          <div className="rounded-lg border border-border bg-muted/20 p-3.5 space-y-0.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Store className="h-3 w-3" /> Open-Market Retail Avg
            </div>
            <div className="font-mono text-lg font-extrabold text-foreground">
              {fmtLkr(summary.retailAvg)} / {displayUnit}
            </div>
            <div className="text-[11px] text-muted-foreground">
              Range: {fmtLkr(summary.retailMin)} – {fmtLkr(summary.retailMax)}
            </div>
          </div>
        )}

        {summary?.wholesaleAvg !== null &&
          summary?.wholesaleAvg !== undefined && (
            <div className="rounded-lg border border-border bg-muted/20 p-3.5 space-y-0.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Building2 className="h-3 w-3" /> DEC Wholesale Avg
              </div>
              <div className="font-mono text-lg font-extrabold text-foreground">
                {fmtLkr(summary.wholesaleAvg)} / {displayUnit}
              </div>
              <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                {summary.spreadWholesaleToRetailPct !== null &&
                summary.spreadWholesaleToRetailPct !== undefined ? (
                  <>
                    <TrendingUp className="h-3 w-3 text-amber-600" />+
                    {Math.round(summary.spreadWholesaleToRetailPct)}%
                    wholesale→retail spread
                  </>
                ) : (
                  <>
                    Range: {fmtLkr(summary.wholesaleMin)} –{" "}
                    {fmtLkr(summary.wholesaleMax)}
                  </>
                )}
              </div>
            </div>
          )}
      </div>

      <div className="rounded-lg border border-border overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
              <th className="py-2.5 px-3 font-semibold">Market / Hub</th>
              <th className="py-2.5 px-3 font-semibold">Reported Item</th>
              <th className="py-2.5 px-3 font-semibold">Channel</th>
              <th className="py-2.5 px-3 font-semibold text-right">Price</th>
              <th className="py-2.5 px-3 font-semibold text-right">
                Date &amp; Cadence
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {sortedRows.slice(0, 10).map((row) => (
              <tr key={row.id} className="hover:bg-muted/20 transition-colors">
                <td className="py-2.5 px-3 font-medium text-foreground">
                  <div>{row.marketName}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {row.sourceName}
                    {row.district ? ` · ${row.district}` : ""}
                  </div>
                </td>
                <td className="py-2.5 px-3 text-muted-foreground">
                  {row.rawItemName}
                </td>
                <td className="py-2.5 px-3">
                  <Badge
                    variant="outline"
                    className={`text-[10px] capitalize ${
                      row.tradeType === "retail"
                        ? "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "border-blue-600/30 bg-blue-500/10 text-blue-700 dark:text-blue-400"
                    }`}
                  >
                    {row.tradeType}
                  </Badge>
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-foreground whitespace-nowrap">
                  {fmtLkr(row.normalizedPrice ?? row.priceAvg)} / {row.unit}
                </td>
                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                  <div className="font-mono text-xs text-muted-foreground">
                    {row.priceDate}
                  </div>
                  <div
                    className={`text-[10px] font-medium uppercase tracking-wider ${
                      row.periodType === "weekly"
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-emerald-600/80 dark:text-emerald-400/80"
                    }`}
                  >
                    {row.periodType === "weekly" ? "Weekly" : "Daily"}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
