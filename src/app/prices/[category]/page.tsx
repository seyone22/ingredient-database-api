import { ArrowLeft, Store } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/footer/Footer";
import IngredientThumb from "@/components/IngredientThumb";
import NavBar from "@/components/navbar/NavBar";
import StoreLogo from "@/components/StoreLogo";
import { Badge } from "@/components/ui/badge";
import { fetchFromBackendApi } from "@/lib/backend-client";
import { getLocalNames } from "@/lib/ingredient-seo";

export const revalidate = 1800;

export const PRICE_CATEGORIES: Record<
  string,
  {
    title: string;
    localHint: string;
    description: string;
  }
> = {
  vegetables: {
    title: "Vegetables",
    localHint: "එළවළු · காய்கறிகள்",
    description:
      "Compare today's live Sri Lankan vegetable prices across Keells, Cargills, Arpico, SPAR, Glomark, and Colombo DCS open markets (tomato, carrot, beans, brinjal, cabbage, lime, green chili, onions, potato).",
  },
  fruits: {
    title: "Fruits",
    localHint: "පලතුරු · பழங்கள்",
    description:
      "Live Sri Lankan fruit prices today across supermarkets and open markets — banana, papaya, pineapple, mango, coconut, lime, watermelon, and avocado.",
  },
  "fish-seafood": {
    title: "Fish & Seafood",
    localHint: "මාළු · மீன்",
    description:
      "Live fresh fish, dried fish, and seafood prices in Sri Lanka today — kelawalla, balaya, linna, thalapath, paraw, prawns, sprats, maldive fish, and canned fish.",
  },
  "meat-poultry": {
    title: "Meat, Poultry & Eggs",
    localHint: "මස් සහ බිත්තර · இறைச்சி",
    description:
      "Compare live chicken, egg, beef, pork, and mutton prices in Sri Lanka across Keells, Cargills, Arpico, SPAR, Glomark, and DCS Colombo open markets.",
  },
  "rice-grains": {
    title: "Rice, Flour & Grains",
    localHint: "සහල් · அரிசி",
    description:
      "Live Sri Lanka rice, samba, red rice, wheat flour, oats, and grain prices today across supermarkets and DCS open markets.",
  },
  "pulses-lentils": {
    title: "Dhal, Pulses & Legumes",
    localHint: "පරිප්පු · பருப்பு",
    description:
      "Live Sri Lanka masoor dhal (parippu), chickpea (kadala), mung bean (mun ata), soy chunks, tofu, and legume prices today.",
  },
  spices: {
    title: "Spices, Herbs & Condiments",
    localHint: "කුළුබඩු · மசாலா",
    description:
      "Live Sri Lanka spice prices today — turmeric, cinnamon, black pepper, goraka, tamarind, dried chili, cumin, coriander, and curry spices.",
  },
  dairy: {
    title: "Dairy & Milk",
    localHint: "කිරි · பால்",
    description:
      "Live Sri Lanka milk powder, fresh liquid milk, curd, yogurt, paneer, mozzarella, cheddar, parmesan, and butter prices across all 5 supermarket chains.",
  },
};

interface CategoryPriceItem {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
  unit: string;
  openMarketPrice: number | null;
  supermarketMedian: number | null;
  cheapestSupermarketPrice: number | null;
  cheapestStore: string | null;
  storeCount: number;
  productCount: number;
}

interface CategoryPricesResponse {
  category?: string;
  title?: string;
  updatedAt?: string;
  items?: CategoryPriceItem[];
}

function fmtLkr(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  return `Rs. ${Math.round(v).toLocaleString("en-US")}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const meta = PRICE_CATEGORIES[category.toLowerCase()];
  if (!meta) return { title: "Category Not Found | FoodRepo" };

  return {
    title: `Sri Lanka ${meta.title} Prices Today (Supermarkets & Open Market) | FoodRepo`,
    description: meta.description,
    alternates: { canonical: `/prices/${category.toLowerCase()}` },
    openGraph: {
      title: `Sri Lanka ${meta.title} Prices Today | FoodRepo`,
      description: meta.description,
      url: `/prices/${category.toLowerCase()}`,
    },
  };
}

export default async function PriceCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const slug = category.toLowerCase();
  const meta = PRICE_CATEGORIES[slug];
  if (!meta) notFound();

  const res = await fetchFromBackendApi<CategoryPricesResponse>(
    `/ingredients/by-category/${encodeURIComponent(slug)}`,
    { timeoutMs: 12000, retries: 1, cache: "no-store" },
  );

  const items = res.ok && Array.isArray(res.data?.items) ? res.data.items : [];
  const updatedAt = res.data?.updatedAt
    ? new Date(res.data.updatedAt)
    : new Date();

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
        name: "Sri Lanka Prices Today",
        item: "https://food.seyone.dev/prices",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `${meta.title} Prices`,
        item: `https://food.seyone.dev/prices/${slug}`,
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
            <Badge variant="outline" className="text-xs">
              {meta.localHint}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {items.length} Priced Ingredients
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Sri Lanka {meta.title} Prices Today
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-3xl">
            {meta.description}
          </p>

          <div className="flex flex-wrap gap-1.5 pt-2">
            {Object.entries(PRICE_CATEGORIES).map(([catSlug, info]) => (
              <Link
                key={catSlug}
                href={`/prices/${catSlug}`}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                  catSlug === slug
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {info.title}
              </Link>
            ))}
          </div>
        </header>

        {items.length > 0 ? (
          <div className="rounded-xl border border-border overflow-x-auto bg-card shadow-xs">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="py-3 px-4 font-semibold">Ingredient</th>
                  <th className="py-3 px-4 font-semibold text-right">
                    Open Market (DCS)
                  </th>
                  <th className="py-3 px-4 font-semibold text-right">
                    Cheapest Supermarket
                  </th>
                  <th className="py-3 px-4 font-semibold text-right">
                    Supermarket Median
                  </th>
                  <th className="py-3 px-4 font-semibold text-right">
                    Coverage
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
                            <Link
                              href={`/ingredient/${item.slug}`}
                              className="font-semibold capitalize text-foreground hover:text-primary transition-colors block"
                            >
                              {item.name}
                            </Link>
                            {localNames.length > 0 && (
                              <div className="text-xs text-muted-foreground mt-0.5">
                                {localNames.join(" · ")}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                        {item.openMarketPrice !== null
                          ? `${fmtLkr(item.openMarketPrice)} / ${item.unit}`
                          : "—"}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {item.cheapestSupermarketPrice !== null ? (
                          <div>
                            <div className="font-mono font-bold text-foreground">
                              {fmtLkr(item.cheapestSupermarketPrice)} /{" "}
                              {item.unit}
                            </div>
                            {item.cheapestStore && (
                              <Link
                                href={`/stores/${item.cheapestStore.toLowerCase()}`}
                                className="inline-flex items-center justify-end gap-1 text-[11px] text-primary hover:underline mt-0.5"
                              >
                                <StoreLogo
                                  store={item.cheapestStore}
                                  size="xs"
                                />
                                <span>{item.cheapestStore}</span>
                              </Link>
                            )}
                          </div>
                        ) : (
                          <span className="font-mono text-muted-foreground">
                            —
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-muted-foreground whitespace-nowrap">
                        {item.supermarketMedian !== null
                          ? `${fmtLkr(item.supermarketMedian)} / ${item.unit}`
                          : "—"}
                      </td>
                      <td className="py-3 px-4 text-right text-xs text-muted-foreground whitespace-nowrap">
                        {item.storeCount > 0
                          ? `${item.storeCount} chains · ${item.productCount} SKUs`
                          : "DCS Open Market"}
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
              Refreshing {meta.title} prices
            </p>
            <p className="text-sm text-muted-foreground">
              Live ingredient prices for this category will appear automatically
              as soon as the backend API finishes rolling out.
            </p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
