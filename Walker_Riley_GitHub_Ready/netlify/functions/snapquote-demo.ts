// netlify/functions/snapquote-demo.ts
//
// Server-side only. The frontend never sees an API key , it just POSTs a
// description to /.netlify/functions/snapquote-demo and gets back the same
// JSON shape the local fallback engine produces (src/lib/snapQuoteFallback.ts).
//
// Required environment variable (set in Netlify, not in any .env shipped to
// the client, and never prefixed VITE_): OPENAI_API_KEY

import type { Handler, HandlerEvent } from "@netlify/functions";

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

// Cost-efficient model , plenty for a short structured planning-range task.
// Swap this if you want a different model later; nothing else needs to change.
const MODEL = "gpt-4o-mini";

const MAX_DESCRIPTION_LENGTH = 1500;

// Netlify Functions on standard plans have a hard ~10s execution ceiling.
// This keeps the upstream call comfortably inside that so the function can
// still return its own clean error instead of just getting killed.
const OPENAI_TIMEOUT_MS = 9000;

const SYSTEM_PROMPT = `You are SnapQuote AI, a contractor estimate planning assistant for Walker & Riley Digital Solutions. You create useful planning ranges from short job descriptions. You are honest about uncertainty. You never present planning ranges as final quotes.

Respond with structured JSON only , no markdown, no commentary before or after the JSON, no code fences. Match this exact shape:

{
  "projectType": "string",
  "scopeSummary": "string",
  "assumptionsFound": ["string"],
  "likelyMaterials": ["string"],
  "laborRange": "string, e.g. '10-22 hours'",
  "estimatedPlanningRange": "string, e.g. '$1,800 - $4,200'",
  "confidence": "Low" | "Medium" | "Medium-High" | "High",
  "whatWouldSharpenThis": ["string"],
  "suggestedNextStep": "string",
  "disclaimer": "Planning range only. Site details, measurements, materials, and local conditions can change final pricing."
}

Rules you must follow:
- This is a planning range only, never a final quote. Do not claim exact pricing.
- Do not invent certainty. If the job description is vague, confidence must be "Low".
- If measurements, photos, or material choices are missing, say that clearly in whatWouldSharpenThis.
- Keep tone simple, useful, contractor-friendly, and professional. No sales language.
- Give ranges that make sense for planning, not promises.
- "disclaimer" must always be exactly: "Planning range only. Site details, measurements, materials, and local conditions can change final pricing."`;

function jsonResponse(statusCode: number, body: unknown) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

function sanitizeDescription(raw: string): string {
  // Strip control characters and collapse whitespace before it ever reaches
  // the model , also keeps obviously malformed input from wasting a call.
  return raw
    .replace(/[\u0000-\u001F\u007F]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function callOpenAI(apiKey: string, description: string): Promise<string | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), OPENAI_TIMEOUT_MS);

  try {
    const response = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: `Job description: ${description}` },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) return null;

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    return typeof content === "string" ? content : null;
  } catch {
    // Network error, abort/timeout, or malformed response , caller treats
    // a null return as "AI unavailable" and the frontend falls back locally.
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

// NOTE on rate limiting: there isn't any here yet. For production traffic,
// the straightforward options are Netlify's built-in rate-limiting config
// (netlify.toml [[edge_functions]] / rate limiting on this function's path)
// or a small counter in a KV store (Netlify Blobs, Upstash, etc) keyed by
// IP. Worth adding before this gets real marketing traffic.

export const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { error: "Method not allowed. Use POST." });
  }

  let description = "";
  try {
    const parsed = event.body ? JSON.parse(event.body) : {};
    description = typeof parsed.description === "string" ? parsed.description : "";
  } catch {
    return jsonResponse(400, { error: "Request body must be valid JSON." });
  }

  description = sanitizeDescription(description);

  if (!description) {
    return jsonResponse(400, { error: "A job description is required." });
  }
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    description = description.slice(0, MAX_DESCRIPTION_LENGTH);
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    // Not a thrown error , just no key configured yet. Same response shape
    // as any other "AI unavailable" case so the frontend's fallback path
    // doesn't need to special-case it.
    return jsonResponse(500, { error: "AI channel unavailable." });
  }

  try {
    const content = await callOpenAI(apiKey, description);
    if (!content) {
      return jsonResponse(502, { error: "AI channel unavailable." });
    }

    let parsedResult: unknown;
    try {
      parsedResult = JSON.parse(content);
    } catch {
      return jsonResponse(502, { error: "AI returned an unreadable response." });
    }

    return jsonResponse(200, parsedResult);
  } catch {
    // Deliberately no stack trace or error detail reaches the browser.
    return jsonResponse(500, { error: "AI channel unavailable." });
  }
};
