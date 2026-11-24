import { type NextRequest, NextResponse } from "next/server";
import { FOODREPO_API_BASE, getForwardedAdminHeaders } from "@/lib/api-config";

export async function POST(req: NextRequest) {
  try {
    const res = await fetch(`${FOODREPO_API_BASE}/admin/scraper/run`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        ...getForwardedAdminHeaders(req),
      },
    });
    const data = await res.json();
    return NextResponse.json(data, {
      status: res.status,
      headers: { "X-Powered-By": "foodrepo-api (NestJS)" },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to trigger ingest" },
      { status: 500 },
    );
  }
}
