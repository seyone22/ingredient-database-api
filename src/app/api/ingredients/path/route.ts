import { type NextRequest, NextResponse } from "next/server";
import { fetchFromBackendApi, jsonResponse } from "@/lib/backend-client";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from")?.trim();
  const to = searchParams.get("to")?.trim();

  if (!from || !to) {
    return NextResponse.json(
      { error: "Query parameters 'from' and 'to' are required" },
      { status: 400 },
    );
  }

  const query = searchParams.toString();
  const result = await fetchFromBackendApi(`/ingredients/path?${query}`);
  return jsonResponse(result);
}
