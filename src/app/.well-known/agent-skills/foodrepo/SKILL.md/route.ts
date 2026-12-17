import { FOODREPO_SKILL_MD } from "@/lib/agent-skill-content";

export const dynamic = "force-static";

export function GET() {
  return new Response(FOODREPO_SKILL_MD, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
