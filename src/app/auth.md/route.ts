export const dynamic = "force-static";

const AUTH_MD = `# FoodRepo Agent Authentication & Registration

FoodRepo (\`https://food.seyone.dev\`) provides open read access to its web pages, Markdown views (\`Accept: text/markdown\`), and public datasets, plus OAuth 2.0 dynamic client registration for authenticated MCP (\`https://food.seyone.dev/api/mcp\`) sessions.

## Discovery Endpoints

- **OAuth Protected Resource Metadata (RFC 9728):** \`https://food.seyone.dev/.well-known/oauth-protected-resource\`
- **OAuth Authorization Server Metadata (RFC 8414):** \`https://food.seyone.dev/.well-known/oauth-authorization-server\`
- **OpenID Connect Discovery:** \`https://food.seyone.dev/.well-known/openid-configuration\`
- **Dynamic Client Registration:** \`POST https://food.seyone.dev/api/oauth/register\`
- **Token Endpoint:** \`POST https://food.seyone.dev/api/oauth/token\`

## Supported Credentials & Scopes

- **Identity Types:** OAuth 2.0 Dynamic Client (\`oauth2_dynamic_client\`)
- **Credential Types:** Bearer JWT (\`Authorization: Bearer <token>\`)
- **Scopes:** \`mcp:read\`, \`ingredients:read\`, \`prices:read\`

## Documentation

Full MCP integration guide: https://food.seyone.dev/documentation/mcp
`;

export function GET() {
  return new Response(AUTH_MD, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
