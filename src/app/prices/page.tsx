import { ArrowRight, Calculator, Store, TrendingDown } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PRICE_CATEGORIES } from "@/app/prices/[category]/page";
import { STORE_CHAINS } from "@/app/stores/[chain]/page";
import CommercialDataBanner from "@/components/CommercialDataBanner";
import Footer from "@/components/footer/Footer";
import NavBar from "@/components/navbar/NavBar";
import StoreLogo from "@/components/StoreLogo";
import { Badge } from "@/components/ui/badge";
import { fetchFromBackendApi } from "@/lib/backend-client";
import { buildDatasetJsonLd } from "@/lib/geo-summary";
import PricesTableClient, { type PriceTodayItem } from "./PricesTableClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title:
    "Sri Lanka Grocery & Vegetable Prices Today (9 Supermarkets & Online Grocers)",
  description:
    "Compare today's live Sri Lankan supermarket prices for rice, coconut, lime, green chili, onions, dhal, eggs, chicken, and milk powder across Keells, Cargills, Arpico, SPAR, Glomark, Lassana, OnlineKade, Luxe Colombo, and Fresh Harvest.",
  keywords: [
    "Sri Lanka grocery prices today",
    "Sri Lanka vegetable prices today",
    "Keells vs Cargills prices",
    "SPAR Sri Lanka prices",
    "Arpico supermarket prices",
    "Glomark prices",
    "Lassana supermarket prices",
    "OnlineKade prices",
    "Luxe Colombo prices",
    "Fresh Harvest Sri Lanka prices",
    "lime price Sri Lanka",
    "green chili price Sri Lanka",
    "coconut price Sri Lanka",
  ],
  alternates: { canonical: "/prices" },
  openGraph: {
    title: "Sri Lanka Grocery & Vegetable Prices Today | FoodRepo",
    description:
      "Live daily supermarket price comparison across 9 Sri Lankan supermarkets & online grocers (Keells, Cargills, Arpico, SPAR, Glomark, Lassana, OnlineKade, Luxe Colombo, Fresh Harvest).",
    url: "/prices",
  },
};

interface PricesTodayResponse {
  updatedAt?: string;
  items?: PriceTodayItem[];
}

export default async function PricesTodayPage() {
  const res = await fetchFromBackendApi<PricesTodayResponse>(
    "/ingredients/prices-today?limit=35",
    { timeoutMs: 12000, retries: 1, cache: "no-store" },
  );

  const items = res.ok && Array.isArray(res.data?.items) ? res.data.items : [];
  const updatedAt = res.data?.updatedAt
    ? new Date(res.data.updatedAt)
    : new Date();

  const storeWins = items.reduce<Record<string, number>>((acc, item) => {
    acc[item.cheapestStore] = (acc[item.cheapestStore] || 0) + 1;
    return acc;
  }, {});
  const topStore = Object.entries(storeWins).sort((a, b) => b[1] - a[1])[0];
  const biggestSpread = [...items].sort((a, b) => b.spreadPct - a.spreadPct)[0];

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
            name: "Sri Lanka Grocery Prices Today",
            item: "https://food.seyone.dev/prices",
          },
        ],
      },
      buildDatasetJsonLd({
        name: "Sri Lanka Supermarket Grocery Prices Today",
        description:
          "Daily retail price comparison of Sri Lankan household staples across Keells, Cargills, Arpico, SPAR, Glomark, Lassana, OnlineKade, Luxe Colombo, and Fresh Harvest.",
        url: "https://food.seyone.dev/prices",
        dateModified: updatedAt.toISOString(),
        variableMeasured: [
          "Normalized supermarket retail price per kg/L (LKR)",
          "Cheapest Sri Lankan supermarket chain",
          "Cross-store price spread percentage",
        ],
        keywords: [
          "Sri Lanka grocery prices today",
          "Keells vs Cargills prices",
          "Sri Lanka vegetable prices",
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

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-10 space-y-8">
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
              Keells · Cargills · Arpico · SPAR · Glomark
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Sri Lanka Grocery Prices Today
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-3xl">
            Live daily supermarket price comparison for Sri Lanka&apos;s top
            household staples — showing today&apos;s cheapest chain, cross-store
            price spreads, and 7-day / 30-day changes.
          </p>

          <div className="space-y-2 pt-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mr-1">
                Categories:
              </span>
              {Object.entries(PRICE_CATEGORIES).map(([catSlug, info]) => (
                <Link
                  key={catSlug}
                  href={`/prices/${catSlug}`}
                  className="px-2.5 py-1 rounded-full text-xs font-medium border border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors"
                >
                  {info.title}
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mr-1">
                By Store &amp; Markets:
              </span>
              {Object.entries(STORE_CHAINS).map(([storeSlug, info]) => (
                <Link
                  key={storeSlug}
                  href={`/stores/${storeSlug}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors"
                >
                  <StoreLogo store={storeSlug} size="sm" />
                  <span>{info.name}</span>
                </Link>
              ))}
              <Link
                href="/markets"
                className="px-2.5 py-1 rounded-full text-xs font-semibold border border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors"
              >
                DECs &amp; Open Markets →
              </Link>
            </div>
          </div>
        </header>

        {/* Summary Cards */}
        {items.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-border bg-card p-4 space-y-1">
              <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                Staples Tracked
              </span>
              <div className="text-2xl font-extrabold font-mono text-foreground">
                {items.length}
              </div>
              <p className="text-xs text-muted-foreground">
                Across 5 Sri Lankan supermarket chains
              </p>
            </div>

            {topStore && (
              <div className="rounded-xl border border-border bg-card p-4 space-y-1">
                <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-primary" /> Most Cheapest
                  Picks Today
                </span>
                <div className="text-2xl font-extrabold text-foreground flex items-center gap-2">
                  <StoreLogo store={topStore[0]} size="md" />
                  <span>{topStore[0]}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Lowest entry price on {topStore[1]} of {items.length} staples
                </p>
              </div>
            )}

            {biggestSpread && biggestSpread.storeCount >= 2 && (
              <div className="rounded-xl border border-border bg-card p-4 space-y-1">
                <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                  Widest Store Spread
                </span>
                <div className="text-2xl font-extrabold capitalize text-foreground">
                  {biggestSpread.name}{" "}
                  <span className="font-mono text-primary">
                    +{biggestSpread.spreadPct.toFixed(0)}%
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {biggestSpread.cheapestStore} vs. {biggestSpread.highestStore}
                </p>
              </div>
            )}
          </div>
        )}

        {items.length > 0 ? (
          <PricesTableClient items={items} />
        ) : (
          <div className="rounded-xl border border-dashed border-border p-10 text-center space-y-2">
            <p className="font-semibold text-foreground">
              Live price table is refreshing
            </p>
            <p className="text-sm text-muted-foreground">
              Once the latest `foodrepo-api` deployment is live, today&apos;s
              staple prices will populate here automatically.
            </p>
          </div>
        )}

        {/* Cross-links */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
          <Link
            href="/movers"
            className="group rounded-xl border border-border bg-card p-5 flex items-center justify-between gap-4 hover:border-primary/50 transition-colors"
          >
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <TrendingDown className="w-3.5 h-3.5" /> Weekly Price Movers
              </span>
              <h2 className="font-bold text-foreground group-hover:text-primary">
                Biggest Price Drops &amp; Spikes This Week
              </h2>
              <p className="text-xs text-muted-foreground">
                See which supermarket SKUs dropped sharply and where the widest
                cross-store gaps are right now.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary shrink-0" />
          </Link>

          <Link
            href="/recipes"
            className="group rounded-xl border border-border bg-card p-5 flex items-center justify-between gap-4 hover:border-primary/50 transition-colors"
          >
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5" /> Live Recipe Costs
              </span>
              <h2 className="font-bold text-foreground group-hover:text-primary">
                Pre-Priced Sri Lankan &amp; Baking Recipes
              </h2>
              <p className="text-xs text-muted-foreground">
                See exact LKR cost per serving for Chicken Curry, Dhal Curry,
                Pol Sambol, Kottu, and more.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary shrink-0" />
          </Link>
        </section>

        <CommercialDataBanner context="Supermarket Prices" />
      </main>

      <Footer />
    </div>
  );
}
