import { NextRequest, NextResponse } from "next/server";
import { createChallenge } from "@/lib/cook-attestation";

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  try {
    const result = createChallenge();
    console.info("[COOK_CHALLENGE_ISSUED]", JSON.stringify({ ip }));
    return NextResponse.json(result);
  } catch (err) {
    console.error("[COOK_CHALLENGE_ERROR]", JSON.stringify({ ip, error: err instanceof Error ? err.message : String(err) }));
    return NextResponse.json({ error: "Challenge unavailable" }, { status: 500 });
  }
}
