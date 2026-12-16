import { ArrowRight, Calculator, ChefHat, Clock, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/footer/Footer";
import NavBar from "@/components/navbar/NavBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { POPULAR_RECIPES } from "@/data/popular-recipes";

export const metadata: Metadata = {
  title:
    "Sri Lankan Recipe Costs in LKR — Live Supermarket Cost Breakdowns",
  description:
    "Explore live Sri Lankan supermarket cost breakdowns for 25 popular recipes — Christmas Cake, Love Cake, Milk Toffee, Chocolate Biscuit Pudding, Roast Chicken, Chicken Curry, Dhal Curry, Kottu, and Watalappan — priced daily across Keells, Cargills, SPAR, Arpico, and Glomark.",
  keywords: [
    "Sri Lankan recipe cost",
    "Sri Lankan Christmas cake cost",
    "Sri Lankan love cake ingredient cost",
    "milk toffee cost Sri Lanka",
    "chicken curry cost Sri Lanka",
    "dhal curry cost Sri Lanka",
    "kottu cost to make Sri Lanka",
    "cake ingredient cost Sri Lanka",
    "recipe cost calculator Sri Lanka",
  ],
  alternates: { canonical: "/recipes" },
};

const CATEGORIES = [
  "Sri Lankan Classics",
  "Everyday Meals",
  "Baking & Desserts",
] as const;

export default function RecipesIndexPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background font-sans antialiased">
      <NavBar />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-10 space-y-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-6">
          <div className="space-y-2 max-w-2xl">
            <Badge variant="secondary" className="text-xs">
              Live LKR Supermarket Pricing
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Pre-Priced Sri Lankan &amp; Baking Recipes
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Click any recipe to see today&apos;s exact pro-rata cooking cost,
              cashier checkout basket total, and cost per serving across Keells,
              Cargills, Arpico, SPAR, and Glomark.
            </p>
          </div>
          <Link href="/recipe-pricing">
            <Button className="gap-2 font-semibold shadow-xs">
              <Calculator className="w-4 h-4" />
              Price Your Own Recipe
            </Button>
          </Link>
        </header>

        {CATEGORIES.map((category) => {
          const recipes = POPULAR_RECIPES.filter(
            (r) => r.category === category,
          );
          return (
            <section key={category} className="space-y-4">
              <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <ChefHat className="w-5 h-5 text-primary" />
                {category}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {recipes.map((recipe) => (
                  <Link
                    key={recipe.slug}
                    href={`/recipes/${recipe.slug}`}
                    className="group rounded-xl border border-border bg-card p-5 flex flex-col justify-between gap-4 hover:border-primary/50 hover:bg-muted/20 transition-all"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-base text-foreground group-hover:text-primary transition-colors">
                            {recipe.name}
                          </h3>
                          {recipe.localName && (
                            <span className="text-xs text-muted-foreground">
                              {recipe.localName}
                            </span>
                          )}
                        </div>
                        <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary shrink-0 mt-1 transition-transform group-hover:translate-x-0.5" />
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {recipe.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {recipe.servings} servings
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {recipe.cookTime}
                      </span>
                      <span className="font-medium text-primary">
                        Live LKR cost →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </main>

      <Footer />
    </div>
  );
}
