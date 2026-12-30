import type { MetadataRoute } from "next";
import { PRICE_CATEGORIES } from "@/app/prices/[category]/page";
import { STORE_CHAINS } from "@/app/stores/[chain]/page";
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
      url: `${BASE_URL}/markets`,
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
      url: `${BASE_URL}/data`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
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

  const ingredientEntries: MetadataRoute.Sitemap = [];
  const seenSlugs = new Set<string>();

  if (sitemapRes.ok && Array.isArray(sitemapRes.data?.entries)) {
    for (const entry of sitemapRes.data.entries) {
      if ((entry.productCount ?? 0) < 3) continue;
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
        const slug = item.name
          ? slugifyIngredient(item.name) || item.id
          : item.id;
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

  const categoryEntries: MetadataRoute.Sitemap = Object.keys(
    PRICE_CATEGORIES,
  ).map((cat) => ({
    url: `${BASE_URL}/prices/${cat}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.9,
  }));

  const storeEntries: MetadataRoute.Sitemap = Object.keys(STORE_CHAINS).map(
    (chain) => ({
      url: `${BASE_URL}/stores/${chain}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    }),
  );

  const marketsRes = await fetchFromBackendApi<{
    results?: Array<{ slug: string; marketType?: string }>;
  }>("/markets?limit=100", {
    timeoutMs: 10000,
    retries: 0,
    next: { revalidate: 3600 },
  }).catch(() => null);

  const marketEntries: MetadataRoute.Sitemap =
    marketsRes?.ok && Array.isArray(marketsRes.data?.results)
      ? marketsRes.data.results
          .filter(
            (m) =>
              m.slug &&
              !m.slug.startsWith("wfp-") &&
              m.marketType !== "regional_aggregate",
          )
          .map((m) => ({
            url: `${BASE_URL}/markets/${m.slug}`,
            lastModified: now,
            changeFrequency: "daily" as const,
            priority: m.marketType === "economic_centre" ? 0.9 : 0.8,
          }))
      : [];

  return [
    ...staticRoutes,
    ...categoryEntries,
    ...storeEntries,
    ...marketEntries,
    ...recipeEntries,
    ...ingredientEntries,
  ];
}
