import { type NextRequest, NextResponse } from "next/server";
import { fetchFromBackendApi } from "@/lib/backend-client";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const params = new URLSearchParams();
  for (const key of ["ingredient", "amount", "from", "to"]) {
    const val = sp.get(key);
    if (val !== null) params.set(key, val);
  }

  const res = await fetchFromBackendApi<Record<string, unknown>>(
    `/ingredients/convert?${params.toString()}`,
    { timeoutMs: 10000, retries: 1, cache: "no-store" },
  );

  if (!res.ok) {
    return NextResponse.json(
      res.data || { error: "Unit conversion failed" },
      { status: res.status || 400 },
    );
  }

  return NextResponse.json(res.data, {
    status: 200,
    headers: {
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
      "X-Caching-Policy": "allowed",
    },
  });
}
