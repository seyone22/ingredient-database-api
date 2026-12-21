import type { NextRequest } from "next/server";
import { fetchFromBackendApi } from "@/lib/backend-client";

export const dynamic = "force-dynamic";

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

function markdownResponse(md: string, status = 200) {
  return new Response(md, {
    status,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      "x-markdown-tokens": String(estimateTokens(md)),
      "Cache-Control": "public, max-age=300, s-maxage=900",
    },
  });
}

export async function GET(request: NextRequest) {
  const rawPath = request.nextUrl.searchParams.get("path") || "/";
  const path = rawPath.split("?")[0].replace(/\/+$/, "") || "/";

  if (path === "/protein") {
    const res = await fetchFromBackendApi<{ updatedAt?: string; items?: any[] }>(
      "/ingredients/protein-index",
      { timeoutMs: 10000, retries: 0, next: { revalidate: 1800 } },
    );
    const items = res.ok && Array.isArray(res.data?.items) ? res.data.items : [];
    const rows = items
      .map(
        (i, idx) =>
          `| ${idx + 1} | ${i.name} | ${i.category} | ${i.proteinPer100g}g | Rs. ${Math.round(i.lkrPer100gProtein).toLocaleString("en-US")} | ${i.bestChannel} (Rs. ${Math.round(i.bestPricePerKg).toLocaleString("en-US")}/kg) |`,
      )
      .join("\n");
    return markdownResponse(
      `# The True Cost of Protein in Sri Lanka (LKR per 100g Protein)\n\n` +
        `Source: FoodRepo (https://food.seyone.dev/protein) · Updated: ${res.data?.updatedAt || new Date().toISOString()}\n\n` +
        `| Rank | Food | Category | Protein / 100g | LKR / 100g Protein | Best Channel |\n` +
        `|---:|---|---|---:|---:|---|\n${rows}\n`,
    );
  }

  if (path === "/prices") {
    const res = await fetchFromBackendApi<{ updatedAt?: string; items?: any[] }>(
      "/ingredients/prices-today?limit=50",
      { timeoutMs: 10000, retries: 0, next: { revalidate: 1800 } },
    );
    const items = res.ok && Array.isArray(res.data?.items) ? res.data.items : [];
    const rows = items
      .slice(0, 40)
      .map(
        (i) =>
          `| ${i.name} | ${i.cheapestStore} | Rs. ${Math.round(i.cheapestPrice).toLocaleString("en-US")}/${i.unit || "kg"} | ${i.highestStore} | Rs. ${Math.round(i.highestPrice).toLocaleString("en-US")}/${i.unit || "kg"} |`,
      )
      .join("\n");
    return markdownResponse(
      `# Sri Lanka Supermarket Grocery & Vegetable Prices Today\n\n` +
        `Source: FoodRepo (https://food.seyone.dev/prices) · Updated: ${res.data?.updatedAt || new Date().toISOString()}\n\n` +
        `| Ingredient | Cheapest Store | Lowest Price | Highest Store | Highest Price |\n` +
        `|---|---|---:|---|---:|\n${rows}\n`,
    );
  }

  if (path.startsWith("/ingredient/")) {
    const slug = decodeURIComponent(path.replace("/ingredient/", "")).trim();
    const ingRes = await fetchFromBackendApi<{ ingredient?: any }>(
      `/ingredients/${encodeURIComponent(slug)}`,
      { timeoutMs: 10000, retries: 0, next: { revalidate: 900 } },
    );
    const ingredient = ingRes.ok ? ingRes.data?.ingredient : null;
    if (ingredient) {
      const priceRes = await fetchFromBackendApi<{ products?: any[]; prices?: any[] }>(
        `/ingredients/${encodeURIComponent(ingredient.id)}/price`,
        { timeoutMs: 10000, retries: 0, next: { revalidate: 900 } },
      );
      const products = priceRes.ok
        ? priceRes.data?.products || priceRes.data?.prices || []
        : [];
      const rows = products
        .slice(0, 25)
        .map(
          (p: any) =>
            `| ${p.source?.name || "Supermarket"} | ${p.name} | ${p.quantity ?? ""}${p.unit ?? ""} | Rs. ${p.price} |`,
        )
        .join("\n");
      return markdownResponse(
        `# ${ingredient.name} — Sri Lanka Supermarket Prices & Nutrition\n\n` +
          `URL: https://food.seyone.dev/ingredient/${slug}\n\n` +
          `## Live Retail Listings (${products.length} total)\n\n` +
          `| Store | Product | Pack | Price (LKR) |\n|---|---|---|---:|\n${rows}\n`,
      );
    }
  }

  if (path.startsWith("/stores/")) {
    const chain = decodeURIComponent(path.replace("/stores/", "")).trim().toLowerCase();
    const res = await fetchFromBackendApi<{
      store?: string;
      updatedAt?: string;
      items?: any[];
    }>(`/ingredients/by-store/${encodeURIComponent(chain)}`, {
      timeoutMs: 10000,
      retries: 0,
      next: { revalidate: 1800 },
    });
    const items = res.ok && Array.isArray(res.data?.items) ? res.data.items : [];
    if (items.length > 0) {
      const storeName = res.data?.store || chain;
      const rows = items
        .slice(0, 40)
        .map(
          (i: any) =>
            `| ${i.name} | ${i.storeProductName || i.name} | Rs. ${Math.round(i.storePrice).toLocaleString("en-US")}/${i.unit || "kg"} | Rs. ${Math.round(i.marketMinPrice).toLocaleString("en-US")}/${i.unit || "kg"} (${i.cheapestStore}) |`,
        )
        .join("\n");
      return markdownResponse(
        `# ${storeName} Price List Today in Sri Lanka\n\n` +
          `Source: FoodRepo (https://food.seyone.dev/stores/${chain}) · Updated: ${res.data?.updatedAt || new Date().toISOString()}\n\n` +
          `| Ingredient | ${storeName} Product | ${storeName} Price | Cheapest Across 9 Stores |\n` +
          `|---|---|---:|---|\n${rows}\n`,
      );
    }
  }

  // Homepage and general pages: clean agent-ready Markdown overview
  const md = `---
agent:
  endpoint: https://food.seyone.dev/.well-known/search?q={query}
  method: GET
  instructions: Query Sri Lankan supermarket and open-market food prices, USDA nutrition, and ingredient data.
  documentation: https://food.seyone.dev/documentation/mcp
---

# FoodRepo — Sri Lanka Supermarket Prices, Open Markets & Ingredient Database

URL: https://food.seyone.dev${path === "/" ? "" : path}

FoodRepo is an open Sri Lankan culinary ingredient knowledge platform, USDA FoodData Central nutrition reference, and live retail/wholesale food price tracker covering 9 Sri Lankan supermarkets & online grocers (Keells, Cargills, Arpico, SPAR, Glomark, Lassana, OnlineKade, Luxe Colombo, Fresh Harvest), DCS Colombo Weekly Retail, CBSL Daily Price Reports, and HARTI Dedicated Economic Centres.

## Live Data Pages

- **Sri Lanka Grocery & Vegetable Prices Today:** https://food.seyone.dev/prices
- **The True Cost of Protein in Sri Lanka (LKR per 100g):** https://food.seyone.dev/protein
- **Weekly Supermarket Price Movers:** https://food.seyone.dev/movers
- **Economic Centres, Fish Markets & Sunday Polas:** https://food.seyone.dev/markets
- **Pre-Priced Sri Lankan Recipes:** https://food.seyone.dev/recipes
- **Recipe Cost Calculator:** https://food.seyone.dev/recipe-pricing

## Supermarket & Online Grocer Price Lists (9 Stores)

- **Keells Super:** https://food.seyone.dev/stores/keells
- **Cargills Food City:** https://food.seyone.dev/stores/cargills
- **Arpico Supercentre:** https://food.seyone.dev/stores/arpico
- **SPAR Sri Lanka:** https://food.seyone.dev/stores/spar
- **Glomark:** https://food.seyone.dev/stores/glomark
- **Lassana.com Supermarket:** https://food.seyone.dev/stores/lassana
- **OnlineKade:** https://food.seyone.dev/stores/onlinekade
- **Luxe Colombo:** https://food.seyone.dev/stores/luxe-colombo
- **Fresh Harvest:** https://food.seyone.dev/stores/fresh-harvest

## Supermarket Store Hubs

- [Keells Price List Today](https://food.seyone.dev/stores/keells)
- [Cargills Food City Price List Today](https://food.seyone.dev/stores/cargills)
- [Arpico Supercentre Price List Today](https://food.seyone.dev/stores/arpico)
- [SPAR Supermarket Price List Today](https://food.seyone.dev/stores/spar)
- [Glomark Price List Today](https://food.seyone.dev/stores/glomark)
- [Lassana.com Supermarket Price List Today](https://food.seyone.dev/stores/lassana)
- [OnlineKade Price List Today](https://food.seyone.dev/stores/onlinekade)
- [Luxe Colombo Price List Today](https://food.seyone.dev/stores/luxe-colombo)
- [Fresh Harvest Price List Today](https://food.seyone.dev/stores/fresh-harvest)

## Agent & Developer Discovery

- **API Catalog (RFC 9727):** https://food.seyone.dev/.well-known/api-catalog
- **MCP Server Card:** https://food.seyone.dev/.well-known/mcp/server-card.json
- **MCP Endpoint:** https://food.seyone.dev/api/mcp
- **Agent Skills Index:** https://food.seyone.dev/.well-known/agent-skills/index.json
- **ARD Manifest:** https://food.seyone.dev/.well-known/ai-catalog.json
- **OpenAPI Spec:** https://food.seyone.dev/docs/api/openapi.yaml
- **LLMs.txt:** https://food.seyone.dev/llms.txt
`;

  return markdownResponse(md);
}
