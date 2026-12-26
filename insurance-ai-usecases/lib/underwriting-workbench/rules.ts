import { promises as fs } from "fs";
import path from "path";

const textCache = new Map<string, string>();
const jsonCache = new Map<string, unknown>();

// Generic loaders shared by every line — each LineConfig supplies its own
// relative path under data/underwriting-workbench/rules/<line>/.
export async function loadTextFile(relativePath: string): Promise<string> {
  const cached = textCache.get(relativePath);
  if (cached) return cached;
  const content = await fs.readFile(
    path.join(process.cwd(), "data", "underwriting-workbench", "rules", relativePath),
    "utf8"
  );
  textCache.set(relativePath, content);
  return content;
}

export async function loadJsonFile<T>(relativePath: string): Promise<T> {
  const cached = jsonCache.get(relativePath);
  if (cached) return cached as T;
  const raw = await fs.readFile(
    path.join(process.cwd(), "data", "underwriting-workbench", "rules", relativePath),
    "utf8"
  );
  const parsed = JSON.parse(raw) as T;
  jsonCache.set(relativePath, parsed);
  return parsed;
}
