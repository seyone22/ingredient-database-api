export const dynamic = "force-static";

const API_CATALOG = {
  linkset: [
    {
      anchor: "https://food.seyone.dev/api",
      "service-desc": [
        {
          href: "https://food.seyone.dev/docs/api/openapi.yaml",
          type: "application/yaml",
        },
      ],
      "service-doc": [
        {
          href: "https://food.seyone.dev/documentation",
          type: "text/html",
        },
      ],
      status: [
        {
          href: "https://food.seyone.dev/api/meta",
          type: "application/json",
        },
      ],
    },
    {
      anchor: "https://food.seyone.dev/api/mcp",
      "service-desc": [
        {
          href: "https://food.seyone.dev/.well-known/mcp/server-card.json",
          type: "application/json",
        },
      ],
      "service-doc": [
        {
          href: "https://food.seyone.dev/documentation/mcp",
          type: "text/html",
        },
      ],
    },
  ],
};

export function GET() {
  return new Response(JSON.stringify(API_CATALOG, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/linkset+json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
