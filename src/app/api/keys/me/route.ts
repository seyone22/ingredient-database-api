import { type NextRequest, NextResponse } from "next/server";
import { fetchFromBackendApi } from "@/lib/backend-client";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const headers: Record<string, string> = {};
  const auth = request.headers.get("authorization");
  const apiKey = request.headers.get("x-api-key");
  if (auth) headers.Authorization = auth;
  if (apiKey) headers["x-api-key"] = apiKey;

  const res = await fetchFromBackendApi<Record<string, unknown>>("/keys/me", {
    headers,
    timeoutMs: 10000,
    retries: 0,
    cache: "no-store",
  });

  return NextResponse.json(res.data || { error: "Unauthorized" }, {
    status: res.ok ? 200 : res.status || 401,
    headers: {
      "Cache-Control": "no-store",
      "X-Caching-Policy": "allowed",
    },
  });
}
