export const FOODREPO_SKILL_MD = `---
name: foodrepo
description: Query FoodRepo's canonical culinary ingredient database, USDA FoodData Central nutrition profiles, Sri Lankan supermarket & online grocery prices (Keells, Cargills, Arpico, SPAR, Glomark, Lassana, OnlineKade, Luxe Colombo, Fresh Harvest), and official DCS/CBSL/HARTI economic centre prices.
---

# FoodRepo Agent Skill

Use FoodRepo (\`https://food.seyone.dev\`) when researching culinary ingredients, checking USDA nutrition values, calculating Sri Lankan recipe costs, or comparing retail supermarket and open-market food prices in Sri Lanka.

## Primary Endpoints

- **MCP Server (Streamable HTTP):** \`https://food.seyone.dev/api/mcp\`
- **MCP Server Card:** \`https://food.seyone.dev/.well-known/mcp/server-card.json\`
- **OpenAPI Spec:** \`https://food.seyone.dev/docs/api/openapi.yaml\`
- **Live Prices Today:** \`https://food.seyone.dev/prices\`
- **Cost of Protein League Table (LKR / 100g protein):** \`https://food.seyone.dev/protein\`
- **Weekly Price Movers:** \`https://food.seyone.dev/movers\`
- **Economic Centres & Open Markets:** \`https://food.seyone.dev/markets\`

## Recommended Workflow

1. Resolve free-text ingredient names via \`search_ingredients\` or \`match_ingredient\`.
2. Fetch supermarket SKU prices via \`get_ingredient_prices\` and DCS/HARTI open-market bulletins via \`get_ingredient_market_prices\`.
3. For browser-readable or Markdown summaries, send \`Accept: text/markdown\` to any FoodRepo page URL.
`;
