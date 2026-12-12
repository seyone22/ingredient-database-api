import {
  ArrowLeft,
  Calculator,
  ChefHat,
  Clock,
  Store,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import Footer from "@/components/footer/Footer";
import IngredientThumb from "@/components/IngredientThumb";
import NavBar from "@/components/navbar/NavBar";
import StoreLogo from "@/components/StoreLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  type CuratedRecipe,
  getPopularRecipeBySlug,
  POPULAR_RECIPES,
} from "@/data/popular-recipes";
import { fetchFromBackendApi } from "@/lib/backend-client";
import { slugifyIngredient } from "@/lib/ingredient-seo";
import type { HowToSupply, SchemaOrgRecipe } from "@/types/recipePricing";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return POPULAR_RECIPES.map((r) => ({ slug: r.slug }));
}

const getPricedRecipe = cache(async (recipe: CuratedRecipe) => {
  const payload = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.name,
    recipeYield: recipe.servings,
    recipeIngredient: recipe.ingredients.map((ing) => ({
      "@type": "HowToSupply",
      name: ing.name,
      requiredQuantity: {
        "@type": "QuantitativeValue",
        value: ing.quantity,
        unitText: ing.unit,
      },
    })),
    options: {
      strategy: "cheapest",
    },
  };

  const res = await fetchFromBackendApi<SchemaOrgRecipe>("/recipes/pricing", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    timeoutMs: 15000,
    retries: 1,
    next: { revalidate: 3600 },
  });

  return res.ok ? res.data : null;
});

function extractCostSpecs(priced: SchemaOrgRecipe | null) {
  const specs = priced?.offers?.priceSpecification || [];
  const recipeCost = specs.find(
    (s) => s.name?.includes("Recipe Cost") || s.name?.includes("Pro-rata"),
  )?.price;
  const basketCost = specs.find(
    (s) => s.name?.includes("Basket Cost") || s.name?.includes("Checkout"),
  )?.price;
  const servingCost = specs.find((s) =>
    s.name?.includes("Cost Per Serving"),
  )?.price;
  return { recipeCost, basketCost, servingCost };
}

function formatLkr(value: number | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return `Rs. ${Math.round(value).toLocaleString("en-US")}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const recipe = getPopularRecipeBySlug(slug);
  if (!recipe) {
    return { title: "Recipe Not Found", robots: { index: false } };
  }

  const priced = await getPricedRecipe(recipe);
  const { recipeCost, servingCost } = extractCostSpecs(priced);

  const costSnippet =
    typeof servingCost === "number" && servingCost > 0
      ? `(${formatLkr(servingCost)}/serving)`
      : "(Live LKR Cost)";
  const title = `${recipe.name} Cost in Sri Lanka ${costSnippet}`;
  const description =
    typeof recipeCost === "number" && recipeCost > 0
      ? `How much does ${recipe.name} cost to cook in Sri Lanka? Live supermarket breakdown: ${formatLkr(recipeCost)} total (${formatLkr(servingCost)} per serving across ${recipe.servings} servings) using Keells, Cargills, Arpico, SPAR, and Glomark prices.`
      : `Live Sri Lankan supermarket cost breakdown for ${recipe.name} (${recipe.servings} servings) across Keells, Cargills, Arpico, SPAR, and Glomark.`;

  return {
    title,
    description,
    keywords: [
      `${recipe.name} cost Sri Lanka`,
      `${recipe.name} ingredients price`,
      ...(recipe.localName ? [`${recipe.localName} cost Sri Lanka`] : []),
      "Sri Lanka supermarket prices",
      "Keells",
      "Cargills",
      "SPAR",
    ],
    alternates: { canonical: `/recipes/${recipe.slug}` },
    openGraph: {
      title: `${title} | FoodRepo`,
      description,
      url: `/recipes/${recipe.slug}`,
    },
  };
}

export default async function PrePricedRecipePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const recipe = getPopularRecipeBySlug(slug);
  if (!recipe) {
    notFound();
  }

  const priced = await getPricedRecipe(recipe);
  const { recipeCost, basketCost, servingCost } = extractCostSpecs(priced);
  const pageUrl = `https://food.seyone.dev/recipes/${recipe.slug}`;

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
            name: "Recipes",
            item: "https://food.seyone.dev/recipes",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: recipe.name,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "Recipe",
        name: recipe.name,
        description: recipe.description,
        recipeCategory: recipe.category,
        recipeCuisine:
          recipe.category === "Sri Lankan Classics"
            ? "Sri Lankan"
            : "International",
        recipeYield: `${recipe.servings} servings`,
        recipeIngredient: recipe.ingredients.map(
          (i) => `${i.quantity} ${i.unit} ${i.name}`,
        ),
        url: pageUrl,
        ...(typeof recipeCost === "number" && recipeCost > 0
          ? {
              offers: {
                "@type": "Offer",
                price: recipeCost.toFixed(2),
                priceCurrency: "LKR",
              },
            }
          : {}),
      },
    ],
  };

  const relatedRecipes = POPULAR_RECIPES.filter(
    (r) => r.slug !== recipe.slug,
  ).slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans antialiased">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: structured JSON-LD schema
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <NavBar />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8 space-y-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/recipes"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            All Pre-Priced Recipes
          </Link>
          <Link href="/recipe-pricing">
            <Button size="sm" variant="outline" className="gap-1.5 text-xs">
              <Calculator className="w-3.5 h-3.5" />
              Customize in Calculator
            </Button>
          </Link>
        </div>

        <header className="space-y-3 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {recipe.category}
            </Badge>
            <Badge variant="outline" className="text-xs gap-1">
              <Users className="w-3 h-3" /> {recipe.servings} servings
            </Badge>
            <Badge variant="outline" className="text-xs gap-1">
              <Clock className="w-3 h-3" /> Prep {recipe.prepTime} · Cook{" "}
              {recipe.cookTime}
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            {recipe.name}{" "}
            {recipe.localName && (
              <span className="text-muted-foreground font-semibold text-2xl">
                ({recipe.localName})
              </span>
            )}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-3xl">
            {recipe.description}
          </p>
        </header>

        {/* Live Cost Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-5 space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              Pro-Rata Recipe Cost
            </span>
            <div className="text-3xl font-extrabold font-mono text-foreground">
              {formatLkr(recipeCost)}
            </div>
            <p className="text-xs text-muted-foreground">
              Exact ingredient portions used in this recipe
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Cost Per Serving
            </span>
            <div className="text-3xl font-extrabold font-mono text-foreground">
              {formatLkr(servingCost)}
            </div>
            <p className="text-xs text-muted-foreground">
              Based on {recipe.servings} servings
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Cashier Basket Total
            </span>
            <div className="text-3xl font-extrabold font-mono text-foreground">
              {formatLkr(basketCost)}
            </div>
            <p className="text-xs text-muted-foreground">
              Full supermarket packs bought from scratch
            </p>
          </div>
        </div>

        {/* Store Breakdown */}
        {priced?.storeBreakdown &&
          Object.keys(priced.storeBreakdown).length > 0 && (
            <section className="rounded-xl border border-border bg-card p-5 space-y-4">
              <h2 className="text-base font-bold flex items-center gap-2 text-foreground">
                <Store className="w-4 h-4 text-primary" />
                Supermarket Breakdown
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {Object.entries(priced.storeBreakdown).map(([key, store]) => (
                  <div
                    key={key}
                    className="rounded-lg border border-border/70 bg-muted/30 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-foreground inline-flex items-center gap-1.5">
                        <StoreLogo store={store.storeName} size="xs" />
                        <span>{store.storeName}</span>
                      </span>
                      <Badge variant="secondary" className="text-[10px]">
                        {store.itemCount} items
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground flex justify-between">
                      <span>Pro-rata:</span>
                      <span className="font-mono font-semibold text-foreground">
                        {formatLkr(store.recipeSubtotal)}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground flex justify-between">
                      <span>Basket:</span>
                      <span className="font-mono font-semibold text-foreground">
                        {formatLkr(store.basketSubtotal)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

        {/* Ingredient Line-by-Line Table */}
        <section className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border bg-muted/30 flex items-center justify-between">
            <h2 className="font-bold text-base text-foreground flex items-center gap-2">
              <ChefHat className="w-4 h-4 text-primary" />
              Live Ingredient Cost Breakdown
            </h2>
            <span className="text-xs text-muted-foreground">
              Auto-updated from Sri Lankan supermarkets
            </span>
          </div>

          <div className="divide-y divide-border/60">
            {(priced?.recipeIngredient || []).map(
              (ing: HowToSupply, idx: number) => {
                const offer = ing.offers?.[0];
                const ingSlug = slugifyIngredient(ing.name);
                return (
                  <div
                    key={`${ing.name}-${idx}`}
                    className="group px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted/40 flex items-center justify-center">
                        <IngredientThumb src={ing.image} name={ing.name} />
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            href={`/ingredient/${ingSlug}`}
                            className="font-semibold text-sm capitalize text-foreground hover:text-primary transition-colors"
                          >
                            {ing.name}
                          </Link>
                          <Badge
                            variant="outline"
                            className="text-[10px] font-mono"
                          >
                            {ing.requiredQuantity?.value ?? 1}{" "}
                            {ing.requiredQuantity?.unitText ?? "unit"}
                          </Badge>
                        </div>
                        {offer ? (
                          <p className="text-xs text-muted-foreground truncate">
                            {offer.itemOffered?.name} ·{" "}
                            <span className="font-medium text-foreground">
                              {offer.seller?.name || "Supermarket"}
                            </span>
                          </p>
                        ) : (
                          <p className="text-xs text-muted-foreground">
                            Pantry item / no live SKU matched
                          </p>
                        )}
                      </div>
                    </div>

                    {offer && (
                      <div className="text-left sm:text-right shrink-0 font-mono">
                        <div className="text-sm font-bold text-foreground">
                          {formatLkr(offer.recipeCost)}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          Pack: {formatLkr(offer.basketCost)}
                        </div>
                      </div>
                    )}
                  </div>
                );
              },
            )}

            {(!priced || !priced.recipeIngredient?.length) &&
              recipe.ingredients.map((ing) => (
                <div
                  key={ing.name}
                  className="px-5 py-3.5 flex items-center justify-between"
                >
                  <Link
                    href={`/ingredient/${slugifyIngredient(ing.name)}`}
                    className="font-semibold text-sm capitalize text-foreground hover:text-primary"
                  >
                    {ing.name}
                  </Link>
                  <Badge variant="outline" className="text-xs font-mono">
                    {ing.quantity} {ing.unit}
                  </Badge>
                </div>
              ))}
          </div>
        </section>

        {/* More Recipes */}
        <section className="pt-4 border-t border-border space-y-4">
          <h2 className="text-lg font-bold text-foreground">
            More Pre-Priced Recipes
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedRecipes.map((rel) => (
              <Link
                key={rel.slug}
                href={`/recipes/${rel.slug}`}
                className="rounded-xl border border-border bg-card p-4 hover:border-primary/50 transition-colors space-y-1"
              >
                <span className="text-[11px] text-muted-foreground">
                  {rel.category}
                </span>
                <h3 className="font-semibold text-sm text-foreground">
                  {rel.name}
                </h3>
                <span className="text-xs text-primary block pt-1">
                  View live LKR cost →
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
