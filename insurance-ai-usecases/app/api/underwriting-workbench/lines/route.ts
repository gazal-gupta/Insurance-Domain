import { NextResponse } from "next/server";
import { LINE_LIST } from "@/lib/underwriting-workbench/lines/registry";

// Line configs use fs-backed loaders (server-only), so the client page
// fetches this trimmed, plain-data view instead of importing the registry
// directly.
export async function GET() {
  const lines = LINE_LIST.map((line) => ({
    id: line.id,
    label: line.label,
    shortLabel: line.shortLabel,
    accentColor: line.accentColor,
    isFullyWired: line.isFullyWired,
    evidencePanelLabel: line.evidencePanelLabel,
    dimensions: line.dimensions,
    demoScenarios: line.demoScenarios,
  }));
  return NextResponse.json({ lines });
}
