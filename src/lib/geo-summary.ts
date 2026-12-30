import type { IngredientMarketPricesPayload } from "@/components/OpenMarketPricesCard";

export interface StoreComparisonRow {
  channel: string;
  storeSlug: string | null;
  skuCount: number;
  minPrice: number;
  medianPrice: number;
  unitLabel: string;
}

export interface IngredientGeoSummary {
  updatedIso: string;
  updatedLabel: string;
  summaryText: string;
  storeComparison: StoreComparisonRow[];
  faqJsonLd: Record<string, unknown> | null;
}

const STORE_SLUGS: Record<string, string> = {
  keells: "keells",
  cargills: "cargills",
  arpico: "arpico",
  spar: "spar",
  glomark: "glomark",
  lassana: "lassana",
  onlinekade: "onlinekade",
  "luxe colombo": "luxe-colombo",
  "luxe-colombo": "luxe-colombo",
  "fresh harvest": "fresh-harvest",
  "fresh-harvest": "fresh-harvest",
};

function formatLkr(value: number): string {
  return `Rs. ${Math.round(value).toLocaleString("en-US")}`;
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function normalizeProductPrice(product: any): {
  price: number;
  unitLabel: "/kg" | "/L" | "/pack";
} | null {
  const rawPrice = Number(product?.price ?? 0);
  if (!Number.isFinite(rawPrice) || rawPrice <= 0) return null;

  const qty = Number(product?.quantity ?? 0);
  const unit = String(product?.unit ?? "").trim().toLowerCase();

  if (qty > 0) {
    if (unit === "g" || unit === "gram" || unit === "grams") {
      return { price: (rawPrice / qty) * 1000, unitLabel: "/kg" };
    }
    if (unit === "kg" || unit === "kilogram" || unit === "kilograms") {
      return { price: rawPrice / qty, unitLabel: "/kg" };
    }
    if (unit === "ml" || unit === "milliliter" || unit === "millilitre") {
      return { price: (rawPrice / qty) * 1000, unitLabel: "/L" };
    }
    if (unit === "l" || unit === "liter" || unit === "litre") {
      return { price: rawPrice / qty, unitLabel: "/L" };
    }
  }

  return { price: rawPrice, unitLabel: "/pack" };
}

function extractNutrition(ingredient: any): {
  proteinG: number | null;
  caloriesKcal: number | null;
} {
  const nutrition =
    ingredient?.usdaNutrition ??
    ingredient?.nutrition ??
    ingredient?.nutrients ??
    null;

  if (!nutrition) return { proteinG: null, caloriesKcal: null };

  // Object shape: { protein, calories / energy }
  if (!Array.isArray(nutrition) && typeof nutrition === "object") {
    const p = Number(
      nutrition.protein ??
        nutrition.protein_g ??
        nutrition.proteinPer100g ??
        NaN,
    );
    const c = Number(
      nutrition.calories ??
        nutrition.energy ??
        nutrition.energy_kcal ??
        nutrition.caloriesPer100g ??
        NaN,
    );
    return {
      proteinG: Number.isFinite(p) && p > 0 ? Math.round(p * 10) / 10 : null,
      caloriesKcal: Number.isFinite(c) && c > 0 ? Math.round(c) : null,
    };
  }

  // Array shape: [{ name / nutrientName, amount / value }]
  if (Array.isArray(nutrition)) {
    let proteinG: number | null = null;
    let caloriesKcal: number | null = null;
    for (const n of nutrition) {
      const name = String(n?.name ?? n?.nutrientName ?? "").toLowerCase();
      const val = Number(n?.amount ?? n?.value ?? NaN);
      if (!Number.isFinite(val) || val <= 0) continue;
      if (proteinG === null && name === "protein") {
        proteinG = Math.round(val * 10) / 10;
      }
      if (
        caloriesKcal === null &&
        (name === "energy" || name.includes("kcal") || name === "calories") &&
        String(n?.unitName ?? n?.unit ?? "kcal").toLowerCase() !== "kj"
      ) {
        caloriesKcal = Math.round(val);
      }
    }
    return { proteinG, caloriesKcal };
  }

  return { proteinG: null, caloriesKcal: null };
}

function resolveLatestDate(
  products: any[],
  marketPrices: IngredientMarketPricesPayload | null,
): { iso: string; label: string } {
  let latestMs = 0;

  for (const p of products) {
    const d = p?.lastPriceUpdate ?? p?.updatedAt ?? p?.lastFetched;
    if (d) {
      const ms = Date.parse(String(d));
      if (Number.isFinite(ms) && ms > latestMs) latestMs = ms;
    }
  }

  if (marketPrices?.asOf) {
    const ms = Date.parse(String(marketPrices.asOf));
    if (Number.isFinite(ms) && ms > latestMs) latestMs = ms;
  }

  const dt = latestMs > 0 ? new Date(latestMs) : new Date();
  return {
    iso: dt.toISOString(),
    label: dt.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
  };
}

export function buildIngredientGeoSummary(params: {
  displayName: string;
  localNames: string[];
  ingredient: any;
  products: any[];
  marketPrices: IngredientMarketPricesPayload | null;
}): IngredientGeoSummary | null {
  const { displayName, localNames, ingredient, products, marketPrices } =
    params;

  const { iso: updatedIso, label: updatedLabel } = resolveLatestDate(
    products,
    marketPrices,
  );

  // Pick the dominant unit among normalized products (/kg > /L > /pack)
  const normalized = products
    .map((p) => {
      const norm = normalizeProductPrice(p);
      if (!norm) return null;
      const storeName = String(p?.source?.name ?? p?.supermarket ?? "").trim();
      return { ...norm, storeName: storeName || "Supermarket" };
    })
    .filter(Boolean) as {
    price: number;
    unitLabel: "/kg" | "/L" | "/pack";
    storeName: string;
  }[];

  const kgItems = normalized.filter((x) => x.unitLabel === "/kg");
  const lItems = normalized.filter((x) => x.unitLabel === "/L");
  const packItems = normalized.filter((x) => x.unitLabel === "/pack");

  let activeItems = kgItems;
  let activeUnit: "/kg" | "/L" | "/pack" = "/kg";
  if (kgItems.length === 0 && lItems.length > 0) {
    activeItems = lItems;
    activeUnit = "/L";
  } else if (kgItems.length === 0 && lItems.length === 0) {
    activeItems = packItems;
    activeUnit = "/pack";
  }

  // Group by store
  const byStore = new Map<string, number[]>();
  for (const item of activeItems) {
    const list = byStore.get(item.storeName) ?? [];
    list.push(item.price);
    byStore.set(item.storeName, list);
  }

  const storeComparison: StoreComparisonRow[] = Array.from(byStore.entries())
    .map(([storeName, prices]) => {
      const key = storeName.toLowerCase();
      const matchedSlug =
        Object.entries(STORE_SLUGS).find(([k]) => key.includes(k))?.[1] ?? null;
      return {
        channel: storeName,
        storeSlug: matchedSlug,
        skuCount: prices.length,
        minPrice: Math.min(...prices),
        medianPrice: median(prices),
        unitLabel: activeUnit,
      };
    })
    .sort((a, b) => a.medianPrice - b.medianPrice);

  const retailAvg =
    typeof marketPrices?.summary?.retailAvg === "number" &&
    marketPrices.summary.retailAvg > 0
      ? marketPrices.summary.retailAvg
      : null;
  const wholesaleAvg =
    typeof marketPrices?.summary?.wholesaleAvg === "number" &&
    marketPrices.summary.wholesaleAvg > 0
      ? marketPrices.summary.wholesaleAvg
      : null;
  const marketUnit = marketPrices?.latestByMarket?.[0]?.unit
    ? `/${marketPrices.latestByMarket[0].unit}`
    : "/kg";

  if (retailAvg) {
    storeComparison.push({
      channel: "Open Market Retail (DCS/CBSL)",
      storeSlug: null,
      skuCount: marketPrices?.summary?.marketCount ?? 1,
      minPrice: marketPrices?.summary?.retailMin ?? retailAvg,
      medianPrice: retailAvg,
      unitLabel: marketUnit,
    });
  } else if (wholesaleAvg) {
    storeComparison.push({
      channel: "Wholesale Economic Centres (DEC)",
      storeSlug: null,
      skuCount: marketPrices?.summary?.marketCount ?? 1,
      minPrice: marketPrices?.summary?.wholesaleMin ?? wholesaleAvg,
      medianPrice: wholesaleAvg,
      unitLabel: marketUnit,
    });
  }

  const { proteinG, caloriesKcal } = extractNutrition(ingredient);

  // If we have neither pricing nor nutrition, skip summary block
  if (
    activeItems.length === 0 &&
    !retailAvg &&
    !wholesaleAvg &&
    proteinG === null &&
    caloriesKcal === null
  ) {
    return null;
  }

  const nameWithLocal =
    localNames.length > 0 ? `${displayName} (${localNames[0]})` : displayName;

  const sentences: string[] = [];

  if (activeItems.length > 0) {
    const allPrices = activeItems.map((x) => x.price);
    const minP = Math.min(...allPrices);
    const maxP = Math.max(...allPrices);
    const medP = median(allPrices);
    const storesList = Array.from(byStore.keys()).slice(0, 5).join(", ");
    const rangeStr =
      Math.round(minP) === Math.round(maxP)
        ? `${formatLkr(minP)}${activeUnit}`
        : `${formatLkr(minP)}–${formatLkr(maxP)}${activeUnit} (median ${formatLkr(medP)}${activeUnit})`;

    let priceSentence = `As of ${updatedLabel}, ${nameWithLocal} costs ${rangeStr} across ${storesList} in Sri Lanka`;
    if (retailAvg) {
      priceSentence += `, compared with an average of ${formatLkr(retailAvg)}${marketUnit} in Colombo open markets (DCS/CBSL)`;
    } else if (wholesaleAvg) {
      priceSentence += `, with a wholesale average of ${formatLkr(wholesaleAvg)}${marketUnit} across Sri Lankan Economic Centres`;
    }
    sentences.push(`${priceSentence}.`);
  } else if (retailAvg) {
    sentences.push(
      `As of ${updatedLabel}, ${nameWithLocal} averages ${formatLkr(retailAvg)}${marketUnit} in Sri Lankan open-market retail (DCS/CBSL).`,
    );
  } else if (wholesaleAvg) {
    sentences.push(
      `As of ${updatedLabel}, ${nameWithLocal} averages ${formatLkr(wholesaleAvg)}${marketUnit} at Sri Lankan wholesale Economic Centres.`,
    );
  }

  const nutritionSourceLabel =
    ingredient?.nutrition?.sourceLabel || "USDA FoodData Central";

  if (proteinG !== null && caloriesKcal !== null) {
    sentences.push(
      `Per 100g, ${displayName} provides ${proteinG}g of protein and ${caloriesKcal} kcal (${nutritionSourceLabel}).`,
    );
  } else if (proteinG !== null) {
    sentences.push(
      `Per 100g, ${displayName} provides ${proteinG}g of protein (${nutritionSourceLabel}).`,
    );
  } else if (caloriesKcal !== null) {
    sentences.push(
      `Per 100g, ${displayName} provides ${caloriesKcal} kcal (${nutritionSourceLabel}).`,
    );
  }

  // Build live-data FAQPage JSON-LD (only real answered questions)
  const faqEntities: Record<string, unknown>[] = [];

  if (sentences.length > 0 && (activeItems.length > 0 || retailAvg || wholesaleAvg)) {
    faqEntities.push({
      "@type": "Question",
      name: `What is the price of ${displayName} in Sri Lanka today?`,
      acceptedAnswer: {
        "@type": "Answer",
        text: sentences[0],
      },
    });
  }

  const supermarketRows = storeComparison.filter((r) => r.storeSlug !== null);
  if (supermarketRows.length >= 2) {
    const cheapest = supermarketRows[0];
    const priciest = supermarketRows[supermarketRows.length - 1];
    faqEntities.push({
      "@type": "Question",
      name: `Which Sri Lankan supermarket has the cheapest ${displayName}?`,
      acceptedAnswer: {
        "@type": "Answer",
        text: `As of ${updatedLabel}, ${cheapest.channel} has the lowest median price for ${displayName} at ${formatLkr(cheapest.medianPrice)}${cheapest.unitLabel} (starting from ${formatLkr(cheapest.minPrice)}${cheapest.unitLabel}), compared with ${priciest.channel} at ${formatLkr(priciest.medianPrice)}${priciest.unitLabel}.`,
      },
    });
  }

  if (proteinG !== null || caloriesKcal !== null) {
    const parts: string[] = [];
    if (proteinG !== null) parts.push(`${proteinG}g of protein`);
    if (caloriesKcal !== null) parts.push(`${caloriesKcal} calories (kcal)`);
    faqEntities.push({
      "@type": "Question",
      name: `How much protein and calories are in ${displayName}?`,
      acceptedAnswer: {
        "@type": "Answer",
        text: `According to ${nutritionSourceLabel}, 100g of ${displayName} contains ${parts.join(" and ")}.`,
      },
    });
  }

  const faqJsonLd =
    faqEntities.length > 0
      ? {
          "@type": "FAQPage",
          mainEntity: faqEntities,
        }
      : null;

  return {
    updatedIso,
    updatedLabel,
    summaryText: sentences.join(" "),
    storeComparison,
    faqJsonLd,
  };
}

export function buildDatasetJsonLd(params: {
  name: string;
  description: string;
  url: string;
  dateModified: string;
  variableMeasured: string[];
  keywords?: string[];
}) {
  return {
    "@type": "Dataset",
    name: params.name,
    description: params.description,
    url: params.url,
    dateModified: params.dateModified,
    inLanguage: "en",
    isAccessibleForFree: true,
    license: "https://creativecommons.org/licenses/by/4.0/",
    spatialCoverage: {
      "@type": "Place",
      name: "Sri Lanka",
    },
    temporalCoverage: "2024/..",
    variableMeasured: params.variableMeasured,
    ...(params.keywords ? { keywords: params.keywords } : {}),
    creator: {
      "@type": "Person",
      name: "Seyone Gunasingham",
      url: "https://seyone.dev",
    },
    publisher: {
      "@type": "Organization",
      name: "FoodRepo",
      url: "https://food.seyone.dev",
    },
  };
}
