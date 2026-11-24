import { type NextRequest, NextResponse } from "next/server";
import { FOODREPO_API_BASE, getForwardedAdminHeaders } from "@/lib/api-config";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const backendRes = await fetch(
      `${FOODREPO_API_BASE}/ingredients/enhance/image`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...getForwardedAdminHeaders(req),
        },
        body: JSON.stringify(body),
      },
    );

    const data = await backendRes.json();

    return NextResponse.json(data, {
      status: backendRes.status,
      headers: {
        "X-Powered-By": "foodrepo-api (NestJS)",
      },
    });
  } catch (err: any) {
    console.error("Image Fetch Pipeline Error:", err);
    return NextResponse.json(
      { error: err.message || "Server Error" },
      { status: 500 },
    );
  }
}
