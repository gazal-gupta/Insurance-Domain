import { LineConfig } from "@/lib/underwriting-workbench/lines/types";
import { cyberLine } from "@/lib/underwriting-workbench/lines/cyber";
import { propertyLine } from "@/lib/underwriting-workbench/lines/property";
import { casualtyLine } from "@/lib/underwriting-workbench/lines/casualty";
import { lloydsSyndicateLine } from "@/lib/underwriting-workbench/lines/lloyds_syndicate";
import { energyLine } from "@/lib/underwriting-workbench/lines/energy";
import { specialtyLine } from "@/lib/underwriting-workbench/lines/specialty";
import { marineCargoLine } from "@/lib/underwriting-workbench/lines/marine_cargo";

// Adding a 6th product line means writing a LineConfig and registering it
// here — no other pipeline/UI code needs to change.
export const LINES: Record<string, LineConfig> = {
  cyber: cyberLine,
  property: propertyLine,
  casualty: casualtyLine,
  lloyds_syndicate: lloydsSyndicateLine,
  energy: energyLine,
  specialty: specialtyLine,
  marine_cargo: marineCargoLine,
};

export const LINE_LIST: LineConfig[] = Object.values(LINES);

export function getLine(id: string): LineConfig {
  const line = LINES[id];
  if (!line) throw new Error(`Unknown product line: ${id}`);
  return line;
}
