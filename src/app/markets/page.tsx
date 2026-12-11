import { ArrowRight, Building2, MapPin, Store } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/footer/Footer";
import NavBar from "@/components/navbar/NavBar";
import { Badge } from "@/components/ui/badge";
import { fetchFromBackendApi } from "@/lib/backend-client";
import SriLankaMarketHeatmap, {
  type DistrictHeatmapResponse,
} from "./SriLankaMarketHeatmap";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title:
    "Sri Lanka Economic Centres (DECs), Fish Markets & Sunday Pola Prices | FoodRepo",
  description:
    "Live wholesale and open-market retail food prices across Sri Lanka's Dedicated Economic Centres (Dambulla, Peliyagoda Manning, Meegoda, Narahenpita, Nuwara Eliya, Keppetipola, Thambuththegama, Veyangoda), fish markets, and Sunday polas.",
  keywords: [
    "Dambulla Economic Centre prices today",
    "Peliyagoda Manning market prices",
    "Narahenpita economic centre prices",
    "Sri Lanka wholesale vegetable prices",
    "Negombo fish market prices",
    "Colombo Sunday pola prices",
    "HARTI market prices Sri Lanka",
    "badu mila sri lanka",
  ],
  alternates: { canonical: "/markets" },
  openGraph: {
    title: "Sri Lanka Economic Centres, Fish Markets & Pola Prices | FoodRepo",
    description:
      "Track daily wholesale and retail prices across Dambulla DEC, Peliyagoda, Narahenpita, Meegoda, Negombo Fish Market, and Sri Lankan Sunday Polas.",
    url: "/markets",
  },
};

export interface MarketDirectoryItem {
  id: string;
  slug: string;
  name: string;
  marketType: string;
  district: string | null;
  province: string | null;
  isActive?: boolean;
}

interface MarketsListResponse {
  total?: number;
  results?: MarketDirectoryItem[];
}

const FEATURED_DEC_SLUGS = new Set([
  "dambulla-dec",
  "peliyagoda-manning",
  "meegoda-dec",
  "narahenpita-dec",
  "nuwara-eliya-dec",
  "keppetipola-dec",
  "thambuththegama-dec",
  "veyangoda-dec",
  "ratmalana-dec",
]);

export default async function MarketsDirectoryPage() {
  const [res, heatmapRes] = await Promise.all([
    fetchFromBackendApi<MarketsListResponse>("/markets?limit=200", {
      timeoutMs: 12000,
      retries: 1,
      next: { revalidate: 1800 },
    }),
    fetchFromBackendApi<DistrictHeatmapResponse>("/markets/district-heatmap", {
      timeoutMs: 12000,
      retries: 1,
      next: { revalidate: 1800 },
    }),
  ]);

  const allMarkets =
    res.ok && Array.isArray(res.data?.results) ? res.data.results : [];
  const heatmapData =
    heatmapRes.ok &&
    heatmapRes.data &&
    Array.isArray(heatmapRes.data.items) &&
    heatmapRes.data.items.length > 0
      ? heatmapRes.data
      : null;

  const decs = allMarkets.filter(
    (m) =>
      m.marketType === "economic_centre" &&
      (FEATURED_DEC_SLUGS.has(m.slug) || !m.slug.startsWith("wfp-")),
  );
  const wholesaleHubs = allMarkets.filter(
    (m) => m.marketType === "wholesale_hub",
  );
  const sundayPolas = allMarkets.filter((m) => m.marketType === "sunday_pola");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Sri Lanka Economic Centres, Fish Markets & Sunday Pola Directory",
    description:
      "Live wholesale and open-market retail price directory across Sri Lanka's Dedicated Economic Centres, fish markets, and Sunday polas.",
    url: "https://food.seyone.dev/markets",
  };

  const renderGroup = (
    title: string,
    subtitle: string,
    badgeLabel: string,
    list: MarketDirectoryItem[],
  ) => {
    if (list.length === 0) return null;
    return (
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              {title}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {subtitle}
            </p>
          </div>
          <Badge variant="outline" className="text-xs font-mono">
            {list.length} {badgeLabel}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {list.map((m) => (
            <Link
              key={m.id}
              href={`/markets/${m.slug}`}
              className="group rounded-xl border border-border bg-card p-4 flex items-center justify-between gap-3 hover:border-primary/50 hover:shadow-xs transition-all"
            >
              <div className="min-w-0 space-y-1">
                <div className="font-bold text-sm sm:text-base text-foreground group-hover:text-primary transition-colors truncate">
                  {m.name}
                </div>
                <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {m.district || "Sri Lanka"}
                    {m.province ? ` · ${m.province}` : ""}
                  </span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary shrink-0" />
            </Link>
          ))}
        </div>
      </section>
    );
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
              HARTI · Dambulla DEC · CBSL · DCS
            </Badge>
            <Badge variant="outline" className="text-xs">
              Wholesale &amp; Open-Market Retail (බඩු මිල)
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Sri Lanka Economic Centres, Fish Markets &amp; Sunday Polas
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-3xl">
            Browse live wholesale and open-market ingredient prices across{" "}
            <strong className="text-foreground">
              Dambulla DEC, Peliyagoda Manning, Narahenpita, Meegoda, Nuwara
              Eliya, Keppetipola, Thambuththegama, Negombo Fish Market
            </strong>
            , and Colombo Sunday Polas — linked directly to FoodRepo&apos;s
            canonical ingredient database.
          </p>
        </header>

        {heatmapData && <SriLankaMarketHeatmap data={heatmapData} />}

        {renderGroup(
          "Dedicated Economic Centres (DECs)",
          "Official daily HARTI & Dambulla DEC wholesale vegetable, fruit, and grain trading hubs.",
          "DECs",
          decs,
        )}

        {renderGroup(
          "Wholesale & Fish Market Hubs",
          "Major regional wholesale markets and coastal fish lellamas (Peliyagoda, Negombo, Pettah, Kandy, Bandarawela).",
          "Hubs",
          wholesaleHubs,
        )}

        {renderGroup(
          "Colombo Sunday Polas & Open Markets",
          "Neighborhood open-market retail polas across Colombo District.",
          "Polas",
          sundayPolas,
        )}

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <Link
            href="/prices"
            className="group rounded-xl border border-border bg-card p-5 flex items-center justify-between gap-4 hover:border-primary/50 transition-colors"
          >
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5" /> Supermarket Comparison
              </span>
              <h2 className="font-bold text-foreground group-hover:text-primary">
                Sri Lanka Supermarket Prices Today
              </h2>
              <p className="text-xs text-muted-foreground">
                Compare Keells, Cargills, Arpico, SPAR, and Glomark side by
                side.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary shrink-0" />
          </Link>

          <Link
            href="/protein"
            className="group rounded-xl border border-border bg-card p-5 flex items-center justify-between gap-4 hover:border-primary/50 transition-colors"
          >
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" /> Nutrition × Price
              </span>
              <h2 className="font-bold text-foreground group-hover:text-primary">
                Cheapest Protein in Sri Lanka (LKR / 100g)
              </h2>
              <p className="text-xs text-muted-foreground">
                USDA nutrition joined with live DCS open-market and supermarket
                prices.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary shrink-0" />
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
