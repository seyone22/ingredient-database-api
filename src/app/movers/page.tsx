import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Scale,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/footer/Footer";
import IngredientThumb from "@/components/IngredientThumb";
import NavBar from "@/components/navbar/NavBar";
import StoreLogo from "@/components/StoreLogo";
import { Badge } from "@/components/ui/badge";
import { fetchFromBackendApi } from "@/lib/backend-client";
import { buildDatasetJsonLd } from "@/lib/geo-summary";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title:
    "Sri Lanka Supermarket Price Drops, Spikes & Biggest Store Gaps This Week",
  description:
    "Track the biggest weekly grocery price drops, spikes, and cross-supermarket price gaps across Keells, Cargills, Arpico, SPAR, Glomark, Lassana, OnlineKade, Luxe Colombo, and Fresh Harvest in Sri Lanka.",
  keywords: [
    "Sri Lanka supermarket price drops",
    "cheapest supermarket Sri Lanka",
    "Keells vs Cargills price difference",
    "SPAR Sri Lanka deals",
    "Lassana supermarket prices",
    "OnlineKade deals Sri Lanka",
    "Sri Lanka food inflation tracker",
  ],
  alternates: { canonical: "/movers" },
  openGraph: {
    title: "Sri Lanka Supermarket Price Movers This Week | FoodRepo",
    description:
      "Biggest weekly grocery price drops, spikes, and store-to-store spreads across 9 Sri Lankan supermarkets and online grocers.",
    url: "/movers",
  },
};

interface PriceMoverItem {
  productId: string;
  productName: string;
  store: string;
  imageUrl?: string | null;
  ingredientImageUrl?: string | null;
  ingredientId: string | null;
  ingredientName: string | null;
  ingredientSlug: string | null;
  currentPrice: number;
  previousPrice: number;
  pctChange: number;
  unit: string | null;
  quantity: number | null;
}

interface SpreadItem {
  ingredientId: string;
  ingredientName: string;
  ingredientSlug: string;
  imageUrl?: string | null;
  storeCount: number;
  cheapestStore: string;
  cheapestPrice: number;
  cheapestProduct: string;
  highestStore: string;
  highestPrice: number;
  highestProduct: string;
  spreadPct: number;
}

interface MoversResponse {
  updatedAt?: string;
  drops?: PriceMoverItem[];
  spikes?: PriceMoverItem[];
  spreads?: SpreadItem[];
}

function formatLkr(price: number): string {
  return `Rs. ${Math.round(price).toLocaleString("en-US")}`;
}

export default async function MoversPage() {
  const res = await fetchFromBackendApi<MoversResponse>(
    "/ingredients/movers?limit=15",
    { timeoutMs: 12000, retries: 1, cache: "no-store" },
  );

  const drops = res.ok && Array.isArray(res.data?.drops) ? res.data.drops : [];
  const spikes =
    res.ok && Array.isArray(res.data?.spikes) ? res.data.spikes : [];
  const spreads =
    res.ok && Array.isArray(res.data?.spreads) ? res.data.spreads : [];
  const updatedAt = res.data?.updatedAt
    ? new Date(res.data.updatedAt)
    : new Date();

  const hasData = drops.length > 0 || spikes.length > 0 || spreads.length > 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://food.seyone.dev",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Sri Lanka Price Movers",
            item: "https://food.seyone.dev/movers",
          },
        ],
      },
      buildDatasetJsonLd({
        name: "Sri Lanka Supermarket Price Movers This Week",
        description:
          "Biggest weekly grocery price drops, price spikes, and cross-supermarket price spreads across Keells, Cargills, Arpico, SPAR, and Glomark in Sri Lanka.",
        url: "https://food.seyone.dev/movers",
        dateModified: updatedAt.toISOString(),
        variableMeasured: [
          "Weekly grocery price percentage change",
          "Cross-supermarket price spread percentage",
        ],
      }),
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans antialiased">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: structured JSON-LD schema
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <NavBar />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-10 space-y-10">
        <header className="space-y-3 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="text-xs font-mono">
              Updated{" "}
              {updatedAt.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </Badge>
            <Badge variant="outline" className="text-xs">
              7–30 Day Price History
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Sri Lanka Supermarket Price Movers
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-3xl">
            Auto-generated from FoodRepo&apos;s daily price history: the biggest
            price drops, sharpest spikes, and widest supermarket spreads across
            Keells, Cargills, Arpico, SPAR, and Glomark.
          </p>
        </header>

        {!hasData ? (
          <div className="rounded-xl border border-dashed border-border p-10 text-center space-y-2">
            <p className="font-semibold text-foreground">
              Weekly price movers are refreshing
            </p>
            <p className="text-sm text-muted-foreground">
              Once the latest `foodrepo-api` deployment is live, weekly drops,
              spikes, and spreads will appear here automatically.
            </p>
          </div>
        ) : (
          <>
            {/* Drops & Spikes Two-Column Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Biggest Price Drops */}
              <section className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="px-5 py-4 border-b border-border bg-emerald-500/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <h2 className="font-bold text-base text-foreground">
                      Biggest Price Drops This Week
                    </h2>
                  </div>
                  <Badge variant="secondary" className="text-[11px] font-mono">
                    {drops.length} SKUs
                  </Badge>
                </div>
                <div className="divide-y divide-border/60">
                  {drops.map((item) => (
                    <div
                      key={item.productId}
                      className="group px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-muted/25 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted/40 flex items-center justify-center">
                          <IngredientThumb
                            src={item.imageUrl}
                            fallbackSrc={item.ingredientImageUrl}
                            name={item.ingredientName || item.productName}
                          />
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          {item.ingredientSlug ? (
                            <Link
                              href={`/ingredient/${item.ingredientSlug}`}
                              className="font-semibold text-sm text-foreground hover:text-primary transition-colors block truncate"
                            >
                              {item.productName}
                            </Link>
                          ) : (
                            <span className="font-semibold text-sm text-foreground block truncate">
                              {item.productName}
                            </span>
                          )}
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Badge
                              variant="outline"
                              className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0 h-5"
                            >
                              <StoreLogo store={item.store} size="xs" />
                              <span>{item.store}</span>
                            </Badge>
                            {item.ingredientName && (
                              <span className="capitalize truncate">
                                {item.ingredientName}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="inline-flex items-center gap-0.5 font-mono font-bold text-sm text-emerald-600 dark:text-emerald-400">
                          <ArrowDownRight className="w-4 h-4" />
                          {item.pctChange.toFixed(1)}%
                        </div>
                        <div className="text-xs font-mono text-muted-foreground">
                          <span className="line-through">
                            {formatLkr(item.previousPrice)}
                          </span>{" "}
                          →{" "}
                          <span className="font-semibold text-foreground">
                            {formatLkr(item.currentPrice)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {drops.length === 0 && (
                    <p className="p-6 text-sm text-muted-foreground text-center">
                      No major price drops (&ge;5%) recorded in the past week.
                    </p>
                  )}
                </div>
              </section>

              {/* Biggest Price Spikes */}
              <section className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="px-5 py-4 border-b border-border bg-rose-500/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                    <h2 className="font-bold text-base text-foreground">
                      Biggest Price Spikes This Week
                    </h2>
                  </div>
                  <Badge variant="secondary" className="text-[11px] font-mono">
                    {spikes.length} SKUs
                  </Badge>
                </div>
                <div className="divide-y divide-border/60">
                  {spikes.map((item) => (
                    <div
                      key={item.productId}
                      className="group px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-muted/25 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted/40 flex items-center justify-center">
                          <IngredientThumb
                            src={item.imageUrl}
                            fallbackSrc={item.ingredientImageUrl}
                            name={item.ingredientName || item.productName}
                          />
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          {item.ingredientSlug ? (
                            <Link
                              href={`/ingredient/${item.ingredientSlug}`}
                              className="font-semibold text-sm text-foreground hover:text-primary transition-colors block truncate"
                            >
                              {item.productName}
                            </Link>
                          ) : (
                            <span className="font-semibold text-sm text-foreground block truncate">
                              {item.productName}
                            </span>
                          )}
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Badge
                              variant="outline"
                              className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0 h-5"
                            >
                              <StoreLogo store={item.store} size="xs" />
                              <span>{item.store}</span>
                            </Badge>
                            {item.ingredientName && (
                              <span className="capitalize truncate">
                                {item.ingredientName}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="inline-flex items-center gap-0.5 font-mono font-bold text-sm text-rose-600 dark:text-rose-400">
                          <ArrowUpRight className="w-4 h-4" />+
                          {item.pctChange.toFixed(1)}%
                        </div>
                        <div className="text-xs font-mono text-muted-foreground">
                          <span>{formatLkr(item.previousPrice)}</span> →{" "}
                          <span className="font-semibold text-foreground">
                            {formatLkr(item.currentPrice)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {spikes.length === 0 && (
                    <p className="p-6 text-sm text-muted-foreground text-center">
                      No major price spikes (&ge;5%) recorded in the past week.
                    </p>
                  )}
                </div>
              </section>
            </div>

            {/* Biggest Cross-Supermarket Price Spreads */}
            {spreads.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold tracking-tight flex items-center gap-2 text-foreground">
                      <Scale className="w-5 h-5 text-primary" />
                      Widest Supermarket Price Gaps Right Now
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Ingredients where choosing the right Sri Lankan chain
                      makes the biggest rupee difference today.
                    </p>
                  </div>
                  <Link
                    href="/prices"
                    className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
                  >
                    Full Price Table <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {spreads.map((sp) => (
                    <Link
                      key={sp.ingredientId}
                      href={`/ingredient/${sp.ingredientSlug}`}
                      className="group rounded-xl border border-border bg-card p-4 space-y-3 hover:border-primary/50 hover:shadow-xs transition-all"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted/40 flex items-center justify-center">
                            <IngredientThumb
                              src={sp.imageUrl}
                              name={sp.ingredientName}
                            />
                          </div>
                          <h3 className="font-bold capitalize text-foreground group-hover:text-primary truncate">
                            {sp.ingredientName}
                          </h3>
                        </div>
                        <Badge
                          variant="secondary"
                          className="font-mono text-xs shrink-0"
                        >
                          +{sp.spreadPct.toFixed(0)}% gap
                        </Badge>
                      </div>
                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                            Lowest ({sp.cheapestStore})
                          </span>
                          <span className="font-mono font-bold text-foreground">
                            {formatLkr(sp.cheapestPrice)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">
                            Highest ({sp.highestStore})
                          </span>
                          <span className="font-mono text-muted-foreground">
                            {formatLkr(sp.highestPrice)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
