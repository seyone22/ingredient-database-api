import crypto from "node:crypto";
import { FOODREPO_SKILL_MD } from "@/lib/agent-skill-content";

export const dynamic = "force-static";

const SKILL_SHA256 = crypto
  .createHash("sha256")
  .update(FOODREPO_SKILL_MD, "utf8")
  .digest("hex");

const AGENT_SKILLS_INDEX = {
  $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
  skills: [
    {
      name: "foodrepo",
      type: "skill-md",
      description:
        "Query FoodRepo's canonical culinary ingredient database, USDA nutrition facts, and live Sri Lankan supermarket and open-market food prices.",
      url: "https://food.seyone.dev/.well-known/agent-skills/foodrepo/SKILL.md",
      digest: `sha256:${SKILL_SHA256}`,
      sha256: SKILL_SHA256,
    },
  ],
};

export function GET() {
  return new Response(JSON.stringify(AGENT_SKILLS_INDEX, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
