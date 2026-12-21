import { ArrowRight, Calculator, Dumbbell, Scale } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import CommercialDataBanner from "@/components/CommercialDataBanner";
import Footer from "@/components/footer/Footer";
import NavBar from "@/components/navbar/NavBar";
import { Badge } from "@/components/ui/badge";
import { fetchFromBackendApi } from "@/lib/backend-client";
import { buildDatasetJsonLd } from "@/lib/geo-summary";
import ProteinTableClient, {
  type ProteinIndexItem,
} from "./ProteinTableClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title:
    "Cheapest Protein in Sri Lanka (LKR per 100g) — Dhal, Soya Meat, Chicken, Fish, Eggs & Milk Powder",
  description:
    "Live Sri Lanka Rupees-per-100g-of-Protein league table joining USDA nutrition data with Colombo retail & supermarket prices across dhal, soya meat, eggs, chicken, fish, and milk powder.",
  keywords: [
    "cheapest protein Sri Lanka",
    "cost of protein Sri Lanka",
    "LKR per 100g protein",
    "protein per rupee Sri Lanka",
    "dhal vs chicken protein cost Sri Lanka",
    "soya meat protein Sri Lanka",
    "eggs protein cost Sri Lanka",
    "maldive fish protein",
  ],
  alternates: { canonical: "/protein" },
  openGraph: {
    title: "Cheapest Protein in Sri Lanka (LKR per 100g) | FoodRepo",
    description:
      "Live league table ranking Sri Lankan whole-food protein sources by exact LKR per 100g of protein using USDA nutrition × Colombo retail prices.",
    url: "/protein",
  },
};

interface ProteinIndexResponse {
  updatedAt?: string;
  items?: ProteinIndexItem[];
}

function formatLkr(v: number): string {
  return `Rs. ${Math.round(v).toLocaleString("en-US")}`;
}

export default async function ProteinPage() {
  const res = await fetchFromBackendApi<ProteinIndexResponse>(
    "/ingredients/protein-index",
    { timeoutMs: 12000, retries: 1, cache: "no-store" },
  );

  const items = res.ok && Array.isArray(res.data?.items) ? res.data.items : [];
  const updatedAt = res.data?.updatedAt
    ? new Date(res.data.updatedAt)
    : new Date();

  const cheapestOverall = items[0];
  const cheapestAnimal = items.find((i) => i.category === "Animal");
  const priciest = items[items.length - 1];
  const spreadMultiple =
    cheapestOverall && priciest && cheapestOverall.lkrPer100gProtein > 0
      ? (
          priciest.lkrPer100gProtein / cheapestOverall.lkrPer100gProtein
        ).toFixed(1)
      : null;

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
            name: "Cheapest Protein in Sri Lanka",
            item: "https://food.seyone.dev/protein",
          },
        ],
      },
      buildDatasetJsonLd({
        name: "Sri Lanka Cost of Protein League Table (LKR per 100g Protein)",
        description:
          "Empirical ranking of whole-food protein sources in Sri Lanka by LKR per 100g of protein, joining USDA FoodData Central nutrition values with DCS Colombo retail and supermarket prices.",
        url: "https://food.seyone.dev/protein",
        dateModified: updatedAt.toISOString(),
        variableMeasured: [
          "LKR per 100g of protein",
          "Protein grams per 100g (USDA FoodData Central)",
          "DCS Colombo open-market vs supermarket retail price per kg (LKR)",
        ],
        keywords: [
          "cheapest protein in Sri Lanka",
          "LKR per 100g protein",
          "Sri Lanka nutrition cost",
        ],
      }),
      ...(cheapestOverall && cheapestAnimal
        ? [
            {
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "What is the cheapest source of protein in Sri Lanka?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: `Based on live FoodRepo data joining USDA nutrition values with Sri Lankan retail prices, ${cheapestOverall.name} is the cheapest overall protein source at Rs. ${Math.round(cheapestOverall.lkrPer100gProtein).toLocaleString("en-US")} per 100g of protein, while ${cheapestAnimal.name} is the cheapest animal protein at Rs. ${Math.round(cheapestAnimal.lkrPer100gProtein).toLocaleString("en-US")} per 100g of protein.`,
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
              USDA FoodData Central × Live Sri Lanka Retail
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            The True Cost of Protein in Sri Lanka
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-3xl">
            Every common Sri Lankan protein source ranked by{" "}
            <strong className="text-foreground">
              LKR per 100 grams of pure protein
            </strong>{" "}
            — joining USDA nutrition profiles with live DCS Colombo retail and
            5-chain supermarket medians (Keells, Cargills, Arpico, SPAR,
            Glomark).
          </p>
          <p className="text-xs text-muted-foreground max-w-3xl">
            <strong className="text-foreground">
              Strict direct pricing only:
            </strong>{" "}
            substitute products are never used in Protein Index calculations.
            Where an item has no online supermarket listings (such as fresh
            local fish or beef), its price comes directly from official DCS
            Colombo Weekly Retail open-market surveys — shown on each
            ingredient&apos;s page under{" "}
            <em>Live Open Market &amp; Economic Centre Prices</em>.
          </p>
        </header>

        {items.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {cheapestOverall && (
              <Link
                href={`/ingredient/${cheapestOverall.slug}`}
                className="block rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5 space-y-1 hover:border-emerald-500/60 transition-colors"
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Cheapest Overall
                </span>
                <div className="text-2xl font-extrabold capitalize text-foreground">
                  {cheapestOverall.name}
                </div>
                <div className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-400">
                  {formatLkr(cheapestOverall.lkrPer100gProtein)} / 100g protein
                </div>
                <p className="text-xs text-muted-foreground">
                  {cheapestOverall.proteinPer100g}g protein per 100g ·{" "}
                  {formatLkr(cheapestOverall.bestPricePerKg)}/kg
                </p>
              </Link>
            )}

            {cheapestAnimal && (
              <Link
                href={`/ingredient/${cheapestAnimal.slug}`}
                className="block rounded-xl border border-border bg-card p-5 space-y-1 hover:border-primary/50 transition-colors"
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Dumbbell className="w-3.5 h-3.5 text-primary" /> Cheapest
                  Animal Protein
                </span>
                <div className="text-2xl font-extrabold capitalize text-foreground">
                  {cheapestAnimal.name}
                </div>
                <div className="font-mono text-lg font-bold text-foreground">
                  {formatLkr(cheapestAnimal.lkrPer100gProtein)} / 100g protein
                </div>
                <p className="text-xs text-muted-foreground">
                  {cheapestAnimal.proteinPer100g}g protein per 100g ·{" "}
                  {formatLkr(cheapestAnimal.bestPricePerKg)}/kg
                </p>
              </Link>
            )}

            {priciest && spreadMultiple && (
              <Link
                href={`/ingredient/${priciest.slug}`}
                className="block rounded-xl border border-border bg-card p-5 space-y-1 hover:border-primary/50 transition-colors"
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-primary" /> Priciest on
                  List
                </span>
                <div className="text-2xl font-extrabold capitalize text-foreground">
                  {priciest.name}
                </div>
                <div className="font-mono text-lg font-bold text-rose-600 dark:text-rose-400">
                  {formatLkr(priciest.lkrPer100gProtein)} / 100g protein
                </div>
                <p className="text-xs text-muted-foreground">
                  {spreadMultiple}x more expensive per gram than{" "}
                  {cheapestOverall?.name}
                </p>
              </Link>
            )}
          </div>
        )}

        {items.length > 0 ? (
          <ProteinTableClient items={items} />
        ) : (
          <div className="rounded-xl border border-dashed border-border p-10 text-center space-y-2">
            <p className="font-semibold text-foreground">
              Protein index is refreshing
            </p>
            <p className="text-sm text-muted-foreground">
              Live USDA nutrition × Colombo retail protein rankings will
              populate automatically once the API deploy completes.
            </p>
          </div>
        )}

        {/* Methodology & Nutrition Caveats */}
        <section className="rounded-xl border border-border bg-muted/20 p-5 space-y-2 text-xs text-muted-foreground leading-relaxed">
          <h2 className="text-sm font-bold text-foreground">
            Methodology &amp; Nutrition Notes
          </h2>
          <p>
            <strong>Formula:</strong>{" "}
            <code className="font-mono">
              LKR per 100g Protein = (Best Retail Price per kg / (10 × Protein g
              per 100g)) × 100
            </code>
            . Nutrition figures come directly from{" "}
            <strong>USDA FoodData Central</strong>; retail prices combine 45-day{" "}
            <strong>DCS Colombo Weekly Retail</strong> open-market averages and
            live 5-chain supermarket medians (Keells, Cargills, Arpico, SPAR,
            Glomark).
          </p>
          <p>
            <strong>Practical caveats:</strong> Dehydrated animal foods like{" "}
            <em>Maldive fish (umbalakada)</em> score very cheaply per 100g of
            raw protein due to low water content, but are high in sodium and
            used in small condiment portions rather than as a 150g main serving.
            Plant pulses like <em>masoor dhal</em> and <em>chickpeas</em> are
            measured by dry weight and form a complete amino acid profile when
            paired with rice. Eggs are normalized at ~55g per Sri Lankan egg
            (~6.1g protein).
          </p>
        </section>

        {/* Cross-links */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/prices"
            className="group rounded-xl border border-border bg-card p-5 flex items-center justify-between gap-4 hover:border-primary/50 transition-colors"
          >
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Daily Staples
              </span>
              <h2 className="font-bold text-foreground group-hover:text-primary">
                Sri Lanka Grocery Prices Today
              </h2>
              <p className="text-xs text-muted-foreground">
                Compare normalized Rs./kg prices across 9 Sri Lankan
                supermarkets &amp; online grocers.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary shrink-0" />
          </Link>

          <Link
            href="/recipe-pricing"
            className="group rounded-xl border border-border bg-card p-5 flex items-center justify-between gap-4 hover:border-primary/50 transition-colors"
          >
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5" /> Recipe Costing
              </span>
              <h2 className="font-bold text-foreground group-hover:text-primary">
                Sri Lanka Recipe Cost Calculator
              </h2>
              <p className="text-xs text-muted-foreground">
                Price any meal or baking recipe across Sri Lankan supermarkets
                in LKR.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary shrink-0" />
          </Link>
        </section>

        <CommercialDataBanner context="Cost of Protein" />
      </main>

      <Footer />
    </div>
  );
}
