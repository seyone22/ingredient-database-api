import { type NextRequest, NextResponse } from "next/server";
import { fetchFromBackendApi, jsonResponse } from "@/lib/backend-client";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const { id } = await params;
  if (!id) {
    return NextResponse.json(
      { error: "Invalid ingredient ID" },
      { status: 400 },
    );
  }
  const { searchParams } = new URL(request.url);
  const query = searchParams.toString();
  const path = query
    ? `/ingredients/${encodeURIComponent(id)}/discover?${query}`
    : `/ingredients/${encodeURIComponent(id)}/discover`;

  const result = await fetchFromBackendApi(path);
  return jsonResponse(result);
}
