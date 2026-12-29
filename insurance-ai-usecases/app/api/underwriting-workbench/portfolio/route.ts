import { NextResponse } from "next/server";
import { loadPortfolio } from "@/lib/underwriting-workbench/portfolio";

// Portfolio aggregates. Counting happens in the database (see
// lib/underwriting-workbench/portfolio.ts); this route no longer reads every
// submission to produce four charts.
export async function GET(request: Request) {
  const productLine = new URL(request.url).searchParams.get("line");
  try {
    return NextResponse.json(await loadPortfolio(productLine));
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
