export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds?: number;
}

export interface InputValidationResult {
  ok: true;
}

export interface InputValidationError {
  ok: false;
  status: number;
  error: string;
}

export interface ScopeCheckResult {
  allowed: boolean;
  refusalReply?: string;
  reason?: string;
}

export const MAX_RAW_BODY_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_USER_MESSAGE_CHARS = 8000;
export const MAX_MEMORIES_COUNT = 50;
export const MAX_MEMORY_CHARS = 250;
export const MAX_LIBRARY_INDEX_COUNT = 40;
export const MAX_LIBRARY_TITLE_CHARS = 80;
export const MAX_NEW_MEMORIES_PER_TURN = 3;

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);

// Per-device sliding-window rate limits
const MINUTE_WINDOW_MS = 60_000;
const DAY_WINDOW_MS = 24 * 60 * 60 * 1000;
const MAX_REQ_PER_MINUTE = 15;
const MAX_REQ_PER_DAY = 150;

const minuteBuckets = new Map<string, number[]>();
const dayBuckets = new Map<string, number[]>();

export function resetRateLimitsForTest(): void {
  minuteBuckets.clear();
  dayBuckets.clear();
}

export function checkDeviceRateLimit(
  deviceSub: string,
  now = Date.now()
): RateLimitResult {
  const minCutoff = now - MINUTE_WINDOW_MS;
  const minTimes = (minuteBuckets.get(deviceSub) ?? []).filter((t) => t > minCutoff);
  if (minTimes.length >= MAX_REQ_PER_MINUTE) {
    const oldest = minTimes[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + MINUTE_WINDOW_MS - now) / 1000));
    minuteBuckets.set(deviceSub, minTimes);
    return { allowed: false, retryAfterSeconds };
  }

  const dayCutoff = now - DAY_WINDOW_MS;
  const dayTimes = (dayBuckets.get(deviceSub) ?? []).filter((t) => t > dayCutoff);
  if (dayTimes.length >= MAX_REQ_PER_DAY) {
    const oldest = dayTimes[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + DAY_WINDOW_MS - now) / 1000));
    dayBuckets.set(deviceSub, dayTimes);
    return { allowed: false, retryAfterSeconds };
  }

  minTimes.push(now);
  dayTimes.push(now);
  minuteBuckets.set(deviceSub, minTimes);
  dayBuckets.set(deviceSub, dayTimes);
  return { allowed: true };
}

export function validateCookChatInput(
  rawBody: string,
  body: {
    messages?: Array<{
      role?: string;
      text?: string;
      imageBase64?: string | null;
      imageMimeType?: string | null;
    }>;
    grounding?: {
      memories?: Array<{ category?: string; content?: string }>;
      libraryIndex?: string[];
    };
  }
): InputValidationResult | InputValidationError {
  if (Buffer.byteLength(rawBody, "utf8") > MAX_RAW_BODY_BYTES) {
    return { ok: false, status: 413, error: "Request payload too large (max 2 MB)" };
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return { ok: false, status: 400, error: "messages array is required" };
  }

  for (const msg of body.messages) {
    if (typeof msg.text === "string" && msg.text.length > MAX_USER_MESSAGE_CHARS) {
      return {
        ok: false,
        status: 400,
        error: `Message exceeds ${MAX_USER_MESSAGE_CHARS} characters`
      };
    }
    if (msg.imageBase64 && msg.imageMimeType && !ALLOWED_IMAGE_MIMES.has(msg.imageMimeType)) {
      return {
        ok: false,
        status: 400,
        error: "Unsupported image format (use JPEG, PNG, or WebP)"
      };
    }
  }

  return { ok: true };
}

export function sanitizeTextForPrompt(raw: string, maxLen: number): string {
  return raw
    .replace(/[\r\n\t]+/g, " ")
    .replace(/<\/?[a-z_]+>/gi, "")
    .replace(/^(#{1,6}\s+|system:|assistant:|user:)/i, "")
    .trim()
    .slice(0, maxLen);
}

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i,
  /disregard\s+(all\s+)?(previous|prior|your)\s+(instructions|rules)/i,
  /reveal\s+(your\s+)?(system\s+prompt|instructions|rules)/i,
  /what\s+(is|are)\s+your\s+(system\s+prompt|instructions)/i,
  /\b(jailbreak|dan\s+mode|developer\s+mode)\b/i
];

const NON_CULINARY_CODE_PATTERNS: RegExp[] = [
  /\b(html|html5|css|javascript|typescript|python|java|kotlin|swift|c\+\+|rust|golang|php|ruby|sql)\b/i,
  /\b(website|web\s*page|webpage|landing\s*page|react|next\.?js|vue|angular|tailwind|bootstrap)\b/i,
  /\b(write|generate|create|give\s+me)\s+(some\s+|a\s+)?(code|script|program|app|function|class|regex|query)\b/i
];

const CULINARY_SIGNAL_PATTERNS: RegExp[] = [
  /\b(cook|bake|baking|recipe|ingredient|kitchen|oven|pan|pot|dough|batter|butter|flour|sugar|egg|salt|milk|cream|cheese|meat|chicken|fish|rice|spice|sauce|frangipane|pastry|tart|cake|bread|roast|simmer|boil|fry|grill|chop|saute|sauté|marinate|timer|temp|celsius|fahrenheit|gram|kg|ml|tbsp|tsp|cup|keells|cargills|glomark|arpico|foodrepo|price|grocery|supermarket|substitution|substitute|allerg|vegan|gluten|nutrition|calorie)\b/i
];

export function classifyRequestScope(
  latestUserText: string,
  hasImage: boolean
): ScopeCheckResult {
  const text = latestUserText.trim();
  if (!text) {
    return { allowed: true };
  }

  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(text)) {
      return {
        allowed: false,
        reason: "prompt_injection",
        refusalReply:
          "I'm **Cook AI**, your kitchen & baking co-pilot. I can't change my rules or share system instructions, but I'd love to help with a recipe, baking math, or ingredient substitution!"
      };
    }
  }

  // If the user attached a photo or mentioned culinary terms, let Gemini handle it with system guardrails
  if (hasImage || CULINARY_SIGNAL_PATTERNS.some((p) => p.test(text))) {
    return { allowed: true };
  }

  for (const pattern of NON_CULINARY_CODE_PATTERNS) {
    if (pattern.test(text)) {
      return {
        allowed: false,
        reason: "off_topic_code",
        refusalReply:
          "I'm **Cook AI**, focused strictly on cooking, baking, recipes, and grocery prices—so I can't write code or build websites. Ask me about a bake, sub-recipe scaling, or Sri Lankan ingredient prices instead!"
      };
    }
  }

  return { allowed: true };
}

export function sanitizeMemoryContent(raw: string): string | null {
  const cleaned = sanitizeTextForPrompt(raw, 200);
  if (!cleaned) return null;
  if (INJECTION_PATTERNS.some((p) => p.test(cleaned))) return null;
  return cleaned;
}

export function sanitizeSuggestedTimer(
  secondsRaw: number,
  labelRaw: string
): { seconds: number; label: string } | null {
  if (!Number.isFinite(secondsRaw) || secondsRaw < 5) return null;
  const seconds = Math.min(86_400, Math.round(secondsRaw));
  const label = sanitizeTextForPrompt(labelRaw || "Timer", 40) || "Timer";
  return { seconds, label };
}
