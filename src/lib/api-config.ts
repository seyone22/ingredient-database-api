import type { NextRequest } from "next/server";

export const FOODREPO_API_BASE =
  process.env.FOODREPO_API_URL || "https://foodapi.seyone.dev/api/v1";

/**
 * Extracts browser-supplied admin credentials (`Authorization` and/or `x-admin-api-key`)
 * from an incoming Next.js request so proxy routes can forward them to foodrepo-api.
 */
export function getForwardedAdminHeaders(
  req: NextRequest,
): Record<string, string> {
  const headers: Record<string, string> = {};
  const authorization = req.headers.get("authorization");
  const adminApiKey = req.headers.get("x-admin-api-key");

  if (authorization) {
    headers.Authorization = authorization;
  }
  if (adminApiKey) {
    headers["x-admin-api-key"] = adminApiKey;
  }

  return headers;
}

