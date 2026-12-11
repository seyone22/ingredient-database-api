export type UnitFamily = "100g" | "100ml" | "unit";

export interface UnitPriceData {
  pricePer100: number;
  displayUnit: string;
  unitFamily: UnitFamily;
  normalizedQty: number;
  isEstimated?: boolean;
  rawUnitPrice?: number;
  estimatedPieceWeightG?: number;
}

export interface PricingInsights<T = any> {
  bestValue: T & UnitPriceData;
  cheapestAbsolute: T & UnitPriceData;
  highestValue: T & UnitPriceData;
  avgPrice: number;
  hasBulkSaving: boolean;
  avgPricePerUnit: number;
  savingsVsAvg: number;
  priceSpreadRatio: string;
  recommendationText: string;
  dominantUnit: UnitFamily;
  inlierCount: number;
  excludedOtherUnitCount: number;
  outlierCount: number;
  outlierIds: Set<string>;
}

/**
 * Decodes single- or double-URL-encoded sequences (e.g. %2528250g%2529 -> (250g))
 * and collapses excessive whitespace for clean display and regex parsing.
 */
export function sanitizeDisplayName(rawName: string): string {
  let cleaned = String(rawName || "");
  for (let i = 0; i < 3; i++) {
    if (!/%[0-9a-fA-F]{2}/.test(cleaned)) break;
    try {
      const decoded = decodeURIComponent(cleaned);
      if (decoded === cleaned) break;
      cleaned = decoded;
    } catch {
      const partial = cleaned
        .replace(/%25/g, "%")
        .replace(/%28/gi, "(")
        .replace(/%29/gi, ")")
        .replace(/%20/gi, " ");
      if (partial === cleaned) break;
      cleaned = partial;
    }
  }
  return cleaned.replace(/\s+/g, " ").trim();
}

export function getUnitPriceData(
  product: any,
  averageUnitWeightG?: number | null,
): UnitPriceData {
  const cleanName = sanitizeDisplayName(product?.name || "").toLowerCase();

  let qty = Number(product?.quantity) || 0;
  let unit = String(product?.unit || "")
    .toLowerCase()
    .trim();

  if (!qty || !unit) {
    const forwardMulti = cleanName.match(
      /(?<![\d.])(\d+)\s*[xX*]\s*(\d+(?:\.\d+)?)\s*(g|kg|ml|l)\b/i,
    );
    const reverseMulti = cleanName.match(
      /(?<![\d.])(\d+(?:\.\d+)?)\s*(g|kg|ml|l)\s*[xX*]\s*(\d+)(?:\s*(?:'s|s|pcs?|pkts?|bags?|sachets?))?\b/i,
    );
    const simpleMatch = cleanName.match(
      /(?<![\d.])(\d+(?:\.\d+)?)\s*(g|kg|ml|l)\b/i,
    );

    if (forwardMulti) {
      qty = parseFloat(forwardMulti[1]) * parseFloat(forwardMulti[2]);
      unit = forwardMulti[3].toLowerCase();
    } else if (reverseMulti) {
      qty = parseFloat(reverseMulti[1]) * parseFloat(reverseMulti[3]);
      unit = reverseMulti[2].toLowerCase();
    } else if (simpleMatch) {
      qty = parseFloat(simpleMatch[1]);
      unit = simpleMatch[2].toLowerCase();
    } else {
      qty = qty || 1;
      unit = unit || "unit";
    }
  }

  let baseQty = qty || 1;
  let baseUnit = unit;

  if (["kg", "kgs", "kilogram", "kilograms"].includes(unit)) {
    baseQty = qty * 1000;
    baseUnit = "g";
  } else if (["g", "gm", "gms", "gram", "grams"].includes(unit)) {
    baseUnit = "g";
  } else if (
    ["l", "lt", "ltr", "ltrs", "liter", "liters", "litre", "litres"].includes(
      unit,
    )
  ) {
    baseQty = qty * 1000;
    baseUnit = "ml";
  } else if (["ml", "milliliter", "millilitre"].includes(unit)) {
    baseUnit = "ml";
  }

  const price = Number(product?.price) || 0;
  const isMassOrVol = baseUnit === "g" || baseUnit === "ml";
  const isPieceUnit = ["unit", "each", "pc", "pcs", "no", "ea"].includes(
    baseUnit,
  );

  // When a piece-sold product belongs to an ingredient with a known culinary piece weight
  // (e.g. Papaya = 1200g, Coconut = 600g, Egg = 55g), convert to an estimated per-100g price
  // so shoppers can compare it apples-to-apples against weighed SKUs.
  // Ambiguous piece SKUs (where averageUnitWeightG is null, e.g. meat/fish) stay in "unit"
  // and are quarantined from 100g medians.
  if (
    !isMassOrVol &&
    isPieceUnit &&
    typeof averageUnitWeightG === "number" &&
    averageUnitWeightG > 0
  ) {
    const estimatedTotalGrams = baseQty * averageUnitWeightG;
    return {
      pricePer100: (price / estimatedTotalGrams) * 100,
      displayUnit: "100g",
      unitFamily: "100g",
      normalizedQty: estimatedTotalGrams,
      isEstimated: true,
      rawUnitPrice: price / baseQty,
      estimatedPieceWeightG: averageUnitWeightG,
    };
  }

  const pricePer100 = isMassOrVol ? (price / baseQty) * 100 : price / baseQty;
  const unitFamily: UnitFamily =
    baseUnit === "g" ? "100g" : baseUnit === "ml" ? "100ml" : "unit";
  const displayUnit = isMassOrVol
    ? `100${baseUnit}`
    : baseUnit === "unit"
      ? "unit"
      : baseUnit;

  return {
    pricePer100,
    displayUnit,
    unitFamily,
    normalizedQty: baseQty,
    isEstimated: false,
  };
}

function percentile(sortedAsc: number[], p: number): number {
  if (sortedAsc.length === 0) return 0;
  if (sortedAsc.length === 1) return sortedAsc[0];
  const idx = (sortedAsc.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sortedAsc[lo];
  return sortedAsc[lo] + (sortedAsc[hi] - sortedAsc[lo]) * (idx - lo);
}

const UNIT_PRIORITY: Record<UnitFamily, number> = {
  "100g": 3,
  "100ml": 2,
  unit: 1,
};

export function computePricingInsights<
  T extends {
    id: string;
    name: string;
    price: number;
    source?: { name?: string };
  },
>(
  products: T[],
  averageUnitWeightG?: number | null,
): PricingInsights<T> | null {
  if (!products.length) return null;

  const processed = products.map((p) => ({
    ...p,
    ...getUnitPriceData(p, averageUnitWeightG),
  }));

  const valid = processed.filter(
    (p) => Number.isFinite(p.pricePer100) && p.pricePer100 > 0,
  );
  if (!valid.length) return null;

  // Group by unit family so 100g, 100ml, and per-unit items are never mixed
  const buckets: Record<UnitFamily, Array<T & UnitPriceData>> = {
    "100g": [],
    "100ml": [],
    unit: [],
  };
  for (const item of valid) {
    buckets[item.unitFamily].push(item);
  }

  const dominantUnit = (Object.keys(buckets) as UnitFamily[]).sort((a, b) => {
    const diff = buckets[b].length - buckets[a].length;
    if (diff !== 0) return diff;
    return UNIT_PRIORITY[b] - UNIT_PRIORITY[a];
  })[0];

  const dominantItems = buckets[dominantUnit];
  const excludedOtherUnitCount = valid.length - dominantItems.length;

  // Apply Tukey outer-fence outlier detection (3x IQR) + extreme low-side ratio guard
  const sortedPrices = dominantItems
    .map((p) => p.pricePer100)
    .sort((a, b) => a - b);
  const medianRaw = percentile(sortedPrices, 0.5);

  const outlierIds = new Set<string>();
  let inliers = dominantItems;

  if (dominantItems.length >= 8) {
    const q1 = percentile(sortedPrices, 0.25);
    const q3 = percentile(sortedPrices, 0.75);
    const iqr = q3 - q1;

    // Catch both extreme upper outliers (e.g. 2g*20s parsed as 2g)
    // and extreme lower outliers (e.g. %2528250g parsed as 2,528,250g)
    const upperFence = iqr > 0 ? q3 + 3 * iqr : medianRaw * 5;
    const lowRatioFloor = medianRaw >= 50 ? medianRaw / 20 : 0;
    const lowerFence = Math.max(lowRatioFloor, q1 - 3 * iqr);

    const filtered = dominantItems.filter((p) => {
      const isOutlier =
        p.pricePer100 < lowerFence || p.pricePer100 > upperFence;
      if (isOutlier) outlierIds.add(p.id);
      return !isOutlier;
    });

    if (filtered.length > 0) {
      inliers = filtered;
    } else {
      outlierIds.clear();
    }
  }

  const sortedByUnit = [...inliers].sort(
    (a, b) => a.pricePer100 - b.pricePer100,
  );
  const bestValue = sortedByUnit[0];
  const highestValue = sortedByUnit[sortedByUnit.length - 1];
  const cheapestAbsolute = [...inliers].sort((a, b) => a.price - b.price)[0];

  const avgPrice =
    inliers.reduce((acc, curr) => acc + curr.price, 0) / inliers.length;

  // Use median for Market Average so luxury SKUs (e.g. Silver Tips) do not distort the benchmark
  const avgPricePerUnit = percentile(
    sortedByUnit.map((p) => p.pricePer100),
    0.5,
  );

  const savingsVsAvg =
    avgPricePerUnit > 0
      ? Math.max(
          0,
          Math.min(
            99,
            Math.round(
              ((avgPricePerUnit - bestValue.pricePer100) / avgPricePerUnit) *
                100,
            ),
          ),
        )
      : 0;

  const priceSpreadRatio =
    bestValue.pricePer100 > 0
      ? (highestValue.pricePer100 / bestValue.pricePer100).toFixed(1)
      : "1.0";

  const cleanBestName = sanitizeDisplayName(bestValue.name);
  const shortBestName =
    cleanBestName.length > 24
      ? `${cleanBestName.slice(0, 24)}...`
      : cleanBestName;

  let recommendationText = "";
  if (savingsVsAvg > 10) {
    recommendationText = `Buy ${shortBestName} at ${bestValue.source?.name || "store"} to save ${savingsVsAvg}% vs median unit price.`;
  } else if (parseFloat(priceSpreadRatio) > 1.5) {
    recommendationText = `Wide ${priceSpreadRatio}x unit price variation across stores. Best deal starts at LKR ${bestValue.pricePer100.toFixed(2)}/${dominantUnit}.`;
  } else if (bestValue.id !== cheapestAbsolute.id) {
    recommendationText = `Larger sizes at ${bestValue.source?.name || "market"} provide significantly lower per-unit costs.`;
  } else {
    recommendationText = `Prices are consistent. ${shortBestName} at LKR ${bestValue.price} is the top deal.`;
  }

  return {
    bestValue,
    cheapestAbsolute,
    highestValue,
    avgPrice,
    hasBulkSaving: bestValue.id !== cheapestAbsolute.id,
    avgPricePerUnit,
    savingsVsAvg,
    priceSpreadRatio,
    recommendationText,
    dominantUnit,
    inlierCount: inliers.length,
    excludedOtherUnitCount,
    outlierCount: outlierIds.size,
    outlierIds,
  };
}
