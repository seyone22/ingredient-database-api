import { NextRequest, NextResponse } from "next/server";
import { verifySignedRequest } from "@/lib/cook-attestation";

const NESTJS_API_BASE =
  process.env.FOODREPO_API_URL || "https://foodapi.seyone.dev/api/v1";

const ALLOWED_MODELS = new Set(["gemini-2.5-flash", "gemini-2.5-pro"]);

interface CookChatMessage {
  role: "user" | "model";
  text: string;
  imageBase64?: string | null;
  imageMimeType?: string | null;
}

interface CookChatMemory {
  category: string;
  content: string;
  recipeId?: string | null;
}

interface CookChatRecipeIngredient {
  name: string;
  quantity: number;
  unit: string;
  section?: string | null;
  notes?: string | null;
}

interface CookChatRecipe {
  id: string;
  name: string;
  servingSize: number;
  scaleFactor: number;
  ingredients: CookChatRecipeIngredient[];
  instructions: string[];
}

interface CookChatShoppingListItem {
  name: string;
  quantity: number;
  unit: string;
  store?: string | null;
  packPrice?: number | null;
  packsToBuy?: number | null;
  breakdowns?: string | null;
}

interface CookChatShoppingList {
  name: string;
  items: CookChatShoppingListItem[];
}

interface CookChatRequest {
  model?: string;
  messages: CookChatMessage[];
  grounding?: {
    memories?: CookChatMemory[];
    recipe?: CookChatRecipe | null;
    shoppingList?: CookChatShoppingList | null;
    libraryIndex?: string[];
  };
  generateTitle?: boolean;
}

interface SavedMemoryAction {
  category: string;
  content: string;
  recipeId?: string | null;
}

interface SuggestedTimerAction {
  seconds: number;
  label: string;
}

function buildSystemInstruction(grounding?: CookChatRequest["grounding"]): string {
  const parts: string[] = [
    "You are Cook AI, an expert culinary & pastry co-pilot built directly into the Cook Android app.",
    "Style: Concise, warm, kitchen-practical, and razor-sharp on baking science and math. Avoid fluff. Use clean bullet points and bold key numbers (weights, temperatures, pack counts).",
    "When the user asks about a sub-recipe (e.g., 'Only frangipane x2'), calculate exact quantities from the grounded recipe's sections and also translate totals into practical supermarket pack counts (e.g., 200 g butter blocks).",
    "When the user shares a photo of a pan, dough, custard, or bake, inspect it carefully for visual cues (texture, browning, scorching, thickness, emulsion) and give clear, actionable next steps.",
    "Memory: Whenever the user states a durable kitchen fact, preference, equipment detail, substitution rule, or recipe adjustment (e.g., 'remember that...', 'my oven runs hot', '700g apples was too much'), call the `save_kitchen_memory` tool so it is remembered permanently.",
    "Timers: When you recommend a specific wait, chill, simmer, or bake duration, call `suggest_timer` so the user gets a one-tap timer chip.",
    "Live Prices: When the user asks about current supermarket prices or pack sizes in Sri Lanka, call `lookup_foodrepo_price` to fetch real empirical data from FoodRepo. Never invent prices."
  ];

  const memories = grounding?.memories ?? [];
  if (memories.length > 0) {
    parts.push("\n## Persistent Kitchen Memory (Always Respect These)");
    for (const m of memories) {
      const scope = m.recipeId ? ` [Recipe-specific]` : "";
      parts.push(`- [${m.category}]${scope} ${m.content}`);
    }
  }

  const recipe = grounding?.recipe;
  if (recipe) {
    parts.push(`\n## Grounded Active Recipe: ${recipe.name}`);
    parts.push(`- Recipe ID: ${recipe.id}`);
    parts.push(`- Base Yield: ${recipe.servingSize} servings | Active Scale: ${recipe.scaleFactor}x`);
    parts.push("### Ingredients (grouped by sub-recipe section if present):");
    for (const ing of recipe.ingredients) {
      const scaled = Number((ing.quantity * recipe.scaleFactor).toFixed(2));
      const sec = ing.section ? `[${ing.section}] ` : "";
      const note = ing.notes ? ` (${ing.notes})` : "";
      parts.push(`- ${sec}${ing.name}: ${scaled} ${ing.unit}${note}`);
    }
    if (recipe.instructions.length > 0) {
      parts.push("### Instructions:");
      recipe.instructions.forEach((step, idx) => {
        parts.push(`${idx + 1}. ${step}`);
      });
    }
  }

  const list = grounding?.shoppingList;
  if (list) {
    parts.push(`\n## Grounded Active Shopping List: ${list.name}`);
    for (const item of list.items) {
      const storePart = item.store ? ` @ ${item.store}` : "";
      const packPart =
        item.packsToBuy && item.packPrice
          ? ` (Buy ${item.packsToBuy}x @ LKR ${item.packPrice})`
          : "";
      const bdPart = item.breakdowns ? ` | Breakdowns: ${item.breakdowns}` : "";
      parts.push(`- ${item.name}: ${item.quantity} ${item.unit}${storePart}${packPart}${bdPart}`);
    }
  }

  const lib = grounding?.libraryIndex ?? [];
  if (!recipe && lib.length > 0) {
    parts.push(`\n## User's Saved Recipe Library (for awareness): ${lib.slice(0, 40).join(", ")}`);
  }

  return parts.join("\n");
}

const TOOL_DECLARATIONS = [
  {
    functionDeclarations: [
      {
        name: "lookup_foodrepo_price",
        description:
          "Search FoodRepo for real Sri Lankan supermarket prices and pack sizes for an ingredient.",
        parameters: {
          type: "OBJECT",
          properties: {
            query: {
              type: "STRING",
              description: "Canonical ingredient name to search, e.g. 'butter', 'green apple', 'almond'"
            }
          },
          required: ["query"]
        }
      },
      {
        name: "save_kitchen_memory",
        description:
          "Save a durable fact, equipment detail, brand preference, substitution rule, or recipe lesson to the user's persistent Kitchen Memory.",
        parameters: {
          type: "OBJECT",
          properties: {
            category: {
              type: "STRING",
              enum: ["EQUIPMENT", "PREFERENCE", "INGREDIENT", "TECHNIQUE", "RECIPE_NOTE"],
              description: "Category of memory"
            },
            content: {
              type: "STRING",
              description: "Concise, durable statement of the fact to remember"
            },
            isRecipeSpecific: {
              type: "BOOLEAN",
              description: "True if this note applies only to the currently grounded recipe"
            }
          },
          required: ["category", "content"]
        }
      },
      {
        name: "suggest_timer",
        description:
          "Offer a one-tap kitchen timer chip to the user for a recommended bake, chill, or simmer duration.",
        parameters: {
          type: "OBJECT",
          properties: {
            seconds: {
              type: "INTEGER",
              description: "Duration in seconds (e.g., 1200 for 20 minutes)"
            },
            label: {
              type: "STRING",
              description: "Short label for the timer (e.g., 'Blind bake crust')"
            }
          },
          required: ["seconds", "label"]
        }
      }
    ]
  }
];

async function executeFoodRepoLookup(query: string): Promise<Record<string, unknown>> {
  try {
    const searchRes = await fetch(
      `${NESTJS_API_BASE}/ingredients?query=${encodeURIComponent(query)}&limit=3`,
      { headers: { Accept: "application/json" } }
    );
    if (!searchRes.ok) {
      return { error: `FoodRepo search returned ${searchRes.status}` };
    }
    const searchJson = (await searchRes.json()) as {
      results?: Array<{ id: string; name: string }>;
    };
    const first = searchJson.results?.[0];
    if (!first) {
      return { query, found: false, products: [] };
    }

    const priceRes = await fetch(
      `${NESTJS_API_BASE}/ingredients/${first.id}/price?country=LK`,
      { headers: { Accept: "application/json" } }
    );
    if (!priceRes.ok) {
      return { ingredient: first.name, ingredientId: first.id, products: [] };
    }
    const priceJson = (await priceRes.json()) as {
      products?: Array<{
        name: string;
        price: number;
        currency: string;
        quantity: number;
        unit: string;
        source?: { name?: string } | string;
      }>;
    };
    const topProducts = (priceJson.products ?? [])
      .filter((p) => typeof p.price === "number" && p.price > 0)
      .slice(0, 10)
      .map((p) => ({
        productName: p.name,
        store: typeof p.source === "string" ? p.source : p.source?.name ?? "Unknown",
        price: p.price,
        currency: p.currency || "LKR",
        packQuantity: p.quantity,
        packUnit: p.unit
      }));

    return {
      ingredient: first.name,
      ingredientId: first.id,
      products: topProducts
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "FoodRepo lookup failed" };
  }
}

async function generateShortTitle(
  apiKey: string,
  firstUserText: string
): Promise<string | undefined> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `Generate a crisp 3 to 5 word title (no quotes, no punctuation at the end) for a kitchen chat starting with: "${firstUserText.slice(0, 200)}"`
                }
              ]
            }
          ],
          generationConfig: { maxOutputTokens: 24, temperature: 0.3 }
        })
      }
    );
    if (!res.ok) return undefined;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const title = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return title ? title.replace(/^["']|["']$/g, "").slice(0, 60) : undefined;
  } catch {
    return undefined;
  }
}

export async function POST(req: NextRequest) {
  // 1. Auth guard: fail closed when COOK_CHAT_API_KEY is configured (or missing in production)
  const expectedKey = process.env.COOK_CHAT_API_KEY;
  if (!expectedKey) {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "Server misconfiguration: COOK_CHAT_API_KEY is not set" },
        { status: 500 }
      );
    }
  } else {
    const providedKey = req.headers.get("x-cook-app-key");
    if (!providedKey || providedKey !== expectedKey) {
      console.warn("Cook chat 401: invalid x-cook-app-key", {
        hasKey: Boolean(providedKey),
        len: providedKey?.length ?? 0,
      });
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (!geminiApiKey) {
    return NextResponse.json(
      { error: "Server misconfiguration: GEMINI_API_KEY is not set" },
      { status: 500 }
    );
  }

  const rawBody = await req.text();

  // 2. Enforce hardware-attested device signature (defeats extracted static keys)
  const sigCheck = verifySignedRequest({
    deviceGrant: req.headers.get("x-cook-device-grant"),
    timestamp: req.headers.get("x-cook-ts"),
    nonce: req.headers.get("x-cook-nonce"),
    signatureBase64: req.headers.get("x-cook-sig"),
    rawBody,
  });
  if (!sigCheck.ok) {
    console.warn("Cook chat 401:", sigCheck.reason);
    return NextResponse.json(
      { error: `Device attestation required: ${sigCheck.reason}` },
      { status: 401 }
    );
  }

  let body: CookChatRequest;
  try {
    body = JSON.parse(rawBody) as CookChatRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return NextResponse.json({ error: "messages array is required" }, { status: 400 });
  }

  const model =
    body.model && ALLOWED_MODELS.has(body.model) ? body.model : "gemini-2.5-flash";
  const systemInstruction = buildSystemInstruction(body.grounding);

  const contents: Array<{ role: string; parts: Array<Record<string, unknown>> }> =
    body.messages.slice(-24).map((m) => {
      const parts: Array<Record<string, unknown>> = [];
      if (m.imageBase64) {
        parts.push({
          inlineData: {
            mimeType: m.imageMimeType || "image/jpeg",
            data: m.imageBase64
          }
        });
      }
      if (m.text && m.text.trim().length > 0) {
        parts.push({ text: m.text });
      }
      return {
        role: m.role === "model" ? "model" : "user",
        parts: parts.length > 0 ? parts : [{ text: "(image attached)" }]
      };
    });

  const newMemories: SavedMemoryAction[] = [];
  const suggestedTimers: SuggestedTimerAction[] = [];
  let replyText = "";

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiApiKey)}`;

    for (let hop = 0; hop < 3; hop++) {
      const geminiRes = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
          tools: TOOL_DECLARATIONS,
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 2048
          }
        })
      });

      if (!geminiRes.ok) {
        const errText = await geminiRes.text();
        return NextResponse.json(
          { error: `Gemini API error (${geminiRes.status})`, detail: errText.slice(0, 400) },
          { status: geminiRes.status }
        );
      }

      const geminiJson = (await geminiRes.json()) as {
        candidates?: Array<{
          content?: {
            role?: string;
            parts?: Array<{
              text?: string;
              functionCall?: { name: string; args?: Record<string, unknown> };
            }>;
          };
        }>;
      };

      const modelParts = geminiJson.candidates?.[0]?.content?.parts ?? [];
      const textChunks = modelParts.map((p) => p.text).filter(Boolean) as string[];
      if (textChunks.length > 0) {
        replyText = textChunks.join("\n").trim();
      }

      const functionCalls = modelParts
        .map((p) => p.functionCall)
        .filter((fc): fc is { name: string; args?: Record<string, unknown> } => Boolean(fc));

      if (functionCalls.length === 0) {
        break;
      }

      // Append model's function call turn and execute tools
      contents.push({
        role: "model",
        parts: modelParts as Array<Record<string, unknown>>
      });

      const functionResponseParts: Array<Record<string, unknown>> = [];
      for (const fc of functionCalls) {
        const args = fc.args ?? {};
        if (fc.name === "lookup_foodrepo_price") {
          const query = String(args.query ?? "");
          const result = await executeFoodRepoLookup(query);
          functionResponseParts.push({
            functionResponse: { name: fc.name, response: result }
          });
        } else if (fc.name === "save_kitchen_memory") {
          const category = String(args.category ?? "PREFERENCE");
          const content = String(args.content ?? "").trim();
          const isRecipeSpecific = Boolean(args.isRecipeSpecific);
          if (content) {
            newMemories.push({
              category,
              content,
              recipeId: isRecipeSpecific ? body.grounding?.recipe?.id ?? null : null
            });
          }
          functionResponseParts.push({
            functionResponse: { name: fc.name, response: { saved: true, content } }
          });
        } else if (fc.name === "suggest_timer") {
          const seconds = Number(args.seconds ?? 0);
          const label = String(args.label ?? "Timer").trim();
          if (seconds > 0) {
            suggestedTimers.push({ seconds, label });
          }
          functionResponseParts.push({
            functionResponse: { name: fc.name, response: { offered: true, seconds, label } }
          });
        }
      }

      contents.push({
        role: "user",
        parts: functionResponseParts
      });
    }

    let threadTitle: string | undefined;
    if (body.generateTitle) {
      const firstUserMsg = body.messages.find((m) => m.role === "user")?.text;
      if (firstUserMsg) {
        threadTitle = await generateShortTitle(geminiApiKey, firstUserMsg);
      }
    }

    return NextResponse.json({
      reply: replyText || "Done!",
      threadTitle,
      newMemories,
      suggestedTimers
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Cook chat failed" },
      { status: 500 }
    );
  }
}
