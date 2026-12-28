import { promises as fs } from "fs";
import path from "path";

const jsonCache = new Map<string, unknown>();

// Generic loader shared by every line — each FraudLineConfig supplies its
// own relative path under data/fraud-workbench/rules/<line>/.
export async function loadJsonFile<T>(relativePath: string): Promise<T> {
  const cached = jsonCache.get(relativePath);
  if (cached) return cached as T;
  const raw = await fs.readFile(
    path.join(process.cwd(), "data", "fraud-workbench", "rules", relativePath),
    "utf8"
  );
  const parsed = JSON.parse(raw) as T;
  jsonCache.set(relativePath, parsed);
  return parsed;
}
