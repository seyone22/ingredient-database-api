import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Clock,
  MapPin,
  Minus,
  Store,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import CommercialDataBanner from "@/components/CommercialDataBanner";
import Footer from "@/components/footer/Footer";
import NavBar from "@/components/navbar/NavBar";
import { Badge } from "@/components/ui/badge";
import { fetchFromBackendApi } from "@/lib/backend-client";
import { buildDatasetJsonLd } from "@/lib/geo-summary";
import SriLankaMarketHeatmap, {
  type DistrictHeatmapResponse,
} from "./SriLankaMarketHeatmap";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title:
    "Sri Lanka Economic Centres (DECs), Fish Markets & Sunday Pola Prices",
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
  operatingDays?: string[] | null;
  operatingHours?: string | null;
  latestPriceDate?: string | null;
  observationCount?: number;
  latestItemCount?: number;
  prevPriceDate?: string | null;
  cadence?: string | null;
  avgPctChange?: number | null;
  upCount?: number;
  downCount?: number;
  comparedCount?: number;
  isActive?: boolean;
}

const DAY_LABELS: Record<string, string> = {
  MON: "Mon",
  TUE: "Tue",
  WED: "Wed",
  THU: "Thu",
  FRI: "Fri",
  SAT: "Sat",
  SUN: "Sun",
};

function formatOperatingDays(days?: string[] | null): string | null {
  if (!Array.isArray(days) || days.length === 0) return null;
  const upper = days.map((d) => d.toUpperCase());
  if (upper.length === 7) return "Daily";
  if (
    upper.length === 6 &&
    ["MON", "TUE", "WED", "THU", "FRI", "SAT"].every((d) => upper.includes(d))
  ) {
    return "Mon–Sat";
  }
  if (upper.length === 1 && upper[0] === "SUN") return "Sundays";
  return upper.map((d) => DAY_LABELS[d] || d).join(" & ");
}

function formatHourRange(hours?: string | null): string | null {
  if (!hours) return null;
  if (hours === "00:00-23:59") return "24 hrs";
  const match = hours.match(/^(\d{2}):(\d{2})-(\d{2}):(\d{2})$/);
  if (!match) return hours;
  const fmt = (hStr: string, mStr: string) => {
    const h = Number(hStr);
    const m = Number(mStr);
    const suffix = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return m > 0 ? `${h12}:${mStr}${suffix}` : `${h12} ${suffix}`;
  };
  return `${fmt(match[1], match[2])}–${fmt(match[3], match[4])}`;
}

function formatFreshness(dateStr?: string | null): {
  label: string;
  isRecent: boolean;
} {
  if (!dateStr) return { label: "No reports yet", isRecent: false };
  const datePart = dateStr.slice(0, 10);
  const dt = new Date(`${datePart}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) {
    return { label: datePart, isRecent: false };
  }
  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const diffDays = Math.round((todayUtc - dt.getTime()) / 86400000);
  if (diffDays <= 0) return { label: "Updated today", isRecent: true };
  if (diffDays === 1) return { label: "Yesterday", isRecent: true };
  if (diffDays <= 3) return { label: `${diffDays}d ago`, isRecent: true };
  return {
    label: dt.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }),
    isRecent: false,
  };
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
      next: { revalidate: 300 },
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
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "Sri Lanka Economic Centres, Fish Markets & Sunday Pola Directory",
        description:
          "Live wholesale and open-market retail price directory across Sri Lanka's Dedicated Economic Centres, fish markets, and Sunday polas.",
        url: "https://food.seyone.dev/markets",
      },
      buildDatasetJsonLd({
        name: "Sri Lanka Dedicated Economic Centres, Fish Markets & Sunday Pola Prices",
        description:
          "Daily wholesale and open-market retail produce, fish, and staple prices across Dambulla DEC, Peliyagoda Manning, Narahenpita, Meegoda, Negombo Fish Market, and regional HARTI/DCS markets.",
        url: "https://food.seyone.dev/markets",
        dateModified: new Date().toISOString(),
        variableMeasured: [
          "Wholesale produce prices (LKR/kg)",
          "Open-market retail prices (LKR/kg)",
          "District food price dispersion",
        ],
      }),
    ],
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
          {list.map((m) => {
            const daysLabel = formatOperatingDays(m.operatingDays);
            const hoursLabel = formatHourRange(m.operatingHours);
            const scheduleText = [daysLabel, hoursLabel]
              .filter(Boolean)
              .join(" · ");
            const freshness = formatFreshness(m.latestPriceDate);
            const itemCount = m.latestItemCount ?? 0;
            const hasDelta =
              typeof m.avgPctChange === "number" &&
              Number.isFinite(m.avgPctChange) &&
              (m.comparedCount ?? 0) > 0;

            return (
              <Link
                key={m.id}
                href={`/markets/${m.slug}`}
                className="group rounded-xl border border-border bg-card p-4 flex flex-col justify-between gap-3 hover:border-primary/50 hover:shadow-xs transition-all"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-sm sm:text-base text-foreground group-hover:text-primary transition-colors leading-snug">
                      {m.name}
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5" />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 min-w-0">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {m.district || "Sri Lanka"}
                        {m.province ? ` · ${m.province}` : ""}
                      </span>
                    </span>
                    {scheduleText && (
                      <span className="inline-flex items-center gap-1 shrink-0">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span>{scheduleText}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-2.5 border-t border-border/60 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-medium text-[11px] ${
                        freshness.isRecent
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {freshness.isRecent && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      )}
                      {freshness.label}
                    </span>
                    {itemCount > 0 && (
                      <span className="text-[11px] text-muted-foreground font-mono truncate">
                        {itemCount} items
                      </span>
                    )}
                  </div>

                  {hasDelta ? (
                    <div className="flex items-center gap-1.5 shrink-0 font-mono">
                      <span
                        className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${
                          (m.avgPctChange ?? 0) > 0.2
                            ? "text-rose-600 dark:text-rose-400"
                            : (m.avgPctChange ?? 0) < -0.2
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-muted-foreground"
                        }`}
                        title={`Average price change vs ${m.prevPriceDate ?? "previous session"}`}
                      >
                        {(m.avgPctChange ?? 0) > 0.2 ? (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        ) : (m.avgPctChange ?? 0) < -0.2 ? (
                          <ArrowDownRight className="w-3.5 h-3.5" />
                        ) : (
                          <Minus className="w-3 h-3" />
                        )}
                        {(m.avgPctChange ?? 0) > 0 ? "+" : ""}
                        {(m.avgPctChange ?? 0).toFixed(1)}%
                      </span>
                      {((m.upCount ?? 0) > 0 || (m.downCount ?? 0) > 0) && (
                        <span className="text-[10px] text-muted-foreground">
                          ↑{m.upCount ?? 0} ↓{m.downCount ?? 0}
                        </span>
                      )}
                    </div>
                  ) : itemCount === 0 ? (
                    <span className="text-[11px] text-muted-foreground shrink-0">
                      Open for reports
                    </span>
                  ) : m.cadence ? (
                    <span className="text-[11px] text-muted-foreground capitalize shrink-0">
                      {m.cadence}
                    </span>
                  ) : null}
                </div>
              </Link>
            );
          })}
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
                Compare 9 Sri Lankan supermarkets &amp; online grocers side by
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

        <CommercialDataBanner context="Economic Centres & Markets" />
      </main>

      <Footer />
    </div>
  );
}
