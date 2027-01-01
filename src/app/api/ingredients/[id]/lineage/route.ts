import { type NextRequest, NextResponse } from "next/server";
import { fetchFromBackendApi, jsonResponse } from "@/lib/backend-client";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const { id } = await params;

  if (!id) {
    return NextResponse.json(
      { error: "Invalid ingredient ID" },
      { status: 400 },
    );
  }

  const result = await fetchFromBackendApi(
    `/ingredients/${encodeURIComponent(id)}/lineage`,
  );
  return jsonResponse(result);
}
