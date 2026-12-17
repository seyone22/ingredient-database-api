export const dynamic = "force-static";

const POPPY_MANIFEST = {
  protocol_version: "1.0",
  organization: {
    name: "FoodRepo",
    domain: "food.seyone.dev",
    description:
      "Open Sri Lankan culinary ingredient database, USDA FoodData Central nutrition reference, and live retail/wholesale food price tracker.",
  },
  agent: {
    protocols: [
      {
        type: "mcp",
        endpoint: "https://food.seyone.dev/api/mcp",
        description:
          "Streamable HTTP MCP server for querying Sri Lankan supermarket prices, DCS/HARTI open markets, and USDA nutrition.",
      },
    ],
  },
  apis: [
    {
      name: "FoodRepo REST API",
      spec_url: "https://food.seyone.dev/docs/api/openapi.yaml",
      docs_url: "https://food.seyone.dev/documentation",
    },
  ],
  web: {
    url: "https://food.seyone.dev",
    search_endpoint: "https://food.seyone.dev/.well-known/search?q={query}",
  },
};

export function GET() {
  return new Response(JSON.stringify(POPPY_MANIFEST, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
