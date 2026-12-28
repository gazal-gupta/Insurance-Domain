import { NextResponse } from "next/server";
import { STQ_CRITERIA } from "@/lib/underwriting-workbench/prompts/agent6_stq";

// The full criteria list, so the UI can show what was checked and passed —
// not only what failed.
export async function GET() {
  return NextResponse.json({ criteria: STQ_CRITERIA });
}
