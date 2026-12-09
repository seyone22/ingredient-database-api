import Link from "next/link";
import { Suspense } from "react";
import Footer from "@/components/footer/Footer";
import IngredientSearch from "@/components/IngredientSearch";
import NavBar from "@/components/navbar/NavBar";
import { fetchFromBackendApi } from "@/lib/backend-client";
import { slugifyIngredient } from "@/lib/ingredient-seo";

export const dynamic = "force-dynamic";

interface FeaturedIngredient {
  id: string;
  name: string;
  productCount?: number;
}

async function getFeaturedPricedIngredients(): Promise<FeaturedIngredient[]> {
  const res = await fetchFromBackendApi<{ entries?: FeaturedIngredient[] }>(
    "/ingredients/sitemap?pricedOnly=true&limit=24",
    { timeoutMs: 8000, retries: 0, next: { revalidate: 3600 } },
  );
  if (res.ok && Array.isArray(res.data?.entries)) {
    return res.data.entries.slice(0, 24);
  }
  return [];
}

export default async function Home() {
  const featuredIngredients = await getFeaturedPricedIngredients();

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans antialiased">
      <NavBar />

      <main className="flex-1">
        {/* Suspense is required here because IngredientSearch uses useSearchParams */}
        <Suspense
          fallback={
            <div className="h-screen flex items-center justify-center">
              Loading...
            </div>
          }
        >
          <IngredientSearch />
        </Suspense>

        {featuredIngredients.length > 0 && (
          <section
            aria-label="Popular Sri Lankan Supermarket Ingredients"
            className="max-w-6xl mx-auto px-4 pb-16 pt-6 border-t border-border/60"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-foreground">
                  Popular Sri Lankan Supermarket Ingredients
                </h2>
                <p className="text-xs text-muted-foreground">
                  Live retail prices tracked daily across Keells, Cargills,
                  Arpico, SPAR, and Glomark.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                <Link href="/prices" className="text-primary hover:underline">
                  Prices Today →
                </Link>
                <Link href="/movers" className="text-primary hover:underline">
                  Weekly Movers →
                </Link>
                <Link href="/recipes" className="text-primary hover:underline">
                  Pre-Priced Recipes →
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {featuredIngredients.map((item) => (
                <Link
                  key={item.id}
                  href={`/ingredient/${slugifyIngredient(item.name) || item.id}`}
                  className="group rounded-lg border border-border/70 bg-card px-3 py-2.5 text-sm transition-colors hover:border-primary/50 hover:bg-muted/40"
                >
                  <span className="block font-medium capitalize text-foreground group-hover:text-primary truncate">
                    {item.name}
                  </span>
                  {typeof item.productCount === "number" &&
                    item.productCount > 0 && (
                      <span className="block text-[11px] text-muted-foreground">
                        {item.productCount} products
                      </span>
                    )}
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
