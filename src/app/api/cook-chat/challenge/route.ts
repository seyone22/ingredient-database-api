import { NextResponse } from "next/server";
import { createChallenge } from "@/lib/cook-attestation";

export async function GET() {
  try {
    const result = createChallenge();
    return NextResponse.json(result);
  } catch (err) {
    console.error("Failed to create attestation challenge:", err);
    return NextResponse.json({ error: "Challenge unavailable" }, { status: 500 });
  }
}
