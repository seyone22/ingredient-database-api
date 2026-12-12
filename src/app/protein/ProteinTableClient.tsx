"use client";

import { Info, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import IngredientThumb from "@/components/IngredientThumb";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { getLocalNames } from "@/lib/ingredient-seo";
import ProteinChartsClient from "./ProteinChartsClient";

export interface ProteinIndexItem {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
  category: "Plant" | "Animal" | "Dairy";
  proteinPer100g: number;
  caloriesPer100g: number | null;
  openMarketPricePerKg: number | null;
  supermarketPricePerKg: number | null;
  supermarketSkuCount: number;
  bestPricePerKg: number;
  bestChannel: "Open Market (DCS)" | "Supermarket";
  lkrPer100gProtein: number;
  lkrPer1000Kcal: number | null;
  note: string | null;
}

const CATEGORY_BADGE: Record<ProteinIndexItem["category"], string> = {
  Plant:
    "bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 border-emerald-600/30",
  Animal:
    "bg-amber-600/15 text-amber-800 dark:text-amber-300 border-amber-600/30",
  Dairy: "bg-sky-600/15 text-sky-700 dark:text-sky-300 border-sky-600/30",
};

function formatLkr(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return `Rs. ${Math.round(value).toLocaleString("en-US")}`;
}

export default function ProteinTableClient({
  items,
}: {
  items: ProteinIndexItem[];
}) {
  const [category, setCategory] = useState<
    "All" | "Plant" | "Animal" | "Dairy"
  >("All");
  const [query, setQuery] = useState("");

  const maxCost = useMemo(
    () => Math.max(...items.map((i) => i.lkrPer100gProtein), 1),
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (!q) return true;
      const local = getLocalNames(item.name).join(" ").toLowerCase();
      return item.name.toLowerCase().includes(q) || local.includes(q);
    });
  }, [items, category, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter (e.g. parippu, soya, egg, chicken, umbalakada)..."
            className="pl-9 h-9 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["All", "Plant", "Animal", "Dairy"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                category === cat
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-muted-foreground border-border hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length > 0 && <ProteinChartsClient items={filtered} />}

      <div className="rounded-xl border border-border overflow-x-auto bg-card shadow-xs">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <th className="py-3 px-4 font-semibold w-12">#</th>
              <th className="py-3 px-4 font-semibold">Food</th>
              <th className="py-3 px-4 font-semibold">LKR / 100g Protein</th>
              <th className="py-3 px-4 font-semibold text-right">
                Protein / 100g
              </th>
              <th className="py-3 px-4 font-semibold text-right">
                Best Retail / kg
              </th>
              <th className="py-3 px-4 font-semibold text-right">
                Open Market vs. Supermarket
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {filtered.map((item, idx) => {
              const localNames = getLocalNames(item.name);
              const pctWidth = Math.max(
                Math.round((item.lkrPer100gProtein / maxCost) * 100),
                4,
              );
              return (
                <tr
                  key={item.id}
                  className="group hover:bg-muted/25 transition-colors"
                >
                  <td className="py-3.5 px-4 align-top font-mono text-xs text-muted-foreground font-semibold">
                    {idx + 1}
                  </td>
                  <td className="py-3.5 px-4 align-top">
                    <div className="flex items-start gap-3">
                      <Link
                        href={`/ingredient/${item.slug}`}
                        className="h-10 w-10 rounded-lg overflow-hidden border border-border/70 bg-muted/40 shrink-0 flex items-center justify-center mt-0.5"
                      >
                        <IngredientThumb src={item.imageUrl} name={item.name} />
                      </Link>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            href={`/ingredient/${item.slug}`}
                            className="font-semibold capitalize text-foreground hover:text-primary transition-colors"
                          >
                            {item.name}
                          </Link>
                          <Badge
                            variant="outline"
                            className={`text-[10px] px-1.5 py-0 h-4 font-semibold ${CATEGORY_BADGE[item.category]}`}
                          >
                            {item.category}
                          </Badge>
                        </div>
                        {localNames.length > 0 && (
                          <span className="text-xs text-muted-foreground block mt-0.5">
                            {localNames.join(" · ")}
                          </span>
                        )}
                        {item.note && (
                          <p className="text-[11px] text-muted-foreground/90 mt-1 flex items-start gap-1 max-w-sm">
                            <Info className="w-3 h-3 shrink-0 mt-0.5 text-muted-foreground" />
                            <span>{item.note}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 align-top min-w-[200px]">
                    <div className="font-mono font-extrabold text-base text-foreground">
                      {formatLkr(item.lkrPer100gProtein)}
                    </div>
                    <div className="h-2 w-full bg-muted rounded-full overflow-hidden mt-1.5">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${pctWidth}%` }}
                      />
                    </div>
                  </td>

                  <td className="py-3.5 px-4 align-top text-right whitespace-nowrap font-mono font-semibold text-foreground">
                    {item.proteinPer100g.toFixed(1)}g
                  </td>

                  <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                    <div className="font-mono font-semibold text-foreground">
                      {formatLkr(item.bestPricePerKg)}
                    </div>
                    <span className="text-[11px] text-muted-foreground">
                      {item.bestChannel}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 align-top text-right whitespace-nowrap text-xs font-mono">
                    <div>
                      <span className="text-muted-foreground">DCS: </span>
                      <span className="text-foreground font-semibold">
                        {formatLkr(item.openMarketPricePerKg)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">
                        Supermarket:{" "}
                      </span>
                      <span className="text-foreground font-semibold">
                        {formatLkr(item.supermarketPricePerKg)}
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="py-10 text-center text-sm text-muted-foreground">
            No matching protein sources found.
          </div>
        )}
      </div>
    </div>
  );
}
