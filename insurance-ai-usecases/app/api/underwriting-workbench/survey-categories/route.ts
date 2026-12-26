import { NextResponse } from "next/server";
import { PROPERTY_SURVEY_CATEGORIES } from "@/lib/underwriting-workbench/survey/categories";

// Category id → label/guidance for the survey analyser UI, so the client
// doesn't duplicate the definitions that live in categories.ts.
export async function GET() {
  return NextResponse.json({
    categories: PROPERTY_SURVEY_CATEGORIES.map((c) => ({
      id: c.id,
      label: c.label,
      guidance: c.guidance,
    })),
  });
}
