import type { NextRequest } from "next/server";
import { fetchFromBackendApi } from "@/lib/backend-client";
import { slugifyIngredient } from "@/lib/ingredient-seo";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") || "").trim();

  if (!q) {
    const md = `# Search results for: (popular Sri Lanka food prices)\n\n` +
      `Query FoodRepo by passing \`?q=<ingredient>\` (for example: \`?q=masoor+dal\`, \`?q=egg\`, \`?q=chicken\`, \`?q=lime\`).\n\n` +
      `- [Sri Lanka Grocery Prices Today](https://food.seyone.dev/prices)\n` +
      `- [The True Cost of Protein in Sri Lanka](https://food.seyone.dev/protein)\n` +
      `- [Sri Lanka Economic Centres & Open Markets](https://food.seyone.dev/markets)\n` +
      `- [Weekly Supermarket Price Movers](https://food.seyone.dev/movers)\n`;
    return new Response(md, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Accept-Query": "q",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=300",
      },
    });
  }

  const res = await fetchFromBackendApi<{ results?: any[] }>(
    `/ingredients?query=${encodeURIComponent(q)}&limit=10`,
    { timeoutMs: 10000, retries: 0, cache: "no-store" },
  );
  const results = res.ok && Array.isArray(res.data?.results) ? res.data.results : [];

  const lines =
    results.length > 0
      ? results
          .map((item: any) => {
            const name = String(item?.name || "Ingredient");
            const slug = slugifyIngredient(name) || String(item?.id || "");
            return `- [${name}](https://food.seyone.dev/ingredient/${slug}) — Live Sri Lanka supermarket & open-market prices + USDA nutrition`;
          })
          .join("\n")
      : `No canonical ingredients matched "${q}". Try searching [Sri Lanka Prices Today](https://food.seyone.dev/prices) or [Economic Centres](https://food.seyone.dev/markets).`;

  const md = `# Search results for: ${q}\n\n${lines}\n`;
  return new Response(md, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Accept-Query": "q",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=120",
    },
  });
}
