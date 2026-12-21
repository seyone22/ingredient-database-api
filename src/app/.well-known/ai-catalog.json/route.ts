export const dynamic = "force-static";

const AI_CATALOG = {
  specVersion: "0.1.0",
  host: {
    name: "FoodRepo",
    url: "https://food.seyone.dev",
    description:
      "Open Sri Lankan culinary ingredient database, USDA FoodData Central nutrition reference, and live retail/wholesale food price tracker.",
  },
  entries: [
    {
      identifier: "urn:air:food.seyone.dev:mcp:server",
      displayName: "FoodRepo MCP Server",
      description:
        "Streamable HTTP Model Context Protocol server exposing canonical ingredient search, USDA nutrition, live Sri Lankan supermarket prices, and DCS/HARTI open-market bulletins.",
      type: "application/json",
      url: "https://food.seyone.dev/.well-known/mcp/server-card.json",
      representativeQueries: [
        "What is the price of masoor dal in Sri Lanka today?",
        "Compare Keells and Cargills supermarket prices for chicken",
        "Get Dambulla economic centre wholesale vegetable prices",
        "Find USDA nutrition facts and Sri Lankan prices for eggs",
      ],
    },
    {
      identifier: "urn:air:food.seyone.dev:api:openapi",
      displayName: "FoodRepo REST API (OpenAPI 3.0)",
      description:
        "OpenAPI specification for querying Sri Lankan supermarket SKUs, canonical ingredients, recipe costing, and market price histories.",
      type: "application/yaml",
      url: "https://food.seyone.dev/docs/api/openapi.yaml",
      representativeQueries: [
        "FoodRepo REST API documentation and endpoints",
        "Calculate Sri Lankan supermarket recipe cost via API",
        "Query Sri Lanka grocery prices programmatically",
      ],
    },
    {
      identifier: "urn:air:food.seyone.dev:dataset:protein-index",
      displayName: "Sri Lanka Cost of Protein League Table",
      description:
        "Live ranking of everyday Sri Lankan whole-food protein sources by LKR per 100g of protein combining USDA FoodData Central with DCS Colombo retail and supermarket medians.",
      type: "text/html",
      url: "https://food.seyone.dev/protein",
      representativeQueries: [
        "What is the cheapest source of protein in Sri Lanka?",
        "Cost of 100g of protein in LKR for eggs, chicken, dhal, and milk powder",
        "Supermarket vs open market protein prices in Sri Lanka",
      ],
    },
    {
      identifier: "urn:air:food.seyone.dev:dataset:prices-today",
      displayName: "Sri Lanka Supermarket Prices Today",
      description:
        "Normalized daily LKR/kg and LKR/L price comparison across 9 Sri Lankan supermarkets & online grocers: Keells, Cargills, Arpico, SPAR, Glomark, Lassana, OnlineKade, Luxe Colombo, and Fresh Harvest.",
      type: "text/html",
      url: "https://food.seyone.dev/prices",
      representativeQueries: [
        "Cargills Food City price list today in Sri Lanka",
        "Keells vs Cargills vs Lassana vs OnlineKade grocery prices today",
        "Luxe Colombo and Fresh Harvest specialty meat and cheese prices Sri Lanka",
        "Sri Lanka grocery and vegetable prices today",
      ],
    },
  ],
};

export function GET() {
  return new Response(JSON.stringify(AI_CATALOG, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
