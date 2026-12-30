import { NextRequest, NextResponse } from "next/server";

const NESTJS_API_BASE =
  process.env.FOODREPO_API_URL || "https://foodapi.seyone.dev/api/v1";

export const dynamic = "force-dynamic";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Authorization, X-API-Key, Content-Type, Mcp-Method, Mcp-Name, Mcp-Session-Id",
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

export async function GET(req: NextRequest) {
  try {
    const res = await fetch(`${NESTJS_API_BASE}/mcp`, {
      headers: {
        Accept: "application/json",
        ...(req.headers.get("authorization")
          ? { Authorization: req.headers.get("authorization")! }
          : {}),
      },
    });
    const data = await res.json();
    return NextResponse.json(data, {
      status: res.status,
      headers: CORS_HEADERS,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to reach FoodRepo MCP server" },
      { status: 502, headers: CORS_HEADERS },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    const auth = req.headers.get("authorization");
    if (auth) headers["authorization"] = auth;
    const apiKey = req.headers.get("x-api-key");
    if (apiKey) headers["x-api-key"] = apiKey;

    const res = await fetch(`${NESTJS_API_BASE}/mcp`, {
      method: "POST",
      headers,
      body,
    });

    const passthroughHeaders: Record<string, string> = {
      ...CORS_HEADERS,
      "X-Caching-Policy": "allowed",
    };
    for (const h of [
      "www-authenticate",
      "x-ratelimit-limit",
      "x-ratelimit-remaining",
      "x-ratelimit-reset",
    ]) {
      const val = res.headers.get(h);
      if (val) passthroughHeaders[h] = val;
    }

    if (res.status === 204) {
      return new NextResponse(null, {
        status: 204,
        headers: passthroughHeaders,
      });
    }

    const data = await res.json();
    return NextResponse.json(data, {
      status: res.status,
      headers: passthroughHeaders,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        error: { code: -32603, message: err.message || "Internal RPC gateway error" },
        id: null,
      },
      { status: 502, headers: CORS_HEADERS },
    );
  }
}
