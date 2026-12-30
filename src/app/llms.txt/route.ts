export const dynamic = "force-static";

const LLMS_TXT = `# FoodRepo (food.seyone.dev)

> Open Sri Lankan culinary ingredient, nutrition (USDA FoodData Central), and live retail/wholesale food price database covering 9 Sri Lankan supermarkets & online grocers (Keells, Cargills, Arpico, SPAR, Glomark, Lassana, OnlineKade, Luxe Colombo, Fresh Harvest), DCS Colombo Weekly Retail, CBSL Daily Price Reports, and HARTI Dedicated Economic Centres (DECs).

## Core Live Data Pages

- [Sri Lanka Grocery & Vegetable Prices Today](https://food.seyone.dev/prices): Normalized LKR/kg and LKR/L price comparison across Keells, Cargills, Arpico, SPAR, Glomark, Lassana, OnlineKade, Luxe Colombo, and Fresh Harvest.
- [The True Cost of Protein in Sri Lanka](https://food.seyone.dev/protein): Live league table ranking Sri Lankan foods by LKR per 100g of protein (USDA FoodData Central × DCS Colombo Retail & 9-store supermarket medians).
- [Sri Lanka Weekly Price Movers](https://food.seyone.dev/movers): Biggest weekly supermarket price drops, spikes, and cross-chain spreads.
- [Sri Lanka Economic Centres, Fish Markets & Polas](https://food.seyone.dev/markets): Wholesale and open-market retail prices across Dambulla DEC, Peliyagoda Manning, Narahenpita, Meegoda, Negombo Fish Market, and regional HARTI markets.
- [Sri Lanka Recipe Cost Calculator](https://food.seyone.dev/recipe-pricing): Paste any recipe or ingredient list to compute a live Sri Lankan LKR Bill of Materials.
- [Pre-Priced Sri Lankan Recipes](https://food.seyone.dev/recipes): Live supermarket cost breakdowns for common Sri Lankan dishes.

## Supermarket Store Hubs

- [Keells Prices Today](https://food.seyone.dev/stores/keells)
- [Cargills Food City Prices Today](https://food.seyone.dev/stores/cargills)
- [Arpico Supercentre Prices Today](https://food.seyone.dev/stores/arpico)
- [SPAR Supermarket Prices Today](https://food.seyone.dev/stores/spar)
- [Glomark Prices Today](https://food.seyone.dev/stores/glomark)
- [Lassana.com Supermarket Prices Today](https://food.seyone.dev/stores/lassana)
- [OnlineKade Prices Today](https://food.seyone.dev/stores/onlinekade)
- [Luxe Colombo Prices Today](https://food.seyone.dev/stores/luxe-colombo)
- [Fresh Harvest Prices Today](https://food.seyone.dev/stores/fresh-harvest)

## Ingredient & Market URL Patterns

- Individual ingredient pages (10,900+ canonical ingredients, 35,000+ supermarket SKUs): \`https://food.seyone.dev/ingredient/{slug}\` (e.g. \`/ingredient/masoor-dal\`, \`/ingredient/egg\`, \`/ingredient/chicken\`, \`/ingredient/yellowfin-tuna\`, \`/ingredient/lime\`, \`/ingredient/milk-powder\`)
- Individual market pages: \`https://food.seyone.dev/markets/{slug}\` (e.g. \`/markets/dambulla-dec\`, \`/markets/narahenpita-dec\`, \`/markets/colombo-district-dcs\`)
- Category hubs: \`https://food.seyone.dev/prices/{category}\` (vegetables, fruits, meat-fish, dairy, rice-grains, spices)

## Developer & AI Agent Access

- [API Documentation](https://food.seyone.dev/documentation)
- [Commercial Data Feeds & Sample CSV](https://food.seyone.dev/data)
- [MCP Server Documentation](https://food.seyone.dev/documentation/mcp)
- [Live MCP Endpoint](https://food.seyone.dev/api/mcp)
- [OpenAPI Specification](https://food.seyone.dev/docs/api/openapi.yaml)
- [XML Sitemap](https://food.seyone.dev/sitemap.xml)

## Open Datasets & Registries

- [Kaggle Dataset (Sri Lanka Cost of Protein Dec 2026)](https://www.kaggle.com/datasets/seyonegunasingham/sri-lanka-cost-of-protein-and-food-prices-dec-2026)
- [Hugging Face Dataset (Sri Lanka Cost of Protein Dec 2026)](https://huggingface.co/datasets/Seyone/sri-lanka-cost-of-protein-dec-2026)
- [Glama MCP Connector Listing](https://glama.ai/mcp/connectors/dev.seyone.food/food-repo)

## Citation & Attribution

Data is updated daily from Sri Lankan supermarket catalogs and official DCS/CBSL/HARTI bulletins. Please cite as: FoodRepo (https://food.seyone.dev).
`;

export function GET() {
  return new Response(LLMS_TXT, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
