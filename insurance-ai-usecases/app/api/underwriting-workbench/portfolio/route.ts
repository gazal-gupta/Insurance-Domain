import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

interface KeyFact {
  label: string;
  value: string;
}

export async function GET(request: Request) {
  const productLine = new URL(request.url).searchParams.get("line");

  let query = supabaseAdmin
    .from("uw_submissions")
    .select("id,created_at,industry,composite_score,appetite_decision,key_facts,applicant_name")
    .order("created_at", { ascending: true });

  if (productLine) query = query.eq("product_line", productLine);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const rows = data ?? [];

  // Industry concentration
  const industryCounts = new Map<string, number>();
  for (const r of rows) {
    const key = r.industry?.trim() || "Unknown";
    industryCounts.set(key, (industryCounts.get(key) ?? 0) + 1);
  }
  const industryConcentration = Array.from(industryCounts, ([name, value]) => ({ name, value }));

  // Composite score trend over time
  const compositeTrend = rows.map((r) => ({
    date: r.created_at,
    applicant_name: r.applicant_name,
    composite_score: r.composite_score,
  }));

  // Key-fact frequency — generalizes "technology exposure heatmap" to any
  // line's key facts (vendors/products for Cyber, hazard regions for
  // Property, etc.): which facts appear most often across the book.
  const factCounts = new Map<string, number>();
  for (const r of rows) {
    const facts = (r.key_facts ?? []) as KeyFact[];
    for (const f of facts) {
      const key = f.label;
      factCounts.set(key, (factCounts.get(key) ?? 0) + 1);
    }
  }
  const keyFactFrequency = Array.from(factCounts, ([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 15);

  // Decision mix
  const decisionCounts = { Accept: 0, Refer: 0, Decline: 0 };
  for (const r of rows) {
    if (r.appetite_decision in decisionCounts) {
      decisionCounts[r.appetite_decision as keyof typeof decisionCounts]++;
    }
  }
  const total = rows.length || 1;
  const decisionMix = Object.entries(decisionCounts).map(([name, value]) => ({
    name,
    value,
    pct: Math.round((value / total) * 100),
  }));

  return NextResponse.json({
    total: rows.length,
    industryConcentration,
    compositeTrend,
    keyFactFrequency,
    decisionMix,
  });
}
