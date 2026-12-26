import { FraudLineConfig } from "@/lib/fraud-workbench/lines/types";
import { motorLine } from "@/lib/fraud-workbench/lines/motor";
import { propertyLine } from "@/lib/fraud-workbench/lines/property";
import { liabilityLine } from "@/lib/fraud-workbench/lines/liability";

// Adding a 4th line means writing a FraudLineConfig and registering it here
// — no other pipeline/UI code needs to change.
export const LINES: Record<string, FraudLineConfig> = {
  motor: motorLine,
  property: propertyLine,
  liability: liabilityLine,
};

export const LINE_LIST: FraudLineConfig[] = Object.values(LINES);

export function getLine(id: string): FraudLineConfig {
  const line = LINES[id];
  if (!line) throw new Error(`Unknown product line: ${id}`);
  return line;
}
