import { type NextRequest, NextResponse } from "next/server";
import { fetchFromBackendApi } from "@/lib/backend-client";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ ean: string }> },
) {
  const { ean } = await params;
  const clean = encodeURIComponent(ean.trim());

  const res = await fetchFromBackendApi<Record<string, unknown>>(
    `/products/barcode/${clean}`,
    { timeoutMs: 10000, retries: 1, cache: "no-store" },
  );

  if (!res.ok) {
    return NextResponse.json(
      res.data || { error: "Barcode lookup failed" },
      { status: res.status || 404 },
    );
  }

  return NextResponse.json(res.data, {
    status: 200,
    headers: {
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
      "X-Caching-Policy": "allowed",
    },
  });
}
