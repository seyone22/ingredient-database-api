import {
  ArrowRight,
  Check,
  Database,
  Download,
  FileSpreadsheet,
  Mail,
  Terminal,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { PriceTodayItem } from "@/app/prices/PricesTableClient";
import { STORE_CHAINS } from "@/app/stores/[chain]/page";
import Footer from "@/components/footer/Footer";
import FreeApiKeyWidget from "@/components/FreeApiKeyWidget";
import NavBar from "@/components/navbar/NavBar";
import { Badge } from "@/components/ui/badge";
import { fetchFromBackendApi } from "@/lib/backend-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sri Lanka Retail & Wholesale Food Price Data Feed & API",
  description:
    "Daily normalized Sri Lankan supermarket prices across 9 chains plus DCS, CBSL, and HARTI economic centres. Download a live sample CSV or request weekly category feeds and API access.",
  alternates: { canonical: "/data" },
  openGraph: {
    title: "Sri Lanka Food Price Data Feeds & Commercial API | FoodRepo",
    description:
      "Automated daily SKU pricing, stockout tracking, and wholesale benchmarks across 9 Sri Lankan retail chains + economic centres.",
    url: "/data",
  },
};

interface PricesTodayResponse {
  updatedAt?: string;
  items?: PriceTodayItem[];
}

function fmtLkr(value: number): string {
  return `Rs. ${Math.round(value).toLocaleString("en-US")}`;
}

export default async function DataFeedsPage() {
  const res = await fetchFromBackendApi<PricesTodayResponse>(
    "/ingredients/prices-today?limit=10",
    { timeoutMs: 10000, retries: 1, next: { revalidate: 1800 } },
  );

  const previewItems =
    res.ok && Array.isArray(res.data?.items) ? res.data.items.slice(0, 10) : [];
  const updatedAt = res.data?.updatedAt
    ? new Date(res.data.updatedAt)
    : new Date();
  const updatedLabel = updatedAt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const storeNames = Object.values(STORE_CHAINS).map((s) => s.fullName);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <NavBar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
        {/* Hero */}
        <section className="space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-muted-foreground">
            <Database className="w-3.5 h-3.5 text-primary" />
            Commercial Data &amp; API · Updated {updatedLabel}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground max-w-3xl">
            Sri Lanka&apos;s Live Retail &amp; Wholesale Food Price Feed
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl leading-relaxed">
            Continuously maintained daily SKU pricing, cross-chain spreads,
            stockout signals, and official economic-centre benchmarks across{" "}
            <strong className="text-foreground">
              9 Sri Lankan retail chains
            </strong>{" "}
            and{" "}
            <strong className="text-foreground">
              DCS, CBSL &amp; HARTI markets
            </strong>
            . Delivered as auto-updated Google Sheets, Monday CSV briefs, or
            REST / MCP API keys — no extra dashboard login required.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="/api/sample-csv"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
            >
              <Download className="w-4 h-4" />
              Download Today&apos;s Sample CSV (50 rows)
            </a>
            <a
              href="mailto:hi@seyone.dev?subject=FoodRepo%20Data%20Feed%20Inquiry"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground hover:border-primary/50 hover:text-primary transition-colors"
            >
              <Mail className="w-4 h-4" />
              hi@seyone.dev
            </a>
          </div>
        </section>

        {/* Live Data Coverage */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-border bg-card p-5 space-y-1.5">
            <div className="text-2xl font-bold font-mono text-foreground">
              9 Chains
            </div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Daily Supermarket &amp; Specialty Retail
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed pt-1">
              {storeNames.join(", ")}.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 space-y-1.5">
            <div className="text-2xl font-bold font-mono text-foreground">
              25+ Markets
            </div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Wholesale &amp; Open-Market Bulletins
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed pt-1">
              Dambulla DEC, Peliyagoda Manning, Narahenpita, Meegoda, Negombo
              Fish Market, DCS Colombo Weekly Retail, and regional HARTI hubs.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 space-y-1.5">
            <div className="text-2xl font-bold font-mono text-foreground">
              35,000+ SKUs
            </div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              10,900+ Verified Ingredients &amp; USDA Data
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed pt-1">
              Every SKU parsed to pack weight/volume, mapped to canonical
              ingredients (English, Sinhala, Singlish), and joined with USDA
              FoodData Central nutrition.
            </p>
          </div>
        </section>

        {/* Live Sample Preview */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
                Live Sample Preview (Today&apos;s Feed)
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                First 10 rows straight from today&apos;s live normalized
                endpoint. Download the 50-row CSV above to inspect the exact
                schema in Excel or Python.
              </p>
            </div>
            <a
              href="/api/sample-csv"
              className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              foodrepo-sri-lanka-sample.csv
            </a>
          </div>

          <div className="rounded-xl border border-border bg-card overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-3 px-4 font-semibold">Ingredient</th>
                  <th className="py-3 px-4 font-semibold">Cheapest Store</th>
                  <th className="py-3 px-4 font-semibold text-right">
                    Lowest Price
                  </th>
                  <th className="py-3 px-4 font-semibold text-right">
                    Highest Price
                  </th>
                  <th className="py-3 px-4 font-semibold text-right">Spread</th>
                  <th className="py-3 px-4 font-semibold text-right">Stores</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {previewItems.length > 0 ? (
                  previewItems.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-muted/20 transition-colors"
                    >
                      <td className="py-2.5 px-4 font-medium capitalize text-foreground">
                        <Link
                          href={`/ingredient/${item.slug}`}
                          className="hover:text-primary"
                        >
                          {item.name}
                        </Link>
                      </td>
                      <td className="py-2.5 px-4 text-muted-foreground">
                        {item.cheapestStore}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                        {fmtLkr(item.cheapestPrice)}/{item.priceUnit || "kg"}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-muted-foreground whitespace-nowrap">
                        {fmtLkr(item.highestPrice)}/{item.priceUnit || "kg"}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono whitespace-nowrap">
                        {Number.isFinite(item.spreadPct)
                          ? `+${Math.round(item.spreadPct)}%`
                          : "—"}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-muted-foreground">
                        {item.storeCount}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-8 px-4 text-center text-muted-foreground"
                    >
                      Live feed is refreshing — download the sample CSV or email{" "}
                      <a
                        href="mailto:hi@seyone.dev"
                        className="text-primary underline"
                      >
                        hi@seyone.dev
                      </a>
                      .
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Free Self-Serve Developer & MCP Key */}
        <FreeApiKeyWidget />

        {/* Spoonacular & Edamam Comparison */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
              Built for Developers Tired of Spoonacular &amp; Edamam Limits
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Transparent 1-to-1 request metering, caching allowed, MCP-native
              discovery, and live multi-chain retail pricing.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-3 px-4 font-semibold">Feature</th>
                  <th className="py-3 px-4 font-semibold text-primary">
                    FoodRepo
                  </th>
                  <th className="py-3 px-4 font-semibold">Spoonacular</th>
                  <th className="py-3 px-4 font-semibold">Edamam</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-muted-foreground">
                <tr>
                  <td className="py-2.5 px-4 font-medium text-foreground">
                    Free Tier
                  </td>
                  <td className="py-2.5 px-4 text-emerald-600 dark:text-emerald-400 font-medium">
                    1,000 req/mo (no CC)
                  </td>
                  <td className="py-2.5 px-4">50 pts/day (CC required)</td>
                  <td className="py-2.5 px-4">No permanent free tier</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-medium text-foreground">
                    Response Caching
                  </td>
                  <td className="py-2.5 px-4 text-emerald-600 dark:text-emerald-400 font-medium">
                    Explicitly allowed
                  </td>
                  <td className="py-2.5 px-4">Max 1 hour</td>
                  <td className="py-2.5 px-4">Prohibited on std tiers</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-medium text-foreground">
                    Billing Model
                  </td>
                  <td className="py-2.5 px-4 text-emerald-600 dark:text-emerald-400 font-medium">
                    Flat 1 request = 1 call
                  </td>
                  <td className="py-2.5 px-4">Opaque point multipliers</td>
                  <td className="py-2.5 px-4">Per-endpoint tiers</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-medium text-foreground">
                    Unified Recipe Analyze
                  </td>
                  <td className="py-2.5 px-4 text-emerald-600 dark:text-emerald-400 font-medium">
                    Nutrition + 25+ tags + Live Retail Cost
                  </td>
                  <td className="py-2.5 px-4">US synthetic avg only</td>
                  <td className="py-2.5 px-4">No retail pricing</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-medium text-foreground">
                    MCP / Agent-Native
                  </td>
                  <td className="py-2.5 px-4 text-emerald-600 dark:text-emerald-400 font-medium">
                    Streamable HTTP MCP + 10 tools
                  </td>
                  <td className="py-2.5 px-4">None</td>
                  <td className="py-2.5 px-4">None</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Transparent Plans */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
              Simple Monthly Plans
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Public web lookups on FoodRepo stay free. Pay only when you need
              automated recurring exports, historical time series, or commercial
              API limits. Invoiced monthly via Sri Lankan bank transfer or Wise.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Plan 1 */}
            <div className="rounded-xl border border-border bg-card p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                    <Terminal className="w-3.5 h-3.5" />
                    API &amp; Historical Data
                  </div>
                  <Badge variant="outline" className="font-mono text-[11px]">
                    Devs &amp; Research
                  </Badge>
                </div>

                <div>
                  <div className="text-2xl font-bold font-mono text-foreground">
                    Rs. 15,000{" "}
                    <span className="text-sm font-normal text-muted-foreground">
                      / month (USD 49)
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    For app builders, AI agents, equity research desks, and
                    economic analysts.
                  </p>
                </div>

                <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    Dedicated REST API &amp; MCP Bearer token with higher rate
                    limits
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    Monthly historical daily price CSV dumps (9 chains +
                    DCS/CBSL/HARTI)
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    Canonical ingredient matching &amp; USDA nutrition endpoints
                  </li>
                </ul>
              </div>

              <a
                href="mailto:hi@seyone.dev?subject=FoodRepo%20API%20%26%20Historical%20Data%20Plan%20(Rs.%2015%2C000%2Fmo)"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-muted/40 px-4 py-2.5 text-sm font-medium text-foreground hover:border-primary/50 hover:text-primary transition-colors"
              >
                Request API Key <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            {/* Plan 2 */}
            <div className="rounded-xl border border-primary/40 bg-card p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    Weekly Brand &amp; Category Feed
                  </div>
                  <Badge variant="secondary" className="font-mono text-[11px]">
                    FMCG &amp; Procurement
                  </Badge>
                </div>

                <div>
                  <div className="text-2xl font-bold font-mono text-foreground">
                    Rs. 25,000{" "}
                    <span className="text-sm font-normal text-muted-foreground">
                      / month (USD 85)
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    For FMCG trade marketing teams, importers, distributors,
                    hotels, and multi-outlet kitchens.
                  </p>
                </div>

                <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    Track 1 full category or up to 50 specific SKUs across all 9
                    chains
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    Auto-updated Google Sheet + Monday 8 AM CSV diff (price
                    changes, promos, stockouts)
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    Side-by-side wholesale benchmarks (Dambulla DEC, Peliyagoda,
                    DCS Retail)
                  </li>
                </ul>
              </div>

              <a
                href="mailto:hi@seyone.dev?subject=FoodRepo%20Weekly%20Brand%20%26%20Category%20Feed%20(Rs.%2025%2C000%2Fmo)"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
              >
                Request Sample for Your Category{" "}
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-border bg-muted/20 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-muted-foreground">
              <strong className="text-foreground">
                Need full-catalog 35,000+ SKU daily syncs or custom scrapers?
              </strong>{" "}
              Email{" "}
              <a
                href="mailto:hi@seyone.dev?subject=FoodRepo%20Custom%20Enterprise%20Feed"
                className="text-primary underline"
              >
                hi@seyone.dev
              </a>{" "}
              with your SKU list or use case — we&apos;ll send back a free
              1-week sample slice first.
            </div>
            <Link
              href="/documentation"
              className="text-xs font-medium text-foreground hover:text-primary inline-flex items-center gap-1 shrink-0"
            >
              Read API Docs <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
