import type { NextRequest } from "next/server";

export const FOODREPO_API_BASE =
  process.env.FOODREPO_API_URL || "https://foodapi.seyone.dev/api/v1";

export const ADMIN_SESSION_COOKIE = "foodrepo_admin_session";

/**
 * Extracts admin credentials from either explicit request headers (`Authorization`,
 * `x-admin-api-key`) or the HttpOnly `foodrepo_admin_session` cookie so proxy
 * routes can forward them server-side to foodrepo-api without exposing the key
 * to browser JavaScript.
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

  if (!headers.Authorization && !headers["x-admin-api-key"]) {
    const cookieKey = req.cookies.get(ADMIN_SESSION_COOKIE)?.value?.trim();
    if (cookieKey) {
      headers["x-admin-api-key"] = cookieKey;
      headers.Authorization = `Bearer ${cookieKey}`;
    }
  }

  return headers;
}
