"use client";

import { ArrowDownRight, ArrowUpRight, Minus, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import IngredientThumb from "@/components/IngredientThumb";
import StoreLogo from "@/components/StoreLogo";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { getLocalNames } from "@/lib/ingredient-seo";

export interface PriceTodayItem {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
  priceUnit?: string;
  productCount: number;
  storeCount: number;
  cheapestPrice: number;
  cheapestStore: string;
  cheapestProduct: string;
  cheapestUnit: string | null;
  cheapestQuantity: number | null;
  highestPrice: number;
  highestStore: string;
  spreadPct: number;
  change7dPct: number | null;
  change30dPct: number | null;
  stores: Array<{
    store: string;
    minPrice: number;
    productName: string;
    unit: string | null;
    quantity: number | null;
  }>;
}

const STORE_BADGE_STYLES: Record<string, string> = {
  Keells:
    "bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 border-emerald-600/30",
  Cargills: "bg-red-600/15 text-red-700 dark:text-red-400 border-red-600/30",
  SPAR: "bg-green-700/15 text-green-700 dark:text-green-400 border-green-700/30",
  Arpico: "bg-blue-600/15 text-blue-700 dark:text-blue-400 border-blue-600/30",
  Glomark:
    "bg-indigo-600/15 text-indigo-700 dark:text-indigo-400 border-indigo-600/30",
};

function formatLkr(price: number): string {
  return `Rs. ${Math.round(price).toLocaleString("en-US")}`;
}

function ChangeBadge({ value }: { value: number | null }) {
  if (value === null || !Number.isFinite(value)) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs text-muted-foreground font-mono">
        <Minus className="w-3 h-3" /> —
      </span>
    );
  }
  if (value <= -1) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-semibold font-mono text-emerald-600 dark:text-emerald-400">
        <ArrowDownRight className="w-3.5 h-3.5" />
        {value.toFixed(1)}%
      </span>
    );
  }
  if (value >= 1) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-semibold font-mono text-rose-600 dark:text-rose-400">
        <ArrowUpRight className="w-3.5 h-3.5" />+{value.toFixed(1)}%
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-0.5 text-xs font-mono text-muted-foreground">
      0.0%
    </span>
  );
}

export default function PricesTableClient({
  items,
}: {
  items: PriceTodayItem[];
}) {
  const [query, setQuery] = useState("");
  const [storeFilter, setStoreFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"default" | "spread" | "change7d">(
    "default",
  );

  const allStores = useMemo(() => {
    const s = new Set<string>();
    for (const item of items) {
      for (const st of item.stores) s.add(st.store);
    }
    return Array.from(s).sort();
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((item) => {
      if (
        storeFilter !== "all" &&
        item.cheapestStore.toLowerCase() !== storeFilter.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      const local = getLocalNames(item.name).join(" ").toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        local.includes(q) ||
        item.cheapestStore.toLowerCase().includes(q)
      );
    });

    if (sortBy === "spread") {
      return [...list].sort((a, b) => b.spreadPct - a.spreadPct);
    }
    if (sortBy === "change7d") {
      return [...list].sort(
        (a, b) => (a.change7dPct ?? 999) - (b.change7dPct ?? 999),
      );
    }
    return list;
  }, [items, query, storeFilter, sortBy]);

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name or Singlish (e.g. dehi, parippu, pol)..."
            className="pl-9 h-9 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            aria-label="Filter by cheapest store"
            value={storeFilter}
            onChange={(e) => setStoreFilter(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-2.5 text-xs"
          >
            <option value="all">All Cheapest Stores</option>
            {allStores.map((st) => (
              <option key={st} value={st}>
                Cheapest at {st}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort items"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "default" | "spread" | "change7d")
            }
            className="h-9 rounded-md border border-input bg-background px-2.5 text-xs"
          >
            <option value="default">Sort: Household Staples</option>
            <option value="spread">Sort: Biggest Store Spread</option>
            <option value="change7d">Sort: Biggest 7d Drop</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border overflow-x-auto bg-card shadow-xs">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <th className="py-3 px-4 font-semibold">Ingredient</th>
              <th className="py-3 px-4 font-semibold">Cheapest Today</th>
              <th className="py-3 px-4 font-semibold text-right">
                Store Spread
              </th>
              <th className="py-3 px-4 font-semibold text-right">7d Change</th>
              <th className="py-3 px-4 font-semibold text-right">30d Change</th>
              <th className="py-3 px-4 font-semibold">Supermarket Prices</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {filtered.map((item) => {
              const localNames = getLocalNames(item.name);
              const badgeStyle =
                STORE_BADGE_STYLES[item.cheapestStore] ||
                "bg-muted text-foreground border-border";
              return (
                <tr
                  key={item.id}
                  className="group hover:bg-muted/25 transition-colors"
                >
                  <td className="py-3.5 px-4 align-top">
                    <div className="flex items-start gap-3">
                      <Link
                        href={`/ingredient/${item.slug}`}
                        className="h-10 w-10 rounded-lg overflow-hidden border border-border/70 bg-muted/40 shrink-0 flex items-center justify-center mt-0.5"
                      >
                        <IngredientThumb src={item.imageUrl} name={item.name} />
                      </Link>
                      <div className="min-w-0">
                        <Link
                          href={`/ingredient/${item.slug}`}
                          className="font-semibold capitalize text-foreground hover:text-primary transition-colors block"
                        >
                          {item.name}
                        </Link>
                        {localNames.length > 0 && (
                          <span className="text-xs text-muted-foreground block mt-0.5">
                            {localNames.join(" · ")}
                          </span>
                        )}
                        <span className="text-[11px] text-muted-foreground/80">
                          {item.productCount} SKUs across {item.storeCount}{" "}
                          {item.storeCount === 1 ? "chain" : "chains"}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 align-top whitespace-nowrap">
                    <div className="font-bold font-mono text-foreground">
                      {formatLkr(item.cheapestPrice)}
                      <span className="text-xs font-normal text-muted-foreground">
                        /{item.priceUnit || "kg"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Badge
                        variant="outline"
                        className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0 h-5 font-semibold ${badgeStyle}`}
                      >
                        <StoreLogo store={item.cheapestStore} size="xs" />
                        <span>{item.cheapestStore}</span>
                      </Badge>
                      <span
                        className="text-[11px] text-muted-foreground max-w-[160px] truncate"
                        title={item.cheapestProduct}
                      >
                        {item.cheapestProduct}
                      </span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                    {item.storeCount >= 2 ? (
                      <div>
                        <span className="font-mono font-semibold text-foreground">
                          +{item.spreadPct.toFixed(0)}%
                        </span>
                        <span className="block text-[11px] text-muted-foreground font-mono">
                          up to {formatLkr(item.highestPrice)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                    <ChangeBadge value={item.change7dPct} />
                  </td>

                  <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                    <ChangeBadge value={item.change30dPct} />
                  </td>

                  <td className="py-3.5 px-4 align-top">
                    <div className="flex flex-wrap gap-1.5 max-w-xs">
                      {item.stores.map((st) => (
                        <span
                          key={st.store}
                          title={st.productName}
                          className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-background px-2 py-0.5 text-[11px]"
                        >
                          <span className="font-medium text-muted-foreground">
                            {st.store}:
                          </span>
                          <span className="font-mono font-semibold text-foreground">
                            {formatLkr(st.minPrice)}
                          </span>
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No matching staples found. Try clearing your filter or search on the{" "}
            <Link href="/" className="text-primary hover:underline">
              full 10,800+ ingredient database
            </Link>
            .
          </div>
        )}
      </div>
    </div>
  );
}
