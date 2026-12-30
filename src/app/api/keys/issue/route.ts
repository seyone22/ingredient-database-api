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

  const forwardedFor = request.headers.get("x-forwarded-for");
  const res = await fetchFromBackendApi<Record<string, unknown>>(
    "/keys/issue",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(forwardedFor ? { "x-forwarded-for": forwardedFor } : {}),
      },
      body: JSON.stringify(body),
      timeoutMs: 12000,
      retries: 0,
      cache: "no-store",
    },
  );

  return NextResponse.json(res.data || { error: "Failed to issue API key" }, {
    status: res.ok ? 201 : res.status || 400,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
