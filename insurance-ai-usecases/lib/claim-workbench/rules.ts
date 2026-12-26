import { promises as fs } from "fs";
import path from "path";

const cache = new Map<string, string>();

export type RuleFile =
  | "triage_rules.txt"
  | "coverage_rules.txt"
  | "fraud_scenarios.txt";

export async function loadRuleFile(name: RuleFile): Promise<string> {
  const cached = cache.get(name);
  if (cached) return cached;
  const content = await fs.readFile(
    path.join(process.cwd(), "data", "claim-workbench", "rules", name),
    "utf8"
  );
  cache.set(name, content);
  return content;
}
