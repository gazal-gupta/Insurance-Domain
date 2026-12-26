import { GoogleGenAI } from "@google/genai";

// Server-only Gemini client — never import from client components.
export const gemini = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// One model for all agents; flash has vision + JSON output. The free tier
// caps each model at ~20 requests/day, so the chain spreads a day's demo
// runs across models with separate quota buckets — the agent runner falls
// through the chain on 429/503.
export const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash";

export const GEMINI_MODEL_CHAIN: string[] = (
  process.env.GEMINI_MODEL_CHAIN ??
  `${GEMINI_MODEL},gemini-3-flash-preview,gemini-3.1-flash-lite,gemini-flash-lite-latest`
)
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);
