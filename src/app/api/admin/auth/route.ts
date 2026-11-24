import { type NextRequest, NextResponse } from "next/server";
import { FOODREPO_API_BASE, getForwardedAdminHeaders } from "@/lib/api-config";

export async function GET(req: NextRequest) {
  const adminHeaders = getForwardedAdminHeaders(req);

  if (!adminHeaders.Authorization && !adminHeaders["x-admin-api-key"]) {
    return NextResponse.json(
      { authenticated: false, error: "Missing admin credentials." },
      { status: 401 },
    );
  }

  try {
    const backendRes = await fetch(`${FOODREPO_API_BASE}/admin/logs?limit=1`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        ...adminHeaders,
      },
      cache: "no-store",
    });

    if (backendRes.ok) {
      return NextResponse.json({ authenticated: true }, { status: 200 });
    }

    const data = await backendRes.json().catch(() => ({}));
    return NextResponse.json(
      {
        authenticated: false,
        error:
          data?.detail ||
          data?.message ||
          data?.error ||
          "Invalid admin credentials.",
      },
      { status: backendRes.status },
    );
  } catch (err: any) {
    return NextResponse.json(
      {
        authenticated: false,
        error:
          err?.message ||
          "Unable to reach FoodRepo backend to verify credentials.",
      },
      { status: 503 },
    );
  }
}
