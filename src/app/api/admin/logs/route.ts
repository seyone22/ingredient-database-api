import { type NextRequest, NextResponse } from "next/server";
import { FOODREPO_API_BASE, getForwardedAdminHeaders } from "@/lib/api-config";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const res = await fetch(
      `${FOODREPO_API_BASE}/admin/logs?${searchParams.toString()}`,
      {
        headers: {
          Accept: "application/json",
          ...getForwardedAdminHeaders(req),
        },
      },
    );
    const data = await res.json();
    return NextResponse.json(data, {
      status: res.status,
      headers: { "X-Powered-By": "foodrepo-api (NestJS)" },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch logs" },
      { status: 500 },
    );
  }
}
