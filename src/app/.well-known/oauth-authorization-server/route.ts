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
    const res = await fetch(`${NESTJS_BASE}/.well-known/oauth-authorization-server`, {
      headers: { Accept: "application/json" },
    });
    const raw = res.ok ? await res.json().catch(() => ({})) : {};
    const cleaned = (rewriteInternalOrigins(raw) as Record<string, unknown>) || {};
    const grantTypes = Array.isArray(cleaned.grant_types_supported)
      ? Array.from(new Set([...(cleaned.grant_types_supported as string[]), "authorization_code", "refresh_token"]))
      : ["authorization_code", "refresh_token"];
    const payload = {
      ...cleaned,
      issuer: PUBLIC_ORIGIN,
      authorization_endpoint: `${PUBLIC_ORIGIN}/api/oauth/authorize`,
      token_endpoint: `${PUBLIC_ORIGIN}/api/oauth/token`,
      registration_endpoint: `${PUBLIC_ORIGIN}/api/oauth/register`,
      revocation_endpoint: `${PUBLIC_ORIGIN}/api/oauth/token`,
      grant_types_supported: grantTypes,
      protected_resources: [PUBLIC_ORIGIN],
      agent_auth: {
        register_uri: `${PUBLIC_ORIGIN}/api/oauth/register`,
        documentation_uri: `${PUBLIC_ORIGIN}/auth.md`,
        supported_identity_types: ["oauth2_dynamic_client"],
        supported_credential_types: ["bearer_jwt"],
      },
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
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 502 });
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
