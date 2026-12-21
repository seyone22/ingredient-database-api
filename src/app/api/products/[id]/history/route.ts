import { NextRequest, NextResponse } from "next/server";
import { getInternalBackendHeaders } from "@/lib/backend-client";

const NESTJS_API_BASE =
  process.env.FOODREPO_API_URL || "https://foodapi.seyone.dev/api/v1";

export async function GET(req: NextRequest, { params }: { params: any }) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 },
      );
    }

    const backendRes = await fetch(`${NESTJS_API_BASE}/products/${id}/history`, {
      headers: getInternalBackendHeaders(),
      next: { revalidate: 1800 },
    });

    const data = await backendRes.json();

    const responseHeaders: Record<string, string> = {
      "X-Powered-By": "foodrepo-api (NestJS)",
    };
    if (backendRes.ok) {
      responseHeaders["Cache-Control"] =
        "public, max-age=600, s-maxage=1800, stale-while-revalidate=3600";
    }

    return NextResponse.json(data, {
      status: backendRes.status,
      headers: responseHeaders,
    });
  } catch (err: any) {
    console.error("Error fetching price history:", err);
    return NextResponse.json(
      { error: "Server error", details: err.message || String(err) },
      { status: 500 },
    );
  }
}
