// Three ground rules applied to every agent prompt (Claude.md section 4).
export const GROUND_RULES = `
Ground rules (non-negotiable):
1. Only extract or state what is explicit in the input. Never infer, assume, or embellish facts.
2. If a value is missing from the input, return null for it. Never fabricate policy facts, dates, names, or amounts.
3. Return ONLY a valid JSON object matching the requested shape. No markdown fences, no commentary, no trailing text.`;
