export const dynamic = "force-static";

const ROBOTS_TXT = `# FoodRepo (https://food.seyone.dev)
# Content Signals (https://contentsignals.org/)
User-Agent: *
Content-Signal: ai-train=no, search=yes, ai-input=yes
Allow: /
Disallow: /admin
Disallow: /admin/
Disallow: /api/

User-Agent: OAI-SearchBot
Content-Signal: ai-train=no, search=yes, ai-input=yes
Allow: /
Allow: /llms.txt
Disallow: /admin
Disallow: /admin/
Disallow: /api/

User-Agent: ChatGPT-User
Content-Signal: ai-train=no, search=yes, ai-input=yes
Allow: /
Allow: /llms.txt
Disallow: /admin
Disallow: /admin/
Disallow: /api/

User-Agent: PerplexityBot
Content-Signal: ai-train=no, search=yes, ai-input=yes
Allow: /
Allow: /llms.txt
Disallow: /admin
Disallow: /admin/
Disallow: /api/

User-Agent: Claude-SearchBot
Content-Signal: ai-train=no, search=yes, ai-input=yes
Allow: /
Allow: /llms.txt
Disallow: /admin
Disallow: /admin/
Disallow: /api/

User-Agent: Google-Extended
Content-Signal: ai-train=no, search=yes, ai-input=yes
Allow: /
Allow: /llms.txt
Disallow: /admin
Disallow: /admin/
Disallow: /api/

User-Agent: meta-webindexer
Content-Signal: ai-train=no, search=yes, ai-input=yes
Allow: /$
Allow: /prices
Allow: /stores/
Allow: /protein
Allow: /markets
Allow: /movers
Allow: /recipes
Allow: /data
Allow: /llms.txt
Disallow: /ingredient/
Disallow: /admin
Disallow: /admin/
Disallow: /api/
Disallow: /*?
Crawl-delay: 10

User-Agent: Meta-ExternalAgent
Content-Signal: ai-train=no, search=yes, ai-input=yes
Allow: /$
Allow: /prices
Allow: /stores/
Allow: /protein
Allow: /markets
Allow: /movers
Allow: /recipes
Allow: /data
Allow: /llms.txt
Disallow: /ingredient/
Disallow: /admin
Disallow: /admin/
Disallow: /api/
Disallow: /*?
Crawl-delay: 10

Host: https://food.seyone.dev
Sitemap: https://food.seyone.dev/sitemap.xml
`;

export function GET() {
  return new Response(ROBOTS_TXT, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
