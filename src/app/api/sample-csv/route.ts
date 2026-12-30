import { fetchFromBackendApi } from "@/lib/backend-client";
import type { PriceTodayItem } from "@/app/prices/PricesTableClient";

export const dynamic = "force-dynamic";

interface PricesTodayResponse {
  updatedAt?: string;
  items?: PriceTodayItem[];
}

function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET() {
  const res = await fetchFromBackendApi<PricesTodayResponse>(
    "/ingredients/prices-today?limit=50",
    { timeoutMs: 12000, retries: 1, next: { revalidate: 1800 } },
  );

  const items = res.ok && Array.isArray(res.data?.items) ? res.data.items : [];
  const updatedIso = res.data?.updatedAt
    ? new Date(res.data.updatedAt).toISOString()
    : new Date().toISOString();
  const dateStamp = updatedIso.slice(0, 10);

  const header = [
    "date",
    "ingredient",
    "unit",
    "stores_tracked",
    "sku_count",
    "cheapest_store",
    "cheapest_price_lkr",
    "cheapest_product",
    "highest_store",
    "highest_price_lkr",
    "spread_pct",
    "change_7d_pct",
    "change_30d_pct",
    "source_url",
  ];

  const rows = items.map((item) => [
    dateStamp,
    item.name,
    item.priceUnit || "kg",
    item.storeCount,
    item.productCount,
    item.cheapestStore,
    Math.round(item.cheapestPrice),
    item.cheapestProduct,
    item.highestStore,
    Math.round(item.highestPrice),
    Number.isFinite(item.spreadPct) ? item.spreadPct.toFixed(1) : "",
    typeof item.change7dPct === "number" && Number.isFinite(item.change7dPct)
      ? item.change7dPct.toFixed(1)
      : "",
    typeof item.change30dPct === "number" && Number.isFinite(item.change30dPct)
      ? item.change30dPct.toFixed(1)
      : "",
    `https://food.seyone.dev/ingredient/${item.slug}`,
  ]);

  // UTF-8 BOM so Excel opens cleanly without mojibake
  const csv =
    "\uFEFF" +
    [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n") +
    "\r\n";

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="foodrepo-sri-lanka-sample-${dateStamp}.csv"`,
      "Cache-Control": "public, max-age=300, s-maxage=1800",
    },
  });
}
