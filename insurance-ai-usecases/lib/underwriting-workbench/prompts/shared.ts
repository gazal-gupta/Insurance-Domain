export const GROUND_RULES = `
Ground rules:
- Only state what is explicitly present in the input. Never invent facts, CVE IDs, or rule IDs.
- Every score, flag, or decision must cite the specific rule ID it is based on (e.g. "MC-1", "AD-3", "SR-2") from the appetite guidelines provided in the input. If no rule applies, say so rather than citing one that doesn't fit.
- Respond with a single JSON object matching the required schema exactly. No prose outside the JSON.
` as const;
