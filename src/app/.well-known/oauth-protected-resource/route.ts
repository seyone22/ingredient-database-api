import { NextResponse } from "next/server";

const RAW_BASE =
  process.env.FOODREPO_API_URL || "https://foodapi.seyone.dev/api/v1";
const NESTJS_BASE = RAW_BASE.replace(/\/api\/v1\/?$/, "");
const PUBLIC_ORIGIN = "https://food.seyone.dev";

export const dynamic = "force-dynamic";

function rewriteInternalOrigins(value: unknown): unknown {
  if (typeof value === "string") {
    return value.replace(/https?:\/\/[^/\s"']*railway\.internal(?::\d+)?/gi, PUBLIC_ORIGIN);
  }
  if (Array.isArray(value)) return value.map(rewriteInternalOrigins);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = rewriteInternalOrigins(v);
    }
    return out;
  }
  return value;
}

export async function GET() {
  try {
    const res = await fetch(`${NESTJS_BASE}/.well-known/oauth-protected-resource`, {
      headers: { Accept: "application/json" },
    });
    const raw = res.ok ? await res.json().catch(() => ({})) : {};
    const cleaned = (rewriteInternalOrigins(raw) as Record<string, unknown>) || {};
    const payload = {
      ...cleaned,
      resource: PUBLIC_ORIGIN,
      authorization_servers: [PUBLIC_ORIGIN],
      bearer_methods_supported: ["header"],
      scopes_supported:
        Array.isArray(cleaned.scopes_supported) && cleaned.scopes_supported.length > 0
          ? cleaned.scopes_supported
          : ["mcp:read", "ingredients:read", "prices:read"],
      resource_documentation: `${PUBLIC_ORIGIN}/documentation/mcp`,
    };
    return NextResponse.json(payload, {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Authorization, Content-Type",
        "Content-Type": "application/json",
      },
    });
  } catch {
    return NextResponse.json(
      {
        resource: PUBLIC_ORIGIN,
        authorization_servers: [PUBLIC_ORIGIN],
        bearer_methods_supported: ["header"],
        scopes_supported: ["mcp:read", "ingredients:read", "prices:read"],
        resource_documentation: `${PUBLIC_ORIGIN}/documentation/mcp`,
      },
      {
        status: 200,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Content-Type": "application/json",
        },
      },
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
    },
  });
}
