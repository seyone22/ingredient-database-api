import { type NextRequest, NextResponse } from "next/server";
import { fetchFromBackendApi } from "@/lib/backend-client";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const forwardHeaders: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const auth = request.headers.get("authorization");
  const apiKey = request.headers.get("x-api-key");
  if (auth) forwardHeaders.Authorization = auth;
  if (apiKey) forwardHeaders["x-api-key"] = apiKey;

  const res = await fetchFromBackendApi<Record<string, unknown>>(
    "/recipes/analyze",
    {
      method: "POST",
      headers: forwardHeaders,
      body: JSON.stringify(body),
      timeoutMs: 30000,
      retries: 0,
      cache: "no-store",
    },
  );

  return NextResponse.json(res.data || { error: "Recipe analysis failed" }, {
    status: res.ok ? 200 : res.status || 500,
    headers: {
      "X-Caching-Policy": "allowed",
    },
  });
}
