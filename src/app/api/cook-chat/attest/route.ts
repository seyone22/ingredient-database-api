import { NextRequest, NextResponse } from "next/server";
import { verifyAndIssueDeviceGrant } from "@/lib/cook-attestation";

export async function POST(req: NextRequest) {
  const expectedKey = process.env.COOK_CHAT_API_KEY;
  if (expectedKey) {
    const providedKey = req.headers.get("x-cook-app-key");
    if (!providedKey || providedKey !== expectedKey) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  let body: { challenge?: string; certificateChain?: string[] };
  try {
    body = (await req.json()) as { challenge?: string; certificateChain?: string[] };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.challenge || !Array.isArray(body.certificateChain)) {
    return NextResponse.json(
      { error: "challenge and certificateChain are required" },
      { status: 400 }
    );
  }

  try {
    const grant = verifyAndIssueDeviceGrant(body.challenge, body.certificateChain);
    return NextResponse.json(grant);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Attestation failed";
    console.warn("Cook device attestation rejected:", message);
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
