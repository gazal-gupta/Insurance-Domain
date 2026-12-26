// Loads .env.local for scripts run outside Next, which loads it automatically.
// The project has no dotenv dependency, and adding one for this would be a
// dependency for four lines of parsing.
//
// Import this FIRST in any script that talks to Supabase or an LLM provider —
// module imports are evaluated in source order, so anything importing a client
// at module scope must come after it.

import { readFileSync } from "fs";
import { join } from "path";

try {
  const raw = readFileSync(join(process.cwd(), ".env.local"), "utf8");
  for (const line of raw.split(/\r?\n/)) {
    if (/^\s*(#|$)/.test(line)) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    // A value already in the real environment wins, so a caller can override.
    if (!key || process.env[key] !== undefined) continue;
    process.env[key] = line.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
  }
} catch {
  // No .env.local — the script will fail with a clearer error than we could give.
}
