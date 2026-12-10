import { type NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  FOODREPO_API_BASE,
  getForwardedAdminHeaders,
} from "@/lib/api-config";

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

async function verifyAdminHeaders(headers: Record<string, string>) {
  const backendRes = await fetch(`${FOODREPO_API_BASE}/admin/logs?limit=1`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      ...headers,
    },
    cache: "no-store",
  });

  if (backendRes.ok) {
    return { ok: true as const, status: 200 };
  }

  const data = await backendRes.json().catch(() => ({}));
  return {
    ok: false as const,
    status: backendRes.status,
    error:
      data?.detail ||
      data?.message ||
      data?.error ||
      "Invalid admin credentials.",
  };
}

export async function GET(req: NextRequest) {
  const adminHeaders = getForwardedAdminHeaders(req);

  if (!adminHeaders.Authorization && !adminHeaders["x-admin-api-key"]) {
    return NextResponse.json(
      { authenticated: false, error: "Missing admin credentials." },
      { status: 401 },
    );
  }

  try {
    const result = await verifyAdminHeaders(adminHeaders);
    if (result.ok) {
      return NextResponse.json({ authenticated: true }, { status: 200 });
    }
    const res = NextResponse.json(
      { authenticated: false, error: result.error },
      { status: result.status },
    );
    if (result.status === 401) {
      res.cookies.delete(ADMIN_SESSION_COOKIE);
    }
    return res;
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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawKey =
      typeof body?.apiKey === "string"
        ? body.apiKey.trim().replace(/^Bearer\s+/i, "").trim()
        : "";

    if (!rawKey) {
      return NextResponse.json(
        { authenticated: false, error: "Please enter your admin API key." },
        { status: 400 },
      );
    }

    const result = await verifyAdminHeaders({
      Authorization: `Bearer ${rawKey}`,
      "x-admin-api-key": rawKey,
    });

    if (!result.ok) {
      return NextResponse.json(
        { authenticated: false, error: result.error },
        { status: result.status },
      );
    }

    const res = NextResponse.json({ authenticated: true }, { status: 200 });
    res.cookies.set(ADMIN_SESSION_COOKIE, rawKey, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: COOKIE_MAX_AGE_SECONDS,
    });
    return res;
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

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false }, { status: 200 });
  res.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return res;
}
