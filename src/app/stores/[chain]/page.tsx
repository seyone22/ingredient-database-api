import { ArrowLeft, Award, Store } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/footer/Footer";
import IngredientThumb from "@/components/IngredientThumb";
import NavBar from "@/components/navbar/NavBar";
import StoreLogo from "@/components/StoreLogo";
import { Badge } from "@/components/ui/badge";
import { fetchFromBackendApi } from "@/lib/backend-client";
import { buildDatasetJsonLd } from "@/lib/geo-summary";
import { getLocalNames } from "@/lib/ingredient-seo";

export const revalidate = 1800;

export const STORE_CHAINS: Record<
  string,
  {
    name: string;
    fullName: string;
    description: string;
  }
> = {
  keells: {
    name: "Keells",
    fullName: "Keells Super",
    description:
      "Compare live Keells Super grocery and ingredient prices per kg/L in Sri Lanka against Cargills, Arpico, SPAR, Glomark, Lassana, OnlineKade, Luxe Colombo, and Fresh Harvest — see which essentials are cheapest at Keells today.",
  },
  cargills: {
    name: "Cargills",
    fullName: "Cargills Food City",
    description:
      "Compare live Cargills Food City grocery and ingredient prices per kg/L in Sri Lanka against Keells, Arpico, SPAR, Glomark, Lassana, OnlineKade, Luxe Colombo, and Fresh Harvest — see where Cargills beats competitors today.",
  },
  arpico: {
    name: "Arpico",
    fullName: "Arpico Supercentre",
    description:
      "Compare live Arpico Supercentre grocery and ingredient prices per kg/L in Sri Lanka against Keells, Cargills, SPAR, Glomark, Lassana, OnlineKade, Luxe Colombo, and Fresh Harvest.",
  },
  spar: {
    name: "SPAR",
    fullName: "SPAR Sri Lanka",
    description:
      "Compare live SPAR Sri Lanka grocery and ingredient prices per kg/L against Keells, Cargills, Arpico, Glomark, Lassana, OnlineKade, Luxe Colombo, and Fresh Harvest.",
  },
  glomark: {
    name: "Glomark",
    fullName: "Glomark",
    description:
      "Compare live Glomark Sri Lanka grocery and ingredient prices per kg/L against Keells, Cargills, Arpico, SPAR, Lassana, OnlineKade, Luxe Colombo, and Fresh Harvest.",
  },
  lassana: {
    name: "Lassana",
    fullName: "Lassana.com Supermarket",
    description:
      "Compare live Lassana.com Supermarket grocery, fresh produce, dairy, and pantry prices per kg/L in Sri Lanka against Keells, Cargills, Arpico, SPAR, Glomark, and OnlineKade.",
  },
  onlinekade: {
    name: "OnlineKade",
    fullName: "OnlineKade",
    description:
      "Compare live OnlineKade.lk grocery, pantry, frozen, dairy, and beverage prices per kg/L in Sri Lanka against Keells, Cargills, Arpico, SPAR, Glomark, and Lassana.",
  },
  "luxe-colombo": {
    name: "Luxe Colombo",
    fullName: "Luxe Colombo",
    description:
      "Compare live Luxe Colombo specialty and imported grocery prices per kg/L in Sri Lanka against local supermarkets and specialty retailers.",
  },
  "fresh-harvest": {
    name: "Fresh Harvest",
    fullName: "Fresh Harvest",
    description:
      "Compare live Fresh Harvest direct seafood, imported meat, and specialty cheese prices per kg in Sri Lanka against Keells, Cargills, SPAR, Glomark, and Luxe Colombo.",
  },
};

interface StoreIngredientItem {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
  unit: string;
  storePrice: number;
  storeProductName: string;
  skuCount: number;
  marketMinPrice: number;
  marketMedianPrice: number;
  cheapestStore: string;
  storeCount: number;
  isCheapest: boolean;
  diffVsMedianPct: number;
}

interface StorePricesResponse {
  store?: string;
  slug?: string;
  updatedAt?: string;
  summary?: {
    ingredientCount: number;
    cheapestWinsCount: number;
    avgDiffVsMarketPct: number;
  };
  items?: StoreIngredientItem[];
}

function fmtLkr(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  return `Rs. ${Math.round(v).toLocaleString("en-US")}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ chain: string }>;
}): Promise<Metadata> {
  const { chain } = await params;
  const info = STORE_CHAINS[chain.toLowerCase()];
  if (!info) return { title: "Store Not Found" };

  return {
    title: `${info.fullName} Price List Today in Sri Lanka (Live Prices)`,
    description: info.description,
    alternates: { canonical: `/stores/${chain.toLowerCase()}` },
    openGraph: {
      title: `${info.fullName} Price List Today in Sri Lanka | FoodRepo`,
      description: info.description,
      url: `/stores/${chain.toLowerCase()}`,
    },
  };
}

export default async function StoreHubPage({
  params,
}: {
  params: Promise<{ chain: string }>;
}) {
  const { chain } = await params;
  const slug = chain.toLowerCase();
  const info = STORE_CHAINS[slug];
  if (!info) notFound();

  const res = await fetchFromBackendApi<StorePricesResponse>(
    `/ingredients/by-store/${encodeURIComponent(slug)}`,
    { timeoutMs: 12000, retries: 1, next: { revalidate: 1800 } },
  );

  const items = res.ok && Array.isArray(res.data?.items) ? res.data.items : [];
  const summary = res.data?.summary;
  const updatedAt = res.data?.updatedAt
    ? new Date(res.data.updatedAt)
    : new Date();

  const updatedLabel = updatedAt.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const allStoreNames = Object.values(STORE_CHAINS).map((s) => s.name);
  const storeListLabel =
    allStoreNames.length > 1
      ? `${allStoreNames.slice(0, -1).join(", ")}, and ${allStoreNames[allStoreNames.length - 1]}`
      : allStoreNames[0] ?? "";
  const directAnswer =
    summary && items.length > 0
      ? `As of ${updatedLabel}, FoodRepo tracks ${summary.ingredientCount} normalized grocery ingredients at ${info.fullName} in Sri Lanka. ${info.name} offers the lowest price on ${summary.cheapestWinsCount} of ${summary.ingredientCount} tracked items across ${storeListLabel}.`
      : info.description;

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
            name: "Sri Lanka Prices Today",
            item: "https://food.seyone.dev/prices",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `${info.fullName} Prices`,
            item: `https://food.seyone.dev/stores/${slug}`,
          },
        ],
      },
      buildDatasetJsonLd({
        name: `${info.fullName} Grocery Prices Today in Sri Lanka`,
        description: directAnswer,
        url: `https://food.seyone.dev/stores/${slug}`,
        dateModified: updatedAt.toISOString(),
        variableMeasured: [
          "Retail price per kg/L (LKR)",
          "Cheapest supermarket comparison",
          "Spread vs 9-store Sri Lankan median",
        ],
      }),
      ...(summary && items.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: `How do ${info.fullName} prices compare to other Sri Lankan supermarkets today?`,
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: directAnswer,
                  },
                },
              ],
            },
          ]
        : []),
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
        <div>
          <Link
            href="/prices"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sri Lanka Prices Today
          </Link>
        </div>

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
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground flex items-center gap-3 flex-wrap">
            <StoreLogo store={slug} size="lg" />
            <span>{info.fullName} Price List Today in Sri Lanka</span>
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-3xl">
            {directAnswer}{" "}
            <time
              dateTime={updatedAt.toISOString()}
              className="text-xs font-mono whitespace-nowrap"
            >
              ({updatedLabel})
            </time>
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {Object.entries(STORE_CHAINS).map(([sSlug, sInfo]) => (
              <Link
                key={sSlug}
                href={`/stores/${sSlug}`}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  sSlug === slug
                    ? "border-primary bg-card text-primary shadow-xs ring-2 ring-primary/15"
                    : "bg-card text-muted-foreground border-border hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                <StoreLogo store={sSlug} size="sm" />
                <span>{sInfo.name}</span>
              </Link>
            ))}
          </div>
        </header>

        {summary && items.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5 space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" /> Cheapest Store Wins
              </div>
              <div className="font-mono text-2xl font-extrabold text-foreground">
                {summary.cheapestWinsCount} / {summary.ingredientCount}
              </div>
              <p className="text-xs text-muted-foreground">
                Ingredients where {info.name} has the lowest normalized price
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Avg vs. 5-Chain Median
              </div>
              <div
                className={`font-mono text-2xl font-extrabold ${
                  summary.avgDiffVsMarketPct <= 0
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400"
                }`}
              >
                {summary.avgDiffVsMarketPct > 0 ? "+" : ""}
                {summary.avgDiffVsMarketPct}%
              </div>
              <p className="text-xs text-muted-foreground">
                Average price difference across multi-store ingredients
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Ingredients Compared
              </div>
              <div className="font-mono text-2xl font-extrabold text-foreground">
                {summary.ingredientCount}
              </div>
              <p className="text-xs text-muted-foreground">
                Normalized per kg, litre, or egg across ≥2 chains
              </p>
            </div>
          </div>
        )}

        {items.length > 0 ? (
          <div className="rounded-xl border border-border overflow-x-auto bg-card shadow-xs">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="py-3 px-4 font-semibold">Ingredient</th>
                  <th className="py-3 px-4 font-semibold text-right">
                    {info.name} Best Price
                  </th>
                  <th className="py-3 px-4 font-semibold text-right">
                    vs. Market Median
                  </th>
                  <th className="py-3 px-4 font-semibold text-right">
                    Market Lowest
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {items.map((item) => {
                  const localNames = getLocalNames(item.name);
                  return (
                    <tr
                      key={item.id}
                      className="group hover:bg-muted/20 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/ingredient/${item.slug}`}
                            className="h-10 w-10 rounded-lg overflow-hidden border border-border/70 bg-muted/40 shrink-0 flex items-center justify-center"
                          >
                            <IngredientThumb
                              src={item.imageUrl}
                              name={item.name}
                            />
                          </Link>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <Link
                                href={`/ingredient/${item.slug}`}
                                className="font-semibold capitalize text-foreground hover:text-primary transition-colors"
                              >
                                {item.name}
                              </Link>
                              {item.isCheapest && (
                                <Badge
                                  variant="outline"
                                  className="text-[10px] px-1.5 py-0 h-4 border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                >
                                  Cheapest
                                </Badge>
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5 truncate max-w-md">
                              {item.storeProductName}
                              {localNames.length > 0
                                ? ` · ${localNames[0]}`
                                : ""}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-foreground whitespace-nowrap">
                        {fmtLkr(item.storePrice)} / {item.unit}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono text-xs font-semibold whitespace-nowrap ${
                          item.diffVsMedianPct <= -2
                            ? "text-emerald-600 dark:text-emerald-400"
                            : item.diffVsMedianPct >= 5
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-muted-foreground"
                        }`}
                      >
                        {item.diffVsMedianPct > 0 ? "+" : ""}
                        {item.diffVsMedianPct.toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="font-mono text-xs font-semibold text-foreground">
                          {fmtLkr(item.marketMinPrice)} / {item.unit}
                        </div>
                        <Link
                          href={`/stores/${item.cheapestStore.toLowerCase()}`}
                          className="text-[11px] text-muted-foreground hover:text-primary"
                        >
                          {item.cheapestStore}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border p-10 text-center space-y-2">
            <Store className="w-6 h-6 text-muted-foreground mx-auto" />
            <p className="font-semibold text-foreground">
              Refreshing {info.fullName} prices
            </p>
            <p className="text-sm text-muted-foreground">
              Live chain comparison data will populate automatically once the
              backend API deploy finishes.
            </p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
