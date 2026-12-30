export const dynamic = "force-static";

const MCP_SERVER_CARD = {
  $schema:
    "https://static.modelcontextprotocol.io/schemas/server-card/v1.json",
  serverInfo: {
    name: "foodrepo",
    title: "FoodRepo — Sri Lanka Supermarket & Open-Market Food Intelligence",
    version: "1.0.0",
    description:
      "Query canonical culinary ingredients, USDA FoodData Central nutrition profiles, live Sri Lankan supermarket & online grocery prices (Keells, Cargills, Arpico, SPAR, Glomark, Lassana, OnlineKade, Luxe Colombo, Fresh Harvest), and official DCS/CBSL/HARTI economic centre prices.",
    websiteUrl: "https://food.seyone.dev",
  },
  transport: {
    type: "streamable-http",
    endpoint: "https://food.seyone.dev/api/mcp",
  },
  authentication: {
    type: "oauth2",
    metadataUrl:
      "https://food.seyone.dev/.well-known/oauth-protected-resource",
  },
  capabilities: {
    tools: {
      listChanged: false,
    },
    resources: {
      subscribe: false,
      listChanged: false,
    },
    prompts: {
      listChanged: false,
    },
  },
  tools: [
    {
      name: "search_ingredients",
      description:
        "Search canonical culinary ingredients by English, Sinhala, or Singlish name.",
    },
    {
      name: "get_ingredient_details",
      description:
        "Retrieve botanical taxonomy, aliases, flavor profiles, and USDA FoodData Central nutrition facts for an ingredient.",
    },
    {
      name: "get_ingredient_prices",
      description:
        "Fetch live retail SKU prices, pack sizes, and store availability across Sri Lankan supermarkets.",
    },
    {
      name: "match_ingredient",
      description:
        "Match free-text recipe ingredient strings to canonical FoodRepo ingredients.",
    },
    {
      name: "list_markets",
      description:
        "List Sri Lankan Dedicated Economic Centres (DECs), fish markets, and Sunday polas.",
    },
    {
      name: "get_market_prices",
      description:
        "Fetch latest wholesale and open-market retail price bulletins for a Sri Lankan market.",
    },
    {
      name: "get_ingredient_market_prices",
      description:
        "Fetch Sri Lankan wholesale, DCS open-market retail, and historical multi-year time series for an ingredient.",
    },
    {
      name: "convert_units",
      description:
        "Convert kitchen units (mass, volume, discrete counts) using FoodRepo ingredient density and piece weights.",
    },
    {
      name: "analyze_recipe",
      description:
        "Analyze a recipe URL, text, or ingredient list to compute per-serving USDA nutrition (%DV), 25+ diet/allergen tags, and live 9-chain Sri Lankan retail pricing in one call.",
    },
    {
      name: "lookup_barcode",
      description:
        "Look up a packaged food product by EAN-8, UPC-A, EAN-13, or GTIN-14 barcode across FoodRepo's 9-chain Sri Lankan retail database with an isolated Open Food Facts (ODbL-1.0) global fallback.",
    },
  ],
};

export function GET() {
  return new Response(JSON.stringify(MCP_SERVER_CARD, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
