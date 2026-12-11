import type { MetadataRoute } from "next";
import { POPULAR_RECIPES } from "@/data/popular-recipes";
import { fetchFromBackendApi } from "@/lib/backend-client";
import { slugifyIngredient } from "@/lib/ingredient-seo";

export const dynamic = "force-dynamic";

interface SitemapApiEntry {
  id: string;
  name: string;
  updatedAt?: string;
  productCount?: number;
}

interface SitemapApiResponse {
  entries?: SitemapApiEntry[];
}

interface PaginatedIngredientsResponse {
  results?: Array<{ id: string; name?: string; updatedAt?: string }>;
}

const BASE_URL = "https://food.seyone.dev";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${BASE_URL}/prices`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/protein`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/movers`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/recipes`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/recipe-pricing`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/documentation`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/documentation/mcp`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/contribute`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  const recipeEntries: MetadataRoute.Sitemap = POPULAR_RECIPES.map(
    (recipe) => ({
      url: `${BASE_URL}/recipes/${recipe.slug}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    }),
  );

  const sitemapRes = await fetchFromBackendApi<SitemapApiResponse>(
    "/ingredients/sitemap?pricedOnly=true",
    { timeoutMs: 12000, retries: 1, next: { revalidate: 3600 } },
  );

  let ingredientEntries: MetadataRoute.Sitemap = [];
  const seenSlugs = new Set<string>();

  if (sitemapRes.ok && Array.isArray(sitemapRes.data?.entries)) {
    for (const entry of sitemapRes.data.entries) {
      const slug = slugifyIngredient(entry.name) || entry.id;
      if (seenSlugs.has(slug)) continue;
      seenSlugs.add(slug);
      ingredientEntries.push({
        url: `${BASE_URL}/ingredient/${slug}`,
        lastModified: entry.updatedAt ? new Date(entry.updatedAt) : now,
        changeFrequency: "daily",
        priority: (entry.productCount ?? 0) >= 5 ? 0.85 : 0.75,
      });
    }
  } else {
    const fallbackRes = await fetchFromBackendApi<PaginatedIngredientsResponse>(
      "/ingredients?limit=100&page=1",
      { timeoutMs: 10000, retries: 0, next: { revalidate: 3600 } },
    );
    if (fallbackRes.ok && Array.isArray(fallbackRes.data?.results)) {
      for (const item of fallbackRes.data.results) {
        const slug = item.name ? slugifyIngredient(item.name) || item.id : item.id;
        if (seenSlugs.has(slug)) continue;
        seenSlugs.add(slug);
        ingredientEntries.push({
          url: `${BASE_URL}/ingredient/${slug}`,
          lastModified: item.updatedAt ? new Date(item.updatedAt) : now,
          changeFrequency: "weekly",
          priority: 0.7,
        });
      }
    }
  }

  return [...staticRoutes, ...recipeEntries, ...ingredientEntries];
}
