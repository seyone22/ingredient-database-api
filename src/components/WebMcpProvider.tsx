"use client";

import { useEffect } from "react";

interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<unknown>;
}

interface ModelContextApi {
  registerTool?: (
    tool: WebMcpToolDefinition,
    options?: { signal?: AbortSignal },
  ) => Promise<void> | void;
}

export function WebMcpProvider() {
  useEffect(() => {
    const modelContext: ModelContextApi | undefined =
      (document as unknown as { modelContext?: ModelContextApi })
        ?.modelContext ??
      (navigator as unknown as { modelContext?: ModelContextApi })
        ?.modelContext;

    if (!modelContext?.registerTool) return;

    const controller = new AbortController();
    const { signal } = controller;

    const tools: WebMcpToolDefinition[] = [
      {
        name: "search_ingredients",
        description:
          "Search FoodRepo's Sri Lankan culinary ingredient database by English, Sinhala, or Singlish name.",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description:
                "Ingredient name to search (e.g., masoor dal, lime, chicken, egg).",
            },
            limit: {
              type: "number",
              description: "Maximum number of results to return (default 10).",
            },
          },
          required: ["query"],
        },
        execute: async (args) => {
          const query = String(args?.query || "").trim();
          const limit = Number(args?.limit || 10);
          const res = await fetch(
            `/api/ingredients?query=${encodeURIComponent(query)}&limit=${encodeURIComponent(String(limit))}`,
          );
          return res.json();
        },
      },
      {
        name: "get_ingredient_prices",
        description:
          "Get live Sri Lankan supermarket prices across Keells, Cargills, Arpico, SPAR, and Glomark for an ingredient UUID or slug.",
        inputSchema: {
          type: "object",
          properties: {
            id: {
              type: "string",
              description: "Ingredient UUID or slug (e.g., masoor-dal, lime).",
            },
          },
          required: ["id"],
        },
        execute: async (args) => {
          const id = String(args?.id || "").trim();
          const res = await fetch(
            `/api/ingredients/${encodeURIComponent(id)}/price`,
          );
          return res.json();
        },
      },
      {
        name: "navigate_foodrepo_section",
        description:
          "Navigate to a core FoodRepo Sri Lanka live data page (prices, protein, movers, markets, recipes, or recipe-pricing).",
        inputSchema: {
          type: "object",
          properties: {
            section: {
              type: "string",
              enum: [
                "prices",
                "protein",
                "movers",
                "markets",
                "recipes",
                "recipe-pricing",
              ],
              description: "Target FoodRepo section path.",
            },
          },
          required: ["section"],
        },
        execute: async (args) => {
          const section = String(args?.section || "prices").replace(/^\/+/, "");
          window.location.assign(`/${section}`);
          return { navigatedTo: `https://food.seyone.dev/${section}` };
        },
      },
    ];

    for (const tool of tools) {
      try {
        void Promise.resolve(modelContext.registerTool(tool, { signal })).catch(
          () => {},
        );
      } catch {
        // Ignore if host browser rejects registration
      }
    }

    return () => {
      controller.abort();
    };
  }, []);

  return null;
}
