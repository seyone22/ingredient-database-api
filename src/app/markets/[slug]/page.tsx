import { ArrowLeft, Building2, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/footer/Footer";
import NavBar from "@/components/navbar/NavBar";
import { Badge } from "@/components/ui/badge";
import { fetchFromBackendApi } from "@/lib/backend-client";
import { slugifyIngredient } from "@/lib/ingredient-seo";

export const revalidate = 1800;

interface MarketPriceRow {
  id: string;
  ingredientId: string | null;
  ingredientName: string | null;
  rawItemName: string;
  tradeType: string;
  priceDate: string;
  unit: string;
  priceMin: number | null;
  priceMax: number | null;
  priceAvg: number | null;
  normalizedPrice: number | null;
  sourceName: string;
}

interface MarketPricesResponse {
  market?: {
    id: string;
    slug: string;
    name: string;
    marketType: string;
    district: string | null;
    province: string | null;
  };
  priceDate?: string | null;
  count?: number;
  items?: MarketPriceRow[];
}

function fmtLkr(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  return `Rs. ${Math.round(v).toLocaleString("en-US")}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await fetchFromBackendApi<MarketPricesResponse>(
    `/markets/${encodeURIComponent(slug)}/prices?limit=5`,
    { timeoutMs: 10000, retries: 0, next: { revalidate: 1800 } },
  );
  const market = res.ok ? res.data?.market : null;
  if (!market) {
    return { title: "Market Not Found | FoodRepo" };
  }

  return {
    title: `${market.name} Prices Today (${market.district || "Sri Lanka"}) | FoodRepo`,
    description: `Live daily wholesale and retail produce, fish, and staple prices at ${market.name}${market.district ? ` (${market.district} District)` : ""}, Sri Lanka. Updated from official HARTI, CBSL, and DCS market feeds.`,
    alternates: { canonical: `/markets/${market.slug}` },
    openGraph: {
      title: `${market.name} Prices Today | FoodRepo`,
      description: `Live vegetable, fruit, fish, and staple prices at ${market.name}, Sri Lanka.`,
      url: `/markets/${market.slug}`,
    },
  };
}

export default async function MarketDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await fetchFromBackendApi<MarketPricesResponse>(
    `/markets/${encodeURIComponent(slug)}/prices?limit=150`,
    { timeoutMs: 12000, retries: 1, next: { revalidate: 1800 } },
  );

  if (!res.ok || !res.data?.market) {
    notFound();
  }

  const { market, priceDate, items = [] } = res.data;

  const jsonLd = {
    "@context": "https://schema.org",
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
        name: "Sri Lanka Markets",
        item: "https://food.seyone.dev/markets",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: market.name,
        item: `https://food.seyone.dev/markets/${market.slug}`,
      },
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
            href="/markets"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to all Sri Lanka Markets
          </Link>
        </div>

        <header className="space-y-3 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="text-xs font-mono capitalize">
              {market.marketType.replace(/_/g, " ")}
            </Badge>
            {market.district && (
              <Badge
                variant="outline"
                className="text-xs inline-flex items-center gap-1"
              >
                <MapPin className="w-3 h-3" /> {market.district}
                {market.province ? ` · ${market.province}` : ""}
              </Badge>
            )}
            {priceDate && (
              <Badge variant="outline" className="text-xs font-mono">
                Latest session: {priceDate}
              </Badge>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            {market.name} Prices Today
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-3xl">
            Live ingredient prices reported from{" "}
            <strong className="text-foreground">{market.name}</strong>. Click
            any ingredient to compare against Sri Lankan supermarkets (Keells,
            Cargills, Arpico, SPAR, Glomark) and 10-year historical averages.
          </p>
        </header>

        {items.length > 0 ? (
          <div className="rounded-xl border border-border overflow-x-auto bg-card shadow-xs">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="py-3 px-4 font-semibold">Ingredient</th>
                  <th className="py-3 px-4 font-semibold">Reported Item</th>
                  <th className="py-3 px-4 font-semibold">Channel</th>
                  <th className="py-3 px-4 font-semibold text-right">
                    Range (Min – Max)
                  </th>
                  <th className="py-3 px-4 font-semibold text-right">
                    Avg Price
                  </th>
                  <th className="py-3 px-4 font-semibold text-right">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {items.map((row) => {
                  const ingSlug = row.ingredientName
                    ? slugifyIngredient(row.ingredientName)
                    : null;
                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-muted/20 transition-colors"
                    >
                      <td className="py-3 px-4 font-semibold capitalize">
                        {ingSlug ? (
                          <Link
                            href={`/ingredient/${ingSlug}`}
                            className="text-foreground hover:text-primary transition-colors"
                          >
                            {row.ingredientName}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">
                            {row.rawItemName}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground text-xs sm:text-sm">
                        {row.rawItemName}
                      </td>
                      <td className="py-3 px-4">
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
                      <td className="py-3 px-4 text-right font-mono text-xs text-muted-foreground whitespace-nowrap">
                        {row.priceMin && row.priceMax
                          ? `${fmtLkr(row.priceMin)} – ${fmtLkr(row.priceMax)}`
                          : "—"}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-foreground whitespace-nowrap">
                        {fmtLkr(row.normalizedPrice ?? row.priceAvg)} /{" "}
                        {row.unit}
                      </td>
                      <td className="py-3 px-4 text-right text-xs text-muted-foreground whitespace-nowrap">
                        {row.sourceName}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border p-10 text-center space-y-2">
            <Building2 className="w-6 h-6 text-muted-foreground mx-auto" />
            <p className="font-semibold text-foreground">
              No live price bulletin recorded yet for {market.name}
            </p>
            <p className="text-sm text-muted-foreground">
              Community pola submissions and official daily feeds will appear
              here automatically as soon as the next session is published.
            </p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
