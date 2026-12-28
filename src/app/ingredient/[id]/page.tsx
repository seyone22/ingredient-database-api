import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import type { IngredientMarketPricesPayload } from "@/components/OpenMarketPricesCard";
import { fetchFromBackendApi } from "@/lib/backend-client";
import { buildIngredientGeoSummary } from "@/lib/geo-summary";
import {
  getLocalNames,
  getPrimaryLocalName,
  isUuid,
  slugifyIngredient,
} from "@/lib/ingredient-seo";
import IngredientPageClient from "./IngredientPageClient";

export const dynamic = "force-dynamic";

interface IngredientApiPayload {
  ingredient?: any;
  error?: string;
  isWakingUp?: boolean;
}

interface SearchApiPayload {
  results?: any[];
}

interface PriceApiPayload {
  products?: any[];
  prices?: any[];
  categories?: { id: string; name: string; count: number }[] | null;
  resolvedFrom?: {
    id?: string;
    ingredient: string;
    relation: string;
    level?: number;
  } | null;
}

const getIngredientBundle = cache(async (idOrSlug: string) => {
  const normalizedParam = decodeURIComponent(idOrSlug).trim();

  // Direct lookup (works for UUIDs and for slugs once foodrepo-api is deployed)
  let ingRes = await fetchFromBackendApi<IngredientApiPayload>(
    `/ingredients/${encodeURIComponent(normalizedParam)}`,
    {
      timeoutMs: 12000,
      retries: 1,
      cache: "no-store",
    },
  );

  let ingredient = ingRes.ok ? (ingRes.data?.ingredient ?? null) : null;

  // Fallback for clean slugs if foodrepo-api hasn't deployed slug resolution yet
  if (!ingredient && !isUuid(normalizedParam) && !ingRes.isWakingUp) {
    const queryText = normalizedParam.replace(/-/g, " ");
    const searchRes = await fetchFromBackendApi<SearchApiPayload>(
      `/ingredients?query=${encodeURIComponent(queryText)}&limit=8`,
      {
        timeoutMs: 10000,
        retries: 0,
        cache: "no-store",
      },
    );
    const results = searchRes.ok ? (searchRes.data?.results ?? []) : [];
    const targetSlug = slugifyIngredient(normalizedParam);
    const exactMatch = results.find(
      (item) => slugifyIngredient(String(item?.name || "")) === targetSlug,
    );
    if (exactMatch?.id) {
      ingRes = await fetchFromBackendApi<IngredientApiPayload>(
        `/ingredients/${exactMatch.id}`,
        {
          timeoutMs: 12000,
          retries: 1,
          cache: "no-store",
        },
      );
      ingredient = ingRes.ok ? (ingRes.data?.ingredient ?? null) : null;
    }
  }

  const resolvedId = ingredient?.id ? String(ingredient.id) : normalizedParam;
  const [priceRes, marketPricesRes] = ingredient
    ? await Promise.all([
        fetchFromBackendApi<PriceApiPayload>(
          `/ingredients/${encodeURIComponent(resolvedId)}/price`,
          {
            timeoutMs: 12000,
            retries: 1,
            cache: "no-store",
          },
        ),
        fetchFromBackendApi<IngredientMarketPricesPayload>(
          `/ingredients/${encodeURIComponent(resolvedId)}/market-prices`,
          {
            timeoutMs: 10000,
            retries: 0,
            cache: "no-store",
          },
        ).catch(() => null),
      ])
    : [null, null];

  const products = priceRes?.ok
    ? (priceRes.data?.products ?? priceRes.data?.prices ?? [])
    : [];
  const categories = priceRes?.ok ? (priceRes.data?.categories ?? null) : null;
  const resolvedFrom = priceRes?.ok
    ? (priceRes.data?.resolvedFrom ?? null)
    : null;
  const marketPrices = marketPricesRes?.ok
    ? (marketPricesRes.data ?? null)
    : null;

  return {
    ingredient,
    products,
    categories,
    resolvedFrom,
    marketPrices,
    status: ingRes.status,
    isWakingUp: Boolean(ingRes.isWakingUp || ingRes.data?.isWakingUp),
  };
});

function toTitleCase(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function summarizePricing(products: any[]) {
  const validPrices: number[] = [];
  const storeSet = new Set<string>();

  for (const p of products) {
    if (
      typeof p?.price === "number" &&
      Number.isFinite(p.price) &&
      p.price >= 1
    ) {
      validPrices.push(p.price);
    }
    const storeName =
      typeof p?.source?.name === "string"
        ? p.source.name.trim()
        : typeof p?.sourceName === "string"
          ? p.sourceName.trim()
          : "";
    if (storeName) storeSet.add(storeName);
  }

  if (validPrices.length === 0) {
    return null;
  }

  return {
    minPrice: Math.min(...validPrices),
    maxPrice: Math.max(...validPrices),
    count: validPrices.length,
    stores: Array.from(storeSet),
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { ingredient, products, marketPrices } = await getIngredientBundle(id);

  if (!ingredient) {
    return {
      title: "Ingredient Not Found",
      robots: { index: false, follow: false },
    };
  }

  const rawName = String(ingredient.name || "Ingredient");
  const displayName = toTitleCase(rawName);
  const slug = slugifyIngredient(rawName) || id;
  const localNames = getLocalNames(rawName);
  const primaryLocal = getPrimaryLocalName(rawName);
  const nameWithLocal = primaryLocal
    ? `${displayName} (${primaryLocal})`
    : displayName;
  const pricing = summarizePricing(products);
  const openMarketCount = marketPrices?.summary?.marketCount ?? 0;
  const canonicalUrl = `/ingredient/${slug}`;

  let title: string;
  let description: string;

  if (pricing) {
    const minStr = Math.round(pricing.minPrice).toLocaleString("en-US");
    const storeCount = pricing.stores.length;
    const storesText =
      storeCount > 0 ? pricing.stores.join(", ") : "Sri Lankan supermarkets";

    let compareHook: string;
    if (storeCount >= 2 && openMarketCount > 0) {
      compareHook = `Compare ${storeCount} Stores & Open Markets`;
    } else if (storeCount >= 2) {
      compareHook = `Compare ${storeCount} Stores`;
    } else if (openMarketCount > 0) {
      compareHook = "Supermarkets & Open Markets";
    } else {
      compareHook = "Live Store Prices";
    }

    title = `${nameWithLocal} Price in Sri Lanka Today — From Rs. ${minStr} (${compareHook})`;
    description = `Check which Sri Lankan supermarket is cheapest for ${nameWithLocal} today. Compare ${pricing.count} live ${pricing.count === 1 ? "listing" : "listings"} across ${storesText}${openMarketCount > 0 ? ` and ${openMarketCount} open markets` : ""} starting from Rs. ${minStr}, updated daily.`;
  } else if (openMarketCount > 0) {
    const marketMin =
      marketPrices?.summary?.retailMin ??
      marketPrices?.summary?.polaMin ??
      marketPrices?.summary?.wholesaleMin;
    const fromPart =
      typeof marketMin === "number" && Number.isFinite(marketMin)
        ? `From Rs. ${Math.round(marketMin).toLocaleString("en-US")} `
        : "";
    title = `${nameWithLocal} Price in Sri Lanka Today — ${fromPart}(${openMarketCount} Open Markets)`;
    description = `Track live ${nameWithLocal} open-market wholesale and retail prices across ${openMarketCount} Sri Lankan markets (DCS, CBSL & HARTI), plus USDA nutrition and substitutes.`;
  } else {
    title = `${nameWithLocal} — Nutrition, Culinary Density & Substitutes`;
    const plainComment = ingredient.comment
      ? stripHtml(String(ingredient.comment))
      : "";
    description = plainComment
      ? plainComment.slice(0, 155)
      : `Explore ${nameWithLocal} nutrition facts, flavor profile, culinary density conversions, substitutes, and Sri Lankan supermarket availability on FoodRepo.`;
  }

  const imageUrl =
    typeof ingredient.image?.url === "string" &&
    ingredient.image.url.startsWith("http")
      ? ingredient.image.url
      : undefined;

  const isThinUnpricedStub = !pricing && openMarketCount === 0;

  return {
    title,
    description,
    ...(isThinUnpricedStub
      ? { robots: { index: false, follow: true } }
      : {}),
    keywords: [
      `${displayName} price Sri Lanka`,
      `${displayName} nutrition`,
      ...localNames.map((n) => `${n} price Sri Lanka`),
      ...localNames,
      "Keells",
      "Cargills",
      "SPAR",
      "Arpico",
      "Glomark",
      "Lassana",
      "OnlineKade",
      "Luxe Colombo",
      "Fresh Harvest",
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | FoodRepo`,
      description,
      url: canonicalUrl,
      siteName: "FoodRepo",
      type: "website",
      ...(imageUrl ? { images: [{ url: imageUrl, alt: displayName }] } : {}),
    },
    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      title: `${title} | FoodRepo`,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  };
}

export default async function IngredientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const {
    ingredient,
    products,
    categories,
    resolvedFrom,
    marketPrices,
    status,
    isWakingUp,
  } = await getIngredientBundle(id);

  if (!ingredient && !isWakingUp && status === 404) {
    notFound();
  }

  // Permanent redirect UUID URLs (e.g. /ingredient/7502a323-...) to clean slug URLs (/ingredient/lime)
  if (ingredient?.name) {
    const canonicalSlug = slugifyIngredient(String(ingredient.name));
    if (canonicalSlug && isUuid(id) && canonicalSlug !== id) {
      permanentRedirect(`/ingredient/${canonicalSlug}`);
    }
  }

  const rawName = ingredient
    ? String(ingredient.name || "Ingredient")
    : "Ingredient";
  const displayName = toTitleCase(rawName);
  const canonicalSlug = ingredient?.name
    ? slugifyIngredient(rawName) || id
    : id;
  const localNames = ingredient ? getLocalNames(rawName) : [];
  const pageUrl = `https://food.seyone.dev/ingredient/${canonicalSlug}`;
  const pricing = ingredient ? summarizePricing(products) : null;
  const geoSummary = ingredient
    ? buildIngredientGeoSummary({
        displayName,
        localNames,
        ingredient,
        products,
        marketPrices,
      })
    : null;

  const jsonLd = ingredient
    ? {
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
                name: "Sri Lanka Prices",
                item: "https://food.seyone.dev/prices",
              },
              {
                "@type": "ListItem",
                position: 3,
                name: displayName,
                item: pageUrl,
              },
            ],
          },
          ...(pricing
            ? [
                {
                  "@type": "Product",
                  name:
                    localNames.length > 0
                      ? `${displayName} (${localNames[0]}) — Sri Lanka Supermarket Prices`
                      : `${displayName} (Sri Lanka Supermarket Prices)`,
                  ...(localNames.length > 0
                    ? { alternateName: localNames }
                    : {}),
                  description: ingredient.comment
                    ? stripHtml(String(ingredient.comment)).slice(0, 200)
                    : `Live Sri Lankan supermarket prices and nutrition facts for ${displayName}.`,
                  ...(ingredient.image?.url
                    ? { image: ingredient.image.url }
                    : {}),
                  url: pageUrl,
                  offers: {
                    "@type": "AggregateOffer",
                    priceCurrency: "LKR",
                    lowPrice: pricing.minPrice.toFixed(2),
                    highPrice: pricing.maxPrice.toFixed(2),
                    offerCount: pricing.count,
                    availability: "https://schema.org/InStock",
                  },
                },
              ]
            : []),
          ...(geoSummary?.faqJsonLd ? [geoSummary.faqJsonLd] : []),
        ],
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: structured JSON-LD schema
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <IngredientPageClient
        id={ingredient?.id ? String(ingredient.id) : id}
        initialIngredient={ingredient}
        initialProducts={products}
        initialCategories={categories}
        initialResolvedFrom={resolvedFrom}
        initialMarketPrices={marketPrices}
        localNames={localNames}
        geoSummary={geoSummary}
        initialErrorType={
          !ingredient
            ? isWakingUp
              ? "service_unavailable"
              : "not_found"
            : null
        }
      />
    </>
  );
}
